#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Voz del conductor (demo): genera sounds/voz/<id>.mp3 y fuente/voz/frases.json.

Uso (desde la raíz del repo):
  python3 fuente/voz/generar.py               todas las frases con la voz escogida (VOZ)
  python3 fuente/voz/generar.py robo oro      solo esas frases
  python3 fuente/voz/generar.py --opciones    una muestra por cada voz candidata
                                              (fuente/rediseno/noche/voz/opciones/)
  python3 fuente/voz/generar.py --voz claude  todas las frases con otra voz de VOCES

Necesita: pip install kokoro-onnx==0.6.1 "sherpa-onnx<2" pyloudnorm scipy
          y ffmpeg (con libmp3lame y soxr).
Los modelos se bajan solos (de GitHub) a una carpeta fuera del repo:
  ~/.cache/cien-familiares-voz   (o la que diga la variable VOZ_MODELOS).
Ver fuente/voz/LEEME.txt.
"""
import hashlib, json, os, subprocess, sys, tarfile, tempfile, urllib.request
from pathlib import Path

import numpy as np
import pyloudnorm
from scipy.ndimage import minimum_filter1d
from scipy.signal import fftconvolve, lfilter

REPO = Path(__file__).resolve().parents[2]
SALIDA = REPO / 'sounds' / 'voz'
JSON = REPO / 'fuente' / 'voz' / 'frases.json'
OPC = REPO / 'fuente' / 'rediseno' / 'noche' / 'voz' / 'opciones'
MODELOS = Path(os.environ.get('VOZ_MODELOS') or (Path.home() / '.cache' / 'cien-familiares-voz'))

KOKORO_URL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
KOKORO = {  # archivo: sha256
    'kokoro-v1.0.onnx': '7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5',
    'voices-v1.0.bin': 'bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d',
}
PIPER_URL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-{}.tar.bz2'
PIPER = {
    'es_MX-claude-high': 'ec33fb689c248fe64810aab564cba97babf0f506672cfd404928d46e751a4721',
    'es_MX-ald-medium': 'c60cf7bc853eb01a875fba0756523fecf9d9f46c763b19785d223fc981fb4fb6',
}

# Voces candidatas. vel = rapidez (1 = normal); tono = semitonos (se toca un poquito más rápido y se compensa la
# rapidez: la voz queda un poco más aguda y alegre, sin efectos raros).
VOCES = {
    'alex':   dict(motor='kokoro', voz='em_alex', vel=1.12, tono=0.8, nombre='kokoro-em_alex'),
    'dora':   dict(motor='kokoro', voz='ef_dora', vel=1.12, tono=0.5, nombre='kokoro-ef_dora'),
    'claude': dict(motor='piper', voz='es_MX-claude-high', vel=1.10, tono=0.0, nombre='piper-es_MX-claude-high'),
    'ald':    dict(motor='piper', voz='es_MX-ald-medium', vel=1.10, tono=0.5, nombre='piper-es_MX-ald-medium'),
}
VOZ = 'alex'  # la escogida

# (id, texto en pantalla, opciones)
#  di:  lo que se dice, por pedazos; un número = pausa en ms (por defecto, el texto tal cual)
#  ph:  (solo Kokoro) fonemas en vez del texto. Truco para que se oiga bien la «r» del principio (sola, Kokoro
#       la dice como «dr»): se dice con algo extra y luego se corta, según `corte`:
#         'vocal'   quita la «a» de adelante;  'primera'  se queda solo con la primera palabra.
#  vel: rapidez de esa frase (se multiplica por la de la voz)
FRASES = [
    ('bienvenida', '¡Bienvenidos a Cien Familiares Dijeron!', {}),
    ('encuestamos', '¡Encuestamos a cien personas!', {}),
    ('gente', '¡Y la gente dijo…!', {'di': ['¡Y la gente dijo...!']}),
    ('robo', '¡Robo!', {'ph': 'ˈa, rrˈoβo, rˈoβo!', 'corte': ['vocal', 'primera']}),
    ('relampago', '¡Ronda Relámpago!', {'ph': 'ˈa, rˈonda relˈampaɣo!', 'corte': ['vocal']}),
    ('ganaron', '¡Ganaron!', {}),
    ('primera', '¡Primera ronda!', {}),
    ('doble', '¡Ronda doble!', {'ph': 'ˈa, rˈonda ðˈoβle!', 'corte': ['vocal']}),
    ('triple', '¡Ronda triple!', {'ph': 'ˈa, rˈonda tɾˈiple!', 'corte': ['vocal']}),
    ('boton', '¡Al botón!', {}),
    ('tablero', '¡Está en el tablero!', {}),
    ('notablero', '¡No está en el tablero!', {}),
    ('uno', '¡La número uno!', {}),
    ('tiempo', '¡Se acabó el tiempo!', {}),
    ('robar', '¡Tienen una oportunidad para robar!', {}),
    ('sellevan', '¡Se llevan los puntos!', {}),
    ('empate', '¡Empate!', {}),
    ('oro', 'Atención… ésta es… ¡la pregunta de oro!',
     {'di': ['Atención...', 520, 'ésta es...', 420, '¡la pregunta de oro!'], 'vel': 0.9}),
    ('siguiente', '¡Vamos con la siguiente pregunta!', {}),
    ('destapen', '¡Destapen el tablero!', {}),
    ('buena', '¡Qué buena respuesta!', {}),
    ('tache', '¡Tache!', {}),
    ('trestaches', '¡Tres taches!', {}),
    ('remontada', '¡Qué remontada!', {}),
    ('otravez', '¿Jugamos otra vez?', {}),
    ('q_posada', 'Encuestamos a cien personas: menciona algo que no puede faltar en una posada.',
     {'di': ['¡Encuestamos a cien personas!', 260, 'Menciona algo que no puede faltar en una posada.'], 'vel': 0.97}),
    ('r_pinata', '¡Piñata!', {}),
    ('r_ponche', '¡Ponche!', {}),
    ('r_tamales', '¡Tamales!', {}),
    ('r_villancicos', '¡Villancicos!', {}),
    ('r_aguinaldo', '¡Aguinaldo!', {}),
]
MUESTRA = ['bienvenida', 'encuestamos', 'robo']  # las de --opciones

LUFS = -16.0      # volumen de todas las frases
TECHO = -1.5      # dBFS, lo más alto que puede llegar un pico
KBPS = '48k'      # mp3 mono
INICIO_MS = 8     # silencio que se deja al principio (menos de 20 ms)
FINAL_MS = 80     # silencio que se deja al final


# ---------------------------------------------------------------- modelos
def bajar(url, dest, sha):
    if dest.exists() and hashlib.sha256(dest.read_bytes()).hexdigest() == sha:
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    print('bajando', url)
    tmp = dest.with_suffix(dest.suffix + '.part')
    with urllib.request.urlopen(url) as r, open(tmp, 'wb') as f:
        while True:
            b = r.read(1 << 20)
            if not b:
                break
            f.write(b)
    h = hashlib.sha256(tmp.read_bytes()).hexdigest()
    if h != sha:
        tmp.unlink()
        sys.exit(f'el archivo bajado no es el esperado: {url}')
    tmp.rename(dest)


class Motor:
    def __init__(self, cfg):
        self.cfg = cfg
        if cfg['motor'] == 'kokoro':
            from kokoro_onnx import Kokoro
            d = MODELOS / 'kokoro'
            for n, sha in KOKORO.items():
                bajar(KOKORO_URL + n, d / n, sha)
            self.k = Kokoro(str(d / 'kokoro-v1.0.onnx'), str(d / 'voices-v1.0.bin'))
            self.sr = 24000
        else:
            import sherpa_onnx
            n = cfg['voz']
            d = MODELOS / ('vits-piper-' + n)
            if not (d / (n + '.onnx')).exists():
                tb = MODELOS / ('vits-piper-' + n + '.tar.bz2')
                bajar(PIPER_URL.format(n), tb, PIPER[n])
                with tarfile.open(tb) as t:
                    t.extractall(MODELOS, filter='data')
            vits = sherpa_onnx.OfflineTtsVitsModelConfig(
                model=str(d / (n + '.onnx')), tokens=str(d / 'tokens.txt'), data_dir=str(d / 'espeak-ng-data'))
            self.tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(
                model=sherpa_onnx.OfflineTtsModelConfig(vits=vits, num_threads=4)))
            self.sr = self.tts.sample_rate

    def decir(self, texto, vel, fonemas=False):
        if self.cfg['motor'] == 'kokoro':
            # es-419 = español de Latinoamérica («cien» con s, no con z)
            a, _ = self.k.create(texto, voice=self.cfg['voz'], speed=vel, lang='es-419', trim=True,
                                 is_phonemes=fonemas)
        else:
            a = self.tts.generate(texto, sid=0, speed=vel).samples
        return np.asarray(a, dtype=np.float32)


# ---------------------------------------------------------------- audio
def db(x):
    return 20 * np.log10(np.maximum(x, 1e-9))


def energia(a, sr):
    """Volumen en tramos de 5 ms, en dB contra el más fuerte."""
    h = int(sr * 0.005)
    n = len(a) // h
    e = db(np.sqrt(np.mean(a[:n * h].reshape(n, h) ** 2, axis=1)))
    return e - e.max(), h


def tras_vocal(a, sr, caida=14):
    """Donde termina la primera vocal (para quitar la «a» de adelante)."""
    e, h = energia(a, sr)
    i = int(np.argmax(e > -10))
    while i < len(e) and e[i] > -caida:
        i += 1
    return i * h


def primera_palabra(a, sr, caida=12):
    """Donde termina la primera de dos palabras iguales: el tramo más callado a la mitad, y de ahí
    hacia atrás hasta que acaba la vocal."""
    e, h = energia(a, sr)
    n = len(e)
    i = int(n * .35) + int(np.argmin(e[int(n * .35):int(n * .6)]))
    while i > 0 and e[i] < -caida:
        i -= 1
    return (i + 1) * h


def ffmpeg(a, sr, filtro, sr_out=None):
    with tempfile.TemporaryDirectory() as d:
        i, o = Path(d) / 'i.wav', Path(d) / 'o.wav'
        escribir_wav(i, a, sr)
        cmd = ['ffmpeg', '-v', 'error', '-y', '-i', str(i), '-af', filtro, '-ac', '1']
        cmd += ['-ar', str(sr_out or sr), '-c:a', 'pcm_f32le', str(o)]
        subprocess.run(cmd, check=True)
        return leer_wav(o)


def escribir_wav(p, a, sr):
    """WAV de 32 bits flotante, a mano (sin más paquetes)."""
    a = np.asarray(a, dtype='<f4')
    with open(p, 'wb') as f:
        n = len(a) * 4
        f.write(b'RIFF' + (36 + n).to_bytes(4, 'little') + b'WAVEfmt ' + (16).to_bytes(4, 'little'))
        f.write((3).to_bytes(2, 'little') + (1).to_bytes(2, 'little') + int(sr).to_bytes(4, 'little'))
        f.write((int(sr) * 4).to_bytes(4, 'little') + (4).to_bytes(2, 'little') + (32).to_bytes(2, 'little'))
        f.write(b'data' + n.to_bytes(4, 'little') + a.tobytes())


def leer_wav(p):
    b = Path(p).read_bytes()
    i = 12
    sr, fmt, bits, data = None, None, None, None
    while i < len(b):
        k, n = b[i:i + 4], int.from_bytes(b[i + 4:i + 8], 'little')
        if k == b'fmt ':
            fmt = int.from_bytes(b[i + 8:i + 10], 'little')
            sr = int.from_bytes(b[i + 12:i + 16], 'little')
            bits = int.from_bytes(b[i + 22:i + 24], 'little')
        elif k == b'data':
            data = b[i + 8:i + 8 + n]
        i += 8 + n + (n & 1)
    flotante = bits == 32 and fmt in (3, 0xFFFE)
    a = np.frombuffer(data, '<f4' if flotante else '<i2').astype(np.float32)
    if not flotante:
        a /= 32768
    return a, sr


def eco_de_estudio(sr):
    """Respuesta de un cuarto chico (reverberación corta y oscura)."""
    rng = np.random.default_rng(7)
    n = int(0.5 * sr)
    t = np.arange(n) / sr
    cola = rng.standard_normal(n) * np.exp(-6.91 * t / 0.28)        # RT60 = 0.28 s
    al = np.exp(-2 * np.pi * 4500 / sr)
    cola = lfilter([1 - al], [1, -al], cola)                        # más oscura
    ir = np.zeros(int(0.012 * sr) + n)
    ir[int(0.012 * sr):] = cola                                     # 12 ms antes de la cola
    for ms, g in ((5, .55), (9, .4), (14, .3), (21, .22)):          # primeros rebotes
        ir[int(ms / 1000 * sr)] += g * np.max(np.abs(cola))
    return ir / np.sqrt(np.sum(ir ** 2))


def limitar(a, sr, techo_db):
    techo = 10 ** (techo_db / 20)
    nec = np.minimum(1.0, techo / np.maximum(np.abs(a), 1e-9))
    g = minimum_filter1d(nec, size=2 * int(0.003 * sr) + 1)        # mira 3 ms adelante
    r = np.exp(-1 / (0.06 * sr))                                    # suelta en 60 ms
    out = np.empty_like(g)
    v = 1.0
    for i, x in enumerate(g):
        v = x if x < v else x + (v - x) * r
        out[i] = v
    return a * out


def procesar(a, sr, f):
    pad = np.zeros(int(0.25 * sr), np.float32)
    a = np.concatenate([pad, a / max(1e-6, np.max(np.abs(a))) * 0.7, pad])
    # tono: se toca un poquito más rápido (sube el tono sin efectos raros; la rapidez ya se compensó)
    filtros = [f'asetrate={round(sr * f)}', f'aresample={sr}:resampler=soxr'] if f != 1 else []
    filtros += ['highpass=f=85',
                'equalizer=f=280:t=q:w=1.0:g=-2',           # menos «caja»
                'equalizer=f=3200:t=q:w=0.9:g=3.5',         # presencia
                'highshelf=f=6500:g=2',                     # aire
                'acompressor=threshold=-20dB:ratio=3:attack=4:release=90:knee=4:makeup=2']
    a, sr = ffmpeg(a, sr, ','.join(filtros))
    ir = eco_de_estudio(sr)
    a = a + fftconvolve(a, ir)[:len(a)] * 10 ** (-19 / 20)       # reverberación sutil
    medir = np.tile(a, int(np.ceil(1.5 * sr / len(a))) + 1)
    lu = pyloudnorm.Meter(sr).integrated_loudness(medir)
    a = a * 10 ** ((LUFS - lu) / 20)
    a = limitar(a, sr, TECHO)
    return recortar(a, sr), sr


def recortar(a, sr):
    pico = np.max(np.abs(a))
    s = np.where(np.abs(a) > pico * 10 ** (-40 / 20))[0]
    i0 = max(0, s[0] - int(INICIO_MS / 1000 * sr))
    e = np.where(np.abs(a) > 10 ** (-50 / 20))[0]
    i1 = min(len(a), e[-1] + int(FINAL_MS / 1000 * sr))
    a = a[i0:i1].copy()
    fi = int(0.004 * sr)
    a[:fi] *= np.linspace(0, 1, fi)
    fo = int(0.06 * sr)
    a[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    return a


def a_mp3(a, sr, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / 'a.wav'
        escribir_wav(w, a, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(w), '-ac', '1', '-ar', str(sr),
                        '-c:a', 'libmp3lame', '-b:a', KBPS, '-map_metadata', '-1', str(dest)], check=True)


def ms_mp3(p):
    """Duración real (ya decodificado, sin el retraso del codificador)."""
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / 'a.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(p), '-c:a', 'pcm_f32le', str(w)], check=True)
        a, sr = leer_wav(w)
    return round(len(a) / sr * 1000), a, sr


# ---------------------------------------------------------------- frases
def frase(m, cfg, fid):
    _, t, o = next(f for f in FRASES if f[0] == fid)
    f = 2 ** (cfg['tono'] / 12)
    vel = cfg['vel'] * o.get('vel', 1.0) / f   # el cambio de tono la acelera f veces
    if o.get('ph') and cfg['motor'] == 'kokoro':
        a = m.decir(o['ph'], vel, fonemas=True)
        if 'vocal' in o['corte']:
            a = a[tras_vocal(a, m.sr):]
        if 'primera' in o['corte']:
            a = a[:primera_palabra(a, m.sr)]
        trozos = [a]
    else:
        trozos = []
        for p in o.get('di', [t]):
            if isinstance(p, (int, float)):
                trozos.append(np.zeros(int(p / 1000 * m.sr * f), np.float32))
            else:
                trozos.append(m.decir(p, vel))
    return procesar(np.concatenate(trozos), m.sr, f)


def main():
    args = sys.argv[1:]
    voz = VOZ
    if '--voz' in args:
        i = args.index('--voz')
        voz = args[i + 1]
        del args[i:i + 2]
    if '--opciones' in args:
        hueco = None
        for n, (k, cfg) in enumerate(VOCES.items(), 1):
            m = Motor(cfg)
            partes = []
            for fid in MUESTRA:
                a, sr = frase(m, cfg, fid)
                hueco = np.zeros(int(0.7 * sr), np.float32)
                partes += [a, hueco]
            dest = OPC / f'{n}_{cfg["nombre"]}.mp3'
            a_mp3(np.concatenate(partes[:-1]), sr, dest)
            print('muestra', dest.relative_to(REPO))
        return
    cfg = VOCES[voz]
    m = Motor(cfg)
    datos = json.loads(JSON.read_text('utf-8')) if JSON.exists() else {}
    ids = args or [f[0] for f in FRASES]
    for fid in ids:
        a, sr = frase(m, cfg, fid)
        dest = SALIDA / f'{fid}.mp3'
        a_mp3(a, sr, dest)
        ms, dec, dsr = ms_mp3(dest)
        ini = np.where(np.abs(dec) > np.max(np.abs(dec)) * 0.01)[0][0] / dsr * 1000
        t = next(f[1] for f in FRASES if f[0] == fid)
        datos[fid] = {'t': t, 'ms': ms}
        print(f'{fid:14s} {ms:5d} ms  empieza a los {ini:4.1f} ms  {dest.stat().st_size / 1024:5.1f} KB  {t}')
    orden = [f[0] for f in FRASES]
    datos = {k: datos[k] for k in sorted(datos, key=lambda k: orden.index(k) if k in orden else 999)}
    filas = [f' {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in datos.items()]
    JSON.write_text('{\n' + ',\n'.join(filas) + '\n}\n', 'utf-8')


if __name__ == '__main__':
    main()
