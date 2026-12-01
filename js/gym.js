"use strict";
/* ============================================================
   FUERZA EN GIMNASIO · barra, rack, banco, poleas, máquinas y kettlebell
   - En Generar → Fuerza eliges el material: Estudio (mancuernas, liga, cubo) o Gimnasio.
   - En gimnasio el principal de cada bloque es un básico con barra (sentadilla, peso muerto,
     press de banca, press militar, remo con barra) y los accesorios usan poleas y máquinas.
   - Misma lógica de clase: principal → secundario → accesorio, sin repetir movimiento en un bloque.
   ============================================================ */
const GYM_EJ=[
  // empuje
  ["g_banca","upper","empuje","Press de banca con barra","barra",2,1,"Escápulas juntas, barra al esternón, pies firmes en el piso."],
  ["g_banca_incl","upper","empuje","Press inclinado con mancuernas en banco","banco",2,1,"Banco a 30°, codos a 45°, baja controlado."],
  ["g_militar","upper","empuje","Press militar con barra de pie","barra",0,1,"Glúteos y abdomen apretados, la barra sube pegada a la cara."],
  ["g_fondos","upper","empuje","Fondos en paralelas","peso corporal",0,0,"Torso un poco inclinado, baja hasta 90° de codo."],
  ["g_tri_polea","upper","hombro-brazo","Extensión de tríceps en polea","polea",0,0,"Codos pegados al cuerpo, extiende completo."],
  ["g_lat_polea","upper","hombro-brazo","Elevación lateral en polea","polea",0,0,"Sube hasta el hombro, sin balanceo."],
  // tracción
  ["g_remo_barra","upper","traccion","Remo con barra","barra",0,1,"Bisagra de cadera, espalda plana, barra al ombligo."],
  ["g_dominadas","upper","traccion","Dominadas (asistidas si hace falta)","peso corporal",0,1,"Pecho a la barra, baja completo y controlado."],
  ["g_jalon","upper","traccion","Jalón al pecho en polea","polea",0,0,"Pecho alto, codos hacia los bolsillos."],
  ["g_remo_polea","upper","traccion","Remo sentado en polea","polea",0,0,"Torso quieto, junta escápulas al final."],
  ["g_remo_banco","upper","traccion","Remo con mancuerna apoyado en banco","banco",0,0,"Espalda plana, codo al bolsillo."],
  ["g_face_pull","upper","traccion","Face pull en polea","polea",0,0,"Jala hacia la frente abriendo los codos."],
  ["g_curl_barra","upper","hombro-brazo","Curl de bíceps con barra","barra",0,0,"Codos quietos, sin balancear el torso."],
  // pierna
  ["g_sentadilla","lower","cuadriceps","Sentadilla trasera con barra","barra",0,1,"Pecho alto, rodillas hacia afuera, profundidad a paralelo o más."],
  ["g_frontal","lower","cuadriceps","Sentadilla frontal con barra","barra",0,1,"Codos altos, torso vertical."],
  ["g_prensa","lower","cuadriceps","Prensa de piernas","máquina",2,0,"Baja hasta 90° sin despegar la cadera del respaldo."],
  ["g_bulgara","lower","cuadriceps","Sentadilla búlgara con mancuernas en banco","banco",0,0,"Pie de atrás en el banco, baja recto."],
  ["g_ext_cuad","lower","cuadriceps","Extensión de cuádriceps en máquina","máquina",2,0,"Pausa arriba, baja lento."],
  ["g_goblet_kb","lower","cuadriceps","Sentadilla goblet con kettlebell","kettlebell",0,0,"Codos entre las rodillas, pecho alto."],
  ["g_peso_muerto","lower","gluteo","Peso muerto con barra","barra",0,1,"Barra pegada a las piernas, espalda neutra, empuja el piso."],
  ["g_rumano_barra","lower","isquios","Peso muerto rumano con barra","barra",0,1,"Cadera atrás, rodillas suaves, barra pegada."],
  ["g_hip_barra","lower","gluteo","Hip thrust con barra en banco","barra",2,1,"Barbilla al pecho, sube hasta línea recta y aprieta."],
  ["g_curl_fem","lower","isquios","Curl femoral en máquina","máquina",2,0,"Baja en 3 segundos."],
  ["g_swing_kb","lower","gluteo","Swing con kettlebell","kettlebell",0,0,"Bisagra explosiva, los brazos solo guían."],
  ["g_pantorrilla","lower","isquios","Elevación de pantorrilla en máquina o step","máquina",0,0,"Pausa arriba, estira abajo."],
  ["g_abductor","lower","gluteo","Abducción en máquina","máquina",2,0,"Sentada, abre con control y regresa lento."],
  // core
  ["g_rueda","core","abdomen","Rueda abdominal","peso corporal",1,0,"Costillas abajo, no arquees la lumbar."],
  ["g_colgado","core","abdomen","Elevación de piernas colgado","peso corporal",0,0,"Sin balanceo, sube con el abdomen."],
  ["g_pallof","core","oblicuos","Press Pallof en polea","polea",0,0,"Que la polea no te gire."],
];
GYM_EJ.forEach(([id,b,sub,nom,eq,f,comp,cue])=>{ if(byId[id]) return; const e={id,b,sub,mov:sub==="cuadriceps"?"rodilla":sub==="gluteo"||sub==="isquios"?"bisagra":undefined,nom,eq,pat:"reps",tempo:null,lado:/búlgara|una pierna/i.test(nom),f,comp,cue,gym:1}; LIB.push(e); byId[id]=e; });
Object.assign(EQ_VERB,{barra:"Carga la barra",banco:"Acomoda el banco",polea:"Ve a la polea",kettlebell:"Toma la kettlebell","máquina":"Ve a la máquina"});
Object.assign(EQ_RANK,{barra:0.5,banco:0.6,kettlebell:0.7,polea:3.5,"máquina":3.6});
// familias de movimiento para no repetir dentro de un bloque
FZ_FAM.unshift([/press de banca/,"presspecho"],[/curl femoral/,"isquios"],[/rueda|colgado|pallof/,"core"],[/prensa|extension de cuadriceps/,"sentadilla"],[/abduccion/,"abduccion"],[/face pull/,"posterior"]);
Object.assign(FZ_L,{
  g_pecho_P:["g_banca","g_banca_incl"],g_hombro_P:["g_militar"],g_empuje_S:["g_banca_incl","g_fondos","u_press_hombro","u_arnold","u_flex_declinada"],
  g_triceps:["g_tri_polea","g_fondos","u_press_frances_piso"],g_deltoides:["g_lat_polea","u_lat_raise"],
  g_remo_P:["g_remo_barra","g_dominadas"],g_traccion_S:["g_jalon","g_remo_polea","g_remo_banco","g_dominadas"],g_biceps:["g_curl_barra","u_curl_martillo"],g_espalda_alta:["g_face_pull","u_reverse_fly"],
  g_rodilla_P:["g_sentadilla","g_frontal"],g_rodilla_S:["g_bulgara","g_prensa","g_goblet_kb","l_step_up","l_zancada_atras"],g_rodilla_A:["g_ext_cuad","g_pantorrilla","l_wall_sit"],
  g_bisagra_P:["g_peso_muerto","g_rumano_barra","g_hip_barra"],g_bisagra_S:["g_hip_barra","g_rumano_barra","g_swing_kb","l_rdl_1p"],g_isquios_A:["g_curl_fem","l_curl_desliz"],g_gluteo_A:["g_abductor","g_swing_kb","l_kickback","l_abduccion","l_monster_walk","l_frog_pump","l_curtsy_abd"],
  g_core:["g_rueda","g_colgado","g_pallof","c_plancha_iso","c_dead_bug","c_hollow","c_side_plank_iso","c_crunch_peso"],
});
["g_pecho_P","g_hombro_P","g_remo_P","g_rodilla_P","g_bisagra_P"].forEach(k=>FZ_L[k].forEach(i=>{ if(byId[i]) byId[i].comp=1; }));
const GYM_MAP={pecho_P:"g_pecho_P",hombro_P:"g_hombro_P",empuje_S:"g_empuje_S",triceps:"g_triceps",deltoides:"g_deltoides",remo_P:"g_remo_P",traccion_S:"g_traccion_S",biceps:"g_biceps",espalda_alta:"g_espalda_alta",
  rodilla_P:"g_rodilla_P",rodilla_S:"g_rodilla_S",rodilla_A:"g_rodilla_A",bisagra_P:"g_bisagra_P",bisagra_S:"g_bisagra_S",isquios_A:"g_isquios_A",gluteo_A:"g_gluteo_A",core_piso:"g_core",core_estab:"g_core"};
