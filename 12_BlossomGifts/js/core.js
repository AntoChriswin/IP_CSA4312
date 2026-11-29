/* ==========================================================
   BlossomGifts — shared core
   Icons, data store (localStorage), session, cart, shared header/footer,
   cart drawer, modal & toast helpers. No backend needed.
   ========================================================== */

/* ---------- Icons (inline SVG, Lucide-style) ---------- */
const ICONS = {
  flower: '<circle cx="12" cy="12" r="3"/><path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"/><path d="M12 7.5V9M7.5 12H9M16.5 12H15M12 16.5V15"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  cake: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20M7 8v3M12 8v3M17 8v3M7 4h.01M12 4h.01M17 4h.01"/>',
  basket: '<path d="m15 11-1 9M19 11l-4-7M2 11h20M3.5 11l1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4M4.5 15.5h15M5 11l4-7M9 11l1 9"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  sprout: '<path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8zM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
  bear: '<circle cx="12" cy="13" r="7"/><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="15" r="2"/><path d="M9.5 11h.01M14.5 11h.01"/>',
  lamp: '<path d="M8 2h8l4 10H4L8 2Z"/><path d="M12 12v6M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  star: '<path d="M11.5 2.9a.6.6 0 0 1 1 0l2.6 5.3 5.8.8a.6.6 0 0 1 .3 1l-4.2 4.1 1 5.8a.6.6 0 0 1-.8.6L12 17.8l-5.2 2.7a.6.6 0 0 1-.8-.6l1-5.8-4.2-4.1a.6.6 0 0 1 .3-1l5.8-.8Z"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4Z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  crown: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
  phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  rupee: '<path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3c6.67 0 6.67-10 0-10"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  sparkle: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  bank: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4Z"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
};
function icon(name, cls = 'ico') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}
function hydrateIcons(root = document) {
  root.querySelectorAll('i[data-i]').forEach(el => { el.outerHTML = icon(el.dataset.i, el.className || 'ico'); });
}

