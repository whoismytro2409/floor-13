/* FLOOR 13 v1.3 / ПОВЕРХ 13 — original, restrained procedural spatial sound,
 * freshly rendered with three high-quality uk_UA Piper voices by Roman Stasyshyn.
 * Mykyta-high, Tetiana-high, Oleksa-high (Apache-2.0; Ukrainian TTS Datasets).
 * https://huggingface.co/RomanStasyshyn/uk_UA-mykyta-high
 * https://huggingface.co/RomanStasyshyn/uk_UA-tetiana-high
 * https://huggingface.co/RomanStasyshyn/uk_UA-oleksa-high
 * Piper 1.9.2 offline rendering; directed clause timing, breaths, reflections,
 * intercom/radio EQ; generated audio only, no runtime remote TTS or microphone.
 */
(()=>{
'use strict';
const cues=Object.freeze({"intro":[0.0,4.815374,"Герой","Майже вдома. Сьомий поверх, і нарешті тиша.",1,"close"],"intro2":[5.075374,4.841451,"Герой","Я точно натискав сьомий. Звідки тут тринадцять?",1,"fear"],"lift":[10.176825,3.427483,"Ліфт","Ліфт прибув. Будь ласка, виходьте.",2,"lift"],"enter":[13.864308,3.850703,"Герой","Тут щось не так. Треба оглянутися.",1,"fear"],"reference":[17.975011,4.384399,"Герой","Запам’ятати кожну дрібницю. Це може врятувати.",1,"close"],"inspect":[22.61941,2.789569,"Герой","Треба придивитися уважніше.",1,"close"],"inspect2":[25.66898,2.437642,"Герой","Може, я щось пропустив?",1,"close"],"inspect3":[28.366621,3.599683,"Герой","Стривай. Раніше цього не було?",1,"fear"],"clue":[32.226304,3.817052,"Герой","Це не випадковість. Треба запам’ятати.",1,"fear"],"clue2":[36.303356,2.579864,"Герой","Тепер ясно. Це слід.",1,"close"],"decision":[39.14322,2.080136,"Ліфт","Оберіть напрямок руху.",2,"lift"],"correct":[41.483356,1.520907,"Ліфт","Рух дозволено.",2,"lift"],"correct2":[43.264263,1.838821,"Ліфт","Маршрут підтверджено.",2,"lift"],"wrong":[45.363084,3.912925,"Ліфт","Помилка маршруту. Поверх повторюється.",2,"lift"],"wrong2":[49.536009,3.926667,"Ліфт","Не той напрямок. Система повертає вас.",2,"lift"],"low":[53.722676,3.556553,"Герой","Я вже не певен, що прокинувся.",1,"fear"],"low2":[57.539229,3.826304,"Герой","Треба триматися. Це лише поверх.",1,"fear"],"neighbor":[61.625533,3.349478,"Сусідка","Ви чого тут стоїте? Додому йдіть.",0,"neighbor"],"neighbor2":[65.235011,3.757415,"Сусідка","Ви ж уже приходили. Я пам’ятаю.",0,"neighbor"],"neighbor3":[69.252426,2.485397,"Сусідка","Не дивіться на двері навпроти.",0,"neighbor"],"neighbor4":[71.997823,2.284218,"Сусідка","Хто вам сказав, що тут сьомий?",0,"neighbor"],"child":[74.542041,1.739728,"Тихий голос","Ви мене бачите?",0,"presence"],"child2":[76.541769,2.49161,"Тихий голос","Мені теж треба додому.",0,"presence"],"child3":[79.293379,2.345624,"Тихий голос","Не залишайте мене тут.",0,"presence"],"radio":[81.899002,4.409932,"Радіо","Не виходьте з ліфта, якщо чуєте цей голос.",1,"radio"],"radio2":[86.568934,4.374286,"Радіо","Світло вимкнеться. Не йдіть за звуком.",2,"radio"],"radio3":[91.20322,3.859773,"Радіо","Диспетчер на зв’язку. Який у вас поверх?",2,"radio"],"whisper":[95.322993,2.084172,"Шепіт","Не обертайся.",0,"whisper"],"whisper2":[97.667166,2.05873,"Шепіт","Це не твій поверх.",2,"presence"],"whisper3":[99.985896,1.968254,"Шепіт","Ти вже вдома.",0,"whisper"],"whisper4":[102.21415,2.861542,"Шепіт","Я чую тебе.",2,"whisper"],"wrongfloor":[105.335692,4.430159,"Ліфт","Тринадцятий поверх. Повторюю: тринадцятий.",2,"lift"],"ending_escape":[110.02585,4.138639,"Герой","Я вдома. Нарешті… чи ні?",1,"close"],"ending_trapped":[114.42449,4.683719,"Ліфт","Подорож триває. Будь ласка, залишайтеся у кабіні.",2,"lift"],"ending_secret":[119.368209,4.693424,"Невідомий голос","Тепер ви знаєте. Але не всі двері варто відчиняти.",0,"presence"],"ending_loop":[124.321633,5.105578,"Герой","Я пам’ятаю цей звук. Усе починається знову.",1,"fear"],"doorvoice":[129.687211,3.008435,"За дверима","Не відчиняйте. Не зараз.",0,"door"],"doorvoice2":[132.955646,2.128934,"За дверима","Ви мене впізнаєте?",2,"door"],"monster_faceless":[135.34458,3.098186,"Безлика постать","Ти… мене пам’ятаєш?",0,"whisper"],"monster_stair":[138.702766,3.204444,"Голос зі сходів","Не озирайся. Сходи вже тут.",2,"presence"],"monster_crawler":[142.167211,3.308345,"Голос біля підлоги","Тихіше. Я тебе чую.",2,"whisper"],"monster_doorman":[145.735556,2.145215,"Дворецький","Ваші двері наступні.",2,"door"],"monster_mimic":[148.140771,2.753016,"Знайомий голос","Я вже вдома. Це я!",1,"fear"],"monster_chalk":[151.153787,3.439002,"Постать із крейдою","Один. Два. Тринадцять.",0,"presence"],"monster_elevator":[154.852789,3.498503,"Пасажир ліфта","Залишайтеся. Ліфт не поїде без вас.",2,"lift"],"monster_reflection":[158.611293,2.552426,"Відображення","Не я. Це ти.",1,"presence"]});
const W=window;
const src=new URL('floor13-voice-uk-v13.mp3',document.currentScript?.src||document.baseURI).href;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const now=()=>performance.now();
const ranks={intro:3,intro2:3,reference:3,lift:2,wrongfloor:4,enter:1,inspect:0,clue:3,decision:0,correct:3,wrong:4,low:4,neighbor:3,neighbor2:3,neighbor3:3,child:3,child2:3,radio:3,radio2:3,whisper:2,whisper2:2,doorvoice:3,ending_escape:5,ending_trapped:5,ending_secret:5,ending_loop:5};
const monsters={faceless:['Порожнє дерев’яне постукування','monster-faceless'],stair:['Шурхіт кроків і повільний подих','monster-stair'],crawler:['Скрегіт по підлозі','monster-crawler'],doorman:['Глухий стукіт і скрип дверей','monster-doorman'],mimic:['Шурхіт тканини й потріскування','monster-mimic'],chalk:['Суха крейда шкрябає поверхню','monster-chalk'],elevator:['Тихий дзвін і гул кабіни','monster-elevator'],reflection:['Дзвін скла','monster-reflection']};
const repeated={inspect:12000,decision:6000,enter:5000,lift:1100,neighbor:10000,child:10000,radio:10000,whisper:9000,clue:2000,low:18000};
const alternatives={neighbor:['neighbor','neighbor2','neighbor3','neighbor4'],child:['child','child2','child3'],radio:['radio','radio2','radio3'],whisper:['whisper','whisper2','whisper3','whisper4'],inspect:['inspect','inspect2','inspect3'],clue:['clue','clue2'],low:['low','low2'],correct:['correct','correct2'],wrong:['wrong','wrong2'],doorvoice:['doorvoice','doorvoice2']};
let ctx=null,master=null,voiceBus=null,fxBus=null,noiseBuffer=null,loaded=null,decoded=null,enabled=true,voiceEnabled=true,subEnabled=true,unlocked=false,volume=.72;
let ambientNodes=[],activeFx=new Set(),voice=null,pending=null,serial=0,sceneKey=null,sceneAt=-Infinity,nextAnomaly=Infinity,nextEntity=Infinity,nextDrip=Infinity,nextFoot=0,lastPos=null,lastFoot=-Infinity,lastVoice=-Infinity,captionSerial=0;
let last=Object.create(null),choice=Object.create(null),monsterLast=Object.create(null),monsterVoiced=Object.create(null);
function dispatch(text,durationMs,speaker){
 if(!subEnabled)return;
 try{W.dispatchEvent(new CustomEvent('floor13subtitle',{detail:{text,durationMs,speaker}}))}catch(_){}
}
function clearSubtitle(){
 if(!subEnabled)return;
 try{W.dispatchEvent(new CustomEvent('floor13subtitle',{detail:{text:'',durationMs:0,speaker:''}}))}catch(_){}
}
function preload(){
 if(!loaded)loaded=fetch(src,{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('Voice assets unavailable');return r.arrayBuffer()}).catch(()=>{loaded=null;return null});
 return loaded;
}
function decode(){
 if(!ctx)return Promise.resolve(null);
 if(!decoded)decoded=preload().then(data=>{if(!data)throw Error('Voice not loaded');return new Promise((resolve,reject)=>ctx.decodeAudioData(data.slice(0),resolve,reject))}).catch(()=>{decoded=null;return null});
 return decoded;
}
function ramp(param,value,time=.045){try{const t=ctx.currentTime;param.cancelScheduledValues(t);param.setTargetAtTime(value,t,time)}catch(_){try{param.value=value}catch(__){}}}
function unlock(shared){
 try{
  if(!ctx){
   const C=W.AudioContext||W.webkitAudioContext;
   ctx=shared?.createGain?shared:C?new C():null;
   if(!ctx)return false;
   master=ctx.createGain();master.gain.value=enabled?volume*.55:0;
   fxBus=ctx.createGain();fxBus.gain.value=.72;voiceBus=ctx.createGain();voiceBus.gain.value=voiceEnabled?.96:0;
   fxBus.connect(master);voiceBus.connect(master);
   if(ctx.createDynamicsCompressor){const comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.knee.value=14;comp.ratio.value=5;comp.attack.value=.012;comp.release.value=.28;master.connect(comp);comp.connect(ctx.destination)}
   else master.connect(ctx.destination);
   noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
   const a=noiseBuffer.getChannelData(0);
   let s=0;
   for(let i=0;i<a.length;i++){s=.2*(Math.random()*2-1)+.8*s;a[i]=s}
  }
  unlocked=true;
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
  decode();return true;
 }catch(_){return false}
}
const available=()=>unlocked&&!!ctx;
function setMuted(mute){enabled=!mute;if(master)ramp(master.gain,enabled?volume*.55:0);return !enabled}
function setVoiceEnabled(on){voiceEnabled=!!on;if(voiceBus)ramp(voiceBus.gain,voiceEnabled?.96:0);if(!voiceEnabled)stopVoice(false);return voiceEnabled}
function setSubtitlesEnabled(on){if(subEnabled&&!on)clearSubtitle();subEnabled=!!on;return subEnabled}
function setVolume(v){volume=clamp(Number(v)||0,0,1);if(master)ramp(master.gain,enabled?volume*.55:0);return volume}
function disconnect(node){try{node.disconnect()}catch(_){}}
function panNode(side=0,bus=fxBus){let p;try{p=ctx.createStereoPanner?.();if(p){p.pan.value=clamp(side,-1,1);p.connect(bus);return p}}catch(_){}return bus}
function stopVoice(clear=true){serial++;pending=null;const v=voice;voice=null;if(v){try{v.source.stop()}catch(_){};v.nodes.forEach(disconnect)}if(clear)clearSubtitle()}
function chooseVoice(name){const opts=alternatives[name];if(!opts)return name;const i=(choice[name]??-1)+1;choice[name]=i%opts.length;return opts[choice[name]]}
function say(name,opts={}){
 if(!available())return false;
 const time=now(),rank=name.startsWith('monster_')?4:ranks[name]??1,cd=name.startsWith('monster_')?13000:repeated[name]??1000;
 if(time-(last[name]??-Infinity)<cd)return false;
 if(voice||pending){if(rank<=Math.max(voice?.rank??-1,pending?.rank??-1)&&rank<5)return false;stopVoice(false)}
 else if(rank<2&&time-lastVoice<4800)return false;
 const key=chooseVoice(name),cue=cues[key];if(!cue)return false;
 const [offset,duration,speaker,text]=cue,token=++serial;
 last[name]=lastVoice=time;
 // Captions are independent of the audio toggle, including anomalous sound cues.
 dispatch(opts.direction?'['+opts.direction+'] '+text:text,Math.ceil(duration*1000+200),speaker);
 if(!voiceEnabled)return true;
 pending={rank};
 decode().then(buffer=>{
  if(token!==serial)return;
  pending=null;
  if(!buffer||!voiceEnabled||ctx.state!=='running')return;
  const length=Math.min(duration,buffer.duration-offset);
  if(length<=0)return;
  try{
   const source=ctx.createBufferSource(),gain=ctx.createGain(),nodes=[source,gain];
   source.buffer=buffer;gain.gain.value=clamp(opts.volume??.96,.15,1);
   source.connect(gain);let tail=gain;
   // Room reflections, intercom and radio treatments are already baked into the master bank.
   const p=panNode(opts.side??0,voiceBus);tail.connect(p);if(p!==voiceBus)nodes.push(p);
   voice={source,nodes,rank};source.onended=()=>{if(voice?.source===source)voice=null;nodes.forEach(disconnect)};
   source.start(0,offset,length);
  }catch(_){voice=null}
 });
 return true;
}
function effectStart(source,nodes,t,duration){if(activeFx.size>=28){nodes.forEach(disconnect);return}
 const entry={source,nodes};activeFx.add(entry);source.onended=()=>{activeFx.delete(entry);nodes.forEach(disconnect)};
 try{source.start(t);source.stop(t+duration+.02)}catch(_){activeFx.delete(entry);nodes.forEach(disconnect)}
}
function osc(freq,end,dur,amp=0.05,side=0,delay=0,type='sine'){
 if(!available()||ctx.state!=='running')return;
 try{
  const t=ctx.currentTime+delay+.006,s=ctx.createOscillator(),g=ctx.createGain(),p=panNode(side);
  s.type=type;s.frequency.setValueAtTime(freq,t);if(end!==freq)s.frequency.exponentialRampToValueAtTime(Math.max(1,end),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+Math.min(.035,dur*.25));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(g);g.connect(p);effectStart(s,p===fxBus?[s,g]:[s,g,p],t,dur);
 }catch(_){}
}
function noise(hz,dur,amp=.13,side=0,delay=0,type='lowpass'){
 if(!available()||ctx.state!=='running')return;
 try{
  const t=ctx.currentTime+delay+.006,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),p=panNode(side);
  s.buffer=noiseBuffer;s.loop=true;f.type=type;f.frequency.value=hz;f.Q.value=.7;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+Math.min(.026,dur*.22));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(p);effectStart(s,p===fxBus?[s,f,g]:[s,f,g,p],t,dur);
 }catch(_){}
}
function sound(name,opts={}){
 if(!available()||!enabled)return;
 const p=clamp(Number(opts.side)||0,-1,1),v=clamp(Number.isFinite(opts.volume)?opts.volume:1,0,1),a=(n)=>n*v;
 switch(name){
 case 'monster-faceless':noise(690,.075,a(.14),p,0,'bandpass');osc(143,87,.11,a(.085),p);noise(570,.10,a(.15),p,.43,'bandpass');osc(111,72,.12,a(.064),p,.44);break;
 case 'monster-stair':noise(710,.92,a(.075),p,0,'bandpass');noise(310,.15,a(.085),p,.98);osc(54,41,.17,a(.063),p,1.01);noise(780,.74,a(.06),p,1.22,'bandpass');break;
 case 'monster-crawler':noise(1660,.58,a(.085),p,0,'bandpass');noise(600,.57,a(.08),p,.48,'bandpass');osc(92,63,.55,a(.045),p,.20,'triangle');break;
 case 'monster-doorman':for(let i=0;i<3;i++){noise(510,.10,a(.095),p,i*.17);osc(117,67,.12,a(.065),p,i*.17)}noise(990,.73,a(.06),p,.59,'bandpass');break;
 case 'monster-mimic':noise(900,.52,a(.052),p,0,'bandpass');noise(2380,.095,a(.065),p,.26,'bandpass');noise(2000,.17,a(.06),p,.53,'bandpass');osc(174,165,.85,a(.025),p,.04,'triangle');break;
 case 'monster-chalk':for(let i=0;i<3;i++){noise(2360,.19,a(.056),p,i*.25,'highpass');osc(460,510,.16,a(.019),p,i*.25,'triangle')}break;
 case 'monster-elevator':osc(493,486,.57,a(.055),p);osc(742,715,.84,a(.037),p,.1);noise(280,1.28,a(.073),p,.18);break;
 case 'monster-reflection':osc(893,851,.72,a(.034),p);osc(1341,1290,.89,a(.023),p,.09);osc(1806,1780,1.3,a(.014),p,.19);noise(2400,.12,a(.024),p,.14,'bandpass');break;
 case 'monster-impact':osc(75,46,.35,a(.064),p);noise(330,.24,a(.095),p);break;
 case 'chime':osc(419,410,.78,a(.07),p,0,'triangle');osc(633,619,.95,a(.045),p,.20);osc(827,785,1.16,a(.025),p,.22);break;
 case 'hum':osc(48,43,1.85,a(.045),p);osc(49,52,1.65,a(.038),p,0,'triangle');noise(120,1.6,a(.065),p,.05);break;
 case 'wind':noise(330,1.45,a(.11),p,0,'lowpass');noise(845,1.15,a(.07),p,.48,'bandpass');break;
 case 'bell':case 'lift':case 'wrongfloor':osc(540,535,.52,a(.11),p);osc(812,796,.65,a(.05),p,.04);noise(380,.73,a(.11),p,.13);break;
 case 'doors':case 'door':noise(430,1.15,a(.17),p);osc(78,46,.85,a(.065),p,.15);break;
 case 'footstep':if(now()-lastFoot<210)break;lastFoot=now();noise(250,.15,a(.12),p);osc(68,43,.13,a(.055),p);noise(900,.075,a(.045),p,.11);break;
 case 'steps':case 'footsteps':for(let i=0;i<4;i++){noise(300,.18,a(.16),p,i*.36);osc(54,37,.14,a(.045),p,i*.36)}break;
 case 'knock':for(let i=0;i<3;i++){noise(570,.145,a(.22),p,i*.22);osc(132,82,.12,a(.10),p,i*.22)}break;
 case 'creak':case 'scrape':noise(1300,.91,a(.10),p);osc(97,178,.64,a(.035),p,.04,'triangle');break;
 case 'breath':noise(920,1.1,a(.11),p,0,'bandpass');noise(780,.65,a(.105),p,1.15,'bandpass');break;
 case 'radio':case 'static':noise(2200,1.25,a(.15),p,0,'bandpass');noise(380,.32,a(.055),p,.24);break;
 case 'water':case 'drip':osc(340,110,.29,a(.055),p);noise(1700,.08,a(.08),p,.30);osc(275,115,.27,a(.04),p,.77);break;
 case 'reverse':osc(330,128,.85,a(.08),p,0,'triangle');osc(389,124,1.02,a(.06),p,.12);break;
 case 'clock':for(let i=0;i<4;i++)osc(1110,720,.065,a(.048),p,i*.38,'triangle');break;
 case 'decision':case 'inspect':osc(710,640,.12,a(.062),p);break;
 case 'correct':osc(390,390,.18,a(.058),p);osc(550,550,.32,a(.07),p,.16);break;
 case 'wrong':osc(185,125,.34,a(.10),p);osc(134,75,.56,a(.08),p,.14,'triangle');break;
 case 'clue':osc(490,525,.3,a(.07),p);osc(680,720,.5,a(.043),p,.13);break;
 case 'low':osc(56,49,1.3,a(.075),p);break;
 case 'anomaly':osc(114,71,1.1,a(.065),p);noise(210,.85,a(.13),p,.12);break;
 case 'ending_escape':osc(220,220,1.6,a(.05));osc(328,328,1.8,a(.045),0,.4);break;
 case 'ending_trapped':case 'ending_loop':osc(68,51,2.2,a(.09));osc(72,61,1.8,a(.045),0,.2);break;
 case 'ending_secret':osc(160,171,1.7,a(.055));osc(239,238,1.7,a(.035),0,.45);break;
 }
}
function monsterEvent(name,opts={}){
 const raw=String(opts.id||opts.monsterId||opts.monster?.id||'').toLowerCase();
 const id=Object.keys(monsters).find(k=>raw===k||raw.endsWith('-'+k)||raw.endsWith('_'+k)||raw.endsWith(k));if(!id)return false;
 const time=now(),eventKey=name+':'+id,cd=name==='monster_spawn'?2500:name==='monster_warning'?3000:1600;
 if(time-(monsterLast[eventKey]??-Infinity)<cd)return false;monsterLast[eventKey]=time;
 const p=opts.player?sideFor(opts.player,Number.isFinite(opts.x)?opts.x:opts.monster?.x??0,Number.isFinite(opts.z)?opts.z:opts.monster?.z??7.4):{side:parseSide(opts.side),forward:0,volume:.72};
 const where=relativeLabel(p.side,p.forward),vol=p.volume*(name==='monster_spawn'?.72:name==='monster_warning'?.90:name==='monster_hit'?.70:.40);
 const fxOpts={side:p.side,volume:vol},spec=monsters[id];
 sound(spec[1],fxOpts);
 if(name==='monster_hit'){
  sound('monster-impact',fxOpts);dispatch('[Різкий звук '+where+']',1550,'Звук');return true;
 }
 if(name==='monster_retreat'){if(!voice&&!pending)dispatch('[Звук поступово стихає '+where+']',1400,'Звук');return true}
 // A creature speaks at most once per encounter. Spawn/warning share cooldown;
 // if a more important line is already sounding, this distinctive cue is still heard.
 const shouldSpeak=time-(monsterVoiced[id]??-Infinity)>14500;
 const spoken=shouldSpeak&&say('monster_'+id,{side:p.side,volume:Math.min(.84,p.volume),direction:where});
 if(spoken)monsterVoiced[id]=time;
 else if(!voice&&!pending||name==='monster_warning')dispatch('['+spec[0]+' '+where+']',1850,'Звук');
 return true;
}
function play(name,opts={}){
 if(typeof name==='object'&&name){opts=name;name=name.name||name.kind}
 if(!available()||typeof name!=='string')return false;
 if(/^monster_(spawn|warning|hit|retreat)$/.test(name))return monsterEvent(name,opts);
 if(name==='start')name='intro';
 if(name==='intro2')name='intro2';
 if(name==='pause'){stop();return true}
 if(name==='lift')sound('doors',opts);
 sound(name,opts);
 if(Object.prototype.hasOwnProperty.call(cues,name))return say(name,opts);
 return true;
}
function clearAmbient(){for(const e of ambientNodes){try{e.source.stop()}catch(_){};e.nodes.forEach(disconnect)}ambientNodes=[]}
function continuousOsc(freq,amp,type='sine',side=0){
 try{
 const s=ctx.createOscillator(),g=ctx.createGain(),p=panNode(side);s.type=type;s.frequency.value=freq;g.gain.value=.0001;s.connect(g);g.connect(p);s.start();ramp(g.gain,amp,.8);ambientNodes.push({source:s,nodes:p===fxBus?[s,g]:[s,g,p],gain:g,amp})
 }catch(_){}
}
function continuousNoise(hz,amp,side=0,type='lowpass'){
 try{
 const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),p=panNode(side);s.buffer=noiseBuffer;s.loop=true;f.type=type;f.frequency.value=hz;f.Q.value=.55;g.gain.value=.0001;s.connect(f);f.connect(g);g.connect(p);s.start();ramp(g.gain,amp,.85);ambientNodes.push({source:s,nodes:p===fxBus?[s,g,f]:[s,g,f,p],gain:g,amp})
 }catch(_){}
}
function ensureAmbient(){if(!available()||ctx.state!=='running'||ambientNodes.length)return;continuousOsc(51.3,.024,'sine',-.24);continuousOsc(52.1,.022,'sine',.24);continuousOsc(104.6,.007,'triangle',-.35);continuousNoise(190,.042,0);continuousNoise(935,.013,.24,'bandpass')}
function sideFor(player,x,z){let dx=x-(player?.x??0),dz=z-(player?.z??1),yaw=player?.yaw||0,d=Math.max(.7,Math.hypot(dx,dz));return {side:clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/d,-1,1),forward:(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d,volume:clamp(1.16/(1+d*.115),.3,1)}}
function relativeLabel(p,forward=0){return p<-.28?'ліворуч':p>.28?'праворуч':forward<-.4?'позаду':forward>.4?'попереду':'поруч'}
function parseSide(value){if(value==='left')return -1;if(value==='right')return 1;const n=Number(value);return Number.isFinite(n)?clamp(n,-1,1):0}
function sceneSound(scene,player){
 const info=scene?.sound;if(!info?.kind)return;
 const kind=String(info.kind).toLowerCase(),id=String(scene.anomaly?.id||''),side=parseSide(info.side);
 let x=Number.isFinite(info.x)?info.x:side*2.15,z=Number.isFinite(info.z)?info.z:7.6;
 if(id.includes('lift'))z=.45;else if(id.includes('wind')||id.includes('pipe'))z=10.7;else if(id==='breath-mirror')z=9.8;else if(id==='knock-door')z=5.7;else if(id.includes('clock'))z=6.4;
 if(id==='radio-corridor')x=Math.sin(now()*.0012)>0?1.85:-1.85;
 const pos=sideFor(player,x,z);
 const where=relativeLabel(pos.side,pos.forward),options={side:pos.side,volume:pos.volume,direction:where};
 let tag,descr;
 if(/whisper|voice|говор|шеп|слів|murmur|talk|cry|laugh/.test(kind)){
  if(/child|cry|smal/.test(kind))say('child',options);
  else if(/door|neighbor/.test(kind))say('doorvoice',options);
  else say('whisper',options);
  return;
 }else if(/radio|static|noise|телефон|broadcast|signal|phone/.test(kind)){sound('static',options);say('radio',options);return}
 else if(/knock|tap|pound|стук|удар|тук/.test(kind)){tag='knock';descr='Три глухі удари'}
 else if(/step|walk|running|крок|ход|біг/.test(kind)){tag='steps';descr='Чужі кроки'}
 else if(/breath|близ|дих|sigh/.test(kind)){tag='breath';descr='Чуже дихання'}
 else if(/scrape|creak|scratch|door|скрип|дряп/.test(kind)){tag='creak';descr='Протяжний скрегіт'}
 else if(/hum|buzz|гул|дзиж/.test(kind)){tag='hum';descr='Низький електричний гул'}
 else if(/chime|дзвінок/.test(kind)){tag='chime';descr='Металевий дзвін'}
 else if(/wind|вітер/.test(kind)){tag='wind';descr='Чутно порив вітру'}
 else if(/clock|tick|годин/.test(kind)){tag='clock';descr='Нерівномірне цокання'}
 else if(/bell|lift|elevator|дзвін/.test(kind)){tag='bell';descr='Сигнал ліфта'}
 else if(/water|drip|вод|кап/.test(kind)){tag='water';descr='Краплі води'}
 else if(/reverse|backward|навпак|rewind/.test(kind)){tag='reverse';descr='Звук із незвичним затуханням'}
 else {tag='anomaly';descr='Незрозумілий гул'}
 sound(tag,options);
 if(!voice&&!pending)dispatch('['+descr+' '+where+']',1750,'Звук');
}
function ambient(scene,player,opts={}){
 if(!available()||!scene||!player)return;
 ensureAmbient();
 const t=now(),id=[scene.display,scene.floor,scene.anomaly?.id,scene.sound?.kind,scene.sound?.side,scene.entity?.kind].join('|');
 if(id!==sceneKey){sceneKey=id;sceneAt=t;monsterVoiced=Object.create(null);nextAnomaly=t+1250;nextEntity=t+2700;nextDrip=t+19000;lastPos=null;nextFoot=t+350}
 // Walking is explicit from engine; fallback movement detection does not double-trigger.
 const dist=lastPos?Math.hypot(player.x-lastPos.x,player.z-lastPos.z):0;lastPos={x:player.x,z:player.z};
 if(opts.walking||dist>.012){if(t>=nextFoot&&t-lastFoot>=230){sound('footstep',{volume:.65});nextFoot=t+410}}
 else nextFoot=Math.min(nextFoot,t+220);
 if(scene.sound?.kind&&t>=nextAnomaly){sceneSound(scene,player);nextAnomaly=t+4800+(Math.abs(Math.sin(t*.00071))*1800)}
 if(t>=nextEntity&&scene.entity&&scene.entity.kind!=='none'&&/neighbor|child|figure|shadow/.test(scene.entity.kind)){
   const e=scene.entity,d=Math.hypot((e.x??0)-player.x,(e.z??8)-player.z);
   if(d<7.2&&!scene.sound?.kind){const p=sideFor(player,e.x??0,e.z??8);p.direction=relativeLabel(p.side,p.forward);if(/neighbor/.test(e.kind))say('neighbor',p);else if(/child/.test(e.kind))say('child',p);else say('whisper',p)}
   nextEntity=t+12500;
 }
 // Every normal hall may have a very soft distant pipe/house resonance; not a clue.
 if(t>=nextDrip){noise(160,.65,.034,0);nextDrip=t+17000}
}
function stop(){
 stopVoice();clearAmbient();for(const e of activeFx){try{e.source.stop()}catch(_){};e.nodes.forEach(disconnect)}activeFx.clear();sceneKey=null;lastPos=null;
}
W.FLOOR13_AUDIO=Object.freeze({unlock,play,setMuted,setVoiceEnabled,setVolume,setSubtitlesEnabled,ambient,stop,caption:key=>cues[key]?.[3]||'',sideFor});
})();
