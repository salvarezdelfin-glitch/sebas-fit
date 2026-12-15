"use strict";
/* ============================================================
   MEJORAS · clases pesadas, funcionales y sin repetirse
   1. Tu orden: en Sculpt la pierna (el bloque pesado) va en el bloque 2; en Fuerza Full el tren superior va primero.
   2. Intensidad real: en estudio "pesada" = cerca del fallo con tempo, pausas, unilaterales y rest-pause
      (no 3–5 reps con mancuernas ligeras); en Sculpt muy pesada sube de variante y agrega capas a la falla.
   3. Sobrecarga progresiva: anotas el peso del ejercicio principal y la siguiente clase te dice cuánto subir.
      Los principales se mantienen ~3 semanas para poder progresar; accesorios y finisher rotan.
   4. Más variedad: más estaciones de pierna/glúteo, tríos, retos, cardio de piso, isométricos de Barre.
   5. Funcional: cada clase de Fuerza Full cubre empuje, jalón, rodilla, cadera, core/carga y lateral,
      con un bloque corto de potencia en el calentamiento.
   6. "Clase de hoy": en Clases, un toque genera la clase de cada estudio con su plantilla.
   ============================================================ */

/* ---------- 1. tu orden de bloques ---------- */
FZ_ORDEN.full=["push","pull","legs"];   // Fuerza Full: tren superior primero
let MJ_GEN=false;   // solo se ajustan clases que genera la app (no las que armas o dictas tú)
function mjPiernaSegundo(r){
  if(r.modo!=="full") return;
  const work=r.sections.filter(S=>S.kind==="work"), leg=work.find(S=>S.bk==="leg"); if(!leg||work.length<2||work[1]===leg) return;
  const i=r.sections.indexOf(leg); r.sections.splice(i,1);
  const j=r.sections.indexOf(work.filter(S=>S!==leg)[1]||work.filter(S=>S!==leg)[0]); r.sections.splice(j<0?r.sections.length:j,0,leg);
  r.sections.filter(S=>S.kind==="work").forEach((S,k)=>{ S.nom=S.nom.replace(/^Bloque \d+/,"Bloque "+(k+1)); });
}
/* la pierna es el bloque pesado: no se recortan sus capas para ajustar el tiempo */
(function(){ const m=estOpPiernaMenos; estOpPiernaMenos=function(r){ if(!MJ_GEN) return m(r); return r.sections.some(S=>S.bk==="leg"&&S.slots.length>6)?m(r):false; }; })();   /* a lo mucho se quita una variante: la pierna conserva al menos 6 capas */

/* ---------- 2a. Sculpt: más pesada de verdad ---------- */
function mjIntensidadSculpt(r){
  const dif=r.nivel; if(dif!=="pesada"&&dif!=="muypesada") return;
  const falla=(s,nota)=>{ const x=Object.assign({},s,{uid:uid(),q:{t:"falla"},nota}); return x; };
  r.sections.forEach(S=>{
    if(S.bk==="up"){   // el último ejercicio de cada trío: más peso o a la falla
      const anc=[...new Set(S.slots.map(s=>byId[s.ref].anchor).filter(a=>a&&a.indexOf("up_s_")===0))];
      anc.forEach(a=>{ const ult=S.slots.filter(s=>byId[s.ref].anchor===a).pop(); if(!ult) return;
        if(dif==="muypesada"){ ult.q={t:"falla"}; ult.nota="A la falla, con buena técnica"; } else ult.nota=(ult.nota?ult.nota+" · ":"")+"Toma mancuernas más pesadas (6–8 kg)"; });
    }
    if(S.bk==="leg"){ const ent=S.slots[0]; if(ent) ent.nota=(ent.nota?ent.nota+" · ":"")+"Con la mancuerna más pesada que tengas";
      if(dif==="muypesada"&&(r.duracion||45)>30&&!S.slots.some(s=>/Ráfaga/i.test(s.nota||""))){ const p=S.slots.slice().reverse().find(s=>s.q&&s.q.t==="pulsos"); const k=S.slots.findIndex(s=>s.q&&s.q.t==="falla"); if(p&&k>0) S.slots.splice(k,0,Object.assign({},p,{uid:uid(),q:Object.assign({},p.q,{n:Math.max(15,Math.round(p.q.n*0.6))}),nota:"Ráfaga final: sin pausa"})); } }
    if(S.bk==="glu"&&dif==="muypesada"&&(r.duracion||45)>=45){   // cada lado cierra con pulsos a la falla
      ["A","B",null].forEach(side=>{ const L=S.slots.filter(s=>(s.side||null)===side); if(!L.length) return; const ult=L[L.length-1]; const iso=L.find(s=>s.q&&s.q.t==="hold")||ult; S.slots.splice(S.slots.indexOf(ult)+1,0,falla(iso,"Pulsos a la falla"+(side?" · lado "+side:""))); });
    }
  });
}
(function(){
  const tp=temaPostSculpt;
  temaPostSculpt=function(r){ tp(r); if(MJ_GEN&&!r._mj){ r._mj=1; mjPiernaSegundo(r); mjIntensidadSculpt(r); } };   // antes de ajustar la duración, para que el tiempo cuente
  const ge=generateEstacion;
  generateEstacion=function(cfg){ MJ_GEN=true; try{ const r=ge(cfg); delete r._mj; mjPiernaSegundo(r); estTransiciones(r); return r; } finally{ MJ_GEN=false; } };
})();

/* ---------- 2b. Fuerza en estudio: pesada sin barra ---------- */
const FZ_DIF_ESTUDIO={
  pesada:   {P:{sets:4,rep:[8,10],rest:75},S:{sets:3,rep:[10,12],rest:60},A:{sets:3,rep:[12,15],rest:45}},
  muypesada:{P:{sets:4,rep:[8,10],rest:90},S:{sets:4,rep:[10,12],rest:60},A:{sets:3,rep:[12,15],rest:45}},
};
const FZ_TECNICA={
  pesada:{P:"Tempo 3-1-1 (baja en 3 s) · deja 1 repetición en reserva",S:"Pausa de 2 s abajo en cada repetición",A:"Última serie hasta casi el fallo"},
  muypesada:{P:"Tempo 3-1-1 · última serie rest-pause: 10 s de pausa y saca 3–5 más",S:"Pausa de 2 s abajo · última serie 1 y ¼ (baja, sube un cuarto, baja y sube)",A:"Última serie al fallo + serie descendente (mancuerna más ligera, sin descanso)"},
};