/* ---------- Small helpers ---------- */
const DAY = 86400000;
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const toISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isoOffset = n => { const d = today(); d.setDate(d.getDate() + n); return toISO(d); };
const daysUntil = iso => Math.round((new Date(iso + 'T00:00:00') - today()) / DAY);
const fmtDate = iso => iso ? new Date(iso.length === 10 ? iso + 'T00:00:00' : iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fmtDay = iso => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtDateTime = iso => new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const money = n => '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
const uid = p => p + Math.random().toString(36).slice(2, 8).toUpperCase();
const initials = name => (name || '?').split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const qs = k => new URLSearchParams(location.search).get(k);
const slug = s => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ---------- Photos (Unsplash) ---------- */
const PHOTOS = {
  redRoses: '1496062031456-07b8f162a322', roseGarden: '1519378058457-4c29a0a2efac', mixed: '1487530811176-3780de880c2d',
  tulipVase: '1561181286-d3fee7d55364', blush: '1563241527-3004b7be0ffd', rainbow: '1508610048659-a06b669e3321',
  sunflowers: '1455659817273-f96807779a8a', sunflower: '1597848212624-a19eb35e2651', heart: '1526047932273-341f2a7631f9',
  poppies: '1490750967868-88aa4486c946', lily: '1525310072745-f49212b5ac6d', tulip: '1520763185298-1b434c919102',
  daisies: '1574684891174-df6b02ab38d7', giftPink: '1549465220-1a8b9238cd48', giftsRed: '1513885535751-8b9238bd345a',
  giftPattern: '1607344645866-009c320b63e0', chocBox: '1481391319762-47dff72954d9', whiteChoc: '1548907040-4baa42d10919',
  cake: '1578985545062-69928b1d9587', candle: '1602874801007-bd458bb1b8b6', candle2: '1603006905003-be475563bc59',
  kraft: '1512909006721-3d6018887383', balloons: '1530103862676-de8c9debad1d', cactus: '1459411552884-841db9b3cc2a',
  succulent: '1485955900006-10f4d324d411', teddy: '1562040506-a9b32cb51b94', mug: '1514228742587-6b1558fcca3d',
  fruits: '1610832958506-aa56368176cf', honey: '1558642452-9d2a7deb7f62', rings: '1606800052052-a08af7148866',
  vase: '1612196808214-b8e1d6145a8c',
};
function imgUrl(key, w = 600) {
  if (!key) return '';
  if (/^(https?:|data:)/.test(key)) return key;
  const id = PHOTOS[key] || key;
  return `https://images.unsplash.com/photo-${id}?w=${w}&q=72&auto=format&fit=crop`;
}
/* <img> with graceful fallback when offline */
function imgTag(key, alt, w = 600, cls = '') {
  return `<img class="${cls}" src="${imgUrl(key, w)}" alt="${esc(alt)}" loading="lazy" onerror="this.parentNode.classList.add('noimg');this.remove()">`;
}

/* ---------- Taxonomy ---------- */
const OCCASIONS = [
  { id: 'birthday', name: 'Birthday', icon: 'cake' }, { id: 'anniversary', name: 'Anniversary', icon: 'heart' },
  { id: 'love', name: 'Love & Romance', icon: 'heart' }, { id: 'wedding', name: 'Wedding', icon: 'sparkle' },
  { id: 'congrats', name: 'Congratulations', icon: 'star' }, { id: 'thankyou', name: 'Thank You', icon: 'gift' },
  { id: 'getwell', name: 'Get Well Soon', icon: 'leaf' }, { id: 'sympathy', name: 'Sympathy', icon: 'flower' },
  { id: 'housewarming', name: 'Housewarming', icon: 'lamp' },
];
const RECIPIENTS = [
  { id: 'her', name: 'For Her' }, { id: 'him', name: 'For Him' }, { id: 'mom', name: 'For Mom' }, { id: 'dad', name: 'For Dad' },
  { id: 'couple', name: 'For Couples' }, { id: 'friends', name: 'For Friends' }, { id: 'kids', name: 'For Kids' }, { id: 'colleagues', name: 'For Colleagues' },
];
const PRICE_BANDS = [
  { id: 'u500', name: 'Under ₹500', min: 0, max: 499 }, { id: '500-999', name: '₹500 – ₹999', min: 500, max: 999 },
  { id: '1000-1999', name: '₹1,000 – ₹1,999', min: 1000, max: 1999 }, { id: '2000p', name: '₹2,000 & above', min: 2000, max: Infinity },
];
const SLOTS = [
  { id: 'std', name: 'Standard delivery', time: 'Any time, 9 AM – 9 PM', fee: 0, start: 21 },
  { id: 'early', name: 'Early morning', time: '7 AM – 9 AM', fee: 149, start: 7 },
  { id: 'f1', name: 'Fixed time', time: '10 AM – 12 PM', fee: 99, start: 10 },
  { id: 'f2', name: 'Fixed time', time: '1 PM – 3 PM', fee: 99, start: 13 },
  { id: 'f3', name: 'Fixed time', time: '4 PM – 6 PM', fee: 99, start: 16 },
  { id: 'f4', name: 'Fixed time', time: '7 PM – 9 PM', fee: 99, start: 19 },
  { id: 'mid', name: 'Midnight surprise', time: '11:30 PM – 12:30 AM', fee: 249, start: 23 },
];
const SIZES = [{ id: 'std', name: 'Classic', mult: 1 }, { id: 'dlx', name: 'Deluxe', mult: 1.35, note: '+50% stems' }, { id: 'prm', name: 'Grand', mult: 1.8, note: 'Double & vase' }];
const STATUSES = [
  { id: 'placed', name: 'Order placed', icon: 'check' }, { id: 'confirmed', name: 'Confirmed', icon: 'checkCircle' },
  { id: 'arranging', name: 'Being hand-arranged', icon: 'flower' }, { id: 'out', name: 'Out for delivery', icon: 'truck' },
  { id: 'delivered', name: 'Delivered', icon: 'gift' },
];
const TIERS = [
  { id: 'bud', name: 'Bud', min: 0, off: 0 }, { id: 'blossom', name: 'Blossom', min: 1500, off: 5 }, { id: 'bouquet', name: 'Bouquet', min: 4000, off: 10 },
];
const COUPONS = {
  BLOOM10: { type: 'pct', value: 10, min: 0, label: '10% off any order' },
  FIRSTGIFT: { type: 'flat', value: 150, min: 999, label: '₹150 off on orders above ₹999' },
  LOVE20: { type: 'pct', value: 20, min: 1500, label: '20% off Love & Romance gifts above ₹1,500' },
};
const FREE_DELIVERY_ABOVE = 999, STD_FEE = 79;
const CAT_ICONS = { flowers: 'flower', cakes: 'cake', hampers: 'basket', personalised: 'pen', combos: 'layers', plants: 'sprout', toys: 'bear', decor: 'lamp' };

/* ---------- Data store ---------- */
const DB_KEY = 'blossom_db_v1', SESSION_KEY = 'blossom_session', CART_KEY = 'blossom_cart';

function seed() {
  const categories = [
    { id: 'flowers', name: 'Flowers', img: 'mixed', blurb: 'Hand-tied bouquets & boxes', subs: [
      { id: 'roses', name: 'Roses' }, { id: 'mixed', name: 'Mixed Bouquets' }, { id: 'tulips', name: 'Tulips' },
      { id: 'sunflowers', name: 'Sunflowers' }, { id: 'lilies', name: 'Lilies & Exotics' }, { id: 'boxes', name: 'Flower Boxes' }] },
    { id: 'cakes', name: 'Cakes & Chocolates', img: 'cake', blurb: 'Freshly baked, same day', subs: [
      { id: 'cakes', name: 'Cakes' }, { id: 'chocolates', name: 'Chocolates' }] },
    { id: 'hampers', name: 'Gift Baskets & Hampers', img: 'fruits', blurb: 'Curated & generous', subs: [
      { id: 'fruit', name: 'Fruit Baskets' }, { id: 'gourmet', name: 'Gourmet Hampers' }, { id: 'treats', name: 'Treat Boxes' }] },
    { id: 'personalised', name: 'Personalised Gifts', img: 'mug', blurb: 'Names, notes & engraving', subs: [
      { id: 'mugs', name: 'Mugs' }, { id: 'keepsakes', name: 'Engraved Keepsakes' }] },
    { id: 'combos', name: 'Combos', img: 'heart', blurb: 'Flowers + something sweet', subs: [
      { id: 'flowers-cake', name: 'Flowers & Cake' }, { id: 'flowers-choc', name: 'Flowers & Chocolates' }, { id: 'flowers-teddy', name: 'Flowers & Teddy' }] },
    { id: 'plants', name: 'Plants', img: 'succulent', blurb: 'Gifts that keep growing', subs: [
      { id: 'succulents', name: 'Succulents' }, { id: 'cacti', name: 'Cacti' }] },
    { id: 'toys', name: 'Soft Toys & Balloons', img: 'balloons', blurb: 'Add a little joy', subs: [
      { id: 'teddy', name: 'Teddy Bears' }, { id: 'balloons', name: 'Balloons' }] },
    { id: 'decor', name: 'Home & Décor', img: 'candle', blurb: 'Candles, vases & more', subs: [
      { id: 'candles', name: 'Candles' }, { id: 'vases', name: 'Vases' }] },
  ];
  // [id, name, cat, sub, price, mrp, img, occasions, recipients, sold, rating, reviews, badge, desc, includes, personalisable]
  const raw = [
    ['BG101', 'Crimson Romance — 12 Red Roses', 'flowers', 'roses', 899, 1099, 'redRoses', 'love anniversary birthday', 'her couple', 1840, 4.8, 612, 'Bestseller', 'A dozen long-stem red roses, hand-tied with seasonal greens and wrapped in blush paper. The classic way to say "I love you".', ['12 premium red roses', 'Seasonal fillers', 'Blush wrapping & satin ribbon', 'Free message card']],
    ['BG102', 'Garden of Roses Luxury Box', 'flowers', 'boxes', 1999, 2399, 'roseGarden', 'love anniversary wedding', 'her couple', 960, 4.7, 288, 'Premium', 'Thirty velvet-red roses packed tight in a keepsake hat box. Stays fresh for up to 6 days with daily misting.', ['30 red roses', 'Round keepsake hat box', 'Floral foam base', 'Free message card']],
    ['BG103', 'Blush Whisper Bouquet', 'flowers', 'roses', 1299, 1499, 'blush', 'anniversary thankyou birthday wedding', 'her mom', 1210, 4.9, 401, 'Bestseller', 'Soft blush garden roses, spray roses and silver-dollar eucalyptus. Gentle, romantic and wedding-ready.', ['10 blush garden roses', 'Spray roses', 'Eucalyptus', 'Kraft wrap with twine']],
    ['BG104', 'Wild Meadow Mixed Bouquet', 'flowers', 'mixed', 1149, 1349, 'mixed', 'birthday congrats thankyou', 'her mom friends', 1350, 4.8, 455, 'Bestseller', 'A loose, garden-style mix of peach roses, lisianthus, stock and wildflowers — different every week, always lovely.', ['18–20 mixed stems', "Florist's choice of seasonal blooms", 'Hydration pack', 'Free message card']],
    ['BG105', 'Pink Tulips in Glass Vase', 'flowers', 'tulips', 1499, 1699, 'tulipVase', 'birthday love thankyou', 'her mom', 720, 4.7, 190, 'New', 'Fifteen fresh pink tulips arranged in a clear glass vase. Ready to display the moment it arrives.', ['15 pink tulips', 'Clear glass vase', 'Flower food sachet']],
    ['BG106', 'Single Stem Tulip Gift', 'flowers', 'tulips', 349, 399, 'tulip', 'love thankyou', 'her friends colleagues', 410, 4.5, 96, '', 'One perfect pink tulip in a slim sleeve with a handwritten tag. Small gesture, big smile.', ['1 pink tulip', 'Cellophane sleeve', 'Handwritten tag']],
    ['BG107', 'Sunshine Sunflowers', 'flowers', 'sunflowers', 799, 949, 'sunflowers', 'getwell congrats birthday thankyou', 'friends mom dad colleagues', 880, 4.8, 302, '', 'Six bright sunflowers that turn any room toward the light. Our most-sent get-well gift.', ['6 sunflowers', 'Green fillers', 'Yellow wrap & ribbon']],
    ['BG108', 'Golden Single Sunflower', 'flowers', 'sunflowers', 299, 349, 'sunflower', 'thankyou getwell', 'friends colleagues kids', 330, 4.4, 71, '', 'A single giant sunflower, wrapped and ribboned. Perfect desk surprise.', ['1 large sunflower', 'Kraft wrap']],
    ['BG109', 'Spectrum Rainbow Roses', 'flowers', 'roses', 2499, 2899, 'rainbow', 'birthday congrats', 'her friends', 280, 4.6, 84, 'Premium', 'Twenty rare rainbow-dyed roses — every petal a different colour. Guaranteed to start a conversation.', ['20 rainbow roses', 'Black matte wrap', 'Free message card']],
    ['BG110', 'Heart in Bloom Arrangement', 'flowers', 'boxes', 1799, 2099, 'heart', 'love anniversary', 'her couple', 640, 4.8, 210, '', 'Pink roses, carnations and yellow spray roses shaped into a heart. Made for big romantic moments.', ['Heart-shaped arrangement', '25+ stems', 'Floral foam base']],
    ['BG111', 'Pink Lily Elegance', 'flowers', 'lilies', 999, 1149, 'lily', 'sympathy getwell thankyou', 'mom her', 300, 4.6, 88, '', 'Graceful pink Asiatic lilies with soft greens. Calm, fragrant and thoughtful.', ['5 lily stems (15+ blooms)', 'Greens', 'White wrap']],
    ['BG112', 'Daisy Delight Bunch', 'flowers', 'mixed', 649, 749, 'daisies', 'getwell birthday thankyou', 'friends kids', 450, 4.5, 120, '', 'A happy bunch of white daisies and chamomile — light, fresh and cheerful.', ['25 daisy stems', 'Paper wrap & twine']],
    ['BG113', 'Golden Poppy Field Bouquet', 'flowers', 'mixed', 899, 999, 'poppies', 'congrats housewarming', 'friends colleagues', 220, 4.4, 51, 'New', 'Golden poppies and yellow ranunculus, gathered loosely like a summer field.', ['15 golden stems', 'Kraft wrap']],
    ['BG201', 'Triple Chocolate Truffle Cake', 'cakes', 'cakes', 849, 999, 'cake', 'birthday anniversary congrats', 'her him kids friends', 1520, 4.8, 530, 'Bestseller', 'Dark chocolate sponge, silky ganache and piped truffle swirls. Baked fresh on the day of delivery.', ['1 kg truffle cake (serves 8–10)', 'Candles & knife', 'Name on cake (optional)'], true],
    ['BG202', 'Artisan Chocolate Box — 16 pc', 'cakes', 'chocolates', 1199, 1399, 'chocBox', 'love thankyou birthday', 'her him colleagues', 780, 4.7, 240, '', 'Sixteen hand-finished pralines, truffles and bonbons in a teal gift box.', ['16 assorted chocolates', 'Gift box with ribbon']],
    ['BG203', 'White Almond Chocolate Slab', 'cakes', 'chocolates', 549, 599, 'whiteChoc', 'thankyou birthday', 'friends kids colleagues', 390, 4.5, 98, '', 'Creamy white chocolate studded with roasted almonds. Break, share, repeat.', ['250 g slab', 'Kraft sleeve']],
    ['BG301', 'Tropical Fruit Basket', 'hampers', 'fruit', 1599, 1849, 'fruits', 'getwell housewarming thankyou', 'mom dad colleagues', 510, 4.6, 142, '', 'Papaya, oranges, kiwi, grapes and avocado, hand-picked the morning of delivery and packed in a wicker basket.', ['3–3.5 kg seasonal fruit', 'Wicker basket', 'Cellophane & bow']],
    ['BG302', 'Wildflower Honey Hamper', 'hampers', 'gourmet', 1899, 2199, 'honey', 'housewarming thankyou congrats', 'mom dad couple', 330, 4.7, 77, '', 'Raw wildflower honey, wooden dipper, herbal teas and butter cookies in a reusable crate.', ['Raw honey 500 g', 'Wooden dipper', '2 herbal teas', 'Butter cookies', 'Wooden crate']],
    ['BG303', 'Surprise Celebration Box', 'hampers', 'treats', 2199, 2499, 'giftPink', 'birthday congrats', 'her friends', 410, 4.6, 103, '', 'A magenta gift box filled with chocolates, a scented candle, a mini plant and confetti.', ['Chocolates', 'Mini scented candle', 'Mini succulent', 'Confetti & card']],
    ['BG304', 'Festive Treats Trio', 'hampers', 'treats', 2599, 2999, 'giftsRed', 'birthday thankyou congrats', 'him dad colleagues friends', 290, 4.5, 66, '', 'Three stacked gift boxes with cookies, dry fruits and chocolates. Ideal for corporate thank-yous.', ['Cookies box', 'Dry fruit box', 'Chocolate box']],
    ['BG401', 'Name-Engraved Ceramic Mug', 'personalised', 'mugs', 499, 599, 'mug', 'birthday thankyou', 'him dad colleagues friends', 940, 4.6, 312, '', 'A matte white ceramic mug laser-engraved with any name or short message.', ['350 ml ceramic mug', 'Engraving up to 20 characters', 'Gift box'], true],
    ['BG402', 'Handwritten Kraft Keepsake Box', 'personalised', 'keepsakes', 1299, 1499, 'kraft', 'birthday anniversary love', 'her him couple', 260, 4.7, 58, '', 'A kraft gift box filled with your choice of treats plus a handwritten letter in calligraphy.', ['Kraft keepsake box', 'Calligraphy letter (your words)', 'Treats & dried flowers'], true],
    ['BG403', 'Engraved Couple Rings Box', 'personalised', 'keepsakes', 3499, 3999, 'rings', 'anniversary wedding love', 'couple', 120, 4.8, 34, 'Premium', 'A pair of gold-tone steel bands engraved with initials and a date, in a linen ring box.', ['2 steel rings (gold tone)', 'Engraving inside each band', 'Linen ring box'], true],
    ['BG501', 'Roses & Truffle Cake Combo', 'combos', 'flowers-cake', 1599, 1899, 'redRoses', 'birthday anniversary love', 'her couple', 1150, 4.8, 344, 'Bestseller', 'Our Crimson Romance roses paired with a half-kilo triple chocolate truffle cake.', ['12 red roses', '½ kg truffle cake', 'Free message card']],
    ['BG502', 'Sunflowers & Chocolates Combo', 'combos', 'flowers-choc', 1399, 1649, 'sunflowers', 'congrats thankyou getwell', 'friends mom colleagues', 760, 4.7, 198, '', 'Six sunflowers with an 8-piece artisan chocolate box.', ['6 sunflowers', '8 pc chocolate box']],
    ['BG503', 'Blush Roses & Teddy Combo', 'combos', 'flowers-teddy', 1499, 1749, 'teddy', 'love birthday', 'her kids', 690, 4.6, 176, '', 'A soft honey-brown teddy bear with a petite bouquet of blush roses.', ['10" teddy bear', '6 blush roses']],
    ['BG601', 'Sweet Succulent Pot', 'plants', 'succulents', 449, 549, 'succulent', 'housewarming thankyou getwell', 'colleagues friends dad', 690, 4.6, 205, '', 'An Aloe-family succulent in a mint ceramic pot. Needs water once a fortnight.', ['Live succulent', 'Mint ceramic pot', 'Care card']],
    ['BG602', 'Desert Cactus Mini', 'plants', 'cacti', 349, 399, 'cactus', 'housewarming thankyou', 'colleagues friends him', 520, 4.5, 140, '', 'A tiny columnar cactus in a terracotta pot. Practically indestructible.', ['Live cactus', 'Terracotta pot']],
    ['BG701', 'Cuddly Honey Teddy', 'toys', 'teddy', 699, 799, 'teddy', 'love birthday', 'her kids', 610, 4.7, 188, '', 'A super-soft 12-inch teddy with a satin bow. Child-safe and machine washable.', ['12" teddy bear', 'Satin bow']],
    ['BG702', 'Party Balloon Bouquet', 'toys', 'balloons', 599, 699, 'balloons', 'birthday congrats', 'kids friends', 470, 4.4, 92, '', 'Twelve helium-filled metallic balloons with curled ribbons. Delivered floating.', ['12 helium balloons', 'Ribbons & weight']],
    ['BG801', 'Soy Vanilla Candle', 'decor', 'candles', 749, 849, 'candle', 'housewarming thankyou birthday', 'her mom friends', 540, 4.6, 133, '', 'Hand-poured soy wax candle with vanilla and tonka bean. 40-hour burn.', ['200 g soy candle', 'Glass jar with lid']],
    ['BG802', 'Ceramic Bud Vase', 'decor', 'vases', 999, 1199, 'vase', 'housewarming wedding', 'mom couple', 180, 4.5, 40, 'New', 'A hand-thrown ivory vase with a soft matte glaze. Beautiful empty or full.', ['Ceramic vase, 22 cm']],
  ];
  const products = raw.map(r => ({
    id: r[0], name: r[1], cat: r[2], sub: r[3], price: r[4], mrp: r[5], img: r[6],
    occasions: r[7].split(' '), recipients: r[8].split(' '), sold: r[9], rating: r[10], reviews: r[11], badge: r[12],
    desc: r[13], includes: r[14], personalisable: !!r[15], active: true, created: isoOffset(-200),
  }));

  const users = [
    { id: 'U1001', name: 'Priya Sharma', email: 'priya@mail.com', phone: '9876543210', password: 'user123', joined: isoOffset(-400), points: 2140,
      addresses: [{ label: 'Home', name: 'Priya Sharma', phone: '9876543210', line: '14, 2nd Cross, Indiranagar', city: 'Bengaluru', pin: '560038' }], prefs: { email: true, sms: true } },
    { id: 'U1002', name: 'Arjun Mehta', email: 'arjun@mail.com', phone: '9812345670', password: 'user123', joined: isoOffset(-260), points: 4380,
      addresses: [{ label: 'Office', name: 'Arjun Mehta', phone: '9812345670', line: '7th Floor, Prestige Tower, MG Road', city: 'Bengaluru', pin: '560001' }], prefs: { email: true, sms: false } },
    { id: 'U1003', name: 'Sneha Reddy', email: 'sneha@mail.com', phone: '9900112233', password: 'user123', joined: isoOffset(-120), points: 640,
      addresses: [{ label: 'Home', name: 'Sneha Reddy', phone: '9900112233', line: '22, Jubilee Hills Rd 36', city: 'Hyderabad', pin: '500033' }], prefs: { email: true, sms: true } },
    { id: 'U1004', name: 'Rahul Verma', email: 'rahul@mail.com', phone: '9123456789', password: 'user123', joined: isoOffset(-75), points: 310,
      addresses: [{ label: 'Home', name: 'Rahul Verma', phone: '9123456789', line: 'B-402, Green Acres, Andheri West', city: 'Mumbai', pin: '400053' }], prefs: { email: false, sms: true } },
    { id: 'U1005', name: 'Fatima Khan', email: 'fatima@mail.com', phone: '9988776655', password: 'user123', joined: isoOffset(-30), points: 0,
      addresses: [], prefs: { email: true, sms: true } },
  ];

  const P = id => products.find(p => p.id === id);
  const line = (id, qty = 1, extra = {}) => ({ pid: id, name: P(id).name, img: P(id).img, price: P(id).price, qty, size: 'std', ...extra });
  const mk = (id, uidv, items, dOff, slot, status, rcp, opts = {}) => {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const slotObj = SLOTS.find(s => s.id === slot);
    const delivery = (subtotal >= FREE_DELIVERY_ABOVE ? 0 : STD_FEE) + slotObj.fee;
    const discount = opts.discount || 0;
    const placed = new Date(today().getTime() + (Math.min(dOff, 0) - (opts.lead ?? 2)) * DAY + 10 * 3600000).toISOString();
    const idx = STATUSES.findIndex(s => s.id === status);
    const active = status !== 'delivered';
    const timeline = STATUSES.slice(0, idx + 1).map((s, n) => ({ status: s.id, at: active && n > 0
      ? new Date(Date.now() - (idx - n) * 25 * 60000).toISOString()          // live orders: recent steps
      : new Date(new Date(placed).getTime() + n * 3 * 3600000).toISOString() }));
    return { id, userId: uidv, items, subtotal, delivery, discount, total: subtotal + delivery - discount, date: isoOffset(dOff), slot,
      recipient: rcp, message: opts.message || '', notify: { email: true, sms: true }, payment: { method: opts.pay || 'card', ref: 'XXXX ' + (4000 + Math.floor(Math.random() * 5999)) },
      status, placedAt: placed, timeline, courier: idx >= 3 ? { name: 'Manoj K', phone: '98450 31277' } : undefined, updatedAt: timeline[timeline.length - 1].at, coupon: opts.coupon || '' };
  };
  const rPriyaMom = { name: 'Lakshmi Sharma', phone: '9845011122', line: '3, Temple Street, Basavanagudi', city: 'Bengaluru', pin: '560004' };
  const rPriyaSelf = { name: 'Priya Sharma', phone: '9876543210', line: '14, 2nd Cross, Indiranagar', city: 'Bengaluru', pin: '560038' };
  const rArjunWife = { name: 'Neha Mehta', phone: '9812300011', line: '18, Palm Meadows, Whitefield', city: 'Bengaluru', pin: '560066' };
  const orders = [
    mk('BG-24811', 'U1001', [line('BG104'), line('BG201')], -42, 'std', 'delivered', rPriyaMom, { message: 'Happy birthday Amma! Love, Priya' }),
    mk('BG-25102', 'U1001', [line('BG601', 2)], -18, 'f2', 'delivered', rPriyaSelf),
    mk('BG-25690', 'U1001', [line('BG107'), line('BG202')], 0, 'f4', 'out', { name: 'Kavya Nair', phone: '9845099887', line: 'Flat 6B, Lake View Apts, Koramangala', city: 'Bengaluru', pin: '560034' }, { message: 'Get well soon, Kavu! 🌻', lead: 1 }),
    mk('BG-25744', 'U1001', [line('BG501')], 6, 'mid', 'confirmed', rPriyaMom, { message: 'Happy anniversary Amma & Appa — 35 years of love!', coupon: 'BLOOM10', discount: 160, lead: 0 }),
    mk('BG-23977', 'U1002', [line('BG102')], -61, 'mid', 'delivered', rArjunWife, { message: 'Happy anniversary, Neha.' }),
    mk('BG-24530', 'U1002', [line('BG304', 3)], -28, 'f1', 'delivered', { name: 'HR Team, Acme Corp', phone: '8040001000', line: '4th Floor, Embassy Golf Links', city: 'Bengaluru', pin: '560071' }, { pay: 'netbanking' }),
    mk('BG-25612', 'U1002', [line('BG109')], 0, 'f2', 'arranging', rArjunWife, { lead: 1 }),
    mk('BG-25058', 'U1003', [line('BG301')], -21, 'std', 'delivered', { name: 'Ramesh Reddy', phone: '9900334455', line: '5-9-22, Himayatnagar', city: 'Hyderabad', pin: '500029' }, { pay: 'upi' }),
    mk('BG-25401', 'U1003', [line('BG103'), line('BG801')], -6, 'early', 'delivered', { name: 'Divya Rao', phone: '9900556677', line: 'Plot 12, Gachibowli', city: 'Hyderabad', pin: '500032' }, { pay: 'upi', message: 'Congrats on the new job!' }),
    mk('BG-25530', 'U1004', [line('BG701'), line('BG702')], -3, 'std', 'delivered', { name: 'Aarav Verma', phone: '9123400000', line: 'B-402, Green Acres, Andheri West', city: 'Mumbai', pin: '400053' }, { pay: 'cod', message: 'Happy 6th birthday champ!' }),
    mk('BG-25760', 'U1004', [line('BG401', 2)], 2, 'std', 'confirmed', { name: 'Sunil Verma', phone: '9123411111', line: '12 Shivaji Park', city: 'Mumbai', pin: '400028' }, { pay: 'upi', lead: 0 }),
  ];
  const notifications = [];
  orders.forEach(o => {
    const u = users.find(x => x.id === o.userId);
    notifications.push({ id: uid('N'), userId: u.id, channel: 'email', to: u.email, subject: `Order ${o.id} confirmed`, body: `Thanks ${u.name.split(' ')[0]}! Your order ${o.id} (${money(o.total)}) will be delivered to ${o.recipient.name} on ${fmtDate(o.date)}.`, at: o.placedAt });
    if (o.status === 'delivered') notifications.push({ id: uid('N'), userId: u.id, channel: 'sms', to: u.phone, body: `BlossomGifts: Order ${o.id} delivered to ${o.recipient.name}. We hope it made their day!`, at: o.timeline[o.timeline.length - 1].at });
  });
  const activity = [
    { at: new Date(Date.now() - 2 * 3600000).toISOString(), text: 'Price of "Pink Tulips in Glass Vase" changed from ₹1,399 to ₹1,499' },
    { at: new Date(Date.now() - 26 * 3600000).toISOString(), text: 'Added product "Ceramic Bud Vase" to Home & Décor › Vases' },
  ];
  return { categories, products, users, orders, notifications, activity };
}

function loadDB() {
  try { const raw = localStorage.getItem(DB_KEY); if (raw) return JSON.parse(raw); } catch (e) { /* ignore */ }
  const db = seed(); saveDB(db); return db;
}
function saveDB(d) { try { localStorage.setItem(DB_KEY, JSON.stringify(d)); } catch (e) { /* storage full / blocked */ } }
function resetDB() { try { localStorage.removeItem(DB_KEY); localStorage.removeItem(CART_KEY); localStorage.removeItem(SESSION_KEY); } catch (e) { } }
let DB = loadDB();
const commit = () => saveDB(DB);

/* ---------- Lookups ---------- */
const getCat = id => DB.categories.find(c => c.id === id);
const getSub = (cid, sid) => (getCat(cid)?.subs || []).find(s => s.id === sid);
const getProduct = id => DB.products.find(p => p.id === id);
const liveProducts = () => DB.products.filter(p => p.active !== false);
const discountPct = p => p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
/* Popularity = units sold across the category's products. Most popular first. */
function catPopularity(cid) { return DB.products.filter(p => p.cat === cid).reduce((s, p) => s + (p.sold || 0), 0); }
function subCount(cid, sid) { return liveProducts().filter(p => p.cat === cid && p.sub === sid).length; }
function categoriesByPopularity() {
  return [...DB.categories].sort((a, b) => catPopularity(b.id) - catPopularity(a.id));
}
function subsByPopularity(cat) {
  const pop = sid => DB.products.filter(p => p.cat === cat.id && p.sub === sid).reduce((s, p) => s + p.sold, 0);
  return [...cat.subs].sort((a, b) => pop(b.id) - pop(a.id));
}
function tierFor(points) { return [...TIERS].reverse().find(t => points >= t.min) || TIERS[0]; }
function nextTier(points) { return TIERS.find(t => t.min > points); }

/* ---------- Session ---------- */
function getSession() { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; } }
function setSession(s) { try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) { } }
function currentUser() { const s = getSession(); return s && s.role === 'customer' ? DB.users.find(u => u.id === s.id) : null; }
function isAdmin() { const s = getSession(); return !!(s && s.role === 'admin'); }
function logout() { try { localStorage.removeItem(SESSION_KEY); } catch (e) { } location.href = 'index.html'; }

