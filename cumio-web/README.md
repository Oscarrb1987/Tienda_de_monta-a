# CUMIO · Interfaz

Interfaz responsive en español construida con HTML, CSS y JavaScript sin paso
de compilación. Incluye búsqueda por nombre, categorías, selección de talla,
estado de stock y cesta persistente en `localStorage`.

Forma parte del mismo repositorio que `cumio-api/`. Seguir la [guía principal](../README.md)
y abrir la URL servida por Node.js o Compose. Abrir el HTML directamente o con
otro servidor no proporciona las rutas de la API en el mismo origen.

La cesta guarda identificadores y cantidades; la API calcula el precio y
comprueba las existencias. El formulario selecciona su propio campo de correo,
independiente del buscador. El footer obtiene la versión mediante `/api/health`
y omite ese dato si la consulta falla, sin bloquear el catálogo.

Los recursos visuales se generaron o adaptaron con IA. Las cuatro posiciones de
`equipo.png` corresponden a los productos del 1 al 4. La demo de `demo/` es una
simulación independiente y no envía pedidos a PostgreSQL.

Las pruebas visuales permanentes se ejecutan desde `cumio-api/` con un servidor
ficticio. Consultar [el informe de versión](../docs/RELEASE-1.2.0.md) para resultados
y comprobaciones de accesibilidad y dispositivos todavía pendientes.
