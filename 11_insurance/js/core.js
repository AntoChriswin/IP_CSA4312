/* ==========================================================
   InsureEasy — shared core: icons, data store, session, UI helpers
   All data lives in localStorage so the prototype works without a backend.
   ========================================================== */

/* ---------- Icons (inline SVG, Lucide-style strokes) ---------- */
const ICONS = {
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.7-3.6A2 2 0 0 0 13.7 6H7.3a2 2 0 0 0-1.6.8L3 10l-1.5 1.1C.7 11.3 0 12.1 0 13v3c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M9 17h6"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  life: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24M14.83 14.83l4.24 4.24M14.83 9.17l4.24-4.24M4.93 19.07l4.24-4.24"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  userCheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  rupee: '<path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3c6.67 0 6.67-10 0-10"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  sparkle: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  headset: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  claim: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
};
function icon(name, cls = 'ico') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}
/* Replace <i data-i="name"></i> placeholders in static HTML */
function hydrateIcons(root = document) {
  root.querySelectorAll('i[data-i]').forEach(el => { el.outerHTML = icon(el.dataset.i, el.className || 'ico'); });
}

/* ---------- Date helpers ---------- */
const DAY = 86400000;
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const toISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isoOffset = n => { const d = today(); d.setDate(d.getDate() + n); return toISO(d); };
const daysUntil = iso => Math.round((new Date(iso + 'T00:00:00') - today()) / DAY);
const fmtDate = iso => iso ? new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fmtDateTime = iso => new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const uid = p => p + Math.random().toString(36).slice(2, 8).toUpperCase();
const initials = name => (name || '?').split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Data store ---------- */
const DB_KEY = 'insureeasy_db_v1';
const SESSION_KEY = 'insureeasy_session';

