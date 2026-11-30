/* ===== Davana Cake Café – MOCK UI data =====
   Presentation-only data for building the UI.
   No database / persistence yet — swap for a real data
   source in a later step. Arrays are mutable so the demo
   screens (cart, admin) feel alive while you design. */

module.exports = {
  products: [
    { id: 1, name: "Esaymada", category: "Cakes", price: 850, status: "Available", image: "Images/Card1.jpg", description: "Soft vanilla layers, fresh berries, and cloud-light cream." },
    { id: 2, name: "Cheese Loaf", category: "Loaves", price: 320, status: "Available", image: "Images/Card2.jpg", description: "Deep cocoa, silky ganache, and a little bit of magic." },
    { id: 3, name: "Berry Muffins", category: "Muffins", price: 480, status: "Available", image: "Images/card3.jpg", description: "Fluffy vanilla cakes crowned with berry buttercream." },
    { id: 4, name: "Torta Cebuana", category: "Cakes", price: 750, status: "Available", image: "Images/card4.jpg", description: "Two layers of chocolate heaven with creamy fudge icing." },
    { id: 5, name: "Brownies", category: "Brownies", price: 680, status: "Available", image: "Images/card5.jpg", description: "Classic layers of sponge, cream, and sweet strawberries." }
  ],
  orders: [
    { id: 1042, date: "2026-11-28", customerName: "Sarah Johnson", email: "sarah@example.com", items: [{ name: "Esaymada", qty: 1, price: 850 }, { name: "Brownies", qty: 2, price: 680 }], total: 2210, fulfillment: "Delivery", status: "Preparing" },
    { id: 1041, date: "2026-11-29", customerName: "Mike Chen", email: "mike@example.com", items: [{ name: "Cheese Loaf", qty: 2, price: 320 }], total: 640, fulfillment: "Pickup", status: "Pending" },
    { id: 1040, date: "2026-11-27", customerName: "Anna Lopez", email: "anna@example.com", items: [{ name: "Torta Cebuana", qty: 1, price: 750 }], total: 750, fulfillment: "Pickup", status: "Completed" }
  ],
  customers: [
    { id: 1, name: "Sarah Johnson", email: "sarah@example.com", joined: "2026-10-02" },
    { id: 2, name: "Mike Chen", email: "mike@example.com", joined: "2026-10-15" },
    { id: 3, name: "Anna Lopez", email: "anna@example.com", joined: "2026-11-01" }
  ],
  admin: { email: "admin@davana.com", password: "admin123" }
};