"""Arma body_ver.html (pantalla del jugador) a partir de body.html, sin los botones de quien dirige."""
import re, os
H=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(H+'body.html').read()
i=s.index('<div class="j-wrap" id="game">');j=s.index('  <div class="l3-ctl" id="ctl"></div>')
game=s[i:j]
game=game.replace('<a class="j-logo" href="./" aria-label="Volver al inicio"><b>100</b><span>Familiares</span></a>','<div class="j-logo"><b>100</b><span>Familiares</span></div>')
game=re.sub(r'\s*<button type="button" class="j-sala" id="salab">.*?</button>','',game,flags=re.S)
game=re.sub(r'\s*<button type="button" class="j-ico" id="musb"[^>]*>♪</button>','',game)
game=re.sub(r'\s*<form class="j-myans" id="myans".*?</form>','',game,flags=re.S)
# v92: el volumen de la tele (en el celular cada quien tiene el suyo en su perfil)
game=re.sub(r'\s*<button type="button" class="j-ico j-volb" id="volb".*?</button>','',game,flags=re.S)
game=re.sub(r'\s*<div class="j-volp" id="volp".*?</div><!--/volp-->','',game,flags=re.S)
game=game.replace('<button class="l3-clk idle" type="button" id="clk"','<div class="l3-clk idle" id="clk"').replace('</span>\n    </button>\n    <div class="l3-stamp"','</span>\n    </div>\n    <div class="l3-stamp"')
assert '<button' not in game, 'quedó un botón'
# v92: en la tele el final viejo ya no sale (queda el cierre de j_show.js); en el celular (ver.html) sigue el de siempre
FINVER='''<div class="j-fin" id="fin" hidden role="dialog" aria-modal="true" aria-labelledby="finw">
  <div class="j-fin-in">
    <div class="j-fincr" id="fincr"></div>
    <div class="j-finav" id="finav"></div>
    <h2 id="finw">¡Ganaron!</h2>
    <p class="j-finsc" id="finsc"></p>
    <div class="j-finpz" id="finpz" hidden>🎁 Se llevan: <b id="finpzt"></b></div>
    <p class="j-finmt" id="finmt">Medallas de la partida</p>
    <div class="l2-meds j-meds" id="meds"></div>
    <p class="j-finmt" id="finmo" hidden>✨ Momentos de la partida</p><div class="j-mos" id="mos"></div>
    <figure class="j-finpic" id="finpic" hidden><img id="finpicimg" alt="Foto de los ganadores"><figcaption><b>¡Los campeones!</b><small id="finpicby"></small></figcaption></figure>
  </div>
</div>
'''
fin=FINVER
ch=s[s.index('<div class="j-hud" id="jhud"'):s.index('<div class="j-fin j-cierre" id="fin"')]
ch=re.sub(r'\s*<form class="j-chf".*?</form>','',ch,flags=re.S);ch=re.sub(r'\s*<button type="button" class="l2-b l2-gd" id="jchok">.*?</button>','',ch,flags=re.S);fin=ch+fin
fin=re.sub(r'\s*<div class="j-fin-btns">.*?</div>','',fin,flags=re.S)
out=s[:i]+game+'</div>\n'+fin+'<div class="ban" id="ban" aria-hidden="true"><div class="dim"></div><div class="rib" id="rib"><b id="ribB"></b><small id="ribS"></small></div></div>\n<div class="toast" id="toast" role="status"></div>\n'
open(H+'body_ver.html','w').write(out);print('body_ver', len(out))
