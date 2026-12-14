"use strict";
/* ============================================================
   EJERCICIOS · más variedad en los tres métodos + biblioteca para consultar todo
   - Sculpt: abdomen, planchas, glúteo y pierna nuevos (con su forma de contar).
   - Fuerza: básicos pesados que funcionan con mancuernas (floor press con pausa, Z-press, remo gorila, zercher…).
   - Barre: sostenes y pulsos nuevos en cada bloque.
   - Rutinas → Ejercicios: busca cualquier ejercicio, filtra por método, grupo o material y lee cómo se hace.
   ============================================================ */

/* ---------- Sculpt ---------- */
A("a_tabletop","Crunch con piernas en mesa","anterior",Qr(1.25),"Rodillas a 90° sobre la cadera, sube el pecho sin jalar el cuello.","peso corporal");
A("a_crunch_techo","Crunch con mancuerna estirada al techo","anterior",Qr(1.25),"Brazos estirados, sube la mancuerna hacia el techo despegando los hombros.");
A("a_limpia","Limpiaparabrisas con rodillas dobladas","rotacion",Qr(1.25,{nota:"5 por lado"}),"Hombros pegados al piso, rodillas juntas caen de lado a lado con control.","peso corporal");
A("a_bici_pausa","Bicicleta con pausa de 2 segundos","rotacion",Qr(1.25),"Codo a rodilla contraria y aguanta 2 s en cada lado.","peso corporal");
A("a_45","Piernas a 45° con pausa (bajas y aguantas)","inferior",Qr(1),"Lumbar pegada; baja las piernas hasta 45° y aguanta 2 s.","peso corporal");
A("a_tuck","Rodillas al pecho sentada (tuck)","inferior",Qr(1.5),"Manos atrás, torso inclinado; recoge y estira las piernas sin tocar el piso.","peso corporal");
A("a_lat_rod","Plancha lateral con rodilla al codo","estabilidad",Qr(1.25,{por:"por lado"}),"Cadera arriba; lleva la rodilla de arriba al codo.","peso corporal",1);
A("a_bird_codo","Bird dog: codo a rodilla","estabilidad",Qr(1.25,{nota:"5 por lado"}),"Extiende brazo y pierna contrarios y júntalos bajo el cuerpo.","peso corporal",1);
PL("p_alcance","Plancha con alcance de brazo al frente",Qn(12,{nota:"6 por lado"}),"Cadera quieta mientras estiras un brazo al frente.");
PL("p_spider","Plancha spiderman (rodilla al codo por fuera)",Qn(12,{nota:"6 por lado"}),"La rodilla sube por fuera hacia el codo del mismo lado.");
PL("p_estrella","Plancha lateral estrella (pierna de arriba elevada)",Qh(15,{por:"por lado"}),"Cuerpo en línea, sube la pierna y el brazo de arriba.");
gluAnchor("puentemarcha","Puente con marcha","peso corporal",2,false,[
  ["Puente: sube y marcha alternando piernas",Qr(1.5),"Cadera alta y quieta mientras alternas los pies."],
  ["Hold arriba con la cadera alta",Qh(30),"Costillas abajo, glúteo apretado."],
  ["Pulsos arriba en puente",Qp(3),"Pulsos cortos sin bajar la cadera."]]);
gluAnchor("hipunil","Hip thrust a una pierna en el cubo","mancuernas",2,true,[
  ["Hip thrust a una pierna con la espalda en el cubo",Qr(1.25),"Mancuerna en la cadera de la pierna que trabaja; sube hasta línea recta."],
  ["Hold arriba a una pierna",Qh(20),"Pelvis nivelada, no dejes caer el lado libre."],
  ["Pulsos arriba a una pierna",Qp(2),"Rango corto con la cadera arriba."]]);
