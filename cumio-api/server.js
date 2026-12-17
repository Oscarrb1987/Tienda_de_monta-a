const http = require("node:http");
const fs = require("node:fs/promises");
const { Pool } = require("pg");
const db = new Pool();
function validar(data) {
  const { email, items } = data || {};
  if (
    typeof email !== "string" ||
    email.length > 150 ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    !Array.isArray(items) ||
    !items.length ||
    items.length > 50 ||
    items.some(
      (i) =>
        !Number.isInteger(i?.id) ||
        i.id < 1 ||
        i.id > 2147483647 ||
        !Number.isInteger(i.cantidad) ||
        i.cantidad < 1 ||
        i.cantidad > 10,
    ) ||
    new Set(items.map((i) => i.id)).size !== items.length
  )
    throw new Error("Datos de pedido incorrectos", { cause: 400 });
}
async function comprar(data) {
  validar(data);
  const c = await db.connect();
  try {
    await c.query("BEGIN");
    const { id } = (
      await c.query("INSERT INTO pedido(email) VALUES ($1) RETURNING id", [
        data.email,
      ])
    ).rows[0];
    let total = 0;
    for (const item of data.items.sort((a, b) => a.id - b.id)) {
      const r = await c.query(
        `UPDATE variante v SET stock=stock-$2
    FROM producto p WHERE v.producto_id=p.id AND v.id=$1 AND stock>=$2 RETURNING p.precio`,
        [item.id, item.cantidad],
      );
      if (!r.rowCount)
        throw Error("Stock insuficiente. Revisa la cesta.", { cause: 409 });
      const precio = r.rows[0].precio;
      await c.query("INSERT INTO linea VALUES($1,$2,$3,$4)", [
        id,
        item.id,
        item.cantidad,
        precio,
      ]);
      total += precio * item.cantidad;
    }
    await c.query("COMMIT");
    return { id, total };
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
const files = new Map([
  ["/", "text/html"],
  ["/style.css", "text/css"],
  ["/app.js", "text/javascript"],
  ["/tienda.js", "text/javascript"],
  ["/neve-hd.webp", "image/webp"],
  ["/equipo.png", "image/png"],
]);
const server = http.createServer(async (req, res) => {
  function json(code, data) {
    res.writeHead(code, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(data));
  }
  try {
    if (req.method === "GET" && files.has(req.url)) {
      const bytes = await fs.readFile(
        __dirname +
          "/../cumio-web" +
          (req.url === "/" ? "/index.html" : req.url),
      );
      res.writeHead(200, { "Content-Type": files.get(req.url) });
      return res.end(bytes);
    }
    // Comprobación de disponibilidad de la aplicación
    if (req.method === "GET" && req.url === "/api/health") {
      try {
        await db.query("SELECT 1");
        return json(200, {
          status: "ok",
          database: "connected",
          version: require("./package.json").version,
          uptime: Math.floor(process.uptime()),
        });
      } catch {
        return json(503, {
          status: "error",
          database: "unavailable",
        });
      }
    }
    if (req.method === "GET" && req.url === "/api/productos")
      return json(
        200,
        (
          await db.query(`SELECT p.*, json_agg(v ORDER BY v.id) variantes
    FROM producto p JOIN variante v ON v.producto_id=p.id GROUP BY p.id ORDER BY p.id`)
        ).rows,
      );
    if (req.method === "POST" && req.url === "/api/pedidos") {
      if (req.headers["content-type"]?.split(";", 1)[0].trim().toLowerCase() !== "application/json")
        return json(415, { error: "Se requiere JSON" });
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 10000)
          return json(413, { error: "Pedido demasiado grande" });
      }
      return json(201, await comprar(JSON.parse(body)));
    }
    json(404, { error: "Ruta desconocida" });
  } catch (e) {
    if (e instanceof SyntaxError)
      return json(400, { error: "JSON incorrecto" });
    if ([400, 409].includes(e.cause))
      return json(e.cause, { error: e.message });
    console.error(e.message);
    json(500, { error: "Servicio no disponible" });
  }
});
if (require.main === module) {
  const HOST = process.env.HOST || "127.0.0.1";
  const PORT = Number(process.env.PORT || 3000);

  if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error("Puerto de servidor no válido");
  }

  server.listen(PORT, HOST, () => {
    console.log(`Servidor CUMIO iniciado en http://${HOST}:${PORT}`);
  });
}

module.exports = { validar, server };
