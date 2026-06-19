'use strict';

/* ================================================================
   STATE
   ================================================================ */
let state = {
  goshouin: {},  // code -> { collected: bool, date: string|null }
  airports: {}   // code -> { arrived, departed, road: bool, arrivedDate, departedDate, roadDate }
};

/* ================================================================
   LOCAL STORAGE
   ================================================================ */
const STORAGE_KEY = 'air-tracker-v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) state = JSON.parse(raw);
  } catch (_) { /* ignore */ }

  // JAL整備センターは初期値で収集済み
  if (!state.goshouin['JAL_HANGAR']) {
    state.goshouin['JAL_HANGAR'] = { collected: true, date: null };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/* ================================================================
   MAP INSTANCES
   ================================================================ */
let mapG = null;  // 御翔印マップ
let mapA = null;  // 空港制覇マップ
const mkG = {};   // code -> Leaflet marker (御翔印)
const mkA = {};   // code -> Leaflet marker (空港)

const MAP_CENTER    = [36.5, 135.5];
const MAP_ZOOM      = 5;
const JAPAN_BOUNDS  = L.latLngBounds([23.0, 120.0], [47.0, 148.0]);

const TILE_URL = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
const TILE_OPT = {
  subdomains: 'abcd',
  maxZoom: 18,
  attribution: '© <a href="https://carto.com/">CARTO</a>'
};

const MAP_OPT = {
  center: MAP_CENTER, zoom: MAP_ZOOM,
  zoomControl: true,
  minZoom: 5,
  maxBounds: JAPAN_BOUNDS,
  maxBoundsViscosity: 1.0,
};

function initMaps() {
  mapG = L.map('map-goshouin', MAP_OPT);
  L.tileLayer(TILE_URL, TILE_OPT).addTo(mapG);

  mapA = L.map('map-airport', MAP_OPT);
  L.tileLayer(TILE_URL, TILE_OPT).addTo(mapA);

  // 御翔印マップ: 御翔印対象 + 特別枠
  [...AIRPORTS.filter(a => a.goshouin), ...SPECIAL_GOSHOUIN].forEach(airport => {
    const m = L.marker([airport.lat, airport.lon], { icon: iconG(airport) }).addTo(mapG);
    m.on('click', () => openModal(airport, 'goshouin'));
    mkG[airport.code] = m;
  });

  // 空港マップ: 全空港
  AIRPORTS.forEach(airport => {
    const m = L.marker([airport.lat, airport.lon], { icon: iconA(airport) }).addTo(mapA);
    m.on('click', () => openModal(airport, 'airport'));
    mkA[airport.code] = m;
  });
}

/* ================================================================
   ICON FACTORIES
   ================================================================ */
function iconG(airport) {
  const s         = state.goshouin[airport.code] || {};
  const done      = !!s.collected;
  const isSpecial = airport.code === 'JAL_HANGAR';
  const colorCls  = done ? 'pin-red' : 'pin-gray';
  const size      = isSpecial ? 18 : 16;
  return L.divIcon({
    html: `<div class="pin-dot ${colorCls}${isSpecial ? ' pin-special' : ''}"></div>`,
    className: '',
    iconSize:   [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function iconA(airport) {
  const s        = state.airports[airport.code] || {};
  const arrived  = !!s.arrived;
  const departed = !!s.departed;
  const road     = !!s.road;
  const anyDone  = arrived || departed || road;
  const allDone  = arrived && departed;
  const colorCls = allDone ? 'pin-gold' : (anyDone ? 'pin-blue' : 'pin-gray');
  return L.divIcon({
    html: `<div class="pin-dot ${colorCls}"></div>`,
    className: '',
    iconSize:   [16, 16],
    iconAnchor: [8, 8],
  });
}

/* ================================================================
   SWIPE / PAGE SWITCHING
   ================================================================ */
let currentPage = 0;
let swipeStartX = 0;

function initSwipe() {
  const container = document.getElementById('pages-container');

  container.addEventListener('touchstart', e => {
    swipeStartX = e.touches[0].clientX;
  }, { passive: true });

  container.addEventListener('touchend', e => {
    const dx = swipeStartX - e.changedTouches[0].clientX;
    if (dx >  60 && currentPage === 0) goPage(1);
    if (dx < -60 && currentPage === 1) goPage(0);
  }, { passive: true });

  // ドットクリック
  document.querySelectorAll('#page-dots .dot').forEach(dot => {
    dot.addEventListener('click', () => goPage(parseInt(dot.dataset.page)));
  });
}

function goPage(n) {
  if (n === currentPage) return;

  const prev = document.getElementById(`page-${currentPage}`);
  const next = document.getElementById(`page-${n}`);

  // 方向に応じてクラスを付け替え
  if (n > currentPage) {
    // 右スワイプ → 次(右から来る)、現在(左へ出る)
    prev.classList.remove('active');
    prev.classList.add('prev');
    next.classList.add('active');
    next.classList.remove('prev');
  } else {
    // 左スワイプ → 次(左から来る)、現在(右へ出る)
    prev.classList.remove('active', 'prev');
    next.classList.add('active');
    next.classList.remove('prev');
    // 現在ページを右に退場 (prev無し = transform: translateX(100%))
    prev.style.transform = 'translateX(100%)';
    setTimeout(() => { prev.style.transform = ''; }, 380);
  }

  currentPage = n;

  // ドット更新
  document.querySelectorAll('#page-dots .dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === n);
  });

  updateHeader();

  // Leaflet は表示後に invalidateSize が必要
  setTimeout(() => {
    if (n === 0 && mapG) mapG.invalidateSize();
    if (n === 1 && mapA) mapA.invalidateSize();
  }, 380);
}

/* ================================================================
   HEADER / PROGRESS
   ================================================================ */
function updateHeader() {
  const isGoshouin = currentPage === 0;
  document.getElementById('header').classList.toggle('goshouin', isGoshouin);
  document.getElementById('theme-meta').setAttribute('content', isGoshouin ? '#DC2626' : '#1B3A6B');

  if (isGoshouin) {
    const total = AIRPORTS.filter(a => a.goshouin).length + SPECIAL_GOSHOUIN.length;
    const done  = Object.values(state.goshouin).filter(v => v.collected).length;
    const pct   = total > 0 ? (done / total * 100) : 0;
    document.getElementById('prog-text').textContent = `御翔印 ${done}/${total}`;
    document.getElementById('prog-bar').style.width  = `${pct.toFixed(1)}%`;
  } else {
    const total = AIRPORTS.length;
    const done  = AIRPORTS.filter(a => {
      const s = state.airports[a.code];
      return s && (s.arrived || s.departed || s.road);
    }).length;
    const pct = total > 0 ? (done / total * 100) : 0;
    document.getElementById('prog-text').textContent = `空港 ${done}/${total}`;
    document.getElementById('prog-bar').style.width  = `${pct.toFixed(1)}%`;
  }
}

/* ================================================================
   MODAL
   ================================================================ */
let modalCtx = null; // { airport, mode }

function openModal(airport, mode) {
  modalCtx = { airport, mode };

  document.getElementById('modal-code').textContent   =
    airport.code === 'JAL_HANGAR' ? '特別' : airport.code;
  document.getElementById('modal-name').textContent   = airport.name;
  document.getElementById('modal-region').textContent = airport.region;

  const body = document.getElementById('modal-body');

  if (mode === 'goshouin') {
    const s = state.goshouin[airport.code] || { collected: false, date: null };
    body.innerHTML = `
      <label class="chk-row">
        <input type="checkbox" id="g-col" ${s.collected ? 'checked' : ''}>
        <span class="chk-label">🔖 御翔印 収集済み</span>
      </label>
      <input type="date" id="g-date" class="date-field${s.collected ? '' : ' hidden'}" value="${s.date || ''}">
    `;
    document.getElementById('g-col').addEventListener('change', e => {
      document.getElementById('g-date').classList.toggle('hidden', !e.target.checked);
    });

  } else {
    const s = state.airports[airport.code] || {};
    body.innerHTML = `
      <label class="chk-row">
        <input type="checkbox" id="v-arr"  ${s.arrived  ? 'checked' : ''}>
        <span class="chk-label">✈ 到着（飛行機）</span>
      </label>
      <input type="date" id="d-arr"  class="date-field${s.arrived  ? '' : ' hidden'}" value="${s.arrivedDate  || ''}">

      <label class="chk-row">
        <input type="checkbox" id="v-dep"  ${s.departed ? 'checked' : ''}>
        <span class="chk-label">✈ 出発（飛行機）</span>
      </label>
      <input type="date" id="d-dep"  class="date-field${s.departed ? '' : ' hidden'}" value="${s.departedDate || ''}">

      <label class="chk-row">
        <input type="checkbox" id="v-road" ${s.road     ? 'checked' : ''}>
        <span class="chk-label">🚗 陸路</span>
      </label>
      <input type="date" id="d-road" class="date-field${s.road     ? '' : ' hidden'}" value="${s.roadDate     || ''}">
    `;

    [['v-arr','d-arr'], ['v-dep','d-dep'], ['v-road','d-road']].forEach(([cb, dt]) => {
      document.getElementById(cb).addEventListener('change', e => {
        document.getElementById(dt).classList.toggle('hidden', !e.target.checked);
      });
    });
  }

  document.getElementById('modal').classList.add('open');
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
  modalCtx = null;
}

function saveModal() {
  if (!modalCtx) return;
  const { airport, mode } = modalCtx;

  if (mode === 'goshouin') {
    const collected = document.getElementById('g-col').checked;
    const date      = document.getElementById('g-date').value || null;
    state.goshouin[airport.code] = { collected, date };

    // マーカー更新
    if (mkG[airport.code]) {
      mkG[airport.code].setIcon(iconG(airport));
    }

  } else {
    const arrived  = document.getElementById('v-arr').checked;
    const departed = document.getElementById('v-dep').checked;
    const road     = document.getElementById('v-road').checked;

    state.airports[airport.code] = {
      arrived,  arrivedDate:  document.getElementById('d-arr').value  || null,
      departed, departedDate: document.getElementById('d-dep').value  || null,
      road,     roadDate:     document.getElementById('d-road').value || null,
    };

    // マーカー更新
    if (mkA[airport.code]) {
      mkA[airport.code].setIcon(iconA(airport));
    }
  }

  saveState();
  updateHeader();
  closeModal();
}

/* ================================================================
   BOOT
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  initMaps();
  initSwipe();
  updateHeader();

  // モーダルイベント
  document.getElementById('modal-overlay').addEventListener('click', closeModal);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('btn-cancel').addEventListener('click', closeModal);
  document.getElementById('btn-save').addEventListener('click', saveModal);
});
