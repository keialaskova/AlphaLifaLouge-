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
    { id: 5, text: 'Read for 15 minutes', done: false }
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

function cloneDefaults() {
  return JSON.parse(JSON.stringify(defaultData));
}

function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return cloneDefaults();
    const parsed = JSON.parse(stored);
    const isOldEmptyInstall = localStorage.getItem(STORAGE_VERSION_KEY) !== '3'
      && ['tasks', 'habits', 'schedule'].every((key) => !Array.isArray(parsed[key]) || parsed[key].length === 0);
    if (isOldEmptyInstall) return cloneDefaults();
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : cloneDefaults().tasks,
      habits: Array.isArray(parsed.habits) ? parsed.habits : cloneDefaults().habits,
      schedule: Array.isArray(parsed.schedule) ? parsed.schedule : cloneDefaults().schedule,
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
      timeIns: Array.isArray(parsed.timeIns) ? parsed.timeIns : []
    };
  } catch {
    return cloneDefaults();
  }
}

let data = loadData();
let backgroundMode = localStorage.getItem('alphaLifaBackground') || 'auto';
let themeMode = localStorage.getItem('alphaLifaTheme') || 'light';
let motionMode = localStorage.getItem('alphaLifaMotion') || 'balanced';
let activeView = 'home';
let toastTimer;

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  localStorage.setItem(STORAGE_VERSION_KEY, '3');
  renderStats();
}

function period() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  return 'evening';
}

const dayScenes = {
  morning: { greeting:'Good morning! ♡', message:'A fresh day is waiting for you. Make it lovely.', icon:'🌸', background:'garden-morning.gif', ground:'garden-ground.png', characters:'characters-tea.gif' },
  afternoon: { greeting:'Good afternoon! ♡', message:'Pause, smile, and enjoy the little things.', icon:'☀️', background:'garden-blossom.gif', ground:'garden-ground-afternoon.gif', characters:'characters-reading.gif' },
  evening: { greeting:'Good evening! ♡', message:'You did your best today. Rest, relax, and recharge.', icon:'🌙', background:'garden-sunset.gif', ground:'garden-ground.png', characters:'characters-tea.gif' }
};
function applyPreferences() {
  document.documentElement.dataset.theme = themeMode;
  document.documentElement.dataset.motion = motionMode;
}

function setImageIfChanged(element, path) {
  if (element && !element.getAttribute('src')?.endsWith(path)) element.src = ASSET + path;
}

function setDayScene() {
  const activePeriod = backgroundMode === 'auto' ? period() : backgroundMode;
  const scene = dayScenes[activePeriod] || dayScenes.evening;
  document.documentElement.style.setProperty('--scene-image', `url("${ASSET + scene.background}")`);
  setImageIfChanged($('gardenGroundArt'), scene.ground);
  $('greeting').textContent = scene.greeting;
  $('greetingMessage').textContent = scene.message;
  $('timeIcon').textContent = scene.icon;
  setImageIfChanged($('characterArt'), scene.characters);
  setImageIfChanged($('focusArt'), scene.characters);
  const now = new Date();
  $('todayDate').textContent = now.toLocaleDateString(undefined, { weekday:'short', month:'short', day:'numeric' });
  $('todayDate').title = now.toLocaleDateString(undefined, { year:'numeric', month:'long', day:'numeric' });
  $('timeInLabel').textContent = data.timeIns.length ? `Last: ${data.timeIns[data.timeIns.length - 1]}` : 'Start your day';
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
  checkbox.addEventListener('change', () => {
    task.done = checkbox.checked;
    save();
    renderFocus();
  });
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
  checkbox.addEventListener('change', () => {
    item.done = checkbox.checked;
    save();
    renderFocus();
  });
  const text = document.createElement('span');
  text.className = 'focus-text';
  text.textContent = item.text || 'Next scheduled activity';
  const time = document.createElement('span');
  time.className = 'focus-time';
  time.textContent = `◷ ${item.time}`;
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
    empty.textContent = 'Your focus list is clear. Add a task when you are ready. ♡';
    list.append(empty);
  }
}

function renderAll() {
  setDayScene();
  renderStats();
  renderFocus();
}

function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}

