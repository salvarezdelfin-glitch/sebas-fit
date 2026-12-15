"use strict";
/* ============================================================
   HYROX · clases de 45–75 min para grupo, con el equipo oficial
   - 8 estaciones oficiales en orden de carrera + carrera de 1 km entre cada una.
   - 7 formatos que se alternan solos (simulación, carrera comprometida, EMOM, motor,
     fuerza para HYROX, parejas, técnica): ninguna clase se siente igual a la anterior.
   - Cada bloque trae cantidades, carga de referencia y cómo escalar (fácil / pro).
   - La clase se ajusta a la duración elegida según el nivel del grupo.
   - Modo instructor: reloj según el bloque (EMOM, AMRAP, intervalos, por tiempo, series con descanso).
   - Playlist por bloque con la energía de cada parte (fuerza con groove, estaciones a 128–150, carrera rápida).
   ============================================================ */

/* ---------- estaciones oficiales (orden de la carrera) ---------- */
const HX_ORDEN=["ski","push","pull","bbj","row","farm","lunge","wb"];
const HX_EJ={
  run:{nom:"Carrera",u:"m",seg:330/1000,cue:"Ritmo de carrera, no de sprint: que puedas decir frases cortas."},
  ski:{nom:"SkiErg",u:"m",seg:270/1000,est:1,cue:"Cadera atrás y brazos largos; la fuerza sale del core, no solo de los brazos."},
  push:{nom:"Sled push",u:"m",seg:180/50,est:1,cue:"Brazos firmes, cuerpo a 45°, pasos cortos y rápidos empujando el piso."},
  pull:{nom:"Sled pull",u:"m",seg:210/50,est:1,cue:"Pies fijos, jala mano sobre mano con la cadera, no solo con los brazos."},
  bbj:{nom:"Burpee broad jump",u:"m",seg:240/80,est:1,cue:"Pecho al piso, sube y salta lejos con los dos pies; aterriza suave."},
  row:{nom:"Remo",u:"m",seg:270/1000,est:1,cue:"Piernas → cadera → brazos; regresa en el orden contrario. Damper 5–7."},
  farm:{nom:"Farmers carry",u:"m",seg:120/200,est:1,cue:"Hombros abajo, pasos cortos y rápidos, no sueltes hasta la línea."},
  lunge:{nom:"Sandbag lunges",u:"m",seg:240/100,est:1,cue:"Rodilla de atrás toca el piso, torso erguido, saco sobre los hombros."},
  wb:{nom:"Wall balls",u:"reps",seg:300/100,est:1,cue:"Sentadilla completa y lanza con las piernas; atrapa y baja en un solo movimiento."},
  // fuerza y accesorios
  backsquat:{nom:"Sentadilla trasera con barra",u:"reps",seg:4,cue:"Pecho alto, rodillas hacia afuera, baja a paralelo o más."},
  frontsquat:{nom:"Sentadilla frontal con barra",u:"reps",seg:4,cue:"Codos altos, torso vertical; la posición de los wall balls."},
  deadlift:{nom:"Peso muerto con barra",u:"reps",seg:4,cue:"Barra pegada a las piernas, espalda neutra, empuja el piso."},
  rdl:{nom:"Peso muerto rumano",u:"reps",seg:4,cue:"Cadera atrás, rodillas suaves, siente el isquio."},
  pushpress:{nom:"Push press con barra",u:"reps",seg:3.5,cue:"Flexión corta de rodillas y empuja; la fuerza de las piernas sube la barra."},
  thruster:{nom:"Thruster con mancuernas",u:"reps",seg:3,cue:"Sentadilla y press en un solo movimiento, como un wall ball."},
  walklunge:{nom:"Zancadas caminando con mancuernas",u:"m",seg:2.6,cue:"Pasos largos, rodilla de atrás casi al piso."},
  sbfront:{nom:"Zancada frontal con sandbag al pecho",u:"reps",seg:4,cue:"Abraza el saco, torso erguido."},
  stepup:{nom:"Subida al cajón con mancuernas",u:"reps",seg:3.5,cue:"Todo el pie en el cajón, sube sin impulsarte con la de abajo."},
  swing:{nom:"Swing con kettlebell",u:"reps",seg:2.2,cue:"Bisagra explosiva; los brazos solo guían."},
  sledheavy:{nom:"Sled push pesado",u:"m",seg:6,cue:"Carga más pesada que la de carrera: pasos cortos y potentes."},
  sledpullheavy:{nom:"Sled pull pesado",u:"m",seg:7,cue:"Carga alta, técnica limpia."},
  farmheavy:{nom:"Farmers carry pesado",u:"m",seg:0.9,cue:"Más peso que el de carrera, agarre fuerte."},
  sbclean:{nom:"Sandbag al hombro (clean)",u:"reps",seg:4,cue:"Cadera explosiva, el saco cae al hombro; alterna lados."},
  pullup:{nom:"Dominadas (o remo en anillas)",u:"reps",seg:3,cue:"Pecho a la barra, baja controlado."},
  rowdb:{nom:"Remo con mancuerna",u:"reps",seg:3,cue:"Codo al bolsillo, espalda plana."},
  boxjump:{nom:"Salto al cajón",u:"reps",seg:3,cue:"Aterriza suave y bájate caminando."},
  burpee:{nom:"Burpees",u:"reps",seg:3.5,cue:"Pecho al piso, salta arriba."},
  plank:{nom:"Plancha",u:"s",seg:1,cue:"Glúteos apretados, costillas abajo."},
  pallof:{nom:"Press Pallof con liga",u:"reps",seg:3,cue:"Que la liga no te gire."},
  deadbug:{nom:"Dead bug",u:"reps",seg:3,cue:"Lumbar pegada al piso."},
  hollow:{nom:"Hollow hold",u:"s",seg:1,cue:"Lumbar pegada; baja piernas solo hasta donde puedas."},
  sideplank:{nom:"Plancha lateral",u:"s",seg:1,cue:"Cadera arriba, cuerpo en línea."},
  farmhold:{nom:"Sostén de farmers (agarre)",u:"s",seg:1,cue:"Hombros abajo, aguanta sin soltar."},
  // calentamiento y cierre
  trote:{nom:"Trote suave o remo suave",u:"min",seg:60,cue:"Conversacional: que puedas platicar."},
  movcad:{nom:"Movilidad de cadera y tobillo",u:"min",seg:60,cue:"World's greatest stretch, rodilla a la pared, sentadilla profunda con pausa."},
  skips:{nom:"Skips, talones al glúteo y zancadas dinámicas",u:"min",seg:60,cue:"Ida y vuelta, sube la intensidad poco a poco."},
  activ:{nom:"Activación: glúteo con liga y plancha",u:"min",seg:60,cue:"Pasos laterales con liga y 30 s de plancha."},
  wbtec:{nom:"Progresión de wall ball (sin peso → con balón)",u:"reps",seg:3,cue:"Sentadilla completa, lanza al blanco."},
  sledtec:{nom:"Técnica de trineo: 2 empujes + 2 jalones ligeros",u:"m",seg:4,cue:"Postura antes que velocidad."},
  bbjtec:{nom:"Burpee broad jump técnico",u:"reps",seg:4,cue:"Manos cerca de los pies al saltar; ahorra energía."},
  caminar:{nom:"Caminata y respiración",u:"min",seg:60,cue:"Baja pulsaciones: inhala 4, exhala 6."},
  estcuad:{nom:"Cuádriceps y flexor de cadera",u:"min",seg:60,cue:"30 s por lado."},
  estpant:{nom:"Pantorrillas e isquios",u:"min",seg:60,cue:"Contra la pared, 30 s por lado."},
  estesp:{nom:"Espalda y hombros (postura del niño)",u:"min",seg:60,cue:"Respira profundo."},
};
/* carga de referencia por categoría (Open / Pro) — verifica el reglamento vigente de la temporada */
const HX_CARGA={
  open:{push:["102 kg","152 kg"],pull:["78 kg","103 kg"],farm:["2 × 16 kg","2 × 24 kg"],lunge:["10 kg","20 kg"],wb:["4 kg a 2.7 m","6 kg a 3 m"]},
  pro:{push:["152 kg","202 kg"],pull:["103 kg","153 kg"],farm:["2 × 24 kg","2 × 32 kg"],lunge:["20 kg","30 kg"],wb:["6 kg a 2.7 m","9 kg a 3 m"]},
};
/* si falta algún equipo, se sustituye por lo más parecido */
const HX_SUB={ski:{k:"row",nota:"sin SkiErg: remo"},row:{k:"ski",nota:"sin remo: SkiErg"},push:{k:"sledheavy",nom:"Empuje de disco o banco en el piso",nota:"sin trineo"},pull:{k:"rowdb",nom:"Jalón de cuerda o remo pesado",nota:"sin trineo"},
  wb:{k:"thruster",nota:"sin balón: thruster con mancuernas"},lunge:{k:"walklunge",nota:"sin sandbag: zancadas con mancuernas"},run:{k:"row",nota:"sin espacio para correr: remo (200 m por cada 250 m de carrera)",f:0.8}};
