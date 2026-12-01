/* ===== Davana Cake Café – shared browser data layer =====
   No server / no database. Data lives in localStorage.
   Shared by the client pages (client.js) and Admin.js. */

var Store = {
  PREFIX: "davana_",

  get: function (key, fallback) {
    try {
      var raw = localStorage.getItem(this.PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  set: function (key, value) {
    localStorage.setItem(this.PREFIX + key, JSON.stringify(value));
  },

  seed: function () {
    if (localStorage.getItem(this.PREFIX + "seeded")) return;

    this.set("products", [
      { id: 1, name: "Esaymada", category: "Cakes", price: 850, status: "Available", image: "Images/Card1.jpg", description: "Soft vanilla layers, fresh berries, and cloud-light cream." },
      { id: 2, name: "Cheese Loaf", category: "Loaves", price: 320, status: "Available", image: "Images/Card2.jpg", description: "Deep cocoa, silky ganache, and a little bit of magic." },
      { id: 3, name: "Berry Muffins", category: "Muffins", price: 480, status: "Available", image: "Images/card3.jpg", description: "Fluffy vanilla cakes crowned with berry buttercream." },
      { id: 4, name: "Torta Cebuana", category: "Cakes", price: 750, status: "Available", image: "Images/card4.jpg", description: "Two layers of chocolate heaven with creamy fudge icing." },
      { id: 5, name: "Brownies", category: "Brownies", price: 680, status: "Available", image: "Images/card5.jpg", description: "Classic layers of sponge, cream, and sweet strawberries." }
    ]);

    this.set("orders", [
      { id: 1042, date: "2026-11-28", customerName: "Sarah Johnson", email: "sarah@example.com", items: [{ name: "Esaymada", qty: 1, price: 850 }, { name: "Brownies", qty: 2, price: 680 }], total: 2210, fulfillment: "Delivery", status: "Preparing" },
      { id: 1041, date: "2026-11-29", customerName: "Mike Chen", email: "mike@example.com", items: [{ name: "Cheese Loaf", qty: 2, price: 320 }], total: 640, fulfillment: "Pickup", status: "Pending" },
      { id: 1040, date: "2026-11-27", customerName: "Anna Lopez", email: "anna@example.com", items: [{ name: "Torta Cebuana", qty: 1, price: 750 }], total: 750, fulfillment: "Pickup", status: "Completed" }
    ]);

    this.set("customers", [
      { id: 1, name: "Sarah Johnson", email: "sarah@example.com", joined: "2026-10-02" },
      { id: 2, name: "Mike Chen", email: "mike@example.com", joined: "2026-10-15" },
      { id: 3, name: "Anna Lopez", email: "anna@example.com", joined: "2026-11-01" }
    ]);

    localStorage.setItem(this.PREFIX + "seeded", "yes");
  },

  products: function () { return this.get("products", []); },
  orders: function () { return this.get("orders", []); },
  customers: function () { return this.get("customers", []); },

  addProduct: function (p) {
    var list = this.products();
    p.id = p.id || Date.now();
    list.push(p);
    this.set("products", list);
    return p;
  },
  updateProduct: function (id, changes) {
    this.set("products", this.products().map(function (p) {
      return p.id === id ? Object.assign({}, p, changes) : p;
    }));
  },
  removeProduct: function (id) {
    this.set("products", this.products().filter(function (p) { return p.id !== id; }));
  },

  addOrder: function (order) {
    var list = this.orders();
    order.id = order.id || Date.now();
    list.unshift(order);
    this.set("orders", list);
    return order;
  },
  updateOrderStatus: function (id, status) {
    this.set("orders", this.orders().map(function (o) {
      return o.id === id ? Object.assign({}, o, { status: status }) : o;
    }));
  },

  cart: function () { return this.get("cart", []); },
  addToCart: function (item) {
    var cart = this.cart();
    var existing = cart.filter(function (i) { return i.id === item.id; })[0];
    if (existing) existing.qty += 1;
    else cart.push({ id: item.id, name: item.name, price: item.price, image: item.image, qty: 1 });
    this.set("cart", cart);
  },
  updateCartQty: function (id, qty) {
    var cart = this.cart().map(function (i) {
      return i.id === id ? Object.assign({}, i, { qty: qty }) : i;
    }).filter(function (i) { return i.qty > 0; });
    this.set("cart", cart);
  },
  removeFromCart: function (id) {
    this.set("cart", this.cart().filter(function (i) { return i.id !== id; }));
  },
  clearCart: function () { this.set("cart", []); },
  cartCount: function () {
    return this.cart().reduce(function (s, i) { return s + i.qty; }, 0);
  },
  cartTotal: function () {
    return this.cart().reduce(function (s, i) { return s + i.qty * i.price; }, 0);
  }
};

Store.seed();

/* ===== Role / login (session only) ===== */
var Auth = {
  CLIENT: "client",
  ADMIN: "admin",
  login: function (role) { sessionStorage.setItem("davana_role", role); },
  logout: function () { sessionStorage.removeItem("davana_role"); },
  role: function () { return sessionStorage.getItem("davana_role"); },
  isClient: function () { return this.role() === this.CLIENT; },
  isAdmin: function () { return this.role() === this.ADMIN; },
  requireClient: function () {
    if (!this.isClient()) window.location.href = "client-login.html";
  }
};

/* ===== Formatting ===== */
function peso(n) { return "₱" + Number(n).toLocaleString("en-PH"); }