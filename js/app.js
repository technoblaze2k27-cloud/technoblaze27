/* ============================================================
   TECHNOBLAZE '27 · JSON-driven renderer
   Every string, card, and page is built from config.json.
   ============================================================ */
'use strict';

/* Helpers */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);

/* Inline icon set */
const ICONS = {
  bolt: '<path d="M12 2.5 20.2 7.25v9.5L12 21.5 3.8 16.75v-9.5Z"/><circle cx="12" cy="12" r="3.2"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  'arrow-right': '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5m6 6-6-6 6-6"/>',
  'arrow-up': '<path d="M12 19V5m-6 6 6-6 6 6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4m0-4h.01"/>',
  insta: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  rupee: '<path d="M6 3h12M6 8h12"/><path d="m6 13 8.5 8"/><path d="M6 13h3"/><path d="M9 13c6.667 0 6.667-10 0-10"/>',
  helmet: '<path d="M2.5 16.5h19"/><path d="M5 16.5v-1.7A7 7 0 0 1 12 8a7 7 0 0 1 7 6.8v1.7"/><path d="M10 8.3V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3.3"/><path d="M2.5 16.5a2.5 2.5 0 0 0 2.5 2.5h14a2.5 2.5 0 0 0 2.5-2.5"/>',
  paper: '<path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7Z"/><path d="M14 3v4h4"/><path d="M9.5 12h5M9.5 15.5h5"/>',
  poster: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><circle cx="9" cy="8.5" r="1.5"/><path d="m7 16.5 3.2-3.4 2.3 2 2.7-3.1 3.8 4.5"/>',
  cad: '<circle cx="12" cy="4.5" r="1.7"/><path d="M11.2 6 6 20.5M12.8 6 18 20.5"/><path d="M8 14.7a8.6 8.6 0 0 0 8 0"/>',
  survey: '<rect x="9" y="3" width="6" height="4.5" rx="1"/><path d="M12 7.5V11"/><path d="m12 11-5.5 9.5M12 11l5.5 9.5M12 11v9.5"/><path d="M8.3 16.5h7.4"/>',
  strata: '<path d="m3 8.5 9-4.5 9 4.5-9 4.5Z"/><path d="m3 12.5 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>',
  palette: '<path d="M12 3a9 9 0 1 0 .4 18c1.4 0 2-.9 2-1.9 0-1.5-1.3-1.9-1.3-3.1 0-1.1.9-2 2.2-2h1.9A4.8 4.8 0 0 0 21 9.3C20.5 5.7 16.6 3 12 3Z"/><circle cx="7.6" cy="10.2" r="1"/><circle cx="10.4" cy="6.9" r="1"/><circle cx="14.8" cy="7.6" r="1"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="m8.5 7 1.4-2.3h4.2L15.5 7"/><circle cx="12" cy="13.2" r="3.4"/>',
  meme: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.3 2.2 4 2.2 4-2.2 4-2.2"/><path d="M8.3 9.5h.4M15.3 9.5h.4"/>',
  bridge: '<path d="M2.5 17h19"/><path d="M6 17V6.5M18 17V6.5"/><path d="M6 7.5c3.6 4.2 8.4 4.2 12 0"/><path d="M9.2 17v-3.6M12 17v-4.4M14.8 17v-3.6"/><path d="M5 6.5h2M17 6.5h2"/>',
  nodes: '<circle cx="6" cy="6" r="2.1"/><circle cx="18" cy="8" r="2.1"/><circle cx="9" cy="18" r="2.1"/><path d="m8.1 6.6 7.8 1M7 8.1l1.6 7.8M16.6 9.7l-6 6.6"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/><path d="M9 7h7M9 11h5"/>',
  whatsapp: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/>'
};

