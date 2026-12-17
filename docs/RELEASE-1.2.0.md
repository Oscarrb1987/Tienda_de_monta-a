# CUMIO 1.2.0 · Informe de versión

**Estado:** imagen construida y desplegada localmente el 17 de diciembre de 2026.
Publicación en GitHub pendiente. No se ha creado una etiqueta Git 1.2.0 como
parte de estos trabajos. La rama de preparación es `feature/docker-compose`.

## Contenido de la versión

- Empaquetado Docker con Node.js 24 y usuario `node` sin privilegios.
- Compose con aplicación y PostgreSQL separados, red y volumen externos,
  publicación de puertos en loopback y actualización selectiva de app.
- `GET /api/health` con consulta de solo lectura `SELECT 1`, versión del paquete,
  uptime y respuestas 200/503 sin detalles internos de error.
- JSON UTF-8 y footer con versión dinámica desde la API, sin duplicación manual
  en JavaScript; un fallo de la consulta de versión no bloquea el catálogo.
- Regresión del correo del formulario, independiente del buscador.
- Pruebas permanentes y documentación de instalación, operación y recuperación.

Paquete, lockfile e imagen declarada coinciden en 1.2.0. Esta versión no incorpora
migraciones de esquema ni reposición automática de stock. La demo estática es
independiente de la instalación Full Stack.

## Construcción y aceptación local completadas

| Comprobación | Resultado registrado |
|---|---|
| Imagen | cumio-app:1.2.0, construida localmente |
| Runtime dentro de la imagen | Node.js 24.24.0 |
| Usuario efectivo | node, UID 1000 |
| Dependencia directa | pg 8.23.1; árbol de dependencias válido |
| Instalación desde lockfile | 14 paquetes; npm informó 0 vulnerabilidades en ese momento |
| Unitarias y HTTP con Node.js 24 | 19 comprobaciones superadas, incluidos health 200/503 simulados |
| Suite permanente de navegador | Superada con catálogo y respuestas de pedido ficticios |
| Despliegue | Solo app, con --no-deps y --no-build tras validar la imagen |
| Estado posterior | App y PostgreSQL healthy |
| HTTP | /, /api/productos y /api/health devolvieron 200 |
| Versión de health y footer | 1.2.0 |
| UTF-8 | Decodificación válida y tildes comprobadas |
| Interfaz adicional | Escritorio 1365×900 y viewport emulado 390×844, sin desbordamiento horizontal |
| Funcionalidad | Búsqueda, categorías, cesta, persistencia y validez del formulario comprobadas |
| Teclado básico | Tab, Enter y Escape comprobados |

Los tests de salud se montaron de solo lectura en un contenedor temporal basado
en la imagen final, con `--network none`: no conectaron a PostgreSQL y no se
incorporaron a la imagen. La suite permanente usa respuestas simuladas, incluida
la conservación del correo tras un 409. La aceptación sobre la instalación
activa no envió pedidos; una protección del navegador bloqueaba cualquier
escritura HTTP y no registró intentos de POST.

La imagen no contiene tests propios de CUMIO. Cuatro archivos de prueba forman
parte de los paquetes distribuidos por npm; no se alteraron dependencias de
terceros para retirarlos. `pg-native` es opcional y no está instalado.

Se revisaron 152 archivos del árbol de aplicación de la imagen: no se encontraron
env, claves, informes privados, backups ni coincidencias con las contraseñas
locales en ese alcance. No es una auditoría forense de todas las capas base.

## Integridad del despliegue

PostgreSQL conservó exactamente su ID y StartedAt; app fue recreada. Se mantuvo
una imagen local de rollback y se conservaron las etiquetas de recuperación
anteriores. Las dos bases comprobadas antes del despliegue siguieron presentes.

| Recuento SQL de solo lectura | Antes | Después |
|---|---:|---:|
| Productos | 4 | 4 |
| Variantes | 15 | 15 |
| Unidades de inventario | 54 | 54 |
| Pedidos | 1 | 1 |
| Líneas | 1 | 1 |

Estos valores describen una instantánea aceptada; una instalación nueva con
semilla no contiene el mismo historial de pedidos. El despliegue no ejecutó
setup ni modificó datos. Las fuentes y credenciales conservaron sus hashes.
Las mediciones de recursos fueron instantáneas y no constituyen un benchmark.

## Evidencia y alcance de esta documentación

Los resultados anteriores proceden de las ejecuciones locales registradas
durante la preparación y aceptación de la versión. Esta revisión documental
los incorpora sin volver a acceder a Docker, PostgreSQL, carpetas personales o
artefactos externos al proyecto. No se publican perfiles de navegador,
credenciales, datos de pedidos, identificadores de contenedores ni rutas de
la máquina utilizada. No se adjuntan las capturas operativas privadas.

La suite permanente y los comandos de [Docker y operación](DOCKER.md) permiten
repetir las verificaciones técnicas. La emulación adicional de 390 px se realizó
con un controlador temporal y no está incorporada a la suite permanente; las
pruebas headless habituales pueden imponer una ventana mínima más ancha.

## Limitaciones pendientes

- Instalación completa desde cero en otro equipo, incluida disponibilidad de
  imágenes, aprovisionamiento e inicialización o recuperación de datos.
- Ensayo completo de backup/restauración en una instancia aislada y comprobación
  de roles, permisos, relaciones y secuencias.
- Accesibilidad exhaustiva, lector de pantalla, contraste medido, zoom, todos
  los recorridos de teclado, dispositivos físicos y otros navegadores.
- Revisión final de archivos y autorización de commit, push, etiqueta y release.
  El historial Git completo no se ha auditado en esta revisión.

Consultar [CHANGELOG.md](../CHANGELOG.md) y [la revisión para GitHub](REVISION-GITHUB-1.2.0.md).
La aceptación local es satisfactoria dentro del alcance indicado; no implica
una publicación remota ni la preparación de un servicio comercial público.
