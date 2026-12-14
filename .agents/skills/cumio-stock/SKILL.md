---
name: cumio-stock
description: Gestionar entradas de mercancía de Cumio en PostgreSQL, añadir productos o tallas, reponer unidades y comprobar stock por variante. Usar al recibir albaranes, altas de catálogo o entregas de almacén.
---

# Entradas de almacén en Cumio

Comprobar el esquema vigente de Oscarrb1987/Tienda_de_monta-a y la conexión real de cumio-api. La demo y la base del asistente son independientes del PC del usuario. Operar sobre la base solicitada. Para consultas, leer GET /api/productos o SELECT sobre producto y variante sin ejecutar altas.

1. Distinguir entrada positiva de inventario absoluto, devolución o corrección. Para entrada, recoger referencia única del albarán con proveedor, unidades, ID de producto, ID de variante y talla exacta. Resolverlos desde el catálogo actual. Si hay ambigüedad, pedir solo el dato que falta. No convertir un recuento en una suma.
2. Para alta, comprobar que el producto no exista con otro nombre o identificador, y elegir IDs libres para producto y variante. Confirmar precio en céntimos, categoría, descripción y tallas. Para una talla nueva de producto existente usar modo talla. Para altas proponer también la imagen, ruta permitida en server.js y categoría de navegación. La foto inicial usa cuatro posiciones de equipo.png. No prometer que las nuevas fotos aparezcan automáticamente.
3. Preparar un JSON por línea de albarán, con referencia distinta y estable por línea, conservándola en reintentos. Ejemplos ficticios
   - {"ref":"PROV-2026-001-L1","modo":"entrada","producto":1,"variante":11,"talla":"S","unidades":3}
   - {"ref":"PROV-2026-002-L1","modo":"alta","producto":8,"variante":81,"talla":"M","unidades":4,"nombre":"Forro Serra","categoria":"Ropa","descripcion":"Forro polar","precio":6990}
   - {"ref":"PROV-2026-002-L2","modo":"talla","producto":8,"variante":82,"talla":"L","unidades":2}
4. Ejecutar desde cumio-api con la ruta absoluta de scripts/entrada.cjs mediante node --env-file=.env RUTA_SCRIPT linea.json. Es una simulación con reversión. Comprobar host, base, producto, talla, cantidad y resultado. Explicar que al aplicar se crea si falta public.cumio_entrada para auditar y prevenir duplicados. Añadir --aplicar solo al registrar una entrada autorizada en el destino correcto. Requiere permisos para crear esa tabla la primera vez. Para lotes que deban aplicarse juntos, preparar y probar una única transacción de lote antes de ejecutarla. El script procesa una línea por transacción.
5. Contrastar la lectura posterior con la variante de la API tras recargar, informar referencia, stock previo, incremento y nuevo stock. Un duplicado exacto devuelve el recibo histórico, no una nueva entrada. Si falta acceso local, proporcionar script y comandos seguros para Windows. No afirmar que se actualizó la base sin verificación.