const HX_NIVEL={principiante:{nom:"Principiante",f:1.25,dist:0.6},intermedio:{nom:"Intermedio",f:1,dist:1},avanzado:{nom:"Avanzado",f:0.86,dist:1.2}};
const HX_FORMATOS={
  sim:{nom:"Simulación",desc:"Carrera + estaciones como en competencia, a media distancia"},
  comp:{nom:"Carrera comprometida",desc:"Fuerza de pierna y después correr cansado: lo que más se sufre en HYROX"},
  emom:{nom:"EMOM de estaciones",desc:"Cada minuto una estación distinta: ritmo constante y técnica bajo fatiga"},
  motor:{nom:"Motor",desc:"Intervalos de carrera, remo y SkiErg a ritmo de competencia"},
  fuerza:{nom:"Fuerza para HYROX",desc:"Un básico pesado, trineo y carry pesados, y un AMRAP corto"},
  pareja:{nom:"En parejas",desc:"Uno trabaja mientras el otro corre: alto volumen y mucha energía de grupo"},
  tecnica:{nom:"Técnica de estaciones",desc:"Wall balls, trineo y burpees con buena técnica, y mini simulación"},
};

/* ---------- estado ---------- */
const HX={clase:null,iv:null,cfg:null};
function hxData(){ const sf=Vault.data.sf; return sf.hyrox||(sf.hyrox={saved:[],hist:[],cfg:{formato:"auto",dur:60,nivel:"intermedio",cat:"open",sin:[],estilo:"hx"}}); }
function hxCfg(){ const d=hxData(), def={formato:"auto",dur:60,nivel:"intermedio",cat:"open",sin:[],estilo:"hx"}; d.cfg=d.cfg||{}; Object.keys(def).forEach(k=>{ if(d.cfg[k]===undefined) d.cfg[k]=Array.isArray(def[k])?[]:def[k]; }); return d.cfg; }   // siempre el mismo objeto: lo que cambias se queda
const HX_OFICIAL={ski:1000,push:50,pull:50,bbj:80,row:1000,farm:200,lunge:100,wb:100};
const hxR100=n=>Math.max(200,Math.round(n/100)*100), hxR5=n=>Math.max(5,Math.round(n/5)*5), hxR25=n=>Math.max(25,Math.round(n/25)*25), hxR10=n=>Math.max(10,Math.round(n/10)*10);

