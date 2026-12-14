# Historial de CUMIO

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
