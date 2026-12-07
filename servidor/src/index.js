/* ===================== SERVIDOR PROPIO DE 100 FAMILIARES (Cloudflare) =====================
   Un "relevo" de mensajes parecido a MQTT pero por WebSocket:
   - el juego (pantalla y celulares) se manda mensajes por aquí, cerca de México y rápido;
   - lo "retenido" (tablas de los grupos, perfiles) se queda guardado de verdad.
   Además: nombres únicos y cuentas (ver Cuentas, más abajo). */
import Anthropic from '@anthropic-ai/sdk';
import { DurableObject } from 'cloudflare:workers';

const NS = 'fam100dijeron/';
const MAXMSG = 300000;
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'content-type' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', ...cors } });

/* ¿el tema t coincide con el filtro f? (+ = un nivel, # = todo lo que sigue) */
function match(f, t) {
  if (f === t) return true;
  const a = f.split('/'), b = t.split('/');
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '#') return true;
    if (i >= b.length) return false;
    if (a[i] !== '+' && a[i] !== b[i]) return false;
  }
  return a.length === b.length;
}

export class Relevo extends DurableObject {
  constructor(ctx, env) { super(ctx, env); }
  async fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('solo websocket', { status: 426 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ s: [] });
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > MAXMSG + 600) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.o === 'ping') { ws.send('{"o":"pong"}'); return; }
    const t = typeof m.t === 'string' ? m.t : '';
    if (!t.startsWith(NS) || t.length > 300) return;
    if (m.o === 's') {
      const at = ws.deserializeAttachment() || { s: [] };
      if (!at.s.includes(t) && at.s.length < 60) { at.s.push(t); ws.serializeAttachment(at); }
      ws.send(JSON.stringify({ o: 'ok', i: m.i }));
      /* lo retenido que coincide con lo que se suscribió */
      const base = t.replace(/\/?[#+].*$/, '');
      const got = await this.ctx.storage.list({ prefix: 'r:' + base, limit: 400 });
      for (const [k, v] of got) { const tt = k.slice(2); if (match(t, tt)) ws.send(JSON.stringify({ o: 'm', t: tt, m: v })); }
      return;
    }
    if (m.o === 'u') { const at = ws.deserializeAttachment() || { s: [] }; at.s = at.s.filter(x => x !== t); ws.serializeAttachment(at); return; }
    if (m.o === 'p') {
      const p = typeof m.m === 'string' ? m.m : '';
      if (p.length > MAXMSG) return;
      if (m.r) { if (p) await this.ctx.storage.put('r:' + t, p); else await this.ctx.storage.delete('r:' + t); }
      const out = JSON.stringify({ o: 'm', t, m: p });
      for (const w of this.ctx.getWebSockets()) {
        if (w === ws) continue;
        const at = w.deserializeAttachment(); if (!at || !at.s) continue;
        if (at.s.some(f => match(f, t))) { try { w.send(out); } catch (e) {} }
      }
    }
  }
  async webSocketClose(ws, code) { try { ws.close(code, 'adios'); } catch (e) {} }
  async webSocketError(ws) { try { ws.close(1011, 'error'); } catch (e) {} }
}

/* ===================== CUENTAS Y NOMBRES ÚNICOS =====================
   Un solo lugar que guarda: nombre → dueño, y por cada cuenta su PIN (con sal) y su código de perfil.
   - Nadie puede tomar un nombre que ya es de otro ("Ana" y "ana" cuentan igual).
   - Entrar desde otro aparato: nombre + PIN, y uno de tus aparatos lo tiene que aprobar.
   - 5 PIN malos seguidos: se bloquea 15 minutos. */
const nmKey = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const rid = () => [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(36)).join('').slice(0, 16);