legAnchor("tempo3","Sentadilla con tempo lento","mancuernas",{
  ent:["Sentadillas bajando en 3 segundos con mancuerna al pecho",Qr(1),"Baja en 3, sube con fuerza; pecho alto."],
  hold:["Hold a media sentadilla","Muslos a 45°, peso en talones."],
  pul:["Pulsos a media sentadilla",Qp(3),"Pulsos cortos sin subir del todo."],
  liga:["Liga en las rodillas: media sentadilla abriendo",Qp(2.5),"Rodillas afuera contra la liga."],
  vA:["Sentadilla 1 y ¼ (bajas, subes un cuarto, bajas y subes)",Qr(1),"Controla el cuarto extra abajo."],
  vB:["Pulsos a media sentadilla con talones elevados",Qp(2),"Talones despegados, pulsos cortos."],
  falla:["Hold final a media sentadilla a la falla","Aguanta hasta que tiemble."]});

/* ---------- Fuerza (estudio, con mancuernas) ---------- */
[["u_floor_pausa","upper","empuje","Press de pecho en el piso con pausa de 2 s","mancuernas",2,1,false,"Codos tocan el piso, pausa sin rebote y empuja."],
 ["u_zpress","upper","empuje","Z-press sentada en el piso","mancuernas",2,1,false,"Piernas estiradas al frente, torso vertical: el core no deja que te inclines."],
 ["u_remo_gorila","upper","traccion","Remo gorila con dos mancuernas","mancuernas",0,1,true,"Bisagra profunda, alterna remos sin girar la cadera."],
 ["l_zercher","lower","cuadriceps","Sentadilla zercher con mancuerna en los codos","mancuernas",0,1,false,"Mancuerna en el pliegue de los codos, torso erguido."],
 ["l_hip_pausa","lower","gluteo","Hip thrust con pausa de 2 s arriba","mancuernas",2,0,false,"Aprieta arriba 2 s; costillas abajo."],
 ["u_flex_arquera","upper","empuje","Flexión arquera","peso corporal",2,0,true,"Baja hacia un brazo mientras el otro se estira."],
 ["l_reversa_deficit","lower","cuadriceps","Zancada hacia atrás desde el cubo (déficit)","mancuernas",0,0,true,"Pie delantero en el cubo: más rango para el glúteo."],
 ["u_pull_tri","upper","hombro-brazo","Pull-over con extensión de tríceps","mancuernas",2,0,false,"Baja la mancuerna detrás de la cabeza y extiende codos al subir."],
 ["c_plank_drag","core","estabilidad","Plancha arrastrando una mancuerna de lado a lado","mancuernas",1,0,false,"Cadera cuadrada, la mano libre jala la mancuerna por debajo."]].forEach(([id,b,sub,nom,eq,f,comp,lado,cue])=>{
  if(byId[id]) return; const e={id,b,sub,mov:sub==="cuadriceps"?"rodilla":sub==="gluteo"?"bisagra":undefined,nom,eq,pat:"reps",tempo:null,lado,f,comp,cue}; LIB.push(e); byId[id]=e; });
FZ_L.pecho_P.push("u_floor_pausa"); FZ_L.hombro_P.push("u_zpress"); FZ_L.remo_P.push("u_remo_gorila"); FZ_L.rodilla_P.push("l_zercher");
FZ_L.bisagra_S.push("l_hip_pausa"); FZ_L.empuje_S.push("u_flex_arquera"); FZ_L.rodilla_S.push("l_reversa_deficit"); FZ_L.triceps.push("u_pull_tri"); FZ_L.core_estab.push("c_plank_drag");
["u_floor_pausa","u_zpress","u_remo_gorila","l_zercher"].forEach(i=>{ byId[i].comp=1; });

