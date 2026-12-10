const $ = (id) => document.getElementById(id);
const ASSET = 'assets/';
const STORAGE_KEY = 'alphaLifaData';
const STORAGE_VERSION_KEY = 'alphaLifaSchemaVersion';
const PREFERENCES_KEY = 'alphaLifaPreferences';
const APP_VERSION = '17.0.0';

const defaultData = {
  tasks: [
    { id: 1, text: 'Finish daily tasks', done: true },
    { id: 2, text: 'Water the plants', done: false },
    { id: 3, text: 'Review weekly goals', done: true },
    { id: 4, text: 'Prepare for tomorrow', done: true },
    { id: 5, text: 'Read for 15 minutes', done: false },
    { id: 6, text: 'Tidy my workspace', done: false }
  ],
  habits: [
    { id: 1, text: 'Drink enough water', done: true },
    { id: 2, text: 'Move your body', done: true },
    { id: 3, text: 'Read for 15 minutes', done: false },
    { id: 4, text: 'Write in my journal', done: false }
  ],
  schedule: [{ id: 1, time: '4:00 PM', text: 'Next scheduled activity', done: false }],
  journal: [],
  notes: [],
  calendarEntries: [],
  calendarTodos: [],
  calendarNotes: '',
  timeIns: []
};

function cloneDefaults() { return JSON.parse(JSON.stringify(defaultData)); }
function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return cloneDefaults();
    const parsed = JSON.parse(stored);
    const wasEmptyOldInstall = localStorage.getItem(STORAGE_VERSION_KEY) !== '6'
      && ['tasks', 'habits', 'schedule'].every((key) => !Array.isArray(parsed[key]) || parsed[key].length === 0);
    if (wasEmptyOldInstall) return cloneDefaults();
    const defaults = cloneDefaults();
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : defaults.tasks,
      habits: Array.isArray(parsed.habits) ? parsed.habits : defaults.habits,
      schedule: Array.isArray(parsed.schedule) ? parsed.schedule : defaults.schedule,
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      calendarEntries: Array.isArray(parsed.calendarEntries) ? parsed.calendarEntries : [],
      calendarTodos: Array.isArray(parsed.calendarTodos) ? parsed.calendarTodos : [],
      calendarNotes: typeof parsed.calendarNotes === 'string' ? parsed.calendarNotes : '',
      timeIns: Array.isArray(parsed.timeIns) ? parsed.timeIns : []
    };
  } catch { return cloneDefaults(); }
}

let data = loadData();

const defaultPreferences = {
  sceneMode: 'automatic',
  manualScene: 'morning',
  colorTheme: 'light',
  animationIntensity: 'balanced'
};
function loadPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFERENCES_KEY) || '{}');
    const legacyScene = localStorage.getItem('alphaLifaBackground');
    const migratedMode = legacyScene && legacyScene !== 'auto' ? 'manual' : 'automatic';
    const migratedScene = ['morning', 'afternoon', 'evening'].includes(legacyScene) ? legacyScene : 'morning';
    const prefs = { ...defaultPreferences, ...saved };
    if (!saved.sceneMode && legacyScene) {
      prefs.sceneMode = migratedMode;
      prefs.manualScene = migratedScene;
    }
    if (!['automatic', 'manual'].includes(prefs.sceneMode)) prefs.sceneMode = 'automatic';
    if (!['morning', 'afternoon', 'evening'].includes(prefs.manualScene)) prefs.manualScene = 'morning';
    if (!['light', 'blue', 'green', 'night'].includes(prefs.colorTheme)) prefs.colorTheme = 'light';
    if (!['balanced', 'reduced', 'off'].includes(prefs.animationIntensity)) prefs.animationIntensity = 'balanced';
    return prefs;
  } catch {
    return { ...defaultPreferences };
  }
}
let preferences = loadPreferences();
let activeView = 'home';
let toastTimer;

const dayScenes = {
  morning: {
    greeting: 'Good morning! \u2661',
    message: 'A fresh day is waiting for you. Make it lovely.',
    icon: '\u{1F338}',
    background: 'garden-morning.webp',
    mobileBackground: 'garden-morning-mobile.gif',
    characters: 'characters-morning.gif'
  },
  afternoon: {
    greeting: 'Good afternoon! \u2661',
    message: 'Pause, smile, and enjoy the little things.',
    icon: '\u2600',
    background: 'garden-afternoon.webp',
    mobileBackground: 'garden-afternoon-mobile.gif',
    characters: 'characters-afternoon.gif'
  },
  evening: {
    greeting: 'Good evening! \u2661',
    message: 'You did your best today. Rest, relax, and recharge.',
    icon: '\u263e',
    background: 'garden-night.webp',
    mobileBackground: 'garden-night.webp',
    characters: 'characters-evening.gif'
  }
};

