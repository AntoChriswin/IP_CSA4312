/* =========================================================
   StyleHub — single-page storefront + admin
   Routes: #/ · #/shop · #/product/:id · #/cart · #/checkout · #/orders · #/order/:id
           #/wishlist · #/login · #/account · #/admin · #/goodbye
   ========================================================= */
'use strict';

/* ---------------- utilities ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
const fmtDate = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtDT = t => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const uid = p => p + Date.now().toString(36).toUpperCase().slice(-5) + Math.floor(Math.random() * 90 + 10);

const LS = {
  get(k, d) { try { const v = localStorage.getItem('sh_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('sh_' + k, JSON.stringify(v)); } catch { /* storage unavailable */ } }
};

/* ---------------- state ---------------- */
const S = (() => {
  const fresh = LS.get('version') !== SEED_VERSION;
  if (fresh) {
    const products = buildSeedProducts();
    const st = { products, users: SEED_USERS, orders: buildSeedOrders(products), carts: {}, wish: {}, recent: [], session: null, coupon: null };
    Object.entries(st).forEach(([k, v]) => LS.set(k, v));
    LS.set('version', SEED_VERSION);
    return { ...st, theme: LS.get('theme', null) };
  }
  return {
    products: LS.get('products', []), users: LS.get('users', []), orders: LS.get('orders', []),
    carts: LS.get('carts', {}), wish: LS.get('wish', {}), recent: LS.get('recent', []),
    session: LS.get('session', null), coupon: LS.get('coupon', null), theme: LS.get('theme', null)
  };
})();
const save = (...keys) => keys.forEach(k => LS.set(k, S[k]));

const me = () => S.users.find(u => u.id === S.session) || null;
const isAdmin = () => me()?.role === 'admin';
const ck = () => S.session || 'guest';
const P = id => S.products.find(p => p.id === id);
const cartRaw = () => (S.carts[ck()] ||= []);
const cartItems = () => cartRaw().filter(i => P(i.pid));
const wish = () => (S.wish[ck()] ||= []).filter(id => P(id));
const stockOf = p => sum(Object.values(p.stock), x => +x || 0);
const offPct = p => p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
const subsOf = cat => {
  const base = (CATEGORIES.find(c => c.id === cat)?.subs) || [];
  const extra = S.products.filter(p => p.category === cat).map(p => p.sub);
  return [...new Set([...base, ...extra])];
};
function sortedCategories() {
  return CATEGORIES.map(c => {
    const items = S.products.filter(p => p.category === c.id);
    return { ...c, count: items.length, popularity: sum(items, p => p.sold), subs: subsOf(c.id) };
  }).sort((a, b) => b.popularity - a.popularity);
}

/* order status */
const STAGE_MS = 45000; // demo: an unmanaged order advances one stage every 45s
const stageOf = o => o.manual ? o.stage : Math.min(4, Math.floor((Date.now() - o.placedAt) / STAGE_MS));
function statusOf(o) {
  if (o.status === 'cancelled') return { label: 'Cancelled', tone: 'err' };
  if (o.status === 'return') return { label: o.returnType === 'exchange' ? 'Exchange Requested' : 'Return Requested', tone: 'warn' };
  const s = stageOf(o);
  return { label: ORDER_STAGES[s], tone: s === 4 ? 'ok' : 'info' };
}

/* flash sale ends at midnight */
function flashEnds() { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); }
function countdownParts() {
  let s = Math.max(0, Math.floor((flashEnds() - Date.now()) / 1000));
  const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
  return [h, m, s].map(v => String(v).padStart(2, '0'));
}

/* ---------------- UI primitives ---------------- */
function toast(msg, type = 'ok', action) {
  const t = document.createElement('div');
  t.className = 'toast toast-' + type;
  t.setAttribute('role', type === 'err' ? 'alert' : 'status');
  t.innerHTML = `<span class="toast-ic">${type === 'err' ? ICONS.info : type === 'info' ? ICONS.info : ICONS.check}</span><span>${msg}</span>${action ? `<a href="${action.href}" class="toast-act">${action.label}</a>` : ''}`;
  $('#toasts').appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 3200);
}

let lastFocus = null, confirmCb = null;
function openModal(html, cls = '') {
  lastFocus = document.activeElement;
  $('#modalRoot').innerHTML = `<div class="modal-backdrop" data-act="close-modal"></div>
    <div class="modal ${cls}" role="dialog" aria-modal="true">
      <button class="icon-btn modal-x" data-act="close-modal" aria-label="Close">${ICONS.close}</button>${html}</div>`;
  $('#modalRoot').classList.add('open');
  document.body.classList.add('no-scroll');
  setTimeout(() => ($('.modal [autofocus]') || $('.modal input, .modal button:not(.modal-x)') || $('.modal'))?.focus(), 30);
}
function closeModal() {
  $('#modalRoot').classList.remove('open'); $('#modalRoot').innerHTML = '';
  if (!$('.drawer.open')) document.body.classList.remove('no-scroll');
  lastFocus?.focus?.();
}
function confirmDialog(title, msg, okLabel, onOk, danger = true) {
  confirmCb = onOk;
  openModal(`<div class="confirm"><h3>${title}</h3><p>${msg}</p>
    <div class="row-end"><button class="btn btn-ghost" data-act="close-modal">Cancel</button>
    <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-act="confirm-ok" autofocus>${okLabel}</button></div></div>`, 'modal-sm');
}

function openDrawer(id) {
  $$('.drawer.open').forEach(d => d.classList.remove('open'));
  const d = $('#' + id); d.classList.add('open'); d.setAttribute('aria-hidden', 'false');
  $('#scrim').hidden = false; requestAnimationFrame(() => $('#scrim').classList.add('show'));
  document.body.classList.add('no-scroll');
  if (id === 'cartDrawer') renderCartDrawer();
  setTimeout(() => d.querySelector('button, a')?.focus(), 50);
}
function closeDrawers() {
  $$('.drawer.open').forEach(d => { d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); });
  $('#scrim').classList.remove('show'); setTimeout(() => { $('#scrim').hidden = true; }, 250);
  if (!$('#modalRoot.open')) document.body.classList.remove('no-scroll');
  $('.shop-filters.open')?.classList.remove('open');
}

function fieldErr(input, msg) {
  const wrap = input.closest('.field') || input.parentElement;
  wrap.classList.toggle('invalid', !!msg);
  let e = wrap.querySelector('.err');
  if (msg) { if (!e) { e = document.createElement('small'); e.className = 'err'; wrap.appendChild(e); } e.textContent = msg; input.setAttribute('aria-invalid', 'true'); }
  else { e?.remove(); input.removeAttribute('aria-invalid'); }
  return !msg;
}

/* ---------------- reusable markup ---------------- */
const stars = (r, size = '') => `<span class="stars ${size}" role="img" aria-label="${(+r).toFixed(1)} out of 5"><span class="stars-fg" style="width:${Math.max(0, Math.min(100, r / 5 * 100))}%">★★★★★</span>★★★★★</span>`;
const priceHTML = (p, big) => `<div class="price${big ? ' price-lg' : ''}"><b>${money(p.price)}</b>${p.mrp > p.price ? `<s>${money(p.mrp)}</s><span class="off">${offPct(p)}% off</span>` : ''}</div>`;
const crumbs = list => `<nav class="crumbs" aria-label="Breadcrumb">${list.map((c, i) => i < list.length - 1 ? `<a href="${c[1]}">${esc(c[0])}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(c[0])}</span>`).join('')}</nav>`;
const empty = (art, title, text, cta) => `<div class="empty"><div class="empty-art">${productArt(art, '#cdb991', { noBg: true })}</div><h2>${title}</h2><p>${text}</p>${cta || ''}</div>`;

function card(p) {
  const total = stockOf(p), off = offPct(p), w = wish().includes(p.id);
  return `<article class="pcard${total ? '' : ' is-oos'}"><div class="pcard-visual">
    <a class="pcard-media" href="#/product/${p.id}" aria-label="${esc(p.name)}">${productArt(p.art, p.colors[0][1], { label: p.name })}
      <span class="pcard-tags">${p.flash ? `<span class="tag tag-flash">${ICONS.bolt}Flash</span>` : ''}${off >= 25 ? `<span class="tag tag-off">−${off}%</span>` : ''}</span>
      ${!total ? '<span class="pcard-stock oos">Out of stock</span>' : total <= 6 ? `<span class="pcard-stock">Only ${total} left</span>` : ''}
    </a>
    <button class="pcard-wish${w ? ' on' : ''}" data-act="wish" data-id="${p.id}" aria-pressed="${w}" aria-label="${w ? 'Remove from' : 'Save to'} wishlist">${w ? ICONS.heartFill : ICONS.heart}</button>
    ${total ? `<button class="pcard-quick" data-act="quick-add" data-id="${p.id}">${ICONS.plus}<span>Quick add</span></button>` : ''}
    </div><div class="pcard-body">
      <div class="pcard-top"><span class="pcard-brand">${esc(p.brand)}</span><span class="pcard-rate">${p.rating ? ICONS.star + p.rating.toFixed(1) : 'New'}</span></div>
      <a class="pcard-name" href="#/product/${p.id}">${esc(p.name)}</a>
      ${priceHTML(p)}
      <div class="swatches-mini" aria-label="${p.colors.length} colours">${p.colors.map(c => `<i style="background:${c[1]}" title="${esc(c[0])}"></i>`).join('')}</div>
    </div>
  </article>`;
}
const grid = (list, cls = '') => `<div class="pgrid ${cls}">${list.map(card).join('')}</div>`;
const rail = list => `<div class="rail" tabindex="0">${list.map(card).join('')}</div>`;
const sectionHead = (eyebrow, title, link) => `<div class="sec-head"><div><span class="eyebrow">${eyebrow}</span><h2>${title}</h2></div>${link ? `<a class="link-arrow" href="${link[1]}">${link[0]} ${ICONS.arrowR}</a>` : ''}</div>`;

/* personalised recommendations */
function recommendations(n = 8, excludeId) {
  const signals = [];
  wish().forEach(id => signals.push([P(id), 3]));
  cartItems().forEach(i => signals.push([P(i.pid), 3]));
  S.recent.forEach(id => P(id) && signals.push([P(id), 2]));
  if (me()) S.orders.filter(o => o.userId === me().id).forEach(o => o.items.forEach(i => P(i.pid) && signals.push([P(i.pid), 2])));
  const owned = new Set([...wish(), ...cartItems().map(i => i.pid), excludeId]);
  if (!signals.length) return { personal: false, list: S.products.filter(p => p.id !== excludeId && stockOf(p)).sort((a, b) => b.sold - a.sold).slice(0, n) };
  const scored = S.products.filter(p => !owned.has(p.id) && stockOf(p)).map(p => {
    let s = 0;
    signals.forEach(([q, w]) => { if (q.sub === p.sub) s += 3 * w; if (q.category === p.category) s += 2 * w; if (q.occasion === p.occasion) s += w; if (q.brand === p.brand) s += w; });
    return [p, s + p.rating];
  }).sort((a, b) => b[1] - a[1]);
  return { personal: true, list: scored.slice(0, n).map(x => x[0]) };
}

