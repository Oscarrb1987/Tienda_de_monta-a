---
name: cumio-mejoras
description: Diseñar, implementar y probar nuevas funciones, accesibilidad y mejoras visuales o de rendimiento para Cumio. Usar al pedir buscadores, filtros, fichas, cesta, administración o cambios de interfaz.
---

# Mejoras de Cumio

Trabajar en la revisión actual de Oscarrb1987/Tienda_de_monta-a. Identificar qué se ha solicitado modificar entre cumio-web, cumio-api, demo estática y la vista alojada. Distinguir la copia del PC del usuario y los entornos accesibles. Si solo se solicitan ideas, priorizar tres por utilidad y esfuerzo y describir cómo medir el resultado.

1. Definir comportamiento actual, criterio de aceptación y dos casos de borde. Revisar git status y el flujo real desde HTML y app.js hasta server.js y sql/01.sql. Evitar tocar cambios ajenos.
2. Implementar el cambio mínimo completo en el destino solicitado. Conservar idioma, euros y precios enteros en céntimos. En la web, mantener la cesta local cumio por identificador de variante. En el servidor, recalcular precios, validar entradas y proteger la compra transaccional. Usar parámetros SQL y texto seguro en el DOM. Evitar exponer una operación administrativa sin control de acceso.
3. Al ampliar catálogo, revisar la imagen compuesta equipo.png, clases por ID, lista de archivos servidos, filtros de categoría y datos de demo. Prever imagen alternativa para nuevas referencias. Si cambia el esquema, entregar una migración compatible con datos existentes y plan de reversión. No reinicializar ni cambiar stock real.
4. Ejecutar desde cumio-api npm.cmd test o npm test y añadir casos para la función nueva. Comprobar escritorio y móvil, teclado, recarga, cesta, estados vacío, agotado y error. Probar compras con datos ficticios en base separada. Para rendimiento, comparar la misma medición antes y después. Si falta entorno, indicar el paso pendiente.
5. Presentar cambios, archivos, prueba reproducible, límites y reversión. Limitar publicaciones a lo autorizado. Si el usuario trabaja en VS Code, adaptar los comandos a PowerShell.