const icon = (name, cls = '') =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.bolt}</svg>`;

/* Config loader */
let CFG = null;
async function loadConfig() {
  if (CFG) return CFG;
  const res = await fetch('config.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`config.json → HTTP ${res.status}`);
  CFG = await res.json();
  return CFG;
}

/* Shared Chrome */
const isHome = () => document.body.dataset.page === 'home';
const anchor = (href) => (isHome() ? href : `index.html${href}`);

function renderChrome(cfg) {
  const L = cfg.labels;
  const brandHTML = `
    <a class="brand" href="${anchor('#home')}" aria-label="${esc(cfg.site.name)} ${esc(cfg.site.edition)} home">
      <img src="logo.png" alt="${esc(cfg.site.name)} logo" width="34" height="34">
      <span class="brand-name">${esc(cfg.site.name)} <span class="brand-edition">${esc(cfg.site.edition)}</span>
        <small>${esc(cfg.site.organizer)}</small>
      </span>
    </a>`;

  const navHTML = cfg.nav
    .map((n) => `<a href="${anchor(n.href)}" data-spy="${esc(n.href.slice(1))}">${esc(n.label)}</a>`)
    .join('');

  $('#header').innerHTML = `
    <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>
    <div class="header-inner">
      ${brandHTML}
      <nav class="nav-links" aria-label="Primary">${navHTML}</nav>
      <a class="btn btn-primary btn-sm header-cta" href="${anchor('#register')}">${esc(cfg.hero.ctaPrimary)}</a>
      <button class="burger" id="burger" type="button" aria-label="${esc(L.menu)}" aria-expanded="false" aria-controls="drawer">${icon('menu')}</button>
    </div>`;

  $('#drawer').innerHTML = `
    <div class="drawer-backdrop" data-drawer-close></div>
    <div class="drawer-panel">
      <div class="drawer-top">
        ${brandHTML}
        <button class="burger" id="drawer-close" type="button" aria-label="${esc(L.close)}">${icon('x')}</button>
      </div>
      <nav class="drawer-links" aria-label="Mobile">
        ${cfg.nav.map((n, i) => `<a href="${anchor(n.href)}"><small>0${i + 1}</small>${esc(n.label)}</a>`).join('')}
        <a href="${anchor('#register')}"><small>0${cfg.nav.length + 1}</small>${esc(cfg.hero.ctaPrimary)}</a>
      </nav>
      <div class="drawer-footer">
        <a class="btn btn-primary btn-block" href="${anchor('#register')}">${esc(cfg.hero.ctaPrimary)}</a>
        <p class="drawer-foot">${esc(cfg.site.tagline)}</p>
      </div>
    </div>`;

  const tel = (p) => `tel:${String(p).replace(/[^\d+]/g, '')}`;
  const techLinks = cfg.events.filter((e) => e.category === 'technical');
  const nonTechLinks = cfg.events.filter((e) => e.category === 'non-technical');
  const evLink = (e) => `<a href="event.html?e=${encodeURIComponent(e.id)}">${esc(e.name)}</a>`;

  $('#footer').innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <div class="footer-brand-row">
            <img src="logo.png" alt="" width="38" height="38" loading="lazy">
            <span class="brand-name">${esc(cfg.site.name)} <span class="brand-edition">${esc(cfg.site.edition)}</span>
              <small>${esc(cfg.site.organizer)}</small>
            </span>
          </div>
          <p class="footer-blurb">${esc(cfg.footer.blurb)}</p>
        </div>
        <div>
          <h4>${esc(cfg.footer.exploreTitle)}</h4>
          <div class="footer-links">
            ${cfg.nav.map((n) => `<a href="${anchor(n.href)}">${esc(n.label)}</a>`).join('')}
            <a href="${anchor('#register')}">${esc(cfg.hero.ctaPrimary)}</a>
          </div>
        </div>
        <div>
          <h4>${esc(cfg.footer.technicalTitle)}</h4>
          <div class="footer-links">${techLinks.map(evLink).join('')}</div>
        </div>
        <div>
          <h4>${esc(cfg.footer.nonTechnicalTitle)}</h4>
          <div class="footer-links">${nonTechLinks.map(evLink).join('')}</div>
        </div>
        <div>
          <h4>${esc(cfg.footer.contactTitle)}</h4>
          <div class="footer-contact">
            <a href="mailto:${esc(cfg.contact.email)}">${icon('mail')}${esc(cfg.contact.email)}</a>
            ${cfg.contact.people.filter((p) => p.phone).slice(0, 3).map((p) => `<a href="${tel(p.phone)}">${icon('phone')}${esc(p.name)} · ${esc(p.phone)}</a>`).join('')}
            <span>${icon('pin')}${esc(cfg.contact.address)}</span>
            <a href="${esc(cfg.contact.instagram)}" target="_blank" rel="noopener noreferrer">${icon('insta')}${esc(cfg.contact.instagramLabel)}</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <p>${esc(cfg.footer.copyright)}</p>
        <p>${esc(cfg.footer.credit)}${cfg.footer.creditName && cfg.footer.creditUrl ? ` <a class="footer-credit-link" href="${esc(cfg.footer.creditUrl)}" target="_blank" rel="noopener noreferrer">${esc(cfg.footer.creditName)}</a>` : ''}</p>
      </div>
    </div>`;

  /* Accessible mobile drawer with focus management & Escape handling */
  const drawer = $('#drawer');
  const burger = $('#burger');
  const closeBtn = $('#drawer-close');
  let lastFocused = null;

  const setDrawer = (open) => {
    const isOpen = drawer.classList.contains('open');
    if (open === isOpen) return;

    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('drawer-open', open);
    burger.setAttribute('aria-expanded', String(open));

    if (open) {
      lastFocused = document.activeElement;
      requestAnimationFrame(() => closeBtn.focus());
    } else if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
      lastFocused = null;
    }
  };

  burger.addEventListener('click', () => setDrawer(true));
  closeBtn.addEventListener('click', () => setDrawer(false));
  drawer.addEventListener('click', (ev) => {
    if (ev.target.hasAttribute('data-drawer-close')) setDrawer(false);
  });
  $$('#drawer a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));

  document.addEventListener('keydown', (e) => {
    if (!drawer.classList.contains('open')) return;
    if (e.key === 'Escape') {
      setDrawer(false);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = $$('a[href], button:not([disabled])', drawer);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* Header scrolled state, progress bar, and back to top */
  const toTop = $('#to-top');
  const progressBar = $('#scroll-progress');
  toTop.innerHTML = icon('arrow-up');
  toTop.setAttribute('aria-label', L.backToTop);

  let scrollTicking = false;
  const updateScrollUI = () => {
    const y = window.scrollY;
    $('#header').classList.toggle('scrolled', y > 12);
    toTop.classList.toggle('show', y > 560);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = `scaleX(${pct})`;
    }
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
  });
}

/* Reveal on scroll */
const revealIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        revealIO.unobserve(en.target);
      }
    });
  },
  { threshold: 0.08, rootMargin: '0px 0px -24px' }
);

function observeReveals(root = document) {
  $$('.reveal:not(.in)', root).forEach((el) => {
    if (REDUCED) el.classList.add('in');
    else revealIO.observe(el);
  });
}

/* Toast */
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.innerHTML = `${icon('check')}<span>${esc(msg)}</span>`;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

/* Shared Event Card */
function statusHTML(cfg, status) {
  const map = {
    open: ['status-open', cfg.labels.open],
    closed: ['status-closed', cfg.labels.closed],
    'coming-soon': ['status-soon', cfg.labels.comingSoon]
  };
  const [cls, label] = map[status] || map.open;
  return `<span class="status ${cls}"><span class="dot" aria-hidden="true"></span>${esc(label)}</span>`;
}