/* ---------------- header / chrome ---------------- */
function initIcons() {
  $('#menuBtn').innerHTML = ICONS.menu;
  $('#searchIc').innerHTML = ICONS.search;
  $('#mSearchBtn').innerHTML = ICONS.search;
  $('#footLock').innerHTML = ICONS.lock;
  $('#wishBtn').insertAdjacentHTML('afterbegin', ICONS.heart);
  $('#cartBtn').insertAdjacentHTML('afterbegin', ICONS.bag);
  $('#accountBtn').innerHTML = ICONS.user;
  $$('[data-close-drawer]').forEach(b => b.innerHTML = ICONS.close);
}
function renderChrome() {
  const cats = sortedCategories();
  $('#mainNav').innerHTML = cats.map(c => `
    <div class="nav-item">
      <a href="#/shop?cat=${encodeURIComponent(c.id)}" class="nav-link" data-cat="${c.id}">${c.id}</a>
      <div class="mega" role="menu">
        <div class="container mega-inner">
          <div><h5>${c.id} categories</h5><ul>${c.subs.map(s => `<li><a href="#/shop?cat=${encodeURIComponent(c.id)}&sub=${encodeURIComponent(s)}">${esc(s)}</a></li>`).join('')}<li><a class="strong" href="#/shop?cat=${encodeURIComponent(c.id)}">View all ${c.id} →</a></li></ul></div>
          <div><h5>Shop by occasion</h5><ul>${OCCASIONS.map(o => `<li><a href="#/shop?cat=${encodeURIComponent(c.id)}&occ=${o.id}">${o.id}</a></li>`).join('')}</ul></div>
          <a class="mega-feature" href="#/shop?cat=${encodeURIComponent(c.id)}&sort=new">${productArt(c.art, c.tint)}<span><b>New in ${c.id}</b>Fresh arrivals this week</span></a>
        </div>
      </div>
    </div>`).join('') + `<div class="nav-item"><a href="#/shop?flash=1" class="nav-link nav-sale">${ICONS.bolt}Flash Sale</a></div>`;

  $('#navDrawerBody').innerHTML = `<nav class="m-nav">
    <a href="#/" class="m-link">${ICONS.home} Home</a>
    <a href="#/shop?flash=1" class="m-link accent">${ICONS.bolt} Flash Sale</a>
    ${cats.map(c => `<details><summary>${c.id}<span>${c.count}</span></summary>
      <a href="#/shop?cat=${encodeURIComponent(c.id)}">All ${c.id}</a>
      ${c.subs.map(s => `<a href="#/shop?cat=${encodeURIComponent(c.id)}&sub=${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}</details>`).join('')}
    <hr><a href="#/orders" class="m-link">${ICONS.box} Orders</a><a href="#/wishlist" class="m-link">${ICONS.heart} Wishlist</a><a href="#/account" class="m-link">${ICONS.user} Account</a>
  </nav>`;
  $('#footerShop').innerHTML = cats.map(c => `<li><a href="#/shop?cat=${encodeURIComponent(c.id)}">${c.id}</a></li>`).join('') + '<li><a href="#/shop?flash=1">Flash Sale</a></li>';
  updateHeader();
}

function updateHeader() {
  const cc = sum(cartItems(), i => i.qty), wc = wish().length;
  const cb = $('#cartCount'), wb = $('#wishCount');
  cb.textContent = cc; cb.hidden = !cc; wb.textContent = wc; wb.hidden = !wc;
  $('#themeBtn').innerHTML = document.documentElement.dataset.theme === 'dark' ? ICONS.sun : ICONS.moon;
  const u = me();
  $('#accountBtn').classList.toggle('signed', !!u);
  $('#accountBtn').innerHTML = u ? `<span class="avatar">${esc(u.name[0])}</span>` : ICONS.user;
  $('#accountMenu').innerHTML = u ? `
      <div class="dd-head"><span class="avatar lg">${esc(u.name[0])}</span><div><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div></div>
      ${u.role === 'admin' ? `<a href="#/admin">${ICONS.grid} Admin dashboard</a>` : ''}
      <a href="#/account">${ICONS.user} My account</a>
      <a href="#/orders">${ICONS.box} Orders &amp; tracking</a>
      <a href="#/wishlist">${ICONS.heart} Wishlist</a>
      <hr><button data-act="logout">${ICONS.logout} Sign out</button>
      <a href="#/goodbye">${ICONS.door} Leave site</a>` : `
      <div class="dd-guest"><b>Welcome to StyleHub</b><small>Sign in for orders, wishlist &amp; personalised picks.</small>
      <a class="btn btn-primary btn-block" href="#/login">Sign in</a><a class="btn btn-ghost btn-block" href="#/login?tab=register">Create account</a></div>
      <hr><a href="#/orders">${ICONS.box} Track an order</a><a href="#/goodbye">${ICONS.door} Leave site</a>`;
  $$('.nav-link').forEach(a => a.classList.toggle('active', !!a.dataset.cat && route.q?.get('cat') === a.dataset.cat && route.name === 'shop'));
}

/* ---------------- search with suggestions ---------------- */
function matchProducts(q) {
  const terms = q.toLowerCase().replace(/[^\w\s-]/g, ' ').split(/\s+/).filter(Boolean);
  if (!terms.length) return S.products.slice();
  return S.products.filter(p => {
    const words = [p.name, p.brand, p.category, p.sub, p.occasion, p.art, p.colors.map(c => c[0]).join(' '), p.sub.replace(/-/g, '')]
      .join(' ').toLowerCase().split(/[\s-]+/);
    return terms.every(t => words.some(w => w.startsWith(t) || (t.length > 3 && t.startsWith(w) && w.length > 3)));
  });
}
let sugIdx = -1;
function renderSuggest() {
  const q = $('#searchInput').value.trim(), box = $('#searchSuggest');
  if (!q) {
    const recent = S.recent.map(P).filter(Boolean).slice(0, 3);
    box.innerHTML = `<div class="sug-label">Trending searches</div><div class="sug-chips">${['Sneakers', 'Dresses', 'Blazer', 'Watch', 'Kurta', 'Jeans'].map(t => `<a href="#/shop?q=${t}" class="chip">${t}</a>`).join('')}</div>
      ${recent.length ? `<div class="sug-label">Recently viewed</div>${recent.map(sugRow).join('')}` : ''}`;
  } else {
    const hits = matchProducts(q);
    const cats = sortedCategories().flatMap(c => c.subs.map(s => [c.id, s])).filter(([c, s]) => (s + ' ' + c).toLowerCase().includes(q.toLowerCase())).slice(0, 3);
    box.innerHTML = (cats.length ? `<div class="sug-label">Categories</div>${cats.map(([c, s]) => `<a class="sug-row sug-cat" role="option" href="#/shop?cat=${encodeURIComponent(c)}&sub=${encodeURIComponent(s)}">${ICONS.tag}<span>${esc(s)} <small>in ${c}</small></span></a>`).join('')}` : '') +
      (hits.length ? `<div class="sug-label">Products</div>${hits.slice(0, 5).map(sugRow).join('')}<a class="sug-all" role="option" href="#/shop?q=${encodeURIComponent(q)}">See all ${hits.length} results for “${esc(q)}” ${ICONS.arrowR}</a>`
        : `<div class="sug-none">No products match “${esc(q)}”. Try “dress” or “sneakers”.</div>`);
  }
  box.hidden = false; sugIdx = -1;
  $('#searchInput').setAttribute('aria-expanded', 'true');
}
const sugRow = p => `<a class="sug-row" role="option" href="#/product/${p.id}"><span class="sug-thumb">${productArt(p.art, p.colors[0][1])}</span><span><b>${esc(p.name)}</b><small>${esc(p.brand)} · ${esc(p.sub)}</small></span><em>${money(p.price)}</em></a>`;
function hideSuggest() { $('#searchSuggest').hidden = true; $('#searchInput').setAttribute('aria-expanded', 'false'); }

/* ---------------- cart operations ---------------- */
function addToCart(pid, size, color = 0, qty = 1, silent) {
  const p = P(pid);
  if (!p) return false;
  if (!size) { toast('Please select a size first', 'err'); return false; }
  const avail = +p.stock[size] || 0;
  const key = `${pid}|${size}|${color}`;
  const c = cartRaw(); const ex = c.find(i => i.key === key);
  const want = (ex ? ex.qty : 0) + qty;
  if (avail <= 0) { toast(`Size ${size} is out of stock`, 'err'); return false; }
  if (want > avail) { toast(`Only ${avail} left in size ${size}`, 'err'); return false; }
  if (ex) ex.qty = want; else c.push({ key, pid, size, color, qty });
  save('carts'); refreshCartViews();
  if (!silent) { toast(`Added to bag · ${esc(p.name)}`, 'ok', { href: '#/cart', label: 'View bag' }); openDrawer('cartDrawer'); }
  return true;
}
function setQty(key, d) {
  const it = cartRaw().find(i => i.key === key); if (!it) return;
  const p = P(it.pid), max = +p.stock[it.size] || 0, n = it.qty + d;
  if (n < 1) return removeItem(key);
  if (n > max) return toast(`Only ${max} available in size ${it.size}`, 'err');
  it.qty = n; save('carts'); refreshCartViews();
}
function changeSize(key, size) {
  const c = cartRaw(), it = c.find(i => i.key === key); if (!it) return;
  const p = P(it.pid), avail = +p.stock[size] || 0;
  const nk = `${it.pid}|${size}|${it.color}`, other = c.find(i => i.key === nk);
  if (other) { other.qty = Math.min(avail, other.qty + it.qty); c.splice(c.indexOf(it), 1); }
  else { it.size = size; it.key = nk; it.qty = Math.min(it.qty, avail); }
  save('carts'); refreshCartViews(); toast(`Size updated to ${size}`);
}
function removeItem(key, quiet) {
  const c = cartRaw(), i = c.findIndex(x => x.key === key); if (i < 0) return;
  const [it] = c.splice(i, 1); save('carts'); refreshCartViews();
  if (!quiet) toast(`Removed ${esc(P(it.pid)?.name || 'item')} from bag`, 'info');
}
function toggleWish(pid) {
  const list = (S.wish[ck()] ||= []), i = list.indexOf(pid);
  if (i >= 0) { list.splice(i, 1); toast('Removed from wishlist', 'info'); }
  else { list.push(pid); toast('Saved to wishlist', 'ok', { href: '#/wishlist', label: 'View' }); }
  save('wish'); updateHeader();
  $$(`.pcard-wish[data-id="${pid}"]`).forEach(b => { const on = i < 0; b.classList.toggle('on', on); b.innerHTML = on ? ICONS.heartFill : ICONS.heart; b.setAttribute('aria-pressed', on); });
  if (route.name === 'wishlist' || route.name === 'product') render(true);
}
function refreshCartViews() {
  updateHeader();
  if ($('#cartDrawer.open')) renderCartDrawer();
  if (route.name === 'cart' || route.name === 'checkout') render(true);
}

function totals(items = cartItems()) {
  const subtotal = sum(items, i => P(i.pid).price * i.qty);
  const mrp = sum(items, i => P(i.pid).mrp * i.qty);
  let discount = 0, couponMsg = '';
  const c = S.coupon && COUPONS[S.coupon];
  if (c) {
    if (c.min && subtotal < c.min) couponMsg = `Add ${money(c.min - subtotal)} more to use ${S.coupon}`;
    else discount = c.type === 'pct' ? Math.round(subtotal * c.value / 100) : Math.min(c.value, subtotal);
  }
  const shipping = !items.length || subtotal - discount >= 999 ? 0 : 79;
  const express = checkout.express ? 149 : 0;
  return { count: sum(items, i => i.qty), subtotal, mrp, discount, couponMsg, shipping, express,
    total: subtotal - discount + shipping + express, savings: mrp - subtotal + discount };
}

function renderCartDrawer() {
  const items = cartItems(), t = totals(items);
  $('#cartDrawerBody').innerHTML = items.length ? `
    ${shipProgress(t)}
    <ul class="mini-list">${items.map(i => { const p = P(i.pid), col = p.colors[i.color] || p.colors[0]; return `
      <li class="mini-item">
        <a href="#/product/${p.id}" class="mini-thumb">${productArt(p.art, col[1])}</a>
        <div class="mini-info"><a href="#/product/${p.id}"><b>${esc(p.name)}</b></a><small>${esc(col[0])} · ${esc(i.size)}</small>
          <div class="mini-row">${stepper(i)}<b>${money(p.price * i.qty)}</b></div></div>
        <button class="icon-btn sm" data-act="cart-remove" data-key="${i.key}" aria-label="Remove ${esc(p.name)}">${ICONS.trash}</button>
      </li>`; }).join('')}</ul>`
    : `<div class="drawer-empty">${ICONS.bag}<h4>Your bag is empty</h4><p>Looks like you haven't added anything yet.</p><a href="#/shop" class="btn btn-primary">Start shopping</a></div>`;
  $('#cartDrawerFoot').innerHTML = items.length ? `
    <div class="sum-line"><span>Subtotal (${t.count} item${t.count > 1 ? 's' : ''})</span><b>${money(t.subtotal)}</b></div>
    <small class="muted">Shipping &amp; coupons calculated at checkout</small>
    <div class="drawer-btns"><a href="#/cart" class="btn btn-ghost">View bag</a><a href="#/checkout" class="btn btn-primary">Checkout ${ICONS.lock}</a></div>` : '';
}
const stepper = i => `<div class="stepper" role="group" aria-label="Quantity"><button data-act="cart-qty" data-key="${i.key}" data-d="-1" aria-label="Decrease quantity">${ICONS.minus}</button><span aria-live="polite">${i.qty}</span><button data-act="cart-qty" data-key="${i.key}" data-d="1" aria-label="Increase quantity">${ICONS.plus}</button></div>`;
function shipProgress(t) {
  const left = 999 - (t.subtotal - t.discount);
  const pct = Math.min(100, (t.subtotal - t.discount) / 999 * 100);
  return `<div class="ship-bar"><p>${left > 0 ? `You're <b>${money(left)}</b> away from <b>free shipping</b>` : `${ICONS.truck} You've unlocked <b>free shipping!</b>`}</p><div class="bar"><span style="width:${pct}%"></span></div></div>`;
}

/* ---------------- quick add modal ---------------- */
function quickAdd(pid) {
  const p = P(pid); if (!p) return;
  qa = { pid, color: 0, size: p.sizes.length === 1 && p.stock[p.sizes[0]] > 0 ? p.sizes[0] : null };
  drawQuick();
}
let qa = {};
function drawQuick() {
  const p = P(qa.pid), col = p.colors[qa.color];
  openModal(`<div class="quick">
    <div class="quick-art">${productArt(p.art, col[1], { label: p.name })}</div>
    <div class="quick-info">
      <span class="eyebrow">${esc(p.brand)}</span><h3>${esc(p.name)}</h3>${priceHTML(p)}
      <div class="opt-label">Colour: <b>${esc(col[0])}</b></div>
      <div class="swatches">${p.colors.map((c, i) => `<button class="swatch${i === qa.color ? ' on' : ''}" style="--sw:${c[1]}" data-act="qa-color" data-i="${i}" aria-label="${esc(c[0])}" aria-pressed="${i === qa.color}"></button>`).join('')}</div>
      <div class="opt-label">Size: <b>${qa.size || 'Select'}</b><button class="linkish" data-act="modal" data-modal="sizeguide">${ICONS.ruler} Size guide</button></div>
      ${sizeButtons(p, qa.size, 'qa-size')}
      <button class="btn btn-primary btn-block" data-act="qa-add" ${qa.size ? '' : 'disabled'}>${ICONS.bag} ${qa.size ? 'Add to bag' : 'Select a size'}</button>
      <a class="link-arrow" href="#/product/${p.id}" data-act="close-modal-nav">View full details ${ICONS.arrowR}</a>
    </div></div>`, 'modal-lg');
}
function sizeButtons(p, sel, act) {
  return `<div class="sizes" role="radiogroup" aria-label="Size">${p.sizes.map(s => {
    const n = +p.stock[s] || 0;
    return `<button class="size${s === sel ? ' on' : ''}${n === 0 ? ' oos' : ''}" role="radio" aria-checked="${s === sel}" data-act="${act}" data-size="${esc(s)}" ${n === 0 ? 'disabled aria-disabled="true" title="Out of stock"' : ''}>${esc(s)}${n > 0 && n <= 3 ? `<i>${n} left</i>` : ''}</button>`;
  }).join('')}</div>`;
}

