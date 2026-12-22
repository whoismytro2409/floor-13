/* ПОВЕРХ 13 — browser UI and controller. No remote runtime, native local saves. */
(()=>{
"use strict";
const $=id=>document.getElementById(id), app=$("app"), canvas=$("world"), overlay=$("overlay"), menu=$("menu-content"), hud=$("hud");
const SAVE_KEY="floor13-save-v1";
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const safe=v=>String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const list=v=>Array.isArray(v)?v:[];
const DEFAULT_SETTINGS={sound:true,voice:true,subtitles:true,brightness:1,motion:true,scares:true,quality:"high",volume:.75};
let restored=null;try{restored=JSON.parse(localStorage.getItem(SAVE_KEY)||"null")}catch(e){}
const API=window.FLOOR13_GAME, DATA=window.FLOOR13_DATA, RENDER=window.FLOOR13_RENDERER, AUDIO=window.FLOOR13_AUDIO;
if(!API?.create||!RENDER?.create||!DATA){menu.innerHTML='<h1 class="h2">Будинок не завантажився.</h1><p class="muted">Перевір з’єднання та онови сторінку. Збереження не видалено.</p><button class="primary" id="fatal-reload">Оновити</button>';$("fatal-reload")?.addEventListener("click",()=>location.reload());return}
let game,renderer;
try{game=API.create(restored?.engine||null,{});renderer=RENDER.create(canvas)}catch(e){
 console.error(e);menu.innerHTML='<h1 class="h2">Не вдалося створити сцену.</h1><p class="muted">Спробуй відкрити гру в сучасному браузері та онови сторінку.</p><button id="fatal-reload" class="primary">Оновити</button>';$("fatal-reload")?.addEventListener("click",()=>location.reload());return
}
const st=()=>game.state;
let settings={...DEFAULT_SETTINGS,...(st().settings||{}),...(restored?.settings||{})};
settings.brightness=clamp((Number(settings.brightness)||1)/(Number(settings.brightness)>2?100:1),.65,1.5);settings.volume=clamp(Number(settings.volume??.75)/(Number(settings.volume)>1?100:1),0,1);if(!["low","medium","high"].includes(settings.quality))settings.quality="high";
let flashlight=restored?.flashlight!==false,mobileSprint=false;
const reducedSystem=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true;
const motion=()=>settings.motion!==false&&!reducedSystem();
let panel="title",returnPanel="title",active=false,last=0,frame=0,saveAgo=0,toastTimer=0,captionTimer=0,transitionTimer=0,ambientAgo=0,scareTimer=0;
let gait=0,gaitAmount=0;
let stage=0,cutMode="story",endedPending=false,inspectData=null,gallerySelected=null,galleryFilter="all",oldScene=null,oldPlayer=null,transitionStart=0,transitionSpan=1000,pendingEnding=null;
let titleScene=null;
try{titleScene=DATA.baseline?.(7,1337)||DATA.makeScene(7,null,1337)}catch(_){titleScene=st().scene}
const previewPlayer={x:0,z:1.1,yaw:0,pitch:.025};
const cuts=[
 {label:"23:47 · ПОВЕРНЕННЯ ДОДОМУ",text:"23:47. Ти повертаєшся додому. У дворі темно. Двері під’їзду зачиняються за спиною. Сьомий поверх. Як завжди."},
 {label:"23:48 · ЛІФТ",text:"Кнопка «7» загорілася. Кабіна сіпається, чути скрегіт троса. Ліфт їде довше, ніж мав би."},
 {label:"23:49 · СЬОМИЙ ПОВЕРХ",text:"Це твій звичайний поверх. Запам’ятай під’їзд до найменших деталей. Якщо щось змінилося — вгору. Якщо ні — вниз."}
];
function notify(text,ms=2600){const el=$("toast");el.textContent=String(text||"");el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.hidden=true},ms)}
function caption(text,duration){const el=$("subtitle"),modal=$("overlay-subtitle");clearTimeout(captionTimer);el.hidden=modal.hidden=true;if(!settings.subtitles||!text)return;let target=active?el:modal;target.textContent=text;target.hidden=false;captionTimer=setTimeout(()=>{el.hidden=modal.hidden=true},clamp(Number(duration)||3000,900,8000))}
function audioReady(){try{let p=AUDIO?.unlock?.();p?.catch?.(()=>{});AUDIO?.setMuted?.(!settings.sound);AUDIO?.setVoiceEnabled?.(settings.voice);AUDIO?.setVolume?.(settings.volume);AUDIO?.setSubtitlesEnabled?.(settings.subtitles)}catch(_){}}
function audioStop(){try{AUDIO?.stop?.()}catch(_){}}
function audioPlay(name,opts){try{AUDIO?.play?.(name,opts)}catch(_){}}
function scareHit(){
 if(!active||transitionStart)return;let el=$("scare");clearTimeout(scareTimer);el.hidden=false;
 el.className="scare "+(!settings.scares||!motion()?"scare-soft":"scare-hit");
 scareTimer=setTimeout(()=>{el.hidden=true},settings.scares&&motion()?650:420);
}
function events(){try{for(let e of game.drainEvents?.()||[]){if(e?.name){if(transitionStart&&e.name.startsWith("ending_"))pendingEnding=e;else audioPlay(e.name,e.name.startsWith("monster_")?{...e,player:{...st().player}}:e);
 if(e.name==="monster_hit"){scareHit();notify("Сутність наздогнала тебе. Стабільність втрачено.",2800)}
 if(e.name==="monster_retreat")notify("Небезпека відступила.",1800);
 }}}catch(_){}}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify({engine:game.serialize(),settings,flashlight,version:1}))}catch(_){}saveAgo=0}
