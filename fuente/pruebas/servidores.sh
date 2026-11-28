#!/bin/sh
# Prende lo que necesitan las pruebas: la página del juego (puerto 8790) y un servidor de mensajes de prueba (8883).
# La primera vez: (cd broker && npm install)
AQUI=$(cd "$(dirname "$0")" && pwd); RAIZ=$(cd "$AQUI/../.." && pwd)
pgrep -f "http.server 8790" >/dev/null || (cd "$RAIZ" && nohup python3 -m http.server 8790 --bind 127.0.0.1 >/tmp/appsrv.log 2>&1 &)
pgrep -f "node broker.js" >/dev/null || (cd "$AQUI/broker" && nohup node broker.js >/tmp/broker.log 2>&1 &)
sleep 1.5; echo servidores listos