/* un renglón de la clase: estación o ejercicio con cantidad */
function hxIt(k,cant,extra){
  const c=hxCfg(); let key=k, sub=null;
  if((c.sin.includes(k)||(k==="pull"&&c.sin.includes("push")))&&HX_SUB[k]){   // el trineo sirve para empujar y jalar
    sub=HX_SUB[k]; key=sub.k; if(sub.f) cant=Math.round(cant*sub.f); }
  const e=HX_EJ[key]||{nom:key,u:"reps",seg:3}, it=Object.assign({k:key,orig:k,nom:sub&&sub.nom?sub.nom:e.nom,cant,u:e.u,cue:e.cue||""},extra||{});
  if(sub) it.nota=(it.nota?it.nota+" · ":"")+sub.nota;
  const ca=HX_CARGA[c.cat]||HX_CARGA.open; if(ca[k]&&!sub) it.carga="Mujer "+ca[k][0]+" · Hombre "+ca[k][1];
  return it;
}
function hxCantTxt(it){
  if(it.u==="m") return (it.cant>=1000&&it.cant%1000===0?(it.cant/1000)+" km":it.cant+" m");
  if(it.u==="s") return it.cant+" s"; if(it.u==="min") return it.cant+" min"; if(it.u==="cal") return it.cant+" cal";
  return it.cant+(it.x?" × "+it.x:"")+" reps";
}
/* segundos de trabajo de un renglón (para ajustar la clase a la duración) */
function hxSeg(it){ const e=HX_EJ[it.k]||{seg:3}, f=HX_NIVEL[hxCfg().nivel].f; return it.u==="min"?it.cant*60:it.cant*(e.seg||3)*f; }
/* escalas: fácil (menos distancia / menos carga) y pro */
function hxEscala(it){
  if(!HX_EJ[it.orig||it.k]||!HX_EJ[it.orig||it.k].est&&it.k!=="run") return null;
  const f=it.u==="reps"?hxR5(it.cant*0.7):it.u==="m"?(it.cant>=200?hxR25(it.cant*0.7):hxR5(it.cant*0.7)):it.cant;
  const p=it.u==="reps"?hxR5(it.cant*1.2):it.u==="m"?(it.cant>=200?hxR25(it.cant*1.2):hxR5(it.cant*1.2)):it.cant;
  return {facil:hxCantTxt(Object.assign({},it,{cant:f}))+(it.carga?" · carga más ligera":""),pro:hxCantTxt(Object.assign({},it,{cant:p}))+(it.carga?" · carga Pro":"")};
}
function hxBloque(nom,tipo,items,o){ return Object.assign({id:"hb"+Math.random().toString(36).slice(2,8),nom,tipo,items},o||{}); }
/* duración de un bloque según su formato */
function hxBloqueSeg(b){
  const trabajo=b.items.reduce((a,it)=>a+hxSeg(it),0), trans=b.items.length*15;
  if(b.tipo==="emom"||b.tipo==="amrap") return b.min*60;
  if(b.tipo==="intervalos") return b.rondas*(trabajo+(b.rest||0));
  if(b.tipo==="fuerza") return b.items.reduce((a,it)=>a+(it.sets||3)*(hxSeg(it)+(it.rest||90)),0)+60;
  if(b.tipo==="pareja") return (b.rondas||1)*(trabajo*1.05+trans)+60;   // trabajan en relevos: el tiempo es el del que trabaja
  return (b.rondas||1)*(trabajo+trans)+30;
}
function hxClaseSeg(c){ return c.bloques.reduce((a,b)=>a+hxBloqueSeg(b),0); }

/* ---------- partes fijas ---------- */
function hxCalent(tipo,dur){
  const corto=dur<=45, it=[hxIt("trote",corto?3:4),hxIt("movcad",2),hxIt("skips",corto?1:2)];
  if(tipo==="tecnica"||tipo==="emom") it.push(hxIt("wbtec",10)); else if(!corto) it.push(hxIt("activ",2));
  return hxBloque("Calentamiento","calent",it,{desc:"Sube pulsaciones poco a poco y prepara cadera, tobillos y hombros."});
}
function hxCool(min){ return hxBloque("Enfriamiento","cool",[hxIt("caminar",2),hxIt("estcuad",min>=6?2:1),hxIt("estpant",1),hxIt("estesp",1)].slice(0,min>=6?4:3),{desc:"Baja pulsaciones y estira lo que más trabajó: cuádriceps, cadera, pantorrillas y espalda."}); }
function hxCore(min,dur){ const pool=shuffle(["plank","hollow","sideplank","deadbug","pallof"]).slice(0,3); return hxBloque("Core","rondas",pool.map(k=>hxIt(k,HX_EJ[k].u==="s"?(k==="sideplank"?30:40):12)),{rondas:dur>=75?3:2,desc:"Core para aguantar el trineo y las zancadas sin perder postura."}); }

/* estaciones que tocan hoy: se alterna la primera y la segunda mitad de la carrera, y lo menos practicado últimamente */
function hxEstacionesHoy(n){
  const h=hxData().hist.slice(0,6), uso={}; HX_ORDEN.forEach(k=>uso[k]=0); h.forEach((x,i)=>(x.est||[]).forEach(k=>{ uso[k]+=1/(i+1); }));
  const orden=HX_ORDEN.slice().sort((a,b)=>uso[a]-uso[b]+Math.random()*0.3-0.15).slice(0,n);
  return HX_ORDEN.filter(k=>orden.includes(k));   // siempre en el orden de la carrera
}
/* cantidad de estación a una fracción de la distancia oficial */
function hxEst(k,frac){
  const lvl=HX_NIVEL[hxCfg().nivel].dist, base=HX_OFICIAL[k], v=Math.min(base,base*frac*lvl);
  return hxIt(k,k==="wb"?hxR5(v):base>=200?hxR25(v):hxR5(v));
}