/* ---------- 3. sobrecarga progresiva ---------- */
function mjCargas(){ const sf=Vault.data.sf; return sf.cargas||(sf.cargas={}); }
function mjMains(){ const sf=Vault.data.sf; return sf.fzMains||(sf.fzMains={}); }
const mjDias=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
function mjIncremento(e){ return e.eq==="barra"?2.5:e.eq==="kettlebell"?4:e.eq==="máquina"||e.eq==="polea"?5:2; }
/* doble progresión: primero repeticiones hasta el tope del rango; luego sube el peso y vuelve al inicio del rango */
function mjSugerencia(ref,rep){
  const L=mjCargas()[ref]; if(!L||!L.length) return null; const u=L[L.length-1], e=byId[ref]||{}, lo=(rep&&rep[0])||8, hi=(rep&&rep[1])||lo;
  if(!u.kg) return null;
  if((u.reps||0)>=hi) return {kg:Math.round((u.kg+mjIncremento(e))*10)/10,reps:lo,txt:`Última vez ${u.kg} kg × ${u.reps} → hoy sube a ${Math.round((u.kg+mjIncremento(e))*10)/10} kg × ${lo}`};
  return {kg:u.kg,reps:Math.max(lo,(u.reps||lo)+1),txt:`Última vez ${u.kg} kg × ${u.reps} → hoy ${u.kg} kg × ${Math.max(lo,(u.reps||lo)+1)} (una repetición más)`};
}
(function(){
  const g2=generateFuerza2;
  generateFuerza2=function(cfg){
    const dif=OBJETIVOS[cfg.objetivo]?cfg.objetivo:"media", estudio=!gymOn(), cambia=estudio&&FZ_DIF_ESTUDIO[dif], antes=cambia?FZ_DIF[dif]:null;
    if(cambia) FZ_DIF[dif]=FZ_DIF_ESTUDIO[dif];
    let r; try{ r=g2(cfg); } finally{ if(cambia) FZ_DIF[dif]=antes; }
    r.sections.filter(S=>S.kind==="work").forEach(S=>S.slots.forEach(s=>{
      if(estudio&&FZ_TECNICA[dif]&&s.rol){ const tx=s.tempo?FZ_TECNICA[dif][s.rol].replace(/^Tempo 3-1-1( \(baja en 3 s\))?( · )?/,""):FZ_TECNICA[dif][s.rol]; if(tx) s.nota=(s.nota?s.nota+" · ":"")+tx; if(s.rol==="P"&&!s.tempo) s.tempo="3-1-1"; }   /* si el tema ya puso su tempo (4-1-1), se respeta */
      if(!estudio&&s.rol==="P"&&(dif==="pesada"||dif==="muypesada")) s.nota=(s.nota?s.nota+" · ":"")+(dif==="muypesada"?"≈ 85–90 % de tu máximo, deja 1 en reserva":"≈ 80 % de tu máximo, deja 2 en reserva");
      if(s.rol==="P"){ const sg=mjSugerencia(s.ref,s.rep); if(sg){ s.nota=(s.nota?s.nota+" · ":"")+sg.txt; s.sugKg=sg.kg; } }
    }));
    return r;
  };
  // los principales se mantienen ~3 semanas (para subir peso) y después rotan; en estudio pesado se prefieren los unilaterales
  const fs=fzScore;
  fzScore=function(e,rol,dif,ctx){
    let s=fs(e,rol,dif,ctx);
    if(rol==="P"){ const m=mjMains()[e.id]; if(m){ const d=mjDias(m,todayStr()); if(d<=21) s+=6; else if(d<=35) s-=4; }
      if(!gymOn()&&(dif==="pesada"||dif==="muypesada")&&e.lado) s+=1.5; }
    return s;
  };
  const bh=bumpHistoria;
  bumpHistoria=function(r){ bh(r); if(r&&r.metodo==="fuerza"&&Vault.data){ const M=mjMains(), hoy=todayStr();
    r.sections.forEach(S=>S.slots.forEach(s=>{ if(s.rol==="P"&&(!M[s.ref]||mjDias(M[s.ref],hoy)>35)) M[s.ref]=hoy; })); touch(); } };
})();
/* anotar el peso del principal: en la rutina, debajo de cada ejercicio principal de Fuerza */
function mjCargaHtml(rs){
    const base="", r=state.routine; if(!r||r.metodo!=="fuerza"||rs.rol!=="P") return base;
    const L=(mjCargas()[rs.ref]||[]), u=L[L.length-1], sg=mjSugerencia(rs.ref,rs.rep);
    return base+`<div class="mj-carga"><span class="hint">Peso de hoy</span><input class="inp" type="number" inputmode="decimal" step="0.5" min="0" placeholder="${sg?sg.kg:(u?u.kg:"kg")}" data-mj-kg="${esc(rs.ref)}" aria-label="Kilos"><span class="hint">kg ×</span><input class="inp" type="number" inputmode="numeric" min="1" placeholder="${sg?sg.reps:"reps"}" data-mj-reps="${esc(rs.ref)}" aria-label="Repeticiones logradas"><button class="btn sm" data-mj-guardar="${esc(rs.ref)}">Guardar</button>${u?`<span class="hint">última: ${u.kg} kg × ${u.reps} (${fmtCorto(u.f)})</span>`:""}</div>`;
}
document.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-mj-guardar]"); if(!b) return; ev.stopPropagation();
  const ref=b.dataset.mjGuardar, cont=b.closest(".mj-carga"), kg=Number(cont.querySelector("[data-mj-kg]").value), reps=Number(cont.querySelector("[data-mj-reps]").value);
  if(!(kg>0)||!(reps>0)){ toast("Escribe el peso y las repeticiones que lograste"); return; }
  const C=mjCargas(); (C[ref]=C[ref]||[]).push({f:todayStr(),kg,reps}); C[ref]=C[ref].slice(-12); touch();
  const sg=mjSugerencia(ref,null); toast("Guardado · la próxima vez: "+(sg?sg.kg+" kg":kg+" kg")); render();
},true);