function period() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  return 'evening';
}
function setImageIfChanged(element, path) {
  if (element && !element.getAttribute('src')?.endsWith(path)) element.src = ASSET + path;
}
let atmospherePeriod = '';
function randomBetween(min, max) { return min + Math.random() * (max - min); }
function renderGardenAtmosphere(currentPeriod) {
  const host = $('gardenAtmosphere');
  if (!host || atmospherePeriod === currentPeriod) return;
  atmospherePeriod = currentPeriod;
  host.replaceChildren();
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Keep the garden calm: a small number of petals/leaves follow slow, downward paths.
  if (preferences.animationIntensity === 'off') return;
  const balancedCounts = {
    morning: { petals: 7, leaves: 3, fireflies: 0 },
    afternoon: { petals: 6, leaves: 4, fireflies: 0 },
    evening: { petals: 5, leaves: 2, fireflies: 4 }
  };
  const reducedCounts = {
    morning: { petals: 2, leaves: 1, fireflies: 0 },
    afternoon: { petals: 2, leaves: 1, fireflies: 0 },
    evening: { petals: 1, leaves: 1, fireflies: 1 }
  };
  const counts = (preferences.animationIntensity === 'reduced' ? reducedCounts : balancedCounts)[currentPeriod];

  function addFallingParticle(kind, index) {
    const particle = document.createElement('span');
    particle.className = `garden-particle ${kind}`;
    const shape = document.createElement('i');
    particle.append(shape);
    const size = kind === 'leaf' ? randomBetween(9, 14) : randomBetween(7, 11);
    const drift = kind === 'leaf' ? 34 : 25;
    const left = Math.random() < .5 ? randomBetween(1, 22) : randomBetween(78, 99);
    particle.style.setProperty('--left', `${left.toFixed(2)}%`);
    particle.style.setProperty('--size', `${size.toFixed(1)}px`);
    const reducedMotion = preferences.animationIntensity === 'reduced';
    particle.style.setProperty('--duration', `${randomBetween(reducedMotion ? 36 : (kind === 'leaf' ? 24 : 20), reducedMotion ? 48 : (kind === 'leaf' ? 34 : 30)).toFixed(1)}s`);
    particle.style.setProperty('--flutter', `${randomBetween(reducedMotion ? 10 : 5.5, reducedMotion ? 15 : 9.0).toFixed(1)}s`);
    particle.style.setProperty('--delay', `-${randomBetween(0, 28).toFixed(1)}s`);
    particle.style.setProperty('--drift-mid', `${randomBetween(-drift * .55, drift * .55).toFixed(0)}px`);
    particle.style.setProperty('--drift-end', `${randomBetween(-drift, drift).toFixed(0)}px`);
    particle.style.setProperty('--drift-final', `${randomBetween(-drift * 1.3, drift * 1.3).toFixed(0)}px`);
    particle.style.setProperty('--spin', `${randomBetween(kind === 'leaf' ? 170 : 110, kind === 'leaf' ? 330 : 250).toFixed(0)}deg`);
    particle.style.setProperty('--opacity', randomBetween(.24, .42).toFixed(2));
    particle.dataset.particle = `${kind}-${index}`;
    host.append(particle);
  }

  for (let i = 0; i < counts.petals; i++) addFallingParticle('petal', i);
  for (let i = 0; i < counts.leaves; i++) addFallingParticle('leaf', i);

  for (let i = 0; i < counts.fireflies; i++) {
    const light = document.createElement('span');
    light.className = 'firefly';
    const lightEdge = Math.random() < .5 ? randomBetween(6, 19) : randomBetween(81, 94);
    light.style.setProperty('--left', `${lightEdge.toFixed(2)}%`);
    light.style.setProperty('--top', `${randomBetween(48, 88).toFixed(2)}%`);
    light.style.setProperty('--duration', `${randomBetween(8, 13).toFixed(1)}s`);
    light.style.setProperty('--delay', `-${randomBetween(0, 8).toFixed(1)}s`);
    light.style.setProperty('--drift-end', `${randomBetween(-8, 8).toFixed(0)}px`);
    light.style.setProperty('--drift-y', `${randomBetween(-6, 6).toFixed(0)}px`);
    host.append(light);
  }
}

