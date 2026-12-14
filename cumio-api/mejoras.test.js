const test = require("node:test");
const assert = require("node:assert/strict");
const { limpiarCesta, leerCesta, guardarCesta, filtrar, disponibles, etiquetaStock } = require("../cumio-web/tienda");
const { server } = require("./server");
const products = [
  { nombre: "Chaqueta Trevinca", categoria: "Ropa", variantes: [{ id: 14, stock: 10 }] },
  { nombre: "Botas Ancares", categoria: "Calzado", variantes: [{ id: 35, stock: 15 }] },
  { nombre: "Plumífero Xistral", categoria: "Ropa", variantes: [{ id: 41, stock: 2 }] },
];
function storage(initial) {
  let value = initial;
  return { getItem: () => value, setItem: (_, next) => { value = next; } };
}
test("recupera JSON corrupto, null y estructuras inválidas", () => {
  for (const raw of ["{", "null", "[]", '"texto"', "42"]) {
    const s = storage(raw);
    assert.deepEqual(leerCesta(s), {});
    guardarCesta(s, leerCesta(s));
    assert.equal(s.getItem(), "{}");
  }
});
test("conserva entradas válidas y elimina IDs o cantidades inválidos", () => {
  const raw = JSON.parse('{"14":2,"35":10,"0":1,"-1":1,"01":1,"2147483648":1,"41":11,"42":0,"43":1.5,"44":"2","__proto__":2}');
  assert.deepEqual(limpiarCesta(raw), { 14: 2, 35: 10 });
  assert.deepEqual(limpiarCesta({14:2,999:1}, products), {14:2});
});
test("la cesta persiste al volver a cargar desde el mismo almacenamiento", () => {
  const s = storage(null);
  assert.equal(guardarCesta(s, {14:2,35:1}), true);
  assert.deepEqual(leerCesta(s), {14:2,35:1});
});
test("un almacenamiento bloqueado no interrumpe la tienda", () => {
  const s = {getItem(){throw Error("denegado");},setItem(){throw Error("cuota");}};
  assert.deepEqual(leerCesta(s), {});
  assert.equal(guardarCesta(s, {14:1}), false);
});
test("combina búsqueda por nombre y categoría sin distinguir mayúsculas ni tildes", () => {
  assert.equal(filtrar(products,"Ropa"," CHAQUETA ")[0].nombre,"Chaqueta Trevinca");
  assert.equal(filtrar(products,"","plumifero").length,1);
  assert.equal(filtrar(products,"Calzado","chaqueta").length,0);
  assert.equal(filtrar(products,"Ropa","").length,2);
  assert.equal(filtrar([],"","").length,0);
});
test("agotados y límite de diez impiden añadir más unidades", () => {
  assert.equal(disponibles({id:14,stock:0},{}),0);
  assert.equal(disponibles({id:14,stock:2},{14:2}),0);
  assert.equal(disponibles({id:14,stock:15},{14:10}),0);
  assert.equal(disponibles({id:14,stock:2},{14:3}),0);
});
test("avisa de últimas unidades únicamente entre una y tres", () => {
  assert.match(etiquetaStock(0),/Agotada/);
  for(const stock of [1,2,3]) assert.match(etiquetaStock(stock),/Últimas unidades/);
  assert.doesNotMatch(etiquetaStock(4),/Últimas unidades/);
});
test("HTTP acepta JSON con charset y rechaza otros tipos sin acceder a la base", async () => {
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const type of ["application/json","application/json; charset=utf-8","Application/JSON; charset=UTF-8"]) {
      const r=await fetch(base+"/api/pedidos",{method:"POST",headers:{"Content-Type":type},body:"{}"});
      assert.equal(r.status,400);
      assert.equal((await r.json()).error,"Datos de pedido incorrectos");
    }
    const r=await fetch(base+"/api/pedidos",{method:"POST",headers:{"Content-Type":"text/plain"},body:"{}"});
    assert.equal(r.status,415);
    const malformed=await fetch(base+"/api/pedidos",{method:"POST",headers:{"Content-Type":"application/json; charset=utf-8"},body:"{"});
    assert.equal(malformed.status,400);
    for(const route of ["/","/app.js","/tienda.js","/style.css"]) assert.equal((await fetch(base+route)).status,200);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