/* ---------- 4. más variedad ---------- */
// Sculpt: estaciones nuevas de pierna y glúteo, tríos de tren superior y retos finales
legAnchor("lateralz","Zancada lateral","mancuernas",{
  ent:["Zancadas laterales alternas con mancuerna al pecho",Qr(1.25,{por:"por lado"}),"Empuja la cadera atrás, rodilla sobre el pie, la otra pierna estirada."],
  hold:["Hold abajo en zancada lateral (cambias a la mitad)","Pecho alto, peso en el talón de la pierna doblada."],
  pul:["Pulsos en zancada lateral",Qp(2,{por:"por lado"}),"Pulsos cortos sin subir del todo."],
  liga:["Liga en los muslos: zancada lateral con empuje",Qp(2),"Abre contra la liga al bajar."],
  vA:["Zancada lateral con pausa de 2 s abajo",Qr(1,{por:"por lado"}),"Pausa abajo sin perder la espalda larga."],
  vB:["Cambio de lado sin subir (de una zancada lateral a la otra)",Qr(1.25),"Pasa el peso de un lado al otro quedándote abajo."],
  falla:["Hold final de sentadilla ancha a la falla","Baja al centro, aguanta hasta que tiemble."]});
legUni("stepcubo","Subida al cubo","cubo",{
  ent:["Subidas al cubo con mancuernas (la pierna de arriba trabaja)",Qr(1.25),"Todo el pie en el cubo, sube sin impulsarte con la de abajo."],
  hold:["Hold arriba con la otra rodilla al pecho","Cadera nivelada, glúteo apretado."],
  pul:["Pulsos bajando apenas desde el cubo",Qp(2),"Baja unos centímetros y regresa."],
  falla:["Subidas lentas a la falla","Sube en 1, baja en 3, hasta que no puedas más."]});
gluAnchor("kickpie","Patada de glúteo de pie","polainas",0,true,[
  ["Patada de glúteo de pie hacia atrás",Qr(1.5),"Manos en el cubo o la pared, cadera cuadrada, no arquees."],
  ["Hold con la pierna atrás arriba",Qh(20),"Aprieta el glúteo, pierna estirada."],
  ["Pulsos arriba con la pierna atrás",Qp(2.5),"Pulsos cortos sin mover el torso."]]);
gluAnchor("hipcubo","Hip thrust en el cubo","mancuernas",2,false,[
  ["Hip thrust con la espalda en el cubo y mancuerna en la cadera",Qr(1.5),"Barbilla al pecho, sube hasta línea recta."],
  ["Hold arriba con la cadera alta",Qh(30),"Costillas abajo, aprieta fuerte."],
  ["Pulsos arriba con mancuerna",Qp(3),"Rango corto arriba."]]);
gluAnchor("abdpie","Abducción de pie con liga","liga",0,true,[
  ["Abducción de pie con liga en los tobillos",Qr(1.5),"Torso quieto, la pierna sale al lado sin girar la punta."],
  ["Hold con la pierna abierta",Qh(20),"Glúteo medio encendido."],
  ["Abducción + pulsos al final",Qp(2.5),"Abre y pulsa arriba."]]);
P("up_s_pot_pp","Push press con mancuernas","up","up_s_potencia","s1","mancuernas",0,Qr(1.25),"Flexión corta de rodillas y empuja explosivo al techo.");
P("up_s_pot_remo","Remo alto con mancuernas","up","up_s_potencia","s2","mancuernas",0,Qr(1.25),"Codos arriba y afuera, mancuernas pegadas al cuerpo.");
P("up_s_pot_ph1","Press de hombro a un brazo, alternando","up","up_s_potencia","s3","mancuernas",0,Qr(1.25,{por:"por lado"}),"Core firme, no te inclines al lado.");
P("up_s_esp_rem","Remo inclinado a un brazo","up","up_s_espalda2","s1","mancuernas",0,Qr(1.25,{por:"por lado"}),"Mano libre en el muslo, espalda plana.");
P("up_s_esp_pull","Pull-over de pie inclinado","up","up_s_espalda2","s2","mancuernas",0,Qr(1.25),"Brazos largos, lleva la mancuerna de la cabeza a la cadera.");
P("up_s_esp_iso","Remo isométrico: codos atrás y aguantas","up","up_s_espalda2","s3","mancuernas",0,Qh(20),"Junta escápulas y no sueltes.");
R("r_wallsit","Sentadilla en pared con mancuernas a la falla",QF,"Muslos paralelos, mancuernas sobre los muslos.");
R("r_superman","Superman sostenido a la falla",QF,"Brazos y piernas largos, mirada al piso.");
R("r_bear","Hold de oso a la falla",QF,"Rodillas a 2 cm del piso, espalda plana.");
R("r_sumohold","Sumo abajo con mancuerna sobre la cabeza a la falla",QF,"Brazos estirados arriba, rodillas abiertas.");

// Fuerza en estudio: principales pesados y unilaterales, cargas y trabajo lateral
[["u_remo_cubo","upper","traccion","Remo a una mano apoyado en el cubo","mancuernas",0,1,true,"Rodilla y mano en el cubo, espalda plana, sube la mancuerna a la cadera."],
 ["u_press_1brazo","upper","empuje","Press de pecho a un brazo en el piso","mancuernas",2,1,true,"Core firme para que el cuerpo no gire."],
 ["l_goblet_pausa","lower","cuadriceps","Sentadilla goblet con pausa de 2 s","mancuernas",0,1,false,"Pausa abajo sin perder la postura."],
 ["l_sumo_dl","lower","gluteo","Peso muerto sumo con mancuerna pesada","mancuernas",0,1,false,"Pies anchos, puntas afuera, empuja el piso."],
 ["c_farmers","core","estabilidad","Caminata de granjero con mancuernas","mancuernas",0,0,false,"Hombros abajo, pasos cortos, 30–40 m."],
 ["c_suitcase","core","oblicuos","Caminata con una sola mancuerna (suitcase)","mancuernas",0,0,true,"Que el cuerpo no se incline hacia la mancuerna."],
 ["c_lenador_m","core","oblicuos","Leñador con mancuerna de pie","mancuernas",0,0,true,"De la cadera al hombro contrario, gira con el torso."]].forEach(([id,b,sub,nom,eq,f,comp,lado,cue])=>{
  if(byId[id]) return; const e={id,b,sub,mov:sub==="cuadriceps"?"rodilla":sub==="gluteo"?"bisagra":undefined,nom,eq,pat:"reps",tempo:null,lado,f,comp,cue}; LIB.push(e); byId[id]=e; });
