// ============================================================================
// МОДУЛЬ 13: ui.js (версия 5.0 – полный экспорт/импорт с обновлением UI)
// ============================================================================
// загружено на гитхаб 06.12.2026
// ========== 1. НАСТРОЙКА ВКЛАДОК ==========
function setupTabs() {
    const tabs = document.querySelectorAll('.tab-button');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.getAttribute('data-tab');
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            const target = document.getElementById(`tab-${tabId}`);
            if (target) target.classList.add('active');
            
            if (tabId === 'council' && typeof renderCouncil === 'function') {
                renderCouncil();
            } else if (tabId === 'army' && typeof renderArmy === 'function') {
                renderArmy();
                if (typeof renderAvailableUnits === 'function') renderAvailableUnits();
            } else if (tabId === 'province') {
                if (typeof refreshPeopleUI === 'function') refreshPeopleUI();
                if (typeof refreshBuildingsUI === 'function') refreshBuildingsUI();
                if (typeof renderProvinceDashboard === 'function') renderProvinceDashboard();
            } else if (tabId === 'map') {
                if (typeof refreshMap === 'function') {
                    refreshMap();
                } else if (map && typeof map.invalidateSize === 'function') {
                    setTimeout(() => map.invalidateSize(), 100);
                }
                if (typeof redrawRoutes === 'function') redrawRoutes();
            }
        });
    });
}

// ========== 2. НАСТРОЙКА СВОРАЧИВАЕМЫХ ПАНЕЛЕЙ ==========
function setupCollapsibles() {
    const leftHeader = document.getElementById('leftHeader');
    const leftContent = document.getElementById('leftContent');
    if (leftHeader && leftContent) {
        let collapsed = false;
        leftHeader.addEventListener('click', () => {
            collapsed = !collapsed;
            leftContent.style.display = collapsed ? 'none' : 'flex';
            const arrow = leftHeader.querySelector('span:last-child');
            if (arrow) arrow.innerHTML = collapsed ? '▶' : '▼';
        });
    }
    
    const citiesHeader = document.getElementById('citiesHeader');
    const citiesContent = document.getElementById('citiesContent');
    if (citiesHeader && citiesContent) {
        let collapsed = false;
        citiesHeader.addEventListener('click', () => {
            collapsed = !collapsed;
            citiesContent.style.display = collapsed ? 'none' : 'flex';
            const arrow = citiesHeader.querySelector('span:last-child');
            if (arrow) arrow.innerHTML = collapsed ? '▶' : '▼';
        });
    }
    
    const routesHeader = document.getElementById('routesHeader');
    const routesContent = document.getElementById('routesContent');
    if (routesHeader && routesContent) {
        let collapsed = false;
        routesHeader.addEventListener('click', () => {
            collapsed = !collapsed;
            routesContent.style.display = collapsed ? 'none' : 'flex';
            const arrow = routesHeader.querySelector('span:last-child');
            if (arrow) arrow.innerHTML = collapsed ? '▶' : '▼';
        });
    }
}

// ========== 3. НАСТРОЙКА РЕЖИМОВ КАРТЫ ==========
function setupMapModes() {
    const rhetoricBtn = document.getElementById('modeRhetoricBtn');
    const holdingsBtn = document.getElementById('modeHoldingsBtn');
    const vassalsBtn = document.getElementById('modeVassalsBtn');
    const routesBtn = document.getElementById('modeRoutesBtn');
    
    const rhetoricPanel = document.getElementById('rhetoricPanel');
    const holdingsPanel = document.getElementById('holdingsPanel');
    const vassalsPanel = document.getElementById('vassalsPanel');
    const routesPanel = document.getElementById('routesPanel');
    
    function setActive(activeBtn) {
        [rhetoricBtn, holdingsBtn, vassalsBtn, routesBtn].forEach(btn => {
            if (btn) btn.classList.remove('active');
        });
        if (activeBtn) activeBtn.classList.add('active');
    }
    
    if (holdingsBtn) {
        holdingsBtn.addEventListener('click', () => {
            setActive(holdingsBtn);
            activeTab = 'holdings';
            if (routesPanel) routesPanel.style.display = 'none';
            if (rhetoricPanel) rhetoricPanel.style.display = 'none';
            if (vassalsPanel) vassalsPanel.style.display = 'none';
            if (holdingsPanel) holdingsPanel.style.display = 'flex';
            if (typeof buildHoldingsChecklist === 'function') buildHoldingsChecklist();
            if (typeof showHoldingsMask === 'function') showHoldingsMask('all');
            if (typeof clearTemp === 'function') clearTemp();
        });
    }
    
    if (vassalsBtn) {
        vassalsBtn.addEventListener('click', () => {
            setActive(vassalsBtn);
            activeTab = 'vassals';
            if (routesPanel) routesPanel.style.display = 'none';
            if (rhetoricPanel) rhetoricPanel.style.display = 'none';
            if (holdingsPanel) holdingsPanel.style.display = 'none';
            if (vassalsPanel) vassalsPanel.style.display = 'flex';
            if (typeof updateVassalChecklist === 'function') updateVassalChecklist();
            const selectedFaction = document.getElementById('vassalFactionSelect')?.value || 'clan_daketa';
            if (typeof showVassalsMask === 'function') showVassalsMask(selectedFaction, true, true);
            if (typeof clearTemp === 'function') clearTemp();
        });
    }
    
    if (rhetoricBtn) {
        rhetoricBtn.addEventListener('click', () => {
            setActive(rhetoricBtn);
            activeTab = 'rhetoric';
            if (routesPanel) routesPanel.style.display = 'none';
            if (holdingsPanel) holdingsPanel.style.display = 'none';
            if (vassalsPanel) vassalsPanel.style.display = 'none';
            if (rhetoricPanel) rhetoricPanel.style.display = 'flex';
            if (typeof buildRhetoricChecklist === 'function') buildRhetoricChecklist();
            if (typeof showRhetoricMasks === 'function') showRhetoricMasks('all');
            if (typeof clearTemp === 'function') clearTemp();
        });
    }
    
    if (routesBtn) {
        routesBtn.addEventListener('click', () => {
            setActive(routesBtn);
            activeTab = 'routes';
            if (rhetoricPanel) rhetoricPanel.style.display = 'none';
            if (holdingsPanel) holdingsPanel.style.display = 'none';
            if (vassalsPanel) vassalsPanel.style.display = 'none';
            if (routesPanel) routesPanel.style.display = 'flex';
            if (typeof clearMasks === 'function') clearMasks();
            if (typeof redrawRoutes === 'function') redrawRoutes();
            if (typeof clearTemp === 'function') clearTemp();
        });
    }
}

