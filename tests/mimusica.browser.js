/* Tu música: lectura de Spotify simulada (no toca ninguna cuenta real) */
window.mmTest=async function(){
  const fallas=[], ok=(c,t)=>{ if(!c) fallas.push(t); };
  const antes=window.fetch, pedidas=[], J=(o,s)=>({ok:!s,status:s||200,json:async()=>o,text:async()=>JSON.stringify(o)});
  const tr=(id,a,n)=>({id,type:"track",name:n,duration_ms:200000,artists:[{name:a}],uri:"spotify:track:"+id});
  const lista=(c,n,off)=>Array.from({length:n},(_,i)=>tr(c+(i+off),"Artista "+c+i,"Canción "+c+(i+off)));
  const S1=lista("S",15,0), S2=S1.slice(0,2).concat(lista("X",13,0)), F1=lista("F",14,0);
  const PL={p1:["Sculpt 5",S1],p2:["SCULPT HARD",S2],p3:["FUERZA 3",F1],p4:["Para dormir",lista("D",5,0)],p5:["Sebas Fit · Sculpt · 14 dic",lista("A",5,0)]};
  window.fetch=async(u,o)=>{ u=String(u); if(!u.startsWith("https://api.spotify.com")) return antes(u,o); pedidas.push(u.slice(26)); const q=new URL(u), off=+q.searchParams.get("offset")||0, p=q.pathname.replace("/v1","");
    if(p==="/me") return J({id:"yo"});
    if(p==="/me/tracks"){ const t=lista("L",60,0).concat([tr("cat","Bad Bunny","Safaera - Remastered")]); return J({total:61,items:t.slice(off,off+50).map(track=>({track})),next:off+50<61?"x":null}); }
    if(p==="/me/top/tracks") return J({items:[tr("S3","Artista S3","Canción S3")],next:null});
    if(p==="/me/playlists") return J({items:Object.keys(PL).map(id=>({id,name:PL[id][0],owner:{id:"yo"},items:{total:PL[id][1].length}})).concat([{id:"aj",name:"Sculpt ajena",owner:{id:"otro"}},null]),next:null});
    const m=p.match(/^\/playlists\/(\w+)\/items$/); if(m) return J({items:PL[m[1]][1].map(item=>({item})).concat([{item:null}]),next:null}); return J({error:{message:"no"}},404); };
  try{
    Vault.data.sf.spotify={clientId:"a".repeat(32),scope:SPOT_SCOPES}; lsSet("sbf_spot_tok",JSON.stringify({access:"x",exp:Date.now()+9e5}));
    await mmAnalizar(); const D=mmDatos(), T=mmTracks();
    ok(D&&D.liked===61,"lee todos los Me gusta"); ok(D.pl.filter(p=>p.c==="sculpt").length===2&&D.pl.filter(p=>p.c==="fuerza").length===1,"reconoce playlists de clase");
    ok(!pedidas.some(p=>/p4|p5|aj/.test(p)),"no lee playlists ajenas, personales ni hechas por la app");
    const s0=T.find(t=>t.title==="Canción S0"); ok(s0&&s0.cl.sculpt[0]===2&&s0.cl.sculpt[1]===0,"cuenta repeticiones y momento"); ok(T.find(t=>t.title==="Canción S3").top===1,"marca las más escuchadas");
    const sf=T.find(t=>/Safaera/.test(t.title)); ok(sf.bpm===98,"toma el ritmo del catálogo"); ok(!musPool().some(t=>t.id==="m0"),"no duplica la canción del catálogo");
    const cs=(m,x)=>Object.assign({},state.cfg,{metodo:m,tema:"auto"},x||{});
    const prop=(m,re)=>{ let a=0,b=0; for(let i=0;i<4;i++){ const r=generate(cs(m)), mu=musArmar(r,"mix"); mu.bloques.forEach(B=>B.tracks.forEach(t=>{ b++; if(re.test(t.id)) a++; })); ok(!/undefined|NaN/.test(JSON.stringify(mu)+musTexto(r)),"sin undefined"); ok(!musTodas(mu).some(t=>/^sL/.test(t.id)),"no mete Me gusta de ritmo desconocido"); } return a/b; };
    for(const m of ["sculpt","fuerza","barre"]) for(let i=0;i<4;i++){ const r=generate(cs(m)), mu=musArmar(r,"mix"); ok(mu.bloques[r.sections.findIndex(S=>S.bk==="reto")].tracks.length>0,m+": el reto lleva canción"); }
    const ps=prop("sculpt",/^s[SX]/), pf=prop("fuerza",/^sF/); ok(ps>.4,"Sculpt usa tus canciones de Sculpt ("+ps.toFixed(2)+")"); ok(pf>.25,"Fuerza usa tus canciones de Fuerza ("+pf.toFixed(2)+")");
    state.routine=generate(cs("sculpt")); state.screen="playlists"; render(); ok(/2 playlists/.test((document.getElementById("mm-card")||{}).textContent||""),"muestra lo aprendido"); ok(!/undefined|NaN/.test(document.getElementById("mm-card").textContent),"tarjeta limpia");
    const back=mergeData({sf:{}},JSON.parse(JSON.stringify(Vault.data))); ok(back.sf.mimus&&back.sf.mimus.t.length===D.t.length,"se conserva al sincronizar");
    state.screen="ajustes"; render(); const auth=musSpotAuth; let llamo=0; musSpotAuth=()=>{ llamo++; }; try{ document.querySelector('[data-action="mu-spot-conectar"]').click(); }finally{ musSpotAuth=auth; } ok(llamo===1,"Reconectar funciona estando conectado");
    return {fallas,ps,pf,kb:Math.round(JSON.stringify(D).length/1024)};
  }finally{ window.fetch=antes; lsDel("sbf_spot_tok"); }
};