const feeText = (cfg, fee) => (Number(fee) > 0 ? `₹${esc(fee)}` : esc(cfg.labels.free));

function eventCard(cfg, e, i = 0) {
  const cat = cfg.categories[e.category];
  const badge = e.category === 'technical' ? 'badge-tech' : 'badge-nontech';
  return `
  <a class="event-card reveal" style="--d:${(i % 3) * 0.05}s" href="event.html?e=${encodeURIComponent(e.id)}" aria-label="${esc(e.name)}: ${esc(cfg.labels.viewDetails)}">
    <div class="event-card-top">
      <span class="event-icon">${icon(e.icon)}</span>
      <span class="badge ${badge}">${esc(cat.label)}</span>
    </div>
    <h3>${esc(e.name)}</h3>
    <p class="event-tagline">${esc(e.tagline)}</p>
    <div class="event-card-foot">
      <span class="event-team">${icon('users')}${esc(e.teamSize.label)}</span>
      <span class="card-link">${esc(cfg.labels.viewDetails)}${icon('arrow-right')}</span>
    </div>
  </a>`;
}

/* ============================================================
   HOME PAGE
   ============================================================ */
function renderHome(cfg) {
  /* Hero */
  $('#hero-badge').textContent = cfg.hero.badge;
  $('#hero-title').innerHTML = `${esc(cfg.site.name)} <span class="edition">${esc(cfg.site.edition)}</span>`;
  $('#hero-tagline').textContent = cfg.site.tagline;
  $('#hero-sub').textContent = cfg.site.subtitle;
  $('#hero-meta').innerHTML = `
    <span>${icon('calendar')}${esc(cfg.site.displayDate)}</span>
    <span>${icon('pin')}${esc(cfg.site.venue)}</span>`;
  $('#hero-status').innerHTML = `<span class="dot" aria-hidden="true"></span><span>${esc(cfg.hero.statusLabel)}</span>`;
  const quickLinks = [
    cfg.hero.ruleBookUrl
      ? `<a class="btn btn-sm btn-ghost" href="${esc(cfg.hero.ruleBookUrl)}" target="_blank" rel="noopener noreferrer">${icon('book')}${esc(cfg.hero.ruleBookLabel || 'Rule Book')}${icon('external')}</a>`
      : '',
    cfg.hero.whatsappUrl
      ? `<a class="btn btn-sm btn-whatsapp" href="${esc(cfg.hero.whatsappUrl)}" target="_blank" rel="noopener noreferrer">${icon('whatsapp')}${esc(cfg.hero.whatsappLabel || 'Join WhatsApp Group')}</a>`
      : ''
  ].filter(Boolean).join('');

  $('#hero-ctas').innerHTML = `
    <a class="btn btn-primary" href="#register">${esc(cfg.hero.ctaPrimary)}${icon('arrow-right')}</a>
    <a class="btn btn-secondary" href="#events">${esc(cfg.hero.ctaSecondary)}</a>
    ${quickLinks ? `<div class="hero-quick-links">${quickLinks}</div>` : ''}`;
  $('#scroll-hint').innerHTML = `${esc(cfg.hero.scrollHint)}${icon('chevron-down')}`;

  /* Stats ledger */
  $('#stats').innerHTML = cfg.stats
    .map(
      (s, i) => `
    <div class="stat reveal" style="--d:${i * 0.05}s">
      <div class="stat-value" data-count="${esc(s.value)}" data-prefix="${esc(s.prefix || '')}" data-suffix="${esc(s.suffix || '')}">${esc(s.prefix || '')}${esc(s.value)}${esc(s.suffix || '')}</div>
      <div class="stat-label">${esc(s.label)}</div>
    </div>`
    )
    .join('');
  animateStats();

  /* About */
  $('#about-head').innerHTML = `
    <span class="eyebrow">${esc(cfg.about.eyebrow)}</span>
    <h2 class="section-title">${esc(cfg.about.title)}</h2>`;
  $('#about-copy').innerHTML = cfg.about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('');
  $('#about-notes').innerHTML = (cfg.about.notes || [])
    .map((n, i) => `<p>${i === 0 ? '<strong>Note:</strong> ' : ''}${esc(n)}</p>`)
    .join('');
  $('#about-highlights').innerHTML = cfg.about.highlights
    .map(
      (h, i) => `
    <div class="highlight reveal" style="--d:${i * 0.05}s">
      <span class="highlight-icon">${icon(h.icon)}</span>
      <div>
        <h3>${esc(h.title)}</h3>
        <p>${esc(h.text)}</p>
      </div>
    </div>`
    )
    .join('');

  /* Events Hub */
  $('#events-head').innerHTML = `
    <span class="eyebrow">${esc(cfg.eventsSection.eyebrow)}</span>
    <h2 class="section-title">${esc(cfg.eventsSection.title)}</h2>
    <p class="section-sub">${esc(cfg.eventsSection.subtitle)}</p>`;

  const state = { cat: 'all', q: '' };
  const countFor = (id) =>
    id === 'all' ? cfg.events.length : cfg.events.filter((e) => e.category === id).length;

  $('#event-chips').innerHTML = cfg.eventsSection.filters
    .map(
      (f) => `
    <button class="chip ${f.id === 'all' ? 'active' : ''}" type="button" data-cat="${esc(f.id)}" aria-pressed="${f.id === 'all'}">
      ${esc(f.label)}<span class="chip-count">${countFor(f.id)}</span>
    </button>`
    )
    .join('');

  const searchInput = $('#event-search');
  searchInput.placeholder = cfg.eventsSection.searchPlaceholder;
  searchInput.setAttribute('aria-label', cfg.eventsSection.searchPlaceholder);
  $('#search-icon').innerHTML = icon('search');

  const syncChips = () => {
    $$('#event-chips .chip').forEach((c) => {
      const on = c.dataset.cat === state.cat;
      c.classList.toggle('active', on);
      c.setAttribute('aria-pressed', String(on));
    });
  };

  const renderGrid = () => {
    const q = state.q.trim().toLowerCase();
    const list = cfg.events.filter(
      (e) =>
        (state.cat === 'all' || e.category === state.cat) &&
        (!q || (e.name + ' ' + e.tagline + ' ' + e.description).toLowerCase().includes(q))
    );

    $('#events-count').textContent = `${list.length} ${list.length === 1 ? 'event' : 'events'} shown`;

    $('#events-grid').innerHTML = list.length
      ? list.map((e, i) => eventCard(cfg, e, i)).join('')
      : `<div class="empty-state">
          ${icon('search')}
          <h3>${esc(cfg.eventsSection.emptyTitle)}</h3>
          <p>${esc(cfg.eventsSection.emptyText)}</p>
          <button class="btn btn-secondary btn-sm" type="button" id="reset-filters">Reset filters</button>
        </div>`;

    $('#reset-filters')?.addEventListener('click', () => {
      state.cat = 'all';
      state.q = '';
      searchInput.value = '';
      syncChips();
      renderGrid();
      searchInput.focus();
    });

    observeReveals($('#events-grid'));
  };

  $('#event-chips').addEventListener('click', (ev) => {
    const btn = ev.target.closest('.chip');
    if (!btn) return;
    state.cat = btn.dataset.cat;
    syncChips();
    renderGrid();
  });

  searchInput.addEventListener('input', (ev) => {
    state.q = ev.target.value;
    renderGrid();
  });

  renderGrid();

  /* Rules at a Glance */
  $('#rules-head').innerHTML = `
    <span class="eyebrow">${esc(cfg.guidelines.eyebrow)}</span>
    <h2 class="section-title">${esc(cfg.guidelines.title)}</h2>`;

  $('#guidelines').innerHTML = `
    <ol class="rules-list">${cfg.guidelines.items.map((g) => `<li><span>${esc(g)}</span></li>`).join('')}</ol>
    ${cfg.hero.ruleBookUrl ? `<div class="rules-actions"><a class="btn btn-secondary btn-sm" href="${esc(cfg.hero.ruleBookUrl)}" target="_blank" rel="noopener noreferrer">${icon('book')}Download ${esc(cfg.hero.ruleBookLabel || 'Rule Book')}${icon('external')}</a></div>` : ''}`;

  /* Registration */
  $('#register-head').innerHTML = `
    <span class="eyebrow">${esc(cfg.registration.eyebrow)}</span>
    <h2 class="section-title">${esc(cfg.registration.title)}</h2>
    <p class="section-sub">${esc(cfg.registration.subtitle)}</p>`;

  $('#reg-steps').innerHTML = cfg.registration.steps
    .map(
      (s, i) => `
    <div class="step reveal" style="--d:${i * 0.05}s">
      <span class="step-num">0${i + 1}</span>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.text)}</p>
    </div>`
    )
    .join('');

  $('#verify-note').innerHTML = `${icon('shield')}<span>${esc(cfg.registration.verifyNote)}</span>`;
  $('#fee-note').innerHTML = `${icon('info')}<span>${esc(cfg.registration.feeNote)}</span>`;
  renderRegistration(cfg);

  /* Contact */
  $('#contact-head').innerHTML = `
    <span class="eyebrow">${esc(cfg.contact.eyebrow)}</span>
    <h2 class="section-title">${esc(cfg.contact.title)}</h2>
    <p class="section-sub">${esc(cfg.contact.subtitle)}</p>`;

  const initials = (n) =>
    n
      .replace(/^(Dr|Prof)\.\s*/i, '')
      .split(/[\s.]+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  const tel = (p) => `tel:${String(p).replace(/[^\d+]/g, '')}`;

  const facultyHTML = (cfg.contact.faculty || []).length
    ? `
      <div class="contact-group">
        <h3 class="contact-group-title">${esc(cfg.contact.facultyTitle || 'Faculty Coordinators')}</h3>
        <div class="contact-subgrid contact-faculty">
          ${cfg.contact.faculty
            .map(
              (p, i) => `
            <div class="contact-card panel reveal" style="--d:${i * 0.05}s">
              <span class="contact-avatar">${esc(initials(p.name))}</span>
              <span class="contact-role">${esc(p.role)}</span>
              <span class="contact-name">${esc(p.name)}</span>
              ${p.phone ? `<a class="contact-line" href="${tel(p.phone)}">${icon('phone')}${esc(p.phone)}</a>` : ''}
            </div>`
            )
            .join('')}
        </div>
      </div>`
    : '';

  const studentsHTML = `
    <div class="contact-group">
      <h3 class="contact-group-title">${esc(cfg.contact.studentsTitle || 'Student Coordinators')}</h3>
      <div class="contact-subgrid contact-students">
        ${cfg.contact.people
          .map(
            (p, i) => `
          <div class="contact-card panel reveal" style="--d:${i * 0.04}s">
            <span class="contact-avatar">${esc(initials(p.name))}</span>
            <span class="contact-role">${esc(p.role)}</span>
            <span class="contact-name">${esc(p.name)}</span>
            ${p.phone ? `<a class="contact-line" href="${tel(p.phone)}">${icon('phone')}${esc(p.phone)}</a>` : ''}
          </div>`
          )
          .join('')}
      </div>
    </div>`;

  const channelsHTML = `
    <div class="contact-group">
      <h3 class="contact-group-title">Email &amp; Social</h3>
      <div class="contact-subgrid contact-channels">
        <div class="contact-card panel reveal">
          <span class="contact-avatar icon-avatar">${icon('mail')}</span>
          <span class="contact-role">Email</span>
          <span class="contact-name">${esc(cfg.site.shortName)} Desk</span>
          <a class="contact-line" href="mailto:${esc(cfg.contact.email)}">${icon('mail')}${esc(cfg.contact.email)}</a>
        </div>
        <div class="contact-card panel reveal" style="--d:0.05s">
          <span class="contact-avatar icon-avatar">${icon('insta')}</span>
          <span class="contact-role">Instagram</span>
          <span class="contact-name">${esc(cfg.contact.instagramLabel)}</span>
          <a class="contact-line" href="${esc(cfg.contact.instagram)}" target="_blank" rel="noopener noreferrer">${icon('external')}Follow for updates</a>
        </div>
      </div>
    </div>`;

  $('#contact-grid').innerHTML = facultyHTML + studentsHTML + channelsHTML;

  /* Location Map */
  if (cfg.location && $('#location-head') && $('#location-grid')) {
    const loc = cfg.location;
    $('#location-head').innerHTML = `
      <span class="eyebrow">${esc(loc.eyebrow)}</span>
      <h2 class="section-title">${esc(loc.title)}</h2>
      <p class="section-sub">${esc(loc.subtitle)}</p>`;

    $('#location-grid').innerHTML = `
      <div class="location-card panel reveal">
        <div class="location-meta-list">
          <div class="location-meta-item">
            <span class="location-icon">${icon('pin')}</span>
            <div>
              <span class="meta-label">Venue</span>
              <p class="location-val">${esc(loc.college)}</p>
              <p class="location-addr">${esc(loc.address)}</p>
            </div>
          </div>
          <div class="location-meta-item">
            <span class="location-icon">${icon('calendar')}</span>
            <div>
              <span class="meta-label">Dates</span>
              <p class="location-val">${esc(cfg.site.displayDate)}</p>
            </div>
          </div>
          <div class="location-meta-item">
            <span class="location-icon">${icon('bolt')}</span>
            <div>
              <span class="meta-label">Coordinates</span>
              <p class="location-coords">${esc(loc.coordinates)}</p>
            </div>
          </div>
        </div>
        <a class="btn btn-primary btn-block location-cta" href="${esc(loc.mapsUrl)}" target="_blank" rel="noopener noreferrer">
          ${icon('pin')}${esc(loc.ctaLabel)}${icon('external')}
        </a>
      </div>
      <div class="location-map panel">
        <iframe
          title="${esc(loc.college)} on Google Maps"
          src="${esc(loc.embedUrl)}"
          referrerpolicy="no-referrer-when-downgrade"
          allowfullscreen></iframe>
      </div>`;
  }

  initScrollSpy();
  observeReveals();
  initFireCanvas();

  /* Re-scroll deep links once dynamic sections are rendered */
  if (location.hash) {
    const target = document.getElementById(location.hash.slice(1));
    if (target) setTimeout(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }), 60);
  }
}