// ========== 4. НАСТРОЙКА ОБРАБОТЧИКОВ ==========
function bindGlobalEvents() {
    // Глобальная кнопка хода
    const globalTurnBtn = document.getElementById('globalTurnBtn');
    if (globalTurnBtn) {
        globalTurnBtn.addEventListener('click', () => {
            if (typeof applyGlobalTurn === 'function') applyGlobalTurn();
        });
    }
    
    // Обновление армий вассалов
    const updateVassalsArmiesBtn = document.getElementById('updateVassalsArmiesBtn');
    if (updateVassalsArmiesBtn) {
        updateVassalsArmiesBtn.addEventListener('click', () => {
            if (typeof updateAllVassalsArmies === 'function') {
                updateAllVassalsArmies();
                addGlobalLog("⚔️ Личные армии вассалов обновлены вручную", 'council');
                alert("✅ Личные армии вассалов обновлены!");
            } else {
                console.warn("updateAllVassalsArmies не определена");
                alert("❌ Функция обновления не найдена. Проверьте модуль 06_council.js");
            }
        });
    }
    
    // Экспорт/импорт всех данных (глобальные кнопки)
    const exportBtn = document.getElementById('globalExportBtn');
    const importBtn = document.getElementById('globalImportBtn');
    const importFile = document.getElementById('globalImportFile');
    const resetAllBtn = document.getElementById('globalResetBtn');
    if (exportBtn) exportBtn.addEventListener('click', () => { if (typeof exportAllData === 'function') exportAllData(); });
    if (importBtn) importBtn.addEventListener('click', () => importFile?.click());
    if (importFile) importFile.addEventListener('change', (e) => {
        if (e.target.files.length && typeof importAllData === 'function') {
            importAllData(e.target.files[0]);
        }
        e.target.value = '';
    });
    if (resetAllBtn) resetAllBtn.addEventListener('click', () => { if (typeof globalResetAll === 'function') globalResetAll(); });
    
    // Кнопки Совета
    const refreshCouncilBtn = document.getElementById('refreshCouncilBtn');
    if (refreshCouncilBtn) refreshCouncilBtn.addEventListener('click', () => { if (typeof renderCouncil === 'function') renderCouncil(); });
    const exportCouncilBtn = document.getElementById('exportCouncilBtn');
    const importCouncilBtn = document.getElementById('importCouncilBtn');
    const councilImportFile = document.getElementById('councilImportFile');
    if (exportCouncilBtn) exportCouncilBtn.addEventListener('click', () => { if (typeof exportCouncilData === 'function') exportCouncilData(); });
    if (importCouncilBtn) importCouncilBtn.addEventListener('click', () => councilImportFile?.click());
    if (councilImportFile) councilImportFile.addEventListener('change', (e) => {
        if (e.target.files.length && typeof importCouncilData === 'function') importCouncilData(e.target.files[0]);
        e.target.value = '';
    });
    const resetCouncilBtn = document.getElementById('resetCouncilBtn');
    if (resetCouncilBtn) resetCouncilBtn.addEventListener('click', () => { if (typeof resetCouncil === 'function') resetCouncil(); });
    
    // Переключение фракции
    const factionSelect = document.getElementById('globalFactionSelect');
    if (factionSelect) {
        factionSelect.addEventListener('change', (e) => {
            if (typeof switchFaction === 'function') switchFaction(e.target.value);
        });
    }
    
    // Кнопки Армии
    const newArmyBtn = document.getElementById('newArmyBtn');
    if (newArmyBtn) newArmyBtn.onclick = () => {
        if (typeof createNewArmy === 'function') createNewArmy();
        else alert("Функция createNewArmy не определена");
    };
    const clearAllArmiesBtn = document.getElementById('clearAllArmiesBtn');
    if (clearAllArmiesBtn) clearAllArmiesBtn.onclick = () => { if (typeof clearAllArmies === 'function') clearAllArmies(); };
    const resetArmyBtn = document.getElementById('resetArmyBtn');
    if (resetArmyBtn) resetArmyBtn.onclick = () => { if (typeof resetArmy === 'function') resetArmy(); };
    const loadExampleBtn = document.getElementById('loadExampleBtn');
    if (loadExampleBtn) loadExampleBtn.onclick = () => { if (typeof loadExampleArmy === 'function') loadExampleArmy(); };
    const exportArmiesBtn = document.getElementById('exportArmiesBtn');
    if (exportArmiesBtn) exportArmiesBtn.onclick = () => { if (typeof exportArmyData === 'function') exportArmyData(); };
    const importArmiesBtn = document.getElementById('importArmiesBtn');
    const armyImportFile = document.getElementById('armyImportFile');
    if (importArmiesBtn) importArmiesBtn.onclick = () => armyImportFile?.click();
    if (armyImportFile) armyImportFile.onchange = (e) => {
        if (e.target.files.length && typeof importArmyData === 'function') {
            importArmyData(e.target.files[0]);
            setTimeout(() => {
                if (typeof renderArmy === 'function') renderArmy();
                if (typeof renderAvailableUnits === 'function') renderAvailableUnits();
            }, 100);
        }
        e.target.value = '';
    };
    
    // Фильтры юнитов
    const filterType = document.getElementById('filterType');
    const filterTime = document.getElementById('filterTime');
    const filterRace = document.getElementById('filterRace');
    const filterSpecial = document.getElementById('filterSpecial');
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');
    if (filterType) filterType.addEventListener('change', () => { if (typeof renderAvailableUnits === 'function') renderAvailableUnits(); });
    if (filterTime) filterTime.addEventListener('change', () => { if (typeof renderAvailableUnits === 'function') renderAvailableUnits(); });
    if (filterRace) filterRace.addEventListener('change', () => { if (typeof renderAvailableUnits === 'function') renderAvailableUnits(); });
    if (filterSpecial) filterSpecial.addEventListener('change', () => { if (typeof renderAvailableUnits === 'function') renderAvailableUnits(); });
    if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', () => { if (typeof resetFilters === 'function') resetFilters(); if (typeof renderAvailableUnits === 'function') renderAvailableUnits(); });
    
    // Население и налоги
    const taxRate = document.getElementById('taxRate');
    const conscriptPercent = document.getElementById('conscriptPercent');
    const womenInArmyCheckbox = document.getElementById('womenInArmyCheckbox');
    const birthRate = document.getElementById('birthRate');
    const deathRate = document.getElementById('deathRate');
    const addRaceBtn = document.getElementById('addRaceBtn');
    const applyTurnBtn = document.getElementById('applyTurnBtn');
    const applyDemographyBtn = document.getElementById('applyDemographyBtn');
    const exchangeGoldBtn = document.getElementById('exchangeGoldBtn');
    const resetProvinceBtn = document.getElementById('resetProvinceBtn');
    const addSettlementBtn = document.getElementById('addSettlementBtn');
    const removeSettlementBtn = document.getElementById('removeSettlementBtn');
    const addAgreementBtn = document.getElementById('addAgreementBtn');
    
	if (taxRate) taxRate.addEventListener('input', (e) => {
		const val = parseFloat(e.target.value);
		if (!isNaN(val) && val >= 0 && typeof peopleState !== 'undefined') {
			peopleState.settings.taxRate = val;
			if (typeof saveAllData === 'function') saveAllData();
			if (typeof refreshPeopleUI === 'function') refreshPeopleUI();
			if (typeof renderProvinceDashboard === 'function') renderProvinceDashboard();
		}
	});
	if (conscriptPercent) conscriptPercent.addEventListener('input', (e) => {
		const val = parseFloat(e.target.value);
		if (!isNaN(val) && val >= 0 && val <= 100 && typeof peopleState !== 'undefined') {
			peopleState.settings.conscriptPercent = val;
			if (typeof saveAllData === 'function') saveAllData();
			if (typeof refreshPeopleUI === 'function') refreshPeopleUI();
			if (typeof refreshRecruitmentLimits === 'function') refreshRecruitmentLimits();
		}
	});
    if (womenInArmyCheckbox) womenInArmyCheckbox.addEventListener('change', (e) => { if (typeof peopleState !== 'undefined') peopleState.settings.womenInArmy = e.target.checked; if (typeof refreshPeopleUI === 'function') refreshPeopleUI(); });
    if (birthRate) birthRate.addEventListener('input', (e) => { if (typeof peopleState !== 'undefined') peopleState.demography.birthRate = parseFloat(e.target.value) || 0; });
    if (deathRate) deathRate.addEventListener('input', (e) => { if (typeof peopleState !== 'undefined') peopleState.demography.deathRate = parseFloat(e.target.value) || 0; });
    if (addRaceBtn) addRaceBtn.addEventListener('click', () => { if (typeof addRace === 'function') addRace(); });
    if (applyTurnBtn) applyTurnBtn.addEventListener('click', () => { if (typeof applyPeopleTurn === 'function') applyPeopleTurn(); });
    if (applyDemographyBtn) applyDemographyBtn.addEventListener('click', () => { if (typeof applyDemography === 'function') applyDemography(); });
    if (exchangeGoldBtn) exchangeGoldBtn.addEventListener('click', () => { if (typeof exchangeGold === 'function') exchangeGold(); });
    if (resetProvinceBtn) resetProvinceBtn.addEventListener('click', () => { if (typeof resetProvinceResources === 'function') resetProvinceResources(); });
    if (addSettlementBtn) addSettlementBtn.addEventListener('click', () => { if (typeof addSettlement === 'function') addSettlement(); });
    if (removeSettlementBtn) removeSettlementBtn.addEventListener('click', () => { if (typeof removeLastSettlement === 'function') removeLastSettlement(); });
    if (addAgreementBtn) addAgreementBtn.addEventListener('click', () => { if (typeof addTradeAgreement === 'function') addTradeAgreement(); });
    
    // Карта: маршруты и зоны
    const routeModeBtn = document.getElementById('routeModeBtn');
    const rulerModeBtn = document.getElementById('rulerModeBtn');
    const undoPointBtn = document.getElementById('undoPointBtn');
    const clearRouteBtn = document.getElementById('clearRouteBtn');
    const saveRouteBtn = document.getElementById('saveRouteBtn');
    const routeTypeSelect = document.getElementById('routeTypeSelect');
    const exportAllBtn = document.getElementById('exportAllBtn');
    const exportSelectedBtn = document.getElementById('exportSelectedBtn');
    const selectAllBtn = document.getElementById('selectAllBtn');
    const deselectAllBtn = document.getElementById('deselectAllBtn');
    const importFileRoutes = document.getElementById('importFile');
    const showCities = document.getElementById('showCities');
    const factionFilter = document.getElementById('factionFilter');
    
    if (routeModeBtn) routeModeBtn.addEventListener('click', () => { if (typeof setMode === 'function') setMode('route'); });
    if (rulerModeBtn) rulerModeBtn.addEventListener('click', () => { if (typeof setMode === 'function') setMode('ruler'); });
    if (undoPointBtn) undoPointBtn.addEventListener('click', () => { if (typeof undoLastPoint === 'function') undoLastPoint(); });
    if (clearRouteBtn) clearRouteBtn.addEventListener('click', () => { if (typeof clearTemp === 'function') clearTemp(); });
    if (saveRouteBtn) saveRouteBtn.addEventListener('click', () => { if (typeof saveCurrentRoute === 'function') saveCurrentRoute(); });
    if (routeTypeSelect) routeTypeSelect.addEventListener('change', (e) => { currentRouteType = e.target.value; if (activeTab === 'ruler' && typeof updateRouteInfo === 'function') updateRouteInfo(); });
    if (exportAllBtn) exportAllBtn.addEventListener('click', () => { if (typeof exportAllRoutes === 'function') exportAllRoutes(); });
    if (exportSelectedBtn) exportSelectedBtn.addEventListener('click', () => { if (typeof exportSelectedRoutes === 'function') exportSelectedRoutes(); });
    if (selectAllBtn) selectAllBtn.addEventListener('click', () => { if (typeof selectAllVisible === 'function') selectAllVisible(); });
    if (deselectAllBtn) deselectAllBtn.addEventListener('click', () => { if (typeof deselectAllVisible === 'function') deselectAllVisible(); });
    if (importFileRoutes) importFileRoutes.addEventListener('change', (e) => {
        if (e.target.files.length && typeof importRoutes === 'function') importRoutes(e.target.files[0]);
        e.target.value = '';
    });
    if (showCities) showCities.addEventListener('change', (e) => { showCitiesFlag = e.target.checked; if (typeof updateCitiesVisibility === 'function') updateCitiesVisibility(); });
    if (factionFilter) factionFilter.addEventListener('change', (e) => { currentFactionFilter = e.target.value; if (typeof addCityMarkers === 'function') addCityMarkers(); });
    
    // Полноэкранный режим карты
    const fullscreenBtn = document.getElementById('fullscreenMapBtn');
    const mapContainer = document.querySelector('.map-container');
    if (fullscreenBtn && mapContainer) {
        fullscreenBtn.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                mapContainer.requestFullscreen().catch(err => console.error(err));
                fullscreenBtn.textContent = '🗗 Восстановить';
                fullscreenBtn.style.background = '#b8860b';
            } else {
                document.exitFullscreen();
                fullscreenBtn.textContent = '⛶ Во весь экран';
                fullscreenBtn.style.background = '#3a5a2a';
            }
        });
        document.addEventListener('fullscreenchange', () => {
            if (!document.fullscreenElement) {
                fullscreenBtn.textContent = '⛶ Во весь экран';
                fullscreenBtn.style.background = '#3a5a2a';
            } else {
                fullscreenBtn.textContent = '🗗 Восстановить';
                fullscreenBtn.style.background = '#b8860b';
                setTimeout(() => { if (map && typeof map.invalidateSize === 'function') map.invalidateSize(); }, 100);
            }
        });
    }
    
    // Предустановки типов дорог
    const routePresets = document.querySelectorAll('.route-preset');
    if (routePresets.length) {
        routePresets.forEach(btn => {
            btn.addEventListener('click', () => {
                const newType = btn.getAttribute('data-type');
                currentRouteType = newType;
                routePresets.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const routeTypeSelect = document.getElementById('routeTypeSelect');
                if (routeTypeSelect) routeTypeSelect.value = newType;
                addGlobalLog(`🎯 Тип дороги по умолчанию: ${newType}`, 'map');
            });
        });
        const defaultBtn = document.querySelector('.route-preset[data-type="land"]');
        if (defaultBtn) defaultBtn.classList.add('active');
    }
    
    // Модальное окно вассала
    const closeVassalModalBtn = document.getElementById('closeVassalModalBtn');
    if (closeVassalModalBtn) closeVassalModalBtn.addEventListener('click', () => { const modal = document.getElementById('vassalModal'); if (modal) modal.style.display = 'none'; });
    window.addEventListener('click', (e) => { const modal = document.getElementById('vassalModal'); if (e.target === modal && modal) modal.style.display = 'none'; });
    
    // Ручное управление казной
    const applyTreasuryChangeBtn = document.getElementById('applyTreasuryChangeBtn');
    if (applyTreasuryChangeBtn) {
        applyTreasuryChangeBtn.addEventListener('click', () => {
            if (typeof applyTreasuryChange === 'function') applyTreasuryChange();
        });
    }
    const resetTreasuryBtn = document.getElementById('resetTreasuryBtn');
    if (resetTreasuryBtn) {
        resetTreasuryBtn.addEventListener('click', () => {
            if (typeof resetTreasury === 'function') resetTreasury();
        });
    }

    // Ручная установка даты
    const setDateBtn = document.getElementById('setDateBtn');
    if (setDateBtn) {
        setDateBtn.addEventListener('click', () => {
            const week = parseInt(document.getElementById('manualWeek').value);
            const month = parseInt(document.getElementById('manualMonth').value);
            const year = parseInt(document.getElementById('manualYear').value);
            if (isNaN(week) || isNaN(month) || isNaN(year)) {
                addGlobalLog('❌ Некорректная дата.', 'general');
                return;
            }
            if (typeof GameState !== 'undefined') {
                GameState.time = { week, month, year };
                GameState.save();
            }
            if (typeof peopleState !== 'undefined') {
                peopleState.currentWeek = week;
                peopleState.currentMonth = month;
                peopleState.currentYear = year;
            }
            updateGlobalDateDisplay();
            addGlobalLog(`📅 Дата вручную установлена: ${week} неделя ${MONTH_NAMES[month-1]}, ${year}`, 'general');
            saveAllData();
        });
    }

    // Ручное управление ресурсами
    const setResourcesBtn = document.getElementById('setResourcesBtn');
    if (setResourcesBtn) {
        setResourcesBtn.addEventListener('click', () => {
            if (typeof setManualResources === 'function') setManualResources();
        });
    }
}