/* ---------- Cart ---------- */
function getCart() { try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch (e) { return []; } }
function setCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) { } updateCartBadge(); }
function cartLines() {
  return getCart().map(l => { const p = getProduct(l.pid); if (!p || p.active === false) return null; const size = SIZES.find(s => s.id === (l.size || 'std')) || SIZES[0]; const unit = Math.round(p.price * size.mult); return { ...l, p, size, unit, total: unit * l.qty }; }).filter(Boolean);
}
function cartCount() { return getCart().reduce((s, l) => s + l.qty, 0); }
function addToCart(pid, opts = {}) {
  const c = getCart(); const key = `${pid}|${opts.size || 'std'}|${opts.personal || ''}`;
  const ex = c.find(l => `${l.pid}|${l.size || 'std'}|${l.personal || ''}` === key);
  if (ex) ex.qty += opts.qty || 1; else c.push({ key: uid('L'), pid, qty: opts.qty || 1, size: opts.size || 'std', personal: opts.personal || '' });
  setCart(c);
  const p = getProduct(pid);
  toast(`Added “${p.name}” to your basket`, 'ok', { label: 'View basket', fn: openCart });
}
function updateCartBadge() { document.querySelectorAll('[data-cart-count]').forEach(el => { const n = cartCount(); el.textContent = n; el.hidden = n === 0; }); }

