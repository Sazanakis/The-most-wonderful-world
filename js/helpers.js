// ============================================================================
// МОДУЛЬ 03: helpers.js (ОПТИМИЗИРОВАННАЯ ВЕРСИЯ)
// Вспомогательные функции (форматирование, логи, геометрия, DOM)
// ============================================================================
// Убраны дубликаты (advanceWeek, updateGlobalDateDisplay, 
// повторный getCurrentDateString) и пустые заглушки.
// ============================================================================

// ========== 1. ГЕНЕРАЦИЯ УНИКАЛЬНЫХ ID ==========

/**
 * Генерирует уникальный идентификатор
 */
function generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

// ========== 2. РАБОТА С ДАТОЙ ==========

/**
 * Форматирует дату в читаемый вид
 */
function getDateString(week, month, year) {
    const monthNames = (typeof MONTH_NAMES !== 'undefined') ? MONTH_NAMES : ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
    return `${week} неделя ${monthNames[month-1]}, ${year} год`;
}

/**
 * Возвращает текущую игровую дату в виде строки
 * (Единственное определение, дубликат удалён)
 */
function getCurrentDateString() {
    if (typeof GameState !== 'undefined') {
        const time = GameState.getTime();
        return getDateString(time.week, time.month, time.year);
    } else if (typeof peopleState !== 'undefined') {
        return getDateString(peopleState.currentWeek, peopleState.currentMonth, peopleState.currentYear);
    }
    return getDateString(1, 5, 1598);
}

// ========== 3. ЛОГИРОВАНИЕ ==========

/**
 * Добавляет сообщение в глобальный лог и обновляет UI
 */
function addGlobalLog(message, category = 'general') {
    const dateStr = getCurrentDateString();
    const logEntry = `[${dateStr}] ${message}`;
    
    // Добавляем в глобальный массив
    if (typeof globalEventLog !== 'undefined') {
        globalEventLog.unshift(logEntry);
        if (globalEventLog.length > 100) globalEventLog.pop();
    }
    
    // Обновляем основной UI
    const logDiv = document.getElementById('globalLogPanel');
    if (logDiv) {
        logDiv.innerHTML = `<div class="log-entry">${escapeHtml(logEntry)}</div>` + logDiv.innerHTML;
        while (logDiv.children.length > 50) logDiv.removeChild(logDiv.lastChild);
    }
    
    // Дублируем в категорийные логи
    const categoryMap = {
        'council': 'councilLogPanel',
        'army': 'armyLogPanel',
        'buildings': 'buildingsLogPanel'
    };
    
    const catId = categoryMap[category];
    if (catId) {
        const catLog = document.getElementById(catId);
        if (catLog) {
            catLog.innerHTML = `<div class="log-entry">${escapeHtml(logEntry)}</div>` + catLog.innerHTML;
            while (catLog.children.length > 30) catLog.removeChild(catLog.lastChild);
        }
    }
    
    console.log(logEntry);
}

// ========== 4. HTML ЭКРАНИРОВАНИЕ И ФОРМАТИРОВАНИЕ ==========

/**
 * Экранирует HTML-символы для защиты от XSS
 */
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Форматирует число с разделителями тысяч (оставлено на случай прямых вызовов)
 */
function formatNumber(num) {
    if (num === undefined || num === null) return '0';
    return Math.floor(num).toLocaleString('ru-RU');
}

/**
 * Форматирует расстояние в километрах
 */
function formatDistance(km) {
    if (km === undefined || km === null) return '0 км';
    return Math.floor(km).toLocaleString('ru-RU') + ' км';
}

/**
 * Форматирует время в пути в ходах
 */
function formatTurns(turns) {
    if (turns === undefined || turns === null) return '0 ходов';
    return turns.toFixed(1) + ' ходов';
}

/**
 * Возвращает русское название типа поселения
 */
function getSettlementTypeLabel(type) {
    const map = {
        'city': 'Город',
        'castle': 'Замок',
        'village': 'Деревня',
        'wooden_fort': 'Деревянный форт',
        'stone_fort': 'Каменный форт'
    };
    return map[type] || type;
}

// ========== 5. ГЕОМЕТРИЧЕСКИЕ ФУНКЦИИ (ДЛЯ КАРТЫ) ==========

/**
 * Преобразует пиксельные координаты карты в координаты Leaflet
 */
function toLeafletCoords(px, py) {
    const MAP_H = (typeof MAP_HEIGHT !== 'undefined') ? MAP_HEIGHT : 2588;
    return [MAP_H - py, px];
}

/**
 * Вычисляет расстояние между двумя точками в километрах
 */