function applySettings(){app.classList.toggle("reduced-motion",!motion());game.setSettings?.({...settings,brightness:Math.round(settings.brightness*100),volume:Math.round(settings.volume*100)});AUDIO?.setMuted?.(!settings.sound);AUDIO?.setVoiceEnabled?.(settings.voice);AUDIO?.setVolume?.(settings.volume);AUDIO?.setSubtitlesEnabled?.(settings.subtitles);if(!settings.subtitles){$("subtitle").hidden=true;$("overlay-subtitle").hidden=true}persist()}
function button(text,action,klass="secondary",tail=""){return '<button type="button" data-action="'+safe(action)+'" class="'+safe(klass)+'">'+safe(text)+(tail?'<small>'+safe(tail)+'</small>':'')+'</button>'}
function modalHead(label,title,back="back"){return '<div class="modal-header"><div><span class="eyebrow">'+safe(label)+'</span><h1 class="h2">'+safe(title)+'</h1></div><button type="button" class="close" data-action="'+safe(back)+'" aria-label="Назад">×</button></div>'}
function modalFooter(label="Назад"){return '<div class="section-footer">'+button(label,"back","primary")+'</div>'}
function canResume(){return ["reference","playing","transition"].includes(st().status)}
function titlePanel(){let resume=canResume(), s=st();
 return '<div class="title-brand"><img src="./brand.svg" alt=""> АРХІВ БУДИНКУ / 1.3</div><h1 class="game-title">ПОВЕРХ<span>13</span></h1><div class="title-rule"></div><p class="tagline">Ліфт показав поверх, якого не існує.<br>Спостерігай. Порівнюй. Не помиляйся.</p><div class="menu-buttons">'+
 (resume?button("Продовжити","resume","primary","ПОВЕРХ "+safe(s.floor)):button("Почати історію","story","primary","ЗАЙТИ"))+
 (resume?button("Нова історія","story","secondary","З ПОЧАТКУ"):"")+
 button("Нескінченний режим","endless","secondary","ЦИКЛИ")+
 '</div><div class="title-grid">'+button("Архів аномалій","gallery")+button("Бестіарій","bestiary")+button("Журнал","journal")+button("Кінцівки й рекорди","records")+button("Налаштування","settings")+'</div><div class="title-footer"><span>ПСИХОЛОГІЧНИЙ ХОРРОР</span> · УКРАЇНСЬКА ОЗВУЧКА<br>Короткі тривожні звуки й темні сцени. Навушники рекомендовано.</div>'
}
function pausePanel(){return modalHead("ТИМЧАСОВА ЗУПИНКА","Пауза","resume")+'<p class="muted">Ти можеш повернутися до цього поверху. Прогрес збережено локально.</p><div class="menu-buttons">'+button("Продовжити","resume","primary")+button("Журнал спостережень","journal")+button("Архів аномалій","gallery")+button("Бестіарій","bestiary")+button("Налаштування","settings")+button("До головного меню","title")+'</div>'}
function settingsPanel(){let s=settings;return modalHead("ПАРАМЕТРИ ГРИ","Налаштування")+
 '<div class="setting-row"><div><b>Звуки</b><small>Просторові шуми й ефекти</small></div>'+button(s.sound?"Увімкнено":"Вимкнено","sound")+'</div>'+
 '<div class="setting-row"><div><b>Українська озвучка</b><small>Голосові фрази та сцени</small></div>'+button(s.voice?"Увімкнено":"Вимкнено","voice")+'</div>'+
 '<div class="setting-row"><div><b>Субтитри</b><small>Текстові голосові репліки</small></div>'+button(s.subtitles?"Увімкнено":"Вимкнено","subtitles")+'</div>'+
 '<div class="setting-row"><div><b>Яскравість</b><small>Відрегулюй видимість у темряві</small></div><input id="brightness" aria-label="Яскравість" type="range" min="0.65" max="1.5" step=".05" value="'+safe(s.brightness)+'"></div>'+
 '<div class="setting-row"><div><b>Гучність</b><small>Загальна гучність гри</small></div><input id="volume" aria-label="Гучність" type="range" min="0" max="1" step=".05" value="'+safe(s.volume)+'"></div>'+
 '<div class="setting-row"><div><b>Якість зображення</b><small>Низька — для слабких пристроїв</small></div><select id="quality" aria-label="Якість зображення">'+["low","medium","high"].map((v,i)=>'<option value="'+v+'" '+(s.quality===v?"selected":"")+'>'+["Низька","Середня","Висока"][i]+'</option>').join("")+'</select></div>'+
 '<div class="setting-row"><div><b>Анімація</b><small>Вимкни миготіння та переходи</small></div>'+button(s.motion?"Плавна":"Спрощена","motion")+'</div>'+
 '<div class="setting-row"><div><b>Ефект переляку</b><small>Спрощений режим без силуету; небезпека у грі залишається</small></div>'+button(s.scares?"Звичайний":"Спрощений","scares")+'</div>'+modalFooter("Готово")
}
function journalPanel(){const ids=list(st().found), current=list(st().clues), catalog=list(API.CLUES), details=list(st().clueDetails);
 let cards=catalog.length?catalog:details;
 return modalHead("ПАПКА СПОСТЕРЕЖЕНЬ","Журнал")+'<p class="muted">Зібрані докази можуть відкрити інший вихід. Записи, які ти вже знаходив, залишаються після завершення циклу.</p><p class="list-summary">У ЦЬОМУ ПРОХОДЖЕННІ '+current.length+' / '+(cards.length||4)+'</p><div class="journal-list">'+
 (cards.length?cards.map((c,i)=>{let unlocked=ids.includes(c.id)||current.includes(c.id)||details.some(a=>a.id===c.id);return '<div class="journal-card '+(!unlocked?"locked":"")+'"><small>ДОКАЗ '+String(i+1).padStart(2,"0")+' '+(current.includes(c.id)?"· ЦЕЙ ЦИКЛ":"")+'</small><b>'+safe(unlocked?c.title:"Нерозшифрований запис")+'</b><p>'+safe(unlocked?c.body:"Знайди доказ у коридорі.")+'</p></div>'}).join(""):'<div class="journal-card locked">Поки немає записів.</div>')+
 '</div>'+modalFooter()}
