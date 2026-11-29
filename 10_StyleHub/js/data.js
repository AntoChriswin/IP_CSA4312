/* =========================================================
   StyleHub — seed data (products, categories, users, orders)
   ========================================================= */

const SEED_VERSION = 3;

/* Categories with their subcategories (display order is computed by popularity) */
const CATEGORIES = [
  { id: 'Women', blurb: 'Dresses, tops, denim & ethnic', art: 'dress', tint: '#c97b63',
    subs: ['Dresses', 'Tops', 'Jeans', 'Skirts', 'Ethnic Wear', 'Outerwear'] },
  { id: 'Men', blurb: 'Shirts, tees, blazers & more', art: 'blazer', tint: '#3a3f4b',
    subs: ['Shirts', 'T-Shirts', 'Jeans', 'Trousers', 'Blazers', 'Outerwear', 'Hoodies'] },
  { id: 'Kids', blurb: 'Playful styles for little ones', art: 'tshirt', tint: '#7fb7a4',
    subs: ['Girls', 'Boys', 'Winterwear', 'Kids Footwear'] },
  { id: 'Footwear', blurb: 'Sneakers, heels, boots', art: 'sneaker', tint: '#c44536',
    subs: ['Sneakers', 'Formal Shoes', 'Heels', 'Boots'] },
  { id: 'Accessories', blurb: 'Bags, watches & finishing touches', art: 'bag', tint: '#a0522d',
    subs: ['Bags', 'Watches', 'Sunglasses', 'Caps', 'Belts'] }
];

const OCCASIONS = [
  { id: 'Casual', blurb: 'Easy everyday pieces', art: 'tshirt', tint: '#d8b48a' },
  { id: 'Formal', blurb: 'Sharp tailoring for work & events', art: 'blazer', tint: '#2f3e5c' },
  { id: 'Seasonal', blurb: 'Winter layers & festive edits', art: 'jacket', tint: '#556b5a' }
];

const COLOR_PALETTE = [
  ['Onyx', '#262626'], ['Ivory', '#efe8dc'], ['Navy', '#24364f'], ['Olive', '#6b7450'],
  ['Rust', '#b4532a'], ['Blush', '#e8b4b0'], ['Sand', '#cdb991'], ['Slate', '#6b7785']
];

