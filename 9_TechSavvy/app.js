/* =========================================================
   TechSavvy – front-end prototype (vanilla JS, hash router)
   Data is kept in localStorage so the demo survives reloads.
   ========================================================= */
(() => {
  "use strict";

  /* ---------------- Seed data ---------------- */
  const CATEGORIES = [
    { id: "smartphones", name: "Smartphones", icon: "📱", g: "g1", popularity: 98,
      subs: ["Flagship Phones", "Android Phones", "Foldables", "Budget Phones"] },
    { id: "laptops", name: "Laptops", icon: "💻", g: "g5", popularity: 92,
      subs: ["Gaming Laptops", "Ultrabooks", "Business Laptops", "2-in-1 Laptops"] },
    { id: "accessories", name: "Accessories", icon: "🔌", g: "g4", popularity: 88,
      subs: ["Chargers & Cables", "Power Banks", "Cases & Covers", "Keyboards & Mice"] },
    { id: "audio", name: "Audio", icon: "🎧", g: "g6", popularity: 84,
      subs: ["Earbuds", "Headphones", "Speakers"] },
    { id: "tablets", name: "Tablets", icon: "📲", g: "g3", popularity: 76,
      subs: ["Pro Tablets", "Android Tablets", "E-Readers"] },
    { id: "wearables", name: "Wearables", icon: "⌚", g: "g2", popularity: 70,
      subs: ["Smartwatches", "Fitness Bands"] },
    { id: "cameras", name: "Cameras", icon: "📷", g: "g4", popularity: 55,
      subs: ["Action Cameras", "Mirrorless Cameras"] },
  ];

  const P = (id, name, brand, cat, sub, price, mrp, stock, rating, sold, emoji, g, desc, specs) =>
    ({ id, name, brand, cat, sub, price, mrp, stock, rating, sold, emoji, g, desc, specs, added: id, reviews: [] });

  const SEED_PRODUCTS = [
    P(1, "Nova X12 Pro 5G (256 GB, Midnight)", "Nova", "smartphones", "Flagship Phones", 79999, 89999, 14, 4.7, 980, "📱", "g1",
      "Flagship performance with a 6.7\" 120 Hz LTPO AMOLED display, triple 50 MP camera system with 5x periscope zoom and an all-day 5000 mAh battery with 80 W fast charging.",
      { Display: "6.7\" AMOLED, 120 Hz", Processor: "Octa-core 3.3 GHz", RAM: "12 GB", Storage: "256 GB", Camera: "50 + 50 + 50 MP", Battery: "5000 mAh, 80 W" }),
    P(2, "Pixelon 8a (128 GB, Sage)", "Pixelon", "smartphones", "Android Phones", 37999, 43999, 22, 4.5, 760, "📱", "g3",
      "Clean Android experience with 7 years of updates, an AI-powered 64 MP camera and a bright 6.1\" OLED display.",
      { Display: "6.1\" OLED, 120 Hz", Processor: "Tensor-class chip", RAM: "8 GB", Storage: "128 GB", Camera: "64 + 13 MP", Battery: "4500 mAh" }),
    P(3, "Fold Z Flex (512 GB)", "Nova", "smartphones", "Foldables", 139999, 154999, 3, 4.4, 210, "📲", "g6",
      "A phone that unfolds into a 7.6\" tablet. Crease-minimised hinge, IPX8 water resistance and multitasking with three apps side by side.",
      { Display: "7.6\" foldable + 6.2\" cover", Processor: "Octa-core 3.4 GHz", RAM: "12 GB", Storage: "512 GB", Battery: "4400 mAh" }),
    P(4, "Redix 13C (64 GB)", "Redix", "smartphones", "Budget Phones", 8999, 11999, 40, 4.1, 1500, "📱", "g4",
      "Great value everyday phone with a big 6.7\" 90 Hz display, 50 MP AI camera and a 5000 mAh battery that lasts two days.",
      { Display: "6.7\" HD+, 90 Hz", RAM: "4 GB", Storage: "64 GB", Camera: "50 MP", Battery: "5000 mAh" }),
    P(5, "Orbit S24 Ultra (256 GB)", "Orbit", "smartphones", "Flagship Phones", 109999, 124999, 0, 4.8, 640, "📱", "g5",
      "Titanium frame, built-in stylus, 200 MP camera with 100x space zoom and on-device AI for translation and photo editing.",
      { Display: "6.8\" QHD+ AMOLED", RAM: "12 GB", Storage: "256 GB", Camera: "200 + 50 + 12 + 10 MP", Battery: "5000 mAh" }),

    P(6, "Vortex G15 Gaming Laptop (RTX 4060)", "Vortex", "laptops", "Gaming Laptops", 104990, 129990, 7, 4.6, 420, "💻", "g5",
      "Built for gamers: 15.6\" 165 Hz QHD display, RTX 4060 graphics, Core i7 processor and advanced vapour-chamber cooling.",
      { Display: "15.6\" QHD, 165 Hz", Processor: "Intel Core i7 13th Gen", Graphics: "RTX 4060 8 GB", RAM: "16 GB DDR5", Storage: "1 TB SSD", Weight: "2.3 kg" }),
    P(7, "AirLite 14 Ultrabook", "Lumen", "laptops", "Ultrabooks", 72990, 84990, 12, 4.5, 530, "💻", "g1",
      "Just 1.1 kg and 14 mm thin with an 18-hour battery. The perfect travel companion for students and professionals.",
      { Display: "14\" 2.8K OLED", Processor: "Ryzen 7 7840U", RAM: "16 GB", Storage: "512 GB SSD", Battery: "Up to 18 hrs", Weight: "1.1 kg" }),
    P(8, "ProBook 450 Business", "Corex", "laptops", "Business Laptops", 64990, 71990, 18, 4.3, 300, "💻", "g3",
      "Enterprise-grade security with fingerprint reader, TPM 2.0 and spill-resistant keyboard. MIL-STD tested durability.",
      { Display: "15.6\" FHD IPS", Processor: "Intel Core i5", RAM: "16 GB", Storage: "512 GB SSD", Security: "Fingerprint, TPM 2.0" }),
    P(9, "FlipBook 360 (Touch + Pen)", "Lumen", "laptops", "2-in-1 Laptops", 58990, 69990, 4, 4.2, 190, "💻", "g6",
      "Fold it, flip it, write on it. 360° hinge, active pen included and a vivid 13.3\" touch display.",
      { Display: "13.3\" FHD Touch", Processor: "Intel Core i5", RAM: "8 GB", Storage: "512 GB SSD", Extras: "Active pen included" }),

    P(10, "TurboCharge 65 W GaN Charger", "Voltix", "accessories", "Chargers & Cables", 2499, 3999, 60, 4.6, 2100, "🔌", "g4",
      "Charge your laptop, phone and earbuds at once with 3 ports. Compact GaN tech—40% smaller than standard chargers.",
      { Output: "65 W max", Ports: "2× USB-C, 1× USB-A", Tech: "GaN III", Warranty: "18 months" }),
    P(11, "PowerCore 20000 mAh Power Bank", "Voltix", "accessories", "Power Banks", 1999, 2999, 35, 4.4, 1800, "🔋", "g3",
      "Charge a phone up to 4 times. 22.5 W fast charging with a digital battery display.",
      { Capacity: "20000 mAh", Output: "22.5 W", Ports: "USB-C in/out, 2× USB-A", Weight: "350 g" }),
    P(12, "ArmorShield Case for Nova X12", "Shieldo", "accessories", "Cases & Covers", 799, 1499, 80, 4.2, 950, "🛡️", "g2",
      "Military-grade drop protection with a slim profile, raised camera lip and MagSafe-compatible ring.",
      { Material: "TPU + Polycarbonate", Protection: "3 m drop tested", Compatible: "Nova X12 Pro" }),
    P(13, "KeyFlow Wireless Keyboard & Mouse", "Logix", "accessories", "Keyboards & Mice", 2799, 3499, 25, 4.5, 700, "⌨️", "g5",
      "Quiet, comfortable typing and a precise ergonomic mouse. Connect up to 3 devices and switch with a tap.",
      { Connectivity: "Bluetooth + 2.4 GHz", Battery: "Up to 24 months", Layout: "Full size, quiet keys" }),

    P(14, "Pulse Buds Pro (ANC)", "Sonix", "audio", "Earbuds", 5999, 9999, 30, 4.5, 1650, "🎧", "g6",
      "Active noise cancellation up to 45 dB, spatial audio and 36 hours of total playback with the case.",
      { ANC: "Hybrid, 45 dB", Battery: "8 + 28 hrs", Bluetooth: "5.3", "Water resistance": "IPX5" }),
    P(15, "Studio Max Over-Ear Headphones", "Sonix", "audio", "Headphones", 24990, 29990, 9, 4.7, 480, "🎧", "g1",
      "Studio-quality sound with 40 mm drivers, industry-leading noise cancellation and plush memory-foam cushions.",
      { Drivers: "40 mm dynamic", ANC: "Adaptive", Battery: "30 hrs", Weight: "250 g" }),
    P(16, "BoomBox Mini Bluetooth Speaker", "Jamz", "audio", "Speakers", 3499, 4999, 2, 4.3, 890, "🔊", "g4",
      "Pocket-size with surprisingly big 360° sound. Waterproof, dustproof and floats in water.",
      { Output: "10 W", Battery: "12 hrs", Rating: "IP67", Pairing: "Stereo pair" }),

    P(17, "TabPro 11 (Wi-Fi, 256 GB)", "Orbit", "tablets", "Pro Tablets", 69990, 79990, 10, 4.6, 360, "📲", "g5",
      "Pro-level tablet with an 11\" 120 Hz display, desktop-class chip and support for a keyboard and stylus.",
      { Display: "11\" LCD, 120 Hz", Storage: "256 GB", Camera: "12 MP", Battery: "Up to 10 hrs" }),
    P(18, "Pad Lite 10 (64 GB)", "Redix", "tablets", "Android Tablets", 14999, 19999, 26, 4.2, 610, "📲", "g3",
      "Perfect for streaming and online classes. 10.6\" 2K display with quad speakers and a 7700 mAh battery.",
      { Display: "10.6\" 2K", RAM: "4 GB", Storage: "64 GB", Battery: "7700 mAh" }),
    P(19, "PaperRead 7 E-Reader", "Inkly", "tablets", "E-Readers", 11999, 13999, 15, 4.6, 340, "📖", "g4",
      "Glare-free 300 ppi paper-like display, warm light and weeks of battery life. Holds thousands of books.",
      { Display: "7\" E-Ink, 300 ppi", Storage: "16 GB", Battery: "Up to 10 weeks", Waterproof: "IPX8" }),

    P(20, "Chrono Watch 6 (44 mm)", "Orbit", "wearables", "Smartwatches", 27999, 32999, 11, 4.5, 520, "⌚", "g2",
      "Health tracking with ECG, blood-oxygen and sleep coaching. Always-on AMOLED and 40-hour battery.",
      { Display: "1.5\" AMOLED", Sensors: "ECG, SpO2, HR", Battery: "40 hrs", Water: "5 ATM" }),
    P(21, "FitBand 8", "Redix", "wearables", "Fitness Bands", 2999, 3999, 50, 4.3, 1300, "⌚", "g3",
      "Track 150+ workouts, heart rate and stress with a 16-day battery. Lightweight and comfortable 24/7.",
      { Display: "1.62\" AMOLED", Battery: "16 days", Water: "5 ATM", Modes: "150+ sports" }),

    P(22, "ActionCam Hero 12", "GoMax", "cameras", "Action Cameras", 34990, 41990, 6, 4.6, 260, "📷", "g5",
      "5.3K60 video, HyperSmooth stabilisation and waterproof to 10 m without a housing.",
      { Video: "5.3K 60 fps", Photo: "27 MP", Waterproof: "10 m", Stabilisation: "HyperSmooth 6.0" }),
    P(23, "Alpha M50 Mirrorless (Kit Lens)", "Optix", "cameras", "Mirrorless Cameras", 68990, 78990, 0, 4.7, 150, "📷", "g1",
      "24 MP APS-C sensor, real-time eye autofocus and 4K video. Compact body with a flip-out screen for vlogging.",
      { Sensor: "24.2 MP APS-C", Video: "4K 30 fps", Autofocus: "Real-time eye AF", Lens: "16–50 mm kit" }),
    P(24, "Type-C to Lightning Cable (1 m)", "Voltix", "accessories", "Chargers & Cables", 499, 999, 120, 4.1, 2600, "🔌", "g1",
      "Braided, tangle-free fast-charging cable tested for 30,000 bends.",
      { Length: "1 m", Material: "Braided nylon", "Fast charging": "Yes, PD 20 W" }),
  ];

  // A few seed reviews
  const SEED_REVIEWS = {
    1: [{ user: "Aarav S.", rating: 5, title: "Best phone I've owned", text: "Camera is brilliant in low light and battery easily lasts a day.", date: "2026-10-02" },
        { user: "Meera K.", rating: 4, title: "Great, but heavy", text: "Display is gorgeous. Slightly heavy for one-hand use.", date: "2026-09-21" }],
    6: [{ user: "Rohan P.", rating: 5, title: "Runs everything on ultra", text: "Thermals are well managed. Keyboard RGB is a nice touch.", date: "2026-10-11" }],
    14: [{ user: "Divya R.", rating: 4, title: "ANC is solid", text: "Blocks out metro noise well. Fit could be better for small ears.", date: "2026-10-18" },
         { user: "Kiran M.", rating: 5, title: "Value for money", text: "Sound quality is excellent for the price.", date: "2026-08-30" }],
  };
  SEED_PRODUCTS.forEach(p => { p.reviews = SEED_REVIEWS[p.id] ? SEED_REVIEWS[p.id].slice() : []; });

  const STATUSES = ["Placed", "Packed", "Shipped", "Out for delivery", "Delivered"];
  const STATUS_ICON = ["🧾", "📦", "🚚", "🛵", "🏠"];

  const DAY = 864e5;
  const iso = (d) => new Date(d).toISOString();

  const SEED_USERS = [
    { name: "Demo Customer", email: "demo@techsavvy.com", password: "demo123", phone: "9876543210", role: "customer" },
    { name: "Store Admin", email: "admin@techsavvy.com", password: "admin123", phone: "9000000000", role: "admin" },
  ];

  const seedOrders = () => [
    { id: "TS10421", user: "demo@techsavvy.com", date: iso(Date.now() - 12 * DAY), status: 4, payment: "UPI",
      customer: { name: "Demo Customer", phone: "9876543210", address: "12, MG Road", city: "Bengaluru", pin: "560001" },
      items: [{ id: 14, name: "Pulse Buds Pro (ANC)", emoji: "🎧", g: "g6", price: 5999, qty: 1 },
              { id: 10, name: "TurboCharge 65 W GaN Charger", emoji: "🔌", g: "g4", price: 2499, qty: 1 }],
      subtotal: 8498, discount: 0, shipping: 0, total: 8498 },
    { id: "TS10587", user: "demo@techsavvy.com", date: iso(Date.now() - 2 * DAY), status: 2, payment: "Card",
      customer: { name: "Demo Customer", phone: "9876543210", address: "12, MG Road", city: "Bengaluru", pin: "560001" },
      items: [{ id: 7, name: "AirLite 14 Ultrabook", emoji: "💻", g: "g1", price: 72990, qty: 1 }],
      subtotal: 72990, discount: 2000, shipping: 0, total: 70990 },
  ];

  /* ---------------- State & persistence ---------------- */
  const KEY = "techsavvy_state_v1";
  const fresh = () => ({
    products: JSON.parse(JSON.stringify(SEED_PRODUCTS)),
    users: SEED_USERS.slice(),
    orders: seedOrders(),
    carts: {},       // key: email | "guest"  -> [{id, qty}]
    wishlists: {},   // key: email | "guest"  -> [id]
    viewed: {},      // key -> [productId] most recent first
    currentUser: null,
    coupon: null,
    nextId: 25,
  });

  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { S = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } };

  const userKey = () => (S.currentUser ? S.currentUser : "guest");
  const me = () => S.users.find(u => u.email === S.currentUser) || null;
  const isAdmin = () => !!(me() && me().role === "admin");
  const cart = () => (S.carts[userKey()] = S.carts[userKey()] || []);
  const wishlist = () => (S.wishlists[userKey()] = S.wishlists[userKey()] || []);
  const viewed = () => (S.viewed[userKey()] = S.viewed[userKey()] || []);
  const product = (id) => S.products.find(p => p.id === +id);
  const catById = (id) => CATEGORIES.find(c => c.id === id);
  const catsByPopularity = () => CATEGORIES.slice().sort((a, b) => b.popularity - a.popularity);

  /* ---------------- Helpers ---------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const pctOff = (p) => (p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0);
  const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const stars = (r) => { const f = Math.round(r); return "★".repeat(f) + "☆".repeat(5 - f); };

  function stockChip(p) {
    if (p.stock <= 0) return `<span class="chip chip-danger"><i class="dot"></i>Out of stock</span>`;
    if (p.stock <= 5) return `<span class="chip chip-warning"><i class="dot"></i>Only ${p.stock} left</span>`;
    return `<span class="chip chip-success"><i class="dot"></i>In stock</span>`;
  }

  function parseHash() {
    const raw = location.hash.slice(1) || "/";
    const [path, qs] = raw.split("?");
    const parts = path.split("/").filter(Boolean);
    const q = Object.fromEntries(new URLSearchParams(qs || ""));
    return { parts, q, path };
  }
  const go = (h) => { location.hash = h; };
  const shopGo = (q) => {
    Object.keys(q).forEach(k => (q[k] === "" || q[k] == null) && delete q[k]);
    go("#/shop?" + new URLSearchParams(q).toString());
  };

  let toastTimer;
  function toast(html) {
    const t = $("#toast");
    t.innerHTML = html;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ---------------- Modal ---------------- */
  let afterLogin = null;
  function openModal(html, wide = false) {
    $("#modalBody").innerHTML = html;
    $(".modal").classList.toggle("wide", wide);
    $("#modal").hidden = false;
    const f = $("#modalBody input, #modalBody select, #modalBody textarea");
    if (f) setTimeout(() => f.focus(), 50);
  }
  function closeModal() { $("#modal").hidden = true; $("#modalBody").innerHTML = ""; }

  function requireLogin(next, msg) {
    if (S.currentUser) return true;
    afterLogin = next;
    showAuth("login", msg);
    return false;
  }

  function showAuth(mode = "login", msg = "") {
    const login = mode === "login";
    openModal(`
      <h2 id="modalTitle">${login ? "Welcome back" : "Create your account"}</h2>
      <p class="sub">${esc(msg) || (login ? "Login to track orders, save your wishlist and checkout faster." : "Join TechSavvy for exclusive online deals.")}</p>
      <div class="auth-tabs">
        <button data-action="auth-tab" data-mode="login" class="${login ? "active" : ""}">Login</button>
        <button data-action="auth-tab" data-mode="register" class="${!login ? "active" : ""}">Register</button>
      </div>
      <form id="authForm" data-mode="${mode}" novalidate>
        ${login ? "" : `
          <div class="field"><label for="aName">Full name</label><input id="aName" name="name" required placeholder="Your name"></div>
          <div class="field"><label for="aPhone">Mobile number</label><input id="aPhone" name="phone" inputmode="numeric" maxlength="10" placeholder="10-digit mobile"></div>`}
        <div class="field"><label for="aEmail">Email</label><input id="aEmail" name="email" type="email" required placeholder="you@example.com"></div>
        <div class="field"><label for="aPass">Password</label><input id="aPass" name="password" type="password" required placeholder="${login ? "Your password" : "At least 6 characters"}"></div>
        <p class="err small" id="authErr" style="color:var(--danger);min-height:1.2em"></p>
        <button class="btn btn-primary btn-block" type="submit">${login ? "Login" : "Create account"}</button>
      </form>
      ${login ? `<div class="demo-hint"><b>Demo accounts</b><br>Customer: demo@techsavvy.com / demo123<br>Admin: admin@techsavvy.com / admin123</div>` : ""}
    `);
  }

  function handleAuth(form) {
    const d = Object.fromEntries(new FormData(form));
    const err = $("#authErr");
    const email = (d.email || "").trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return (err.textContent = "Please enter a valid email address.");
    if (form.dataset.mode === "login") {
      const u = S.users.find(x => x.email === email && x.password === d.password);
      if (!u) return (err.textContent = "Incorrect email or password.");
      loginAs(u);
    } else {
      if (!d.name || d.name.trim().length < 2) return (err.textContent = "Please enter your name.");
      if (d.phone && !/^\d{10}$/.test(d.phone)) return (err.textContent = "Mobile number must be 10 digits.");
      if ((d.password || "").length < 6) return (err.textContent = "Password must be at least 6 characters.");
      if (S.users.some(x => x.email === email)) return (err.textContent = "An account with this email already exists.");
      const u = { name: d.name.trim(), email, password: d.password, phone: d.phone || "", role: "customer" };
      S.users.push(u);
      loginAs(u);
    }
  }

  function loginAs(u) {
    // merge guest cart & wishlist into the user's
    const gCart = S.carts.guest || [], gWish = S.wishlists.guest || [];
    S.currentUser = u.email;
    gCart.forEach(it => addToCart(it.id, it.qty, true));
    gWish.forEach(id => { if (!wishlist().includes(id)) wishlist().push(id); });
    S.carts.guest = []; S.wishlists.guest = [];
    save();
    closeModal();
    toast(`👋 Hi ${esc(u.name.split(" ")[0])}, you're logged in.`);
    const next = afterLogin; afterLogin = null;
    if (next) next(); else render();
  }

  function logout() {
    const u = me();
    S.currentUser = null; S.coupon = null; save();
    toast(`You've been logged out${u ? ", " + esc(u.name.split(" ")[0]) : ""}. See you soon!`);
    go("#/");
    render();
  }

  /* ---------------- Cart & wishlist actions ---------------- */
  function addToCart(id, qty = 1, silent = false) {
    const p = product(id);
    if (!p) return;
    if (p.stock <= 0) { if (!silent) toast("❌ Sorry, this item is out of stock."); return; }
    const c = cart();
    const line = c.find(x => x.id === p.id);
    const newQty = Math.min((line ? line.qty : 0) + qty, p.stock, 10);
    if (line) line.qty = newQty; else c.push({ id: p.id, qty: newQty });
    save(); updateBadges();
    if (!silent) toast(`🛒 Added <b>${esc(p.name.split("(")[0].trim())}</b> to cart. <a href="#/cart">View cart</a>`);
  }
  function setQty(id, qty) {
    const p = product(id), c = cart(), line = c.find(x => x.id === +id);
    if (!line || !p) return;
    line.qty = Math.max(1, Math.min(qty, p.stock, 10));
    save(); render();
  }
  function removeFromCart(id) {
    S.carts[userKey()] = cart().filter(x => x.id !== +id);
    save(); render();
    toast("Item removed from cart.");
  }
  function toggleWish(id) {
    const w = wishlist(); id = +id;
    const i = w.indexOf(id);
    if (i >= 0) { w.splice(i, 1); toast("Removed from wishlist."); }
    else { w.push(id); toast("❤️ Saved to wishlist."); }
    save(); updateBadges();
    $$(`[data-action="wish"][data-id="${id}"]`).forEach(b => { b.classList.toggle("on", i < 0); b.textContent = i < 0 ? "♥" : "♡"; });
    if (["wishlist", "product"].includes(parseHash().parts[0])) render();
  }

  function cartTotals() {
    const lines = cart().map(l => ({ ...l, p: product(l.id) })).filter(l => l.p);
    const subtotal = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
    const mrp = lines.reduce((a, l) => a + l.p.mrp * l.qty, 0);
    const discount = S.coupon === "SAVVY10" ? Math.min(Math.round(subtotal * 0.1), 2000) : 0;
    const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 49;
    return { lines, subtotal, mrp, discount, shipping, total: subtotal - discount + shipping, count: lines.reduce((a, l) => a + l.qty, 0) };
  }

  function updateBadges() {
    const cc = cartTotals().count, wc = wishlist().length;
    const cb = $("#cartCount"), wb = $("#wishCount");
    cb.textContent = cc; cb.dataset.zero = cc ? "0" : "1";
    wb.textContent = wc; wb.dataset.zero = wc ? "0" : "1";
  }

  /* ---------------- Recommendations ---------------- */
  function recommendations(limit = 8) {
    const v = viewed();
    const bought = S.orders.filter(o => o.user === S.currentUser).flatMap(o => o.items.map(i => i.id));
    const interest = {};
    v.forEach((id, i) => { const p = product(id); if (p) interest[p.cat] = (interest[p.cat] || 0) + (10 - Math.min(i, 9)); });
    bought.forEach(id => { const p = product(id); if (p) interest[p.cat] = (interest[p.cat] || 0) + 5; });
    const seen = new Set([...v, ...bought]);
    const topCat = Object.entries(interest).sort((a, b) => b[1] - a[1])[0];
    const list = S.products
      .filter(p => !seen.has(p.id))
      .map(p => ({ p, score: (interest[p.cat] || 0) * 100 + p.sold / 10 + p.rating * 10 }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit).map(x => x.p);
    return { list, reason: topCat ? catById(topCat[0]).name : null };
  }

  /* ---------------- Components ---------------- */
  function productCard(p) {
    const off = pctOff(p), inWish = wishlist().includes(p.id);
    return `
      <article class="card p-card">
        <a href="#/product/${p.id}" class="p-thumb ${p.g}" aria-label="${esc(p.name)}">
          ${off ? `<span class="disc">${off}% OFF</span>` : ""}
          <span aria-hidden="true">${p.emoji}</span>
        </a>
        <button class="wish-btn ${inWish ? "on" : ""}" data-action="wish" data-id="${p.id}" aria-label="Toggle wishlist">${inWish ? "♥" : "♡"}</button>
        <div class="p-body">
          <span class="p-cat">${esc(p.brand)} · ${esc(p.sub)}</span>
          <a href="#/product/${p.id}" class="p-name">${esc(p.name)}</a>
          <div class="stars">${stars(p.rating)}<small>${p.rating.toFixed(1)} (${p.sold + p.reviews.length})</small></div>
          <div class="price"><b>${money(p.price)}</b>${off ? `<s>${money(p.mrp)}</s><span class="off">${off}% off</span>` : ""}</div>
          <div class="p-foot">
            ${stockChip(p)}
            <button class="btn btn-primary btn-sm" data-action="add" data-id="${p.id}" ${p.stock <= 0 ? "disabled" : ""}>${p.stock <= 0 ? "Sold out" : "Add"}</button>
          </div>
        </div>
      </article>`;
  }

  function timelineHTML(o) {
    if (o.status === -1) {
      return `<div class="timeline"><div class="tl-step cancelled"><div class="tl-dot">✕</div>Cancelled</div></div>`;
    }
    return `<div class="timeline">${STATUSES.map((s, i) => `
      <div class="tl-step ${i <= o.status ? "done" : ""}"><div class="tl-dot">${i <= o.status ? "✓" : STATUS_ICON[i]}</div>${s}</div>`).join("")}</div>`;
  }
  const statusChip = (o) => o.status === -1
    ? `<span class="chip chip-danger">Cancelled</span>`
    : o.status === 4 ? `<span class="chip chip-success">Delivered</span>`
    : `<span class="chip chip-primary">${STATUSES[o.status]}</span>`;

  /* =========================================================
     Views
     ========================================================= */
  const views = {};

  /* ---------- 1. Visit site: Home ---------- */
  views.home = () => {
    const cats = catsByPopularity();
    const deals = S.products.filter(p => p.stock > 0).sort((a, b) => pctOff(b) - pctOff(a)).slice(0, 4);
    const best = S.products.slice().sort((a, b) => b.sold - a.sold).slice(0, 8);
    const rec = recommendations(4);
    const recent = viewed().map(product).filter(Boolean).slice(0, 4);
    const u = me();

    return `
      <section class="hero">
        <div class="hero-main">
          <span class="eyebrow">⚡ Festive Tech Sale · Up to 40% off</span>
          <h1>${u ? `Welcome back, ${esc(u.name.split(" ")[0])}!` : "The latest gadgets at the best prices."}</h1>
          <p>Smartphones, laptops, tablets and accessories from top brands — with secure payments and fast delivery.</p>
          <a href="#/shop" class="btn">Shop all products →</a>
          <span class="hero-emoji" aria-hidden="true">📱</span>
        </div>
        <div class="hero-side">
          <a href="#/shop?cat=laptops" class="hero-tile tile-teal">
            <h3>Laptops for every need</h3><p>Gaming, work &amp; study — from ${money(58990)}</p><span>Explore →</span>
            <span class="t-emoji" aria-hidden="true">💻</span>
          </a>
          <a href="#/shop?cat=audio" class="hero-tile tile-orange">
            <h3>Sound that moves you</h3><p>Earbuds &amp; headphones up to 40% off</p><span>Explore →</span>
            <span class="t-emoji" aria-hidden="true">🎧</span>
          </a>
        </div>
      </section>

      <section class="section features">
        <div class="card feature"><span class="f-icon">🚚</span><div><b>Free delivery</b><span>On orders over ₹999</span></div></div>
        <div class="card feature"><span class="f-icon">🔒</span><div><b>Secure payments</b><span>Card, UPI, Net banking, COD</span></div></div>
        <div class="card feature"><span class="f-icon">↩️</span><div><b>7-day returns</b><span>Hassle-free replacement</span></div></div>
        <div class="card feature"><span class="f-icon">🛡️</span><div><b>1-year warranty</b><span>On all gadgets</span></div></div>
      </section>

      <section class="section" aria-labelledby="catHead">
        <div class="section-head">
          <div><h2 id="catHead">Shop by category</h2><p class="muted">Sorted by popularity — most loved categories first</p></div>
          <a href="#/shop">View all →</a>
        </div>
        <div class="cat-grid">
          ${cats.map((c, i) => {
            const count = S.products.filter(p => p.cat === c.id).length;
            return `
            <div class="card cat-card">
              <a href="#/shop?cat=${c.id}" class="cat-top">
                <span class="cat-icon ${c.g}">${c.icon}</span>
                <div>
                  ${i < 3 ? `<span class="rank">#${i + 1} Most popular</span>` : ""}
                  <h3>${c.name}</h3>
                  <span class="muted small">${count} products</span>
                </div>
              </a>
              <div class="subcats">
                ${c.subs.map(s => `<a href="#/shop?cat=${c.id}&sub=${encodeURIComponent(s)}">${s}</a>`).join("")}
              </div>
            </div>`;
          }).join("")}
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <div><h2>⚡ Deals of the day</h2><p class="muted">Online-exclusive prices · Ends in <b id="countdown">--:--:--</b></p></div>
          <a href="#/shop?sort=discount">See all deals →</a>
        </div>
        <div class="product-grid">${deals.map(productCard).join("")}</div>
      </section>

      <section class="section">
        <div class="section-head">
          <div><h2>✨ Recommended for you</h2>
            <p class="muted">${rec.reason ? `Based on your interest in ${rec.reason}` : "Popular picks — browse or buy to personalise this"}</p></div>
        </div>
        <div class="product-grid">${rec.list.map(productCard).join("")}</div>
      </section>

      <section class="section">
        <div class="section-head">
          <div><h2>🏆 Best sellers</h2><p class="muted">What other shoppers are buying</p></div>
          <a href="#/shop?sort=popular">View more →</a>
        </div>
        <div class="product-grid">${best.map(productCard).join("")}</div>
      </section>

      ${recent.length ? `
      <section class="section">
        <div class="section-head"><div><h2>🕘 Recently viewed</h2></div></div>
        <div class="product-grid">${recent.map(productCard).join("")}</div>
      </section>` : ""}
    `;
  };

  /* ---------- 3. Search for items (+ browse / filter) ---------- */
  views.shop = ({ q }) => {
    const term = (q.q || "").trim().toLowerCase();
    const cat = q.cat || "", sub = q.sub || "", sort = q.sort || "popular";
    const brands = q.brand ? q.brand.split(",") : [];
    const min = +q.min || 0, max = +q.max || 0, rating = +q.rating || 0, instock = q.instock === "1";

    let base = S.products.filter(p =>
      !term || [p.name, p.brand, p.sub, p.cat, p.desc].join(" ").toLowerCase().includes(term));
    if (cat) base = base.filter(p => p.cat === cat);
    const brandPool = base;
    let list = base.filter(p =>
      (!sub || p.sub === sub) && (!brands.length || brands.includes(p.brand)) &&
      (!min || p.price >= min) && (!max || p.price <= max) &&
      (!rating || p.rating >= rating) && (!instock || p.stock > 0));

    const sorters = {
      popular: (a, b) => b.sold - a.sold,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      discount: (a, b) => pctOff(b) - pctOff(a),
      newest: (a, b) => b.added - a.added,
    };
    list.sort(sorters[sort] || sorters.popular);

    const c = catById(cat);
    const allBrands = [...new Set(brandPool.map(p => p.brand))].sort();
    const link = (changes) => {
      const o = { ...q, ...changes };
      Object.keys(o).forEach(k => (o[k] === "" || o[k] == null) && delete o[k]);
      return "#/shop?" + new URLSearchParams(o).toString();
    };
    const chips = [];
    if (term) chips.push([`“${esc(q.q)}”`, { q: "" }]);
    if (c) chips.push([c.name, { cat: "", sub: "" }]);
    if (sub) chips.push([esc(sub), { sub: "" }]);
    brands.forEach(b => chips.push([esc(b), { brand: brands.filter(x => x !== b).join(",") }]));
    if (min || max) chips.push([`${min ? money(min) : "₹0"} – ${max ? money(max) : "any"}`, { min: "", max: "" }]);
    if (rating) chips.push([`${rating}★ & up`, { rating: "" }]);
    if (instock) chips.push(["In stock", { instock: "" }]);

    const title = term ? `Results for “${esc(q.q)}”` : sub ? esc(sub) : c ? c.name : "All products";

    return `
      <nav class="breadcrumb"><a href="#/">Home</a> › <a href="#/shop">Shop</a>${c ? ` › <a href="#/shop?cat=${c.id}">${c.name}</a>` : ""}${sub ? ` › ${esc(sub)}` : ""}</nav>
      <div class="shop">
        <aside class="card filters" id="filters" aria-label="Filters">
          <h3>Filters <button data-action="nav" data-href="#/shop${term ? "?q=" + encodeURIComponent(q.q) : ""}">Clear all</button></h3>
          <div class="f-group">
            <h4>Category</h4>
            <label class="f-opt"><input type="radio" name="fcat" data-href="${link({ cat: "", sub: "" })}" ${!cat ? "checked" : ""}> All categories</label>
            ${catsByPopularity().map(cc => `
              <label class="f-opt"><input type="radio" name="fcat" data-href="${link({ cat: cc.id, sub: "", brand: "" })}" ${cat === cc.id ? "checked" : ""}>
                ${cc.icon} ${cc.name}<span class="count">${S.products.filter(p => p.cat === cc.id).length}</span></label>`).join("")}
          </div>
          ${c ? `
          <div class="f-group">
            <h4>Subcategory</h4>
            <label class="f-opt"><input type="radio" name="fsub" data-href="${link({ sub: "" })}" ${!sub ? "checked" : ""}> All ${c.name}</label>
            ${c.subs.map(s => `<label class="f-opt"><input type="radio" name="fsub" data-href="${link({ sub: s })}" ${sub === s ? "checked" : ""}> ${s}
              <span class="count">${S.products.filter(p => p.sub === s).length}</span></label>`).join("")}
          </div>` : ""}
          <div class="f-group">
            <h4>Price</h4>
            <div class="price-inputs">
              <input type="number" id="fMin" placeholder="Min" min="0" value="${min || ""}" aria-label="Minimum price">
              <span>–</span>
              <input type="number" id="fMax" placeholder="Max" min="0" value="${max || ""}" aria-label="Maximum price">
              <button class="btn btn-outline btn-sm" data-action="price-go">Go</button>
            </div>
          </div>
          <div class="f-group">
            <h4>Brand</h4>
            ${allBrands.map(b => {
              const on = brands.includes(b);
              const next = on ? brands.filter(x => x !== b) : [...brands, b];
              return `<label class="f-opt"><input type="checkbox" data-href="${link({ brand: next.join(",") })}" ${on ? "checked" : ""}> ${esc(b)}</label>`;
            }).join("")}
          </div>
          <div class="f-group">
            <h4>Customer rating</h4>
            ${[4.5, 4, 3].map(r => `<label class="f-opt"><input type="radio" name="frate" data-href="${link({ rating: r })}" ${rating === r ? "checked" : ""}> <span class="stars">${stars(r)}</span> ${r}+ </label>`).join("")}
          </div>
          <div class="f-group">
            <h4>Availability</h4>
            <label class="f-opt"><input type="checkbox" data-href="${link({ instock: instock ? "" : "1" })}" ${instock ? "checked" : ""}> Exclude out of stock</label>
          </div>
        </aside>

        <section>
          <div class="list-head">
            <div>
              <h1>${title}</h1>
              <span class="muted small">${list.length} item${list.length === 1 ? "" : "s"} found</span>
            </div>
            <div style="display:flex;gap:8px">
              <button class="btn btn-outline btn-sm filter-toggle" data-action="toggle-filters">⚙ Filters</button>
              <select id="sortSel" aria-label="Sort by">
                ${[["popular", "Popularity"], ["price-asc", "Price: Low to High"], ["price-desc", "Price: High to Low"], ["rating", "Customer rating"], ["discount", "Biggest discount"], ["newest", "Newest first"]]
                  .map(([v, l]) => `<option value="${v}" ${sort === v ? "selected" : ""}>Sort: ${l}</option>`).join("")}
              </select>
            </div>
          </div>
          ${chips.length ? `<div class="active-filters">${chips.map(([l, ch]) => `<button class="chip chip-primary" data-action="nav" data-href="${link(ch)}">${l} ✕</button>`).join("")}</div>` : ""}
          ${list.length ? `<div class="product-grid">${list.map(productCard).join("")}</div>` : `
            <div class="card empty"><div class="e-emoji">🔍</div><h2>No items match your search</h2>
              <p>Try a different keyword, or remove some filters.</p><a class="btn btn-primary" href="#/shop">Browse all products</a></div>`}
        </section>
      </div>
    `;
  };

  /* ---------- 11. Display item details (+ 4. check availability) ---------- */
  views.product = ({ parts }) => {
    const p = product(parts[1]);
    if (!p) return views.notfound();
    // record browsing history for recommendations
    const v = viewed(); const i = v.indexOf(p.id); if (i >= 0) v.splice(i, 1); v.unshift(p.id); v.length = Math.min(v.length, 12); save();

    const c = catById(p.cat), off = pctOff(p), inWish = wishlist().includes(p.id);
    const inCart = cart().find(x => x.id === p.id);
    const similar = S.products.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
    const dist = [5, 4, 3, 2, 1].map(s => {
      const base = { 5: .62, 4: .24, 3: .08, 2: .03, 1: .03 }[s];
      return [s, Math.round(base * 100)];
    });
    const angles = [p.emoji, "🔍", "📦"];

    return `
      <nav class="breadcrumb"><a href="#/">Home</a> › <a href="#/shop?cat=${c.id}">${c.name}</a> › <a href="#/shop?cat=${c.id}&sub=${encodeURIComponent(p.sub)}">${esc(p.sub)}</a> › <span>${esc(p.name)}</span></nav>
      <div class="pd">
        <div class="pd-gallery">
          <div class="main-img ${p.g}" id="mainImg">${p.emoji}
            ${off ? `<span class="disc" style="position:absolute;top:16px;left:16px;background:var(--danger);color:#fff;font-size:.85rem;font-weight:700;padding:4px 10px;border-radius:8px">${off}% OFF</span>` : ""}
          </div>
          <div class="thumbs">${angles.map((a, i) => `<button class="${p.g} ${i === 0 ? "active" : ""}" data-action="thumb" data-e="${a}" aria-label="View image ${i + 1}">${a}</button>`).join("")}</div>
        </div>

        <div class="pd-info">
          <span class="p-cat">${esc(p.brand)} · ${esc(p.sub)}</span>
          <h1>${esc(p.name)}</h1>
          <div class="pd-meta">
            <span class="stars" style="font-size:1rem">${stars(p.rating)}</span>
            <a href="#reviews" data-action="tab" data-tab="reviews" class="muted small">${p.rating.toFixed(1)} · ${p.sold + p.reviews.length} ratings</a>
            ${stockChip(p)}
          </div>
          <div class="price"><b>${money(p.price)}</b>${off ? `<s>M.R.P. ${money(p.mrp)}</s><span class="off">You save ${money(p.mrp - p.price)} (${off}%)</span>` : ""}</div>
          <p class="muted small">Inclusive of all taxes · EMI from ${money(p.price / 12)}/month</p>

          <div class="card pd-box">
            <div>
              <label for="pin" class="small" style="font-weight:600">Check availability & delivery</label>
              <div class="avail-check" style="margin-top:6px">
                <input id="pin" class="input" inputmode="numeric" maxlength="6" placeholder="Enter 6-digit PIN code">
                <button class="btn btn-outline" data-action="check-pin" data-id="${p.id}">Check</button>
              </div>
              <div class="avail-result" id="pinResult" aria-live="polite"></div>
            </div>
            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
              <span class="small" style="font-weight:600">Quantity</span>
              <div class="qty">
                <button data-action="pd-qty" data-d="-1" aria-label="Decrease">−</button>
                <input id="pdQty" type="number" value="1" min="1" max="${Math.max(1, Math.min(p.stock, 10))}" aria-label="Quantity">
                <button data-action="pd-qty" data-d="1" aria-label="Increase">+</button>
              </div>
              ${inCart ? `<span class="muted small">${inCart.qty} already in cart</span>` : ""}
            </div>
            <div class="pd-actions">
              <button class="btn btn-primary" data-action="pd-add" data-id="${p.id}" ${p.stock <= 0 ? "disabled" : ""}>🛒 Add to cart</button>
              <button class="btn btn-accent" data-action="buy-now" data-id="${p.id}" ${p.stock <= 0 ? "disabled" : ""}>⚡ Buy now</button>
              <button class="btn btn-outline ${inWish ? "on" : ""}" data-action="wish" data-id="${p.id}" aria-label="Toggle wishlist" style="flex:0;min-width:auto;color:${inWish ? "var(--danger)" : "inherit"}">${inWish ? "♥" : "♡"}</button>
            </div>
            ${p.stock <= 0 ? `<p class="small" style="color:var(--danger)">This item is currently out of stock. Add it to your wishlist and we'll keep it saved for you.</p>` : ""}
          </div>

          <h3 style="margin-bottom:6px">Offers</h3>
          <ul class="offers">
            <li>🏷️ <b>SAVVY10</b> – Extra 10% off (up to ₹2,000) on online orders</li>
            <li>💳 No-cost EMI on credit cards for 6 months</li>
            <li>🔄 Exchange your old device for up to ₹8,000 off</li>
          </ul>
        </div>
      </div>

      <div class="tabs" role="tablist">
        <button class="active" data-action="tab" data-tab="desc">Description</button>
        <button data-action="tab" data-tab="specs">Specifications</button>
        <button data-action="tab" data-tab="reviews">Reviews (${p.reviews.length})</button>
      </div>
      <div class="card panel" id="tab-desc"><p>${esc(p.desc)}</p>
        <p class="muted small" style="margin-top:12px">In the box: ${esc(p.name.split("(")[0].trim())}, user manual, warranty card.</p></div>
      <div class="card" id="tab-specs" hidden>
        <table class="spec-table">
          <tr><td>Brand</td><td>${esc(p.brand)}</td></tr>
          <tr><td>Category</td><td>${c.name} › ${esc(p.sub)}</td></tr>
          ${Object.entries(p.specs || {}).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}
          <tr><td>Warranty</td><td>1 year manufacturer warranty</td></tr>
        </table>
      </div>
      <div id="tab-reviews" hidden>
        <div class="card rating-summary">
          <div><div class="rating-big">${p.rating.toFixed(1)}</div><div class="stars">${stars(p.rating)}</div><div class="muted small">${p.sold + p.reviews.length} ratings</div></div>
          <div class="bars">${dist.map(([s, pc]) => `<div class="bar-row">${s}★ <div class="bar"><i style="width:${pc}%"></i></div> ${pc}%</div>`).join("")}</div>
          <button class="btn btn-outline" data-action="write-review" data-id="${p.id}">✍️ Write a review</button>
        </div>
        <div class="card panel">
          ${p.reviews.length ? p.reviews.map(r => `
            <div class="review">
              <div class="review-head"><b>${esc(r.title)}</b><span class="muted small">${fmtDate(r.date)}</span></div>
              <div class="stars">${stars(r.rating)}</div>
              <p style="margin:6px 0">${esc(r.text)}</p>
              <span class="muted small">by ${esc(r.user)} · ✔ Verified buyer</span>
            </div>`).join("") : `<p class="muted">No written reviews yet. Be the first to review this product!</p>`}
        </div>
      </div>

      ${similar.length ? `
      <section class="section" style="margin-top:40px">
        <div class="section-head"><div><h2>Similar products</h2></div><a href="#/shop?cat=${c.id}">More in ${c.name} →</a></div>
        <div class="product-grid">${similar.map(productCard).join("")}</div>
      </section>` : ""}
    `;
  };

  /* ---------- 5/6/7. Shopping cart ---------- */
  views.cart = () => {
    const t = cartTotals();
    if (!t.lines.length) return `
      <div class="card empty"><div class="e-emoji">🛒</div><h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p><a href="#/shop" class="btn btn-primary">Start shopping</a></div>`;
    return `
      <h1 style="margin-bottom:6px">Shopping cart</h1>
      <p class="muted" style="margin-bottom:20px">${t.count} item${t.count > 1 ? "s" : ""} in your cart</p>
      <div class="two-col">
        <div class="card">
          ${t.lines.map(({ p, qty }) => `
            <div class="cart-item">
              <a href="#/product/${p.id}" class="ci-thumb ${p.g}">${p.emoji}</a>
              <div class="ci-info">
                <h3><a href="#/product/${p.id}">${esc(p.name)}</a></h3>
                <div class="muted small">${esc(p.brand)} · ${esc(p.sub)}</div>
                <div style="margin-top:6px">${stockChip(p)}</div>
                <div class="ci-actions">
                  <div class="qty">
                    <button data-action="qty" data-id="${p.id}" data-q="${qty - 1}" aria-label="Decrease" ${qty <= 1 ? "disabled" : ""}>−</button>
                    <input type="number" value="${qty}" min="1" max="${Math.min(p.stock, 10)}" data-action="qty-input" data-id="${p.id}" aria-label="Quantity">
                    <button data-action="qty" data-id="${p.id}" data-q="${qty + 1}" aria-label="Increase" ${qty >= Math.min(p.stock, 10) ? "disabled" : ""}>+</button>
                  </div>
                  <button class="btn btn-ghost btn-sm" data-action="move-wish" data-id="${p.id}">♡ Save for later</button>
                  <button class="btn btn-danger btn-sm" data-action="remove" data-id="${p.id}">🗑 Remove</button>
                </div>
              </div>
              <div class="ci-price">
                <b>${money(p.price * qty)}</b>
                ${qty > 1 ? `<span class="muted small">${money(p.price)} each</span>` : ""}
                ${p.mrp > p.price ? `<div class="muted small"><s>${money(p.mrp * qty)}</s></div>` : ""}
              </div>
            </div>`).join("")}
        </div>
        ${summaryHTML(t, true)}
      </div>`;
  };

  function summaryHTML(t, withCta) {
    return `
      <aside class="card summary">
        <h2>Order summary</h2>
        <div class="sum-row"><span>Price (${t.count} items)</span><span>${money(t.mrp)}</span></div>
        <div class="sum-row"><span>Product discount</span><span style="color:var(--success)">− ${money(t.mrp - t.subtotal)}</span></div>
        ${t.discount ? `<div class="sum-row"><span>Coupon SAVVY10</span><span style="color:var(--success)">− ${money(t.discount)}</span></div>` : ""}
        <div class="sum-row"><span>Delivery</span><span>${t.shipping ? money(t.shipping) : `<span style="color:var(--success)">FREE</span>`}</span></div>
        <div class="sum-row total"><span>Total</span><span>${money(t.total)}</span></div>
        <div class="savings">🎉 You save ${money(t.mrp - t.subtotal + t.discount)} on this order</div>
        <div class="coupon">
          ${S.coupon ? `<span class="chip chip-success" style="flex:1">✓ SAVVY10 applied</span><button class="btn btn-ghost btn-sm" data-action="coupon-remove">Remove</button>`
            : `<input class="input" id="couponIn" placeholder="Coupon code" aria-label="Coupon code"><button class="btn btn-outline" data-action="coupon">Apply</button>`}
        </div>
        ${withCta ? `<button class="btn btn-accent btn-block" data-action="checkout" style="padding:14px">Proceed to checkout →</button>
          <a href="#/shop" class="btn btn-ghost btn-block" style="margin-top:8px">Continue shopping</a>` : ""}
        <div class="secure">🔒 Safe and secure payments · 100% authentic products</div>
      </aside>`;
  }

  /* ---------- 8. Check out ---------- */
  views.checkout = () => {
    if (!S.currentUser) { setTimeout(() => requireLogin(() => render(), "Please login to checkout."), 0); return views.cart(); }
    const t = cartTotals();
    if (!t.lines.length) return views.cart();
    const u = me();
    const last = S.orders.filter(o => o.user === u.email).slice(-1)[0];
    const a = last ? last.customer : { name: u.name, phone: u.phone, address: "", city: "", pin: "" };
    return `
      <div class="steps"><div class="step done">Cart</div><div class="step active">Address &amp; Payment</div><div class="step">Confirmation</div></div>
      <form id="checkoutForm" class="two-col" novalidate>
        <div>
          <div class="card panel" style="margin-bottom:16px">
            <h2 style="margin-bottom:14px">1. Delivery address</h2>
            <div class="row">
              <div class="field"><label for="cName">Full name</label><input id="cName" name="name" required value="${esc(a.name)}"></div>
              <div class="field"><label for="cPhone">Mobile</label><input id="cPhone" name="phone" required inputmode="numeric" maxlength="10" value="${esc(a.phone)}"></div>
            </div>
            <div class="field"><label for="cAddr">Address</label><textarea id="cAddr" name="address" rows="2" required placeholder="House no., street, area">${esc(a.address)}</textarea></div>
            <div class="row">
              <div class="field"><label for="cCity">City</label><input id="cCity" name="city" required value="${esc(a.city)}"></div>
              <div class="field"><label for="cPin">PIN code</label><input id="cPin" name="pin" required inputmode="numeric" maxlength="6" value="${esc(a.pin)}"></div>
            </div>
          </div>
          <div class="card panel">
            <h2 style="margin-bottom:14px">2. Payment method</h2>
            <div class="pay-opts">
              <label class="pay-opt"><input type="radio" name="pay" value="UPI" checked><span class="pi">📲</span><div><b>UPI</b><div class="muted small">Pay with any UPI app</div></div></label>
              <label class="pay-opt"><input type="radio" name="pay" value="Card"><span class="pi">💳</span><div><b>Credit / Debit card</b><div class="muted small">Visa, Mastercard, RuPay · EMI available</div></div></label>
              <label class="pay-opt"><input type="radio" name="pay" value="Net banking"><span class="pi">🏦</span><div><b>Net banking</b><div class="muted small">All major banks</div></div></label>
              <label class="pay-opt"><input type="radio" name="pay" value="Cash on delivery"><span class="pi">💵</span><div><b>Cash on delivery</b><div class="muted small">Pay when you receive</div></div></label>
            </div>
            <div class="pay-detail" id="payDetail">
              <div class="field" style="margin:0"><label for="upi">UPI ID</label><input id="upi" name="upi" placeholder="yourname@upi"></div>
            </div>
            <p class="err small" id="coErr" style="color:var(--danger);margin-top:10px;min-height:1.2em"></p>
            <div class="secure">🔒 Your payment details are encrypted (demo only – no real payment is taken)</div>
          </div>
        </div>
        <aside class="card summary">
          <h2>Your order</h2>
          ${t.lines.map(({ p, qty }) => `<div class="mini-item"><span class="mi-thumb ${p.g}">${p.emoji}</span><span>${esc(p.name.split("(")[0].trim())} × ${qty}</span><span>${money(p.price * qty)}</span></div>`).join("")}
          <div class="sum-row" style="margin-top:10px"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
          ${t.discount ? `<div class="sum-row"><span>Coupon</span><span style="color:var(--success)">− ${money(t.discount)}</span></div>` : ""}
          <div class="sum-row"><span>Delivery</span><span>${t.shipping ? money(t.shipping) : "FREE"}</span></div>
          <div class="sum-row total"><span>Total</span><span>${money(t.total)}</span></div>
          <button type="submit" class="btn btn-accent btn-block" style="padding:14px;margin-top:14px">Place order · ${money(t.total)}</button>
          <a href="#/cart" class="btn btn-ghost btn-block" style="margin-top:8px">← Back to cart</a>
        </aside>
      </form>`;
  };

  function payDetailHTML(m) {
    if (m === "Card") return `
      <div class="field"><label for="cardNo">Card number</label><input id="cardNo" name="card" inputmode="numeric" maxlength="19" placeholder="1234 5678 9012 3456"></div>
      <div class="row"><div class="field"><label for="exp">Expiry</label><input id="exp" name="exp" placeholder="MM/YY" maxlength="5"></div>
      <div class="field"><label for="cvv">CVV</label><input id="cvv" name="cvv" type="password" maxlength="3" placeholder="•••"></div></div>`;
    if (m === "UPI") return `<div class="field" style="margin:0"><label for="upi">UPI ID</label><input id="upi" name="upi" placeholder="yourname@upi"></div>`;
    if (m === "Net banking") return `<div class="field" style="margin:0"><label for="bank">Select bank</label><select id="bank" name="bank"><option>State Bank</option><option>HDFC-style Bank</option><option>ICICI-style Bank</option><option>Axis-style Bank</option></select></div>`;
    return `<p class="muted small">Please keep exact change ready. A ₹0 COD fee applies for this order.</p>`;
  }

  function placeOrder(form) {
    const d = Object.fromEntries(new FormData(form));
    const err = $("#coErr");
    if (!d.name || !d.address || !d.city) return (err.textContent = "Please fill in your full delivery address.");
    if (!/^\d{10}$/.test(d.phone)) return (err.textContent = "Enter a valid 10-digit mobile number.");
    if (!/^[1-9]\d{5}$/.test(d.pin)) return (err.textContent = "Enter a valid 6-digit PIN code.");
    if (d.pay === "UPI" && !/^[\w.-]+@\w+$/.test(d.upi || "")) return (err.textContent = "Enter a valid UPI ID, e.g. name@upi");
    if (d.pay === "Card" && (d.card || "").replace(/\s/g, "").length < 12) return (err.textContent = "Enter a valid card number.");

    const t = cartTotals();
    const bad = t.lines.find(l => l.p.stock < l.qty);
    if (bad) return (err.textContent = `Sorry, only ${bad.p.stock} of “${bad.p.name}” left in stock. Please update your cart.`);

    const id = "TS" + (10600 + S.orders.length + Math.floor(Math.random() * 90));
    S.orders.push({
      id, user: S.currentUser, date: iso(Date.now()), status: 0, payment: d.pay,
      customer: { name: d.name.trim(), phone: d.phone, address: d.address.trim(), city: d.city.trim(), pin: d.pin },
      items: t.lines.map(({ p, qty }) => ({ id: p.id, name: p.name, emoji: p.emoji, g: p.g, price: p.price, qty })),
      subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, total: t.total,
    });
    t.lines.forEach(({ p, qty }) => { p.stock -= qty; p.sold += qty; });
    S.carts[userKey()] = []; S.coupon = null;
    save(); updateBadges();
    go("#/order-success/" + id);
  }

  views["order-success"] = ({ parts }) => {
    const o = S.orders.find(x => x.id === parts[1]);
    if (!o) return views.notfound();
    const eta = new Date(new Date(o.date).getTime() + 4 * DAY);
    return `
      <div class="steps"><div class="step done">Cart</div><div class="step done">Address &amp; Payment</div><div class="step active">Confirmation</div></div>
      <div class="card success-hero">
        <div class="check">✓</div>
        <h1>Order placed successfully!</h1>
        <p class="muted" style="margin:8px 0 4px">Thank you, ${esc(o.customer.name.split(" ")[0])}. Order <b>#${o.id}</b> is confirmed.</p>
        <p class="muted">A confirmation e-mail has been sent. Expected delivery by <b>${fmtDate(eta)}</b>.</p>
        <div style="max-width:620px;margin:24px auto">${timelineHTML(o)}</div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <a href="#/track?id=${o.id}" class="btn btn-primary">Track this order</a>
          <a href="#/shop" class="btn btn-outline">Continue shopping</a>
        </div>
      </div>`;
  };

  /* ---------- 9. Check order status ---------- */
  views.track = ({ q }) => {
    const id = (q.id || "").toUpperCase().replace("#", "");
    const o = id ? S.orders.find(x => x.id === id && (isAdmin() || x.user === S.currentUser || !S.currentUser)) : null;
    return `
      <h1>Track your order</h1>
      <p class="muted">Enter your order ID (e.g. TS10587) to see its current status.</p>
      <form class="track-box" id="trackForm">
        <input class="input" name="id" placeholder="Order ID" value="${esc(id)}" aria-label="Order ID">
        <button class="btn btn-primary">Track</button>
      </form>
      ${id && !o ? `<div class="card panel"><p>❌ We couldn't find order <b>${esc(id)}</b>. Please check the ID and try again.</p></div>` : ""}
      ${o ? orderCard(o, true) : ""}
      ${!id && S.currentUser ? `<p class="muted small">Or view all your orders in <a href="#/orders" style="color:var(--primary);font-weight:600">Order history</a>.</p>` : ""}
    `;
  };

  function orderCard(o, expanded = false) {
    const eta = new Date(new Date(o.date).getTime() + 4 * DAY);
    return `
      <div class="card order-card">
        <div class="order-head">
          <div><span>Order placed</span><b>${fmtDate(o.date)}</b></div>
          <div><span>Total</span><b>${money(o.total)}</b></div>
          <div><span>Ship to</span><b>${esc(o.customer.name)}</b></div>
          <div><span>Payment</span><b>${esc(o.payment)}</b></div>
          <div class="oh-right"><span class="muted small">#${o.id}</span>${statusChip(o)}</div>
        </div>
        <div class="order-body">
          ${o.status >= 0 && o.status < 4 ? `<p style="margin-bottom:4px"><b>Arriving by ${fmtDate(eta)}</b></p>` : ""}
          ${o.status === 4 ? `<p style="margin-bottom:4px;color:var(--success)"><b>Delivered</b></p>` : ""}
          ${timelineHTML(o)}
          ${o.items.map(i => `<div class="mini-item"><span class="mi-thumb ${i.g}">${i.emoji}</span>
            <span><a href="#/product/${i.id}">${esc(i.name)}</a><br><span class="muted small">Qty ${i.qty} · ${money(i.price)}</span></span>
            <span>${money(i.price * i.qty)}</span></div>`).join("")}
          ${expanded ? `<p class="muted small" style="margin-top:10px">Delivering to: ${esc(o.customer.address)}, ${esc(o.customer.city)} – ${esc(o.customer.pin)} · 📞 ${esc(o.customer.phone)}</p>` : ""}
          <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
            ${!expanded ? `<a class="btn btn-outline btn-sm" href="#/track?id=${o.id}">Track order</a>` : ""}
            <button class="btn btn-outline btn-sm" data-action="reorder" data-oid="${o.id}">↻ Buy again</button>
            ${o.status >= 0 && o.status < 2 && o.user === S.currentUser ? `<button class="btn btn-danger btn-sm" data-action="cancel-order" data-oid="${o.id}">Cancel order</button>` : ""}
          </div>
        </div>
      </div>`;
  }

  /* ---------- 10. Browse order history ---------- */
  views.orders = ({ q }) => {
    if (!S.currentUser) {
      setTimeout(() => requireLogin(() => render(), "Login to see your order history."), 0);
      return `<div class="card empty"><div class="e-emoji">📦</div><h2>Your orders</h2><p>Please login to view your order history.</p>
        <button class="btn btn-primary" data-action="login">Login</button></div>`;
    }
    const f = q.f || "all";
    let list = S.orders.filter(o => o.user === S.currentUser).slice().reverse();
    const counts = { all: list.length, active: list.filter(o => o.status >= 0 && o.status < 4).length,
      delivered: list.filter(o => o.status === 4).length, cancelled: list.filter(o => o.status === -1).length };
    if (f === "active") list = list.filter(o => o.status >= 0 && o.status < 4);
    if (f === "delivered") list = list.filter(o => o.status === 4);
    if (f === "cancelled") list = list.filter(o => o.status === -1);
    return `
      <div class="section-head"><div><h1>Order history</h1><p class="muted">Track, return or buy things again</p></div>
        <a href="#/track">Track by order ID →</a></div>
      <div class="order-filter">
        ${[["all", "All"], ["active", "In progress"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]]
          .map(([k, l]) => `<button class="${f === k ? "active" : ""}" data-action="nav" data-href="#/orders?f=${k}">${l} (${counts[k]})</button>`).join("")}
      </div>
      ${list.length ? list.map(o => orderCard(o)).join("") : `<div class="card empty"><div class="e-emoji">📦</div><h2>No orders here</h2><p>When you place orders they'll show up here.</p><a href="#/shop" class="btn btn-primary">Start shopping</a></div>`}
    `;
  };

  /* ---------- Wishlist ---------- */
  views.wishlist = () => {
    const items = wishlist().map(product).filter(Boolean);
    return `
      <div class="section-head"><div><h1>My wishlist</h1><p class="muted">${items.length} saved item${items.length === 1 ? "" : "s"}</p></div></div>
      ${items.length ? `<div class="product-grid">${items.map(productCard).join("")}</div>` :
        `<div class="card empty"><div class="e-emoji">💜</div><h2>Your wishlist is empty</h2><p>Tap the ♡ on any product to save it for later.</p><a href="#/shop" class="btn btn-primary">Discover products</a></div>`}`;
  };

  /* ---------- 13. Leave site ---------- */
  views.bye = () => `
    <div class="card goodbye">
      <div class="g-emoji">👋</div>
      <h1>Thanks for visiting TechSavvy!</h1>
      <p class="muted" style="margin:10px 0 24px">${cartTotals().count ? `Your cart (${cartTotals().count} items) is saved for when you come back.` : "We hope to see you again soon."} You can now safely close this tab.</p>
      <a href="#/" class="btn btn-primary">Return to the store</a>
    </div>`;

  views.notfound = () => `<div class="card empty"><div class="e-emoji">🤔</div><h2>Page not found</h2><p>The page you're looking for doesn't exist.</p><a href="#/" class="btn btn-primary">Go home</a></div>`;

  /* =========================================================
     Admin panel
     ========================================================= */
  views.admin = ({ q }) => {
    if (!isAdmin()) {
      return `<div class="card empty"><div class="e-emoji">🔐</div><h2>Admin access only</h2>
        <p>Please login with an administrator account to manage the store.</p>
        <button class="btn btn-primary" data-action="admin-login">Login as admin</button>
        <p class="muted small" style="margin-top:12px">Demo: admin@techsavvy.com / admin123</p></div>`;
    }
    const tab = q.tab || "products";
    const nav = [["dashboard", "📊", "Dashboard"], ["products", "📦", "Products"], ["orders", "🧾", "Orders"], ["customers", "👥", "Customers"]];
    return `
      <div class="admin">
        <nav class="card admin-nav" aria-label="Admin">
          ${nav.map(([k, i, l]) => `<button class="${tab === k ? "active" : ""}" data-action="nav" data-href="#/admin?tab=${k}">${i} ${l}</button>`).join("")}
          <hr style="border:0;border-top:1px solid var(--border);margin:8px 0">
          <button data-action="nav" data-href="#/">🏬 View store</button>
        </nav>
        <section>${(adminTabs[tab] || adminTabs.products)(q)}</section>
      </div>`;
  };

  const adminTabs = {
    dashboard() {
      const revenue = S.orders.filter(o => o.status !== -1).reduce((a, o) => a + o.total, 0);
      const customers = new Set(S.orders.map(o => o.user)).size;
      const low = S.products.filter(p => p.stock <= 5);
      return `
        <h1 style="margin-bottom:16px">Dashboard</h1>
        <div class="stats">
          <div class="card stat"><span>Total revenue</span><b>${money(revenue)}</b><small>▲ 12% this week</small></div>
          <div class="card stat"><span>Orders</span><b>${S.orders.length}</b><small>${S.orders.filter(o => o.status >= 0 && o.status < 4).length} in progress</small></div>
          <div class="card stat"><span>Customers</span><b>${customers}</b><small>who checked out</small></div>
          <div class="card stat"><span>Products</span><b>${S.products.length}</b><small style="color:var(--warning)">${low.length} low stock</small></div>
        </div>
        <div class="card panel">
          <h2 style="margin-bottom:12px">⚠️ Low-stock alerts</h2>
          ${low.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Product</th><th>Stock</th><th></th></tr></thead><tbody>
            ${low.map(p => `<tr><td><div class="t-prod"><span class="mi-thumb ${p.g}">${p.emoji}</span>${esc(p.name)}</div></td><td>${stockChip(p)}</td>
              <td><button class="btn btn-outline btn-sm" data-action="edit-product" data-id="${p.id}">Restock</button></td></tr>`).join("")}
          </tbody></table></div>` : `<p class="muted">All products are well stocked.</p>`}
        </div>`;
    },

    products(q) {
      const term = (q.s || "").toLowerCase();
      const list = S.products.filter(p => !term || (p.name + p.brand + p.sub).toLowerCase().includes(term));
      return `
        <div class="admin-toolbar">
          <div><h1>Products</h1><p class="muted small">Add, remove, re-price and update item descriptions</p></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <input class="input" id="adminSearch" placeholder="Search products…" value="${esc(q.s || "")}" aria-label="Search products">
            <button class="btn btn-primary" data-action="add-product">＋ Add new item</button>
          </div>
        </div>
        <div class="card table-wrap">
          <table class="table">
            <thead><tr><th>Item</th><th>Category</th><th>Price (₹)</th><th>Stock</th><th>Actions</th></tr></thead>
            <tbody>
              ${list.map(p => `
                <tr>
                  <td><div class="t-prod"><span class="mi-thumb ${p.g}">${p.emoji}</span><div><b>${esc(p.name)}</b><div class="muted small">${esc(p.brand)} · ID ${p.id}</div></div></div></td>
                  <td>${catById(p.cat).name}<div class="muted small">${esc(p.sub)}</div></td>
                  <td>
                    <div style="display:flex;gap:6px;align-items:center">
                      <input class="price-edit" type="number" min="1" value="${p.price}" id="price-${p.id}" aria-label="Price for ${esc(p.name)}">
                      <button class="btn btn-outline btn-sm" data-action="save-price" data-id="${p.id}">Save</button>
                    </div>
                    <div class="muted small">MRP ${money(p.mrp)}</div>
                  </td>
                  <td>${p.stock}</td>
                  <td><div class="t-actions">
                    <button class="btn btn-outline btn-sm" data-action="edit-product" data-id="${p.id}">✏️ Edit</button>
                    <button class="btn btn-danger btn-sm" data-action="delete-product" data-id="${p.id}">🗑 Remove</button>
                  </div></td>
                </tr>`).join("")}
            </tbody>
          </table>
          ${list.length ? "" : `<p class="muted" style="padding:20px">No products match.</p>`}
        </div>`;
    },

    orders() {
      const list = S.orders.slice().reverse();
      return `
        <h1 style="margin-bottom:4px">Orders</h1><p class="muted small" style="margin-bottom:16px">Update order statuses as they move through fulfilment</p>
        <div class="card table-wrap">
          <table class="table">
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>${list.map(o => `
              <tr>
                <td><b>#${o.id}</b><div class="muted small">${fmtDate(o.date)}</div></td>
                <td>${esc(o.customer.name)}<div class="muted small">${esc(o.user)}</div></td>
                <td>${o.items.reduce((a, i) => a + i.qty, 0)}</td>
                <td>${money(o.total)}<div class="muted small">${esc(o.payment)}</div></td>
                <td><select class="input" style="min-width:150px" data-action="order-status" data-oid="${o.id}" aria-label="Status">
                  ${STATUSES.map((s, i) => `<option value="${i}" ${o.status === i ? "selected" : ""}>${s}</option>`).join("")}
                  <option value="-1" ${o.status === -1 ? "selected" : ""}>Cancelled</option>
                </select></td>
              </tr>`).join("")}</tbody>
          </table>
        </div>`;
    },

    customers() {
      const map = {};
      S.orders.forEach(o => {
        const u = S.users.find(x => x.email === o.user);
        const m = map[o.user] = map[o.user] || { email: o.user, name: u ? u.name : o.customer.name, phone: o.customer.phone, addr: o.customer, orders: [], spent: 0 };
        m.orders.push(o); if (o.status !== -1) m.spent += o.total;
        m.addr = o.customer;
      });
      const list = Object.values(map).sort((a, b) => b.spent - a.spent);
      return `
        <h1 style="margin-bottom:4px">Customers</h1><p class="muted small" style="margin-bottom:16px">Everyone who has checked out — click a customer for full details</p>
        <div class="card table-wrap">
          <table class="table">
            <thead><tr><th>Customer</th><th>Contact</th><th>Shipping address</th><th>Orders</th><th>Total spent</th><th></th></tr></thead>
            <tbody>${list.map(c => `
              <tr>
                <td><div class="t-prod" style="min-width:160px"><span class="avatar">${esc(c.name[0])}</span><b>${esc(c.name)}</b></div></td>
                <td>${esc(c.email)}<div class="muted small">📞 ${esc(c.phone)}</div></td>
                <td class="small">${esc(c.addr.address)}, ${esc(c.addr.city)} – ${esc(c.addr.pin)}</td>
                <td>${c.orders.length}</td>
                <td><b>${money(c.spent)}</b></td>
                <td><button class="btn btn-outline btn-sm" data-action="view-customer" data-email="${esc(c.email)}">View</button></td>
              </tr>`).join("")}</tbody>
          </table>
          ${list.length ? "" : `<p class="muted" style="padding:20px">No customers have checked out yet.</p>`}
        </div>`;
    },
  };

  function productForm(p) {
    const isNew = !p;
    p = p || { name: "", brand: "", cat: CATEGORIES[0].id, sub: CATEGORIES[0].subs[0], price: "", mrp: "", stock: 10, emoji: "📱", desc: "" };
    const c = catById(p.cat);
    openModal(`
      <h2 id="modalTitle">${isNew ? "Add new item" : "Edit item"}</h2>
      <p class="sub">${isNew ? "Add a new product to the catalogue." : "Update the price, stock or description of this item."}</p>
      <form id="productForm" data-id="${isNew ? "" : p.id}" novalidate>
        <div class="field"><label for="fpName">Product name</label><input id="fpName" name="name" required value="${esc(p.name)}"></div>
        <div class="row">
          <div class="field"><label for="fpBrand">Brand</label><input id="fpBrand" name="brand" required value="${esc(p.brand)}"></div>
          <div class="field"><label for="fpEmoji">Icon (emoji)</label><input id="fpEmoji" name="emoji" maxlength="4" value="${esc(p.emoji)}"></div>
        </div>
        <div class="row">
          <div class="field"><label for="fpCat">Category</label><select id="fpCat" name="cat">
            ${CATEGORIES.map(cc => `<option value="${cc.id}" ${cc.id === p.cat ? "selected" : ""}>${cc.name}</option>`).join("")}</select></div>
          <div class="field"><label for="fpSub">Subcategory</label><select id="fpSub" name="sub">
            ${c.subs.map(s => `<option ${s === p.sub ? "selected" : ""}>${s}</option>`).join("")}</select></div>
        </div>
        <div class="row">
          <div class="field"><label for="fpPrice">Selling price (₹)</label><input id="fpPrice" name="price" type="number" min="1" required value="${p.price}"></div>
          <div class="field"><label for="fpMrp">M.R.P. (₹)</label><input id="fpMrp" name="mrp" type="number" min="1" value="${p.mrp}"></div>
        </div>
        <div class="field"><label for="fpStock">Stock quantity</label><input id="fpStock" name="stock" type="number" min="0" value="${p.stock}"></div>
        <div class="field"><label for="fpDesc">Description</label><textarea id="fpDesc" name="desc" rows="4">${esc(p.desc)}</textarea></div>
        <p class="err small" id="pfErr" style="color:var(--danger);min-height:1.2em"></p>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">${isNew ? "Add item" : "Save changes"}</button>
        </div>
      </form>`, true);
  }

  function saveProduct(form) {
    const d = Object.fromEntries(new FormData(form));
    const err = $("#pfErr");
    const price = +d.price, mrp = +d.mrp || price, stock = Math.max(0, +d.stock || 0);
    if (!d.name.trim() || !d.brand.trim()) return (err.textContent = "Name and brand are required.");
    if (!(price > 0)) return (err.textContent = "Enter a valid price.");
    if (mrp < price) return (err.textContent = "M.R.P. can't be lower than the selling price.");
    const data = { name: d.name.trim(), brand: d.brand.trim(), cat: d.cat, sub: d.sub, price, mrp, stock, emoji: d.emoji || "📦", desc: d.desc.trim() };
    if (form.dataset.id) {
      Object.assign(product(form.dataset.id), data);
      toast("✅ Item updated.");
    } else {
      const g = catById(d.cat).g;
      S.products.push({ id: S.nextId, added: S.nextId, rating: 0, sold: 0, g, specs: {}, reviews: [], ...data });
      S.nextId++;
      toast("✅ New item added to the catalogue.");
    }
    save(); closeModal(); render();
  }

  function customerModal(email) {
    const u = S.users.find(x => x.email === email);
    const orders = S.orders.filter(o => o.user === email);
    const last = orders[orders.length - 1];
    openModal(`
      <h2 id="modalTitle">${esc(u ? u.name : last.customer.name)}</h2>
      <p class="sub">Customer since ${fmtDate(orders[0].date)} · ${orders.length} order${orders.length > 1 ? "s" : ""}</p>
      <table class="spec-table" style="margin-bottom:16px">
        <tr><td>Email</td><td>${esc(email)}</td></tr>
        <tr><td>Phone</td><td>${esc(last.customer.phone)}</td></tr>
        <tr><td>Address</td><td>${esc(last.customer.address)}, ${esc(last.customer.city)} – ${esc(last.customer.pin)}</td></tr>
        <tr><td>Total spent</td><td><b>${money(orders.filter(o => o.status !== -1).reduce((a, o) => a + o.total, 0))}</b></td></tr>
      </table>
      <h3 style="margin-bottom:8px">Checkout history</h3>
      ${orders.slice().reverse().map(o => `
        <div class="card" style="padding:12px;margin-bottom:8px">
          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>#${o.id}</b>${statusChip(o)}</div>
          <div class="muted small">${fmtDate(o.date)} · ${esc(o.payment)} · ${money(o.total)}</div>
          <div class="small" style="margin-top:4px">${o.items.map(i => `${i.emoji} ${esc(i.name)} × ${i.qty}`).join("<br>")}</div>
        </div>`).join("")}
    `, true);
  }

  /* =========================================================
     Router
     ========================================================= */
  function renderAccount() {
    const u = me();
    $("#accountArea").innerHTML = u ? `
      <button class="user-chip" data-action="toggle-menu" aria-haspopup="true"><span class="avatar">${esc(u.name[0])}</span><span>${esc(u.name.split(" ")[0])}</span> ▾</button>
      <div class="dropdown" id="userMenu" hidden>
        <div style="padding:8px 12px"><b>${esc(u.name)}</b><div class="muted small">${esc(u.email)}</div></div>
        <hr>
        <a href="#/orders">📦 My orders</a>
        <a href="#/track">🚚 Track order</a>
        <a href="#/wishlist">♡ Wishlist</a>
        ${u.role === "admin" ? `<a href="#/admin">⚙️ Admin panel</a>` : ""}
        <hr>
        <button data-action="logout">↪ Logout</button>
      </div>` : `<button class="btn btn-primary btn-sm" data-action="login">Login</button>`;
  }

  function renderChrome() {
    const cats = catsByPopularity();
    const { parts, q } = parseHash();
    $("#catbar").innerHTML = `<a href="#/shop" class="${parts[0] === "shop" && !q.cat ? "active" : ""}">All</a>` +
      cats.map(c => `<a href="#/shop?cat=${c.id}" class="${q.cat === c.id ? "active" : ""}">${c.icon} ${c.name}</a>`).join("") +
      `<a href="#/shop?sort=discount">🔥 Deals</a>`;
    const sel = $("#searchCat"), cur = sel.value;
    sel.innerHTML = `<option value="">All</option>` + cats.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
    sel.value = q.cat || cur || "";
    if (parts[0] === "shop") $("#searchInput").value = q.q || "";
    $("#footerCats").innerHTML = cats.slice(0, 5).map(c => `<li><a href="#/shop?cat=${c.id}">${c.name}</a></li>`).join("");
    renderAccount();
    updateBadges();
  }

  function render() {
    const route = parseHash();
    const name = route.parts[0] || "home";
    const view = views[name] || views.notfound;
    $("#app").innerHTML = view(route);
    renderChrome();
    document.title = ({ home: "TechSavvy – Electronics Store", shop: "Shop – TechSavvy", product: (product(route.parts[1]) || {}).name || "Product",
      cart: "Cart – TechSavvy", checkout: "Checkout – TechSavvy", orders: "Orders – TechSavvy", track: "Track order – TechSavvy",
      wishlist: "Wishlist – TechSavvy", admin: "Admin – TechSavvy", bye: "Goodbye – TechSavvy" })[name] || "TechSavvy";
    tickCountdown();
  }

  window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });

  /* =========================================================
     Events (delegated)
     ========================================================= */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-action]");
    // close user menu on outside click
    const menu = $("#userMenu");
    if (menu && !menu.hidden && !e.target.closest(".account")) menu.hidden = true;
    if (!t) return;
    const a = t.dataset.action, id = t.dataset.id;

    switch (a) {
      case "add": addToCart(id); render(); break;
      case "wish": toggleWish(id); break;
      case "nav": go(t.dataset.href); break;
      case "login": showAuth("login"); break;
      case "admin-login": afterLogin = () => go("#/admin"); showAuth("login", "Login with an admin account."); break;
      case "auth-tab": showAuth(t.dataset.mode); break;
      case "logout": logout(); break;
      case "toggle-menu": { const m = $("#userMenu"); m.hidden = !m.hidden; break; }
      case "close-modal": closeModal(); break;
      case "toggle-filters": $("#filters").classList.toggle("open"); break;
      case "price-go": {
        const q = parseHash().q; q.min = $("#fMin").value; q.max = $("#fMax").value;
        shopGo(q); break;
      }
      case "thumb":
        $$(".thumbs button").forEach(b => b.classList.toggle("active", b === t));
        $("#mainImg").firstChild.textContent = t.dataset.e;
        break;
      case "tab":
        e.preventDefault();
        $$(".tabs button").forEach(b => b.classList.toggle("active", b.dataset.tab === t.dataset.tab));
        ["desc", "specs", "reviews"].forEach(k => { $("#tab-" + k).hidden = k !== t.dataset.tab; });
        if (t.tagName === "A") $(".tabs").scrollIntoView({ behavior: "smooth", block: "start" });
        break;
      case "pd-qty": {
        const inp = $("#pdQty");
        inp.value = Math.max(1, Math.min(+inp.max, (+inp.value || 1) + +t.dataset.d));
        break;
      }
      case "pd-add": addToCart(id, Math.max(1, +$("#pdQty").value || 1)); render(); break;
      case "buy-now": addToCart(id, Math.max(1, +$("#pdQty").value || 1), true); go("#/cart"); break;
      case "check-pin": {
        const pin = $("#pin").value.trim(), p = product(id), out = $("#pinResult");
        if (!/^[1-9]\d{5}$/.test(pin)) { out.innerHTML = `<span style="color:var(--danger)">Please enter a valid 6-digit PIN code.</span>`; break; }
        if (p.stock <= 0) { out.innerHTML = `<span style="color:var(--danger)">❌ Currently out of stock. Add to wishlist to save it for later.</span>`; break; }
        if (pin.startsWith("19")) { out.innerHTML = `<span style="color:var(--warning)">⚠️ Sorry, we don't deliver to ${pin} yet.</span>`; break; }
        const days = 2 + (+pin[5] % 3);
        out.innerHTML = `<span style="color:var(--success)">✅ Available! ${p.stock} in stock. Delivery to ${pin} by <b>${fmtDate(Date.now() + days * DAY)}</b>${p.price >= 999 ? " · FREE delivery" : ""}. COD available.</span>`;
        break;
      }
      case "write-review":
        if (!requireLogin(() => { render(); writeReview(id); }, "Login to write a review.")) break;
        writeReview(id); break;
      case "qty": setQty(id, +t.dataset.q); break;
      case "remove": removeFromCart(id); break;
      case "move-wish":
        if (!wishlist().includes(+id)) wishlist().push(+id);
        S.carts[userKey()] = cart().filter(x => x.id !== +id); save(); render(); toast("Moved to wishlist."); break;
      case "coupon": {
        const v = ($("#couponIn").value || "").trim().toUpperCase();
        if (v === "SAVVY10") { S.coupon = v; save(); render(); toast("🎉 Coupon applied!"); }
        else toast("❌ Invalid coupon. Try SAVVY10");
        break;
      }
      case "coupon-remove": S.coupon = null; save(); render(); break;
      case "checkout": if (requireLogin(() => go("#/checkout"), "Please login to checkout.")) go("#/checkout"); break;
      case "reorder": {
        const o = S.orders.find(x => x.id === t.dataset.oid);
        o.items.forEach(i => addToCart(i.id, i.qty, true));
        go("#/cart"); toast("Items added to your cart."); break;
      }
      case "cancel-order": {
        const o = S.orders.find(x => x.id === t.dataset.oid);
        confirmBox(`Cancel order #${o.id}?`, "The items will be returned to stock and any payment refunded within 5–7 days.", "Yes, cancel order", () => {
          o.status = -1; o.items.forEach(i => { const p = product(i.id); if (p) p.stock += i.qty; });
          save(); render(); toast("Order cancelled.");
        });
        break;
      }
      case "confirm-yes": { const fn = pendingConfirm; pendingConfirm = null; closeModal(); fn && fn(); break; }
      // admin
      case "add-product": productForm(null); break;
      case "edit-product": productForm(product(id)); break;
      case "delete-product": {
        const p = product(id);
        confirmBox("Remove this item?", `“${p.name}” will be permanently removed from the catalogue.`, "Remove item", () => {
          S.products = S.products.filter(x => x.id !== p.id);
          Object.values(S.carts).forEach(c => { const i = c.findIndex(x => x.id === p.id); if (i >= 0) c.splice(i, 1); });
          save(); render(); toast("🗑 Item removed.");
        });
        break;
      }
      case "save-price": {
        const p = product(id), v = +$("#price-" + id).value;
        if (!(v > 0)) { toast("❌ Enter a valid price."); break; }
        p.price = v; if (p.mrp < v) p.mrp = v;
        save(); render(); toast(`✅ Price of ${esc(p.name.split("(")[0].trim())} updated to ${money(v)}.`);
        break;
      }
      case "view-customer": customerModal(t.dataset.email); break;
    }
  });

  let pendingConfirm = null;
  function confirmBox(title, text, yes, fn) {
    pendingConfirm = fn;
    openModal(`<h2 id="modalTitle">${esc(title)}</h2><p class="sub">${esc(text)}</p>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="btn btn-ghost" data-action="close-modal">Keep it</button>
        <button class="btn btn-danger" data-action="confirm-yes" style="background:var(--danger);color:#fff">${esc(yes)}</button></div>`);
  }

  function writeReview(id) {
    const p = product(id);
    openModal(`
      <h2 id="modalTitle">Review this product</h2><p class="sub">${esc(p.name)}</p>
      <form id="reviewForm" data-id="${p.id}">
        <div class="field"><label>Your rating</label>
          <div class="star-input" id="starInput">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-label="${n} star">★</button>`).join("")}</div>
          <input type="hidden" name="rating" id="ratingVal" value="0"></div>
        <div class="field"><label for="rvTitle">Title</label><input id="rvTitle" name="title" maxlength="60" placeholder="Sum it up in a few words"></div>
        <div class="field"><label for="rvText">Review</label><textarea id="rvText" name="text" rows="4" placeholder="What did you like or dislike?"></textarea></div>
        <p class="err small" id="rvErr" style="color:var(--danger);min-height:1.2em"></p>
        <button class="btn btn-primary btn-block">Submit review</button>
      </form>`);
  }

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches(".filters input[data-href]")) go(t.dataset.href);
    else if (t.id === "sortSel") { const q = parseHash().q; q.sort = t.value; shopGo(q); }
    else if (t.matches("[data-action='qty-input']")) setQty(t.dataset.id, +t.value || 1);
    else if (t.name === "pay") $("#payDetail").innerHTML = payDetailHTML(t.value);
    else if (t.id === "fpCat") $("#fpSub").innerHTML = catById(t.value).subs.map(s => `<option>${s}</option>`).join("");
    else if (t.matches("[data-action='order-status']")) {
      const o = S.orders.find(x => x.id === t.dataset.oid);
      o.status = +t.value; save(); toast(`Order #${o.id} → ${o.status === -1 ? "Cancelled" : STATUSES[o.status]}`);
    }
  });

  document.addEventListener("submit", (e) => {
    const f = e.target;
    e.preventDefault();
    if (f.id === "authForm") handleAuth(f);
    else if (f.id === "checkoutForm") placeOrder(f);
    else if (f.id === "productForm") saveProduct(f);
    else if (f.id === "trackForm") go("#/track?id=" + encodeURIComponent(new FormData(f).get("id").trim()));
    else if (f.id === "reviewForm") {
      const d = Object.fromEntries(new FormData(f));
      if (+d.rating < 1) return ($("#rvErr").textContent = "Please select a star rating.");
      if (!d.title.trim() || d.text.trim().length < 10) return ($("#rvErr").textContent = "Please add a title and at least 10 characters of review.");
      product(f.dataset.id).reviews.unshift({ user: me().name, rating: +d.rating, title: d.title.trim(), text: d.text.trim(), date: iso(Date.now()) });
      save(); closeModal(); render(); toast("⭐ Thanks for your review!");
      $$(".tabs button").find(b => b.dataset.tab === "reviews")?.click();
    } else if (f.id === "searchForm") {
      const term = $("#searchInput").value.trim(), c = $("#searchCat").value;
      $("#suggest").hidden = true;
      const o = {}; if (term) o.q = term; if (c) o.cat = c;
      go("#/shop?" + new URLSearchParams(o).toString());
    }
  });

  // star input in review modal
  document.addEventListener("click", (e) => {
    const b = e.target.closest("#starInput button");
    if (!b) return;
    const n = +b.dataset.n;
    $("#ratingVal").value = n;
    $$("#starInput button").forEach(x => x.classList.toggle("on", +x.dataset.n <= n));
  });

  // live search suggestions
  $("#searchInput").addEventListener("input", (e) => {
    const term = e.target.value.trim().toLowerCase(), box = $("#suggest");
    if (term.length < 2) { box.hidden = true; return; }
    const m = S.products.filter(p => (p.name + " " + p.brand + " " + p.sub).toLowerCase().includes(term)).slice(0, 6);
    box.innerHTML = m.length ? m.map(p => `<li><a href="#/product/${p.id}"><span class="s-emoji">${p.emoji}</span><span>${esc(p.name)}<br><span class="muted small">${money(p.price)} · ${esc(p.sub)}</span></span></a></li>`).join("")
      : `<li><a href="#/shop?q=${encodeURIComponent(term)}"><span class="s-emoji">🔍</span><span>Search all for “${esc(term)}”</span></a></li>`;
    box.hidden = false;
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".search")) $("#suggest").hidden = true; });
  $("#suggest").addEventListener("click", () => { $("#suggest").hidden = true; $("#searchInput").value = ""; });

  // admin search
  document.addEventListener("keyup", (e) => {
    if (e.target.id === "adminSearch" && e.key === "Enter") go("#/admin?tab=products&s=" + encodeURIComponent(e.target.value));
  });

  // modal close
  $("#modalClose").addEventListener("click", closeModal);
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modal").hidden) closeModal(); });

  // leave site
  $("#leaveSiteLink").addEventListener("click", (e) => {
    e.preventDefault();
    const n = cartTotals().count;
    pendingConfirm = () => go("#/bye");
    openModal(`<h2 id="modalTitle">Leave TechSavvy?</h2>
      <p class="sub">${n ? `You have ${n} item${n > 1 ? "s" : ""} in your cart. Don't worry — we'll save them for you.` : "Thanks for stopping by!"}</p>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button class="btn btn-ghost" data-action="close-modal">Keep shopping</button>
        <button class="btn btn-primary" data-action="confirm-yes">Leave site</button></div>`);
  });

  // theme toggle
  const applyTheme = (t) => { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; };
  try { applyTheme(localStorage.getItem("ts_theme")); } catch (e) {}
  $("#themeToggle").addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;
    const next = dark ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("ts_theme", next); } catch (e) {}
  });

  // deal countdown (to midnight)
  function tickCountdown() {
    const el = $("#countdown");
    if (!el) return;
    const now = new Date(), end = new Date(now); end.setHours(24, 0, 0, 0);
    const s = Math.floor((end - now) / 1000);
    el.textContent = [s / 3600, (s % 3600) / 60, s % 60].map(x => String(Math.floor(x)).padStart(2, "0")).join(":");
  }
  setInterval(tickCountdown, 1000);

  render();
})();
