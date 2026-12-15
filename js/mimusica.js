"use strict";
/* ============================================================
   TU MÚSICA: la app lee tus Me gusta y tus playlists de clase en Spotify y arma la música con eso.
   Lo que más enseña es el ORDEN de tus playlists: lo que pones al inicio, a la mitad y al final de una clase.
   Se guarda en tu bóveda cifrada (sf.mimus): {f, liked, pl:[{n,c,k}], t:[[id, artista, canción, seg, gusta, top, {clase:[veces, posición media, veces entre las 3 últimas]}]]}
   ============================================================ */
const MM_SCOPES=["user-library-read","playlist-read-private","playlist-read-collaborative","user-top-read"];
/* playlists que no armaste tú (las hice yo o la app): no enseñan tu gusto */
const MM_AJENAS=new Set(["3Jp4EkDmya5tMHqX8ygqUq","3UKfdBeeQH0wrwvQF9rQxJ","42m9g70CvLSdxHQtB90HEv","1lBSxQd4ITGKWFkdIB0tY0","61zlV5qMYdGnjwAv7RQhXj","18kFUrVM5ujFoBVVwUyEkA","2VTLmeVemgakHRfbb1PkdV","13mj72T0c0KlVfWkqK8vxK","1p2RbUkOeOreW0IOZZOeQd"]);
const MM={corre:false,txt:""};
function mmDatos(){ return (Vault.data&&Vault.data.sf&&Vault.data.sf.mimus)||null; }
function mmPermiso(){ const s=((Vault.data&&Vault.data.sf.spotify)||{}).scope||""; return MM_SCOPES.every(x=>s.split(" ").includes(x)); }
function mmClase(nom){ const n=String(nom||"").toLowerCase(); return /hyrox/.test(n)?"hyrox":/sculpt/.test(n)?"sculpt":/fuerza|strength/.test(n)?"fuerza":/barre/.test(n)?"barre":null; }
function mmNorm(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\(.*?\)|\[.*?\]/g,"").replace(/ - .*$/,"").replace(/\b(feat|ft)\.? .*$/,"").replace(/[^a-z0-9]/g,""); }
function mmClave(art,tit){ return mmNorm(String(art).split(/,| & /)[0])+"|"+mmNorm(tit); }

