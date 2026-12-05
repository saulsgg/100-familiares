#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Graba voz_demo.mp4 y voz_demo.png con demo.html (desde la raíz del repo):
  python3 fuente/rediseno/noche/voz/grabar.py

La página dibuja el estado exacto de cualquier instante (pintar(t)), así que el video se hace cuadro por cuadro
con Playwright (30 cuadros por segundo, cada uno en su tiempo exacto: sin los saltos de una grabación en vivo).
Playwright no graba sonido: se lee de la página la MISMA línea de tiempo (window.LINEA) y con ella se arma el
audio con ffmpeg (cada mp3 con adelay = su tiempo de inicio); luego se juntan.
Al final revisa la sincronía en el mp4: dónde empieza a sonar cada frase y en qué cuadro cambia el letrero.
"""
import functools, http.server, subprocess, tempfile, threading
from pathlib import Path

import numpy as np
from playwright.sync_api import sync_playwright

AQUI = Path(__file__).resolve().parent
REPO = AQUI.parents[3]
VOZ = REPO / 'sounds' / 'voz'
MP4 = AQUI / 'voz_demo.mp4'
PNG = AQUI / 'voz_demo.png'


def servidor():
    class Callado(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Callado, directory=str(REPO))
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, f'http://127.0.0.1:{s.server_address[1]}/fuente/rediseno/noche/voz/demo.html'


def sh(*a):
    return subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True)


FPS = 30


def main():
    s, url = servidor()
    tmp = Path(tempfile.mkdtemp(prefix='vozdemo'))
    video = tmp / 'video.mp4'
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 1280, 'height': 720})
        pg = ctx.new_page()
        pg.goto(url + '?t=0')
        pg.wait_for_function('window.listo===true')
        linea, fin = pg.evaluate('[window.LINEA, window.FIN]')
        n = int(fin / 1000 * FPS)
        ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-i', '-',
                               '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'slow', str(video)],
                              stdin=subprocess.PIPE)
        for k in range(n):
            pg.evaluate(f'pintar({k * 1000 / FPS:.3f})')
            ff.stdin.write(pg.screenshot(type='jpeg', quality=94))
        ff.stdin.close()
        ff.wait()
        # captura: con el tablero casi lleno, mientras dice «¡Qué buena respuesta!»
        t = next(e for e in linea if e['id'] == 'buena')['t'] + 400
        pg.evaluate(f'pintar({t})')
        pg.screenshot(path=str(PNG))
        b.close()
    s.shutdown()

    # pista de audio con los mismos tiempos
    ent, fil = [], []
    for i, e in enumerate(linea):
        ent += ['-i', VOZ / f"{e['id']}.mp3"]
        fil.append(f"[{i}:a]aresample=48000,adelay={round(e['t'])}:all=1[a{i}]")
    fil.append(''.join(f'[a{i}]' for i in range(len(linea))) +
               f'amix=inputs={len(linea)}:normalize=0:duration=longest,apad,atrim=0:{n / FPS:.3f}[o]')
    audio = tmp / 'audio.wav'
    sh('ffmpeg', '-v', 'error', '-y', *ent, '-filter_complex', ';'.join(fil), '-map', '[o]', '-ac', '1', audio)
    sh('ffmpeg', '-v', 'error', '-y', '-i', video, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
       '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', MP4)
    medir(linea, True)
    print('listo', MP4.relative_to(REPO), f'{MP4.stat().st_size / 1e6:.1f} MB', f'{n / FPS:.1f} s')


def medir(linea, decir):
    """Revisa la sincronía en el mp4: inicio del sonido de cada frase y cuadro donde cambia el letrero.
    Devuelve cuánto llega tarde (en promedio) el letrero contra lo planeado."""
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(MP4), '-f', 'f32le', '-ac', '1', '-ar', '48000',
                                      '-'], capture_output=True, check=True).stdout, '<f4')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(MP4), '-vf', 'crop=1160:170:60:92,scale=116:17,format=gray',
                          '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, 17 * 116).astype(np.float32)
    dif = np.r_[0, np.abs(np.diff(fr, axis=0)).mean(axis=1)]
    peor, tarde = 0, []
    for e in linea:
        t = e['t'] / 1000
        i0 = int((t - 0.15) * 48000)
        seg = np.abs(a[i0:i0 + int(0.4 * 48000)])
        ta = (i0 + int(np.argmax(seg > 0.02))) / 48000          # empieza a sonar
        k0, k1 = int((t - 0.2) * FPS), int((t + 0.3) * FPS)
        tv = (k0 + int(np.argmax(dif[k0:k1]))) / FPS           # cuadro donde cambia el letrero
        tarde.append(tv - t)
        peor = max(peor, abs(ta - tv))
        if decir:
            print(f"{e['id']:14s} plan {t:6.3f}  audio {ta:6.3f}  letrero {tv:6.3f}  dif {1000 * (ta - tv):+5.0f} ms")
    if decir:
        print(f'diferencia mayor audio/letrero: {1000 * peor:.0f} ms (un cuadro = {1000 / FPS:.0f} ms)')
    return float(np.median(tarde))


if __name__ == '__main__':
    main()