FZ_L.remo_P.push("u_remo_cubo"); FZ_L.pecho_P.push("u_press_1brazo"); FZ_L.rodilla_P.push("l_goblet_pausa","l_bulgara"); FZ_L.bisagra_P.push("l_sumo_dl","l_rdl_1p");
FZ_L.core_estab.push("c_farmers","c_suitcase"); FZ_L.core_piso.push("c_lenador_m"); FZ_L.rodilla_A.push("c_farmers");
FZ_L.g_core.push("c_farmers","c_suitcase");
["u_remo_cubo","u_press_1brazo","l_goblet_pausa","l_sumo_dl","l_bulgara","l_rdl_1p"].forEach(i=>{ if(byId[i]) byId[i].comp=1; });
FZ_FAM.unshift([/caminata de granjero|suitcase/,"carga"],[/lenador/,"core"]);

// cardio de piso para que el finisher no sea siempre escaladores o plancha jack
[["k_climb_x","Escaladores cruzados","Rodilla al codo contrario, cadera baja."],["k_inout","Plancha: saltos de pies adentro y afuera","Manos fijas, los pies saltan juntos."],
 ["k_bear","Oso caminando adelante y atrás","Rodillas cerca del piso, espalda plana."],["k_burpee_s","Burpee sin salto (pies atrás y adelante)","Pecho cerca del piso, ritmo constante."],
 ["k_plank_tap","Plancha con toques de tobillo","De plancha a perro abajo, toca el tobillo contrario."]].forEach(([id,nom,cue])=>{
  if(byId[id]) return; const e={id,b:"cardio",nom,eq:"peso corporal",pat:"reps",tempo:null,lado:false,f:2,comp:0,cue}; LIB.push(e); byId[id]=e; });
// el finisher evita lo que salió en las últimas clases
function mjFinUso(){ const sf=Vault.data.sf; return sf.finUso||(sf.finUso={}); }
(function(){
  const ff=fzFinisher;
  fzFinisher=function(minCardio,dif,fmt){
    const U=mjFinUso(), sh=shuffle; let res;
    shuffle=function(a){ return sh(a).sort((x,y)=>((U[x.id]||0)-(U[y.id]||0))); };   // lo menos usado primero (con azar entre iguales)
    try{ res=ff(minCardio,dif,fmt); } finally{ shuffle=sh; }
    Object.keys(U).forEach(k=>{ U[k]*=0.6; if(U[k]<0.1) delete U[k]; }); res.slots.forEach(s=>{ U[s.ref]=(U[s.ref]||0)+1; });
    return res;
  };
})();

// Barre: más isométricos y el isométrico ya no es obligatorio en cada bloque (Brazos abría siempre igual)
[["ba_iso_bicep","brazos","Bíceps a 90° sostenido","mancuernas",0,"Codos pegados, antebrazos paralelos al piso."],
 ["ba_iso_lat","brazos","Elevación lateral sostenida","mancuernas",0,"Brazos a la altura del hombro, cuello largo."],
 ["ba_iso_tri","brazos","Tríceps atrás sostenido (brazos estirados)","mancuernas",0,"Inclínate al frente, brazos pegados y estirados atrás."],
 ["ba_iso_hydrant","gluteos","Fire hydrant sostenido","peso corporal",1,"Rodilla abierta al lado, cadera cuadrada."],
 ["ba_iso_side","abdomen","Plancha lateral ballet sostenida","peso corporal",2,"Cadera arriba, brazo libre en quinta posición."]].forEach(([id,sub,nom,eq,f,cue])=>{
  if(byId[id]) return; const e={id,b:"barre",sub,nom,eq,pat:"iso",tempo:null,lado:false,f,comp:0,cue}; LIB.push(e); byId[id]=e; });
pickBarre=function(sub,count,used){
  let pool=freshSort(shuffle(barrePool(sub,used)));
  const chosen=[], iso=pool.filter(e=>e.pat==="iso");
  if(iso.length&&Math.random()<0.7) chosen.push(iso[0]);   // casi siempre hay un sostén, pero no siempre el mismo ni siempre primero
  for(const e of pool){ if(chosen.length>=count) break; if(!chosen.includes(e)) chosen.push(e); }
  chosen.forEach(e=>used.add(e.id));
  return shuffle(chosen.slice(0,count));
};

/* ---------- 5. funcional: patrones completos y potencia ---------- */
const MJ_PATRON={empuje:/presspecho|presshombro|flexion/,jalon:/remo|jalon/,rodilla:/sentadilla|zancada/,cadera:/bisagra|puente/,core:/core|carga/};
function mjPatrones(r){
  const fams=r.sections.filter(S=>S.kind==="work").flatMap(S=>S.slots.map(s=>fzFam(byId[s.ref]))), refs=r.sections.flatMap(S=>S.slots.map(s=>s.ref));
  const out={}; Object.entries(MJ_PATRON).forEach(([k,re])=>out[k]=fams.some(f=>re.test(f)));
  out.lateral=refs.some(id=>/lat|cossack|skater|zancada_lat|lateralz|step_lat/.test(id)||/lateral|cosaca|patinador/i.test((byId[id]||{}).nom||""));
  return out;
}
(function(){
  const cc=claseCalidad;
  claseCalidad=function(r){
    const q=cc(r);
    if(r.estilo==="estacion"){ const W=r.sections.filter(S=>S.kind==="work"), seg=W.map(S=>sectionSeconds(S,r)), mx=W[seg.indexOf(Math.max(...seg))];
      if(mx&&mx.bk==="leg"){ const i=q.notas.findIndex(n=>/desbalanceados/.test(n.x)); if(i>=0){ q.score=Math.min(100,q.score+q.notas[i].p); q.notas.splice(i,1); } } }   /* que la pierna sea el bloque más largo es tu formato, no un defecto */
    if(r.metodo!=="fuerza"||r.fModo!=="full") return q;
    const p=mjPatrones(r), falta=Object.keys(p).filter(k=>!p[k]);
    if(falta.length){ q.notas.push({t:"warn",x:"Falta trabajar: "+falta.join(", "),p:falta.length*3}); q.score=Math.max(0,q.score-falta.length*3); }
    else q.notas.push({t:"ok",x:"Clase completa: empuje, jalón, rodilla, cadera, core y lateral",p:0});
    return q;
  };
})();
// potencia: 3 × 5 explosivos al final del calentamiento (cuando el sistema nervioso está fresco)
[["w_pot_salto","Potencia: sentadilla con salto","Explota arriba y aterriza suave; descansa 30 s entre series."],
 ["w_pot_flex","Potencia: flexión explosiva (manos despegan o en rodillas)","Baja controlado, empuja lo más rápido que puedas."],
 ["w_pot_swing","Potencia: swing con mancuerna","Bisagra explosiva, la mancuerna flota a la altura del pecho."]].forEach(([id,nom,cue])=>{
  if(byId[id]) return; const e={id,b:"prep",nom,eq:id==="w_pot_swing"?"mancuernas":"peso corporal",pat:"reps",tempo:null,lado:false,f:0,comp:0,cue,pot:1}; LIB.push(e); byId[id]=e; PREP_Q[id]="3 × 5 explosivas"; });