function savePreferences() {
  localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  // Keep the old key readable by V12 installations that may be rolled back.
  localStorage.setItem('alphaLifaBackground', preferences.sceneMode === 'automatic' ? 'auto' : preferences.manualScene);
}
function getActivePeriod() {
  return preferences.sceneMode === 'automatic' ? period() : preferences.manualScene;
}
function applyAppearanceSettings() {
  document.body.dataset.colorTheme = preferences.colorTheme;
  document.body.dataset.animation = preferences.animationIntensity;
  const themeColors = { light: '#f8e2e8', blue: '#e5f1fc', green: '#e8f3df', night: '#252238' };
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', themeColors[preferences.colorTheme] || themeColors.light);
}
function setDayScene() {
  // Automatic mode follows local device time. Manual mode applies one complete scene.
  const activePeriod = getActivePeriod();
  const scene = dayScenes[activePeriod] || dayScenes[period()];

  document.documentElement.style.setProperty('--scene-image', `url("${ASSET + scene.background}")`);
  document.documentElement.style.setProperty('--scene-image-mobile', `url("${ASSET + scene.mobileBackground}")`);
  document.body.dataset.period = activePeriod;
  document.body.dataset.sceneMode = preferences.sceneMode;
  applyAppearanceSettings();
  renderGardenAtmosphere(activePeriod);
  $('heroCard').dataset.period = activePeriod;
  $('focusCard').dataset.period = activePeriod;
  $('greeting').textContent = scene.greeting;
  $('greetingMessage').textContent = scene.message;
  $('timeIcon').textContent = scene.icon;
  setImageIfChanged($('characterArt'), scene.characters);
  // The small focus sticker is the separate character GIF supplied by the user.
  setImageIfChanged($('focusArt'), 'focus-characters.gif');
  if ($('characterArt')) {
    $('characterArt').alt = activePeriod === 'morning'
      ? 'Bubu and Dudu reading together in the morning'
      : activePeriod === 'afternoon'
        ? 'Bubu and Dudu playing together in the afternoon'
        : 'Bubu and Dudu enjoying evening tea';
  }
  const now = new Date();
  $('todayDate').textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  $('todayDate').title = now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  $('timeInLabel').textContent = data.timeIns.length ? `Last: ${data.timeIns[data.timeIns.length - 1]}` : 'Start your day';
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  localStorage.setItem(STORAGE_VERSION_KEY, '6');
  renderStats();
}
function renderStats() {
  const taskDone = data.tasks.filter((task) => task.done).length;
  const habitDone = data.habits.filter((habit) => habit.done).length;
  $('taskCount').textContent = `${taskDone} / ${data.tasks.length}`;
  $('habitCount').textContent = `${habitDone} / ${data.habits.length}`;
  $('scheduleCount').textContent = data.schedule.length;
  $('taskProgress').style.width = `${data.tasks.length ? taskDone / data.tasks.length * 100 : 0}%`;
  $('habitProgress').style.width = `${data.habits.length ? habitDone / data.habits.length * 100 : 0}%`;
  $('scheduleProgress').style.width = `${data.schedule.length ? Math.min(data.schedule.length / 4 * 100, 100) : 0}%`;
}
function makeFocusTask(task) {
  const row = document.createElement('label');
  row.className = `focus-row${task.done ? ' done' : ''}`;
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = Boolean(task.done);
  checkbox.addEventListener('change', () => { task.done = checkbox.checked; save(); renderFocus(); });
  const text = document.createElement('span');
  text.className = 'focus-text';
  text.textContent = task.text;
  row.append(checkbox, text);
  return row;
}
function makeFocusSchedule(item) {
  const row = document.createElement('label');
  row.className = `focus-row${item.done ? ' done' : ''}`;
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = Boolean(item.done);
  checkbox.addEventListener('change', () => { item.done = checkbox.checked; save(); renderFocus(); });
  const text = document.createElement('span');
  text.className = 'focus-text';
  text.textContent = item.text || 'Next scheduled activity';
  const time = document.createElement('span');
  time.className = 'focus-time';
  time.textContent = `\u25f7 ${item.time}`;
  row.append(checkbox, text, time);
  return row;
}
function renderFocus() {
  const list = $('focusList');
  list.replaceChildren();
  data.tasks.slice(0, 2).forEach((task) => list.append(makeFocusTask(task)));
  if (data.schedule.length) list.append(makeFocusSchedule(data.schedule[0]));
  if (!list.children.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'Your focus list is clear. Add a task when you are ready. \u2661';
    list.append(empty);
  }
}
function renderAll() { setDayScene(); renderStats(); renderFocus(); }
function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}
function makeHeading(text) {
  const heading = document.createElement('h3');
  heading.style.cssText = 'font-family:Baloo 2;margin:14px 0 5px';
  heading.textContent = text;
  return heading;
}
function makeCollection(title, items, type) {
  const wrap = document.createElement('section');
  wrap.append(makeHeading(title));
  const list = document.createElement('div');
  list.className = 'content-list';
  if (!items.length) list.innerHTML = '<div class="empty-state">Nothing here yet.</div>';
  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'content-item';
    const left = document.createElement('label');
    left.style.cssText = 'display:flex;align-items:center;gap:9px;flex:1';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(item.done);
    checkbox.addEventListener('change', () => { item.done = checkbox.checked; save(); renderFocus(); openPanel(activeView); });
    const text = document.createElement('span');
    text.textContent = item.text;
    if (item.done) text.style.textDecoration = 'line-through';
    left.append(checkbox, text);
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = () => {
      data[type === 'task' ? 'tasks' : 'habits'] = items.filter((entry) => entry.id !== item.id);
      save(); renderFocus(); openPanel(activeView);
    };
    row.append(left, remove);
    list.append(row);
  });
  wrap.append(list);
  const form = document.createElement('form');
  form.className = 'inline-form';
  form.innerHTML = `<input name="item" placeholder="Add ${type === 'task' ? 'a task' : 'a habit'}" aria-label="New ${type}" required><button class="primary-btn">Add</button>`;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = String(new FormData(form).get('item')).trim();
    if (!value) return;
    items.push({ id: Date.now(), text: value, done: false });
    save(); renderFocus(); openPanel(activeView);
  });
  wrap.append(form);
  return wrap;
}
function makeSchedule() {
  const wrap = document.createElement('div');
  wrap.className = 'content-list';
  if (!data.schedule.length) wrap.innerHTML = '<div class="empty-state">No activities planned yet.</div>';
  data.schedule.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'content-item';
    const info = document.createElement('div');
    const time = document.createElement('b'); time.textContent = item.time;
    const text = document.createElement('div'); text.textContent = item.text;
    info.append(time, text);
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = () => { data.schedule = data.schedule.filter((entry) => entry.id !== item.id); save(); renderFocus(); openPanel(activeView); };
    row.append(info, remove); wrap.append(row);
  });
  return wrap;
}

const pageCatalog = {
  calendar: { title: 'Calendar', icon: '▦', sticker: '01-calendar.png', description: 'See your days, dates, and plans in one place.' },
  tasks: { title: 'Tasks', icon: '✓', sticker: '02-tasks.png', description: 'Keep track of the things you want to accomplish.' },
  schedules: { title: 'Schedules', icon: '◷', sticker: '03-schedules.png', description: 'Choose when your activities happen throughout the day.' },
  habits: { title: 'Habits', icon: '🌱', sticker: '04-habits.png', description: 'Build small routines through steady repetition.' },
  money: { title: 'Money', icon: '₱', sticker: '05-money.png', description: 'Keep your wallets, income, and expenses organized.' },
  savings: { title: 'Savings', icon: '♡', sticker: '06-savings.png', description: 'Keep your savings goals and progress together.' },
  debt: { title: 'Debt Tracker', icon: '▤', sticker: '07-debt-tracker.png', description: 'Organize payment dates, installments, and balances.' },
  health: { title: 'Health', icon: '♡', sticker: '08-health.png', description: 'Bring health routines and personal care together.' },
  goals: { title: 'Goals', icon: '★', sticker: '09-goals.png', description: 'Turn bigger dreams into clear milestones.' },
  notes: { title: 'Notes', icon: '✎', sticker: '10-notes.png', description: 'Keep quick thoughts, ideas, and reminders.' },
  journalPage: { title: 'Journal', icon: '▧', sticker: '11-journal.png', description: 'Save memories and reflect on your day.' },
  bible: { title: 'Bible', icon: '✝', sticker: '12-bible.png', description: 'Make space for Bible reading and devotional notes.' }
};
const pageGroups = {
  plan: [
    ['calendar', 'Dates and holidays'], ['tasks', 'Things to accomplish'],
    ['schedules', 'Activities by time'], ['habits', 'Daily routines']
  ],
  journal: [
    ['notes', 'Quick thoughts and reminders'], ['journalPage', 'Daily memories and reflections'],
    ['bible', 'Reading and devotion']
  ],
  more: [
    ['money', 'Wallets, income, and expenses'], ['savings', 'Savings goals'],
    ['debt', 'Installments and due dates'], ['health', 'Wellness and personal care'],
    ['goals', 'Milestones and progress']
  ]
};
function makePageCard(key, subtitle) {
  const page = pageCatalog[key];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'page-link-card';
  button.dataset.page = key;
  const symbol = document.createElement('span'); symbol.className = 'page-link-icon'; symbol.textContent = page.icon;
  const copy = document.createElement('span'); copy.className = 'page-link-copy';
  const title = document.createElement('b'); title.textContent = page.title;
  const note = document.createElement('small'); note.textContent = subtitle;
  copy.append(title, note);
  const arrow = document.createElement('span'); arrow.className = 'page-link-arrow'; arrow.textContent = '›';
  button.append(symbol, copy, arrow);
  button.addEventListener('click', () => openPanel(key));
  return button;
}
function renderPageHub(host, group) {
  const titles = {
    plan: ['Plan your days', 'A calm place for dates, tasks, schedules, and habits.'],
    journal: ['Keep what matters', 'Your notes, memories, and faith journal.'],
    more: ['Your little tools', 'Explore the other parts of your personal space.']
  };
  const intro = document.createElement('div'); intro.className = 'hub-intro';
  const h = document.createElement('h3'); h.textContent = titles[group][0];
  const p = document.createElement('p'); p.textContent = titles[group][1];
  intro.append(h,p); host.append(intro);
  const grid = document.createElement('div'); grid.className = 'page-link-grid';
  pageGroups[group].forEach(([key, subtitle]) => grid.append(makePageCard(key, subtitle)));
  host.append(grid);
}
function renderPageHero(host, key) {
  const page = pageCatalog[key];
  const hero = document.createElement('div'); hero.className = 'page-hero';
  const img = document.createElement('img');
  img.className = 'page-sticker';
  img.src = `${ASSET}stickers/${page.sticker}`;
  img.alt = `${page.title} Bubu and Dudu illustration`;
  img.loading = 'lazy';
  const copy = document.createElement('div'); copy.className = 'page-hero-copy';
  const title = document.createElement('h3'); title.textContent = page.title;
  const desc = document.createElement('p'); desc.textContent = page.description;
  copy.append(title, desc); hero.append(img, copy); host.append(hero);
}