/* ---------------- info modals ---------------- */
const INFO = {
  sizeguide: () => `<h3>Size guide</h3><p class="muted">Measurements are body measurements in centimetres. Between sizes? We recommend sizing up.</p>
    <div class="tabs" role="tablist">${['Women', 'Men', 'Kids', 'Footwear'].map((t, i) => `<button role="tab" class="tab${i === 0 ? ' on' : ''}" data-act="sg-tab" data-t="${t}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
    <div id="sgBody">${sizeTable('Women')}</div>
    <div class="tip">${ICONS.info}<span><b>How to measure:</b> Chest — around the fullest part. Waist — around the natural waistline. Hips — around the fullest part of your hips.</span></div>`,
  returns: () => `<h3>Returns &amp; exchanges</h3>
    <ol class="steps-list"><li><b>Request within 30 days</b><span>Go to Orders → select a delivered order → Return / Exchange.</span></li>
    <li><b>Free doorstep pickup</b><span>We'll collect the item within 48 hours. Keep tags intact.</span></li>
    <li><b>Refund or replacement</b><span>Refunds reach your original payment method in 5–7 days. Exchanges ship as soon as pickup is done.</span></li></ol>
    <p class="muted">Innerwear, cosmetics and customised items are non-returnable.</p>`,
  shipping: () => `<h3>Shipping information</h3><table class="tbl"><thead><tr><th>Method</th><th>Time</th><th>Cost</th></tr></thead><tbody>
    <tr><td>Standard</td><td>3–5 business days</td><td>Free above ₹999, else ₹79</td></tr><tr><td>Express</td><td>1–2 business days</td><td>₹149</td></tr></tbody></table>
    <p class="muted">Every order gets live tracking under Orders. Cash on Delivery is available on all pincodes we serve.</p>`
};
function sizeTable(t) {
  const T = {
    Women: [['Size', 'Bust', 'Waist', 'Hips'], ['XS', '78–82', '60–64', '86–90'], ['S', '82–86', '64–68', '90–94'], ['M', '86–92', '68–74', '94–100'], ['L', '92–98', '74–80', '100–106'], ['XL', '98–104', '80–86', '106–112']],
    Men: [['Size', 'Chest', 'Waist', 'Neck'], ['S', '88–94', '74–80', '37'], ['M', '94–100', '80–86', '39'], ['L', '100–106', '86–92', '41'], ['XL', '106–112', '92–98', '43'], ['XXL', '112–118', '98–104', '45']],
    Kids: [['Age', 'Height', 'Chest', 'Waist'], ['2-3Y', '92–98', '52–54', '50–51'], ['4-5Y', '104–110', '56–58', '52–53'], ['6-7Y', '116–122', '60–62', '54–55'], ['8-9Y', '128–134', '64–67', '56–58']],
    Footwear: [['UK', 'US', 'EU', 'Foot length (cm)'], ['5', '6', '38', '23.8'], ['6', '7', '39', '24.6'], ['7', '8', '40.5', '25.4'], ['8', '9', '42', '26.2'], ['9', '10', '43', '27.1'], ['10', '11', '44.5', '27.9']]
  }[t];
  return `<table class="tbl"><thead><tr>${T[0].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${T.slice(1).map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
}

/* ================= ROUTER ================= */
const route = { name: 'home', id: null, q: new URLSearchParams() };
function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  return { name: parts[0] || 'home', id: parts[1] ? decodeURIComponent(parts[1]) : null, q: new URLSearchParams(qs || '') };
}
const VIEWS = {};
function render(keepScroll) {
  Object.assign(route, parseHash());
  const y = window.scrollY;
  closeDrawers(); hideSuggest();
  if (!keepScroll && $('#modalRoot.open')) closeModal();
  document.body.classList.toggle('bare', route.name === 'goodbye');
  const view = VIEWS[route.name] || VIEWS.notfound;
  const html = view();
  if (html == null) return; // view redirected
  $('#main').innerHTML = `<div class="view view-${route.name}">${html}</div>`;
  view.after?.();
  updateHeader();
  if (keepScroll) window.scrollTo(0, y);
  else { window.scrollTo(0, 0); $('#main').focus({ preventScroll: true }); }
  document.title = (view.title ? (typeof view.title === 'function' ? view.title() : view.title) + ' · ' : '') + 'StyleHub — Fashion, Delivered';
}
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
function requireLogin(next, msg) {
  if (me()) return true;
  toast(msg || 'Please sign in to continue', 'info');
  location.replace('#/login?next=' + encodeURIComponent(next));
  return false;
}

/* ---------------- HOME ---------------- */
VIEWS.home = () => {
  const cats = sortedCategories();
  const flash = S.products.filter(p => p.flash);
  const rec = recommendations(8);
  const newest = S.products.slice().sort((a, b) => b.createdAt - a.createdAt).slice(0, 8);
  const [h, m, s] = countdownParts();
  return `
  <section class="hero">
    <div class="container hero-grid">
      <div class="hero-copy">
        <span class="eyebrow">Autumn / Winter ’26 collection</span>
        <h1>Dress the season,<br><em>your way.</em></h1>
        <p>Considered clothing, footwear and accessories for women, men and kids — with free returns, secure checkout and delivery in days.</p>
        <div class="hero-ctas">
          <a href="#/shop?cat=Women" class="btn btn-primary btn-lg">Shop Women</a>
          <a href="#/shop?cat=Men" class="btn btn-ghost btn-lg">Shop Men</a>
          <a href="#/shop?cat=Kids" class="btn btn-text btn-lg">Kids ${ICONS.arrowR}</a>
        </div>
        <ul class="hero-points"><li>${ICONS.truck}Free delivery over ₹999</li><li>${ICONS.refresh}30-day returns</li><li>${ICONS.shield}Secure payments</li></ul>
      </div>
      <div class="hero-art" aria-hidden="true">
        <a href="#/product/P1001" class="ha ha1">${productArt('dress', '#c97b63')}<span>Linen Wrap Dress<b>${money(2499)}</b></span></a>
        <a href="#/product/P1015" class="ha ha2">${productArt('blazer', '#3a3f4b')}<span>Wool Blazer<b>${money(6499)}</b></span></a>
        <a href="#/product/P1023" class="ha ha3">${productArt('sneaker', '#e9e6df')}<span>Cloud Runner<b>${money(3499)}</b></span></a>
        <div class="ha-stamp"><b>−40%</b><span>Flash<br>sale</span></div>
      </div>
    </div>
  </section>

  <section class="container section">
    ${sectionHead('Browse', 'Shop by category', ['All products', '#/shop'])}
    <p class="sec-note">${ICONS.sparkle} Sorted by popularity — our best-selling categories come first.</p>
    <div class="cat-grid">${cats.map((c, i) => `
      <article class="cat-card">
        <a href="#/shop?cat=${encodeURIComponent(c.id)}" class="cat-media" aria-label="Shop ${c.id}">
          ${productArt(c.art, c.tint)}
          ${i === 0 ? '<span class="rank">#1 Most popular</span>' : i < 3 ? `<span class="rank soft">#${i + 1} Trending</span>` : ''}
        </a>
        <div class="cat-body">
          <div class="cat-title"><h3><a href="#/shop?cat=${encodeURIComponent(c.id)}">${c.id}</a></h3><span>${c.count} styles</span></div>
          <p>${c.blurb}</p>
          <ul class="chips" aria-label="${c.id} subcategories">${c.subs.map(s => `<li><a class="chip" href="#/shop?cat=${encodeURIComponent(c.id)}&sub=${encodeURIComponent(s)}">${esc(s)}</a></li>`).join('')}</ul>
        </div>
      </article>`).join('')}
    </div>
  </section>

  <section class="flash-sec">
    <div class="container">
      <div class="flash-head">
        <div><span class="eyebrow light">${ICONS.bolt} Today only</span><h2>Flash Sale</h2><p>Up to 40% off hand-picked styles. Ends at midnight.</p></div>
        <div class="countdown" aria-label="Time left in flash sale"><div><b data-cd="0">${h}</b><span>hrs</span></div><i>:</i><div><b data-cd="1">${m}</b><span>min</span></div><i>:</i><div><b data-cd="2">${s}</b><span>sec</span></div></div>
        <a href="#/shop?flash=1" class="btn btn-light">Shop the sale ${ICONS.arrowR}</a>
      </div>
      ${rail(flash)}
    </div>
  </section>

  <section class="container section">
    ${sectionHead('Occasion', 'Dress for every moment')}
    <div class="occ-grid">${OCCASIONS.map(o => `
      <a href="#/shop?occ=${o.id}" class="occ-card" style="--tint:${o.tint}">
        <div class="occ-art">${productArt(o.art, o.tint, { noBg: true })}</div>
        <div><h3>${o.id} wear</h3><p>${o.blurb}</p><span class="link-arrow">Explore ${S.products.filter(p => p.occasion === o.id).length} styles ${ICONS.arrowR}</span></div>
      </a>`).join('')}
    </div>
  </section>

  <section class="container section">
    ${sectionHead(rec.personal ? 'Just for you' : 'Bestsellers', rec.personal ? 'Recommended for you' : 'Trending right now', ['See more', '#/shop?sort=popular'])}
    ${rec.personal ? `<p class="sec-note">${ICONS.sparkle} Personalised from your wishlist, bag and browsing.</p>` : ''}
    ${grid(rec.list)}
  </section>

  <section class="container section">
    <div class="promo">
      <div class="promo-copy"><span class="eyebrow light">Seasonal edit</span><h2>Layers for the cold snap</h2><p>Puffers, wool coats and Chelsea boots built for winter — now with an extra 10% off using code <b>STYLE10</b>.</p><a href="#/shop?occ=Seasonal" class="btn btn-light">Shop seasonal</a></div>
      <div class="promo-art">${productArt('coat', '#a8835f', { noBg: true })}${productArt('boot', '#6b4a33', { noBg: true })}</div>
    </div>
  </section>

  <section class="container section">
    ${sectionHead('Just landed', 'New arrivals', ['Shop new', '#/shop?sort=new'])}
    ${rail(newest)}
  </section>

  <section class="container section">
    <div class="newsletter">
      <div><h2>Get 10% off your first order</h2><p>Style notes, early access to flash sales and members-only drops. No spam, ever.</p></div>
      <form id="newsForm" class="news-form" novalidate><div class="field"><label class="sr-only" for="newsEmail">Email address</label><input id="newsEmail" type="email" placeholder="you@example.com" required></div><button class="btn btn-primary">Subscribe</button></form>
    </div>
  </section>`;
};

/* ---------------- SHOP / SEARCH ---------------- */
function readFilters(q) {
  const list = k => (q.get(k) || '').split(',').filter(Boolean);
  return { q: q.get('q') || '', cat: q.get('cat') || '', sub: list('sub'), occ: list('occ'), size: list('size'),
    min: q.get('min') || '', max: q.get('max') || '', rating: q.get('rating') || '', stock: q.get('stock') === '1',
    flash: q.get('flash') === '1', sort: q.get('sort') || 'popular' };
}
function applyFilterList(f) {
  let list = f.q ? matchProducts(f.q) : S.products.slice();
  if (f.cat) list = list.filter(p => p.category === f.cat);
  if (f.sub.length) list = list.filter(p => f.sub.includes(p.sub));
  if (f.occ.length) list = list.filter(p => f.occ.includes(p.occasion));
  if (f.min) list = list.filter(p => p.price >= +f.min);
  if (f.max) list = list.filter(p => p.price <= +f.max);
  if (f.size.length) list = list.filter(p => f.size.some(s => (+p.stock[s] || 0) > 0));
  if (f.rating) list = list.filter(p => p.rating >= +f.rating);
  if (f.stock) list = list.filter(p => stockOf(p) > 0);
  if (f.flash) list = list.filter(p => p.flash);
  const sorters = {
    popular: (a, b) => b.sold - a.sold, new: (a, b) => b.createdAt - a.createdAt, 'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price, rating: (a, b) => b.rating - a.rating, discount: (a, b) => offPct(b) - offPct(a)
  };
  return list.sort(sorters[f.sort] || sorters.popular);
}
let filtersOpen = false;
VIEWS.shop = () => {
  const f = readFilters(route.q);
  const list = applyFilterList(f);
  const cats = sortedCategories();
  const scope = f.q ? matchProducts(f.q) : S.products;
  const scoped = f.cat ? scope.filter(p => p.category === f.cat) : scope;
  const allSizes = [...new Set(scoped.flatMap(p => p.sizes))];
  const title = f.q ? `Results for “${esc(f.q)}”` : f.flash ? 'Flash Sale' : f.sub.length === 1 ? esc(f.sub[0]) : f.cat || (f.occ.length === 1 ? f.occ[0] + ' wear' : 'All products');
  const chips = [
    ...(f.q ? [['q', '', `“${f.q}”`]] : []), ...(f.cat ? [['cat', '', f.cat]] : []),
    ...f.sub.map(s => ['sub', s, s]), ...f.occ.map(s => ['occ', s, s]), ...f.size.map(s => ['size', s, 'Size ' + s]),
    ...(f.min || f.max ? [['price', '', `${f.min ? money(f.min) : '₹0'} – ${f.max ? money(f.max) : 'any'}`]] : []),
    ...(f.rating ? [['rating', '', f.rating + '★ & up']] : []), ...(f.stock ? [['stock', '', 'In stock']] : []), ...(f.flash ? [['flash', '', 'Flash sale']] : [])
  ];
  const cnt = (fn) => scope.filter(fn).length;
  return `
  <div class="container">
    ${crumbs([['Home', '#/'], ...(f.cat ? [[f.cat, '#/shop?cat=' + encodeURIComponent(f.cat)]] : [['Shop', '#/shop']]), ...(f.sub.length === 1 ? [[f.sub[0], '']] : [])])}
    <header class="shop-head">
      <div><h1>${title}</h1><p class="muted">${list.length} ${list.length === 1 ? 'style' : 'styles'}${f.cat ? ' in ' + f.cat : ''}</p></div>
    </header>
    ${f.cat ? `<div class="sub-scroller" aria-label="${f.cat} subcategories"><a class="chip${!f.sub.length ? ' on' : ''}" href="#/shop?cat=${encodeURIComponent(f.cat)}">All ${f.cat}</a>${subsOf(f.cat).map(s => `<a class="chip${f.sub.includes(s) && f.sub.length === 1 ? ' on' : ''}" href="#/shop?cat=${encodeURIComponent(f.cat)}&sub=${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}</div>` : ''}
    <div class="shop">
      <aside class="shop-filters${filtersOpen ? ' open' : ''}" id="filters" aria-label="Filters">
        <div class="filters-head"><h3>${ICONS.filter} Filters</h3><button class="linkish" data-act="clear-filters">Clear all</button><button class="icon-btn only-mobile" data-act="close-filters" aria-label="Close filters">${ICONS.close}</button></div>
        <form id="filterForm">
          <input type="hidden" name="q" value="${esc(f.q)}"><input type="hidden" name="sort" value="${esc(f.sort)}">
          <fieldset class="fgroup"><legend>Category</legend>
            <label class="opt"><input type="radio" name="cat" value="" ${!f.cat ? 'checked' : ''}><span>All categories</span><em>${scope.length}</em></label>
            ${cats.map(c => `<label class="opt"><input type="radio" name="cat" value="${c.id}" ${f.cat === c.id ? 'checked' : ''}><span>${c.id}</span><em>${cnt(p => p.category === c.id)}</em></label>`).join('')}
          </fieldset>
          ${f.cat ? `<fieldset class="fgroup"><legend>${f.cat} type</legend>${subsOf(f.cat).map(s => `<label class="opt"><input type="checkbox" name="sub" value="${esc(s)}" ${f.sub.includes(s) ? 'checked' : ''}><span>${esc(s)}</span><em>${cnt(p => p.category === f.cat && p.sub === s)}</em></label>`).join('')}</fieldset>` : ''}
          <fieldset class="fgroup"><legend>Occasion</legend>${OCCASIONS.map(o => `<label class="opt"><input type="checkbox" name="occ" value="${o.id}" ${f.occ.includes(o.id) ? 'checked' : ''}><span>${o.id}</span><em>${cnt(p => p.occasion === o.id && (!f.cat || p.category === f.cat))}</em></label>`).join('')}</fieldset>
          <fieldset class="fgroup"><legend>Price</legend>
            <div class="price-in"><label><span class="sr-only">Minimum price</span><input type="number" name="min" min="0" placeholder="Min ₹" value="${esc(f.min)}"></label><span>–</span><label><span class="sr-only">Maximum price</span><input type="number" name="max" min="0" placeholder="Max ₹" value="${esc(f.max)}"></label></div>
            <div class="chips sm">${[[0, 999, 'Under ₹999'], [1000, 2499, '₹1k–2.5k'], [2500, 4999, '₹2.5k–5k'], [5000, '', '₹5k+']].map(([a, b, l]) => `<button type="button" class="chip${String(f.min) === String(a || '') && String(f.max) === String(b) ? ' on' : ''}" data-act="price-preset" data-min="${a || ''}" data-max="${b}">${l}</button>`).join('')}</div>
          </fieldset>
          <fieldset class="fgroup"><legend>Size <small class="muted">(in stock)</small></legend><div class="size-filter">${allSizes.map(s => `<label class="size-chk"><input type="checkbox" name="size" value="${esc(s)}" ${f.size.includes(s) ? 'checked' : ''}><span>${esc(s)}</span></label>`).join('')}</div></fieldset>
          <fieldset class="fgroup"><legend>Customer rating</legend>${['4.5', '4', '3'].map(r => `<label class="opt"><input type="radio" name="rating" value="${r}" ${f.rating === r ? 'checked' : ''}><span>${stars(+r, 'sm')} ${r}+</span></label>`).join('')}<label class="opt"><input type="radio" name="rating" value="" ${!f.rating ? 'checked' : ''}><span>Any rating</span></label></fieldset>
          <fieldset class="fgroup"><legend>Availability &amp; offers</legend>
            <label class="switch"><input type="checkbox" name="stock" value="1" ${f.stock ? 'checked' : ''}><span class="track"></span>In stock only</label>
            <label class="switch"><input type="checkbox" name="flash" value="1" ${f.flash ? 'checked' : ''}><span class="track"></span>Flash sale items</label>
          </fieldset>
        </form>
        <div class="filters-foot only-mobile"><button class="btn btn-primary btn-block" data-act="close-filters">Show ${list.length} results</button></div>
      </aside>

      <section class="shop-results" aria-live="polite">
        <div class="toolbar">
          <button class="btn btn-ghost btn-sm only-mobile" data-act="open-filters">${ICONS.filter} Filters${chips.length ? ` (${chips.length})` : ''}</button>
          <div class="active-chips">${chips.map(([k, v, l]) => `<button class="chip removable" data-act="rm-filter" data-k="${k}" data-v="${esc(v)}" aria-label="Remove filter ${esc(l)}">${esc(l)} ${ICONS.close}</button>`).join('')}</div>
          <label class="sort"><span>Sort by</span><select id="sortSel" aria-label="Sort products">
            ${[['popular', 'Popularity'], ['new', 'Newest first'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['rating', 'Top rated'], ['discount', 'Biggest discount']].map(([v, l]) => `<option value="${v}" ${f.sort === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select></label>
        </div>
        ${list.length ? grid(list, 'pgrid-shop') : empty('tshirt', 'No styles match these filters', 'Try removing a filter or searching for something broader.',
    `<div class="row-c"><button class="btn btn-primary" data-act="clear-filters">Clear all filters</button><a class="btn btn-ghost" href="#/shop">Browse everything</a></div>`)}
      </section>
    </div>
  </div>`;
};
VIEWS.shop.title = () => route.q.get('q') ? `Search: ${route.q.get('q')}` : route.q.get('cat') || 'Shop';
function filtersToHash(form) {
  const fd = new FormData(form), q = new URLSearchParams();
  ['q', 'cat', 'min', 'max', 'rating', 'sort'].forEach(k => { const v = fd.get(k); if (v && !(k === 'sort' && v === 'popular')) q.set(k, v); });
  ['sub', 'occ', 'size'].forEach(k => { const v = fd.getAll(k); if (v.length) q.set(k, v.join(',')); });
  ['stock', 'flash'].forEach(k => fd.get(k) && q.set(k, '1'));
  return '#/shop' + (q.toString() ? '?' + q.toString() : '');
}
function navShop(hash) { history.replaceState(null, '', hash); render(true); }

/* ---------------- PRODUCT DETAIL ---------------- */
let pdp = {};
VIEWS.product = () => {
  const p = P(route.id);
  if (!p) return VIEWS.notfound();
  if (pdp.id !== p.id) {
    pdp = { id: p.id, color: 0, size: p.sizes.length === 1 && +p.stock[p.sizes[0]] > 0 ? p.sizes[0] : null, qty: 1, view: 0, tab: 'desc', reviewStars: 5 };
    S.recent = [p.id, ...S.recent.filter(x => x !== p.id)].slice(0, 10); save('recent');
  }
  const col = p.colors[pdp.color], total = stockOf(p), sel = pdp.size ? +p.stock[pdp.size] || 0 : null;
  const w = wish().includes(p.id);
  const avail = total === 0 ? ['err', 'Out of stock', 'This item is currently unavailable in all sizes.']
    : sel === null ? (total <= 6 ? ['warn', 'Low stock', `Only ${total} ${total === 1 ? 'piece' : 'pieces'} left across all sizes.`] : ['ok', 'In stock', `Available in ${p.sizes.filter(s => +p.stock[s] > 0).length} of ${p.sizes.length} sizes.`])
      : sel === 0 ? ['err', 'Size unavailable', `Size ${pdp.size} is sold out.`]
        : sel <= 3 ? ['warn', 'Hurry, almost gone', `Only ${sel} left in size ${pdp.size}.`] : ['ok', 'In stock', `Size ${pdp.size} is available and ready to ship.`];
  const avg = p.reviews.length ? sum(p.reviews, r => r.rating) / p.reviews.length : p.rating;
  const dist = [5, 4, 3, 2, 1].map(n => [n, p.reviews.filter(r => r.rating === n).length]);
  const similar = S.products.filter(x => x.id !== p.id && (x.sub === p.sub || x.category === p.category)).sort((a, b) => (b.sub === p.sub) - (a.sub === p.sub) || b.sold - a.sold).slice(0, 8);
  const recent = S.recent.filter(id => id !== p.id).map(P).filter(Boolean).slice(0, 6);
  const views = [{ zoom: false, c: col[1], l: 'Front' }, { zoom: true, c: col[1], l: 'Detail' }, ...p.colors.filter((_, i) => i !== pdp.color).map(c => ({ zoom: false, c: c[1], l: c[0] }))];
  const v = views[pdp.view] || views[0];
  const delivery = new Date(Date.now() + 3 * 86400000);
  return `
  <div class="container">
    ${crumbs([['Home', '#/'], [p.category, '#/shop?cat=' + encodeURIComponent(p.category)], [p.sub, `#/shop?cat=${encodeURIComponent(p.category)}&sub=${encodeURIComponent(p.sub)}`], [p.name, '']])}
    <div class="pdp">
      <div class="gallery">
        <div class="thumbs" role="tablist" aria-label="Product images">${views.map((x, i) => `<button class="thumb${i === pdp.view ? ' on' : ''}" data-act="pdp-view" data-i="${i}" role="tab" aria-selected="${i === pdp.view}" aria-label="${esc(x.l)} view">${productArt(p.art, x.c, { zoom: x.zoom })}</button>`).join('')}</div>
        <div class="stage" id="zoomStage" aria-label="Hover to zoom">
          ${productArt(p.art, v.c, { zoom: v.zoom, label: p.name })}
          <span class="pcard-tags">${p.flash ? `<span class="tag tag-flash">${ICONS.bolt}Flash sale</span>` : ''}${offPct(p) ? `<span class="tag tag-off">−${offPct(p)}%</span>` : ''}</span>
          <span class="zoom-hint">${ICONS.search} Hover to zoom</span>
        </div>
      </div>

      <div class="buybox">
        <a class="eyebrow" href="#/shop?q=${encodeURIComponent(p.brand)}">${esc(p.brand)}</a>
        <h1>${esc(p.name)}</h1>
        <button class="rating-link" data-act="pdp-tab" data-tab="reviews" data-scroll="1">${stars(avg)}<b>${avg.toFixed(1)}</b><span>${p.reviews.length ? `${p.ratingCount + p.reviews.length} ratings · ${p.reviews.length} reviews` : 'No reviews yet — be the first'}</span></button>
        ${priceHTML(p, true)}
        <small class="muted">Inclusive of all taxes${p.mrp > p.price ? ` · You save ${money(p.mrp - p.price)}` : ''}</small>
        ${p.flash ? `<div class="flash-strip">${ICONS.bolt}<span>Flash price ends in <b data-cd-inline>${countdownParts().join(':')}</b></span></div>` : ''}

        <div class="opt-label">Colour: <b>${esc(col[0])}</b></div>
        <div class="swatches">${p.colors.map((c, i) => `<button class="swatch${i === pdp.color ? ' on' : ''}" style="--sw:${c[1]}" data-act="pdp-color" data-i="${i}" aria-label="${esc(c[0])}" aria-pressed="${i === pdp.color}" title="${esc(c[0])}"></button>`).join('')}</div>

        <div class="opt-label">Size: <b>${pdp.size || 'Select a size'}</b><button class="linkish" data-act="modal" data-modal="sizeguide">${ICONS.ruler} Size guide</button></div>
        ${sizeButtons(p, pdp.size, 'pdp-size')}

        <div class="avail avail-${avail[0]}" role="status"><span class="dot"></span><div><b>${avail[1]}</b><small>${avail[2]}</small></div></div>

        <div class="buy-row">
          <div class="stepper lg" role="group" aria-label="Quantity"><button data-act="pdp-qty" data-d="-1" aria-label="Decrease">${ICONS.minus}</button><span>${pdp.qty}</span><button data-act="pdp-qty" data-d="1" aria-label="Increase">${ICONS.plus}</button></div>
          <button class="btn btn-primary btn-lg grow" data-act="pdp-add" ${total ? '' : 'disabled'}>${ICONS.bag} ${total ? 'Add to bag' : 'Sold out'}</button>
          <button class="icon-btn lg outline${w ? ' on' : ''}" data-act="wish" data-id="${p.id}" aria-pressed="${w}" aria-label="${w ? 'Remove from' : 'Save to'} wishlist">${w ? ICONS.heartFill : ICONS.heart}</button>
        </div>
        ${total ? `<button class="btn btn-dark btn-lg btn-block" data-act="pdp-buy">Buy it now</button>` : `<button class="btn btn-ghost btn-block" data-act="wish" data-id="${p.id}">${ICONS.heart} ${w ? 'Saved — we’ll keep it in your wishlist' : 'Save to wishlist for later'}</button>`}

        <form class="pin-check" id="pinForm" novalidate><div class="field">${ICONS.pin}<label class="sr-only" for="pinIn">Delivery pincode</label><input id="pinIn" inputmode="numeric" maxlength="6" placeholder="Enter pincode to check delivery" value="${esc(me()?.address?.pin || '')}"><button class="linkish">Check</button></div><div id="pinOut" class="pin-out" aria-live="polite"></div></form>

        <ul class="perks">
          <li>${ICONS.truck}<div><b>Free delivery</b><small>Get it by ${delivery.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} on orders over ₹999</small></div></li>
          <li>${ICONS.refresh}<div><b>Easy 30-day returns &amp; exchange</b><small><button class="linkish" data-act="modal" data-modal="returns">How returns work</button></small></div></li>
          <li>${ICONS.shield}<div><b>Secure payments</b><small>Cards, UPI, net banking &amp; COD</small></div></li>
        </ul>
      </div>
    </div>

    <section class="pdp-tabs" id="pdpTabs">
      <div class="tabs" role="tablist">${[['desc', 'Details'], ['care', 'Material & care'], ['reviews', `Reviews (${p.reviews.length})`], ['returns', 'Returns']].map(([k, l]) => `<button class="tab${pdp.tab === k ? ' on' : ''}" role="tab" aria-selected="${pdp.tab === k}" data-act="pdp-tab" data-tab="${k}">${l}</button>`).join('')}</div>
      <div class="tab-panel" role="tabpanel">
        ${pdp.tab === 'desc' ? `<div class="two-col"><div><h3>About this item</h3><p class="lead">${esc(p.description)}</p></div><div><h3>Highlights</h3><ul class="ticks">${p.highlights.map(h => `<li>${ICONS.check}${esc(h)}</li>`).join('')}</ul>
          <dl class="specs"><dt>Category</dt><dd>${p.category} › ${esc(p.sub)}</dd><dt>Occasion</dt><dd>${p.occasion}</dd><dt>Product code</dt><dd>${p.id}</dd></dl></div></div>` : ''}
        ${pdp.tab === 'care' ? `<div class="two-col"><div><h3>Material</h3><p class="lead">${esc(p.material)}</p></div><div><h3>Care</h3><ul class="ticks"><li>${ICONS.check}Wash with similar colours</li><li>${ICONS.check}Do not bleach</li><li>${ICONS.check}Dry in shade</li><li>${ICONS.check}Warm iron on reverse</li></ul></div></div>` : ''}
        ${pdp.tab === 'returns' ? INFO.returns() : ''}
        ${pdp.tab === 'reviews' ? `<div class="reviews">
          <div class="rev-summary"><div class="rev-score"><b>${avg.toFixed(1)}</b>${stars(avg)}<small>${p.reviews.length} reviews</small></div>
            <div class="rev-bars">${dist.map(([n, c]) => `<div><span>${n}★</span><div class="bar"><span style="width:${p.reviews.length ? c / p.reviews.length * 100 : 0}%"></span></div><em>${c}</em></div>`).join('')}</div>
          </div>
          <div class="rev-list">${p.reviews.slice().sort((a, b) => b.date - a.date).map(r => `<article class="rev"><div class="rev-top">${stars(r.rating, 'sm')}<b>${esc(r.title)}</b></div><p>${esc(r.body)}</p><small>${esc(r.name)} · ${fmtDate(r.date)}${r.verified ? ` · <span class="verified">${ICONS.check}Verified buyer</span>` : ''}</small></article>`).join('')}</div>
          ${me() ? `<form class="rev-form card-box" id="reviewForm" novalidate><h3>Write a review</h3>
            <div class="star-input" role="radiogroup" aria-label="Your rating">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${n <= pdp.reviewStars ? 'on' : ''}" data-act="rev-star" data-n="${n}" role="radio" aria-checked="${n === pdp.reviewStars}" aria-label="${n} star">★</button>`).join('')}</div>
            <div class="field"><label for="revTitle">Headline</label><input id="revTitle" maxlength="60" placeholder="Sum it up in a few words"></div>
            <div class="field"><label for="revBody">Your review</label><textarea id="revBody" rows="3" maxlength="500" placeholder="How was the fit, fabric and quality?"></textarea></div>
            <button class="btn btn-primary">Post review</button></form>`
        : `<div class="card-box row-between"><span>Bought this? Share your thoughts with other shoppers.</span><a class="btn btn-ghost btn-sm" href="#/login?next=${encodeURIComponent('#/product/' + p.id)}">Sign in to review</a></div>`}
        </div>` : ''}
      </div>
    </section>

    ${similar.length ? `<section class="section">${sectionHead('More like this', 'You may also like')}${rail(similar)}</section>` : ''}
    ${recent.length ? `<section class="section">${sectionHead('Your history', 'Recently viewed')}${rail(recent)}</section>` : ''}
  </div>`;
};
VIEWS.product.title = () => P(route.id)?.name || 'Product';
VIEWS.product.after = () => {
  const st = $('#zoomStage'); if (!st) return;
  st.addEventListener('mousemove', e => { const r = st.getBoundingClientRect(); st.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%'); st.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%'); });
};

/* ---------------- CART ---------------- */
const progressSteps = n => `<ol class="progress" aria-label="Checkout progress">${['Bag', 'Address', 'Payment', 'Review'].map((s, i) => `<li class="${i < n ? 'done' : i === n ? 'on' : ''}"><span>${i < n ? ICONS.check : i + 1}</span>${s}</li>`).join('')}</ol>`;
VIEWS.cart = () => {
  const items = cartItems(), t = totals(items);
  if (!items.length) {
    const wl = wish().map(P).slice(0, 4);
    return `<div class="container">${empty('bag', 'Your bag is empty', 'Fill it with something you love. Your saved items are waiting below.', '<a class="btn btn-primary btn-lg" href="#/shop">Continue shopping</a>')}
      ${wl.length ? `<section class="section">${sectionHead('From your wishlist', 'Saved for later', ['View wishlist', '#/wishlist'])}${grid(wl)}</section>` : ''}</div>`;
  }
  const issues = items.filter(i => i.qty > (+P(i.pid).stock[i.size] || 0));
  return `<div class="container">
    ${progressSteps(0)}
    <div class="cart-layout">
      <section>
        <div class="row-between"><h1>Shopping bag <span class="muted">(${t.count})</span></h1><a href="#/shop" class="link-arrow">Continue shopping ${ICONS.arrowR}</a></div>
        ${issues.length ? `<div class="alert alert-err">${ICONS.info} Some items exceed available stock. Please update quantities before checkout.</div>` : ''}
        ${shipProgress(t)}
        <ul class="cart-list">${items.map(i => {
    const p = P(i.pid), col = p.colors[i.color] || p.colors[0], max = +p.stock[i.size] || 0;
    return `<li class="cart-item">
          <a class="ci-thumb" href="#/product/${p.id}">${productArt(p.art, col[1])}</a>
          <div class="ci-info">
            <span class="eyebrow">${esc(p.brand)}</span>
            <a href="#/product/${p.id}" class="ci-name">${esc(p.name)}</a>
            <div class="ci-meta"><span><i class="dot-sw" style="background:${col[1]}"></i>${esc(col[0])}</span>
              <label class="ci-size">Size <select data-act-change="cart-size" data-key="${i.key}" aria-label="Change size for ${esc(p.name)}">${p.sizes.map(s => `<option value="${esc(s)}" ${s === i.size ? 'selected' : ''} ${(+p.stock[s] || 0) === 0 && s !== i.size ? 'disabled' : ''}>${esc(s)}${(+p.stock[s] || 0) === 0 ? ' — sold out' : ''}</option>`).join('')}</select></label></div>
            ${max === 0 ? `<small class="txt-err">Sold out in this size — choose another size</small>` : i.qty > max ? `<small class="txt-err">Only ${max} available</small>` : max <= 3 ? `<small class="txt-warn">Only ${max} left — order soon</small>` : `<small class="txt-ok">${ICONS.check} In stock · ships in 24 hrs</small>`}
            <div class="ci-actions">${stepper(i)}<button class="linkish" data-act="cart-to-wish" data-key="${i.key}">${ICONS.heart} Move to wishlist</button><button class="linkish danger" data-act="cart-remove" data-key="${i.key}">${ICONS.trash} Remove</button></div>
          </div>
          <div class="ci-price"><b>${money(p.price * i.qty)}</b>${p.mrp > p.price ? `<s>${money(p.mrp * i.qty)}</s>` : ''}<small>${money(p.price)} each</small></div>
        </li>`;
  }).join('')}</ul>
      </section>
      ${summaryBox(t, `<a href="#/checkout" class="btn btn-primary btn-lg btn-block${issues.length ? ' disabled' : ''}" ${issues.length ? 'aria-disabled="true" data-act="noop"' : ''}>${ICONS.lock} Proceed to checkout</a>`, true)}
    </div>
    ${(() => { const r = recommendations(4); return `<section class="section">${sectionHead('Complete the look', 'You might also like')}${grid(r.list)}</section>`; })()}
  </div>`;
};
VIEWS.cart.title = 'Shopping bag';
function summaryBox(t, cta, coupon) {
  return `<aside class="summary card-box">
    <h3>Order summary</h3>
    ${coupon ? `<form class="coupon" id="couponForm" novalidate>${S.coupon && COUPONS[S.coupon]
      ? `<div class="coupon-on">${ICONS.tag}<div><b>${S.coupon}</b><small>${t.couponMsg || COUPONS[S.coupon].label}</small></div><button type="button" class="linkish danger" data-act="rm-coupon">Remove</button></div>`
      : `<div class="field inline"><label class="sr-only" for="couponIn">Coupon code</label><input id="couponIn" placeholder="Coupon code" autocomplete="off"><button class="btn btn-ghost btn-sm">Apply</button></div>
         <div class="coupon-hints">${Object.entries(COUPONS).map(([k, c]) => `<button type="button" class="coupon-hint" data-act="use-coupon" data-code="${k}"><b>${k}</b><span>${c.label}</span></button>`).join('')}</div>`}</form>` : ''}
    <dl class="sum">
      <div><dt>Bag total (MRP)</dt><dd>${money(t.mrp)}</dd></div>
      ${t.mrp > t.subtotal ? `<div class="good"><dt>Discount on MRP</dt><dd>−${money(t.mrp - t.subtotal)}</dd></div>` : ''}
      ${t.discount ? `<div class="good"><dt>Coupon (${S.coupon})</dt><dd>−${money(t.discount)}</dd></div>` : ''}
      <div><dt>Shipping</dt><dd>${t.shipping ? money(t.shipping) : '<span class="good">FREE</span>'}</dd></div>
      ${t.express ? `<div><dt>Express delivery</dt><dd>${money(t.express)}</dd></div>` : ''}
      <div class="total"><dt>Total</dt><dd>${money(t.total)}</dd></div>
    </dl>
    ${t.savings > 0 ? `<p class="savings">${ICONS.sparkle} You save ${money(t.savings)} on this order</p>` : ''}
    ${cta}
    <div class="trust-mini"><span>${ICONS.shield} Secure SSL payment</span><span>${ICONS.refresh} 30-day returns</span></div>
  </aside>`;
}

/* ---------------- CHECKOUT ---------------- */
const checkout = { step: 1, address: null, delivery: 'standard', express: false, pay: 'card', payInfo: {}, saveAddr: true };
VIEWS.checkout = () => {
  if (!requireLogin('#/checkout', 'Please sign in to check out — your bag is saved')) return null;
  const items = cartItems();
  if (!items.length) { toast('Your bag is empty', 'info'); location.replace('#/cart'); return null; }
  const u = me(), t = totals(items);
  const a = checkout.address || { name: u.name, phone: u.phone || '', ...(u.address || {}) };
  const step = checkout.step;
  let body = '';
  if (step === 1) body = `
    <form id="addrForm" class="card-box" novalidate>
      <h2>${ICONS.pin} Delivery address</h2>
      <div class="form-grid">
        <div class="field"><label for="a_name">Full name</label><input id="a_name" name="name" value="${esc(a.name)}" autocomplete="name" required></div>
        <div class="field"><label for="a_phone">Mobile number</label><input id="a_phone" name="phone" value="${esc(a.phone)}" inputmode="numeric" maxlength="10" autocomplete="tel" required></div>
        <div class="field span2"><label for="a_l1">Flat, house no., building</label><input id="a_l1" name="line1" value="${esc(a.line1 || '')}" autocomplete="address-line1" required></div>
        <div class="field span2"><label for="a_l2">Area, street, landmark <small class="muted">(optional)</small></label><input id="a_l2" name="line2" value="${esc(a.line2 || '')}" autocomplete="address-line2"></div>
        <div class="field"><label for="a_city">City</label><input id="a_city" name="city" value="${esc(a.city || '')}" autocomplete="address-level2" required></div>
        <div class="field"><label for="a_state">State</label><select id="a_state" name="state" required>${['', 'Andhra Pradesh', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal'].map(s => `<option value="${s}" ${a.state === s ? 'selected' : ''}>${s || 'Select state'}</option>`).join('')}</select></div>
        <div class="field"><label for="a_pin">Pincode</label><input id="a_pin" name="pin" value="${esc(a.pin || '')}" inputmode="numeric" maxlength="6" autocomplete="postal-code" required></div>
      </div>
      <label class="check"><input type="checkbox" id="a_save" ${checkout.saveAddr ? 'checked' : ''}> Save this address to my profile</label>
      <h2 class="mt">${ICONS.truck} Delivery speed</h2>
      <div class="radio-cards">
        <label class="rcard"><input type="radio" name="delivery" value="standard" ${!checkout.express ? 'checked' : ''}><span><b>Standard</b><small>3–5 business days</small></span><em>${t.subtotal - t.discount >= 999 ? 'FREE' : money(79)}</em></label>
        <label class="rcard"><input type="radio" name="delivery" value="express" ${checkout.express ? 'checked' : ''}><span><b>Express</b><small>1–2 business days</small></span><em>${money(149)}</em></label>
      </div>
      <div class="row-between mt"><a href="#/cart" class="btn btn-text">${ICONS.chevL} Back to bag</a><button class="btn btn-primary btn-lg">Continue to payment ${ICONS.arrowR}</button></div>
    </form>`;
  if (step === 2) {
    const pi = checkout.payInfo;
    body = `<form id="payForm" class="card-box" novalidate>
      <h2>${ICONS.lock} Payment method</h2>
      <div class="pay-tabs" role="radiogroup">${[['card', 'Credit / Debit card', ICONS.card], ['upi', 'UPI', ICONS.upi], ['netbanking', 'Net banking', ICONS.bank], ['cod', 'Cash on delivery', ICONS.cash]].map(([k, l, ic]) => `<label class="pay-opt${checkout.pay === k ? ' on' : ''}"><input type="radio" name="pay" value="${k}" ${checkout.pay === k ? 'checked' : ''}>${ic}<span>${l}</span></label>`).join('')}</div>
      <div class="pay-panel">
      ${checkout.pay === 'card' ? `
        <div class="card-visual"><div class="cv-chip"></div><div class="cv-num" id="cvNum">${esc(pi.num || '•••• •••• •••• ••••')}</div><div class="cv-row"><span id="cvName">${esc(pi.cname || 'CARDHOLDER NAME')}</span><span id="cvExp">${esc(pi.exp || 'MM/YY')}</span></div><div class="cv-brand" id="cvBrand">${cardBrand(pi.num)}</div></div>
        <div class="form-grid">
          <div class="field span2"><label for="c_num">Card number</label><input id="c_num" name="num" inputmode="numeric" autocomplete="cc-number" maxlength="19" placeholder="1234 5678 9012 3456" value="${esc(pi.num || '')}"></div>
          <div class="field span2"><label for="c_name">Name on card</label><input id="c_name" name="cname" autocomplete="cc-name" value="${esc(pi.cname || u.name.toUpperCase())}"></div>
          <div class="field"><label for="c_exp">Expiry</label><input id="c_exp" name="exp" inputmode="numeric" autocomplete="cc-exp" maxlength="5" placeholder="MM/YY" value="${esc(pi.exp || '')}"></div>
          <div class="field"><label for="c_cvv">CVV</label><input id="c_cvv" name="cvv" type="password" inputmode="numeric" autocomplete="cc-csc" maxlength="4" placeholder="•••"></div>
        </div><p class="hint">${ICONS.info} Demo store — use any valid-looking number, e.g. 4242 4242 4242 4242.</p>` : ''}
      ${checkout.pay === 'upi' ? `<div class="field"><label for="u_id">UPI ID</label><input id="u_id" name="upi" placeholder="yourname@okbank" value="${esc(pi.upi || '')}"></div><p class="hint">${ICONS.info} You'll approve the payment request in your UPI app.</p>` : ''}
      ${checkout.pay === 'netbanking' ? `<div class="bank-grid">${['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'Yes Bank'].map(b => `<label class="bank"><input type="radio" name="bank" value="${b}" ${pi.bank === b ? 'checked' : ''}><span>${b}</span></label>`).join('')}</div>` : ''}
      ${checkout.pay === 'cod' ? `<div class="alert">${ICONS.cash} Pay with cash or UPI when your order arrives. Please keep exact change handy.</div>` : ''}
      </div>
      <div class="row-between mt"><button type="button" class="btn btn-text" data-act="co-step" data-s="1">${ICONS.chevL} Back to address</button><button class="btn btn-primary btn-lg">Review order ${ICONS.arrowR}</button></div>
    </form>`;
  }
  if (step === 3) body = `<div class="card-box">
      <h2>Review &amp; place order</h2>
      <div class="review-blocks">
        <div class="rb"><div class="row-between"><h4>${ICONS.pin} Deliver to</h4><button class="linkish" data-act="co-step" data-s="1">Change</button></div><p><b>${esc(a.name)}</b> · ${esc(a.phone)}<br>${esc(a.line1)}${a.line2 ? ', ' + esc(a.line2) : ''}<br>${esc(a.city)}, ${esc(a.state)} – ${esc(a.pin)}</p><small class="muted">${checkout.express ? 'Express · 1–2 days' : 'Standard · 3–5 days'}</small></div>
        <div class="rb"><div class="row-between"><h4>${ICONS.card} Payment</h4><button class="linkish" data-act="co-step" data-s="2">Change</button></div><p>${payLabel()}</p></div>
      </div>
      <ul class="review-items">${items.map(i => { const p = P(i.pid), col = p.colors[i.color] || p.colors[0]; return `<li><span class="ri-thumb">${productArt(p.art, col[1])}</span><div><b>${esc(p.name)}</b><small>${esc(col[0])} · Size ${esc(i.size)} · Qty ${i.qty}</small></div><b>${money(p.price * i.qty)}</b></li>`; }).join('')}</ul>
      <div class="row-between mt"><button class="btn btn-text" data-act="co-step" data-s="2">${ICONS.chevL} Back</button><button class="btn btn-primary btn-lg" data-act="place-order">${ICONS.lock} Place order · ${money(t.total)}</button></div>
      <p class="hint center">By placing this order you agree to StyleHub's terms and return policy.</p>
    </div>`;
  return `<div class="container">
    ${progressSteps(step)}
    <div class="cart-layout"><section>${body}</section>
    ${summaryBox(t, `<ul class="sum-items">${items.map(i => { const p = P(i.pid); return `<li><span class="ri-thumb sm">${productArt(p.art, (p.colors[i.color] || p.colors[0])[1])}<i>${i.qty}</i></span><span>${esc(p.name)}<small>${esc(i.size)}</small></span><b>${money(p.price * i.qty)}</b></li>`; }).join('')}</ul>`, step < 3)}
    </div></div>`;
};
VIEWS.checkout.title = 'Checkout';
VIEWS.checkout.after = () => {
  const n = $('#c_num'); if (!n) return;
  n.addEventListener('input', () => { n.value = n.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); $('#cvNum').textContent = n.value || '•••• •••• •••• ••••'; $('#cvBrand').textContent = cardBrand(n.value); });
  $('#c_name').addEventListener('input', e => $('#cvName').textContent = e.target.value.toUpperCase() || 'CARDHOLDER NAME');
  $('#c_exp').addEventListener('input', e => { let v = e.target.value.replace(/\D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); e.target.value = v; $('#cvExp').textContent = v || 'MM/YY'; });
  $('#c_cvv').addEventListener('input', e => e.target.value = e.target.value.replace(/\D/g, ''));
};
function cardBrand(n = '') { n = (n || '').replace(/\s/g, ''); return /^4/.test(n) ? 'VISA' : /^5[1-5]/.test(n) ? 'Mastercard' : /^(60|65|81|82)/.test(n) ? 'RuPay' : /^3[47]/.test(n) ? 'AMEX' : ''; }
function payLabel() {
  const pi = checkout.payInfo;
  return { card: `${cardBrand(pi.num) || 'Card'} ending •••• ${(pi.num || '').slice(-4)}`, upi: `UPI · ${esc(pi.upi || '')}`, netbanking: `Net banking · ${esc(pi.bank || '')}`, cod: 'Cash on Delivery' }[checkout.pay];
}
function luhn(num) { let s = 0, alt = false; for (let i = num.length - 1; i >= 0; i--) { let d = +num[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; } return s % 10 === 0; }

function placeOrder() {
  const items = cartItems(), t = totals(items), u = me();
  for (const i of items) {
    const p = P(i.pid), have = +p.stock[i.size] || 0;
    if (i.qty > have) { toast(`${esc(p.name)} (${i.size}) only has ${have} left`, 'err'); location.hash = '#/cart'; return; }
  }
  items.forEach(i => { const p = P(i.pid); p.stock[i.size] -= i.qty; p.sold += i.qty; });
  const a = checkout.address;
  const order = {
    id: 'SH' + (Date.now() % 1000000).toString().padStart(6, '0'), userId: u.id,
    items: items.map(i => { const p = P(i.pid); return { pid: p.id, name: p.name, art: p.art, color: p.colors[i.color] || p.colors[0], size: i.size, qty: i.qty, price: p.price }; }),
    subtotal: t.subtotal, discount: t.discount, coupon: t.discount ? S.coupon : null, shipping: t.shipping + t.express, total: t.total,
    address: a, payment: payLabel(), delivery: checkout.express ? 'Express' : 'Standard', placedAt: Date.now(), stage: 0, manual: false
  };
  S.orders.unshift(order);
  if (checkout.saveAddr) { u.address = { line1: a.line1, line2: a.line2, city: a.city, state: a.state, pin: a.pin }; u.phone = a.phone; }
  S.carts[ck()] = []; S.coupon = null;
  Object.assign(checkout, { step: 1, address: null, express: false, payInfo: {} });
  save('orders', 'products', 'carts', 'coupon', 'users');
  renderChrome();
  location.hash = `#/order/${order.id}?placed=1`;
}

/* ---------------- ORDERS ---------------- */
let orderFilter = 'all';
VIEWS.orders = () => {
  const u = me();
  const lookup = `<form id="trackForm" class="track-form card-box" novalidate><div><h3>${ICONS.box} Check order status</h3><p class="muted">Enter your order ID (e.g. SH241337) to see live tracking.</p></div><div class="field inline"><label class="sr-only" for="trackId">Order ID</label><input id="trackId" placeholder="Order ID" autocomplete="off"><button class="btn btn-primary">Track</button></div></form>`;
  if (!u) return `<div class="container narrow">${crumbs([['Home', '#/'], ['Orders', '']])}<h1>Orders &amp; tracking</h1>${lookup}
    <div class="card-box row-between"><span>Sign in to see your full order history, returns and invoices.</span><a href="#/login?next=%23%2Forders" class="btn btn-primary">Sign in</a></div></div>`;
  const mine = (u.role === 'admin' ? S.orders : S.orders.filter(o => o.userId === u.id));
  const groups = { all: () => true, active: o => !o.status && stageOf(o) < 4, delivered: o => !o.status && stageOf(o) === 4, closed: o => !!o.status };
  const list = mine.filter(groups[orderFilter]);
  return `<div class="container narrow">
    ${crumbs([['Home', '#/'], ['My account', '#/account'], ['Order history', '']])}
    <div class="row-between"><h1>Order history</h1><span class="muted">${mine.length} order${mine.length === 1 ? '' : 's'} · ${money(sum(mine.filter(o => o.status !== 'cancelled'), o => o.total))} spent</span></div>
    ${lookup}
    <div class="tabs" role="tablist">${[['all', 'All'], ['active', 'In progress'], ['delivered', 'Delivered'], ['closed', 'Cancelled / Returns']].map(([k, l]) => `<button class="tab${orderFilter === k ? ' on' : ''}" role="tab" aria-selected="${orderFilter === k}" data-act="order-filter" data-f="${k}">${l} <em>${mine.filter(groups[k]).length}</em></button>`).join('')}</div>
    ${list.length ? `<div class="order-list">${list.map(orderCard).join('')}</div>` : empty('bag', mine.length ? 'Nothing here' : 'No orders yet', mine.length ? 'No orders in this group.' : 'When you place an order, it will show up here with live tracking.', '<a href="#/shop" class="btn btn-primary">Start shopping</a>')}
  </div>`;
};
VIEWS.orders.title = 'Orders';
function orderCard(o) {
  const st = statusOf(o), sg = stageOf(o);
  return `<article class="order-card">
    <header><div><span class="muted">Order</span><b>#${o.id}</b></div><div><span class="muted">Placed</span><b>${fmtDate(o.placedAt)}</b></div><div><span class="muted">Total</span><b>${money(o.total)}</b></div><span class="pill pill-${st.tone}" data-live-status="${o.id}">${st.label}</span></header>
    <div class="oc-body">
      <div class="oc-thumbs">${o.items.slice(0, 4).map(i => `<span class="ri-thumb">${productArt(i.art, i.color[1])}</span>`).join('')}</div>
      <div class="oc-info"><b>${esc(o.items[0].name)}${o.items.length > 1 ? ` + ${o.items.length - 1} more` : ''}</b>
        ${!o.status ? `<div class="mini-track">${ORDER_STAGES.map((_, i) => `<i class="${i <= sg ? 'on' : ''}"></i>`).join('')}</div><small class="muted">${sg === 4 ? 'Delivered — return window open for 30 days' : 'Arriving by ' + fmtDate(o.placedAt + (o.delivery === 'Express' ? 2 : 4) * 86400000)}</small>` : `<small class="muted">${st.label}</small>`}</div>
      <div class="oc-acts"><a href="#/order/${o.id}" class="btn btn-ghost btn-sm">${sg < 4 && !o.status ? 'Track order' : 'View details'}</a></div>
    </div></article>`;
}

VIEWS.order = () => {
  const o = S.orders.find(x => x.id === (route.id || '').toUpperCase());
  const u = me();
  if (!o) return `<div class="container narrow">${empty('bag', 'Order not found', `We couldn't find an order with ID “${esc(route.id)}”. Check the ID and try again.`, '<a href="#/orders" class="btn btn-primary">Back to orders</a>')}</div>`;
  const owner = u && (u.id === o.userId || u.role === 'admin');
  const st = statusOf(o), sg = stageOf(o), placed = route.q.get('placed');
  const step = o.delivery === 'Express' ? .5 : 1;
  const eta = i => o.manual ? o.placedAt + [0, .1, 1, 2.6, 3.4][i] * step * 86400000 : o.placedAt + (i <= sg ? i * STAGE_MS : [0, .1, 1, 2.6, 3.4][i] * step * 86400000);
  const canCancel = owner && !o.status && sg < 2;
  const canReturn = owner && !o.status && sg === 4 && Date.now() - o.placedAt < 34 * 86400000;
  return `<div class="container narrow">
    ${placed ? `<div class="success-hero"><div class="burst">${ICONS.check}</div><h1>Thank you! Your order is confirmed.</h1><p>Order <b>#${o.id}</b> has been placed. A confirmation has been sent to ${esc(me()?.email || 'your email')}.</p><div class="row-c"><a href="#/shop" class="btn btn-primary">Continue shopping</a><a href="#/orders" class="btn btn-ghost">View all orders</a></div></div>` : crumbs([['Home', '#/'], ['Orders', '#/orders'], ['#' + o.id, '']])}
    <div class="row-between od-head"><div><h1 class="h2">Order #${o.id}</h1><span class="muted">Placed ${fmtDT(o.placedAt)} · ${o.items.length} item${o.items.length > 1 ? 's' : ''}</span></div><span class="pill pill-${st.tone} lg" data-live-status="${o.id}">${st.label}</span></div>

    <section class="card-box tracker-box">
      ${o.status === 'cancelled' ? `<div class="alert alert-err">${ICONS.info} This order was cancelled on ${fmtDate(o.cancelledAt || o.placedAt)}. ${o.payment.includes('Cash') ? '' : 'Your refund of ' + money(o.total) + ' will be credited in 5–7 business days.'}</div>` :
      o.status === 'return' ? `<div class="alert alert-warn">${ICONS.refresh} ${o.returnType === 'exchange' ? `Exchange to size ${esc(o.exchangeSize)} requested` : 'Return requested'} on ${fmtDate(o.returnAt)} · Reason: ${esc(o.returnReason)}. Pickup will be scheduled within 48 hours.</div>` : ''}
      <ol class="tracker${o.status === 'cancelled' ? ' muted-track' : ''}" id="tracker" data-order="${o.id}">${ORDER_STAGES.map((s, i) => `<li class="${i < sg ? 'done' : i === sg ? 'on' : ''}"><span class="t-dot">${i <= sg ? ICONS.check : ''}</span><b>${s}</b><small>${i <= sg ? fmtDT(eta(i)) : 'Expected ' + fmtDate(eta(i))}</small></li>`).join('')}</ol>
      ${!o.manual && sg < 4 && !o.status ? `<p class="hint">${ICONS.clock} Demo mode: tracking updates automatically every 45 seconds.</p>` : ''}
    </section>

    <div class="od-grid">
      <section class="card-box"><h3>Items</h3><ul class="review-items">${o.items.map(i => `<li><a class="ri-thumb" href="#/product/${i.pid}">${productArt(i.art, i.color[1])}</a><div><b>${esc(i.name)}</b><small>${esc(i.color[0])} · Size ${esc(i.size)} · Qty ${i.qty}</small></div><b>${money(i.price * i.qty)}</b></li>`).join('')}</ul></section>
      <aside class="od-side">
        <section class="card-box"><h3>Delivery address</h3><p><b>${esc(o.address.name)}</b><br>${esc(o.address.line1)}${o.address.line2 ? ', ' + esc(o.address.line2) : ''}<br>${esc(o.address.city)}, ${esc(o.address.state)} – ${esc(o.address.pin)}<br>${esc(o.address.phone)}</p></section>
        <section class="card-box"><h3>Payment</h3><p>${esc(o.payment)}</p>
          <dl class="sum"><div><dt>Subtotal</dt><dd>${money(o.subtotal)}</dd></div>${o.discount ? `<div class="good"><dt>Coupon ${esc(o.coupon || '')}</dt><dd>−${money(o.discount)}</dd></div>` : ''}<div><dt>Shipping</dt><dd>${o.shipping ? money(o.shipping) : 'FREE'}</dd></div><div class="total"><dt>Total</dt><dd>${money(o.total)}</dd></div></dl></section>
        ${owner ? `<div class="od-actions">
          ${canReturn ? `<button class="btn btn-primary btn-block" data-act="return-order" data-id="${o.id}">${ICONS.refresh} Return or exchange</button>` : ''}
          ${canCancel ? `<button class="btn btn-ghost btn-block danger" data-act="cancel-order" data-id="${o.id}">Cancel order</button>` : ''}
          <button class="btn btn-ghost btn-block" data-act="buy-again" data-id="${o.id}">${ICONS.bag} Buy again</button>
          <button class="btn btn-text btn-block" data-act="print">${ICONS.print} Download invoice</button>
        </div>` : ''}
      </aside>
    </div>
  </div>`;
};
VIEWS.order.title = () => 'Order #' + route.id;

/* ---------------- WISHLIST ---------------- */
VIEWS.wishlist = () => {
  const list = wish().map(P).filter(Boolean);
  return `<div class="container">
    ${crumbs([['Home', '#/'], ['Wishlist', '']])}
    <div class="row-between"><h1>Wishlist <span class="muted">(${list.length})</span></h1>${!me() && list.length ? `<span class="muted">${ICONS.info} <a href="#/login?next=%23%2Fwishlist">Sign in</a> to sync your wishlist across devices</span>` : ''}</div>
    ${list.length ? `<div class="pgrid">${list.map(p => `<div class="wish-cell">${card(p)}<div class="wish-acts">${stockOf(p) ? `<button class="btn btn-primary btn-sm btn-block" data-act="quick-add" data-id="${p.id}">Move to bag</button>` : '<button class="btn btn-ghost btn-sm btn-block" disabled>Out of stock</button>'}</div></div>`).join('')}</div>`
      : empty('dress', 'Your wishlist is empty', 'Tap the heart on any product to save it here for later.', '<a href="#/shop" class="btn btn-primary">Discover styles</a>')}
    ${(() => { const r = recommendations(4); return `<section class="section">${sectionHead('Inspiration', r.personal ? 'Picked for you' : 'Trending now')}${grid(r.list)}</section>`; })()}
  </div>`;
};
VIEWS.wishlist.title = 'Wishlist';

/* ---------------- LOGIN / REGISTER ---------------- */
VIEWS.login = () => {
  if (me()) { location.replace(route.q.get('next') || '#/account'); return null; }
  const tab = route.q.get('tab') === 'register' ? 'register' : 'login';
  return `<div class="auth">
    <div class="auth-art" aria-hidden="true">
      <div class="auth-tiles">${productArt('dress', '#c97b63')}${productArt('watch', '#7b8794')}${productArt('sneaker', '#c44536')}${productArt('bag', '#a0522d')}</div>
      <div class="auth-quote"><span class="logo logo-light">Style<span>Hub</span></span><p>“Members get early access to flash sales, faster checkout and recommendations that actually fit.”</p></div>
    </div>
    <div class="auth-panel">
      <div class="auth-box">
        <div class="tabs full" role="tablist"><a role="tab" class="tab${tab === 'login' ? ' on' : ''}" aria-selected="${tab === 'login'}" href="#/login${route.q.get('next') ? '?next=' + encodeURIComponent(route.q.get('next')) : ''}">Sign in</a><a role="tab" class="tab${tab === 'register' ? ' on' : ''}" aria-selected="${tab === 'register'}" href="#/login?tab=register${route.q.get('next') ? '&next=' + encodeURIComponent(route.q.get('next')) : ''}">Create account</a></div>
        ${tab === 'login' ? `
        <form id="loginForm" novalidate>
          <h1 class="h2">Welcome back</h1><p class="muted">Sign in to track orders, see your wishlist and check out faster.</p>
          <div class="field"><label for="l_email">Email</label><input id="l_email" type="email" autocomplete="email" required autofocus></div>
          <div class="field"><label for="l_pass">Password</label><div class="pw"><input id="l_pass" type="password" autocomplete="current-password" required><button type="button" class="linkish" data-act="toggle-pw">Show</button></div></div>
          <div class="row-between"><label class="check"><input type="checkbox" checked> Keep me signed in</label><button type="button" class="linkish" data-act="forgot">Forgot password?</button></div>
          <button class="btn btn-primary btn-lg btn-block">Sign in</button>
          <div class="demo-box"><span>${ICONS.info} Demo accounts</span><button type="button" class="chip" data-act="demo" data-e="demo@stylehub.com" data-p="demo123">Customer</button><button type="button" class="chip" data-act="demo" data-e="admin@stylehub.com" data-p="admin123">Admin</button></div>
        </form>` : `
        <form id="registerForm" novalidate>
          <h1 class="h2">Join StyleHub</h1><p class="muted">Create an account and get <b>₹200 off</b> your first order with WELCOME200.</p>
          <div class="field"><label for="r_name">Full name</label><input id="r_name" autocomplete="name" required autofocus></div>
          <div class="form-grid"><div class="field"><label for="r_email">Email</label><input id="r_email" type="email" autocomplete="email" required></div>
          <div class="field"><label for="r_phone">Mobile</label><input id="r_phone" inputmode="numeric" maxlength="10" autocomplete="tel" required></div></div>
          <div class="field"><label for="r_pass">Password</label><div class="pw"><input id="r_pass" type="password" autocomplete="new-password" required><button type="button" class="linkish" data-act="toggle-pw">Show</button></div><div class="pw-meter"><span id="pwBar"></span></div><small class="muted" id="pwHint">At least 6 characters, with a number.</small></div>
          <div class="field"><label for="r_pass2">Confirm password</label><input id="r_pass2" type="password" autocomplete="new-password" required></div>
          <label class="check"><input type="checkbox" id="r_terms"> I agree to the Terms of Use and Privacy Policy</label>
          <button class="btn btn-primary btn-lg btn-block">Create account</button>
        </form>`}
      </div>
    </div>
  </div>`;
};
VIEWS.login.title = 'Sign in';
VIEWS.login.after = () => {
  const pw = $('#r_pass'); if (!pw) return;
  pw.addEventListener('input', () => {
    const v = pw.value; let s = 0; if (v.length >= 6) s++; if (/\d/.test(v)) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/[^\w]/.test(v) || v.length >= 10) s++;
    $('#pwBar').style.width = s * 25 + '%'; $('#pwBar').dataset.s = s;
    $('#pwHint').textContent = ['Too short', 'Weak', 'Okay', 'Good', 'Strong'][s] + ' password';
  });
};
function login(user) {
  const guestCart = S.carts.guest || [], guestWish = S.wish.guest || [];
  S.session = user.id;
  const c = cartRaw();
  guestCart.forEach(g => { const ex = c.find(i => i.key === g.key); if (ex) ex.qty = Math.min(ex.qty + g.qty, +P(g.pid)?.stock[g.size] || ex.qty); else c.push(g); });
  const w = (S.wish[user.id] ||= []); guestWish.forEach(id => !w.includes(id) && w.push(id));
  S.carts.guest = []; S.wish.guest = [];
  save('session', 'carts', 'wish');
  toast(`Welcome back, ${esc(user.name.split(' ')[0])}!`);
  const next = route.q.get('next');
  location.hash = next || (user.role === 'admin' ? '#/admin' : '#/');
}
function logout() {
  const n = me()?.name.split(' ')[0];
  S.session = null; S.coupon = null; save('session', 'coupon');
  Object.assign(checkout, { step: 1, address: null, payInfo: {} });
  toast(`You've been signed out${n ? ', ' + esc(n) : ''}. See you soon!`, 'info');
  if (['admin', 'account', 'checkout', 'order'].includes(route.name)) location.hash = '#/'; else render(true);
}

/* ---------------- ACCOUNT ---------------- */
VIEWS.account = () => {
  if (!requireLogin('#/account')) return null;
  const u = me(), mine = S.orders.filter(o => o.userId === u.id), a = u.address || {};
  return `<div class="container narrow">
    ${crumbs([['Home', '#/'], ['My account', '']])}
    <div class="acct-hero"><span class="avatar xl">${esc(u.name[0])}</span><div><h1 class="h2">Hello, ${esc(u.name.split(' ')[0])}</h1><p class="muted">${esc(u.email)} · Member since ${fmtDate(u.createdAt)}</p></div>${u.role === 'admin' ? `<a href="#/admin" class="btn btn-dark">${ICONS.grid} Admin dashboard</a>` : ''}</div>
    <div class="stat-row">
      <a href="#/orders" class="stat"><b>${mine.length}</b><span>Orders</span></a>
      <a href="#/orders" class="stat"><b>${mine.filter(o => !o.status && stageOf(o) < 4).length}</b><span>In transit</span></a>
      <a href="#/wishlist" class="stat"><b>${wish().length}</b><span>Wishlist</span></a>
      <div class="stat"><b>${money(sum(mine.filter(o => o.status !== 'cancelled'), o => o.total))}</b><span>Total spent</span></div>
    </div>
    <div class="od-grid">
      <form id="profileForm" class="card-box" novalidate><h3>Profile &amp; address</h3>
        <div class="form-grid">
          <div class="field"><label for="p_name">Full name</label><input id="p_name" value="${esc(u.name)}" required></div>
          <div class="field"><label for="p_phone">Mobile</label><input id="p_phone" value="${esc(u.phone || '')}" inputmode="numeric" maxlength="10"></div>
          <div class="field span2"><label for="p_l1">Address line 1</label><input id="p_l1" value="${esc(a.line1 || '')}"></div>
          <div class="field span2"><label for="p_l2">Address line 2</label><input id="p_l2" value="${esc(a.line2 || '')}"></div>
          <div class="field"><label for="p_city">City</label><input id="p_city" value="${esc(a.city || '')}"></div>
          <div class="field"><label for="p_pin">Pincode</label><input id="p_pin" value="${esc(a.pin || '')}" inputmode="numeric" maxlength="6"></div>
        </div><button class="btn btn-primary">Save changes</button></form>
      <aside class="od-side">
        <nav class="card-box acct-links">
          <a href="#/orders">${ICONS.box}<span>Orders &amp; tracking</span>${ICONS.chevR}</a>
          <a href="#/wishlist">${ICONS.heart}<span>Wishlist</span>${ICONS.chevR}</a>
          <a href="#/cart">${ICONS.bag}<span>Shopping bag</span>${ICONS.chevR}</a>
          <button data-act="modal" data-modal="returns">${ICONS.refresh}<span>Returns policy</span>${ICONS.chevR}</button>
        </nav>
        <button class="btn btn-ghost btn-block" data-act="logout">${ICONS.logout} Sign out</button>
        <a class="btn btn-text btn-block" href="#/goodbye">${ICONS.door} Leave site</a>
      </aside>
    </div>
  </div>`;
};
VIEWS.account.title = 'My account';

/* ---------------- LEAVE SITE ---------------- */
VIEWS.goodbye = () => {
  const c = sum(cartItems(), i => i.qty), w = wish().length, u = me();
  return `<div class="bye">
    <div class="bye-card">
      <a href="#/" class="logo">Style<span>Hub</span></a>
      <div class="bye-art">${productArt('bag', '#c97b63', { noBg: true })}</div>
      <h1>Thanks for visiting${u ? ', ' + esc(u.name.split(' ')[0]) : ''}!</h1>
      <p>${c || w ? `Don't worry — your <b>${c} bag item${c === 1 ? '' : 's'}</b> and <b>${w} wishlist item${w === 1 ? '' : 's'}</b> are saved for when you come back.` : 'We hope to see you again soon. New arrivals drop every week.'}</p>
      <div class="row-c"><a href="#/" class="btn btn-primary btn-lg">Return to StyleHub</a>${u ? `<button class="btn btn-ghost btn-lg" data-act="logout-leave">Sign out &amp; leave</button>` : ''}</div>
      <small class="muted">You can safely close this tab now.</small>
    </div>
  </div>`;
};
VIEWS.goodbye.title = 'See you soon';

VIEWS.notfound = () => `<div class="container">${empty('cap', 'Page not found', "The page you're looking for doesn't exist or has moved.", '<a href="#/" class="btn btn-primary">Go home</a>')}</div>`;

/* ================= ADMIN ================= */
let adminSearch = '', adminCat = '', expandedCustomer = null;
VIEWS.admin = () => {
  if (!requireLogin('#/admin', 'Admin sign-in required')) return null;
  if (!isAdmin()) return `<div class="container">${empty('cap', 'Admins only', 'Your account does not have access to the admin dashboard.', '<a href="#/" class="btn btn-primary">Back to store</a>')}</div>`;
  const tab = route.q.get('tab') || 'dashboard';
  const tabs = [['dashboard', 'Dashboard', ICONS.grid], ['products', 'Products', ICONS.tag], ['add', 'Add product', ICONS.plus], ['orders', 'Orders', ICONS.box], ['customers', 'Customers', ICONS.users]];
  return `<div class="admin">
    <aside class="admin-nav"><div class="admin-brand"><span class="logo">Style<span>Hub</span></span><small>Admin console</small></div>
      <nav>${tabs.map(([k, l, ic]) => `<a href="#/admin?tab=${k}" class="${tab === k ? 'on' : ''}" ${tab === k ? 'aria-current="page"' : ''}>${ic}<span>${l}</span></a>`).join('')}</nav>
      <a href="#/" class="admin-back">${ICONS.chevL}<span>View storefront</span></a></aside>
    <section class="admin-main">${({ dashboard: adminDash, products: adminProducts, add: adminAdd, orders: adminOrders, customers: adminCustomers }[tab] || adminDash)()}</section>
  </div>`;
};
VIEWS.admin.title = 'Admin';
VIEWS.admin.after = () => { if (route.q.get('tab') === 'add') updatePreview(); };

function adminDash() {
  const live = S.orders.filter(o => o.status !== 'cancelled');
  const revenue = sum(live, o => o.total);
  const custs = new Set(S.orders.map(o => o.userId)).size;
  const low = S.products.filter(p => stockOf(p) <= 6).sort((a, b) => stockOf(a) - stockOf(b));
  const cats = sortedCategories(); const maxPop = Math.max(...cats.map(c => c.popularity), 1);
  return `<div class="admin-head"><div><h1 class="h2">Dashboard</h1><p class="muted">Store overview · ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div><a href="#/admin?tab=add" class="btn btn-primary">${ICONS.plus} Add product</a></div>
  <div class="kpis">
    <div class="kpi"><span>Revenue</span><b>${money(revenue)}</b><small>${live.length} paid orders</small></div>
    <div class="kpi"><span>Orders</span><b>${S.orders.length}</b><small>${S.orders.filter(o => !o.status && stageOf(o) < 4).length} in progress</small></div>
    <div class="kpi"><span>Customers who checked out</span><b>${custs}</b><small>${S.users.filter(u => u.role === 'customer').length} registered</small></div>
    <div class="kpi"><span>Products</span><b>${S.products.length}</b><small class="${low.length ? 'txt-warn' : ''}">${low.length} low on stock</small></div>
  </div>
  <div class="admin-grid">
    <section class="card-box"><h3>Category popularity <small class="muted">(units sold)</small></h3><p class="muted sm">This ranking controls the category order shown to shoppers.</p>
      <div class="hbars">${cats.map((c, i) => `<div class="hbar"><span>${i + 1}. ${c.id}</span><div class="bar"><span style="width:${c.popularity / maxPop * 100}%"></span></div><b>${c.popularity.toLocaleString('en-IN')}</b></div>`).join('')}</div></section>
    <section class="card-box"><div class="row-between"><h3>Low stock</h3><a href="#/admin?tab=products" class="linkish">Manage</a></div>
      ${low.length ? `<ul class="low-list">${low.slice(0, 6).map(p => `<li><span class="ri-thumb sm">${productArt(p.art, p.colors[0][1])}</span><span>${esc(p.name)}<small>${p.id}</small></span><span class="pill pill-${stockOf(p) ? 'warn' : 'err'}">${stockOf(p)} left</span><button class="btn btn-ghost btn-sm" data-act="restock" data-id="${p.id}">Restock +10</button></li>`).join('')}</ul>` : '<p class="muted">All products are well stocked.</p>'}</section>
  </div>
  <section class="card-box"><div class="row-between"><h3>Recent orders</h3><a href="#/admin?tab=orders" class="linkish">All orders</a></div>${ordersTable(S.orders.slice(0, 5))}</section>`;
}

function adminProducts() {
  const q = adminSearch.toLowerCase();
  const list = S.products.filter(p => (!adminCat || p.category === adminCat) && (!q || (p.name + p.id + p.brand + p.sub).toLowerCase().includes(q)));
  return `<div class="admin-head"><div><h1 class="h2">Products</h1><p class="muted">Edit prices inline, update descriptions or remove items.</p></div><a href="#/admin?tab=add" class="btn btn-primary">${ICONS.plus} Add product</a></div>
  <div class="admin-tools"><div class="field inline grow">${ICONS.search}<label class="sr-only" for="admQ">Search products</label><input id="admQ" placeholder="Search by name, ID, brand…" value="${esc(adminSearch)}"></div>
    <select id="admCat" aria-label="Filter by category"><option value="">All categories</option>${CATEGORIES.map(c => `<option ${adminCat === c.id ? 'selected' : ''}>${c.id}</option>`).join('')}</select><span class="muted">${list.length} items</span></div>
  <div class="table-wrap card-box flush"><table class="tbl admin-tbl">
    <thead><tr><th>Product</th><th>Category</th><th>Price (₹)</th><th>MRP</th><th>Stock</th><th>Sold</th><th class="r">Actions</th></tr></thead>
    <tbody>${list.map(p => { const s = stockOf(p); return `<tr>
      <td><div class="tp"><span class="ri-thumb sm">${productArt(p.art, p.colors[0][1])}</span><div><b>${esc(p.name)}</b><small>${p.id} · ${esc(p.brand)}${p.flash ? ' · ⚡ Flash' : ''}</small></div></div></td>
      <td>${p.category}<small class="block muted">${esc(p.sub)}</small></td>
      <td><label class="sr-only" for="pr_${p.id}">Price for ${esc(p.name)}</label><input class="price-edit" id="pr_${p.id}" type="number" min="1" value="${p.price}" data-act-change="admin-price" data-id="${p.id}"></td>
      <td class="muted">${money(p.mrp)}</td>
      <td><span class="pill pill-${!s ? 'err' : s <= 6 ? 'warn' : 'ok'}">${s}</span></td>
      <td>${p.sold.toLocaleString('en-IN')}</td>
      <td class="r nowrap"><button class="icon-btn sm" data-act="admin-edit" data-id="${p.id}" aria-label="Edit ${esc(p.name)}" title="Edit">${ICONS.edit}</button><a class="icon-btn sm" href="#/product/${p.id}" aria-label="View ${esc(p.name)}" title="View">${ICONS.eye}</a><button class="icon-btn sm danger" data-act="admin-del" data-id="${p.id}" aria-label="Delete ${esc(p.name)}" title="Delete">${ICONS.trash}</button></td>
    </tr>`; }).join('') || `<tr><td colspan="7" class="center muted">No products match.</td></tr>`}</tbody></table></div>`;
}

let addDraft = { category: 'Women', art: 'dress', color: '#8a6fb0' };
function adminAdd() {
  const d = addDraft, sizes = sizesFor(d.category, d.art);
  return `<div class="admin-head"><div><h1 class="h2">Add new product</h1><p class="muted">New items appear in the store immediately.</p></div></div>
  <div class="add-layout">
    <form id="addForm" class="card-box" novalidate>
      <h3>Basic details</h3>
      <div class="form-grid">
        <div class="field span2"><label for="n_name">Product name</label><input id="n_name" name="name" placeholder="e.g. Cotton Poplin Shirt Dress" value="${esc(d.name || '')}" required></div>
        <div class="field"><label for="n_brand">Brand</label><input id="n_brand" name="brand" value="${esc(d.brand || '')}" placeholder="StyleHub Studio" required></div>
        <div class="field"><label for="n_cat">Category</label><select id="n_cat" name="category">${CATEGORIES.map(c => `<option ${d.category === c.id ? 'selected' : ''}>${c.id}</option>`).join('')}</select></div>
        <div class="field"><label for="n_sub">Subcategory</label><input id="n_sub" name="sub" list="subList" value="${esc(d.sub || '')}" placeholder="Choose or type new" required><datalist id="subList">${subsOf(d.category).map(s => `<option value="${esc(s)}">`).join('')}</datalist></div>
        <div class="field"><label for="n_occ">Occasion</label><select id="n_occ" name="occasion">${OCCASIONS.map(o => `<option ${d.occasion === o.id ? 'selected' : ''}>${o.id}</option>`).join('')}</select></div>
      </div>
      <h3 class="mt">Pricing</h3>
      <div class="form-grid">
        <div class="field"><label for="n_price">Selling price (₹)</label><input id="n_price" name="price" type="number" min="1" value="${esc(d.price || '')}" required></div>
        <div class="field"><label for="n_mrp">MRP (₹)</label><input id="n_mrp" name="mrp" type="number" min="1" value="${esc(d.mrp || '')}" required></div>
      </div>
      <label class="switch"><input type="checkbox" name="flash" ${d.flash ? 'checked' : ''}><span class="track"></span>Include in today's flash sale</label>
      <h3 class="mt">Appearance</h3>
      <div class="form-grid">
        <div class="field"><label for="n_art">Product type (image)</label><select id="n_art" name="art">${Object.keys(ART_SHAPES).map(a => `<option ${d.art === a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
        <div class="field"><label for="n_cname">Colour name</label><div class="color-in"><input type="color" id="n_color" name="color" value="${d.color}" aria-label="Colour"><input id="n_cname" name="cname" value="${esc(d.cname || '')}" placeholder="e.g. Lavender" required></div></div>
      </div>
      <h3 class="mt">Description</h3>
      <div class="field"><label for="n_desc" class="sr-only">Description</label><textarea id="n_desc" name="description" rows="4" placeholder="Fabric, fit and what makes it special…" required>${esc(d.description || '')}</textarea></div>
      <h3 class="mt">Stock by size</h3>
      <div class="stock-grid">${sizes.map(s => `<div class="field"><label for="st_${s.replace(/\W/g, '')}">${esc(s)}</label><input id="st_${s.replace(/\W/g, '')}" type="number" min="0" name="stock_${esc(s)}" value="${d['stock_' + s] ?? 10}"></div>`).join('')}</div>
      <div class="row-end mt"><button type="button" class="btn btn-ghost" data-act="reset-add">Reset</button><button class="btn btn-primary btn-lg">${ICONS.plus} Publish product</button></div>
    </form>
    <aside class="add-preview"><span class="eyebrow">Live preview</span><div id="addPreview"></div><p class="hint">${ICONS.info} This is how the product card will look to shoppers.</p></aside>
  </div>`;
}
function readAddForm() {
  const f = $('#addForm'); if (!f) return addDraft;
  const fd = new FormData(f);
  const d = { ...addDraft };
  ['name', 'brand', 'category', 'sub', 'occasion', 'price', 'mrp', 'art', 'color', 'cname', 'description'].forEach(k => d[k] = (fd.get(k) || '').toString());
  d.flash = !!fd.get('flash');
  for (const [k, v] of fd.entries()) if (k.startsWith('stock_')) d[k] = v;
  return d;
}
function updatePreview() {
  const d = addDraft = readAddForm();
  const sizes = sizesFor(d.category, d.art), stock = {}; sizes.forEach(s => stock[s] = +(d['stock_' + s] ?? 10) || 0);
  const fake = { id: 'NEW', name: d.name || 'Product name', brand: d.brand || 'Brand', price: +d.price || 0, mrp: Math.max(+d.mrp || 0, +d.price || 0), art: d.art, colors: [[d.cname || 'Colour', d.color]], rating: 0, flash: d.flash, stock, sizes };
  const el = $('#addPreview'); if (el) el.innerHTML = card(fake).replace(/href="#\/product\/NEW"/g, 'href="javascript:void 0"').replace(/data-act="(wish|quick-add)"/g, 'data-act="noop"');
}

function ordersTable(list) {
  if (!list.length) return '<p class="muted">No orders yet.</p>';
  return `<div class="table-wrap"><table class="tbl admin-tbl"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>
    ${list.map(o => { const u = S.users.find(x => x.id === o.userId), st = statusOf(o); return `<tr>
      <td><a href="#/order/${o.id}"><b>#${o.id}</b></a></td><td>${esc(u?.name || o.address.name)}<small class="block muted">${esc(u?.email || '')}</small></td>
      <td class="nowrap">${fmtDate(o.placedAt)}</td><td>${sum(o.items, i => i.qty)}</td><td><b>${money(o.total)}</b></td><td class="muted">${esc(o.payment)}</td>
      <td>${o.status ? `<span class="pill pill-${st.tone}">${st.label}</span>` : `<label class="sr-only" for="os_${o.id}">Status</label><select id="os_${o.id}" class="status-sel" data-act-change="admin-status" data-id="${o.id}">${ORDER_STAGES.map((s, i) => `<option value="${i}" ${stageOf(o) === i ? 'selected' : ''}>${s}</option>`).join('')}<option value="cancel">Cancel order</option></select>`}</td></tr>`; }).join('')}
  </tbody></table></div>`;
}
function adminOrders() {
  return `<div class="admin-head"><div><h1 class="h2">Orders</h1><p class="muted">Update fulfilment status — customers see changes instantly in tracking.</p></div></div>
    <section class="card-box flush">${ordersTable(S.orders)}</section>`;
}
function adminCustomers() {
  const buyers = [...new Set(S.orders.map(o => o.userId))].map(id => {
    const u = S.users.find(x => x.id === id), os = S.orders.filter(o => o.userId === id);
    return { u, os, spent: sum(os.filter(o => o.status !== 'cancelled'), o => o.total), last: Math.max(...os.map(o => o.placedAt)), addr: os[0].address };
  }).sort((a, b) => b.last - a.last);
  return `<div class="admin-head"><div><h1 class="h2">Customers</h1><p class="muted">Everyone who has checked out — ${buyers.length} customer${buyers.length === 1 ? '' : 's'}.</p></div></div>
  <section class="card-box flush"><div class="table-wrap"><table class="tbl admin-tbl">
    <thead><tr><th>Customer</th><th>Contact</th><th>Shipping address</th><th>Orders</th><th>Total spent</th><th>Last order</th><th></th></tr></thead>
    <tbody>${buyers.map(b => `<tr>
      <td><div class="tp"><span class="avatar">${esc((b.u?.name || b.addr.name)[0])}</span><div><b>${esc(b.u?.name || b.addr.name)}</b><small>Since ${fmtDate(b.u?.createdAt || b.last)}</small></div></div></td>
      <td>${esc(b.u?.email || '—')}<small class="block muted">${esc(b.addr.phone || b.u?.phone || '')}</small></td>
      <td class="addr-cell">${esc(b.addr.line1)}, ${esc(b.addr.city)}<small class="block muted">${esc(b.addr.state)} – ${esc(b.addr.pin)}</small></td>
      <td>${b.os.length}</td><td><b>${money(b.spent)}</b></td><td class="nowrap">${fmtDate(b.last)}</td>
      <td><button class="btn btn-ghost btn-sm" data-act="toggle-cust" data-id="${b.u?.id}" aria-expanded="${expandedCustomer === b.u?.id}">${expandedCustomer === b.u?.id ? 'Hide' : 'Orders'}</button></td></tr>
      ${expandedCustomer === b.u?.id ? `<tr class="sub-row"><td colspan="7"><ul class="cust-orders">${b.os.map(o => `<li><a href="#/order/${o.id}">#${o.id}</a><span>${fmtDate(o.placedAt)}</span><span>${o.items.map(i => esc(i.name) + ' ×' + i.qty).join(', ')}</span><b>${money(o.total)}</b><span class="pill pill-${statusOf(o).tone}">${statusOf(o).label}</span></li>`).join('')}</ul></td></tr>` : ''}`).join('')}
    </tbody></table></div></section>`;
}
function editProductModal(id) {
  const p = P(id);
  openModal(`<form id="editForm" data-id="${p.id}" novalidate>
    <div class="edit-head"><span class="ri-thumb">${productArt(p.art, p.colors[0][1])}</span><div><h3>Edit product</h3><small class="muted">${p.id} · ${p.category} › ${esc(p.sub)}</small></div></div>
    <div class="field"><label for="e_name">Name</label><input id="e_name" value="${esc(p.name)}" required></div>
    <div class="form-grid"><div class="field"><label for="e_price">Selling price (₹)</label><input id="e_price" type="number" min="1" value="${p.price}" required></div>
    <div class="field"><label for="e_mrp">MRP (₹)</label><input id="e_mrp" type="number" min="1" value="${p.mrp}" required></div></div>
    <div class="field"><label for="e_desc">Description</label><textarea id="e_desc" rows="4" required>${esc(p.description)}</textarea></div>
    <fieldset class="fgroup"><legend>Stock by size</legend><div class="stock-grid">${p.sizes.map((s, i) => `<div class="field"><label for="es_${i}">${esc(s)}</label><input id="es_${i}" type="number" min="0" data-size="${esc(s)}" value="${p.stock[s] || 0}"></div>`).join('')}</div></fieldset>
    <label class="switch"><input type="checkbox" id="e_flash" ${p.flash ? 'checked' : ''}><span class="track"></span>Flash sale item</label>
    <div class="row-end mt"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary">Save changes</button></div>
  </form>`, 'modal-md');
}
function returnModal(id) {
  const o = S.orders.find(x => x.id === id);
  const sizes = P(o.items[0].pid)?.sizes || [];
  openModal(`<form id="returnForm" data-id="${o.id}" novalidate><h3>Return or exchange</h3><p class="muted">Order #${o.id} · free pickup from your address</p>
    <div class="radio-cards"><label class="rcard"><input type="radio" name="rtype" value="return" checked><span><b>Return for refund</b><small>Refund to original payment in 5–7 days</small></span></label>
    <label class="rcard"><input type="radio" name="rtype" value="exchange"><span><b>Exchange size</b><small>We'll ship the new size after pickup</small></span></label></div>
    <div class="field" id="exSizeWrap" hidden><label for="exSize">New size</label><select id="exSize">${sizes.map(s => `<option>${esc(s)}</option>`).join('')}</select></div>
    <div class="field"><label for="rReason">Reason</label><select id="rReason" required><option value="">Select a reason</option><option>Size too small</option><option>Size too large</option><option>Not as described</option><option>Quality not as expected</option><option>Received wrong item</option><option>Changed my mind</option></select></div>
    <div class="row-end mt"><button type="button" class="btn btn-ghost" data-act="close-modal">Cancel</button><button class="btn btn-primary">Submit request</button></div></form>`, 'modal-md');
}

/* ================= EVENTS ================= */
document.addEventListener('click', e => {
  if (!e.target.closest('#accountWrap')) toggleAccount(false);
  if (!e.target.closest('#searchWrap')) hideSuggest();
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const a = t.dataset.act, id = t.dataset.id;
  const acts = {
    noop: () => e.preventDefault(),
    wish: () => { e.preventDefault(); toggleWish(id); },
    'quick-add': () => { e.preventDefault(); quickAdd(id); },
    'qa-color': () => { qa.color = +t.dataset.i; drawQuick(); },
    'qa-size': () => { qa.size = t.dataset.size; drawQuick(); },
    'qa-add': () => { if (addToCart(qa.pid, qa.size, qa.color, 1, true)) { closeModal(); if (route.name === 'wishlist') toggleWishSilent(qa.pid); toast(`Added to bag · ${esc(P(qa.pid).name)}`, 'ok', { href: '#/cart', label: 'View bag' }); openDrawer('cartDrawer'); } },
    'close-modal': () => closeModal(),
    'close-modal-nav': () => closeModal(),
    'confirm-ok': () => { const cb = confirmCb; closeModal(); cb?.(); },
    modal: () => { e.preventDefault(); openModal(INFO[t.dataset.modal](), 'modal-md'); },
    'sg-tab': () => { $$('.modal .tab').forEach(b => { b.classList.toggle('on', b === t); b.setAttribute('aria-selected', b === t); }); $('#sgBody').innerHTML = sizeTable(t.dataset.t); },
    'cart-qty': () => setQty(t.dataset.key, +t.dataset.d),
    'cart-remove': () => removeItem(t.dataset.key),
    'cart-to-wish': () => { const it = cartRaw().find(i => i.key === t.dataset.key); if (!it) return; if (!wish().includes(it.pid)) { (S.wish[ck()] ||= []).push(it.pid); save('wish'); } removeItem(it.key, true); toast('Moved to wishlist'); },
    'use-coupon': () => applyCoupon(t.dataset.code),
    'rm-coupon': () => { S.coupon = null; save('coupon'); refreshCartViews(); toast('Coupon removed', 'info'); },
    'pdp-color': () => { pdp.color = +t.dataset.i; pdp.view = 0; render(true); },
    'pdp-size': () => { pdp.size = t.dataset.size; pdp.qty = 1; render(true); },
    'pdp-view': () => { pdp.view = +t.dataset.i; render(true); },
    'pdp-qty': () => { const p = P(pdp.id), max = pdp.size ? +p.stock[pdp.size] || 0 : 10; const n = pdp.qty + +t.dataset.d; if (n < 1) return; if (n > max) return toast(`Only ${max} available in size ${pdp.size}`, 'err'); pdp.qty = n; render(true); },
    'pdp-add': () => { if (!pdp.size) { toast('Please select a size', 'err'); $('.sizes')?.classList.add('shake'); setTimeout(() => $('.sizes')?.classList.remove('shake'), 500); return; } addToCart(pdp.id, pdp.size, pdp.color, pdp.qty); },
    'pdp-buy': () => { if (!pdp.size) { toast('Please select a size', 'err'); return; } if (addToCart(pdp.id, pdp.size, pdp.color, pdp.qty, true)) go('#/checkout'); },
    'pdp-tab': () => { pdp.tab = t.dataset.tab; render(true); if (t.dataset.scroll) $('#pdpTabs')?.scrollIntoView({ behavior: 'smooth' }); },
    'rev-star': () => { pdp.reviewStars = +t.dataset.n; $$('.star-input button').forEach((b, i) => { b.classList.toggle('on', i < pdp.reviewStars); b.setAttribute('aria-checked', i + 1 === pdp.reviewStars); }); },
    'open-filters': () => { filtersOpen = true; $('#filters').classList.add('open'); $('#scrim').hidden = false; $('#scrim').classList.add('show'); document.body.classList.add('no-scroll'); },
    'close-filters': () => { filtersOpen = false; closeDrawers(); },
    'clear-filters': () => { const q = route.q.get('q'); navShop('#/shop' + (q ? '?q=' + encodeURIComponent(q) : '')); },
    'rm-filter': () => {
      const q = new URLSearchParams(route.q), k = t.dataset.k, v = t.dataset.v;
      if (k === 'price') { q.delete('min'); q.delete('max'); } else if (v) { const l = (q.get(k) || '').split(',').filter(x => x && x !== v); l.length ? q.set(k, l.join(',')) : q.delete(k); } else { q.delete(k); if (k === 'cat') q.delete('sub'); }
      navShop('#/shop' + (q.toString() ? '?' + q : ''));
    },
    'price-preset': () => { const f = $('#filterForm'); f.elements.min.value = t.dataset.min; f.elements.max.value = t.dataset.max; navShop(filtersToHash(f)); },
    'co-step': () => { checkout.step = +t.dataset.s; render(); },
    'place-order': () => { t.disabled = true; t.innerHTML = '<span class="spinner"></span> Processing payment…'; setTimeout(placeOrder, 1100); },
    'order-filter': () => { orderFilter = t.dataset.f; render(true); },
    'cancel-order': () => confirmDialog('Cancel this order?', 'Items will be restocked and any payment will be refunded in 5–7 business days.', 'Yes, cancel order', () => {
      const o = S.orders.find(x => x.id === id); o.status = 'cancelled'; o.cancelledAt = Date.now();
      o.items.forEach(i => { const p = P(i.pid); if (p) { p.stock[i.size] = (+p.stock[i.size] || 0) + i.qty; p.sold = Math.max(0, p.sold - i.qty); } });
      save('orders', 'products'); toast('Order cancelled', 'info'); render(true);
    }),
    'return-order': () => returnModal(id),
    'buy-again': () => { const o = S.orders.find(x => x.id === id); let n = 0; o.items.forEach(i => { const p = P(i.pid); if (p && (+p.stock[i.size] || 0) > 0) { const ci = Math.max(0, p.colors.findIndex(c => c[1] === i.color[1])); if (addToCart(p.id, i.size, ci, 1, true)) n++; } }); n ? (toast(`${n} item${n > 1 ? 's' : ''} added to bag`), openDrawer('cartDrawer')) : toast('These items are out of stock right now', 'err'); },
    print: () => window.print(),
    logout: () => { toggleAccount(false); logout(); },
    'logout-leave': () => { S.session = null; save('session'); updateHeader(); render(true); toast('Signed out. Goodbye!', 'info'); },
    'toggle-pw': () => { const i = t.parentElement.querySelector('input'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; t.textContent = show ? 'Hide' : 'Show'; },
    demo: () => { $('#l_email').value = t.dataset.e; $('#l_pass').value = t.dataset.p; $('#loginForm').requestSubmit(); },
    forgot: () => { const em = $('#l_email').value.trim(); toast(em ? `Password reset link sent to ${esc(em)}` : 'Enter your email above first', em ? 'ok' : 'err'); },
    restock: () => { const p = P(id); p.sizes.forEach(s => p.stock[s] = (+p.stock[s] || 0) + 10); save('products'); toast(`${esc(p.name)} restocked`); render(true); },
    'admin-edit': () => editProductModal(id),
    'admin-del': () => { const p = P(id); confirmDialog('Delete product?', `“${esc(p.name)}” (${p.id}) will be permanently removed from the store and from shoppers' bags.`, 'Delete product', () => { S.products = S.products.filter(x => x.id !== id); save('products'); renderChrome(); toast('Product deleted', 'info'); render(true); }); },
    'reset-add': () => { addDraft = { category: 'Women', art: 'dress', color: '#8a6fb0' }; render(true); },
    'toggle-cust': () => { expandedCustomer = expandedCustomer === id ? null : id; render(true); }
  };
  if (acts[a]) acts[a]();
});
function toggleWishSilent(pid) { const l = S.wish[ck()] || []; const i = l.indexOf(pid); if (i >= 0) { l.splice(i, 1); save('wish'); updateHeader(); render(true); } }
function applyCoupon(code) {
  code = (code || '').trim().toUpperCase();
  if (!code) return toast('Enter a coupon code', 'err');
  if (!COUPONS[code]) return toast(`“${esc(code)}” isn't a valid coupon`, 'err');
  const c = COUPONS[code], sub = totals().subtotal;
  if (c.min && sub < c.min) return toast(`${code} needs a minimum order of ${money(c.min)}`, 'err');
  S.coupon = code; save('coupon'); refreshCartViews(); toast(`${code} applied — ${c.label}`);
}

document.addEventListener('change', e => {
  const t = e.target;
  if (t.closest('#filterForm')) {
    const f = $('#filterForm');
    if (t.name === 'cat') $$('input[name="sub"]', f).forEach(x => x.checked = false);
    return navShop(filtersToHash(f));
  }
  if (t.id === 'sortSel') { const f = $('#filterForm'); f.elements.sort.value = t.value; return navShop(filtersToHash(f)); }
  if (t.name === 'pay') { checkout.pay = t.value; stashPay(); return render(true); }
  if (t.name === 'delivery') { checkout.express = t.value === 'express'; stashAddr(); return render(true); }
  if (t.id === 'a_save') checkout.saveAddr = t.checked;
  if (t.name === 'rtype') $('#exSizeWrap').hidden = t.value !== 'exchange';
  if (t.id === 'admCat') { adminCat = t.value; return render(true); }
  if (t.closest('#addForm')) { if (t.name === 'category' || t.name === 'art') { addDraft = readAddForm(); return render(true); } updatePreview(); }
  const a = t.dataset.actChange;
  if (a === 'cart-size') changeSize(t.dataset.key, t.value);
  if (a === 'admin-price') {
    const p = P(t.dataset.id), v = Math.round(+t.value);
    if (!v || v < 1) { t.value = p.price; return toast('Price must be at least ₹1', 'err'); }
    const old = p.price; p.price = v; if (p.mrp < v) p.mrp = v; save('products');
    toast(`${esc(p.name)}: ${money(old)} → ${money(v)}`);
    t.classList.add('saved'); setTimeout(() => t.classList.remove('saved'), 900);
  }
  if (a === 'admin-status') {
    const o = S.orders.find(x => x.id === t.dataset.id);
    if (t.value === 'cancel') { o.status = 'cancelled'; o.cancelledAt = Date.now(); o.items.forEach(i => { const p = P(i.pid); if (p) p.stock[i.size] = (+p.stock[i.size] || 0) + i.qty; }); save('products'); }
    else { o.stage = +t.value; o.manual = true; }
    save('orders'); toast(`Order #${o.id} → ${statusOf(o).label}`); render(true);
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'searchInput') renderSuggest();
  if (t.id === 'admQ') { adminSearch = t.value; clearTimeout(t._d); t._d = setTimeout(() => { render(true); const i = $('#admQ'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); }
  if (t.closest('#addForm')) updatePreview();
  if (t.closest('.field.invalid')) fieldErr(t, '');
  if (['a_phone', 'a_pin', 'r_phone', 'p_phone', 'p_pin', 'pinIn'].includes(t.id)) t.value = t.value.replace(/\D/g, '');
});
function stashAddr() {
  const f = $('#addrForm'); if (!f) return;
  checkout.address = Object.fromEntries(['name', 'phone', 'line1', 'line2', 'city', 'state', 'pin'].map(k => [k, f.elements[k].value.trim()]));
}
function stashPay() {
  const f = $('#payForm'); if (!f) return;
  const pi = checkout.payInfo;
  if ($('#c_num')) { pi.num = $('#c_num').value; pi.cname = $('#c_name').value; pi.exp = $('#c_exp').value; }
  if ($('#u_id')) pi.upi = $('#u_id').value;
  const b = $('input[name="bank"]:checked'); if (b) pi.bank = b.value;
}

document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  const handlers = {
    loginForm() {
      const em = $('#l_email'), pw = $('#l_pass');
      let ok = fieldErr(em, /^\S+@\S+\.\S+$/.test(em.value.trim()) ? '' : 'Enter a valid email address');
      ok = fieldErr(pw, pw.value ? '' : 'Enter your password') && ok;
      if (!ok) return;
      const u = S.users.find(x => x.email.toLowerCase() === em.value.trim().toLowerCase());
      if (!u || u.password !== pw.value) { fieldErr(pw, 'Incorrect email or password'); return; }
      login(u);
    },
    registerForm() {
      const n = $('#r_name'), em = $('#r_email'), ph = $('#r_phone'), p1 = $('#r_pass'), p2 = $('#r_pass2'), terms = $('#r_terms');
      let ok = fieldErr(n, n.value.trim().length >= 2 ? '' : 'Please enter your name');
      ok = fieldErr(em, !/^\S+@\S+\.\S+$/.test(em.value.trim()) ? 'Enter a valid email address' : S.users.some(u => u.email.toLowerCase() === em.value.trim().toLowerCase()) ? 'An account with this email already exists' : '') && ok;
      ok = fieldErr(ph, /^[6-9]\d{9}$/.test(ph.value) ? '' : 'Enter a valid 10-digit mobile number') && ok;
      ok = fieldErr(p1, p1.value.length >= 6 && /\d/.test(p1.value) ? '' : 'Use at least 6 characters including a number') && ok;
      ok = fieldErr(p2, p2.value === p1.value && p2.value ? '' : 'Passwords do not match') && ok;
      if (!terms.checked) { toast('Please accept the terms to continue', 'err'); ok = false; }
      if (!ok) { $('.field.invalid input')?.focus(); return; }
      const u = { id: uid('U'), name: n.value.trim(), email: em.value.trim(), phone: ph.value, password: p1.value, role: 'customer', createdAt: Date.now() };
      S.users.push(u); save('users'); toast('Account created — welcome to StyleHub!'); login(u);
    },
    addrForm() {
      stashAddr(); const a = checkout.address; let ok = true;
      const req = { name: 'Enter the recipient’s name', line1: 'Enter your house / flat details', city: 'Enter your city', state: 'Select a state' };
      Object.entries(req).forEach(([k, m]) => { ok = fieldErr(f.elements[k], a[k] ? '' : m) && ok; });
      ok = fieldErr(f.elements.phone, /^[6-9]\d{9}$/.test(a.phone) ? '' : 'Enter a valid 10-digit mobile number') && ok;
      ok = fieldErr(f.elements.pin, /^[1-9]\d{5}$/.test(a.pin) ? '' : 'Enter a valid 6-digit pincode') && ok;
      if (!ok) { $('.field.invalid input, .field.invalid select')?.focus(); return; }
      checkout.step = 2; render();
    },
    payForm() {
      stashPay(); const pi = checkout.payInfo; let ok = true;
      if (checkout.pay === 'card') {
        const num = (pi.num || '').replace(/\s/g, ''), [mm, yy] = (pi.exp || '').split('/').map(Number);
        const now = new Date(), expOk = mm >= 1 && mm <= 12 && yy && (2000 + yy > now.getFullYear() || (2000 + yy === now.getFullYear() && mm >= now.getMonth() + 1));
        ok = fieldErr($('#c_num'), num.length >= 13 && luhn(num) ? '' : 'Enter a valid card number') && ok;
        ok = fieldErr($('#c_name'), pi.cname.trim() ? '' : 'Enter the name on card') && ok;
        ok = fieldErr($('#c_exp'), expOk ? '' : 'Enter a valid future expiry (MM/YY)') && ok;
        ok = fieldErr($('#c_cvv'), /^\d{3,4}$/.test($('#c_cvv').value) ? '' : 'Enter the 3 or 4-digit CVV') && ok;
      }
      if (checkout.pay === 'upi') ok = fieldErr($('#u_id'), /^[\w.-]{2,}@[a-z]{2,}$/i.test(pi.upi || '') ? '' : 'Enter a valid UPI ID like name@bank');
      if (checkout.pay === 'netbanking' && !pi.bank) { toast('Please choose your bank', 'err'); ok = false; }
      if (!ok) return;
      checkout.step = 3; render();
    },
    couponForm() { applyCoupon($('#couponIn').value); },
    trackForm() { const v = $('#trackId').value.trim().toUpperCase().replace(/^#/, ''); if (!v) return fieldErr($('#trackId'), 'Enter an order ID'); go('#/order/' + v); },
    newsForm() { const i = $('#newsEmail'); if (!fieldErr(i, /^\S+@\S+\.\S+$/.test(i.value) ? '' : 'Enter a valid email')) return; i.value = ''; toast('You’re subscribed! Check your inbox for 10% off.'); },
    pinForm() {
      const v = $('#pinIn').value.trim(), out = $('#pinOut');
      if (!/^[1-9]\d{5}$/.test(v)) { out.className = 'pin-out err'; out.textContent = 'Please enter a valid 6-digit pincode.'; return; }
      const d = new Date(Date.now() + (2 + (+v[5] % 3)) * 86400000);
      out.className = 'pin-out ok'; out.innerHTML = `${ICONS.check} Delivery to <b>${v}</b> by <b>${d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</b> · COD available`;
    },
    reviewForm() {
      const ti = $('#revTitle'), bo = $('#revBody');
      let ok = fieldErr(ti, ti.value.trim() ? '' : 'Add a short headline');
      ok = fieldErr(bo, bo.value.trim().length >= 10 ? '' : 'Write at least 10 characters') && ok;
      if (!ok) return;
      const p = P(pdp.id), u = me();
      p.reviews.push({ id: uid('r'), name: u.name.split(' ')[0] + ' ' + (u.name.split(' ')[1]?.[0] || '') + '.', rating: pdp.reviewStars, title: ti.value.trim(), body: bo.value.trim(), date: Date.now(), verified: S.orders.some(o => o.userId === u.id && o.items.some(i => i.pid === p.id)) });
      save('products'); toast('Thanks! Your review is live.'); render(true);
    },
    profileForm() {
      const u = me(), n = $('#p_name');
      if (!fieldErr(n, n.value.trim() ? '' : 'Name is required')) return;
      if ($('#p_phone').value && !fieldErr($('#p_phone'), /^[6-9]\d{9}$/.test($('#p_phone').value) ? '' : 'Enter a valid mobile number')) return;
      u.name = n.value.trim(); u.phone = $('#p_phone').value;
      u.address = { ...(u.address || {}), line1: $('#p_l1').value.trim(), line2: $('#p_l2').value.trim(), city: $('#p_city').value.trim(), pin: $('#p_pin').value.trim(), state: u.address?.state || '' };
      save('users'); toast('Profile updated'); render(true);
    },
    addForm() {
      const d = readAddForm(); let ok = true;
      ok = fieldErr($('#n_name'), d.name.trim().length >= 3 ? '' : 'Enter a product name') && ok;
      ok = fieldErr($('#n_brand'), d.brand.trim() ? '' : 'Enter a brand') && ok;
      ok = fieldErr($('#n_sub'), d.sub.trim() ? '' : 'Choose a subcategory') && ok;
      ok = fieldErr($('#n_price'), +d.price >= 1 ? '' : 'Enter a valid price') && ok;
      ok = fieldErr($('#n_mrp'), +d.mrp >= +d.price ? '' : 'MRP must be ≥ selling price') && ok;
      ok = fieldErr($('#n_cname'), d.cname.trim() ? '' : 'Name the colour') && ok;
      ok = fieldErr($('#n_desc'), d.description.trim().length >= 15 ? '' : 'Write at least 15 characters') && ok;
      if (!ok) { $('.field.invalid input, .field.invalid textarea')?.focus(); return; }
      const sizes = sizesFor(d.category, d.art), stock = {}; sizes.forEach(s => stock[s] = Math.max(0, +(d['stock_' + s] ?? 0) || 0));
      const maxN = Math.max(1000, ...S.products.map(p => +p.id.slice(1) || 0));
      const np = { id: 'P' + (maxN + 1), name: d.name.trim(), brand: d.brand.trim(), category: d.category, sub: d.sub.trim(), occasion: d.occasion, price: Math.round(+d.price), mrp: Math.round(+d.mrp), art: d.art,
        colors: [[d.cname.trim(), d.color], ...COLOR_PALETTE.filter(c => c[1] !== d.color).slice(0, 2)], sizes, stock, sold: 0, rating: 0, ratingCount: 0, flash: d.flash,
        description: d.description.trim(), highlights: HIGHLIGHTS[d.category === 'Footwear' ? 'footwear' : d.category === 'Accessories' ? 'accessory' : 'default'],
        material: 'See description', reviews: [], createdAt: Date.now() };
      S.products.push(np); save('products'); renderChrome();
      addDraft = { category: d.category, art: d.art, color: '#8a6fb0' };
      toast(`“${esc(np.name)}” published`, 'ok', { href: '#/product/' + np.id, label: 'View' });
      location.hash = '#/admin?tab=products';
    },
    editForm() {
      const p = P(f.dataset.id), price = +$('#e_price').value, mrp = +$('#e_mrp').value, desc = $('#e_desc').value.trim(), name = $('#e_name').value.trim();
      let ok = fieldErr($('#e_name'), name ? '' : 'Name is required');
      ok = fieldErr($('#e_price'), price >= 1 ? '' : 'Enter a valid price') && ok;
      ok = fieldErr($('#e_mrp'), mrp >= price ? '' : 'MRP must be ≥ price') && ok;
      ok = fieldErr($('#e_desc'), desc.length >= 15 ? '' : 'Description is too short') && ok;
      if (!ok) return;
      Object.assign(p, { name, price: Math.round(price), mrp: Math.round(mrp), description: desc, flash: $('#e_flash').checked });
      $$('#editForm [data-size]').forEach(i => p.stock[i.dataset.size] = Math.max(0, +i.value || 0));
      save('products'); closeModal(); toast('Product updated'); render(true);
    },
    returnForm() {
      const o = S.orders.find(x => x.id === f.dataset.id), r = $('#rReason');
      if (!fieldErr(r, r.value ? '' : 'Please choose a reason')) return;
      o.status = 'return'; o.returnType = $('input[name="rtype"]:checked').value; o.returnReason = r.value; o.returnAt = Date.now();
      if (o.returnType === 'exchange') o.exchangeSize = $('#exSize').value;
      save('orders'); closeModal(); toast(o.returnType === 'exchange' ? 'Exchange requested — pickup within 48 hrs' : 'Return requested — pickup within 48 hrs'); render(true);
    }
  };
  handlers[f.id]?.();
});

/* header interactions */
function toggleAccount(open) {
  const m = $('#accountMenu'), b = $('#accountBtn');
  const o = open ?? m.hidden;
  m.hidden = !o; b.setAttribute('aria-expanded', o);
}
$('#accountBtn').addEventListener('click', e => { e.stopPropagation(); toggleAccount(); });
$('#accountMenu').addEventListener('click', e => { if (e.target.closest('a')) toggleAccount(false); });
$('#cartBtn').addEventListener('click', () => openDrawer('cartDrawer'));
$('#menuBtn').addEventListener('click', () => openDrawer('navDrawer'));
$('#scrim').addEventListener('click', () => { filtersOpen = false; closeDrawers(); });
$$('[data-close-drawer]').forEach(b => b.addEventListener('click', closeDrawers));
$('#themeBtn').addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'; S.theme = dark ? 'dark' : 'light'; save('theme'); updateHeader();
});
$('#mSearchBtn').addEventListener('click', () => { document.body.classList.add('m-search'); $('#searchInput').focus(); });
const si = $('#searchInput');
si.addEventListener('focus', renderSuggest);
si.addEventListener('blur', () => setTimeout(() => document.body.classList.remove('m-search'), 200));
si.addEventListener('keydown', e => {
  const rows = $$('#searchSuggest .sug-row, #searchSuggest .sug-all');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (!rows.length) return;
    sugIdx = (sugIdx + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
    rows.forEach((r, i) => r.classList.toggle('hl', i === sugIdx)); rows[sugIdx].scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (sugIdx >= 0 && rows[sugIdx]) location.hash = rows[sugIdx].getAttribute('href');
    else if (si.value.trim()) go('#/shop?q=' + encodeURIComponent(si.value.trim()));
    si.blur(); hideSuggest();
  } else if (e.key === 'Escape') { hideSuggest(); si.blur(); }
});
$('#searchSuggest').addEventListener('click', e => { if (e.target.closest('a')) { hideSuggest(); si.blur(); } });

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#modalRoot.open')) closeModal(); else if ($('.drawer.open, .shop-filters.open')) { filtersOpen = false; closeDrawers(); } toggleAccount(false); }
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); si.focus(); }
  if (e.key === 'Tab' && $('#modalRoot.open')) {
    const f = $$('.modal button, .modal a, .modal input, .modal select, .modal textarea').filter(x => !x.disabled && x.offsetParent);
    if (!f.length) return; const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* live tickers: flash countdown + auto-advancing order tracking */
setInterval(() => {
  const parts = countdownParts();
  $$('[data-cd]').forEach(el => el.textContent = parts[+el.dataset.cd]);
  $$('[data-cd-inline]').forEach(el => el.textContent = parts.join(':'));
  const tr = $('#tracker');
  const watched = tr ? [S.orders.find(o => o.id === tr.dataset.order)] : route.name === 'orders' ? S.orders : [];
  if (watched.some(o => o && !o.manual && !o.status && o._lastStage !== undefined && o._lastStage !== stageOf(o))) render(true);
  watched.forEach(o => { if (o) o._lastStage = stageOf(o); });
}, 1000);

window.addEventListener('scroll', () => $('#header').classList.toggle('scrolled', window.scrollY > 10), { passive: true });
window.addEventListener('hashchange', () => { if (route.name !== 'shop' || parseHash().name !== 'shop') filtersOpen = false; render(); });
window.addEventListener('storage', () => location.reload());

/* boot */
(function boot() {
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = S.theme || (prefersDark ? 'dark' : 'light');
  initIcons();
  renderChrome();
  render();
})();