export class Cuentas extends DurableObject {
  constructor(ctx, env) { super(ctx, env); }
  async fetch(req) {
    const u = new URL(req.url), S = this.ctx.storage;
    let b = {}; if (req.method === 'POST') { try { b = await req.json(); } catch (e) { return json({ e: 'json' }, 400); } }
    const a = u.pathname.split('/').pop(), env = this.env;
    /* quién eres: uid + prueba (sha de tu secreto); se registra la primera vez */
    const who = async () => {
      if (typeof b.uid !== 'string' || !/^[a-z0-9]{6,24}$/.test(b.uid) || typeof b.k !== 'string' || b.k.length < 20) return null;
      const acc = await S.get('a:' + b.uid);
      const kh = await sha('k|' + b.k);
      if (!acc) { const n = { kh, n: '', ph: '', t: Date.now() }; await S.put('a:' + b.uid, n); return n; }
      return acc.kh === kh ? acc : null;
    };
    if (a === 'nombre') {
      /* reservar (o cambiar) tu nombre */
      const acc = await who(); if (!acc) return json({ e: 'auth' }, 403);
      const n = String(b.n || '').trim().slice(0, 14), k = nmKey(n);
      if (k.length < 2) return json({ e: 'corto' }, 400);
      const own = await S.get('n:' + k);
      if (own && own !== b.uid) return json({ e: 'ocupado' }, 409);
      if (acc.n && nmKey(acc.n) !== k) await S.delete('n:' + nmKey(acc.n));
      await S.put('n:' + k, b.uid); acc.n = n; await S.put('a:' + b.uid, acc);
      return json({ ok: 1, n });
    }
    if (a === 'libre') { const own = await S.get('n:' + nmKey(u.searchParams.get('n'))); return json({ libre: !own || own === u.searchParams.get('uid') }); }
    if (a === 'pin') {
      /* poner o cambiar tu PIN (y guardar tu código de perfil para cuando entres desde otro aparato) */
      const acc = await who(); if (!acc) return json({ e: 'auth' }, 403);
      if (typeof b.pin !== 'string' || !/^\d{4,6}$/.test(b.pin) || typeof b.m !== 'string' || b.m.length > 60) return json({ e: 'pin' }, 400);
      const salt = rid(); acc.ps = salt; acc.ph = await sha(salt + '|' + b.pin); acc.m = b.m; await S.put('a:' + b.uid, acc);
      return json({ ok: 1 });
    }
    if (a === 'entrar') {
      /* aparato nuevo: nombre + PIN → queda esperando que lo apruebes desde otro aparato */
      const k = nmKey(b.n), uid = k && await S.get('n:' + k); if (!uid) return json({ e: 'nadie' }, 404);
      const acc = await S.get('a:' + uid); if (!acc || !acc.ph) return json({ e: 'sinpin' }, 404);
      const lk = (await S.get('l:' + uid)) || { f: 0, until: 0 };
      if (lk.until > Date.now()) return json({ e: 'bloqueado', s: Math.ceil((lk.until - Date.now()) / 1000) }, 429);
      if (await sha(acc.ps + '|' + String(b.pin || '')) !== acc.ph) { lk.f++; if (lk.f >= 5) { lk.f = 0; lk.until = Date.now() + 15 * 60000; } await S.put('l:' + uid, lk); return json({ e: 'pinmal', q: 5 - lk.f }, 403); }
      await S.delete('l:' + uid);
      const r = rid(); await S.put('q:' + r, { uid, t: Date.now(), ok: 0, d: String(b.d || 'Aparato nuevo').slice(0, 40) });
      const pend = (await S.get('p:' + uid)) || []; pend.push(r); await S.put('p:' + uid, pend.slice(-5));
      return json({ ok: 1, r });
    }
    if (a === 'pendientes') {
      /* tus aparatos preguntan si alguien quiere entrar */
      const acc = await who(); if (!acc) return json({ e: 'auth' }, 403);
      const pend = (await S.get('p:' + b.uid)) || [], out = [];
      for (const r of pend) { const q = await S.get('q:' + r); if (q && !q.ok && Date.now() - q.t < 10 * 60000) out.push({ r, d: q.d, t: q.t }); }
      return json({ q: out });
    }
    if (a === 'aprobar') {
      const acc = await who(); if (!acc) return json({ e: 'auth' }, 403);
      const q = await S.get('q:' + b.r); if (!q || q.uid !== b.uid) return json({ e: 'nada' }, 404);
      if (b.si) { q.ok = 1; q.m = acc.m; q.k = b.k; await S.put('q:' + b.r, q); } else await S.delete('q:' + b.r);
      return json({ ok: 1 });
    }
    if (a === 'estado') {
      /* el aparato nuevo pregunta si ya lo dejaron entrar */
      const q = await S.get('q:' + u.searchParams.get('r'));
      if (!q) return json({ e: 'no' });
      if (Date.now() - q.t > 10 * 60000) return json({ e: 'expiro' });
      if (!q.ok) return json({ espera: 1 });
      await S.delete('q:' + u.searchParams.get('r'));
      return json({ ok: 1, uid: q.uid, m: q.m, k: q.k });
    }
    if (a === 'bzst') {
      /* ¿el botón es parejo? cada pantalla manda sus botones en los que tocaron a la vez la pantalla y celulares: por cada
         toque solo si fue desde la pantalla (1) o desde un celular (0) y su tiempo en ms, en orden (el primero ganó).
         Sin nombres ni ids de jugadores; `d` es un número al azar de esa pantalla para contar cuántas pantallas mandan. */
      const st = (await S.get('bz')) || { E: [] };
      if (req.method === 'POST') {
        const d = typeof b.d === 'string' && /^[a-z0-9]{4,12}$/.test(b.d) ? b.d : 'x';
        const v = Math.max(0, Math.min(500, Math.floor(+b.v || 0)));
        let n = 0;
        for (const e of Array.isArray(b.e) ? b.e.slice(0, 60) : []) {
          if (!Array.isArray(e) || e.length < 2 || e.length > 12) continue;
          const p = e.map(x => Array.isArray(x) && (x[0] === 0 || x[0] === 1) && Number.isFinite(+x[1]) && +x[1] >= 0 && +x[1] <= 10000 ? [x[0], Math.floor(+x[1])] : null);
          if (p.includes(null) || !p.some(x => x[0]) || !p.some(x => !x[0])) continue;
          st.E.push([Date.now(), d, v, p]); n++;
        }
        if (st.E.length > 3000) st.E = st.E.slice(-3000);
        if (n) await S.put('bz', st);
        return json({ ok: 1, n });
      }
      /* resumen: cuántas veces ganó la pantalla contra las que le «tocaban» si todos fueran igual de rápidos (r = ganó ÷
         esperado: 1 es parejo) y el tiempo típico (mediana) de la pantalla (ml) y de los celulares (mp); también por pantalla */
      const med = x => { x = x.slice().sort((p, q) => p - q); return x.length ? x[Math.floor(x.length / 2)] : 0; };
      const sum = L => {
        let exp = 0, won = 0; const A = [], B = [];
        for (const e of L) { const p = e[3]; exp += p.filter(x => x[0]).length / p.length; won += p[0][0] ? 1 : 0; for (const x of p) (x[0] ? A : B).push(x[1]); }
        return { n: L.length, won, exp: Math.round(exp * 10) / 10, r: exp ? Math.round(won / exp * 100) / 100 : null, ml: med(A), mp: med(B) };
      };
      const dias = Math.max(1, Math.min(365, +u.searchParams.get('dias') || 365)), t0 = Date.now() - dias * 864e5;
      const L = st.E.filter(e => e[0] >= t0), por = {};
      for (const e of L) (por[e[1]] = por[e[1]] || []).push(e);
      return json({ todo: sum(L), pantallas: Object.keys(por).length, por: Object.values(por).map(sum).sort((x, y) => y.n - x.n), v: [...new Set(L.map(e => e[2]))] });
    }
    if (a === 'censo') {
      /* cuántos jugadores tienen cada logro (solo números, sin nombres): el juego baja de rareza lo que sale fácil.
         Cuenta a quien ya jugó 3 partidas o más; cada perfil cuenta una vez aunque juegue en varios aparatos (pid). */
      const cn = (await S.get('cn')) || { n: 0, c: {} };
      if (req.method !== 'POST') return json({ n: cn.n, c: cn.c });
      const acc = await who(); if (!acc) return json({ e: 'auth' }, 403);
      const pid = typeof b.pid === 'string' && /^[a-z0-9]{6,24}$/.test(b.pid) ? b.pid : b.uid;
      const ids = Array.isArray(b.a) ? [...new Set(b.a.filter(x => typeof x === 'string' && /^[a-z0-9]{2,16}$/.test(x)))].slice(0, 80) : [];
      const g = Math.max(0, Math.min(100000, Math.floor(+b.g || 0)));
      const add = (e, s) => {
        if (!e || !(e.g >= 3)) return;
        cn.n = Math.max(0, cn.n + s);
        for (const id of e.a) { const v = (cn.c[id] || 0) + s; if (v > 0) cn.c[id] = v; else delete cn.c[id]; }
      };
      /* si este aparato antes contaba solo y ahora es parte de un perfil compartido, se quita lo de antes */
      const prev = await S.get('cu:' + b.uid);
      if (prev && prev !== pid && prev === b.uid) { add(await S.get('c:' + prev), -1); await S.delete('c:' + prev); }
      add(await S.get('c:' + pid), -1);
      const e = { a: ids, g, t: Date.now() };
      add(e, 1);
      await S.put('c:' + pid, e); await S.put('cu:' + b.uid, pid); await S.put('cn', cn);
      return json({ n: cn.n, c: cn.c });
    }
    /* ===== copia del perfil en la nube: el perfil viaja cifrado con un código que solo tienen sus aparatos; aquí se
       guarda ese código en la cuenta para poder devolverlo en un rescate aprobado (o al entrar con nombre + PIN) ===== */
    if (a === 'nube') {
      const acc = await who(); if (!acc) return json({ e: 'auth' }, 403);
      if (typeof b.m !== 'string' || !/^([a-z]+-){4}\d{2}$/.test(b.m)) return json({ e: 'datos' }, 400);
      if (acc.m !== b.m) { acc.m = b.m; await S.put('a:' + b.uid, acc); }
      return json({ ok: 1 });
    }
    /* ===== rescate: alguien perdió su perfil (por ejemplo, en modo incógnito); lo pide desde su aparato nuevo con su
       nombre y el creador lo aprueba en persona. Al aprobar: llave nueva para la cuenta (el aparato perdido ya no entra) ===== */
    if (a === 'rescate') {
      const me = await who(); if (!me) return json({ e: 'auth' }, 403);
      const k = nmKey(b.n), uid = k && await S.get('n:' + k); if (!uid) return json({ e: 'nadie' }, 404);
      if (uid === b.uid) return json({ e: 'mismo' }, 409);
      const acc0 = (await S.get('a:' + uid)) || {}, r = rid() + rid(); await S.put('q:' + r, { kind: 'res', uid, nu: b.uid, n: acc0.n || String(b.n).trim().slice(0, 14), t: Date.now(), ok: 0, d: String(b.d || 'Aparato nuevo').slice(0, 40) });
      const L = ((await S.get('rs')) || []).filter(x => x.t > Date.now() - 864e5); L.push({ r, t: Date.now() }); await S.put('rs', L.slice(-20));
      return json({ ok: 1, r });
    }
    if (a === 'rescates' || a === 'rescate-ok') {
      if (!(await this.firmaOk('creador', b.t))) return json({ e: 'auth' }, 403);
      if (a === 'rescates') {
        const out = [];
        for (const x of (await S.get('rs')) || []) {
          const q = await S.get('q:' + x.r); if (!q || q.ok || Date.now() - q.t > 864e5) continue;
          const acc = (await S.get('a:' + q.uid)) || {}, cen = await this.cens(q.uid);
          out.push({ r: x.r, n: q.n, d: q.d, t: q.t, nube: !!acc.m, pin: !!acc.ph, logros: cen ? cen.a.length : 0, partidas: cen ? cen.g : 0 });
        }
        return json({ q: out });
      }
      const q = await S.get('q:' + b.r); if (!q || q.kind !== 'res' || q.ok) return json({ e: 'nada' }, 404);
      if (!b.si) { await S.delete('q:' + b.r); return json({ ok: 1 }); }
      const acc = await S.get('a:' + q.uid); if (!acc) return json({ e: 'nada' }, 404);
      const nk = rid() + rid() + rid(); acc.kh = await sha('k|' + nk); await S.put('a:' + q.uid, acc);
      const cen = await this.cens(q.uid);
      Object.assign(q, { ok: 1, k: nk, m: acc.m || '', f: Math.max(0, Math.min(5000, Math.floor(+b.f || 0))), a: cen ? cen.a : [], g: cen ? cen.g : 0 });
      await S.put('q:' + b.r, q);
      return json({ ok: 1 });
    }
    if (a === 'rescate-estado') {
      /* el aparato nuevo pregunta si ya lo aprobaron (solo él conoce r) */
      const r = u.searchParams.get('r'), q = r && await S.get('q:' + r);
      if (!q || q.kind !== 'res') return json({ e: 'no' });
      if (Date.now() - q.t > 864e5) { await S.delete('q:' + r); return json({ e: 'expiro' }); }
      if (!q.ok) return json({ espera: 1 });
      await S.delete('q:' + r);
      return json({ ok: 1, uid: q.uid, k: q.k, m: q.m, f: q.f, a: q.a, g: q.g, n: q.n });
    }
    /* ===== regalo de fichas del creador: se guarda en la cuenta de ese nombre y le llega al abrir el juego ===== */
    if (a === 'regalo') {
      if (!(await this.firmaOk('creador', b.t))) return json({ e: 'auth' }, 403);
      const k = nmKey(b.n), uid = k && await S.get('n:' + k); if (!uid) return json({ e: 'nadie' }, 404);
      const f = Math.floor(+b.f || 0); if (!(f >= 1 && f <= 5000)) return json({ e: 'datos' }, 400);
      const L = (await S.get('g:' + uid)) || []; L.push({ id: rid(), f, t: Date.now() }); await S.put('g:' + uid, L.slice(-20));
      const acc = (await S.get('a:' + uid)) || {};
      return json({ ok: 1, n: acc.n || String(b.n).slice(0, 14) });
    }
    /* ===== solo el creador: qué tiene guardado un jugador (para ayudarlo) y darle logros a mano ===== */
    if (a === 'jugador' || a === 'darlogros') {
      if (!(await this.firmaOk('creador', b.t))) return json({ e: 'auth' }, 403);
      const k = nmKey(b.n), uid = k && await S.get('n:' + k); if (!uid) return json({ e: 'nadie' }, 404);
      const acc = (await S.get('a:' + uid)) || {};
      if (a === 'jugador') {
        const cen = await this.cens(uid), g = (await S.get('g:' + uid)) || [];
        return json({ n: acc.n || '', desde: acc.t || 0, nube: !!acc.m, pin: !!acc.ph, logros: cen ? cen.a : [], partidas: cen ? cen.g : 0, visto: cen ? cen.t : 0,
          pendiente: { fichas: g.reduce((s, x) => s + (x.f || 0), 0), logros: g.reduce((s, x) => s + (Array.isArray(x.a) ? x.a.length : 0), 0) } });
      }
      const ids = Array.isArray(b.a) ? [...new Set(b.a.filter(x => typeof x === 'string' && /^[a-z0-9]{2,16}$/.test(x)))].slice(0, 80) : [];
      if (!ids.length) return json({ e: 'datos' }, 400);
      /* con un mensaje del creador (dic 2026: los sets de regalo llegan en una caja con su mensaje); solo texto, corto */
      const m = typeof b.m === 'string' ? b.m.replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160) : '';
      const L = (await S.get('g:' + uid)) || []; L.push(Object.assign({ id: rid(), f: 0, a: ids, t: Date.now() }, m ? { m } : {})); await S.put('g:' + uid, L.slice(-20));
      return json({ ok: 1, n: acc.n || String(b.n).slice(0, 14), a: ids.length });
    }
    /* pregunta del día (plan grande, dic 2026): cada quien manda su respuesta con la llave de su grupo (la da la tele;
       no se puede sacar el código del grupo de ella). Se guarda por día y grupo, y además se cuenta en general (sin
       nombres) para que el creador arme preguntas nuevas. Se guardan los últimos 40 días (lo viejo se borra al escribir). */
    if (a === 'dia' || a === 'diaver') {
      const acc = await who(); if (!acc) return json({ e: 'auth' }, 403);
      const d = String(b.d || ''); if (!/^\d{4}-\d\d-\d\d$/.test(d)) return json({ e: 'dia' }, 400);
      const gs = (Array.isArray(b.g) ? b.g : [b.g]).filter(g => typeof g === 'string' && /^[a-f0-9]{16,64}$/.test(g)).slice(0, 2);
      if (a === 'dia') {
        const ans = String(b.a || '').replace(/\s+/g, ' ').trim().slice(0, 40), nm = String(b.n || acc.n || '').slice(0, 14), qi = b.q | 0;
        if (!ans) return json({ e: 'vacia' }, 400);
        for (const g of gs) { const k = 'dg:' + d + ':' + g, L = (await S.get(k)) || {}; if (Object.keys(L).length < 80 || L[b.uid]) { L[b.uid] = [nm, ans, Date.now()]; await S.put(k, L); } }
        if (Math.random() < .05) { const old = new Date(Date.now() - 40 * 864e5).toISOString().slice(0, 10), Lk = await S.list({ prefix: 'dg:', end: 'dg:' + old, limit: 200 }); for (const k of Lk.keys()) await S.delete(k); const Lt = await S.list({ prefix: 'dt:', end: 'dt:' + old, limit: 50 }); for (const k of Lt.keys()) await S.delete(k); }
        const kt = 'dt:' + d, T = (await S.get(kt)) || { q: qi, qt: String(b.qt || '').slice(0, 120), a: {} }, nk = ans.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, '').trim();
        if (nk && !(T.u = T.u || {})[b.uid]) { T.u[b.uid] = 1; T.a[nk] = (T.a[nk] || 0) + 1; await S.put(kt, T); }
      }
      /* dic 2026: se juntan las respuestas de los grupos del jugador (Familia y Amigos) y se le dice si ya está la suya
         (si contestó antes de tener la llave de su grupo, el celular la vuelve a mandar) */
      const L = {};
      for (const g of gs) Object.assign(L, (await S.get('dg:' + d + ':' + g)) || {});
      return json({ ok: 1, me: L[b.uid] ? 1 : 0, L: Object.values(L).sort((x, y) => x[2] - y[2]).map(x => [x[0], x[1]]) });
    }
    /* el creador ve lo más contestado de los últimos días (para armar preguntas nuevas) */
    if (a === 'diatop') {
      if (!(await this.firmaOk('creador', b.t))) return json({ e: 'auth' }, 403);
      const out = [];
      for (let i = 0; i < 14; i++) { const t = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10), T = await S.get('dt:' + t); if (T) out.push({ d: t, q: T.qt, n: Object.keys(T.u || {}).length, top: Object.entries(T.a).sort((x, y) => y[1] - x[1]).slice(0, 10) }); }
      return json({ ok: 1, L: out });
    }
    if (a === 'regalos') {
      /* el jugador cobra sus regalos (una sola vez: se borran al dárselos) */
      const acc = await who(); if (!acc) return json({ e: 'auth' }, 403);
      /* los logros regalados solo se entregan a celulares que ya saben cobrarlos (lg); a los demás se les guardan */
      const L = (await S.get('g:' + b.uid)) || [], give = L.filter(x => b.lg || !(Array.isArray(x.a) && x.a.length)), keep = L.filter(x => !give.includes(x));
      if (give.length) { if (keep.length) await S.put('g:' + b.uid, keep); else await S.delete('g:' + b.uid); }
      return json({ g: give });
    }
    /* ===== PIN del anfitrión y código del creador: solo aquí se revisan (en el repo no hay nada de ellos) ===== */
    if (a === 'arranque') return this.arranque(b, env);
    if (a === 'anfitrion' || a === 'creador') return this.clave(a, b, req);
    if (a === 'anfitrion-ok' || a === 'creador-ok') return json({ ok: await this.firmaOk(a.slice(0, -3), b.t) ? 1 : 0 });
    return json({ e: '?' }, 404);
  }
  /* poner (o cambiar) las huellas del PIN y del código. Solo con la llave de arranque, que sirve UNA vez:
     en el código solo está la huella de esa llave (ARRANQUE_KH) y quien la tiene manda las huellas ya hechas. */
  async arranque(b, env) {
    const S = this.ctx.storage, kh = (env && env.ARRANQUE_KH) || ARRANQUE_KH;
    if (!kh || typeof b.b !== 'string' || b.b.length < 20) return json({ e: 'auth' }, 403);
    if (await sha('arranque|' + b.b) !== kh) return json({ e: 'auth' }, 403);
    if ((await S.get('arr')) === kh) return json({ e: 'usada' }, 409);
    const ok = h => h && typeof h.s === 'string' && h.s.length >= 16 && /^[0-9a-f]{64}$/.test(h.h || '');
    if (!ok(b.adm) || !ok(b.cre)) return json({ e: 'datos' }, 400);
    await S.put('k:anfitrion', { s: b.adm.s, h: b.adm.h }); await S.put('k:creador', { s: b.cre.s, h: b.cre.h });
    await S.put('firma', rid() + rid() + rid()); /* firma nueva: las llaves de antes ya no sirven */
    await S.put('arr', kh);
    return json({ ok: 1 });
  }
  /* revisar el PIN (o el código). Sin espera entre intentos (lo pidió el dueño), pero con 30 malos al día en total ya
     nadie más entra ese día (el anfitrión que ya tenía llave sigue igual): así no se puede adivinar probando miles.
     Si está bien, regresa una llave firmada. */
  async clave(k, b, req) {
    const S = this.ctx.storage, rec = await S.get('k:' + k);
    if (!rec) return json({ e: 'sinclave' }, 503);
    const dia = new Date().toISOString().slice(0, 10), lg = (await S.get('lg:' + k)) || { d: dia, n: 0 };
    if (lg.d !== dia) { lg.d = dia; lg.n = 0; }
    if (lg.n >= 30) return json({ e: 'bloqueado', s: 3600 }, 429);
    const v = k === 'creador' ? String(b.c || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '') : String(b.pin || '');
    if (!v || v.length > 60 || await lenta(v, rec.s) !== rec.h) {
      lg.n++; await S.put('lg:' + k, lg);
      return json({ e: 'mal', q: Math.max(0, 30 - lg.n) }, 403);
    }
    return json({ ok: 1, t: await this.firmar(k) });
  }
  /* lo que el conteo de logros sabe de una cuenta (qué logros tiene y cuántas partidas jugó) */
  async cens(uid) { const S = this.ctx.storage, pid = (await S.get('cu:' + uid)) || uid; return await S.get('c:' + pid); }
  /* llave = vence.firma (dura 400 días) */
  async firmar(k) { const exp = Date.now() + 400 * 864e5; return exp + '.' + await hmac(await this.ctx.storage.get('firma'), k + '|' + exp); }
  async firmaOk(k, t) {
    if (typeof t !== 'string' || !/^\d{12,14}\.[0-9a-f]{64}$/.test(t)) return false;
    const [exp, f] = t.split('.'); if (+exp < Date.now()) return false;
    const sec = await this.ctx.storage.get('firma'); if (!sec) return false;
    return f === await hmac(sec, k + '|' + exp);
  }
}
/* huella de la llave de arranque (la llave misma no está en ningún archivo) */
const ARRANQUE_KH = 'fd1ede1ce78755b52daf273dddc171c261fa08222b0c46988251286756d2e23b';
/* huella lenta con sal (la misma que se usa al poner los valores nuevos) */
async function lenta(v, s) {
  const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(v), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(s), iterations: 10000 }, km, 256);
  return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function hmac(sec, msg) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map(x => x.toString(16).padStart(2, '0')).join('');
}

