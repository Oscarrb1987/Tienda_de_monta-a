const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [op,keyArg,fileArg,...rest]=process.argv.slice(2);
function check(ok){if(!ok)throw Error('Datos o parámetros incorrectos')}
function target(arg){
 check(arg&&path.isAbsolute(arg));
 const p=path.join(fs.realpathSync(path.dirname(arg)),path.basename(arg));
 const rel=path.relative(fs.realpathSync('..'),p);
 check(path.isAbsolute(rel)||rel.startsWith('..'+path.sep));
 return p;
}
function read(p){check(fs.lstatSync(p).isFile());return fs.readFileSync(p)}
function write(p,data){fs.writeFileSync(p,data,{flag:'wx',mode:0o600})}
const header=Buffer.from('CUMIO-C1');
function open(buf,key){
 check(buf.length>=36&&buf.subarray(0,8).equals(header));
 const d=crypto.createDecipheriv('aes-256-gcm',key,buf.subarray(8,20));
 d.setAAD(header);d.setAuthTag(buf.subarray(20,36));
 const obj=JSON.parse(Buffer.concat([d.update(buf.subarray(36)),d.final()]).toString('utf8'));
 check(obj.version===1&&Array.isArray(obj.pedidos)&&obj.pedidos.every(x=>typeof x.email==='string'&&/^\d+$/.test(x.id)&&Number.isFinite(Date.parse(x.fecha))));
 return obj;
}
async function db(fn){
 check(process.env.PGDATABASE==='cumio'&&process.env.PGHOST&&process.env.PGPORT);
 const {Client}=require(require.resolve('pg',{paths:[process.cwd()]}));
 const c=new Client({connectionTimeoutMillis:5000});await c.connect();
 try{check((await c.query('SELECT current_database() AS db')).rows[0].db==='cumio');return await fn(c)}
 finally{await c.end()}
}
async function main(){
 check(['clave','crear','verificar','ensayar'].includes(op)&&!rest.length);
 const kp=target(keyArg);
 if(op==='clave'){check(!fileArg);write(kp,crypto.randomBytes(32));console.log('Clave creada. Custodiar por separado.');return}
 const file=target(fileArg);check(path.dirname(kp)!==path.dirname(file));
 const key=read(kp);check(key.length===32);
 let n;
 if(op==='crear'){
  const pedidos=await db(async c=>(await c.query('SELECT id::text AS id,fecha,email FROM public.pedido ORDER BY pedido.id')).rows);
  n=pedidos.length;
  const iv=crypto.randomBytes(12), enc=crypto.createCipheriv('aes-256-gcm',key,iv);
  enc.setAAD(header);
  const bytes=Buffer.concat([enc.update(JSON.stringify({version:1,fecha:new Date().toISOString(),pedidos}),'utf8'),enc.final()]);
  write(file,Buffer.concat([header,iv,enc.getAuthTag(),bytes]));
 }
 const obj=open(read(file),key);
 if(n!==undefined)check(obj.pedidos.length===n);
 if(op==='ensayar')await db(async c=>{
  await c.query('BEGIN');
  try{
   await c.query('CREATE TEMP TABLE contactos_ensayo(id bigint PRIMARY KEY, fecha timestamptz NOT NULL,email varchar(150) NOT NULL) ON COMMIT DROP');
   const r=await c.query('INSERT INTO pg_temp.contactos_ensayo SELECT * FROM jsonb_to_recordset($1::jsonb) AS t(id bigint, fecha timestamptz,email text)',[JSON.stringify(obj.pedidos)]);
   check(r.rowCount===obj.pedidos.length);
  }finally{await c.query('ROLLBACK')}
 });
 console.log({operacion:op,fecha:obj.fecha,pedidos:obj.pedidos.length,verificada:true});
}
main().catch(e=>{console.error('No se pudo completar o verificar la operación. Revisar rutas privadas, clave, formato y conexión.',e.code||'');process.exitCode=1});
