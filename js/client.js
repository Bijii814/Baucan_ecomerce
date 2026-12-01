/* ===== Davana Cake Café – client (storefront) behaviour =====
   Pure client-side. Requires a client login (see Auth in store.js). */

Auth.requireClient();

document.addEventListener("DOMContentLoaded", function () {
  var page = document.body.getAttribute("data-page");

  updateCartCount();
  bindLogout();
  bindAddButtons();
  bindDemoForms();

  if (page === "home" || page === "product") renderProducts(page);
  if (page === "product") initFilters();
  if (page === "cart") renderCart();
  if (page === "checkout") initCheckout();
});

function $(sel, root) { return (root || document).querySelector(sel); }
function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

function updateCartCount() {
  var n = Store.cartCount();
  $all("[data-cart-count]").forEach(function (el) { el.textContent = n; });
}

function bindLogout() {
  $all("[data-logout]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      Auth.logout();
      window.location.href = "index.html";
    });
  });
}

function toast(msg) {
  var t = document.createElement("div");
  t.className = "toast is-visible";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function () { t.classList.remove("is-visible"); }, 2200);
  setTimeout(function () { t.remove(); }, 2600);
}

function bindAddButtons() {
  $all("[data-add-to-cart]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      Store.addToCart({
        id: Number(btn.getAttribute("data-id")),
        name: btn.getAttribute("data-name"),
        price: Number(btn.getAttribute("data-price")),
        image: btn.getAttribute("data-image")
      });
      updateCartCount();
      toast(btn.getAttribute("data-name") + " added to your basket");
    });
  });
}

function bindDemoForms() {
  $all("[data-demo-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      toast(form.getAttribute("data-success") || "Thanks!");
      form.reset();
    });
  });
}

/* ---------- product rendering ---------- */
function productCard(p) {
  var available = p.status === "Available";
  return '' +
    '<article class="product-card card" data-product-card data-category="' + p.category + '" data-name="' + p.name.toLowerCase() + '" data-price="' + p.price + '">' +
      '<div class="product-media"><img src="' + p.image + '" alt="' + p.name + '" /><span class="product-badge">' + p.status + '</span></div>' +
      '<div class="product-info card-body">' +
        '<div class="product-title-row"><h3 class="product-title">' + p.name + '</h3><span class="product-price">' + peso(p.price) + '</span></div>' +
        '<p class="product-desc">' + (p.description || '') + '</p>' +
        (available
          ? '<button class="add-button" type="button" data-add-to-cart data-id="' + p.id + '" data-name="' + p.name + '" data-price="' + p.price + '" data-image="' + p.image + '">Add to basket <span>+</span></button>'
          : '<button class="add-button" type="button" disabled>Currently unavailable</button>') +
      '</div>' +
    '</article>';
}

function renderProducts(page) {
  var grid = document.getElementById("productGrid");
  if (!grid) return;
  var products = Store.products();
  grid.innerHTML = products.map(productCard).join("");
  bindAddButtons();
  if (page === "product") applyFilters();
}

/* ---------- product page filters ---------- */
function initFilters() {
  var search = document.getElementById("shopSearch");
  var sort = document.getElementById("shopSort");
  $all("#filterList .filter-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      $all("#filterList .filter-btn").forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      applyFilters();
    });
  });
  if (search) search.addEventListener("input", applyFilters);
  if (sort) sort.addEventListener("change", function () { sortCards(); applyFilters(); });
}

function currentFilter() {
  var active = $(".filter-btn.is-active");
  return active ? active.getAttribute("data-filter") : "all";
}

function applyFilters() {
  var grid = document.getElementById("shopGrid") || document.getElementById("productGrid");
  if (!grid) return;
  var cards = $all("[data-product-card]", grid);
  var term = (document.getElementById("shopSearch") || {}).value || "";
  term = term.trim().toLowerCase();
  var filter = currentFilter();
  var visible = 0;
  cards.forEach(function (card) {
    var okFilter = filter === "all" || card.getAttribute("data-category") === filter;
    var okTerm = !term || card.getAttribute("data-name").indexOf(term) !== -1;
    var show = okFilter && okTerm;
    card.hidden = !show;
    if (show) visible++;
  });
  var noRes = document.getElementById("noResults");
  if (noRes) noRes.classList.toggle("is-visible", visible === 0);
}