/* ---------- Notifications (email / SMS simulation) ---------- */
function notify(userId, channel, payload) {
  const u = DB.users.find(x => x.id === userId); if (!u) return;
  DB.notifications.unshift({ id: uid('N'), userId, channel, to: channel === 'email' ? u.email : u.phone, at: new Date().toISOString(), ...payload });
}
function logActivity(text) { DB.activity.unshift({ at: new Date().toISOString(), text }); DB.activity = DB.activity.slice(0, 40); }

/* ---------- Live order tracking simulation ----------
   Orders due today move forward one stage every ~40 s, so the tracking
   screen visibly updates while you watch. Future orders stay "Scheduled". */
function advanceOrder(o, toStatus) {
  const idx = STATUSES.findIndex(s => s.id === toStatus);
  o.status = toStatus; o.updatedAt = new Date().toISOString();
  STATUSES.slice(0, idx + 1).forEach(s => { if (!o.timeline.find(t => t.status === s.id)) o.timeline.push({ status: s.id, at: o.updatedAt }); });
  o.timeline = o.timeline.filter(t => STATUSES.findIndex(s => s.id === t.status) <= idx);
  const u = DB.users.find(x => x.id === o.userId);
  if (toStatus === 'out') { o.courier = o.courier || { name: 'Manoj K', phone: '98450 ' + (10000 + Math.floor(Math.random() * 89999)) }; if (o.notify?.sms) notify(o.userId, 'sms', { body: `BlossomGifts: Order ${o.id} is out for delivery with ${o.courier.name}. Track live in My Orders.` }); }
  if (toStatus === 'delivered') {
    if (o.notify?.sms) notify(o.userId, 'sms', { body: `BlossomGifts: Delivered! ${o.recipient.name} received order ${o.id}.` });
    if (o.notify?.email) notify(o.userId, 'email', { subject: `Delivered: order ${o.id}`, body: `Good news ${u ? u.name.split(' ')[0] : ''}! Your gift reached ${o.recipient.name}. Share a photo and earn 50 bonus points.` });
  }
}
function tickOrders() {
  let changed = false; const now = Date.now();
  DB.orders.forEach(o => {
    if (['delivered', 'cancelled'].includes(o.status)) return;
    if (o.status === 'placed' && now - new Date(o.updatedAt).getTime() > 15000) { advanceOrder(o, 'confirmed'); changed = true; return; }
    if (daysUntil(o.date) > 0) return;
    const idx = STATUSES.findIndex(s => s.id === o.status);
    if (now - new Date(o.updatedAt).getTime() > 40000 && idx < STATUSES.length - 1) { advanceOrder(o, STATUSES[idx + 1].id); changed = true; }
  });
  if (changed) commit();
  return changed;
}