function seed() {
  const agents = [
    { id: 'AG1001', name: 'Ravi Kumar', email: 'ravi@insureeasy.com', phone: '9876543210', password: 'agent123', license: 'IRDA-AG-55821', city: 'Chennai', status: 'approved', joined: isoOffset(-320) },
    { id: 'AG1002', name: 'Anitha Raj', email: 'anitha@insureeasy.com', phone: '9876501234', password: 'agent123', license: 'IRDA-AG-60213', city: 'Coimbatore', status: 'approved', joined: isoOffset(-210) },
    { id: 'AG1003', name: 'Karthik S', email: 'karthik@insureeasy.com', phone: '9123456780', password: 'agent123', license: 'IRDA-AG-71100', city: 'Madurai', status: 'pending', joined: isoOffset(-3) },
    { id: 'AG1004', name: 'Meena Iyer', email: 'meena@insureeasy.com', phone: '9000012345', password: 'agent123', license: 'IRDA-AG-71542', city: 'Bengaluru', status: 'pending', joined: isoOffset(-1) },
    { id: 'AG1005', name: 'Joseph D', email: 'joseph@insureeasy.com', phone: '9888877766', password: 'agent123', license: 'IRDA-AG-49001', city: 'Trichy', status: 'rejected', joined: isoOffset(-40) },
  ];
  const customers = [
    { id: 'CU2001', agentId: 'AG1001', name: 'Priya Sharma', email: 'priya@mail.com', phone: '9840012345', password: 'user123', dob: '1992-04-18', address: '12, Anna Nagar, Chennai', created: isoOffset(-300) },
    { id: 'CU2002', agentId: 'AG1001', name: 'Arjun Mehta', email: 'arjun@mail.com', phone: '9840098765', password: 'user123', dob: '1988-11-02', address: '45, T Nagar, Chennai', created: isoOffset(-250) },
    { id: 'CU2003', agentId: 'AG1001', name: 'Lakshmi Narayanan', email: 'lakshmi@mail.com', phone: '9840055555', password: 'user123', dob: '1975-07-21', address: '8, Adyar, Chennai', created: isoOffset(-120) },
    { id: 'CU2004', agentId: 'AG1001', name: 'Vikram Rao', email: 'vikram@mail.com', phone: '9840077777', password: 'user123', dob: '1995-01-30', address: '22, Velachery, Chennai', created: isoOffset(-60) },
    { id: 'CU2005', agentId: 'AG1002', name: 'Divya Menon', email: 'divya@mail.com', phone: '9840066666', password: 'user123', dob: '1990-09-09', address: '3, RS Puram, Coimbatore', created: isoOffset(-90) },
  ];
  const P = (id, no, cust, agent, type, plan, premium, freq, sum, startOff, dueOff, status) =>
    ({ id, policyNo: no, customerId: cust, agentId: agent, type, plan, premium, frequency: freq, sumAssured: sum, start: isoOffset(startOff), nextDue: isoOffset(dueOff), status });
  const policies = [
    P('PO1', 'IE-HL-240871', 'CU2001', 'AG1001', 'Health', 'Family Floater Plus', 1850, 'Monthly', 1000000, -300, 4, 'Active'),
    P('PO2', 'IE-AU-240872', 'CU2001', 'AG1001', 'Auto', 'Comprehensive Car Cover', 9600, 'Yearly', 650000, -200, 18, 'Active'),
    P('PO3', 'IE-HM-240873', 'CU2001', 'AG1001', 'Home', 'Home Shield Basic', 2400, 'Quarterly', 2500000, -150, -3, 'Active'),
    P('PO4', 'IE-HL-240874', 'CU2002', 'AG1001', 'Health', 'Individual Care', 980, 'Monthly', 500000, -250, 2, 'Active'),
    P('PO5', 'IE-LI-240875', 'CU2003', 'AG1001', 'Life', 'Term Secure 30', 14500, 'Yearly', 10000000, -120, -12, 'Lapsed'),
    P('PO6', 'IE-AU-240876', 'CU2004', 'AG1001', 'Auto', 'Two-Wheeler Third Party', 1200, 'Yearly', 80000, -60, 40, 'Active'),
    P('PO7', 'IE-HM-240877', 'CU2002', 'AG1001', 'Home', 'Home Shield Premium', 3900, 'Quarterly', 5000000, -10, 80, 'Pending'),
    P('PO8', 'IE-HL-240878', 'CU2005', 'AG1002', 'Health', 'Senior Citizen Care', 2600, 'Monthly', 700000, -90, 6, 'Active'),
  ];
  const sms = [
    { id: 'SM1', agentId: 'AG1001', customerId: 'CU2001', policyId: 'PO3', kind: 'overdue', message: 'Dear Priya Sharma, your premium of ₹2,400 for policy IE-HM-240873 was due on ' + fmtDate(isoOffset(-3)) + '. Please pay at the earliest to avoid lapse. - InsureEasy', sentAt: new Date(Date.now() - 2 * DAY).toISOString(), read: false },
    { id: 'SM2', agentId: 'AG1001', customerId: 'CU2001', policyId: 'PO1', kind: 'reminder', message: 'Dear Priya Sharma, a gentle reminder: premium ₹1,850 for policy IE-HL-240871 is due on ' + fmtDate(isoOffset(4)) + '. - InsureEasy', sentAt: new Date(Date.now() - 5 * 3600000).toISOString(), read: false },
    { id: 'SM3', agentId: 'AG1001', customerId: 'CU2001', policyId: 'PO2', kind: 'custom', message: 'Hi Priya, your car insurance renewal is coming up. Reply or call me to review add-ons like zero depreciation. - Ravi, InsureEasy', sentAt: new Date(Date.now() - 9 * DAY).toISOString(), read: true },
    { id: 'SM4', agentId: 'AG1001', customerId: 'CU2003', policyId: 'PO5', kind: 'overdue', message: 'Dear Lakshmi Narayanan, policy IE-LI-240875 has lapsed due to non-payment. Contact your agent to revive it. - InsureEasy', sentAt: new Date(Date.now() - 1 * DAY).toISOString(), read: false },
  ];
  const payments = [
    { id: 'PY1', policyId: 'PO1', customerId: 'CU2001', amount: 1850, date: isoOffset(-26), method: 'UPI' },
    { id: 'PY2', policyId: 'PO2', customerId: 'CU2001', amount: 9600, date: isoOffset(-200), method: 'Card' },
    { id: 'PY3', policyId: 'PO3', customerId: 'CU2001', amount: 2400, date: isoOffset(-93), method: 'Net Banking' },
  ];
  const claims = [
    { id: 'CL1', policyId: 'PO1', customerId: 'CU2001', amount: 42000, reason: 'Hospitalisation — dengue treatment', date: isoOffset(-45), status: 'Approved' },
  ];
  return { agents, customers, policies, sms, payments, claims, admin: { username: 'admin', password: 'admin123', name: 'System Admin' } };
}

const Store = {
  load() {
    try { const raw = localStorage.getItem(DB_KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    const db = seed(); this.save(db); return db;
  },
  save(db) { try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) {} },
  reset() { try { localStorage.removeItem(DB_KEY); } catch (e) {} return this.load(); },
};
let db = Store.load();
const commit = () => Store.save(db);

/* ---------- Session ---------- */
const Session = {
  get() { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch (e) { return null; } },
  set(s) { try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) {} },
  clear() { try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {} },
  require(role) {
    const s = this.get();
    if (!s || s.role !== role) { location.href = 'login.html?role=' + role; return null; }
    return s;
  },
};
function logout() { Session.clear(); location.href = 'login.html'; }