let calendarCursor = new Date();
calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth(), 1);
let selectedCalendarDate = dateKey(new Date());

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function formatCalendarDate(key, options = { weekday: 'long', month: 'long', day: 'numeric' }) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, options);
}
function renderCalendar(host) {
  const root = document.createElement('section');
  root.className = 'floral-calendar';
  const main = document.createElement('div');
  main.className = 'floral-calendar-main';
  const side = document.createElement('aside');
  side.className = 'floral-calendar-side';

  const top = document.createElement('div');
  top.className = 'floral-calendar-top';
  const monthHeading = document.createElement('div');
  monthHeading.className = 'floral-month-heading';
  const kicker = document.createElement('span');
  kicker.textContent = 'YOUR PLANS AT A GLANCE';
  const title = document.createElement('h3');
  title.textContent = calendarCursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  monthHeading.append(kicker, title);

  const controls = document.createElement('div');
  controls.className = 'floral-calendar-controls';
  const prev = document.createElement('button');
  prev.type = 'button'; prev.textContent = '‹'; prev.setAttribute('aria-label', 'Previous month');
  const today = document.createElement('button');
  today.type = 'button'; today.textContent = 'This month'; today.className = 'calendar-today-btn';
  const next = document.createElement('button');
  next.type = 'button'; next.textContent = '›'; next.setAttribute('aria-label', 'Next month');
  prev.addEventListener('click', () => { calendarCursor.setMonth(calendarCursor.getMonth() - 1); openPanel('calendar'); });
  next.addEventListener('click', () => { calendarCursor.setMonth(calendarCursor.getMonth() + 1); openPanel('calendar'); });
  today.addEventListener('click', () => { calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1); selectedCalendarDate = dateKey(new Date()); openPanel('calendar'); });
  controls.append(prev, today, next);
  top.append(monthHeading, controls);

  const grid = document.createElement('div');
  grid.className = 'floral-month-grid';
  ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].forEach(day => {
    const label = document.createElement('div'); label.className = 'floral-weekday'; label.textContent = day; grid.append(label);
  });

  const first = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7; // Monday-first calendar.
  const daysInMonth = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 0).getDate();
  const rows = Math.ceil((offset + daysInMonth) / 7);
  const todayKey = dateKey(new Date());

  for (let cell = 0; cell < rows * 7; cell++) {
    const dayNumber = cell - offset + 1;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'floral-date-tile';
    if (dayNumber < 1 || dayNumber > daysInMonth) {
      tile.classList.add('outside-month');
      tile.disabled = true;
      grid.append(tile);
      continue;
    }
    const date = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth(), dayNumber);
    const key = dateKey(date);
    if (key === todayKey) tile.classList.add('is-today');
    if (key === selectedCalendarDate) tile.classList.add('is-selected');
    const number = document.createElement('span'); number.className = 'floral-date-number'; number.textContent = String(dayNumber);
    tile.append(number);
    const entries = data.calendarEntries.filter(item => item.date === key);
    entries.slice(0, 2).forEach(item => {
      const chip = document.createElement('span'); chip.className = 'floral-event-chip'; chip.textContent = item.title;
      tile.append(chip);
    });
    if (entries.length > 2) {
      const more = document.createElement('small'); more.className = 'floral-more-count'; more.textContent = `+${entries.length - 2} more`; tile.append(more);
    }
    tile.addEventListener('click', () => { selectedCalendarDate = key; openPanel('calendar'); });
    grid.append(tile);
  }
  main.append(top, grid);

  const selectedLabel = document.createElement('div');
  selectedLabel.className = 'floral-selected-date';
  selectedLabel.textContent = `Selected: ${formatCalendarDate(selectedCalendarDate)}`;
  const eventForm = document.createElement('form');
  eventForm.className = 'floral-event-form';
  eventForm.innerHTML = '<input name="eventTitle" maxlength="70" placeholder="Add an activity to this date..." required><input name="eventTime" type="time" aria-label="Activity time"><button type="submit">Add</button>';
  eventForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(eventForm);
    const text = String(values.get('eventTitle') || '').trim();
    if (!text) return;
    data.calendarEntries.push({ id: Date.now(), date: selectedCalendarDate, title: text, time: String(values.get('eventTime') || '') });
    save(); openPanel('calendar'); showToast('Added to your calendar. ♡');
  });
  const dayEvents = document.createElement('div');
  dayEvents.className = 'floral-day-events';
  const eventHeading = document.createElement('h4'); eventHeading.textContent = 'DATE DETAILS';
  dayEvents.append(eventHeading, selectedLabel, eventForm);
  const selectedEntries = data.calendarEntries.filter(item => item.date === selectedCalendarDate);
  if (!selectedEntries.length) {
    const empty = document.createElement('p'); empty.className = 'floral-empty'; empty.textContent = 'A little space for this day. Add a plan above. ✿'; dayEvents.append(empty);
  } else {
    selectedEntries.forEach(item => {
      const row = document.createElement('div'); row.className = 'floral-entry-row';
      const copy = document.createElement('div');
      const name = document.createElement('b'); name.textContent = item.title;
      const time = document.createElement('small'); time.textContent = item.time ? new Date(`2000-01-01T${item.time}`).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}) : 'Any time';
      copy.append(name, time);
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', `Remove ${item.title}`);
      remove.addEventListener('click', () => { data.calendarEntries = data.calendarEntries.filter(entry => entry.id !== item.id); save(); openPanel('calendar'); });
      row.append(copy, remove); dayEvents.append(row);
    });
  }
  main.append(dayEvents);

  const todoCard = document.createElement('section'); todoCard.className = 'floral-side-card';
  const todoTitle = document.createElement('h3'); todoTitle.textContent = 'TO DO';
  const todoList = document.createElement('div'); todoList.className = 'floral-todo-list';
  if (!data.calendarTodos.length) {
    const empty = document.createElement('p'); empty.className = 'floral-empty'; empty.textContent = 'Your little reminders will appear here.'; todoList.append(empty);
  }
  data.calendarTodos.forEach(item => {
    const label = document.createElement('label'); label.className = `floral-todo-item${item.done ? ' is-done' : ''}`;
    const check = document.createElement('input'); check.type = 'checkbox'; check.checked = Boolean(item.done);
    check.addEventListener('change', () => { item.done = check.checked; save(); openPanel('calendar'); });
    const text = document.createElement('span'); text.textContent = item.text;
    const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', `Remove ${item.text}`);
    remove.addEventListener('click', () => { data.calendarTodos = data.calendarTodos.filter(entry => entry.id !== item.id); save(); openPanel('calendar'); });
    label.append(check, text, remove); todoList.append(label);
  });
  const todoForm = document.createElement('form'); todoForm.className = 'floral-side-form';
  todoForm.innerHTML = '<input name="todo" maxlength="90" placeholder="Add a to-do..." required><button type="submit" aria-label="Add to-do">+</button>';
  todoForm.addEventListener('submit', event => {
    event.preventDefault(); const value = String(new FormData(todoForm).get('todo') || '').trim(); if (!value) return;
    data.calendarTodos.push({ id: Date.now(), text: value, done: false }); save(); openPanel('calendar');
  });
  todoCard.append(todoTitle, todoList, todoForm);

  const notesCard = document.createElement('section'); notesCard.className = 'floral-side-card floral-notes-card';
  const notesTitle = document.createElement('h3'); notesTitle.textContent = 'NOTES';
  const notes = document.createElement('textarea'); notes.className = 'floral-calendar-notes'; notes.placeholder = 'Write a little note for this month...'; notes.value = data.calendarNotes || '';
  notes.addEventListener('change', () => { data.calendarNotes = notes.value; save(); showToast('Calendar notes saved. ♡'); });
  notes.addEventListener('blur', () => { if (data.calendarNotes !== notes.value) { data.calendarNotes = notes.value; save(); } });
  notesCard.append(notesTitle, notes);

  side.append(todoCard, notesCard);
  root.append(main, side);
  host.append(root);
}


