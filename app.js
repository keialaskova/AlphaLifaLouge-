const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const scenes = {
  morning:{gif:'assets/morning.gif',still:'assets/morning-still.jpg',background:'assets/garden-morning.gif',title:'A gentle morning'},
  afternoon:{gif:'assets/afternoon.gif',still:'assets/afternoon-still.jpg',background:'assets/garden-afternoon.gif',title:'A little afternoon pause'},
  evening:{gif:'assets/evening.gif',still:'assets/evening-still.jpg',background:'assets/garden-evening.gif',title:'A peaceful evening'}
};
let manualScenePreview = null;
let workStarted = false;
let toastTimer = null;

function toast(message){
  const el=$('#toast');
  el.textContent=message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('show'),2300);
}
function timeScene(){
  const hour=new Date().getHours();
  if(hour>=5 && hour<12) return 'morning';
  if(hour>=12 && hour<17) return 'afternoon';
  return 'evening';
}
function assetFor(key){
  const item=scenes[key] || scenes.morning;
  return document.body.dataset.motion==='balanced' ? item.gif : item.still;
}
function applyScene(key){
  const scene=scenes[key] || scenes.morning;
  const src=assetFor(key);
  $('#sceneImage').src=src;
  $('#sceneBackdrop').src=src;
  $('#sceneTitle').textContent=scene.title;
  $('#settingsBannerImage').src=src;
  $('#ambientImage').src=scene.background;
  $$('#manualScenes [data-preview]').forEach(b=>b.classList.toggle('active',b.dataset.preview===key));
}
function refreshTime(){
  const now=new Date();
  const hour=now.getHours();
  const timeText=now.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
  const dateText=now.toLocaleDateString([], {weekday:'short',month:'short',day:'numeric'});
  $('#dateLine').textContent=dateText;
  let greeting='Good evening!', icon='☾', note='You did your best today. Rest, relax, and recharge.';
  if(hour>=5 && hour<12){greeting='Good morning!';icon='☀';note='A fresh day is full of little possibilities.';}
  else if(hour>=12 && hour<17){greeting='Good afternoon!';icon='☼';note='Take a little pause and enjoy your progress.';}
  $('#greeting').innerHTML=`${greeting} <span>♡</span>`;
  $('#greetingMessage').textContent=note;
  $('#greetingIcon').textContent=icon;
  if($('#autoScene').checked && !manualScenePreview) applyScene(timeScene());
}
function setPage(page){
  const home=page==='home';
  $('#homePage').classList.toggle('active',home);
  $('#settingsPage').classList.toggle('active',!home);
  $('#bottomNav').hidden=!home;
  $$('.nav-item').forEach(b=>b.classList.toggle('active',home && b.dataset.page==='home'));
  $('#menuPopover').hidden=true;
  window.scrollTo({top:0,behavior:'smooth'});
}
function savePreferences(){
  const prefs={theme:document.body.dataset.theme,motion:document.body.dataset.motion,autoScene:$('#autoScene').checked};
  try{localStorage.setItem('alphalifalouge-preferences',JSON.stringify(prefs));}catch(e){}
}
function setTheme(theme,save=true){
  document.body.dataset.theme=theme;
  $$('[data-theme-choice]').forEach(b=>b.classList.toggle('chosen',b.dataset.themeChoice===theme));
  if(save)savePreferences();
}
function setMotion(motion,save=true){
  document.body.dataset.motion=motion;
  $$('[data-motion-choice]').forEach(b=>b.classList.toggle('chosen',b.dataset.motionChoice===motion));
  const key=manualScenePreview || timeScene();
  applyScene(key);
  if(save)savePreferences();
}
function loadPreferences(){
  try{
    const prefs=JSON.parse(localStorage.getItem('alphalifalouge-preferences')||'{}');
    if(prefs.theme)setTheme(prefs.theme,false);
    if(prefs.motion)setMotion(prefs.motion,false);
    if(typeof prefs.autoScene==='boolean')$('#autoScene').checked=prefs.autoScene;
  }catch(e){}
}
function updateFocus(){
  const boxes=$$('#focusList input');
  const complete=boxes.filter(b=>b.checked).length;
  $('#focusProgress').textContent=`${complete} of ${boxes.length} completed`;
  $('#focusProgressBar').style.width=`${boxes.length ? complete/boxes.length*100 : 0}%`;
}
function previewScene(key){
  manualScenePreview=key;
  applyScene(key);
  toast(`${scenes[key].title} preview`);
}

$('#openSettings').addEventListener('click',()=>setPage('settings'));
$('#backHome').addEventListener('click',()=>setPage('home'));
$('#menuButton').addEventListener('click',()=>{$('#menuPopover').hidden=!$('#menuPopover').hidden;});
document.addEventListener('click',e=>{
  if(!e.target.closest('#menuButton')&&!e.target.closest('#menuPopover'))$('#menuPopover').hidden=true;
});
$$('[data-menu-page]').forEach(b=>b.addEventListener('click',()=>{
  const label=b.dataset.menuPage;
  if(label==='home')setPage('home');else toast(`${label[0].toUpperCase()+label.slice(1)} will be built in a later stage.`);
}));
$('#openNotifications').addEventListener('click',()=>toast('Notifications will be available when reminders are added.'));
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>{
  const page=b.dataset.page;
  if(page==='home')setPage('home');else toast(`${page[0].toUpperCase()+page.slice(1)} will be built in a later stage.`);
}));
$$('[data-theme-choice]').forEach(b=>b.addEventListener('click',()=>{
  setTheme(b.dataset.themeChoice);
  toast(`${b.querySelector('strong').textContent} theme applied`);
}));
$$('[data-motion-choice]').forEach(b=>b.addEventListener('click',()=>{
  setMotion(b.dataset.motionChoice);
  toast('Animation preference saved');
}));
$('#autoScene').addEventListener('change',()=>{
  manualScenePreview=null;
  if($('#autoScene').checked)applyScene(timeScene());
  savePreferences();
  toast($('#autoScene').checked?'Automatic time-of-day scenes enabled':'Automatic scenes paused');
});
$$('[data-preview]').forEach(b=>b.addEventListener('click',()=>previewScene(b.dataset.preview)));
$('#focusList').addEventListener('change',updateFocus);
$('#addTask').addEventListener('click',()=>toast('Task creation will be connected in a later build stage.'));
$('#quickRecord').addEventListener('click',()=>toast('Quick Record will be connected in a later build stage.'));
$('#timeIn').addEventListener('click',()=>{
  workStarted=!workStarted;
  $('#timeInLabel').textContent=workStarted?'Time Out':'Time In';
  toast(workStarted?'Time In preview started.':'Time Out preview recorded.');
});

loadPreferences();
refreshTime();
updateFocus();
setInterval(refreshTime,30000);
