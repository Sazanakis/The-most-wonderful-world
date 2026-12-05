// ============================================================
// МОДУЛЬ ГАРЕМА v6.0 — без SVG, с разделом отношений
// Снижено содержание: дама 400/ход
// ============================================================
window.haremData = window.haremData || null;
window.relationsSelectedId = null;

window.HAREM_DEFAULT_MEMBERS = [
  { id:'harem_victory', name:'Виктория',  race:'Вампир',            status:'future_mother', icon:'images/harem/victory.png',   description:'Описание', housing:'personal_rooms', isPregnant:false, pregnancyTurns:0, children:0, affection:75, satisfaction:80, relationships:{}, upkeep:400 },
  { id:'harem_ember',   name:'Эмбер',     race:'Полукровка',        status:'future_mother', icon:'images/harem/ember.png',     description:'Описание', housing:'personal_rooms', isPregnant:false, pregnancyTurns:0, children:0, affection:75, satisfaction:80, relationships:{}, upkeep:400 },
  { id:'harem_nim',     name:'Нимродэль', race:'Высшая эльфийка',   status:'future_mother', icon:'images/harem/nim.png',       description:'Описание', housing:'personal_rooms', isPregnant:false, pregnancyTurns:0, children:0, affection:75, satisfaction:80, relationships:{}, upkeep:400 },
  { id:'harem_fumika',  name:'Фумика',    race:'Фокси',             status:'future_mother', icon:'images/harem/fumika.png',    description:'Описание', housing:'personal_rooms', isPregnant:false, pregnancyTurns:0, children:0, affection:75, satisfaction:80, relationships:{}, upkeep:400 },
  { id:'harem_alina',   name:'Алина',     race:'Гарпия',            status:'future_mother', icon:'images/harem/alina.png',     description:'Описание', housing:'personal_rooms', isPregnant:false, pregnancyTurns:0, children:0, affection:60, satisfaction:70, relationships:{}, upkeep:400 },
  { id:'harem_wolf',    name:'Вульфрис',  race:'Вульфинка',         status:'future_mother', icon:'images/harem/wolf_girl.png', description:'Описание', housing:'personal_rooms', isPregnant:false, pregnancyTurns:0, children:0, affection:85, satisfaction:90, relationships:{}, upkeep:400 },
  { id:'harem_uruka',   name:'Урука',     race:'Зверочеловек (полукровка лошадиных подрас)', status:'future_mother', icon:'images/harem/uruka.png', description:'Описание', housing:'personal_rooms', isPregnant:false, pregnancyTurns:0, children:0, affection:40, satisfaction:60, relationships:{}, upkeep:400 },
  { id:'harem_haruna',  name:'Харуна',    race:'Ледяная эльфийка',  status:'future_mother', icon:'images/harem/haruna.png',    description:'Описание', housing:'personal_rooms', isPregnant:false, pregnancyTurns:0, children:0, affection:85, satisfaction:90, relationships:{}, upkeep:400 }
];

