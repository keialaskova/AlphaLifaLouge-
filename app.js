const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const scenes = {
  morning:{src:'assets/morning.gif',title:'A gentle morning',message:'Take today one step at a time.'},
  afternoon:{src:'assets/afternoon.gif',title:'A little afternoon pause',message:'You are allowed to slow down and reset.'},
  evening:{src:'assets/evening.gif',title:'A peaceful evening',message:'Let today settle, and be proud of your steps.'}
};
let previewScene = null, workStarted = false, toastTimer;
function showToast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400)}
function localScene(){const h=new Date().getHours();return h>=5&&h<12?'morning':h>=12&&h<17?'afternoon':'evening'}
function applyScene(key){const scene=scenes[key]||scenes.morning;$('#sceneImage').src=scene.src;$('#sceneTitle').textContent=scene.title;$('#sceneMessage').textContent=scene.message;$$('.scene-dot').forEach(b=>b.classList.toggle('selected',b.dataset.scene===key));$$('.preview-option').forEach(b=>b.classList.toggle('active',b.dataset.preview===key))}
function updateClock(){const d=new Date();$('#clock').textContent=d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});$('#dateLine').textContent=d.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'}).toUpperCase();const h=d.getHours();$('#greeting').textContent=h<12?'Good morning.':h<17?'Good afternoon.':'Good evening.';if($('#autoScene').checked&&!previewScene)applyScene(localScene())}
function setPage(page){if(page==='settingsPage'){$('#homePage').classList.remove('active');$('#settingsPage').classList.add('active');$$('.nav-item').forEach(n=>n.classList.remove('active'));$('#navSettings').classList.add('active');window.scrollTo({top:0,behavior:'smooth'});return}if(page==='homePage'){$('#settingsPage').classList.remove('active');$('#homePage').classList.add('active');$$('.nav-item').forEach(n=>n.classList.remove('active'));$('.nav-item[data-page="homePage"]').classList.add('active');window.scrollTo({top:0,behavior:'smooth'});return}showToast('This section will be built in a later stage.')}
function savePrefs(){const p={theme:document.body.dataset.theme,motion:document.body.dataset.motion,auto:$('#autoScene').checked};localStorage.setItem('alphalifalouge-prefs',JSON.stringify(p))}
function loadPrefs(){try{const p=JSON.parse(localStorage.getItem('alphalifalouge-prefs')||'{}');if(p.theme)setTheme(p.theme,false);if(p.motion)setMotion(p.motion,false);if(typeof p.auto==='boolean')$('#autoScene').checked=p.auto}catch(e){}}
function setTheme(theme,save=true){document.body.dataset.theme=theme;$$('[data-theme-choice]').forEach(b=>b.classList.toggle('chosen',b.dataset.themeChoice===theme));if(save)savePrefs()}
function setMotion(motion,save=true){document.body.dataset.motion=motion;$$('[data-motion-choice]').forEach(b=>b.classList.toggle('chosen',b.dataset.motionChoice===motion));if(save)savePrefs()}
$('#openSettings').addEventListener('click',()=>setPage('settingsPage'));
$('#navSettings').addEventListener('click',()=>setPage('settingsPage'));
$$('.nav-item[data-page]').forEach(b=>b.addEventListener('click',()=>setPage(b.dataset.page)));
$$('[data-theme-choice]').forEach(b=>b.addEventListener('click',()=>{setTheme(b.dataset.themeChoice);showToast(`${b.querySelector('strong').textContent} theme applied`)}));
$$('[data-motion-choice]').forEach(b=>b.addEventListener('click',()=>{setMotion(b.dataset.motionChoice);showToast('Animation preference saved')}));
$('#autoScene').addEventListener('change',()=>{previewScene=null;if($('#autoScene').checked)applyScene(localScene());savePrefs();showToast($('#autoScene').checked?'Automatic scenes enabled':'Automatic scenes paused')});
function preview(key){previewScene=key;applyScene(key);if($('#autoScene').checked)showToast(`${key[0].toUpperCase()+key.slice(1)} scene preview`)}
$$('[data-scene]').forEach(b=>b.addEventListener('click',()=>preview(b.dataset.scene)));
$$('[data-preview]').forEach(b=>b.addEventListener('click',()=>preview(b.dataset.preview)));
$('#focusList').addEventListener('change',()=>{const boxes=$$('#focusList input');const done=boxes.filter(b=>b.checked).length;$('#focusProgress').textContent=`${done} of ${boxes.length} completed` ;$('#progressBar').style.width=`${done/boxes.length*100}%`});
$('#addTask').addEventListener('click',()=>showToast('Task creation will be added in the next build stage.'));
$('#quickRecord').addEventListener('click',()=>showToast('Quick Record will be added in the next build stage.'));
$('#timeIn').addEventListener('click',()=>{workStarted=!workStarted;$('#timeInLabel').textContent=workStarted?'Time out':'Time in';showToast(workStarted?'Work session started in this prototype.':'Work session ended in this prototype.')});
loadPrefs();updateClock();setInterval(updateClock,30000);
