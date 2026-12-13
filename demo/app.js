const catalogo=[{"id": 1, "nombre": "Chaqueta Trevinca", "categoria": "Ropa", "precio": 14990, "descripcion": "Capa impermeable con capucha ajustable y bolsillos altos. Color teja.", "variantes": [{"id": 11, "producto_id": 1, "talla": "S", "stock": 5}, {"id": 12, "producto_id": 1, "talla": "M", "stock": 6}, {"id": 13, "producto_id": 1, "talla": "L", "stock": 2}, {"id": 14, "producto_id": 1, "talla": "XL", "stock": 0}]}, {"id": 2, "nombre": "Mochila Courel 35 L", "categoria": "Mochilas", "precio": 8990, "descripcion": "Espalda ventilada y cintur\u00f3n acolchado para rutas de d\u00eda. Verde oliva.", "variantes": [{"id": 21, "producto_id": 2, "talla": "\u00danica", "stock": 9}]}, {"id": 3, "nombre": "Botas Ancares", "categoria": "Calzado", "precio": 12990, "descripcion": "Botas de media ca\u00f1a en ante con suela de goma. Color arena.", "variantes": [{"id": 31, "producto_id": 3, "talla": "38", "stock": 4}, {"id": 32, "producto_id": 3, "talla": "39", "stock": 3}, {"id": 33, "producto_id": 3, "talla": "40", "stock": 4}, {"id": 34, "producto_id": 3, "talla": "41", "stock": 6}, {"id": 35, "producto_id": 3, "talla": "42", "stock": 1}, {"id": 36, "producto_id": 3, "talla": "43", "stock": 3}]}, {"id": 4, "nombre": "Plum\u00edfero Xistral", "categoria": "Ropa", "precio": 16990, "descripcion": "Aislamiento ligero con capucha y cierre frontal. Gris grafito.", "variantes": [{"id": 41, "producto_id": 4, "talla": "S", "stock": 2}, {"id": 42, "producto_id": 4, "talla": "M", "stock": 3}, {"id": 43, "producto_id": 4, "talla": "L", "stock": 4}, {"id": 44, "producto_id": 4, "talla": "XL", "stock": 3}]}];
let numero = 0;
function simular(items) {
 const lineas=items.map(({id,cantidad})=>{
  const producto=catalogo.find(p=>p.variantes.some(v=>v.id===id))
  return {v:producto.variantes.find(v=>v.id===id),cantidad,precio:producto.precio}
 })
 if(lineas.some(l=>l.cantidad>l.v.stock))return Response.json({error:"Stock insuficiente"},{status:409})
 let total=0
 for(const l of lineas){l.v.stock-=l.cantidad;total+=l.precio*l.cantidad}
 return Response.json({id:++numero,total})
}
const $ = (s) => document.querySelector(s);
const money = (n) =>
  (n / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
const dialog = $("dialog"),
  panel = $("#panel");
let products = [],
  category = "",
  cart = JSON.parse(localStorage.getItem("cumio") || "{}");
const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const photo = (p) => '<span class="pic i' + p.id + '"></span>';
function save() {
  localStorage.setItem("cumio", JSON.stringify(cart));
  $("#count").textContent = Object.values(cart).reduce((a, b) => a + b, 0);
}
function render() {
  $("#title").textContent = category || "La colección";
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === category));
  const grid = $("#grid");
  grid.replaceChildren();
  products
    .filter((p) => !category || p.categoria === category)
    .sort((a, b) => (a.precio - b.precio) * $("#sort").value)
    .forEach((p) => {
      const b = document.createElement("button");
      b.className = "card";
      b.innerHTML =
        photo(p) +
        "<small>" +
        esc(p.categoria) +
        "</small>" +
        esc(p.nombre) +
        '<span class="price">' +
        money(p.precio) +
        "</span>";
      b.onclick = () => detail(p);
      grid.append(b);
    });
}
function show(html) {
  panel.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function remaining(v) {
  return Math.min(v.stock, 10) - (cart[v.id] || 0);
}
function detail(p) {
  show(
    photo(p) +
      '<h2 id="heading">' +
      esc(p.nombre) +
      "</h2><p>" +
      esc(p.descripcion) +
      "</p><strong>" +
      money(p.precio) +
      '</strong><label class="row">Talla<select id="size">' +
      p.variantes
        .map(
          (v) =>
            '<option value="' +
            v.id +
            '" ' +
            (remaining(v) <= 0 ? "disabled" : "") +
            ">" +
            esc(v.talla) +
            (v.stock ? " · " + v.stock + " disponibles" : " · Agotada") +
            "</option>",
        )
        .join("") +
      '</select></label><button class="cta" id="add">Añadir a la cesta</button>',
  );
  $("#add").disabled = !p.variantes.some((v) => remaining(v) > 0);
  $("#add").onclick = () => {
    const id = $("#size").value;
    cart[id] = (cart[id] || 0) + 1;
    save();
    basket();
  };
}
function basket() {
  let total = 0,
    invalid = false,
    html = "";
  const items = [];
  for (const p of products)
    for (const v of p.variantes) {
      const n = cart[v.id];
      if (!n) continue;
      items.push({ id: v.id, cantidad: n });
      total += p.precio * n;
      invalid ||= n > v.stock;
      html +=
        '<div class="row"><div>' +
        esc(p.nombre) +
        " · " +
        esc(v.talla) +
        "<br>" +
        money(p.precio * n) +
        (n > v.stock ? "<br>Solo quedan " + v.stock : "") +
        '</div><div class="qty"><button aria-label="Restar" data-id="' +
        v.id +
        '">−</button>' +
        n +
        '<button aria-label="Sumar" data-id="' +
        v.id +
        '" ' +
        (remaining(v) <= 0 ? "disabled" : "") +
        ">+</button></div></div>";
    }
  show(
    '<h2 id="heading">Tu cesta</h2>' +
      (html
        ? html +
          '<hr><strong class="row">Total <span>' +
          money(total) +
          '</span></strong><form><label>Correo de prueba<input type="email" placeholder="ruta@example.com" required maxlength="150"></label><p>Pedido de demostración sin cobro ni envío. Usa datos ficticios.</p><button class="cta" ' +
          (invalid ? "disabled" : "") +
          '>Confirmar pedido</button></form><p role="alert"></p>'
        : "<p>Tu cesta está vacía.</p>"),
  );
  if (!html) return;
  panel.querySelectorAll("[data-id]").forEach(
    (b) =>
      (b.onclick = () => {
        const id = b.dataset.id;
        cart[id] += b.textContent === "+" ? 1 : -1;
        if (!cart[id]) delete cart[id];
        save();
        basket();
      }),
  );
  $("form").onsubmit = async (e) => {
    e.preventDefault();
    const email = $("input").value;
    dialog.querySelectorAll("button").forEach((b) => (b.disabled = true));
    dialog.oncancel = (e) => e.preventDefault();
    try {
      const r = simular(items);
      const data = await r.json();
      if (!r.ok) {
        await load();
        basket();
        $("input").value = email;
        $("[role=alert]").textContent = data.error;
        return;
      }
      cart = {};
      save();
      show(
        '<h2 id="heading">Pedido confirmado</h2><p>N.º ' +
          data.id +
          " · " +
          money(data.total) +
          "</p><p>Simulación completada. No se ha realizado ningún cargo.</p>",
      );
      await load();
    } catch {
      basket();
      $("[role=alert]").textContent =
        "Vuelve a intentarlo.";
    } finally {
      $("#close").disabled = false;
      dialog.oncancel = null;
    }
  };
}
async function load() {
  $("#bag").disabled = true;
  try {
    const r = Response.json(catalogo);
    if (!r.ok) throw Error();
    products = await r.json();
    render();
    save();
    $("#bag").disabled = false;
  } catch {
    $("#grid").textContent =
      "No hay conexión con el catálogo. Inicia la API y recarga la página.";
  }
}
$("#close").onclick = () => dialog.close();
$("#bag").onclick = basket;
$("#sort").onchange = render;
document.querySelectorAll("nav button").forEach(
  (b) =>
    (b.onclick = () => {
      category = b.dataset.cat;
      if (products.length) render();
      $("#catalogo").scrollIntoView();
    }),
);
load();
