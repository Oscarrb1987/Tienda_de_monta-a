const fs=require('node:fs'),path=require('node:path');
const {Client}=require(require.resolve('pg',{paths:[process.cwd()]}));
const args=process.argv.slice(2);
const check=(ok,msg)=>{if(!ok)throw Object.assign(Error(msg),{safe:true})};
const pos=n=>Number.isInteger(n)&&n>0&&n<=2147483647;
const txt=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=500;
async function run(){
 check(args.length===1||(args.length===2&&args[1]==='--aplicar'),'Uso: entrada.cjs linea.json [--aplicar]');
 const save=args.length===2,x=JSON.parse(fs.readFileSync(path.resolve(args[0]),'utf8').replace(/^\uFEFF/,''));
 const {ref,modo,producto,variante,talla,unidades,nombre,categoria,descripcion,precio}=x;
 const alta=modo==='alta';
 check(['entrada','alta','talla'].includes(modo)&&txt(ref)&&/^[A-Za-z0-9._-]{1,100}$/.test(ref)&&txt(talla)&&[producto,variante,unidades].every(pos),'Revisar modo, referencia, IDs, talla y unidades positivas');
 check(Object.keys(x).length===(alta?10:6)&&(!alta||([nombre,categoria,descripcion].every(txt)&&pos(precio))),'Revisar campos, precio en céntimos y datos de alta');
 check(process.env.PGDATABASE==='cumio'&&process.env.PGHOST&&process.env.PGPORT,'Configurar host, puerto y base cumio');
 const c=new Client({connectionTimeoutMillis:5000});await c.connect();
 const q=(s,p)=>c.query(s,p);
 try{
  await q('BEGIN');await q("SET LOCAL lock_timeout='4s'");
  check((await q("SELECT current_database() AS db")).rows[0].db==='cumio','Base incorrecta');
  const destino={host:process.env.PGHOST,puerto:process.env.PGPORT,base:'cumio'};
  await q('SELECT pg_advisory_xact_lock(hashtext($1))',['cumio-entrada']);
  if(!(await q("SELECT to_regclass('public.cumio_entrada') AS t")).rows[0].t)
   await q('CREATE TABLE public.cumio_entrada(ref text PRIMARY KEY, contenido jsonb NOT NULL, antes integer NOT NULL, despues integer NOT NULL, fecha timestamptz NOT NULL DEFAULT now())');
  const old=(await q('SELECT contenido=$2::jsonb AS igual,antes,despues FROM public.cumio_entrada WHERE ref=$1',[ref,JSON.stringify(x)])).rows[0];
  if(old){check(old.igual,'Referencia reutilizada con datos distintos');await q('ROLLBACK');console.log(destino,ref,'Ya registrada, sin cambios',old);return}
  if(alta){
   check(!(await q('SELECT 1 FROM public.producto WHERE lower(trim(nombre))=lower($1)',[nombre])).rowCount,'Nombre ya existente');
   await q('INSERT INTO public.producto(id,nombre,categoria,descripcion,precio) VALUES($1,$2,$3,$4,$5)',[producto,nombre,categoria,descripcion,precio]);
  }
  if(modo!=='entrada'){
   check(!(await q('SELECT 1 FROM public.variante WHERE producto_id=$1 AND lower(trim(talla))=lower($2)',[producto,talla])).rowCount,'Talla existente');
   await q('INSERT INTO public.variante(id,producto_id,talla,stock) VALUES($1,$2,$3,0)',[variante,producto,talla]);
  }
  const r=(await q('UPDATE public.variante v SET stock=stock+$4 FROM public.producto p WHERE v.id=$1 AND v.producto_id=$2 AND v.talla=$3 AND p.id=v.producto_id RETURNING v.stock AS despues,p.nombre',[variante,producto,talla,unidades])).rows[0];
  check(r,'No coinciden producto, variante y talla');
  const antes=r.despues-unidades;
  await q('INSERT INTO public.cumio_entrada(ref,contenido,antes,despues) VALUES($1,$2,$3,$4)',[ref,JSON.stringify(x),antes,r.despues]);
  await q(save?'COMMIT':'ROLLBACK');
  console.log({...destino,ref,modo,producto,variante,talla,antes,unidades,...r,estado:save?'registrada':'simulación revertida'});
 }catch(e){await q('ROLLBACK').catch(()=>{});throw e}finally{await c.end()}
}
run().catch(e=>{console.error(e.safe?e.message:e.code||'Revisar archivo o conexión');process.exitCode=1});