const HAREM_DAY_KEYS  = ['day1','day2','day3','day4','day5','day6','day7'];
const HAREM_DAY_NAMES = ['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];

function getStoreKey() { return window.storageKey || 'unified_province_manager'; }
function emptySchedule() { return { day1:[],day2:[],day3:[],day4:[],day5:[],day6:[],day7:[] }; }
function escapeHtml(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

// === ХРАНИЛИЩЕ ===
function syncHaremFromStorage() {
  try {
    const data = JSON.parse(localStorage.getItem(getStoreKey()) || '{}');
    if (data.haremData && Array.isArray(data.haremData.members)) {
      window.haremData = data.haremData;
      migrateHaremData();
      return true;
    }
  } catch(e) { console.warn('Гарем: ошибка чтения кэша', e); }
  return false;
}

function saveHarem() {
  if (!window.haremData) return;
  const key = getStoreKey();
  let data = {};
  try { data = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch(e) { data = {}; }
  data.haremData = window.haremData;
  try {
    localStorage.setItem(key, JSON.stringify(data));
    localStorage.setItem('harem_data', JSON.stringify(window.haremData));
    localStorage.setItem('mapUpdateNeeded', Date.now().toString());
  } catch(e) { console.error('Гарем: ошибка записи в кэш', e); }
}

// === ДАННЫЕ ===
function createDefaultHarem() {
  return {
    members: JSON.parse(JSON.stringify(window.HAREM_DEFAULT_MEMBERS)),
    staff: { security: [null, null], affairs: [null, null] },
    schedule: emptySchedule(),
    ui: { scheduleCollapsed: true, tierCollapsed: {}, compact: false }
  };
}

function initDefaultRelationships() {
  const ms = window.haremData.members;
  for (let i = 0; i < ms.length; i++) {
    if (!ms[i].relationships) ms[i].relationships = {};
    for (let j = 0; j < ms.length; j++) {
      if (i === j) continue;
      if (ms[i].relationships[ms[j].id] === undefined)
        ms[i].relationships[ms[j].id] = Math.floor(Math.random() * 60) - 20;
    }
  }
}

function migrateHaremData() {
  const h = window.haremData;
  if (!h || !Array.isArray(h.members)) return;
  if (!h.staff) h.staff = { security: [null, null], affairs: [null, null] };
  if (!h.schedule) h.schedule = emptySchedule();
  if (!h.ui) h.ui = { scheduleCollapsed: true, tierCollapsed: {}, compact: false };
  if (h.ui.scheduleCollapsed === undefined) h.ui.scheduleCollapsed = true;
  if (!h.ui.tierCollapsed) h.ui.tierCollapsed = {};
  const valid = new Set(h.members.map(m => m.id));
  for (const d of HAREM_DAY_KEYS) {
    if (!Array.isArray(h.schedule[d])) h.schedule[d] = [];
    h.schedule[d] = h.schedule[d].filter(id => valid.has(id));
  }
  for (const m of h.members) {
    if (!m.relationships) m.relationships = {};
    if (typeof m.affection !== 'number') m.affection = 50;
    if (typeof m.satisfaction !== 'number') m.satisfaction = 50;
    if (!m.status) m.status = 'future_mother';
    if (!m.housing) m.housing = 'personal_rooms';
    if (typeof m.children !== 'number') m.children = 0;
    if (typeof m.isPregnant !== 'boolean') m.isPregnant = false;
    if (typeof m.pregnancyTurns !== 'number') m.pregnancyTurns = 0;
    // Миграция старого содержания (1500 → 400)
    if (typeof m.upkeep !== 'number' || m.upkeep >= 1000) {
      m.upkeep = m.status === 'favorite' ? 600 : m.status === 'blessed_mother' ? 500 : 400;
    }
    if (!m.description) m.description = '';
  }
  initDefaultRelationships();
}

// === ЭКОНОМИКА ===
function getMemberUpkeep(m) {
  let base = (typeof m.upkeep === 'number') ? m.upkeep
    : (m.status === 'favorite' ? 600 : m.status === 'blessed_mother' ? 500 : (m.housing === 'city_guarded' ? 550 : 400));
  if (m.isPregnant) base += 100;
  base += (m.children || 0) * 150;
  return base;
}

// Базовое содержание гарема (без персонала — персонал добавляет harem-staff.js)
function getHaremUpkeep() {
  if (!window.haremData || !window.haremData.members) return 0;
  let t = 0;
  for (const m of window.haremData.members) t += getMemberUpkeep(m);
  return t;
}

// === ИНИЦИАЛИЗАЦИЯ ===
function initHarem() {
  if (!syncHaremFromStorage()) {
    const mirror = localStorage.getItem('harem_data');
    if (mirror) {
      try { window.haremData = JSON.parse(mirror); migrateHaremData(); saveHarem(); }
      catch(e) { window.haremData = createDefaultHarem(); initDefaultRelationships(); saveHarem(); }
    } else {
      window.haremData = createDefaultHarem(); initDefaultRelationships(); saveHarem();
    }
  }
  renderHarem(); renderSchedule(); applyUiState();
}

function initHaremOnFactionPage() {
  syncHaremFromStorage();
  renderHaremSubsection();
}

function applyUiState() {
  const ui = window.haremData?.ui; if (!ui) return;
  const sc = document.getElementById('scheduleContainer');
  const si = document.getElementById('scheduleToggleIcon');
  if (sc) sc.style.display = ui.scheduleCollapsed ? 'none' : 'block';
  if (si) si.textContent = ui.scheduleCollapsed ? '▶' : '▼';
  [['favorite','Favorite'],['blessed','Blessed'],['future','Future']].forEach(([k, cap]) => {
    const row = document.getElementById('tier' + cap);
    const ic  = document.getElementById('toggle' + cap);
    const collapsed = !!ui.tierCollapsed[k];
    if (row) row.style.display = collapsed ? 'none' : 'flex';
    if (ic)  ic.textContent = collapsed ? '▶' : '▼';
  });
  document.body.classList.toggle('harem-compact', !!ui.compact);
}

// === РЕНДЕР ===
function renderHarem() {
  const container = document.getElementById('haremContainer');
  if (!container) return;
  const ms = window.haremData?.members || [];
  renderTier('tierFavorite','countFavorite', ms.filter(m => m.status === 'favorite'));
  renderTier('tierBlessed','countBlessed',  ms.filter(m => m.status === 'blessed_mother'));
  renderTier('tierFuture','countFuture',    ms.filter(m => m.status === 'future_mother'));
  applyUiState();
}

function renderTier(rowId, countId, members) {
  const row = document.getElementById(rowId);
  const cnt = document.getElementById(countId);
  if (!row) return;
  if (cnt) cnt.textContent = members.length;
  if (!members.length) {
    row.innerHTML = '<div class="harem-empty-slot"><div class="plus-icon">✦</div><div class="slot-label">Пусто</div></div>';
    return;
  }
  row.innerHTML = members.map(cardHtml).join('');
  row.querySelectorAll('.harem-card').forEach(card => {
    const img = card.querySelector('img');
    if (img) img.addEventListener('error', () => { img.style.display = 'none'; const ph = card.querySelector('.avatar-placeholder'); if (ph) ph.style.display = 'flex'; });
    card.addEventListener('click', () => openHaremMemberModal(card.dataset.id));
  });
}

function cardHtml(m) {
  const preg = m.isPregnant ? `<span class="harem-badge pregnant">🤰 ${m.pregnancyTurns} ход.</span>` : '';
  const kids = m.children > 0 ? `<span class="harem-badge children">👶 ${m.children}</span>` : '';
  const avatar = m.icon
    ? `<img src="${escapeHtml(m.icon)}" alt=""><div class="avatar-placeholder" style="display:none;">💋</div>`
    : `<div class="avatar-placeholder" style="display:flex;">💋</div>`;
  return `<div class="harem-card" data-id="${escapeHtml(m.id)}">
    <div class="harem-card-avatar">${avatar}</div>
    <div class="harem-card-info">
      <div class="harem-card-name">${escapeHtml(m.name)} ${preg} ${kids}</div>
      <div class="harem-card-race">${escapeHtml(m.race)}</div>
      ${m.description ? `<div class="harem-card-desc">${escapeHtml(m.description)}</div>` : ''}
      <div class="harem-card-bars">
        <div class="harem-bar-row"><div class="harem-bar-label">❤️</div><div class="harem-bar"><div class="harem-bar-fill affection" style="width:${m.affection}%"></div></div><div class="harem-bar-value">${Math.round(m.affection)}</div></div>
        <div class="harem-bar-row"><div class="harem-bar-label">😊</div><div class="harem-bar"><div class="harem-bar-fill satisfaction" style="width:${m.satisfaction}%"></div></div><div class="harem-bar-value">${Math.round(m.satisfaction)}</div></div>
      </div>
      <div class="harem-card-footer"><span>💰 <span class="upkeep">${getMemberUpkeep(m).toLocaleString()}</span>/ход</span></div>
    </div></div>`;
}

// === СВОРАЧИВАНИЕ ===
function toggleTier(tier) {
  if (!window.haremData) return;
  const cap = tier.charAt(0).toUpperCase() + tier.slice(1);
  const row = document.getElementById('tier' + cap);
  if (!row) return;
  const collapsed = row.style.display !== 'none';
  row.style.display = collapsed ? 'none' : 'flex';
  const ic = document.getElementById('toggle' + cap);
  if (ic) ic.textContent = collapsed ? '▶' : '▼';
  window.haremData.ui.tierCollapsed[tier] = collapsed;
  saveHarem();
}

function toggleSchedule() {
  if (!window.haremData) return;
  const c = document.getElementById('scheduleContainer');
  if (!c) return;
  const collapsed = c.style.display !== 'none';
  c.style.display = collapsed ? 'none' : 'block';
  const ic = document.getElementById('scheduleToggleIcon');
  if (ic) ic.textContent = collapsed ? '▶' : '▼';
  window.haremData.ui.scheduleCollapsed = collapsed;
  saveHarem();
  if (!collapsed) renderSchedule();
}

// === РАЗДЕЛ ОТНОШЕНИЙ ===
function toggleRelationsView() {
  const relView = document.getElementById('relationsView');
  if (!relView) return;
  if (relView.style.display === 'none' || !relView.style.display) showRelationsView();
  else hideRelationsView();
}

function showRelationsView() {
  const normal = document.getElementById('haremContainer');
  const schedule = document.querySelector('.harem-schedule-section');
  const staff = document.querySelector('.harem-staff-section');
  const relView = document.getElementById('relationsView');
  if (!relView) return;
  if (normal) normal.style.display = 'none';
  if (schedule) schedule.style.display = 'none';
  if (staff) staff.style.display = 'none';
  relView.style.display = 'block';
  renderRelationsView();
  const btn = document.getElementById('toggleConnBtn');
  if (btn) btn.classList.add('active');
}

function hideRelationsView() {
  const normal = document.getElementById('haremContainer');
  const schedule = document.querySelector('.harem-schedule-section');
  const staff = document.querySelector('.harem-staff-section');
  const relView = document.getElementById('relationsView');
  if (relView) relView.style.display = 'none';
  if (normal) normal.style.display = '';
  if (schedule) schedule.style.display = '';
  if (staff) staff.style.display = '';
  const btn = document.getElementById('toggleConnBtn');
  if (btn) btn.classList.remove('active');
}

function selectRelationTarget(id) {
  window.relationsSelectedId = id;
  renderRelationsView();
}

function renderRelationsView() {
  const picker = document.getElementById('relationsPicker');
  const main = document.getElementById('relationsMain');
  if (!picker || !main) return;

  const ms = window.haremData?.members || [];
  if (!ms.length) {
    picker.innerHTML = '';
    main.innerHTML = '<div style="text-align:center;color:#8a7a5a;padding:40px;font-style:italic;">В гареме пока нет дам.</div>';
    return;
  }

  let selectedId = window.relationsSelectedId;
  if (!selectedId || !ms.find(m => m.id === selectedId)) {
    selectedId = ms[0].id;
    window.relationsSelectedId = selectedId;
  }

  // Полоса выбора
  picker.innerHTML = ms.map(m => {
    const active = m.id === selectedId;
    const icon = m.icon
      ? `<img src="${escapeHtml(m.icon)}" alt="${escapeHtml(m.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">`
      : '';
    return `<button class="rel-picker-btn${active ? ' active' : ''}" data-target="${escapeHtml(m.id)}" title="${escapeHtml(m.name)}">
      ${icon}<div class="rel-picker-ph" style="display:${m.icon ? 'none' : 'flex'};">💋</div>
      <span class="rel-picker-name">${escapeHtml(m.name)}</span>
    </button>`;
  }).join('');

  // Основная часть
  const sel = ms.find(m => m.id === selectedId);
  const others = ms.filter(m => m.id !== selectedId);
  const selAvatar = sel.icon
    ? `<img src="${escapeHtml(sel.icon)}" alt="${escapeHtml(sel.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"><div class="rel-target-ph" style="display:none;">💋</div>`
    : `<div class="rel-target-ph" style="display:flex;">💋</div>`;

  main.innerHTML = `
    <div class="rel-main-layout">
      <div class="rel-target-card">
        <div class="rel-target-avatar">${selAvatar}</div>
        <h2>${escapeHtml(sel.name)}</h2>
        <div class="rel-target-race">${escapeHtml(sel.race)}</div>
        <div class="rel-target-status">${
          sel.status === 'favorite' ? '💖 Фаворитка' :
          sel.status === 'blessed_mother' ? '👑 Благословенная' : '🌸 Будущая мать'
        }</div>
        <div class="rel-target-bars">
          <div class="rel-target-bar"><span>❤️</span><div class="bar"><div class="fill aff" style="width:${sel.affection}%"></div></div><b>${Math.round(sel.affection)}</b></div>
          <div class="rel-target-bar"><span>😊</span><div class="bar"><div class="fill sat" style="width:${sel.satisfaction}%"></div></div><b>${Math.round(sel.satisfaction)}</b></div>
        </div>
      </div>
      <div class="rel-list">
        <h3>🔗 Отношения с другими дамами</h3>
        ${others.length === 0
          ? '<div style="color:#8a7a5a;font-style:italic;padding:20px;text-align:center;">В гареме только одна дама.</div>'
          : others.map(o => {
              const v = (sel.relationships && sel.relationships[o.id]) || 0;
              const st = getRelationshipStatus(v);
              return `<div class="rel-item" data-rel-item="${escapeHtml(o.id)}">
                <div class="rel-item-head">
                  <span class="rel-item-name">${escapeHtml(o.name)}</span>
                  <span class="rel-item-status ${st.class}">${st.label}</span>
                </div>
                <div class="rel-item-slider">
                  <input type="range" min="-100" max="100" step="1" value="${v}" data-from="${escapeHtml(sel.id)}" data-to="${escapeHtml(o.id)}">
                  <span class="rel-item-value" data-value="${escapeHtml(o.id)}">${v}</span>
                </div>
              </div>`;
            }).join('')
        }
      </div>
    </div>
  `;

  // Обработчики
  picker.querySelectorAll('[data-target]').forEach(btn => {
    btn.addEventListener('click', () => selectRelationTarget(btn.dataset.target));
  });

  main.querySelectorAll('input[type="range"][data-from]').forEach(inp => {
    inp.addEventListener('input', (e) => {
      const from = e.target.dataset.from;
      const to = e.target.dataset.to;
      const val = parseInt(e.target.value);
      const fromW = window.haremData.members.find(m => m.id === from);
      const toW = window.haremData.members.find(m => m.id === to);
      if (!fromW || !toW) return;
      if (!fromW.relationships) fromW.relationships = {};
      if (!toW.relationships) toW.relationships = {};
      fromW.relationships[to] = val;
      toW.relationships[from] = val;

      const valEl = main.querySelector(`[data-value="${to}"]`);
      if (valEl) valEl.textContent = val;
      const itemEl = e.target.closest('.rel-item');
      if (itemEl) {
        const stEl = itemEl.querySelector('.rel-item-status');
        if (stEl) {
          const st = getRelationshipStatus(val);
          stEl.className = 'rel-item-status ' + st.class;
          stEl.textContent = st.label;
        }
      }
      saveHarem();
    });
  });
}

function getRelationshipStatus(v) {
  if (v >= 80) return { label:'💞 Безумная любовь', class:'lovestruck' };
  if (v >= 40) return { label:'💚 Лучшая подруга', class:'friend' };
  if (v >= 20) return { label:'💛 Симпатия', class:'sympathy' };
  if (v > -20) return { label:'⚪ Нейтрально', class:'neutral' };
  if (v > -60) return { label:'🧡 Неприязнь', class:'dislike' };
  return { label:'❤️‍🔥 Вражда', class:'hate' };
}

// === РАСПИСАНИЕ ===
function initSchedule() { if (window.haremData && !window.haremData.schedule) window.haremData.schedule = emptySchedule(); }

function renderSchedule() {
  const grid = document.getElementById('scheduleGrid');
  if (!grid || !window.haremData) return;
  initSchedule();
  let html = '<div class="schedule-grid-inner">';
  HAREM_DAY_KEYS.forEach((dk, i) => {
    const ids = window.haremData.schedule[dk] || [];
    html += `<div class="schedule-day-card"><div class="schedule-day-header"><div class="schedule-day-name">${HAREM_DAY_NAMES[i]}</div><div class="schedule-day-count">${ids.length}</div></div><div class="schedule-day-members">`;
    if (!ids.length) html += '<div class="schedule-empty">Нет визитов</div>';
    for (const id of ids) {
      const m = window.haremData.members.find(x => x.id === id);
      if (!m) continue;
      const ic = m.status === 'favorite' ? '💖' : m.status === 'blessed_mother' ? '👑' : '🌸';
      html += `<div class="schedule-member-item"><span>${ic} ${escapeHtml(m.name)}</span><button class="schedule-remove-btn" data-remove-day="${dk}" data-mid="${escapeHtml(id)}">✖</button></div>`;
    }
    html += `</div><button class="schedule-add-btn" data-add-day="${dk}">➕ Добавить</button></div>`;
  });
  grid.innerHTML = html + '</div>';
  if (!grid.__bound) {
    grid.__bound = true;
    grid.addEventListener('click', e => {
      const add = e.target.closest('[data-add-day]');
      if (add) { openScheduleDayModal(add.dataset.addDay); return; }
      const rem = e.target.closest('[data-remove-day]');
      if (rem) removeFromSchedule(rem.dataset.removeDay, rem.dataset.mid);
    });
  }
}

function openScheduleDayModal(dayKey) {
  if (!window.haremData?.members.length) { alert('Гарем пуст!'); return; }
  const i = HAREM_DAY_KEYS.indexOf(dayKey);
  const cur = window.haremData.schedule[dayKey] || [];
  const modal = document.createElement('div');
  modal.className = 'harem-modal-overlay';
  modal.innerHTML = `<div class="harem-modal-content" style="max-width:520px;">
    <button class="harem-modal-close" data-close>✖</button>
    <h2 style="color:#ffd966;font-family:'Cinzel',serif;">📅 ${HAREM_DAY_NAMES[i]}</h2>
    <div style="color:#8a7a5a;font-size:.85rem;margin:10px 0;">Отметьте дам для визита (можно всех):</div>
    <div class="schedule-pick-list">${window.haremData.members.map(m => {
      const ic = m.status === 'favorite' ? '💖' : m.status === 'blessed_mother' ? '👑' : '🌸';
      return `<label class="schedule-pick-row"><input type="checkbox" data-mid="${escapeHtml(m.id)}" ${cur.includes(m.id) ? 'checked' : ''}><span style="color:#ffd966;font-weight:700;">${ic} ${escapeHtml(m.name)}</span><span style="color:#8a7a5a;font-size:.8rem;margin-left:auto;">${escapeHtml(m.race)}</span></label>`;
    }).join('')}</div>
    <button class="harem-btn" data-close style="margin-top:15px;width:100%;">✅ Готово</button></div>`;
  document.body.appendChild(modal);
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-close]')) modal.remove(); });
  modal.addEventListener('change', e => {
    const cb = e.target.closest('input[data-mid]');
    if (cb) toggleScheduleMember(dayKey, cb.dataset.mid, cb.checked);
  });
}

function toggleScheduleMember(dayKey, memberId, checked) {
  initSchedule();
  const arr = window.haremData.schedule[dayKey] || (window.haremData.schedule[dayKey] = []);
  if (checked) { if (!arr.includes(memberId)) arr.push(memberId); }
  else window.haremData.schedule[dayKey] = arr.filter(id => id !== memberId);
  saveHarem(); renderSchedule();
}
function removeFromSchedule(dayKey, memberId) { toggleScheduleMember(dayKey, memberId, false); }

function processScheduleBonus() {
  if (!window.haremData?.schedule) return;
  const week = (typeof peopleState !== 'undefined' && peopleState.currentWeek) || 1;
  const totalTurns = (typeof peopleState !== 'undefined' && peopleState.totalTurns) ? peopleState.totalTurns : week;
  const di = (totalTurns - 1) % 7;
  const ids = window.haremData.schedule[HAREM_DAY_KEYS[di]] || [];
  const names = [];
  for (const id of ids) {
    const m = window.haremData.members.find(x => x.id === id);
    if (!m) continue;
    m.affection = Math.min(100, m.affection + 5);
    m.satisfaction = Math.min(100, m.satisfaction + 8);
    names.push(m.name);
  }
  if (names.length && typeof addGlobalLog === 'function')
    addGlobalLog(`📅 ${HAREM_DAY_NAMES[di]}: визит к ${names.join(', ')}. +5 ❤️, +8 😊.`, 'general');
}

// === ХОД ===
function processHaremTurn() {
  syncHaremFromStorage();
  if (!window.haremData?.members) return;
  processScheduleBonus();
  for (const m of window.haremData.members) {
    m.satisfaction = Math.min(100, m.satisfaction + 2);
    m.affection = Math.min(100, m.affection + 1);
    if (m.isPregnant && m.pregnancyTurns > 0) {
      m.pregnancyTurns--;
      if (m.pregnancyTurns === 0) {
        m.isPregnant = false; m.status = 'blessed_mother'; m.housing = 'personal_rooms';
        m.children = (m.children || 0) + 1;
        m.satisfaction = Math.min(100, m.satisfaction + 20);
        m.affection = Math.min(100, m.affection + 10);
        if (typeof deductTreasury === 'function') deductTreasury(2000);
        else if (typeof window.factionTreasury === 'number') window.factionTreasury -= 2000;
        if (typeof addGlobalLog === 'function') addGlobalLog(`👶 ${m.name} родила ребёнка Катерине! (-2000 эрсов)`, 'general');
      }
    }
    // Медленные случайные колебания отношений (20% шанс)
    if (m.relationships) {
      for (const oid in m.relationships) {
        if (!window.haremData.members.some(x => x.id === oid)) { delete m.relationships[oid]; continue; }
        if (Math.random() > 0.8) {
          m.relationships[oid] = Math.max(-100, Math.min(100, m.relationships[oid] + Math.floor(Math.random()*7) - 3));
        }
      }
    }
  }
  saveHarem();
  if (typeof renderHarem === 'function') renderHarem();
  if (typeof renderSchedule === 'function') renderSchedule();
  if (typeof renderHaremSubsection === 'function') renderHaremSubsection();
  // Перерендерить раздел отношений, если открыт
  const relView = document.getElementById('relationsView');
  if (relView && relView.style.display !== 'none') renderRelationsView();
}

// === МОДАЛКА ДАМЫ ===
function openHaremMemberModal(memberId) {
  const m = window.haremData?.members.find(x => x.id === memberId);
  if (!m) return;
  const statusLabel = m.status === 'favorite' ? '💖 Фаворитка' : m.status === 'blessed_mother' ? '👑 Благословенная мать' : '🌸 Будущая мать';
  const others = window.haremData.members.filter(x => x.id !== m.id);

  // Краткий список отношений (без редактирования)
  let relSummary = '';
  if (others.length === 0) {
    relSummary = '<div style="color:#8a7a5a;font-style:italic;">Нет других дам</div>';
  } else {
    relSummary = others.map(o => {
      const v = (m.relationships && m.relationships[o.id]) || 0;
      const st = getRelationshipStatus(v);
      return `<div class="harem-rel-row"><div class="harem-rel-info"><div class="harem-rel-name">${escapeHtml(o.name)}</div><span class="harem-rel-status ${st.class}">${st.label}</span></div><span style="color:#ffd966;font-family:'Cinzel',serif;font-weight:700;">${v}</span></div>`;
    }).join('');
  }

  const avatar = m.icon
    ? `<img src="${escapeHtml(m.icon)}" alt=""><div class="img-placeholder" style="display:none;">💋</div>`
    : `<div class="img-placeholder" style="display:flex;">💋</div>`;

  let statusBtns = '';
  if (m.status !== 'favorite') statusBtns += `<button class="harem-btn-small" data-setstatus="favorite">💖 Сделать Фавориткой</button>`;
  else statusBtns += `<button class="harem-btn-small" data-setstatus="future_mother">🌸 Снять статус Фаворитки</button>`;
  if (m.status === 'future_mother' && m.children > 0) statusBtns += `<button class="harem-btn-small" data-setstatus="blessed_mother">👑 Благословенная мать</button>`;

  const housing = m.status === 'future_mother' ? `
    <div class="harem-modal-section"><h3>🏠 Место проживания</h3><div class="harem-housing-options">
      <label class="harem-housing-option ${m.housing==='personal_rooms'?'selected':''}"><input type="radio" name="hsg" value="personal_rooms" ${m.housing==='personal_rooms'?'checked':''}><span class="housing-name">🏰 Личные комнаты</span></label>
      <label class="harem-housing-option ${m.housing==='city_guarded'?'selected':''}"><input type="radio" name="hsg" value="city_guarded" ${m.housing==='city_guarded'?'checked':''}><span class="housing-name">🏙️ Тронакс под охраной</span></label>
    </div></div>` : '';

  const modal = document.createElement('div');
  modal.className = 'harem-modal-overlay';
  modal.innerHTML = `<div class="harem-modal-content">
    <button class="harem-modal-close" data-close>✖</button>
    <div class="harem-modal-header"><div class="harem-modal-image">${avatar}</div>
      <div class="harem-modal-title-block"><h2>${escapeHtml(m.name)}</h2>
        <div class="modal-subtitle">${escapeHtml(m.race)} • ${statusLabel}</div>
        <p class="modal-desc">${escapeHtml(m.description || 'Нет описания.')}</p></div></div>
    <div class="harem-modal-section"><h3>📊 Параметры</h3>
      <div class="harem-field"><div class="harem-field-label"><span>❤️ Отношение к Катерине</span><span class="field-value" data-label="affection">${Math.round(m.affection)}</span></div>
        <div class="harem-field-row"><input type="range" class="affection-range" min="0" max="100" value="${Math.round(m.affection)}" data-stat="affection"><input type="number" min="0" max="100" value="${Math.round(m.affection)}" data-stat="affection"></div></div>
      <div class="harem-field"><div class="harem-field-label"><span>😊 Удовлетворённость</span><span class="field-value" data-label="satisfaction">${Math.round(m.satisfaction)}</span></div>
        <div class="harem-field-row"><input type="range" class="satisfaction-range" min="0" max="100" value="${Math.round(m.satisfaction)}" data-stat="satisfaction"><input type="number" min="0" max="100" value="${Math.round(m.satisfaction)}" data-stat="satisfaction"></div></div>
      <div class="harem-field"><div class="harem-field-label"><span>💰 Базовое содержание (ручное)</span><span class="field-value"><span data-label="upkeep">${m.upkeep}</span> эрсов/ход</span></div>
        <div class="harem-field-row"><input type="number" min="0" max="100000" step="50" value="${m.upkeep}" data-stat="upkeep"><span style="color:#8a7a5a;font-size:.8rem;">Итого: <b data-label="total">${getMemberUpkeep(m)}</b> (+100 бер., +150/ребёнок)</span></div></div>
      <div class="harem-field"><div class="harem-field-label"><span>👶 Дети</span><span class="field-value" data-label="children">${m.children}</span></div>
        <div class="harem-field-row"><input type="number" min="0" max="20" value="${m.children}" data-stat="children"></div></div>
      <div class="harem-field"><div class="harem-field-label"><span>🤰 Беременность</span></div>
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;color:#d4c9b8;"><input type="checkbox" data-preg ${m.isPregnant?'checked':''} style="accent-color:#ff6b6b;width:16px;height:16px;">Беременна</label>
        <div class="harem-field-row" data-pregrow style="margin-top:8px;${m.isPregnant?'':'display:none;'}"><span style="color:#8a7a5a;font-size:.85rem;">Ходов до родов:</span><input type="number" min="1" max="20" value="${m.pregnancyTurns||5}" data-pregturns></div></div>
    </div>
    ${housing}
    <div class="harem-modal-section"><h3>🔗 Взаимоотношения <span style="font-size:.75rem;color:#8a7a5a;font-weight:400;">(редактировать — в разделе «Связи»)</span></h3><div class="harem-relationships-list">${relSummary}</div></div>
    <div class="harem-modal-section"><h3>⚙️ Статус</h3><div class="harem-status-actions">${statusBtns}<button class="harem-btn-small danger" data-release>💔 Отпустить</button></div></div>
  </div>`;

  document.body.appendChild(modal);

  const img = modal.querySelector('.harem-modal-image img');
  if (img) img.addEventListener('error', () => { img.style.display='none'; modal.querySelector('.img-placeholder').style.display='flex'; });
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('[data-close]')) { modal.remove(); return; }
    const st = e.target.closest('[data-setstatus]');
    if (st) { setHaremStatus(m.id, st.dataset.setstatus); modal.remove(); return; }
    if (e.target.closest('[data-release]')) {
      if (confirm(`Отпустить ${m.name} из гарема?`)) { removeHaremMember(m.id); modal.remove(); }
    }
  });
  modal.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.stat) {
      let v = parseFloat(t.value); if (isNaN(v)) return;
      const f = t.dataset.stat;
      if (f === 'affection' || f === 'satisfaction') v = Math.max(0, Math.min(100, v));
      if (f === 'children') v = Math.max(0, Math.min(20, Math.round(v)));
      if (f === 'upkeep') v = Math.max(0, Math.round(v));
      m[f] = v;
      modal.querySelectorAll(`[data-stat="${f}"]`).forEach(x => { if (x !== t) x.value = v; });
      const lb = modal.querySelector(`[data-label="${f}"]`); if (lb) lb.textContent = Math.round(v);
      const tot = modal.querySelector('[data-label="total"]'); if (tot) tot.textContent = getMemberUpkeep(m);
      saveHarem(); renderHarem(); renderHaremSubsection();
    }
    if (t.hasAttribute('data-pregturns')) {
      m.pregnancyTurns = Math.max(1, Math.min(20, Math.round(parseFloat(t.value) || 1)));
      saveHarem(); renderHarem();
    }
  });
  modal.addEventListener('change', e => {
    const t = e.target;
    if (t.hasAttribute('data-preg')) {
      m.isPregnant = t.checked;
      if (t.checked && !m.pregnancyTurns) m.pregnancyTurns = 5;
      const row = modal.querySelector('[data-pregrow]'); if (row) row.style.display = t.checked ? 'flex' : 'none';
      const ti = modal.querySelector('[data-pregturns]'); if (ti) ti.value = m.pregnancyTurns || 5;
      const tot = modal.querySelector('[data-label="total"]'); if (tot) tot.textContent = getMemberUpkeep(m);
      saveHarem(); renderHarem(); renderHaremSubsection();
    }
    if (t.name === 'hsg') {
      m.housing = t.value;
      modal.querySelectorAll('.harem-housing-option').forEach(l => l.classList.toggle('selected', l.querySelector('input').value === t.value));
      saveHarem(); renderHarem();
    }
  });
}