function openPanel(view) {
  activeView = view;
  const panel = $('contentPanel');
  const body = $('contentBody');
  panel.hidden = view === 'home';
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('active', button.dataset.view === view));
  if (view === 'home') return;

  const config = { plan: ['▦', 'Your Plan'], journal: ['▤', 'Journal'], more: ['⊞', 'More'] }[view];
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
      save();
      renderFocus();
      openPanel('plan');
      showToast('Activity added to your schedule!');
    });
    body.append(makeHeading('Schedule'), form, makeSchedule());
  } else if (view === 'journal') {
    if (!data.journal.length) {
      body.innerHTML = '<div class="empty-state">Your memories will appear here. Use Quick Record to save a moment. ♡</div>';
    } else {
      const wrap = document.createElement('div');
      wrap.className = 'content-list';
      [...data.journal].reverse().forEach((note) => {
        const item = document.createElement('article');
        item.className = 'content-item';
        const inner = document.createElement('div');
        const date = document.createElement('small');
        date.textContent = note.date;
        const text = document.createElement('div');
        text.className = 'journal-note';
        text.textContent = note.text;
        inner.append(date, text);
        item.append(inner);
        wrap.append(item);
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

function makeHeading(text) {
  const heading = document.createElement('h3');
  heading.style.cssText = 'font-family:Baloo 2;margin:16px 0 5px';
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
    checkbox.addEventListener('change', () => {
      item.done = checkbox.checked;
      save();
      renderFocus();
      openPanel('plan');
    });
    const text = document.createElement('span');
    text.textContent = item.text;
    if (item.done) text.style.textDecoration = 'line-through';
    left.append(checkbox, text);
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = () => {
      data[type === 'task' ? 'tasks' : 'habits'] = items.filter((entry) => entry.id !== item.id);
      save();
      renderFocus();
      openPanel('plan');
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
    save();
    renderFocus();
    openPanel('plan');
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
    const time = document.createElement('b');
    time.textContent = item.time;
    const text = document.createElement('div');
    text.textContent = item.text;
    info.append(time, text);
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.onclick = () => {
      data.schedule = data.schedule.filter((entry) => entry.id !== item.id);
      save();
      renderFocus();
      openPanel('plan');
    };
    row.append(info, remove);
    wrap.append(row);
  });
  return wrap;
}

function recordTimeIn() {
  const stamp = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  data.timeIns.push(stamp);
  save();
  setDayScene();
  showToast(`Time in saved at ${stamp}`);
}

function exportData() {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'alpha-lifalouge-backup.json';
  link.click();
  URL.revokeObjectURL(url);
  showToast('Your backup is ready!');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}

$('addTaskBtn').onclick = () => $('taskDialog').showModal();
$('quickRecordBtn').onclick = () => $('recordDialog').showModal();
$('timeInBtn').onclick = recordTimeIn;
$('settingsBtn').onclick = () => $('settingsDialog').showModal();
$('notificationBtn').onclick = () => showToast('You are all caught up. ♡');
$('menuBtn').onclick = () => openPanel(activeView === 'more' ? 'home' : 'more');
$('closePanel').onclick = () => openPanel('home');
document.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => openPanel(button.dataset.view)));

$('taskForm').addEventListener('submit', (event) => {
  if (event.submitter?.value === 'cancel') return;
  event.preventDefault();
  const text = $('taskInput').value.trim();
  if (!text) return;
  data.tasks.push({ id: Date.now(), text, done: false });
  save();
  renderFocus();
  $('taskDialog').close();
  $('taskInput').value = '';
  if (activeView === 'plan') openPanel('plan');
  showToast('A new task has been added!');
});

$('recordForm').addEventListener('submit', (event) => {
  if (event.submitter?.value === 'cancel') return;
  event.preventDefault();
  const text = $('recordInput').value.trim();
  if (!text) return;
  data.journal.push({ id: Date.now(), text, date: new Date().toLocaleString() });
  save();
  $('recordDialog').close();
  $('recordInput').value = '';
  showToast('Memory saved in your journal. ♡');
  if (activeView === 'journal') openPanel('journal');
});

$('settingsForm').addEventListener('submit', () => {
  backgroundMode = $('backgroundSelect').value;
  themeMode = $('themeSelect').value;
  motionMode = $('motionSelect').value;
  localStorage.setItem('alphaLifaBackground', backgroundMode);
  localStorage.setItem('alphaLifaTheme', themeMode);
  localStorage.setItem('alphaLifaMotion', motionMode);
  applyPreferences();
  setDayScene();
  showToast('Your settings have been saved!');
});
$('backgroundSelect').value = backgroundMode;
$('themeSelect').value = themeMode;
$('motionSelect').value = motionMode;
applyPreferences();

renderAll();
setInterval(() => {
  const previousGreeting = $('greeting').textContent;
  setDayScene();
  if (previousGreeting !== $('greeting').textContent) showToast('A new part of the day begins. ♡');
}, 30000);

// v32: make progress cards keyboard-accessible navigation shortcuts.
document.querySelectorAll('.stat-link').forEach((card) => card.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openPanel(card.dataset.view); } }));
