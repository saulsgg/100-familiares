"""PIN del anfitrión y código del creador SOLO PARA LAS PRUEBAS.

El juego publicado trae solo la huella (hash) del PIN real (ADM_KH) y del código del creador (CRE_KH).
Para que las pruebas no necesiten el PIN real, aquí hay un PIN y un código inventados, y cada navegador
que abren las pruebas cambia esas dos huellas por las de prueba al cargar app.js y juego.html.
Los archivos del repo no se tocan: el juego publicado sigue aceptando solo el PIN real.

Basta con importar este archivo (from pinprueba import PIN,CRE): desde ese momento todos los
navegadores que abra Playwright (b.new_context / b.new_page) ya traen el cambio.
"""
import asyncio, hashlib, os, re, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..')) + '/'

PIN = '7391'                    # PIN de anfitrión inventado (no es el real)
CRE = 'Codigo de prueba 100'    # código del creador inventado (no es el real)


def _adm(pin):
    k = hashlib.sha256(('100familiares-anfitrion:' + pin).encode()).hexdigest()
    return hashlib.sha256(k.encode()).hexdigest()


def _cre(code):
    v = re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', code.lower()))
    return hashlib.pbkdf2_hmac('sha256', v.encode(), b'100familiares-creador', 150000).hex()


ADM_T, CRE_T = _adm(PIN), _cre(CRE)

# por si acaso: el PIN de prueba no puede ser el mismo que el real (si lo fuera, cambia PIN arriba)
_src = open(ROOT + 'app.js', encoding='utf-8').read()
_real = re.search(r"const ADM_KH='([0-9a-f]{64})'", _src).group(1)
_realc = re.search(r"const CRE_KH='([0-9a-f]{64})'", _src).group(1)
if ADM_T == _real or CRE_T == _realc:
    raise SystemExit('NO PASÓ: el PIN o el código de prueba coincide con el real; cambia PIN/CRE en pinprueba.py')

_URL = re.compile(r'^http://(?:127\.0\.0\.1|localhost):8790/(?:[^?#]*/)?(?:app\.js|juego\.html)(?:[?#].*)?$')


async def _swap(route):
    r = await route.fetch()
    body = await r.text()
    body = re.sub(r"(const ADM_KH=')[0-9a-f]{64}'", lambda m: m.group(1) + ADM_T + "'", body)
    body = re.sub(r"(const CRE_KH=')[0-9a-f]{64}'", lambda m: m.group(1) + CRE_T + "'", body)
    await route.fulfill(response=r, body=body)


async def prep(ctx):
    """Le pone el PIN de prueba a un navegador (contexto) que ya existe."""
    await ctx.route(_URL, _swap)
    return ctx


# lo que Playwright entrega "a mano" Chrome lo trata como si viniera de internet y ya no lo deja hablar con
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