/* ---------- Barre ---------- */
[["ba_press_releve","brazos","Press de hombro con pulsos en relevé","mancuernas","pulsos",0,"Talones arriba, pulsos cortos arriba sin bajar los brazos."],
 ["ba_remo_alto_pul","brazos","Remo alto ballet con pulsos","mancuernas","pulsos",0,"Codos a la altura del hombro, pulsa hacia arriba."],
 ["ba_fondu","muslos","Fondu: plié a una pierna con pulsos","cubo","pulsos",0,"Mano en la barra, la otra pierna al frente; pulsa con la de apoyo."],
 ["ba_segunda_releve","muslos","Segunda posición en relevé sostenida","peso corporal","iso",0,"Plié ancho y talones arriba; aguanta sin dejar caer las rodillas."],
 ["ba_primera_releve_pul","muslos","Plié en primera en relevé con pulsos","peso corporal","pulsos",0,"Talones juntos y arriba, pulsos de pocos centímetros."],
 ["ba_glu_pelota","gluteos","Glúteo en cuatro puntos con pelota detrás de la rodilla","pelota","pulsos",1,"Aprieta la pelota con la pierna y pulsa hacia el techo."],
 ["ba_pretzel_iso","gluteos","Pretzel sostenido","peso corporal","iso",2,"Sentada de lado, pierna de atrás elevada; aguanta arriba."],
 ["ba_hundred","abdomen","Los cien en C-curve","peso corporal","pulsos",2,"Espalda en C, brazos bombean cortos: 5 tiempos inhala, 5 exhala."],
 ["ba_rolldown_iso","abdomen","Roll-down a C-curve sostenido","peso corporal","iso",2,"Baja vértebra a vértebra hasta la mitad y aguanta."],
 ["ba_giro_c","abdomen","Giro en C-curve con mancuerna","mancuernas","reps",2,"Torso en C, gira con la mancuerna de un lado al otro."]].forEach(([id,sub,nom,eq,pat,f,cue])=>{
  if(byId[id]) return; const e={id,b:"barre",sub,nom,eq,pat,tempo:null,lado:/una pierna|fondu/i.test(nom),f,comp:0,cue}; LIB.push(e); byId[id]=e; });

/* ============================================================
   BIBLIOTECA DE EJERCICIOS
   ============================================================ */
