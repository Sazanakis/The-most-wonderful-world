// ============================================================================
// МОДУЛЬ 12: turn.js (версия 4.1 – исправлен учёт торговли в казне)
// ============================================================================
// ===== загружено на гитхаб 05.10.26
// ========== 1. ОПРЕДЕЛЕНИЕ КЛЮЧА ХРАНИЛИЩА ==========
if (!window.storageKey) {
    window.storageKey = 'unified_province_manager'; // fallback
}

// ========== 2. ОБНОВЛЕНИЕ ОТОБРАЖЕНИЯ ВРЕМЕНИ ==========
function updateGlobalDateDisplay() {
    const dateStr = (typeof getCurrentDateString === 'function') ? getCurrentDateString() : "1 неделя мая, 1598 год";
    const elements = ['globalDateDisplay', 'dateDisplay', 'globalDate'];
    for (let id of elements) {
        const el = document.getElementById(id);
        if (el) el.innerText = dateStr;
    }
}

// ========== 3. РАСЧЁТ СОДЕРЖАНИЯ АРМИЙ (используется только для отчёта, списание идёт вручную) ==========
function payArmyUpkeep() {
    // Больше не используется для списания, оставлена для совместимости
    return true;
}

// ========== 4. ОБНОВЛЕНИЕ ЛОЯЛЬНОСТИ ВАССАЛОВ (заглушка) ==========
function updateVassalsLoyalty() {
    // Будет реализовано, когда появится Совет
}