/* [name, brand, category, sub, occasion, price, mrp, art, tintName, tint, sold, rating, flash] */
const RAW_PRODUCTS = [
  ['Linen Wrap Midi Dress', 'Aurelle', 'Women', 'Dresses', 'Casual', 2499, 3999, 'dress', 'Terracotta', '#c97b63', 940, 4.6, true],
  ['Satin Slip Evening Dress', 'Maison Vé', 'Women', 'Dresses', 'Formal', 4299, 5999, 'dress', 'Midnight', '#2f3e5c', 610, 4.7, false],
  ['Ribbed Knit Crop Top', 'Nord & Co', 'Women', 'Tops', 'Casual', 899, 1299, 'tshirt', 'Oat', '#e3c7a5', 1210, 4.3, false],
  ['Silk Button Blouse', 'Aurelle', 'Women', 'Tops', 'Formal', 1899, 2499, 'shirt', 'Pearl', '#efe3d2', 520, 4.5, false],
  ['High-Rise Straight Jeans', 'Denim Lab', 'Women', 'Jeans', 'Casual', 2199, 2799, 'jeans', 'Mid Blue', '#4a6a8f', 1340, 4.4, true],
  ['Pleated Midi Skirt', 'Maison Vé', 'Women', 'Skirts', 'Formal', 1699, 2299, 'skirt', 'Sage', '#8a9a6b', 380, 4.2, false],
  ['Embroidered Festive Kurta', 'Rangrez', 'Women', 'Ethnic Wear', 'Seasonal', 2799, 3499, 'kurta', 'Rani Pink', '#b34a5a', 870, 4.8, false],
  ['Wool Blend Long Coat', 'Nord & Co', 'Women', 'Outerwear', 'Seasonal', 5999, 8499, 'coat', 'Camel', '#a8835f', 290, 4.6, true],

  ['Oxford Cotton Shirt', 'Hartwell', 'Men', 'Shirts', 'Formal', 1599, 2199, 'shirt', 'Sky', '#bfd2ea', 1450, 4.5, false],
  ['Relaxed Linen Shirt', 'Coastline', 'Men', 'Shirts', 'Casual', 1799, 2399, 'shirt', 'Sand', '#d9cbb0', 760, 4.4, true],
  ['Essential Crew Tee', 'Basics Co', 'Men', 'T-Shirts', 'Casual', 599, 799, 'tshirt', 'Onyx', '#2b2b2b', 2100, 4.3, false],
  ['Oversized Graphic Tee', 'Urban Theory', 'Men', 'T-Shirts', 'Casual', 799, 1199, 'tshirt', 'Stone', '#d8d3c4', 990, 4.1, false],
  ['Slim Tapered Jeans', 'Denim Lab', 'Men', 'Jeans', 'Casual', 2299, 2999, 'jeans', 'Indigo', '#33465f', 1180, 4.5, false],
  ['Stretch Cotton Chinos', 'Coastline', 'Men', 'Trousers', 'Formal', 1899, 2499, 'jeans', 'Khaki', '#b9a07a', 640, 4.2, false],
  ['Tailored Wool Blazer', 'Hartwell', 'Men', 'Blazers', 'Formal', 6499, 8999, 'blazer', 'Charcoal', '#3a3f4b', 410, 4.7, false],
  ['Quilted Puffer Jacket', 'Nord & Co', 'Men', 'Outerwear', 'Seasonal', 4499, 6499, 'jacket', 'Forest', '#556b5a', 530, 4.6, true],
  ['Fleece Pullover Hoodie', 'Urban Theory', 'Men', 'Hoodies', 'Seasonal', 1999, 2599, 'hoodie', 'Rust', '#9a5b3f', 880, 4.4, false],

  ['Floral Party Frock', 'Little Bloom', 'Kids', 'Girls', 'Formal', 1299, 1799, 'dress', 'Rose', '#f2a7b5', 450, 4.7, false],
  ['Dino Print Tee', 'Tiny Tribe', 'Kids', 'Boys', 'Casual', 449, 599, 'tshirt', 'Mint', '#7fb7a4', 720, 4.5, false],
  ['Kids Denim Joggers', 'Tiny Tribe', 'Kids', 'Boys', 'Casual', 899, 1199, 'jeans', 'Light Wash', '#6f8fb3', 390, 4.3, false],
  ['Kids Hooded Puffer', 'Little Bloom', 'Kids', 'Winterwear', 'Seasonal', 1999, 2799, 'jacket', 'Sunflower', '#e6b84d', 310, 4.6, true],
  ['Light-Up Kids Sneakers', 'Tiny Tribe', 'Kids', 'Kids Footwear', 'Casual', 1499, 1999, 'sneaker', 'Cobalt', '#6b8fd6', 560, 4.4, false],

  ['Cloud Runner Sneakers', 'Stride', 'Footwear', 'Sneakers', 'Casual', 3499, 4999, 'sneaker', 'Chalk', '#e9e6df', 1620, 4.6, true],
  ['Retro Court Sneakers', 'Stride', 'Footwear', 'Sneakers', 'Casual', 2999, 3999, 'sneaker', 'Varsity Red', '#c44536', 1030, 4.5, false],
  ['Leather Derby Shoes', 'Hartwell', 'Footwear', 'Formal Shoes', 'Formal', 3999, 5499, 'shoe', 'Cognac', '#7a4a2c', 480, 4.6, false],
  ['Block Heel Pumps', 'Maison Vé', 'Footwear', 'Heels', 'Formal', 2699, 3499, 'heel', 'Noir', '#1f1f1f', 520, 4.3, false],
  ['Chelsea Ankle Boots', 'Nord & Co', 'Footwear', 'Boots', 'Seasonal', 4599, 5999, 'boot', 'Walnut', '#6b4a33', 610, 4.7, false],

  ['Structured Leather Tote', 'Aurelle', 'Accessories', 'Bags', 'Formal', 3999, 5499, 'bag', 'Tan', '#a0522d', 690, 4.6, false],
  ['Canvas Crossbody Bag', 'Coastline', 'Accessories', 'Bags', 'Casual', 1499, 1999, 'bag', 'Natural', '#c8b68e', 540, 4.3, true],
  ['Minimal Steel Watch', 'Tempo', 'Accessories', 'Watches', 'Formal', 5499, 7499, 'watch', 'Steel', '#7b8794', 470, 4.8, false],
  ['Aviator Sunglasses', 'Solis', 'Accessories', 'Sunglasses', 'Seasonal', 1799, 2499, 'sunglasses', 'Gold', '#c9a227', 820, 4.4, false],
  ['Classic Baseball Cap', 'Urban Theory', 'Accessories', 'Caps', 'Casual', 599, 899, 'cap', 'Navy', '#24405e', 1100, 4.2, false],
  ['Reversible Leather Belt', 'Hartwell', 'Accessories', 'Belts', 'Formal', 1299, 1699, 'belt', 'Espresso', '#3b2a20', 430, 4.5, false]
];