// === СМЕНА СТАТУСА ===
function setHaremStatus(id, ns) {
  if (!window.haremData) return;
  if (ns === 'favorite')
    for (const m of window.haremData.members)
      if (m.status === 'favorite') m.status = m.children > 0 ? 'blessed_mother' : 'future_mother';
  const t = window.haremData.members.find(m => m.id === id);
  if (!t) return;
  t.status = ns;
  if (ns === 'favorite') {
    t.affection = Math.min(100, t.affection + 20);
    t.satisfaction = Math.min(100, t.satisfaction + 20);
    for (const m of window.haremData.members) if (m.id !== id) m.satisfaction = Math.max(0, m.satisfaction - 10);
  }
  if (ns === 'blessed_mother') t.housing = 'personal_rooms';
  saveHarem(); renderHarem(); renderHaremSubsection();
  if (typeof addGlobalLog === 'function') addGlobalLog(`👑 ${t.name}: новый статус — ${ns}.`, 'general');
}

function removeHaremMember(id) {
  if (!window.haremData) return;
  const m = window.haremData.members.find(x => x.id === id);
  window.haremData.members = window.haremData.members.filter(x => x.id !== id);
  for (const x of window.haremData.members) delete x.relationships[id];
  for (const d of HAREM_DAY_KEYS) window.haremData.schedule[d] = (window.haremData.schedule[d]||[]).filter(x => x !== id);
  saveHarem(); renderHarem(); renderSchedule(); renderHaremSubsection();
  if (m && typeof addGlobalLog === 'function') addGlobalLog(`💔 ${m.name} покинула гарем.`, 'general');
}