// ========== 5. ПОЛНЫЙ ЭКСПОРТ ВСЕХ ДАННЫХ ==========
function exportAllData() {
    // === ГАРЕМ: берём из памяти, если есть; иначе — из localStorage (на случай, если мы на странице фракции) ===
    const haremForSave = (function () {
        if (window.haremData && Array.isArray(window.haremData.members)) {
            return window.haremData;
        }
        try {
            const prev = JSON.parse(localStorage.getItem(window.storageKey || 'unified_province_manager') || '{}');
            return prev.haremData || null;
        } catch (e) {
            return null;
        }
    })();

    // === ОБЩИЕ РЕЕСТРЫ МИРА (не привязаны к одной фракции) ===
    const worldOwnershipLog = (function () {
        try { return JSON.parse(localStorage.getItem('world_ownership_log') || '[]'); }
        catch (e) { return []; }
    })();
    const worldWarsLog = (function () {
        try { return JSON.parse(localStorage.getItem('world_wars_log') || '[]'); }
        catch (e) { return []; }
    })();
    const worldOccupations = (function () {
        try { return JSON.parse(localStorage.getItem('world_occupations') || '[]'); }
        catch (e) { return []; }
    })();

    const allData = {
        version: "3.1",
        exportDate: new Date().toISOString(),

        // === ВРЕМЯ ===
        gameTime: {
            week: (typeof peopleState !== 'undefined') ? peopleState.currentWeek : 1,
            month: (typeof peopleState !== 'undefined') ? peopleState.currentMonth : 5,
            year: (typeof peopleState !== 'undefined') ? peopleState.currentYear : 1598
        },

        // === ФРАКЦИЯ ===
        currentFaction: (typeof currentFaction !== 'undefined') ? currentFaction : null,
        currentCouncilFaction: (typeof currentCouncilFaction !== 'undefined') ? currentCouncilFaction : "clan_daketa",
        currentProvince: (typeof currentProvince !== 'undefined') ? currentProvince : "orochima",
        factionTreasury: window.factionTreasury || 0,

        // === ПРОВИНЦИИ И НАСЕЛЕНИЕ ===
        provincesData: (typeof provincesData !== 'undefined') ? provincesData : {},
        peopleState: (typeof peopleState !== 'undefined') ? peopleState : {},

        // === АРМИЯ И СОВЕТ ===
        armies: (typeof armies !== 'undefined') ? armies : [],
        factionCouncils: (typeof factionCouncils !== 'undefined') ? factionCouncils : {},

        // === ТОРГОВЛЯ И МАРШРУТЫ ===
        globalTradeAgreements: (typeof globalTradeAgreements !== 'undefined') ? globalTradeAgreements : [],
        savedRoutes: (typeof savedRoutes !== 'undefined') ? savedRoutes : [],

        // === ТЕХНОЛОГИИ ===
        researchData: (typeof researchData !== 'undefined')
            ? researchData
            : { researchers: { military: null, civil: null, unique: null }, techQueue: [], completedTechs: [] },

        // === ВОЙНЫ И ОККУПАЦИИ (локальные копии фракции) ===
        wars: (typeof window.wars !== 'undefined') ? window.wars : [],
        warsAgainst: (typeof window.warsAgainst !== 'undefined') ? window.warsAgainst : [],
        occupations: (typeof window.occupations !== 'undefined') ? window.occupations : [],

        // === ГАРЕМ ===
        haremData: haremForSave,

        // === ОБЩИЕ РЕЕСТРЫ МИРА (опционально) ===
        worldOwnershipLog: worldOwnershipLog,
        worldWarsLog: worldWarsLog,
        worldOccupations: worldOccupations
    };

    const jsonStr = JSON.stringify(allData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `full_save_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(a.href);

    // Подсчёт для лога
    const haremCount = haremForSave && Array.isArray(haremForSave.members) ? haremForSave.members.length : 0;
    const warsCount = (allData.wars.length + allData.warsAgainst.length);
    const occCount = allData.occupations.length;

    addGlobalLog(
        `💾 Полное сохранение игры выполнено. ` +
        `Войн: ${warsCount}, оккупаций: ${occCount}, дам в гареме: ${haremCount}, ` +
        `записей в реестре владений: ${worldOwnershipLog.length}, ` +
        `записей в журнале войн: ${worldWarsLog.length}, ` +
        `глобальных оккупаций: ${worldOccupations.length}.`,
        'general'
    );
}
function adaptOldSave(data) {
    console.log('🔄 Адаптация старого сохранения...');

    // 1. Проверяем наличие researchData
    if (!data.researchData) {
        data.researchData = {
            researchers: { military: null, civil: null, unique: null },
            techQueue: [],
            completedTechs: [],
            pausedTechs: {}
        };
        console.log('   ✅ Добавлен researchData');
    }

    // 2. Гарантируем, что TECH_DB существует и содержит все технологии
    if (typeof window.TECH_DB === 'undefined' || Object.keys(window.TECH_DB).length === 0) {
        window.TECH_DB = {
            "military_drills": { id: "military_drills", name: "Военные учения", category: "military", points: 80, effects: { conscriptionBonus: 5 } },
            "improved_armor": { id: "improved_armor", name: "Улучшенные доспехи", category: "military", points: 120, effects: { infantryDefenseBonus: 1 } },
            "fortifications": { id: "fortifications", name: "Фортификации", category: "military", points: 100, effects: { buildingStoneDiscount: 0.2 } },
            "crop_rotation": { id: "crop_rotation", name: "Севооборот", category: "civil", points: 70, effects: { taxBonus: 5 } },
            "trade_guilds": { id: "trade_guilds", name: "Купеческие гильдии", category: "civil", points: 90, effects: { tradeBonus: 10 } },
            "advanced_metallurgy": { id: "advanced_metallurgy", name: "Передовая металлургия", category: "civil", points: 110, effects: { ironProductionBonus: 0.2 } },
            "path_of_warrior": { id: "path_of_warrior", name: "Путь воина", category: "unique", points: 150, effects: { globalMoraleBonus: 2 } },
            "vogel_statue": { id: "vogel_statue", name: "Реставрация Статуи Варситэи", category: "unique", faction: "county_vogelmark", points: 200, effects: { taxBonus: 5, hireDiscountByUnit: { "Боевые монахини Варситэи": 10 } } },
            "vogel_siege_cell": { id: "vogel_siege_cell", name: "Фогельмаркская десантная клеть", category: "military", points: 60, effects: {} },
            "dionia_cavalry_school": { id: "dionia_cavalry_school", name: "Кавалерийский отбор", category: "unique", faction: "county_dionia", points: 90, effects: { blackGuardLimitIncrease: 1 } },
            "meyan_fortification": { id: "meyan_fortification", name: "Укрепление города Мейана", category: "military", faction: "county_meyan", points: 90, effects: { garrisonDefenseBonus: 2 }, exportable: false, _startCost: { stone: 100, iron: 20, ers: 25000 } }
        };
        console.log('   ✅ Создан базовый TECH_DB');
    }

    // 3. Синхронизируем techQueue и completedTechs: добавляем заглушки для отсутствующих технологий
    const allTechIds = new Set();
    if (data.researchData.techQueue) {
        for (let item of data.researchData.techQueue) {
            allTechIds.add(item.techId);
        }
    }
    if (data.researchData.completedTechs) {
        for (let id of data.researchData.completedTechs) {
            allTechIds.add(id);
        }
    }

    for (let techId of allTechIds) {
        if (!window.TECH_DB[techId]) {
            window.TECH_DB[techId] = {
                id: techId,
                name: techId.replace(/_/g, ' '),
                category: 'unique',
                description: 'Автоматически созданная заглушка для старого сохранения',
                points: 100,
                effects: {}
            };
            console.warn(`   ⚠️ Добавлена заглушка для технологии ${techId}`);
        }
    }

    // 4. Очищаем очереди от невалидных (на случай, если заглушки не помогли)
    if (data.researchData.techQueue) {
        data.researchData.techQueue = data.researchData.techQueue.filter(q => window.TECH_DB && window.TECH_DB[q.techId]);
    }
    if (data.researchData.completedTechs) {
        data.researchData.completedTechs = data.researchData.completedTechs.filter(id => window.TECH_DB && window.TECH_DB[id]);
    }

    // 5. Если есть армии, проверяем, что у них есть поле factionId
    if (data.armies) {
        for (let army of data.armies) {
            if (!army.factionId) {
                army.factionId = data.currentFaction || 'county_meyan';
            }
            if (!army.recruitmentQueue) army.recruitmentQueue = [];
            if (!army.units) army.units = [];
            if (!army.garrison) army.garrison = null;
        }
        console.log(`   ✅ Обработано ${data.armies.length} армий`);
    }

    // 6. Проверяем провинции
    if (data.provincesData) {
        for (let pid in data.provincesData) {
            const prov = data.provincesData[pid];
            if (!prov.settlements) prov.settlements = [];
            if (!prov.resources) prov.resources = { wood: 500, stone: 300, iron: 200, gold: 10, ers: 20000 };
            if (!prov.races) prov.races = [];
            if (!prov.capturedSettlements) prov.capturedSettlements = [];
        }
        console.log('   ✅ Провинции адаптированы');
    }

    // 7. Дополнительная защита: если в researchData нет исследователей, создаём
    if (data.researchData) {
        if (!data.researchData.researchers) {
            data.researchData.researchers = { military: null, civil: null, unique: null };
        }
        if (!data.researchData.pausedTechs) {
            data.researchData.pausedTechs = {};
        }
    }

    console.log('✅ Адаптация завершена');
    return data;
}
// ========== 6. ПОЛНЫЙ ИМПОРТ ВСЕХ ДАННЫХ ==========
function importAllData(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            console.log('📂 Загружен файл сохранения:', data);

            // === АДАПТАЦИЯ СТАРОГО СОХРАНЕНИЯ ===
            const adaptedData = adaptOldSave(data);
            console.log('🔄 Данные адаптированы:', adaptedData);

            // === ВОССТАНОВЛЕНИЕ ГЛОБАЛЬНЫХ ПЕРЕМЕННЫХ ФРАКЦИИ ===
            if (adaptedData.factionTreasury !== undefined) window.factionTreasury = adaptedData.factionTreasury;
            if (adaptedData.armies) window.armies = adaptedData.armies;
            if (adaptedData.provincesData) window.provincesData = adaptedData.provincesData;
            if (adaptedData.currentProvince) window.currentProvince = adaptedData.currentProvince;
            if (adaptedData.peopleState) window.peopleState = adaptedData.peopleState;
            if (adaptedData.globalTradeAgreements) window.globalTradeAgreements = adaptedData.globalTradeAgreements;
            if (adaptedData.savedRoutes) window.savedRoutes = adaptedData.savedRoutes;
            if (adaptedData.researchData) window.researchData = adaptedData.researchData;
            if (adaptedData.currentCouncilFaction) window.currentCouncilFaction = adaptedData.currentCouncilFaction;
            if (adaptedData.currentFaction) window.currentFaction = adaptedData.currentFaction;

            // === ВОССТАНОВЛЕНИЕ ВОЙН И ОККУПАЦИЙ (локальные копии фракции) ===
            if (Array.isArray(adaptedData.wars)) window.wars = adaptedData.wars;
            if (Array.isArray(adaptedData.warsAgainst)) window.warsAgainst = adaptedData.warsAgainst;
            if (Array.isArray(adaptedData.occupations)) window.occupations = adaptedData.occupations;

            // === ВОССТАНОВЛЕНИЕ ГАРЕМА ===
            if (adaptedData.haremData && Array.isArray(adaptedData.haremData.members)) {
                window.haremData = adaptedData.haremData;
                if (typeof migrateHaremData === 'function') migrateHaremData();
                if (typeof saveHarem === 'function') saveHarem();
                if (typeof renderHarem === 'function') renderHarem();
                if (typeof renderSchedule === 'function') renderSchedule();
                if (typeof renderHaremSubsection === 'function') renderHaremSubsection();
            }

            // === ВОССТАНОВЛЕНИЕ ОБЩИХ РЕЕСТРОВ МИРА ===
            // Внимание: эти ключи общие для всех фракций в браузере.
            // Если импортируете сохранение из другого браузера/устройства —
            // они перезапишут текущее состояние мира.
            if (Array.isArray(adaptedData.worldOwnershipLog) && adaptedData.worldOwnershipLog.length > 0) {
                localStorage.setItem('world_ownership_log', JSON.stringify(adaptedData.worldOwnershipLog));
                // Сбрасываем версию схемы, чтобы авто-миграция не удалила только что импортированный журнал
                localStorage.removeItem('world_registry_schema_version');
                console.log(`   🌍 Импортировано записей в журнал владений: ${adaptedData.worldOwnershipLog.length}`);
            }
            if (Array.isArray(adaptedData.worldWarsLog) && adaptedData.worldWarsLog.length > 0) {
                localStorage.setItem('world_wars_log', JSON.stringify(adaptedData.worldWarsLog));
                console.log(`   ⚔️ Импортировано записей в журнал войн: ${adaptedData.worldWarsLog.length}`);
            }
            if (Array.isArray(adaptedData.worldOccupations) && adaptedData.worldOccupations.length > 0) {
                localStorage.setItem('world_occupations', JSON.stringify(adaptedData.worldOccupations));
                console.log(`   🏴 Импортировано глобальных оккупаций: ${adaptedData.worldOccupations.length}`);
            }

            // === ВОССТАНОВЛЕНИЕ СОВЕТОВ (с преобразованием в экземпляры классов) ===
            if (adaptedData.factionCouncils && typeof FactionCouncil !== 'undefined') {
                window.factionCouncils = window.factionCouncils || {};
                for (let fid in adaptedData.factionCouncils) {
                    const councilData = adaptedData.factionCouncils[fid];
                    if (!(councilData instanceof FactionCouncil)) {
                        const council = new FactionCouncil(councilData.factionId, councilData.rulerName);
                        Object.assign(council, councilData);
                        council.houses = (councilData.houses || []).map(hData => {
                            const house = new InfluentialHouse(
                                hData.id, hData.name, hData.vassalType,
                                hData.politicalFaction, hData.leaderName, hData.loyaltyToRuler
                            );
                            Object.assign(house, hData);
                            return house;
                        });
                        window.factionCouncils[fid] = council;
                    } else {
                        window.factionCouncils[fid] = councilData;
                    }
                }
            } else if (adaptedData.factionCouncils) {
                window.factionCouncils = adaptedData.factionCouncils;
            }

            // === ВОССТАНОВЛЕНИЕ ИГРОВОЙ ДАТЫ ===
            if (adaptedData.gameTime && typeof peopleState !== 'undefined') {
                peopleState.currentWeek = adaptedData.gameTime.week || 1;
                peopleState.currentMonth = adaptedData.gameTime.month || 5;
                peopleState.currentYear = adaptedData.gameTime.year || 1598;
            }

            // === СОХРАНЕНИЕ В LOCALSTORAGE ===
            if (typeof saveAllData === 'function') saveAllData();

            // === ПРИНУДИТЕЛЬНОЕ ОБНОВЛЕНИЕ ВСЕХ ИНТЕРФЕЙСОВ ===
            if (typeof refreshPeopleUI === 'function') refreshPeopleUI();
            if (typeof syncSettingsToInputs === 'function') syncSettingsToInputs();
            if (typeof refreshBuildingsUI === 'function') refreshBuildingsUI();
            if (typeof renderProvinceDashboard === 'function') renderProvinceDashboard();
            if (typeof renderArmy === 'function') renderArmy();
            if (typeof renderAvailableUnits === 'function') renderAvailableUnits();

            // Инициализация технологий после адаптации
            if (typeof initTechData === 'function') {
                console.log('🔧 Вызов initTechData после адаптации...');
                initTechData();
            }

            if (typeof initTradeData === 'function') initTradeData();
            if (typeof renderCouncil === 'function') renderCouncil();
            if (typeof renderCapturedSettlements === 'function') renderCapturedSettlements();
            if (typeof updateGlobalDateDisplay === 'function') updateGlobalDateDisplay();
            if (typeof refreshRecruitmentLimits === 'function') refreshRecruitmentLimits();
            if (typeof saveRoutes === 'function') saveRoutes();
            if (typeof renderRoutes === 'function') renderRoutes();
            if (typeof redrawRoutes === 'function') redrawRoutes();

            // === ЛОГ ===
            const warsCount = ((window.wars || []).length + (window.warsAgainst || []).length);
            const occCount = (window.occupations || []).length;
            const haremCount = (window.haremData && Array.isArray(window.haremData.members)) ? window.haremData.members.length : 0;

            addGlobalLog(
                `📂 Игра полностью загружена из файла. ` +
                `Войн: ${warsCount}, оккупаций: ${occCount}, дам в гареме: ${haremCount}.`,
                'general'
            );
            alert("✅ Игра загружена! Все данные восстановлены.");
        } catch(err) {
            console.error("Ошибка импорта:", err);
            alert("❌ Ошибка импорта: " + err.message);
        }
    };
    reader.readAsText(file);
}

// ========== 7. ГЛОБАЛЬНЫЙ СБРОС ==========
function globalResetAll() {
    if (confirm("ПОЛНЫЙ СБРОС ВСЕХ ДАННЫХ? Это действие необратимо.")) {
        localStorage.clear();
        location.reload();
    }
}

// ========== 8. СКРЫТИЕ ЗАГРУЗОЧНОГО ЭКРАНА ==========
function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
        loadingScreen.classList.add('hidden');
        setTimeout(() => { if (loadingScreen.parentNode) loadingScreen.remove(); }, 500);
    }
}

// ========== 9. ДАШБОРД ПРОВИНЦИЙ ==========
function renderProvinceDashboard() {
    const container = document.getElementById('provinceDashboard');
    if (!container) return;

    const totalPop = (typeof getTotalPopulation === 'function') ? getTotalPopulation() : 0;
    const weeklyIncome = (typeof getWeeklyIncome === 'function') ? getWeeklyIncome() : 0;
    const upkeep = (typeof calculateTotalUpkeep === 'function') ? calculateTotalUpkeep() : 0;
    const treasury = (typeof getCurrentTreasury === 'function') ? getCurrentTreasury() : 0;
    const provinces = (typeof getCurrentFactionProvinces === 'function') ? getCurrentFactionProvinces() : [];
    const provinceCount = provinces.length;
    const totalRes = (typeof getTotalResources === 'function') ? getTotalResources() : { wood:0, stone:0, iron:0, gold:0, ers:0 };

    const constructionCount = peopleState.activeConstructionCount || 0;
    const maxConstruction = peopleState.maxConstructionSlots || 2;
    const constructionInfo = `🏗️ Строек: ${constructionCount} / ${maxConstruction}`;

    let buildingBirthBonus = 0;
    let hasPantheon = false;
    let hasSanctuary = false;

    for (let pid of provinces) {
        const data = provincesData[pid];
        if (!data) continue;
        for (let s of data.settlements) {
            for (let b of s.buildings) {
                if (!b.completed) continue;
                if (b.special === "pantheon") hasPantheon = true;
                if (b.special === "sanctuaryTeama") hasSanctuary = true;
            }
        }
    }

    if (hasPantheon) {
        buildingBirthBonus = 15;
    } else if (hasSanctuary) {
        buildingBirthBonus = 5;
    }

    let resourcesHtml = '';
    for (let [key, res] of Object.entries(RESOURCES_REGISTRY)) {
        if (key === 'ers') continue;
        resourcesHtml += `<div><img src="${res.icon}" style="width:20px; height:20px; vertical-align:middle;"> ${Math.floor(totalRes[key] || 0)}</div>`;
    }

    let summaryHtml = `<div class="stat-card" style="background: #1f1c14; border-color: #ffd966;">
        <div class="flex-row" style="justify-content: space-around; flex-wrap: wrap; gap: 15px;">
            <div><strong>👥 Население:</strong> ${totalPop.toLocaleString()}</div>
            <div><strong>💰 Доход/ход:</strong> ${weeklyIncome.toLocaleString()} эрсов</div>
            <div><strong>⚔️ Содержание:</strong> ${upkeep.toLocaleString()} эрсов/ход</div>
            <div><strong>🏦 Казна:</strong> ${Math.floor(treasury).toLocaleString()} эрсов</div>
            <div><strong>📍 Провинций:</strong> ${provinceCount}</div>
            <div><strong style="color: #ffd966;">${constructionInfo}</strong></div>
            <div><strong>🏗️ Бонус к рождаемости:</strong> <span style="color: ${buildingBirthBonus > 0 ? '#8bc34a' : '#cfc294'};">+${buildingBirthBonus}%</span></div>
        </div>
        <div class="flex-row" style="justify-content: space-around; flex-wrap: wrap; gap: 15px; margin-top: 10px; border-top: 1px solid #b87c4f; padding-top: 10px;">
            <div><strong>📦 Ресурсы:</strong></div>
            ${resourcesHtml}
        </div>
    </div>`;

    let cardsHtml = '<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 15px; margin-top: 15px;">';
    for (let i = 0; i < provinces.length; i++) {
        const pid = provinces[i];
        const data = (typeof provincesData !== 'undefined') ? provincesData[pid] : null;
        if (!data) continue;
        const provinceName = (typeof PROVINCE_NAMES !== 'undefined' && PROVINCE_NAMES[pid]) ? PROVINCE_NAMES[pid] : pid;
        const isCapital = (i === 0) ? ' ⭐' : '';
        let provincePop = 0;
        if (data.races) {
            for (let race of data.races) provincePop += (typeof getRaceTotal === 'function') ? getRaceTotal(race) : (race.adultMale+race.adultFemale+race.children+race.elders);
        }
        const taxpayers = provincePop - Math.floor(provincePop * (peopleState?.settings?.poorPercent || 10) / 100);
        const provinceIncome = Math.floor(taxpayers * (peopleState?.settings?.taxRate || 1));
        const totalBuildings = data.settlements.reduce((sum, s) => sum + s.buildings.length, 0);
        const totalSlots = data.settlements.reduce((sum, s) => sum + (typeof getMaxSlotsForSettlement === 'function' ? getMaxSlotsForSettlement(s, s.id) : (SETTLEMENT_TYPES?.[s.type]?.slots || 3)), 0);
        const freeSlots = totalSlots - totalBuildings;
        let resHtml = '';
        if (data.resources) {
            for (let [key, res] of Object.entries(RESOURCES_REGISTRY)) {
                const amount = Math.floor(data.resources[key] || 0);
                resHtml += `<span title="${res.name}"><img src="${res.icon}" style="width:16px; height:16px; vertical-align:middle;"> ${amount}</span> `;
            }
        }
        const garrisonArmies = (typeof armies !== 'undefined') ? armies.filter(a => a.factionId === currentFaction && a.garrison && provinces.some(pid => { const s = SETTLEMENTS_DB?.[a.garrison]; return s && s.province === pid; })) : [];
        let garrisonHtml = '';
        if (garrisonArmies.length > 0) {
            const totalSoldiers = garrisonArmies.reduce((sum, army) => sum + army.units.reduce((s, u) => s + u.count, 0), 0);
            garrisonHtml = `<div>🛡️ Гарнизон: ${garrisonArmies.length} армии (👥 ${totalSoldiers.toLocaleString()})</div>`;
        } else {
            garrisonHtml = `<div>🛡️ Гарнизон: нет</div>`;
        }
        cardsHtml += `
            <div class="stat-card" style="background: #1f1c14; border-left: 4px solid ${i === 0 ? '#ffd966' : '#b87c4f'};">
                <h3 style="margin-top: 0;">🏘️ ${escapeHtml(provinceName)}${isCapital}</h3>
                <div>👥 Население: ${provincePop.toLocaleString()}</div>
                <div>💰 Доход: ${provinceIncome.toLocaleString()} эрсов/ход</div>
                <div>🏗️ Постройки: ${totalBuildings}/${totalSlots} слотов (свободно: ${freeSlots})</div>
                <div>${resHtml.trim()}</div>
                ${garrisonHtml}
            </div>
        `;
    }
    cardsHtml += '</div>';

    container.innerHTML = summaryHtml + cardsHtml;
}
function showTreasuryBreakdown() {
    // --- НАЛОГИ ---
    let baseTaxIncome = 0;
    const provinces = (typeof getCurrentFactionProvinces === 'function') ? getCurrentFactionProvinces() : [];
    for (let pid of provinces) {
        const prov = provincesData[pid];
        if (!prov || !prov.races) continue;
        let provPop = 0;
        for (let race of prov.races) provPop += getRaceTotal(race);
        const poor = Math.floor(provPop * ((peopleState?.settings?.poorPercent || 10) / 100));
        const taxpayers = Math.max(0, provPop - poor);
        baseTaxIncome += Math.floor(taxpayers * (peopleState?.settings?.taxRate || 1));
    }

    // --- КОРРУПЦИЯ ---
    const corruptionPercent = (typeof peopleState !== 'undefined' && peopleState.corruption)
        ? peopleState.corruption.currentPercent
        : 0;
    const corruptionLoss = Math.floor(baseTaxIncome * (corruptionPercent / 100));
    const finalTaxIncome = baseTaxIncome - corruptionLoss;

    // --- ЧИНЫ КАНЦЕЛЯРИИ (7% от gross) ---
    const chancelleryCost = Math.floor(baseTaxIncome * 0.07);

    // --- ДОХОД ОТ ПОСТРОЕК (collectResources) ---
    let buildingErs = 0;
    let buildingResources = { wood: 0, stone: 0, iron: 0, gold: 0, bison: 0 };
    let buildingDetails = [];
    for (let pid of provinces) {
        const prov = provincesData[pid];
        if (!prov || !prov.settlements) continue;
        for (let s of prov.settlements) {
            if (s.captured) continue;
            for (let b of s.buildings) {
                if (!b.completed || !b.income) continue;
                const e = b.income.ers || 0;
                if (e > 0) {
                    buildingErs += e;
                    buildingDetails.push({ name: b.name, ers: e });
                }
                buildingResources.wood  += b.income.wood || 0;
                buildingResources.stone += b.income.stone || 0;
                buildingResources.iron  += b.income.iron || 0;
                buildingResources.gold  += b.income.gold || 0;
                buildingResources.bison += b.income.bison || 0;
            }
        }
    }

    // --- ТОРГОВЛЯ ---
    const tradeBonusPercent = (typeof getTradeBonusPercent === 'function') ? getTradeBonusPercent() : 0;
    let exportBase = 0;
    let importBase = 0;
    if (typeof globalTradeAgreements !== 'undefined') {
        for (let a of globalTradeAgreements) {
            if (a.factionId !== currentFaction) continue;
            const sum = a.amountPerTurn * a.price;
            if (a.type === 'export') exportBase += sum;
            else importBase += sum;
        }
    }
    const exportWithBonus = Math.floor(exportBase * (1 + tradeBonusPercent / 100));
    const totalTradeIncome = exportWithBonus - importBase;

    // --- КУПЕЧЕСКАЯ ГИЛЬДИЯ ---
    let guildIncome = 0;
    let guildLoyalty = 0;
    const council = typeof factionCouncils !== 'undefined' ? factionCouncils[currentFaction] : null;
    if (council) {
        const guild = council.houses.find(h => h.isMerchantGuild === true);
        if (guild) {
            guildLoyalty = guild.loyaltyToRuler || 50;
            guildIncome = guildLoyalty >= 50
                ? 5000 + (guildLoyalty - 50) * 1000
                : (guildLoyalty - 50) * 1000;
        }
    }

    // --- АРМИЯ ---
    const armyUpkeep = (typeof calculateTotalUpkeep === 'function') ? calculateTotalUpkeep() : 0;

    // --- ИССЛЕДОВАТЕЛИ ---
    let researcherSalaries = 0;
    if (typeof researchData !== 'undefined' && researchData.researchers) {
        for (let slot in researchData.researchers) {
            const r = researchData.researchers[slot];
            if (r) researcherSalaries += r.salary || 0;
        }
    }

    // --- ГАРЕМ ---
    let haremUpkeep = 0;
    let haremBreakdown = [];
    try {
        if (typeof getHaremUpkeep === 'function' && window.haremData) {
            haremUpkeep = getHaremUpkeep();
            if (window.haremData.members) {
                for (const m of window.haremData.members) {
                    const up = (typeof getMemberUpkeep === 'function') ? getMemberUpkeep(m) : (m.upkeep || 0);
                    haremBreakdown.push({ name: m.name, upkeep: up, type: 'дама' });
                }
            }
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

    // --- ТЕХНОЛОГИИ (налоги/торговля) ---
    let techTaxBonus = 0, techTaxDetails = [];
    let techTradeBonus = 0, techTradeDetails = [];
    if (typeof researchData !== 'undefined' && researchData.completedTechs) {
        for (let techId of researchData.completedTechs) {
            const tech = TECH_DB[techId];
            if (!tech || !tech.effects) continue;
            if (tech.effects.taxBonus) {
                techTaxBonus += tech.effects.taxBonus;
                techTaxDetails.push({ name: tech.name, bonus: tech.effects.taxBonus });
            }
            if (tech.effects.tradeBonus) {
                techTradeBonus += tech.effects.tradeBonus;
                techTradeDetails.push({ name: tech.name, bonus: tech.effects.tradeBonus });
            }
        }
    }

    let buildingTradeBonus = 0, buildingTradeDetails = [];
    for (let pid of provinces) {
        const prov = provincesData[pid];
        if (!prov) continue;
        for (let s of prov.settlements) {
            if (s.captured) continue;
            for (let b of s.buildings) {
                if (!b.completed) continue;
                if (b.special === "tradeBonus15") { buildingTradeBonus += 15; buildingTradeDetails.push(`${b.name} (+15%)`); }
                else if (b.special === "tradeBonus30") { buildingTradeBonus += 30; buildingTradeDetails.push(`${b.name} (+30%)`); }
            }
        }
    }

    // --- ИТОГ ---
    const totalIncome = finalTaxIncome + totalTradeIncome + guildIncome + buildingErs;
    const totalExpenses = armyUpkeep + researcherSalaries + chancelleryCost + haremUpkeep;
    const netChange = totalIncome - totalExpenses;
    const currentTreasury = (typeof getCurrentTreasury === 'function') ? getCurrentTreasury() : window.factionTreasury || 0;

    // --- HTML ---
    let html = `
    <div style="background:#1f1c14; border:2px solid #b87c4f; border-radius:20px; padding:20px; max-width:640px; width:90%; max-height:90vh; overflow-y:auto; color:#e6ddb3; text-align:left;">
        <h3 style="color:#ffd966; margin-top:0; text-align:center;">💰 Детали казны</h3>
        <table style="width:100%; border-collapse:collapse; font-size:0.9rem;">
            <tr>
                <td>🏘️ Налоги (валовые)</td>
                <td style="text-align:right;">+${baseTaxIncome.toLocaleString()} эрсов</td>
            </tr>`;

    if (techTaxDetails.length > 0) {
        html += `<tr><td colspan="2">
            <details style="margin-left:20px;">
                <summary style="cursor:pointer; color:#8bc34a;">🎓 Бонусы технологий +${techTaxBonus}%</summary>
                ${techTaxDetails.map(t => `<div>• ${t.name}: +${t.bonus}%</div>`).join('')}
            </details>
        </td></tr>`;
    }

    html += `
            <tr>
                <td>🤌 Коррупция (${corruptionPercent}%)</td>
                <td style="text-align:right; color:#ff6b6b;">−${corruptionLoss.toLocaleString()} эрсов</td>
            </tr>
            <tr style="border-top:1px dashed rgba(184,124,79,0.3);">
                <td><strong>Налоги (чистыми)</strong></td>
                <td style="text-align:right; font-weight:bold; color:#8bc34a;">+${finalTaxIncome.toLocaleString()} эрсов</td>
            </tr>
            <tr>
                <td>📤 Экспорт (база)</td>
                <td style="text-align:right;">+${exportBase.toLocaleString()} эрсов</td>
            </tr>`;

    if (tradeBonusPercent > 0) {
        html += `<tr>
            <td>📈 Бонус рынков/технологий</td>
            <td style="text-align:right; color:#8bc34a;">+${(exportWithBonus - exportBase).toLocaleString()} эрсов (${tradeBonusPercent}%)</td>
        </tr>`;
    }

    if (techTradeDetails.length > 0 || buildingTradeDetails.length > 0) {
        html += `<tr><td colspan="2"><details style="margin-left:20px;">
            <summary style="cursor:pointer; color:#8bc34a;">⚙️ Состав бонуса (${tradeBonusPercent}%)</summary>`;
        if (techTradeDetails.length > 0) {
            html += `<div><strong>Технологии:</strong></div>`;
            techTradeDetails.forEach(t => html += `<div>• ${t.name}: +${t.bonus}%</div>`);
        }
        if (buildingTradeDetails.length > 0) {
            html += `<div><strong>Постройки:</strong></div>`;
            buildingTradeDetails.forEach(d => html += `<div>• ${d}</div>`);
        }
        html += `</details></td></tr>`;
    }

    html += `<tr>
            <td>📥 Импорт (расходы)</td>
            <td style="text-align:right; color:#ff6b6b;">−${importBase.toLocaleString()} эрсов</td>
        </tr>
        <tr style="border-top:1px dashed rgba(184,124,79,0.3);">
            <td><strong>Торговля (чистыми)</strong></td>
            <td style="text-align:right; font-weight:bold; color:${totalTradeIncome >= 0 ? '#8bc34a' : '#ff6b6b'};">${totalTradeIncome >= 0 ? '+' : ''}${totalTradeIncome.toLocaleString()} эрсов</td>
        </tr>`;

    if (guildIncome !== 0) {
        html += `<tr>
            <td>🏛️ Купеческая гильдия (лояльность ${guildLoyalty}%)</td>
            <td style="text-align:right; color:${guildIncome >= 0 ? '#8bc34a' : '#ff6b6b'};">${guildIncome >= 0 ? '+' : ''}${guildIncome.toLocaleString()} эрсов</td>
        </tr>`;
    }

    // === ДОХОД ОТ ПОСТРОЕК ===
    if (buildingErs > 0) {
        html += `<tr>
            <td>🏗️ Доход от построек</td>
            <td style="text-align:right; color:#8bc34a;">+${buildingErs.toLocaleString()} эрсов</td>
        </tr>`;
        if (buildingDetails.length > 0) {
            html += `<tr><td colspan="2"><details style="margin-left:20px;">
                <summary style="cursor:pointer; color:#8bc34a;">Разбивка</summary>
                ${buildingDetails.map(b => `<div>• ${b.name}: +${b.ers.toLocaleString()}</div>`).join('')}
            </details></td></tr>`;
        }
        // Ресурсы (для справки)
        const resParts = [];
        if (buildingResources.wood > 0)  resParts.push(`🪵 +${buildingResources.wood}`);
        if (buildingResources.stone > 0) resParts.push(`🪨 +${buildingResources.stone}`);
        if (buildingResources.iron > 0)  resParts.push(`⚙️ +${buildingResources.iron}`);
        if (buildingResources.gold > 0)  resParts.push(`👑 +${buildingResources.gold}`);
        if (buildingResources.bison > 0) resParts.push(`🦬 +${buildingResources.bison}`);
        if (resParts.length > 0) {
            html += `<tr><td colspan="2" style="font-size:0.8rem; color:#8a7a5a; padding-left:20px;">Ресурсы за ход: ${resParts.join(', ')}</td></tr>`;
        }
    }

    // === РАСХОДЫ ===
    html += `<tr style="border-top:2px solid rgba(184,124,79,0.4);">
            <td colspan="2" style="padding-top:10px; color:#b8943a; font-size:0.8rem; text-transform:uppercase; letter-spacing:0.05em;">Расходы</td>
        </tr>
        <tr>
            <td>📜 Чины Канцелярии (7% от валовых)</td>
            <td style="text-align:right; color:#ff6b6b;">−${chancelleryCost.toLocaleString()} эрсов</td>
        </tr>
        <tr>
            <td>⚔️ Содержание армии</td>
            <td style="text-align:right; color:#ff6b6b;">−${armyUpkeep.toLocaleString()} эрсов</td>
        </tr>
        <tr>
            <td>👨‍🔬 Зарплаты исследователей</td>
            <td style="text-align:right; color:#ff6b6b;">−${researcherSalaries.toLocaleString()} эрсов</td>
        </tr>`;

    // === ГАРЕМ ===
    if (haremUpkeep > 0) {
        html += `<tr>
            <td>💋 Гарем Катерины</td>
            <td style="text-align:right; color:#ff6b6b;">−${haremUpkeep.toLocaleString()} эрсов</td>
        </tr>
        <tr><td colspan="2"><details style="margin-left:20px;">
            <summary style="cursor:pointer; color:#ff8ab8;">Разбивка (${haremBreakdown.length} чел.)</summary>
            <div style="max-height:180px; overflow-y:auto; background:rgba(0,0,0,0.3); border-radius:4px; padding:6px; margin-top:4px;">
                ${haremBreakdown.map(item => `<div style="display:flex; justify-content:space-between; padding:2px 0; border-bottom:1px dashed rgba(255,107,107,0.1);">
                    <span>${item.name} <span style="color:#8a7a5a; font-size:0.75rem;">(${item.type})</span></span>
                    <span style="color:#ffd966;">${item.upkeep.toLocaleString()}</span>
                </div>`).join('')}
            </div>
        </details></td></tr>`;
    }

    // === ИТОГИ ===
    html += `<tr style="border-top:2px solid #ffd966;">
                <td><strong>Доход всего</strong></td>
                <td style="text-align:right; font-weight:bold; color:#8bc34a;">+${totalIncome.toLocaleString()} эрсов</td>
            </tr>
            <tr>
                <td><strong>Расход всего</strong></td>
                <td style="text-align:right; font-weight:bold; color:#ff6b6b;">−${totalExpenses.toLocaleString()} эрсов</td>
            </tr>
            <tr style="border-top:2px solid #ffd966;">
                <td><strong>Чистое изменение за ход</strong></td>
                <td style="text-align:right; font-weight:bold; font-size:1.05rem; color:${netChange >= 0 ? '#8bc34a' : '#ff6b6b'};">
                    ${netChange >= 0 ? '+' : ''}${netChange.toLocaleString()} эрсов
                </td>
            </tr>
            <tr>
                <td><strong>Текущая казна</strong></td>
                <td style="text-align:right; font-weight:bold;">${currentTreasury.toLocaleString()} эрсов</td>
            </tr>
        </table>
        <div style="text-align:right; margin-top:15px;">
            <button id="closeTreasuryBreakdownBtn" style="background:#7a2a2a; padding:6px 14px;">Закрыть</button>
        </div>
    </div>`;

    // Удаляем старое модальное окно
    const oldModal = document.getElementById('treasuryBreakdownModal');
    if (oldModal) oldModal.remove();

    const modal = document.createElement('div');
    modal.id = 'treasuryBreakdownModal';
    modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.85);z-index:10000;display:flex;justify-content:center;align-items:center;';
    modal.innerHTML = html;
    document.body.appendChild(modal);

    document.getElementById('closeTreasuryBreakdownBtn').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
}
function showBankruptcyModal() {
    const oldModal = document.getElementById('bankruptcyModal');
    if (oldModal) oldModal.remove();

    const modal = document.createElement('div');
    modal.id = 'bankruptcyModal';
    modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.9);z-index:20000;display:flex;justify-content:center;align-items:center;';
    modal.innerHTML = `
        <div style="background:#1f1c14;border:2px solid #ff4444;border-radius:24px;padding:30px;max-width:450px;width:90%;color:#e6ddb3;text-align:center;">
            <h2 style="color:#ff4444;">⚠️ ВЫ БАНКРОТ!</h2>
            <p>Ваша казна ушла в минус. Сократите расходы или найдите новые источники дохода.</p>
            <button id="closeBankruptcyBtn" style="background:#7a2a2a; padding:8px 20px; margin-top:15px;">Понятно</button>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('closeBankruptcyBtn').addEventListener('click', () => modal.remove());
}

/**
 * Адаптирует старое сохранение к новой структуре данных
 * @param {Object} data - объект сохранения
 * @returns {Object} - адаптированный объект
 */
function adaptOldSave(data) {
    console.log('🔄 Адаптация старого сохранения...');

    // 1. Проверяем наличие researchData
    if (!data.researchData) {
        data.researchData = {
            researchers: { military: null, civil: null, unique: null },
            techQueue: [],
            completedTechs: [],
            pausedTechs: {}
        };
        console.log('   ✅ Добавлен researchData');
    }

    // 2. Гарантируем, что TECH_DB существует и содержит все технологии
    if (typeof window.TECH_DB === 'undefined' || Object.keys(window.TECH_DB).length === 0) {
        // Если TECH_DB нет, создаём базовый набор
        window.TECH_DB = {
            "military_drills": { id: "military_drills", name: "Военные учения", category: "military", points: 80, effects: { conscriptionBonus: 5 } },
            "improved_armor": { id: "improved_armor", name: "Улучшенные доспехи", category: "military", points: 120, effects: { infantryDefenseBonus: 1 } },
            "fortifications": { id: "fortifications", name: "Фортификации", category: "military", points: 100, effects: { buildingStoneDiscount: 0.2 } },
            "crop_rotation": { id: "crop_rotation", name: "Севооборот", category: "civil", points: 70, effects: { taxBonus: 5 } },
            "trade_guilds": { id: "trade_guilds", name: "Купеческие гильдии", category: "civil", points: 90, effects: { tradeBonus: 10 } },
            "advanced_metallurgy": { id: "advanced_metallurgy", name: "Передовая металлургия", category: "civil", points: 110, effects: { ironProductionBonus: 0.2 } },
            "path_of_warrior": { id: "path_of_warrior", name: "Путь воина", category: "unique", points: 150, effects: { globalMoraleBonus: 2 } },
            "vogel_statue": { id: "vogel_statue", name: "Реставрация Статуи Варситэи", category: "unique", faction: "county_vogelmark", points: 200, effects: { taxBonus: 5, hireDiscountByUnit: { "Боевые монахини Варситэи": 10 } } },
            "vogel_siege_cell": { id: "vogel_siege_cell", name: "Фогельмаркская десантная клеть", category: "military", points: 60, effects: {} },
            "dionia_cavalry_school": { id: "dionia_cavalry_school", name: "Кавалерийский отбор", category: "unique", faction: "county_dionia", points: 90, effects: { blackGuardLimitIncrease: 1 } },
            "meyan_fortification": { id: "meyan_fortification", name: "Укрепление города Мейана", category: "military", faction: "county_meyan", points: 90, effects: { garrisonDefenseBonus: 2 }, exportable: false, _startCost: { stone: 100, iron: 20, ers: 25000 } }
        };
        console.log('   ✅ Создан базовый TECH_DB');
    }

    // 3. Синхронизируем techQueue и completedTechs: добавляем заглушки для отсутствующих технологий
    const allTechIds = new Set();
    if (data.researchData.techQueue) {
        for (let item of data.researchData.techQueue) {
            allTechIds.add(item.techId);
        }
    }
    if (data.researchData.completedTechs) {
        for (let id of data.researchData.completedTechs) {
            allTechIds.add(id);
        }
    }

    for (let techId of allTechIds) {
        if (!window.TECH_DB[techId]) {
            window.TECH_DB[techId] = {
                id: techId,
                name: techId.replace(/_/g, ' '),
                category: 'unique',
                description: 'Автоматически созданная заглушка для старого сохранения',
                points: 100,
                effects: {}
            };
            console.warn(`   ⚠️ Добавлена заглушка для технологии ${techId}`);
        }
    }

    // 4. Очищаем очереди от невалидных (на случай, если заглушки не помогли)
    if (data.researchData.techQueue) {
        data.researchData.techQueue = data.researchData.techQueue.filter(q => window.TECH_DB && window.TECH_DB[q.techId]);
    }
    if (data.researchData.completedTechs) {
        data.researchData.completedTechs = data.researchData.completedTechs.filter(id => window.TECH_DB && window.TECH_DB[id]);
    }

    // 5. Если есть армии, проверяем, что у них есть поле factionId
    if (data.armies) {
        for (let army of data.armies) {
            if (!army.factionId) {
                army.factionId = data.currentFaction || 'county_meyan';
            }
            if (!army.recruitmentQueue) army.recruitmentQueue = [];
            if (!army.units) army.units = [];
            if (!army.garrison) army.garrison = null;
        }
        console.log(`   ✅ Обработано ${data.armies.length} армий`);
    }

    // 6. Проверяем провинции
    if (data.provincesData) {
        for (let pid in data.provincesData) {
            const prov = data.provincesData[pid];
            if (!prov.settlements) prov.settlements = [];
            if (!prov.resources) prov.resources = { wood: 500, stone: 300, iron: 200, gold: 10, ers: 20000 };
            if (!prov.races) prov.races = [];
            if (!prov.capturedSettlements) prov.capturedSettlements = [];
        }
        console.log('   ✅ Провинции адаптированы');
    }

    console.log('✅ Адаптация завершена');
    return data;
}

// ========== 10. ЭКСПОРТ В ГЛОБАЛЬНУЮ ОБЛАСТЬ ==========
window.showBankruptcyModal = showBankruptcyModal;
window.showTreasuryBreakdown = showTreasuryBreakdown;
window.exportAllData = exportAllData;
window.importAllData = importAllData;
window.setupTabs = setupTabs;
window.setupCollapsibles = setupCollapsibles;
window.setupMapModes = setupMapModes;
window.bindGlobalEvents = bindGlobalEvents;
window.globalResetAll = globalResetAll;
window.hideLoadingScreen = hideLoadingScreen;
window.renderProvinceDashboard = renderProvinceDashboard;

console.log("✅ ui.js загружен — версия 5.0 (полный экспорт/импорт с обновлением UI)");