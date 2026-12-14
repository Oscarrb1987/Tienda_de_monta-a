const base='http://127.0.0.1:3000';
(async()=>{
 for(const path of ['/','/api/productos']){
  try{
   const r=await fetch(base+path,{signal:AbortSignal.timeout(5000),redirect:'error'});
   if(!r.ok)throw Error('HTTP '+r.status);
   if(path==='/'){
    if(!/cumio/i.test(await r.text()))throw Error('Página inesperada');
    console.log(path,r.status,'Cumio');
   }else{
    const a=await r.json();
    if(!Array.isArray(a)||!a.every(p=>Number.isInteger(p.precio)&&p.precio>0&&Array.isArray(p.variantes)&&p.variantes.length&&p.variantes.every(v=>Number.isInteger(v.stock)&&v.stock>=0))) throw Error('Catálogo inválido');
    console.log(path,r.status,'Productos',a.length,'Agotadas',a.flatMap(p=>p.variantes).filter(v=>!v.stock).length);
    if(!a.length)throw Error('Catálogo vacío');
   }
  }catch(e){console.error(path,e.cause?.code||(/^(HTTP |Catálogo|Página)/.test(e.message)?e.message:e.name));process.exitCode=1}
 }
})();