function distanceBetween(p1, p2) {
    const KM_PER_PIXEL_KM = (typeof KM_PER_PIXEL !== 'undefined') ? KM_PER_PIXEL : 1;
    const dx = (p1.lng - p2.lng) * KM_PER_PIXEL_KM;
    const dy = (p1.lat - p2.lat) * KM_PER_PIXEL_KM;
    return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Вычисляет общее расстояние по массиву точек
 */
function totalDistance(points) {
    let total = 0;
    for (let i = 0; i < points.length - 1; i++) {
        total += distanceBetween(points[i], points[i+1]);
    }
    return total;
}

/**
 * Вычисляет общее время в пути (ходы)
 * (Дубликат с constants.js, оставлен как fallback для map_routes.js)
 */
function totalTurnsBasic(points, segments) {
    let total = 0;
    const speeds = (typeof SPEEDS !== 'undefined') ? SPEEDS : {
        land: 210, dirt: 140, offroad: 105, forest: 70, mountain: 42,
        swamp: 35, horse: 315, bison: 245, naval: 400, wyvern: 700, orlan: 800
    };
    for (let i = 0; i < points.length - 1; i++) {
        const dist = distanceBetween(points[i], points[i+1]);
        const speed = speeds[segments[i]] || speeds.land;
        total += dist / speed;
    }
    return total;
}

// ========== 6. БЕЗОПАСНОЕ ОБНОВЛЕНИЕ DOM ==========

/**
 * Безопасно обновляет текст элемента
 */
function setElementText(id, value) {
    const el = document.getElementById(id);
    if (el) {
        el.innerText = value !== undefined && value !== null ? value : '0';
    }
}

/**
 * Безопасно обновляет HTML элемента
 */
function setElementHTML(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

/**
 * Показывает/скрывает элемент
 */
function setElementVisible(id, show) {
    const el = document.getElementById(id);
    if (el) el.style.display = show ? 'block' : 'none';
}

/**
 * Создаёт img элемент с fallback на эмодзи при ошибке загрузки
 */
function createImageWithFallback(src, alt = '', fallbackEmoji = '🖼️') {
    const img = document.createElement('img');
    img.alt = alt;
    img.onerror = function() {
        this.style.display = 'none';
        const parent = this.parentNode;
        if (parent) {
            const fallbackSpan = document.createElement('span');
            fallbackSpan.textContent = fallbackEmoji;
            fallbackSpan.style.fontSize = '24px';
            parent.insertBefore(fallbackSpan, this);
        }
    };
    img.src = src;
    return img;
}

// ========== 7. УТИЛИТЫ И LOCALSTORAGE ==========

/**
 * Сохраняет данные в localStorage
 */
function saveToLocalStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error(`Ошибка сохранения ${key}:`, e);
        return false;
    }
}

/**
 * Загружает данные из localStorage
 */
function loadFromLocalStorage(key, defaultValue = null) {
    try {
        const saved = localStorage.getItem(key);
        if (saved) return JSON.parse(saved);
    } catch (e) {
        console.error(`Ошибка загрузки ${key}:`, e);
    }
    return defaultValue;
}

/**
 * Возвращает Promise с задержкой (для анимаций)
 */
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Загружает игровую дату из localStorage
 */
function loadGameDate() {
    const saved = localStorage.getItem('game_date');
    if (saved) {
        try {
            const date = JSON.parse(saved);
            if (typeof GameState !== 'undefined') {
                GameState.time = date;
            }
            if (typeof peopleState !== 'undefined') {
                peopleState.currentWeek = date.week;
                peopleState.currentMonth = date.month;
                peopleState.currentYear = date.year;
            }
            // Вызываем функцию из turn.js (так как она перезаписывает нашу)
            if (typeof updateGlobalDateDisplay === 'function') updateGlobalDateDisplay();
        } catch(e) { console.error("Ошибка загрузки даты:", e); }
    }
}

/**
 * Сохраняет игровую дату в localStorage
 */
function saveGameDate() {
    let date = null;
    if (typeof GameState !== 'undefined') {
        date = GameState.getTime();
    } else if (typeof peopleState !== 'undefined') {
        date = {
            week: peopleState.currentWeek,
            month: peopleState.currentMonth,
            year: peopleState.currentYear
        };
    }
    if (date) localStorage.setItem('game_date', JSON.stringify(date));
}

// ========== 8. ЭКСПОРТ ГЛОБАЛЬНЫХ СИНОНИМОВ ==========

// Для совместимости с картой
window.fmtDistance = formatDistance;
window.fmtTurns = formatTurns;

console.log("✅ helpers.js загружен — оптимизированная версия");