/* ---------- Policy helpers ---------- */
const TYPE_META = {
  Health: { icon: 'heart', cls: 'health', tone: 'tone-teal' },
  Auto:   { icon: 'car', cls: 'auto', tone: 'tone-blue' },
  Home:   { icon: 'home', cls: 'home', tone: 'tone-amber' },
  Life:   { icon: 'life', cls: 'life', tone: 'tone-red' },
};
function statusBadge(s) {
  const map = { Active: 'ok', approved: 'ok', Approved: 'ok', Paid: 'ok', Pending: 'warn', pending: 'warn', Lapsed: 'bad', rejected: 'bad', Rejected: 'bad', 'Under Review': 'info' };
  const label = s.charAt(0).toUpperCase() + s.slice(1);
  return `<span class="badge badge-${map[s] || 'muted'}">${esc(label)}</span>`;
}
function dueBadge(p) {
  if (p.status === 'Lapsed') return '<span class="badge badge-bad">Lapsed</span>';
  const d = daysUntil(p.nextDue);
  if (d < 0) return `<span class="badge badge-bad">Overdue ${-d}d</span>`;
  if (d <= 7) return `<span class="badge badge-warn">Due in ${d}d</span>`;
  return `<span class="badge badge-muted">In ${d} days</span>`;
}
function advanceDue(p) {
  const d = new Date(p.nextDue + 'T00:00:00');
  const add = { Monthly: 1, Quarterly: 3, 'Half-Yearly': 6, Yearly: 12 }[p.frequency] || 1;
  d.setMonth(d.getMonth() + add);
  p.nextDue = toISO(d);
}

/* ---------- UI helpers ---------- */
function toast(msg) {
  let box = document.querySelector('.toasts');
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = icon('check') + '<span>' + esc(msg) + '</span>';
  box.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

function openModal({ title, body, confirmText = 'Save', onConfirm, danger = false, wide = false }) {
  closeModal();
  const bg = document.createElement('div');
  bg.className = 'modal-bg open'; bg.id = 'modal';
  bg.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}" style="${wide ? 'max-width:720px' : ''}">
      <div class="modal-head"><h3>${esc(title)}</h3><button class="icon-btn" data-close aria-label="Close">${icon('x')}</button></div>
      <form class="modal-form" novalidate>
        <div class="modal-body">${body}</div>
        <div class="modal-foot">
          <button type="button" class="btn btn-outline" data-close>Cancel</button>
          ${onConfirm ? `<button type="submit" class="btn ${danger ? 'btn-danger' : 'btn-primary'}">${esc(confirmText)}</button>` : ''}
        </div>
      </form>
    </div>`;
  document.body.appendChild(bg);
  bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-close]')) closeModal(); });
  const form = bg.querySelector('form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = Object.fromEntries(new FormData(form).entries());
    if (onConfirm && onConfirm(data, form) !== false) closeModal();
  });
  const first = form.querySelector('input,select,textarea'); if (first) first.focus();
  return bg;
}
function closeModal() { const m = document.getElementById('modal'); if (m) m.remove(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ---------- Dashboard shell: view switching + mobile sidebar ---------- */
function initShell(onView) {
  const app = document.querySelector('.app');
  const links = document.querySelectorAll('.side-nav a[data-view]');
  const title = document.getElementById('pageTitle');
  function show(view) {
    links.forEach(a => a.classList.toggle('active', a.dataset.view === view));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    const a = [...links].find(l => l.dataset.view === view);
    if (title && a) title.textContent = a.dataset.title || a.textContent.trim();
    app.classList.remove('nav-open');
    if (history.replaceState) history.replaceState(null, '', '#' + view);
    onView && onView(view);
    window.scrollTo(0, 0);
  }
  links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); show(a.dataset.view); }));
  document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); show(b.dataset.goto); }));
  const mb = document.querySelector('.menu-btn');
  if (mb) mb.addEventListener('click', () => app.classList.toggle('nav-open'));
  app.addEventListener('click', e => { if (app.classList.contains('nav-open') && !e.target.closest('.sidebar') && !e.target.closest('.menu-btn')) app.classList.remove('nav-open'); });
  document.querySelectorAll('[data-logout]').forEach(b => b.addEventListener('click', logout));
  const start = location.hash.slice(1);
  show([...links].some(l => l.dataset.view === start) ? start : links[0].dataset.view);
  return show;
}

/* Build the SMS text for a policy */
function smsTemplate(kind, customer, policy, agent) {
  const due = fmtDate(policy.nextDue);
  const amt = money(policy.premium);
  if (kind === 'reminder') return `Dear ${customer.name}, a gentle reminder: premium ${amt} for policy ${policy.policyNo} (${policy.plan}) is due on ${due}. Pay online at insureeasy.in to stay covered. - InsureEasy`;
  if (kind === 'overdue') return `Dear ${customer.name}, your premium of ${amt} for policy ${policy.policyNo} was due on ${due}. Please pay at the earliest to avoid policy lapse. - InsureEasy`;
  if (kind === 'renewal') return `Hi ${customer.name}, your ${policy.type} policy ${policy.policyNo} is up for renewal. Call me on ${agent.phone} to review your cover. - ${agent.name}, InsureEasy`;
  return `Hi ${customer.name}, `;
}

document.addEventListener('DOMContentLoaded', () => hydrateIcons());
