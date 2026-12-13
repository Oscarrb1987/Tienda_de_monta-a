const { Client } = require("pg");
async function setup() {
  if (process.env.PGDATABASE !== "cumio")
    throw Error("Se requiere PGDATABASE=cumio");
  const admin = new Client({ database: "postgres" });
  await admin.connect();
  try {
    if (
      !(await admin.query("SELECT 1 FROM pg_database WHERE datname='cumio'"))
        .rowCount
    )
      await admin.query("CREATE DATABASE cumio");
  } finally {
    await admin.end();
  }
  const db = new Client();
  await db.connect();
  try {
    await db.query(require("fs").readFileSync("sql/01.sql", "utf8"));
  } finally {
    await db.end();
  }
  console.log("Cumio preparada");
}
setup().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
