'use strict';

/* ================================================================
   STATE
   ================================================================ */
let state = {
  goshouin: {},  // code -> { collected: bool, date: string|null }
  airports: {},  // code -> { arrived, departed, road, arrAirline, depAirline, arrivedDate, departedDate, roadDate }
  sake: {}       // pref -> { itemNo: { collected: bool, date: string|null } }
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

  if (!state.goshouin) state.goshouin = {};
  if (!state.airports) state.airports = {};
  if (!state.sake)     state.sake     = {};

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
let mapG = null;
let mapA = null;
let mapS = null;
const mkG = {};
const mkA = {};
const mkS = {};

const MAP_CENTER   = [36.5, 135.5];
const MAP_ZOOM     = 5;
const JAPAN_BOUNDS = L.latLngBounds([23.0, 120.0], [47.0, 148.0]);

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_OPT = {
  subdomains: 'abc',
  maxZoom: 19,
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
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

  mapS = L.map('map-sake', MAP_OPT);
  L.tileLayer(TILE_URL, TILE_OPT).addTo(mapS);

  // 御翔印マップ
  [...AIRPORTS.filter(a => a.goshouin), ...SPECIAL_GOSHOUIN].forEach(airport => {
    const m = L.marker([airport.lat, airport.lon], { icon: iconG(airport) }).addTo(mapG);
    m.on('click', () => openModal({ type: 'goshouin', airport }));
    mkG[airport.code] = m;
  });

  // 空港マップ
  AIRPORTS.forEach(airport => {
    const m = L.marker([airport.lat, airport.lon], { icon: iconA(airport) }).addTo(mapA);
    m.on('click', () => openModal({ type: 'airport', airport }));
    mkA[airport.code] = m;
  });

  // 旅酒マップ（全47都道府県）
  SAKE_PREFS.forEach(p => {
    const m = L.marker([p.lat, p.lon], { icon: iconSake(p) }).addTo(mapS);
    if (p.items.length > 0) {
      m.on('click', () => openModal({ type: 'sake', prefData: p }));
    }
    mkS[p.pref] = m;
  });
}

/* ================================================================
   ICON FACTORIES
   ================================================================ */
function iconG(airport) {
  const s    = state.goshouin[airport.code] || {};
  const done = !!s.collected;
  return L.divIcon({
    html: `<div class="pin-dot ${done ? 'pin-red' : 'pin-gray'}"></div>`,
    className: '',
    iconSize:   [16, 16],
    iconAnchor: [8, 8],
  });
}

function getAirlineColor(key) {
  return (key && AIRLINES[key]) ? AIRLINES[key].color : '#9CA3AF';
}

function iconA(airport) {
  const s        = state.airports[airport.code] || {};
  const arrived  = !!s.arrived;
  const departed = !!s.departed;
  const road     = !!s.road;

  if (!arrived && !departed) {
    const bg = road ? '#4B5563' : '#9CA3AF';
    return L.divIcon({
      html: `<div class="pin-dot" style="background:${bg}"></div>`,
      className: '', iconSize: [16, 16], iconAnchor: [8, 8],
    });
  }

  const left  = arrived  ? getAirlineColor(s.arrAirline) : '#D1D5DB';
  const right = departed ? getAirlineColor(s.depAirline) : '#D1D5DB';
  const bg    = left === right
    ? left
    : `linear-gradient(90deg, ${left} 50%, ${right} 50%)`;

  return L.divIcon({
    html: `<div class="pin-dot" style="background:${bg}"></div>`,
    className: '', iconSize: [16, 16], iconAnchor: [8, 8],
  });
}

function iconSake(p) {
  const n    = p.items.length;
  const GOLD = '#D97706';
  const GRAY = '#D1D5DB';

  if (n === 0) {
    return L.divIcon({
      html: `<div style="width:12px;height:12px;border-radius:50%;background:#9CA3AF;opacity:0.35;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.3)"></div>`,
      className: '', iconSize: [12, 12], iconAnchor: [6, 6],
    });
  }

  const ps = state.sake[p.pref] || {};

  if (n === 1) {
    const c = ps[p.items[0].no]?.collected ? GOLD : GRAY;
    return L.divIcon({
      html: `<div class="pin-dot sake-pin" style="background:${c}"></div>`,
      className: '', iconSize: [18, 18], iconAnchor: [9, 9],
    });
  }

  if (n === 2) {
    const c0 = ps[p.items[0].no]?.collected ? GOLD : GRAY;
    const c1 = ps[p.items[1].no]?.collected ? GOLD : GRAY;
    const bg = `linear-gradient(90deg, ${c0} 50%, ${c1} 50%)`;
    return L.divIcon({
      html: `<div class="pin-dot sake-pin" style="background:${bg}"></div>`,
      className: '', iconSize: [18, 18], iconAnchor: [9, 9],
    });
  }

  // n === 3（沖縄）— SVG三等分パイ
  const c0 = ps[p.items[0].no]?.collected ? GOLD : GRAY;
  const c1 = ps[p.items[1].no]?.collected ? GOLD : GRAY;
  const c2 = ps[p.items[2].no]?.collected ? GOLD : GRAY;
  const svg =
    `<svg width="20" height="20" viewBox="-1.1 -1.1 2.2 2.2" style="display:block;filter:drop-shadow(0 1px 3px rgba(0,0,0,0.4))">` +
    `<path d="M0,0 L0,-1 A1,1,0,0,1,0.866,0.5 Z" fill="${c0}"/>` +
    `<path d="M0,0 L0.866,0.5 A1,1,0,0,1,-0.866,0.5 Z" fill="${c1}"/>` +
    `<path d="M0,0 L-0.866,0.5 A1,1,0,0,1,0,-1 Z" fill="${c2}"/>` +
    `<circle cx="0" cy="0" r="1" fill="none" stroke="white" stroke-width="0.12"/>` +
    `</svg>`;
  return L.divIcon({
    html: svg,
    className: '',
    iconSize:   [20, 20],
    iconAnchor: [10, 10],
  });
}

/* ================================================================
   SWIPE / PAGE SWITCHING
   ================================================================ */
let currentPage = 0;
let swipeStartX = 0;
let swipeIsMulti = false;
const TOTAL_PAGES = 3;

function initSwipe() {
  const container = document.getElementById('pages-container');

  container.addEventListener('touchstart', e => {
    // 2本指以上（ピンチズームなど）はスワイプ判定から除外する
    if (e.touches.length > 1) {
      swipeIsMulti = true;
      return;
    }
    swipeIsMulti = false;
    swipeStartX = e.touches[0].clientX;
  }, { passive: true });

  container.addEventListener('touchend', e => {
    if (swipeIsMulti) {
      if (e.touches.length === 0) swipeIsMulti = false;
      return;
    }
    const dx = swipeStartX - e.changedTouches[0].clientX;
    if (dx >  60 && currentPage < TOTAL_PAGES - 1) goPage(currentPage + 1);
    if (dx < -60 && currentPage > 0)               goPage(currentPage - 1);
  }, { passive: true });

  document.querySelectorAll('#page-dots .dot').forEach(dot => {
    dot.addEventListener('click', () => goPage(parseInt(dot.dataset.page)));
  });
}

function goPage(n) {
  if (n === currentPage) return;

  const prev = document.getElementById(`page-${currentPage}`);
  const next = document.getElementById(`page-${n}`);

  if (n > currentPage) {
    prev.classList.remove('active');
    prev.classList.add('prev');
    next.classList.add('active');
    next.classList.remove('prev');
  } else {
    prev.classList.remove('active', 'prev');
    next.classList.add('active');
    next.classList.remove('prev');
    prev.style.transform = 'translateX(100%)';
    setTimeout(() => { prev.style.transform = ''; }, 380);
  }

  currentPage = n;

  document.querySelectorAll('#page-dots .dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === n);
  });

  updateHeader();

  setTimeout(() => {
    if (n === 0 && mapG) mapG.invalidateSize();
    if (n === 1 && mapA) mapA.invalidateSize();
    if (n === 2 && mapS) mapS.invalidateSize();
  }, 380);
}

