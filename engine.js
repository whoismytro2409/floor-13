/* FLOOR 13 — deterministic horror session, movement, observation, and local progress. */
(function(root){
'use strict';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),finite=(n,f=0)=>Number.isFinite(n)?n:f;
const int=(n,f=0,a=0,b=1000000)=>clamp(Math.trunc(finite(n,f)),a,b);
const str=(v,max=200)=>typeof v==='string'?v.slice(0,max):'';
const cleanMode=m=>m==='endless'?'endless':'story';
const SPAWN={x:0,z:1,yaw:0,pitch:0};
const MONSTERS={
 faceless:{speed:1.22,range:7.6,damage:15,hint:'Не відводь погляд від безликого.'},
 stair:{speed:1.42,range:7.4,damage:17,hint:'Йди повільно. Він реагує на біг.'},
 crawler:{speed:1.28,range:7.5,damage:14,hint:'Відверни ліхтар або вимкни його.'},
 doorman:{speed:1.03,range:2.0,damage:13,hint:'Тримайся подалі від дверей та постаті.'},
 mimic:{speed:1.32,range:9.5,damage:15,hint:'Озирнися. Не дозволяй йому підкрастися.'},
 chalk:{speed:1.13,range:8.0,damage:14,hint:'Увімкни ліхтарик — темрява допомагає йому.'},
 elevator:{speed:0,range:1.85,damage:12,hint:'Не стій біля нього; ліфт — безпечне місце.'},
 reflection:{speed:1.08,range:4.4,damage:14,hint:'Не вдивляйся в постать надто довго.'}
};
const monsterId=id=>typeof id==='string'&&id.startsWith('monster-')&&Object.hasOwn(MONSTERS,id.slice(8))?id.slice(8):null;
const safeZone=p=>p.z<=2.15;
const CLUES=[
 {id:'note-7',title:'Записка мешканця',body:'«Якщо все на своєму місці — спускайся. Якщо щось змінилося — повертайся нагору. Я вчився надто довго».'},
 {id:'photograph',title:'Стара фотографія',body:'На звороті фотографії: «Сьомий поверх, 1989. Тринадцятого тут ніколи не було».'},
 {id:'old-key',title:'Ключ від сьомого',body:'Ключ з вигравіюваною цифрою 7. На звороті — стертий знак виходу з ліфта.'},
 {id:'missing-file',title:'Зниклий акт',body:'У технічній документації є одинадцять пронумерованих рядків, але запис про сьомий поверх вирвано. Хтось приховав причину циклу.'}
];
const ENDINGS=[
 {id:'home',title:'Нарешті вдома',body:'Ліфт зупинився на сьомому. За вікном сходить сонце. Двері до твоєї квартири вже відчинені — так, як і мали. Ти вибрався, але причина неможливого поверху залишається таємницею.'},
 {id:'truth',title:'Правда за дверима',body:'Записка, фото, ключ і вирваний акт складаються в одну історію. Ти повертаєш ключ у замку сьомого поверху. Цього разу коридор мовчить. Двері ліфта назавжди перестають показувати 13.'},
 {id:'loop',title:'Ще один ранок',body:'На дисплеї запалюється 7. Ти натискаєш вихід, але раптом помічаєш: у дзеркалі відбито зовсім інший коридор. Три помилки залишили слід. За дверима знову ледь чутно дзвенить ліфт.'},
 {id:'lost',title:'Між поверхами',body:'Світло повільно гасне. Табло не показує жодної цифри, а кабіна не має дверей. Коли повертається звук, він здається нескінченним. Сьомий поверх більше не відповідає.'}
];
const CLUE_BY_FLOOR={13:'note-7',12:'photograph',10:'old-key',9:'missing-file'};
const SETTINGS={sound:true,voice:true,subtitles:true,brightness:100,motion:true,quality:'auto',sensitivity:100,volume:100};
const STAT_KEYS=['runs','completed','bestStreak','correct','mistakes','bestFloor','inspections','unique','endlessBest','playSeconds'];
function statsOf(o){let s={};for(const k of STAT_KEYS)s[k]=int(o?.[k],k==='bestFloor'?13:0,0,k==='playSeconds'?360000000:10000000);s.bestFloor=int(s.bestFloor,13,7,13);return s}
function settingsOf(o){const s={...SETTINGS};for(const k of ['sound','voice','subtitles','motion'])if(typeof o?.[k]==='boolean')s[k]=o[k];s.brightness=int(o?.brightness,100,55,155);s.sensitivity=int(o?.sensitivity,100,30,180);s.volume=int(o?.volume,100,0,100);if(['auto','low','medium','high'].includes(o?.quality))s.quality=o.quality;if(typeof o?.reducedMotion==='boolean')s.motion=!o.reducedMotion;s.reducedMotion=!s.motion;return s}
function mix(a,b){let h=(Number(a)>>>0)^((Number(b)>>>0)+0x9e3779b9);h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);return (h^(h>>>16))>>>0}
function seedOf(s){if(Number.isFinite(s))return Math.trunc(s)>>>0;if(typeof s==='string'){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}return (Date.now()^(Math.random()*0x100000000))>>>0}
const unit=n=>(mix(n,91297)>>>0)/0x100000000;
function uniq(arr,allowed,max=10000){let result=[];if(Array.isArray(arr))for(const id of arr){if(typeof id==='string'&&allowed.has(id)&&!result.includes(id)){result.push(id);if(result.length>=max)break}}return result}
function playerOf(p){return{x:clamp(finite(p?.x,0),-2.03,2.03),z:clamp(finite(p?.z,1),.55,11.55),yaw:wrap(finite(p?.yaw,0)),pitch:clamp(finite(p?.pitch,0),-.68,.65)}}
function wrap(y){return y>=-Math.PI&&y<Math.PI?y:((y+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI}
function parseSaved(saved){if(typeof saved==='string'){try{return JSON.parse(saved)}catch{return {}}}return saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{}}
function create(saved={},options={}){
 const data=root.FLOOR13_DATA;
 if(!data||typeof data.makeScene!=='function'||!Array.isArray(data.anomalies))throw Error('Floor 13: дані поверхів не завантажено.');
 let catalog=new Map(data.anomalies.map(a=>[a.id,a])),anomalyIds=new Set(catalog.keys()),clueIds=new Set(CLUES.map(c=>c.id)),endingIds=new Set(ENDINGS.map(e=>e.id));
 let raw=parseSaved(saved),source=raw.v===1?raw:{},persisted=source.run&&typeof source.run==='object'?source.run:{};
 let baseSeed=options.seed!==undefined?seedOf(options.seed):Number.isFinite(source.seed)?seedOf(source.seed):seedOf();
 let events=[],walking=0,secondFraction=0;
 const state={status:'title',mode:cleanMode(options.mode||persisted.mode),scene:null,player:{...SPAWN},floor:13,round:0,stability:100,correct:0,mistakes:0,streak:0,clues:[],clueDetails:[],found:uniq(source.found,clueIds),seen:[],gallery:uniq(source.gallery,anomalyIds),endings:uniq(source.endings,endingIds),ending:null,lastFeedback:null,stats:statsOf(source.stats),settings:settingsOf(source.settings),runSeed:mix(baseSeed,0),sceneSeed:0,anomalyId:null,clueId:null,normalRun:0,anomalyRun:0,cycles:0,runSeconds:0,inspected:[],threat:null};
 const emit=(name,extra={})=>{events.push({name,...extra});if(events.length>60)events.shift()};
 function syncClues(){state.clueDetails=state.clues.map(id=>CLUES.find(c=>c.id===id)).filter(Boolean)}
 function syncGallery(){state.stats.unique=state.gallery.length}
 function addUnique(arr,id){if(!arr.includes(id))arr.push(id)}
 function refreshScene(reference=false){
  let floor=reference?7:state.floor,ctx={reference,clueId:reference?null:state.clueId};
  state.scene=reference&&typeof data.baseline==='function'?data.baseline(floor,state.sceneSeed):data.makeScene(floor,reference?null:state.anomalyId,state.sceneSeed,ctx);
  // Never trust saved scene objects. The local data module regenerates every property from the seed.
  if(!state.scene||typeof state.scene!=='object')throw Error('Floor 13: недійсна сцена.');
  if(!reference&&state.clueId&&(!state.scene.clue||state.scene.clue.id!==state.clueId)){
    // The four story clues must always be physically accessible even if a chosen anomaly modifies the scene.
    let c=CLUES.find(c=>c.id===state.clueId);
    state.scene.clue={...c,x:1.78,z:8.8,y:1.2};
  }
 }
 // Threat state is independent of the immutable authored anomaly; saves cannot inject an entity.
 function initThreat(saved=null){
  state.threat=null;
  const e=state.scene?.entity,id=e?.kind==='monster'&&monsterId(state.anomalyId)===e.monsterId?e.monsterId:null;
  if(!id||state.status!=='playing')return;
  const ox=clamp(finite(e.x,0),-1.85,1.85),oz=clamp(finite(e.z,8),.55,11.35);
  const q={id,x:ox,z:oz,originX:ox,originZ:oz,targetX:ox,targetZ:oz,phase:'idle',active:true,elapsed:0,warning:0,phaseTime:0,focusTime:0,hit:false,patrolDir:1,hint:MONSTERS[id].hint};
  if(saved&&saved.id===id){
   Object.assign(q,{x:clamp(finite(saved.x,ox),-1.85,1.85),z:clamp(finite(saved.z,oz),.55,11.35),targetX:clamp(finite(saved.targetX,ox),-2.03,2.03),targetZ:clamp(finite(saved.targetZ,oz),.55,11.55),phase:['idle','warning','chase','retreat','caught'].includes(saved.phase)?saved.phase:'idle',elapsed:clamp(finite(saved.elapsed,0),0,86400),warning:clamp(finite(saved.warning,0),0,10),phaseTime:clamp(finite(saved.phaseTime,0),0,86400),focusTime:clamp(finite(saved.focusTime,0),0,10),hit:saved.hit===true,patrolDir:saved.patrolDir===-1?-1:1});
   // Untrusted or older saves must not re-enter an unsafe attack state during the grace period.
   if(q.elapsed<3&&(q.phase==='chase'||q.phase==='warning')){q.phase='idle';q.warning=0;q.phaseTime=0}
   if(q.hit&&(q.phase==='chase'||q.phase==='warning')){q.phase='retreat';q.warning=0;q.phaseTime=0}
   if(q.phase==='chase'&&q.warning<1.1){q.phase='warning';q.phaseTime=0}
  }
  state.threat=q;
  if(!saved)emit('monster_spawn',{id,x:q.x,z:q.z,hint:q.hint});
 }
 function monsterEvent(name,q,extra={}){emit(name,{id:q.id,x:q.x,z:q.z,hint:q.hint,...extra})}
 function threatPhase(q,phase){q.phase=phase;q.phaseTime=0}
 function retreat(q){if(q.phase!=='retreat'){threatPhase(q,'retreat');q.warning=0;q.focusTime=0;monsterEvent('monster_retreat',q)}}
 function approach(q,tx,tz,speed,dt){
  let dx=tx-q.x,dz=tz-q.z,dist=Math.hypot(dx,dz);
  if(dist<.02)return;
  let move=Math.min(dist,speed*dt);
  q.x=clamp(q.x+dx/dist*move,-1.85,1.85);q.z=clamp(q.z+dz/dist*move,.55,11.35);
 }
 function updateThreat(input,dt,playerSpeed){
  const q=state.threat,p=state.player;if(!q||state.status!=='playing'||dt<=0)return;
  const def=MONSTERS[q.id];if(!def)return;
  q.elapsed=Math.min(86400,q.elapsed+dt);q.phaseTime+=dt;
  const dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz);
  const gaze=dist<.15?1:(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/dist;
  const lit=input.flashlight!==false,within=dist<=def.range,atLift=safeZone(p);
  if(q.phase==='caught'){if(q.phaseTime>=.65)retreat(q);return}
  if(atLift){
   if(q.phase==='warning'||q.phase==='chase')retreat(q);
  }
  if(q.phase==='retreat'){
   if(q.id!=='elevator')approach(q,q.originX,q.originZ,1.30,dt);
   if(Math.hypot(q.x-q.originX,q.z-q.originZ)<.08||q.phaseTime>9||q.id==='elevator'){q.x=q.originX;q.z=q.originZ;threatPhase(q,'idle')}
   return;
  }
  if(q.hit)return; // At most one encounter decreases stability in a floor.
  if(q.id==='reflection'){
   if(!atLift&&within&&gaze>.84)q.focusTime=Math.min(4,q.focusTime+dt);
   else q.focusTime=Math.max(0,q.focusTime-dt*2);
  }
  // Patrol doors even before aggression, never outrun a walking player.
  if(q.id==='doorman'&&q.phase==='idle'&&!atLift){
   q.z=clamp(q.z+q.patrolDir*.50*dt,3.20,9.75);
   if(q.z>=9.74)q.patrolDir=-1;if(q.z<=3.21)q.patrolDir=1;
  }
  // Distinct sensory triggers. A monster may be visibly present during its grace period.
  let trigger=false;
  if(!atLift&&q.elapsed>=3){
   switch(q.id){
    case'faceless':trigger=within&&gaze<.58;break;
    case'stair':trigger=within&&playerSpeed>2.35;break;
    case'crawler':trigger=within&&lit&&gaze>.15;break;
    case'doorman':trigger=dist<(q.phase==='chase'?2.85:def.range);break;
    case'mimic':trigger=within&&gaze<.38&&(playerSpeed>.25||q.phase==='chase');break;
    case'chalk':trigger=within&&!lit;break;
    case'elevator':trigger=within;break;
    case'reflection':trigger=within&&gaze>.84&&q.focusTime>=1.25;break;
   }
  }
  if(q.phase==='idle'){
   if(trigger){threatPhase(q,'warning');q.warning=0;monsterEvent('monster_warning',q)}
   return;
  }
  if(!trigger){if(q.phase==='warning'||q.phase==='chase')retreat(q);return}
  if(q.phase==='warning'){
   q.warning+=dt;
   if(q.warning>=1.1)threatPhase(q,'chase');
   return; // explicit warning precedes pursuit or contact; no movement/harm during warning.
  }
  if(q.phase!=='chase')return;
  q.targetX=p.x;q.targetZ=p.z;
  if(q.id!=='elevator')approach(q,p.x,p.z,def.speed,dt);
  // Recompute after movement. Neither the entity nor its hit volume blocks traversal.
  if(!atLift&&q.elapsed>=3&&q.warning>=1.1&&Math.hypot(q.x-p.x,q.z-p.z)<.62){
   q.hit=true;threatPhase(q,'caught');let before=state.stability,damage=Math.min(def.damage,Math.max(0,before-1));
   state.stability=Math.max(1,before-damage);state.streak=0;
   monsterEvent('monster_hit',q,{damage,stability:state.stability});
   if(before>30&&state.stability<=30)emit('low',{stability:state.stability});
  }
 }
 function chooseRound(){
  state.sceneSeed=mix(state.runSeed,state.round+163);
  // Both classes appear during the first two floors, and no class repeats more than twice.
  let isAnomaly=unit(state.sceneSeed)<(state.mode==='endless'?.63:.58);
  if(state.round===1)isAnomaly=state.normalRun===1;
  if(state.normalRun>=2)isAnomaly=true;if(state.anomalyRun>=2)isAnomaly=false;
  state.anomalyId=null;
  if(isAnomaly&&catalog.size){
   const recent=new Set(state.seen.slice(-6));
   const monsters=data.anomalies.filter(a=>monsterId(a.id)),regular=data.anomalies.filter(a=>!monsterId(a.id));
   let since=0;for(let i=state.seen.length-1;i>=0&&!monsterId(state.seen[i]);i--)since++;
   // Dedicated rare contextual selection; no monster before round 2, no monster on normal floors.
   // The long-run pity threshold prevents endless runs from missing every creature.
   const firstMonster=state.round>=3&&state.seen.length>=1&&!state.seen.some(monsterId);
   const wantsMonster=state.round>=2&&monsters.length>0&&(firstMonster||unit(mix(state.sceneSeed,117))<.14||since>=9);
   const base=wantsMonster?monsters:regular.length?regular:monsters;
   let eligible=base.filter(a=>!state.gallery.includes(a.id)&&!state.seen.includes(a.id));
   if(!eligible.length)eligible=base.filter(a=>!state.seen.includes(a.id));
   if(!eligible.length)eligible=base.filter(a=>!recent.has(a.id));
   if(!eligible.length)eligible=base;
   const pool=eligible.filter(a=>!recent.has(a.id));if(pool.length)eligible=pool;
   let chosen=typeof data.pick==='function'?data.pick(mix(state.sceneSeed,42),eligible,recent):eligible[Math.floor(unit(mix(state.sceneSeed,42))*eligible.length)];
   const id=typeof chosen==='string'?chosen:chosen?.id;
   if(!eligible.some(a=>a.id===id))chosen=eligible[Math.floor(unit(mix(state.sceneSeed,43))*eligible.length)];
   state.anomalyId=typeof chosen==='string'?chosen:chosen?.id||null;
  }
  if(state.anomalyId){state.anomalyRun++;state.normalRun=0;state.seen.push(state.anomalyId);if(state.seen.length>500)state.seen.shift()}else{state.normalRun++;state.anomalyRun=0}
  state.clueId=state.mode==='story'&&CLUE_BY_FLOOR[state.floor]&&!state.clues.includes(CLUE_BY_FLOOR[state.floor])?CLUE_BY_FLOOR[state.floor]:null;
  state.inspected=[];state.player={...SPAWN};walking=0;refreshScene(false);initThreat();
 }
 function resetRun(mode){
  Object.assign(state,{status:'reference',mode:cleanMode(mode),floor:13,round:0,stability:100,correct:0,mistakes:0,streak:0,clues:[],clueDetails:[],seen:[],ending:null,lastFeedback:null,normalRun:0,anomalyRun:0,cycles:0,runSeconds:0,inspected:[],anomalyId:null,clueId:null,player:{...SPAWN},threat:null});
  state.runSeed=mix(baseSeed,state.stats.runs+1);state.sceneSeed=mix(state.runSeed,7);walking=0;secondFraction=0;
  refreshScene(true);
 }
 function start(mode='story'){
  state.stats.runs++;resetRun(mode);emit('intro');return state;
 }
 function begin(){
  if(state.status!=='reference')return{ok:false,text:'Спочатку відкрий нову гру.'};
  state.status='playing';chooseRound();emit('lift');emit('enter');return{ok:true,state};
 }
 function reset(){
  state.status='title';state.scene=null;state.ending=null;state.lastFeedback=null;state.player={...SPAWN};state.threat=null;events.length=0;return state;
 }
 function setSettings(p){state.settings=settingsOf({...state.settings,...p,...(typeof p?.motion==='boolean'?{reducedMotion:!p.motion}:{})});return state.settings}
 function nearLift(){return (state.status==='playing'||state.status==='reference')&&state.player.z<2.15}
 function solidAt(x,z){
  // Side furniture may block movement, but the central corridor always remains traversable.
  if(Math.abs(x)<1.31)return false;
  if(Math.abs(x)>1.72&&[2.70,5.97,9.17].some(z0=>Math.abs(z-z0)<.23))return true;
  for(const p of state.scene?.props||[]){if(p?.hidden||!Number.isFinite(p.x)||!Number.isFinite(p.z)||Math.abs(p.x)<1.6)continue;
   const r={bench:.42,plant:.25,bin:.26,chair:.34,stroller:.42,parcel:.24,box:.27,bicycle:.4,umbrella:.13}[p.kind];
   if(!r)continue;let scale=clamp(finite(p.scale,1),.45,1.5);
   if(Math.abs(x-p.x)<r*scale+.18&&Math.abs(z-p.z)<(p.kind==='bench'?.75:r)*scale+.18)return true;
  }
  return false;
 }
 function step(input={},dt=0){
  if(state.status!=='playing'&&state.status!=='reference')return state;
  let p=state.player,d=clamp(finite(dt,0),0,.06);
  p.yaw=wrap(p.yaw+clamp(finite(input.lookX,finite(input.yaw,0)),-.45,.45)*state.settings.sensitivity/100);
  p.pitch=clamp(p.pitch+clamp(finite(input.lookY,finite(input.pitch,0)),-.35,.35)*state.settings.sensitivity/100,-.68,.65);
  let strafe=clamp(finite(input.moveX,finite(input.strafe,finite(input.x,0))),-1,1),forward=clamp(finite(input.moveZ,finite(input.forward,finite(input.z,0))),-1,1);
  let len=Math.hypot(strafe,forward);if(len>1){strafe/=len;forward/=len}
  let speed=input.sprint?2.75:2.12,dx=(Math.cos(p.yaw)*strafe+Math.sin(p.yaw)*forward)*speed*d,dz=(-Math.sin(p.yaw)*strafe+Math.cos(p.yaw)*forward)*speed*d;
  let nx=clamp(p.x+dx,-2.03,2.03),nz=clamp(p.z+dz,.55,11.55),ox=p.x,oz=p.z;
  if(!solidAt(nx,p.z))p.x=nx;if(!solidAt(p.x,nz))p.z=nz;
  walking+=Math.hypot(p.x-ox,p.z-oz);if(walking>=.63){walking%=.63;emit('footstep',{x:p.x,z:p.z})}
  if(state.status==='playing'){updateThreat(input,d,d>0?Math.hypot(p.x-ox,p.z-oz)/d:0);state.runSeconds+=d;secondFraction+=d;if(secondFraction>=1){state.stats.playSeconds+=Math.floor(secondFraction);secondFraction%=1}}
  return state;
 }
 function ending(id){
  state.status='ended';state.threat=null;state.ending=ENDINGS.find(e=>e.id===id)||ENDINGS[3];addUnique(state.endings,state.ending.id);
  if(id==='home'||id==='truth'||id==='loop')state.stats.completed++;
  state.stats.bestStreak=Math.max(state.stats.bestStreak,state.streak);
  if(state.mode==='endless')state.stats.endlessBest=Math.max(state.stats.endlessBest,state.correct);
  emit(id==='truth'?'ending_secret':id==='home'?'ending_escape':'ending_trapped',{ending:id});
 }
 function decide(choice){
  if(state.status!=='playing')return{ok:false,text:'Спочатку почни заїзд ліфта.',message:'Спочатку почни заїзд ліфта.'};
  if(choice!=='up'&&choice!=='down')return{ok:false,text:'Невідома кнопка.',message:'Невідома кнопка.'};
  if(!nearLift())return{ok:false,text:'Повернися до ліфта, щоб обрати напрямок.',message:'Повернися до ліфта, щоб обрати напрямок.'};
  let a=catalog.get(state.anomalyId)||null,expected=a?'up':'down',ok=choice===expected,oldFloor=state.floor;
  emit('decision',{choice});
  if(ok){state.correct++;state.stats.correct++;state.streak++;state.stats.bestStreak=Math.max(state.stats.bestStreak,state.streak);state.stability=Math.min(100,state.stability+(state.mode==='endless'?3:5));state.floor--;if(a)addUnique(state.gallery,a.id);syncGallery();emit('correct',{floor:oldFloor})}
  else{let before=state.stability;state.mistakes++;state.stats.mistakes++;state.streak=0;state.stability=Math.max(0,state.stability-(state.mode==='endless'?30:27));state.floor=Math.min(13,state.floor+1);emit('wrong',{floor:oldFloor});if(before>30&&state.stability<=30&&state.stability>0)emit('low',{stability:state.stability})}
  state.stats.bestFloor=Math.min(state.stats.bestFloor,state.floor);
  if(state.mode==='endless')state.stats.endlessBest=Math.max(state.stats.endlessBest,state.correct);
  let text=ok?(a?'Ти помітив відхилення.':'Поверх був звичайним.')+' Ліфт наблизився до сьомого.':(a?'Ти пропустив відхилення.':'Тут не було відхилення.')+' Стабільність знизилася.';
  state.lastFeedback={correct:ok,expected,choice,text,message:text,anomaly:a?{id:a.id,title:a.title,category:a.category,description:a.description}:null,previousFloor:oldFloor,floor:state.floor};
  state.round=Math.min(1000000,state.round+1);
  if(state.stability<=0){ending('lost');return{ok:true,...state.lastFeedback,ending:state.ending}}
  if(state.floor<=7){if(state.mode==='story'){ending(state.clues.length===CLUES.length?'truth':state.mistakes>=3?'loop':'home');return{ok:true,...state.lastFeedback,ending:state.ending}}state.cycles++;state.floor=13;state.lastFeedback.text+=' Коло знову починається.';state.lastFeedback.message=state.lastFeedback.text}
  chooseRound();emit('lift',{floor:state.floor});return{ok:true,...state.lastFeedback,scene:state.scene};
 }
 function targetList(){
  const sc=state.scene;if(!sc)return[];
  const t=[],add=(id,title,body,x,z,extra={})=>{if(Number.isFinite(x)&&Number.isFinite(z))t.push({id,title,body,x,z,...extra})};
  const props=sc.props||[];
  for(const p of props){if(p.hidden)continue;const names={bench:'Лавка',mat:'Килимок',shoes:'Взуття',plant:'Рослина',bin:'Смітник',pipe:'Труба',lamp:'Лампа',frame:'Рамка',parcel:'Посилка',chair:'Стілець',stroller:'Візок',clock:'Годинник',sign:'Табличка',candle:'Свічка',box:'Коробка',radio:'Радіо',notice:'Оголошення',keys:'Ключі',umbrella:'Парасоля',doll:'Лялька',painting:'Картина',tape:'Стрічка',bicycle:'Велосипед',handprint:'Відбиток руки',shadow:'Тінь',puddle:'Калюжа'};const name=names[p.kind]||'Предмет';let body=p.label?'Напис: «'+p.label+'».':'Перед тобою '+name.toLowerCase()+'.';if(p.variant)body+=' Деталь: '+p.variant+'.';if(p.kind==='radio')body+=' Прислухайся.';add(p.id||p.kind,name,body,p.x,p.z,{y:finite(p.y,1),kind:p.kind})}
  for(const door of sc.doors||[]){if(door.missing)continue;let side=(door.side==='right'?1:-1)*(door.wrongSide?-1:1);let body='Номер: '+(door.label||'не вказаний')+'. '+(door.open?'Двері прочинені.':'Двері зачинені.');if(door.eye===false)body+=' Вічка немає.';if(door.symbol)body+=' Позначка: '+door.symbol+'.';add(door.id||'door'+door.z,'Квартирні двері',body,side*2.14,door.z,{y:finite(door.height,2.05)/2,kind:'door'})}
  add('window','Вікно',sc.window?.caption||'Те, що за склом, варто порівняти з попереднім коридором.',-.48,11.72,{y:1.65,kind:'window'});
  add('mirror','Дзеркало',sc.mirror?.label||'Подивись уважно на відображення.',-2.17,5.04,{y:1.35,kind:'mirror'});
  add('wall-clock','Годинник','На циферблаті: '+(sc.clock?.time||'—')+'.',2.15,7.72,{y:2.05,kind:'clock'});
  add('wall-poster',sc.poster?.title||'Оголошення',sc.poster?.body||'Напис можна роздивитися зблизька.',2.20,5.77,{y:1.61,kind:'poster'});
  add('elevator','Ліфт','Табло: '+(sc.elevator?.number||sc.display||state.floor)+'.',0,.19,{y:1.55,kind:'lift'});
  if(sc.entity&&sc.entity.kind!=='none'){const q=state.threat;add('entity',q?'Незвична постать':'Постать',q?q.hint:'Зверни увагу на силует і його поведінку.',q?q.x:sc.entity.x,q?q.z:sc.entity.z,{y:1.3,kind:sc.entity.kind})}
  if(sc.clue&&!state.clues.includes(sc.clue.id))add(sc.clue.id,sc.clue.title||'Доказ',sc.clue.body||'Знайдений доказ.',sc.clue.x,sc.clue.z,{y:finite(sc.clue.y,1.1),clue:true,kind:'clue'});
  return t;
 }
 function focus(){
  if(state.status!=='playing'&&state.status!=='reference')return null;const p=state.player,fx=Math.sin(p.yaw),fz=Math.cos(p.yaw);let best=null,rank=-Infinity;
  for(const t of targetList()){const dx=t.x-p.x,dz=t.z-p.z,dist=Math.hypot(dx,dz),dot=dist<.18?1:(dx*fx+dz*fz)/dist;
   if(dist>(t.clue?2.25:2.05)||dot<(dist<.65?.05:.43))continue;
   const vertical=Math.atan2(t.y-1.63,Math.max(.35,dist));const pitchDelta=Math.abs(p.pitch-vertical);
   if(!t.clue&&dist>.75&&pitchDelta>1.17)continue;
   let r=dot*1.75-dist*.52-pitchDelta*.13+(t.clue?(dot>.93?1.25:.35):0);if(r>rank){best={...t,distance:dist};rank=r}
  }return best;
 }
 function inspect(){
  if(state.status!=='playing'&&state.status!=='reference')return{ok:false,title:'Немає предмета',body:'Спершу увійди до коридору.'};
  let t=focus();if(!t)return{ok:false,title:'Немає предмета',body:'Підійди ближче й подивись прямо на двері, дзеркало чи предмет.'};
  state.stats.inspections++;if(!state.inspected.includes(t.id))state.inspected.push(t.id);emit('inspect',{id:t.id,kind:t.kind});
  if(t.clue&&clueIds.has(t.id)){addUnique(state.clues,t.id);addUnique(state.found,t.id);syncClues();emit('clue',{id:t.id})}
  if(['radio','neighbor','child'].includes(t.kind))emit(t.kind);
  return{ok:true,...t,clue:!!t.clue};
 }
 function drainEvents(){const out=events;events=[];return out}
 function serialize(){
  return{v:1,seed:baseSeed,settings:{...state.settings},stats:{...state.stats},gallery:[...state.gallery],found:[...state.found],endings:[...state.endings],run:{status:state.status,mode:state.mode,player:{...state.player},floor:state.floor,round:state.round,stability:state.stability,correct:state.correct,mistakes:state.mistakes,streak:state.streak,clues:[...state.clues],seen:[...state.seen],ending:state.ending?.id||null,lastFeedback:state.lastFeedback?{...state.lastFeedback}:null,runSeed:state.runSeed,sceneSeed:state.sceneSeed,anomalyId:state.anomalyId,clueId:state.clueId,normalRun:state.normalRun,anomalyRun:state.anomalyRun,cycles:state.cycles,runSeconds:state.runSeconds,inspected:[...state.inspected],threat:state.threat?{...state.threat}:null}};
 }
 function restore(){
  if(source.v!==1)return;
  const r=persisted,status=['reference','playing','ended'].includes(r.status)?r.status:'title';
  Object.assign(state,{status,mode:cleanMode(r.mode),player:playerOf(r.player),floor:int(r.floor,13,7,13),round:int(r.round,0),stability:int(r.stability,100,0,100),correct:int(r.correct,0),mistakes:int(r.mistakes,0),streak:int(r.streak,0),clues:uniq(r.clues,clueIds),seen:uniq(r.seen,anomalyIds,500),ending:ENDINGS.find(e=>e.id===r.ending)||null,lastFeedback:null,runSeed:seedOf(Number.isFinite(r.runSeed)?r.runSeed:mix(baseSeed,state.stats.runs)),sceneSeed:seedOf(Number.isFinite(r.sceneSeed)?r.sceneSeed:mix(baseSeed,42)),anomalyId:anomalyIds.has(r.anomalyId)?r.anomalyId:null,clueId:clueIds.has(r.clueId)?r.clueId:null,normalRun:int(r.normalRun,0,0,2),anomalyRun:int(r.anomalyRun,0,0,2),cycles:int(r.cycles,0),runSeconds:clamp(finite(r.runSeconds,0),0,360000000),inspected:Array.isArray(r.inspected)?r.inspected.filter(x=>typeof x==='string').map(x=>x.slice(0,100)).slice(0,100):[]});
  syncClues();syncGallery();
  const f=r.lastFeedback;if(f&&typeof f.correct==='boolean'&&['up','down'].includes(f.expected)&&['up','down'].includes(f.choice)){state.lastFeedback={correct:f.correct,expected:f.expected,choice:f.choice,text:str(f.text,300),message:str(f.message||f.text,300),previousFloor:int(f.previousFloor,13,7,13),floor:int(f.floor,state.floor,7,13),anomaly:catalog.has(f.anomaly?.id)?catalog.get(f.anomaly.id):null}}
  if(state.status==='playing'&&(state.stability<=0||state.floor<=7)){state.status='title';state.scene=null;state.ending=null}
  if(state.status==='ended'&&!state.ending)state.status='title';
  if(state.status==='reference')refreshScene(true);
  else if(state.status==='playing'||state.status==='ended'){refreshScene(false);initThreat(r.threat)}
  if(state.status==='title'){state.scene=null;state.ending=null;state.threat=null}
 }
 restore();return{state,start,begin,reset,step,inspect,focus,decide,nearLift,serialize,setSettings,drainEvents};
}
root.FLOOR13_GAME={create,CLUES,ENDINGS,SETTINGS,MONSTERS,VERSION:1};
})(typeof window==='undefined'?globalThis:window);
