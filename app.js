const $ = (id) => document.getElementById(id);
const ASSET = 'assets/';
const STORAGE_KEY = 'alphaLifaData';
const STORAGE_VERSION_KEY = 'alphaLifaSchemaVersion';
const PREFERENCES_KEY = 'alphaLifaPreferences';
const APP_VERSION = '34.0.0';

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
  bibleVersion: 'WEB',
  bibleReadings: [],
  notes: [],
  calendarEntries: [],
  calendarTodos: [],
  calendarNotes: '',
  timeIns: [],
  wallets: [
    { id: 'cash', name: 'Cash', balance: 0 },
    { id: 'gcash', name: 'GCash', balance: 0 },
    { id: 'maribank', name: 'MariBank', balance: 0 }
  ],
  transactions: [],
  savingsGoals: [],
  debts: [],
  debtCategories: ['Shopee', 'Credit card', 'Loan', 'Personal', 'Other'],
  lifeGoals: []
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
      bibleVersion: typeof parsed.bibleVersion === 'string' ? parsed.bibleVersion : 'WEB',
      bibleReadings: Array.isArray(parsed.bibleReadings) ? parsed.bibleReadings : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      calendarEntries: Array.isArray(parsed.calendarEntries) ? parsed.calendarEntries : [],
      calendarTodos: Array.isArray(parsed.calendarTodos) ? parsed.calendarTodos : [],
      calendarNotes: typeof parsed.calendarNotes === 'string' ? parsed.calendarNotes : '',
      timeIns: Array.isArray(parsed.timeIns) ? parsed.timeIns : [],
      wallets: Array.isArray(parsed.wallets) ? parsed.wallets : defaults.wallets,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      savingsGoals: Array.isArray(parsed.savingsGoals) ? parsed.savingsGoals : [],
      debts: Array.isArray(parsed.debts) ? parsed.debts : [],
      debtCategories: Array.isArray(parsed.debtCategories) ? parsed.debtCategories : defaults.debtCategories,
      lifeGoals: Array.isArray(parsed.lifeGoals) ? parsed.lifeGoals : []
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
const ACTIVE_VIEW_KEY = 'alphaLifaLougeLastView';
function loadLastView() {
  try {
    const saved = localStorage.getItem(ACTIVE_VIEW_KEY);
    return saved && /^[a-zA-Z][a-zA-Z0-9]*$/.test(saved) ? saved : 'home';
  } catch { return 'home'; }
}
let activeView = loadLastView();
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
  bible: { title: 'Bible', icon: '✝', sticker: '12-bible.png', description: 'Make space for Bible reading and devotional notes.' },
  reports: { title: 'Reports', icon: '▥', sticker: '13-reports.png', description: 'Review your money, routines, and progress.' },
  levelUp: { title: 'Level Up', icon: '✦', sticker: '14-level-up.png', description: 'Celebrate the progress you have made across your daily life.' }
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
    ['goals', 'Milestones and progress'], ['reports', 'Your activity and money summaries'], ['levelUp', 'Progress, points, and achievements']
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


function timeToMinutes(value) {
  if (!value) return 0;
  const text = String(value).trim();
  const match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (match) return Number(match[1]) * 60 + Number(match[2]);
  const ampm = text.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (ampm) {
    let hour = Number(ampm[1]) % 12;
    if (ampm[3].toUpperCase() === 'PM') hour += 12;
    return hour * 60 + Number(ampm[2] || 0);
  }
  return 0;
}
function prettyTime(value) {
  if (!value) return 'Time not set';
  const match = String(value).match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return value;
  return new Date(2000,0,1,Number(match[1]),Number(match[2])).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
}
function schedulePeriod(value) {
  const mins=timeToMinutes(value);
  if (mins < 12*60) return 'morning';
  if (mins < 18*60) return 'afternoon';
  return 'evening';
}
function renderSchedulesPage(host) {
  const items=Array.isArray(data.schedule)?data.schedule:[];
  const today=new Date();
  const dateLabel=today.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  const intro=document.createElement('section'); intro.className='schedule-day-intro';
  const copy=document.createElement('div');
  const eyebrow=document.createElement('span'); eyebrow.className='schedule-eyebrow'; eyebrow.textContent='YOUR DAY, AT YOUR PACE';
  const heading=document.createElement('h3'); heading.textContent='Daily timeline';
  const subtitle=document.createElement('p'); subtitle.textContent=dateLabel;
  copy.append(eyebrow,heading,subtitle);
  const count=document.createElement('div'); count.className='schedule-count';
  const countNum=document.createElement('b'); countNum.textContent=String(items.length);
  const countLabel=document.createElement('small'); countLabel.textContent='planned activities';
  count.append(countNum,countLabel); intro.append(copy,count);

  const formCard=document.createElement('section'); formCard.className='schedule-form-card';
  const formTitle=document.createElement('h3'); formTitle.textContent='Plan an activity';
  const form=document.createElement('form'); form.className='schedule-add-form';
  form.innerHTML=`
    <label>Activity<input name="activity" maxlength="100" placeholder="e.g. Breakfast, study time..." required></label>
    <div class="schedule-form-row">
      <label>Start time<input name="start" type="time" required></label>
      <label>End time<input name="end" type="time"></label>
      <label>Category<select name="category"><option>Personal</option><option>Work</option><option>Study</option><option>Meals</option><option>Health</option><option>Rest</option><option>Other</option></select></label>
      <button class="primary-btn" type="submit">＋ Add to timeline</button>
    </div>`;
  form.addEventListener('submit',event=>{
    event.preventDefault();const values=new FormData(form);
    const start=String(values.get('start')||'');
    const end=String(values.get('end')||'');
    if(end && timeToMinutes(end)<=timeToMinutes(start)){showToast('End time must be later than start time.');return;}
    data.schedule.push({id:Date.now(),time:start,text:String(values.get('activity')||'').trim(),startTime:start,endTime:end,category:String(values.get('category')||'Personal'),done:false});
    save();openPanel('schedules');showToast('Added to your daily timeline. ♡');
  });
  formCard.append(formTitle,form);

  const timeline=document.createElement('section');timeline.className='schedule-timeline';
  const periods=[
    {key:'morning',title:'Morning',range:'5:00 AM – 11:59 AM',symbol:'☀',note:'A gentle start to your day'},
    {key:'afternoon',title:'Afternoon',range:'12:00 PM – 5:59 PM',symbol:'☁',note:'Make room for what matters'},
    {key:'evening',title:'Evening',range:'6:00 PM – 4:59 AM',symbol:'☾',note:'Slow down and unwind'}
  ];
  periods.forEach(period=>{
    const group=document.createElement('section');group.className=`schedule-period ${period.key}`;
    const head=document.createElement('div');head.className='schedule-period-heading';
    const icon=document.createElement('span');icon.className='schedule-period-icon';icon.textContent=period.symbol;
    const titles=document.createElement('div');
    const title=document.createElement('h4');title.textContent=period.title;
    const note=document.createElement('small');note.textContent=period.note;
    titles.append(title,note);
    const range=document.createElement('span');range.className='schedule-period-range';range.textContent=period.range;
    head.append(icon,titles,range);group.append(head);
    const list=document.createElement('div');list.className='schedule-period-list';
    const matches=items.filter(item=>schedulePeriod(item.startTime||item.time)===period.key)
      .sort((a,b)=>timeToMinutes(a.startTime||a.time)-timeToMinutes(b.startTime||b.time));
    if(!matches.length){const empty=document.createElement('p');empty.className='schedule-empty';empty.textContent='Nothing planned here yet.';list.append(empty);}
    matches.forEach(item=>{
      const card=document.createElement('article');card.className=`schedule-activity${item.done?' is-done':''}`;
      const rail=document.createElement('div');rail.className='schedule-time-rail';
      const start=document.createElement('b');start.textContent=prettyTime(item.startTime||item.time);
      const end=document.createElement('small');end.textContent=item.endTime?`to ${prettyTime(item.endTime)}`:'';
      rail.append(start,end);
      const detail=document.createElement('div');detail.className='schedule-activity-detail';
      const name=document.createElement('b');name.textContent=item.text;
      const category=document.createElement('span');category.className='schedule-category';category.textContent=item.category||'Personal';
      detail.append(name,category);
      const actions=document.createElement('div');actions.className='schedule-activity-actions';
      const done=document.createElement('button');done.type='button';done.textContent=item.done?'Undo':'Done';done.setAttribute('aria-label',`${item.done?'Undo':'Complete'} ${item.text}`);
      done.addEventListener('click',()=>{item.done=!item.done;save();openPanel('schedules');});
      const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label',`Remove ${item.text}`);
      remove.addEventListener('click',()=>{if(!confirm(`Remove "${item.text}" from your schedule?`))return;data.schedule=data.schedule.filter(entry=>entry.id!==item.id);save();openPanel('schedules');});
      actions.append(done,remove);card.append(rail,detail,actions);list.append(card);
    });
    group.append(list);timeline.append(group);
  });
  host.append(intro,formCard,timeline);
}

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
  if(!Array.isArray(data.notes))data.notes=[];
  const notes=data.notes;
  const section=document.createElement('section');section.className='notes-welcome';
  const intro=document.createElement('div');
  const eyebrow=document.createElement('span');eyebrow.textContent='COLLECT YOUR THOUGHTS';
  const title=document.createElement('h3');title.textContent='A little space for your ideas';
  const desc=document.createElement('p');desc.textContent='Save thoughts, plans, and reminders in one calm place.';
  intro.append(eyebrow,title,desc);
  const icon=document.createElement('div');icon.className='notes-welcome-icon';icon.textContent='✎';
  section.append(intro,icon);

  const composer=document.createElement('section');composer.className='notes-composer';
  const composerTitle=document.createElement('h3');composerTitle.textContent='Write a note';
  const form=document.createElement('form');form.className='notes-form';
  form.innerHTML=`
    <input name="title" maxlength="90" placeholder="Note title (optional)" aria-label="Note title">
    <textarea name="body" rows="4" maxlength="3000" placeholder="Write your thoughts here..." aria-label="Note content" required></textarea>
    <div class="notes-form-bottom">
      <select name="category" aria-label="Note category"><option>Personal</option><option>Ideas</option><option>Reminder</option><option>Work</option><option>Study</option><option>Other</option></select>
      <button class="primary-btn" type="submit">＋ Save note</button>
    </div>`;
  form.addEventListener('submit',e=>{
    e.preventDefault();const fd=new FormData(form);const body=String(fd.get('body')||'').trim();if(!body)return;
    notes.push({id:`note-${Date.now()}`,title:String(fd.get('title')||'').trim(),text:body,category:String(fd.get('category')||'Personal'),date:new Date().toLocaleString(),createdAt:Date.now(),pinned:false});
    save();openPanel('notes');showToast('Your note has been saved. ♡');
  });
  composer.append(composerTitle,form);

  const listSection=document.createElement('section');listSection.className='notes-list-section';
  const head=document.createElement('div');head.className='notes-list-head';
  const listTitle=document.createElement('h3');listTitle.textContent='Your notes';
  const count=document.createElement('small');count.textContent=`${notes.length} ${notes.length===1?'note':'notes'}`;
  head.append(listTitle,count);
  const tools=document.createElement('div');tools.className='notes-tools';
  const search=document.createElement('input');search.type='search';search.placeholder='Search your notes...';search.setAttribute('aria-label','Search notes');
  const filter=document.createElement('select');filter.setAttribute('aria-label','Filter notes');
  [['all','All categories'],['Personal','Personal'],['Ideas','Ideas'],['Reminder','Reminder'],['Work','Work'],['Study','Study'],['Other','Other']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;filter.append(o);});
  tools.append(search,filter);
  const list=document.createElement('div');list.className='notes-card-list';
  function draw(){
    list.replaceChildren();
    const query=search.value.trim().toLowerCase();
    const shown=notes.filter(n=>{
      const text=`${n.title||''} ${n.text||''} ${n.category||'Personal'}`.toLowerCase();
      return (filter.value==='all'||(n.category||'Personal')===filter.value)&&(!query||text.includes(query));
    }).slice().sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||(Number(b.createdAt)||0)-(Number(a.createdAt)||0));
    if(!shown.length){const empty=document.createElement('div');empty.className='notes-empty';empty.textContent=notes.length?'No notes match your search.':'Your notebook is empty. Save your first thought above. 🌷';list.append(empty);return;}
    shown.forEach(note=>{
      const card=document.createElement('article');card.className=`note-card${note.pinned?' is-pinned':''}`;
      const top=document.createElement('div');top.className='note-card-top';
      const titleBox=document.createElement('div');titleBox.className='note-card-title';
      const name=document.createElement('b');name.textContent=note.title||'Untitled note';
      const meta=document.createElement('small');meta.textContent=`${note.category||'Personal'} · ${note.date||''}`;
      titleBox.append(name,meta);
      const pin=document.createElement('button');pin.type='button';pin.className='note-pin';pin.textContent=note.pinned?'★':'☆';pin.setAttribute('aria-label',note.pinned?'Unpin note':'Pin note');
      pin.addEventListener('click',()=>{note.pinned=!note.pinned;save();draw();});
      top.append(titleBox,pin);
      const body=document.createElement('p');body.className='note-card-body';body.textContent=note.text||'';
      const actions=document.createElement('div');actions.className='note-card-actions';
      const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';
      edit.addEventListener('click',()=>{
        const nextTitle=prompt('Note title',note.title||'');if(nextTitle===null)return;
        const nextBody=prompt('Note content',note.text||'');if(nextBody===null)return;
        if(!nextBody.trim()){showToast('Note content cannot be empty.');return;}
        note.title=nextTitle.trim();note.text=nextBody.trim();note.updatedAt=new Date().toLocaleString();save();draw();showToast('Note updated.');
      });
      const remove=document.createElement('button');remove.type='button';remove.className='note-delete';remove.textContent='Delete';
      remove.addEventListener('click',()=>{if(!confirm('Delete this note?'))return;data.notes=data.notes.filter(n=>n.id!==note.id);save();openPanel('notes');});
      actions.append(edit,remove);card.append(top,body,actions);list.append(card);
    });
  }
  search.addEventListener('input',draw);filter.addEventListener('change',draw);draw();
  listSection.append(head,tools,list);
  host.append(section,composer,listSection);
}