function galleryPanel(){const data=list(DATA.anomalies), unlocked=new Set(list(st().gallery)), filter=galleryFilter;let items=filter==="found"?data.filter(a=>unlocked.has(a.id)):data, sel=gallerySelected&&data.find(a=>a.id===gallerySelected);
 return modalHead("КАТАЛОГ БУДИНКУ","Архів аномалій")+'<p class="list-summary">ВИЯВЛЕНО '+unlocked.size+' / '+data.length+'</p><div class="row"><button data-action="gallery-all" aria-pressed="'+(filter==="all")+'">Усі</button><button data-action="gallery-found" aria-pressed="'+(filter==="found")+'">Знайдені</button></div>'+
 (sel&&unlocked.has(sel.id)?'<div class="journal-card section-footer"><small>'+safe(sel.category)+'</small><b>'+safe(sel.title)+'</b><p>'+safe(sel.description)+'</p></div>':"")+
 '<div class="gallery-grid section-footer">'+(items.map((a,i)=>{let ok=unlocked.has(a.id),pos=String(data.indexOf(a)+1).padStart(3,"0");return '<button type="button" class="gallery-card '+(!ok?"locked":"")+'" data-action="gallery-item" data-id="'+safe(a.id)+'" '+(!ok?"disabled":"")+'><small>№'+pos+' · '+safe(ok?a.category:"НЕВІДОМО")+'</small><b>'+safe(ok?a.title:"???")+'</b></button>'}).join("")||'<p class="muted">Ще не виявлено аномалій.</p>')+'</div>'+modalFooter()}