// ========== 5. ГЛОБАЛЬНЫЙ ХОД ==========
// ========== 5. ГЛОБАЛЬНЫЙ ХОД ==========
function applyGlobalTurn() {
    // ----- ПРОВЕРКА: можно ли выполнять ход -----
    if (!canProceedTurn()) {
        addGlobalLog("❌ Ход заблокирован! Есть отряды, требующие пополнения.", 'general');
        const globalTurnBtn = document.getElementById('globalTurnBtn');
        if (globalTurnBtn) globalTurnBtn.disabled = true;
        return;
    }

    // ----- ПРОВЕРКА ДЕМОГРАФИИ -----
    if (typeof peopleState !== 'undefined' && peopleState.turnsSinceDemography >= 4) {
        addGlobalLog(`⚠️ Демография требует применения! Ход заблокирован. Примените демографию на вкладке "Провинция".`, 'general');
        if (typeof showDemographyRequiredModal === 'function') {
            showDemographyRequiredModal();
        }
        const globalTurnBtn = document.getElementById('globalTurnBtn');
        if (globalTurnBtn) globalTurnBtn.disabled = true;
        return;
    }

    addGlobalLog(`⏩ НАЧАЛО ХОДА: ${(typeof getCurrentDateString === 'function') ? getCurrentDateString() : ''}`, 'general');

    // 1. Сбор налогов со ВСЕХ провинций (с учётом коррупции)
    let totalTax = 0;
    let totalCorruptionLoss = 0;
    const corruption = (typeof peopleState !== 'undefined' && peopleState.corruption)
        ? (peopleState.corruption.currentPercent || 0)
        : 0;
    const allProvinceIds = Object.keys(provincesData);
    for (let pid of allProvinceIds) {
        const prov = provincesData[pid];
        if (!prov || !prov.races) continue;

        let provPop = 0;
        for (let race of prov.races) {
            provPop += (typeof getRaceTotal === 'function') ? getRaceTotal(race)
                : (race.adultMale + race.adultFemale + race.children + race.elders);
        }

        const poor = Math.floor(provPop * ((peopleState.settings.poorPercent || 10) / 100));
        const taxpayers = Math.max(0, provPop - poor);
        const grossTax = Math.floor(taxpayers * (peopleState.settings.taxRate || 1));
        const lostToCorruption = Math.floor(grossTax * (corruption / 100));
        const netTax = grossTax - lostToCorruption;

        prov.resources.ers = (prov.resources.ers || 0) + netTax;
        totalTax += netTax;
        totalCorruptionLoss += lostToCorruption;
    }

    // Пересчитываем общую казну после налогов
    if (typeof recalcTotalTreasury === 'function') {
        recalcTotalTreasury();
    } else {
        let totalErs = 0;
        for (let pid in provincesData) {
            totalErs += provincesData[pid].resources?.ers || 0;
        }
        window.factionTreasury = totalErs;
    }

    if (typeof peopleState !== 'undefined') {
        peopleState.turnsSinceDemography = (peopleState.turnsSinceDemography || 0) + 1;
    }
    if (totalCorruptionLoss > 0) {
        addGlobalLog(`💰 Собрано налогов: ${totalTax.toLocaleString()} эрсов (коррупция съела ${totalCorruptionLoss.toLocaleString()}).`, 'general');
    } else {
        addGlobalLog(`💰 Собрано налогов: ${totalTax.toLocaleString()} эрсов.`, 'general');
    }

    // === Доход от Купеческой гильдии (Менсен) ===
    // === Доход от Купеческой гильдии (Менсен) ===
    const council = factionCouncils ? factionCouncils[currentFaction] : null;
    if (council) {
        const guild = council.houses.find(h => h.isMerchantGuild === true);
        if (guild) {
            const loyalty = guild.loyaltyToRuler || 50;
            let guildIncome = 0;
            if (loyalty >= 50) {
                guildIncome = 5000 + (loyalty - 50) * 1000;
            } else {
                guildIncome = (loyalty - 50) * 1000;
            }
            // ✅ Добавляем в казну И в столицу,
            // чтобы recalcTotalTreasury (после торговли) не затёр доход
            window.factionTreasury += guildIncome;
            const guildCapital = Object.keys(provincesData).find(pid => provincesData[pid].isCapital)
                || Object.keys(provincesData)[0];
            if (guildCapital && provincesData[guildCapital]) {
                provincesData[guildCapital].resources.ers =
                    (provincesData[guildCapital].resources.ers || 0) + guildIncome;
            }
            addGlobalLog(`💰 Купеческая гильдия: ${guildIncome >= 0 ? '+' : ''}${guildIncome.toLocaleString()} эрсов (лояльность ${loyalty}%)`, 'general');
        }
    }

    // 2. Восстановление раненых
    if (typeof recoverWoundedUnits === 'function') {
        recoverWoundedUnits();
        const armyTab = document.getElementById('tab-army');
        if (armyTab && armyTab.classList.contains('active')) {
            if (typeof renderArmy === 'function') renderArmy();
            if (typeof refreshRecruitmentLimits === 'function') refreshRecruitmentLimits();
        }
    }

    // 3. Обработка торговых договоров + ПЕРЕСЧЁТ КАЗНЫ
    // 3. Обработка торговых договоров + ПЕРЕСЧЁТ КАЗНЫ
    if (typeof processTradeAgreements === 'function') {
        processTradeAgreements();
        // ✅ Пересчитываем казну после торговли: processTradeAgreements меняет провинции,
        // а factionTreasury обновляется только через recalc().
        // Гильдия уже в столице (патч №1), поэтому не теряется.
        if (typeof recalcTotalTreasury === 'function') {
            recalcTotalTreasury();
        }

        const tradeTab = document.getElementById('tab-trade');
        if (tradeTab && tradeTab.classList.contains('active')) {
            if (typeof refreshTradeUI === 'function') {
                refreshTradeUI();
            } else {
                if (typeof renderAgreements === 'function') renderAgreements();
                if (typeof renderTradeableResources === 'function') renderTradeableResources();
                if (typeof renderTradeSummary === 'function') renderTradeSummary();
            }
        }
    }

    // 3.5. Обработка оккупаций и аннексий
    if (typeof processOccupations === 'function') {
        processOccupations();
    }

    // 4. Завершение найма армии
    if (typeof processRecruitment === 'function') {
        processRecruitment();
    }

    if (typeof saveArmyData === 'function') {
        saveArmyData();
    }
    // 5. Содержание армий
    const armyUpkeep = (typeof calculateTotalUpkeep === 'function') ? calculateTotalUpkeep() : 0;
    if (armyUpkeep > 0) {
        if (typeof deductTreasury === 'function') {
            deductTreasury(armyUpkeep);
        } else {
            window.factionTreasury -= armyUpkeep;
        }
        addGlobalLog(`⚔️ Содержание армии: -${armyUpkeep.toLocaleString()} эрсов.`, 'general');
    }
    // 5.5. Содержание гарема
    if (typeof syncHaremFromStorage === 'function') syncHaremFromStorage();
    const haremUpkeep = (typeof getHaremUpkeep === 'function') ? getHaremUpkeep() : 0;
    if (haremUpkeep > 0) {
        if (typeof deductTreasury === 'function') deductTreasury(haremUpkeep);
        else window.factionTreasury -= haremUpkeep;
        addGlobalLog(`💋 Содержание гарема: -${haremUpkeep.toLocaleString()} эрсов.`, 'general');
    }
    // 6. Зарплаты исследователей
    let researcherSalaries = 0;
    if (typeof researchData !== 'undefined' && researchData.researchers) {
        for (let slot in researchData.researchers) {
            const r = researchData.researchers[slot];
            if (r) researcherSalaries += r.salary || 0;
        }
    }
    if (researcherSalaries > 0) {
        if (typeof deductTreasury === 'function') {
            deductTreasury(researcherSalaries);
        } else {
            window.factionTreasury -= researcherSalaries;
        }
        addGlobalLog(`👨🔬 Зарплаты исследователей: -${researcherSalaries.toLocaleString()} эрсов.`, 'general');
    }

    // 7. Чины Канцелярии (7% от чистого дохода после коррупции)
    // 7. Чины Канцелярии (7% от gross-дохода до коррупции)
    const weeklyIncome = (typeof getWeeklyIncome === 'function') ? getWeeklyIncome() : 0;
    const chancelleryCost = Math.floor(weeklyIncome * 0.07);
    if (chancelleryCost > 0) {
        if (typeof deductTreasury === 'function') {
            deductTreasury(chancelleryCost);
        } else {
            window.factionTreasury -= chancelleryCost;
        }
        addGlobalLog(`📜 Чины Канцелярии: -${chancelleryCost.toLocaleString()} эрсов.`, 'general');
    }

    // 8. Синхронизация провинций с актуальной (возможно отрицательной) казной
    const capitalId = Object.keys(provincesData).find(pid => provincesData[pid].isCapital)
        || Object.keys(provincesData)[0];
    for (let pid in provincesData) {
        provincesData[pid].resources.ers = 0;
    }
    if (capitalId && provincesData[capitalId]) {
        provincesData[capitalId].resources.ers = window.factionTreasury || 0;
    }

    // 9. Строительство
    if (typeof processConstruction === 'function') {
        processConstruction();
    }

    // 10. Исследования
    if (typeof processResearch === 'function') {
        processResearch();
    }

    // 11. Сбор ресурсов с построек
    if (typeof collectResources === 'function') {
        collectResources();
        // ✅ Пересчитываем казну, чтобы учесть доход от построек
        if (typeof recalcTotalTreasury === 'function') {
            recalcTotalTreasury();
        }
    }

    // 12. Лояльность вассалов (раз в месяц)
    if (typeof peopleState !== 'undefined' &&
        (peopleState.turnsSinceDemography === 0 || peopleState.turnsSinceDemography % 4 === 0)) {
        if (typeof updateVassalsLoyalty === 'function') {
            updateVassalsLoyalty();
        }
    }

    // 13. Продвижение времени
    if (typeof advanceWeek === 'function') {
        advanceWeek();
    } else if (typeof GameState !== 'undefined' && GameState.advanceTime) {
        GameState.advanceTime();
    }

    // =========================================================================
    // 13.5. СИНХРОНИЗАЦИЯ ВЛАДЕНИЙ С ОБЩИМ РЕЕСТРОМ
    // =========================================================================
    // После продвижения даты пересматриваем журнал владения:
    //   • Если за это время (в других фракциях / вкладках) поселения ушли — теряем их
    //   • Если что-то вернулось — получаем обратно
    //   • Обновляем оккупации из центрального реестра
    // =========================================================================
    if (typeof syncFactionOwnership === 'function') {
        try {
            const res = syncFactionOwnership();
            if (res && (res.lost.length || res.gained.length)) {
                console.log('📜 Синхронизация владений:', res);
            }
        } catch (e) {
            console.error('syncFactionOwnership error:', e);
        }
    } else {
        // Если реестра нет — работаем по-старому (не ломаем существующие сохранения)
        console.log('ℹ️ syncFactionOwnership недоступна — работаем в старом режиме');
    }

    // Обновляем боевой блок войны после синхронизации
    if (typeof renderWarPanel === 'function') {
        try { renderWarPanel(); } catch(e) { console.warn('renderWarPanel error:', e); }
    }

    // 13.6. Миграция аннексированных провинций (авто-фикс)
    if (typeof migrateAnnexedProvinces === 'function') {
        migrateAnnexedProvinces();
    }
    if (typeof recalcTotalTreasury === 'function') {
        recalcTotalTreasury();
    }

    // 14. Обновление интерфейса
    if (typeof updateTreasuryDisplay === 'function') updateTreasuryDisplay();
    if (typeof refreshPeopleUI === 'function') refreshPeopleUI();
    if (typeof refreshBuildingsUI === 'function') refreshBuildingsUI();
    if (typeof renderProvinceDashboard === 'function') renderProvinceDashboard();
    if (typeof renderProvinceCells === 'function') renderProvinceCells();
    if (typeof updateGlobalDateDisplay === 'function') updateGlobalDateDisplay();
    if (typeof refreshRecruitmentLimits === 'function') refreshRecruitmentLimits();
    if (typeof processHaremTurn === 'function') processHaremTurn();
    if (typeof renderHaremSubsection === 'function') renderHaremSubsection();
    // ================================
    // 15. Банкротство → дезертирство
    if (window.factionTreasury < 0) {
        if (typeof applyBankruptcyDesertion === 'function') {
            applyBankruptcyDesertion();
        }
        if (typeof showBankruptcyModal === 'function') showBankruptcyModal();
        addGlobalLog(`⚠️ Казна ушла в минус! Вы – банкрот!`, 'general');
    }

    // 16. Обработка коррупции и агента
    if (typeof processCorruptionTurn === 'function') processCorruptionTurn();

    // 17. ФИНАЛЬНОЕ сохранение — ПОСЛЕ всех изменений состояния
    saveAllData();

    // 18. Разблокируем кнопку хода
    const globalTurnBtn2 = document.getElementById('globalTurnBtn');
    if (globalTurnBtn2) globalTurnBtn2.disabled = false;

    addGlobalLog(`✅ ХОД ЗАВЕРШЁН: ${(typeof getCurrentDateString === 'function') ? getCurrentDateString() : ''}`, 'general');
}