/* ---------- formatos ---------- */
const HX_GEN={
  sim(min){
    const est=hxEstacionesHoy(4), run=hxR100(800*HX_NIVEL[hxCfg().nivel].dist);
    const items=[]; est.forEach(k=>{ items.push(hxIt("run",run)); items.push(hxEst(k,0.5)); });
    return [hxBloque("Simulación media","rondas",items,{rondas:1,cap:min,desc:"Como en competencia: corre y entra directo a la estación. Anota el tiempo final; la próxima simulación lo comparas.",escalar:["run","est"]})];
  },
  comp(min){
    const op=shuffle([["frontsquat",8],["sbfront",8,"por pierna"],["walklunge",20]])[0], f=hxBloque("Fuerza de pierna","fuerza",[Object.assign(hxIt(op[0],op[1]),{sets:4,rest:90},op[2]?{nota:op[2]}:{})],{desc:"Pesado pero con técnica perfecta: deja 2 repeticiones en reserva."});
    const est=hxEstacionesHoy(3), items=[]; est.forEach(k=>{ items.push(hxIt("run",400)); items.push(hxEst(k,0.3)); });
    return [f,hxBloque("Rondas: correr cansado","rondas",items,{rondas:3,cap:min-12,desc:"Sales a correr con las piernas cargadas: busca ritmo constante, no sprint.",escalar:["rondas","run"]})];
  },
  emom(min){
    const est=hxEstacionesHoy(3), q={ski:hxIt("ski",200),row:hxIt("row",200),wb:hxIt("wb",15),bbj:hxIt("bbj",8),farm:hxIt("farm",50),lunge:hxIt("lunge",12),push:hxIt("push",15),pull:hxIt("pull",15)};
    const items=est.map(k=>q[k]).concat([hxIt("run",200)]);
    return [hxBloque("EMOM de estaciones","emom",items,{min:Math.max(16,Math.floor((min-2)/items.length)*items.length),desc:"Cada minuto empieza una estación. Lo que te sobre del minuto es tu descanso. Si no terminas en 45 s, baja la cantidad.",escalar:"min"})];
  },
  motor(min){
    const a=hxBloque("Intervalos de carrera","intervalos",[hxIt("run",hxR100(600*HX_NIVEL[hxCfg().nivel].dist))],{rondas:4,rest:90,desc:"A ritmo de competencia (un poco más rápido que tu ritmo cómodo). Descanso caminando.",escalar:"rondas"});
    const b=hxBloque("Máquinas: remo y SkiErg","intervalos",[hxIt("row",250),hxIt("ski",250)],{rondas:3,rest:60,desc:"Fuerte pero sostenible: el mismo ritmo en todas las rondas.",escalar:"rondas"});
    return [a,b];
  },
  fuerza(min){
    const p=shuffle(["backsquat","deadlift","frontsquat"])[0];
    const A=hxBloque("Fuerza principal","fuerza",[Object.assign(hxIt(p,5),{sets:5,rest:120,nota:"sube el peso en cada serie si la técnica se mantiene"})],{desc:"El básico que más ayuda en el trineo y las zancadas.",escalar:"sets"});
    const B=hxBloque("Trineo y carry pesados","fuerza",[Object.assign(hxIt("sledheavy",15),{sets:4,rest:60}),Object.assign(hxIt("farmheavy",40),{sets:4,rest:60})],{desc:"Más pesado que en competencia, distancias cortas: fuerza específica.",escalar:"sets"});
    const C=hxBloque("AMRAP corto","amrap",[hxIt("wb",10),hxIt("lunge",10),hxIt("bbj",10)],{min:Math.max(6,Math.min(12,min-30)),desc:"Las rondas que puedas con buena técnica. Anota tus rondas.",escalar:"min"});
    return [A,B,C];
  },
  pareja(min){
    const est=hxEstacionesHoy(4), items=est.map(k=>hxEst(k,0.8));
    return [hxBloque("Relevos en pareja","pareja",items,{rondas:1,cap:min,desc:"La pareja divide la estación como quiera. Mientras uno trabaja, el otro corre 200 m. Cambian al regresar.",escalar:["run","est"]})];
  },
  tecnica(min){
    const T=hxBloque("Técnica de estaciones","fuerza",[Object.assign(hxIt("wbtec",10),{sets:3,rest:45}),Object.assign(hxIt("sledtec",20),{sets:3,rest:45}),Object.assign(hxIt("bbjtec",6),{sets:3,rest:45})],{desc:"Calidad antes que velocidad: corrige postura y respiración en cada estación."});
    const est=hxEstacionesHoy(3), items=[]; est.forEach(k=>{ items.push(hxIt("run",400)); items.push(hxEst(k,0.35)); });
    return [T,hxBloque("Mini simulación","rondas",items,{rondas:1,cap:min-15,desc:"Aplica la técnica que acabas de practicar con el cansancio de la carrera.",escalar:["run","est"]})];
  },
};
/* ajusta rondas, distancia de carrera o minutos para que la clase dure lo pedido */
/* palancas para ajustar un bloque, de la más fina a la más gruesa; cada una devuelve si pudo moverse */
/* agrega (o quita) una estación con su carrera, en orden de carrera; nunca menos de 3 */
function hxEstacionMas(b,mas){
  const est=b.items.filter(i=>HX_ORDEN.includes(i.orig||i.k)), conRun=b.items.some(i=>i.orig==="run"||i.k==="run");
  if(!mas){ if(est.length<=3) return false; const ult=est[est.length-1], i=b.items.indexOf(ult); b.items.splice(conRun&&i>0?i-1:i,conRun&&i>0?2:1); return true; }
  const usadas=new Set(est.map(i=>i.orig||i.k)), sig=HX_ORDEN.find(k=>!usadas.has(k)); if(!sig||est.length>=8) return false;
  const run=(b.items.find(i=>i.orig==="run"||i.k==="run")||{}).cant, nueva=hxEst(sig,b.tipo==="pareja"?0.8:0.5);
  const add=conRun?[hxIt("run",run||800),nueva]:[nueva];
  // se inserta respetando el orden de la carrera
  let pos=b.items.length; for(let j=0;j<b.items.length;j++){ const k=b.items[j].orig||b.items[j].k; if(HX_ORDEN.includes(k)&&HX_ORDEN.indexOf(k)>HX_ORDEN.indexOf(sig)){ pos=conRun&&j>0?j-1:j; break; } }
  b.items.splice(pos,0,...add); return true;
}
function hxPalancas(b,mas){
  const ops=[], lv=[].concat(b.escalar);
  if(lv.includes("run")) ops.push(()=>{ let h=false; b.items.filter(i=>i.k==="run"||i.orig==="run").forEach(i=>{ const n=i.cant+(mas?100:-100); if(n>=200&&n<=1000){ i.cant=n; h=true; } }); return h; });
  if(lv.includes("run")||lv.includes("rondas")) ops.push(()=>{ let h=false; b.items.filter(i=>HX_EJ[i.orig||i.k]&&HX_EJ[i.orig||i.k].est).forEach(i=>{ const tope=(HX_OFICIAL[i.orig||i.k]||1e9)*(b.tipo==="pareja"?2:1), paso=i.u==="reps"?5:i.cant>=200?50:5, n=i.cant+(mas?paso:-paso); if(n>=5&&n<=tope){ i.cant=n; h=true; } }); return h; });
  if(lv.includes("est")) ops.push(()=>hxEstacionMas(b,mas));
  if(lv.includes("sets")) ops.push(()=>{ let h=false; b.items.forEach(i=>{ const n=(i.sets||3)+(mas?1:-1); if(n>=3&&n<=6){ i.sets=n; h=true; } }); return h; });
  if(lv.includes("min")) ops.push(()=>{ const step=b.tipo==="emom"?b.items.length:2, n=b.min+(mas?step:-step); if(n>=6&&n<=48){ b.min=n; return true; } return false; });
  if(lv.includes("rondas")) ops.push(()=>{ const n=b.rondas+(mas?1:-1); if(n>=2&&n<=8){ b.rondas=n; return true; } return false; });
  return ops;
}
/* ajusta la clase a la duración pedida: solo se queda con los cambios que la acercan (nunca oscila) */
function hxAjustar(c,objSeg){
  const main=c.bloques.filter(b=>b.escalar);
  for(let g=0;g<60;g++){
    const d0=objSeg-hxClaseSeg(c); if(Math.abs(d0)<=90) break; const mas=d0>0; let mejor=null;
    // prueba cada palanca de cada bloque y elige la que más acerca
    main.forEach((b,bi)=>hxPalancas(b,mas).forEach((op,oi)=>{ const snap=JSON.stringify(b); if(op()){ const d=Math.abs(objSeg-hxClaseSeg(c)); if(d<Math.abs(d0)&&(!mejor||d<mejor.d)) mejor={bi,oi,d}; } Object.assign(b,JSON.parse(snap)); }));
    if(!mejor) break;
    hxPalancas(main[mejor.bi],mas)[mejor.oi]();
  }
  c.bloques.forEach(b=>{ if(b.cap) b.cap=Math.max(8,Math.round(hxBloqueSeg(b)/60*1.15)); });   // tope de tiempo: 15 % más de lo previsto
}
function hxGenerar(formato){
  const cfg=hxCfg(), d=hxData(), recientes=d.hist.slice(0,3).map(x=>x.f);
  let f=formato&&formato!=="auto"?formato:null;
  if(!f){ const ops=Object.keys(HX_FORMATOS).filter(k=>!recientes.includes(k)); f=shuffle(ops.length?ops:Object.keys(HX_FORMATOS))[0]; }
  const dur=+cfg.dur||60, cool=dur>=60?6:5, calent=hxCalent(f,dur), coolB=hxCool(cool), core=dur>=60&&!["fuerza","tecnica"].includes(f)?hxCore(6,dur):null;
  const fijos=hxBloqueSeg(calent)+hxBloqueSeg(coolB)+(core?hxBloqueSeg(core):0), libre=Math.max(15,Math.round((dur*60-fijos)/60));
  const c={id:"hx"+Date.now().toString(36),metodo:"hyrox",formato:f,nombre:"HYROX · "+HX_FORMATOS[f].nom+" · "+dur+" min",dur,nivel:cfg.nivel,cat:cfg.cat,creada:Date.now(),
    bloques:[calent].concat(HX_GEN[f](libre)).concat(core?[core]:[]).concat([coolB])};
  hxAjustar(c,dur*60-60);   // un minuto para explicar y organizar al grupo
  c.est=[...new Set(c.bloques.flatMap(b=>b.items.map(i=>i.orig||i.k)).filter(k=>HX_ORDEN.includes(k)))];
  d.hist.unshift({f,est:c.est,t:Date.now()}); d.hist=d.hist.slice(0,20); touch();
  c.musica=hxMusica(c,cfg.estilo);
  return c;
}