function bestiaryPanel(){let data=list(DATA.monsters);if(!data.length)data=list(DATA.anomalies).filter(a=>String(a.id).startsWith("monster-")||a.monster||a.category==="Сутності");
 const discovered=new Set([...list(st().gallery),...list(st().seen),...list(st().monstersSeen),...list(st().bestiary)]),seen=a=>discovered.has(a.id)||discovered.has("monster-"+a.id)||discovered.has(String(a.id).replace(/^monster-/,""));
 return modalHead("АРХІВ НЕБЕЗПЕЧНИХ СУТНОСТЕЙ","Бестіарій")+'<p class="muted">Не всі дивні явища безпечні. Деякі сутності реагують на рух, світло або погляд. Читай підказки та повертайся до ліфта.</p><p class="list-summary">СУТНОСТЕЙ '+data.length+' · ЗУСТРІНУТО '+data.filter(seen).length+'</p><div class="bestiary-grid">'+data.map((a,i)=>{
 let name=a.title||a.name||"Невідома сутність",lore=a.lore||a.description||a.body||"Невідоме явище у під’їзді.",hint=a.hint||a.countermeasure||a.counter||a.rule||"",clue=a.clue||a.appearance||a.tell||"",ok=seen(a);
 return '<article class="monster-card"><div class="monster-mark variant-'+(i%8)+'" aria-hidden="true"><i></i><span>'+String(i+1).padStart(2,"0")+'</span></div><div class="monster-details"><small>'+safe(ok?"ЗУСТРІНУТО":"АРХІВ · ЩЕ НЕ ЗУСТРІНУТО")+'</small><h2>'+safe(name)+'</h2><p>'+safe(lore)+'</p>'+(clue?'<div class="monster-fact"><b>Ознака</b> '+safe(clue)+'</div>':'')+(hint?'<div class="monster-fact"><b>Порада</b> '+safe(hint)+'</div>':'')+'</div></article>'
 }).join("")+'</div>'+modalFooter()}
function recordsPanel(){let s=st().stats||{}, endings=list(API.ENDINGS), unlocked=new Set(list(st().endings));
 return modalHead("ПАМ’ЯТЬ БУДИНКУ","Кінцівки й рекорди")+'<div class="stat-grid">'+[["ПРОХОДЖЕНЬ",s.runs||0],["ЗАВЕРШЕНО",s.completed||0],["НАЙКРАЩА СЕРІЯ",s.bestStreak||0],["ПРАВИЛЬНИХ ВИБОРІВ",s.correct||0]].map(([k,v])=>'<div class="stat"><b>'+safe(v)+'</b><small>'+k+'</small></div>').join("")+'</div><p class="list-summary">КІНЦІВКИ '+unlocked.size+' / '+endings.length+'</p><div class="journal-list">'+
 endings.map((e,i)=>'<div class="journal-card '+(!unlocked.has(e.id)?"locked":"")+'"><small>КІНЦІВКА '+String(i+1).padStart(2,"0")+'</small><b>'+safe(unlocked.has(e.id)?e.title:"???")+'</b><p>'+safe(unlocked.has(e.id)?e.body:"Ще не відкрита.")+'</p></div>').join("")+'</div>'+modalFooter()}