function advanceWeek() {
    if (typeof peopleState !== 'undefined') {
        peopleState.currentWeek = (peopleState.currentWeek || 1) + 1;
        if (peopleState.currentWeek > 4) {
            peopleState.currentWeek = 1;
            peopleState.currentMonth = (peopleState.currentMonth || 5) + 1;
            if (peopleState.currentMonth > 12) {
                peopleState.currentMonth = 1;
                peopleState.currentYear = (peopleState.currentYear || 1598) + 1;
            }
        }
    } else {
        console.warn('peopleState не определён');
    }
}

// ========== 6. АВТОСОХРАНЕНИЕ ==========
function startAutoSave() {
    if (typeof autoSaveInterval !== 'undefined' && autoSaveInterval) clearInterval(autoSaveInterval);
    window.autoSaveInterval = setInterval(() => {
        saveAllData();
        console.log("💾 Автосохранение выполнено");
    }, 60000);
}

function stopAutoSave() {
    if (typeof autoSaveInterval !== 'undefined' && autoSaveInterval) {
        clearInterval(autoSaveInterval);
        window.autoSaveInterval = null;
    }
}

// ========== 7. ИНИЦИАЛИЗАЦИЯ ВРЕМЕНИ ==========
function syncTimeWithGameState() {
    if (typeof GameState !== 'undefined') {
        const gameTime = GameState.getTime();
        if (typeof peopleState !== 'undefined') {
            peopleState.currentWeek = gameTime.week;
            peopleState.currentMonth = gameTime.month;
            peopleState.currentYear = gameTime.year;
        }
        updateGlobalDateDisplay();
    }
}