/* Countdown */
function startCountdown(cfg) {
  const target = new Date(cfg.site.dateISO).getTime();
  const wrap = $('#countdown-grid');
  if (!Number.isFinite(target)) {
    $('#countdown').hidden = true;
    return;
  }

  const cells = ['d', 'h', 'm', 's'];
  wrap.innerHTML = cells
    .map(
      (u) =>
        `<div class="cd-cell"><span class="cd-num" data-u="${u}">00</span><span class="cd-unit">${u}</span></div>`
    )
    .join('');

  const nums = Object.fromEntries($$('.cd-num', wrap).map((n) => [n.dataset.u, n]));
  const pad = (n) => String(n).padStart(2, '0');
  let iv;

  const tick = () => {
    const diff = target - Date.now();
    if (diff <= 0) {
      $('#countdown-label').textContent = '';
      wrap.innerHTML = `<div class="cd-live">${icon('bolt')} ${esc(cfg.hero.liveLabel)}</div>`;
      clearInterval(iv);
      return;
    }
    const vals = {
      d: pad(Math.floor(diff / 864e5)),
      h: pad(Math.floor(diff / 36e5) % 24),
      m: pad(Math.floor(diff / 6e4) % 60),
      s: pad(Math.floor(diff / 1e3) % 60)
    };
    for (const k in vals) {
      if (nums[k] && nums[k].textContent !== vals[k]) nums[k].textContent = vals[k];
    }
  };

  tick();
  iv = setInterval(tick, 1000);
}

