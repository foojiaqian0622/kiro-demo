// ── Mobile nav toggle ──────────────────────────────
const nav = document.getElementById('main-nav');
const hamburgerBtn = nav.querySelector('.hamburger');

hamburgerBtn.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
});

// ── Menu data ───────────────────────────────────────
const MENU = [
  {
    id: 'espresso',
    name: 'Espresso',
    price: 3.50,
    icon: '☕',
    ingredients: ['Espresso shot', 'Filtered water'],
  },
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    price: 5.00,
    icon: '🥛',
    ingredients: ['Espresso shot', 'Steamed whole milk', 'Milk foam'],
  },
  {
    id: 'cold-brew',
    name: 'Cold Brew',
    price: 5.50,
    icon: '🧊',
    ingredients: ['Coarse-ground coffee', 'Cold filtered water', 'Ice'],
  },
  {
    id: 'croissant',
    name: 'Croissant',
    price: 4.00,
    icon: '🥐',
    ingredients: ['Flour', 'Butter', 'Milk', 'Yeast', 'Salt'],
  },
  {
    id: 'tea',
    name: 'Tea',
    price: 3.00,
    icon: '🍵',
    ingredients: ['Loose-leaf tea blend', 'Hot water', 'Optional: milk or honey'],
  },
  {
    id: 'nasi-lemak',
    name: 'Nasi Lemak',
    price: 7.50,
    icon: '🍛',
    ingredients: ['Coconut rice', 'Sambal chilli', 'Anchovies', 'Boiled egg', 'Cucumber', 'Peanuts'],
  },
];

// ── State ───────────────────────────────────────────
let balance  = 10.00;
let openCard = null;
let tableCount = 0;
const TABLE_MAX = 6;

// ── Audio ────────────────────────────────────────────
// All sounds are synthesised via Web Audio API — no files needed.
let _audioCtx = null;
function getAudioCtx() {
  if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return _audioCtx;
}

function playEatSound(itemId) {
  const ctx = getAudioCtx();
  // Resume in case the context was suspended (autoplay policy)
  if (ctx.state === 'suspended') ctx.resume();

  switch (itemId) {
    case 'espresso':     _soundSlurp(ctx);     break;
    case 'cappuccino':   _soundSlurpSoft(ctx); break;
    case 'cold-brew':    _soundGulp(ctx);      break;
    case 'croissant':    _soundCrunch(ctx);    break;
    case 'tea':          _soundSip(ctx);       break;
    case 'nasi-lemak':   _soundMunch(ctx);     break;
    default:             _soundMunch(ctx);     break;
  }
}

/* ── individual sound synthesisers ── */

// Short sharp espresso slurp
function _soundSlurp(ctx) {
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1200, t);
  filter.frequency.exponentialRampToValueAtTime(300, t + 0.18);
  filter.Q.value = 2;

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(220, t);
  osc.frequency.exponentialRampToValueAtTime(80, t + 0.18);

  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.3, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.25);
}

// Soft cappuccino slurp with foam bubble
function _soundSlurpSoft(ctx) {
  _soundSlurp(ctx);
  // add a soft bubble pop at the end
  setTimeout(() => {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.07);
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  }, 180);
}

// Cold brew: deep gulp + ice clink
function _soundGulp(ctx) {
  const t = ctx.currentTime;
  // gulp low-pass whoosh
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(400, t);
  filter.frequency.exponentialRampToValueAtTime(80, t + 0.3);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.25, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  src.start(t); src.stop(t + 0.35);

  // ice clink
  setTimeout(() => {
    const t2 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2200, t2);
    osc.frequency.exponentialRampToValueAtTime(1800, t2 + 0.06);
    g2.gain.setValueAtTime(0.2, t2);
    g2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.12);
    osc.connect(g2); g2.connect(ctx.destination);
    osc.start(t2); osc.stop(t2 + 0.15);
  }, 120);
}

// Croissant: layered crispy crunch
function _soundCrunch(ctx) {
  for (let i = 0; i < 3; i++) {
    setTimeout(() => {
      const t = ctx.currentTime;
      const bufLen = Math.floor(ctx.sampleRate * 0.06);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let j = 0; j < bufLen; j++) data[j] = (Math.random() * 2 - 1);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 2000 + i * 400;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.3 - i * 0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      src.start(t); src.stop(t + 0.08);
    }, i * 70);
  }
}

// Tea: gentle sip with high-frequency tinkle
function _soundSip(ctx) {
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(800, t);
  osc.frequency.exponentialRampToValueAtTime(300, t + 0.15);
  gain.gain.setValueAtTime(0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t); osc.stop(t + 0.2);

  // teaspoon clink
  setTimeout(() => {
    const t2 = ctx.currentTime;
    const o2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    o2.type = 'triangle';
    o2.frequency.value = 3400;
    g2.gain.setValueAtTime(0.08, t2);
    g2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.25);
    o2.connect(g2); g2.connect(ctx.destination);
    o2.start(t2); o2.stop(t2 + 0.28);
  }, 100);
}

