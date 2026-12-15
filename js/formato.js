"use strict";
/* ============================================================
   EL FORMATO DE SEBAS (dictado el 14 dic 2026). Aplica a Sculpt, Fuerza y Barre:
     · 3 bloques de 6 ejercicios (el 3.º puede variar según qué tan pesados estén los otros dos)
     · core fluido: de 3 a 6 ejercicios de abdomen
     · 1 minuto de reto muy pesado (plancha u otra cosa, pero que exija)
     · estiramiento
     · las cuentas siempre 8 · 10 · 12 · 8 (en Fuerza, serie por serie; en Sculpt y Barre, ejercicio por ejercicio)
     · dura lo que elijas (45, 55 o 60 min) y NUNCA se pasa
   Los bloques 1 y 2 son DE PIE y el bloque 3 siempre EN EL MAT, sea la clase que sea; de ahí core, reto y estiramiento sin levantarse.
   El nivel manda: holds, pulsos, carga y esfuerzo cambian con la dificultad y nunca se estiran para llenar tiempo.
   Sculpt: superior → pierna pesada → glúteo.
   Fuerza: superior siempre en este orden: hombro → bíceps / tríceps → pecho → espalda; luego pierna y cardio si es full body.
   Regla de flujo: una vez en el piso, ya no te vuelves a parar.
   Aquí se arma la clase completa; los generadores anteriores solo quedan para clases viejas.
   ============================================================ */
/* lo que cambia con el nivel: holds (s), pulsos y qué tan cerca del límite */
const FM_NIV={ligera:{h:[15,30],p:[16,24],txt:"termina cada serie pudiendo hacer 4 más"},media:{h:[25,40],p:[16,32],txt:"termina cada serie pudiendo hacer 2 o 3 más"},pesada:{h:[35,50],p:[24,40],txt:"termina cada serie pudiendo hacer solo 1 más; en la última de 8 sube el peso"},muypesada:{h:[45,60],p:[32,48],txt:"el peso más alto que controles; la última serie de 8 es al fallo"}};
const FM_N=6, FM_CUENTA=[8,10,12,8];
/* ---------- ejercicios que hacían falta ---------- */
[["u_press_liga_pie","upper","empuje","Press de pecho de pie con liga, dos brazos","liga",0,"Liga por la espalda a la altura del pecho; empuja al frente sin arquear."],
 ["u_apertura_liga_pie","upper","empuje","Apertura de pecho de pie con liga","liga",0,"Liga por la espalda, brazos abiertos; ciérralos al frente como abrazo."],
 ["u_press_cerrado_pie","upper","empuje","Press al frente con mancuernas juntas, de pie","mancuernas",0,"Aprieta una mancuerna contra la otra todo el tiempo; empuja desde el pecho."],
 ["u_apertura_baja","upper","empuje","Apertura de pecho de abajo hacia arriba con mancuernas","mancuernas",0,"Palmas al frente, sube en arco hasta la altura del pecho y aprieta."],
 ["u_flex_cubo","upper","empuje","Flexión con manos en el cubo","cubo",0,"Cuerpo en línea, pecho al cubo, codos a 45°."],
 ["u_apertura_piso","upper","empuje","Apertura de pecho en el piso con mancuernas","mancuernas",2,"Codos suaves, abre hasta que el brazo toque el piso y cierra."],
 ["u_superman_jalon","upper","traccion","Superman con jalón de codos","peso corporal",2,"Pecho despegado, jala los codos a las costillas y junta escápulas."],
 ["u_remo_tumbada","upper","traccion","Remo boca abajo con mancuernas ligeras","mancuernas",2,"Boca abajo, sube los codos juntando escápulas, cuello largo."]
].forEach(([id,b,sub,nom,eq,f,cue])=>{ if(byId[id]) return; const e={id,b,sub,nom,eq,pat:"reps",tempo:null,lado:false,f,comp:0,cue}; LIB.push(e); byId[id]=e; });
[["k_patada_lat","Plancha con patada lateral alterna","Cadera baja, la pierna sale al lado y regresa."],
 ["k_rana","Rana en plancha (pies a las manos y regresas)","Salta con los pies por fuera de las manos y vuelve a plancha."],
 ["k_toque_rapido","Toques de hombro rápidos en plancha","Cadera quieta, lo más rápido que puedas."]
].forEach(([id,nom,cue])=>{ if(byId[id]) return; const e={id,b:"cardio",nom,eq:"peso corporal",pat:"reps",tempo:null,lado:false,f:2,comp:0,cue}; LIB.push(e); byId[id]=e; });
["u_press_liga_pie","u_press_cerrado_pie","u_flex_cubo"].forEach(i=>{ byId[i].comp=1; });
Object.assign(FZ_L,{
  fm_pecho_pie:["u_press_liga_pie","u_apertura_liga_pie","u_press_cerrado_pie","u_apertura_baja","u_flex_cubo","u_svend"],
  fm_pecho_piso:["u_press_pecho","u_press_alt","u_press_1brazo","u_floor_pausa","u_press_isopulso"],
  fm_pecho_piso2:["u_flex_tempo","u_flex_declinada","u_apertura_piso","u_pushup_liga","u_press_isopulso","u_flex_diamante","u_press_alt"],
  fm_espalda_piso:["u_remo_renegado","u_remo_1m","u_pullover","u_superman_jalon","u_remo_tumbada","u_ytw","u_jalon_liga"],
  fm_lateral:["l_zancada_lat","l_cossack","l_step_lat_cubo"],
  fm_pantorrilla:["l_calf","l_calf_1p","l_wall_sit","l_sumo_pulso"],
  fm_bisagra_pie:["l_rdl","l_rdl_deficit","l_sumo_dl","l_rdl_1p","l_good_morning"],
  fm_gluteo_pie:["l_kick_polaina","l_abduccion","l_monster_walk","l_curtsy_abd"],
});
/* a dos brazos, a dos piernas o alternando: caben 4 series de 8 · 10 · 12 · 8 y hay de dónde variar. [lista, id, sub, nombre, material, posición, compuesto, indicación] */
[["hombro_P","u_press_arnold","empuje","Press Arnold con mancuernas","mancuernas",0,1,"Empieza con palmas hacia ti y gira al subir; costillas cerradas."],
 ["hombro_P","u_push_press","empuje","Push press con mancuernas","mancuernas",0,1,"Flexión corta de rodillas y empuja; baja lento."],
 ["hombro_P","u_press_neutro","empuje","Press de hombro con palmas enfrentadas","mancuernas",0,1,"Codos al frente del cuerpo, sube sin arquear la espalda."],
 ["deltoides","u_remo_menton","empuje","Remo al mentón con mancuernas","mancuernas",0,0,"Codos guían y suben hasta la altura del hombro, no más."],
 ["deltoides","u_frontal_alt","empuje","Elevación frontal alterna","mancuernas",0,0,"Sube hasta la altura del hombro sin balancear el torso."],
 ["deltoides","u_scaption","empuje","Elevación en V con mancuernas","mancuernas",0,0,"Brazos en diagonal, pulgares arriba, hasta la altura del hombro."],
 ["biceps","u_curl_alt","traccion","Curl de bíceps alterno con giro","mancuernas",0,0,"Codo pegado; gira la palma hacia arriba al subir."],
 ["biceps","u_curl_zottman","traccion","Curl Zottman","mancuernas",0,0,"Subes palmas arriba, giras y bajas palmas abajo."],
 ["biceps","u_curl_invertido","traccion","Curl invertido con mancuernas","mancuernas",0,0,"Palmas hacia abajo todo el tiempo, muñecas firmes."],
 ["triceps","u_tri_cabeza","empuje","Extensión de tríceps sobre la cabeza con mancuerna","mancuernas",0,0,"Codos junto a las orejas; solo se mueve el antebrazo."],
 ["triceps","u_tri_patada2","empuje","Patada de tríceps a dos brazos, inclinada","mancuernas",0,0,"Torso inclinado, codos altos y quietos; extiende por completo."],
 ["remo_P","u_remo_supino","traccion","Remo inclinado con palmas arriba","mancuernas",0,1,"Codos pegados, lleva las mancuernas a la cadera."],
 ["remo_P","u_remo_abierto","traccion","Remo inclinado con codos abiertos","mancuernas",0,1,"Codos a la altura del hombro, junta las escápulas."],
 ["remo_P","u_remo_alterno","traccion","Remo inclinado alterno","mancuernas",0,1,"Torso fijo: jala un brazo mientras el otro espera abajo."],
 ["rodilla_P","l_sq_frontal","rodilla","Sentadilla frontal con dos mancuernas","mancuernas",0,1,"Mancuernas en los hombros, codos altos, pecho arriba."],
 ["rodilla_P","l_sq_sumo_man","rodilla","Sentadilla sumo con mancuerna pesada","mancuernas",0,1,"Puntas abiertas, rodillas siguen a los pies, torso derecho."],
 ["rodilla_S","l_zancada_atras_alt","rodilla","Zancada hacia atrás alterna con mancuernas","mancuernas",0,1,"Paso largo, rodilla de atrás casi al piso; alternas."],
 ["rodilla_S","l_zancada_frente_alt","rodilla","Zancada al frente alterna con mancuernas","mancuernas",0,1,"Pisa con talón y regresa empujando el piso."],
 ["fm_lateral","l_zancada_lat_alt","rodilla","Zancada lateral alterna con mancuerna al pecho","mancuernas",0,1,"Cadera atrás, la otra pierna estirada; alternas."],
 ["fm_lateral","l_sq_paso_lat","rodilla","Sentadilla con paso lateral y liga","liga",0,1,"Liga arriba de las rodillas; sin perder la tensión entre pasos."],
 ["fm_gluteo_pie","l_sq_abd_liga","gluteo","Sentadilla con abducción al subir, con liga","liga",0,1,"Al subir, abre una pierna al lado; alternas."],
 ["fm_gluteo_pie","l_monster_frente","gluteo","Caminata con liga adelante y atrás","liga",0,0,"Media sentadilla, pasos anchos, rodillas hacia afuera."],
 ["fm_pantorrilla","l_calf_sumo","rodilla","Elevación de pantorrilla en sumo","mancuernas",0,0,"Puntas abiertas, sube talones y pausa un segundo arriba."],
 ["isquios_A","l_curl_manc","bisagra","Curl de isquios boca abajo con mancuerna entre los pies","mancuernas",2,0,"Aprieta la mancuerna con los pies; cadera pegada al piso."],
 ["gluteo_A","l_puente_lejos","gluteo","Puente con talones lejos","peso corporal",2,0,"Talones lejos de la cadera: sube con isquios y glúteo."],
 ["gluteo_A","l_puente_liga_abre","gluteo","Puente con liga y apertura arriba","liga",2,0,"Sube, abre las rodillas contra la liga y baja."],
 ["gluteo_A","l_frog_manc","gluteo","Rana (frog pump) con mancuerna en la cadera","mancuernas",2,0,"Plantas juntas, rodillas abiertas, aprieta arriba."]
].forEach(([k,id,sub,nom,eq,f,comp,cue])=>{ if(!byId[id]){ const e={id,b:id[0]==="u"?"upper":"lower",sub,nom,eq,pat:"reps",tempo:null,lado:false,f,comp,cue}; LIB.push(e); byId[id]=e; } if(!FZ_L[k].includes(id)) FZ_L[k].push(id); });
FZ_L.rodilla_A.push("l_sq_sumo_man","l_sq_paso_lat","l_calf_sumo"); FZ_L.bisagra_S.push("l_puente_lejos","l_puente_liga_abre"); FZ_L.isquios_A.push("l_puente_lejos");
/* retos de un minuto: todos en el piso (para no pararse otra vez) y todos pesados. [id, nombre, indicación, material, "f" = solo Fuerza] */
const FM_RETOS=[
 ["comando","Plancha comando: de manos a antebrazos sin parar","Cadera quieta; a los 30 s cambia el brazo que empieza."],
 ["una_pierna","Plancha alta con una pierna arriba","A los 30 s cambias de pierna, sin bajar la cadera."],
 ["dos_apoyos","Plancha a dos apoyos: brazo y pierna contrarios arriba","Aguanta 5 s por lado y alterna, sin girar la cadera."],
 ["lateral","Plancha lateral con la pierna de arriba elevada","30 s por lado; cambias sin tocar el piso."],
 ["larga","Plancha larga: manos muy adelante de los hombros","Mientras más lejos las manos, más difícil. No dejes caer la cadera."],
 ["escalera","Plancha en escalera: 20 s alta, 20 s antebrazos, 20 s con una pierna arriba","No se bajan entre cambios."],
 ["spider","Plancha spiderman sin parar","Rodilla al codo por fuera, alternando todo el minuto."],
 ["hollow","Hollow: 30 s de hold + 30 s de balanceo","Lumbar pegada al piso todo el minuto; si se despega, sube un poco las piernas."],
 ["vups","V-ups: los más que salgan en 1 minuto","Manos a los pies; cada quien cuenta los suyos para superarlos después."],
 ["bote","Bote: 40 s de hold + 20 s de abrir y cerrar","Pecho abierto, sin redondear la espalda."],
 ["lagartijas","Lagartijas: las más que salgan en 1 minuto","Pecho abajo completo; quien ya no pueda, sigue con rodillas apoyadas."],
 ["lag_hold","Lagartija: 5 repeticiones y 5 s abajo, sin soltar","Repites hasta que se acabe el minuto, a 2 cm del piso."],
 ["sprint","Escaladores a máxima velocidad","Un minuto completo sin bajar el ritmo ni subir la cadera."],
 ["renegado","Remo renegado con lagartija, mancuernas pesadas","Remo, remo, lagartija: sin parar el minuto completo.","mancuernas","f"],
 ["arrastre","Plancha arrastrando la mancuerna más pesada","De lado a lado sin girar la cadera.","mancuernas","f"]
].map(([id,nom,cue,eq,solo])=>Object.assign(P("rp_"+id,nom,"reto","reto_min","x",eq||"peso corporal",1,Qh(60,{fijo:true}),cue),{solo:solo||null}));

