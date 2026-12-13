-- Ejecutar antes y después de comprar
SELECT p.nombre,v.talla,v.stock FROM producto p
JOIN variante v ON v.producto_id=p.id ORDER BY v.id;

SELECT id,fecha,unidades,round(euros,2) AS total FROM resumen ORDER BY id DESC;

SELECT l.pedido_id,p.nombre,v.talla,l.cantidad,l.precio/100.0 AS precio_unitario
FROM linea l JOIN variante v ON l.variante_id=v.id
JOIN producto p ON p.id=v.producto_id ORDER BY l.pedido_id DESC;
