BEGIN;
CREATE TABLE IF NOT EXISTS producto (
 id integer PRIMARY KEY, nombre text NOT NULL, categoria text NOT NULL,
 precio integer NOT NULL CHECK(precio>0), descripcion text NOT NULL
);
CREATE TABLE IF NOT EXISTS variante (
 id integer PRIMARY KEY, producto_id integer NOT NULL REFERENCES producto,
 talla text NOT NULL, stock integer NOT NULL CHECK(stock>=0), UNIQUE(producto_id,talla)
);
CREATE TABLE IF NOT EXISTS pedido (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 fecha timestamptz NOT NULL DEFAULT now(), email varchar(150) NOT NULL
);
CREATE TABLE IF NOT EXISTS linea (
 pedido_id bigint REFERENCES pedido, variante_id integer REFERENCES variante,
 cantidad integer NOT NULL CHECK(cantidad BETWEEN 1 AND 10),
 precio integer NOT NULL CHECK(precio>0), PRIMARY KEY(pedido_id,variante_id)
);
CREATE OR REPLACE VIEW resumen AS
 SELECT p.id,p.fecha,sum(l.cantidad) unidades,sum(l.cantidad*l.precio)/100.0 euros
 FROM pedido p JOIN linea l ON p.id=l.pedido_id GROUP BY p.id;
INSERT INTO producto VALUES
 (1,'Chaqueta Trevinca','Ropa',14990,'Capa impermeable con capucha ajustable y bolsillos altos. Color teja.'),
 (2,'Mochila Courel 35 L','Mochilas',8990,'Espalda ventilada y cinturón acolchado para rutas de día. Verde oliva.'),
 (3,'Botas Ancares','Calzado',12990,'Botas de media caña en ante con suela de goma. Color arena.'),
 (4,'Plumífero Xistral','Ropa',16990,'Aislamiento ligero con capucha y cierre frontal. Gris grafito.')
 ON CONFLICT DO NOTHING;
INSERT INTO variante VALUES
 (11,1,'S',5),(12,1,'M',6),(13,1,'L',2),(14,1,'XL',0),(21,2,'Única',9),
 (31,3,'38',4),(32,3,'39',3),(33,3,'40',4),(34,3,'41',6),(35,3,'42',1),(36,3,'43',3),
 (41,4,'S',2),(42,4,'M',3),(43,4,'L',4),(44,4,'XL',3) ON CONFLICT DO NOTHING;
COMMIT;