/* el material elegido se recuerda (bóveda cifrada) */
const gymMat=()=>(state&&state.cfg&&state.cfg.fMaterial)||LS.get("sf_fmat","estudio"), gymOn=()=>gymMat()==="gimnasio";
/* en gimnasio, cada lista del estudio se cambia por su versión con barra / poleas / máquinas */
(function(){
  const rp=fzRolPools;
  fzRolPools=function(key,modo){ const p=rp(key,modo); if(!gymOn()) return p; const o={}; Object.keys(p).forEach(r=>{ o[r]=p[r].map(g=>{ const k=g[0]==="@"?g.slice(1):null; return k&&GYM_MAP[k]?"@"+GYM_MAP[k]:g; }); }); return o; };
  const fc=fzCalentamiento;
  fzCalentamiento=function(modo){ const s=fc(modo); if(gymOn()&&byId.w_aprox&&!s.some(x=>x.ref==="w_aprox")) s.push(slot(byId.w_aprox)); return s; };   // en gimnasio: series de aproximación antes del primer básico
  const fs=fzScore;
  fzScore=function(e,rol,dif,ctx){ let s=fs(e,rol,dif,ctx); if(gymOn()&&rol==="P"){ if(e.eq==="barra") s+=3; else if(e.eq==="mancuernas"||e.eq==="banco") s+=1; } return s; };   // el principal en gimnasio es con barra
  const fp=fuerzaParams;
  fuerzaParams=function(c){ const m=gymMat()==="gimnasio"?"gimnasio":"estudio";
    return `<div class="field"><label class="lbl"><span class="eyebrow">Material</span></label><div class="seg"><button data-action="fz-mat" data-v="estudio" class="${m==="estudio"?"on":""}">Estudio · mancuernas, liga, cubo</button><button data-action="fz-mat" data-v="gimnasio" class="${m==="gimnasio"?"on":""}">Gimnasio · barra, rack, poleas, máquinas</button></div></div>`+fp(c); };
})();
document.addEventListener("click",ev=>{ const t=ev.target.closest&&ev.target.closest('[data-action="fz-mat"]'); if(!t) return; ev.stopPropagation(); state.cfg.fMaterial=t.dataset.v; try{ LS.set("sf_fmat",t.dataset.v); }catch(e){} render(); },true);
(function(){ const g2=generateFuerza2; generateFuerza2=function(cfg){ const r=g2(cfg); if(gymOn()){ r.material="gimnasio"; r.nombre=r.nombre.replace(/^Fuerza · /,"Fuerza gimnasio · "); } return r; }; })();