// === ЭКСПОРТ / ИМПОРТ ===
function exportHaremToFile() {
  syncHaremFromStorage();
  if (!window.haremData?.members?.length) { alert('⚠️ Гарем пуст — нечего экспортировать!'); return; }
  const payload = { _type:'elfheim_harem', _version:'3.0', exportedAt:new Date().toISOString(), haremData:window.haremData };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const d = new Date();
  a.href = url;
  a.download = `harem_${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

function importHaremFromFile() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'application/json,.json'; input.style.display = 'none';
  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) { input.remove(); return; }
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const parsed = JSON.parse(ev.target.result);
        let inc = null;
        if (parsed?.haremData && Array.isArray(parsed.haremData.members)) inc = parsed.haremData;
        else if (Array.isArray(parsed?.members)) inc = parsed;
        else throw new Error('В файле нет данных гарема (members не найден)');
        const cur = window.haremData?.members?.length || 0;
        if (cur > 0 && !confirm(`Текущий гарем: ${cur} дам\nВ файле: ${inc.members.length} дам\n\nЗаменить?`)) { input.remove(); return; }
        window.haremData = {
          members: inc.members,
          staff: inc.staff || { security: [null,null], affairs: [null,null] },
          schedule: inc.schedule || emptySchedule(),
          ui: inc.ui || { scheduleCollapsed:true, tierCollapsed:{}, compact:false }
        };
        migrateHaremData();
        saveHarem();
        renderHarem(); renderSchedule(); applyUiState(); renderHaremSubsection();
        alert(`✅ Импорт завершён!\nДам: ${window.haremData.members.length}\nРасход: ${getHaremUpkeep().toLocaleString()} эрсов/ход`);
      } catch(err) {
        alert('❌ Ошибка импорта:\n' + err.message);
      }
      input.remove();
    };
    reader.onerror = () => { alert('❌ Не удалось прочитать файл'); input.remove(); };
    reader.readAsText(file);
  });
  document.body.appendChild(input);
  input.click();
}

function resetHaremData() {
  if (!confirm('⚠️ Сбросить гарем к начальным значениям?\nДамы, расписание и настройки будут заменены дефолтами.')) return;
  window.haremData = createDefaultHarem();
  initDefaultRelationships(); migrateHaremData();
  saveHarem(); renderHarem(); renderSchedule(); applyUiState(); renderHaremSubsection();
}

// === ПОДРАЗДЕЛ НА elfheim.html (базовая версия — расширяется в harem-staff.js) ===
function renderHaremSubsection() {
  const box = document.getElementById('haremSubsectionContent');
  if (!box) return;
  const upBox = document.getElementById('haremUpkeepDisplay');
  const upEl = document.getElementById('haremTotalUpkeep');
  if (!window.haremData?.members?.length) {
    box.innerHTML = '<div style="color:#8a7a5a;font-style:italic;text-align:center;padding:20px;">🌸 Гарем пуст. Перейдите на <a href="harem.html" style="color:#ffd966;">страницу гарема</a>.</div>';
    if (upBox) upBox.style.display = 'none';
    return;
  }
  let html = '<div style="display:flex;flex-direction:column;gap:6px;">';
  for (const m of window.haremData.members) {
    const ic = m.status === 'favorite' ? '💖' : m.status === 'blessed_mother' ? '👑' : '🌸';
    const col = m.status === 'favorite' ? '#ff4d4d' : m.status === 'blessed_mother' ? '#ffd966' : '#d4c9b8';
    html += `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;background:rgba(0,0,0,0.3);border:1px solid rgba(212,175,55,0.2);border-left:3px solid ${col};border-radius:8px;padding:8px 12px;">
      <span style="color:#ffd966;font-weight:700;">${ic} ${escapeHtml(m.name)} <span style="color:#8a7a5a;font-weight:400;font-size:.75rem;">(${escapeHtml(m.race)})</span></span>
      <span style="color:#ffd966;font-family:'Cinzel',serif;">💰 ${getMemberUpkeep(m).toLocaleString()}/ход</span></div>`;
  }
  html += '</div>';
  box.innerHTML = html;
  if (upBox) upBox.style.display = 'block';
  if (upEl) upEl.textContent = getHaremUpkeep().toLocaleString() + ' эрсов/ход';
}

// === СИНХРОНИЗАЦИЯ МЕЖДУ ВКЛАДКАМИ ===
window.addEventListener('storage', e => {
  if (e.key !== getStoreKey() || !e.newValue) return;
  try {
    const data = JSON.parse(e.newValue);
    if (!data.haremData) return;
    if (JSON.stringify(data.haremData) === JSON.stringify(window.haremData)) return;
    window.haremData = data.haremData;
    migrateHaremData();
    renderHarem(); renderSchedule(); applyUiState(); renderHaremSubsection();
    const relView = document.getElementById('relationsView');
    if (relView && relView.style.display !== 'none') renderRelationsView();
    console.log('🔄 Гарем синхронизирован из другой вкладки');
  } catch(err) {}
});
window.addEventListener('beforeunload', () => {
  if (document.getElementById('haremContainer') && window.haremData) saveHarem();
});

function addHaremMember() { alert('ℹ️ Дамы добавляются через код (HAREM_DEFAULT_MEMBERS) или импорт файла.'); }
function replenishHaremBudget() { alert('ℹ️ Отдельный бюджет гарема упразднён — расходы списываются из казны фракции.'); }

// === ЭКСПОРТ ===
window.initHarem = initHarem;
window.initHaremOnFactionPage = initHaremOnFactionPage;
window.saveHarem = saveHarem;
window.syncHaremFromStorage = syncHaremFromStorage;
window.loadHaremFromMainSave = syncHaremFromStorage;
window.renderHarem = renderHarem;
window.renderHaremSubsection = renderHaremSubsection;
window.processHaremTurn = processHaremTurn;
window.getHaremUpkeep = getHaremUpkeep;
window.getHaremTotalUpkeep = getHaremUpkeep;
window.getMemberUpkeep = getMemberUpkeep;
window.removeHaremMember = removeHaremMember;
window.openHaremMemberModal = openHaremMemberModal;
window.setHaremStatus = setHaremStatus;
window.toggleTier = toggleTier;
window.toggleSchedule = toggleSchedule;
window.initSchedule = initSchedule;
window.renderSchedule = renderSchedule;
window.toggleScheduleMember = toggleScheduleMember;
window.removeFromSchedule = removeFromSchedule;
window.processScheduleBonus = processScheduleBonus;
window.exportHaremToFile = exportHaremToFile;
window.exportHaremData = exportHaremToFile;
window.importHaremFromFile = importHaremFromFile;
window.importHaremData = importHaremFromFile;
window.resetHaremData = resetHaremData;
window.addHaremMember = addHaremMember;
window.replenishHaremBudget = replenishHaremBudget;
window.toggleRelationsView = toggleRelationsView;
window.showRelationsView = showRelationsView;
window.hideRelationsView = hideRelationsView;
window.selectRelationTarget = selectRelationTarget;
window.renderRelationsView = renderRelationsView;
window.getRelationshipStatus = getRelationshipStatus;

console.log('✅ harem.js v6.0 — без SVG, раздел отношений, снижено содержание');