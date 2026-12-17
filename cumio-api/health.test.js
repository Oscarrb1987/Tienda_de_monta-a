const { test, mock } = require("node:test");
const assert = require("node:assert/strict");
const { Pool } = require("pg");
const { server } = require("./server");
const { version } = require("./package.json");

// Los métodos simulados impiden toda conexión a PostgreSQL, incluso por error.
test("GET /api/health con PostgreSQL simulado", async (t) => {
  const connect = mock.method(Pool.prototype, "connect", () => {
    throw new Error("Conexión real prohibida en esta prueba");
  });
  const query = mock.method(Pool.prototype, "query", async () => ({ rows: [] }));
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    mock.restoreAll();
  });
  const url = `http://127.0.0.1:${server.address().port}/api/health`;

  await t.test("200: estado, versión única, uptime y cabeceras UTF-8", async () => {
    const response = await fetch(url);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "application/json; charset=utf-8");
    assert.equal(response.headers.get("cache-control"), "no-store");
    const body = await response.json();
    assert.equal(body.status, "ok");
    assert.equal(body.database, "connected");
    assert.equal(body.version, version);
    assert.ok(Number.isInteger(body.uptime) && body.uptime >= 0);
    assert.deepEqual(query.mock.calls[0].arguments, ["SELECT 1"]);
  });

  await t.test("503: no filtra detalles internos al fallar PostgreSQL", async () => {
    query.mock.mockImplementation(async () => {
      throw new Error("detalle interno simulado que no debe publicarse");
    });
    const response = await fetch(url);
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("content-type"), "application/json; charset=utf-8");
    assert.deepEqual(await response.json(), { status: "error", database: "unavailable" });
    assert.deepEqual(query.mock.calls[1].arguments, ["SELECT 1"]);
  });
  assert.equal(connect.mock.callCount(), 0);
  assert.equal(query.mock.callCount(), 2);
});
