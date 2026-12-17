# CUMIO

Aplicación Full Stack de catálogo y gestión de pedidos de equipamiento de montaña.
Integra una interfaz responsive, una API HTTP y persistencia en PostgreSQL.
El catálogo permite buscar por nombre, filtrar por categoría y seleccionar tallas;
la cesta se conserva en el navegador y el servidor valida precios y existencias
antes de registrar un pedido mediante una transacción.

**Versión 1.2.0:** construida, probada con Node.js 24 y desplegada localmente.
La publicación de esta versión en GitHub está pendiente. No procesa pagos ni envíos.

## Arquitectura Full Stack

```mermaid
flowchart LR
    Usuario["Navegador: HTML, CSS y JavaScript"]
    Cesta["localStorage: variantes y cantidades"]
    API["Node.js: estáticos y API HTTP"]
    DB[("PostgreSQL: productos, variantes, pedidos y líneas")]
    Volumen["Volumen persistente: cumio_data"]
    Usuario <-->|"Cesta local"| Cesta
    Usuario <-->|"HTTP y JSON UTF-8"| API
    API <-->|"SQL parametrizado y transacciones"| DB
    DB --- Volumen
```

La API sirve también la interfaz, por lo que comparten origen. La cesta contiene
identificadores y cantidades; el precio y el stock se comprueban en el servidor.
En Compose, `app` se conecta a `db:5432` mediante la red externa `cumio-net`.
La versión visible del footer procede de `/api/health`, que la obtiene de
`cumio-api/package.json`.

## Tecnologías

| Capa | Tecnologías |
|---|---|
| Interfaz | HTML, CSS responsive, JavaScript sin framework, Fetch, localStorage |
| API | Node.js 24, módulos CommonJS, servidor HTTP nativo |
| Datos | PostgreSQL, cliente `pg`, SQL parametrizado y transacciones |
| Contenedores | Docker, Compose v2, imagen Node.js con usuario `node` |
| Pruebas | `node:test`, `node:assert`, simulación de PostgreSQL, Edge headless |
| Documentación | Markdown y Mermaid |

## Instalación local

Obtener una copia del código correspondiente a 1.2.0. Se necesitan Node.js 24,
npm y un servidor PostgreSQL. Mantener `cumio-api/` y `cumio-web/` como carpetas
hermanas dentro del repositorio. Los comandos siguientes usan PowerShell;
en otros shells se puede utilizar `npm` en lugar de `npm.cmd`.

Desde la raíz del proyecto:

```powershell
Set-Location cumio-api
npm.cmd ci
Copy-Item .env.example .env
```

Editar `.env` en privado: ajustar host, puerto, usuario y contraseña; mantener
`PGDATABASE=cumio`. El archivo de ejemplo no contiene una contraseña válida.
La cuenta de inicialización necesita crear la base y su esquema, o disponer de
una base vacía preparada con permisos suficientes.

**Solo para una instalación nueva y aislada**, inicializar los datos de ejemplo:

```powershell
npm.cmd run setup
npm.cmd test
npm.cmd start
```