const EJ={q:"",metodo:"todos",mat:"todos",lim:60};
const EJ_GRUPOS={st:"Sculpt",upper:"Fuerza",lower:"Fuerza",core:"Fuerza · core",barre:"Barre",cardio:"Cardio",prep:"Calentamiento",cool:"Estiramiento"};
const EJ_SUB={up:"Tren superior",leg:"Pierna",glu:"Glúteo",abs:"Abdomen",plk:"Planchas",reto:"Reto final",cierre:"Cierre",empuje:"Empuje",traccion:"Tracción","hombro-brazo":"Hombro y brazo",cuadriceps:"Cuádriceps",gluteo:"Glúteo",isquios:"Isquios",abdomen:"Abdomen",oblicuos:"Oblicuos",estabilidad:"Estabilidad",brazos:"Brazos",muslos:"Muslos",gluteos:"Glúteos"};
function ejMetodo(e){ return e.b==="st"?"sculpt":["upper","lower","core"].includes(e.b)?"fuerza":e.b==="barre"?"barre":e.hx?"hyrox":"otros"; }
function ejLista(){
  const base=LIB.filter(e=>e.nom&&!(e.b==="st"&&e.q&&e.q.t==="trans")).map(e=>({nom:e.nom,grupo:EJ_GRUPOS[e.b]||e.b,sub:EJ_SUB[e.blk]||EJ_SUB[e.sub]||"",eq:e.eq||"peso corporal",cue:e.cue||"",met:ejMetodo(e),gym:!!e.gym,pat:e.pat}));
  const hx=typeof HX_EJ!=="undefined"?Object.values(HX_EJ).filter(e=>e.nom).map(e=>({nom:e.nom,grupo:"HYROX",sub:e.est?"Estación oficial":"",eq:"—",cue:e.cue||"",met:"hyrox"})):[];
  const vistos=new Set(); return base.concat(hx).filter(e=>{ const k=e.nom.toLowerCase(); if(vistos.has(k)) return false; vistos.add(k); return true; });
}
function ejNorm(s){ return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase(); }
function viewEjercicios(){
  const todos=ejLista(), q=ejNorm(EJ.q);
  const mats=[...new Set(todos.map(e=>e.eq).filter(x=>x&&x!=="—"))].sort();
  const L=todos.filter(e=>(EJ.metodo==="todos"||e.met===EJ.metodo)&&(EJ.mat==="todos"||e.eq===EJ.mat)&&(!q||ejNorm(e.nom+" "+e.sub+" "+e.grupo+" "+e.cue).includes(q)));
  const cnt=m=>todos.filter(e=>e.met===m).length;
  const chips=[["todos","Todos ("+todos.length+")"],["sculpt","Sculpt ("+cnt("sculpt")+")"],["fuerza","Fuerza ("+cnt("fuerza")+")"],["barre","Barre ("+cnt("barre")+")"],["hyrox","HYROX ("+cnt("hyrox")+")"],["otros","Calentar, estirar y cardio ("+cnt("otros")+")"]];
  return `<div class="wrap"><header class="page-head"><span class="eyebrow">Rutinas</span><h1>Ejercicios</h1><p class="sub">Todos los ejercicios con los que la app arma tus clases, con cómo se hacen.</p></header>
    <section class="card"><input class="inp" type="search" placeholder="Busca: sentadilla, glúteo, liga, plancha…" value="${esc(EJ.q)}" data-ej-q aria-label="Buscar ejercicio">
      <div class="hx-chips" style="margin-top:10px">${chips.map(([k,l])=>`<button class="chip-btn ${EJ.metodo===k?"on":""}" data-ej-met="${k}">${l}</button>`).join("")}</div>
      <div class="hx-chips" style="margin-top:6px"><button class="chip-btn ${EJ.mat==="todos"?"on":""}" data-ej-mat="todos">Cualquier material</button>${mats.map(m=>`<button class="chip-btn ${EJ.mat===m?"on":""}" data-ej-mat="${esc(m)}">${esc(m)}</button>`).join("")}</div></section>
    <p class="hint" id="ej-n">${L.length} ejercicio${L.length===1?"":"s"}</p>
    <div class="ej-lista" id="ej-lista">${ejItems(L)}</div></div>`;
}
function ejItems(L){
  return L.slice(0,EJ.lim).map(e=>`<article class="ej-item"><div class="ej-h"><b>${esc(e.nom)}</b><span class="hint">${esc(e.grupo)}${e.sub?" · "+esc(e.sub):""}${e.eq&&e.eq!=="—"?" · "+esc(e.eq):""}${e.gym?" · gimnasio":""}</span></div>${e.cue?`<p class="hint" style="margin:4px 0 0">${esc(e.cue)}</p>`:""}</article>`).join("")
    +(L.length>EJ.lim?`<button class="btn ghost" data-ej-mas>Ver ${Math.min(60,L.length-EJ.lim)} más</button>`:"")+(L.length?"":`<p class="hint">No encontré ese ejercicio. Prueba con otra palabra.</p>`);
}
document.addEventListener("click",ev=>{
  const t=ev.target.closest&&ev.target.closest("[data-ej-met],[data-ej-mat],[data-ej-mas]"); if(!t) return; ev.stopPropagation();
  if(t.dataset.ejMet) { EJ.metodo=t.dataset.ejMet; EJ.lim=60; }
  else if(t.dataset.ejMat) { EJ.mat=t.dataset.ejMat; EJ.lim=60; }
  else EJ.lim+=60;
  render();
},true);
document.addEventListener("input",ev=>{
  const t=ev.target; if(!t||!t.matches||!t.matches("[data-ej-q]")) return;
  EJ.q=t.value; EJ.lim=60;   // se redibuja solo la lista para no perder el teclado
  const todos=ejLista(), q=ejNorm(EJ.q), L=todos.filter(e=>(EJ.metodo==="todos"||e.met===EJ.metodo)&&(EJ.mat==="todos"||e.eq===EJ.mat)&&(!q||ejNorm(e.nom+" "+e.sub+" "+e.grupo+" "+e.cue).includes(q)));
  const box=document.getElementById("ej-lista"), n=document.getElementById("ej-n"); if(box) box.innerHTML=ejItems(L); if(n) n.textContent=L.length+" ejercicio"+(L.length===1?"":"s");
},true);
