/* DEMO RÁPIDA del set «Holograma», 2.ª versión del robo grande y del MVP (9 dic 2026). No es parte del juego: se carga encima de
   juego.html para grabar el video en la vitrina (python3 fuente/rediseno/vitrina/grabar.py holo3 fuente/rediseno/vitrina/prop_holo3.js).
   Lo que pidió el dueño (de la revisión con mejoras 🔴): el robo, que la ficha se desarme como tele sin señal y su copia se despegue
   y vuele al marcador; el MVP, un espectacular grande en el cielo con el holograma gigante detrás de la tarjeta y reflectores; cada
   uno con su final propio (el robo: un sello «✔ 100% ORIGINAL»; el MVP: la ovación con flashes de cámara); y que la versión ligera
   de las teles viejas cuente la misma historia. Los efectos ya son los del juego (FXP.holo.st y FXP.holo.mv en j_fxp.js): aquí
   solo se arma la vitrina con cada uno en su versión completa y en la ligera (la ligera se prende con la clase «lite»). */
(()=>{const VIT=__j.vit;
  /* la versión ligera: prende el modo ligero solo mientras dura esa escena */
  const lite=f=>async(st,api)=>{const h=document.documentElement.classList,had=h.contains('lite');h.add('lite');try{await f(st,api)}finally{if(!had)h.remove('lite')}};
  VIT.SETS.holo3={n:'Holograma · robo y MVP nuevos',e:'📡',c:'#2f8cff',c2:'#ffe14d',bg:'#020611',bg2:'#0b2350',
    steps:[{k:'pw',id:'holo_st',n:'Robo grande «Copia pirata» · versión completa',d:'Los drones escanean cada ficha robada; la ficha se desarma como tele sin señal, su copia se despega y vuela a tu marcador; al final, el sello «100% ORIGINAL»',slow:.45,lift:40},
      {k:'pw',id:'holo_st',n:'Robo grande · versión ligera (teles viejas)',fn:lite((st,api)=>api.SC.pw(st)),d:'La misma historia con piezas sencillas: drones, escaneo, estática, la copia que vuela y el sello',lift:40},
      {k:'pw',id:'holo_mv',n:'MVP «Espectacular» · versión completa',d:'Un espectacular en el cielo: tu animalito gigante de holograma detrás de tu tarjeta, el letrero de neón letra por letra, aplausómetros, reflectores y, al final, la ovación con flashes',slow:.5},
      {k:'pw',id:'holo_mv',n:'MVP · versión ligera (teles viejas)',fn:lite((st,api)=>api.SC.pw(st)),d:'La misma historia con piezas sencillas: el marco que se dibuja, el neón, los reflectores, los flashes y se guarda en tu tarjeta'}]};
})();
