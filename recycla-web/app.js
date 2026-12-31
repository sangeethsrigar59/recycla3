const STORAGE_KEY = 'recycla_community_records_v1';
const EVENTS_STORAGE_KEY = 'recycla_events_rsvp_v1';
const BOOKMARKS_STORAGE_KEY = 'recycla_bookmarks_v1';
const MONTHLY_GOAL_KG = 500;

const MATERIAL_STYLES = {
  Plastic: { color: '#2563eb', bg: '#dbeafe' },
  Paper: { color: '#d97706', bg: '#fef3c7' },
  Glass: { color: '#0d9488', bg: '#ccfbf1' },
  Metal: { color: '#475569', bg: '#e2e8f0' },
  'E-Waste': { color: '#7c3aed', bg: '#ede9fe' },
  'Organic Waste': { color: '#16a34a', bg: '#dcfce7' }
};

const CATEGORY_INFO = [
  { name: 'Plastic', desc: 'Clean bottles, jugs, and rigid containers (PET #1, HDPE #2).' },
  { name: 'Paper', desc: 'Cardboard boxes, office paper, newspapers, and magazines.' },
  { name: 'Glass', desc: 'Rinsed glass bottles and jars (clear, green, and amber).' },
  { name: 'Metal', desc: 'Aluminum beverage cans, tin food cans, and clean foil.' },
  { name: 'E-Waste', desc: 'Old phones, chargers, batteries, and small electronics.' },
  { name: 'Organic Waste', desc: 'Yard trimmings, coffee grounds, and compostable food scraps.' }
];

const EVENTS_LIST_STORAGE_KEY = 'recycla_events_list_v1';
const DEFAULT_EVENTS = [
  { id: 'evt-1', title: 'Neighborhood E-Waste Drive', date: '2027-01-10', time: '09:00 AM – 01:00 PM', zone: 'North Hub', desc: 'Bring old electronics, cables, and batteries for certified safe recycling.' },
  { id: 'evt-2', title: 'Central Park Cleanup & Sort', date: '2027-01-18', time: '08:30 AM – 12:00 PM', zone: 'Central Park', desc: 'Volunteer cleanup followed by community sorting and weight logging.' },
  { id: 'evt-3', title: 'Compost & Organic Workshop', date: '2027-01-25', time: '10:00 AM – 11:30 AM', zone: 'South Gate', desc: 'Learn home composting basics and pick up free starter bins.' }
];

function loadEvents() {
  try {
    const raw = localStorage.getItem(EVENTS_LIST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn('Failed to load events', e);
  }
  localStorage.setItem(EVENTS_LIST_STORAGE_KEY, JSON.stringify(DEFAULT_EVENTS));
  return [...DEFAULT_EVENTS];
}

function saveEvents(list) {
  try {
    localStorage.setItem(EVENTS_LIST_STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn('Failed to save events', e);
  }
}

let COMMUNITY_EVENTS = loadEvents();

function getSeedRecords() {
  const today = new Date();
  const fmt = (daysAgo) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  return [
    { id: 'rec-1', contributor: 'Maya Lin (Apt 4B)', material: 'Plastic', weight: 12.4, zone: 'North Hub', date: fmt(0) },
    { id: 'rec-2', contributor: 'Greenwood Cafe', material: 'Paper', weight: 28.0, zone: 'Central Park', date: fmt(1) },
    { id: 'rec-3', contributor: 'Carlos Mendez', material: 'Glass', weight: 15.5, zone: 'East Market', date: fmt(1) },
    { id: 'rec-4', contributor: 'Priya Nair', material: 'E-Waste', weight: 8.2, zone: 'North Hub', date: fmt(2) },
    { id: 'rec-5', contributor: 'Oak St. Co-op', material: 'Organic Waste', weight: 34.0, zone: 'South Gate', date: fmt(3) },
    { id: 'rec-6', contributor: 'Liam O’Connor', material: 'Metal', weight: 19.6, zone: 'Central Park', date: fmt(4) },
    { id: 'rec-7', contributor: 'Maya Lin (Apt 4B)', material: 'Paper', weight: 9.5, zone: 'North Hub', date: fmt(5) },
    { id: 'rec-8', contributor: 'Elena Rostova', material: 'Plastic', weight: 14.2, zone: 'East Market', date: fmt(6) }
  ];
}

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Failed to load records from localStorage', e);
  }
  const seed = getSeedRecords();
  saveRecords(seed);
  return seed;
}

