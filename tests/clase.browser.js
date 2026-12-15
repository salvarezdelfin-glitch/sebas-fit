/* Prueba en navegador del motor de clases: Fuerza v2, duración, calidad y música (usa boot.js) */
window.claseTest=async function(){
  await bootTest();
  const F=[]; const ok=(c,m)=>{ if(!c) F.push(m); }; const info={}; const $=s=>document.querySelector(s);
  // ---------- FUERZA v2 ----------
  const cfgF=(o)=>Object.assign({},state.cfg,{metodo:'fuerza',fModo:'full',objetivo:'media',fDuracion:55,fPorBloque:'auto',fFormato:'recto',tema:'clasica',calent:true,enfr:true},o||{});
  /* bloques, series, orden y duración del formato se prueban en formato.browser.js */
  const r=generate(cfgF({objetivo:'pesada',descanso:80,fDuracion:55}));
  const rt=routineText(r); ok(/8 · 10 · 12 · 8/.test(rt)&&/descanso \d+ s/.test(rt)&&!/undefined|NaN/.test(rt),'texto de la clase'); ok(!/reps de activación/.test(rt),'calentamiento con cantidades propias');
  // planner
  state.routine=r; state.screen='planner'; render(); const tx=$('#app').textContent; ok(/Principal/.test(tx)&&/Accesorio|Secundario/.test(tx),'el planner muestra los roles'); ok(!/undefined|NaN/.test(tx),'planner sin undefined');
  // cambiar y añadir conservan el rol
  const S=r.sections.find(s=>s.kind==='work'), s0=S.slots[1], rolAntes=s0.rol, repAntes=JSON.stringify(s0.rep); swapSlot(S.id,s0.uid); ok(S.slots[1].rol===rolAntes&&JSON.stringify(S.slots[1].rep)===repAntes,'cambiar un ejercicio conserva rol y series');
  const n0=S.slots.length; const nuevo=fuerzaPool('push')[0]; addPicked(S.id,nuevo.id); ok(S.slots.length===n0+1&&S.slots[n0].sets===4&&S.slots[n0].pir==='8 · 10 · 12 · 8','añadir lleva tu cuenta');
  // vista Instructor
  state.routine=generate(cfgF({objetivo:'pesada',descanso:80,fDuracion:55})); state.screen='planner'; render(); launchInstructor(); ok(!!state.iv&&state.iv.metodo==='fuerza','lanza Instructor');
  const rr=state.routine; let guard=0, visited=0, errInst=null;
  try{ while(state.iv&&state.iv.i<state.iv.steps.length-1&&guard++<60){ const st=state.iv.steps[state.iv.i]; const html=viewInstructor(); if(/undefined|NaN/.test(html)) errInst='undefined en paso '+state.iv.i;
      if(st.kind==='work'){ const sets=fSlot(st.slot,rr).sets; ok(state.iv.descanso===fSlot(st.slot,rr).rest,'descanso del paso '+state.iv.i+': '+state.iv.descanso+' vs '+fSlot(st.slot,rr).rest); ok(new RegExp('Serie 1/'+sets).test(html),'serie 1/'+sets); }
      visited++; ivGoto(1); fClearTimer(); } }catch(e){ errInst=String(e&&e.stack||e).slice(0,200); }
  ok(!errInst,'Instructor Fuerza: '+errInst); info.pasosInstructor=visited; ivExit();
  // ---------- los dos estilos viejos siguen abriendo ----------
  const vieja=JSON.parse(JSON.stringify(generate(cfgF({objetivo:'media'})))); delete vieja.v2; delete vieja.fmt; delete vieja.formato; vieja.series=3; vieja.rango='10–12'; vieja.sections.forEach(S=>S.slots.forEach(s=>{ delete s.rol; delete s.sets; delete s.rep; delete s.rest; delete s.pir; delete s.par; }));
  state.routine=vieja; state.screen='planner'; render(); ok(/series/.test($('#app').textContent)&&!/undefined|NaN/.test($('#app').textContent),'una clase guardada antes sigue abriendo'); ok(/3 × 10–12|3 × 8–10/.test(routineText(vieja)),'y usa su prescripción general');
  // ---------- SCULPT: llega a la duración pedida ----------
  state.routine=generate(Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:'full',nivel:'media',duracion:45,base:8,calent:false,enfr:true})); state.screen='planner'; render();
  ok(/Calidad de la clase/.test($('#app').textContent)&&!!$('.cal-score'),'el planner muestra la calidad'); ok(!/undefined|NaN/.test($('#app').textContent),'planner sin undefined');
  // ---------- GUION Y MÚSICA ----------
  { let malM=[]; const difs=[];
    const cfgs=[Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:'full',nivel:'media',duracion:45,base:8,calent:false,enfr:true}),
      Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:'pierna',nivel:'pesada',duracion:60,base:8,calent:false,enfr:true}),
      cfgF({objetivo:'media',fDuracion:55}),cfgF({objetivo:'pesada',fDuracion:45,descanso:80})];
    for(const c of cfgs) for(let k=0;k<8;k++){
      const r=generate(c); r.musica=null; const m=musAsegurar(r), G=claseGuion(r), C=musCola(r), ids=C.q.map(x=>x.t.id);
      difs.push(C.total-G.total); if((C.total-G.total>300||G.total-C.total>200)) malM.push((r.metodo)+' música '+claseHora(C.total)+' vs clase '+claseHora(G.total));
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
    const conMan=r.sections.filter(S=>S.kind==='work'&&S.slots.some(s=>s.eq==='mancuernas')); ok(conMan.length>=1&&conMan.every(S=>/mancuernas \d/.test(S.carga||'')),'carga sugerida por bloque ('+conMan.map(S=>S.carga).join(' | ')+')');
    ok(/Carga sugerida: mancuernas/.test(routineText(r)),'la carga va en el texto exportado');
    let malO=[]; for(let i=0;i<30;i++){ const x=generate(i%2?cfgF({objetivo:'pesada',descanso:80}):Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:['full','upper','pierna','core'][i%4],nivel:'media',duracion:45,base:8,calent:false,enfr:true}));
      x.sections.forEach(S=>S.slots.forEach(s=>{ const o=claseOpc(resolve(s)); if(o&&(!o.f||!o.d||/undefined/.test(o.f+o.d))) malO.push(S.nom); })); }
    ok(!malO.length,'opciones fácil/difícil completas '+malO.slice(0,3)); state.routine=r; state.screen='planner'; render(); ok(/Carga sugerida/.test($('#app').textContent)&&!!$('.cue.opc'),'el planner muestra carga y opciones');
    launchInstructor(); for(let q=0;q<4&&!$('.iv-opc');q++) ivGoto(1); ok(!!$('.iv-opc'),'el Instructor muestra fácil / difícil'); ok(/kg/.test($('.iv').textContent),'y la carga'); ivExit(); }
  // ---------- BISERIES ----------
  { const cfgB=o=>cfgF(Object.assign({fFormato:'biseries'},o||{})); let malB=[]; const rowsB=[];
    for(const modo of ['full','torso','pierna','gluteoabs']) for(const nivel of ['media','pesada']) for(const d of [45,55,60]) for(let k=0;k<2;k++){
      const r=generate(cfgB({fModo:modo,objetivo:nivel,fDuracion:d,descanso:OBJETIVOS[nivel].descanso})), est=estimateMinutes(r), work=r.sections.filter(S=>S.kind==='work'); rowsB.push({d,est});
      if(r.formato!=='biseries') malB.push('formato'); if(est>d) malB.push(modo+'/'+nivel+'/'+d+' duración '+est);
      work.forEach(S=>{ const ids={}; S.slots.forEach((s,i)=>{ if(s.par){ (ids[s.par]=ids[s.par]||[]).push(i); } });
        Object.entries(ids).forEach(([id,ix])=>{ if(ix.length!==2||ix[1]!==ix[0]+1) malB.push('biserie mal formada '+ix); else { const a=S.slots[ix[0]], b=S.slots[ix[1]]; if(a.rest!==b.rest||a.sets!==b.sets) malB.push('biserie con series/descanso distintos'); } });
      });
      const nSlots=work.reduce((a,S)=>a+S.slots.length,0), steps=buildSteps(r).filter(s=>s.kind==='work'), pares=steps.filter(s=>s.pair).length; if(steps.length+pares!==nSlots) malB.push('pasos del Instructor '+steps.length+'+'+pares+' vs '+nSlots);
      if(/undefined|NaN/.test(routineText(r))) malB.push('texto con undefined');
    }
    ok(!malB.length,'Biseries: '+malB.slice(0,5).join(' || '));
    // pantallas
    let rb=generate(cfgB({objetivo:'media',fDuracion:55})); for(let t=0;t<5&&!rb.sections.some(S=>S.slots.some(s=>s.par));t++) rb=generate(cfgB({objetivo:'media',fDuracion:55})); ok(rb.sections.some(S=>S.slots.some(s=>s.par)),'se generan biseries');
    state.routine=rb; state.screen='planner'; render(); ok(/\d\dA/.test($('#app').textContent)&&/\d\dB/.test($('#app').textContent)&&/Biserie/.test($('#app').textContent),'planner con 1A / 1B y chip Biserie'); ok(/\d+A /.test(routineText(rb)),'el texto exporta A y B');
    launchInstructor(); let vistoPar=false, errI=null, g2=0; try{ while(state.iv.i<state.iv.steps.length-1&&g2++<60){ const st=state.iv.steps[state.iv.i], h=viewInstructor(); if(/undefined|NaN/.test(h)) errI='undefined paso '+state.iv.i; if(st.pair){ vistoPar=true; if(!/iv-prow/.test(h)||(h.match(/iv-prow/g)||[]).length!==2) errI='sin ejercicio B'; ok(new RegExp('Serie 1/'+fSlot(st.slot,rb).sets).test(h),'serie de la biserie'); } ivPlanDelta(); ivGoto(1); fClearTimer(); } }catch(e){ errI=String(e&&e.stack||e).slice(0,160); }
    ok(vistoPar&&!errI,'Instructor con biseries: '+errI); ivExit();
    // editar: quitar un ejercicio de la biserie no deja una biserie rota
    const Sx=rb.sections.find(S=>S.kind==='work'&&S.slots.some(s=>s.par)), px=Sx.slots.find(s=>s.par); delSlot(Sx.id,px.uid); ok(!Sx.slots.some(s=>s.par===px.par),'al quitar un ejercicio, el otro deja de ser biserie');
    const Sy=rb.sections.find(S=>S.kind==='work'&&S.slots.some(s=>s.par)); if(Sy){ const p1=Sy.slots.find(s=>s.par), idx=Sy.slots.indexOf(p1); moveSlot(Sy.id,p1.uid,-1); const rotos=Sy.slots.some((s,i)=>s.par&&!((Sy.slots[i-1]&&Sy.slots[i-1].par===s.par)||(Sy.slots[i+1]&&Sy.slots[i+1].par===s.par))); ok(!rotos,'mover un ejercicio no deja biseries rotas'); }
    // UI de Inicio
    state.cfg.metodo='fuerza'; state.screen='inicio'; render(); ok([45,55,60].every(d=>$('[data-action="set-fdur"][data-v="'+d+'"]'))&&!$('[data-action="set-fdur"][data-v="30"]'),'solo 45, 55 y 60 min'); }
  // ---------- VARIEDAD: que las clases seguidas se sientan distintas ----------
  { state.historia.sigs=[]; state.historia.uso={}; state.historia.temas=[]; state.historia.huellas=[]; state.historia.fins=[];
    const cs=()=>Object.assign({},state.cfg,{metodo:'sculpt',estilo:'estacion',modo:'full',nivel:'media',duracion:45,base:8,calent:false,enfr:true,tema:'auto'});
    const L=[]; for(let i=0;i<24;i++) L.push(generate(cs()));
    const temas=L.map(r=>r.tema), ordenes=L.map(r=>r.sections.filter(S=>S.kind==='work').map(S=>S.bk).join('>')), cierres=L.map(r=>r.sections.find(S=>S.bk==='cierre').slots.map(s=>s.ref).join(','));
    const holds=L.map(r=>r.sections.flatMap(S=>S.slots).filter(s=>s.q&&s.q.t==='hold').map(s=>s.q.s).join('/')), pul=L.map(r=>r.sections.flatMap(S=>S.slots).filter(s=>s.q&&s.q.t==='pulsos').map(s=>s.q.n).join('/'));
    let seguidos=0; for(let i=1;i<L.length;i++) if(temas[i]===temas[i-1]) seguidos++;
    info.variedad={temas:new Set(temas).size,ordenes:new Set(ordenes).size,cierres:new Set(cierres).size,holds:new Set(holds).size,pulsos:new Set(pul).size,seguidos};
    ok(new Set(temas).size>=4,'usa al menos 4 temas en 24 clases ('+new Set(temas).size+')'); ok(seguidos<=2,'casi nunca repite el tema seguido ('+seguidos+')'); ok(ordenes.every(o=>o.split('>')[1]==='leg'),'la pierna (bloque pesado) siempre va en el bloque 2'); ok(new Set(cierres).size>=3,'cambia el cierre ('+new Set(cierres).size+')'); ok(new Set(holds).size>=10,'cambian los tiempos de los holds ('+new Set(holds).size+')');
    // cada tema deja una marca real
    const por=id=>{ const r=generate(Object.assign(cs(),{tema:id})); return r; };
    const hMed=r=>{ const a=r.sections.flatMap(S=>S.slots).filter(s=>s.q&&s.q.t==='hold'&&!s.q.fijo&&byId[s.ref].b==='st'&&!/cierre/.test(byId[s.ref].blk||'')).map(s=>s.q.s); return a.reduce((x,y)=>x+y,0)/Math.max(1,a.length); };
    const pMed=r=>{ const a=r.sections.flatMap(S=>S.slots).filter(s=>s.q&&s.q.t==='pulsos').map(s=>s.q.n); return a.reduce((x,y)=>x+y,0)/Math.max(1,a.length); };
    const rMed=r=>{ const a=r.sections.flatMap(S=>S.slots).filter(s=>s.q&&s.q.t==='reps'&&!s.q.por).map(s=>s.q.n); return a.reduce((x,y)=>x+y,0)/Math.max(1,a.length); };
    const prom=(f,n)=>{ let a=0; for(let i=0;i<n;i++) a+=f(); return a/n; };
    const hI=prom(()=>hMed(por('isometria')),6), hP=prom(()=>hMed(por('pulsos')),6); ok(hI>hP+10,'isométrica tiene holds más largos que pulsos ('+hI.toFixed(0)+' vs '+hP.toFixed(0)+')');
    const pP=prom(()=>pMed(por('pulsos')),6), pI=prom(()=>pMed(por('isometria')),6); ok(pP>pI+8,'quema de pulsos tiene más pulsos ('+pP.toFixed(0)+' vs '+pI.toFixed(0)+')');
    ok(por('foco_brazos').sections.filter(S=>S.bk==='up').length===2,'enfoque brazos: dos bloques de superior'); ok(por('foco_pierna').sections.filter(S=>S.bk==='leg').length===2,'enfoque pierna: dos bloques de pierna');
    // duración y calidad con cualquier tema
    let malT=[]; for(const t of TEMAS_SCULPT) for(const d of [45,55,60]) for(let k=0;k<2;k++){ const r=generate(Object.assign(cs(),{tema:t.id,duracion:d})), est=estimateMinutes(r); if(est>d||est<d-10) malT.push(t.id+'/'+d+' → '+est); if(r.tema!==t.id) malT.push('tema no guardado '+t.id); if(/undefined|NaN/.test(routineText(r))) malT.push(t.id+' texto con undefined'); }
    ok(!malT.length,'Sculpt con cada tema: '+malT.slice(0,6).join(' || '));
    // FUERZA
    state.historia.temas=[]; const LF=[]; for(let i=0;i<18;i++) LF.push(generate(cfgF({objetivo:'pesada',descanso:80,fFormato:'biseries',tema:'auto'})));
    ok(LF.every(r=>r.sections.find(S=>S.kind==='cardioFin')),'todas las de Fuerza llevan cardio');
    // selector en Inicio
    state.cfg.metodo='sculpt'; state.screen='inicio'; render(); ok(!!$('[data-action="set-tema"][data-v="escalera"]'),'selector de tema en Inicio'); $('[data-action="set-tema"][data-v="escalera"]').click(); ok(state.cfg.tema==='escalera','fija el tema'); $('[data-action="set-tema"][data-v="auto"]').click();
  }
  return {fallas:F,info,errs:__errs};
};