function cutscenePanel(){const c=cuts[stage];return '<div class="cutscene-step">'+cuts.map((_,i)=>'<i class="'+(i===stage?"active":"")+'"></i>').join("")+' <span>'+String(stage+1).padStart(2,"0")+' / 03</span></div><p class="cutscene-caption">'+safe(c.label)+'</p><div class="cutscene-text">'+safe(c.text)+'</div><div class="cutscene-actions">'+button(stage===cuts.length-1?"Вийти на поверх":"Далі →","cut-next","primary")+button("Пропустити","cut-skip")+'</div>'}
function inspectPanel(){let r=inspectData||{};return modalHead("СПОСТЕРЕЖЕННЯ",r.title||"Огляд","resume")+'<p class="muted">'+safe(r.body||"Нічого незвичного не помічено.")+'</p>'+(r.clue?'<div class="journal-card"><small>ЖУРНАЛ ОНОВЛЕНО</small><b>Доказ збережено.</b></div>':"")+'<div class="section-footer">'+button("Повернутися до огляду","resume","primary")+'</div>'}
function endPanel(){let e=st().ending||{title:"Цикл завершено",body:"Будинок запам’ятав твій вибір."};return '<div class="end-mark">КІНЕЦЬ ЦИКЛУ №'+safe(st().round||1)+'</div><h1 class="end-title">'+safe(e.title)+'</h1><p class="muted">'+safe(e.body)+'</p><div class="stat-grid"><div class="stat"><b>'+safe(st().correct||0)+'</b><small>ПРАВИЛЬНО</small></div><div class="stat"><b>'+safe(st().mistakes||0)+'</b><small>ПОМИЛОК</small></div></div><p class="list-summary">КІНЦІВКУ ЗБЕРЕЖЕНО В АРХІВІ</p><div class="menu-buttons">'+button("Ще один цикл",st().mode==="endless"?"endless":"story","primary")+button("Кінцівки й рекорди","records")+button("До головного меню","title")+'</div>'}
const panels={title:titlePanel,pause:pausePanel,settings:settingsPanel,journal:journalPanel,gallery:galleryPanel,bestiary:bestiaryPanel,records:recordsPanel,cutscene:cutscenePanel,inspect:inspectPanel,ended:endPanel};
function renderPanel(){if(!panel)return;overlay.className="overlay "+(panel==="title"?"is-title":panel==="cutscene"?"is-cutscene":"is-dark");menu.innerHTML=(panels[panel]||titlePanel)();overlay.hidden=false;hud.hidden=true;try{menu.focus({preventScroll:true})}catch(_){}}
function sprintUI(){let el=$("sprint");el.setAttribute("aria-pressed",String(mobileSprint));el.innerHTML="<b>⇧</b><small>"+(mobileSprint?"БІГ: ТАК":"БІГ")+"</small>"}
function clearInput(){mobileSprint=false;sprintUI();for(const k of Object.keys(keys))delete keys[k];for(const p of pads){p.id=null;p.x=p.y=0;stick(p,0,0)}drag.id=null;drag.dx=drag.dy=0}
function showPanel(name,back){if(name==="settings"||name==="journal"||name==="gallery"||name==="bestiary"||name==="records"){returnPanel=back||panel||"pause";if(name==="gallery")gallerySelected=null}
 panel=name;active=false;clearInput();clearTimeout(scareTimer);$("scare").hidden=true;audioStop();persist();renderPanel()}
function resume(){if(!canResume()){showPanel(st().status==="ended"?"ended":"title");return}
 panel=null;active=true;overlay.hidden=true;hud.hidden=false;endedPending=false;clearInput();audioReady();if(st().status==="transition")game.completeTransition?.();updateHUD();try{canvas.focus({preventScroll:true})}catch(_){}}
function start(mode){if(canResume()&&window.confirm?.("Почати новий цикл? Поточне проходження буде замінено, але архів і рекорди залишаться.")===false)return;
 cutMode=mode;stage=0;if(mode==="story"){showPanel("cutscene");audioReady();audioPlay("intro");return}
 startReference()}