/* ---------- lectura ---------- */
async function mmPedir(path){
  for(let i=0;;i++){ try{ return await spApi(path); }catch(e){ if(e.status===429&&i<4){ await new Promise(r=>setTimeout(r,2000*(i+1))); continue; } throw e; } }
}
async function mmTodo(path,tope,cb){
  const out=[]; let off=0;
  while(off<tope){ const j=await mmPedir(path+(path.includes("?")?"&":"?")+"limit=50&offset="+off), it=(j&&j.items)||[]; out.push(...it); off+=50; if(cb) cb(out.length,j&&j.total); if(!it.length||!j.next) break; }
  return out;
}
function mmEstado(t){ MM.txt=t; const el=document.getElementById("mm-estado"); if(el) el.textContent=t; }
async function mmAnalizar(){
  if(MM.corre) return; if(!musSpotEstado().clientId){ toast("Primero conecta tu Spotify en Ajustes"); state.screen="ajustes"; render(); return; }
  if(!mmPermiso()){ musSpotAuth(true); return; }   /* Spotify pide una vez el permiso de lectura; al volver sigue solo */
  MM.corre=true; mmEstado("Leyendo tus Me gusta…"); render();
  try{
    const T=new Map(), fallas=[];
    const meter=x=>{ if(!x||!x.id||x.is_local||(x.type&&x.type!=="track")) return null; const art=((x.artists||[])[0]||{}).name||"", k=mmClave(art,x.name); let t=T.get(k); if(!t){ t=[x.id,art,x.name,Math.round((x.duration_ms||0)/1000)||205,0,0,{}]; T.set(k,t); } return t; };
    const lk=await mmTodo("/me/tracks",2000,(n,tot)=>mmEstado("Leyendo tus Me gusta… "+n+(tot?" de "+tot:""))); lk.forEach(i=>{ const t=meter(i.track||i.item); if(t) t[4]=1; });
    try{ (await mmTodo("/me/top/tracks?time_range=medium_term",50)).forEach(x=>{ const t=meter(x); if(t) t[5]=1; }); }catch(e){ fallas.push("más escuchadas"); }
    mmEstado("Buscando tus playlists…");
    const yo=await mmPedir("/me"), pls=(await mmTodo("/me/playlists",400)).filter(p=>p&&p.owner&&p.owner.id===yo.id&&!MM_AJENAS.has(p.id)&&!/^Armada por Sebas Fit/.test(p.description||"")&&!/^Sebas Fit ·/.test(p.name||""));
    const pl=[]; let n=0;
    for(const p of pls){ const c=mmClase(p.name); n++; if(!c) { pl.push({n:p.name,c:null,k:(p.items||p.tracks||{}).total||0}); continue; }
      mmEstado("Leyendo «"+p.name+"» ("+n+" de "+pls.length+")");
      let it; try{ it=await mmTodo("/playlists/"+p.id+"/items",300); }catch(e){ fallas.push(p.name); continue; }
      const val=it.map(i=>meter(i&&(i.item||i.track))).filter(Boolean);
      val.forEach((t,i)=>{ const pos=val.length>1?i/(val.length-1):0.5, o=t[6][c]||(t[6][c]=[0,0,0]); o[1]=Math.round((o[1]*o[0]+pos)/(o[0]+1)*100)/100; o[0]++; if(val.length>=8&&i>=val.length-3) o[2]++; });
      pl.push({n:p.name,c,k:val.length}); }
    /* se guardan primero las de tus clases; de Me gusta, hasta 1500 en total */
    const peso=t=>Object.values(t[6]).reduce((a,o)=>a+o[0]*10,0)+t[5]*5+t[4], lista=[...T.values()].sort((a,b)=>peso(b)-peso(a)).slice(0,1500);
    if(!lista.length) throw new Error("no encontré canciones");
    Vault.data.sf.mimus={f:todayStr(),ts:Date.now(),liked:lk.length,pl,t:lista}; touch(); MM_CACHE=null;
    const r=state.routine; if(r&&r.musica) delete r.musica;
    toast("Listo: ya conozco tu música"+(fallas.length?" · no pude leer: "+fallas.slice(0,3).join(", "):""));
  }catch(e){ toast("Spotify: "+e.message); }
  MM.corre=false; MM.txt=""; render();
}

