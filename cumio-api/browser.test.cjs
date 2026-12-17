// Prueba de interfaz real con catálogo ficticio: nunca conecta a PostgreSQL.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const browser = process.env.CUMIO_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const web = path.resolve(__dirname, '../cumio-web');
const { version } = require('./package.json');
const exerciseUnavailable = `
(async()=>{
 try {
  for(let n=0;n<200 && document.querySelector('#bag').disabled;n++)await new Promise(r=>setTimeout(r,20));
  if(document.querySelector('#bag').disabled || !document.querySelector('#grid .card'))throw Error('Catalogo bloqueado por health 503');
  if(!document.querySelector('#version').hidden)throw Error('Version inventada ante health 503');
  if(document.documentElement.scrollWidth>innerWidth)throw Error('Desbordamiento horizontal');
  document.body.innerHTML='<pre id="resultado">PRUEBA_OK: catalogo disponible y version oculta ante health 503</pre>';
 }catch(e){document.body.innerHTML='<pre id="resultado">PRUEBA_ERROR: '+e.message+'</pre>';}
})();`;
const fixture = [
  {id:1,nombre:'Chaqueta Trevinca',categoria:'Ropa',precio:14990,descripcion:'Prueba',variantes:[{id:14,producto_id:1,talla:'XL',stock:2},{id:15,producto_id:1,talla:'S',stock:0}]},
  {id:3,nombre:'Botas Ancares',categoria:'Calzado',precio:12990,descripcion:'Prueba',variantes:[{id:35,producto_id:3,talla:'42',stock:0}]},
];
const exercise = `
(async()=>{
 const wait=async fn=>{for(let n=0;n<200;n++){if(fn())return;await new Promise(r=>setTimeout(r,20));}throw Error('Tiempo agotado');};
 const ok=(v,m)=>{if(!v)throw Error(m)};
 const q=s=>document.querySelector(s);
 try{
 await wait(()=>!q('#bag').disabled && q('#grid .card') && !q('#version').hidden);
 ok(q('#version').textContent===' · v'+${JSON.stringify(version)},'Version no obtenida de la API');
 if(!sessionStorage.getItem('recarga')){
   ok(q('#count').textContent==='0','Cesta corrupta no recuperada');
   q('#grid .card').click();
   ok(q('#stock-note').textContent.includes('Últimas unidades'),'Falta aviso de stock');
   ok(q('#size option[value="15"]').disabled,'Talla agotada habilitada');
   q('#add').click();
   ok(q('#count').textContent==='1','No añade a cesta');
   sessionStorage.setItem('recarga','1');location.reload();return;
 }
 ok(q('#count').textContent==='1','Cesta no persiste al recargar');
 q('#search').value='CHAQUETA';q('#search').dispatchEvent(new Event('input'));
 q('#bag').click();ok(q('#panel').textContent.includes('Chaqueta Trevinca'),'Cesta perdida');
 const email='ruta@example.com';
 q('dialog input[type="email"]').value=email;
 ok(q('#search').value==='CHAQUETA','El correo altera el buscador');
 q('dialog form').requestSubmit();
 await wait(()=>q('[role=alert]')?.textContent==='Conflicto simulado');
 ok(q('dialog input[type="email"]').value===email,'Correo perdido tras rechazo');
 ok(q('#search').value==='CHAQUETA','Enviar pedido altera el buscador');
 q('#close').click();
 q('#search').value='CHAQUETA';q('#search').dispatchEvent(new Event('input'));
 ok(document.querySelectorAll('#grid .card').length===1,'Busqueda incorrecta');
 q('nav [data-cat="Calzado"]').click();ok(!q('#grid .card'),'Filtros no combinados');
 q('#search').value='';q('#search').dispatchEvent(new Event('input'));
 q('#grid .card').click();ok(q('#add').disabled,'Producto agotado comprable');q('#close').click();
 ok(document.documentElement.scrollWidth<=innerWidth,'Desbordamiento horizontal');
 q('#search').focus();ok(document.activeElement===q('#search'),'Buscador no enfocable');
 document.body.innerHTML='<pre id="resultado">PRUEBA_OK: version API, correo independiente, rechazo simulado, recuperación, recarga, filtros, tallas, agotados, foco y anchura '+innerWidth+'</pre>';
 }catch(e){document.body.innerHTML='<pre id="resultado">PRUEBA_ERROR: '+e.message+'</pre>';}
})();`;
test('interfaz real en escritorio y móvil con persistencia al recargar', {timeout:90000}, async()=>{
  assert.ok(fs.existsSync(browser),'Instala Edge o define CUMIO_BROWSER');
  const submitted = [];
  let healthAvailable = true;
  const server=http.createServer((req,res)=>{
    if(req.url==='/api/health' && req.method==='GET'){res.writeHead(healthAvailable?200:503,{'Content-Type':'application/json; charset=utf-8'});return res.end(JSON.stringify(healthAvailable?{version}:{status:'error',database:'unavailable'}));}
    if(req.url==='/api/pedidos' && req.method==='POST'){
      let body='';req.on('data',chunk=>body+=chunk);
      req.on('end',()=>{submitted.push(JSON.parse(body));res.writeHead(409,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Conflicto simulado'}));});
      return;
    }
    if(req.url==='/api/productos'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(fixture));}
    if(req.method!=='GET'){res.writeHead(405);return res.end();}
    const file=req.url==='/'?'index.html':req.url.slice(1);
    if(!['index.html','app.js','tienda.js','style.css','equipo.png','neve-hd.webp'].includes(file)){res.writeHead(404);return res.end();}
    let data=fs.readFileSync(path.join(web,file));
    if(file==='index.html')data=data.toString().replace('<script src="tienda.js">','<script>if(!sessionStorage.getItem("recarga"))localStorage.setItem("cumio","{");</script><script src="tienda.js">').replace('</html>','<script>'+(healthAvailable?exercise:exerciseUnavailable)+'</script></html>');
    res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(data);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    for(const scenario of [{size:'1365,900',health:true},{size:'390,844',health:true},{size:'390,844',health:false}]){
      const {size} = scenario;
      healthAvailable = scenario.health;
      const profile=fs.mkdtempSync(path.join(os.tmpdir(),'cumio-browser-'));
      try{
        const output=await new Promise((resolve,reject)=>{
          const child=spawn(browser,['--headless','--disable-gpu','--no-first-run','--disable-extensions','--user-data-dir='+profile,'--window-size='+size,'--virtual-time-budget=15000','--dump-dom',`http://127.0.0.1:${server.address().port}/`],{windowsHide:true});
          let out='';child.stdout.on('data',d=>out+=d);child.stderr.resume();child.on('error',reject);child.on('close',code=>code===0?resolve(out):reject(Error('Edge código '+code)));
        });
        assert.match(output,/<pre id="resultado">PRUEBA_OK:/,output.slice(-1500));
        if(healthAvailable)assert.deepEqual(submitted.at(-1), {email:'ruta@example.com',items:[{id:14,cantidad:1}]});
        console.log(size+': '+output.match(/PRUEBA_OK:[^<]+/)[0]);
      }finally{
        const resolved=path.resolve(profile),root=path.resolve(os.tmpdir())+path.sep;
        if(resolved.startsWith(root)&&path.basename(resolved).startsWith('cumio-browser-'))fs.rmSync(resolved,{recursive:true,force:true,maxRetries:5,retryDelay:200});
      }
    }
    assert.equal(submitted.length,2,'Un pedido ficticio por tamaño de ventana');
  }finally{await new Promise(resolve=>server.close(resolve));}
});