function startReference(){game.start(cutMode);persist();resume();events();notify("Оглянь еталонний поверх і запам’ятай його.",3300)}
function begin(){if(!active||st().status!=="reference")return;const before=st().scene,player={...st().player};let r=game.begin();if(r?.ok===false){notify(r.message||"Спершу оглянь коридор.");return;}persist();startTransition(before,player);events();updateHUD()}
function startTransition(scene,player){oldScene=scene;oldPlayer=player;transitionSpan=motion()?1000:400;transitionStart=performance.now();$("transition").hidden=false;app.classList.toggle("reduced-motion",!motion());$("transition-floor").textContent="···";clearInput();clearTimeout(transitionTimer);transitionTimer=setTimeout(()=>{
 $("transition").hidden=true;transitionStart=0;oldScene=oldPlayer=null;game.completeTransition?.();if(st().status==="ended"){showPanel("ended");audioReady();if(pendingEnding){audioPlay(pendingEnding.name,pendingEnding);pendingEnding=null}}else{updateHUD();notify(st().lastFeedback?.correct===false?"Стабільність знизилась.":"Двері знову відчинилися.",2200)}persist()
 },transitionSpan)}
function decide(dir){if(!active||transitionStart||st().status!=="playing")return;if(!game.nearLift?.()){notify("Повернись до ліфта.");return;}const before=st().scene,player={...st().player};let r=game.decide(dir);
 if(!r||r.ok===false){notify(r?.message||"Ліфт поки недоступний.");return}
 persist();startTransition(before,player);events();updateHUD()}
function inspect(){if(!active||transitionStart)return;let r=game.inspect?.();if(!r?.ok){notify(r?.body||r?.message||"Підійди ближче та наведи погляд на предмет.");return}
 inspectData=r;persist();showPanel("inspect");audioReady();events()}
function updateHUD(){if(!active)return;const s=st();const display=s.scene?.display??s.floor??"··";$("floor-number").textContent=String(display);let n=clamp(Math.round(Number(s.stability)||0),0,100);$("stability-value").textContent=n+"%";$("stability-fill").style.width=n+"%";$("stability-chip").classList.toggle("low",n<40);$("round-label").textContent=(s.status==="reference"?"Еталонний поверх":"Цикл "+String(s.round||1).padStart(2,"0"));$("reference-banner").hidden=s.status!=="reference";$("lift-controls").hidden=s.status!=="playing"||!game.nearLift?.()||!!transitionStart;$("inspect").disabled=!!transitionStart;$("flashlight").setAttribute("aria-pressed",String(flashlight));
 let f=game.focus?.();let line=(!transitionStart&&f&&f.distance<2.4)?"◎  Поруч є предмет для огляду":"";
 if(s.status==="playing"&&!game.nearLift?.()&&!line)line="";$("hint-line").textContent=line;$("hint-line").hidden=!line;
 const threat=s.threat,phase=threat?.phase,warning=!!threat&&["warning","chase","caught"].includes(phase)&&!transitionStart&&s.status==="playing";
 $("threat-status").hidden=!warning;$("threat-status").className="threat-status "+(phase==="chase"||phase==="caught"?"threat-active":"");
 if(warning){$("threat-title").textContent=phase==="warning"?"НЕБЕЗПЕКА ПОРУЧ":phase==="caught"?"СУТНІСТЬ НАДТО БЛИЗЬКО":"СУТНІСТЬ АКТИВНА";$("threat-hint").textContent=threat.hint||"Тримай дистанцію. Повертайся до ліфта."}
}
function perform(action,el){audioReady();switch(action){case"resume":resume();break;case"story":start("story");break;case"endless":start("endless");break;case"cut-next":if(stage<cuts.length-1){stage++;renderPanel();if(stage===1)audioPlay("lift")}else startReference();break;case"cut-skip":startReference();break;
 case"settings":case"journal":case"gallery":case"bestiary":case"records":showPanel(action,panel);break;case"title":showPanel("title");break;case"back":showPanel(returnPanel||"title");break;case"sound":case"voice":case"subtitles":case"motion":case"scares":settings[action]=!settings[action];applySettings();renderPanel();break;
 case"gallery-all":galleryFilter="all";gallerySelected=null;renderPanel();break;case"gallery-found":galleryFilter="found";gallerySelected=null;renderPanel();break;case"gallery-item":gallerySelected=el?.dataset.id||null;renderPanel();break;}}