/* Stats Count-Up (no flash of 0) */
function animateStats() {
  const els = $$('#stats .stat-value');
  if (REDUCED) return;

  const run = (el) => {
    const end = Number(el.dataset.count) || 0;
    const pre = el.dataset.prefix;
    const suf = el.dataset.suffix;
    const startVal = Math.round(end * 0.4);
    const t0 = performance.now();
    const dur = 750;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(startVal + (end - startVal) * eased) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver(
    (ens) =>
      ens.forEach((en) => {
        if (en.isIntersecting) {
          run(en.target);
          io.unobserve(en.target);
        }
      }),
    { threshold: 0.4 }
  );
  els.forEach((el) => io.observe(el));
}

/* Registration / Google Form */
function isEmbeddableFormUrl(url) {
  return Boolean(url && /docs\.google\.com\/forms/i.test(url));
}

function formURLs(cfg, eventId) {
  const g = cfg.registration.googleForm;
  if (!g.url) return null;
  const ev = cfg.events.find((e) => e.id === eventId);
  const build = (embedded) => {
    try {
      const target = g.embedUrl && embedded ? g.embedUrl : g.url;
      const u = new URL(target);
      if (embedded && isEmbeddableFormUrl(target)) u.searchParams.set('embedded', 'true');
      if (g.eventPrefillEntry && ev) u.searchParams.set(g.eventPrefillEntry, ev.name);
      return u.toString();
    } catch {
      return g.url;
    }
  };
  const embedTarget = g.embedUrl || g.url;
  return {
    embed: isEmbeddableFormUrl(embedTarget) ? build(true) : null,
    tab: build(false)
  };
}

function renderRegistration(cfg) {
  const g = cfg.registration.googleForm;
  const panel = $('#form-panel');
  const urls = formURLs(cfg, '');

  panel.innerHTML = `
    <div class="form-head">
      <span class="form-head-title">${icon('shield')}${esc(g.panelTitle)}</span>
      ${urls ? `<a id="form-tab" class="form-open-tab" href="${esc(urls.tab)}" target="_blank" rel="noopener noreferrer">${esc(g.openNewTab)}${icon('external')}</a>` : ''}
    </div>
    <div id="form-body"></div>`;

  const body = $('#form-body');
  if (!urls) {
    body.innerHTML = `
      <div class="form-fallback">
        <span class="fallback-icon">${icon('shield')}</span>
        <h3>${esc(g.fallbackTitle)}</h3>
        <p>${esc(g.fallbackText)}</p>
        <a class="btn btn-secondary" href="#contact">${icon('phone')}${esc(cfg.contact.title)}</a>
      </div>`;
    return;
  }

  /* Clean direct-launch preview card when Google Form requires sign-in or uses a short link */
  if (!urls.embed) {
    body.innerHTML = `
      <div class="form-preview-card">
        <div class="form-preview-head">
          <span class="fallback-icon">${icon('check')}</span>
          <div>
            <h3>${esc(g.fallbackTitle)}</h3>
            <p>${esc(g.fallbackText)}</p>
          </div>
        </div>
        <div class="form-preview-points">
          <span>${icon('trophy')}All 11 events included</span>
          <span>${icon('calendar')}${esc(cfg.site.displayDate)}</span>
          <span>${icon('pin')}GCE Salem</span>
          <span>${icon('shield')}Food provided · Spot reg. available</span>
        </div>
        <div class="form-preview-actions">
          <a class="btn btn-primary" href="${esc(urls.tab)}" target="_blank" rel="noopener noreferrer">${esc(g.openNewTab)}${icon('external')}</a>
          <span class="form-preview-url">${esc(urls.tab)}</span>
        </div>
      </div>`;
    return;
  }

  body.innerHTML = `
    <div class="form-embed">
      <div class="form-loading" id="form-loading">
        <div>
          <div class="spinner" aria-hidden="true"></div>
          <p>${esc(g.loadingText)}</p>
        </div>
      </div>
      <iframe id="gform" title="${esc(g.panelTitle)}" src="${esc(urls.embed)}" height="${Number(g.height) || 900}" loading="lazy">Loading…</iframe>
    </div>`;
  $('#gform').addEventListener('load', () => $('#form-loading')?.classList.add('hide'), { once: true });
}

/* Scrollspy */
function initScrollSpy() {
  const links = $$('.nav-links a[data-spy]');
  const map = new Map(links.map((a) => [a.dataset.spy, a]));
  const io = new IntersectionObserver(
    (ens) =>
      ens.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => {
          a.classList.remove('active');
          a.removeAttribute('aria-current');
        });
        const active = map.get(en.target.id);
        if (active) {
          active.classList.add('active');
          active.setAttribute('aria-current', 'true');
        }
      }),
    { rootMargin: '-38% 0px -55% 0px' }
  );
  map.forEach((_, id) => {
    const s = document.getElementById(id);
    if (s) io.observe(s);
  });
}

