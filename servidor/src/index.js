/* ===================== SERVIDOR PROPIO DE 100 FAMILIARES (Cloudflare) =====================
   Un "relevo" de mensajes parecido a MQTT pero por WebSocket:
   - el juego (pantalla y celulares) se manda mensajes por aquí, cerca de México y rápido;
   - lo "retenido" (tablas de los grupos, perfiles) se queda guardado de verdad.
   Además: nombres únicos y cuentas (ver Cuentas, más abajo). */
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
    const a = u.pathname.split('/').pop();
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
    return json({ e: '?' }, 404);
  }
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (u.pathname === '/mq') return env.RELEVO.get(env.RELEVO.idFromName('todo')).fetch(req);
    if (u.pathname.startsWith('/cuenta/')) return env.CUENTAS.get(env.CUENTAS.idFromName('todas')).fetch(req);
    if (u.pathname === '/') return json({ ok: 1, juego: '100 Familiares Dijeron' });
    return json({ e: '?' }, 404);
  }
};