let taskViewFilter = 'all';
let taskSearchTerm = '';

function renderTasksPage(host) {
  const tasks = Array.isArray(data.tasks) ? data.tasks : [];
  const completed = tasks.filter(task => task.done).length;
  const pending = tasks.length - completed;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;

  const overview = document.createElement('section');
  overview.className = 'tasks-overview';
  const overviewTop = document.createElement('div');
  overviewTop.className = 'tasks-overview-top';
  const overviewCopy = document.createElement('div');
  const eyebrow = document.createElement('span'); eyebrow.className = 'tasks-eyebrow'; eyebrow.textContent = 'A LITTLE PROGRESS ADDS UP';
  const heading = document.createElement('h3'); heading.textContent = 'Your task progress';
  const sub = document.createElement('p'); sub.textContent = `${completed} completed · ${pending} left to do`;
  overviewCopy.append(eyebrow, heading, sub);
  const percent = document.createElement('strong'); percent.className = 'tasks-percent'; percent.textContent = `${progress}%`;
  overviewTop.append(overviewCopy, percent);
  const track = document.createElement('div'); track.className = 'tasks-progress-track';
  const fill = document.createElement('span'); fill.style.width = `${progress}%`; track.append(fill);
  const stats = document.createElement('div'); stats.className = 'tasks-mini-stats';
  [['All tasks', tasks.length], ['To do', pending], ['Completed', completed]].forEach(([label, value]) => {
    const item = document.createElement('div'); item.className = 'tasks-mini-stat';
    const number = document.createElement('b'); number.textContent = String(value);
    const caption = document.createElement('small'); caption.textContent = label;
    item.append(number, caption); stats.append(item);
  });
  overview.append(overviewTop, track, stats);

  const addCard = document.createElement('section'); addCard.className = 'tasks-add-card';
  const addHeading = document.createElement('div'); addHeading.className = 'tasks-section-heading';
  const addTitle = document.createElement('h3'); addTitle.textContent = 'Add a task';
  const addHint = document.createElement('span'); addHint.textContent = 'Make it small and doable';
  addHeading.append(addTitle, addHint);
  const form = document.createElement('form'); form.className = 'tasks-add-form';
  form.innerHTML = `
    <input name="taskTitle" maxlength="100" placeholder="What would you like to accomplish?" aria-label="Task name" required>
    <div class="tasks-form-row">
      <label>Due date<input name="dueDate" type="date"></label>
      <label>Priority<select name="priority"><option value="normal">Normal</option><option value="high">High</option><option value="low">Low</option></select></label>
      <label>Category<select name="category"><option value="Personal">Personal</option><option value="Work">Work</option><option value="Study">Study</option><option value="Health">Health</option><option value="Home">Home</option><option value="Other">Other</option></select></label>
      <button class="primary-btn" type="submit">＋ Add task</button>
    </div>`;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(form);
    const text = String(values.get('taskTitle') || '').trim();
    if (!text) return;
    data.tasks.push({
      id: Date.now(),
      text,
      done: false,
      dueDate: String(values.get('dueDate') || ''),
      priority: String(values.get('priority') || 'normal'),
      category: String(values.get('category') || 'Personal'),
      createdAt: new Date().toISOString()
    });
    save(); renderFocus(); openPanel('tasks'); showToast('Task added. One step at a time! ♡');
  });
  addCard.append(addHeading, form);

  const listSection = document.createElement('section'); listSection.className = 'tasks-list-section';
  const listHead = document.createElement('div'); listHead.className = 'tasks-section-heading';
  const listTitle = document.createElement('h3'); listTitle.textContent = 'Your list';
  const search = document.createElement('input'); search.className = 'tasks-search'; search.type = 'search'; search.placeholder = 'Search tasks...'; search.value = taskSearchTerm; search.setAttribute('aria-label','Search tasks');
  search.addEventListener('input', () => { taskSearchTerm = search.value; renderTaskList(listHost); });
  listHead.append(listTitle, search);

  const filters = document.createElement('div'); filters.className = 'tasks-filter-tabs';
  [['all','All'],['open','To do'],['completed','Completed']].forEach(([value,label]) => {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
    button.classList.toggle('active', taskViewFilter === value);
    button.addEventListener('click', () => { taskViewFilter = value; openPanel('tasks'); });
    filters.append(button);
  });
  const listHost = document.createElement('div'); listHost.className = 'tasks-list';
  function renderTaskList(target) {
    target.replaceChildren();
    const term = taskSearchTerm.toLocaleLowerCase();
    const filtered = tasks.filter(task => {
      const statusMatch = taskViewFilter === 'all' || (taskViewFilter === 'open' && !task.done) || (taskViewFilter === 'completed' && task.done);
      const searchMatch = !term || `${task.text} ${task.category || ''}`.toLocaleLowerCase().includes(term);
      return statusMatch && searchMatch;
    }).sort((a,b) => {
      if (Boolean(a.done) !== Boolean(b.done)) return Number(Boolean(a.done)) - Number(Boolean(b.done));
      const order = { high: 0, normal: 1, low: 2 };
      return (order[a.priority || 'normal'] ?? 1) - (order[b.priority || 'normal'] ?? 1);
    });
    if (!filtered.length) {
      const empty = document.createElement('div'); empty.className = 'tasks-empty-state';
      empty.textContent = tasks.length ? 'No tasks match this view. Try another filter. ♡' : 'Your list is clear. Add your first little task above. 🌷';
      target.append(empty); return;
    }
    filtered.forEach(task => {
      const card = document.createElement('article'); card.className = `task-card${task.done ? ' is-complete' : ''}`;
      const check = document.createElement('input'); check.type = 'checkbox'; check.checked = Boolean(task.done); check.setAttribute('aria-label',`Mark ${task.text} ${task.done ? 'incomplete' : 'complete'}`);
      check.addEventListener('change', () => { task.done = check.checked; save(); renderFocus(); openPanel('tasks'); });
      const copy = document.createElement('div'); copy.className = 'task-card-copy';
      const name = document.createElement('b'); name.textContent = task.text;
      const meta = document.createElement('div'); meta.className = 'task-card-meta';
      const category = document.createElement('span'); category.className = 'task-category'; category.textContent = task.category || 'Personal';
      const priority = document.createElement('span'); priority.className = `task-priority ${task.priority || 'normal'}`; priority.textContent = `${(task.priority || 'normal').toUpperCase()} PRIORITY`;
      meta.append(category, priority);
      if (task.dueDate) { const due = document.createElement('span'); due.className = 'task-due-date'; due.textContent = `Due ${new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(undefined,{month:'short',day:'numeric'})}`; meta.append(due); }
      copy.append(name, meta);
      const actions = document.createElement('div'); actions.className = 'task-card-actions';
      const edit = document.createElement('button'); edit.type = 'button'; edit.textContent = 'Edit'; edit.addEventListener('click', () => {
        const updated = prompt('Edit task name', task.text);
        if (updated === null) return;
        const clean = updated.trim(); if (!clean) return;
        task.text = clean; save(); openPanel('tasks');
      });
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label',`Delete ${task.text}`);
      remove.addEventListener('click', () => { if (!confirm(`Delete "${task.text}"?`)) return; data.tasks = data.tasks.filter(item => item.id !== task.id); save(); renderFocus(); openPanel('tasks'); });
      actions.append(edit, remove);
      card.append(check, copy, actions); target.append(card);
    });
  }
  renderTaskList(listHost);
  listSection.append(listHead, filters, listHost);

  host.append(overview, addCard, listSection);
}

