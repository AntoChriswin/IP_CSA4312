// MedCare UI prototype — small interactions only (no backend)

(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  // Mobile nav
  const menuBtn = $(".menu-btn");
  if (menuBtn) menuBtn.addEventListener("click", () => $(".nav").classList.toggle("open"));

  // Filters toggle (mobile)
  const fBtn = $("[data-toggle-filters]");
  if (fBtn) fBtn.addEventListener("click", () => $(".filters").classList.toggle("open"));

  // Tabs: <div class="tabs" data-tabs="x"><button data-tab="a">  +  <div class="tab-panel" data-panel="a">
  $$("[data-tabs]").forEach((tabs) => {
    const group = tabs.dataset.tabs;
    $$("button", tabs).forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("button", tabs).forEach((b) => b.classList.toggle("on", b === btn));
        $$(`[data-group="${group}"]`).forEach((p) => p.classList.toggle("on", p.dataset.panel === btn.dataset.tab));
      });
    });
  });

  // Single-select groups (segmented controls, role pickers, days, slots)
  $$("[data-pick]").forEach((wrap) => {
    wrap.addEventListener("click", (e) => {
      const item = e.target.closest("button, .day, .slot");
      if (!item || !wrap.contains(item)) return;
      if (item.classList.contains("full") || item.classList.contains("taken")) return;
      $$(".on", wrap).forEach((x) => x.classList.remove("on"));
      item.classList.add("on");
      wrap.dispatchEvent(new CustomEvent("picked", { detail: item }));
    });
  });

  // Booking summary update
  const days = $("#days"), slots = $("#slots");
  const sumDate = $("#sum-date"), sumTime = $("#sum-time");
  if (days && sumDate) days.addEventListener("picked", (e) => (sumDate.textContent = e.detail.dataset.label));
  if (slots && sumTime) slots.addEventListener("picked", (e) => (sumTime.textContent = e.detail.textContent.trim()));

  // Modals
  $$("[data-open]").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.preventDefault();
      const m = document.getElementById(b.dataset.open);
      if (m) m.classList.add("open");
    })
  );
  $$(".modal-bg").forEach((bg) => {
    bg.addEventListener("click", (e) => {
      if (e.target === bg || e.target.closest("[data-close]")) bg.classList.remove("open");
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") $$(".modal-bg.open").forEach((m) => m.classList.remove("open"));
  });

  // Toast
  let toastEl;
  window.toast = function (msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.remove("show"), 2400);
  };
  $$("[data-toast]").forEach((b) =>
    b.addEventListener("click", (e) => {
      if (b.tagName === "BUTTON" && b.type === "submit") e.preventDefault();
      const bg = b.closest(".modal-bg");
      if (bg) bg.classList.remove("open");
      toast(b.dataset.toast);
    })
  );
  $$("form[data-demo]").forEach((f) =>
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (f.dataset.go) location.href = f.dataset.go;
      else toast(f.dataset.demo || "Saved");
    })
  );

  // Auth: login / signup switch
  $$("[data-auth]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const mode = a.dataset.auth;
      $$("[data-auth-view]").forEach((v) => (v.hidden = v.dataset.authView !== mode));
    })
  );

  // Auth: role changes where "Continue" goes
  const roles = $("#roles");
  if (roles) {
    const dest = { patient: "patient.html", hospital: "hospital-portal.html", admin: "admin.html" };
    const apply = (r) => $$("form[data-go]").forEach((f) => (f.dataset.go = dest[r]));
    roles.addEventListener("picked", (e) => apply(e.detail.dataset.role));
    if (location.hash === "#hospital") $('[data-role="hospital"]', roles).click();
    if (location.hash === "#signup") $$("[data-auth-view]").forEach((v) => (v.hidden = v.dataset.authView !== "signup"));
  }
})();