/* core de pie: abre las clases de core para que la clase empiece parada */
[["lenador","Leñador con mancuerna de pie","mancuernas","por lado","Gira desde las costillas, cadera al frente."],
 ["lenador_liga","Leñador con liga pisada","liga","por lado","Pisa la liga y jala en diagonal; brazos casi estirados."],
 ["molino","Molino con mancuerna arriba","mancuernas","por lado","Mirada a la mancuerna, baja con la cadera hacia el lado."],
 ["inclina","Inclinación lateral con mancuerna","mancuernas","por lado","Baja pegada a la pierna y sube con el oblicuo."],
 ["halo","Halo con mancuerna","mancuernas","","Círculo alrededor de la cabeza; costillas cerradas."],
 ["marcha","Marcha con mancuerna arriba, rodilla a la cadera","mancuernas","","Brazos firmes arriba, no te inclines al subir la rodilla."],
 ["codo","Codo a rodilla de pie con mancuerna","mancuernas","por lado","Cruza codo y rodilla exhalando; torso largo al regresar."],
 ["giro","Giro de torso en media sentadilla","mancuernas","","Sentadilla quieta, solo gira el torso."],
 ["maleta","Marcha con una sola mancuerna pesada","mancuernas","por lado","No dejes que el peso te incline."],
 ["buenos","Buenos días con mancuerna al pecho y abdomen firme","mancuernas","","Espalda larga; baja hasta sentir isquios y sube apretando."]
].forEach(([id,nom,eq,por,cue])=>P("cp_"+id,nom,"core_pie","core_pie_x","x",eq,0,{t:"reps",n:10,por:por||undefined},cue));

/* ---------- piezas comunes ---------- */
const fmPos=e=>((e&&e.f)||0)>0?1:0;
const fmOrdenCore=a=>a.sort((x,y)=>(byId[y.ref].f||0)-(byId[x.ref].f||0));   /* boca arriba primero, lo de cuatro puntos al final y de ahí al reto */
function fmCore(n,ctx,evita){
  const fns=shuffle(["anterior","rotacion","inferior"]).concat("estabilidad"), out=[], noms=new Set(evita||[]);
  for(let i=0;i<n;i++){ const c=estPick(estPoolBlk("abs").filter(e=>(e.f||0)>0&&e.fn===fns[i%4]&&!out.includes(e)&&!noms.has(estNomKey(e))),1)[0]; if(c){ out.push(c); noms.add(estNomKey(c)); } }
  return {id:rid(),nom:"Core fluido · sin pausa",tag:"core",kind:"finisher",bk:"abs",slots:fmOrdenCore(out.map(e=>estSlot(e,ctx)))};
}
const fmNoms=r=>new Set(r.sections.flatMap(S=>S.slots.map(s=>estNomKey(byId[s.ref]))));
function fmMasCore(r,core,ctx){ if(core.slots.length>=6) return false; const x=fmCore(1,ctx,fmNoms(r)).slots[0]; if(!x) return false; core.slots.push(x); fmOrdenCore(core.slots); return true; }
const fmRetos=met=>FM_RETOS.filter(e=>!e.solo||met==="fuerza");
function fmReto(ctx,met){ const s=estSlot(estPick(fmRetos(met),1)[0],ctx); s.q={t:"hold",s:60,fijo:true}; return {id:rid(),nom:"Reto final · 1 minuto a tope",tag:"core",kind:"finisher",bk:"reto",slots:[s]}; }
function fmSegs(r){ return r.sections.reduce((a,S)=>a+sectionSeconds(S,r),0); }
const fmTope=r=>(r.duracion*60-15)/claseRitmoFactor(), fmPiso=r=>(r.duracion*60-200)/claseRitmoFactor();   /* tope duro y mínimo aceptable, con tu ritmo real */
/* quita tiempo en orden (lo primero de la lista es lo que menos se nota) hasta caber; luego rellena si sobra */
function fmAjustar(r,menos,mas){
  let g=0; for(const f of menos) while(g++<80&&fmSegs(r)>fmTope(r)&&f()){}
  g=0; for(const f of mas) while(g++<60&&fmSegs(r)<fmPiso(r)){ const foto=JSON.stringify(r.sections.map(S=>[S.slots,S.protocolo||null])); if(!f()) break; if(fmSegs(r)>fmTope(r)){ JSON.parse(foto).forEach(([sl,p],i)=>{ r.sections[i].slots=sl; if(p) r.sections[i].protocolo=p; }); break; } }
}
/* repeticiones 8 · 10 · 12 · 8 a lo largo del bloque; pulsos en múltiplos de 8; holds de 5 en 5. El lado B hace lo mismo que el A */
function fmCuentas(slots,niv){ const V=FM_NIV[niv]||{h:[10,60],p:[16,40]}; let i=0; slots.forEach(s=>{ const q=s.q; if(!q||q.fijo||s.side==="B") return; if(q.t==="reps"){ q.n=FM_CUENTA[i++%4]; delete q.nota; } else if(q.t==="pulsos") q.n=Math.max(V.p[0],Math.min(V.p[1],Math.round(q.n/8)*8)); else if(q.t==="hold") q.s=Math.max(V.h[0],Math.min(V.h[1],Math.round(q.s/5)*5)); });
  slots.forEach(b=>{ if(b.side==="B"){ const a=slots.find(x=>x.side==="A"&&x.ref===b.ref); if(a&&a.q) b.q=Object.assign({},a.q); } }); }
