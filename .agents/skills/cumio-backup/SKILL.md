---
name: cumio-backup
description: Crear y verificar copias de seguridad de clientes y contactos de pedidos de Cumio. Usar al pedir backup, recuperación de correos, prueba de restauración o respaldo completo de la tienda PostgreSQL.
---

# Copias de clientes de Cumio

1. Comprobar destino y esquema actuales. En Oscarrb1987/Tienda_de_monta-a, versión inicial, el correo está en public.pedido.email. No existe ficha independiente de cliente. Conservar correo, pedido y fecha para poder reconstruir la relación. No tratar cada dirección como una persona verificada. Si hay nuevas tablas de clientes, revisar relaciones, permisos y alcance antes de adaptar la extracción. La demo estática no guarda pedidos en PostgreSQL.
2. Trabajar en el equipo que accede a la base autorizada. Identificar ubicación privada de la copia y otra separada para la clave. Comprobar que ambas estén fuera del proyecto, con permisos restringidos al usuario y sin sincronización pública. No pedir contraseñas ni claves en el chat ni subir copias a GitHub. Si no se tiene acceso al equipo, proporcionar el script y los pasos locales y distinguir preparación de ejecución.
3. Para el esquema inicial, usar scripts/contactos.cjs desde cumio-api con Node 24 o compatible y pg instalado. Usar rutas absolutas privadas ya existentes para las carpetas. Sustituir los marcadores en los comandos. Guardar la clave en custodia segura separada antes de depender de la copia. Reutilizar la existente para verificar sus archivos. Nunca mostrar su contenido.
   - Solo si no existe clave, ejecutar node RUTA_SCRIPT clave RUTA_CLAVE
   - Para crear, usar node --env-file=.env RUTA_SCRIPT crear RUTA_CLAVE RUTA_NUEVA.cumio
   - Para verificar sin base, usar node RUTA_SCRIPT verificar RUTA_CLAVE RUTA_COPIA.cumio
   - Para probar la recuperación en una instancia de ensayo con base cumio, ejecutar node --env-file=.env RUTA_SCRIPT ensayar RUTA_CLAVE RUTA_COPIA.cumio
4. Comprobar autenticidad y recuentos. La prueba carga una tabla temporal y revierte. No restaurar sobre pedidos reales sin petición expresa, respaldo previo, revisión de diferencias y plan de reversión. Un archivo sin pedidos no acredita la existencia de clientes. Informar fecha UTC, alcance, conteo, ubicación privada y estado de verificación sin revelar datos personales. No borrar históricos ni programar tareas salvo solicitud.
5. La extracción está pensada para el volumen educativo de Cumio. Si se solicita recuperación integral del sistema, preparar un volcado completo con pg_dump en formato personalizado en almacenamiento cifrado, verificar su inventario con pg_restore --list y probar pg_restore --exit-on-error en una base nueva aislada. Revisar roles, secuencias, relaciones, cantidades y totales. No sobrescribir la base activa ni confundir una lista de contactos con un respaldo integral.
