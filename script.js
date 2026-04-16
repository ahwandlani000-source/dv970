/* ═══════════════════════════════════════════════
   DigiVault — script.js
   SPA logic for index.html
   Requires: data.js loaded first
═══════════════════════════════════════════════ */

/* ─── STATE ─────────────────────────────────── */
const state = {
  coins: getCoins(),
  currentScreen: 'screen-intro',
  obSlide: 0,
  bannerSlide: 0,
  bannerTimer: null,
  currentCategory: null,
  currentSubcat: null,
  pendingCoinPkg: null,
};

/* ═══════════════════════════════════════════
   SCREEN MANAGEMENT
═══════════════════════════════════════════ */
const APP_SCREENS = [
  'screen-home', 'screen-categories', 'screen-subcategories',
  'screen-products', 'screen-coins', 'screen-notifications',
];

function showScreen(id) {
  const allScreens = document.querySelectorAll('.screen');
  const nav = document.getElementById('bottom-nav');

  allScreens.forEach(s => {
    if (s.id === id) {
      s.classList.add('active');
      s.classList.remove('slide-out');
    } else {
      s.classList.remove('active');
    }
  });

  if (APP_SCREENS.includes(id)) {
    nav.classList.add('visible');
  } else {
    nav.classList.remove('visible');
  }

  state.currentScreen = id;
}

function navTo(screenId, btn) {
  showScreen(screenId);
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const target = btn || document.querySelector(`.nav-btn[data-screen="${screenId}"]`);
  if (target) target.classList.add('active');
}

/* ═══════════════════════════════════════════
   INIT
═══════════════════════════════════════════ */
window.addEventListener('DOMContentLoaded', () => {
  state.coins = getCoins();
  updateCoinDisplay();
  buildHomeSections();
  buildCategoryGrid();
  buildCoinsPage();
  buildNotifications();
  startBannerAuto();

  // Hash-based deep linking (e.g. index.html#coins)
  const hash = window.location.hash.replace('#', '');
  if (hash === 'coins') {
    setTimeout(() => showScreen('screen-coins'), 2400);
  } else if (hash === 'notifications') {
    setTimeout(() => showScreen('screen-notifications'), 2400);
  } else if (hash === 'categories') {
    setTimeout(() => showScreen('screen-categories'), 2400);
  } else {
    setTimeout(() => showScreen('screen-auth'), 2200);
  }
});

/* ═══════════════════════════════════════════
   ONBOARDING
═══════════════════════════════════════════ */
function initOnboarding() {
  state.obSlide = 0;
  updateOnboarding();
}

function obNext() {
  if (state.obSlide < 2) {
    state.obSlide++;
    updateOnboarding();
  } else {
    showScreen('screen-home');
  }
}

function updateOnboarding() {
  const track = document.getElementById('onboarding-slides');
  const dots  = document.querySelectorAll('#ob-dots .dot');
  const btn   = document.getElementById('ob-next-btn');
  track.style.transform = `translateX(-${state.obSlide * 100}%)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === state.obSlide));
  btn.textContent = state.obSlide === 2 ? 'Enter Marketplace' : 'Next';
}

/* ═══════════════════════════════════════════
   BANNER SLIDER
═══════════════════════════════════════════ */
function startBannerAuto() {
  if (state.bannerTimer) clearInterval(state.bannerTimer);
  state.bannerTimer = setInterval(() => advanceBanner(), 3500);
}
function advanceBanner() {
  state.bannerSlide = (state.bannerSlide + 1) % 3;
  updateBanner();
}
function updateBanner() {
  const track = document.getElementById('banner-track');
  const dots  = document.querySelectorAll('#banner-dots .b-dot');
  if (track) track.style.transform = `translateX(-${state.bannerSlide * 100}%)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === state.bannerSlide));
}

/* ═══════════════════════════════════════════
   HOME SECTIONS
═══════════════════════════════════════════ */
function buildHomeSections() {
  const pop = document.getElementById('popular-products');
  if (pop) {
    PRODUCTS.slice(0, 6).forEach(p => pop.appendChild(makeProductCard(p)));
  }
  const lat = document.getElementById('latest-products');
  if (lat) {
    [...PRODUCTS].reverse().slice(0, 6).forEach(p => lat.appendChild(makeProductCard(p)));
  }
}

