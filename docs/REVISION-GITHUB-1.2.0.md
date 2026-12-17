# CUMIO 1.2.0 · Revisión para GitHub

Fecha de revisión: 17 de diciembre de 2026. Rama: `feature/docker-compose`.
Estado: documentación preparada y despliegue local completado; publicación
remota pendiente. No se han realizado commits, push, merge ni etiquetas.

## Alcance y cambios documentales

Se revisaron el estado de Git, las versiones y los archivos publicables dentro
del proyecto. Los temporales de esta revisión se guardan en `.tmp/`, excluida
de Git y del contexto Docker. No se consultaron carpetas personales, archivos
operativos fuera del proyecto, el sistema de contenedores ni las bases de datos.

Documentos actualizados en esta revisión:

| Archivo | Contenido |
|---|---|
| README.md | Presentación, arquitectura Full Stack, Mermaid, tecnologías, instalación, pruebas, endpoints, backup, estructura y versionado |
| CHANGELOG.md | Aceptación y despliegue local de 1.2.0 completados; historial de 1.1.0 conservado |
| docs/RELEASE-1.2.0.md | Resultados consolidados, integridad, privacidad y límites de la aceptación |
| docs/DOCKER.md | Instalación desde cero, persistencia, monitorización, actualización selectiva, backup y restauración aislada |
| cumio-api/README.md | Inicio, contrato HTTP y pruebas coherentes con el repositorio actual |
| cumio-web/README.md | Integración con API, versión dinámica y documentación de la interfaz |
| docs/REVISION-GITHUB-1.2.0.md | Este informe publicable y lista de archivos para revisión del commit |

Se conservaron los cambios funcionales previos de 1.2.0. No se modificaron código
funcional, Dockerfile, Compose, exclusiones, credenciales ni configuración del
sistema en esta tarea documental. No se eliminaron archivos.

## Revisión de privacidad

Se inspeccionaron los archivos seguidos por Git y los nuevos no ignorados,
incluidos textos y recursos del proyecto. Se cotejaron las contraseñas de los
env locales contra sus bytes sin imprimir ni copiar los valores a informes.
El conjunto final comprende 44 archivos. También se buscaron patrones de claves
privadas, tokens de acceso y URI de PostgreSQL con contraseña, sin hallazgos.

| Control | Resultado |
|---|---|
| Coincidencias con las contraseñas configuradas localmente | Ninguna en los archivos revisados |
| Env reales, claves, backups, dependencias o temporales incorporados | No detectados en el conjunto seguido/nuevo publicable |
| Direcciones de correo | Solo ruta@example.com, valor ficticio de ejemplo |
| Rutas personales o específicas de la máquina | No detectadas en los archivos revisados |
| Ruta de navegador en browser.test.cjs | Ubicación estándar de Edge; se conserva y puede sustituirse con CUMIO_BROWSER |
| Informes operativos privados o perfiles de navegador entre los candidatos | No detectados |
| Plantillas | Valores de ejemplo sin secretos reales; deben reemplazarse en la instalación |

No se trasladaron capturas privadas, IDs de contenedores ni rutas operativas a
la documentación pública. La revisión de cadenas y nombres no equivale a una
inspección forense de recursos binarios ni a una auditoría de todo el historial
Git. No permite descartar por sí sola cualquier dato sensible de otra naturaleza.

## Exclusiones verificadas

`git check-ignore -v` confirmó las reglas de exclusión para `.env.docker`,
`cumio-api/.env`, `.tmp/` y una ruta ficticia dentro de `.tmp/`. La ruta ficticia
se utilizó solo como argumento; no se creó un archivo para probarla.

La negación `!.env.docker.example` permite versionar la plantilla, que aparece
en `git ls-files --others --exclude-standard`. Se revisó además la presencia
de `.tmp/` en `.dockerignore` mediante lectura estática; no se ejecutó Docker.

## Archivos que deberían incluirse en el commit de 1.2.0

La siguiente lista incluye los cambios previos de la versión y los documentos
actualizados. Es una propuesta revisada: no se ejecutó git add.

```text
.dockerignore
.gitignore
.env.docker.example
CHANGELOG.md
README.md
compose.yaml
cumio-api/README.md
cumio-api/browser.test.cjs
cumio-api/health.test.js
cumio-api/package.json
cumio-api/package-lock.json
cumio-api/server.js
cumio-web/README.md
cumio-web/app.js
cumio-web/index.html
docs/DOCKER.md
docs/RELEASE-1.2.0.md
docs/REVISION-GITHUB-1.2.0.md
```

No añadir env reales, `.tmp/`, dumps, claves, datos de pedidos, perfiles del
navegador o salidas accidentales de terminal. El archivo accidental local
anterior permanece intacto y excluido. Los archivos ya registrados sin cambios,
como Dockerfile, no necesitan añadirse otra vez a este commit.

## Validación de documentación

- Rama y estado de Git revisados, sin alterar el índice ni el historial.
- Versión 1.2.0 coherente entre paquete, lockfile e imagen declarada por Compose.
- Enlaces relativos y bloques de código comprobados estáticamente.
- Diagrama Mermaid revisado como código; no se ha renderizado en GitHub.
- `git diff --check` correcto; los avisos LF/CRLF de Git no son errores de espacios.
- Hashes de archivos no documentales comprobados: sin cambios en esta revisión.

No se repitieron pruebas de aplicación ni operaciones sobre Docker o PostgreSQL,
porque solo se editaron documentos. El informe de versión recoge los resultados
locales anteriores: Node.js 24.24.0, 19 comprobaciones unitarias/HTTP superadas,
aceptación adicional a 390 px, ambos servicios healthy y recuentos intactos.

## Instalación nueva y límites pendientes

La guía Docker contempla configuración privada, disponibilidad de imágenes,
puertos, nombres de recursos, red y volumen externos, arranque de db, elección
entre semilla para una base vacía y restauración, construcción y aceptación de
app. Documenta que Compose no automatiza el esquema, migraciones o restauración.
Los comandos son instrucciones futuras: no se ejecutaron durante esta revisión.

Quedan pendientes un ensayo completo en otro equipo, una restauración aislada,
accesibilidad exhaustiva, dispositivos físicos y otros navegadores. La emulación
adicional a 390 px no está automatizada en la suite permanente. El uso público
requiere medidas de operación y control de acceso adicionales.

`package.json` declara ISC, pero no hay un archivo LICENSE en la raíz: confirmar
la licencia que se desea publicar y los derechos de los recursos visuales antes
de cerrar la publicación. Esta revisión no añade ni modifica condiciones de licencia.

## Recomendación

La documentación y los 18 archivos propuestos están preparados para revisión
final del commit de 1.2.0. Antes de publicar, revisar expresamente la selección,
resolver la documentación de licencia y autorizar las operaciones Git remotas.
No se afirma que exista una release o etiqueta remota de 1.2.0. El despliegue
local validado y la publicación en GitHub son hitos distintos.
