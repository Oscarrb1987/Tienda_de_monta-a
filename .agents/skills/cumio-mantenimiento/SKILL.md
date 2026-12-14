---
name: cumio-mantenimiento
description: Diagnosticar incidencias de la tienda Cumio, revisar su estado o reparar fallos del catálogo, cesta, API y conexión PostgreSQL. Usar ante errores de carga, dependencias, arranque o pedidos.
---

# Mantenimiento de Cumio

Distinguir la demo estática de la instalación Node.js que sirve cumio-web y usa la base cumio. Tomar como referencia Oscarrb1987/Tienda_de_monta-a. Identificar revisión y entorno real antes de actuar. El localhost del asistente no representa el PC Windows del usuario.

1. Recoger síntoma, pasos, alcance y último cambio. En la copia de trabajo revisar git status, versiones de Node y npm y, desde cumio-api, npm.cmd list pg y npm.cmd test. Conservar los cambios locales. Si falta pg y hay lockfile coherente, usar npm.cmd ci en un entorno de desarrollo adecuado. Evitar reinstalar o reiniciar servicios en uso sin necesidad.
2. En la máquina que sirve la tienda, ejecutar con Node 24 o compatible el archivo adjunto scripts/estado.cjs. Consultar solo página y catálogo local. Si se trabaja a distancia, proporcionar el archivo y la orden PowerShell equivalente al usuario. No crear pedidos de diagnóstico en la base activa.
3. Ante conexión rechazada, comprobar proceso y puerto 3000. Si está parado, iniciar desde cumio-api con npm.cmd start cuando proceda. Para 500, comprobar servicio PostgreSQL, host, puerto, PGDATABASE y rol efectivo sin mostrar secretos. Inspeccionar registros depurados. Para página vacía con API correcta, revisar consola, rutas permitidas en server.js, carpetas hermanas y render en app.js. Un 409 puede indicar falta de stock normal.
4. Si se pide reparar, reproducir el fallo, aplicar la corrección mínima y repetir la comprobación y una prueba de regresión. Usar datos ficticios en un entorno separado. Nunca ejecutar setup como reparación automática.
5. Entregar síntoma, causa comprobada o hipótesis, acción, resultado, riesgos pendientes y reversión. Distinguir pruebas realizadas de instrucciones pendientes.