const DESCRIPTIONS = {
  dress: 'A flattering silhouette cut from breathable fabric with a soft drape. Designed to move with you from daytime plans to evening dinners.',
  tshirt: 'An everyday essential in soft, pre-shrunk cotton jersey. Ribbed neckline holds its shape wash after wash.',
  shirt: 'Crisp, tailored and endlessly versatile. Finished with a structured collar, curved hem and genuine corozo buttons.',
  jeans: 'Comfort-stretch fabric with a modern fit through the hip and thigh. Garment-washed for a lived-in feel from day one.',
  skirt: 'Fluid knife pleats fall from an elasticated back waistband for an easy, polished fit.',
  kurta: 'Hand-finished thread embroidery on a lightweight fabric. Side slits and a straight hem make it ideal for festive days.',
  coat: 'A timeless long-line coat in a warm wool blend, with notch lapels, welt pockets and a satin-touch lining.',
  blazer: 'Half-canvassed construction for natural shape. Notch lapels, two-button front and a soft-shoulder finish.',
  jacket: 'Lightweight insulation that traps warmth without bulk. Water-repellent shell and zipped hand pockets.',
  hoodie: 'Brushed-back fleece for cosy warmth, with a lined hood, kangaroo pocket and ribbed cuffs.',
  sneaker: 'Cushioned foam midsole and a grippy rubber outsole. Breathable upper with a padded collar for all-day comfort.',
  shoe: 'Full-grain leather upper with a Goodyear-welted sole. Leather lining and a cushioned footbed.',
  heel: 'A walkable 6cm block heel with a padded insole and a softly pointed toe.',
  boot: 'Suede-finish upper with elastic side panels and a pull tab. Lugged rubber sole for traction.',
  bag: 'Roomy main compartment with an interior zip pocket. Sturdy handles and an adjustable detachable strap.',
  watch: 'A 38mm brushed steel case, sapphire-coated crystal and Japanese quartz movement. Water-resistant to 50m.',
  sunglasses: 'Lightweight metal frame with polarised, 100% UV-protective lenses. Comes with a hard case.',
  cap: 'Six-panel cotton twill cap with a curved brim and adjustable strap.',
  belt: 'Reversible full-grain leather — black on one side, brown on the other — with a rotating brushed buckle.'
};

const HIGHLIGHTS = {
  default: ['Premium quality fabric', 'Easy 30-day returns & exchange', 'Ethically manufactured'],
  footwear: ['Cushioned comfort insole', 'Non-slip rubber outsole', 'Easy 30-day returns & exchange'],
  accessory: ['1-year warranty', 'Gift-ready packaging', 'Easy 30-day returns']
};

const REVIEW_POOL = [
  ['Ananya R.', 5, 'Absolutely love it!', 'The quality is way better than I expected. Fits true to size and the colour is exactly as shown.'],
  ['Rahul M.', 4, 'Great value', 'Good material and stitching. Delivery was quick. Would have liked one more colour option.'],
  ['Priya S.', 5, 'My new favourite', 'Got so many compliments wearing this. Already ordering another one.'],
  ['Karthik V.', 4, 'Comfortable fit', 'Very comfortable for long days. Size guide was accurate for me.'],
  ['Meera J.', 3, 'Decent', 'Nice product but runs slightly large. Exchange process was easy though.'],
  ['Arjun K.', 5, 'Premium feel', 'Feels premium and looks even better in person. Packaging was lovely too.'],
  ['Sneha P.', 4, 'Good purchase', 'Matches the description well. Washed it twice and it still looks new.']
];

function sizesFor(cat, art) {
  if (cat === 'Kids' && art === 'sneaker') return ['UK 10C', 'UK 11C', 'UK 12C', 'UK 13C'];
  if (cat === 'Kids') return ['2-3Y', '4-5Y', '6-7Y', '8-9Y'];
  if (cat === 'Footwear') return ['UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'];
  if (cat === 'Accessories') return art === 'belt' ? ['S', 'M', 'L'] : ['One Size'];
  if (cat === 'Women') return ['XS', 'S', 'M', 'L', 'XL'];
  return ['S', 'M', 'L', 'XL', 'XXL'];
}

/* deterministic pseudo random so seed is stable */
function seeded(n) { const x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); }