const fmPrepMenos=r=>()=>{ const P=r.sections.find(S=>S.kind==="prep"); if(!P||P.slots.length<=3) return false; P.slots.pop(); return true; };
const fmEstira=r=>()=>{ const C=r.sections.find(S=>S.kind==="cool"); if(!C||C.slots.length>=6) return false; const ya=new Set(C.slots.map(s=>byId[s.ref].nom.split(" ")[0])), e=shuffle(LIB.filter(x=>x.b==="cool"&&(x.f||0)>0&&!/respira/i.test(x.nom)&&!ya.has(x.nom.split(" ")[0])))[0]; if(!e) return false; C.slots.splice(Math.max(0,C.slots.length-1),0,slot(e)); return true; };
const fmCoreMenos=(core,min)=>()=>core.slots.length>min&&!!core.slots.splice(1,1);

[["e_fig4","Figura 4 tumbada: glúteo",45,"Tobillo sobre la rodilla, acerca la pierna al pecho; cambias a la mitad."],["e_isquio","Isquios tumbada, pierna al techo",45,"Rodilla suave, cadera en el piso; cambias a la mitad."],["e_cobra","Cobra: abdomen y pecho",30,"Cadera en el piso, hombros lejos de las orejas."],["e_hombro","Hombro cruzado en el piso: brazo por debajo",45,"Pasa el brazo por debajo del pecho y recarga; cambias a la mitad."]
].forEach(([id,nom,s,cue])=>EST_CIERRE.push(P("c_"+id,nom,"cierre","cierre","x","peso corporal",2,Qh(s,{fijo:true}),cue,{})));
/* estiran de verdad y la reflexión cierra la clase */
function fmCierre(ctx){ const refl=byId.st_c_refl, e=EST_CIERRE.filter(x=>x.q.t==="hold"&&x!==refl&&!/respira|savasana/i.test(x.nom)), a=shuffle(e).slice(0,3).map(x=>estSlot(x,ctx)), z=estSlot(refl,ctx); z.q={t:"hold",s:60,fijo:true}; return a.concat(z); }
/* calentamiento: primero lo del piso, después de pie, y ya no bajan */
function fmPrep(slots){ const p=s=>s.ref==="w_pot_flex"?0.5:/^w_pot/.test(s.ref)?-1:fmPos(byId[s.ref]); return slots.slice().sort((a,b)=>p(b)-p(a)); }

/* estiramiento siempre en el piso: ahí terminó la clase */
function fmEnPiso(slots,n){ const out=slots.filter(s=>fmPos(byId[s.ref])&&!/respira/i.test(byId[s.ref].nom)), fin=slots.filter(s=>/respira/i.test(byId[s.ref].nom)).slice(0,1), ya=new Set(out.map(s=>s.ref)); shuffle(LIB.filter(e=>e.b==="cool"&&(e.f||0)>0&&!/respira/i.test(e.nom)&&!ya.has(e.id))).forEach(e=>{ if(out.length<n-fin.length) out.push(slot(e)); }); return out.slice(0,n-fin.length).concat(fin); }
/* último recurso: el tiempo manda. El tercer bloque baja a 5 o 4; si aún no cabe (tu ritmo es más pausado), el segundo */
function fmRecorta(r){ return ()=>{ const W=r.sections.filter(S=>S.kind==="work"||S.kind==="cardioFin"); for(const S of W.slice().reverse()){ if(fmCuenta(S)<=4||S.kind==="cardioFin") continue; const u=S.slots[S.slots.length-1];
  if(u.side){ const id=S.slots.filter(s=>s.side==="A").pop().ref; S.slots=S.slots.filter(s=>s.ref!==id); } else if(u.par) S.slots=S.slots.filter(s=>s.par!==u.par); else { const i=S.slots.length-2; S.slots.splice(i,1); } return true; } return false; }; }

