# CUMIO · API

Servidor Node.js que entrega la interfaz y una API HTTP para catálogo,
existencias y pedidos. Utiliza PostgreSQL mediante `pg`, consultas parametrizadas
y una transacción por pedido. Los importes se expresan en céntimos.

## Arranque local

Consultar la [instalación en el README principal](../README.md#instalación-local).
Se requieren Node.js 24, npm y PostgreSQL. Desde esta carpeta, instalar con
`npm.cmd ci`, copiar `.env.example` a `.env` y editar la configuración en privado.
`npm.cmd run setup` se reserva para una instalación nueva y aislada; crea la
base `cumio` si falta y aplica `sql/01.sql`. No es una migración ni un mecanismo
de recuperación. Una actualización de aplicación no necesita ejecutar setup.

`npm.cmd start` sirve la tienda en `http://127.0.0.1:3000` por defecto. `HOST` y
`PORT` permiten ajustar la escucha; Docker configura la interfaz interna y
publica el acceso únicamente en loopback del equipo.

## Contrato HTTP

| Endpoint | Respuesta |
|---|---|
| `GET /api/productos` | 200 con productos, variantes y stock |
| `GET /api/health` | 200 con status, database, version y uptime; 503 si falla `SELECT 1` |
| `POST /api/pedidos` | 201 con id y total; 400 ante datos inválidos; 409 si falta stock |

Las respuestas JSON declaran `charset=utf-8` y `Cache-Control: no-store`.
Un pedido recibe un correo ficticio y elementos como:

```json
{"email":"ruta@example.com","items":[{"id":11,"cantidad":2}]}
```

Aunque no se procesa un pago, el POST guarda el pedido y reduce existencias.
No utilizarlo como sonda de monitorización ni probarlo contra la base activa.
Los precios proceden del servidor y los cambios de cabecera, líneas y stock se
revierten juntos si la transacción falla.

## Pruebas y operación

`npm.cmd test` ejecuta pruebas unitarias y HTTP en un puerto efímero; el
healthcheck simula PostgreSQL. `npm.cmd run test:browser` utiliza un catálogo y
respuestas de pedidos ficticios en un servidor temporal. Las suites no necesitan
modificar una base real. La [guía principal](../README.md#pruebas-automatizadas)
explica los requisitos del navegador y el uso de `.tmp/`.

Consultar [Docker y operación](../docs/DOCKER.md) para Compose, persistencia,
actualización selectiva, backup y restauración aislada. El esquema y las
consultas de inspección están en `sql/`; su ejecución debe revisarse según el
entorno de destino.