(function(){
  const fc=fzCalentamiento;
  fzCalentamiento=function(modo){ const s=fc(modo); const id=modo==="torso"?"w_pot_flex":modo==="full"?shuffle(["w_pot_salto","w_pot_swing","w_pot_flex"])[0]:"w_pot_salto"; if(byId[id]) s.splice(Math.min(1,s.length),0,slot(byId[id])); return s; };   /* al inicio: si hay que recortar tiempo, se quita movilidad, no la potencia */
  const te=temaElegir;
  temaElegir=function(metodo,cfg){ const t=te(metodo,cfg); if(metodo!=="fuerza"||(cfg.tema&&cfg.tema!=="auto")) return t;
    const pesado=cfg.objetivo==="pesada"||cfg.objetivo==="muypesada", malos=pesado?(gymOn()?["volumen","densidad"]:["volumen","densidad","cluster"]):[];
    if(!malos.includes(t.id)) return t; for(let k=0;k<12;k++){ const x=te(metodo,cfg); if(!malos.includes(x.id)) return x; } return temaPorId("fuerza","clasica"); };   /* nada de bombeo ni 5×5 con mancuernas ligeras en una clase pesada */
})();

/* ---------- 6. clase de hoy, de un toque ---------- */
(function(){
  const dh=clDayHtml;
  clDayHtml=function(){
    const h=dh(); if(CL.day!==todayStr()||typeof esAplicar!=="function") return h;
    const C=CL_D(), wd=diaDeFecha(CL.day), hoy=C.schedule.filter(s=>s.day===wd).sort((a,b)=>a.time.localeCompare(b.time)); if(!hoy.length) return h;
    return `<div class="mj-hoy"><span class="eyebrow">Tu clase de hoy</span>${hoy.map(s=>`<button class="btn sm" data-mj-hoy="${esc(s.studio)}">⚡ ${esc(studioLabel(s.studio))} ${esc(s.time)}</button>`).join("")}<span class="hint">genera la clase con la plantilla de ese estudio</span></div>`+h;
  };
})();
document.addEventListener("click",ev=>{
  const b=ev.target.closest&&ev.target.closest("[data-mj-hoy]"); if(!b) return; ev.stopPropagation();
  esAplicar(b.dataset.mjHoy); state.routine=generate(state.cfg); state.screen="planner"; render(); window.scrollTo(0,0); toast("Clase lista para "+studioLabel(b.dataset.mjHoy));
},true);

/* ---------- 7. calidad: ninguna clase sale por debajo de 85 ---------- */
// Fuerza Full: si falta core, cadera o trabajo lateral, se cambia un accesorio por el que falta (mismas series y tiempo)
function mjCambiar(s,id){ const e=byId[id]; if(!e) return false; s.ref=id; s.eq=e.eq; s.pat=e.pat; s.lado=e.lado; s.tempo=s.tempo||e.tempo||null; return true; }
function mjCompletarPatrones(r){
  if(r.fModo!=="full") return;
  const gym=r.material==="gimnasio", work=r.sections.filter(S=>S.kind==="work"), legs=work.find(S=>S.bk==="legs")||work[work.length-1]; if(!legs) return;
  const usados=new Set(r.sections.flatMap(S=>S.slots.map(s=>s.ref))), libre=l=>(l||[]).find(id=>byId[id]&&!usados.has(id));
  const acc=()=>legs.slots.filter(s=>s.rol==="A");
  let p=mjPatrones(r);
  if(!p.cadera){ const s=legs.slots.find(x=>x.rol==="S")||acc()[0], id=libre(gym?FZ_L.g_bisagra_S:FZ_L.bisagra_S); if(s&&id){ usados.add(id); mjCambiar(s,id); } }
  p=mjPatrones(r);
  if(!p.core){ const a=acc(), s=a[a.length-1], id=libre(gym?FZ_L.g_core:FZ_L.core_estab.concat(FZ_L.core_piso)); if(s&&id){ usados.add(id); mjCambiar(s,id); } }
  p=mjPatrones(r);
  if(!p.lateral){ const a=acc().filter(s=>!/core|carga/.test(fzFam(byId[s.ref]))), s=a[0], id=libre(["l_zancada_lat","l_cossack","l_step_lat_cubo"]); if(s&&id){ usados.add(id); mjCambiar(s,id); } }
}
(function(){
  const g2=generateFuerza2;
  generateFuerza2=function(cfg){ const r=g2(cfg); mjCompletarPatrones(r); computeTransitions(r.sections,"fuerza",r.descanso); r.sections.forEach(S=>{ if(S.kind==="work") S.slots.forEach(s=>{ s.trans=(s.trans||"").replace(/^Descanso \d+ s( · )?/,""); s.restCue=false; }); }); return r; };
  // en una clase pesada el principal nunca es con liga ni peso corporal
  const fs=fzScore;
  fzScore=function(e,rol,dif,ctx){ let s=fs(e,rol,dif,ctx); if(rol==="P"&&(dif==="pesada"||dif==="muypesada")&&(e.eq==="liga"||e.eq==="peso corporal")) s-=6; return s; };
  // si la mejor de las candidatas saca menos de 85, se generan más hasta encontrar una que pase
  const gen=generate;
  generate=function(cfg){
    if(typeof claseCalidad!=="function") return gen(cfg);   /* Barre también se reintenta hasta 85 */
    const bh=bumpHistoria; let best=null, bs=-1;
    bumpHistoria=function(){};   // los intentos no cuentan como clases dadas
    try{ for(let k=0;k<(cfg.metodo==="barre"?14:8)&&bs<85;k++){ const r=gen(cfg), s=claseCalidad(r).score; if(s>bs){ best=r; bs=s; } } }
    finally{ bumpHistoria=bh; }
    if(bs<85&&best&&best.metodo==="fuerza") mjReparar(best); else if(bs<85&&best&&best.metodo==="sculpt") mjRepararSculpt(best); else if(bs<85&&best&&best.metodo==="barre") mjRepararBarre(best);   /* lo que no se resolvió generando, se repara cambiando accesorios */
    bumpHistoria(best); return best;
  };
})();