menu.addEventListener("click",e=>{let el=e.target.closest?.("[data-action]");if(el&&!el.disabled)perform(el.dataset.action,el)});
menu.addEventListener("input",e=>{let k=e.target.id;if(k==="brightness"||k==="volume"){settings[k]=Number(e.target.value);applySettings()}});
menu.addEventListener("change",e=>{if(e.target.id==="quality"){settings.quality=e.target.value;applySettings()}});
$("pause").addEventListener("click",()=>showPanel("pause"));$("reference-complete").addEventListener("click",begin);$("lift-up").addEventListener("click",()=>decide("up"));$("lift-down").addEventListener("click",()=>decide("down"));$("inspect").addEventListener("click",inspect);
function toggleLight(){if(!active)return;flashlight=!flashlight;persist();updateHUD();notify(flashlight?"Ліхтарик увімкнено":"Ліхтарик вимкнено",900)}
$("flashlight").addEventListener("click",toggleLight);$("sprint").addEventListener("click",()=>{if(!active||transitionStart)return;mobileSprint=!mobileSprint;sprintUI()});
$("fullscreen").addEventListener("click",async()=>{try{if(document.fullscreenElement)await document.exitFullscreen?.();else if(app.requestFullscreen)await app.requestFullscreen();else if(app.webkitRequestFullscreen)app.webkitRequestFullscreen();else notify("На iPhone обери «На початковий екран» у меню Safari.")}catch(_){notify("Повний екран недоступний у цьому браузері.")}});
const keys=Object.create(null),pads=[{el:$("move-pad"),stick:$("move-stick"),id:null,x:0,y:0},{el:$("look-pad"),stick:$("look-stick"),id:null,x:0,y:0}],drag={id:null,x:0,y:0,dx:0,dy:0};
function stick(p,x,y){if(p.stick)p.stick.style.transform="translate(calc(-50% + "+(x*30).toFixed(1)+"px),calc(-50% + "+(y*30).toFixed(1)+"px))"}
function padMove(p,e){let b=p.el.getBoundingClientRect(),r=Math.max(22,Math.min(b.width,b.height)*.38),x=(e.clientX-(b.left+b.width/2))/r,y=(e.clientY-(b.top+b.height*.44))/r,len=Math.hypot(x,y);if(len>1){x/=len;y/=len}p.x=x;p.y=y;stick(p,x,y)}
for(let p of pads){p.el.addEventListener("pointerdown",e=>{if(!active||transitionStart||p.id!==null)return;e.preventDefault();audioReady();p.id=e.pointerId;try{p.el.setPointerCapture(e.pointerId)}catch(_){}padMove(p,e)});
 p.el.addEventListener("pointermove",e=>{if(p.id===e.pointerId){e.preventDefault();padMove(p,e)}});
 const up=e=>{if(p.id===e.pointerId){p.id=null;p.x=p.y=0;stick(p,0,0)}};for(let type of ["pointerup","pointercancel","lostpointercapture"])p.el.addEventListener(type,up)}