/* ---------- canciones para las clases ---------- */
let MM_CACHE=null;
function mmTracks(){
  const D=mmDatos(); if(!D) return []; if(MM_CACHE&&MM_CACHE.f===D) return MM_CACHE.t;
  const cat=new Map(MUS_CAT.map(t=>[mmClave(t.artist,t.title),t])), tagArt=new Map(MUS_CAT.map(t=>[mmNorm(t.artist.split(/,| & /)[0]),t.tag]));
  /* artistas que en el catálogo siempre son movidos (3 o más canciones, todas con energía alta): un Me gusta suyo sí puede entrar a clase con su ritmo típico */
  const ritmo=new Map(), porArt={}; MUS_CAT.forEach(c=>{ const k=mmNorm(c.artist.split(/,| & /)[0]); (porArt[k]=porArt[k]||[]).push(c); }); Object.entries(porArt).forEach(([k,L])=>{ if(L.length>=3&&L.every(c=>c.e>=4&&c.tag!=="c")) ritmo.set(k,{bpm:Math.round(L.reduce((a,c)=>a+c.bpm,0)/L.length),e:4}); });
  const t=D.t.map(x=>{ const c=cat.get(mmClave(x[1],x[2]))||null; return {id:"s"+x[0],artist:x[1],title:x[2],dur:x[3],url:"https://open.spotify.com/track/"+x[0],usr:1,mi:1,gusta:x[4],top:x[5],cl:x[6],bpm:c?c.bpm:0,e:c?c.e:0,tag:c?c.tag:(tagArt.get(mmNorm(x[1]))||"u"),cat0:c?c.id:null}; }).map(x=>{ const a=!x.bpm&&(x.gusta||x.top)&&!Object.keys(x.cl).length&&ritmo.get(mmNorm(x.artist)); return a?Object.assign(x,{bpm:a.bpm,e:a.e,aprox:1}):x; });
  MM_CACHE={f:D,t}; return t;
}
function musPool(){ const mias=mmTracks(), ya=new Set(mias.map(t=>t.cat0).filter(Boolean)); return musUsuario().concat(mias,MUS_CAT.filter(t=>!ya.has(t.id))); }
/* 2 = es de relajación: de catálogo, o la repites al final de tus clases · 1 = cerró una clase una sola vez y no sé si es tranquila: no se usa ni para relajar ni a media clase · 0 = movida */
function mmCalma(t){
  const L=Object.values(t.cl), n=L.reduce((a,o)=>a+o[0],0), fin=L.reduce((a,o)=>a+o[2],0), pos=n?L.reduce((a,o)=>a+o[1]*o[0],0)/n:0;
  if(t.e>=3) return 0; if(t.e&&t.tag==="c") return 2;
  return fin>=2&&fin/n>=0.6&&pos>=0.895?2:n&&fin/n>=0.5?1:0;
}
/* una canción tuya se coloca donde tú la pondrías: por la clase en que la usas y el momento en que la pones */
function mmPuntos(t,mood,estilo,usados,recent){
  if(usados.has(t.id)||estilo==="sorp"||t.dur<60||t.dur>480) return -99;
  const cl=mood.clase||"sculpt", o=t.cl[cl]||(cl==="hyrox"?t.cl.fuerza:cl==="barre"?t.cl.sculpt:null), otra=Object.values(t.cl)[0];
  const q=mmCalma(t), relaja=q>0;
  if(mood.cierre){ if(q<2) return -99; return 9+(t.gusta?1:0)-(recent[t.id]||0)*1.6+Math.random()*1.3; }
  if(relaja) return -99;
  const u=o||otra; if(!u&&!t.bpm) return -99;   /* un Me gusta que nunca has usado en clase y cuyo ritmo no conozco no se mete: podría ser una balada a media pierna */
  let s=5;
  if(u){ s+=o?4:1; s+=Math.min(2,(u[0]-1)*0.7); if(mood.pos!=null) s-=Math.abs(u[1]-mood.pos)*5; }
  if(t.bpm){ const d=t.bpm>=mood.lo&&t.bpm<=mood.hi?0:Math.min(Math.abs(t.bpm-mood.lo),Math.abs(t.bpm-mood.hi)); if(!u&&d>16) return -99; s-=Math.min(3,d*(u?0.06:0.3)); }
  s+=(t.gusta?1:0)+(t.top?1:0)-(t.aprox?0.8:0)+(mood.e===5&&t.e>=5?1.5:0)-(recent[t.id]||0)*1.6;
  const E=MUS_ESTILOS[estilo]; if(estilo!=="mix"&&estilo!=="hx"&&E) s+=E.w[t.tag]?E.w[t.tag]*0.9:-4;
  return s+Math.random()*1.3;
}
(function(){ const ms=musScore; musScore=function(t,mood,estilo,usados,recent){ return t.mi?mmPuntos(t,mood,estilo,usados,recent):ms(t,mood,estilo,usados,recent); }; })();