function renderJournalPage(host) {
  if (!Array.isArray(data.journal)) data.journal = [];
  const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const moods = [{value:'calm',label:'Calm',icon:'🌿'},{value:'happy',label:'Happy',icon:'☀️'},{value:'grateful',label:'Grateful',icon:'♡'},{value:'tired',label:'Tired',icon:'🌙'},{value:'thoughtful',label:'Thoughtful',icon:'☁️'}];
  const section=document.createElement('section');section.className='journal-page';
  const welcome=document.createElement('div');welcome.className='journal-welcome';
  const intro=document.createElement('div');const eyebrow=document.createElement('span');eyebrow.textContent='A LITTLE SPACE FOR YOU';
  const heading=document.createElement('h3');heading.textContent='Dear Journal';
  const desc=document.createElement('p');desc.textContent='Keep your dated memories and reflections in one gentle place.';
  intro.append(eyebrow,heading,desc);const deco=document.createElement('div');deco.className='journal-deco';deco.textContent='📖';welcome.append(intro,deco);
  const stats=document.createElement('div');stats.className='journal-stats';
  const total=document.createElement('div');total.className='journal-stat';const totalN=document.createElement('b');totalN.textContent=String(data.journal.length);const totalL=document.createElement('small');totalL.textContent='All entries';total.append(totalN,totalL);
  const monthCount=data.journal.filter(e=>(e.date||'').slice(0,7)===today().slice(0,7)).length;
  const month=document.createElement('div');month.className='journal-stat';const monthN=document.createElement('b');monthN.textContent=String(monthCount);const monthL=document.createElement('small');monthL.textContent='This month';month.append(monthN,monthL);stats.append(total,month);
  const composer=document.createElement('div');composer.className='journal-composer';
  const formTitle=document.createElement('h3');formTitle.textContent='Write a new entry';
  const form=document.createElement('form');form.className='journal-form';
  const title=document.createElement('input');title.placeholder='A title for today (optional)';title.maxLength=100;
  const row=document.createElement('div');row.className='journal-form-row';
  const date=document.createElement('input');date.type='date';date.value=today();date.required=true;
  const mood=document.createElement('select');moods.forEach(m=>{const o=document.createElement('option');o.value=m.value;o.textContent=`${m.icon} ${m.label}`;mood.append(o);});row.append(date,mood);
  const body=document.createElement('textarea');body.placeholder='What would you like to remember about this day?';body.rows=5;body.required=true;
  const submit=document.createElement('button');submit.type='submit';submit.className='primary-btn';submit.textContent='Save journal entry';
  form.append(title,row,body,submit);composer.append(formTitle,form);
  const listSection=document.createElement('div');listSection.className='journal-list-section';
  const listHead=document.createElement('div');listHead.className='journal-list-head';const listTitle=document.createElement('h3');listTitle.textContent='Your memories';const count=document.createElement('small');count.textContent=`${data.journal.length} entries`;listHead.append(listTitle,count);
  const tools=document.createElement('div');tools.className='journal-tools';const search=document.createElement('input');search.placeholder='Search your journal…';const monthFilter=document.createElement('input');monthFilter.type='month';tools.append(search,monthFilter);
  const list=document.createElement('div');list.className='journal-entry-list';
  form.addEventListener('submit',e=>{e.preventDefault();const content=body.value.trim();if(!content){showToast('Write a little before saving.');return;}data.journal.push({id:`j-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,title:title.value.trim(),text:content,date:date.value||today(),mood:mood.value,createdAt:Date.now()});save();showToast('Journal entry saved.');openPanel('journalPage');});
  function draw(){
    list.replaceChildren();const q=search.value.trim().toLowerCase();
    const entries=data.journal.filter(e=>(!monthFilter.value||(e.date||'').slice(0,7)===monthFilter.value)&&(!q||`${e.title||''} ${e.text||''} ${e.mood||''}`.toLowerCase().includes(q))).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(Number(b.createdAt)||0)-(Number(a.createdAt)||0));
    count.textContent=`${entries.length} ${entries.length===1?'entry':'entries'}`;
    if(!entries.length){const empty=document.createElement('div');empty.className='journal-empty';empty.textContent=data.journal.length?'No entries match your search.':'Your journal is waiting for its first memory. Start with a small moment from today. ♡';list.append(empty);return;}
    entries.forEach(entry=>{const card=document.createElement('article');card.className='journal-entry-card';const top=document.createElement('div');top.className='journal-entry-top';const meta=document.createElement('small');const moodInfo=moods.find(m=>m.value===entry.mood);meta.textContent=`${entry.date||'Date not set'}${moodInfo?` · ${moodInfo.icon} ${moodInfo.label}`:''}`;const h=document.createElement('h4');h.textContent=entry.title||'A moment to remember';top.append(meta,h);const content=document.createElement('p');content.textContent=entry.text||'';const actions=document.createElement('div');actions.className='journal-entry-actions';const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';edit.addEventListener('click',()=>{const nextTitle=prompt('Entry title',entry.title||'');if(nextTitle===null)return;const nextText=prompt('Entry text',entry.text||'');if(nextText===null)return;if(!nextText.trim()){showToast('Entry text cannot be empty.');return;}const nextDate=prompt('Date (YYYY-MM-DD)',entry.date||today());if(nextDate===null)return;entry.title=nextTitle.trim();entry.text=nextText.trim();if(/^\d{4}-\d{2}-\d{2}$/.test(nextDate))entry.date=nextDate;save();draw();showToast('Journal entry updated.');});const del=document.createElement('button');del.type='button';del.className='journal-delete';del.textContent='Delete';del.addEventListener('click',()=>{if(!confirm('Delete this journal entry?'))return;data.journal=data.journal.filter(e=>e.id!==entry.id);save();openPanel('journalPage');});actions.append(edit,del);card.append(top,content,actions);list.append(card);});
  }
  search.addEventListener('input',draw);monthFilter.addEventListener('change',draw);draw();
  listSection.append(listHead,tools,list);section.append(welcome,stats,composer,listSection);host.append(section);
}


function renderBiblePage(host) {
  if (!Array.isArray(data.bibleReadings)) data.bibleReadings = [];
  const today = new Date();
  const key = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const plan = [
    ['Psalm 23','Trust and comfort'],['Proverbs 3:1–12','Wisdom for daily choices'],['Matthew 5:1–12','The Beatitudes'],
    ['Luke 15:11–32','The welcoming father'],['John 15:1–17','Remain in love'],['Romans 8:18–39','Hope and assurance'],
    ['1 Corinthians 13','Love in action'],['Philippians 4:4–9','Peace and good thoughts'],['Isaiah 40:27–31','Strength for the weary'],
    ['Micah 6:6–8','Act justly, love mercy'],['Matthew 6:5–15','Prayer and forgiveness'],['Psalm 46','God is our refuge'],
    ['James 1:2–8','Wisdom through challenges'],['Colossians 3:12–17','Living with kindness']
  ];
  const dayNumber=Math.floor(new Date(today.getFullYear(),today.getMonth(),today.getDate()).getTime()/86400000);
  const reading=plan[((dayNumber%plan.length)+plan.length)%plan.length];
  const record=data.bibleReadings.find(r=>r.date===key) || {date:key,reference:reading[0],note:'',done:false};
  const section=document.createElement('section');section.className='bible-page';
  const welcome=document.createElement('div');welcome.className='bible-welcome';
  const intro=document.createElement('div');const eyebrow=document.createElement('span');eyebrow.textContent='A MOMENT IN THE WORD';
  const heading=document.createElement('h3');heading.textContent='Daily Bible Reading';
  const desc=document.createElement('p');desc.textContent='Take a quiet moment to read, reflect, and write what stood out to you.';
  intro.append(eyebrow,heading,desc);const deco=document.createElement('div');deco.className='bible-deco';deco.textContent='✝';welcome.append(intro,deco);
  const settings=document.createElement('div');settings.className='bible-settings';
  const versionLabel=document.createElement('label');versionLabel.textContent='Preferred Bible version';
  const version=document.createElement('select');version.setAttribute('aria-label','Preferred Bible version');
  [['WEB','World English Bible'],['KJV','King James Version'],['ASV','American Standard Version'],['NIV','New International Version'],['NLT','New Living Translation'],['ESV','English Standard Version']].forEach(([v,label])=>{const o=document.createElement('option');o.value=v;o.textContent=label;version.append(o);});
  version.value=['WEB','KJV','ASV','NIV','NLT','ESV'].includes(data.bibleVersion)?data.bibleVersion:'WEB';
  version.addEventListener('change',()=>{data.bibleVersion=version.value;save();showToast('Bible version preference saved.');});
  versionLabel.append(version);settings.append(versionLabel);
  const daily=document.createElement('article');daily.className='bible-daily-card';
  const dateText=document.createElement('small');dateText.textContent=today.toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'}).toUpperCase();
  const passage=document.createElement('h3');passage.textContent=reading[0];
  const theme=document.createElement('p');theme.textContent=reading[1];
  const instruction=document.createElement('p');instruction.className='bible-instruction';instruction.textContent=`Read ${reading[0]} in your selected ${version.value} Bible, then record a thought below.`;
  const doneLabel=document.createElement('label');doneLabel.className='bible-done-label';const done=document.createElement('input');done.type='checkbox';done.checked=!!record.done;const doneText=document.createElement('span');doneText.textContent='I finished today’s reading';doneLabel.append(done,doneText);
  const noteTitle=document.createElement('h4');noteTitle.textContent='My reflection';
  const note=document.createElement('textarea');note.rows=5;note.maxLength=3000;note.placeholder='What did you learn? Is there a thought or verse you want to remember?';note.value=record.note||'';
  const saveBtn=document.createElement('button');saveBtn.type='button';saveBtn.className='primary-btn';saveBtn.textContent='Save today’s reflection';
  function persist(){let item=data.bibleReadings.find(r=>r.date===key);if(!item){item={date:key,reference:reading[0],note:'',done:false};data.bibleReadings.push(item);}item.reference=reading[0];item.note=note.value.trim();item.done=done.checked;save();}
  done.addEventListener('change',()=>{persist();showToast(done.checked?'Reading marked complete.':'Reading marked as not finished.');});
  saveBtn.addEventListener('click',()=>{persist();showToast('Your reflection has been saved.');drawHistory();});
  daily.append(dateText,passage,theme,instruction,doneLabel,noteTitle,note,saveBtn);
  const history=document.createElement('section');history.className='bible-history';const histHead=document.createElement('div');histHead.className='bible-history-head';const histTitle=document.createElement('h3');histTitle.textContent='Reading history';const histCount=document.createElement('small');histHead.append(histTitle,histCount);const histList=document.createElement('div');histList.className='bible-history-list';
  function drawHistory(){histList.replaceChildren();const entries=data.bibleReadings.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''));histCount.textContent=`${entries.filter(e=>e.done).length} completed`;
    if(!entries.length){const empty=document.createElement('p');empty.className='bible-empty';empty.textContent='Your completed readings and reflections will appear here.';histList.append(empty);return;}
    entries.forEach(entry=>{const card=document.createElement('article');card.className='bible-history-card';const ref=document.createElement('b');ref.textContent=entry.reference||'Bible reading';const meta=document.createElement('small');meta.textContent=`${entry.date} · ${entry.done?'Completed':'Not completed'}`;card.append(ref,meta);if(entry.note){const reflection=document.createElement('p');reflection.textContent=entry.note;card.append(reflection);}histList.append(card);});
  }
  drawHistory();history.append(histHead,histList);
  const reminder=document.createElement('p');reminder.className='bible-reminder';reminder.textContent='The app stores your preferred version and reading notes. Open your Bible app or printed Bible to read the full passage; scripture text is not downloaded in this version.';
  section.append(welcome,settings,daily,history,reminder);host.append(section);
}



function renderLevelUpPage(host) {
  const section=document.createElement('section');section.className='levelup-page';
  const intro=document.createElement('p');intro.className='levelup-intro';intro.textContent='Every small step counts. Your points are calculated from the records you have saved in AlphaLifaLouge.';
  const tasks=(data.tasks||[]).filter(t=>t.done).length;
  const habitChecks=(data.habits||[]).reduce((n,h)=>n+(Array.isArray(h.completedDates)?h.completedDates.length:(h.done?1:0)),0);
  const journal=(data.journal||[]).length;
  const bible=(data.bibleReadings||[]).filter(r=>r.done).length;
  const goals=(data.lifeGoals||[]).reduce((n,g)=>n+(Array.isArray(g.milestones)?g.milestones.filter(m=>m.done).length:0)+(g.done?1:0),0);
  const notes=(data.notes||[]).length;
  const points=tasks*10+habitChecks*5+journal*15+bible*10+goals*20+notes*2;
  const level=Math.floor(points/100)+1;
  const currentLevelPoints=points%100;
  const remaining=100-currentLevelPoints;
  const card=document.createElement('div');card.className='levelup-main-card';
  const emblem=document.createElement('div');emblem.className='levelup-emblem';emblem.textContent='✦';
  const eyebrow=document.createElement('small');eyebrow.textContent='YOUR CURRENT LEVEL';
  const levelNum=document.createElement('strong');levelNum.textContent=`Level ${level}`;
  const score=document.createElement('b');score.textContent=`${points.toLocaleString()} points`;
  const bar=document.createElement('div');bar.className='levelup-progress';bar.setAttribute('role','progressbar');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');bar.setAttribute('aria-valuenow',String(currentLevelPoints));
  const fill=document.createElement('span');fill.style.width=`${currentLevelPoints}%`;bar.append(fill);
  const next=document.createElement('small');next.textContent=`${remaining} points to Level ${level+1}`;
  card.append(emblem,eyebrow,levelNum,score,bar,next);
  const stats=document.createElement('div');stats.className='levelup-stats';
  const metric=(label,value,detail)=>{const box=document.createElement('article');box.className='levelup-stat';const l=document.createElement('small');l.textContent=label;const v=document.createElement('b');v.textContent=String(value);const d=document.createElement('span');d.textContent=detail;box.append(l,v,d);return box;};
  stats.append(metric('Tasks completed',tasks,'10 points each'),metric('Habit check-ins',habitChecks,'5 points each'),metric('Journal entries',journal,'15 points each'),metric('Bible readings',bible,'10 points each'),metric('Goal milestones',goals,'20 points each'),metric('Notes created',notes,'2 points each'));
  const achievementTitle=document.createElement('h3');achievementTitle.textContent='Achievements';
  const achievements=[
    ['First Steps','Complete your first task',tasks>=1],
    ['A Little Routine','Log 7 habit check-ins',habitChecks>=7],
    ['Thoughtful Moments','Write 3 journal entries',journal>=3],
    ['Daily Reading','Complete 5 Bible readings',bible>=5],
    ['Goal Gardener','Complete 3 goal milestones',goals>=3],
    ['Growing Collection','Create 10 notes',notes>=10]
  ];
  const grid=document.createElement('div');grid.className='levelup-achievements';
  achievements.forEach(([name,desc,unlocked])=>{const item=document.createElement('article');item.className=`levelup-achievement${unlocked?' unlocked':''}`;const icon=document.createElement('span');icon.textContent=unlocked?'✧':'◇';const title=document.createElement('b');title.textContent=name;const text=document.createElement('small');text.textContent=desc;const status=document.createElement('em');status.textContent=unlocked?'Unlocked':'Not yet';item.append(icon,title,text,status);grid.append(item);});
  const rules=document.createElement('p');rules.className='levelup-note';rules.textContent='Points are a friendly progress indicator, not a grade. They are recalculated from your saved records. Editing or deleting records may change your points. This page does not award points for money amounts or compare you with other people.';
  section.append(intro,card,stats,achievementTitle,grid,rules);host.append(section);
}

function renderReportsPage(host) {
  const section=document.createElement('section');section.className='reports-page';
  const intro=document.createElement('p');intro.className='reports-intro';intro.textContent='A simple overview of the records saved in this app. Choose a period to review your activity.';
  const controls=document.createElement('div');controls.className='reports-controls';
  const period=document.createElement('select');period.setAttribute('aria-label','Report period');
  [['week','This week'],['month','This month'],['all','All time']].forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;period.append(option);});
  controls.append(period);
  const summary=document.createElement('div');summary.className='reports-summary';
  const moneyGrid=document.createElement('div');moneyGrid.className='reports-money-grid';
  const activity=document.createElement('div');activity.className='reports-activity-grid';
  const details=document.createElement('section');details.className='reports-details';
  const money=value=>`₱${Number(value||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  function dateKey(date){const d=new Date(date);return Number.isNaN(d.getTime())?'':`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
  function inPeriod(date,mode){
    if(mode==='all')return true;
    const d=new Date(`${date||''}T12:00:00`);if(Number.isNaN(d.getTime()))return false;
    const now=new Date();const start=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    if(mode==='month')return d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth();
    const day=(start.getDay()+6)%7;start.setDate(start.getDate()-day);
    const end=new Date(start);end.setDate(end.getDate()+7);
    return d>=start&&d<end;
  }
  function metric(label,value,note){const card=document.createElement('article');card.className='reports-metric';const name=document.createElement('small');name.textContent=label;const val=document.createElement('strong');val.textContent=value;const sub=document.createElement('span');sub.textContent=note;card.append(name,val,sub);return card;}
  function draw(){
    const mode=period.value;
    const tx=(data.transactions||[]).filter(t=>inPeriod(t.date,mode));
    const income=tx.filter(t=>t.type==='income').reduce((s,t)=>s+Number(t.amount||0),0);
    const expenses=tx.filter(t=>t.type==='expense').reduce((s,t)=>s+Number(t.amount||0),0);
    const transfers=tx.filter(t=>t.type==='transfer').length;
    const completedHabits=(data.habits||[]).reduce((sum,h)=>sum+(Array.isArray(h.completedDates)?h.completedDates.filter(d=>inPeriod(d,mode)).length:(h.done?1:0)),0);
    const totalTasks=(data.tasks||[]).length,doneTasks=(data.tasks||[]).filter(t=>t.done).length;
    const completedReadings=(data.bibleReadings||[]).filter(r=>r.done&&inPeriod(r.date,mode)).length;
    const journalEntries=(data.journal||[]).filter(e=>inPeriod(e.date,mode)).length;
    summary.replaceChildren(metric('Money in',money(income),'Recorded income'),metric('Money out',money(expenses),'Recorded expenses'),metric('Net movement',money(income-expenses),'Income minus expenses'));
    moneyGrid.replaceChildren(metric('Wallet balance',money((data.wallets||[]).reduce((sum,w)=>sum+Number(w.balance||0),0)),'Current total across wallets'),metric('Transfers',String(transfers),'Wallet moves; not income or expense'));
    activity.replaceChildren(metric('Tasks completed',`${doneTasks} / ${totalTasks}`,'Current task list status'),metric('Habit check-ins',String(completedHabits),'Saved habit completion dates'),metric('Bible readings',String(completedReadings),'Completed reading records'),metric('Journal entries',String(journalEntries),'Entries dated in this period'));
    details.replaceChildren();
    const heading=document.createElement('h3');heading.textContent='Recent money activity';
    const list=document.createElement('div');list.className='reports-transaction-list';
    if(!tx.length){const empty=document.createElement('p');empty.className='reports-empty';empty.textContent='No money transactions recorded for this period.';list.append(empty);}
    tx.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,8).forEach(t=>{const row=document.createElement('div');row.className='reports-transaction-row';const label=document.createElement('span');label.textContent=`${t.description||t.category||'Transaction'} · ${t.date||'No date'}`;const amount=document.createElement('b');amount.textContent=`${t.type==='income'?'+':t.type==='expense'?'−':''}${money(t.amount)}`;row.append(label,amount);list.append(row);});
    details.append(heading,list);
  }
  period.addEventListener('change',draw);draw();
  const note=document.createElement('p');note.className='reports-note';note.textContent='Reports summarize data currently stored on this device. Task totals show current completion status because task completion dates are not recorded yet. Savings contributions and debt payments are not included in money movement.';
  section.append(intro,controls,summary,moneyGrid,activity,details,note);host.append(section);
}

function renderMoneyPage(host) {
  if (!Array.isArray(data.wallets)) data.wallets = cloneDefaults().wallets;
  if (!Array.isArray(data.transactions)) data.transactions = [];
  const wallets = data.wallets;
  const transactions = data.transactions;
  const money = value => `₱${Number(value||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const walletById = id => wallets.find(w=>w.id===id);
  const sum = wallets.reduce((total,w)=>total+Number(w.balance||0),0);
  const today = new Date().toISOString().slice(0,10);
  const totalIncome = transactions.filter(t=>t.type==='income').reduce((s,t)=>s+Number(t.amount||0),0);
  const totalExpense = transactions.filter(t=>t.type==='expense').reduce((s,t)=>s+Number(t.amount||0),0);

  const overview=document.createElement('section');overview.className='money-overview';
  const overviewHead=document.createElement('div');overviewHead.className='money-overview-head';
  const label=document.createElement('span');label.textContent='TOTAL WALLET BALANCE';
  const total=document.createElement('strong');total.textContent=money(sum);
  overviewHead.append(label,total);
  const stats=document.createElement('div');stats.className='money-mini-stats';
  [[`Income`,totalIncome,'income'],['Expenses',totalExpense,'expense']].forEach(([name,value,kind])=>{
    const item=document.createElement('div');item.className=`money-mini-stat ${kind}`;
    const k=document.createElement('small');k.textContent=name;
    const v=document.createElement('b');v.textContent=money(value);
    item.append(k,v);stats.append(item);
  });
  overview.append(overviewHead,stats);

  const walletSection=document.createElement('section');walletSection.className='money-section';
  const walletHead=document.createElement('div');walletHead.className='money-section-head';
  const walletTitle=document.createElement('h3');walletTitle.textContent='My wallets';
  const addWallet=document.createElement('button');addWallet.type='button';addWallet.className='money-text-btn';addWallet.textContent='+ Add wallet';
  walletHead.append(walletTitle,addWallet);
  const walletGrid=document.createElement('div');walletGrid.className='money-wallet-grid';
  const walletIcons={cash:'👛',gcash:'💙',maribank:'🏦'};
  function drawWallets(){
    walletGrid.replaceChildren();
    wallets.forEach(wallet=>{
      const card=document.createElement('article');card.className='money-wallet-card';
      const top=document.createElement('div');top.className='money-wallet-top';
      const icon=document.createElement('span');icon.className='money-wallet-icon';icon.textContent=walletIcons[wallet.id]||'💰';
      const name=document.createElement('b');name.textContent=wallet.name;
      top.append(icon,name);
      const balance=document.createElement('strong');balance.textContent=money(wallet.balance);
      const edit=document.createElement('button');edit.type='button';edit.className='money-text-btn';edit.textContent='Rename';
      edit.addEventListener('click',()=>{const next=prompt('Wallet name',wallet.name);if(next===null)return;const clean=next.trim();if(!clean)return;wallet.name=clean;save();openPanel('money');});
      card.append(top,balance,edit);walletGrid.append(card);
    });
  }
  addWallet.addEventListener('click',()=>{
    const name=prompt('Name your wallet (for example, Bank or Savings wallet)');if(name===null)return;
    const clean=name.trim();if(!clean)return;
    if(wallets.some(w=>w.name.toLowerCase()===clean.toLowerCase())){showToast('A wallet with that name already exists.');return;}
    wallets.push({id:`wallet-${Date.now()}`,name:clean,balance:0});save();openPanel('money');
  });
  drawWallets();walletSection.append(walletHead,walletGrid);

  const formSection=document.createElement('section');formSection.className='money-section money-entry-section';
  const formTitle=document.createElement('h3');formTitle.textContent='Add a transaction';
  const form=document.createElement('form');form.className='money-form';
  form.innerHTML=`
    <div class="money-type-switch" role="group" aria-label="Transaction type">
      <label><input type="radio" name="type" value="expense" checked><span>Expense</span></label>
      <label><input type="radio" name="type" value="income"><span>Income</span></label>
      <label><input type="radio" name="type" value="transfer"><span>Transfer</span></label>
    </div>
    <label class="money-field"><span>Amount (₱)</span><input name="amount" type="number" min="0.01" step="0.01" inputmode="decimal" placeholder="0.00" required></label>
    <label class="money-field"><span>Description</span><input name="description" maxlength="90" placeholder="What was this for?" required></label>
    <div class="money-form-row">
      <label class="money-field"><span>Wallet</span><select name="wallet"></select></label>
      <label class="money-field money-to-field" hidden><span>Send to</span><select name="toWallet"></select></label>
      <label class="money-field money-category-field"><span>Category</span><select name="category"><option>Food</option><option>Transport</option><option>Bills</option><option>Shopping</option><option>Health</option><option>Salary</option><option>Other</option></select></label>
    </div>
    <label class="money-field"><span>Date</span><input name="date" type="date" value="${today}" required></label>
    <button class="primary-btn money-submit" type="submit">Save transaction</button>`;
  const walletSelect=form.elements.wallet, toSelect=form.elements.toWallet;
  wallets.forEach(w=>{const a=document.createElement('option');a.value=w.id;a.textContent=w.name;walletSelect.append(a);const b=document.createElement('option');b.value=w.id;b.textContent=w.name;toSelect.append(b);});
  const typeInputs=[...form.querySelectorAll('input[name="type"]')];
  const syncType=()=>{
    const type=form.querySelector('input[name="type"]:checked').value;
    form.querySelector('.money-to-field').hidden=type!=='transfer';
    form.querySelector('.money-category-field').hidden=type==='transfer';
    form.querySelector('.money-submit').textContent=type==='transfer'?'Transfer money':'Save transaction';
  };
  typeInputs.forEach(input=>input.addEventListener('change',syncType));
  syncType();
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const fd=new FormData(form),type=String(fd.get('type')),amount=Number(fd.get('amount'));
    const from=walletById(String(fd.get('wallet'))),to=walletById(String(fd.get('toWallet')));
    if(!Number.isFinite(amount)||amount<=0){showToast('Enter an amount greater than zero.');return;}
    if(!from){showToast('Choose a wallet.');return;}
    if(type==='transfer'){
      if(!to||to.id===from.id){showToast('Choose two different wallets.');return;}
      if(Number(from.balance)<amount){showToast('Not enough balance in the selected wallet.');return;}
      from.balance=Number(from.balance)-amount;to.balance=Number(to.balance)+amount;
    }else if(type==='expense'){
      if(Number(from.balance)<amount){showToast('Not enough balance in the selected wallet.');return;}
      from.balance=Number(from.balance)-amount;
    }else from.balance=Number(from.balance)+amount;
    transactions.unshift({id:`tx-${Date.now()}`,type,amount,description:String(fd.get('description')).trim(),walletId:from.id,toWalletId:type==='transfer'?to.id:null,category:type==='transfer'?'Transfer':String(fd.get('category')),date:String(fd.get('date')),createdAt:Date.now()});
    save();openPanel('money');showToast(type==='transfer'?'Wallet transfer recorded.':'Transaction saved. ♡');
  });
  formSection.append(formTitle,form);

  const history=document.createElement('section');history.className='money-section';
  const historyHead=document.createElement('div');historyHead.className='money-section-head';
  const historyTitle=document.createElement('h3');historyTitle.textContent='Recent transactions';
  const filter=document.createElement('select');filter.className='money-filter';filter.setAttribute('aria-label','Filter transactions');
  [['all','All'],['income','Income'],['expense','Expenses'],['transfer','Transfers']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;filter.append(o);});
  historyHead.append(historyTitle,filter);
  const list=document.createElement('div');list.className='money-transaction-list';
  function drawHistory(){
    list.replaceChildren();
    const shown=transactions.filter(t=>filter.value==='all'||t.type===filter.value).slice(0,50);
    if(!shown.length){const empty=document.createElement('div');empty.className='money-empty';empty.textContent='No transactions yet. Your activity will appear here.';list.append(empty);return;}
    shown.forEach(tx=>{
      const row=document.createElement('article');row.className='money-transaction';
      const icon=document.createElement('span');icon.className=`money-tx-icon ${tx.type}`;icon.textContent=tx.type==='income'?'＋':tx.type==='expense'?'−':'↗';
      const details=document.createElement('div');details.className='money-tx-details';
      const desc=document.createElement('b');desc.textContent=tx.description||tx.category||'Transaction';
      const meta=document.createElement('small');
      const from=walletById(tx.walletId),to=walletById(tx.toWalletId);
      meta.textContent=tx.type==='transfer'?`${from?.name||'Wallet'} → ${to?.name||'Wallet'} · ${tx.date}`:`${tx.category||tx.type} · ${from?.name||'Wallet'} · ${tx.date}`;
      details.append(desc,meta);
      const amountLabel=document.createElement('strong');amountLabel.className=tx.type;
      amountLabel.textContent=`${tx.type==='income'?'+':tx.type==='expense'?'−':''}${money(tx.amount)}`;
      const remove=document.createElement('button');remove.type='button';remove.className='money-delete';remove.textContent='×';remove.setAttribute('aria-label','Delete transaction');
      remove.addEventListener('click',()=>{
        if(!confirm('Delete this transaction and reverse its wallet balance change?'))return;
        const wallet=walletById(tx.walletId),dest=walletById(tx.toWalletId);
        if(tx.type==='income'&&wallet)wallet.balance=Number(wallet.balance)-Number(tx.amount);
        if(tx.type==='expense'&&wallet)wallet.balance=Number(wallet.balance)+Number(tx.amount);
        if(tx.type==='transfer'&&wallet&&dest){wallet.balance=Number(wallet.balance)+Number(tx.amount);dest.balance=Number(dest.balance)-Number(tx.amount);}
        data.transactions=data.transactions.filter(item=>item.id!==tx.id);save();openPanel('money');
      });
      row.append(icon,details,amountLabel,remove);list.append(row);
    });
  }
  filter.addEventListener('change',drawHistory);drawHistory();history.append(historyHead,list);
  host.append(overview,walletSection,formSection,history);
}


function renderSavingsPage(host) {
  if (!Array.isArray(data.savingsGoals)) data.savingsGoals=[];
  const goals=data.savingsGoals;
  const money=value=>`₱${Number(value||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const totalSaved=goals.reduce((sum,g)=>sum+Number(g.saved||0),0);
  const totalTarget=goals.reduce((sum,g)=>sum+Number(g.target||0),0);
  const completed=goals.filter(g=>Number(g.target)>0&&Number(g.saved)>=Number(g.target)).length;
  const summary=document.createElement('section');summary.className='savings-summary';
  const eyebrow=document.createElement('span');eyebrow.textContent='LITTLE BY LITTLE, IT ADDS UP';
  const title=document.createElement('h3');title.textContent='Your savings garden';
  const amount=document.createElement('strong');amount.textContent=money(totalSaved);
  const caption=document.createElement('small');caption.textContent=`Saved across ${goals.length} ${goals.length===1?'goal':'goals'}`;
  const stats=document.createElement('div');stats.className='savings-summary-stats';
  [[`Target total`,money(totalTarget)],['Goals reached',String(completed)]].forEach(([k,v])=>{
    const item=document.createElement('div');const label=document.createElement('small');label.textContent=k;const value=document.createElement('b');value.textContent=v;item.append(label,value);stats.append(item);
  });
  summary.append(eyebrow,title,amount,caption,stats);

  const addSection=document.createElement('section');addSection.className='savings-section';
  const addTitle=document.createElement('h3');addTitle.textContent='Create a savings goal';
  const form=document.createElement('form');form.className='savings-form';
  form.innerHTML=`
    <label><span>Goal name</span><input name="name" maxlength="80" placeholder="e.g. Emergency fund" required></label>
    <div class="savings-form-row">
      <label><span>Target amount (₱)</span><input name="target" type="number" min="1" step="0.01" placeholder="5000" required></label>
      <label><span>Target date (optional)</span><input name="date" type="date"></label>
    </div>
    <button class="primary-btn" type="submit">＋ Create goal</button>`;
  form.addEventListener('submit',e=>{
    e.preventDefault();const fd=new FormData(form);const name=String(fd.get('name')||'').trim();const target=Number(fd.get('target'));
    if(!name||!Number.isFinite(target)||target<=0){showToast('Enter a goal name and a target greater than zero.');return;}
    goals.unshift({id:`saving-${Date.now()}`,name,target,saved:0,targetDate:String(fd.get('date')||''),createdAt:Date.now(),history:[]});
    save();openPanel('savings');showToast('Your savings goal has been created. 🌱');
  });
  addSection.append(addTitle,form);

  const section=document.createElement('section');section.className='savings-section';
  const head=document.createElement('div');head.className='savings-section-head';
  const listTitle=document.createElement('h3');listTitle.textContent='Your goals';
  const count=document.createElement('span');count.textContent=`${goals.length} ${goals.length===1?'goal':'goals'}`;
  head.append(listTitle,count);
  const list=document.createElement('div');list.className='savings-goal-list';
  if(!goals.length){const empty=document.createElement('div');empty.className='savings-empty';empty.textContent='No savings goals yet. Start with something small that matters to you. 🌷';list.append(empty);}
  goals.forEach(goal=>{
    if(!Array.isArray(goal.history))goal.history=[];
    const saved=Number(goal.saved||0),target=Number(goal.target||0),percent=target>0?Math.min(100,Math.round(saved/target*100)):0;
    const card=document.createElement('article');card.className='savings-goal-card';
    const top=document.createElement('div');top.className='savings-goal-top';
    const name=document.createElement('b');name.textContent=goal.name;
    const pct=document.createElement('strong');pct.textContent=`${percent}%`;
    top.append(name,pct);
    const track=document.createElement('div');track.className='savings-track';
    const fill=document.createElement('span');fill.style.width=`${percent}%`;track.append(fill);
    const amounts=document.createElement('div');amounts.className='savings-amounts';
    const current=document.createElement('b');current.textContent=money(saved);
    const targetText=document.createElement('small');targetText.textContent=`of ${money(target)}`;
    amounts.append(current,targetText);
    const remain=document.createElement('small');remain.className='savings-remaining';
    remain.textContent=percent>=100?'Goal reached! 🎉':`${money(Math.max(0,target-saved))} to go`;
    if(goal.targetDate){const date=document.createElement('small');date.className='savings-date';date.textContent=`Target date: ${goal.targetDate}`;}
    const actions=document.createElement('div');actions.className='savings-actions';
    const add=document.createElement('button');add.type='button';add.className='primary-btn';add.textContent='+ Add savings';
    add.addEventListener('click',()=>{
      const raw=prompt(`Add an amount to "${goal.name}" (₱)`);if(raw===null)return;
      const value=Number(raw);if(!Number.isFinite(value)||value<=0){showToast('Enter a valid amount greater than zero.');return;}
      goal.saved=Number(goal.saved||0)+value;goal.history.push({id:`contrib-${Date.now()}`,amount:value,date:new Date().toISOString().slice(0,10)});
      save();openPanel('savings');showToast('Savings contribution added. ♡');
    });
    const historyBtn=document.createElement('button');historyBtn.type='button';historyBtn.textContent='History';
    historyBtn.addEventListener('click',()=>{
      const lines=goal.history.length?goal.history.slice().reverse().map(item=>`${item.date}  +${money(item.amount)}`).join('\n'):'No contributions recorded yet.';
      alert(`${goal.name}\n\n${lines}`);
    });
    const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';
    edit.addEventListener('click',()=>{
      const newName=prompt('Goal name',goal.name);if(newName===null)return;
      const clean=newName.trim();if(!clean)return;
      const newTarget=prompt('Target amount (₱)',String(goal.target));if(newTarget===null)return;
      const value=Number(newTarget);if(!Number.isFinite(value)||value<=0){showToast('Enter a valid target amount.');return;}
      goal.name=clean;goal.target=value;save();openPanel('savings');
    });
    const remove=document.createElement('button');remove.type='button';remove.className='savings-remove';remove.textContent='×';remove.setAttribute('aria-label',`Delete ${goal.name}`);
    remove.addEventListener('click',()=>{if(!confirm(`Delete "${goal.name}" and its contribution history?`))return;data.savingsGoals=data.savingsGoals.filter(item=>item.id!==goal.id);save();openPanel('savings');});
    actions.append(add,historyBtn,edit,remove);
    card.append(top,track,amounts,remain,actions);list.append(card);
  });
  section.append(head,list);
  host.append(summary,addSection,section);
}


function renderDebtPage(host) {
  if(!Array.isArray(data.debts))data.debts=[];
  if(!Array.isArray(data.debtCategories))data.debtCategories=['Shopee','Credit card','Loan','Personal','Other'];
  const debts=data.debts,categories=data.debtCategories;
  const money=v=>`₱${Number(v||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const remaining=d=>Math.max(0,Number(d.total||0)-Number(d.paid||0));
  const totalRemaining=debts.reduce((s,d)=>s+remaining(d),0);
  const totalPaid=debts.reduce((s,d)=>s+Number(d.paid||0),0);
  const active=debts.filter(d=>remaining(d)>0).length;
  const summary=document.createElement('section');summary.className='debt-summary';
  const eyebrow=document.createElement('span');eyebrow.textContent='ONE PAYMENT AT A TIME';
  const heading=document.createElement('h3');heading.textContent='Your debt overview';
  const amount=document.createElement('strong');amount.textContent=money(totalRemaining);
  const caption=document.createElement('small');caption.textContent='Total remaining balance';
  const stats=document.createElement('div');stats.className='debt-summary-stats';
  [[`Total paid`,money(totalPaid)],['Active debts',String(active)]].forEach(([k,v])=>{const item=document.createElement('div');const l=document.createElement('small');l.textContent=k;const b=document.createElement('b');b.textContent=v;item.append(l,b);stats.append(item);});
  summary.append(eyebrow,heading,amount,caption,stats);

  const addSection=document.createElement('section');addSection.className='debt-section';
  const addTitle=document.createElement('h3');addTitle.textContent='Add a debt';
  const form=document.createElement('form');form.className='debt-form';
  const options=categories.map(c=>`<option>${String(c).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}</option>`).join('');
  form.innerHTML=`
    <label><span>Debt name</span><input name="name" maxlength="80" placeholder="e.g. Online purchase" required></label>
    <div class="debt-form-row">
      <label><span>Category</span><select name="category">${options}</select></label>
      <label><span>Total amount (₱)</span><input name="total" type="number" min="0.01" step="0.01" placeholder="3000" required></label>
    </div>
    <div class="debt-form-row">
      <label><span>Installments</span><select name="installments">${Array.from({length:12},(_,i)=>`<option value="${i+1}">${i+1} ${i===0?'payment':'payments'}</option>`).join('')}</select></label>
      <label><span>First due date</span><input name="dueDate" type="date" required></label>
    </div>
    <button class="primary-btn" type="submit">＋ Add debt</button>`;
  form.addEventListener('submit',e=>{
    e.preventDefault();const fd=new FormData(form),name=String(fd.get('name')||'').trim(),total=Number(fd.get('total')),installments=Number(fd.get('installments')),dueDate=String(fd.get('dueDate')||'');
    if(!name||!Number.isFinite(total)||total<=0||!dueDate){showToast('Complete the debt details with a valid amount and due date.');return;}
    debts.unshift({id:`debt-${Date.now()}`,name,category:String(fd.get('category')),total,paid:0,installments,dueDate,payments:[],createdAt:Date.now()});
    save();openPanel('debt');showToast('Debt added to your tracker.');
  });
  addSection.append(addTitle,form);

  const categoryTools=document.createElement('div');categoryTools.className='debt-category-tools';
  const categoryLabel=document.createElement('span');categoryLabel.textContent='Categories';
  const categoryList=document.createElement('div');categoryList.className='debt-category-chips';
  categories.forEach(c=>{const chip=document.createElement('span');chip.textContent=c;categoryList.append(chip);});
  const addCategory=document.createElement('button');addCategory.type='button';addCategory.textContent='+ Add category';
  addCategory.addEventListener('click',()=>{const raw=prompt('New debt category');if(raw===null)return;const name=raw.trim();if(!name)return;if(categories.some(c=>c.toLowerCase()===name.toLowerCase())){showToast('That category already exists.');return;}categories.push(name);save();openPanel('debt');});
  categoryTools.append(categoryLabel,categoryList,addCategory);

  const listSection=document.createElement('section');listSection.className='debt-section';
  const listHead=document.createElement('div');listHead.className='debt-section-head';
  const listTitle=document.createElement('h3');listTitle.textContent='Debt list';
  const filter=document.createElement('select');filter.className='debt-filter';filter.setAttribute('aria-label','Filter debts');
  [['all','All debts'],['active','Unpaid'],['paid','Paid']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;filter.append(o);});
  listHead.append(listTitle,filter);
  const list=document.createElement('div');list.className='debt-list';
  function datePlusMonths(dateString,months){
    const parts=dateString.split('-').map(Number);if(parts.length!==3)return dateString;
    const d=new Date(parts[0],parts[1]-1,1);d.setMonth(d.getMonth()+months);
    const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(parts[2],last));
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }
  function draw(){
    list.replaceChildren();
    const shown=debts.filter(d=>filter.value==='all'||(filter.value==='active'?remaining(d)>0:remaining(d)<=0));
    if(!shown.length){const empty=document.createElement('div');empty.className='debt-empty';empty.textContent='No debts in this view. Add a debt to start tracking payments.';list.append(empty);return;}
    shown.forEach(debt=>{
      if(!Array.isArray(debt.payments))debt.payments=[];
      const total=Number(debt.total||0),paid=Number(debt.paid||0),left=remaining(debt),count=Math.max(1,Math.min(12,Number(debt.installments||1)));
      const installment=total/count,paidCount=Math.min(count,Math.floor((paid+0.000001)/installment));
      const nextDue=left>0?datePlusMonths(debt.dueDate||new Date().toISOString().slice(0,10),paidCount):'';
      const percent=total>0?Math.min(100,Math.round(paid/total*100)):0;
      const card=document.createElement('article');card.className='debt-card';
      const top=document.createElement('div');top.className='debt-card-top';
      const titleBox=document.createElement('div');titleBox.className='debt-card-title';
      const name=document.createElement('b');name.textContent=debt.name;
      const meta=document.createElement('small');meta.textContent=`${debt.category||'Other'} · ${count} installments`;
      titleBox.append(name,meta);
      const status=document.createElement('span');status.className=`debt-status ${left<=0?'paid':'unpaid'}`;status.textContent=left<=0?'Paid':'Unpaid';
      top.append(titleBox,status);
      const amounts=document.createElement('div');amounts.className='debt-amounts';
      const leftAmount=document.createElement('strong');leftAmount.textContent=money(left);
      const totalText=document.createElement('small');totalText.textContent=`remaining of ${money(total)}`;
      amounts.append(leftAmount,totalText);
      const track=document.createElement('div');track.className='debt-track';const fill=document.createElement('span');fill.style.width=`${percent}%`;track.append(fill);
      const progress=document.createElement('div');progress.className='debt-progress-label';
      const paidLabel=document.createElement('span');paidLabel.textContent=`Paid ${money(paid)} (${percent}%)`;
      const planLabel=document.createElement('span');planLabel.textContent=`${paidCount}/${count} installments`;
      progress.append(paidLabel,planLabel);
      const due=document.createElement('small');due.className='debt-next-due';due.textContent=left<=0?'All installments completed':`Next due: ${nextDue} · Planned payment: ${money(installment)}`;
      const actions=document.createElement('div');actions.className='debt-actions';
      const pay=document.createElement('button');pay.type='button';pay.className='primary-btn';pay.textContent=left<=0?'Paid in full':'+ Record payment';pay.disabled=left<=0;
      pay.addEventListener('click',()=>{
        const raw=prompt(`Remaining: ${money(left)}\nEnter payment amount (₱)`);
        if(raw===null)return;const value=Number(raw);
        if(!Number.isFinite(value)||value<=0||value>left){showToast(`Enter an amount between ₱0.01 and ${money(left)}.`);return;}
        debt.paid=paid+value;debt.payments.push({id:`payment-${Date.now()}`,amount:value,date:new Date().toISOString().slice(0,10)});
        save();openPanel('debt');showToast('Payment recorded.');
      });
      const history=document.createElement('button');history.type='button';history.textContent='Payment history';
      history.addEventListener('click',()=>{
        const rows=debt.payments.length?debt.payments.slice().reverse().map(p=>`${p.date}  ${money(p.amount)}`).join('\n'):'No payments recorded yet.';
        alert(`${debt.name}\n\n${rows}`);
      });
      const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';
      edit.addEventListener('click',()=>{
        const newName=prompt('Debt name',debt.name);if(newName===null)return;const clean=newName.trim();if(!clean)return;
        const newTotal=prompt('Total debt amount (₱)',String(debt.total));if(newTotal===null)return;
        const value=Number(newTotal);if(!Number.isFinite(value)||value<paid){showToast(`Total amount cannot be less than payments already made (${money(paid)}).`);return;}
        debt.name=clean;debt.total=value;save();openPanel('debt');
      });
      const remove=document.createElement('button');remove.type='button';remove.className='debt-remove';remove.textContent='×';remove.setAttribute('aria-label',`Delete ${debt.name}`);
      remove.addEventListener('click',()=>{if(!confirm(`Delete "${debt.name}" and its payment history?`))return;data.debts=data.debts.filter(d=>d.id!==debt.id);save();openPanel('debt');});
      actions.append(pay,history,edit,remove);
      card.append(top,amounts,track,progress,due,actions);list.append(card);
    });
  }
  filter.addEventListener('change',draw);draw();
  listSection.append(listHead,list);
  host.append(summary,addSection,categoryTools,listSection);
}


function renderHealthPage(host) {
  const tasks=Array.isArray(data.tasks)?data.tasks:[];
  const habits=Array.isArray(data.habits)?data.habits:[];
  const today=new Date();
  const todayKey=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const isHealth=item=>String(item.category||'').toLowerCase()==='health';
  const healthTasks=tasks.filter(isHealth);
  const healthHabits=habits.filter(isHealth);
  healthHabits.forEach(h=>{if(!Array.isArray(h.completedDates))h.completedDates=h.done?[todayKey]:[];});
  const doneTasks=healthTasks.filter(t=>t.done).length;
  const doneHabits=healthHabits.filter(h=>h.completedDates.includes(todayKey)).length;
  const total=healthTasks.length+healthHabits.length;
  const completed=doneTasks+doneHabits;
  const percent=total?Math.round(completed/total*100):0;

  const hero=document.createElement('section');hero.className='health-welcome';
  const copy=document.createElement('div');
  const eyebrow=document.createElement('span');eyebrow.textContent='CARE FOR YOUR EVERYDAY';
  const title=document.createElement('h3');title.textContent='Your wellbeing garden';
  const desc=document.createElement('p');desc.textContent='A gentle place to see health-related tasks and routines together.';
  copy.append(eyebrow,title,desc);
  const icon=document.createElement('div');icon.className='health-hero-icon';icon.textContent='🌿';
  hero.append(copy,icon);

  const overview=document.createElement('section');overview.className='health-overview';
  const top=document.createElement('div');top.className='health-overview-top';
  const label=document.createElement('b');label.textContent="Today's progress";
  const pct=document.createElement('strong');pct.textContent=`${percent}%`;
  top.append(label,pct);
  const track=document.createElement('div');track.className='health-track';const fill=document.createElement('span');fill.style.width=`${percent}%`;track.append(fill);
  const stats=document.createElement('div');stats.className='health-stats';
  [[healthTasks.length,'Health tasks'],[healthHabits.length,'Health habits'],[completed,'Completed']].forEach(([n,l])=>{const box=document.createElement('div');const b=document.createElement('b');b.textContent=String(n);const small=document.createElement('small');small.textContent=l;box.append(b,small);stats.append(box);});
  overview.append(top,track,stats);

  const guide=document.createElement('section');guide.className='health-guideline';
  const guideTitle=document.createElement('b');guideTitle.textContent='What belongs here?';
  const guideText=document.createElement('p');guideText.textContent='Choose Health as the category when a task or habit supports your physical wellbeing or personal care. Examples: brush your teeth, shower, drink water, take a planned walk, or attend an appointment. Use Tasks for one-time actions and Habits for routines you repeat.';
  guide.append(guideTitle,guideText);

  function section(titleText,items,type){
    const section=document.createElement('section');section.className='health-list-section';
    const head=document.createElement('div');head.className='health-list-head';
    const h=document.createElement('h3');h.textContent=titleText;
    const count=document.createElement('small');count.textContent=String(items.length);
    head.append(h,count);
    const list=document.createElement('div');list.className='health-item-list';
    if(!items.length){const empty=document.createElement('p');empty.className='health-empty';empty.textContent=`No health ${type==='task'?'tasks':'habits'} yet. Add one from the ${type==='task'?'Tasks':'Habits'} page and choose Health as its category.`;list.append(empty);}
    items.forEach(item=>{
      const done=type==='task'?!!item.done:item.completedDates.includes(todayKey);
      const row=document.createElement('article');row.className=`health-item${done?' is-done':''}`;
      const check=document.createElement('button');check.type='button';check.className='health-item-check';check.textContent=done?'✓':'○';check.setAttribute('aria-label',done?'Mark incomplete':'Mark complete');
      check.addEventListener('click',()=>{
        if(type==='task')item.done=!item.done;
        else {const dates=new Set(item.completedDates||[]);if(dates.has(todayKey))dates.delete(todayKey);else dates.add(todayKey);item.completedDates=[...dates].sort();item.done=dates.has(todayKey);}
        save();openPanel('health');
      });
      const details=document.createElement('div');details.className='health-item-details';
      const name=document.createElement('b');name.textContent=item.text||item.title||'Untitled';
      const meta=document.createElement('small');meta.textContent=type==='task'?`Task${item.dueDate?' · Due '+item.dueDate:''}`:'Daily routine';
      details.append(name,meta);row.append(check,details);list.append(row);
    });
    section.append(head,list);return section;
  }
  const shortcuts=document.createElement('div');shortcuts.className='health-shortcuts';
  [['tasks','＋ Add health task'],['habits','＋ Add health habit']].forEach(([key,text])=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',()=>openPanel(key));shortcuts.append(b);});
  host.append(hero,overview,guide,shortcuts,section('Health tasks',healthTasks,'task'),section('Health habits',healthHabits,'habit'));
}


function renderGoalsPage(host) {
  if(!Array.isArray(data.lifeGoals))data.lifeGoals=[];
  const goals=data.lifeGoals;
  const total=goals.length;
  const completed=goals.filter(g=>g.status==='completed').length;
  const active=total-completed;
  const avg=total?Math.round(goals.reduce((s,g)=>s+goalProgress(g),0)/total):0;
  function goalProgress(g){
    const ms=Array.isArray(g.milestones)?g.milestones:[];
    if(!ms.length)return g.status==='completed'?100:0;
    return Math.round(ms.filter(m=>m.done).length/ms.length*100);
  }
  const summary=document.createElement('section');summary.className='goals-summary';
  const copy=document.createElement('div');
  const eyebrow=document.createElement('span');eyebrow.textContent='DREAM IT · PLAN IT · GROW';
  const title=document.createElement('h3');title.textContent='Your goals, one step at a time';
  const sub=document.createElement('p');sub.textContent=`${active} active · ${completed} completed`;
  copy.append(eyebrow,title,sub);
  const ring=document.createElement('div');ring.className='goals-summary-ring';ring.textContent=`${avg}%`;
  summary.append(copy,ring);

  const addSection=document.createElement('section');addSection.className='goals-section goals-create';
  const addTitle=document.createElement('h3');addTitle.textContent='Create a goal';
  const form=document.createElement('form');form.className='goals-form';
  form.innerHTML=`
    <label><span>Goal title</span><input name="title" maxlength="90" placeholder="e.g. Learn a new skill" required></label>
    <div class="goals-form-row">
      <label><span>Area</span><select name="area"><option>Personal</option><option>Study</option><option>Work</option><option>Health</option><option>Money</option><option>Creative</option><option>Other</option></select></label>
      <label><span>Target date (optional)</span><input name="date" type="date"></label>
    </div>
    <label><span>Why is this important? (optional)</span><input name="reason" maxlength="160" placeholder="Write a short reason to remind yourself"></label>
    <button class="primary-btn" type="submit">＋ Create goal</button>`;
  form.addEventListener('submit',e=>{
    e.preventDefault();const fd=new FormData(form);const title=String(fd.get('title')||'').trim();if(!title)return;
    goals.unshift({id:`goal-${Date.now()}`,title,area:String(fd.get('area')||'Personal'),targetDate:String(fd.get('date')||''),reason:String(fd.get('reason')||'').trim(),status:'active',milestones:[],createdAt:Date.now()});
    save();openPanel('goals');showToast('Your new goal is ready. 🌱');
  });
  addSection.append(addTitle,form);

  const listSection=document.createElement('section');listSection.className='goals-section';
  const head=document.createElement('div');head.className='goals-section-head';
  const listTitle=document.createElement('h3');listTitle.textContent='Your goal board';
  const filter=document.createElement('select');filter.className='goals-filter';filter.setAttribute('aria-label','Filter goals');
  [['all','All goals'],['active','In progress'],['completed','Completed']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;filter.append(o);});
  head.append(listTitle,filter);
  const list=document.createElement('div');list.className='goals-list';
  function draw(){
    list.replaceChildren();
    const shown=goals.filter(g=>filter.value==='all'||g.status===filter.value);
    if(!shown.length){const empty=document.createElement('div');empty.className='goals-empty';empty.textContent='No goals in this view yet. Add a goal and break it into small steps. 🌷';list.append(empty);return;}
    shown.forEach(goal=>{
      if(!Array.isArray(goal.milestones))goal.milestones=[];
      const progress=goalProgress(goal);
      const card=document.createElement('article');card.className=`goal-card${goal.status==='completed'?' is-completed':''}`;
      const top=document.createElement('div');top.className='goal-card-top';
      const info=document.createElement('div');info.className='goal-card-info';
      const name=document.createElement('b');name.textContent=goal.title;
      const meta=document.createElement('small');meta.textContent=`${goal.area||'Personal'}${goal.targetDate?' · Target '+goal.targetDate:''}`;
      info.append(name,meta);
      const percent=document.createElement('strong');percent.textContent=`${progress}%`;
      top.append(info,percent);
      const track=document.createElement('div');track.className='goal-track';const fill=document.createElement('span');fill.style.width=`${progress}%`;track.append(fill);
      const why=document.createElement('p');why.className='goal-reason';why.textContent=goal.reason||'Keep taking small steps toward this goal.';
      const milestoneHead=document.createElement('div');milestoneHead.className='goal-milestone-head';
      const milestoneTitle=document.createElement('b');milestoneTitle.textContent='Milestones';
      const addMilestone=document.createElement('button');addMilestone.type='button';addMilestone.textContent='+ Add step';
      addMilestone.addEventListener('click',()=>{const raw=prompt('Milestone or next step');if(raw===null)return;const text=raw.trim();if(!text)return;goal.milestones.push({id:`ms-${Date.now()}`,text,done:false});goal.status='active';save();openPanel('goals');});
      milestoneHead.append(milestoneTitle,addMilestone);
      const milestoneList=document.createElement('div');milestoneList.className='goal-milestones';
      if(!goal.milestones.length){const hint=document.createElement('small');hint.className='goal-no-milestones';hint.textContent='Break this goal into smaller steps.';milestoneList.append(hint);}
      goal.milestones.forEach(ms=>{
        const row=document.createElement('div');row.className='goal-milestone';
        const check=document.createElement('input');check.type='checkbox';check.checked=!!ms.done;check.setAttribute('aria-label',`Complete ${ms.text}`);
        check.addEventListener('change',()=>{ms.done=check.checked;goal.status=goal.milestones.length&&goal.milestones.every(m=>m.done)?'completed':'active';save();openPanel('goals');});
        const text=document.createElement('span');text.textContent=ms.text;text.className=ms.done?'done':'';
        const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label',`Remove milestone ${ms.text}`);
        remove.addEventListener('click',()=>{goal.milestones=goal.milestones.filter(m=>m.id!==ms.id);if(goal.status==='completed')goal.status='active';save();openPanel('goals');});
        row.append(check,text,remove);milestoneList.append(row);
      });
      const actions=document.createElement('div');actions.className='goal-actions';
      const complete=document.createElement('button');complete.type='button';complete.textContent=goal.status==='completed'?'Reopen goal':'Mark goal complete';
      complete.addEventListener('click',()=>{goal.status=goal.status==='completed'?'active':'completed';save();openPanel('goals');});
      const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';
      edit.addEventListener('click',()=>{
        const next=prompt('Goal title',goal.title);if(next===null)return;const clean=next.trim();if(!clean)return;
        const date=prompt('Target date (YYYY-MM-DD, leave blank to clear)',goal.targetDate||'');if(date===null)return;
        goal.title=clean;goal.targetDate=date.trim();save();openPanel('goals');
      });
      const remove=document.createElement('button');remove.type='button';remove.className='goal-remove';remove.textContent='×';remove.setAttribute('aria-label',`Delete ${goal.title}`);
      remove.addEventListener('click',()=>{if(!confirm(`Delete "${goal.title}" and its milestones?`))return;data.lifeGoals=data.lifeGoals.filter(g=>g.id!==goal.id);save();openPanel('goals');});
      actions.append(complete,edit,remove);
      card.append(top,track,why,milestoneHead,milestoneList,actions);list.append(card);
    });
  }
  filter.addEventListener('change',draw);draw();
  listSection.append(head,list);
  host.append(summary,addSection,listSection);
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

function renderHabitsPage(host) {
  const habits = Array.isArray(data.habits) ? data.habits : (data.habits = []);
  const today = new Date();
  const dateKey = (date) => {
    const y = date.getFullYear(), m = String(date.getMonth()+1).padStart(2,'0'), d = String(date.getDate()).padStart(2,'0');
    return `${y}-${m}-${d}`;
  };
  const todayKey = dateKey(today);
  const weekDays = Array.from({length:7},(_,i)=> {
    const day = new Date(today); day.setDate(today.getDate()-6+i);
    return { key: dateKey(day), label: day.toLocaleDateString(undefined,{weekday:'short'}), date: day.getDate() };
  });
  habits.forEach(habit => {
    if (!Array.isArray(habit.completedDates)) habit.completedDates = habit.done ? [todayKey] : [];
  });
  const completedToday = habits.filter(h => h.completedDates.includes(todayKey)).length;
  const percent = habits.length ? Math.round(completedToday/habits.length*100) : 0;

  const intro = document.createElement('section'); intro.className='habits-welcome';
  const copy = document.createElement('div');
  const eyebrow = document.createElement('span'); eyebrow.className='habits-eyebrow'; eyebrow.textContent='SMALL STEPS, GENTLE GROWTH';
  const heading = document.createElement('h3'); heading.textContent='Grow at your own pace';
  const sub = document.createElement('p'); sub.textContent=`${completedToday} of ${habits.length} habits completed today`;
  copy.append(eyebrow,heading,sub);
  const plant = document.createElement('div'); plant.className='habits-plant'; plant.setAttribute('aria-hidden','true');
  plant.textContent = percent===100 && habits.length ? '🌳' : percent>=50 ? '🌿' : percent>0 ? '🌱' : '🪴';
  intro.append(copy,plant);

  const progress = document.createElement('section'); progress.className='habits-progress-card';
  const progressHead=document.createElement('div');progressHead.className='habits-progress-head';
  const progressLabel=document.createElement('b');progressLabel.textContent="Today's garden";
  const progressPct=document.createElement('strong');progressPct.textContent=`${percent}%`;
  progressHead.append(progressLabel,progressPct);
  const track=document.createElement('div');track.className='habits-progress-track';
  const fill=document.createElement('span');fill.style.width=`${percent}%`;track.append(fill);
  const week=document.createElement('div');week.className='habits-week';
  weekDays.forEach(day=>{
    const cell=document.createElement('div');cell.className='habits-week-day';
    const mark=document.createElement('span');mark.className='habits-week-mark';
    const count=habits.filter(h=>h.completedDates.includes(day.key)).length;
    mark.classList.toggle('has-progress',count>0);
    mark.classList.toggle('is-full',habits.length>0 && count===habits.length);
    mark.textContent=count===0?'·':count===habits.length?'✓':String(count);
    const label=document.createElement('small');label.textContent=day.label;
    const date=document.createElement('small');date.textContent=String(day.date);
    cell.append(mark,label,date);week.append(cell);
  });
  progress.append(progressHead,track,week);

  const addCard=document.createElement('section');addCard.className='habits-add-card';
  const addTitle=document.createElement('h3');addTitle.textContent='Plant a new habit';
  const form=document.createElement('form');form.className='habits-add-form';
  form.innerHTML='<input name="habitName" maxlength="90" placeholder="e.g. Read for 10 minutes" aria-label="Habit name" required><select name="category" aria-label="Habit category"><option>Personal</option><option>Health</option><option>Study</option><option>Work</option><option>Home</option><option>Mindfulness</option></select><button class="primary-btn" type="submit">＋ Add habit</button>';
  form.addEventListener('submit',e=>{
    e.preventDefault();const values=new FormData(form);const text=String(values.get('habitName')||'').trim();if(!text)return;
    habits.push({id:Date.now(),text,category:String(values.get('category')||'Personal'),done:false,completedDates:[]});
    save();openPanel('habits');showToast('A new habit has been planted. 🌱');
  });
  addCard.append(addTitle,form);

  const listSection=document.createElement('section');listSection.className='habits-list-section';
  const listHeading=document.createElement('div');listHeading.className='habits-list-heading';
  const listTitle=document.createElement('h3');listTitle.textContent='Your growing habits';
  const count=document.createElement('span');count.textContent=`${habits.length} ${habits.length===1?'habit':'habits'}`;
  listHeading.append(listTitle,count);
  const list=document.createElement('div');list.className='habits-list';
  if(!habits.length){const empty=document.createElement('div');empty.className='habits-empty';empty.textContent='Your garden is ready. Add one small routine to begin. 🌷';list.append(empty);}
  habits.forEach(habit=>{
    const done=habit.completedDates.includes(todayKey);
    const card=document.createElement('article');card.className=`habit-card${done?' is-done':''}`;
    const toggle=document.createElement('button');toggle.type='button';toggle.className='habit-check';toggle.textContent=done?'✓':'○';toggle.setAttribute('aria-label',`${done?'Unmark':'Complete'} ${habit.text}`);
    toggle.addEventListener('click',()=>{
      const dates=new Set(habit.completedDates||[]);
      if(dates.has(todayKey))dates.delete(todayKey);else dates.add(todayKey);
      habit.completedDates=[...dates].sort();habit.done=dates.has(todayKey);save();openPanel('habits');
    });
    const detail=document.createElement('div');detail.className='habit-card-detail';
    const name=document.createElement('b');name.textContent=habit.text;
    const meta=document.createElement('small');meta.textContent=habit.category||'Personal';
    const streak=document.createElement('small');
    let streakCount=0;let cursor=new Date(today);
    while(habit.completedDates.includes(dateKey(cursor))){streakCount++;cursor.setDate(cursor.getDate()-1);}
    streak.textContent=`${streakCount} day${streakCount===1?'':'s'} in a row`;
    detail.append(name,meta,streak);
    const actions=document.createElement('div');actions.className='habit-actions';
    const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';edit.addEventListener('click',()=>{
      const updated=prompt('Edit habit name',habit.text);if(updated===null)return;const clean=updated.trim();if(!clean)return;habit.text=clean;save();openPanel('habits');
    });
    const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label',`Delete ${habit.text}`);
    remove.addEventListener('click',()=>{if(!confirm(`Remove "${habit.text}"?`))return;data.habits=data.habits.filter(item=>item.id!==habit.id);save();openPanel('habits');});
    actions.append(edit,remove);card.append(toggle,detail,actions);list.append(card);
  });
  listSection.append(listHeading,list);
  host.append(intro,progress,addCard,listSection);
}

function renderIndividualPage(host, key) {
  renderPageHero(host,key);
  const body=document.createElement('div');body.className='page-feature-body';
  if(key==='money') renderMoneyPage(body);
  else if(key==='savings') renderSavingsPage(body);
  else if(key==='debt') renderDebtPage(body);
  else if(key==='health') renderHealthPage(body);
  else if(key==='goals') renderGoalsPage(body);
  else if(key==='calendar') renderCalendar(body);
  else if(key==='tasks') renderTasksPage(body);
  else if(key==='habits') renderHabitsPage(body);
  else if(key==='schedules') renderSchedulesPage(body); else if(key==='notes') renderNotes(body);
  else if(key==='journalPage') renderJournalPage(body);
  else if(key==='bible') renderBiblePage(body);
  else if(key==='reports') renderReportsPage(body);
  else if(key==='levelUp') renderLevelUpPage(body);
  else renderFeaturePlaceholder(body,key);
  host.append(body);
}

function openPanel(view) {
  activeView = view;
  try { localStorage.setItem(ACTIVE_VIEW_KEY, view); } catch {}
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
      : ['money','savings','debt','health','goals','reports','levelUp','settings'].includes(view) ? 'more' : view;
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
  const exportButton = document.createElement('button'); exportButton.className = 'primary-btn settings-export'; exportButton.type = 'button'; exportButton.textContent = 'Download backup'; exportButton.addEventListener('click', exportData);
  const importLabel = document.createElement('label'); importLabel.className = 'settings-import-label'; importLabel.textContent = 'Restore from backup file';
  const importInput = document.createElement('input'); importInput.type = 'file'; importInput.accept = '.json,application/json'; importInput.setAttribute('aria-label','Choose AlphaLifaLouge backup JSON file');
  importInput.addEventListener('change', async () => {
    const file = importInput.files && importInput.files[0]; if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const restored = parsed && parsed.format === 'AlphaLifaLouge-backup' ? parsed.data : parsed;
      if (!restored || typeof restored !== 'object' || Array.isArray(restored) ||
          !['tasks','habits','schedule','journal','notes','wallets','transactions','calendarEntries','lifeGoals'].some(key => Array.isArray(restored[key]))) {
        throw new Error('This file does not look like an AlphaLifaLouge backup.');
      }
      if (!confirm('Restore this backup? Current app data on this device will be replaced.')) { importInput.value=''; return; }
      const defaults=cloneDefaults();
      data={...defaults,...restored};
      if (parsed.format === 'AlphaLifaLouge-backup' && parsed.preferences && typeof parsed.preferences === 'object') {
        preferences={...defaultPreferences,...parsed.preferences};
        savePreferences();
      }
      save(); renderAll(); setDayScene(); openPanel('settings'); showToast('Backup restored successfully.');
    } catch(error) { alert(error.message || 'Could not restore this backup.'); }
    importInput.value='';
  });
  importLabel.append(importInput);
  const restoreHelp=document.createElement('p');restoreHelp.className='settings-help';restoreHelp.textContent='Restoring replaces the data currently stored in this browser. Choose a backup JSON file you previously exported.';
  const danger=document.createElement('section');danger.className='settings-danger';
  const dangerTitle=document.createElement('h3');dangerTitle.textContent='Reset app data';
  const dangerText=document.createElement('p');dangerText.textContent='Permanently clears this app’s saved records from this browser and returns the app data to its starter state. This does not delete a downloaded backup.';
  const resetButton=document.createElement('button');resetButton.type='button';resetButton.className='settings-reset';resetButton.textContent='Reset all app data';
  resetButton.addEventListener('click',()=>{
    const confirmation=prompt('Type RESET to clear all AlphaLifaLouge records stored in this browser.');
    if(confirmation!=='RESET'){if(confirmation!==null)showToast('Reset cancelled.');return;}
    data=cloneDefaults();save();renderAll();openPanel('settings');showToast('App data has been reset.');
  });
  danger.append(dangerTitle,dangerText,resetButton);
  dataGroup.append(storage, exportButton, importLabel, restoreHelp, danger); host.append(dataGroup);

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
  const backup = { format: 'AlphaLifaLouge-backup', version: APP_VERSION, exportedAt: new Date().toISOString(), preferences, data };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = `alpha-lifa-lounge-backup-${new Date().toISOString().slice(0,10)}.json`; link.click();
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
openPanel(activeView);
setInterval(() => {
  const before = $('greeting').textContent;
  setDayScene();
  if (before !== $('greeting').textContent) showToast('A new part of the day begins. \u2661');
}, 30000);


// V34 opening video: let the complete walking-and-greeting clip play once, then reveal the unchanged V32 home.
(() => {
  const opening = document.getElementById('openingScreen');
  const video = document.getElementById('openingVideo');
  if (!opening || !video) return;
  let closed = false;
  const closeOpening = () => {
    if (closed) return;
    closed = true;
    opening.classList.add('is-leaving');
    window.setTimeout(() => opening.remove(), 700);
  };
  video.addEventListener('ended', closeOpening, { once: true });
  video.addEventListener('error', () => window.setTimeout(closeOpening, 1200), { once: true });
  const playAttempt = video.play();
  if (playAttempt && typeof playAttempt.catch === 'function') {
    playAttempt.catch(() => { video.controls = true; window.setTimeout(closeOpening, 5600); });
  }
  window.setTimeout(closeOpening, 6500);
})();
