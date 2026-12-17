const $ = (s) => document.querySelector(s);
const money = (n) =>
  (n / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
const dialog = $("dialog"),
  panel = $("#panel");
let products = [],
  category = "",
  cart = Cumio.leerCesta(localStorage);
const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const photo = (p) => '<span class="pic i' + p.id + '"></span>';
function save() {
  Cumio.guardarCesta(localStorage, cart);
  $("#count").textContent = Object.values(cart).reduce((a, b) => a + b, 0);
}
function render() {
  $("#title").textContent = category || "La colección";
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === category));
  const grid = $("#grid");
  grid.replaceChildren();
  const matches = Cumio.filtrar(products, category, $("#search").value);
  if (!matches.length) grid.textContent = "No hay productos que coincidan con tu búsqueda.";
  matches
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
  return Cumio.disponibles(v, cart);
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
            " · " + Cumio.etiquetaStock(v.stock) +
            "</option>",
        )
        .join("") +
      '</select></label><button class="cta" id="add">Añadir a la cesta</button>',
  );
  const size = $("#size"), add = $("#add");
  size.value = String(p.variantes.find(v => remaining(v) > 0)?.id || "");
  const updateAvailability = () => {
    const selected = p.variantes.find(v => String(v.id) === size.value);
    add.disabled = !selected || remaining(selected) <= 0;
    $("#stock-note").textContent = selected ? Cumio.etiquetaStock(selected.stock) : "Todas las tallas están agotadas o ya están en tu cesta.";
  };
  const note = document.createElement("p");
  note.id = "stock-note";
  note.setAttribute("role", "status");
  size.closest("label").after(note);
  size.onchange = updateAvailability;
  updateAvailability();
  $("#add").onclick = () => {
    const id = $("#size").value;
    const selected = p.variantes.find(v => String(v.id) === id);
    if (!selected || remaining(selected) <= 0) return;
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
    if (invalid || !items.length) return;
    const email = dialog.querySelector('input[type="email"]').value.trim();
    dialog.querySelectorAll("button").forEach((b) => (b.disabled = true));
    dialog.oncancel = (e) => e.preventDefault();
    try {
      const r = await fetch("/api/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, items }),
      });
      const data = await r.json();
      if (!r.ok) {
        await load();
        basket();
        dialog.querySelector('input[type="email"]').value = email;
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
        "No se pudo verificar el pedido. Comprueba en DBeaver si se registró antes de repetirlo.";
    } finally {
      $("#close").disabled = false;
      dialog.oncancel = null;
    }
  };
}
async function load() {
  $("#bag").disabled = true;
  try {
    const r = await fetch("/api/productos");
    if (!r.ok) throw Error();
    products = await r.json();
    cart = Cumio.limpiarCesta(cart, products);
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
$("#search").oninput = render;
document.querySelectorAll("nav button").forEach(
  (b) =>
    (b.onclick = () => {
      category = b.dataset.cat;
      if (products.length) render();
      $("#catalogo").scrollIntoView();
    }),
);
async function loadVersion() {
  try {
    const response = await fetch("/api/health");
    if (!response.ok) return;
    const data = await response.json();
    if (typeof data.version !== "string" || !data.version) return;
    const version = $("#version");
    version.textContent = " · v" + data.version;
    version.hidden = false;
  } catch {
    // El catálogo funciona aunque no se pueda consultar la versión.
  }
}
loadVersion();
load();