// Nasi Lemak: satisfying munch (two-stage)
function _soundMunch(ctx) {
  for (let i = 0; i < 2; i++) {
    setTimeout(() => {
      const t = ctx.currentTime;
      const bufLen = Math.floor(ctx.sampleRate * 0.09);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let j = 0; j < bufLen; j++) data[j] = (Math.random() * 2 - 1);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 800 - i * 200;
      filter.Q.value = 1.5;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      src.start(t); src.stop(t + 0.11);
    }, i * 110);
  }
}

// ── Helpers ─────────────────────────────────────────
function updateWalletDisplay() {
  document.getElementById('wallet-balance').textContent = '$' + balance.toFixed(2);
}

function updatePurchaseButtons() {
  const full = tableCount >= TABLE_MAX;
  document.querySelectorAll('.btn-purchase').forEach(btn => {
    btn.disabled = full;
  });
  const msg = document.getElementById('table-full-msg');
  if (msg) msg.hidden = !full;
}

function addToTable(item) {
  if (tableCount >= TABLE_MAX) return;

  const tray  = document.getElementById('table-tray');
  const scene = document.getElementById('table-scene');

  // Coaster tile
  const itemEl = document.createElement('div');
  itemEl.className = 'table-item';

  // The circular disc with the emoji inside
  const disc = document.createElement('div');
  disc.className = 'table-item-disc';
  disc.setAttribute('aria-hidden', 'true');
  disc.textContent = item.icon;

  // Label below the disc
  const nameSpan = document.createElement('span');
  nameSpan.className = 'table-item-name';
  nameSpan.textContent = item.name;

  itemEl.appendChild(disc);
  itemEl.appendChild(nameSpan);
  tray.appendChild(itemEl);
  tableCount++;

  // ── Click to eat ──────────────────────────────────
  itemEl.style.cursor = 'pointer';
  itemEl.title = `Click to eat your ${item.name}!`;
  itemEl.addEventListener('click', () => eatItem(itemEl, item));
  // ─────────────────────────────────────────────────

  if (scene.hidden) {
    scene.hidden = false;
    setTimeout(() => scene.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  updatePurchaseButtons();
}

function eatItem(itemEl, item) {
  // Prevent double-click during animation
  if (itemEl.dataset.eating) return;
  itemEl.dataset.eating = '1';

  // Play the food-specific sound
  playEatSound(item.id);

  // Show a floating emoji reaction above the disc
  const reaction = document.createElement('span');
  reaction.className = 'eat-reaction';
  reaction.textContent = _eatReaction(item.id);
  itemEl.appendChild(reaction);

  // Chomp animation: quick squeeze then shrink away
  itemEl.classList.add('eating');

  setTimeout(() => {
    itemEl.classList.add('eaten');
    setTimeout(() => {
      itemEl.remove();
      tableCount--;
      updatePurchaseButtons();
      // Hide scene if table is now empty
      const tray = document.getElementById('table-tray');
      if (tray.children.length === 0) {
        document.getElementById('table-scene').hidden = true;
      }
    }, 350);
  }, 320);
}

function _eatReaction(id) {
  const map = {
    'espresso':   '😤',
    'cappuccino': '😋',
    'cold-brew':  '🥶',
    'croissant':  '🤤',
    'tea':        '😌',
    'nasi-lemak': '🤩',
  };
  return map[id] || '😋';
}

function purchaseItem(item, cardEl) {
  const errorP = cardEl.querySelector('.purchase-error');

  if (tableCount >= TABLE_MAX) {
    showError(errorP, 'Table is full — clear it first.');
    return;
  }

  if (balance >= item.price) {
    balance = Math.round((balance - item.price) * 100) / 100;
    updateWalletDisplay();
    addToTable(item);
    if (errorP) { errorP.hidden = true; errorP.textContent = ''; }
  } else {
    showError(errorP, 'Insufficient funds — please top up your wallet.');
  }
}

function showError(el, msg) {
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.hidden = true; }, 3000);
}