/* ---------- Toast & modal ---------- */
function toast(msg, type = 'ok', action) {
  let wrap = document.getElementById('toasts');
  if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toasts'; wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
  const t = document.createElement('div'); t.className = 'toast toast-' + type;
  t.innerHTML = `${icon(type === 'err' ? 'info' : 'checkCircle')}<span>${esc(msg)}</span>`;
  if (action) { const b = document.createElement('button'); b.textContent = action.label; b.onclick = () => { action.fn(); t.remove(); }; t.appendChild(b); }
  wrap.appendChild(t); setTimeout(() => t.classList.add('out'), 3600); setTimeout(() => t.remove(), 4000);
}
function openModal(html, opts = {}) {
  closeModal();
  const m = document.createElement('div'); m.className = 'modal-backdrop'; m.id = 'modal';
  m.innerHTML = `<div class="modal ${opts.wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true"><button class="modal-x" aria-label="Close" onclick="closeModal()">${icon('x')}</button>${html}</div>`;
  m.addEventListener('mousedown', e => { if (e.target === m) closeModal(); });
  document.body.appendChild(m); document.body.classList.add('locked');
  setTimeout(() => m.querySelector('input,select,textarea,button:not(.modal-x)')?.focus(), 30);
  return m;
}
function closeModal() { document.getElementById('modal')?.remove(); if (!document.querySelector('.drawer.open')) document.body.classList.remove('locked'); }
function confirmBox(title, text, okLabel, onOk, danger = true) {
  openModal(`<h3>${esc(title)}</h3><p class="muted">${text}</p><div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="cfm-ok">${esc(okLabel)}</button></div>`);
  document.getElementById('cfm-ok').onclick = () => { closeModal(); onOk(); };
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeCart(); closeNavDrawer(); } });