/* ---------- música por bloque ---------- */
const HX_MOOD={calent:{lo:112,hi:124,e:3},fuerza:{lo:88,hi:110,e:4},rondas:{lo:128,hi:150,e:5},emom:{lo:126,hi:140,e:5},amrap:{lo:128,hi:150,e:5},intervalos:{lo:140,hi:175,e:5},pareja:{lo:126,hi:140,e:5},cool:{lo:60,hi:95,e:2,cierre:true}};
function hxMusica(c,estilo){
  if(typeof musScore!=="function") return null;
  if(MUS_ESTILOS&&!MUS_ESTILOS.hx) MUS_ESTILOS.hx={nom:"HYROX: electrónica y rock",desc:"EDM, rock y hip-hop con pegada",w:{e:3,k:3,h:2,p:1}};
  estilo=estilo||"hx";
  const pool=musPool(), usados=new Set(), recent=(state.historia&&state.historia.musica)||{}, porArtista={};
  const bloques=c.bloques.map((b,bi)=>{
    const m=Object.assign({},HX_MOOD[b.tipo]||HX_MOOD.rondas), need=hxBloqueSeg(b); m.clase="hyrox"; m.pos=(bi+0.5)/c.bloques.length;
    const rank=pool.map(t=>({t,s:musScore(t,m,estilo,usados,recent)-(porArtista[t.artist]||0)*2.5-(m.cierre||(t.mi&&!t.e)?0:Math.max(0,m.e-(t.e||3))*2)})) /* en los bloques de trabajo, nada de canciones tranquilas */ .filter(x=>x.s>-50&&(porArtista[x.t.artist]||0)<2).sort((a,b)=>b.s-a.s);
    // bloques largos (simulación de 30 min): se llenan con las mejores y el final se afina para que caiga justo
    const tracks=[]; let resta=m.cierre?Math.max(need,150):need, lista=rank.slice();
    while(resta>900&&lista.length){ const x=lista.shift(); if(tracks.some(y=>y.artist===x.t.artist)) continue; tracks.push(x.t); resta-=x.t.dur; }
    musElegirSet(lista.filter(x=>!tracks.some(y=>y.artist===x.t.artist)),resta).forEach(t=>tracks.push(t));
    tracks.forEach(t=>{ usados.add(t.id); porArtista[t.artist]=(porArtista[t.artist]||0)+1; });
    if(!m.cierre) tracks.sort((a,b)=>(a.bpm||(m.lo+m.hi)/2)-(b.bpm||(m.lo+m.hi)/2));
    return {nom:b.nom,lo:m.lo,hi:m.hi,seg:Math.round(need),tracks:tracks.map(t=>({artist:t.artist,title:t.title,bpm:t.bpm,dur:t.dur,url:t.url||null,id:t.id}))};
  });
  return {estilo,bloques};
}
function hxMusTexto(c){ let o="Playlist · "+c.nombre+"\n"; (c.musica?c.musica.bloques:[]).forEach(b=>{ if(!b.tracks.length) return; o+="\n"+b.nom.toUpperCase()+" ("+b.lo+"–"+b.hi+" BPM)\n"; b.tracks.forEach((t,i)=>{ o+=(i+1)+". "+t.artist+" — "+t.title+"\n"; }); }); return o; }