function renderNotes(host) {
  const list=document.createElement('div'); list.className='content-list';
  if(!data.notes.length) list.innerHTML='<div class="empty-state">Your notes will appear here. Add a thought or reminder below. ♡</div>';
  data.notes.slice().reverse().forEach(note=>{
    const row=document.createElement('article');row.className='content-item';
    const text=document.createElement('div');text.className='journal-note';text.textContent=note.text;
    const date=document.createElement('small');date.textContent=note.date;
    row.append(text,date);list.append(row);
  });
  const form=document.createElement('form');form.className='inline-form';
  form.innerHTML='<input name="note" maxlength="500" placeholder="Write a quick note..." required><button class="primary-btn">Save note</button>';
  form.addEventListener('submit',e=>{
    e.preventDefault();const value=String(new FormData(form).get('note')||'').trim();if(!value)return;
    data.notes.push({id:Date.now(),text:value,date:new Date().toLocaleString()});save();openPanel('notes');showToast('Note saved. ♡');
  });
  host.append(list,form);
}
function renderJournalPage(host) {
  if(!data.journal.length) host.innerHTML='<div class="empty-state">Your memories will appear here. Use Quick Record to save a moment. ♡</div>';
  else {
    const list=document.createElement('div');list.className='content-list';
    [...data.journal].reverse().forEach(note=>{
      const row=document.createElement('article');row.className='content-item';
      const copy=document.createElement('div');const date=document.createElement('small');date.textContent=note.date;
      const text=document.createElement('div');text.className='journal-note';text.textContent=note.text;
      copy.append(date,text);row.append(copy);list.append(row);
    });
    host.append(list);
  }
}
function renderFeaturePlaceholder(host, key) {
  const descriptions = {
    money: 'Wallet management, income and expense recording, and transaction history will be built in the Money milestone.',
    savings: 'Savings targets, contributions, and progress tracking will be built in the Savings milestone.',
    debt: 'Debt categories, installment schedules, due dates, and payment history will be built in the Debt Tracker milestone.',
    health: 'Health-related tasks, habits, and personal-care tracking will be built in the Health milestone.',
    goals: 'Goal planning, milestones, and progress tracking will be built in the Goals milestone.',
    bible: 'Bible versions, daily reading, devotional notes, and reading progress will be built in the Bible milestone.'
  };
  const note=document.createElement('div');note.className='page-status-note';
  note.textContent=descriptions[key] || 'This page is ready for its feature build.';
  const status=document.createElement('div');status.className='feature-coming-soon';
  status.textContent='Page design and its dedicated Bubu & Dudu sticker are connected. Feature controls are the next development step.';
  host.append(note,status);
}
function renderIndividualPage(host, key) {
  renderPageHero(host,key);
  const body=document.createElement('div');body.className='page-feature-body';
  if(key==='calendar') renderCalendar(body);
  else if(key==='tasks') renderTasksPage(body);
  else if(key==='habits') body.append(makeCollection('Your habits',data.habits,'habit'));
  else if(key==='schedules') {
    const form=document.createElement('form');form.className='inline-form';
    form.innerHTML='<input name="time" placeholder="Time (e.g. 2:30 PM)" aria-label="Activity time" required><input name="activity" placeholder="Add an activity" aria-label="Activity" required><button class="primary-btn">Add</button>';
    form.addEventListener('submit',e=>{
      e.preventDefault();const values=new FormData(form);
      data.schedule.push({id:Date.now(),time:String(values.get('time')).trim(),text:String(values.get('activity')).trim(),done:false});
      save();openPanel('schedules');showToast('Activity added to your schedule!');
    });
    body.append(form,makeSchedule());
  } else if(key==='notes') renderNotes(body);
  else if(key==='journalPage') renderJournalPage(body);
  else renderFeaturePlaceholder(body,key);
  host.append(body);
}