/* ===================== IA: ¿lo que escribieron significa lo mismo que una respuesta del tablero? (v94) =====================
   Lo pidió el dueño (dic 2026): «siempre nos enojamos porque ponemos respuestas similares y no las cuentan». La tele pregunta
   aquí solo cuando lo que escribieron NO salió igual en el tablero. Usa la IA de Cloudflare (Workers AI, lo gratis del día);
   solo le llega la pregunta, lo que escribieron y las respuestas del tablero (nunca nombres). Contesta {i, s}: i = número de
   la respuesta (desde 0) o -1 si ninguna, s = 'alto' | 'medio' | 'bajo'. Si algo falla: {e}, y la tele sigue como siempre. */
const IA_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
/* Listo para cambiar a Claude (lo pidió el dueño: «déjala lista para cambiar a Claude después si se equivoca mucho»). Está APAGADO:
   solo se usa si en Cloudflare se guarda el secreto ANTHROPIC_API_KEY (npx wrangler secret put ANTHROPIC_API_KEY) Y la variable
   IA_MOTOR = "claude" (en [vars] de wrangler.toml). Sin las dos, sigue la IA de Cloudflare. Si Claude falla, también la de Cloudflare. */
const IA_CLAUDE = 'claude-haiku-5-5';
async function iaPedir(env, sys, user) {
  if (env.ANTHROPIC_API_KEY && env.IA_MOTOR === 'claude') {
    try {
      const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 0, timeout: 3500 });
      const r = await client.messages.create({ model: IA_CLAUDE, max_tokens: 60, system: sys, messages: [{ role: 'user', content: user }] });
      const out = r.content.filter(b => b.type === 'text').map(b => b.text).join('');
      if (out) return out;
    } catch (e) { if (!env.AI) throw e }
  }
  if (!env.AI) throw new Error('sin-ia');
  const r = await env.AI.run(IA_MODEL, { messages: [{ role: 'system', content: sys }, { role: 'user', content: user }], max_tokens: 40, temperature: 0 });
  return String(r && (r.response != null ? (typeof r.response === 'string' ? r.response : JSON.stringify(r.response)) : '') || '');
}
const IAC = new Map(), IAR = new Map();
const iaClean = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u001f<>"\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
async function iaJuzgar(req, env) {
  if (!env.AI && !(env.ANTHROPIC_API_KEY && env.IA_MOTOR === 'claude')) return json({ e: 'sin-ia' });
  let b; try { b = await req.json() } catch (e) { return json({ e: 'mal' }, 400) }
  const q = iaClean(b.q, 160), t = iaClean(b.t, 40), a = Array.isArray(b.a) ? b.a.slice(0, 10).map(x => iaClean(x, 90)) : [];
  if (!q || !t || a.length < 2) return json({ e: 'mal' }, 400);
  /* como mucho 40 preguntas por minuto desde el mismo lugar */
  const ip = req.headers.get('CF-Connecting-IP') || 'x', now = Date.now(), m = Math.floor(now / 60000), rk = ip + '|' + m;
  const n = (IAR.get(rk) || 0) + 1; IAR.set(rk, n); if (IAR.size > 500) for (const k of IAR.keys()) if (!k.endsWith('|' + m)) IAR.delete(k);
  if (n > 40) return json({ e: 'muchas' }, 429);
  const ck = (q + '|' + t + '|' + a.join('|')).toLowerCase();
  if (IAC.has(ck)) return json(IAC.get(ck));
  const lista = a.map((x, i) => `${i + 1}) ${x}`).join('\n');
  const sys = 'Eres el juez de un juego de concurso tipo «100 personas dijeron» en México. Decides si lo que escribió un jugador ' +
    'significa lo mismo que alguna respuesta del tablero. Cuenta si es la misma idea aunque esté escrito distinto: sinónimos, ' +
    'palabras de México, diminutivos, plural o singular, faltas de ortografía, una forma más corta o más larga de decir lo mismo, ' +
    'o algo que claramente pertenece a esa respuesta. NO cuenta si es una idea distinta, aunque se parezca o sea del mismo tema. ' +
    'Contesta SOLO un JSON de una línea: {"n": número de la respuesta que significa lo mismo o 0 si ninguna, "seguro": "alto" si no hay duda, ' +
    '"medio" si se podría discutir, "bajo" si casi seguro que no}.';
  const user = `Pregunta: ${q}\nRespuestas del tablero:\n${lista}\nEl jugador escribió: «${t}»`;
  let out = '';
  try {
    out = await iaPedir(env, sys, user);
  } catch (e) { return json({ e: 'ia', m: String(e && e.message || e).slice(0, 80) }) }
  const mm = out.match(/\{[^{}]*\}/); let o = null; try { o = mm ? JSON.parse(mm[0]) : null } catch (e) { o = null }
  if (!o) return json({ e: 'raro' });
  const k = Math.round(+o.n || 0), sg = String(o.seguro || '').toLowerCase();
  const res = { i: k >= 1 && k <= a.length ? k - 1 : -1, s: sg.startsWith('alt') ? 'alto' : sg.startsWith('med') ? 'medio' : 'bajo' };
  IAC.set(ck, res); if (IAC.size > 800) IAC.delete(IAC.keys().next().value);
  return json(res);
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (u.pathname === '/mq') return env.RELEVO.get(env.RELEVO.idFromName('todo')).fetch(req);
    if (u.pathname.startsWith('/cuenta/')) {
      /* el límite de intentos del PIN es por lugar: se le pasa de dónde viene (sin guardarlo en otro lado) */
      const r = new Request(req); r.headers.set('x-ip', req.headers.get('CF-Connecting-IP') || 'x');
      return env.CUENTAS.get(env.CUENTAS.idFromName('todas')).fetch(r);
    }
    if (u.pathname === '/ia/juzgar' && req.method === 'POST') return iaJuzgar(req, env);
    if (u.pathname === '/') return json({ ok: 1, juego: '100 Familiares Dijeron' });
    return json({ e: '?' }, 404);
  }
};
