const $ = (id) => document.getElementById(id);
const ASSET = 'assets/';
const STORAGE_KEY = 'alphaLifaData';
const STORAGE_VERSION_KEY = 'alphaLifaSchemaVersion';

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
      timeIns: Array.isArray(parsed.timeIns) ? parsed.timeIns : []
    };
  } catch { return cloneDefaults(); }
}

let data = loadData();
let backgroundMode = localStorage.getItem('alphaLifaBackground') || 'auto';
if (!['auto', 'morning', 'afternoon', 'evening'].includes(backgroundMode)) backgroundMode = 'auto';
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
  const counts = {
    morning: { petals: 7, leaves: 3, fireflies: 0 },
    afternoon: { petals: 6, leaves: 4, fireflies: 0 },
    evening: { petals: 5, leaves: 2, fireflies: 4 }
  }[currentPeriod];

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
    particle.style.setProperty('--duration', `${randomBetween(kind === 'leaf' ? 24 : 20, kind === 'leaf' ? 34 : 30).toFixed(1)}s`);
    particle.style.setProperty('--flutter', `${randomBetween(5.5, 9.0).toFixed(1)}s`);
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

function setDayScene() {
  // A manual scene choice must control the WHOLE scene, not just its wallpaper.
  // In auto mode, the device's local time chooses the complete scene.
  const actualPeriod = period();
  const activePeriod = backgroundMode === 'auto' ? actualPeriod : backgroundMode;
  const scene = dayScenes[activePeriod] || dayScenes[actualPeriod];

  document.documentElement.style.setProperty('--scene-image', `url("${ASSET + scene.background}")`);
  document.documentElement.style.setProperty('--scene-image-mobile', `url("${ASSET + scene.mobileBackground}")`);
  document.body.dataset.period = activePeriod;
  document.body.dataset.sceneMode = backgroundMode;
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
    checkbox.addEventListener('change', () => { item.done = checkbox.checked; save(); renderFocus(); openPanel('plan'); });
    const text = document.createElement('span');
    text.textContent = item.text;
    if (item.done) text.style.textDecoration = 'line-through';
    left.append(checkbox, text);
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = () => {
      data[type === 'task' ? 'tasks' : 'habits'] = items.filter((entry) => entry.id !== item.id);
      save(); renderFocus(); openPanel('plan');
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
    save(); renderFocus(); openPanel('plan');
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
    remove.onclick = () => { data.schedule = data.schedule.filter((entry) => entry.id !== item.id); save(); renderFocus(); openPanel('plan'); };
    row.append(info, remove); wrap.append(row);
  });
  return wrap;
}
function openPanel(view) {
  activeView = view;
  const panel = $('contentPanel');
  const body = $('contentBody');
  panel.hidden = view === 'home';
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('active', button.dataset.view === view));
  if (view === 'home') return;
  const config = { plan: ['\u25a6', 'Your Plan'], journal: ['\u25a4', 'Journal'], more: ['\u229e', 'More'] }[view];
  $('contentIcon').textContent = config[0];
  $('contentTitle').textContent = config[1];
  body.replaceChildren();
  if (view === 'plan') {
    body.append(makeCollection('Tasks', data.tasks, 'task'));
    body.append(makeCollection('Habits', data.habits, 'habit'));
    const form = document.createElement('form');
    form.className = 'inline-form';
    form.innerHTML = '<input name="time" placeholder="Time (e.g. 2:30 PM)" aria-label="Activity time" required><input name="activity" placeholder="Add an activity" aria-label="Activity" required><button class="primary-btn">Add</button>';
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = new FormData(form);
      data.schedule.push({ id: Date.now(), time: String(values.get('time')).trim(), text: String(values.get('activity')).trim(), done: false });
      save(); renderFocus(); openPanel('plan'); showToast('Activity added to your schedule!');
    });
    body.append(makeHeading('Schedule'), form, makeSchedule());
  } else if (view === 'journal') {
    if (!data.journal.length) body.innerHTML = '<div class="empty-state">Your memories will appear here. Use Quick Record to save a moment. \u2661</div>';
    else {
      const wrap = document.createElement('div'); wrap.className = 'content-list';
      [...data.journal].reverse().forEach((note) => {
        const item = document.createElement('article'); item.className = 'content-item';
        const inner = document.createElement('div');
        const date = document.createElement('small'); date.textContent = note.date;
        const text = document.createElement('div'); text.className = 'journal-note'; text.textContent = note.text;
        inner.append(date, text); item.append(inner); wrap.append(item);
      });
      body.append(wrap);
    }
  } else {
    body.innerHTML = '<div class="content-list"><article class="content-item"><div><b>Garden background</b><small>Choose a scene or let it change with time.</small></div><button id="moreSettings">Settings</button></article><article class="content-item"><div><b>Time in</b><small>Record when you start your day.</small></div><button id="moreTime">Time In</button></article><article class="content-item"><div><b>Your data</b><small>Saved privately in this browser on this device.</small></div><button id="exportData">Export</button></article></div>';
    $('moreSettings').onclick = () => $('settingsDialog').showModal();
    $('moreTime').onclick = recordTimeIn;
    $('exportData').onclick = exportData;
  }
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


const moduleShell = $('moduleShell');
const moduleFrame = $('moduleFrame');
const moduleTitle = $('moduleTitle');
let activeModule = '';
function openModule(moduleName) {
  const modules = {
    learning: { title: 'Learning Life', url: 'modules/learning/index.html' },
    lifelog: { title: 'LifeLog', url: 'modules/lifelog/index.html' }
  };
  const module = modules[moduleName];
  if (!module) return;
  activeModule = moduleName;
  moduleTitle.textContent = module.title;
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('active', button.dataset.module === moduleName));
  $('appShell')?.setAttribute('aria-hidden', 'true');
  moduleShell.hidden = false;
  document.querySelector('.app-shell').style.visibility = 'hidden';
  document.querySelector('.app-shell').style.pointerEvents = 'none';
  if (moduleFrame.dataset.module !== moduleName) {
    moduleFrame.src = module.url;
    moduleFrame.dataset.module = moduleName;
  }
}
function closeModule() {
  moduleShell.hidden = true;
  document.querySelector('.app-shell').style.visibility = '';
  document.querySelector('.app-shell').style.pointerEvents = '';
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('active', button.dataset.view === activeView));
  activeModule = '';
}
$('moduleBack').addEventListener('click', closeModule);
document.querySelectorAll('[data-module]').forEach((button) => button.addEventListener('click', () => openModule(button.dataset.module)));

$('addTaskBtn').onclick = () => $('taskDialog').showModal();
$('quickRecordBtn').onclick = () => $('recordDialog').showModal();
$('timeInBtn').onclick = recordTimeIn;
$('settingsBtn').onclick = () => $('settingsDialog').showModal();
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
  if (activeView === 'journal') openPanel('journal');
});
$('settingsForm').addEventListener('submit', () => {
  backgroundMode = $('backgroundSelect').value;
  localStorage.setItem('alphaLifaBackground', backgroundMode);
  setDayScene(); showToast('Your garden has been updated!');
});
$('backgroundSelect').value = backgroundMode;

renderAll();
setInterval(() => {
  const before = $('greeting').textContent;
  setDayScene();
  if (before !== $('greeting').textContent) showToast('A new part of the day begins. \u2661');
}, 30000);