/* ---------- Shared product card ---------- */
function stars(r) { return `<span class="stars" aria-label="${r} out of 5">${icon('star', 'ico star-ico')}<b>${r.toFixed(1)}</b></span>`; }
function productCard(p) {
  const off = discountPct(p);
  return `<article class="pcard">
    <a href="product.html?id=${p.id}" class="pcard-img img-ph">${imgTag(p.img, p.name, 500)}
      ${p.badge ? `<span class="pbadge pbadge-${slug(p.badge)}">${esc(p.badge)}</span>` : ''}
    </a>
    <div class="pcard-body">
      <span class="pcard-cat">${esc(getSub(p.cat, p.sub)?.name || getCat(p.cat)?.name || '')}</span>
      <h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
      <div class="pcard-meta">${stars(p.rating)}<span class="muted">(${p.reviews})</span></div>
      <div class="pcard-foot">
        <div class="price"><b>${money(p.price)}</b>${off ? `<s>${money(p.mrp)}</s><span class="off">${off}% off</span>` : ''}</div>
        <button class="icon-btn add-btn" aria-label="Add ${esc(p.name)} to basket" onclick="addToCart('${p.id}')">${icon('plus')}</button>
      </div>
      <span class="pcard-eta">${icon('truck')} Same-day delivery available</span>
    </div>
  </article>`;
}