/* ---------- texto para copiar / compartir ---------- */
function hxTipoTxt(b){
  if(b.tipo==="emom") return "EMOM "+b.min+" min (cada minuto una estación)";
  if(b.tipo==="amrap") return "AMRAP "+b.min+" min (las rondas que puedas)";
  if(b.tipo==="intervalos") return b.rondas+" rondas · descanso "+b.rest+" s";
  if(b.tipo==="rondas") return (b.rondas>1?b.rondas+" rondas":"1 vuelta")+(b.cap?" · tope "+b.cap+" min":"");
  if(b.tipo==="pareja") return "en parejas"+(b.cap?" · tope "+b.cap+" min":"");
  if(b.tipo==="fuerza") return "series con descanso"; return "";
}
function hxItTxt(it){ return (it.sets?it.sets+" × ":"")+hxCantTxt(it)+" "+it.nom+(it.rest?" · descanso "+it.rest+" s":"")+(it.carga?" · "+it.carga:"")+(it.nota?" · "+it.nota:""); }
function hxTexto(c){
  let o=c.nombre+"\n"+HX_NIVEL[c.nivel].nom+" · "+HX_FORMATOS[c.formato].desc+"\n";
  c.bloques.forEach(b=>{ o+="\n"+b.nom.toUpperCase()+" · ~"+Math.round(hxBloqueSeg(b)/60)+" min"+(hxTipoTxt(b)?" · "+hxTipoTxt(b):"")+"\n"; if(b.desc) o+=b.desc+"\n"; b.items.forEach((it,i)=>{ o+=(i+1)+". "+hxItTxt(it)+"\n"; }); });
  return o;
}

/* ---------- vista ---------- */
function viewHyrox(){
  const cfg=hxCfg(), c=HX.clase, d=hxData();
  const seg=(k,ops)=>`<div class="seg">${ops.map(([v,l])=>`<button data-action="hx-cfg" data-k="${k}" data-v="${v}" class="${String(cfg[k])===String(v)?"on":""}">${l}</button>`).join("")}</div>`;
  const equipo=[["ski","SkiErg"],["row","Remo"],["push","Trineo"],["wb","Balón (wall ball)"],["lunge","Sandbag"],["run","Espacio para correr"]];
  return `<div class="wrap hx"><header class="page-head"><span class="eyebrow">Rutinas</span><h1>HYROX</h1><p class="sub">Clases de grupo con las 8 estaciones oficiales y carrera. Cada clase cambia de formato y se ajusta a la duración y al nivel.</p></header>
    <section class="card hx-cfg">
      <div class="field"><span class="eyebrow">Formato</span><div class="hx-chips"><button data-action="hx-cfg" data-k="formato" data-v="auto" class="chip-btn ${cfg.formato==="auto"?"on":""}">Auto (el que toca)</button>${Object.entries(HX_FORMATOS).map(([k,f])=>`<button data-action="hx-cfg" data-k="formato" data-v="${k}" class="chip-btn ${cfg.formato===k?"on":""}" title="${esc(f.desc)}">${esc(f.nom)}</button>`).join("")}</div></div>
      <div class="hx-row"><div class="field"><span class="eyebrow">Duración</span>${seg("dur",[[45,"45"],[60,"60"],[75,"75"]])}</div>
        <div class="field"><span class="eyebrow">Nivel del grupo</span>${seg("nivel",[["principiante","Principiante"],["intermedio","Intermedio"],["avanzado","Avanzado"]])}</div>
        <div class="field"><span class="eyebrow">Cargas de referencia</span>${seg("cat",[["open","Open"],["pro","Pro"]])}</div></div>
      <details class="hx-eq"><summary>Equipo disponible${cfg.sin.length?" · falta: "+cfg.sin.map(k=>(equipo.find(e=>e[0]===k)||[k,k])[1]).join(", "):" · todo"}</summary>
        <div class="hx-chips">${equipo.map(([k,l])=>`<button data-action="hx-eq" data-v="${k}" class="chip-btn ${cfg.sin.includes(k)?"":"on"}">${cfg.sin.includes(k)?"✕":"✓"} ${l}</button>`).join("")}</div><p class="hint">Lo que desactives se sustituye por lo más parecido.</p></details>
      <div class="acts" style="margin-top:14px"><button class="btn primary" data-action="hx-gen">${c?"↻ Otra clase":"Generar clase HYROX"}</button></div></section>
    ${c?hxClaseHtml(c):`<div class="empty"><b>Genera tu primera clase HYROX.</b><p>Calentamiento, el bloque principal del formato, core y enfriamiento, con cargas de referencia y cómo escalar.</p></div>`}
    ${d.saved.length?`<section class="blk"><div class="blk-head"><h2>Mis clases HYROX guardadas</h2></div><div class="hx-guard">${d.saved.slice(0,20).map(s=>`<div class="hx-g"><button class="linkish" data-action="hx-abrir" data-id="${esc(s.id)}">${esc(s.nombre)}</button><span class="hint">${fmtCorto(new Date(s.creada).toISOString().slice(0,10))}</span><button class="del" data-action="hx-borrar" data-id="${esc(s.id)}" aria-label="Borrar">✕</button></div>`).join("")}</div></section>`:""}
  </div>`;
}
function hxClaseHtml(c){
  const total=Math.round(hxClaseSeg(c)/60);
  return `<section class="blk"><div class="blk-head"><div><h2>${esc(c.nombre)}</h2><p>${esc(HX_NIVEL[c.nivel].nom)} · ≈ ${total} min de trabajo · ${esc(HX_FORMATOS[c.formato].desc)}</p></div>
      <div class="acts"><button class="btn primary" data-action="hx-iv">▶ Modo instructor</button><button class="btn" data-action="hx-guardar">Guardar</button><button class="btn ghost" data-action="hx-copiar">Copiar</button></div></div>
    <div class="hx-bloques">${c.bloques.map((b,bi)=>`<article class="card hx-b hx-${b.tipo}"><div class="hx-bh"><div><b>${esc(b.nom)}</b><span class="hint">~${Math.round(hxBloqueSeg(b)/60)} min${hxTipoTxt(b)?" · "+esc(hxTipoTxt(b)):""}</span></div>${["calent","cool"].includes(b.tipo)?"":`<button class="btn sm ghost" data-action="hx-otro-bloque" data-i="${bi}" title="Cambiar este bloque">↻</button>`}</div>
        ${b.desc?`<p class="hint" style="margin:4px 0 8px">${esc(b.desc)}</p>`:""}
        <ol class="hx-items">${b.items.map(it=>{ const e=hxEscala(it); return `<li><div><b class="num">${it.sets?it.sets+" × ":""}${esc(hxCantTxt(it))}</b> ${esc(it.nom)}${it.rest?` <span class="hint">· descanso ${it.rest} s</span>`:""}</div>
          ${it.carga?`<div class="hint">Carga: ${esc(it.carga)}</div>`:""}${it.nota?`<div class="hint">${esc(it.nota)}</div>`:""}${e?`<div class="hint hx-esc">Fácil: ${esc(e.facil)} · Pro: ${esc(e.pro)}</div>`:""}${it.cue?`<div class="hint hx-cue">${esc(it.cue)}</div>`:""}</li>`; }).join("")}</ol></article>`).join("")}</div>
    <p class="hint">Grupo grande y pocas máquinas: sal en olas (tantas personas como máquinas) y que el resto empiece por la carrera o por otra estación.</p>
    ${hxMusicaHtml(c)}</section>`;
}
function hxMusicaHtml(c){
  const m=c.musica; if(!m) return "";
  const estilos=Object.entries(MUS_ESTILOS);
  return `<section class="blk"><div class="blk-head"><div><h2>🎵 Playlist</h2><p>Canciones por bloque con la energía de cada parte. Toca una para abrirla en Spotify.</p></div><div class="acts"><button class="btn primary" data-action="hx-mus-spotify">Crear en mi Spotify</button><button class="btn ghost" data-action="hx-mus-copiar">Copiar lista</button></div></div>
    <div class="seg" style="margin-bottom:10px">${estilos.map(([k,e])=>`<button data-action="hx-mus" data-v="${k}" class="${m.estilo===k?"on":""}">${esc(e.nom)}</button>`).join("")}</div>
    <div class="grid-cards">${m.bloques.filter(b=>b.tracks.length).map(b=>`<div class="mini-card"><span class="mini-lbl">${esc(b.nom)} · ${b.lo}–${b.hi} BPM</span><ol class="hx-tracks">${b.tracks.map(t=>`<li><a href="${esc(t.url||musSearchUrl(t))}" target="_blank" rel="noopener">${esc(t.artist)} — ${esc(t.title)}</a> <span class="hint num">${t.bpm?t.bpm+" · ":""}${musFmt(t.dur)}</span></li>`).join("")}</ol></div>`).join("")}</div></section>`;
}

