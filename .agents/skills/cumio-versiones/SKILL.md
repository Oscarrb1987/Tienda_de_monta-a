---
name: cumio-versiones
description: Preparar, publicar o revertir versiones de Cumio, gestionar ramas, etiquetas, notas de cambios y sincronización local de la tienda con GitHub.
---

# Versiones de Cumio

1. Identificar la copia de Oscarrb1987/Tienda_de_monta-a, remoto, rama, HEAD, etiquetas y estado con git status --short --branch, git log -3 --oneline y git tag --sort=-version:refname. Comprobar si existe acceso al equipo efectivo. No confundir la demo alojada con el código local. No revelar credenciales en las URL.
2. Para bajar cambios, identificar el upstream y actualizar con git fetch. Revisar diferencias y usar git pull --ff-only en la rama correcta si el árbol está limpio. Si diverge, informar de los commits de cada lado y preservar el trabajo local. No usar force, reset destructivo ni stash silencioso.
3. Para preparar versión, comparar desde la última entrega verificable. Si no hay etiqueta, usar el historial y contrastar cumio-api/package.json y package-lock.json. No inventar entregas. Proponer parche para correcciones, menor para funcionalidad compatible o mayor para incompatibilidad. Si procede ajustar el paquete y el lockfile conjuntamente sin etiquetar de forma implícita. Preparar notas con cambios, requisitos, migraciones y prueba de retorno.
4. En una copia de pruebas, instalar con npm ci en cumio-api, ejecutar npm test, verificar GET /api/productos y probar compra y rechazo por stock solo en base aislada. Revisar diff y archivos preparados uno a uno. Excluir .env reales, node_modules, volcados, copias, claves y datos de clientes. Conservar la plantilla saneada. Para cambios de datos, comprobar que existe una copia recuperable antes de migrar.
5. Distinguir preparación, envío a GitHub, etiqueta, publicación de release y despliegue. Hacer únicamente lo solicitado, en la rama y audiencia autorizadas. Verificar SHA y destino tras cada operación. Nunca reutilizar una etiqueta publicada. Para revertir en rama compartida, proponer git revert del cambio concreto con pruebas y comprobar antes la compatibilidad del esquema. Restaurar datos requiere un plan separado.
6. Devolver versión anterior y nueva, SHA, enlace verificado si existe, resultados y pasos pendientes. En Windows, dar las órdenes exactas si el PC no es accesible.