// ========== 8. СОХРАНЕНИЕ ВСЕХ ДАННЫХ ==========
function saveAllData() {
    const data = {
        provincesData: (typeof provincesData !== 'undefined') ? provincesData : {},
        currentProvince: (typeof currentProvince !== 'undefined') ? currentProvince : null,
        peopleState: {
            settings: (typeof peopleState !== 'undefined' && peopleState.settings) ? peopleState.settings : { taxRate: 1, conscriptPercent: 25, womenInArmy: false, poorPercent: 10 },
            demography: (typeof peopleState !== 'undefined' && peopleState.demography) ? peopleState.demography : { birthRate: 2, deathRate: 1 },
            mobilization: (typeof peopleState !== 'undefined' && peopleState.mobilization) ? peopleState.mobilization : { bonusPercent: 0, used10: 0, used25: 0, used40: 0 },
            turnsSinceDemography: (typeof peopleState !== 'undefined') ? peopleState.turnsSinceDemography : 0,
            eventLog: (typeof peopleState !== 'undefined' && peopleState.eventLog) ? peopleState.eventLog : [],
            activeConstructionCount: (typeof peopleState !== 'undefined') ? peopleState.activeConstructionCount : 0,
            maxConstructionSlots: (typeof peopleState !== 'undefined') ? peopleState.maxConstructionSlots : 2,
            currentWeek: (typeof peopleState !== 'undefined') ? peopleState.currentWeek : 1,
            currentMonth: (typeof peopleState !== 'undefined') ? peopleState.currentMonth : 5,
            currentYear: (typeof peopleState !== 'undefined') ? peopleState.currentYear : 1598,
            corruption: (typeof peopleState !== 'undefined' && peopleState.corruption) ? peopleState.corruption : { currentPercent: 1, turnsSinceLastGrowth: 0, agent: null }
        },
        globalTradeAgreements: (typeof globalTradeAgreements !== 'undefined') ? globalTradeAgreements : [],
        wars: (typeof window.wars !== 'undefined') ? window.wars : [],
        warsAgainst: (typeof window.warsAgainst !== 'undefined') ? window.warsAgainst : [],
        occupations: (typeof window.occupations !== 'undefined') ? window.occupations : [],
        armies: (typeof window.armies !== 'undefined') ? window.armies : [],
        factionCouncils: (typeof factionCouncils !== 'undefined') ? factionCouncils : {},
        savedRoutes: (typeof savedRoutes !== 'undefined') ? savedRoutes : [],
        currentFaction: (typeof currentFaction !== 'undefined') ? currentFaction : null,
        currentCouncilFaction: (typeof currentCouncilFaction !== 'undefined') ? currentCouncilFaction : null,
        factionTreasury: (typeof window.factionTreasury !== 'undefined') ? window.factionTreasury : 0,
        researchData: (typeof researchData !== 'undefined') ? researchData : { researchers: { military: null, civil: null, unique: null }, techQueue: [], completedTechs: [] },
        
        // === ГАРЕМ: текущий из памяти, иначе — из кэша (не затираем!) ===
        haremData: (window.haremData && Array.isArray(window.haremData.members))
            ? window.haremData
            : (function () {
                try {
                    var prev = JSON.parse(localStorage.getItem(window.storageKey || 'unified_province_manager') || '{}');
                    return prev.haremData || null;
                } catch (e) { return null; }
            })()
    };
    const key = window.storageKey || 'unified_province_manager';
    localStorage.setItem(key, JSON.stringify(data));
    
    // Отправляем сигнал другим вкладкам (карте), что данные изменились
    localStorage.setItem('mapUpdateNeeded', Date.now().toString());
    
    console.log(`💾 Данные сохранены в ${key} (дата: ${data.peopleState.currentWeek} нед. ${data.peopleState.currentMonth} мес. ${data.peopleState.currentYear})`);
}