/* ---------- SCULPT ---------- */
function fmSculptUp(n,ctx,used,plancha){
  const trio=a=>LIB.filter(e=>e.anchor===a).sort((x,y)=>x.ord-y.ord), todos=[...new Set(LIB.filter(e=>e.anchor&&/^up_s_/.test(e.anchor)).map(e=>e.anchor))].filter(a=>!used.has(a)&&trio(a).length>=3);
  const quema=a=>a==="up_s_iso"||a==="up_s_pulsos";   /* holds y pulsos de brazo: como remate, nunca como todo el bloque */
  const A=estPick(todos.filter(a=>a!=="up_s_brazos"&&!quema(a)).map(id=>({id})),1)[0].id; used.add(A);
  const famA=new Set(trio(A).map(fzFam)), rep=a=>trio(a).filter(e=>famA.has(fzFam(e))).length;
  const B=estPick(todos.filter(a=>a!==A).map(id=>({id})),9).map(x=>x.id).sort((a,b)=>rep(a)-rep(b))[0];   /* el segundo grupo trabaja otra cosa */
  const pl=plancha&&n>=6, pasos=[];
  if(pl){ const p=a=>LIB.filter(e=>e.anchor===a); pasos.push(estPick(p("up_ent").filter(e=>e.q.t==="trans"),1)[0],estPick(p("up_pl"),1)[0],estPick(p("up_hold"),1)[0],estPick(p("up_reg"),1)[0]); }
  const pie=trio(A).slice(0,3), falta=(pl?n-2:n)-pie.length;
  if(falta>0&&B){ if(falta>=3) used.add(B); pie.push(...trio(B).sort((a,b)=>famA.has(fzFam(a))-famA.has(fzFam(b))).slice(0,falta)); }
  return {nom:"Tren superior",tag:"up",bk:"up",slots:pasos.concat(pie).map(e=>estSlot(e,ctx))};
}
function fmSculptAncla(blk,n,ctx,used,fil){
  const todas=Object.values(EST_ANCHORS).filter(a=>a.blk===blk&&a.layers.length>=2&&!used.has(a.id)), ok=todas.filter(fil||(()=>true)), An=EST_ANCHORS[estPick((ok.length?ok:todas).map(a=>({id:a.id})),1)[0].id]; used.add(An.id);
  const L=An.layers.map(i=>byId[i]), lados=M=>{ const a=M.map(s=>estSlot(s,ctx,"A")), b=M.map((s,i)=>{ const x=estSlot(s,ctx,"B"); x.q=Object.assign({},a[i].q); return x; }); return a.concat(b); }; let slots;
  if(An.custom) slots=An.lados?lados(L):L.map(s=>estSlot(s,ctx));   /* tu estación se respeta tal cual la enseñaste */
  else if(An.lados) slots=lados(L.filter(e=>e.layer!=="falla").slice(0,n/2));
  else if(blk==="leg"){ const M=L.slice(); while(M.length>n){ const op=M.filter(e=>/liga|var/.test(e.layer)); M.splice(M.indexOf(op.length?op[Math.floor(Math.random()*op.length)]:M[M.length-2]),1); } slots=M.map(s=>estSlot(s,ctx)); }
  else { slots=L.slice(0,3).map(s=>estSlot(s,ctx));
    if(n>3){ const otra=estPick(Object.values(EST_ANCHORS).filter(a=>a.blk===blk&&!a.lados&&!a.custom&&!used.has(a.id)&&a.layers.length&&(byId[a.layers[0]].f||0)>=(L[0].f||0)).map(a=>({id:a.id})),1)[0];
      if(otra){ used.add(otra.id); slots=slots.concat(EST_ANCHORS[otra.id].layers.slice(0,n-3).map(i=>estSlot(byId[i],ctx))); } } }
  return {nom:(blk==="leg"?"Pierna pesada":"Glúteo")+" ("+An.anchorNom.toLowerCase()+")",tag:"low",bk:blk,anchor:An.id,slots};
}
function fmSculpt(cfg){
  const dif=cfg.nivel||"media", base=8, dur=cfg.duracion||45, corta=dur<=35, n=corta?4:FM_N, tema=temaPorId("sculpt",cfg._tema);
  const ctx={size:"M",dif,base,eq:new Set(),tema,noms:new Set()}, used=new Set(), modo=MODES.sculpt[cfg.modo]?cfg.modo:"full";
  const n3=n;
  const piso=a=>(byId[a.layers[0]].f||0)>0, piezas=(k,blk)=>estPick(estPoolBlk(blk).filter(e=>(e.f||0)>0&&!ctx.noms.has(estNomKey(e))),99).filter(e=>{ const x=estNomKey(e); if(ctx.noms.has(x)||k<=0) return false; ctx.noms.add(x); k--; return true; });
  let B;
  if(modo==="upper") B=[fmSculptUp(n,ctx,used,false),fmSculptUp(n,ctx,used,false),{nom:"Planchas",tag:"core",bk:"plk",slots:piezas(n3,"plk").map(e=>estSlot(e,ctx))}];
  else if(modo==="pierna") B=[fmSculptAncla("leg",n,ctx,used,a=>!a.lados),fmSculptAncla("leg",n,ctx,used),fmSculptAncla("glu",n3,ctx,used,piso)];
  else if(modo==="core") B=[{nom:"Core de pie",tag:"core",bk:"abs",slots:estPick(LIB.filter(e=>e.b==="st"&&e.blk==="core_pie"),n).map(e=>estSlot(e,ctx))}].concat(["abs","plk"].map((k,i)=>({nom:["Abdomen y oblicuos","Planchas"][i],tag:"core",bk:k,slots:fmOrdenCore(piezas(n,k).map(e=>estSlot(e,ctx)))})));
  else B=[fmSculptUp(n,ctx,used,false),fmSculptAncla("leg",n,ctx,used),tema.foco==="up"?{nom:"Planchas",tag:"core",bk:"plk",slots:piezas(n,"plk").map(e=>estSlot(e,ctx))}:fmSculptAncla("glu",n,ctx,used,piso)];
  const sections=[]; if(cfg.calent) sections.push({id:rid(),nom:"Calentamiento",tag:"prep",kind:"prep",slots:fmPrep(estCalentamiento(modo,B[0].bk))});
  B.forEach((b,i)=>{ b.slots.forEach(s=>ctx.noms.add(estNomKey(byId[s.ref]))); sections.push(Object.assign({id:rid(),kind:"work"},b,{nom:"Bloque "+(i+1)+" · "+b.nom})); });
  const core=fmCore(corta?3:4,ctx,ctx.noms); sections.push(core,fmReto(ctx,"sculpt"));
  const cierre=cfg.enfr?{id:rid(),nom:"Estiramiento",tag:"prep",kind:"cool",bk:"cierre",slots:fmCierre(ctx)}:null; if(cierre) sections.push(cierre);
  const r={id:rid(),metodo:"sculpt",estilo:"estacion",fmt:1,nombre:`Sculpt · ${MODES.sculpt[modo].nom} · ${dur} min${tema.id!=="clasica"?" · "+tema.nom:""}`,tema:tema.id,temaNom:tema.nom,temaDesc:tema.desc,modo,nivel:dif,duracion:dur,base,porBloque:n,vueltas:1,rest:"una pasada por estación",sections,creada:Date.now()};
  temaPostSculpt(r);
  /* sin ráfagas extra: el bloque es de 6 */
  sections.forEach(S=>{ if(S.kind!=="work"||(EST_ANCHORS[S.anchor]||{}).custom||S.slots.length<=n||!S.slots.some(s=>/Ráfaga final/.test(s.nota||""))) return; S.slots=S.slots.filter(s=>!/Ráfaga final/.test(s.nota||"")); });
  /* la duración se ajusta con core, cantidades y estiramiento; los bloques no pierden ejercicios */
  sections.forEach(S=>{ if((S.kind==="work"||S.bk==="abs")&&!(EST_ANCHORS[S.anchor]||{}).custom) fmCuentas(S.slots,S.kind==="work"?dif:null); });
  const V=FM_NIV[dif]||FM_NIV.media;
  const mueve=(k,libre)=>()=>{ let c=false; sections.forEach(S=>{ if(S.kind==="work"&&!(EST_ANCHORS[S.anchor]||{}).custom) S.slots.forEach(s=>{ const q=s.q; if(!q||q.fijo) return;
    if(q.t==="hold"&&(k>0?q.s<V.h[1]:q.s>(libre?20:V.h[0]))){ q.s+=5*k; c=true; } else if(q.t==="pulsos"&&(k>0?q.n+base<=V.p[1]:q.n-base>=(libre?16:V.p[0]))){ q.n+=base*k; c=true; } }); }); return c; };
  const estira=()=>{ if(!cierre||cierre.slots.length>=6) return false; const ya=new Set(cierre.slots.map(s=>s.ref)), e=shuffle(EST_CIERRE.filter(x=>x.q.t==="hold"&&!ya.has(x.id)&&!/respira/i.test(x.nom)))[0]; if(!e) return false; cierre.slots.unshift(estSlot(e,ctx)); return true; };
  fmAjustar(r,[fmCoreMenos(core,3),()=>!!cierre&&cierre.slots.length>3&&!!cierre.slots.shift(),fmPrepMenos(r),mueve(-1),()=>!!cierre&&cierre.slots.length>2&&!!cierre.slots.shift(),mueve(-1,true),fmRecorta(r)],[()=>{ const k=fmMasCore(r,core,ctx); fmCuentas(core.slots); return k; },mueve(1),estira,()=>{ const P=sections.find(S=>S.kind==="prep"); if(!P||P.slots.length>=6) return false; const ya=new Set(P.slots.map(s=>s.ref)), x=fmPrep(estCalentamiento(modo,B[0].bk)).find(s=>!ya.has(s.ref)); if(!x) return false; const i=fmPos(byId[x.ref])?0:P.slots.length; P.slots.splice(i,0,x); return true; }]);
  fmCuentas(core.slots);
  r.material=[...new Set(sections.filter(S=>S.kind==="work"||S.bk==="abs").flatMap(S=>S.slots.map(s=>s.eq)))].filter(x=>x&&x!=="peso corporal");
  estTransiciones(r); if(typeof estCargas==="function") estCargas(r);
  return r;
}