/* ---------- Shared header ---------- */
function renderHeader() {
  const el = document.getElementById('site-header'); if (!el) return;
  const u = currentUser(), admin = isAdmin();
  const cats = categoriesByPopularity();
  const mega = c => `<div class="mega"><div class="mega-inner">
      <div><h4>${esc(c.name)}</h4><ul>${subsByPopularity(c).map(s => `<li><a href="shop.html?cat=${c.id}&sub=${s.id}">${esc(s.name)} <span>${subCount(c.id, s.id)}</span></a></li>`).join('')}</ul>
      <a class="link-arrow" href="shop.html?cat=${c.id}">Shop all ${esc(c.name)} ${icon('arrowRight')}</a></div>
      <a class="mega-feature img-ph" href="shop.html?cat=${c.id}">${imgTag(c.img, c.name, 400)}<span>${esc(c.blurb || '')}</span></a></div></div>`;
  el.className = 'site-header';
  el.innerHTML = `
    <div class="promo-bar"><div class="container">${icon('truck')} Free same-day delivery over ${money(FREE_DELIVERY_ABOVE)} · Use code <b>BLOOM10</b> for 10% off · Loyalty members save up to 10% on every order</div></div>
    <div class="topbar"><div class="container">
      <button class="icon-btn nav-burger" aria-label="Open menu" onclick="openNavDrawer()">${icon('menu')}</button>
      <a href="index.html" class="logo" aria-label="BlossomGifts home"><span class="logo-mark">${icon('flower')}</span><span>Blossom<em>Gifts</em></span></a>
      <form class="search" action="shop.html" role="search">
        ${icon('search')}<input name="q" type="search" placeholder="Search roses, cakes, hampers…" aria-label="Search products" value="${esc(qs('q') || '')}" autocomplete="off" />
        <div class="search-suggest" hidden></div>
      </form>
      <div class="top-actions">
        ${admin ? `<a href="admin.html" class="top-link">${icon('settings')}<span>Admin</span></a>` : ''}
        ${u ? `<a href="account.html" class="top-link">${icon('user')}<span>Hi, ${esc(u.name.split(' ')[0])}</span></a>`
            : !admin ? `<a href="login.html" class="top-link">${icon('user')}<span>Sign in</span></a>` : ''}
        ${u ? `<a href="account.html#orders" class="top-link hide-sm">${icon('truck')}<span>Track order</span></a>` : ''}
        <button class="top-link cart-btn" onclick="openCart()" aria-label="Open basket">${icon('cart')}<span class="hide-sm">Basket</span><b class="count" data-cart-count hidden>0</b></button>
      </div>
    </div></div>
    <nav class="catnav" aria-label="Categories"><div class="container"><ul>
      ${cats.map(c => `<li class="has-mega"><a href="shop.html?cat=${c.id}">${esc(c.name)}</a>${mega(c)}</li>`).join('')}
      <li class="has-mega"><a href="shop.html" class="nav-occ">Occasions ${icon('chevronDown')}</a><div class="mega mega-sm"><div class="mega-inner mega-cols">
        <div><h4>By occasion</h4><ul>${OCCASIONS.map(o => `<li><a href="shop.html?occ=${o.id}">${o.name}</a></li>`).join('')}</ul></div>
        <div><h4>By recipient</h4><ul>${RECIPIENTS.map(r => `<li><a href="shop.html?rec=${r.id}">${r.name}</a></li>`).join('')}</ul></div>
        <div><h4>By price</h4><ul>${PRICE_BANDS.map(b => `<li><a href="shop.html?price=${b.id}">${b.name}</a></li>`).join('')}</ul></div>
      </div></div></li>
    </ul></div></nav>
    <aside class="drawer nav-drawer" id="nav-drawer" aria-label="Menu">
      <div class="drawer-head"><a href="index.html" class="logo"><span class="logo-mark">${icon('flower')}</span><span>Blossom<em>Gifts</em></span></a><button class="icon-btn" aria-label="Close menu" onclick="closeNavDrawer()">${icon('x')}</button></div>
      <div class="drawer-body">
        ${cats.map(c => `<details class="acc"><summary>${icon(CAT_ICONS[c.id] || 'gift')} ${esc(c.name)} ${icon('chevronDown', 'ico chev')}</summary><ul>
          <li><a href="shop.html?cat=${c.id}"><b>All ${esc(c.name)}</b></a></li>${subsByPopularity(c).map(s => `<li><a href="shop.html?cat=${c.id}&sub=${s.id}">${esc(s.name)}</a></li>`).join('')}</ul></details>`).join('')}
        <details class="acc"><summary>${icon('calendar')} Occasions ${icon('chevronDown', 'ico chev')}</summary><ul>${OCCASIONS.map(o => `<li><a href="shop.html?occ=${o.id}">${o.name}</a></li>`).join('')}</ul></details>
        <details class="acc"><summary>${icon('users')} Recipients ${icon('chevronDown', 'ico chev')}</summary><ul>${RECIPIENTS.map(r => `<li><a href="shop.html?rec=${r.id}">${r.name}</a></li>`).join('')}</ul></details>
        <div class="drawer-links">${u ? `<a href="account.html">${icon('user')} My account</a><a href="#" onclick="logout()">${icon('logout')} Sign out</a>` : `<a href="login.html">${icon('user')} Sign in / Register</a>`}${admin ? `<a href="admin.html">${icon('settings')} Admin panel</a>` : ''}</div>
      </div>
    </aside>
    <aside class="drawer cart-drawer" id="cart-drawer" aria-label="Basket"></aside>
    <div class="scrim" id="scrim" onclick="closeCart();closeNavDrawer()"></div>`;
  updateCartBadge();
  wireSearch(el.querySelector('.search'));
}
function wireSearch(form) {
  const input = form.querySelector('input'), box = form.querySelector('.search-suggest');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { box.hidden = true; return; }
    const hits = liveProducts().filter(p => (p.name + ' ' + getCat(p.cat)?.name + ' ' + getSub(p.cat, p.sub)?.name).toLowerCase().includes(q)).slice(0, 6);
    const catHits = DB.categories.flatMap(c => [{ c, s: null }, ...c.subs.map(s => ({ c, s }))]).filter(x => (x.s ? x.s.name : x.c.name).toLowerCase().includes(q)).slice(0, 3);
    box.innerHTML = (catHits.map(x => `<a href="shop.html?cat=${x.c.id}${x.s ? '&sub=' + x.s.id : ''}" class="sg-cat">${icon('grid')} ${esc(x.s ? x.s.name : x.c.name)}<span class="muted">${x.s ? 'in ' + esc(x.c.name) : 'Category'}</span></a>`).join('')
      + hits.map(p => `<a href="product.html?id=${p.id}"><span class="sg-img img-ph">${imgTag(p.img, '', 80)}</span><span class="grow">${esc(p.name)}</span><b>${money(p.price)}</b></a>`).join(''))
      || `<div class="sg-empty">No matches for “${esc(q)}”</div>`;
    box.hidden = false;
  });
  input.addEventListener('blur', () => setTimeout(() => box.hidden = true, 150));
}
function openNavDrawer() { document.getElementById('nav-drawer')?.classList.add('open'); document.getElementById('scrim')?.classList.add('on'); document.body.classList.add('locked'); }
function closeNavDrawer() { document.getElementById('nav-drawer')?.classList.remove('open'); if (!document.querySelector('#cart-drawer.open')) { document.getElementById('scrim')?.classList.remove('on'); document.body.classList.remove('locked'); } }