/* ---------- 8. arreglo automático: si a una clase de Fuerza le queda un defecto, se prueban cambios de accesorios ---------- */
function mjReparar(r){
  if(r.metodo!=="fuerza"||!r.v2) return r;
  let q=claseCalidad(r).score; if(q>=85) return r;
  if(estimateMinutes(r)>claseTarget(r)+2){ fzComprimir(r,claseTarget(r)*60); fzNormalizarPares(r); fzHarmonizar(r); mjCompletarPatrones(r); q=claseCalidad(r).score; if(q>=85) return r; }   /* primero que quepa en el tiempo, sin perder el core */
  const work=r.sections.filter(S=>S.kind==="work");
  for(let vuelta=0;vuelta<3&&q<85;vuelta++){
    let mejoro=false;
    for(const S of work) for(const s of S.slots){
      if(s.rol==="P"||q>=85) continue;
      const pools=fzRolPools(S.bk,r.fModo)[s.rol]||[], usados=new Set(r.sections.flatMap(x=>x.slots.map(y=>y.ref)));
      const cand=fzTodos(pools).filter(e=>!usados.has(e.id)).slice(0,14);
      const orig={ref:s.ref,eq:s.eq,pat:s.pat,lado:s.lado,tempo:s.tempo};
      let mejor=null;
      for(const e of cand){ mjCambiar(s,e.id); const v=claseCalidad(r).score; if(v>q){ q=v; mejor=e.id; } Object.assign(s,orig); }
      if(mejor){ mjCambiar(s,mejor); mejoro=true; }
    }
    if(!mejoro) break;
  }
  computeTransitions(r.sections,"fuerza",r.descanso); r.sections.forEach(S=>{ if(S.kind==="work") S.slots.forEach(s=>{ s.trans=(s.trans||"").replace(/^Descanso \d+ s( · )?/,""); s.restCue=false; }); });
  return r;
}
/* Sculpt: lo que se pueda cambiar sin tocar tu estructura (abdomen, planchas, reto) se cambia por lo menos usado últimamente */
function mjRepararSculpt(r){
  if(r.estilo!=="estacion") return r; let q=claseCalidad(r).score; if(q>=85) return r;
  for(const S of r.sections.filter(S=>["abs","plk","reto"].includes(S.bk))) for(const s of S.slots){
    if(q>=85) break; const e0=byId[s.ref], usados=new Set(r.sections.flatMap(x=>x.slots.map(y=>y.ref))), noms=new Set(r.sections.flatMap(x=>x.slots.map(y=>estNomKey(byId[y.ref]))));
    const cand=estPoolBlk(S.bk).filter(e=>!usados.has(e.id)&&!noms.has(estNomKey(e))&&(S.bk!=="abs"||e.fn===e0.fn)).sort((a,b)=>((state.historia.uso||{})[a.id]||0)-((state.historia.uso||{})[b.id]||0)).slice(0,8);
    const orig=Object.assign({},s); let mejor=null;
    for(const e of cand){ Object.assign(s,{ref:e.id,eq:e.eq,pat:e.pat,q:estQ(e.q,r.base||8,r.nivel,temaDe(r))}); const v=claseCalidad(r).score; if(v>q){ q=v; mejor=Object.assign({},s); } Object.assign(s,orig); }
    if(mejor) Object.assign(s,mejor);
  }
  estTransiciones(r); return r;
}

/* ---------- 9. Barre: un material principal por bloque, duración exacta y calificación ---------- */
pickBarre=function(sub,count,used){
  const pool=freshSort(shuffle(barrePool(sub,used)));
  // el material del bloque: el que más ejercicios tenga libres (peso corporal y la barra/cubo siempre se pueden sumar)
  const cuenta={}; pool.forEach(e=>{ if(e.eq!=="peso corporal"&&e.eq!=="cubo") cuenta[e.eq]=(cuenta[e.eq]||0)+1; });
  const mats=Object.entries(cuenta).sort((a,b)=>b[1]-a[1]+Math.random()*0.8-0.4), mat=mats.length?mats[0][0]:null;
  const ok=e=>!mat||e.eq===mat||e.eq==="peso corporal"||e.eq==="cubo", base=pool.filter(ok).length>=count?pool.filter(ok):pool;
  const chosen=[], iso=base.filter(e=>e.pat==="iso"), pul=base.filter(e=>e.pat==="pulsos");
  if(iso.length) chosen.push(iso[0]);   // cada bloque lleva un sostén y pulsos: la firma del Barre
  if(pul.length&&chosen.length<count&&!chosen.includes(pul[0])) chosen.push(pul[0]);
  for(const e of base){ if(chosen.length>=count) break; if(!chosen.includes(e)) chosen.push(e); }
  chosen.forEach(e=>used.add(e.id));
  return chosen.slice(0,count);
};
(function(){
  const gb=generateBarre;
  generateBarre=function(cfg){
    const r=gb(cfg), mode=MODES.barre[cfg.bModo]||MODES.barre.full, used=new Set(r.sections.flatMap(S=>S.slots.map(s=>s.ref)));
    const work=r.sections.filter(S=>S.kind==="work"); work.forEach(S=>{ const sd=mode.secs.find(d=>stripBloque(d.nom)===stripBloque(S.nom)); if(sd) S.bsub=sd.sub; });
    const obj=claseTarget(r)*60, tot=()=>r.sections.reduce((a,S)=>a+sectionSeconds(S,r),0);
    for(let g=0;g<20&&Math.abs(tot()-obj)>90;g++){
      if(tot()>obj){ const S=work.filter(x=>x.slots.length>((r.duracion||50)<=35?2:3)).sort((a,b)=>b.slots.length-a.slots.length)[0]; if(!S) break; const i=S.slots.map(s=>byId[s.ref].pat).lastIndexOf("reps"); S.slots.splice(i>=0?i:S.slots.length-1,1); }
      else { const S=work.slice().sort((a,b)=>a.slots.length-b.slots.length)[0]; if(!S||!S.bsub) break; const e=pickBarre(S.bsub,1,used)[0]; if(!e) break; S.slots.push(slot(e)); S.slots=stableFlow(S.slots); }
    }
    computeTransitions(r.sections,"barre",null);
    return r;
  };
  // Barre entra a la calificación con sus propias reglas
  const cc=claseCalidad;
  claseCalidad=function(r){
    const q=cc(r); if(r.metodo!=="barre") return q;
    const work=r.sections.filter(S=>S.kind==="work");
    work.forEach(S=>{ const pats=new Set(S.slots.map(s=>byId[s.ref].pat)); if(!pats.has("iso")) { q.notas.push({t:"warn",x:"\""+stripBloque(S.nom)+"\" no tiene sostén",p:3}); q.score-=3; } if(!pats.has("pulsos")){ q.notas.push({t:"warn",x:"\""+stripBloque(S.nom)+"\" no tiene pulsos",p:3}); q.score-=3; } });
    if(!r.sections.some(S=>S.kind==="cool")){ q.notas.push({t:"warn",x:"Falta el estiramiento final",p:5}); q.score-=5; }
    q.score=Math.max(0,Math.min(100,Math.round(q.score))); return q;
  };
})();
function mjRepararBarre(r){
  let q=claseCalidad(r).score; if(q>=85) return r;
  for(const S of r.sections.filter(S=>S.kind==="work"&&S.bsub)) for(let i=0;i<S.slots.length;i++){
    if(q>=85) break; const s=S.slots[i], usados=new Set(r.sections.flatMap(x=>x.slots.map(y=>y.ref)));
    const cand=LIB.filter(e=>e.b==="barre"&&e.sub===S.bsub&&!usados.has(e.id)&&e.pat===byId[s.ref].pat).slice(0,10), orig=Object.assign({},s); let mejor=null;
    for(const e of cand){ S.slots[i]=slot(e); const v=claseCalidad(r).score; if(v>q){ q=v; mejor=S.slots[i]; } S.slots[i]=orig; }
    if(mejor) S.slots[i]=mejor;
  }
  r.sections.forEach(S=>{ if(S.kind==="work") S.slots=stableFlow(S.slots); }); computeTransitions(r.sections,"barre",null); return r;
}