function saveRecords(records) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    console.warn('Failed to save records to localStorage', e);
  }
}

let records = loadRecords();

// Navigation
const navButtons = document.querySelectorAll('[data-view]');
const views = document.querySelectorAll('.view');
const pageTitle = document.getElementById('pageTitle');

const VIEW_TITLES = {
  home: 'Home',
  'add-record': 'Add Record',
  records: 'Recycling Records',
  categories: 'Categories',
  events: 'Community Events',
  about: 'About'
};

function switchView(viewName) {
  navButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  views.forEach((v) => {
    v.classList.toggle('active', v.id === `view-${viewName}`);
  });
  pageTitle.textContent = VIEW_TITLES[viewName] || 'Home';
}

navButtons.forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

document.getElementById('viewAllRecordsBtn').addEventListener('click', () => switchView('records'));

// Render Home Dashboard
function renderDashboard() {
  const totalWeight = records.reduce((sum, r) => sum + Number(r.weight), 0);
  const co2Saved = totalWeight * 2.1;

  const byMaterial = {};
  records.forEach((r) => {
    byMaterial[r.material] = (byMaterial[r.material] || 0) + Number(r.weight);
  });

  const sortedMaterials = Object.entries(byMaterial).sort((a, b) => b[1] - a[1]);
  const topMat = sortedMaterials[0];
  const activeCategories = sortedMaterials.length;

  document.getElementById('kpiTotalRecords').textContent = records.length;
  document.getElementById('kpiTotalWeight').textContent = `${totalWeight.toFixed(1)} kg`;
  document.getElementById('kpiCo2Meta').textContent = `${co2Saved.toFixed(1)} kg CO₂ saved`;
  document.getElementById('kpiActiveCategories').textContent = activeCategories;
  document.getElementById('kpiTopMaterialMeta').textContent = topMat
    ? `Top: ${topMat[0]} (${topMat[1].toFixed(1)} kg)`
    : 'Top: —';
  document.getElementById('kpiUpcomingEvents').textContent = COMMUNITY_EVENTS.length;
  document.getElementById('kpiNextEventMeta').textContent = COMMUNITY_EVENTS[0]
    ? `Next: ${COMMUNITY_EVENTS[0].date}`
    : 'Next: —';

  // Goal progress
  const goalPct = Math.min(100, (totalWeight / MONTHLY_GOAL_KG) * 100);
  document.getElementById('goalBar').style.width = `${goalPct.toFixed(0)}%`;
  document.getElementById('goalText').textContent = `${totalWeight.toFixed(0)} / ${MONTHLY_GOAL_KG} kg`;

  renderWeeklyChart();
  renderMaterialBreakdown(sortedMaterials, totalWeight);
  renderRecentRecords();
}

function renderWeeklyChart() {
  const container = document.getElementById('weeklyChart');
  const days = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const daySum = records
      .filter((r) => r.date === iso)
      .reduce((sum, r) => sum + Number(r.weight), 0);
    days.push({ label, value: daySum });
  }

  const maxVal = Math.max(...days.map((d) => d.value), 10);

  container.innerHTML = days
    .map((d) => {
      const heightPx = Math.max(4, Math.round((d.value / maxVal) * 140));
      return `
        <div class="bar-col" title="${d.label}: ${d.value.toFixed(1)} kg">
          <span class="bar-value">${d.value > 0 ? d.value.toFixed(0) : ''}</span>
          <div class="bar-fill" style="height: ${heightPx}px"></div>
          <span class="bar-label">${d.label}</span>
        </div>
      `;
    })
    .join('');
}