/* ---------- FUERZA: cada bloque son 3 biseries (6 ejercicios) ---------- */
function fmRecetas(modo,gym){
  const pie=[0,0,0], piso=[1,1,1], azar=Math.random()<0.5;
  if(!gym){   /* estudio: los dos bloques de pie */
    const pecho={nom:"Pecho y espalda de pie",tag:"up",bk:"pull",f:pie,p:[[["fm_pecho_pie"],["remo_P"]],[["fm_pecho_pie"],["remo_P"]],[["fm_pecho_pie"],["traccion_S","espalda_alta"]]]};
    if(modo==="torso") return [{nom:"Hombro, bíceps y tríceps",tag:"up",bk:"push",f:pie,p:[[["hombro_P"],["deltoides"]],[["biceps"],["triceps"]],[["deltoides"],[azar?"biceps":"triceps"]]]},pecho];
    if(modo==="pierna") return [{nom:"Sentadilla y zancada",tag:"low",bk:"knee",f:pie,p:[[["rodilla_P"],["rodilla_S"]],[["rodilla_P"],["fm_pantorrilla"]],[["fm_lateral"],["rodilla_A"]]]},
      {nom:"Cadera, isquios y glúteo de pie",tag:"low",bk:"hinge",f:pie,p:[[["fm_bisagra_pie"],["fm_gluteo_pie"]],[["fm_bisagra_pie"],["rodilla_S"]],[["fm_gluteo_pie"],["fm_lateral"]]]}];
    if(modo==="gluteoabs") return [{nom:"Cadera y glúteo de pie",tag:"low",bk:"hinge",f:pie,p:[[["fm_bisagra_pie"],["fm_gluteo_pie"]],[["rodilla_S"],["fm_gluteo_pie"]],[["fm_bisagra_pie"],["fm_lateral"]]]},
      {nom:"Sentadilla y glúteo de pie",tag:"low",bk:"knee",f:pie,p:[[["rodilla_P"],["fm_gluteo_pie"]],[["fm_bisagra_pie"],["rodilla_S"]],[["fm_lateral"],["rodilla_P"]]]}];
  }
  if(modo==="torso") return [{nom:"Hombro, bíceps y tríceps",tag:"up",bk:"push",f:pie,p:[[["hombro_P"],["deltoides"]],[["biceps"],["triceps"]],[["deltoides"],[azar?"biceps":"triceps"]]]},
    Math.random()<0.5?{nom:"Pecho y espalda en el piso",tag:"up",bk:"pull",f:piso,p:[[["fm_pecho_piso"],["fm_espalda_piso"]],[["fm_pecho_piso2"],["fm_espalda_piso"]],[["fm_pecho_piso2"],["fm_espalda_piso"]]]}
      :{nom:"Pecho y espalda de pie",tag:"up",bk:"pull",f:pie,p:[[["fm_pecho_pie"],["remo_P"]],[["fm_pecho_pie"],["traccion_S","espalda_alta"]],[["fm_pecho_pie"],["espalda_alta"]]]}];
  if(modo==="pierna") return [{nom:"Sentadilla y zancada",tag:"low",bk:"knee",f:pie,p:[[["rodilla_P"],["rodilla_S"]],[["rodilla_S"],["fm_pantorrilla"]],[["fm_lateral"],["rodilla_A"]]]},
    {nom:"Cadera, isquios y glúteo",tag:"low",bk:"hinge",f:[0,1,1],p:[[["fm_bisagra_pie"],["fm_gluteo_pie"]],[["bisagra_S"],["isquios_A"]],[["bisagra_S","isquios_A"],["gluteo_A"]]]}];
  if(modo==="gluteoabs") return [{nom:"Cadera y glúteo de pie",tag:"low",bk:"hinge",f:pie,p:[[["fm_bisagra_pie"],["fm_gluteo_pie"]],[["rodilla_S"],["fm_gluteo_pie"]],[["fm_bisagra_pie"],["fm_lateral"]]]},
    {nom:"Glúteo en el piso",tag:"low",bk:"glute_acc",f:piso,p:[[["bisagra_S","gluteo_P"],["isquios_A"]],[["gluteo_A"],["isquios_A"]],[["bisagra_S","gluteo_P"],["gluteo_A"]]]}];
  return [{nom:"Tren superior",tag:"up",bk:"push",f:pie,p:[[["hombro_P"],["deltoides"]],[["biceps"],["triceps"]],[["fm_pecho_pie"],["remo_P"]]]},
    {nom:"Pierna pesada",tag:"low",bk:"legs",f:pie,p:[[["rodilla_P"],["fm_bisagra_pie"]],[["rodilla_S"],["fm_gluteo_pie"]],[["fm_lateral"],["fm_pantorrilla"]]]}];
}
const FM_GYM={fm_pecho_pie:["g_pecho_P","g_empuje_S"],fm_pecho_piso:["g_pecho_P"],fm_pecho_piso2:["g_empuje_S"],fm_espalda_piso:["g_remo_P","g_traccion_S"],fm_bisagra_pie:["g_bisagra_P"],fm_gluteo_pie:["g_gluteo_A"]};
function fmListaF(keys){   /* en gimnasio, primero lo de barra, polea y máquina; lo del estudio completa */
  const ks=gymOn()?keys.flatMap(k=>(FM_GYM[k]||[GYM_MAP[k]]).filter(Boolean)).concat(keys):keys;
  const pecho=keys.some(k=>/^fm_pecho/.test(k));
  return [...new Set(ks.flatMap(k=>FZ_L[k]||[]))].map(i=>byId[i]).filter(e=>e&&!(pecho&&/presshombro|deltoides/.test(fzFam(e))));
}
/* bloque 3 de Fuerza, siempre en el mat: fuerza del grupo del día en intervalos y luego cardio en plancha, sin levantarse */
const FM_MAT={torso:[["fm_pecho_piso2","fm_espalda_piso"],3,"Pecho, espalda y cardio en el mat"],pierna:[["bisagra_S","isquios_A","gluteo_A"],3,"Glúteo, isquios y cardio en el mat"],gluteoabs:[["bisagra_S","isquios_A","gluteo_A"],4,"Glúteo y cardio en el mat"],full:[null,0,"Cardio en el mat"]};
const FM_SUAVE=/oso caminando|toques de|patada lateral/i;   /* cardio de menor impacto */
function fmCardio(n,dif,modo,used){
  const U=mjFinUso(), M=FM_MAT[modo]||FM_MAT.full, nivel=["ligera","media","pesada","muypesada"].indexOf(dif), out=[], fams=new Set();
  const pts=e=>Math.random()*1.2-(U[e.id]||0)*2+(e.b==="cardio"?(FM_SUAVE.test(e.nom)?1-nivel:nivel-1)*0.8:(e.eq==="mancuernas"||e.eq==="cubo"?nivel*0.5:0));
  if(M[0]) [...new Set(M[0].flatMap(k=>FZ_L[k]||[]))].map(i=>byId[i]).filter(e=>e&&fmPos(e)&&!e.lado&&!used.has(e.id)).map(e=>[e,pts(e)]).sort((a,b)=>b[1]-a[1]).forEach(([e])=>{ if(out.length<M[1]&&!fams.has(fzFam(e))){ fams.add(fzFam(e)); out.push(e); } });
  LIB.filter(e=>e.b==="cardio"&&fmPos(e)).map(e=>[e,pts(e)]).sort((a,b)=>b[1]-a[1]).forEach(([e])=>{ if(out.length<n) out.push(e); });
  return {id:rid(),nom:"Bloque 3 · "+M[2],tag:"cardio",kind:"cardioFin",bk:"cardio",formato:"circuito",protocolo:{work:[30,35,40,45][nivel]||40,rest:[25,20,20,15][nivel]||20,rondas:1},slots:out.map(slot)};
}
function fmFuerza(cfg){
  const dif=OBJETIVOS[cfg.objetivo]?cfg.objetivo:"media", dur=cfg.fDuracion||55, modo=MODES.fuerza[cfg.fModo]?cfg.fModo:"full", gym=gymOn(), pesado=dif==="pesada"||dif==="muypesada";
  const F=(!gym&&FZ_DIF_ESTUDIO[dif])||FZ_DIF[dif], ob=objetivoOf(dif), desc=cfg.descanso||ob.descanso, tema=temaPorId("fuerza","clasica"), used=new Set(), n=dur<=35?4:FM_N, previas=(state.historia.fmPrev||[]).slice(0,3);   /* lo de tus últimas 3 clases de Fuerza se evita */
  const rest=rol=>desc!==ob.descanso?Math.max(30,Math.round(desc*(rol==="P"?1:rol==="S"?.75:.6)/5)*5):F[rol].rest;
  const sections=[]; let gid=0, piso=false;
  if(cfg.calent) sections.push({id:rid(),nom:"Activación y movilidad",tag:"prep",kind:"prep",slots:fmPrep(fzCalentamiento(modo).filter(s=>dif!=="ligera"||!/^w_pot/.test(s.ref)))});
  FZ_TEMA=tema;
  try{ fmRecetas(modo,gym).forEach((R,bi)=>{
    const S={id:rid(),nom:"Bloque "+(bi+1)+" · "+R.nom,tag:R.tag,kind:"work",bk:R.bk,slots:[]}; let lados=0;
    R.p.slice(0,n/2).forEach((par,pi)=>{
      let previo=null; const dos=par.map((keys,k)=>{
        const rol=pi===0&&k===0?"P":pi===0||(k===0&&pi===1)?"S":"A", fams=new Set(S.slots.map(s=>fzFam(byId[s.ref]))), ant=previo||S.slots[S.slots.length-1], mat=ant&&ant.eq!=="peso corporal"?ant.eq:null;
        let c=fmListaF(keys).filter(e=>!used.has(e.id)); if(!gym){ const x=c.filter(e=>fmPos(e)===R.f[pi]); if(x.length) c=x; }
        const pts=e=>fzScore(e,rol,dif,null)-(previas.reduce((a,x,i)=>a+(x.includes(e.id)?[7,3.5,1.5][i]:0),0))-(e.lado?(dur<=45?12:lados>=1||dur<=55?5:2):0)-(fmLento(e)?(dur<=45?8:dur<=55?3:1.5):0)-(fmEspecial(e)?(pi===0?14:S.slots.concat(previo||[]).filter(s=>fmEspecial(byId[s.ref])).length*4-1.5)+(dur<=45&&/\b21\b/.test(e.nom)?4:0):0)-(e.pat==="iso"&&S.slots.concat(previo||[]).some(s=>byId[s.ref].pat==="iso")?4:0)+(mat&&e.eq===mat?1.4:0)-(mat&&e.eq!==mat&&e.eq!=="peso corporal"?0.6:0)-(fams.has(fzFam(e))?5:0)-(rol==="P"&&e.lado&&dur<=55?8:0)+(gym&&/^g_/.test(e.id)?2.5:0)+(gym&&rol==="P"&&e.eq==="barra"?8:0)-(pesado&&e.eq==="peso corporal"?3:0)-(pesado&&e.eq==="liga"?(dif==="muypesada"?3:2):0)+(pesado&&e.comp?1:0)-(dif==="ligera"&&/d[eé]ficit|1 y 1|b[uú]lgara|una pierna/i.test(e.nom)?5:0);
        const e=(c.map(x=>[x,pts(x)]).sort((a,b)=>b[1]-a[1])[0]||[])[0]; if(!e) return null;
        used.add(e.id); if(e.lado) lados++; const s=fzNuevo(e,rol,F,rest); s.g=keys.join(","); previo=s; return s; }).filter(Boolean);
      if(dos.length===2){ const id="p"+(++gid), sets=4, pr=Math.max(dos[0].rest,dos[1].rest); dos.forEach(s=>{ s.par=id; s.rest=pr; s.sets=sets; fmSerie(s); }); dos[1].nota="Biserie: pasas directo de A a B y descansas al terminar los dos"; }
      S.slots.push(...dos); });
    const p=S.slots[0]; if(p){ if(bi===0) p.nota=(p.nota?p.nota+" · ":"")+"Antes, 1 serie ligera para encontrar tu peso"; const sg=mjSugerencia(p.ref,p.rep); if(sg){ p.nota=(p.nota?p.nota+" · ":"")+sg.txt; p.sugKg=sg.kg; }
      piso=fmPos(byId[S.slots[S.slots.length-1].ref])===1&&!gym; }
    sections.push(S); }); } finally{ FZ_TEMA=null; }
  const car=fmCardio(n,dif,modo,used); sections.push(car);
  const ectx={size:"M",dif,base:8,eq:new Set(),tema:null,noms:new Set()}, core=fmCore(dur<=45?3:4,ectx,null); sections.push(core,fmReto(ectx,"fuerza"));
  if(cfg.enfr) sections.push({id:rid(),nom:"Estiramiento",tag:"prep",kind:"cool",slots:fmEnPiso(fzEnfriamiento(modo),4)});
  const r={id:rid(),metodo:"fuerza",v2:true,fmt:1,tema:tema.id,temaNom:tema.nom,temaDesc:tema.desc,nombre:`Fuerza${gym?" gimnasio":""} · ${MODES.fuerza[modo].nom} · ${dur} min${tema.id!=="clasica"?" · "+tema.nom:""}`,fModo:modo,objetivo:dif,rango:"",series:3,descanso:desc,duracion:dur,formato:"biseries",porBloque:n,sections,creada:Date.now()};
  if(gym) r.material="gimnasio";
  /* si no cabe: descansos, luego series del tercer par y del segundo, repeticiones, cardio más corto y solo al final el par principal */
  fmCuentas(core.slots);
  const W=sections.filter(S=>S.kind==="work"), par=(S,k)=>[...new Set(S.slots.map(s=>s.par))][k];
  const baja=(k,min)=>()=>{ let c=false; W.forEach(S=>{ const id=par(S,k); if(id) S.slots.forEach(s=>{ if(s.par===id&&s.sets>min){ s.sets--; fmSerie(s); c=true; } }); }); return c; };
  const descansos=(pr,ac)=>()=>{ let c=false; W.forEach(S=>{ const p0=par(S,0); S.slots.forEach(s=>{ const min=s.par===p0?pr:ac; if(s.rest>min){ s.rest=Math.max(min,s.rest-5); c=true; } }); }); return c; };
  const estiraMenos=()=>{ const C=sections.find(S=>S.kind==="cool"); return !!C&&C.slots.length>3&&!!C.slots.splice(1,1); };
  /* un ejercicio por lado o de tempo lento dura el doble: se cambia por otro del mismo músculo que sí quepa. uno=true deja uno por bloque */
  const sinLado=uno=>()=>{ for(const S of W.slice().reverse()){ const L=S.slots.filter(s=>byId[s.ref].lado||fmLento(byId[s.ref])); if(L.length<=(uno?1:0)) continue;
      for(const s of L.reverse()){ const e0=byId[s.ref], fam=new Set(S.slots.filter(x=>x!==s).map(x=>fzFam(byId[x.ref]))), c=fmListaF(s.g.split(",")).concat(S.slots.flatMap(x=>fmListaF(x.g.split(",")))).filter(e=>!used.has(e.id)&&!e.lado&&!fmLento(e)&&!/\b21\b/.test(e.nom)&&fmPos(e)===fmPos(e0)).sort((a,b)=>fam.has(fzFam(a))-fam.has(fzFam(b)))[0];
        if(!c) continue; const x=fzNuevo(c,s.rol,F,rest); used.add(c.id); s.ref=c.id; s.eq=x.eq; s.tempo=x.tempo; if(!/^Biserie/.test(s.nota||"")) s.nota=x.nota||""; fmSerie(s); return true; } } return false; };
  /* el cardio conserva sus 6 ejercicios: lo que se acorta es el intervalo */
  const cardio=w=>()=>{ const p=car.protocolo; if(p.work<=w) return false; p.work-=5; p.rest=Math.max(10,Math.min(p.rest,Math.round(p.work/10)*5)); return true; };
  fmAjustar(r,[descansos(45,30),fmCoreMenos(core,3),cardio(35),descansos(30,20),cardio(30),fmPrepMenos(r),cardio(20),sinLado(true),descansos(15,15),estiraMenos,descansos(5,5),sinLado(false),fmRecorta(r),baja(2,3),baja(1,3),baja(0,3)],   /* las 4 series 8 · 10 · 12 · 8 no se tocan; solo con un ritmo muy pausado */
    [()=>{ const k=fmMasCore(r,core,ectx); fmCuentas(core.slots); return k; },()=>{ if(car.protocolo.rondas>1) return false; car.protocolo.rondas++; return true; },fmEstira(r),()=>{ let c=false; W.forEach(S=>S.slots.forEach(s=>{ if(s.rest<90){ s.rest+=5; c=true; } })); return c; }]);
  /* si quedó lugar, las series que faltan regresan: primero el par principal, luego el segundo */
  [[2,3],[1,3],[0,4],[1,4],[2,4]].forEach(([k,max])=>W.forEach(S=>{ const id=par(S,k), P=S.slots.filter(s=>s.par===id); if(id&&P.length&&P[0].sets<max){ P.forEach(s=>{ s.sets++; fmSerie(s); }); if(fmSegs(r)>fmTope(r)) P.forEach(s=>{ s.sets--; fmSerie(s); }); } }));
  fmCuentas(core.slots);
  W.forEach(S=>S.slots.forEach(s=>{ if(fSlot(s,r).seg) s.tempo=null; }));
  const p0=W[0]&&W[0].slots[0]; if(p0){ const f=fSlot(p0,r); r.series=f.sets; r.rango=f.rep; }
  { const tec=/Tempo 3-1-1[^·]*(· )?|Pausa de 2 s abajo[^·]*(· )?|Última serie[^·]*(· )?|última serie[^·]*(· )?/g; W.forEach(S=>{ S.carga=(FM_NIV[dif]||FM_NIV.media).txt; S.slots.forEach(s=>{ s.nota=(s.nota||"").replace(tec,"").replace(/\s*·\s*$/,""); }); if(dif==="muypesada"){ const u=S.slots[S.slots.length-1]; u.nota=(u.nota?u.nota+" · ":"")+"Última serie: al terminar toma una mancuerna más ligera y sigue hasta el fallo"; } }); }
  computeTransitions(sections,"fuerza",desc); sections.forEach(S=>S.slots.forEach(s=>{ s.trans=(s.trans||"").replace(/^Descanso \d+ s( · )?/,""); s.restCue=false; }));
  return r;
}
/* en las clases con tu formato la biserie va directa: 3 s por repetición, 5 s para pasar de A a B, y el descanso al terminar los dos */
{ const ps=fzParSeg; fzParSeg=function(a,b,r){ if(!r||!r.fmt) return ps(a,b,r); const fa=fSlot(a,r), fb=fSlot(b,r), n=Math.min(fa.sets,fb.sets), t=(s,f)=>{ const e=byId[s.ref], k=fzRepSeg(e,s); return f.mid*(e&&e.lado?2:1)*(k===3.2?3:k); }; return n*(t(a,fa)+t(b,fb)+5)+(n-1)*Math.max(fa.rest,fb.rest)+20; }; }
/* sostenes, pulsos, caminatas y 21s: dan variedad como segundo o tercer par, nunca abren el bloque */
const fmEspecial=e=>!!e&&(/iso|pulsos/.test(e.pat)||/farmers|suitcase/.test(e.id)||/\b21\b/.test(e.nom));
const fmLento=e=>!!e&&/tempo|pausa|1\/4|1 y 1/i.test(e.nom);   /* solo estos van más lento; el resto, 2 s bajando y 1 subiendo */
/* cada serie con su cuenta: 8 · 10 · 12 · 8. Planchas, sostenes y caminatas van por tiempo */
function fmSerie(s){ const e=byId[s.ref]; if(!fmLento(e)) s.tempo="2-0-1"; s.sets=Math.max(1,Math.min(4,s.sets||3)); s.rep=[8,12]; if(e&&/\b21\b/.test(e.nom)){ s.rep=[21,21]; delete s.pir; } else if(e&&(e.pat==="iso"||/farmers|suitcase/.test(s.ref))) delete s.pir; else s.pir=FM_CUENTA.slice(0,s.sets).join(" · "); return s; }