// ========== 9. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ==========
function recoverWoundedUnits() {
    for (let army of window.armies) {
        if (army.factionId !== currentFaction) continue;
        for (let unit of army.units) {
            if (unit.wounded && unit.wounded > 0) {
                const recovered = unit.wounded;
                unit.count += recovered;
                unit.wounded = 0;
                addGlobalLog(`❤️ Отряд "${unit.name}" восстановил ${recovered} раненых.`, 'army');
            }
        }
    }
}
// ============================================================
// ИНТЕГРАЦИЯ ГАРЕМА В «ДЕТАЛИ КАЗНЫ»
// ============================================================
(function() {
  // Ждём, пока оригинальная функция будет определена
  function wrapTreasuryBreakdown() {
    if (typeof window.showTreasuryBreakdown !== 'function') {
      setTimeout(wrapTreasuryBreakdown, 100);
      return;
    }
    if (window.__treasuryWrapped) return;
    window.__treasuryWrapped = true;

    const original = window.showTreasuryBreakdown;

    window.showTreasuryBreakdown = function() {
      // Вызываем оригинальную функцию
      const result = original.apply(this, arguments);

      // ✅ После неё — вставляем наш блок
      // Ищем модалку, которую создала оригинальная функция
      // (обычно это div с фиксированной позицией и заголовком «Детали казны»)
      setTimeout(() => {
        // Попытка найти модалку по нескольким признакам
        const candidates = document.querySelectorAll('div[style*="position:fixed"], div[style*="position: fixed"]');
        let treasuryModal = null;
        for (const el of candidates) {
          if (el.textContent.includes('Детали казны') || el.textContent.includes('Казна')) {
            treasuryModal = el;
            break;
          }
        }
        if (!treasuryModal) {
          // Не нашли — пробуем найти по кнопке закрытия
          const closeBtns = document.querySelectorAll('button');
          for (const btn of closeBtns) {
            if (btn.textContent.trim() === '✖' || btn.textContent.includes('Закрыть')) {
              treasuryModal = btn.closest('div');
              if (treasuryModal) break;
            }
          }
        }
        if (!treasuryModal) return;

        // Ищем контейнер с содержимым (внутри модалки)
        const content = treasuryModal.querySelector('div');
        if (!content) return;

        // Проверяем, что мы уже не вставили наш блок
        if (content.querySelector('#treasuryHaremBlock')) return;

        // Считаем расходы гарема
        let haremUpkeep = 0;
        let haremBreakdown = [];
        try {
          if (typeof getHaremUpkeep === 'function' && window.haremData) {
            haremUpkeep = getHaremUpkeep();
            // Разбивка по дамам
            if (window.haremData.members) {
              for (const m of window.haremData.members) {
                const up = (typeof getMemberUpkeep === 'function') ? getMemberUpkeep(m) : (m.upkeep || 0);
                haremBreakdown.push({ name: m.name, upkeep: up, type: 'damа' });
              }
            }
            // Разбивка по персоналу
            if (window.haremData.staff) {
              for (const type of ['security','affairs']) {
                for (const p of (window.haremData.staff[type] || [])) {
                  if (p) {
                    haremBreakdown.push({
                      name: p.name,
                      upkeep: p.salary || 0,
                      type: type === 'security' ? 'охрана' : 'дела'
                    });
                  }
                }
              }
            }
          }
        } catch(e) { console.warn('Ошибка расчёта гарема:', e); }

        if (haremUpkeep <= 0 && haremBreakdown.length === 0) return;

        // Создаём блок
        const block = document.createElement('div');
        block.id = 'treasuryHaremBlock';
        block.style.cssText = `
          margin-top: 15px; padding-top: 15px;
          border-top: 1px solid rgba(255, 77, 77, 0.4);
        `;
        block.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <h4 style="color:#ff6b9d; margin:0; font-family:'Cinzel',serif; font-size:1rem; letter-spacing:0.05em;">
              💋 Гарем Катерины
            </h4>
            <strong style="color:#ff6b6b; font-family:'Cinzel',serif; font-size:1.05rem;">
              −${haremUpkeep.toLocaleString()} эрс/ход
            </strong>
          </div>
          <div style="max-height:200px; overflow-y:auto; background:rgba(0,0,0,0.3); border-radius:6px; padding:8px; font-size:0.82rem;">
            ${haremBreakdown.map(item => `
              <div style="display:flex; justify-content:space-between; padding:4px 8px; border-bottom:1px dashed rgba(255,107,107,0.15);">
                <span style="color:#d4c9b8;">${item.name} <span style="color:#8a7a5a; font-size:0.75rem;">(${item.type})</span></span>
                <span style="color:#ffd966; font-weight:700;">${item.upkeep.toLocaleString()} эрс</span>
              </div>
            `).join('')}
          </div>
        `;

        // Вставляем блок в конец содержимого модалки
        content.appendChild(block);
      }, 50);

      return result;
    };

    console.log('✅ Детали казны: гарем интегрирован');
  }

  // Запускаем обёртку после загрузки страницы
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wrapTreasuryBreakdown);
  } else {
    setTimeout(wrapTreasuryBreakdown, 500);
  }
})();
function canProceedTurn() {
    return true;
}

// ========== 10. ЭКСПОРТ В ГЛОБАЛЬНУЮ ОБЛАСТЬ ==========
window.applyGlobalTurn = applyGlobalTurn;
window.saveAllData = saveAllData;
window.startAutoSave = startAutoSave;
window.stopAutoSave = stopAutoSave;
window.syncTimeWithGameState = syncTimeWithGameState;
window.payArmyUpkeep = payArmyUpkeep;
window.updateVassalsLoyalty = updateVassalsLoyalty;
window.updateGlobalDateDisplay = updateGlobalDateDisplay;

console.log("✅ turn.js загружен — версия 4.1 (исправлен учёт торговли в казне)");