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
game=game.replace('<button class="l3-clk idle" type="button" id="clk"','<div class="l3-clk idle" id="clk"').replace('</span>\n    </button>\n    <div class="l3-stamp"','</span>\n    </div>\n    <div class="l3-stamp"')
assert '<button' not in game, 'quedó un botón'
fin=s[s.index('<div class="j-fin" id="fin"'):s.index('<div class="ban" id="ban"')]
ch=s[s.index('<div class="j-hud" id="jhud"'):s.index('<div class="j-fin" id="fin"')]
ch=re.sub(r'\s*<form class="j-chf".*?</form>','',ch,flags=re.S);ch=re.sub(r'\s*<button type="button" class="l2-b l2-gd" id="jchok">.*?</button>','',ch,flags=re.S);fin=ch+fin
fin=re.sub(r'\s*<div class="j-fin-btns">.*?</div>','',fin,flags=re.S)
out=s[:i]+game+'</div>\n'+fin+'<div class="ban" id="ban" aria-hidden="true"><div class="dim"></div><div class="rib" id="rib"><b id="ribB"></b><small id="ribS"></small></div></div>\n<div class="toast" id="toast" role="status"></div>\n'
open(H+'body_ver.html','w').write(out);print('body_ver', len(out))