/* ---------- BARRE ---------- */
function fmBarre(cfg){
  const dur=cfg.bDuracion||50, n=dur<=40?4:FM_N, modo=MODES.barre[cfg.bModo]?cfg.bModo:"full", dif=cfg.bDificultad||"media", used=new Set(), N={brazos:["Brazos","up"],muslos:["Muslos en la barra","low"],gluteos:["Glúteos","low"]};
  const subs=modo==="piernas"?["muslos","muslos","gluteos"]:["brazos","muslos","gluteos"], sections=[];
  if(cfg.calent) sections.push({id:rid(),nom:"Calentamiento",tag:"prep",kind:"prep",slots:fmPrep(shuffle(LIB.filter(e=>e.b==="prep"&&(e.barre||["w_brazos","w_squat_air","w_flow"].includes(e.id)))).slice(0,4).map(slot))});
  subs.forEach((sub,i)=>{
    const k=n, pool=[...new Set(pickBarre(sub,n+2,new Set(used)).concat(pickBarre(sub,99,new Set(used))))], enMat=i===2, deAqui=pool.filter(e=>fmPos(e)===(enMat?1:0)), pie2=i===1?shuffle(LIB.filter(e=>e.b==="barre"&&e.sub==="gluteos"&&!fmPos(e)&&!e.lado&&!used.has(e.id))).slice(0,1):[], sinLado=pie2.concat(deAqui.filter(e=>!e.lado)), el=sinLado.slice(0,Math.max(0,k-1));
    for(const e of deAqui.filter(e=>e.lado).slice(0,dur<=45?0:1).concat(sinLado,deAqui)) if(el.length<k&&!el.includes(e)) el.push(e);
    el.forEach(e=>used.add(e.id)); sections.push({id:rid(),nom:"Bloque "+(i+1)+" · "+N[sub][0],tag:N[sub][1],kind:"work",bsub:sub,slots:stableFlow(el.map(slot))}); });
  const ctx={size:"M",dif:"media",base:8,eq:new Set(),tema:null,noms:new Set()}, core=fmCore(4,ctx,null); sections.push(core,fmReto(ctx,"barre"));
  if(cfg.enfr) sections.push({id:rid(),nom:"Estiramiento profundo",tag:"prep",kind:"cool",slots:fmEnPiso(shuffle(LIB.filter(e=>e.b==="cool")).sort((a,b)=>(b.barre||0)-(a.barre||0)).slice(0,6).map(slot),4)});
  const r={id:rid(),metodo:"barre",fmt:1,nombre:`Barre · ${MODES.barre[modo].nom} · ${dur} min`,bModo:modo,bDificultad:dif,base:8,porBloque:n,duracion:dur,vueltas:2,rest:"sin pausa · flujo continuo",sections,creada:Date.now()};
  fmCuentas(core.slots); sections.forEach(S=>{ if(S.kind!=="work") return; let i=0; S.slots.forEach(s=>{ if(s.pat==="reps"||s.pat==="pulsos") s.base=FM_CUENTA[i++%4]; }); });
  const estMenos=()=>{ const C=sections.find(S=>S.kind==="cool"); return !!C&&C.slots.length>2&&!!C.slots.splice(1,1); };
  fmAjustar(r,[fmCoreMenos(core,3),fmPrepMenos(r),estMenos,fmRecorta(r)],[()=>{ const k=fmMasCore(r,core,ctx); fmCuentas(core.slots); return k; },fmEstira(r)]); fmCuentas(core.slots);
  computeTransitions(sections,"barre",null); return r;
}

