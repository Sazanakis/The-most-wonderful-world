// ============================================================
// ПЕРСОНАЛ ГАРЕМА v2.0 — снижены зарплаты, исправлена миграция
// Подключать ПОСЛЕ technologies.js и harem.js
// ============================================================
(function () {
  'use strict';
  if (window.__haremStaffLoaded) return;
  window.__haremStaffLoaded = true;

  const SLOTS = 2;
  const DEFAULT_SALARY = { security: 200, affairs: 350 };
  const GENDER = { security: 'male', affairs: 'female' };
  const LABEL = { security: '🛡️ Рыцарь охраны', affairs: '📜 Смотрительница' };
  const RACE_PREFIX = {
    'Люди':'human','Оку':'oku','Дварфы':'dwarf','Высшие эльфы':'elf',
    'Гоблины':'goblin','Вульфины':'wulfin','Лепусиды':'lepus','Тайро':'tairo'
  };

  function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function save(){ if (typeof window.saveHarem==='function') window.saveHarem(); }
  function techReady(){ return typeof RACE_NAMES !== 'undefined' && typeof RESEARCHER_PORTRAITS !== 'undefined'; }

  function raceList() {
    if (techReady()) return Object.keys(RACE_NAMES).map(r => r.trim());
    return Object.keys(RACE_PREFIX);
  }
  function findRaceEntry(obj, race) {
    if (!obj) return null;
    const want = String(race).trim();
    for (const k in obj) if (k.trim() === want) return obj[k];
    return null;
  }
  function randomName(race, gender) {
    if (techReady()) {
      const e = findRaceEntry(RACE_NAMES, race);
      const list = e && e[gender];
      if (list && list.length) return String(list[Math.floor(Math.random()*list.length)]).trim();
    }
    return gender === 'male' ? 'Рыцарь' : 'Смотрительница';
  }
  function randomPortrait(race, gender, exclude) {
    let list = null;
    if (techReady()) {
      const e = findRaceEntry(RESEARCHER_PORTRAITS, race);
      list = e && e[gender];
    }
    if (!list || !list.length) {
      const p = RACE_PREFIX[String(race).trim()] || 'human';
      list = [1,2,3,4,5].map(i => `icons/portraits/${p}_${gender}_${i}.png`);
    }
    let pool = list.map(s => String(s).trim()).filter(p => p !== exclude);
    if (!pool.length) pool = list.map(s => String(s).trim());
    return pool[Math.floor(Math.random()*pool.length)] || '';
  }

  // === МИГРАЦИЯ ===
  function ensureStaff(persist) {
    const h = window.haremData; if (!h) return false;
    let changed = false;
    const s = h.staff;
    const isOld = !s || typeof s.guards === 'number' || typeof s.managers === 'number' || !Array.isArray(s.security);

    if (isOld) {
      const oldG = Math.min(SLOTS, s?.guards || 0);
      const oldM = Math.min(SLOTS, s?.managers || 0);
      h.staff = { security: [], affairs: [] };
      for (let i = 0; i < SLOTS; i++) {
        if (i < oldG) {
          const n = randomName('Люди', 'male');
          h.staff.security.push({
            id: 'staff_security_legacy_' + i, name: n, race: 'Люди', gender: 'male',
            icon: randomPortrait('Люди', 'male'), salary: DEFAULT_SALARY.security
          });
        } else h.staff.security.push(null);
        if (i < oldM) {
          const n = randomName('Люди', 'female');
          h.staff.affairs.push({
            id: 'staff_affairs_legacy_' + i, name: n, race: 'Люди', gender: 'female',
            icon: randomPortrait('Люди', 'female'), salary: DEFAULT_SALARY.affairs
          });
        } else h.staff.affairs.push(null);
      }
      changed = true;
    }

    for (const type of ['security','affairs']) {
      if (!Array.isArray(h.staff[type])) { h.staff[type] = new Array(SLOTS).fill(null); changed = true; }
      while (h.staff[type].length < SLOTS) { h.staff[type].push(null); changed = true; }
      h.staff[type].length = SLOTS;
      h.staff[type].forEach(p => {
        if (!p) return;
        if (typeof p.salary !== 'number' || p.salary > 900) { p.salary = DEFAULT_SALARY[type]; changed = true; }
        if (!p.gender) { p.gender = GENDER[type]; changed = true; }
        if (!p.race) { p.race = raceList()[0] || 'Люди'; changed = true; }
        if (!p.name) { p.name = randomName(p.race, p.gender); changed = true; }
        if (!p.icon) { p.icon = randomPortrait(p.race, p.gender); changed = true; }
        if (!p.id) { p.id = 'staff_' + type + '_' + Math.random().toString(36).slice(2,8); changed = true; }
      });
    }

    if (!h.ui) h.ui = {};
    if (h.ui.staffCollapsed === undefined) { h.ui.staffCollapsed = false; changed = true; }

    if (changed && persist !== false) save();
    return changed;
  }

  // === ЭКОНОМИКА — расширяем базовую getHaremUpkeep персоналом ===
  const baseGetHaremUpkeep = window.getHaremUpkeep;
  window.getHaremUpkeep = function () {
    let total = baseGetHaremUpkeep ? baseGetHaremUpkeep() : 0;
    const h = window.haremData;
    if (h && h.staff) {
      for (const type of ['security','affairs']) {
        for (const p of (h.staff[type] || [])) {
          if (p && typeof p.salary === 'number') total += p.salary;
        }
      }
    }
    return total;
  };
  window.getHaremTotalUpkeep = window.getHaremUpkeep;

  function staffCost(type) {
    ensureStaff(false);
    return (window.haremData.staff[type]||[]).reduce((s,p)=>s+(p?(p.salary||0):0),0);
  }

  // === РЕНДЕР ===
  function renderStaff() {
    const secBox = document.getElementById('staffSecuritySlots');
    const affBox = document.getElementById('staffAffairsSlots');
    if (!secBox || !affBox) return;
    ensureStaff(false);
    secBox.innerHTML = slotHtml('security');
    affBox.innerHTML = slotHtml('affairs');
    const sc = document.getElementById('staffSecurityCost'), ac = document.getElementById('staffAffairsCost');
    if (sc) sc.textContent = staffCost('security').toLocaleString() + ' эрис/ход';
    if (ac) ac.textContent = staffCost('affairs').toLocaleString() + ' эрис/ход';
    bindStaffBox(secBox); bindStaffBox(affBox);
    secBox.querySelectorAll('img[data-sicon]').forEach(bindIcon);
    affBox.querySelectorAll('img[data-sicon]').forEach(bindIcon);
    applyStaffUi();
  }
  function bindIcon(img){ img.addEventListener('error',()=>{ img.style.display='none'; const ph=img.nextElementSibling; if(ph) ph.style.display='flex'; }); }

  function slotHtml(type) {
    const arr = window.haremData.staff[type];
    let html = '';
    for (let i = 0; i < SLOTS; i++) {
      const p = arr[i];
      if (!p) { html += `<button class="staff-empty" data-hire="${type}" data-index="${i}">➕ Нанять ${type==='security'?'рыцаря':'смотрительницу'}</button>`; continue; }
      const g = p.gender === 'male' ? '♂' : '♀', gcls = p.gender === 'male' ? 'male' : 'female';
      const icon = p.icon
        ? `<img data-sicon src="${esc(p.icon)}" alt=""><div class="staff-icon-ph" style="display:none;">${type==='security'?'🛡️':'📜'}</div>`
        : `<div class="staff-icon-ph" style="display:flex;">${type==='security'?'🛡️':'📜'}</div>`;
      html += `<div class="staff-card">
        <div class="staff-icon">${icon}</div>
        <div class="staff-info">
          <div class="staff-name">${esc(p.name)} <span class="staff-gender ${gcls}">${g}</span></div>
          <div class="staff-race">${esc(p.race)} • ${LABEL[type]}</div>
        </div>
        <div class="staff-salary">💰 ${(p.salary||0).toLocaleString()}</div>
        <div class="staff-actions">
          <button data-edit="${type}" data-index="${i}" title="Настроить">✏️</button>
          <button data-fire="${type}" data-index="${i}" title="Уволить">✖</button>
        </div>
      </div>`;
    }
    return html;
  }

  function bindStaffBox(box) {
    if (box.__bound) return; box.__bound = true;
    box.addEventListener('click', e => {
      const hire = e.target.closest('[data-hire]');
      if (hire) { openStaffModal(hire.dataset.hire, +hire.dataset.index, null); return; }
      const edit = e.target.closest('[data-edit]');
      if (edit) { openStaffModal(edit.dataset.edit, +edit.dataset.index, window.haremData.staff[edit.dataset.edit][+edit.dataset.index]); return; }
      const fire = e.target.closest('[data-fire]');
      if (fire) {
        const t = fire.dataset.fire, i = +fire.dataset.index, p = window.haremData.staff[t][i];
        if (p && confirm(`Уволить ${p.name}?`)) { window.haremData.staff[t][i] = null; save(); renderStaff(); window.renderHaremSubsection && window.renderHaremSubsection(); }
      }
    });
  }

  function openStaffModal(type, index, person) {
    ensureStaff(false);
    const isEdit = !!person;
    const gender = GENDER[type];
    const races = raceList();
    let race = person ? String(person.race).trim() : (races[0] || 'Люди');
    let name = person ? person.name : randomName(race, gender);
    let portrait = person ? (person.icon || '') : randomPortrait(race, gender);

    const modal = document.createElement('div');
    modal.className = 'harem-modal-overlay';
    modal.innerHTML = `<div class="harem-modal-content" style="max-width:520px;">
      <button class="harem-modal-close" data-close>✖</button>
      <h2 style="color:#ffd966;font-family:'Cinzel',serif;">${isEdit?'✏️ Настройка':LABEL[type]}</h2>
      ${techReady() ? '' : '<div style="color:#ff9800;font-size:.8rem;margin:8px 0;">⚠️ technologies.js не подключён — резервные имена/портреты.</div>'}
      <div class="staff-portrait-block">
        <div class="staff-portrait-preview">
          <img id="stPortraitImg" src="${esc(portrait)}" alt="" ${portrait?'':'style="display:none;"'}>
          <div class="staff-portrait-ph" id="stPortraitPh" ${portrait?'style="display:none;"':''}>${type==='security'?'🛡️':'📜'}</div>
        </div>
        <button class="harem-btn" data-reroll-portrait type="button">🎲 Другой портрет</button>
      </div>
      <div class="staff-form">
        <div class="staff-form-row"><span>Пол</span><b class="staff-gender ${gender==='male'?'male':'female'}">${gender==='male'?'♂ Мужской (рыцари)':'♀ Женский (дворянки)'}</b></div>
        <div class="staff-form-row"><span>Раса</span><select id="stRace">${races.map(r=>`<option value="${esc(r)}" ${r===race?'selected':''}>${esc(r)}</option>`).join('')}</select></div>
        <div class="staff-form-row"><span>Имя</span><input type="text" id="stName" value="${esc(name)}"><button class="harem-btn" data-reroll-name type="button" title="Случайное имя">🎲</button></div>
        <div class="staff-form-row"><span>Жалование (эрис/ход)</span><input type="number" id="stSalary" min="0" step="50" value="${person?.salary ?? DEFAULT_SALARY[type]}"></div>
        <div class="staff-form-row"><span>Путь к портрету</span><input type="text" id="stIconCustom" value="${esc(portrait)}"></div>
      </div>
      <div style="display:flex;gap:10px;margin-top:16px;">
        <button class="harem-btn" data-ok style="flex:1;">${isEdit?'💾 Сохранить':'✅ Нанять'}</button>
        <button class="harem-btn" data-close style="flex:1;">Отмена</button>
      </div>
    </div>`;
    document.body.appendChild(modal);

    const img = modal.querySelector('#stPortraitImg');
    const ph = modal.querySelector('#stPortraitPh');
    const custom = modal.querySelector('#stIconCustom');
    const nameInput = modal.querySelector('#stName');
    const raceSelect = modal.querySelector('#stRace');

    function showPortrait(src) {
      portrait = src || '';
      custom.value = portrait;
      if (portrait) { img.src = portrait; img.style.display=''; ph.style.display='none'; }
      else { img.style.display='none'; ph.style.display='flex'; }
    }
    img.addEventListener('error', () => { img.style.display='none'; ph.style.display='flex'; });
    custom.addEventListener('input', () => showPortrait(custom.value.trim()));
    showPortrait(portrait);

    modal.addEventListener('click', e => {
      if (e.target === modal || e.target.closest('[data-close]')) { modal.remove(); return; }
      if (e.target.closest('[data-reroll-portrait]')) { showPortrait(randomPortrait(race, gender, portrait)); return; }
      if (e.target.closest('[data-reroll-name]')) { name = randomName(race, gender); nameInput.value = name; return; }
      if (e.target.closest('[data-ok]')) {
        const finalName = nameInput.value.trim();
        const salary = Math.max(0, parseInt(modal.querySelector('#stSalary').value) || DEFAULT_SALARY[type]);
        if (!finalName) { alert('Введите имя!'); return; }
        window.haremData.staff[type][index] = {
          id: person?.id || ('staff_' + type + '_' + Date.now()),
          name: finalName, race, gender,
          icon: portrait || randomPortrait(race, gender),
          salary
        };
        save(); renderStaff(); window.renderHaremSubsection && window.renderHaremSubsection();
        modal.remove();
      }
    });
    modal.addEventListener('change', e => {
      if (e.target === raceSelect) {
        race = raceSelect.value;
        name = randomName(race, gender); nameInput.value = name;
        showPortrait(randomPortrait(race, gender));
      }
    });
  }

  function applyStaffUi() {
    const c = document.getElementById('staffContainer'), ic = document.getElementById('staffToggleIcon');
    const collapsed = !!window.haremData?.ui?.staffCollapsed;
    if (c) c.style.display = collapsed ? 'none' : 'block';
    if (ic) ic.textContent = collapsed ? '▶' : '▼';
  }
  window.toggleStaffSection = function () {
    ensureStaff(false);
    window.haremData.ui.staffCollapsed = !window.haremData.ui.staffCollapsed;
    save(); applyStaffUi();
    if (!window.haremData.ui.staffCollapsed) renderStaff();
  };

  // === ПОДРАЗДЕЛ СОВЕТА (переопределяет базовую версию — добавляет персонал) ===
  window.renderHaremSubsection = function () {
    const box = document.getElementById('haremSubsectionContent');
    if (!box) return;
    const upBox = document.getElementById('haremUpkeepDisplay'), upEl = document.getElementById('haremTotalUpkeep');
    const h = window.haremData;
    if (!h || !h.members || !h.members.length) {
      box.innerHTML = '<div style="color:#8a7a5a;font-style:italic;text-align:center;padding:20px;">🌸 Гарем пуст. Перейдите на <a href="harem.html" style="color:#ffd966;">страницу гарема</a>.</div>';
      if (upBox) upBox.style.display = 'none';
      return;
    }
    ensureStaff(false);
    let html = '<div style="display:flex;flex-direction:column;gap:6px;">';
    for (const m of h.members) {
      const ic = m.status==='favorite'?'💖':m.status==='blessed_mother'?'👑':'🌸';
      const col = m.status==='favorite'?'#ff4d4d':m.status==='blessed_mother'?'#ffd966':'#d4c9b8';
      html += `<div style="display:flex;justify-content:space-between;gap:10px;background:rgba(0,0,0,0.3);border:1px solid rgba(212,175,55,0.2);border-left:3px solid ${col};border-radius:8px;padding:8px 12px;">
        <span style="color:#ffd966;font-weight:700;">${ic} ${esc(m.name)} <span style="color:#8a7a5a;font-weight:400;font-size:.75rem;">(${esc(m.race)})</span></span>
        <span style="color:#ffd966;">💰 ${window.getMemberUpkeep(m).toLocaleString()}/ход</span></div>`;
    }
    // Персонал
    let staffTotal = 0;
    for (const type of ['security','affairs']) {
      for (const p of (h.staff[type] || [])) {
        if (!p) continue;
        staffTotal += (p.salary || 0);
        const ic = type==='security'?'🛡️':'📜';
        html += `<div style="display:flex;justify-content:space-between;gap:10px;background:rgba(0,0,0,0.3);border:1px solid rgba(120,140,200,0.25);border-left:3px solid ${type==='security'?'#6ab0ff':'#ff8ab8'};border-radius:8px;padding:8px 12px;">
          <span style="color:#cfc294;font-weight:700;">${ic} ${esc(p.name)} <span style="color:#8a7a5a;font-weight:400;font-size:.75rem;">(${esc(p.race)}, ${p.gender==='male'?'♂':'♀'})</span></span>
          <span style="color:#ffd966;">💰 ${(p.salary||0).toLocaleString()}/ход</span></div>`;
      }
    }
    if (staffTotal === 0) {
      html += `<div style="text-align:center;color:#8a7a5a;font-size:.78rem;padding:4px;font-style:italic;">Персонал не нанят</div>`;
    }
    html += '</div>';
    box.innerHTML = html;
    if (upBox) upBox.style.display = 'block';
    if (upEl) upEl.textContent = window.getHaremUpkeep().toLocaleString() + ' эрсов/ход';
  };

  // === ХУКИ ===
  const baseRenderHarem = window.renderHarem;
  window.renderHarem = function () { if (baseRenderHarem) baseRenderHarem(); renderStaff(); };
  const baseExport = window.exportHaremToFile;
  window.exportHaremToFile = function () { ensureStaff(true); if (baseExport) baseExport(); };
  window.exportHaremData = window.exportHaremToFile;

  window.ensureHaremStaff = ensureStaff;
  window.renderHaremStaff = renderStaff;
  window.openStaffHireModal = (t,i)=>openStaffModal(t,i,null);
  window.openStaffEditModal = (t,i)=>openStaffModal(t,i,window.haremData.staff[t][i]);

  console.log('✅ harem-staff.js v2.0 — снижены зарплаты, миграция сохраняет персонал');
})();