/* ================================================================
   BACKUP (export / import)
   ================================================================ */
function refreshAllIcons() {
  [...AIRPORTS.filter(a => a.goshouin), ...SPECIAL_GOSHOUIN].forEach(airport => {
    if (mkG[airport.code]) mkG[airport.code].setIcon(iconG(airport));
  });
  AIRPORTS.forEach(airport => {
    if (mkA[airport.code]) mkA[airport.code].setIcon(iconA(airport));
  });
  SAKE_PREFS.forEach(p => {
    if (mkS[p.pref]) mkS[p.pref].setIcon(iconSake(p));
  });
}

function exportBackup() {
  const data = JSON.stringify(state, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const today = new Date().toISOString().slice(0, 10);

  const a = document.createElement('a');
  a.href = url;
  a.download = `airporter-backup-${today}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function importBackup(file) {
  if (!file) return;
  const reader = new FileReader();

  reader.onload = () => {
    let data;
    try {
      data = JSON.parse(reader.result);
    } catch (_) {
      alert('ファイルの読み込みに失敗しました。正しいバックアップファイルか確認してください。');
      return;
    }
    if (!data || typeof data !== 'object') {
      alert('バックアップファイルの形式が正しくありません。');
      return;
    }
    const ok = confirm('バックアップを読み込みます。現在の記録は上書きされますが、よろしいですか？');
    if (!ok) return;

    state = {
      goshouin: data.goshouin || {},
      airports: data.airports || {},
      sake:     data.sake     || {},
    };
    saveState();
    refreshAllIcons();
    updateHeader();
    alert('バックアップを読み込みました。');
  };

  reader.readAsText(file);
}

function initBackup() {
  const btn       = document.getElementById('backup-btn');
  const panel     = document.getElementById('backup-panel');
  const fileInput = document.getElementById('backup-file');

  btn.addEventListener('click', e => {
    e.stopPropagation();
    panel.classList.toggle('open');
  });
  document.addEventListener('click', () => panel.classList.remove('open'));
  panel.addEventListener('click', e => e.stopPropagation());

  document.getElementById('backup-export').addEventListener('click', () => {
    exportBackup();
    panel.classList.remove('open');
  });
  document.getElementById('backup-import').addEventListener('click', () => {
    fileInput.click();
  });
  fileInput.addEventListener('change', e => {
    importBackup(e.target.files[0]);
    e.target.value = '';
    panel.classList.remove('open');
  });
}

/* ================================================================
   HEADER / PROGRESS
   ================================================================ */
function updateHeader() {
  const h = document.getElementById('header');
  h.classList.toggle('goshouin',  currentPage === 0);
  h.classList.toggle('sake-page', currentPage === 2);

  const themeColor = currentPage === 0 ? '#DC2626' : (currentPage === 2 ? '#047857' : '#1B3A6B');
  document.getElementById('theme-meta').setAttribute('content', themeColor);

  if (currentPage === 0) {
    const total = AIRPORTS.filter(a => a.goshouin).length + SPECIAL_GOSHOUIN.length;
    const done  = Object.values(state.goshouin).filter(v => v.collected).length;
    const pct   = total > 0 ? (done / total * 100) : 0;
    document.getElementById('prog-text').textContent = `御翔印 ${done}/${total}`;
    document.getElementById('prog-bar').style.width  = `${pct.toFixed(1)}%`;

  } else if (currentPage === 2) {
    const total = SAKE_PREFS.reduce((s, p) => s + p.items.length, 0);
    let done = 0;
    SAKE_PREFS.forEach(p => {
      const ps = state.sake[p.pref] || {};
      p.items.forEach(it => { if (ps[it.no]?.collected) done++; });
    });
    const pct = total > 0 ? (done / total * 100) : 0;
    document.getElementById('prog-text').textContent = `旅酒 ${done}/${total}`;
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
let modalCtx = null;

function airlineOptions(codes, selected) {
  const none = `<option value="">航空会社を選択</option>`;
  return none + codes.map(k => {
    const a = AIRLINES[k];
    return `<option value="${k}"${selected === k ? ' selected' : ''}>${a.name}</option>`;
  }).join('');
}

function openModal(ctx) {
  modalCtx = ctx;

  if (ctx.type === 'sake') {
    const p  = ctx.prefData;
    const ps = state.sake[p.pref] || {};
    document.getElementById('modal-code').textContent   = '旅酒';
    document.getElementById('modal-name').textContent   = p.pref;
    document.getElementById('modal-region').textContent = `全${p.items.length}種`;

    document.getElementById('modal-body').innerHTML = p.items.map(it => {
      const done = !!(ps[it.no]?.collected);
      const date = ps[it.no]?.date || '';
      return `
        <label class="chk-row">
          <input type="checkbox" data-no="${it.no}" ${done ? 'checked' : ''}>
          <span class="chk-label">🍶 No.${it.no} ${it.name}</span>
        </label>
        <input type="date" id="sake-dt-${it.no}" class="date-field${done ? '' : ' hidden'}" value="${date}">
      `;
    }).join('');

    document.getElementById('modal-body').querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', e => {
        document.getElementById(`sake-dt-${e.target.dataset.no}`)
          .classList.toggle('hidden', !e.target.checked);
      });
    });

  } else {
    const { airport } = ctx;
    document.getElementById('modal-code').textContent   = airport.code === 'JAL_HANGAR' ? '特別' : airport.code;
    document.getElementById('modal-name').textContent   = airport.name;
    document.getElementById('modal-region').textContent = airport.region;

    if (ctx.type === 'goshouin') {
      const s = state.goshouin[airport.code] || { collected: false, date: null };
      document.getElementById('modal-body').innerHTML = `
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
      const s       = state.airports[airport.code] || {};
      const al      = AIRPORT_AIRLINES[airport.code] || ['JAL', 'ANA'];
      document.getElementById('modal-body').innerHTML = `
        <label class="chk-row">
          <input type="checkbox" id="v-arr" ${s.arrived  ? 'checked' : ''}>
          <span class="chk-label">✈ 到着した</span>
        </label>
        <select id="sel-arr" class="airline-sel${s.arrived  ? '' : ' hidden'}">
          ${airlineOptions(al, s.arrAirline)}
        </select>
        <input type="date" id="d-arr" class="date-field${s.arrived  ? '' : ' hidden'}" value="${s.arrivedDate  || ''}">

        <label class="chk-row">
          <input type="checkbox" id="v-dep" ${s.departed ? 'checked' : ''}>
          <span class="chk-label">✈ 出発した</span>
        </label>
        <select id="sel-dep" class="airline-sel${s.departed ? '' : ' hidden'}">
          ${airlineOptions(al, s.depAirline)}
        </select>
        <input type="date" id="d-dep" class="date-field${s.departed ? '' : ' hidden'}" value="${s.departedDate || ''}">

        <label class="chk-row">
          <input type="checkbox" id="v-road" ${s.road    ? 'checked' : ''}>
          <span class="chk-label">🚗 陸路</span>
        </label>
        <input type="date" id="d-road" class="date-field${s.road    ? '' : ' hidden'}" value="${s.roadDate    || ''}">
      `;

      [['v-arr', 'sel-arr', 'd-arr'], ['v-dep', 'sel-dep', 'd-dep']].forEach(([cb, sel, dt]) => {
        document.getElementById(cb).addEventListener('change', e => {
          const on = e.target.checked;
          document.getElementById(sel).classList.toggle('hidden', !on);
          document.getElementById(dt).classList.toggle('hidden', !on);
        });
      });
      document.getElementById('v-road').addEventListener('change', e => {
        document.getElementById('d-road').classList.toggle('hidden', !e.target.checked);
      });
    }
  }

  document.getElementById('modal').classList.add('open');
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
  modalCtx = null;
}