/* ---------- revisión: ¿la clase cumple el formato? Esto es lo que se califica ---------- */
const fmCuenta=S=>S.slots.filter(s=>!(s.q&&s.q.t==="trans")).length;
function fmSubidas(r){ let piso=false; const ej=[]; r.sections.forEach(S=>{ if(S.kind==="prep"||S.kind==="cool") return; S.slots.forEach(s=>{ const e=byId[s.ref]||{}; if(e.layer==="regreso"){ piso=false; return; } if(!fmPos(e)&&piso) ej.push(e.nom); piso=fmPos(e)===1; }); }); return ej; }
function fmRevisar(r){
  const malas=[], bien=[], W=r.sections.filter(S=>S.kind==="work"||S.kind==="cardioFin"), n=r.porBloque||FM_N, core=r.sections.find(S=>S.kind==="finisher"&&S.bk==="abs"), reto=r.sections.find(S=>S.bk==="reto"), ck=(ok,si,no,p)=>{ if(ok) bien.push(si); else malas.push([no,p]); };
  ck(W.length===3,"3 bloques","Tiene "+W.length+" bloques, no 3",20);
  const mal=W.filter((S,i)=>{ const c=fmCuenta(S); return !(EST_ANCHORS[S.anchor]||{}).custom&&(i<2?c!==n:c!==n); }); ck(!mal.length,n+" ejercicios por bloque",mal.map(S=>S.nom.replace(/^Bloque \d+ · /,"")+" tiene "+fmCuenta(S)+" ejercicios").join(", "),8*mal.length);
  const arriba=W.slice(0,2).flatMap(S=>S.slots).filter(s=>fmPos(byId[s.ref])).length, abajo=W[2]?W[2].slots.filter(s=>!fmPos(byId[s.ref])).length:0, deCore=r.metodo==="sculpt"&&r.modo==="core"; if(r.material!=="gimnasio"&&!W.some(S=>(EST_ANCHORS[S.anchor]||{}).custom)) ck((deCore||!arriba)&&!abajo,"Dos bloques de pie y el tercero en el mat",abajo?"El bloque 3 debe ser todo en el mat":"Los bloques 1 y 2 deben ser de pie",12);
  ck(core&&core.slots.length>=3&&core.slots.length<=6,"Core fluido de "+(core?core.slots.length:0)+" ejercicios","El core debe llevar de 3 a 6 ejercicios",12);
  ck(reto&&reto.slots.length===1&&reto.slots[0].q,"Reto final a tope","Falta el reto final",10);
  ck(r.sections.some(S=>S.kind==="cool"),"Termina con estiramiento","Falta el estiramiento",6);
  if(r.material!=="gimnasio"){ const ej=fmSubidas(r); ck(!ej.length,"Fluida: una vez en el piso, no se vuelven a parar","Los hace pararse después del piso: "+ej.slice(0,2).join(", "),10*ej.length); }
  const ids=r.sections.filter(S=>S.kind!=="prep"&&S.kind!=="cool").flatMap(S=>S.slots.filter(s=>!(s.q&&s.q.t==="trans")&&!/Ráfaga final/.test(s.nota||"")).map(s=>s.ref+(s.side||""))), rep=ids.length-new Set(ids).size; ck(!rep,"Sin ejercicios repetidos",rep+" ejercicio(s) repetido(s)",8*rep);
  return {malas,bien};
}
(function(){
  const cc=claseCalidad;
  claseCalidad=function(r){
    if(!r||!r.fmt) return cc(r);
    const V=fmRevisar(r), notas=V.malas.map(([x,p])=>({t:"warn",x,p})).concat(V.bien.map(x=>({t:"ok",x,p:0}))), est=estimateMinutes(r), dev=Math.max(0,r.duracion-5-est,(est-r.duracion)*5); let pen=V.malas.reduce((a,x)=>a+x[1],0);
    if(dev>0){ const p=Math.min(15,Math.round(dev*3)); pen+=p; notas.unshift({t:"warn",x:"Dura ≈ "+est+" min y pediste "+r.duracion,p}); } else notas.push({t:"ok",x:"Dura ≈ "+est+" min",p:0});
    const u=state.historia.uso||{}, own=BUMPED.has(r), occ={}; r.sections.filter(S=>S.kind==="work").forEach(S=>S.slots.forEach(s=>{ if(s.rol!=="P"&&!(s.q&&s.q.t==="trans")) occ[s.ref]=(occ[s.ref]||0)+1; }));
    const ids=Object.keys(occ), avg=ids.length?ids.reduce((a,x)=>a+Math.max(0,(u[x]||0)-(own?occ[x]:0)),0)/ids.length:0;
    if(avg>0.35){ const p=Math.min(14,Math.round(2+(avg-0.35)*14)); pen+=p; notas.unshift({t:"warn",x:"Se parece a tus últimas clases",p}); } else notas.push({t:"ok",x:"Distinta a tus últimas clases",p:0});
    return {score:Math.max(0,Math.min(100,Math.round(100-pen))),notas,pen};
  };
  const gen=generate;
  generate=function(cfg){
    if(cfg.metodo==="sculpt"&&cfg.estilo&&cfg.estilo!=="estacion") return gen(cfg);
    const fz=cfg.metodo==="fuerza", ba=cfg.metodo==="barre", arma=fz?fmFuerza:ba?fmBarre:fmSculpt; let best=null, bs=-1e9;
    for(let k=0;k<10&&bs<99;k++){ const r=arma(ba?cfg:Object.assign({},cfg,{_tema:temaElegir(fz?"fuerza":"sculpt",cfg).id})), s=claseCalidad(r).score+(ba?0:claseNovedad(r)*2-2); if(s>bs){ best=r; bs=s; } }
    if(cfg.para) best.para=cfg.para;
    if(fz){ const U=mjFinUso(); Object.keys(U).forEach(k=>{ U[k]*=0.6; if(U[k]<0.1) delete U[k]; }); best.sections.filter(S=>S.kind==="cardioFin").forEach(S=>S.slots.forEach(s=>{ U[s.ref]=(U[s.ref]||0)+1; })); }
    bumpHistoria(best); const h=state.historia; if(best.metodo==="fuerza") h.fmPrev=[best.sections.filter(S=>S.kind==="work").flatMap(S=>S.slots.map(s=>s.ref))].concat(h.fmPrev||[]).slice(0,3); best.sections.filter(S=>S.kind==="finisher").forEach(S=>S.slots.forEach(s=>{ h.uso[s.ref]=(h.uso[s.ref]||0)+1; })); LS.set("sf_historia",h);   /* core y reto también rotan */
    return best;
  };
  /* core y reto miden y suenan igual en las tres clases */
  /* core fluido: sin pausa, 15 s para pasar de uno a otro */
  const coreSeg=s=>{ const q=s.q; return 15+(q.t==="hold"?q.s:q.t==="pulsos"?q.n*1.2:(q.n||10)*(q.por?6:3.5)); };
  const propio=S=>S.kind==="finisher"&&S.slots.length&&S.slots.every(s=>s.q);
  const ss=sectionSeconds; sectionSeconds=function(S,r){ if(r.fmt&&S.kind==="prep") return 60*S.slots.length; if(r.fmt&&S.kind==="cool"&&r.estilo!=="estacion") return 45*S.slots.length; if(r.fmt&&r.metodo==="fuerza"&&S.kind==="finisher"&&S.bk==="abs"&&propio(S)) return 15+S.slots.reduce((a,s)=>a+coreSeg(s),0); return propio(S)?estSegundosSec(S,r):ss(S,r); };
  const cg=claseSlotSeg; claseSlotSeg=function(S,s,r){ return propio(S)?(r.fmt&&r.metodo==="fuerza"&&S.bk==="abs"?coreSeg(s):estSegundos(s.q,r.base||8)):cg(S,s,r); };
  const sm=sectionMood; sectionMood=function(S,r){ return S.kind==="finisher"&&S.bk?(estMood(S,r)||sm(S,r)):sm(S,r); };
})();
/* candidatos para "Cambiar" y "Añadir": mismo grupo muscular y misma posición */
function fmCambio(S,s,r){
  if(S.bk==="reto") return fmRetos(r.metodo);
  if(S.bk==="abs"&&byId[s.ref].q) return estPoolBlk("abs").filter(e=>(e.f||0)>0&&e.id!==s.ref&&e.fn===byId[s.ref].fn);
  if(s.g){ const c=fmListaF(s.g.split(",")).filter(e=>e.id!==s.ref), m=c.filter(e=>fmPos(e)===fmPos(byId[s.ref])); return m.length?m:c; }
  const e1=byId[s.ref], p=S.kind==="cardioFin"?(e1.b==="cardio"?LIB.filter(e=>e.b==="cardio"):LIB.filter(e=>e.b===e1.b&&e.sub===e1.sub&&!e.lado&&!/^g_/.test(e.id))):S.bsub?LIB.filter(e=>e.b==="barre"&&e.sub===S.bsub):null; return p&&p.filter(e=>e.id!==s.ref&&fmPos(e)===fmPos(byId[s.ref]));
}
function fmAgregar(S,r){
  if(S.bk==="reto") return fmRetos(r.metodo); if(S.kind==="finisher"&&S.bk==="abs") return estPoolBlk("abs").filter(e=>(e.f||0)>0); if(S.bsub) return barrePool(S.bsub,new Set());
  const g=[...new Set(S.slots.flatMap(s=>s.g?s.g.split(","):[]))]; return g.length?fmListaF(g):null;
}