function buildSeedProducts() {
  return RAW_PRODUCTS.map((r, i) => {
    const [name, brand, category, sub, occasion, price, mrp, art, tintName, tint, sold, rating, flash] = r;
    const sizes = sizesFor(category, art);
    const stock = {};
    sizes.forEach((s, j) => {
      const v = Math.floor(seeded(i * 7 + j) * 18);
      stock[s] = v < 3 ? (seeded(i + j) > .5 ? 0 : 2) : v;
    });
    if (i === 5) sizes.forEach(s => stock[s] = 0);           // demo: a fully sold-out product
    if (i === 25) { sizes.forEach(s => stock[s] = 0); stock['UK 7'] = 1; } // demo: only one piece left
    const alts = COLOR_PALETTE.filter(c => c[1] !== tint)
      .sort((a, b) => seeded(i + a[1].length + a[0].length) - seeded(i + b[0].length)).slice(0, 2);
    const reviews = [0, 1, 2].map(k => {
      const rv = REVIEW_POOL[(i + k * 3) % REVIEW_POOL.length];
      return { id: 'r' + i + k, name: rv[0], rating: rv[1], title: rv[2], body: rv[3],
        date: Date.now() - (k + 1) * 86400000 * (3 + (i % 9)), verified: true };
    });
    const kind = category === 'Footwear' || art === 'sneaker' ? 'footwear' : category === 'Accessories' ? 'accessory' : 'default';
    return {
      id: 'P' + String(1001 + i),
      name, brand, category, sub, occasion, price, mrp, art,
      colors: [[tintName, tint], ...alts],
      sizes, stock, sold, rating,
      ratingCount: 40 + Math.floor(seeded(i * 3) * 900),
      flash: !!flash,
      description: DESCRIPTIONS[art] || DESCRIPTIONS.tshirt,
      highlights: HIGHLIGHTS[kind],
      material: kind === 'footwear' ? 'Leather / Synthetic upper, rubber sole' :
        kind === 'accessory' ? 'Premium leather & metal fittings' : 'Cotton blend · Machine wash cold',
      reviews,
      createdAt: Date.now() - (RAW_PRODUCTS.length - i) * 86400000 * 2
    };
  });
}

const SEED_USERS = [
  { id: 'U1', name: 'Store Admin', email: 'admin@stylehub.com', password: 'admin123', role: 'admin', phone: '9000000000', createdAt: Date.now() - 86400000 * 300 },
  { id: 'U2', name: 'Aisha Kapoor', email: 'demo@stylehub.com', password: 'demo123', role: 'customer', phone: '9876543210',
    address: { line1: '14, Lake View Apartments', line2: 'Anna Nagar', city: 'Chennai', state: 'Tamil Nadu', pin: '600040' },
    createdAt: Date.now() - 86400000 * 120 },
  { id: 'U3', name: 'Rohan Mehta', email: 'rohan@example.com', password: 'rohan123', role: 'customer', phone: '9123456780',
    address: { line1: '22B, Palm Grove', line2: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pin: '400050' },
    createdAt: Date.now() - 86400000 * 60 }
];

function buildSeedOrders(products) {
  const p = id => products.find(x => x.id === id);
  const line = (id, size, qty) => { const x = p(id); return { pid: id, name: x.name, art: x.art, color: x.colors[0], size, qty, price: x.price }; };
  const mk = (id, uid, items, daysAgo, stage, pay) => {
    const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
    const u = SEED_USERS.find(x => x.id === uid);
    return { id, userId: uid, items, subtotal: sub, discount: 0, shipping: sub >= 999 ? 0 : 79, total: sub + (sub >= 999 ? 0 : 79),
      address: { name: u.name, phone: u.phone, ...u.address }, payment: pay, placedAt: Date.now() - daysAgo * 86400000,
      stage, manual: true, history: [] };
  };
  return [
    mk('SH240981', 'U2', [line('P1001', 'S', 1), line('P1023', 'UK 6', 1)], 18, 4, 'Card •••• 4242'),
    mk('SH241337', 'U2', [line('P1007', 'M', 1)], 2, 2, 'UPI'),
    mk('SH241402', 'U3', [line('P1015', 'L', 1), line('P1009', 'M', 2), line('P1030', 'One Size', 1)], 5, 3, 'Cash on Delivery')
  ];
}

const COUPONS = {
  STYLE10: { type: 'pct', value: 10, label: '10% off your order' },
  FLASH20: { type: 'pct', value: 20, min: 2999, label: '20% off on orders above ₹2,999' },
  WELCOME200: { type: 'flat', value: 200, min: 1499, label: '₹200 off on orders above ₹1,499' }
};

const ORDER_STAGES = ['Order Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];