/* ---------- modo instructor: reloj según el bloque ---------- */
function hxIvAbrir(){ HX.iv={bi:0,run:false,t0:0,acc:0,ronda:0,serie:0,descanso:0,ultSeg:-1}; try{ ensureAC(); }catch(e){} try{ if(navigator.wakeLock) navigator.wakeLock.request("screen").then(l=>{ if(HX.iv) HX.iv.wl=l; else l.release(); }).catch(()=>{}); }catch(e){} hxIvPintar(); HX.iv.tick=setInterval(hxIvTick,250); }
function hxIvCerrar(){ if(!HX.iv) return; clearInterval(HX.iv.tick); try{ HX.iv.wl&&HX.iv.wl.release(); }catch(e){} HX.iv=null; const el=document.getElementById("hx-iv"); if(el) el.remove(); document.body.style.overflow=""; }
function hxIvSeg(){ const v=HX.iv; return v.acc+(v.run?(Date.now()-v.t0)/1000:0); }
function hxPip(f,dur){ try{ const ac=ensureAC(); if(ac) beep(ac.currentTime+0.01,f,0.35,dur||0.12); }catch(e){} }
function hxIvEstado(){
  const v=HX.iv, b=HX.clase.bloques[v.bi], s=hxIvSeg(), o={b,s,grande:"",sub:"",ahora:null,sigue:null};
  if(b.tipo==="emom"){ const min=Math.floor(s/60), n=b.items.length; o.grande=hxReloj(60-(s%60)); o.sub="Minuto "+Math.min(min+1,b.min)+" de "+b.min; o.ahora=b.items[min%n]; o.sigue=b.items[(min+1)%n]; o.fin=min>=b.min; o.alarma=60-(s%60); }
  else if(b.tipo==="amrap"){ const r=b.min*60-s; o.grande=hxReloj(Math.max(0,r)); o.sub="AMRAP · rondas: "+v.ronda; o.fin=r<=0; o.alarma=r; }
  else if(b.tipo==="intervalos"){ const w=b.items.reduce((a,it)=>a+hxSeg(it),0), ciclo=w+b.rest, k=Math.floor(s/ciclo), enC=s%ciclo, trab=enC<w;
    o.grande=hxReloj(trab?w-enC:ciclo-enC); o.sub=(trab?"Trabajo":"Descanso")+" · ronda "+Math.min(k+1,b.rondas)+" de "+b.rondas; o.ahora=trab?null:{nom:"Descansa caminando",cant:b.rest,u:"s"}; o.fin=k>=b.rondas; o.alarma=trab?w-enC:ciclo-enC; o.fase=trab?"w":"r"; }
  else if(b.tipo==="fuerza"){ o.grande=v.descanso>0?hxReloj(Math.max(0,v.descanso-(s-v.dIni))):hxReloj(s); o.sub=v.descanso>0?"Descanso":"Serie "+(v.serie+1); if(v.descanso>0&&s-v.dIni>=v.descanso){ v.descanso=0; hxPip(1320,0.3); } o.alarma=v.descanso>0?v.descanso-(s-v.dIni):99; }
  else { o.grande=hxReloj(s); o.sub=b.cap?"Tope "+b.cap+" min"+(b.rondas>1?" · ronda "+(v.ronda+1)+" de "+b.rondas:""):(b.rondas>1?"Ronda "+(v.ronda+1)+" de "+b.rondas:""); o.fin=b.cap&&s>=b.cap*60; o.alarma=b.cap?b.cap*60-s:99; }
  return o;
}
function hxReloj(s){ s=Math.max(0,Math.ceil(s)); return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); }
function hxIvTick(){
  const v=HX.iv; if(!v||!v.run) return; const o=hxIvEstado(), al=Math.ceil(o.alarma);
  if(al!==v.ultSeg){ v.ultSeg=al; if(al>0&&al<=3) hxPip(880); if(al===0) hxPip(1320,0.35); }   // tres pitidos antes de cada cambio
  if(o.fin){ v.run=false; v.acc=hxIvSeg(); hxPip(660,0.6); }
  hxIvPintar(true);
}
function hxIvPintar(soloReloj){
  const v=HX.iv; if(!v) return; let el=document.getElementById("hx-iv");
  if(!el){ el=document.createElement("div"); el.id="hx-iv"; el.className="hx-iv"; document.body.appendChild(el); document.body.style.overflow="hidden"; }
  const o=hxIvEstado(), c=HX.clase, b=o.b;
  if(soloReloj&&el.querySelector(".hx-iv-reloj")){ el.querySelector(".hx-iv-reloj").textContent=o.grande; el.querySelector(".hx-iv-sub").textContent=o.sub||""; const a=el.querySelector(".hx-iv-ahora"); if(a) a.innerHTML=hxIvAhora(o); el.classList.toggle("rest",o.fase==="r"||(b.tipo==="fuerza"&&v.descanso>0)); return; }
  const mus=c.musica&&c.musica.bloques[v.bi], tr=mus&&mus.tracks[0];
  el.innerHTML=`<div class="hx-iv-top"><button class="btn sm ghost" data-action="hx-iv-salir">✕ Salir</button><span>${v.bi+1}/${c.bloques.length} · ${esc(b.nom)}</span></div>
    <div class="hx-iv-reloj num">${o.grande}</div><div class="hx-iv-sub">${esc(o.sub||"")}</div>
    <div class="hx-iv-ahora">${hxIvAhora(o)}</div>
    <ol class="hx-iv-lista">${b.items.map(it=>`<li>${it.sets?it.sets+" × ":""}<b>${esc(hxCantTxt(it))}</b> ${esc(it.nom)}${it.rest?" · desc. "+it.rest+" s":""}</li>`).join("")}</ol>
    ${tr?`<div class="hint hx-iv-mus">🎵 ${esc(tr.artist)} — ${esc(tr.title)} · ${tr.bpm} BPM</div>`:""}
    <div class="hx-iv-acts"><button class="btn" data-action="hx-iv-prev" ${v.bi?"":"disabled"}>◀</button><button class="btn primary" data-action="hx-iv-play">${v.run?"⏸ Pausa":"▶ "+(hxIvSeg()>0?"Seguir":"Empezar")}</button>
      ${["amrap","rondas","pareja"].includes(b.tipo)?`<button class="btn" data-action="hx-iv-ronda">+1 ronda</button>`:""}${b.tipo==="fuerza"?`<button class="btn" data-action="hx-iv-serie">Serie hecha → descanso</button>`:""}
      <button class="btn ghost" data-action="hx-iv-reset">↺</button><button class="btn" data-action="hx-iv-next" ${v.bi<c.bloques.length-1?"":"disabled"}>▶▶</button></div>`;
  el.classList.toggle("rest",o.fase==="r");
}
function hxIvAhora(o){ if(!o.ahora) return ""; return `<div class="hx-iv-now"><span class="eyebrow">Ahora</span><b>${esc(hxCantTxt(o.ahora))} ${esc(o.ahora.nom)}</b></div>${o.sigue?`<div class="hint">Sigue: ${esc(hxCantTxt(o.sigue))} ${esc(o.sigue.nom)}</div>`:""}`; }