/* ---------- 10. música: cada playlist distinta a las anteriores ---------- */
// lo que la app ya te propuso cuenta como "reciente", aunque no hayas creado la playlist: la siguiente usa otras canciones
function mjMusUso(tracks){ const h=state.historia; h.musica=h.musica||{}; Object.keys(h.musica).forEach(k=>{ h.musica[k]*=0.7; if(h.musica[k]<0.2) delete h.musica[k]; }); tracks.forEach(t=>{ if(t&&t.id) h.musica[t.id]=(h.musica[t.id]||0)+1.2; }); LS.set("sf_historia",h); }
(function(){
  const ma=musArmar; musArmar=function(r,estilo){ const m=ma(r,estilo); mjMusUso(m.bloques.flatMap(b=>b.tracks)); return m; };
  const hm=hxMusica; hxMusica=function(c,estilo){ const m=hm(c,estilo); if(m) mjMusUso(m.bloques.flatMap(b=>b.tracks)); return m; };
})();

/* ---------- 11. Tu regla de flujo: una vez en el piso, no te vuelves a parar ----------
   Sculpt: toda la clase va de pie → cuatro puntos → mat y termina en el piso con core.
   Fuerza: dentro de cada bloque (y las biseries) primero lo de pie y después lo del piso;
   si el último bloque termina en el piso, el cardio final también es en el piso. */
