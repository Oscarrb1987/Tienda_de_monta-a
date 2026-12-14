(function (root) {
  function limpiarCesta(value, products) {
    const clean = {};
    if (!value || typeof value !== "object" || Array.isArray(value)) return clean;
    const ids = products && new Set(products.flatMap(p => p.variantes.map(v => String(v.id))));
    for (const [id, quantity] of Object.entries(value)) {
      if (/^[1-9]\d*$/.test(id) && Number(id) <= 2147483647 &&
          Number.isInteger(quantity) && quantity >= 1 && quantity <= 10 &&
          (!ids || ids.has(id))) clean[id] = quantity;
    }
    return clean;
  }
  function leerCesta(storage) {
    try { return limpiarCesta(JSON.parse(storage.getItem("cumio") || "{}")); }
    catch { return {}; }
  }
  function guardarCesta(storage, cart) {
    try { storage.setItem("cumio", JSON.stringify(cart)); return true; }
    catch { return false; }
  }
  const normalizar = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
  function filtrar(products, category, query) {
    const term = normalizar(query.trim());
    return products.filter(p => (!category || p.categoria === category) && normalizar(p.nombre).includes(term));
  }
  function disponibles(variant, cart) {
    return Math.max(0, Math.min(variant.stock, 10) - (cart[variant.id] || 0));
  }
  function etiquetaStock(stock) {
    if (stock <= 0) return "Agotada · 0 disponibles";
    return stock + " disponibles" + (stock <= 3 ? " · Últimas unidades" : "");
  }
  const api = { limpiarCesta, leerCesta, guardarCesta, filtrar, disponibles, etiquetaStock };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Cumio = api;
})(globalThis);
