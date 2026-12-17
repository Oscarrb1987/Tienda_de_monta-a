# CUMIO · Docker y operación

Guía de instalación y mantenimiento de 1.2.0. El despliegue local de esta versión
ya se completó; los comandos siguientes son procedimientos reproducibles para
operaciones futuras. No implican que la versión se haya publicado en GitHub ni
que se haya ensayado una instalación completa en otro equipo.

## Arquitectura y persistencia

`Dockerfile` parte de `node:24-bookworm-slim`, instala desde el lockfile con
`npm ci --omit=dev` y ejecuta `node server.js` como usuario `node`. Incluye el
paquete, la API, SQL e interfaz; no copia las pruebas propias. El arranque no
ejecuta `setup.js` ni aplica migraciones.

| Recurso | Configuración de Compose |
|---|---|
| Proyecto | `cumio` |
| Aplicación | `app`, imagen local `cumio-app:1.2.0`, contenedor `cumio-app` |
| Base de datos | `db`, imagen `postgres:19`, contenedor `cumio-db` |
| HTTP del equipo | `127.0.0.1:3001` hacia app:3000 |
| PostgreSQL del equipo | `127.0.0.1:5433` hacia db:5432 |
| Conexión de la API | `db:5432`, base definida por configuración |
| Red externa | `cumio-net` |
| Volumen externo | `cumio_data`, montado en `/var/lib/postgresql` |
| Reinicio | `unless-stopped` |

La red y el volumen son `external: true`: deben existir antes de arrancar.
Reemplazar app no elimina los datos del volumen. La persistencia no protege
frente a errores SQL, pérdida del disco o corrupción; requiere backup verificado.
No conectar un directorio de otra versión mayor de PostgreSQL sin planificar
una migración o restauración compatible.

`.env.docker` proporciona `POSTGRES_DB`, `POSTGRES_USER` y `POSTGRES_PASSWORD`.
La plantilla pública solo incluye valores de ejemplo. En un volumen vacío,
la imagen de PostgreSQL crea el usuario y la base configurados; cambiar esas
variables después no cambia las credenciales de un volumen existente.

## Instalación desde cero

### Requisitos

- Copia completa del código correspondiente a 1.2.0, Docker Engine/Desktop en
  modo Linux y Compose v2.
- Acceso a los registros de imágenes y a npm, espacio de almacenamiento y puertos
  3001 y 5433 disponibles; comprobar también conflictos de nombres de recursos.
- Configuración privada propia y permisos para operar Docker.
- Disponibilidad de `node:24-bookworm-slim` y `postgres:19` para la arquitectura
  de destino. Son las referencias declaradas y usadas en la validación local;
  su disponibilidad en otro equipo debe comprobarse antes de instalar.
- Node.js 24 y npm locales para las pruebas fuera de contenedores; Edge para la
  suite de navegador. No son necesarios en el host para arrancar solo Compose.

Los ejemplos usan PowerShell desde la raíz de un checkout nuevo. No ejecutar
este procedimiento de inicialización sobre recursos de una instalación activa.

### 1. Configuración y recursos nuevos

```powershell
Copy-Item .env.docker.example .env.docker
# Editar el archivo en privado y reemplazar la contraseña de ejemplo.
# Mantener POSTGRES_DB=cumio para seguir esta guía.
docker compose --env-file .env.docker config -q
docker network create cumio-net
docker volume create cumio_data
docker compose --env-file .env.docker up -d db
docker compose --env-file .env.docker ps
```

Antes de crear recursos, comprobar que sus nombres no pertenecen a otra
instalación. Esperar a que db esté healthy. `config -q` valida sin mostrar la
configuración expandida, que contiene secretos. Compose no instala el esquema.

### 2. Elegir semilla o restauración

**Base nueva y vacía con datos de ejemplo:**

```powershell
docker cp cumio-api/sql/01.sql cumio-db:/tmp/cumio-inicial.sql
docker exec cumio-db sh -c 'exec psql -X -v ON_ERROR_STOP=1 -U $POSTGRES_USER -d $POSTGRES_DB -f /tmp/cumio-inicial.sql'
```

