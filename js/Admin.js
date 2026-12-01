/* ===== Davana Cake Café – Admin (standalone client logic) =====
   Pure client-side. Data comes from store.js (localStorage).
   Login is gated by the "admin" role in sessionStorage. */

(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // ---- view switching ----
  function showLogin() {
    $("loginView").classList.remove("hidden");
    $("appView").classList.add("hidden");
  }
  function showApp() {
    $("loginView").classList.add("hidden");
    $("appView").classList.remove("hidden");
  }

  function checkSession() {
    if (Auth.isAdmin()) { showApp(); loadData(); }
    else showLogin();
  }

  // ---- login / logout ----
  $("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    $("loginError").classList.add("hidden");
    var email = $("email").value.trim().toLowerCase();
    var password = $("password").value;
    if (email === "admin@davana.com" && password === "admin123") {
      Auth.login("admin");
      showApp(); loadData();
    } else {
      $("loginError").classList.remove("hidden");
    }
  });

  $("forgot").addEventListener("click", function (e) {
    e.preventDefault();
    alert("Demo login:\nEmail: admin@davana.com\nPassword: admin123");
  });

  $("logoutBtn").addEventListener("click", function () {
    Auth.logout();
    showLogin();
  });

  // ---- tabs ----
  var headings = { dashboard: "Dashboard", products: "Products", orders: "Orders" };
  Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"), function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var tab = link.getAttribute("data-tab");
      Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"), function (l) {
        l.classList.toggle("active", l === link);
      });
      ["dashboard", "products", "orders"].forEach(function (t) {
        $("tab-" + t).classList.toggle("hidden", t !== tab);
      });
      $("pageHeading").textContent = headings[tab];
    });
  });

  // ---- data ----
  function loadData() {
    renderStats();
    renderRecent();
    renderProducts();
    renderOrders();
  }

  function renderStats() {
    var orders = Store.orders(), products = Store.products(), customers = Store.customers();
    var revenue = orders.filter(function (o) { return o.status !== "Cancelled"; })
      .reduce(function (s, o) { return s + o.total; }, 0);
    var cards = [
      ["Orders", orders.length],
      ["Products", products.length],
      ["Customers", customers.length],
      ["Revenue", peso(revenue)]
    ];
    $("statGrid").innerHTML = cards.map(function (c) {
      return '<div class="stat-card"><div class="stat-label">' + esc(c[0]) +
        '</div><div class="stat-value">' + esc(c[1]) + "</div></div>";
    }).join("");
  }

  function renderRecent() {
    var rows = Store.orders().slice(0, 5).map(function (o) {
      return "<tr><td>#" + esc(o.id) + "</td><td>" + esc(o.customerName) +
        "</td><td>" + esc(o.date) + "</td><td>" + peso(o.total) +
        '</td><td><span class="badge">' + esc(o.status) + "</span></td></tr>";
    }).join("");
    $("recentOrders").innerHTML =
      "<thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody>" +
      rows + "</tbody>";
  }

  function renderProducts() {
    var rows = Store.products().map(function (p) {
      var data = esc(JSON.stringify(p));
      return "<tr><td>" + esc(p.name) + "</td><td>" + esc(p.category) + "</td><td>" + peso(p.price) +
        '</td><td><span class="badge">' + esc(p.status) + "</span></td><td>" +
        '<button type="button" class="link" data-edit="' + data + '">Edit</button> ' +
        '<button type="button" class="link" data-del="' + esc(p.id) + '" style="color:var(--error)">Delete</button>' +
        "</td></tr>";
    }).join("");
    $("productsTable").innerHTML =
      "<thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>" +
      rows + "</tbody>";
  }

  function renderOrders() {
    var rows = Store.orders().map(function (o) {
      var opts = ["Pending", "Preparing", "Completed", "Cancelled"].map(function (s) {
        return '<option' + (o.status === s ? " selected" : "") + ">" + s + "</option>";
      }).join("");
      var items = o.items.map(function (i) { return i.name + " ×" + i.qty; }).join(", ");
      return "<tr><td>#" + esc(o.id) + "</td><td>" + esc(o.customerName) +
        '<br><span class="muted">' + esc(o.email) + "</span></td><td>" + esc(o.date) +
        "</td><td>" + esc(items) + "</td><td>" + peso(o.total) + "</td><td>" + esc(o.fulfillment) +
        '</td><td><select data-order="' + esc(o.id) + '" style="height:34px;border:1px solid var(--input-border);border-radius:8px;padding:0 8px">' +
        opts + "</select></td></tr>";
    }).join("");
    $("ordersTable").innerHTML =
      "<thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Fulfillment</th><th>Status</th></tr></thead><tbody>" +
      rows + "</tbody>";
  }

  // ---- product form ----
  var form = $("productForm");
  function resetForm() {
    form.reset(); $("p-id").value = "";
    $("p-submit").textContent = "Add product";
    $("p-cancel").classList.add("hidden");
  }
  $("p-cancel").addEventListener("click", resetForm);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var id = $("p-id").value ? Number($("p-id").value) : null;
    var changes = {
      name: $("p-name").value,
      category: $("p-category").value,
      price: Number($("p-price").value) || 0,
      status: $("p-status").value,
      image: $("p-image").value || "Images/Card1.jpg",
      description: $("p-desc").value
    };
    if (id) Store.updateProduct(id, changes);
    else Store.addProduct(changes);
    resetForm();
    loadData();
  });

  // ---- event delegation for edit / delete / order status ----
  document.addEventListener("click", function (e) {
    var edit = e.target.closest("[data-edit]");
    if (edit) {
      var p = JSON.parse(edit.getAttribute("data-edit"));
      $("p-id").value = p.id;
      $("p-name").value = p.name;
      $("p-category").value = p.category;
      $("p-price").value = p.price;
      $("p-status").value = p.status;
      $("p-image").value = p.image || "";
      $("p-desc").value = p.description || "";
      $("p-submit").textContent = "Save changes";
      $("p-cancel").classList.remove("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    var del = e.target.closest("[data-del]");
    if (del) {
      if (!confirm("Delete this product?")) return;
      Store.removeProduct(Number(del.getAttribute("data-del")));
      loadData();
    }
  });

  document.addEventListener("change", function (e) {
    var sel = e.target.closest("[data-order]");
    if (!sel) return;
    Store.updateOrderStatus(Number(sel.getAttribute("data-order")), sel.value);
    loadData();
  });

  // ---- go ----
  checkSession();
})();