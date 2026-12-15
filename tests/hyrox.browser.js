/* HYROX y Fuerza en gimnasio: duración, cantidades reales, sustituciones, música y modo instructor */
window.hxTest=async function(){
  const fallas=[], info={}, ok=(c,m)=>{ if(!c) fallas.push(m); };
  const cfg=hxCfg(), antes=JSON.stringify(cfg);
  // 1. todas las combinaciones duran lo pedido (±3 min) y nunca pasan la distancia oficial
  const fuera=[], raro=[];
  for(const nivel of ["principiante","intermedio","avanzado"]) for(const dur of [45,60,75]) for(const f of Object.keys(HX_FORMATOS)){
    cfg.nivel=nivel; cfg.dur=dur; const c=hxGenerar(f), m=Math.round(hxClaseSeg(c)/60);
    if(Math.abs(m-(dur-1))>3) fuera.push(nivel+" "+dur+" "+f+" → "+m);
    c.bloques.forEach(b=>b.items.forEach(i=>{ const of=HX_OFICIAL[i.orig||i.k]; if(of&&i.cant>of*(b.tipo==="pareja"?2:1)) raro.push(f+": "+hxCantTxt(i)+" "+i.nom); if(i.k==="run"&&i.cant%100) raro.push(f+": carrera "+i.cant); }));
    ok(c.bloques[0].tipo==="calent"&&c.bloques[c.bloques.length-1].tipo==="cool",f+": empieza calentando y termina estirando");
  }
  ok(!fuera.length,"duración fuera de rango: "+fuera.slice(0,5).join(" | "));
  ok(!raro.length,"cantidades irreales: "+raro.slice(0,5).join(" | "));
  // 2. formato automático: no repite el formato de las últimas clases
  cfg.nivel="intermedio"; cfg.dur=60; hxData().hist=[];
  const fs=[]; for(let i=0;i<4;i++) fs.push(hxGenerar("auto").formato);
  ok(new Set(fs).size===4,"4 clases seguidas en automático son de 4 formatos distintos ("+fs.join(",")+")");
  // 3. sin trineo ni SkiErg: se sustituye
  cfg.sin=["push","ski"]; const s=hxGenerar("sim"), ks=s.bloques.flatMap(b=>b.items.map(i=>i.k)); cfg.sin=[];
  ok(!ks.includes("push")&&!ks.includes("pull")&&!ks.includes("ski"),"sin trineo ni SkiErg no aparecen ("+ks.join(",")+")");
  // 4. música: energía correcta, sin repetir artista y llena la clase
  const c=hxGenerar("motor"), all=c.musica.bloques.flatMap(b=>b.tracks), art={}; all.forEach(t=>art[t.artist]=(art[t.artist]||0)+1);
  ok(Math.max(...Object.values(art))<=2,"máximo 2 canciones por artista");
  const run=c.musica.bloques.find(b=>/carrera/i.test(b.nom)); ok(run&&run.tracks.every(t=>t.bpm>=124),"la carrera lleva música rápida ("+(run&&run.tracks.map(t=>t.bpm).join(","))+")");
  const sim=hxGenerar("sim"), mus=sim.musica.bloques.reduce((a,b)=>a+b.tracks.reduce((x,t)=>x+t.dur,0),0); info.simMusica=Math.round(mus/60)+"/"+Math.round(hxClaseSeg(sim)/60);
  ok(Math.abs(mus-hxClaseSeg(sim))<6*60,"la música de una simulación cubre la clase ("+info.simMusica+" min)");
  // 5. pantalla y modo instructor (EMOM)
  state.screen="hyrox"; HX.clase=null; cfg.formato="emom"; render();
  document.querySelector('[data-action="hx-gen"]').click(); await new Promise(r=>setTimeout(r,50));
  ok(document.querySelectorAll(".hx-b").length>=3,"la clase se muestra por bloques");
  document.querySelector('[data-action="hx-iv"]').click(); document.querySelector('[data-action="hx-iv-next"]').click(); document.querySelector('[data-action="hx-iv-play"]').click();
  HX.iv.t0-=125000; await new Promise(r=>setTimeout(r,350));
  ok(/Minuto 3/.test(document.querySelector(".hx-iv-sub").textContent),"EMOM: a los 2:05 va en el minuto 3 ("+document.querySelector(".hx-iv-sub").textContent+")");
  ok(/Ahora/i.test(document.querySelector(".hx-iv-ahora").textContent),"EMOM muestra qué toca ahora");
  document.querySelector('[data-action="hx-iv-salir"]').click(); ok(!document.getElementById("hx-iv"),"sale del modo instructor");
  // 6. Fuerza en gimnasio: el principal es con barra y no se repite el movimiento en un bloque
  state.cfg.fMaterial="gimnasio"; const rep=[], sinBarra=[];
  for(const fModo of ["full","torso","pierna"]){ const r=generate(Object.assign({},state.cfg,{metodo:"fuerza",fModo,fDuracion:55}));
    r.sections.filter(S=>S.kind==="work").forEach(S=>{ const P=byId[S.slots[0].ref]; if(!["acc"].includes(S.bk)&&P.eq!=="barra"&&!/dominadas|banco/i.test(P.nom)) sinBarra.push(P.nom); const f=S.slots.map(x=>fzFam(byId[x.ref])); if(f.some(x=>f.filter(y=>y===x).length>3)||new Set(S.slots.map(x=>x.ref)).size<S.slots.length) rep.push(S.nom); }); }
  state.cfg.fMaterial="estudio";
  ok(!sinBarra.length,"en gimnasio el principal es un básico con barra: "+sinBarra.join(", "));
  ok(!rep.length,"en gimnasio no se repite movimiento en un bloque: "+rep.join(", "));
  Object.assign(cfg,JSON.parse(antes));
  return {fallas,info,errs:(window.__errs||[]).slice()};
};
