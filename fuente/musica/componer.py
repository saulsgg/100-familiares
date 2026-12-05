#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Compone la música de «100 Familiares Dijeron» (demo, dic 2026).

Todo es original (menos «Las Mañanitas», melodía tradicional de dominio público, con arreglo propio).
Se escribe cada pieza como MIDI con código, se toca con FluidSynth y el banco de sonidos FluidR3_GM
(licencia MIT) y se mezcla con ffmpeg. Ver LEEME.txt.

Uso:  python3 fuente/musica/componer.py            (todas las piezas + el video de muestra)
      python3 fuente/musica/componer.py sala oro   (solo esas)
Necesita: fluidsynth, ffmpeg, el banco FluidR3_GM.sf2 y  pip install mido numpy soundfile pyloudnorm pillow
"""
import os, sys, math, random, subprocess, tempfile, json
import numpy as np
import mido
import soundfile as sf
import pyloudnorm as pyln

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
SALIDA = os.path.join(RAIZ, 'sounds', 'musica')
DEMO = os.path.join(RAIZ, 'fuente', 'rediseno', 'noche', 'musica')
TMP = os.environ.get('MUSICA_TMP') or os.path.join(tempfile.gettempdir(), 'musica100')
SF2 = os.environ.get('SF2') or '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SR = 44100
TPB = 480

# ---------------------------------------------------------------- notas y acordes
_PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def nm(s):
    """'C4' -> 60, 'Bb3' -> 58, 'F#5' -> 78."""
    if isinstance(s, int):
        return s
    i, acc = 1, 0
    while s[i] in '#b':
        acc += 1 if s[i] == '#' else -1
        i += 1
    return 12 * (int(s[i:]) + 1) + _PC[s[0]] + acc


_Q = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'maj7': [0, 4, 7, 11],
      'sus4': [0, 5, 7], 'dim': [0, 3, 6], '6': [0, 4, 7, 9], 'add9': [0, 4, 7, 14]}


def acorde(nombre):
    """'Am' -> (9, [0,3,7]); 'F#m7' -> (6, [...]); 'Bb' -> (10, [...])."""
    r = _PC[nombre[0]]
    i = 1
    while i < len(nombre) and nombre[i] in '#b':
        r += 1 if nombre[i] == '#' else -1
        i += 1
    return r % 12, _Q[nombre[i:]]


def tonos(nombre, lo, hi):
    """Todas las notas del acorde entre lo y hi (MIDI)."""
    r, q = acorde(nombre)
    pcs = {(r + x) % 12 for x in q}
    return [p for p in range(nm(lo), nm(hi) + 1) if p % 12 in pcs]


def cerrado(nombre, centro, n=3):
    """Acorde en posición cerrada: las n notas del acorde más cercanas a 'centro', de grave a agudo."""
    c = nm(centro)
    ts = tonos(nombre, c - 12, c + 12)
    ts.sort(key=lambda p: abs(p - c))
    return sorted(ts[:n])


def raiz(nombre, lo='E1', hi='D#2'):
    r, _ = acorde(nombre)
    for p in range(nm(lo), nm(hi) + 1):
        if p % 12 == r:
            return p
    return nm(lo)


def quinta(nombre, base):
    r, q = acorde(nombre)
    f = base + (7 if 7 in q else q[-1] if q[-1] < 12 else 7)
    return f - 12 if f - 12 >= nm('E1') else f


def mel(texto):
    """'0 .5 G4, .5 .5 C5' -> [(0,0.5,67),(0.5,0.5,72)]. También acepta '|' como separador."""
    out = []
    for tok in texto.replace('|', ',').split(','):
        tok = tok.strip()
        if not tok:
            continue
        t, d, n = tok.split()
        out.append((float(t), float(d), nm(n)))
    return out


def tercera_abajo(p, tonica_pc, menor=False):
    """Nota diatónica una tercera abajo (para armonizar en terceras)."""
    esc = [0, 2, 3, 5, 7, 8, 10] if menor else [0, 2, 4, 5, 7, 9, 11]
    pcs = [(tonica_pc + x) % 12 for x in esc]
    grados = [q for q in range(p - 5, p) if q % 12 in pcs]
    return grados[-2] if len(grados) >= 2 else p - 4


# ---------------------------------------------------------------- pieza
class Pieza:
    def __init__(self, nombre, bpm, compas=4, semilla=1, jit_ms=6):
        self.nombre, self.bpm, self.compas = nombre, bpm, compas
        self.notas, self.ccs, self.prog = [], [], {}
        self.rnd = random.Random(semilla)
        self.jit = jit_ms / 1000 * bpm / 60

    def inst(self, ch, prog, vol=100, pan=64, rev=40, banco=0):
        self.prog[ch] = (prog, banco, vol, pan, rev)

    def n(self, ch, t, d, p, v=80, hum=True):
        p = nm(p)
        if hum:
            t += self.rnd.uniform(-1, 1) * self.jit
            v += self.rnd.randint(-5, 5)
        self.notas.append((ch, max(0.0, t), d, p, int(max(1, min(127, v)))))

    def ac(self, ch, t, d, ps, v=80, rasgueo=0.0):
        """Varias notas juntas; con rasgueo (en ms) se tocan de grave a agudo como guitarra."""
        for i, p in enumerate(ps):
            self.n(ch, t + i * rasgueo / 1000 * self.bpm / 60, d, p, v)

    def frase(self, ch, notas, t0=0, v=85, oct=0, d_mul=1.0):
        for t, d, p in notas:
            self.n(ch, t0 + t, d * d_mul, p + 12 * oct, v)

    def cc(self, ch, t, c, v):
        self.ccs.append((ch, max(0.0, t), c, int(max(0, min(127, v)))))

    def rampa(self, ch, t0, t1, v0, v1, c=11, pasos=24, curva=1.0):
        for k in range(pasos + 1):
            x = k / pasos
            self.cc(ch, t0 + (t1 - t0) * x, c, v0 + (v1 - v0) * (x ** curva))

    def redoble(self, ch, t0, t1, p, v0, v1, paso=0.125, curva=1.0):
        """Redoble (tambor, timbal o platillo): golpes seguidos que crecen de v0 a v1."""
        k, n = 0, int(round((t1 - t0) / paso))
        for k in range(n):
            x = k / max(1, n - 1)
            self.n(ch, t0 + k * paso, paso * 0.9, p, v0 + (v1 - v0) * (x ** curva), hum=False)

    def seg(self, beats):
        return beats * 60.0 / self.bpm


def a_midi(p, ruta, reps=1, L=0.0, cola_s=3.0):
    ev = [(0, 0, mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(p.bpm)))]
    for ch, (prog, banco, vol, pan, rev) in sorted(p.prog.items()):
        if ch != 9:
            ev.append((0, 1, mido.Message('control_change', channel=ch, control=0, value=banco)))
        ev += [(0, 1, mido.Message('program_change', channel=ch, program=prog)),
               (0, 1, mido.Message('control_change', channel=ch, control=7, value=vol)),
               (0, 1, mido.Message('control_change', channel=ch, control=10, value=pan)),
               (0, 1, mido.Message('control_change', channel=ch, control=91, value=rev)),
               (0, 1, mido.Message('control_change', channel=ch, control=93, value=0)),
               (0, 1, mido.Message('control_change', channel=ch, control=11, value=127))]
    notas = []
    for k in range(reps):
        off = k * L
        notas += [(ch, t + off, d, pt, v) for ch, t, d, pt, v in p.notas]
        for ch, t, c, v in p.ccs:
            ev.append((int(round((t + off) * TPB)) + 1, 1, mido.Message('control_change', channel=ch, control=c, value=v)))
    # que una nota no apague a la siguiente igual en el mismo canal
    notas.sort(key=lambda x: (x[0], x[3], x[1]))
    fin = 0
    for i, (ch, t, d, pt, v) in enumerate(notas):
        on = int(round(t * TPB))
        off = int(round((t + d) * TPB))
        if i + 1 < len(notas) and notas[i + 1][0] == ch and notas[i + 1][3] == pt:
            off = min(off, int(round(notas[i + 1][1] * TPB)) - 2)
        off = max(off, on + 2)
        ev.append((on, 3, mido.Message('note_on', channel=ch, note=pt, velocity=v)))
        ev.append((off, 2, mido.Message('note_off', channel=ch, note=pt, velocity=0)))
        fin = max(fin, off)
    fin += int(cola_s * p.bpm / 60 * TPB)
    ev.append((fin, 4, mido.Message('control_change', channel=15, control=1, value=0)))
    ev.sort(key=lambda e: (e[0], e[1]))
    mid = mido.MidiFile(ticks_per_beat=TPB)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    last = 0
    for tick, _, m in ev:
        tr.append(m.copy(time=tick - last))
        last = tick
    mid.save(ruta)


def sintetizar(mid, wav):
    subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.45', '-r', str(SR), '-O', 'float', '-T', 'wav', '-F', wav,
                    '-o', 'synth.polyphony=768', '-o', 'synth.chorus.active=0',
                    '-o', 'synth.reverb.room-size=0.62', '-o', 'synth.reverb.damp=0.35',
                    '-o', 'synth.reverb.width=0.9', '-o', 'synth.reverb.level=0.75',
                    SF2, mid], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def ff(*args):
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', *args], check=True)


def masterizar(p, lufs, loop_beats=None, max_s=None, fade_s=0.35, comp='acompressor=threshold=0.13:ratio=2.2:attack=12:release=220:knee=4:makeup=1'):
    """Toca la pieza y la deja lista: compresor suave, volumen parejo (LUFS) y limitador.
    Si es loop, se toca 3 veces seguidas y se queda la de en medio: así el final empalma con el principio
    (lo que suena al final de la vuelta sigue sonando al empezar la siguiente)."""
    os.makedirs(TMP, exist_ok=True)
    base = os.path.join(TMP, p.nombre)
    reps = 3 if loop_beats else 1
    a_midi(p, base + '.mid', reps=reps, L=loop_beats or 0)
    sintetizar(base + '.mid', base + '_raw.wav')
    ff('-i', base + '_raw.wav', '-af', comp, '-c:a', 'pcm_f32le', base + '_c.wav')
    x, sr = sf.read(base + '_c.wav', always_2d=True)
    if loop_beats:
        L = int(round(p.seg(loop_beats) * SR))
        a, b = L, 2 * L
    else:
        a = 0
        env = np.max(np.abs(x), axis=1)
        vivo = np.nonzero(env > 10 ** (-60 / 20))[0]
        b = min(len(x), int(vivo[-1]) + int(0.05 * SR)) if len(vivo) else len(x)
        if max_s:
            b = min(b, int(max_s * SR))
    med = pyln.Meter(SR)
    actual = med.integrated_loudness(x[a:b])
    g = 10 ** ((lufs - actual) / 20)
    sf.write(base + '_g.wav', (x * g).astype(np.float32), SR, subtype='FLOAT')
    ff('-i', base + '_g.wav', '-af', 'alimiter=limit=0.84:attack=3:release=60:level=0', '-c:a', 'pcm_f32le', base + '_l.wav')
    todo, _ = sf.read(base + '_l.wav', always_2d=True)
    y = todo[a:b].copy()
    if loop_beats:
        # los primeros 60 ms empiezan con lo que seguía después del final (la 3.ª vuelta) y pasan suave a la 2.ª:
        # así el último sample del loop y el primero son continuos aunque el sintetizador no toque idéntico cada vuelta
        X = int(0.06 * SR)
        w = np.sin(np.linspace(0, np.pi / 2, X))[:, None] ** 2
        y[:X] = todo[b:b + X] * (1 - w) + y[:X] * w
    if not loop_beats and fade_s:
        nf = int(fade_s * SR)
        y[-nf:] *= np.linspace(1, 0, nf)[:, None] ** 2
        y[:64] *= np.linspace(0, 1, 64)[:, None]
    sf.write(base + '_fin.wav', y.astype(np.float32), SR, subtype='FLOAT')
    os.makedirs(SALIDA, exist_ok=True)
    mp3 = os.path.join(SALIDA, p.nombre + '.mp3')
    ff('-i', base + '_fin.wav', '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', str(SR), '-ac', '2', mp3)
    return mp3


def decodificar(mp3):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', mp3, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                       check=True, stdout=subprocess.PIPE)
    return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2)


def revisar(mp3, loop_beats=None, p=None):
    y = decodificar(mp3)
    dur = len(y) / SR
    info = {'archivo': os.path.relpath(mp3, RAIZ), 'segundos': round(dur, 2),
            'kB': round(os.path.getsize(mp3) / 1024), 'lufs': round(pyln.Meter(SR).integrated_loudness(y.astype(np.float64)), 1),
            'pico_dB': round(20 * math.log10(np.max(np.abs(y)) + 1e-9), 1)}
    if loop_beats:
        # salto en la unión (último -> primer sample) comparado con los saltos normales de la pieza
        d = np.abs(np.diff(y, axis=0))
        normal = float(np.percentile(d, 99.9))
        union = float(np.max(np.abs(y[0] - y[-1])))
        info['union'] = round(union / normal, 2)  # < ~1 = no se nota
        info['esperado_s'] = round(p.seg(loop_beats), 2)
        rms0 = float(np.sqrt(np.mean(y[:SR // 4] ** 2)))
        rms1 = float(np.sqrt(np.mean(y[-SR // 4:] ** 2)))
        info['vol_ini_fin_dB'] = round(20 * math.log10((rms0 + 1e-9) / (rms1 + 1e-9)), 1)
    print(json.dumps(info, ensure_ascii=False))
    return info


# ================================================================ EL MOTIVO
# «pa-pa PAM-pa PAAAM»: sol-do-mi-re-sol (5-1-3-2-5) con el «mi» con puntillo.
# Se escribe en grados desde la tónica (0 = tónica en la octava de la melodía).
MOTIVO = [(0, .5, -5), (.5, .5, 0), (1, .75, 4), (1.75, .25, 2), (2, 1.5, 7)]
MOTIVO_MENOR = [(0, .5, -5), (.5, .5, 0), (1, .75, 3), (1.75, .25, 2), (2, 1.5, 7)]


def motivo(tonica, menor=False, durf=1.0):
    return [(t, d * durf, nm(tonica) + s) for t, d, s in (MOTIVO_MENOR if menor else MOTIVO)]


# ================================================================ 1. CORTINILLA
def cortinilla():
    p = Pieza('cortinilla', 126, semilla=11, jit_ms=4)
    T1, T2, HO, TB, TU, CU, GL, TI, BR, DR = 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
    p.inst(T1, 56, 118, 52, 45); p.inst(T2, 56, 104, 76, 45); p.inst(HO, 60, 96, 40, 55)
    p.inst(TB, 57, 104, 88, 50); p.inst(TU, 58, 100, 64, 40); p.inst(CU, 48, 92, 64, 60)
    p.inst(GL, 9, 74, 80, 60); p.inst(TI, 47, 112, 64, 45); p.inst(BR, 61, 82, 64, 50); p.inst(DR, 48, 110, 64, 45)
    # redoble de entrada
    p.redoble(DR, 0, 2, 38, 28, 98, curva=1.4)
    p.redoble(TI, 0, 2, nm('F2'), 25, 85, curva=1.3)
    for i, q in enumerate(['F3', 'G3', 'A3', 'Bb3', 'C4', 'D4', 'Eb4', 'F4']):
        p.n(CU, 1 + i * .125, .14, q, 55 + i * 5)
    # melodía (trompeta 1) y terceras (trompeta 2)
    t1 = [(t + 2, d, q) for t, d, q in motivo('Bb4')]
    t1 += mel('6 .5 G5, 6.5 .5 F5, 7 .5 Eb5, 7.5 .5 D5, 8 .75 C5, 8.75 .25 D5, 9 .5 Db5, 9.5 .5 Eb5, 10 2 F5, 12 .6 F5')
    t2 = mel('2 .5 D4, 2.5 .5 F4, 3 .75 Bb4, 3.75 .25 A4, 4 1.5 D5, '
             '6 .5 Eb5, 6.5 .5 D5, 7 .5 C5, 7.5 .5 Bb4, 8 .75 A4, 8.75 .25 Bb4, 9 .5 Bb4, 9.5 .5 C5, 10 2 D5, 12 .6 D5')
    p.frase(T1, t1, v=112)
    p.frase(T2, t2, v=100)
    p.frase(GL, [(t, d, q + 12) for t, d, q in t1 if t < 6], v=70)
    for i, q in enumerate(['Bb5', 'D6', 'F6', 'Bb6']):
        p.n(GL, 10 + i * .25, .5, q, 72)
    p.n(GL, 12, 1, 'Bb6', 80)
    # acordes
    H = [(2, 3.4, 'Bb'), (6, 1, 'Eb'), (7, 1, 'Cm'), (8, 1, 'F7'), (9, .5, 'Gb'), (9.5, .5, 'Ab'), (10, 1.9, 'Bb'), (12, .6, 'Bb')]
    for t, d, c in H:
        p.ac(HO, t, d, cerrado(c, 'D4'), 88)
        p.ac(CU, t, d, cerrado(c, 'Bb4', 4), 82)
        r = raiz(c, 'F1', 'E2')
        p.n(TU, t, d, r, 100)
        p.ac(TB, t, d, [r + 12, quinta(c, r + 12) if quinta(c, r + 12) > r + 12 else quinta(c, r + 12) + 12], 96)
    p.frase(TB, mel('5 .5 C3, 5.5 .5 D3'), v=98)
    p.frase(TU, mel('5 .5 C2, 5.5 .5 D2'), v=98)
    for t in (2, 4, 6, 8, 9, 9.5, 10, 12):
        c = {2: 'Bb', 4: 'Bb', 6: 'Eb', 8: 'F7', 9: 'Gb', 9.5: 'Ab', 10: 'Bb', 12: 'Bb'}[t]
        p.ac(BR, t, 1.9 if t == 10 else .45, cerrado(c, 'Bb3', 4), 96)
    p.ac(CU, 10, 2, [nm('D6')], 80)
    p.ac(CU, 12, .6, [nm('Bb5'), nm('D6')], 92)
    # timbales y percusión
    for t, q, v in [(2, 'Bb2', 112), (4, 'F2', 96), (6, 'Eb3', 100), (8, 'F2', 100), (9, 'Gb2', 90), (9.5, 'Ab2', 96)]:
        p.n(TI, t, .5, q, v)
    p.redoble(TI, 10, 11.875, nm('Bb2'), 60, 105)
    p.n(TI, 12, .8, 'Bb2', 124); p.n(TI, 12, .8, 'F2', 110)
    for t, v in [(2, 112), (6, 84), (10, 112), (12, 124)]:
        p.n(DR, t, 1, 49, v)
    p.n(DR, 12, 1, 57, 118)
    for t in (2, 4, 6, 8, 10, 12):
        p.n(DR, t, .5, 36, 108 if t in (2, 10, 12) else 86)
    for t in (2.5, 3, 3.5, 4.5, 6.5, 7, 7.5):
        p.n(DR, t, .2, 38, 52)
    p.redoble(DR, 5, 6, 38, 55, 92, paso=.25)
    p.redoble(DR, 8.5, 9, 38, 70, 100, paso=.125)
    p.redoble(DR, 10, 12, 38, 55, 112, curva=1.2)
    p.n(DR, 12, .5, 38, 120)
    return p


# ================================================================ 4. GANARON
def ganaron():
    p = Pieza('ganaron', 132, semilla=21, jit_ms=4)
    T1, T2, HO, TB, TU, CU, GL, TI, BR, DR = 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
    p.inst(T1, 56, 118, 52, 45); p.inst(T2, 56, 104, 76, 45); p.inst(HO, 60, 96, 40, 55)
    p.inst(TB, 57, 100, 88, 50); p.inst(TU, 58, 100, 64, 40); p.inst(CU, 48, 92, 64, 60)
    p.inst(GL, 9, 78, 80, 60); p.inst(TI, 47, 108, 64, 45); p.inst(BR, 61, 82, 64, 50); p.inst(DR, 48, 110, 64, 45)
    p.redoble(DR, 0, 1, 38, 45, 100)
    for i, q in enumerate(['F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'Eb5', 'F5']):
        p.n(CU, i * .125, .14, q, 60 + i * 5)
    t1 = [(t + 1, d, q) for t, d, q in motivo('Bb4', durf=1.0)][:4] + mel('3 1 F5, 4 .5 G5, 4.5 .5 A5, 5 2 Bb5, 7 .7 Bb5')
    t2 = mel('1 .5 D4, 1.5 .5 F4, 2 .75 Bb4, 2.75 .25 A4, 3 1 D5, 4 .5 Eb5, 4.5 .5 F5, 5 2 F5, 7 .7 F5')
    p.frase(T1, t1, v=114)
    p.frase(T2, t2, v=100)
    p.frase(GL, [(t, d, q + 12) for t, d, q in t1 if t < 5], v=72)
    for i, q in enumerate(['F6', 'Bb6', 'D7', 'F7', 'D7', 'Bb6', 'F6', 'Bb6']):
        p.n(GL, 5 + i * .25, .3, q, 70 - i * 2)
    H = [(1, 3, 'Bb'), (4, .5, 'Eb'), (4.5, .5, 'F'), (5, 1.9, 'Bb'), (7, .7, 'Bb')]
    for t, d, c in H:
        p.ac(HO, t, d, cerrado(c, 'D4'), 90)
        p.ac(CU, t, d, cerrado(c, 'Bb4', 4), 84)
        r = raiz(c, 'F1', 'E2')
        p.n(TU, t, d, r, 100)
        p.ac(TB, t, d, [r + 12, r + 19 if r + 19 < nm('C4') else r + 7], 94)
        p.ac(BR, t, min(d, .45) if t != 5 else 1.9, cerrado(c, 'Bb3', 4), 96)
    p.ac(CU, 5, 2, [nm('D6'), nm('F6')], 82)
    for t, q, v in [(1, 'Bb2', 112), (3, 'F2', 96), (4, 'Eb3', 96), (4.5, 'F2', 100)]:
        p.n(TI, t, .5, q, v)
    p.redoble(TI, 5, 6.875, nm('Bb2'), 60, 100)
    p.n(TI, 7, .8, 'Bb2', 122)
    for t, v in [(1, 110), (5, 116), (7, 124)]:
        p.n(DR, t, 1, 49, v)
    p.n(DR, 7, 1, 57, 116)
    for t in (1, 3, 5, 7):
        p.n(DR, t, .5, 36, 104)
    p.redoble(DR, 3.5, 4, 38, 70, 100, paso=.125)
    p.redoble(DR, 5, 7, 38, 50, 110)
    p.n(DR, 7, .5, 38, 118)
    return p


# ================================================================ 5. ORO
def oro():
    p = Pieza('oro', 120, semilla=31, jit_ms=3)
    HO, TB, TU, CU, GL, TI, BR, HIT, CEL, DR = 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
    p.inst(HO, 60, 100, 44, 55); p.inst(TB, 57, 96, 84, 50); p.inst(TU, 58, 96, 64, 40); p.inst(CU, 48, 100, 64, 60)
    p.inst(GL, 9, 84, 76, 70); p.inst(TI, 47, 112, 64, 45); p.inst(BR, 61, 96, 64, 50); p.inst(HIT, 55, 82, 64, 50)
    p.inst(CEL, 14, 80, 52, 70); p.inst(DR, 48, 112, 64, 45)
    TH = 7.0  # el golpe
    p.redoble(DR, 0, TH, 38, 18, 112, curva=1.8)
    p.redoble(DR, 0, TH, 49, 8, 70, paso=.25, curva=2.0)  # platillo suspendido
    p.redoble(TI, 0, TH, nm('A2'), 20, 108, curva=1.7)
    # cuerdas que suben por semitonos (trémolo) mientras crece
    for i, (lo, hi) in enumerate([('A3', 'A4'), ('Bb3', 'Bb4'), ('B3', 'B4'), ('C4', 'C5'), ('C#4', 'C#5'), ('C#4', 'E5'), ('C#4', 'G5')]):
        for k in range(8):
            v = 30 + i * 11 + k * 1.2
            p.n(CU, i + k * .125, .14, lo, v, hum=False)
            p.n(CU, i + k * .125, .14, hi, v, hum=False)
    p.ac(HO, 0, TH, [nm('A3'), nm('E4')], 90)
    p.rampa(HO, 0, TH, 25, 127, curva=1.6)
    p.ac(TB, 3, TH - 3, [nm('A2'), nm('E3'), nm('G3')], 90)
    p.rampa(TB, 3, TH, 20, 120, curva=1.5)
    p.n(TU, 0, TH, 'A1', 90)
    p.rampa(TU, 0, TH, 30, 120, curva=1.5)
    # ¡golpe! (re mayor, brillante)
    D = [nm(x) for x in ('D4', 'F#4', 'A4', 'D5')]
    p.ac(BR, TH, 1.2, D, 120); p.ac(HIT, TH, .8, [nm('D4'), nm('A4')], 110)
    p.ac(CU, TH, 1.4, [nm(x) for x in ('D4', 'A4', 'D5', 'F#5', 'A5', 'D6')], 115)
    p.cc(HO, TH - .02, 11, 127); p.cc(TB, TH - .02, 11, 127); p.cc(TU, TH - .02, 11, 127)
    p.ac(HO, TH, 1.4, [nm('F#4'), nm('A4'), nm('D5')], 115)
    p.ac(TB, TH, 1.2, [nm('D3'), nm('A3')], 112)
    p.n(TU, TH, 1.2, 'D2', 115)
    p.n(TI, TH, 1, 'D3', 125); p.n(TI, TH, 1, 'A2', 115)
    p.n(DR, TH, 1, 49, 127); p.n(DR, TH, 1, 57, 120); p.n(DR, TH, .5, 36, 124); p.n(DR, TH, .5, 38, 110)
    for i, q in enumerate(['D6', 'F#6', 'A6', 'D7', 'A6', 'F#6', 'A6', 'D7']):
        p.n(GL, TH + .25 + i * .18, .4, q, 86 - i * 3)
    p.n(CEL, TH, 2, 'D5', 82)
    return p


# ================================================================ armonía y melodía de la SALA (compartidas)
SALA_AC = (['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G'] +            # A
           ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'C'] +            # B
           ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm|G', 'C'] +          # A'
           ['Am', 'Em', 'F', 'C', 'Dm', 'Em', 'F', 'G'])            # C
SALA_A = ('0 .5 G4, .5 .5 C5, 1 .75 E5, 1.75 .25 D5, 2 1.5 G5,'
          '4 .5 A5, 4.5 .5 G5, 5 .5 E5, 5.5 1.5 C5, 7.5 .5 D5,'
          '8 1 E5, 9 .5 F5, 9.5 .5 E5, 10 1 C5, 11 .5 A4, 11.5 .5 C5,'
          '12 1.5 D5, 13.5 .5 B4, 14 1.5 G4,'
          '16 .5 G4, 16.5 .5 C5, 17 .75 E5, 17.75 .25 D5, 18 1 G5, 19 .5 A5, 19.5 .5 G5,'
          '20 1 E5, 21 1 C5, 22 .5 E5, 22.5 .5 D5, 23 1 C5,'
          '24 .5 D5, 24.5 .5 F5, 25 .75 A5, 25.75 .25 G5, 26 1 F5, 27 .5 E5, 27.5 .5 D5,')
SALA_A1_FIN = '28 1 D5, 29 1 B4, 30 1.5 G4'
SALA_B = ('32 1 C5, 33 1 F5, 34 1.5 A5, 35.5 .5 G5,'
          '36 1 F5, 37 1 D5, 38 2 B4,'
          '40 1 B4, 41 1 E5, 42 2 G5,'
          '44 1 E5, 45 1 C5, 46 2 A4,'
          '48 1 A4, 49 1 D5, 50 1.5 F5, 51.5 .5 E5,'
          '52 1 D5, 53 .5 E5, 53.5 .5 D5, 54 1 B4, 55 1 G4,'
          '56 .5 G4, 56.5 .5 C5, 57 .75 E5, 57.75 .25 D5, 58 2 C5')
SALA_C1 = '96 2 E5, 98 2 C5, 100 2 B4, 102 2 G4, 104 2 A4, 106 1 C5, 107 1 F5, 108 3 E5'
SALA_C2 = ('112 1 F5, 113 1 E5, 114 1 D5, 115 1 A4, 116 1 G5, 117 1 E5, 118 1 B4, 119 1 G4,'
           '120 1 A4, 121 1 C5, 122 1 F5, 123 1 A5,'
           '124 .5 D5, 124.5 .5 E5, 125 .5 F5, 125.5 .5 E5, 126 1 D5, 127 1 B4')


def sala_ac(bar):
    """Acordes del compás (lista de (inicio, dur, nombre))."""
    c = SALA_AC[bar]
    if '|' in c:
        a, b = c.split('|')
        return [(0, 2, a), (2, 2, b)]
    return [(0, 4, c)]


def sala_melodias():
    A1 = mel(SALA_A + SALA_A1_FIN)
    B = mel(SALA_B)
    A2 = [(t + 64, d, q) for t, d, q in mel(SALA_A + '28 2 C5')]
    C1, C2 = mel(SALA_C1), mel(SALA_C2)
    return A1, B, A2, C1, C2


SALA_BPM, SALA_BARS = 104, 32


# ================================================================ 2. SALA
def sala():
    p = Pieza('sala', SALA_BPM, semilla=41)
    MAR, GUI, BAJ, ACO, PIZ, PAD, VIB, GLO, DR = 0, 1, 2, 3, 4, 5, 6, 7, 9
    p.inst(MAR, 12, 104, 58, 42); p.inst(GUI, 24, 80, 38, 38); p.inst(BAJ, 33, 100, 64, 18)
    p.inst(ACO, 21, 72, 84, 45, banco=8); p.inst(PIZ, 45, 74, 80, 45); p.inst(PAD, 49, 52, 64, 70)
    p.inst(VIB, 11, 84, 70, 55); p.inst(GLO, 9, 50, 84, 60); p.inst(DR, 0, 92, 64, 32)
    A1, B, A2, C1, C2 = sala_melodias()
    p.frase(MAR, A1, v=88)
    p.frase(ACO, B, v=72)
    p.frase(MAR, [(t, d, q - 12) for t, d, q in B if t >= 48], v=50)  # eco grave de la marimba
    p.frase(MAR, A2, v=88)
    p.frase(GLO, [(t, d, q + 12) for t, d, q in A2 if d >= 1.5], v=56)
    p.frase(VIB, C1, v=72)
    p.frase(MAR, C2, v=84)
    p.frase(PIZ, mel('62 .5 E5, 62.5 .5 D5, 63 .5 C5, 63.5 .5 B4'), v=70)
    for bar in range(SALA_BARS):
        t0 = bar * 4
        acs = sala_ac(bar)
        sig = sala_ac((bar + 1) % SALA_BARS)[0][2]
        for ti, d, c in acs:
            r = raiz(c, 'E2', 'D#3')
            # bajo de cumbia: raíz en 1, quinta en 3, y una nota de paso hacia el siguiente acorde
            p.n(BAJ, t0 + ti, .9, r, 96)
            if d == 4:
                p.n(BAJ, t0 + 2, .9, quinta(c, r), 86)
            # guitarra en los contratiempos
            v3 = cerrado(c, 'E4')
            for k in range(int(d)):
                p.ac(GUI, t0 + ti + k + .5, .28, v3, 58 if k % 2 == 0 else 66, rasgueo=9)
            if 16 <= bar < 32 or 8 <= bar < 16:
                p.ac(PAD, t0 + ti, d, cerrado(c, 'G4', 3), 44 if bar < 16 else 40)
            if bar >= 16:
                ts = cerrado(c, 'C4', 3)
                for k, idx in enumerate([0, 1, 2, 1][:int(d)]):
                    p.n(PIZ, t0 + ti + k, .4, ts[idx], 52)
        if sig != acs[-1][2] and bar % 2 == 1:
            rs = raiz(sig, 'E2', 'D#3')
            p.n(BAJ, t0 + 3.5, .45, rs - 1 if (rs - 1) % 12 in (4, 11) else rs - 2, 74)
        # percusión: güiro, congas, maracas y bombo suave
        for t, q, v in [(0, 74, 52), (1, 73, 42), (1.5, 73, 46), (2, 74, 50), (3, 73, 42), (3.5, 73, 46)]:
            p.n(DR, t0 + t, .3, q, v)
        for t, q, v in [(1, 62, 46), (1.5, 63, 56), (3, 62, 44), (3.5, 63, 60), (3.75, 64, 44)]:
            p.n(DR, t0 + t, .2, q, v)
        for k in range(8):
            p.n(DR, t0 + k * .5, .2, 70, 40 if k % 2 else 28)
        p.n(DR, t0, .3, 36, 64); p.n(DR, t0 + 2, .3, 36, 52)
        if bar in (15, 31):
            for k in range(8):
                p.n(DR, t0 + 2 + k * .25, .2, 65 if k % 2 == 0 else 66, 50 + k * 6)
        if bar in (7, 23):
            p.n(DR, t0 + 3.5, .2, 75, 60)
    p.n(DR, 64, 1, 55, 50)  # platillito suave al volver la melodía
    return p


# ================================================================ 6. SALA NAVIDEÑA
def sala_navidad():
    p = Pieza('sala_navidad', SALA_BPM, semilla=51)
    CEL, ARP, BAJ, FLA, PIZ, PAD, GLO, CAM, CAJ, DR = 0, 1, 2, 3, 4, 5, 6, 7, 8, 9
    p.inst(CEL, 8, 112, 58, 55); p.inst(ARP, 46, 78, 40, 55); p.inst(BAJ, 32, 98, 64, 25)
    p.inst(FLA, 73, 84, 80, 55); p.inst(PIZ, 45, 74, 84, 45); p.inst(PAD, 49, 56, 64, 75)
    p.inst(GLO, 9, 62, 76, 65); p.inst(CAM, 14, 62, 50, 75); p.inst(CAJ, 10, 76, 72, 60); p.inst(DR, 0, 88, 64, 40)
    A1, B, A2, C1, C2 = sala_melodias()
    p.frase(CEL, A1, v=92)
    p.frase(FLA, B, v=80)
    p.frase(CEL, A2, v=92)
    p.frase(GLO, [(t, d, q + 12) for t, d, q in A1 + A2 if d >= 1.5], v=60)
    p.frase(CAJ, C1, v=80, oct=1)
    p.frase(CEL, C2, v=88)
    p.frase(PIZ, mel('62 .5 E5, 62.5 .5 D5, 63 .5 C5, 63.5 .5 B4'), v=70)
    for bar in range(SALA_BARS):
        t0 = bar * 4
        for ti, d, c in sala_ac(bar):
            r = raiz(c, 'E2', 'D#3')
            p.n(BAJ, t0 + ti, .8, r, 92)
            if d == 4:
                p.n(BAJ, t0 + 2, .8, quinta(c, r), 84)
            # arpa: arpegio de corcheas que sube
            ts = tonos(c, 'G3', 'E5')
            for k in range(int(d * 2)):
                p.n(ARP, t0 + ti + k * .5, .9, ts[min(len(ts) - 1, [0, 1, 2, 3, 4, 3, 2, 1][k % 8])], 52 if k % 2 else 60)
            # pizzicato en los contratiempos
            for k in range(int(d)):
                p.ac(PIZ, t0 + ti + k + .5, .3, cerrado(c, 'E4'), 46 if k % 2 == 0 else 52)
            if bar >= 8:
                p.ac(PAD, t0 + ti, d, cerrado(c, 'G4', 3), 40)
        if bar % 8 == 0:
            p.n(CAM, t0, 3, 'C5' if bar != 24 else 'A4', 58)
        # cascabeles, triángulo y bombo suave
        if not 24 <= bar < 28:  # en la parte C descansan los cascabeles
            for k in range(8):
                p.n(DR, t0 + k * .5, .2, 83, 50 if k % 2 == 0 else 32)
        p.n(DR, t0, .3, 36, 50); p.n(DR, t0 + 2, .3, 36, 40)
        if bar % 2 == 0:
            p.n(DR, t0, .5, 81, 40)
        if bar in (15, 31):
            for k in range(8):
                p.n(DR, t0 + 2 + k * .25, .2, 83, 40 + k * 5)
    return p


# ================================================================ 3. JUEGO (cama para pensar)
def juego():
    p = Pieza('juego', 96, semilla=61)
    PIZ, PAD, BAJ, CEL, MAR, CUE, DR = 0, 1, 2, 3, 4, 5, 9
    p.inst(PIZ, 45, 82, 70, 45); p.inst(PAD, 49, 58, 64, 75); p.inst(BAJ, 32, 84, 64, 30)
    p.inst(CEL, 8, 80, 52, 70); p.inst(MAR, 12, 70, 80, 55); p.inst(CUE, 49, 50, 40, 80); p.inst(DR, 0, 70, 64, 35)
    AC = ['Am', 'Am', 'F', 'F', 'Dm', 'Dm', 'E', 'E', 'Am', 'F', 'Dm', 'E', 'F', 'G', 'Em', 'Am', 'Dm', 'F', 'Esus4', 'E']
    for bar, c in enumerate(AC):
        t0 = bar * 4
        r = raiz(c, 'E2', 'D#3')
        ts = sorted(set([r + 12] + [q for q in tonos(c, 'A3', 'E5')]))
        lo = [q for q in ts if q >= r + 12][:4]
        pat = [0, 1, 2, 1, 3, 1, 2, 1]
        for k, idx in enumerate(pat):
            p.n(PIZ, t0 + k * .5, .4, lo[idx % len(lo)], 58 if k % 4 == 0 else 44)
        p.ac(PAD, t0, 4, cerrado(c, 'E4', 3), 46)
        p.n(BAJ, t0, 1.8, r, 62); p.n(BAJ, t0 + 2, 1.8, r if bar % 2 == 0 else quinta(c, r), 54)
        # tic-tac del reloj, maraca muy bajita y bombo suave
        for k in range(4):
            p.n(DR, t0 + k, .2, 76 if k % 2 == 0 else 77, 30)
        for k in range(8):
            p.n(DR, t0 + k * .5, .2, 70, 22 if k % 2 == 0 else 30)
        p.n(DR, t0, .3, 36, 44)
        if bar >= 12 and bar < 16:
            ts2 = tonos(c, 'A4', 'E6')
            for k, t in enumerate([.5, 1.5, 2, 3.5]):
                p.n(MAR, t0 + t, .4, ts2[(k * 2 + 1) % len(ts2)], 46)
    p.frase(CEL, [(t + 32, d, q + 12) for t, d, q in motivo('A4', menor=True)], v=66)
    p.frase(CEL, [(t + 64, d, q + 12) for t, d, q in motivo('D4', menor=True)], v=62)
    p.frase(MAR, [(t + 34.5, d, q) for t, d, q in mel('0 .5 E5, .5 .5 C5, 1 1 B4')], v=40)
    p.n(CUE, 24, 8, 'E6', 40); p.rampa(CUE, 24, 32, 30, 100, pasos=16); p.cc(CUE, 32, 11, 30)
    p.n(CUE, 72, 8, 'B5', 40); p.rampa(CUE, 72, 80, 30, 95, pasos=16); p.cc(CUE, 79.9, 11, 30)
    return p, len(AC) * 4


# ================================================================ 7. LAS MAÑANITAS (tradicional, arreglo propio)
# Melodía tradicional en Sol mayor (3/4). Notas en orden (las que dan los cancioneros):
#  re re | sol sol fa# sol | la ... fa# sol | la si sol la | si ... do do | do si la sol fa# | la sol fa# sol | la si do la | sol
MAN = ('-1 .5 D5, -.5 .5 D5,'
       '0 1 G5, 1 1 G5, 2 .5 F#5, 2.5 .5 G5,'
       '3 2 A5, 5 .5 F#5, 5.5 .5 G5,'
       '6 1 A5, 7 1 B5, 8 .5 G5, 8.5 .5 A5,'
       '9 2 B5, 11 .5 C6, 11.5 .5 C6,'
       '12 1 C6, 13 .5 B5, 13.5 .5 A5, 14 .5 G5, 14.5 .5 F#5,'
       '15 1 A5, 16 1 G5, 17 .5 F#5, 17.5 .5 G5,'
       '18 1 A5, 19 1 B5, 20 .5 C6, 20.5 .5 A5,'
       '21 3 G5')
MAN_AC = ['G', 'D7', 'D7', 'G', 'D7', 'G', 'D7', 'G']


def mananitas():
    p = Pieza('mananitas', 112, compas=3, semilla=71)
    T1, T2, V1, V2, GUI, VIH, GTR, CUE, DR = 0, 1, 2, 3, 4, 5, 6, 7, 9
    p.inst(T1, 56, 108, 50, 50); p.inst(T2, 56, 98, 78, 50); p.inst(V1, 40, 104, 40, 60); p.inst(V2, 40, 92, 88, 60)
    p.inst(GUI, 24, 84, 44, 40); p.inst(VIH, 25, 72, 84, 40); p.inst(GTR, 32, 112, 64, 25); p.inst(CUE, 48, 66, 64, 70)
    p.inst(DR, 0, 60, 64, 35)
    B = 3  # tiempos por compás
    plan = []  # (compás, acorde)
    intro = ['G', 'C', 'D7', 'D7']
    inter = ['G', 'D7']
    final = ['G', 'D7|G']
    plan = intro + MAN_AC + inter + MAN_AC + final
    m = mel(MAN)
    estrofa1, estrofa2 = 4 * B, 14 * B
    # introducción (trompetas en terceras), original
    it1 = mel('0 1 D5, 1 1 G5, 2 1 B5, 3 .5 A5, 3.5 .5 B5, 4 .5 A5, 4.5 .5 G5, 5 1 E5, 6 1 F#5, 7 1 A5, 8 1 C6, 9 .5 B5, 9.5 .5 A5, 10 1 F#5')
    p.frase(T1, it1, v=104)
    p.frase(T2, [(t, d, tercera_abajo(q, 7)) for t, d, q in it1], v=92)
    # estrofa 1: violines con la melodía; estrofa 2: trompetas con la melodía y violines en terceras
    p.frase(V1, m, t0=estrofa1, v=96)
    p.frase(V2, [(t, d, tercera_abajo(q, 7)) for t, d, q in m], t0=estrofa1, v=84)
    p.frase(T1, m, t0=estrofa2, v=104)
    p.frase(T2, [(t, d, tercera_abajo(q, 7)) for t, d, q in m], t0=estrofa2, v=92)
    p.frase(V1, m, t0=estrofa2, v=80, oct=1)
    p.frase(V2, m, t0=estrofa2, v=76)
    # puente entre estrofas (trompetas)
    pu = mel('36 1 G5, 37 .5 B5, 37.5 .5 A5, 38 1 G5, 39 1 F#5, 40 1 A5')
    p.frase(T1, pu, v=100); p.frase(T2, [(t, d, tercera_abajo(q, 7)) for t, d, q in pu], v=90)
    # respuestas de trompeta en las notas largas de la estrofa 1
    re1 = mel('22 .5 G5, 22.5 .5 A5, 34 .5 D5, 34.5 .5 G5, 35 1 B5')
    p.frase(T1, re1, v=88); p.frase(T2, [(t, d, tercera_abajo(q, 7)) for t, d, q in re1], v=80)
    # final: tara-rá
    fin = mel('66 .5 B5, 66.5 .5 A5, 67 .5 G5, 67.5 .5 A5, 68 1 B5, 69 .5 A5, 70 2 G5')
    p.frase(T1, fin, v=110); p.frase(T2, [(t, d, tercera_abajo(q, 7)) for t, d, q in fin], v=98)
    p.frase(V1, [(t, d, q + 12) for t, d, q in fin], v=86)
    for bar, c in enumerate(plan):
        t0 = bar * B
        if '|' in c:
            a, b = c.split('|')
            r1 = raiz(a, 'A1', 'G#2'); r2 = raiz(b, 'A1', 'G#2')
            p.n(GTR, t0, .5, r1, 100); p.ac(GUI, t0, .4, cerrado(a, 'D4', 4), 84, rasgueo=14)
            p.ac(VIH, t0, .4, cerrado(a, 'A4', 3), 76, rasgueo=10)
            p.n(GTR, t0 + 1, 2, r2, 110); p.ac(GUI, t0 + 1, 2, cerrado(b, 'D4', 4), 96, rasgueo=16)
            p.ac(VIH, t0 + 1, 2, cerrado(b, 'A4', 3), 86, rasgueo=12)
            p.ac(CUE, t0 + 1, 2, cerrado(b, 'B4', 4), 80)
            p.n(DR, t0 + 1, 1, 49, 70)
            continue
        r = raiz(c, 'A1', 'G#2')
        # guitarrón en 1 (raíz y quinta alternadas), guitarra y vihuela en 2 y 3
        p.n(GTR, t0, .9, r if bar % 2 == 0 else quinta(c, r), 100)
        for k in (1, 2):
            p.ac(GUI, t0 + k, .45, cerrado(c, 'D4', 4), 64 if k == 1 else 58, rasgueo=12)
            p.ac(VIH, t0 + k, .3, cerrado(c, 'A4', 3), 60 if k == 1 else 54, rasgueo=8)
            p.ac(VIH, t0 + k + .5, .2, cerrado(c, 'A4', 3), 40, rasgueo=6)
        p.ac(CUE, t0, 3, cerrado(c, 'B4', 3), 44 if 4 <= bar < 22 else 52)
        p.n(DR, t0 + 1, .2, 70, 30); p.n(DR, t0 + 2, .2, 70, 26)
    return p


# ================================================================ video de muestra
def video(piezas):
    from PIL import Image, ImageDraw, ImageFont
    os.makedirs(DEMO, exist_ok=True)
    plan = [('cortinilla', 'Cortinilla de presentación', None), ('sala', 'Sala de espera (loop)', 20),
            ('juego', 'Durante la ronda (loop)', 15), ('oro', 'Pregunta de oro', None),
            ('ganaron', '¡Ganaron!', None), ('sala_navidad', 'Sala de espera navideña (loop)', 20),
            ('mananitas', 'Las Mañanitas (arreglo propio)', 15)]
    pedazos, tiempos, t = [], [], 0.0
    for k, titulo, s in plan:
        y = decodificar(os.path.join(SALIDA, k + '.mp3')).copy()
        if s:
            y = y[:int(s * SR)]
            nf = int(1.2 * SR)
            y[-nf:] *= np.linspace(1, 0, nf)[:, None]
            y[:int(.3 * SR)] *= np.linspace(0, 1, int(.3 * SR))[:, None]
        hueco = np.zeros((int(.6 * SR), 2), np.float32)
        pedazos += [y, hueco]
        tiempos.append((titulo, k, t, t + len(y) / SR + .6))
        t += len(y) / SR + .6
    audio = np.concatenate(pedazos)
    wav = os.path.join(TMP, 'demo.wav')
    sf.write(wav, audio, SR)
    fb = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
    fr = '/usr/share/fonts/opentype/inter/Inter-Regular.otf'
    lista = os.path.join(TMP, 'demo_cuadros.txt')
    with open(lista, 'w') as f:
        for i, (titulo, k, a, b) in enumerate(tiempos):
            im = Image.new('RGB', (1280, 720), (0x1a, 0x0b, 0x24))
            d = ImageDraw.Draw(im)
            d.ellipse((-260, -300, 520, 380), fill=(0x2a, 0x12, 0x38))
            d.ellipse((860, 380, 1540, 1060), fill=(0x22, 0x10, 0x30))
            d.text((640, 120), '100 Familiares Dijeron', font=ImageFont.truetype(fb, 44), fill=(0xff, 0xb6, 0x27), anchor='mm')
            d.text((640, 180), 'Música original · demo', font=ImageFont.truetype(fr, 30), fill=(0x1f, 0xd1, 0xc1), anchor='mm')
            d.text((640, 360), titulo, font=ImageFont.truetype(fb, 64), fill=(0xff, 0xf5, 0xf8), anchor='mm')
            d.text((640, 440), 'sounds/musica/%s.mp3' % k, font=ImageFont.truetype(fr, 28), fill=(0xff, 0x2d, 0x8a), anchor='mm')
            d.text((640, 640), '%d de %d' % (i + 1, len(tiempos)), font=ImageFont.truetype(fr, 24), fill=(0xc8, 0xb0, 0xd0), anchor='mm')
            png = os.path.join(TMP, 'cuadro_%d.png' % i)
            im.save(png)
            f.write("file '%s'\nduration %.3f\n" % (png, b - a))
        f.write("file '%s'\n" % png)
    out = os.path.join(DEMO, 'musica_demo.mp4')
    ff('-f', 'concat', '-safe', '0', '-i', lista, '-i', wav, '-vf', 'fps=25,format=yuv420p', '-c:v', 'libx264', '-tune', 'stillimage',
       '-crf', '28', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out)
    print('video:', os.path.relpath(out, RAIZ), round(t, 1), 's', round(os.path.getsize(out) / 1024), 'kB')


# ================================================================ principal
def main():
    pedir = set(sys.argv[1:])
    todo = not pedir or pedir == {'video'}
    hechos = {}

    def quiere(k):
        return todo or k in pedir

    if quiere('cortinilla'):
        p = cortinilla(); revisar(masterizar(p, -16, max_s=7.0, fade_s=.8))
    if quiere('ganaron'):
        p = ganaron(); revisar(masterizar(p, -16, max_s=5.8, fade_s=.7))
    if quiere('oro'):
        p = oro(); revisar(masterizar(p, -16, max_s=5.0, fade_s=.6))
    if quiere('sala'):
        p = sala(); L = SALA_BARS * 4; revisar(masterizar(p, -20, loop_beats=L), L, p)
    if quiere('sala_navidad'):
        p = sala_navidad(); L = SALA_BARS * 4; revisar(masterizar(p, -20, loop_beats=L), L, p)
    if quiere('juego'):
        p, L = juego(); revisar(masterizar(p, -22, loop_beats=L), L, p)
    if quiere('mananitas'):
        p = mananitas(); revisar(masterizar(p, -16, max_s=60, fade_s=.8))
    if todo or 'video' in pedir:
        video(hechos)


if __name__ == '__main__':
    main()
