"""PIN del anfitrión y código del creador SOLO PARA LAS PRUEBAS.

El PIN y el código de verdad solo los conoce el servidor propio (en el repo no hay nada de ellos). En las pruebas,
el juego le pregunta al servidor de prueba (127.0.0.1:8787) y aquí se contesta por él: con el PIN y el código
inventados de abajo dice que sí, con cualquier otro que no. Así las pruebas no necesitan el servidor ni el PIN real.

Basta con importar este archivo (from pinprueba import PIN,CRE): desde ese momento todos los navegadores que abra
Playwright (b.new_context / b.new_page) ya traen esto. Las pruebas del servidor de verdad (tpin) ponen
pinprueba.REAL = True antes de abrir navegadores, y entonces las preguntas sí llegan al servidor de prueba.
"""
import asyncio, hashlib, json, re, unicodedata

PIN = '7391'                    # PIN de anfitrión inventado (no es el real)
CRE = 'Codigo de prueba 100'    # código del creador inventado (no es el real)
REAL = False                    # True: no se contesta aquí, va al servidor de prueba (wrangler dev)

_norm = lambda c: re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', str(c).lower()))
_tok = lambda k: '9999999999999.' + hashlib.sha256(('prueba|' + k).encode()).hexdigest()
TOK = {'anfitrion': _tok('anfitrion'), 'creador': _tok('creador')}
_CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
         'Access-Control-Allow-Headers': 'content-type'}
_URL = re.compile(r'^http://(?:127\.0\.0\.1|localhost):8787/cuenta/(anfitrion|creador)(-ok)?$')


async def _server(route):
    rq = route.request
    if rq.method == 'OPTIONS':
        return await route.fulfill(status=204, headers=_CORS)
    m = _URL.match(rq.url)
    k, ok_ = m.group(1), bool(m.group(2))
    try:
        b = json.loads(rq.post_data or '{}')
    except Exception:
        b = {}
    if ok_:
        r = {'ok': 1 if b.get('t') == TOK[k] else 0}
    elif (k == 'anfitrion' and str(b.get('pin', '')) == PIN) or (k == 'creador' and _norm(b.get('c', '')) == _norm(CRE)):
        r = {'ok': 1, 't': TOK[k]}
    else:
        r = {'e': 'mal', 'q': 4}
    await route.fulfill(status=200, headers=dict(_CORS, **{'content-type': 'application/json'}), body=json.dumps(r))


async def prep(ctx):
    """Le pone el PIN de prueba a un navegador (contexto) que ya existe."""
    if not REAL:
        await ctx.route(_URL, _server)
    # la presentación de equipos y el final animado (v76) tardan unos 30 s: se apagan en las pruebas que no son de eso
    # (las de eso ponen localStorage j-e2 = 1)
    await ctx.add_init_script("try{if(localStorage.getItem('j-e2')===null)localStorage.setItem('j-e2','0')}catch(e){}")
    # (plan grande, dic 2026) la tarjetita del cumpleaños y los eventos de temporada (decoración, piñata, regalos) también
    # se apagan; tdia y tev los prenden (quitan bt-bdno / ponen ev-test=navidad); la pregunta de oro también (toro la prende)
    await ctx.add_init_script("try{if(localStorage.getItem('bt-bdno')===null)localStorage.setItem('bt-bdno','1');if(localStorage.getItem('ev-test')===null)localStorage.setItem('ev-test','off');if(localStorage.getItem('j-oro')===null)localStorage.setItem('j-oro','0');if(localStorage.getItem('bt-gvn')===null)localStorage.setItem('bt-gvn','0');if(localStorage.getItem('j-c2v')===null)localStorage.setItem('j-c2v','0');if(localStorage.getItem('bt-tuto')===null)localStorage.setItem('bt-tuto','1');if(localStorage.getItem('cre-b1')===null)localStorage.setItem('cre-b1','1')}catch(e){}")
    return ctx


# lo que Playwright entrega "a mano" Chrome lo puede tratar como si viniera de internet y no dejarlo hablar con
# los servidores de prueba de 127.0.0.1; esto le quita esa revisión (solo en los navegadores de las pruebas)
_FLAG = '--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'


def _patch():
    from playwright.async_api import Browser, BrowserType
    if getattr(Browser, '_pin_prueba', False):
        return
    orig, launch = Browser.new_context, BrowserType.launch

    async def _launch(self, *a, **kw):
        kw['args'] = list(kw.get('args') or []) + [_FLAG]
        return await launch(self, *a, **kw)

    async def new_context(self, *a, **kw):
        return await prep(await orig(self, *a, **kw))

    async def new_page(self, *a, **kw):
        ctx = await new_context(self, *a, **kw)
        pg = await ctx.new_page()

        async def _close(_):
            try:
                await ctx.close()
            except Exception:
                pass  # el navegador ya se cerró
        pg.on('close', lambda _: asyncio.ensure_future(_close(_)))
        return pg

    Browser.new_context, Browser.new_page, Browser._pin_prueba = new_context, new_page, True
    BrowserType.launch = _launch


_patch()