El archivo se copia como bytes para conservar UTF-8. Crea tablas, relaciones,
vista y catálogo inicial. No crea pedidos ni reproduce el stock de una
instalación existente. No reutilizar la semilla como actualización o reparación.

**Recuperación de una instalación:** usar un backup verificado en una instancia
nueva siguiendo la sección de restauración. No cargar semilla antes de restaurar.
La base auxiliar de ensayo tampoco se crea automáticamente con el Compose actual.

### 3. Construir y arrancar la aplicación

```powershell
docker compose --env-file .env.docker build app
docker compose --env-file .env.docker up -d --no-deps --no-build app
docker compose --env-file .env.docker ps
```

Esperar al healthcheck y abrir [la tienda](http://127.0.0.1:3001). Verificar `/`,
`/api/productos` y `/api/health`, UTF-8, versión 1.2.0 en el footer y recuentos
coherentes con la fuente de datos elegida. No realizar compras de comprobación
sobre una base que contenga datos activos.

No hay servicio de migración, aprovisionamiento automático de backups ni
restauración automática. Una instalación nueva necesita completar explícitamente
los pasos anteriores; no basta con copiar Compose y ejecutar up.

## Healthchecks y monitorización

El check de db ejecuta `pg_isready` cada 10 s, timeout 5 s, cinco reintentos y
15 s iniciales. Comprueba disponibilidad del servidor, no integridad del inventario.

El check de app usa Node.js y `fetch` contra
`http://127.0.0.1:3000/api/health` dentro del contenedor: intervalo 30 s,
timeout 5 s, tres reintentos y 15 s iniciales. La ruta ejecuta `SELECT 1`,
devuelve 200 si PostgreSQL responde y 503 con error genérico si falla. La API
expone versión y uptime; las respuestas JSON son UTF-8 y no se almacenan en caché.

`depends_on` con `service_healthy` ordena el arranque normal. `--no-deps` exige
comprobar previamente db. Un estado unhealthy no reinicia por sí solo el proceso;
la política restart actúa cuando este termina.

```powershell
docker compose --env-file .env.docker config -q
docker compose --env-file .env.docker ps
docker stats --no-stream cumio-app cumio-db
docker logs --tail 100 cumio-app
```

Revisar y sanear los logs antes de compartirlos. No publicar salidas completas
de `docker inspect` o de Compose expandido que puedan contener credenciales.

## Actualización selectiva y recuperación de app

Antes de desplegar: revisar Git y Compose, registrar ID, StartedAt, salud,
recuentos y bases existentes; conservar la imagen efectiva con una etiqueta
local de rollback. Construir app y ejecutar las pruebas con Node.js 24 en un
contenedor temporal sin red, montando los tests de solo lectura, sin añadirlos
a las capas de producción.

Con la imagen ya validada:

```powershell
docker compose --env-file .env.docker up -d --no-deps --no-build app
```

Esperar como máximo 120 s al estado healthy. Repetir HTTP, recuentos y bases;
confirmar que db conserva exactamente ID y StartedAt y que app se ha recreado.
El conjunto 4 productos, 15 variantes, 54 unidades, 1 pedido y 1 línea describe
la instantánea local aceptada, no todas las instalaciones nuevas.

Si falla una comprobación, detener el avance y diagnosticar sin modificar db.
Para recuperar app, preparar `.tmp/rollback.yaml` con la etiqueta conservada:

```yaml
services:
  app:
    image: cumio-app:rollback-FECHA
```

Después de revisar la imagen y autorizar la recuperación:

```powershell
docker compose --env-file .env.docker -f compose.yaml -f .tmp/rollback.yaml config -q
docker compose --env-file .env.docker -f compose.yaml -f .tmp/rollback.yaml up -d --no-deps --no-build app
```

No usar una etiqueta inexistente. Una imagen anterior sin `/api/health` necesita
un check compatible en el override. No restaurar la base ni ejecutar setup para
revertir únicamente la aplicación. Mantener las etiquetas de recuperación previas.

## Backup y restauración

Guardar copias completas fuera de los archivos publicables, en almacenamiento
privado cifrado, con permisos adecuados y clave custodiada por separado. `.tmp/`
es trabajo temporal, no custodia duradera. El dump de una base no incluye roles
globales: documentar su recreación y permisos sin publicar contraseñas.

### Backup completo

Elegir un nombre único en lugar de FECHA y una ruta absoluta privada para
`$backupDir`. Los siguientes comandos generan una copia cuando se autorice:

```powershell
# Definir $backupDir con la carpeta privada cifrada previamente preparada.
docker exec cumio-db sh -c 'exec pg_dump -U $POSTGRES_USER -d $POSTGRES_DB -Fc -f /tmp/cumio-FECHA.backup'
docker exec cumio-db pg_restore --list /tmp/cumio-FECHA.backup
docker cp cumio-db:/tmp/cumio-FECHA.backup (Join-Path $backupDir 'cumio-FECHA.backup')
Get-FileHash (Join-Path $backupDir 'cumio-FECHA.backup') -Algorithm SHA256
```

El archivo temporal del contenedor no sustituye la copia privada. Registrar
fecha, versiones, suma de comprobación y recuentos sin publicar datos personales.
No sobrescribir backups anteriores. Un inventario correcto de pg_restore no
prueba por sí solo que el dump pueda restaurarse.

### Ensayo de restauración aislado

Requiere autorización y recursos nuevos, independientes de los activos. Elegir
nombres libres; no usar `cumio_data` ni la red de la aplicación. Preparar en
privado `.tmp/restore.env` con usuario y contraseña nuevos y
`POSTGRES_DB=cumio_restore_verify`; no copiar las credenciales activas.

```powershell
docker volume create cumio_restore_check_data
docker run -d --name cumio-restore-check --network none --env-file .tmp/restore.env --mount type=volume,source=cumio_restore_check_data,target=/var/lib/postgresql postgres:19
# Esperar a que acepte conexiones; comprobarlo con pg_isready dentro del contenedor.
docker exec cumio-restore-check sh -c 'exec pg_isready -U $POSTGRES_USER -d $POSTGRES_DB'
docker cp (Join-Path $backupDir 'cumio-FECHA.backup') cumio-restore-check:/tmp/cumio.backup
docker exec cumio-restore-check sh -c 'exec pg_restore --exit-on-error --no-owner --no-acl -U $POSTGRES_USER -d $POSTGRES_DB /tmp/cumio.backup'
```

Usar herramientas compatibles con la versión mayor de PostgreSQL del backup.
`--no-owner --no-acl` facilita el ensayo con otro rol; la recuperación operativa
requiere restablecer y comprobar propietarios y permisos previstos. Validar
productos, variantes, stock, pedidos, líneas, relaciones, totales y secuencias.
No usar `--clean` ni apuntar a la base activa. Conservar los recursos y copias
hasta decidir expresamente su gestión posterior.

No se ha ejecutado un ensayo completo de restauración como parte de la
aceptación documentada de 1.2.0. La guía no sustituye esa comprobación.

## Publicación y límites de operación

`.env.docker.example` y `cumio-api/.env.example` son plantillas publicables;
los env reales, `.tmp/`, claves y backups se excluyen. La exclusión no elimina
archivos que ya estuvieran registrados en Git: revisar candidatos e historial
según el alcance de publicación. Ver [la revisión para GitHub](REVISION-GITHUB-1.2.0.md).

El servicio publica puertos solo en loopback. Una exposición pública requiere
TLS/proxy, control de acceso a pedidos, permisos mínimos de datos, protección
de datos, límites de peticiones, idempotencia y una operación segura.
El despliegue local completado no equivale a publicación en GitHub ni a una
certificación de disponibilidad para explotación pública.
