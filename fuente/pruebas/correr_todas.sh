#!/bin/bash
# Corre todas las pruebas (unos 60 min). Antes: ./servidores.sh  ·  ya no hace falta el PIN real: usan el de pinprueba.py
cd "$(dirname "$0")"
for t in tj ta tb1 tc tm ts tv tw tq tx tfin tcmd tlag tsync tsp trace tsave3 tsync2 tf1 tupd tadm tdup tlite tlite2 thud twl tf3 tf4 tsd tfl tfl2 trx tnarrow tshop1 tshop2 tshop3 tshop4 tsolo tsame tredo tme tme2 tcre tme3 told told2 tme4 tfam tdrop taul taul2 tnm tgrp tps tarb tenc tletras tcos tcara tbrk tlgn tlgb taura tani tfoto trobo tskip tabrir tvest tent tent2 tent3 tcelv tfit tarc te2d te2v tpow tentme tatm tatm2 tflp tev tdia tvest2 trx2 tgrp2 tbet ttor toro tc2 tpub tbzst tbig ttuto tclas tclas2 tevo tprev tnubeok taura2 tflw tc2v tpapu tregalo tvol tmenu tjlive tvigil tia tpase tlgd ttit tatmb tduo tcelv2 ttvlite; do
  a=""; [ $t = tj ] && a="1280 720 r"; out=$(timeout 300 python3 $t.py $a 2>&1 | grep -v proxy)
  rc=$?
  bad=$(echo "$out" | grep -E "NO PASÓ|Traceback|Error:|FALLA|errores \[[^]]|^MAL " | head -3)
  if [ -n "$bad" ]; then echo "== $t: FALLA"; echo "$bad"; echo "$out" | tail -4; else echo "== $t: ok"; fi
done
out=$(timeout 300 python3 thud.py celulares 2>&1 | grep -v proxy); bad=$(echo "$out" | grep -E "NO PASÓ|Traceback|errores \[[^]]" | head -3); if [ -n "$bad" ]; then echo "== thud-cel: FALLA"; echo "$bad"; else echo "== thud-cel: ok"; fi
out=$(timeout 300 python3 tapp.py 2>&1 | grep -v proxy); bad=$(echo "$out" | grep -iE "NO PASÓ|Traceback|FALLA|errores \[[^]]" | head -3); if [ -n "$bad" ]; then echo "== tapp: FALLA"; echo "$bad"; else echo "== tapp: ok"; fi
V=$(grep -o "botones-v[0-9]*" ../../sw.js | head -1); if [ "$(cat ../../version.txt)" = "$V" ]; then echo "== version.txt: ok"; else echo "== version.txt: FALLA (dice $(cat ../../version.txt), debe decir $V)"; fi
for f in juego.html ver.html; do J=$(grep -o "botones-v[0-9]*" ../../$f | head -1); if [ "$J" = "$V" ]; then echo "== $f: ok"; else echo "== $f: FALLA (dice $J, debe decir $V: corre build.py después de subir la versión)"; fi; done
echo FIN
