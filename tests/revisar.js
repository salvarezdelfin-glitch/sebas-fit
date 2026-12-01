/* Revisión rápida antes de publicar:  node tests/revisar.js
   1. Que cada archivo de js/ tenga sintaxis válida.
   2. Que ningún comentario // a media línea esconda código (en este proyecto muchas funciones van en una sola línea:
      un // pegado al final se "come" lo que sigue y a veces ni siquiera da error de sintaxis). */
const fs=require("fs"), path=require("path"), {execFileSync}=require("child_process");
const dir=path.join(__dirname,"..","js"); let fallas=0;
for(const f of fs.readdirSync(dir).filter(x=>x.endsWith(".js"))){
  const p=path.join(dir,f);
  try{ execFileSync(process.execPath,["--check",p],{stdio:"pipe"}); }catch(e){ fallas++; console.log("✗ sintaxis "+f+"\n"+String(e.stderr||e.message).split("\n").slice(0,4).join("\n")); }
  fs.readFileSync(p,"utf8").split(/\r?\n/).forEach((l,n)=>{
    for(let k=0;k<l.length-1;k++){
      if(l[k]!=="/"||l[k+1]!=="/"||l[k-1]===":"||l[k-1]==="\\"||l[k-1]==="/") continue;
      const antes=l.slice(0,k); if((antes.match(/"/g)||[]).length%2||(antes.match(/`/g)||[]).length%2||(antes.match(/'/g)||[]).length%2) continue;
      if(!antes.trim()) break;   // comentario de línea completa: está bien
      const resto=l.slice(k+2);
      if(/=>|\)\.[a-zA-Z]+\(|;\s*[\w$.]+\s*[=(]|[;{}]\s*(const|let|if|for|return|else)\b|\}\)\(\);?\s*$/.test(resto)){ fallas++; console.log("✗ "+f+":"+(n+1)+" un // esconde código: "+resto.trim().slice(0,90)); }
      break;
    }
  });
}
console.log(fallas?fallas+" problema(s)":"✓ todo en orden"); process.exit(fallas?1:0);