canvas.addEventListener("pointerdown",e=>{if(!active||transitionStart||drag.id!==null)return;audioReady();e.preventDefault();drag.id=e.pointerId;drag.x=e.clientX;drag.y=e.clientY;drag.dx=drag.dy=0;try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
canvas.addEventListener("pointermove",e=>{if(!active||drag.id!==e.pointerId)return;e.preventDefault();drag.dx+=(e.clientX-drag.x)*.006;drag.dy-=(e.clientY-drag.y)*.005;drag.x=e.clientX;drag.y=e.clientY});
const drop=e=>{if(drag.id===e.pointerId){drag.id=null}};for(let t of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(t,drop);
window.addEventListener("keydown",e=>{if(e.target?.matches?.("input,select,textarea"))return;
 const k=e.key.toLowerCase();if(k==="escape"){e.preventDefault();if(active)showPanel("pause");else if(panel==="pause"||panel==="inspect")resume();else if(panel&&panel!=="title")showPanel(returnPanel||"title");return}
 if(!active||transitionStart)return;
 if(["w","a","s","d","arrowleft","arrowright","arrowup","arrowdown","shift","e","f","j","1","2"].includes(k)){e.preventDefault();keys[k]=true}
 if(!e.repeat){if(k==="e")inspect();else if(k==="f")toggleLight();else if(k==="j")showPanel("journal","pause");else if(k==="1")decide("up");else if(k==="2")decide("down")}});
window.addEventListener("keyup",e=>{delete keys[e.key.toLowerCase()]});window.addEventListener("blur",()=>{if(active&&!transitionStart)showPanel("pause")});
document.addEventListener("visibilitychange",()=>{if(document.hidden){persist();if(active&&!transitionStart)showPanel("pause");audioStop()}else if(active)audioReady()});
window.addEventListener("pagehide",persist);window.addEventListener("resize",()=>renderer.resize?.(),{passive:true});window.visualViewport?.addEventListener("resize",()=>renderer.resize?.(),{passive:true});
window.addEventListener("floor13subtitle",e=>caption(e.detail?.text,e.detail?.durationMs));
document.addEventListener("floor13subtitle",e=>caption(e.detail?.text,e.detail?.durationMs));
function draw(ts){frame=requestAnimationFrame(draw);const dt=last?clamp((ts-last)/1000,0,.05):0;last=ts;const t=ts/1000;let ss=st(),scene=ss.scene||titleScene,player=ss.player||previewPlayer,trans=0,walking=false;
 if(active&&!transitionStart&&["reference","playing"].includes(ss.status)){
  let mx=(keys.d?1:0)-(keys.a?1:0)+pads[0].x,mz=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-pads[0].y,
  lx=((keys.arrowright?1:0)-(keys.arrowleft?1:0)+pads[1].x)*1.8*dt+drag.dx,ly=-pads[1].y*1.3*dt+drag.dy;
  drag.dx=drag.dy=0;let len=Math.hypot(mx,mz);if(len>1){mx/=len;mz/=len}
  const px=player.x,pz=player.z;game.step({moveX:mx,moveZ:mz,lookX:clamp(lx,-.75,.75),lookY:clamp(ly,-.45,.45),sprint:!!keys.shift||mobileSprint,flashlight},dt);ss=st();scene=ss.scene||scene;player=ss.player||player;const traveled=Math.hypot(player.x-px,player.z-pz);walking=traveled>0.0005;gait+=traveled*9.0;
  ambientAgo+=dt;if(ambientAgo>=.15){ambientAgo=0;try{AUDIO?.ambient?.(scene,player,{walking})}catch(_){}}
  events();updateHUD();saveAgo+=dt;if(saveAgo>4)persist()
 }else if(panel==="title"||panel==="cutscene"){scene=titleScene||scene;
  const shot=panel==="cutscene"?[{x:0,z:1.15,yaw:0,pitch:.015},{x:.08,z:2.1,yaw:Math.PI,pitch:.035},{x:-.25,z:7.7,yaw:.12,pitch:-.02}][Math.min(2,stage)]:{x:.20,z:1.05,yaw:-.035,pitch:.025};
  player={...previewPlayer,...shot,yaw:shot.yaw+(motion()?.022*Math.sin(t*.21):0),pitch:shot.pitch+(motion()?.007*Math.sin(t*.32):0)};
 }
 if(transitionStart){let prog=clamp((ts-transitionStart)/transitionSpan,0,1);trans=Math.sin(Math.PI*prog);if(prog<.48&&oldScene){scene=oldScene;player=oldPlayer}}
 gaitAmount+=(walking&&motion()&&!transitionStart?1-gaitAmount:-gaitAmount)*Math.min(1,dt*10);let view=player;if(active&&!transitionStart&&motion()&&gaitAmount>.001){view={...player,y:(Number(player.y)||1.63)+Math.sin(gait)*.022*gaitAmount,pitch:(player.pitch||0)+Math.sin(gait*.5)*.004*gaitAmount};}
 try{if(scene)renderer.draw(scene,view,{time:t,flashlight,quality:settings.quality,brightness:settings.brightness,motion:motion(),transition:trans,threat:active&&!transitionStart?ss.threat:null})}catch(e){if(!draw.error){draw.error=true;console.error(e);notify("Помилка зображення. Спробуй перезапустити гру.")}}
 if(active&&st().status==="ended"&&!transitionStart&&!endedPending){endedPending=true;showPanel("ended")}
}
applySettings();renderPanel();requestAnimationFrame(draw);
window.FLOOR13_UI={game,get panel(){return panel},get active(){return active},start,resume,begin,decide,inspect,showPanel,persist,settings};
if(typeof navigator!=="undefined"&&"serviceWorker"in navigator&&typeof location!=="undefined"&&["https:","http:"].includes(location.protocol)){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}),{once:true})}
})();