function mjSubidas(r){
  const fz=r.metodo==="fuerza", ej=[]; let prevF=0, prevL=null;
  r.sections.forEach(S=>{ if(S.kind==="prep"||S.kind==="cool") return; if(fz&&S.kind==="work") prevF=0;   /* en Fuerza, entre bloques vas por tu material */
    S.slots.forEach(s=>{ const e=byId[s.ref]||{}, f=e.f||0; if(f===0&&prevF>0&&prevL!=="regreso"&&e.layer!=="regreso") ej.push(e.nom||s.ref); prevF=e.layer==="regreso"?0:f; prevL=e.layer; }); });
  return ej;
}
(function(){
  const cc=claseCalidad;
  claseCalidad=function(r){ const q=cc(r); if(!r||!q||!r.sections||r.metodo==="hyrox") return q;
    const ej=mjSubidas(r); if(ej.length){ q.score=Math.max(0,q.score-5*ej.length); (q.notas=q.notas||[]).push({t:"warn",x:"Te hace pararte después de estar en el piso ("+ej.length+"): "+ej.slice(0,2).join(", ")}); }
    return q; };
})();
function mjFlujoSculpt(r){
  if(r.estilo!=="estacion") return;
  const idx=[], work=[]; r.sections.forEach((S,i)=>{ if(S.kind==="work"){ idx.push(i); work.push(S); } });
  const fIni=S=>{ const s=S.slots.find(x=>(byId[x.ref]||{}).layer!=="regreso")||S.slots[0]; return s?((byId[s.ref]||{}).f||0):0; };
  const fMax=S=>Math.max(0,...S.slots.map(x=>(byId[x.ref]||{}).f||0));
  const orden=work.map((S,k)=>[S,k]).sort((a,b)=>fIni(a[0])-fIni(b[0])||Math.min(1,fMax(a[0]))-Math.min(1,fMax(b[0]))||a[1]-b[1]).map(x=>x[0]);
  idx.forEach((i,k)=>{ r.sections[i]=orden[k]; });
  if(typeof mjPiernaSegundo==="function"){ const w=r.sections.filter(S=>S.kind==="work"); if(w.length<2||fIni(w[0])===0) mjPiernaSegundo(r); }
  r.sections.filter(S=>S.kind==="work").forEach((S,k)=>{ S.nom=S.nom.replace(/^Bloque \d+/,"Bloque "+(k+1)); });
  const reto=r.sections.find(S=>S.bk==="reto"); const w=r.sections.filter(S=>S.kind==="work"), ult=w[w.length-1];
  if(reto&&ult&&reto.slots[0]){ const fu=(byId[ult.slots[ult.slots.length-1].ref]||{}).f||0, fr=(byId[reto.slots[0].ref]||{}).f||0;
    if(fu>0&&fr===0){ const usados=new Set(r.sections.flatMap(S=>S.slots.map(s=>s.ref))), e=shuffle(estPoolBlk("reto").filter(x=>(x.f||0)>0&&!usados.has(x.id)))[0]; if(e) reto.slots[0]=estSlot(e,{base:r.base||8,dif:r.nivel,size:"M",eq:new Set(),noms:new Set(),tema:temaDe(r)}); } }
  estTransiciones(r);
}
function mjFlujoFuerza(r){
  if(r.metodo!=="fuerza"||!r.v2) return;
  const fOf=s=>((byId[s.ref]||{}).f||0), q0=claseCalidad(r).score;
  r.sections.filter(S=>S.kind==="work").forEach(S=>{
    // unidades: una biserie se mueve junta; el principal se queda primero
    const u=[]; S.slots.forEach(s=>{ const last=u[u.length-1]; if(last&&s.par&&last[0].par===s.par) last.push(s); else u.push([s]); });
    u.forEach(x=>x.sort((a,b)=>fOf(a)-fOf(b)));
    const cab=u[0]&&u[0].some(s=>s.rol==="P")?[u.shift()]:[];
    u.sort((a,b)=>Math.max(...a.map(fOf))-Math.max(...b.map(fOf))||Math.min(...a.map(fOf))-Math.min(...b.map(fOf)));
    S.slots=cab.concat(u).flat();
    // lo que todavía te obliga a pararte se cambia por un ejercicio del mismo papel que se haga en el piso
    let maxF=0;
    S.slots.forEach(s=>{
      if(fOf(s)===0&&maxF>0&&s.rol!=="P"){
        const usados=new Set(r.sections.flatMap(x=>x.slots.map(y=>y.ref))), pools=(fzRolPools(S.bk,r.fModo)||{})[s.rol]||[];
        const fams=new Set(S.slots.filter(x=>x!==s).map(x=>byId[x.ref]&&fzFam(byId[x.ref]))), cand=fzTodos(pools).filter(e=>(e.f||0)>=maxF&&!usados.has(e.id)&&!fams.has(fzFam(e))).slice(0,12), orig={ref:s.ref,eq:s.eq,pat:s.pat,lado:s.lado,tempo:s.tempo};
        let mejor=null, mq=-1; for(const e of cand){ mjCambiar(s,e.id); const v=claseCalidad(r).score; if(v>mq){ mq=v; mejor=e.id; } Object.assign(s,orig); }
        if(mejor&&mq>=Math.min(85,q0)-10) mjCambiar(s,mejor);   /* el flujo pesa más que un par de puntos */
        else if(/farmers|suitcase|walk/.test(s.ref)){ const alt=["c_side_plank_iso","c_side_dip","c_plancha_reach","c_bird_dog"].find(id=>byId[id]&&(byId[id].f||0)>=maxF&&!usados.has(id)&&!fams.has(fzFam(byId[id]))); if(alt) mjCambiar(s,alt); }   /* la caminata con peso se cambia por su versión en el piso (plancha lateral) */
      }
      maxF=Math.max(maxF,fOf(s));
    });
    /* si el principal es en el piso y lo demás de pie, primero lo de pie y el principal después: no te vuelves a parar */
    let mf=0, sube=false; S.slots.forEach(s=>{ if(fOf(s)===0&&mf>0) sube=true; mf=Math.max(mf,fOf(s)); });
    if(sube){ const v=[]; S.slots.forEach(s=>{ const l=v[v.length-1]; if(l&&s.par&&l[0].par===s.par) l.push(s); else v.push([s]); }); v.sort((a,b)=>Math.max(...a.map(fOf))-Math.max(...b.map(fOf))); S.slots=v.flat(); }
  });
  const prep=r.sections.find(S=>S.kind==="prep"); if(prep) prep.slots.sort((a,b)=>((byId[a.ref]||{}).pot?-1:fOf(a))-((byId[b.ref]||{}).pot?-1:fOf(b))).reverse();   /* calentamiento: lo del piso primero y la potencia al final, ya de pie */
  // si terminaste en el piso, el cardio final también es en el piso
  const w=r.sections.filter(S=>S.kind==="work"), ult=w[w.length-1], fin=r.sections.find(S=>S.kind==="cardioFin"||S.kind==="finisher");
  if(ult&&fin&&fin.slots.length&&fOf(ult.slots[ult.slots.length-1])>0&&fin.slots.some(s=>fOf(s)===0)){
    const usadas=new Set(), piso=shuffle(LIB.filter(e=>e.b==="cardio"&&(e.f||0)>0));
    fin.slots=fin.slots.map(s=>{ if(fOf(s)>0){ usadas.add(s.ref); return s; } const e=piso.find(x=>!usadas.has(x.id)&&!fin.slots.some(y=>y.ref===x.id)); if(!e) return s; usadas.add(e.id); return slot(e); });
    fin.slots.sort((a,b)=>fOf(a)-fOf(b));
  }
  const cool=r.sections.find(S=>S.kind==="cool"); if(cool) cool.slots.sort((a,b)=>(fOf(a)===0)-(fOf(b)===0));   /* estiramientos del piso primero; el de pie al final, cuando ya terminó la clase */
  fzNormalizarPares(r); fzHarmonizar(r);
  computeTransitions(r.sections,"fuerza",r.descanso); r.sections.forEach(S=>{ if(S.kind==="work") S.slots.forEach(s=>{ s.trans=(s.trans||"").replace(/^Descanso \d+ s( · )?/,""); s.restCue=false; }); });
}
(function(){
  const gen=generate;
  generate=function(cfg){ const r=gen(cfg); try{ if(r&&r.metodo==="sculpt") mjFlujoSculpt(r); else if(r&&r.metodo==="fuerza") mjFlujoFuerza(r); }catch(e){ console.warn("flujo",e); } return r; };
})();
if(byId.st_r_wallsit) byId.st_r_wallsit.f=0;   /* la sentadilla en pared es de pie: solo sale de reto si la clase termina de pie */

/* ---------- 12. que lo escrito coincida con la clase ---------- */
(function(){
  const gen=generate;
  generate=function(cfg){ const r=gen(cfg); if(!r||r.metodo!=="fuerza"||!r.v2) return r;
    const work=r.sections.filter(S=>S.kind==="work");
    work.forEach(S=>S.slots.forEach(s=>{ if(fSlot(s,r).seg){ s.tempo=null; s.nota=(s.nota||"").split(" · ").filter(x=>!/Pausa de 2 s|casi el fallo|1 y ¼|al fallo|descendente|reserva|Tempo|rest-pause|Baja en/i.test(x)).join(" · "); } }));
    const p=work.flatMap(S=>S.slots).find(s=>s.rol==="P"); if(p){ const f=fSlot(p,r); r.series=f.sets; r.rango=f.rep; }
    return r; };
})();