function makeProductCard(p) {
  const card = document.createElement('div');
  card.className = 'product-card';
  card.innerHTML = `
    <div class="product-card-img" style="background:${cardBg(p.sub)}">
      <span>${p.emoji}</span>
    </div>
    <div class="product-card-body">
      <div class="product-card-title">${p.title}</div>
      <div class="product-card-sub">${p.seller}</div>
      <div class="product-card-price">${p.price}</div>
    </div>
  `;
  card.addEventListener('click', () => openProduct(p));
  return card;
}

function filterChip(chip, cat) {
  document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
}

/* ═══════════════════════════════════════════
   CATEGORIES
═══════════════════════════════════════════ */
function buildCategoryGrid() {
  const grid = document.getElementById('cat-grid');
  if (!grid) return;
  CATEGORIES.forEach(cat => {
    const card = document.createElement('div');
    card.className = 'cat-grid-card';
    card.innerHTML = `
      <div class="cat-grid-img" style="background:${cat.color}">${cat.emoji}</div>
      <div class="cat-grid-label">
        <h4>${cat.name}</h4>
        <span>${cat.count}</span>
      </div>
    `;
    card.addEventListener('click', () => openCategory(cat.name));
    grid.appendChild(card);
  });
}

function openCategory(name) {
  state.currentCategory = name;
  document.getElementById('subcat-title').textContent = name;
  const list = document.getElementById('subcat-list');
  list.innerHTML = '';
  const subs = SUBCATEGORIES[name] || [];
  subs.forEach(sub => {
    const item = document.createElement('div');
    item.className = 'subcat-item';
    item.innerHTML = `
      <div class="subcat-emoji">${sub.emoji}</div>
      <div class="subcat-info">
        <div class="subcat-name">${sub.name}</div>
        <div class="subcat-count">${sub.count}</div>
      </div>
      <svg class="subcat-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
    item.addEventListener('click', () => openSubcat(name, sub.name));
    list.appendChild(item);
  });
  showScreen('screen-subcategories');
}

function openSubcat(cat, subcat) {
  state.currentSubcat = subcat;
  showCategoryProducts(cat, subcat);
}

/* ═══════════════════════════════════════════
   PRODUCT LIST
═══════════════════════════════════════════ */
function showCategoryProducts(cat, subcat) {
  let filtered;
  let title = subcat || cat;

  if (cat === 'popular') {
    filtered = PRODUCTS.slice(0, 8);
    title = 'Popular Now';
  } else if (cat === 'latest') {
    filtered = [...PRODUCTS].reverse().slice(0, 8);
    title = 'Latest Products';
  } else if (subcat) {
    filtered = PRODUCTS.filter(p => p.sub === cat);
    const kw = subcat.toLowerCase();
    const refined = filtered.filter(p => p.title.toLowerCase().includes(kw));
    filtered = refined.length ? refined : filtered;
  } else {
    filtered = PRODUCTS.filter(p => p.sub === cat);
  }

  document.getElementById('prod-list-title').textContent = title;
  const grid = document.getElementById('product-grid');
  grid.innerHTML = '';
  filtered.forEach(p => {
    const card = makeProductCard(p);
    card.style.minWidth = 'unset';
    grid.appendChild(card);
  });

  const backBtn = document.getElementById('prod-back-btn');
  backBtn.onclick = () => {
    if (subcat) showScreen('screen-subcategories');
    else showScreen(state.currentScreen === 'screen-categories' ? 'screen-categories' : 'screen-home');
  };

  showScreen('screen-products');
}

/* ═══════════════════════════════════════════
   COINS PAGE
═══════════════════════════════════════════ */
function buildCoinsPage() {
  const container = document.getElementById('coins-packages');
  if (!container) return;
  COIN_PACKAGES.forEach(pkg => {
    const el = document.createElement('div');
    el.className = 'coin-pkg';
    el.innerHTML = `
      <div class="coin-pkg-icon">🪙</div>
      <div class="coin-pkg-info">
        <div class="coin-pkg-name">${pkg.coins.toLocaleString()} Coins ${pkg.bonus ? `<span style="color:var(--gold);font-size:11px;">${pkg.bonus}</span>` : ''}</div>
        <div class="coin-pkg-desc">${pkg.label}</div>
      </div>
      <div class="coin-pkg-price">${pkg.price}</div>
    `;
    el.addEventListener('click', () => openCoinModal(pkg));
    container.appendChild(el);
  });
}

function openCoinModal(pkg) {
  state.pendingCoinPkg = pkg;
  document.getElementById('coin-modal-title').textContent  = `Buy ${pkg.coins.toLocaleString()} Coins`;
  document.getElementById('coin-modal-desc').textContent   = `${pkg.label} — ${pkg.price}`;
  document.getElementById('coin-modal-amount').textContent = pkg.coins.toLocaleString();
  document.getElementById('coin-modal').classList.add('active');
}

function buyCoinPackage() {
  if (!state.pendingCoinPkg) return;
  state.coins += state.pendingCoinPkg.coins;
  setCoins(state.coins);
  updateCoinDisplay();
  document.getElementById('coin-modal').classList.remove('active');
  showToast(`🪙 ${state.pendingCoinPkg.coins.toLocaleString()} Coins added to your wallet!`);
  state.pendingCoinPkg = null;
}

function updateCoinDisplay() {
  const admin = isAdmin();
  const display = admin ? '∞' : state.coins;
  const displayFull = admin ? '∞ Coins' : `${state.coins.toLocaleString()} Coins`;
  const coinCount = document.getElementById('coin-count');
  const coinsBalance = document.getElementById('coins-balance-display');
  if (coinCount) coinCount.textContent = display;
  if (coinsBalance) coinsBalance.textContent = displayFull;
}

/* ═══════════════════════════════════════════
   NOTIFICATIONS
═══════════════════════════════════════════ */
function buildNotifications() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  NOTIFICATIONS.forEach(n => {
    const el = document.createElement('div');
    el.className = 'notif-item';
    el.innerHTML = `
      <div class="notif-dot ${n.read ? 'read' : 'unread'}"></div>
      <div class="notif-text">
        <div class="notif-title">${n.title}</div>
        <div class="notif-msg">${n.msg}</div>
        <div class="notif-time">${n.time}</div>
      </div>
    `;
    list.appendChild(el);
  });
}

/* ═══════════════════════════════════════════
   SEARCH
═══════════════════════════════════════════ */
function toggleSearch() {
  const bar = document.getElementById('search-bar');
  if (!bar) return;
  bar.classList.toggle('open');
  if (bar.classList.contains('open')) {
    const input = bar.querySelector('input');
    if (input) input.focus();
  }
}

/* ═══════════════════════════════════════════
   SIDE MENU
═══════════════════════════════════════════ */
function toggleMenu() {
  document.getElementById('side-menu').classList.toggle('open');
  document.getElementById('side-overlay').classList.toggle('open');
}

/* ═══════════════════════════════════════════
   MODALS
═══════════════════════════════════════════ */
function showContactModal() {
  document.getElementById('contact-modal').classList.add('active');
}
function closeModal(e) {
  if (e.target === e.currentTarget) {
    e.currentTarget.classList.remove('active');
  }
}

/* ═══════════════════════════════════════════
   PASSWORD TOGGLE
═══════════════════════════════════════════ */
function togglePass(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
  btn.style.color = inp.type === 'text' ? 'var(--text-primary)' : 'var(--text-muted)';
}

/* ═══════════════════════════════════════════
   TOAST
═══════════════════════════════════════════ */
function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  t.style.cssText = `
    position:fixed;bottom:90px;left:50%;transform:translateX(-50%);
    background:#0f0f0f;color:#fff;padding:12px 22px;
    border-radius:50px;font-size:13px;font-weight:500;
    z-index:9999;white-space:nowrap;
    box-shadow:0 8px 24px rgba(0,0,0,.3);
    animation:toast-in .3s ease;font-family:var(--font-body);
  `;
  if (!document.getElementById('toast-style')) {
    const style = document.createElement('style');
    style.id = 'toast-style';
    style.textContent = '@keyframes toast-in{from{opacity:0;transform:translateX(-50%) translateY(10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}';
    document.head.appendChild(style);
  }
  document.body.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transition = 'opacity .3s';
    setTimeout(() => t.remove(), 300);
  }, 3000);
}

/* ═══════════════════════════════════════════
   BANNER TOUCH SWIPE
═══════════════════════════════════════════ */
(function () {
  let startX = 0;
  document.addEventListener('DOMContentLoaded', () => {
    const track = document.getElementById('banner-track');
    if (!track) return;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) {
        state.bannerSlide = dx < 0
          ? Math.min(state.bannerSlide + 1, 2)
          : Math.max(state.bannerSlide - 1, 0);
        updateBanner();
        startBannerAuto();
      }
    }, { passive: true });
  });
})();