function renderMaterialBreakdown(sortedMaterials, totalWeight) {
  const container = document.getElementById('materialBreakdown');
  if (sortedMaterials.length === 0) {
    container.innerHTML = '<p class="empty-state">No data yet.</p>';
    return;
  }

  container.innerHTML = sortedMaterials
    .map(([mat, weight]) => {
      const pct = totalWeight > 0 ? (weight / totalWeight) * 100 : 0;
      const style = MATERIAL_STYLES[mat] || { color: '#16a34a', bg: '#dcfce7' };
      return `
        <div class="breakdown-item">
          <div class="breakdown-top">
            <span>${mat}</span>
            <span>${weight.toFixed(1)} kg (${pct.toFixed(0)}%)</span>
          </div>
          <div class="breakdown-track">
            <div class="breakdown-fill" style="width: ${pct.toFixed(1)}%; background: ${style.color};"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

function materialBadgeHtml(material) {
  const style = MATERIAL_STYLES[material] || { color: '#16a34a', bg: '#dcfce7' };
  return `<span class="material-pill" style="color:${style.color}; background:${style.bg};">${material}</span>`;
}

function renderRecentRecords() {
  const tbody = document.getElementById('recentRecordsBody');
  const recent = [...records].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  if (recent.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No recycling records yet. Click Log Recycling to add one.</td></tr>';
    return;
  }
  tbody.innerHTML = recent
    .map(
      (r) => `
      <tr>
        <td><strong>${escapeHtml(r.contributor)}</strong></td>
        <td>${materialBadgeHtml(r.material)}</td>
        <td>${Number(r.weight).toFixed(1)} kg</td>
        <td>${escapeHtml(r.zone)}</td>
        <td>${r.date}</td>
      </tr>
    `
    )
    .join('');
}

// Render All Records
const searchInput = document.getElementById('searchInput');
const materialFilter = document.getElementById('materialFilter');
const sortFilter = document.getElementById('sortFilter');

function getBookmarks() {
  try {
    const raw = JSON.parse(localStorage.getItem(BOOKMARKS_STORAGE_KEY) || '{}');
    return {
      records: Array.isArray(raw.records) ? raw.records : [],
      events: Array.isArray(raw.events) ? raw.events : []
    };
  } catch {
    return { records: [], events: [] };
  }
}

window.toggleBookmark = function (type, id) {
  const bm = getBookmarks();
  const list = bm[type] || [];
  bm[type] = list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
  localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bm));
  // Theme & Reset Settings
const THEME_STORAGE_KEY = 'recycla_theme_v1';
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeToggleLabel = document.getElementById('themeToggleLabel');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (themeToggleLabel) {
    themeToggleLabel.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
  }
}

applyTheme(localStorage.getItem(THEME_STORAGE_KEY) || 'light');

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_STORAGE_KEY, next);
    applyTheme(next);
  });
}

const resetSettingsBtn = document.getElementById('resetSettingsBtn');
if (resetSettingsBtn) {
  resetSettingsBtn.addEventListener('click', () => {
    if (!window.confirm('Reset all settings, theme, bookmarks, events, and records to defaults?')) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(EVENTS_STORAGE_KEY);
    localStorage.removeItem(EVENTS_LIST_STORAGE_KEY);
    localStorage.removeItem(BOOKMARKS_STORAGE_KEY);
    localStorage.removeItem(THEME_STORAGE_KEY);
    records = loadRecords();
    COMMUNITY_EVENTS = loadEvents();
    applyTheme('light');
    renderAll();
  });
}

renderAll();
};

function renderAllRecords() {
  const query = searchInput.value.trim().toLowerCase();
  const mat = materialFilter.value;
  const sortBy = sortFilter.value;
  const bm = getBookmarks();

  let filtered = records.filter((r) => {
    const matchesQuery =
      !query ||
      r.contributor.toLowerCase().includes(query) ||
      (r.description && r.description.toLowerCase().includes(query)) ||
      r.zone.toLowerCase().includes(query) ||
      r.material.toLowerCase().includes(query);
    const matchesMat =
      mat === 'All' ||
      (mat === 'Saved' ? bm.records.includes(r.id) : r.material === mat);
    return matchesQuery && matchesMat;
  });

  filtered.sort((a, b) => {
    if (sortBy === 'date-desc') return b.date.localeCompare(a.date);
    if (sortBy === 'date-asc') return a.date.localeCompare(b.date);
    if (sortBy === 'weight-desc') return Number(b.weight) - Number(a.weight);
    if (sortBy === 'category-asc') return a.material.localeCompare(b.material);
    return 0;
  });

  const tbody = document.getElementById('allRecordsBody');
  const emptyState = document.getElementById('recordsEmptyState');

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  tbody.innerHTML = filtered
    .map((r) => {
      const saved = bm.records.includes(r.id);
      return `
      <tr class="record-row-clickable" onclick="openRecordDetail('${r.id}')">
        <td>
          ${r.photo ? `<img class="record-thumb" src="${r.photo}" alt="${escapeHtml(r.contributor)}" />` : ''}
          <strong>${escapeHtml(r.contributor)}</strong>
          ${r.description ? `<div class="record-desc">${escapeHtml(r.description)}</div>` : ''}
        </td>
        <td>${materialBadgeHtml(r.material)}</td>
        <td>${Number(r.weight).toFixed(1)} kg</td>
        <td>${escapeHtml(r.zone)}</td>
        <td>${r.date}</td>
        <td class="text-right">
          <button class="icon-btn ${saved ? 'bookmarked' : ''}" onclick="event.stopPropagation(); toggleBookmark('records', '${r.id}')" title="${saved ? 'Remove bookmark' : 'Save / Bookmark'}" aria-label="Bookmark record">
            <svg viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          </button>
          <button class="icon-btn" onclick="event.stopPropagation(); editRecord('${r.id}')" title="Edit record" aria-label="Edit record">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="icon-btn danger" onclick="event.stopPropagation(); deleteRecord('${r.id}')" title="Delete record" aria-label="Delete record">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </td>
      </tr>
    `;
    })
    .join('');
}

[searchInput, materialFilter, sortFilter].forEach((el) => {
  el.addEventListener('input', renderAllRecords);
  el.addEventListener('change', renderAllRecords);
});

window.deleteRecord = function (id) {
  if (!window.confirm('Are you sure you want to delete this recycling record?')) return;
  records = records.filter((r) => r.id !== id);
  saveRecords(records);
  // Theme & Reset Settings
const THEME_STORAGE_KEY = 'recycla_theme_v1';
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeToggleLabel = document.getElementById('themeToggleLabel');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (themeToggleLabel) {
    themeToggleLabel.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
  }
}

applyTheme(localStorage.getItem(THEME_STORAGE_KEY) || 'light');

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_STORAGE_KEY, next);
    applyTheme(next);
  });
}

const resetSettingsBtn = document.getElementById('resetSettingsBtn');
if (resetSettingsBtn) {
  resetSettingsBtn.addEventListener('click', () => {
    if (!window.confirm('Reset all settings, theme, bookmarks, events, and records to defaults?')) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(EVENTS_STORAGE_KEY);
    localStorage.removeItem(EVENTS_LIST_STORAGE_KEY);
    localStorage.removeItem(BOOKMARKS_STORAGE_KEY);
    localStorage.removeItem(THEME_STORAGE_KEY);
    records = loadRecords();
    COMMUNITY_EVENTS = loadEvents();
    applyTheme('light');
    renderAll();
  });
}

renderAll();
};

// Render Categories
function renderCategories() {
  const grid = document.getElementById('categoriesGrid');
  if (!grid) return;

  const stats = {};
  records.forEach((r) => {
    if (!stats[r.material]) {
      stats[r.material] = { weight: 0, count: 0 };
    }
    stats[r.material].weight += Number(r.weight);
    stats[r.material].count += 1;
  });

  grid.innerHTML = CATEGORY_INFO.map((cat) => {
    const { weight, count } = stats[cat.name] || { weight: 0, count: 0 };
    return `
      <article class="category-card">
        <div class="category-top">
          ${materialBadgeHtml(cat.name)}
          <span class="category-weight">${weight.toFixed(1)} kg</span>
        </div>
        <p class="category-desc">${cat.desc}</p>
        <div class="leader-meta">${count} record${count === 1 ? '' : 's'}</div>
      </article>
    `;
  }).join('');
}

// Render Community Events
function getRsvps() {
  try {
    return JSON.parse(localStorage.getItem(EVENTS_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

window.toggleRsvp = function (eventId) {
  const rsvps = getRsvps();
  const next = rsvps.includes(eventId) ? rsvps.filter((id) => id !== eventId) : [...rsvps, eventId];
  localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(next));
  renderEvents();
};

window.removeEvent = function (eventId) {
  if (!window.confirm('Are you sure you want to remove this event?')) return;
  COMMUNITY_EVENTS = COMMUNITY_EVENTS.filter((ev) => ev.id !== eventId);
  saveEvents(COMMUNITY_EVENTS);
  renderDashboard();
  renderEvents();
};

function renderEvents() {
  const grid = document.getElementById('eventsGrid');
  if (!grid) return;
  const rsvps = getRsvps();
  const bm = getBookmarks();

  if (COMMUNITY_EVENTS.length === 0) {
    grid.innerHTML = '<p class="empty-state">No community events scheduled yet.</p>';
    return;
  }

  grid.innerHTML = COMMUNITY_EVENTS.map((ev) => {
    const joined = rsvps.includes(ev.id);
    const saved = bm.events.includes(ev.id);
    return `
      <article class="event-card">
        <div class="event-top">
          <h3 class="card-title">${escapeHtml(ev.title)}</h3>
          <span class="kpi-badge ${joined ? 'badge-green' : 'badge-blue'}">${joined ? 'Attending' : 'Open'}</span>
        </div>
        <div class="event-meta">
          <span><strong>Date:</strong> ${ev.date} · ${escapeHtml(ev.time)}</span>
          <span><strong>Location:</strong> ${escapeHtml(ev.zone)}</span>
        </div>
        <p class="event-desc">${escapeHtml(ev.desc)}</p>
        <div class="topbar-actions">
          <button class="btn ${joined ? 'btn-secondary' : 'btn-primary'}" onclick="toggleRsvp('${ev.id}')">
            ${joined ? 'Leave Event' : 'Join Event'}
          </button>
          <button class="icon-btn ${saved ? 'bookmarked' : ''}" onclick="toggleBookmark('events', '${ev.id}')" title="${saved ? 'Remove bookmark' : 'Save / Bookmark'}" aria-label="Bookmark event">
            <svg viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          </button>
          <button class="icon-btn danger" onclick="removeEvent('${ev.id}')" title="Remove event" aria-label="Remove event">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </article>
    `;
  }).join('');
}

const eventForm = document.getElementById('eventForm');
const eventDateInput = document.getElementById('eventDateInput');
if (eventDateInput) {
  eventDateInput.value = new Date().toISOString().split('T')[0];
}
if (eventForm) {
  eventForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newEvent = {
      id: `evt-${Date.now()}`,
      title: document.getElementById('eventTitleInput').value.trim(),
      date: eventDateInput.value,
      time: document.getElementById('eventTimeInput').value.trim(),
      zone: document.getElementById('eventZoneInput').value.trim(),
      desc: document.getElementById('eventDescInput').value.trim()
    };
    COMMUNITY_EVENTS.unshift(newEvent);
    saveEvents(COMMUNITY_EVENTS);
    eventForm.reset();
    eventDateInput.value = new Date().toISOString().split('T')[0];
    renderDashboard();
    renderEvents();
  });
}

function readPhotoAsDataUrl(fileInput) {
  return new Promise((resolve) => {
    const file = fileInput && fileInput.files && fileInput.files[0];
    if (!file) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

// Add Record Page Form
const pageRecordForm = document.getElementById('pageRecordForm');
const pageDateInput = document.getElementById('pageDateInput');
if (pageDateInput) {
  pageDateInput.value = new Date().toISOString().split('T')[0];
}
function setFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  const errEl = document.getElementById(`err-${inputId}`);
  if (input) input.classList.toggle('input-error', Boolean(message));
  if (errEl) errEl.textContent = message || '';
}

function validatePageRecordForm() {
  let valid = true;
  const contributor = document.getElementById('pageContributorInput').value.trim();
  const material = document.getElementById('pageMaterialInput').value;
  const weightRaw = document.getElementById('pageWeightInput').value;
  const weight = parseFloat(weightRaw);
  const description = document.getElementById('pageDescriptionInput').value.trim();
  const zone = document.getElementById('pageZoneInput').value.trim();
  const date = document.getElementById('pageDateInput').value;

  if (contributor.length < 2) {
    setFieldError('pageContributorInput', 'Please enter a resident name (at least 2 characters).');
    valid = false;
  } else {
    setFieldError('pageContributorInput', '');
  }

  if (!material) {
    setFieldError('pageMaterialInput', 'Please select a recycling category.');
    valid = false;
  } else {
    setFieldError('pageMaterialInput', '');
  }

  if (!weightRaw || Number.isNaN(weight) || weight <= 0) {
    setFieldError('pageWeightInput', 'Please enter a valid quantity greater than 0 kg.');
    valid = false;
  } else {
    setFieldError('pageWeightInput', '');
  }

  if (description.length < 3) {
    setFieldError('pageDescriptionInput', 'Please enter an item description (at least 3 characters).');
    valid = false;
  } else {
    setFieldError('pageDescriptionInput', '');
  }

  if (zone.length < 2) {
    setFieldError('pageZoneInput', 'Please enter a drop-off location.');
    valid = false;
  } else {
    setFieldError('pageZoneInput', '');
  }

  if (!date) {
    setFieldError('pageDateInput', 'Please select a valid date.');
    valid = false;
  } else {
    setFieldError('pageDateInput', '');
  }

  return valid;
}

if (pageRecordForm) {
  ['pageContributorInput', 'pageMaterialInput', 'pageWeightInput', 'pageDescriptionInput', 'pageZoneInput', 'pageDateInput'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => setFieldError(id, ''));
      el.addEventListener('change', () => setFieldError(id, ''));
    }
  });

  pageRecordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validatePageRecordForm()) return;
    const photo = await readPhotoAsDataUrl(document.getElementById('pagePhotoInput'));
    const newRecord = {
      id: `rec-${Date.now()}`,
      contributor: document.getElementById('pageContributorInput').value.trim(),
      material: document.getElementById('pageMaterialInput').value,
      description: document.getElementById('pageDescriptionInput').value.trim(),
      weight: parseFloat(document.getElementById('pageWeightInput').value),
      zone: document.getElementById('pageZoneInput').value.trim(),
      date: pageDateInput.value,
      photo
    };
    records.unshift(newRecord);
    saveRecords(records);
    pageRecordForm.reset();
    pageDateInput.value = new Date().toISOString().split('T')[0];
    // Theme & Reset Settings
const THEME_STORAGE_KEY = 'recycla_theme_v1';
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeToggleLabel = document.getElementById('themeToggleLabel');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (themeToggleLabel) {
    themeToggleLabel.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
  }
}

applyTheme(localStorage.getItem(THEME_STORAGE_KEY) || 'light');

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_STORAGE_KEY, next);
    applyTheme(next);
  });
}

const resetSettingsBtn = document.getElementById('resetSettingsBtn');
if (resetSettingsBtn) {
  resetSettingsBtn.addEventListener('click', () => {
    if (!window.confirm('Reset all settings, theme, bookmarks, events, and records to defaults?')) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(EVENTS_STORAGE_KEY);
    localStorage.removeItem(EVENTS_LIST_STORAGE_KEY);
    localStorage.removeItem(BOOKMARKS_STORAGE_KEY);
    localStorage.removeItem(THEME_STORAGE_KEY);
    records = loadRecords();
    COMMUNITY_EVENTS = loadEvents();
    applyTheme('light');
    renderAll();
  });
}

renderAll();
    switchView('records');
  });
}

// Modal Logic
const modal = document.getElementById('recordModal');
const recordForm = document.getElementById('recordForm');
const dateInput = document.getElementById('dateInput');
const modalTitle = document.getElementById('modalTitle');
let editingRecordId = null;

function openModal() {
  editingRecordId = null;
  if (modalTitle) modalTitle.textContent = 'Log Recycling Drop-Off';
  dateInput.value = new Date().toISOString().split('T')[0];
  modal.hidden = false;
  document.getElementById('contributorInput').focus();
}

window.editRecord = function (id) {
  const r = records.find((item) => item.id === id);
  if (!r) return;
  editingRecordId = id;
  if (modalTitle) modalTitle.textContent = 'Edit Recycling Record';
  document.getElementById('contributorInput').value = r.contributor;
  document.getElementById('materialInput').value = r.material;
  document.getElementById('weightInput').value = r.weight;
  document.getElementById('descriptionInput').value = r.description || '';
  document.getElementById('zoneInput').value = r.zone;
  dateInput.value = r.date;
  modal.hidden = false;
  document.getElementById('contributorInput').focus();
};

function closeModal() {
  editingRecordId = null;
  modal.hidden = true;
  recordForm.reset();
}

document.getElementById('openModalBtn').addEventListener('click', openModal);
document.getElementById('closeModalBtn').addEventListener('click', closeModal);
document.getElementById('cancelModalBtn').addEventListener('click', closeModal);

modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

recordForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const photo = await readPhotoAsDataUrl(document.getElementById('photoInput'));

  if (editingRecordId) {
    const idx = records.findIndex((item) => item.id === editingRecordId);
    if (idx !== -1) {
      records[idx] = {
        ...records[idx],
        contributor: document.getElementById('contributorInput').value.trim(),
        material: document.getElementById('materialInput').value,
        description: document.getElementById('descriptionInput').value.trim(),
        weight: parseFloat(document.getElementById('weightInput').value),
        zone: document.getElementById('zoneInput').value.trim(),
        date: dateInput.value,
        photo: photo || records[idx].photo || null
      };
    }
  } else {
    const newRecord = {
      id: `rec-${Date.now()}`,
      contributor: document.getElementById('contributorInput').value.trim(),
      material: document.getElementById('materialInput').value,
      description: document.getElementById('descriptionInput').value.trim(),
      weight: parseFloat(document.getElementById('weightInput').value),
      zone: document.getElementById('zoneInput').value.trim(),
      date: dateInput.value,
      photo
    };
    records.unshift(newRecord);
  }

  saveRecords(records);
  closeModal();
  // Theme & Reset Settings
const THEME_STORAGE_KEY = 'recycla_theme_v1';
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeToggleLabel = document.getElementById('themeToggleLabel');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (themeToggleLabel) {
    themeToggleLabel.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
  }
}

applyTheme(localStorage.getItem(THEME_STORAGE_KEY) || 'light');

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_STORAGE_KEY, next);
    applyTheme(next);
  });
}

const resetSettingsBtn = document.getElementById('resetSettingsBtn');
if (resetSettingsBtn) {
  resetSettingsBtn.addEventListener('click', () => {
    if (!window.confirm('Reset all settings, theme, bookmarks, events, and records to defaults?')) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(EVENTS_STORAGE_KEY);
    localStorage.removeItem(EVENTS_LIST_STORAGE_KEY);
    localStorage.removeItem(BOOKMARKS_STORAGE_KEY);
    localStorage.removeItem(THEME_STORAGE_KEY);
    records = loadRecords();
    COMMUNITY_EVENTS = loadEvents();
    applyTheme('light');
    renderAll();
  });
}

renderAll();
});

// Export CSV
document.getElementById('exportCsvBtn').addEventListener('click', () => {
  const headers = ['Contributor', 'Material', 'Weight (kg)', 'Zone', 'Date'];
  const rows = records.map((r) => [
    `"${r.contributor.replace(/"/g, '""')}"`,
    r.material,
    r.weight,
    `"${r.zone.replace(/"/g, '""')}"`,
    r.date
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `recycla-records-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

// Record Details Modal
const detailModal = document.getElementById('detailModal');
const detailModalBody = document.getElementById('detailModalBody');

window.openRecordDetail = function (id) {
  const r = records.find((item) => item.id === id);
  if (!r || !detailModal || !detailModalBody) return;

  detailModalBody.innerHTML = `
    ${r.photo ? `<img class="detail-photo" src="${r.photo}" alt="${escapeHtml(r.contributor)}" />` : ''}
    <div class="detail-grid">
      <div class="detail-item">
        <span class="detail-label">Resident Name</span>
        <span class="detail-value">${escapeHtml(r.contributor)}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Category</span>
        <span class="detail-value">${materialBadgeHtml(r.material)}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Quantity</span>
        <span class="detail-value">${Number(r.weight).toFixed(1)} kg</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Date</span>
        <span class="detail-value">${r.date}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Location</span>
        <span class="detail-value">${escapeHtml(r.zone)}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Photo</span>
        <span class="detail-value">${r.photo ? 'Attached above' : 'No photo'}</span>
      </div>
    </div>
    ${
      r.description
        ? `<div class="detail-item">
             <span class="detail-label">Item Description</span>
             <span class="detail-value">${escapeHtml(r.description)}</span>
           </div>`
        : ''
    }
  `;
  detailModal.hidden = false;
};

if (detailModal) {
  document.getElementById('closeDetailModalBtn').addEventListener('click', () => {
    detailModal.hidden = true;
  });
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) detailModal.hidden = true;
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderAll() {
  renderDashboard();
  renderAllRecords();
  renderCategories();
  renderEvents();
}

// Theme & Reset Settings
const THEME_STORAGE_KEY = 'recycla_theme_v1';
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeToggleLabel = document.getElementById('themeToggleLabel');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (themeToggleLabel) {
    themeToggleLabel.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
  }
}

applyTheme(localStorage.getItem(THEME_STORAGE_KEY) || 'light');

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_STORAGE_KEY, next);
    applyTheme(next);
  });
}

const resetSettingsBtn = document.getElementById('resetSettingsBtn');
if (resetSettingsBtn) {
  resetSettingsBtn.addEventListener('click', () => {
    if (!window.confirm('Reset all settings, theme, bookmarks, events, and records to defaults?')) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(EVENTS_STORAGE_KEY);
    localStorage.removeItem(EVENTS_LIST_STORAGE_KEY);
    localStorage.removeItem(BOOKMARKS_STORAGE_KEY);
    localStorage.removeItem(THEME_STORAGE_KEY);
    records = loadRecords();
    COMMUNITY_EVENTS = loadEvents();
    applyTheme('light');
    renderAll();
  });
}

renderAll();
