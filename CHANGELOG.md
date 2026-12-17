# Historial de CUMIO

## 1.2.0 — 2026-12-17 · Despliegue local completado

Publicación en GitHub pendiente. Esta fecha identifica la aceptación local,
no una publicación remota ni la creación de una etiqueta Git.

### Funcionalidad y correcciones

- Imagen Docker con Node.js 24 y ejecución como usuario sin privilegios.
- Compose con PostgreSQL independiente, red y volumen externos, puertos locales
  y despliegue selectivo de app mediante `--no-deps`.
- `GET /api/health`: comprueba `SELECT 1`; responde 200 con estado, versión y
  uptime, o 503 con error genérico cuando PostgreSQL no está disponible.
- Respuestas JSON con `charset=utf-8` y `Cache-Control: no-store`.
- Footer con versión obtenida de la API, sin duplicarla en JavaScript; un fallo
  de esa consulta no bloquea la carga del catálogo.
- Correo del pedido tomado del campo del diálogo, independiente del buscador.
- Paquete, lockfile e imagen Compose identificados como 1.2.0.

### Validación y despliegue

- Imagen final construida con Node.js 24.24.0, usuario `node` y UID 1000.
- 19 comprobaciones unitarias/HTTP superadas con Node.js 24 en un contenedor
  temporal sin red, incluidos los estados 200/503 de salud con base simulada.
- Suite de navegador superada: versión dinámica, recuperación de cesta,
  búsqueda y stock; correo conservado tras un rechazo 409 ficticio.
- Aceptación adicional sobre la app local en 1365×900 y 390×844: búsqueda,
  categorías, cesta, formulario, footer 1.2.0 y teclado básico Tab/Enter/Escape.
  No se enviaron pedidos a la base activa.
- Actualización exclusiva de app con `--no-deps --no-build`, ambos servicios
  healthy y HTTP 200 en `/`, `/api/productos` y `/api/health`, con UTF-8 correcto.
- PostgreSQL conservó exactamente ID y StartedAt; recuentos antes/después de
  4 productos, 15 variantes, 54 unidades, 1 pedido y 1 línea, sin alteraciones.
- Imagen anterior conservada para rollback y etiquetas de recuperación previas
  mantenidas. Sin migraciones, ejecución de setup ni reposición de stock.

### Documentación y límites

- README con arquitectura Full Stack, Mermaid, instalación local y contenedores,
  pruebas, monitorización, persistencia, backup y versionado.
- Plantilla `.env.docker.example` publicable; env reales y `.tmp/` excluidos.
- Guías de instalación desde cero, actualización selectiva y restauración aislada.
- Pendientes: instalación completa en otro equipo, ensayo de restauración,
  accesibilidad exhaustiva, dispositivos físicos y otros navegadores.
- La emulación adicional de 390 px no forma parte de la suite permanente.

Consultar [el informe de versión](docs/RELEASE-1.2.0.md) y
[la revisión para GitHub](docs/REVISION-GITHUB-1.2.0.md) para el alcance y las
limitaciones de la evidencia. No se ha publicado una release de 1.2.0.

## 1.1.0 — 2026-12-14

### Correctivo

- Recuperación de la cesta ante JSON corrupto o estructuras inválidas en `localStorage`.
- Validación de identificadores de variante y cantidades enteras entre 1 y 10; eliminación de referencias ajenas al catálogo tras cargarlo.
- La tienda sigue funcionando si el navegador bloquea el almacenamiento; en ese caso la persistencia no está disponible.
- La API admite `application/json; charset=utf-8`.

### Evolutivo

- Búsqueda por nombre combinable con categorías, sin distinguir mayúsculas ni tildes.
- Estado vacío cuando no hay coincidencias.
- Disponibilidad por talla y aviso de últimas unidades para existencias entre 1 y 3.
- Selección de la primera talla disponible y controles para impedir añadir variantes agotadas o superar diez unidades.
- Buscador con etiqueta, avisos accesibles y distribución adaptable a móvil.

### Verificación reproducible

Desde `cumio-api`, ejecutar `npm.cmd test`. Incluye las validaciones anteriores, recuperación y persistencia de cesta, filtros combinados, disponibilidad y pruebas HTTP sin escribir en PostgreSQL.

La prueba HTTP levanta un servidor en un puerto efímero y envía únicamente pedidos inválidos, que se rechazan antes de conectar a la base. No crea pedidos ni modifica existencias.

Para verificar la interfaz real, ejecutar `npm.cmd run test:browser`. Requiere Microsoft Edge en su ubicación habitual de Windows; puede indicarse otra ruta con `CUMIO_BROWSER`. Utiliza un perfil temporal y un catálogo ficticio, comprueba recuperación de JSON corrupto, persistencia tras una recarga real, búsqueda y categorías, tallas agotadas, avisos de stock, foco del buscador y ausencia de desbordamiento horizontal.

Resultados del 14/12/2026: 16 pruebas unitarias/HTTP y una prueba de navegador superadas. Edge comprobó anchuras interiores de 1341 y 492 píxeles (su ventana headless aplica un mínimo; no se acredita un viewport de 390 píxeles). El foco se comprueba por código; queda pendiente la revisión manual completa con teclado y lector de pantalla.

La demo estática, la base restaurada y las copias de seguridad quedan fuera de esta versión. Esta entrega no incluye migraciones de base de datos. Para volver a la versión anterior en una rama compartida, usar `git revert` del commit de mejoras y reiniciar la API; no requiere restaurar datos. La revisión manual completa con teclado y lector de pantalla sigue pendiente.