function sortCards() {
  var grid = document.getElementById("shopGrid") || document.getElementById("productGrid");
  var sort = document.getElementById("shopSort");
  if (!grid || !sort) return;
  var mode = sort.value;
  var cards = $all("[data-product-card]", grid);
  cards.sort(function (a, b) {
    var pa = Number(a.getAttribute("data-price")), pb = Number(b.getAttribute("data-price"));
    if (mode === "price-asc") return pa - pb;
    if (mode === "price-desc") return pb - pa;
    if (mode === "name") return a.getAttribute("data-name").localeCompare(b.getAttribute("data-name"));
    return 0;
  }).forEach(function (c) { grid.appendChild(c); });
}

/* ---------- cart page ---------- */
function renderCart() {
  var root = document.getElementById("cartRoot");
  if (!root) return;
  var cart = Store.cart();

  if (cart.length === 0) {
    root.innerHTML = '' +
      '<div class="callout"><div><h2>Your basket is empty.</h2><p>Add something lovely from the menu to get started.</p></div>' +
      '<a class="btn" href="product.html">Explore the menu <span>↗</span></a></div>';
    return;
  }

  var rows = cart.map(function (i) {
    return '' +
      '<div class="cart-row">' +
        '<img src="' + i.image + '" alt="' + i.name + '" class="cart-thumb" />' +
        '<div class="cart-row-main"><h3 class="cart-row-title">' + i.name + '</h3>' +
          '<span class="cart-row-price">' + peso(i.price) + '</span></div>' +
        '<div class="cart-qty">' +
          '<label class="sr-only" for="qty-' + i.id + '">Quantity</label>' +
          '<input id="qty-' + i.id + '" type="number" min="0" value="' + i.qty + '" data-qty-id="' + i.id + '" />' +
          '<button type="button" class="btn btn-outline btn-sm" data-qty-save="' + i.id + '">Update</button>' +
        '</div>' +
        '<div class="cart-row-total">' + peso(i.price * i.qty) + '</div>' +
        '<button type="button" class="link" data-cart-remove="' + i.id + '" style="background:none;border:none;cursor:pointer">Remove</button>' +
      '</div>';
  }).join("");

  root.innerHTML = '' +
    '<div class="cart-table">' + rows +
      '<div class="cart-summary"><span>Total</span><strong>' + peso(Store.cartTotal()) + '</strong></div>' +
      '<div class="cart-actions"><a class="btn btn-outline" href="product.html">Keep shopping</a>' +
      '<a class="btn btn-primary" href="checkout.html">Checkout <span class="btn-arrow">↗</span></a></div>' +
    '</div>';

  $all("[data-qty-save]", root).forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = Number(btn.getAttribute("data-qty-save"));
      var input = document.getElementById("qty-" + id);
      Store.updateCartQty(id, Math.max(0, parseInt(input.value, 10) || 0));
      renderCart(); updateCartCount();
    });
  });
  $all("[data-cart-remove]", root).forEach(function (btn) {
    btn.addEventListener("click", function () {
      Store.removeFromCart(Number(btn.getAttribute("data-cart-remove")));
      renderCart(); updateCartCount();
    });
  });
}

/* ---------- checkout page ---------- */
function initCheckout() {
  var cart = Store.cart();
  if (cart.length === 0) { window.location.href = "cart.html"; return; }

  var summary = document.getElementById("checkoutSummary");
  if (summary) {
    summary.innerHTML = cart.map(function (i) {
      return '<div class="summary-line"><span>' + i.name + ' × ' + i.qty + '</span><span>' + peso(i.price * i.qty) + '</span></div>';
    }).join("") + '<div class="cart-summary"><span>Total</span><strong>' + peso(Store.cartTotal()) + '</strong></div>';
  }

  var form = document.getElementById("checkoutForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var order = {
        date: new Date().toISOString().slice(0, 10),
        customerName: form.elements["name"].value,
        email: form.elements["email"].value,
        items: cart.map(function (i) { return { name: i.name, qty: i.qty, price: i.price }; }),
        total: Store.cartTotal(),
        fulfillment: form.elements["fulfillment"].value,
        status: "Pending"
      };
      Store.addOrder(order);
      Store.clearCart();
      updateCartCount();
      document.getElementById("checkoutWrap").classList.add("hidden");
      var success = document.getElementById("orderSuccess");
      success.classList.remove("hidden");
      document.getElementById("orderId").textContent = "#" + order.id;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}