Abrir [la tienda local](http://127.0.0.1:3000). En arranques posteriores basta
con `npm.cmd start`. No ejecutar la inicialización sobre una instalación activa
para diagnosticar fallos o actualizar versiones; una recuperación usa una copia
verificada y un procedimiento separado.

## Instalación con Docker Compose

Se necesitan Docker con contenedores Linux, Compose v2, acceso al registro de
imágenes y a npm, y puertos locales 3001 y 5433 disponibles. Desde la raíz de
una copia nueva:

```powershell
Copy-Item .env.docker.example .env.docker
# Sustituir los valores de ejemplo por configuración privada.
```

La [guía Docker](docs/DOCKER.md#instalación-desde-cero) detalla creación de la red
y el volumen externos, arranque de PostgreSQL, inicialización de una base vacía
o restauración, construcción y comprobaciones. Compose no crea automáticamente
el esquema ni aplica migraciones. No se debe ejecutar el procedimiento de
instalación nueva sobre los recursos de otra instalación.

La tienda con Compose se abre en [http://127.0.0.1:3001](http://127.0.0.1:3001).
La red y el volumen son externos; el volumen conserva los datos al sustituir app.
Una actualización exclusiva de la aplicación utiliza `--no-deps` tras validar
la imagen y conservar una etiqueta local de rollback.

## Pruebas automatizadas

Desde `cumio-api/`:

```powershell
npm.cmd test
npm.cmd run test:browser
```

La primera orden cubre validaciones, cesta, filtros y HTTP, incluidos los estados
200 y 503 de `/api/health` mediante simulación. La segunda utiliza un servidor
ficticio y Edge; comprueba versión dinámica, recuperación de cesta, filtros,
stock y regresión del correo del formulario, independiente del buscador.
No se crean pedidos en la base activa. Puede indicarse otra instalación de Edge
con `CUMIO_BROWSER`.

Para mantener los perfiles temporales dentro del proyecto al ejecutar la suite
visual en PowerShell, configurar estas variables **solo en esa terminal**:

```powershell
$env:TEMP = (Resolve-Path ../.tmp).Path
$env:TMP = $env:TEMP
npm.cmd run test:browser
```

Crear previamente `.tmp/` en la raíz si no existe. No son cambios persistentes
de Windows. `.tmp/` está excluida de Git y del contexto Docker.

La aceptación local de 1.2.0 superó 19 comprobaciones unitarias/HTTP con Node.js
24.24.0 y comprobaciones adicionales de interfaz en 1365×900 y 390×844, incluyendo
Tab, Enter y Escape. La suite permanente por sí sola puede abrir una ventana
mínima mayor de 390 px: consultar el [informe de versión](docs/RELEASE-1.2.0.md)
para distinguir ambas verificaciones y sus límites.

## Monitorización y endpoints

| Método y ruta | Función y respuestas |
|---|---|
| `GET /` | Interfaz HTML, HTTP 200 |
| `GET /api/productos` | Catálogo, variantes y stock, HTTP 200 |
| `GET /api/health` | `SELECT 1`; HTTP 200 con estado, versión y uptime; HTTP 503 si falla PostgreSQL |
| `POST /api/pedidos` | Crea un pedido; 201, 400 por datos inválidos o 409 por falta de stock |

Los pedidos se registran en PostgreSQL y descuentan stock aunque no exista cobro.
Las pruebas de compra se realizan únicamente en un entorno aislado.

Con Compose se puede consultar el estado sin imprimir la configuración privada:

```powershell
docker compose --env-file .env.docker config -q
docker compose --env-file .env.docker ps
docker stats --no-stream cumio-app cumio-db
```

App comprueba la salud cada 30 s, con timeout 5 s, tres reintentos y 15 s iniciales.
PostgreSQL tiene su propio check de disponibilidad. `unhealthy` no provoca por sí
solo un reinicio. Antes de compartir logs hay que revisar información sensible.

## Backup y restauración

La persistencia del volumen no sustituye un backup. La [guía de operación](docs/DOCKER.md#backup-y-restauración)
describe `pg_dump -Fc`, custodia privada, verificación del inventario y ensayo
con `pg_restore --exit-on-error` sobre otra instancia y una base vacía. Nunca se
restaura sobre la base activa como parte de una actualización de app.
Los volcados, las claves y los datos de pedidos no forman parte del repositorio.
El ensayo completo de restauración sigue pendiente de una operación autorizada.

## Estructura del proyecto

```text
.
├── cumio-api/                 # API, SQL, dependencias y pruebas
│   ├── server.js
│   ├── setup.js               # Inicialización explícita de una instalación nueva
│   ├── sql/
│   └── *.test.js / *.test.cjs
├── cumio-web/                 # Interfaz conectada a la API
├── demo/                      # Simulación autónoma en el navegador
├── docs/                      # Operación, versión y revisión publicable
├── Dockerfile
├── compose.yaml
├── .env.docker.example        # Plantilla pública sin secretos
├── CHANGELOG.md
└── .tmp/                      # Trabajo temporal local, excluido
```

La demo no consulta la API ni escribe en PostgreSQL. Para la aplicación Full
Stack se debe abrir la URL del servidor, no el HTML mediante un servidor ajeno.

## Versionado y estado de publicación

El proyecto utiliza versiones `MAJOR.MINOR.PATCH`. El paquete y su lockfile
identifican 1.2.0 y Compose declara `cumio-app:1.2.0`. El footer consulta la
versión de la API; no hay una segunda constante de versión en JavaScript.

Consultar [CHANGELOG.md](CHANGELOG.md), [el informe de versión](docs/RELEASE-1.2.0.md)
y [la revisión para GitHub](docs/REVISION-GITHUB-1.2.0.md).
El despliegue local está completado; no se ha creado ni publicado una etiqueta
Git de 1.2.0 en este trabajo. Quedan la revisión final y las acciones de
publicación expresamente autorizadas.

El servicio está configurado para acceso local. Un despliegue público requiere
TLS, control de acceso, permisos mínimos de datos y medidas de operación
adicionales descritas en la guía Docker.