/* ---------- acciones ---------- */
function hxClick(a,t){
  const cfg=hxCfg(), d=hxData(), c=HX.clase;
  if(a==="hx-cfg"){ const k=t.dataset.k, v=t.dataset.v; cfg[k]=k==="dur"?+v:v; touch(); render(); return true; }
  if(a==="hx-eq"){ const v=t.dataset.v, i=cfg.sin.indexOf(v); if(i>=0) cfg.sin.splice(i,1); else cfg.sin.push(v); touch(); render(); return true; }
  if(a==="hx-gen"){ HX.clase=hxGenerar(cfg.formato); render(); const el=document.querySelector(".hx-bloques"); if(el) el.scrollIntoView({behavior:"smooth",block:"start"}); return true; }
  if(a==="hx-otro-bloque"&&c){ const i=+t.dataset.i, f=c.formato, nuevo=HX_GEN[f](Math.round(hxBloqueSeg(c.bloques[i])/60)+10), mismo=nuevo.find(b=>b.tipo===c.bloques[i].tipo)||nuevo[0];
    c.bloques[i]=mismo; hxAjustar(c,c.dur*60-60); c.musica=hxMusica(c,(c.musica||{}).estilo); render(); return true; }
  if(a==="hx-guardar"&&c){ const i=d.saved.findIndex(s=>s.id===c.id); const copia=JSON.parse(JSON.stringify(c)); if(i>=0) d.saved[i]=copia; else d.saved.unshift(copia); touch(); toast("Clase guardada"); render(); return true; }
  if(a==="hx-abrir"){ const s=d.saved.find(x=>x.id===t.dataset.id); if(s){ HX.clase=JSON.parse(JSON.stringify(s)); render(); window.scrollTo(0,0); } return true; }
  if(a==="hx-borrar"){ const i=d.saved.findIndex(x=>x.id===t.dataset.id); if(i<0) return true; const [x]=d.saved.splice(i,1); touch(); render(); toastUndo("Clase borrada",()=>{ d.saved.splice(i,0,x); touch(); render(); }); return true; }
  if(a==="hx-copiar"&&c){ copyText(hxTexto(c),"Clase copiada"); return true; }
  if(a==="hx-mus"&&c){ cfg.estilo=t.dataset.v; c.musica=hxMusica(c,t.dataset.v); touch(); render(); return true; }
  if(a==="hx-mus-copiar"&&c){ copyText(hxMusTexto(c),"Playlist copiada"); return true; }
  if(a==="hx-mus-spotify"&&c){ if(!musSpotEstado().listo){ toast("Conecta tu Spotify una vez en Ajustes → Spotify"); state.screen="ajustes"; render(); return true; } musCrearEnSpotify(c); return true; }
  if(a==="hx-iv"&&c){ hxIvAbrir(); return true; }
  const v=HX.iv; if(!v) return false;
  if(a==="hx-iv-salir"){ hxIvCerrar(); return true; }
  if(a==="hx-iv-play"){ if(v.run){ v.acc=hxIvSeg(); v.run=false; } else { v.t0=Date.now(); v.run=true; try{ ensureAC(); }catch(e){} } hxIvPintar(); return true; }
  if(a==="hx-iv-reset"){ Object.assign(v,{run:false,acc:0,ronda:0,serie:0,descanso:0,ultSeg:-1}); hxIvPintar(); return true; }
  if(a==="hx-iv-next"||a==="hx-iv-prev"){ v.bi=Math.max(0,Math.min(HX.clase.bloques.length-1,v.bi+(a==="hx-iv-next"?1:-1))); Object.assign(v,{run:false,acc:0,ronda:0,serie:0,descanso:0,ultSeg:-1}); hxIvPintar(); return true; }
  if(a==="hx-iv-ronda"){ v.ronda++; hxPip(990); hxIvPintar(); return true; }
  if(a==="hx-iv-serie"){ const b=HX.clase.bloques[v.bi], rest=Math.max(...b.items.map(i=>i.rest||60)); v.serie++; v.descanso=rest; v.dIni=hxIvSeg(); if(!v.run){ v.t0=Date.now(); v.run=true; } hxIvPintar(); return true; }
  return false;
}
