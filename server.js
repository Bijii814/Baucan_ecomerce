/* ===== Davana Cake Café – UI server (Express + EJS) =====
   PRESENTATION LAYER ONLY.
   Renders the storefront + admin screens from static mock data
   (lib/mock-data.js). Cart lives in the session; nothing is
   persisted. Wire up a real backend in a later step. */

const path = require("path");
const express = require("express");
const session = require("express-session");
const mock = require("./lib/mock-data");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: "davana-ui-demo",
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 1000 * 60 * 60 * 8 }
}));

// Static assets (reuse existing CSS / Images / assets folders)
app.use("/CSS", express.static(path.join(__dirname, "CSS")));
app.use("/Images", express.static(path.join(__dirname, "Images")));
app.use("/assets", express.static(path.join(__dirname, "assets")));

// ---- helpers ----
function peso(n) {
  return "₱" + Number(n).toLocaleString("en-PH");
}
function cartCount(req) {
  return (req.session.cart || []).reduce((sum, i) => sum + i.qty, 0);
}
function cartTotal(req) {
  return (req.session.cart || []).reduce((sum, i) => sum + i.qty * i.price, 0);
}

// expose helpers + cart to every view
app.use((req, res, next) => {
  res.locals.peso = peso;
  res.locals.cartCount = cartCount(req);
  res.locals.cartTotal = cartTotal(req);
  res.locals.cart = req.session.cart || [];
  res.locals.isAdmin = req.session.isAdmin === true;
  res.locals.currentPath = req.path;
  next();
});

function requireLogin(req, res, next) {
  if (req.session.isAdmin !== true) return res.redirect("/admin/login");
  next();
}

// ---- storefront ----
app.get("/", (req, res) => {
  res.render("index", { products: mock.products, title: "Davana Cake Café — A little slice of happy" });
});

app.get("/product", (req, res) => {
  res.render("product", { products: mock.products, title: "The menu — Davana Cake Café" });
});

app.get("/about", (req, res) => {
  res.render("about", { title: "Our story — Davana Cake Café" });
});

app.get("/contact", (req, res) => {
  res.render("contact", { title: "Contact — Davana Cake Café", sent: false });
});
app.post("/contact", (req, res) => {
  res.render("contact", { title: "Contact — Davana Cake Café", sent: true });
});

// ---- cart (session-only, for UI demo) ----
app.post("/cart/add", (req, res) => {
  const { id, name, price, image } = req.body;
  req.session.cart = req.session.cart || [];
  const existing = req.session.cart.find((i) => i.id === Number(id));
  if (existing) existing.qty += 1;
  else req.session.cart.push({ id: Number(id), name, price: Number(price), image, qty: 1 });
  res.redirect(req.headers.referer || "/product");
});
app.post("/cart/update", (req, res) => {
  const qty = Math.max(0, parseInt(req.body.qty, 10) || 0);
  req.session.cart = (req.session.cart || []).map((i) =>
    i.id === Number(req.body.id) ? { ...i, qty } : i
  ).filter((i) => i.qty > 0);
  res.redirect("/cart");
});
app.post("/cart/remove", (req, res) => {
  req.session.cart = (req.session.cart || []).filter((i) => i.id !== Number(req.body.id));
  res.redirect("/cart");
});
app.get("/cart", (req, res) => {
  res.render("cart", { title: "Your basket — Davana Cake Café" });
});

// ---- checkout (UI only: shows confirmation, does not store) ----
app.get("/checkout", (req, res) => {
  if (!req.session.cart || req.session.cart.length === 0) return res.redirect("/cart");
  res.render("checkout", { title: "Checkout — Davana Cake Café" });
});
app.post("/checkout", (req, res) => {
  const cart = req.session.cart || [];
  if (cart.length === 0) return res.redirect("/cart");
  const order = {
    id: Date.now(),
    date: new Date().toISOString().slice(0, 10),
    customerName: req.body.name,
    email: req.body.email,
    items: cart.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
    total: cartTotal(req),
    fulfillment: req.body.fulfillment || "Pickup",
    status: "Pending"
  };
  req.session.cart = [];
  res.render("order-confirmation", { title: "Order placed — Davana Cake Café", order });
});

// ---- admin auth (UI demo) ----
app.get("/admin/login", (req, res) => {
  if (req.session.isAdmin) return res.redirect("/admin");
  res.render("admin/login", { title: "Admin login · Davana Cake Café", error: null });
});
app.post("/admin/login", (req, res) => {
  const email = (req.body.email || "").trim().toLowerCase();
  const password = req.body.password || "";
  if (email === mock.admin.email && password === mock.admin.password) {
    req.session.isAdmin = true;
    return res.redirect("/admin");
  }
  res.render("admin/login", { title: "Admin login · Davana Cake Café", error: "Wrong email or password. Please try again." });
});
app.post("/admin/logout", (req, res) => {
  req.session.isAdmin = false;
  res.redirect("/admin/login");
});

// ---- admin screens (protected, mock data) ----
app.get("/admin", requireLogin, (req, res) => {
  const { orders, products, customers } = mock;
  const revenue = orders.filter((o) => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0);
  res.render("admin/dashboard", {
    title: "Dashboard · Davana Cake Café",
    stats: { orders: orders.length, products: products.length, customers: customers.length, revenue },
    recentOrders: orders.slice(0, 5)
  });
});

app.get("/admin/products", requireLogin, (req, res) => {
  res.render("admin/products", { title: "Products · Davana Cake Café", products: mock.products });
});
app.post("/admin/products", requireLogin, (req, res) => {
  const { id, name, category, price, status, description, image } = req.body;
  const changes = { name, category, price: Number(price) || 0, status: status || "Available", description: description || "", image: image || "Images/Card1.jpg" };
  if (id) Object.assign(mock.products.find((p) => p.id === Number(id)) || {}, changes);
  else mock.products.push({ id: Date.now(), ...changes });
  res.redirect("/admin/products");
});
app.post("/admin/products/delete", requireLogin, (req, res) => {
  const i = mock.products.findIndex((p) => p.id === Number(req.body.id));
  if (i > -1) mock.products.splice(i, 1);
  res.redirect("/admin/products");
});

app.get("/admin/orders", requireLogin, (req, res) => {
  res.render("admin/orders", { title: "Orders · Davana Cake Café", orders: mock.orders });
});
app.post("/admin/orders/status", requireLogin, (req, res) => {
  const o = mock.orders.find((x) => x.id === Number(req.body.id));
  if (o) o.status = req.body.status;
  res.redirect("/admin/orders");
});

app.use((req, res) => res.status(404).render("404", { title: "Page not found · Davana Cake Café" }));

app.listen(PORT, () => {
  console.log(`Davana Café UI server running at http://localhost:${PORT}`);
});