/* los artistas que más guardas y más escuchas también cuentan como tus favoritos */
let MM_FAV=null;
function mmFavoritos(){ const D=mmDatos(); if(!D) return new Set(); if(MM_FAV&&MM_FAV.f===D) return MM_FAV.s; const c={}; D.t.forEach(x=>{ const k=mmNorm(x[1]); c[k]=(c[k]||0)+(x[4]?1:0)+(x[5]?2:0)+Object.values(x[6]).reduce((a,o)=>a+o[0],0); }); const s=new Set(Object.entries(c).filter(x=>x[1]>=4).sort((a,b)=>b[1]-a[1]).slice(0,40).map(x=>x[0])); MM_FAV={f:D,s}; return s; }
(function(){ const mg=musGusto; musGusto=function(a){ return mg(a)||mmFavoritos().has(mmNorm(String(a).split(/,| & /)[0])); }; })();

/* ---------- lo que aprendí de ti ---------- */
function mmTop(lista,n){ const c={}; lista.forEach(t=>{ c[t.artist]=(c[t.artist]||0)+1; }); return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]); }
function mmHtml(){
  const D=mmDatos(), sp=musSpotEstado();
  const cab=(sub,btn)=>`<section class="blk" id="mm-card" style="margin-top:34px"><div class="blk-head"><div><h2>Tu música</h2><p>${sub}</p></div>${btn}</div>`;
  if(MM.corre) return cab("Esto tarda un momento; no cierres la app","")+`<div class="card"><b id="mm-estado">${esc(MM.txt)}</b></div></section>`;
  if(!D) return cab("La app lee tus Me gusta y tus playlists de Sculpt y Fuerza, y arma la música con eso",`<button class="btn primary" data-action="mm-analizar">Analizar mi Spotify</button>`)+`<div class="card"><p class="hint" style="margin:0">${sp.clientId?"Spotify te va a pedir permiso de lectura una sola vez. Solo se leen tus canciones; no se cambia ni se borra nada.":"Primero conecta tu Spotify en Ajustes."}</p></div></section>`;
  const T=mmTracks(), fila=(c,nom)=>{ const x=T.filter(t=>t.cl[c]); if(!x.length) return ""; const rep=x.slice().sort((a,b)=>b.cl[c][0]-a.cl[c][0]).filter(t=>t.cl[c][0]>1).slice(0,4), ini=x.filter(t=>t.cl[c][1]<=0.25), fin=x.filter(t=>t.cl[c][2]/t.cl[c][0]>=0.5);
    return `<div class="mini-card"><span class="strong">${nom}</span><span class="hint">${D.pl.filter(p=>p.c===c).length} playlists · ${x.length} canciones</span><span class="hint">Artistas: <b>${esc(mmTop(x,5).join(", "))}</b></span>${rep.length?`<span class="hint">Las que más repites: ${esc(rep.map(t=>t.title).join(", "))}</span>`:""}${ini.length?`<span class="hint">Abres con: ${esc(mmTop(ini,3).join(", "))}</span>`:""}${fin.length?`<span class="hint">Cierras con: ${esc(mmTop(fin,3).join(", "))}</span>`:""}</div>`; };
  const g=T.filter(t=>t.gusta);
  return cab("Leída el "+fmtCorto(D.f)+". Las playlists nuevas salen de aquí",`<button class="btn sm" data-action="mm-analizar">Actualizar</button>`)+`<div class="grid-cards">${fila("sculpt","Sculpt")}${fila("fuerza","Fuerza")}${fila("hyrox","HYROX")}${fila("barre","Barre")}${g.length?`<div class="mini-card"><span class="strong">Me gusta</span><span class="hint">${D.liked} canciones</span><span class="hint">Artistas: <b>${esc(mmTop(g,6).join(", "))}</b></span></div>`:""}</div></section>`;
}
(function(){ const mh=musMisHtml; musMisHtml=function(){ return mmHtml()+mh(); }; })();
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest('[data-action="mm-analizar"]'); if(b) mmAnalizar(); });