/* ---------- Cart drawer ---------- */
function renderCartDrawer() {
  const d = document.getElementById('cart-drawer'); if (!d) return;
  const lines = cartLines(); const sub = lines.reduce((s, l) => s + l.total, 0);
  const left = FREE_DELIVERY_ABOVE - sub;
  d.innerHTML = `<div class="drawer-head"><h3>Your basket <span class="muted">(${cartCount()})</span></h3><button class="icon-btn" aria-label="Close basket" onclick="closeCart()">${icon('x')}</button></div>
    ${lines.length ? `<div class="ship-meter"><div>${left > 0 ? `Add <b>${money(left)}</b> more for free delivery` : `${icon('check')} You've unlocked <b>free delivery</b>`}</div><div class="bar"><span style="width:${Math.min(100, sub / FREE_DELIVERY_ABOVE * 100)}%"></span></div></div>` : ''}
    <div class="drawer-body">${lines.length ? lines.map(l => `
      <div class="cline">
        <a href="product.html?id=${l.pid}" class="cline-img img-ph">${imgTag(l.p.img, l.p.name, 160)}</a>
        <div class="grow"><a href="product.html?id=${l.pid}" class="cline-name">${esc(l.p.name)}</a>
          <div class="muted small">${l.size.id !== 'std' ? esc(l.size.name) + ' · ' : ''}${l.personal ? '“' + esc(l.personal) + '”' : getSub(l.p.cat, l.p.sub)?.name || ''}</div>
          <div class="cline-row"><div class="qty"><button aria-label="Decrease" onclick="changeQty('${l.key}',-1)">${icon('minus')}</button><span>${l.qty}</span><button aria-label="Increase" onclick="changeQty('${l.key}',1)">${icon('plus')}</button></div><b>${money(l.total)}</b></div>
        </div>
        <button class="icon-btn sm" aria-label="Remove" onclick="changeQty('${l.key}',-999)">${icon('trash')}</button>
      </div>`).join('')
      : `<div class="empty">${icon('gift', 'ico empty-ico')}<h4>Your basket is empty</h4><p class="muted">Find something lovely for someone lovely.</p><a href="shop.html" class="btn btn-primary">Start shopping</a></div>`}</div>
    ${lines.length ? `<div class="drawer-foot"><div class="row-between"><span>Subtotal</span><b class="big">${money(sub)}</b></div><p class="muted small">Delivery date, time slot & coupons are chosen at checkout.</p>
      <a href="checkout.html" class="btn btn-primary btn-block btn-lg">Checkout ${icon('arrowRight')}</a></div>` : ''}`;
}
function changeQty(key, delta) {
  const c = getCart(); const l = c.find(x => x.key === key); if (!l) return;
  l.qty += delta; setCart(l.qty <= 0 ? c.filter(x => x.key !== key) : c); renderCartDrawer();
  if (typeof onCartChange === 'function') onCartChange();
}
function openCart() { renderCartDrawer(); document.getElementById('cart-drawer')?.classList.add('open'); document.getElementById('scrim')?.classList.add('on'); document.body.classList.add('locked'); }
function closeCart() { document.getElementById('cart-drawer')?.classList.remove('open'); if (!document.querySelector('#nav-drawer.open')) { document.getElementById('scrim')?.classList.remove('on'); document.body.classList.remove('locked'); } }

/* ---------- Shared footer ---------- */
function renderFooter() {
  const el = document.getElementById('site-footer'); if (!el) return;
  el.className = 'site-footer';
  el.innerHTML = `<div class="container footer-grid">
    <div><a href="index.html" class="logo light"><span class="logo-mark">${icon('flower')}</span><span>Blossom<em>Gifts</em></span></a>
      <p>Fresh flowers and thoughtful gifts, hand-arranged by local florists and delivered on the day that matters.</p>
      <div class="pay-row"><span>Visa</span><span>Mastercard</span><span>RuPay</span><span>UPI</span></div></div>
    <div><h4>Shop</h4><ul>${categoriesByPopularity().slice(0, 6).map(c => `<li><a href="shop.html?cat=${c.id}">${esc(c.name)}</a></li>`).join('')}</ul></div>
    <div><h4>Occasions</h4><ul>${OCCASIONS.slice(0, 6).map(o => `<li><a href="shop.html?occ=${o.id}">${o.name}</a></li>`).join('')}</ul></div>
    <div><h4>Help</h4><ul><li><a href="account.html#orders">Track your order</a></li><li><a href="account.html#upcoming">Scheduled deliveries</a></li><li><a href="account.html#rewards">Loyalty rewards</a></li><li><a href="login.html">Sign in / Register</a></li><li><a href="admin.html">Admin panel</a></li></ul></div>
  </div>
  <div class="container footer-base"><span>© ${new Date().getFullYear()} BlossomGifts · UI/UX prototype</span><span>${icon('lock')} 256-bit SSL secured checkout</span></div>`;
}

document.addEventListener('DOMContentLoaded', () => { renderHeader(); renderFooter(); hydrateIcons(); });
