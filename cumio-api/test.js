const test = require("node:test");
const assert = require("node:assert/strict");
const { validar } = require("./server");
const email = "ruta@example.com";
const item = { id: 11, cantidad: 1 };
test("acepta una variante válida", () => validar({ email, items: [item] }));
for (const items of [
  [],
  [item, item],
  [null],
  [{ id: 11, cantidad: -1 }],
  [{ id: 11, cantidad: 11 }],
  [{ id: 1, cantidad: 1.2 }],
]) {
  test("rechaza " + JSON.stringify(items), () =>
    assert.throws(() => validar({ email, items })),
  );
}
test("rechaza correo inválido", () =>
  assert.throws(() => validar({ email: "abc", items: [item] })));