function saveModal() {
  if (!modalCtx) return;

  if (modalCtx.type === 'sake') {
    const p     = modalCtx.prefData;
    const items = {};
    p.items.forEach(it => {
      const cb = document.querySelector(`input[data-no="${it.no}"]`);
      const dt = document.getElementById(`sake-dt-${it.no}`);
      items[it.no] = { collected: cb.checked, date: dt.value || null };
    });
    state.sake[p.pref] = items;
    if (mkS[p.pref]) mkS[p.pref].setIcon(iconSake(p));

  } else if (modalCtx.type === 'goshouin') {
    const { airport } = modalCtx;
    state.goshouin[airport.code] = {
      collected: document.getElementById('g-col').checked,
      date:      document.getElementById('g-date').value || null,
    };
    if (mkG[airport.code]) mkG[airport.code].setIcon(iconG(airport));

  } else {
    const { airport } = modalCtx;
    state.airports[airport.code] = {
      arrived:      document.getElementById('v-arr').checked,
      departed:     document.getElementById('v-dep').checked,
      road:         document.getElementById('v-road').checked,
      arrAirline:   document.getElementById('sel-arr').value || null,
      depAirline:   document.getElementById('sel-dep').value || null,
      arrivedDate:  document.getElementById('d-arr').value  || null,
      departedDate: document.getElementById('d-dep').value  || null,
      roadDate:     document.getElementById('d-road').value || null,
    };
    if (mkA[airport.code]) mkA[airport.code].setIcon(iconA(airport));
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
  initBackup();
  updateHeader();

  document.getElementById('modal-overlay').addEventListener('click', closeModal);
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('btn-cancel').addEventListener('click', closeModal);
  document.getElementById('btn-save').addEventListener('click', saveModal);
});