/* ============================================================
   EVENT DETAIL PAGE
   ============================================================ */
function renderEventPage(cfg) {
  const L = cfg.labels;
  const id = params.get('e') || location.hash.slice(1);
  const idx = cfg.events.findIndex((e) => e.id === id);
  const main = $('#event-main');

  if (idx === -1) {
    document.title = `${L.notFoundTitle} · ${cfg.site.name} ${cfg.site.edition}`;
    main.innerHTML = `
      <div class="container">
        <div class="config-error panel">
          ${icon('alert')}
          <h1>${esc(L.notFoundTitle)}</h1>
          <p>${esc(L.notFoundText)}</p>
          <a class="btn btn-primary config-error-cta" href="index.html#events">${icon('arrow-left')}${esc(L.backToEvents)}</a>
        </div>
      </div>`;
    return;
  }

  const e = cfg.events[idx];
  const cat = cfg.categories[e.category];
  const badge = e.category === 'technical' ? 'badge-tech' : 'badge-nontech';
  document.title = `${e.name} · ${cfg.site.name} ${cfg.site.edition}`;
  $('meta[name="description"]')?.setAttribute('content', e.description);
  document.body.classList.add('has-sticky-cta');

  const regHref = 'index.html#register';
  const tel = (p) => `tel:${String(p).replace(/[^\d+]/g, '')}`;
  const initials = (n) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  main.innerHTML = `
  <section class="event-hero">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="index.html#home">${esc(L.home)}</a><span aria-hidden="true">/</span>
        <a href="index.html#events">${esc(L.events)}</a><span aria-hidden="true">/</span>
        <span class="current" aria-current="page">${esc(e.name)}</span>
      </nav>
      <div class="event-hero-row">
        <span class="event-hero-icon">${icon(e.icon)}</span>
        <div>
          <div class="event-hero-badges">
            <span class="badge ${badge}">${esc(cat.label)}</span>
          </div>
          <h1>${esc(e.name)}</h1>
          <p class="hero-tagline-sm">${esc(e.tagline)}</p>
        </div>
      </div>
      <div class="event-meta-strip">
        <div class="meta-cell">${icon('users')}<div><div class="meta-label">${esc(L.teamSize)}</div><div class="meta-value">${esc(e.teamSize.label)}</div></div></div>
        <div class="meta-cell">${icon('shield')}<div><div class="meta-label">${esc(L.eventPass)}</div><div class="meta-value">${esc(L.eventPassNote)}</div></div></div>
        <div class="meta-cell">${icon('pin')}<div><div class="meta-label">${esc(L.venue)}</div><div class="meta-value">${esc(e.venue)}</div></div></div>
      </div>
    </div>
  </section>

  <div class="container">
    <div class="event-layout">
      <div>
        <div class="event-block reveal">
          <h2>${icon('bolt')}${esc(L.aboutEvent)}</h2>
          <p>${esc(e.description)}</p>
          ${e.details.map((d) => `<p>${esc(d)}</p>`).join('')}
        </div>
        ${e.format ? `
        <div class="event-block reveal">
          <h2>${icon('strata')}${esc(L.format)}</h2>
          <div class="format-list">
            ${e.format.map((f, i) => `<div class="format-item panel reveal" style="--d:${i * 0.04}s"><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join('')}
          </div>
        </div>` : ''}
        <div class="event-block reveal">
          <h2>${icon('shield')}${esc(L.rules)}</h2>
          <div class="panel event-rules">
            <ol class="rules-list">${e.rules.map((r) => `<li><span>${esc(r)}</span></li>`).join('')}</ol>
          </div>
        </div>
      </div>

      <aside class="event-aside">
        <div class="reg-card panel reveal">
          <div class="reg-card-status">
            <span class="reg-fee">${esc(L.eventPass)}<small>${esc(L.eventPassNote)}</small></span>
          </div>
          <a class="btn btn-primary btn-block" href="${regHref}">${esc(L.registerFor)}${icon('arrow-right')}</a>
          <p class="reg-note">${icon('shield')}<span>${esc(cfg.registration.verifyNote)}</span></p>
        </div>
        <div class="coord-card panel reveal" style="--d:.06s">
          <h3>${esc(L.coordinators)}</h3>
          ${(() => {
            const list = (e.coordinators || []).filter((c) => c.name && c.name !== 'Coordinator Name');
            const coords = list.length ? list : cfg.contact.people;
            return coords
              .map(
                (c) => `
            <div class="coord-row">
              <span class="contact-avatar coord-avatar">${esc(initials(c.name))}</span>
              <div class="coord-info">
                <div class="contact-name">${esc(c.name)}</div>
                ${c.phone ? `<span class="contact-line">${esc(c.phone)}</span>` : ''}
              </div>
              ${c.phone ? `<a class="coord-call" href="${tel(c.phone)}" aria-label="${esc(L.call)} ${esc(c.name)}">${icon('phone')}</a>` : ''}
            </div>`
              )
              .join('');
          })()}
          ${(cfg.contact.faculty || []).length ? `
          <div class="coord-faculty">
            <h4>${esc(cfg.contact.facultyTitle || 'Faculty Coordinators')}</h4>
            ${cfg.contact.faculty.map((f) => `<p>${esc(f.name)}</p>`).join('')}
          </div>` : ''}
        </div>
        <div class="share-card panel reveal" style="--d:.1s">
          <p>${esc(e.name)}</p>
          <button class="btn btn-secondary btn-sm" id="copy-link" type="button">${icon('link')}${esc(L.copyLink)}</button>
        </div>
      </aside>
    </div>

    <nav class="event-nav" aria-label="More events">
      ${(() => {
        const prev = cfg.events[(idx - 1 + cfg.events.length) % cfg.events.length];
        const next = cfg.events[(idx + 1) % cfg.events.length];
        return `
        <a class="event-nav-card panel reveal" href="event.html?e=${encodeURIComponent(prev.id)}">
          ${icon('arrow-left')}<div><div class="nav-dir">${esc(L.prevEvent)}</div><div class="nav-name">${esc(prev.name)}</div></div>
        </a>
        <a class="event-nav-card panel next reveal" style="--d:.05s" href="event.html?e=${encodeURIComponent(next.id)}">
          ${icon('arrow-right')}<div><div class="nav-dir">${esc(L.nextEvent)}</div><div class="nav-name">${esc(next.name)}</div></div>
        </a>`;
      })()}
    </nav>

    ${(() => {
      const related = cfg.events.filter((x) => x.category === e.category && x.id !== e.id).slice(0, 3);
      return related.length
        ? `
      <section class="related">
        <div class="section-head">
          <span class="eyebrow">${esc(L.moreIn)}</span>
          <h2 class="section-title">${esc(cat.label)} ${esc(L.events)}</h2>
        </div>
        <div class="events-grid">${related.map((r, i) => eventCard(cfg, r, i)).join('')}</div>
      </section>`
        : '';
    })()}
  </div>

  <div class="sticky-cta">
    <span class="sticky-fee">${esc(L.eventPass)}<small>All events</small></span>
    <a class="btn btn-primary" href="${regHref}">${esc(L.register)}${icon('arrow-right')}</a>
  </div>`;

  $('#copy-link')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast(cfg.labels.linkCopied);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = location.href;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast(cfg.labels.linkCopied);
    }
  });

  observeReveals();
  initFireCanvas();
}

/* GPU-light rising fire sparks canvas using cached offscreen sprites */
function initFireCanvas() {
  const canvas = $('#fire-canvas');
  if (!canvas || REDUCED) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const makeSprite = (inner, mid) => {
    const s = document.createElement('canvas');
    s.width = 32;
    s.height = 32;
    const g = s.getContext('2d');
    const rad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    rad.addColorStop(0, inner);
    rad.addColorStop(0.4, mid);
    rad.addColorStop(1, 'rgba(204, 58, 16, 0)');
    g.fillStyle = rad;
    g.fillRect(0, 0, 32, 32);
    return s;
  };

  const hotSprite = makeSprite('rgba(255, 224, 150, 0.95)', 'rgba(255, 132, 44, 0.65)');
  const warmSprite = makeSprite('rgba(255, 168, 76, 0.85)', 'rgba(214, 92, 32, 0.45)');

  let W = 0;
  let H = 0;
  let sparks = [];
  let running = true;

  const spawn = (anywhere = false) => ({
    x: W * (0.06 + Math.random() * 0.88),
    y: anywhere ? Math.random() * H : H + 12 + Math.random() * 32,
    size: 6 + Math.random() * 14,
    vy: 0.4 + Math.random() * 0.85,
    vx: (Math.random() - 0.5) * 0.28,
    phase: Math.random() * Math.PI * 2,
    life: anywhere ? Math.random() : 0,
    decay: 0.0018 + Math.random() * 0.0026,
    hot: Math.random() > 0.38
  });

  const resize = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W;
    canvas.height = H;
    const count = Math.min(44, Math.max(20, Math.floor(W / 36)));
    sparks = Array.from({ length: count }, () => spawn(true));
  };

  const frame = () => {
    if (!running) {
      requestAnimationFrame(frame);
      return;
    }

    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < sparks.length; i++) {
      const p = sparks[i];
      p.phase += 0.02;
      p.y -= p.vy;
      p.x += p.vx + Math.sin(p.phase) * 0.26;
      p.life += p.decay;

      if (p.y < -20 || p.life >= 1) {
        sparks[i] = spawn(false);
        continue;
      }

      const fade = Math.min(1, p.life * 5) * Math.max(0, 1 - p.life);
      ctx.globalAlpha = fade * (p.hot ? 1 : 0.78);
      const half = p.size * 0.5;
      ctx.drawImage(p.hot ? hotSprite : warmSprite, p.x - half, p.y - half, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  };

  resize();
  requestAnimationFrame(frame);

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 180);
  });
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
  });
}

/* Cinematic 2-act preloader: plays on every fresh load & reload, skips internal nav back from event pages */
function initPreloader() {
  const preloader = $('#preloader');
  const skipIntro = document.documentElement.classList.contains('skip-intro');

  if (!preloader || skipIntro || REDUCED) {
    preloader?.remove();
    document.body.classList.remove('loading');
    document.body.classList.add('is-ready');
    return;
  }

  const typedEl = $('#intro-typed');
  const caretEl = $('#intro-caret');
  const name = 'TECHNOBLAZE';
  const suffix = " '27";
  const full = name + suffix;

  let dismissed = false;
  let timers = [];
  const later = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  };

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    timers.forEach(clearTimeout);
    preloader.classList.add('is-done');
    document.body.classList.remove('loading');
    requestAnimationFrame(() => document.body.classList.add('is-ready'));
    setTimeout(() => preloader.remove(), 750);
  };

  document.body.classList.add('loading');

  /* Act 1: Type TECHNOBLAZE '27 inline letter by letter */
  const charDelay = 145;
  for (let i = 0; i < full.length; i++) {
    later(() => {
      if (!typedEl) return;
      const n = i + 1;
      if (n <= name.length) {
        typedEl.textContent = name.slice(0, n);
      } else {
        typedEl.innerHTML = `${esc(name)}<span class="intro-year-inline">${esc(suffix.slice(0, n - name.length))}</span>`;
      }
    }, 180 + i * charDelay);
  }

  const typeEnd = 180 + full.length * charDelay;
  later(() => {
    caretEl?.classList.add('is-hidden');
  }, typeEnd + 350);

  /* Act 2: Switch to standalone 3D coin-spin logo reveal */
  const phaseStart = typeEnd + 2150;
  later(() => {
    if (!dismissed) preloader.classList.add('phase-logo');
  }, phaseStart);

  /* Hold through full coin spin before revealing page */
  const minDisplay = phaseStart + 2350;
  const start = performance.now();

  const scheduleDismiss = () => {
    const elapsed = performance.now() - start;
    later(dismiss, Math.max(0, minDisplay - elapsed));
  };

  if (document.readyState === 'complete') scheduleDismiss();
  else window.addEventListener('load', scheduleDismiss, { once: true });

  later(dismiss, 10500);
  preloader.addEventListener('click', dismiss);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !dismissed) dismiss();
  }, { once: true });
}

/* ============================================================
   BOOT
   ============================================================ */
(async function boot() {
  if (isHome()) {
    initPreloader();
  } else {
    document.body.classList.add('is-ready');
    /* Mark internal navigation back to index.html so breadcrumbs/nav/CTAs skip the intro */
    document.addEventListener('click', (ev) => {
      const a = ev.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (/^(index\.html|\.\/index\.html)(\?|#|$)/i.test(href)) {
        try { sessionStorage.setItem('tb27-skip-intro', '1'); } catch {}
      }
    });
  }
  try {
    const cfg = await loadConfig();
    renderChrome(cfg);
    if (isHome()) renderHome(cfg);
    else renderEventPage(cfg);
  } catch (err) {
    console.error(err);
    document.body.classList.remove('loading');
    document.body.classList.add('is-ready');
    $('#preloader')?.remove();
    const main = $('#page-root') || $('#event-main') || document.body;
    main.innerHTML = `
      <div class="config-error panel">
        ${icon('alert')}
        <h1>Couldn't load the site config</h1>
        <p>config.json failed to load. If you opened the file directly, serve this folder over HTTP instead (e.g. <code>python3 -m http.server</code>) and reload.</p>
      </div>`;
  }
})();
