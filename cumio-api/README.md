# Cumio · Guía de inicio

Proyecto educativo para una demostración ARA. Usa productos ficticios y pedidos de prueba. No procesa pagos ni envíos.

## Arranque en VS Code

1. Instala Node.js 24 con npm, PostgreSQL local (servidor iniciado) y DBeaver. Git y GitHub CLI solo son necesarios para trabajar con GitHub.
2. Mantén cumio-web y cumio-api como carpetas hermanas. Abre Cumio.code-workspace o la carpeta que contiene ambos repositorios.
3. En una terminal situada en cumio-api, ejecuta `npm ci`. Duplica .env.example como .env en esa misma carpeta. Sustituye la contraseña y ajusta usuario, servidor y puerto según tu PostgreSQL. Mantén PGDATABASE=cumio. Elige un servidor de pruebas donde el nombre cumio esté libre. Usa una cuenta con permiso para crear bases de datos la primera vez. Nunca subas .env.
4. Ejecuta `npm run setup`. Crea la base cumio si falta y aplica sql/01.sql. Repetirlo conserva los pedidos y no repone el stock. Si tu usuario no tiene CREATEDB, pide una base vacía cumio con permisos de creación en public y conexión a postgres.
5. Ejecuta `npm test` y luego `npm start`. Abre [la tienda](http://127.0.0.1:3000). Para detenerla pulsa Ctrl+C. En las siguientes sesiones basta con iniciar PostgreSQL y ejecutar `npm start`.
6. En DBeaver crea una conexión PostgreSQL al mismo servidor (por defecto 127.0.0.1, puerto 5432), base cumio y las credenciales de .env. Prueba la conexión, acepta el controlador si se solicita y abre el esquema public. Refresca las tablas y abre sql/02_demo.sql en un editor asociado a cumio.

Si PowerShell bloquea npm.ps1, usa npm.cmd. Ante ECONNREFUSED comprueba el servicio y el puerto. Si la web da error pero la API funciona, comprueba los nombres y ubicación de las dos carpetas.

## Guion de defensa de cinco minutos

| Tiempo | Acción | Qué explicar |
|---|---|---|
| 0–1 | Abre ambos repositorios en VS Code y muestra git log --oneline en cada uno. | Separación de la interfaz y la lógica de negocio. Un servidor local entrega ambas para simplificar el despliegue. |
| 1–2 | Muestra las cuatro tablas en el diagrama de DBeaver. Ejecuta la primera consulta. | Un producto tiene varias variantes. Una variante tiene stock propio. Un pedido tiene líneas que apuntan a variantes. La clave compuesta evita duplicarlas. |
| 2–3 | Filtra Ropa, selecciona Trevinca S y añade dos unidades. Recarga y abre la cesta. | El navegador conserva la cesta. Al confirmar con ruta@example.com, la API recibe identificadores y cantidades. El precio procede del servidor. |
| 3–4 | Busca el pedido en las dos últimas consultas y vuelve a consultar el stock. | En una base nueva quedan 3 unidades de S y el total es 299,80 €. El precio histórico se almacena en céntimos en linea. La vista resumen calcula el total. |
| 4–5 | Muestra las pruebas y la transacción en server.js. | El UPDATE condicionado evita vender más unidades de las disponibles. Un fallo revierte cabecera, líneas y descuentos. Las variantes se actualizan por orden de identificador para reducir bloqueos mutuos. |

## Prueba de conflicto

En dos navegadores independientes añade las botas de talla 42 a ambas cestas antes de confirmar. En una base nueva solo queda una unidad. Confirma la primera compra y después la segunda. La segunda recibe HTTP 409. Comprueba en DBeaver que solo se añadió un pedido. Los números de secuencia pueden saltar tras una reversión.

## Contrato y alcance

- GET /api/productos devuelve productos, variantes y stock.
- POST /api/pedidos recibe JSON como `{"email":"ruta@example.com","items":[{"id":11,"cantidad":2}]}`. Responde 201 con id y total en céntimos, 400 ante datos inválidos y 409 si falta stock.
- npm test cubre validaciones sin requerir servidor. Para verificar la integración utiliza el guion anterior.
- El servidor escucha en la interfaz local. Para explotación comercial quedarían autenticación, permisos mínimos de base de datos, protección de datos, pagos, idempotencia, envíos y operación segura.
- La correspondencia oficial con unidades de competencia requiere los códigos concretos de la convocatoria. Prepara tus propias evidencias, documenta las adaptaciones y explica el uso de asistencia de IA.
