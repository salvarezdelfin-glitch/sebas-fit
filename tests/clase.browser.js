/* Prueba en navegador del motor de clases: Fuerza v2, duración, calidad y música (usa boot.js) */
window.claseTest=async function(){
  await bootTest();
  const F=[]; const ok=(c,m)=>{ if(!c) F.push(m); }; const info={}; const $=s=>document.querySelector(s);
  // ---------- FUERZA v2 ----------
  const cfgF=(o)=>Object.assign({},state.cfg,{metodo:'fuerza',fModo:'full',objetivo:'media',fDuracion:55,fPorBloque:'auto',fFormato:'recto',tema:'clasica',calent:true,enfr:true},o||{});
  const rows=[]; let malos=[];
  for(const modo of ['full','torso','pierna','gluteoabs']) for(const nivel of ['ligera','media','pesada','muypesada']) for(const d of [30,45,55,65]) for(let k=0;k<2;k++){
    const r=generate(cfgF({fModo:modo,objetivo:nivel,fDuracion:d,descanso:OBJETIVOS[nivel].descanso})), est=estimateMinutes(r), work=r.sections.filter(s=>s.kind==='work');
    rows.push({d,est});
    if(!r.v2) malos.push('no v2'); if(work.length!==3) malos.push('bloques '+work.length);
    if(work.some(s=>s.slots.length<1||(d>=45&&s.slots.length<2))) malos.push(modo+nivel+d+' bloque corto '+work.map(s=>s.slots.length));
    if(work.some(s=>s.slots[0].rol!=='P')) malos.push('el primero no es principal');
    if(Math.abs(est-(d-3))>(d===30?13:7)) malos.push(modo+'/'+nivel+'/'+d+' duración '+est);
    const refs=work.flatMap(s=>s.slots.map(x=>x.ref)); if(new Set(refs).size!==refs.length) malos.push('ejercicio repetido');
    const fam=work.flatMap(s=>s.slots.filter(x=>x.rol!=='A').map(x=>fzFam(byId[x.ref]))); if(new Set(fam).size<fam.length-1) malos.push(modo+nivel+d+' familias repetidas '+fam);
    const P=work[0].slots[0]; const esp=((typeof FZ_DIF_ESTUDIO!=="undefined"&&FZ_DIF_ESTUDIO[nivel]&&!gymOn())?FZ_DIF_ESTUDIO[nivel]:FZ_DIF[nivel]).P;   /* en estudio, pesada = cerca del fallo, no 3–6 reps */ if(P.sets>esp.sets||P.sets<3||P.rep[0]!==esp.rep[0]) malos.push('prescripción del principal '+P.sets+'x'+P.rep+' vs '+esp.sets);
    const fin=r.sections.find(s=>s.kind==='cardioFin'); if(fin.slots.length<2||new Set(fin.slots.map(x=>x.ref)).size!==fin.slots.length) malos.push('finisher');
    const prep=r.sections.find(s=>s.kind==='prep'); if(!prep||prep.slots.length<3) malos.push('calentamiento');
  }
  ok(!malos.length,'Fuerza: '+malos.slice(0,6).join(' || '));
  info.fuerzaDur=[30,45,55,65].map(d=>{ const a=rows.filter(x=>x.d===d).map(x=>x.est); return d+':'+Math.min(...a)+'-'+Math.max(...a); }).join(' ');
  // cada dificultad usa otras reps y descansos; el número de ejercicios crece con la duración
  const mediaEj=d=>{ const a=[]; for(let i=0;i<6;i++){ const r=generate(cfgF({objetivo:'media',fDuracion:d,descanso:60})); a.push(r.sections.filter(s=>s.kind==='work').reduce((x,s)=>x+s.slots.length,0)); } return a.reduce((x,y)=>x+y,0)/a.length; };
  const e30=mediaEj(30), e65=mediaEj(65); ok(e65>e30+1.5,'más duración = más ejercicios ('+e30+' → '+e65+')');
  const r=generate(cfgF({objetivo:'pesada',descanso:80,fDuracion:55}));
  const rt=routineText(r); ok(/principal 4 × (6–8|8–10)/.test(rt)&&/descanso \d+ s/.test(rt)&&!/undefined|NaN/.test(rt),'texto de la clase'); ok(!/reps de activación/.test(rt),'calentamiento con cantidades propias');
  // planner
  state.routine=r; state.screen='planner'; render(); const tx=$('#app').textContent; ok(/Principal/.test(tx)&&/Accesorio|Secundario/.test(tx),'el planner muestra los roles'); ok(!/undefined|NaN/.test(tx),'planner sin undefined');
  // cambiar y añadir conservan el rol
  const S=r.sections.find(s=>s.kind==='work'), s0=S.slots[1], rolAntes=s0.rol, repAntes=JSON.stringify(s0.rep); swapSlot(S.id,s0.uid); ok(S.slots[1].rol===rolAntes&&JSON.stringify(S.slots[1].rep)===repAntes,'cambiar un ejercicio conserva rol y series');
  const n0=S.slots.length; const nuevo=fuerzaPool('push')[0]; addPicked(S.id,nuevo.id); ok(S.slots.length===n0+1&&S.slots[n0].rol==='A'&&S.slots[n0].sets>=2,'añadir queda como accesorio');
  // vista Instructor
  state.routine=generate(cfgF({objetivo:'pesada',descanso:80,fDuracion:55})); state.screen='planner'; render(); launchInstructor(); ok(!!state.iv&&state.iv.metodo==='fuerza','lanza Instructor');
  const rr=state.routine; let guard=0, visited=0, errInst=null;
  try{ while(state.iv&&state.iv.i<state.iv.steps.length-1&&guard++<60){ const st=state.iv.steps[state.iv.i]; const html=viewInstructor(); if(/undefined|NaN/.test(html)) errInst='undefined en paso '+state.iv.i;
      if(st.kind==='work'){ const sets=fSlot(st.slot,rr).sets; ok(state.iv.descanso===fSlot(st.slot,rr).rest,'descanso del paso '+state.iv.i+': '+state.iv.descanso+' vs '+fSlot(st.slot,rr).rest); ok(new RegExp('Serie 1/'+sets).test(html),'serie 1/'+sets); }
      visited++; ivGoto(1); fClearTimer(); } }catch(e){ errInst=String(e&&e.stack||e).slice(0,200); }
  ok(!errInst,'Instructor Fuerza: '+errInst); info.pasosInstructor=visited; ivExit();
  // ---------- los dos estilos viejos siguen abriendo ----------
  const vieja=JSON.parse(JSON.stringify(generate(cfgF({objetivo:'media'})))); delete vieja.v2; vieja.sections.forEach(S=>S.slots.forEach(s=>{ delete s.rol; delete s.sets; delete s.rep; delete s.rest; }));
  state.routine=vieja; state.screen='planner'; render(); ok(/series/.test($('#app').textContent)&&!/undefined|NaN/.test($('#app').textContent),'una clase guardada antes sigue abriendo'); ok(/3 × 10–12|3 × 8–10/.test(routineText(vieja)),'y usa su prescripción general');
  // ---------- SCULPT: llega a la duración pedida ----------
  const durS=[]; let malS=[];
  for(const modo of ['full','upper','pierna','core']) for(const nivel of ['ligera','media','pesada','muypesada']) for(const d of [30,45,60]) for(let k=0;k<3;k++){
    const r=generate(Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo,nivel,duracion:d,base:8,calent:false,enfr:true})), est=estimateMinutes(r);
    durS.push({d,est}); if(Math.abs(est-(d-5))>(modo==='core'?(d===60?23:9):d===30?5:4)) malS.push(modo+'/'+nivel+'/'+d+' → '+est);
    const work=r.sections.filter(S=>S.kind==='work'); if(work.some(S=>S.slots.length<3)) malS.push(modo+nivel+d+' bloque de <3 pasos');
    if(!r.sections.some(S=>S.bk==='reto')) malS.push('sin reto'); if(d>=45&&!r.sections.some(S=>S.bk==='cierre')) malS.push('sin cierre');
    if(/undefined|NaN/.test(routineText(r))) malS.push('texto con undefined');
  }
  ok(!malS.length,'Sculpt duración: '+malS.slice(0,6).join(' || ')); info.sculptDur=[30,45,60].map(d=>{ const a=durS.filter(x=>x.d===d).map(x=>x.est); return d+':'+Math.min(...a)+'-'+Math.max(...a); }).join(' ');
  // ---------- CALIDAD ----------
  const prom=(f,n)=>{ let a=0; for(let i=0;i<n;i++) a+=f(); return a/n; };
  { const bh=bumpHistoria; bumpHistoria=()=>{}; const cs=()=>Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:'full',nivel:'media',duracion:45,base:8,calent:false,enfr:true}); const med=a=>{ a=a.slice().sort((x,y)=>x-y); return a[Math.floor(a.length/2)]; }; let ganó=0, sum=0; for(let i=0;i<20;i++){ const c0=[...Array(10)].map(()=>claseCalidad(_generate(cs())).score), g=claseCalidad(generate(cs())).score; sum+=g; if(g>=med(c0)) ganó++; } bumpHistoria=bh; ok(ganó>=12,'Sculpt: generate() elige una clase por encima de la mediana ('+ganó+'/20)'); info.sculptMediana=ganó+'/20 · calidad media '+Math.round(sum/20); ok(sum/20>=68&&sum/20<=95,'calidad media de Sculpt entre 68 y 95 (calificador estricto) ('+Math.round(sum/20)+')'); }
  { const bh=bumpHistoria; bumpHistoria=()=>{}; const med=a=>{ a=a.slice().sort((x,y)=>x-y); return a[Math.floor(a.length/2)]; }; let ganó=0; for(let i=0;i<20;i++){ const c0=[...Array(10)].map(()=>claseCalidad(_generate(cfgF({objetivo:'pesada',descanso:80}))).score), g=claseCalidad(generate(cfgF({objetivo:'pesada',descanso:80}))).score; if(g>=med(c0)) ganó++; } bumpHistoria=bh; ok(ganó>=15,'Fuerza: generate() elige una clase por encima de la mediana ('+ganó+'/20)'); info.fuerzaMediana=ganó+'/20'; }
  state.routine=generate(Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:'full',nivel:'media',duracion:45,base:8,calent:false,enfr:true})); state.screen='planner'; render();
  ok(/Calidad de la clase/.test($('#app').textContent)&&!!$('.cal-score'),'el planner muestra la calidad'); ok(!/undefined|NaN/.test($('#app').textContent),'planner sin undefined');
  // ---------- GUION Y MÚSICA ----------
  { let malM=[]; const difs=[];
    const cfgs=[Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:'full',nivel:'media',duracion:45,base:8,calent:false,enfr:true}),
      Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:'pierna',nivel:'pesada',duracion:60,base:8,calent:false,enfr:true}),
      cfgF({objetivo:'media',fDuracion:55}),cfgF({objetivo:'pesada',fDuracion:45,descanso:80})];
    for(const c of cfgs) for(let k=0;k<8;k++){
      const r=generate(c); r.musica=null; const m=musAsegurar(r), G=claseGuion(r), C=musCola(r), ids=C.q.map(x=>x.t.id);
      difs.push(C.total-G.total); if(Math.abs(C.total-G.total)>200) malM.push((r.metodo)+' música '+claseHora(C.total)+' vs clase '+claseHora(G.total));
      if(new Set(ids).size!==ids.length) malM.push('canción repetida'); if(C.q.some(x=>!(x.t.dur>0))) malM.push('canción sin duración');
      if(Math.abs(G.total-estimateMinutes(r)*60)>130) malM.push('guion '+claseHora(G.total)+' ≠ estimado '+estimateMinutes(r));
      let fin=0; const desvios=m.bloques.map((b,bi)=>{ fin+=b.tracks.reduce((a,t)=>a+t.dur,0); return Math.abs(fin-G.bloques[bi].t1); }); if(desvios.filter(d=>d<=140).length<desvios.length*0.6) malM.push('los bloques no calzan con las canciones '+desvios.map(Math.round));
      const pasos=G.bloques.flatMap(b=>b.pasos); if(pasos.some((p,i)=>i&&p.t0+0.01<pasos[i-1].t0)||Math.abs(pasos[pasos.length-1].t1-G.total)>1) malM.push('tiempos de los pasos');
      const cierre=r.sections.findIndex(S=>S.bk==='cierre'); if(cierre>=0&&!m.bloques[cierre].tracks.every(t=>t.tag==='c'||t.usr)) malM.push('cierre sin música de relajación');
      if(/undefined|NaN/.test(musLineaHtml(r)+musTexto(r))) malM.push('guion con undefined');
    }
    ok(!malM.length,'Música/guion: '+malM.slice(0,5).join(' || ')); info.musicaDif=Math.round(difs.reduce((a,b)=>a+Math.abs(b),0)/difs.length)+' s de diferencia media';
    // pantalla Playlists
    state.routine=generate(cfgs[0]); state.screen='playlists'; render(); ok(/Guion minuto a minuto/.test($('#app').textContent)&&!/undefined|NaN/.test($('#app').textContent),'pantalla Playlists con guion');
    // Instructor con música (Sculpt)
    state.screen='planner'; render(); launchInstructor(); const iv=state.iv; ok(!!$('#iv-music')&&/Empezar música/.test($('#iv-music').textContent),'Instructor ofrece empezar la música');
    document.querySelector('[data-action="mu-iv-go"]').click(); ok(!!iv.mt0&&/Ahora|🎧/.test($('#iv-music').textContent),'música en marcha');
    const C=musCola(state.routine), seg=C.q[1]; iv.mt0=Date.now()-(seg.t0+10)*1000; iv.mk=-1; iv.running=false; ivMusicTick(); ok(iv.mk===1&&$('#iv-music').textContent.indexOf(seg.t.title)>=0,'sabe qué canción suena por el tiempo');
    if(seg.t.bpm) ok(iv.bpm===Math.round(seg.t.bpm),'el metrónomo toma el BPM de la canción ('+iv.bpm+' vs '+seg.t.bpm+')');
    document.querySelector('[data-action="mu-iv-sig"]').click(); ok(iv.mk===2||C.q.length<3,'siguiente canción'); document.querySelector('[data-action="mu-iv-ant"]').click(); ok(iv.mk===1||iv.mk===2||iv.mk===-1,'canción anterior');
    document.querySelector('[data-action="mu-iv-sync"]').click(); ok(iv.bpmSync===false,'se puede apagar BPM = canción');
    iv.elapsed=ivPlanDelta().plan+120; ivMusicTick(); ok(/atrasada/.test($('#iv-music').textContent),'avisa cuando vas atrasada contra el plan');
    ivExit();
    // Fuerza también lleva música
    state.routine=generate(cfgF({objetivo:'media',fDuracion:55})); state.screen='planner'; render(); launchInstructor(); ok(!!$('#iv-music'),'Instructor de Fuerza con música'); ivExit();
    // aprende tu ritmo al terminar
    delete Vault.data.sf.ritmo; for(let i=0;i<3;i++){ state.routine=generate(cfgs[0]); state.screen='planner'; render(); launchInstructor(); const raw=state.routine.sections.reduce((a,S)=>a+sectionSeconds(S,state.routine),0); state.iv.i=state.iv.steps.length-1; state.iv.finT=Math.round(raw*1.2); state.iv.elapsed=Math.round(raw*1.2); ivExit(); }
    const rf=Vault.data.sf.ritmo; ok(rf&&rf.n===3&&rf.f>1.12&&rf.f<1.3,'aprende tu ritmo (factor '+(rf&&rf.f.toFixed(2))+')'); info.ritmo=rf&&rf.f.toFixed(2);
    const e1=estimateMinutes(state.routine); delete Vault.data.sf.ritmo; const e0=estimateMinutes(state.routine); ok(e1>e0,'con tu ritmo la estimación crece ('+e0+' → '+e1+')');
  }
  // ---------- APOYO: carga sugerida y opciones fácil / difícil ----------
  { const r=generate(Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:'full',nivel:'pesada',duracion:45,base:8,calent:false,enfr:true}));
    const conMan=r.sections.filter(S=>S.kind==='work'&&S.slots.some(s=>s.eq==='mancuernas')); ok(conMan.length>=2&&conMan.every(S=>/mancuernas \d/.test(S.carga||'')),'carga sugerida por bloque ('+conMan.map(S=>S.carga).join(' | ')+')');
    ok(/Carga sugerida: mancuernas/.test(routineText(r)),'la carga va en el texto exportado');
    let malO=[]; for(let i=0;i<30;i++){ const x=generate(i%2?cfgF({objetivo:'pesada',descanso:80}):Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:['full','upper','pierna','core'][i%4],nivel:'media',duracion:45,base:8,calent:false,enfr:true}));
      x.sections.forEach(S=>S.slots.forEach(s=>{ const o=claseOpc(resolve(s)); if(o&&(!o.f||!o.d||/undefined/.test(o.f+o.d))) malO.push(S.nom); })); }
    ok(!malO.length,'opciones fácil/difícil completas '+malO.slice(0,3)); state.routine=r; state.screen='planner'; render(); ok(/Carga sugerida/.test($('#app').textContent)&&!!$('.cue.opc'),'el planner muestra carga y opciones');
    launchInstructor(); for(let q=0;q<4&&!$('.iv-opc');q++) ivGoto(1); ok(!!$('.iv-opc'),'el Instructor muestra fácil / difícil'); ok(/kg/.test($('.iv').textContent),'y la carga'); ivExit(); }
  // ---------- BISERIES ----------
  { const cfgB=o=>cfgF(Object.assign({fFormato:'biseries'},o||{})); let malB=[]; const rowsB=[];
    for(const modo of ['full','torso','pierna','gluteoabs']) for(const nivel of ['ligera','media','pesada','muypesada']) for(const d of [45,55,65]) for(let k=0;k<2;k++){
      const r=generate(cfgB({fModo:modo,objetivo:nivel,fDuracion:d,descanso:OBJETIVOS[nivel].descanso})), est=estimateMinutes(r), work=r.sections.filter(S=>S.kind==='work'); rowsB.push({d,est});
      if(r.formato!=='biseries') malB.push('formato'); if(Math.abs(est-(d-3))>8) malB.push(modo+'/'+nivel+'/'+d+' duración '+est);
      work.forEach(S=>{ const ids={}; S.slots.forEach((s,i)=>{ if(s.par){ (ids[s.par]=ids[s.par]||[]).push(i); } });
        Object.entries(ids).forEach(([id,ix])=>{ if(ix.length!==2||ix[1]!==ix[0]+1) malB.push('biserie mal formada '+ix); else { const a=S.slots[ix[0]], b=S.slots[ix[1]]; if(a.rest!==b.rest||a.sets!==b.sets) malB.push('biserie con series/descanso distintos'); if(a.rol==='P') malB.push('el principal no debe ir en biserie'); } });
        if(S.slots[0].par) malB.push('el bloque no empieza con el principal'); });
      const nSlots=work.reduce((a,S)=>a+S.slots.length,0), steps=buildSteps(r).filter(s=>s.kind==='work'), pares=steps.filter(s=>s.pair).length; if(steps.length+pares!==nSlots) malB.push('pasos del Instructor '+steps.length+'+'+pares+' vs '+nSlots);
      if(/undefined|NaN/.test(routineText(r))) malB.push('texto con undefined');
    }
    ok(!malB.length,'Biseries: '+malB.slice(0,5).join(' || '));
    const prom=(f,n)=>{ let a=0; for(let i=0;i<n;i++) a+=f(); return a/n; }, nEj=r=>r.sections.filter(S=>S.kind==='work').reduce((a,S)=>a+S.slots.length,0);
    const recto=prom(()=>nEj(generate(cfgF({objetivo:'pesada',descanso:80,fDuracion:55}))),10), bis=prom(()=>nEj(generate(cfgB({objetivo:'pesada',descanso:80,fDuracion:55}))),10);
    ok(bis>=recto+1.5,'las biseries meten más ejercicios en el mismo tiempo ('+recto.toFixed(1)+' → '+bis.toFixed(1)+')'); info.biseries=recto.toFixed(1)+' → '+bis.toFixed(1)+' ejercicios';
    // pantallas
    let rb=generate(cfgB({objetivo:'media',fDuracion:55})); for(let t=0;t<5&&!rb.sections.some(S=>S.slots.some(s=>s.par));t++) rb=generate(cfgB({objetivo:'media',fDuracion:55})); ok(rb.sections.some(S=>S.slots.some(s=>s.par)),'se generan biseries');
    state.routine=rb; state.screen='planner'; render(); ok(/\d\dA/.test($('#app').textContent)&&/\d\dB/.test($('#app').textContent)&&/Biserie/.test($('#app').textContent),'planner con 1A / 1B y chip Biserie'); ok(/\d+A /.test(routineText(rb)),'el texto exporta A y B');
    launchInstructor(); let vistoPar=false, errI=null, g2=0; try{ while(state.iv.i<state.iv.steps.length-1&&g2++<60){ const st=state.iv.steps[state.iv.i], h=viewInstructor(); if(/undefined|NaN/.test(h)) errI='undefined paso '+state.iv.i; if(st.pair){ vistoPar=true; if(!/iv-prow/.test(h)||(h.match(/iv-prow/g)||[]).length!==2) errI='sin ejercicio B'; ok(new RegExp('Serie 1/'+fSlot(st.slot,rb).sets).test(h),'serie de la biserie'); } ivPlanDelta(); ivGoto(1); fClearTimer(); } }catch(e){ errI=String(e&&e.stack||e).slice(0,160); }
    ok(vistoPar&&!errI,'Instructor con biseries: '+errI); ivExit();
    // editar: quitar un ejercicio de la biserie no deja una biserie rota
    const Sx=rb.sections.find(S=>S.kind==='work'&&S.slots.some(s=>s.par)), px=Sx.slots.find(s=>s.par); delSlot(Sx.id,px.uid); ok(!Sx.slots.some(s=>s.par===px.par),'al quitar un ejercicio, el otro deja de ser biserie');
    const Sy=rb.sections.find(S=>S.kind==='work'&&S.slots.some(s=>s.par)); if(Sy){ const p1=Sy.slots.find(s=>s.par), idx=Sy.slots.indexOf(p1); moveSlot(Sy.id,p1.uid,-1); const rotos=Sy.slots.some((s,i)=>s.par&&!((Sy.slots[i-1]&&Sy.slots[i-1].par===s.par)||(Sy.slots[i+1]&&Sy.slots[i+1].par===s.par))); ok(!rotos,'mover un ejercicio no deja biseries rotas'); }
    // UI de Inicio
    state.cfg.metodo='fuerza'; state.screen='inicio'; render(); ok(!!$('[data-action="set-fformato"][data-v="biseries"]'),'selector de formato en Inicio'); $('[data-action="set-fformato"][data-v="recto"]').click(); ok(state.cfg.fFormato==='recto','cambia a series rectas'); $('[data-action="set-fformato"][data-v="biseries"]').click(); }
  // ---------- VARIEDAD: que las clases seguidas se sientan distintas ----------
  { state.historia.sigs=[]; state.historia.uso={}; state.historia.temas=[]; state.historia.huellas=[]; state.historia.fins=[];
    const cs=()=>Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:'full',nivel:'media',duracion:45,base:8,calent:false,enfr:true,tema:'auto'});
    const L=[]; for(let i=0;i<24;i++) L.push(generate(cs()));
    const temas=L.map(r=>r.tema), ordenes=L.map(r=>r.sections.filter(S=>S.kind==='work').map(S=>S.bk).join('>')), cierres=L.map(r=>r.sections.find(S=>S.bk==='cierre').slots.map(s=>s.ref).join(','));
    const holds=L.map(r=>r.sections.flatMap(S=>S.slots).filter(s=>s.q&&s.q.t==='hold').map(s=>s.q.s).join('/')), pul=L.map(r=>r.sections.flatMap(S=>S.slots).filter(s=>s.q&&s.q.t==='pulsos').map(s=>s.q.n).join('/'));
    let seguidos=0; for(let i=1;i<L.length;i++) if(temas[i]===temas[i-1]) seguidos++;
    info.variedad={temas:new Set(temas).size,ordenes:new Set(ordenes).size,cierres:new Set(cierres).size,holds:new Set(holds).size,pulsos:new Set(pul).size,seguidos};
    ok(new Set(temas).size>=6,'usa al menos 6 temas en 24 clases ('+new Set(temas).size+')'); ok(seguidos<=2,'casi nunca repite el tema seguido ('+seguidos+')'); ok(ordenes.every(o=>o.split('>')[1]==='leg'),'la pierna (bloque pesado) siempre va en el bloque 2'); ok(new Set(cierres).size>=3,'cambia el cierre ('+new Set(cierres).size+')'); ok(new Set(holds).size>=10,'cambian los tiempos de los holds ('+new Set(holds).size+')');
    // cada tema deja una marca real
    const por=id=>{ const r=generate(Object.assign(cs(),{tema:id})); return r; };
    const hMed=r=>{ const a=r.sections.flatMap(S=>S.slots).filter(s=>s.q&&s.q.t==='hold'&&!s.q.fijo&&byId[s.ref].b==='st'&&!/cierre/.test(byId[s.ref].blk||'')).map(s=>s.q.s); return a.reduce((x,y)=>x+y,0)/Math.max(1,a.length); };
    const pMed=r=>{ const a=r.sections.flatMap(S=>S.slots).filter(s=>s.q&&s.q.t==='pulsos').map(s=>s.q.n); return a.reduce((x,y)=>x+y,0)/Math.max(1,a.length); };
    const rMed=r=>{ const a=r.sections.flatMap(S=>S.slots).filter(s=>s.q&&s.q.t==='reps'&&!s.q.por).map(s=>s.q.n); return a.reduce((x,y)=>x+y,0)/Math.max(1,a.length); };
    const prom=(f,n)=>{ let a=0; for(let i=0;i<n;i++) a+=f(); return a/n; };
    const hI=prom(()=>hMed(por('isometria')),6), hP=prom(()=>hMed(por('pulsos')),6); ok(hI>hP+10,'isométrica tiene holds más largos que pulsos ('+hI.toFixed(0)+' vs '+hP.toFixed(0)+')');
    const pP=prom(()=>pMed(por('pulsos')),6), pI=prom(()=>pMed(por('isometria')),6); ok(pP>pI+8,'quema de pulsos tiene más pulsos ('+pP.toFixed(0)+' vs '+pI.toFixed(0)+')');
    const rT=prom(()=>rMed(por('tempo')),6), rC=prom(()=>rMed(por('clasica')),6); ok(rT<rC-2,'tempo lento baja las repeticiones ('+rT.toFixed(1)+' vs '+rC.toFixed(1)+')');
    const esc1=por('escalera'); const bl=esc1.sections.find(S=>S.bk==='up'); const nn=bl.slots.filter(s=>s.q.t==='reps'&&!s.q.por&&!s.q.fijo).map(s=>s.q.n); ok(nn.length<2||nn[0]>nn[nn.length-1],'escalera baja la cuenta en el bloque ('+nn+')');
    const pir=por('piramide'); const hs=pir.sections.find(S=>S.bk==='leg').slots.filter(s=>s.q.t==='hold'&&!s.q.fijo).map(s=>s.q.s); ok(hs.length<2||hs[0]<hs[hs.length-1],'pirámide sube los holds ('+hs+')');
    const fg=por('foco_glu'); ok(fg.sections.find(S=>S.bk==='glu').slots.length>=6,'enfoque glúteo tiene más glúteo ('+fg.sections.find(S=>S.bk==='glu').slots.length+')');
    const fb=por('foco_brazos'); ok(fb.sections.find(S=>S.bk==='up').slots.length>=9,'enfoque brazos tiene más superior ('+fb.sections.find(S=>S.bk==='up').slots.length+')');
    const fp=por('foco_pierna'); ok(fp.sections.find(S=>S.bk==='leg').slots.length>=7,'enfoque pierna lleva todas las capas');
    // duración y calidad con cualquier tema
    let malT=[]; for(const t of TEMAS_SCULPT) for(const d of [30,45,60]) for(let k=0;k<3;k++){ const r=generate(Object.assign(cs(),{tema:t.id,duracion:d})), est=estimateMinutes(r); if(Math.abs(est-(d-5))>(d===30?(t.foco?14:8):5)) malT.push(t.id+'/'+d+' → '+est); if(r.tema!==t.id) malT.push('tema no guardado '+t.id); if(/undefined|NaN/.test(routineText(r))) malT.push(t.id+' texto con undefined'); }
    ok(!malT.length,'Sculpt con cada tema: '+malT.slice(0,6).join(' || '));
    // FUERZA
    state.historia.temas=[]; const LF=[]; for(let i=0;i<18;i++) LF.push(generate(cfgF({objetivo:'pesada',descanso:80,fFormato:'biseries',tema:'auto'})));
    const tF=LF.map(r=>r.tema), fins=LF.map(r=>r.sections.find(S=>S.kind==='cardioFin').formato); let segF=0; for(let i=1;i<LF.length;i++) if(tF[i]===tF[i-1]) segF++;
    info.variedadFuerza={temas:new Set(tF).size,finishers:new Set(fins).size,seguidos:segF}; ok(new Set(tF).size>=3,'Fuerza usa varios temas ('+new Set(tF).size+')'); ok(new Set(fins).size>=3,'Fuerza cambia la forma del finisher ('+new Set(fins).size+')'); ok(segF<=2,'Fuerza no repite tema seguido');
    let malF=[]; for(const t of TEMAS_FUERZA) for(const d of [45,55,65]) for(let k=0;k<2;k++){ const r=generate(cfgF({objetivo:'pesada',descanso:80,fFormato:'biseries',tema:t.id,fDuracion:d})), est=estimateMinutes(r); if(Math.abs(est-(d-3))>9) malF.push(t.id+'/'+d+' → '+est); if(r.tema!==t.id) malF.push('tema'); if(/undefined|NaN/.test(routineText(r))) malF.push(t.id+' texto');
      const P=r.sections.find(S=>S.kind==='work').slots[0];
      if(t.id==='piramide'&&!(P.pir&&P.pir.split(' · ').length===P.sets)) malF.push('pirámide sin pir/sets '+P.pir+' '+P.sets); if(t.id==='tempo'&&P.tempo!=='4-1-1') malF.push('tempo sin 4-1-1'); if(t.id==='cluster'&&!(P.sets>=4&&P.rep[0]===5)) malF.push('cluster '+P.sets+'x'+P.rep);
      const st=buildSteps(r).filter(s=>s.kind==='cardioFin'), fin=r.sections.find(S=>S.kind==='cardioFin'); if(st.length!==fin.slots.length*fin.protocolo.rondas) malF.push('rondas del finisher '+st.length+' vs '+fin.slots.length*fin.protocolo.rondas); }
    ok(!malF.length,'Fuerza con cada tema: '+malF.slice(0,6).join(' || '));
    // la pirámide se ve en la rutina y en el Instructor
    const rp=generate(cfgF({objetivo:'pesada',descanso:80,fFormato:'recto',tema:'piramide'})); state.routine=rp; state.screen='planner'; render(); ok(/\d+ · \d+ · \d+/.test($('#app').textContent),'la pirámide se muestra en la rutina'); ok(/🎯 Pirámide/.test($('#app').textContent),'chip del tema en la rutina');
    launchInstructor(); let rondaOk=false, g3=0; while(state.iv.i<state.iv.steps.length-1&&g3++<80){ const h=viewInstructor(); if(state.iv.steps[state.iv.i].kind==='cardioFin'&&/Ronda \d\/\d/.test(h)) rondaOk=true; ivPlanDelta(); ivGoto(1); fClearTimer(); } ok(rondaOk,'el Instructor cuenta las rondas del finisher'); ivExit();
    // selector en Inicio
    state.cfg.metodo='sculpt'; state.screen='inicio'; render(); ok(!!$('[data-action="set-tema"][data-v="escalera"]'),'selector de tema en Inicio'); $('[data-action="set-tema"][data-v="escalera"]').click(); ok(state.cfg.tema==='escalera','fija el tema'); $('[data-action="set-tema"][data-v="auto"]').click();
  }
  return {fallas:F,info,errs:__errs};
};