function openPanel(view) {
  activeView = view;
  const shell = document.querySelector('.app-shell');
  const panel = $('contentPanel');
  const body = $('contentBody');
  const isHome = view === 'home';
  shell.classList.toggle('is-subpage', !isHome);
  panel.hidden = isHome;
  document.querySelectorAll('.nav-item').forEach((button) => {
    const navView = button.dataset.view;
    const activeGroup = ['calendar','tasks','schedules','habits'].includes(view) ? 'plan'
      : ['notes','journalPage','bible'].includes(view) ? 'journal'
      : ['money','savings','debt','health','goals','settings'].includes(view) ? 'more' : view;
    button.classList.toggle('active', navView === activeGroup);
  });
  if (isHome) return;

  const config = {
    plan: ['▦', 'Plan'], journal: ['▧', 'Journal'], more: ['⊞', 'More'],
    settings: ['⚙', 'Settings']
  };
  const page = pageCatalog[view];
  const top = page ? [page.icon, page.title] : config[view] || ['✿', 'AlphaLifaLouge'];
  $('contentIcon').textContent = top[0];
  $('contentTitle').textContent = top[1];
  body.replaceChildren();

  if (page) {
    renderIndividualPage(body, view);
  } else if (view === 'plan' || view === 'journal' || view === 'more') {
    renderPageHub(body, view);
    if (view === 'more') {
      const extras=document.createElement('div');extras.className='more-tools';
      const settingsButton=document.createElement('button');settingsButton.className='page-link-card';settingsButton.textContent='⚙  Settings  ›';
      settingsButton.onclick=()=>openPanel('settings');extras.append(settingsButton);body.append(extras);
    }
  } else if (view === 'settings') {
    renderSettings(body);
  }
}