// ── Augment menu cards ──────────────────────────────
function augmentCards() {
  const cards = document.querySelectorAll('.menu-card');
  cards.forEach((card, index) => {
    const item = MENU[index];
    if (!item) return;

    const panelId = `ingredients-${item.id}`;

    // Ingredients toggle
    const toggle = document.createElement('button');
    toggle.className = 'card-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', panelId);
    toggle.innerHTML = `View ingredients <span class="chevron" aria-hidden="true">▾</span>`;

    // Ingredients panel
    const panel = document.createElement('div');
    panel.className = 'ingredients-panel';
    panel.id = panelId;
    panel.hidden = true;
    const ul = document.createElement('ul');
    ul.className = 'ingredients-list';
    item.ingredients.forEach(ing => {
      const li = document.createElement('li');
      li.textContent = ing;
      ul.appendChild(li);
    });
    panel.appendChild(ul);

    // Purchase button
    const purchaseBtn = document.createElement('button');
    purchaseBtn.className = 'btn-purchase';
    purchaseBtn.dataset.price = item.price;
    purchaseBtn.textContent = `Purchase — $${item.price.toFixed(2)}`;

    // Error paragraph
    const errorP = document.createElement('p');
    errorP.className = 'purchase-error';
    errorP.hidden = true;

    card.appendChild(toggle);
    card.appendChild(panel);
    card.appendChild(purchaseBtn);
    card.appendChild(errorP);

    // Accordion toggle handler
    toggle.addEventListener('click', () => {
      if (openCard === card) {
        panel.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');
        openCard = null;
      } else {
        if (openCard) {
          openCard.querySelector('.ingredients-panel').hidden = true;
          openCard.querySelector('.card-toggle').setAttribute('aria-expanded', 'false');
        }
        panel.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
        openCard = card;
      }
    });

    purchaseBtn.addEventListener('click', () => purchaseItem(item, card));
  });
}

// ── Wallet ──────────────────────────────────────────
function initWallet() {
  const topupBtn     = document.getElementById('wallet-topup-btn');
  const topupForm    = document.getElementById('wallet-topup-form');
  const topupInput   = document.getElementById('topup-amount');
  const topupConfirm = document.getElementById('topup-confirm');
  const topupError   = document.getElementById('topup-error');

  topupBtn.addEventListener('click', () => {
    topupForm.hidden = !topupForm.hidden;
    if (!topupForm.hidden) topupInput.focus();
  });

  function confirmTopup() {
    const amount = parseFloat(topupInput.value);
    if (!isFinite(amount) || amount <= 0) {
      topupError.textContent = 'Please enter a positive amount.';
      topupError.hidden = false;
      return;
    }
    topupError.hidden = true;
    balance = Math.round((balance + amount) * 100) / 100;
    updateWalletDisplay();
    topupForm.hidden = true;
    topupInput.value = '';
  }

  topupConfirm.addEventListener('click', confirmTopup);
  topupInput.addEventListener('keydown', e => { if (e.key === 'Enter') confirmTopup(); });
}

// ── Table scene ─────────────────────────────────────
function initTableScene() {
  // Insert the "table full" message element
  const scene = document.getElementById('table-scene');
  const msgEl = document.createElement('p');
  msgEl.id = 'table-full-msg';
  msgEl.className = 'table-full-msg';
  msgEl.textContent = '🚫 Table is full — clear it to order more.';
  msgEl.hidden = true;
  // Insert before the clear button
  const clearBtn = document.getElementById('clear-table');
  scene.insertBefore(msgEl, clearBtn);

  clearBtn.addEventListener('click', () => {
    document.getElementById('table-tray').innerHTML = '';
    tableCount = 0;
    scene.hidden = true;
    updatePurchaseButtons();
  });
}

// ── Contact form ────────────────────────────────────
function initContactForm() {
  const form       = document.getElementById('contact-form');
  const nameInput  = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const msgInput   = document.getElementById('contact-message');
  const success    = document.getElementById('form-success');

  function validateField(input, errorEl) {
    if (!input.value.trim()) {
      input.classList.add('invalid');
      errorEl.textContent = 'This field is required.';
      return false;
    }
    if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
      input.classList.add('invalid');
      errorEl.textContent = 'Please enter a valid email address.';
      return false;
    }
    input.classList.remove('invalid');
    errorEl.textContent = '';
    return true;
  }

  // Inline validation on blur
  form.querySelectorAll('input, textarea').forEach(field => {
    field.addEventListener('blur', () => {
      const errorEl = field.nextElementSibling;
      if (errorEl && errorEl.classList.contains('field-error')) {
        validateField(field, errorEl);
      }
    });
    field.addEventListener('input', () => {
      field.classList.remove('invalid');
      const errorEl = field.nextElementSibling;
      if (errorEl && errorEl.classList.contains('field-error')) errorEl.textContent = '';
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const errors  = [nameInput, emailInput, msgInput].map((input, i) => {
      const errorEls = form.querySelectorAll('.field-error');
      return validateField(input, errorEls[i]);
    });
    if (errors.every(Boolean)) {
      // Static site: just show success
      form.reset();
      form.querySelectorAll('input, textarea').forEach(f => f.classList.remove('invalid'));
      form.querySelectorAll('.field-error').forEach(el => el.textContent = '');
      success.hidden = false;
      setTimeout(() => { success.hidden = true; }, 5000);
    }
  });
}

// ── Boot ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  augmentCards();
  initWallet();
  initTableScene();
  initContactForm();
});