/* ---------- ciclos por semanas: cada semana sube algo, pero la clase conserva su formato y su duración ---------- */
function fmSubir(r,slots,f){ let n=0; slots.forEach(s=>{ const foto=JSON.stringify(s); if(!f(s)) return; if(fmSegs(r)>fmTope(r)){ const v=JSON.parse(foto); Object.keys(s).forEach(k=>delete s[k]); Object.assign(s,v); } else n++; }); return n; }
(function(){
  const ps=ciPasoSculpt, pf=ciPasoFuerza, work=r=>r.sections.filter(S=>S.kind==="work"), parejo=S=>S.slots.forEach(b=>{ if(b.side==="B"){ const a=S.slots.find(x=>x.side==="A"&&x.ref===b.ref); if(a) b.q=Object.assign({},a.q); } });
  const hueco=(r,seg)=>{ const core=r.sections.find(S=>S.bk==="abs"&&S.kind==="finisher"), C=r.sections.find(S=>S.kind==="cool"), ok=()=>fmSegs(r)+seg<=fmTope(r); while(!ok()&&core&&core.slots.length>3) core.slots.splice(1,1); while(!ok()&&C&&C.slots.length>3) C.slots.shift(); if(!ok()) fmPrepMenos(r)(); };
  ciPasoSculpt=function(prev,k,total){
    if(!prev.fmt) return ps(prev,k,total); const r=deepClone(prev); r.id=rid(); const b=r.base||8; hueco(r,90);
    const orden=k%2?["hold","pulsos"]:["pulsos","hold"];   /* las repeticiones no cambian: tu cuenta es 8 · 10 · 12 · 8 */ let n=0;
    for(const t of orden){ if(n>=4) break; work(r).sort((x,y)=>(y.bk==="leg")-(x.bk==="leg")).forEach(S=>{ n+=fmSubir(r,S.slots.filter(s=>s.side!=="B"),s=>{ const q=s.q; if(!q||q.t!==t||q.fijo) return false; if(t==="hold"&&q.s<60) q.s+=5; else if(t==="pulsos"&&q.n+b<=b*6) q.n+=b; else return false; return true; }); parejo(S); if(fmSegs(r)>fmTope(r)){ const P=prev.sections.find(x=>x.id===S.id); if(P) S.slots=deepClone(P.slots); } }); }
    estCargas(r); if(k>=2) r.sections.forEach(S=>{ if(S.carga&&/mancuernas/.test(S.carga)) S.carga+=" · prueba subir 1 kg"; }); estTransiciones(r); return r;
  };
  const cc=ciCambios; ciCambios=function(a,b,m){ const o=cc(a,b,m); if(m!=="fuerza"&&b.fmt&&!o.length) o.push("Misma clase con 1 kg más o la liga más fuerte"); if(m==="fuerza"&&b.fmt) o.push("Misma cuenta (8 · 10 · 12 · 8) con 1–2 kg más"); return o; };
  ciPasoFuerza=function(prev,k,total){
    if(!prev.fmt) return pf(prev,k,total); const r=deepClone(prev); r.id=rid(); hueco(r,20); const car=r.sections.find(S=>S.kind==="cardioFin");
    /* misma cuenta; sube una serie donde quepa y el peso */
    work(r).forEach(S=>{ for(const id of [...new Set(S.slots.map(s=>s.par))]){ const P=S.slots.filter(s=>s.par===id); if(!id||P[0].sets>=4) continue; P.forEach(s=>{ s.sets++; fmSerie(s); }); if(fmSegs(r)<=fmTope(r)) break; P.forEach(s=>{ s.sets--; fmSerie(s); }); } });
    if(car&&k===total-1){ const w=car.protocolo.work; car.protocolo.work=Math.min(50,w+5); car.protocolo.rest=Math.max(10,car.protocolo.rest-5); if(fmSegs(r)>fmTope(r)) car.protocolo.work=w; }
    const p=work(r)[0]&&work(r)[0].slots[0]; if(p){ const f=fSlot(p,r); r.series=f.sets; r.rango=f.rep; } return r;
  };
})();
/* al cambiar o añadir un ejercicio, la cuenta 8 · 10 · 12 · 8 se vuelve a repartir */
function fmTrasCambio(r,S,s,old){ if(S.kind==="work"&&r.metodo==="fuerza"){ s.sets=4; fmSerie(s); } else if(S.bk==="reto"&&s.q) s.q={t:"hold",s:60,fijo:true}; else if(S.kind==="work"&&r.metodo==="barre"){ let i=0; S.slots.forEach(x=>{ if(x.pat==="reps"||x.pat==="pulsos") x.base=FM_CUENTA[i++%4]; }); } else if(S.slots.some(x=>x.q)&&S.kind!=="cool") fmCuentas(S.slots); }