function settingCard(title, description, control) {
  const card = document.createElement('section');
  card.className = 'settings-card';
  const copy = document.createElement('div');
  copy.className = 'settings-card-copy';
  const heading = document.createElement('h3'); heading.textContent = title;
  const note = document.createElement('p'); note.textContent = description;
  copy.append(heading, note);
  card.append(copy, control);
  return card;
}
function makeSelect(options, value, label) {
  const select = document.createElement('select');
  select.className = 'settings-select';
  select.setAttribute('aria-label', label);
  options.forEach(([optionValue, optionLabel]) => {
    const option = document.createElement('option');
    option.value = optionValue; option.textContent = optionLabel;
    select.append(option);
  });
  select.value = value;
  return select;
}
function makeSettingsGroup(title, subtitle) {
  const section = document.createElement('section');
  section.className = 'settings-group';
  const heading = document.createElement('div'); heading.className = 'settings-group-heading';
  const titleEl = document.createElement('h3'); titleEl.textContent = title;
  const subtitleEl = document.createElement('p'); subtitleEl.textContent = subtitle;
  heading.append(titleEl, subtitleEl); section.append(heading);
  return section;
}
function renderSettings(host) {
  host.replaceChildren();
  const intro = document.createElement('div'); intro.className = 'settings-intro';
  const title = document.createElement('h3'); title.textContent = 'Make your garden feel like home';
  const description = document.createElement('p'); description.textContent = 'Your preferences apply across the app. The homepage layout and its approved artwork remain unchanged.';
  intro.append(title, description); host.append(intro);

  const appearance = makeSettingsGroup('Garden and appearance', 'Choose how the garden changes during your day.');
  const sceneMode = makeSelect([['automatic', 'Automatic — follow local time'], ['manual', 'Manual — choose a scene']], preferences.sceneMode, 'Time theme mode');
  const sceneCard = settingCard('Time theme mode', 'Automatic uses your device time: morning 5:00 AM–11:59 AM, afternoon 12:00 PM–5:59 PM, and evening 6:00 PM–4:59 AM.', sceneMode);
  appearance.append(sceneCard);

  const manualScene = makeSelect([['morning', 'Morning garden'], ['afternoon', 'Afternoon garden'], ['evening', 'Evening garden']], preferences.manualScene, 'Manual garden scene');
  const manualCard = settingCard('Manual garden scene', 'Used only when Manual mode is selected.', manualScene);
  manualCard.classList.toggle('is-disabled', preferences.sceneMode !== 'manual');
  manualScene.disabled = preferences.sceneMode !== 'manual';
  appearance.append(manualCard);

  const colorTheme = makeSelect([['light', 'Light — warm cream and pastel'], ['blue', 'Blue Sky — soft blue'], ['green', 'Green Nature — soft green'], ['night', 'Night — deep twilight']], preferences.colorTheme, 'Color theme');
  appearance.append(settingCard('Color theme', 'Changes shared page surfaces, text, controls, and accents without changing your garden artwork.', colorTheme));
  host.append(appearance);

  const motion = makeSettingsGroup('Animation', 'Keep the app calm and comfortable to use.');
  const animation = makeSelect([['balanced', 'Balanced — gentle petals, leaves, and fireflies'], ['reduced', 'Reduced — fewer, slower background effects'], ['off', 'Off — stop decorative background effects']], preferences.animationIntensity, 'Animation intensity');
  motion.append(settingCard('Animation intensity', 'Your selected setting applies to decorative effects throughout the application. Animated character GIF artwork may continue playing.', animation));
  host.append(motion);

  const dataGroup = makeSettingsGroup('Data and backup', 'Understand where this version keeps your information.');
  const storage = document.createElement('div'); storage.className = 'storage-status';
  const statusTitle = document.createElement('strong'); statusTitle.textContent = 'On-device storage';
  const statusText = document.createElement('p'); statusText.textContent = 'Tasks, habits, schedules, and journal entries are saved in this browser on this device. Cloud sync and account sign-in are not included in this build yet.';
  storage.append(statusTitle, statusText);
  const exportButton = document.createElement('button'); exportButton.className = 'primary-btn settings-export'; exportButton.type = 'button'; exportButton.textContent = 'Export data backup'; exportButton.addEventListener('click', exportData);
  dataGroup.append(storage, exportButton); host.append(dataGroup);

  const about = makeSettingsGroup('About AlphaLifaLouge', 'A small home for planning, living, learning, and remembering.');
  const version = document.createElement('div'); version.className = 'version-row';
  const appName = document.createElement('strong'); appName.textContent = 'AlphaLifaLouge';
  const versionTag = document.createElement('span'); versionTag.textContent = `Development build ${APP_VERSION}`;
  version.append(appName, versionTag); about.append(version); host.append(about);

  function updatePreference(key, value) {
    preferences[key] = value;
    savePreferences();
    setDayScene();
  }
  sceneMode.addEventListener('change', () => { updatePreference('sceneMode', sceneMode.value); openPanel('settings'); });
  manualScene.addEventListener('change', () => { updatePreference('manualScene', manualScene.value); openPanel('settings'); });
  colorTheme.addEventListener('change', () => { updatePreference('colorTheme', colorTheme.value); showToast('Your color theme has been updated.'); });
  animation.addEventListener('change', () => {
    updatePreference('animationIntensity', animation.value);
    atmospherePeriod = '';
    renderGardenAtmosphere(getActivePeriod());
    showToast('Your animation preference has been updated.');
  });
}

function recordTimeIn() {
  const stamp = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  data.timeIns.push(stamp); save(); setDayScene(); showToast(`Time in saved at ${stamp}`);
}
function exportData() {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = 'alpha-lifa-lounge-backup.json'; link.click();
  URL.revokeObjectURL(url); showToast('Your backup is ready!');
}

$('addTaskBtn').onclick = () => $('taskDialog').showModal();
$('quickRecordBtn').onclick = () => $('recordDialog').showModal();
$('timeInBtn').onclick = recordTimeIn;
$('settingsBtn').onclick = () => openPanel('settings');
$('notificationBtn').onclick = () => showToast('You are all caught up. \u2661');
$('menuBtn').onclick = () => openPanel(activeView === 'more' ? 'home' : 'more');
$('closePanel').onclick = () => openPanel('home');
document.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => openPanel(button.dataset.view)));

$('taskForm').addEventListener('submit', (event) => {
  if (event.submitter?.value === 'cancel') return;
  event.preventDefault();
  const text = $('taskInput').value.trim();
  if (!text) return;
  data.tasks.push({ id: Date.now(), text, done: false });
  save(); renderFocus(); $('taskDialog').close(); $('taskInput').value = '';
  if (activeView === 'plan') openPanel('plan');
  showToast('A new task has been added!');
});
$('recordForm').addEventListener('submit', (event) => {
  if (event.submitter?.value === 'cancel') return;
  event.preventDefault();
  const text = $('recordInput').value.trim();
  if (!text) return;
  data.journal.push({ id: Date.now(), text, date: new Date().toLocaleString() });
  save(); $('recordDialog').close(); $('recordInput').value = '';
  showToast('Memory saved in your journal. \u2661');
  if (activeView === 'journalPage') openPanel('journalPage');
});

renderAll();
setInterval(() => {
  const before = $('greeting').textContent;
  setDayScene();
  if (before !== $('greeting').textContent) showToast('A new part of the day begins. \u2661');
}, 30000);
