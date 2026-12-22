/* FLOOR 13 / ПОВЕРХ 13 — restrained procedural spatial sound and 26
 * pre-rendered Ukrainian TTS cues. Lada, Mykyta and Tetiana (Piper, uk_UA).
 * Public dataset CC0: https://huggingface.co/rhasspy/piper-voices/tree/main/uk/uk_UA/ukrainian_tts/medium
 * All runtime audio is local and unlocked only on a gesture; no microphone.
 */
(()=>{
'use strict';
const cues=Object.freeze({"intro":[0.0,4.129887,"Герой","Майже вдома. Сьомий поверх, і нарешті тиша.",1],"intro2":[4.389887,4.10254,"Герой","Я точно натискав сьомий. Звідки тут тринадцять?",1],"lift":[8.752426,2.533016,"Ліфт","Ліфт прибув. Будь ласка, виходьте.",0],"enter":[11.545442,3.529388,"Герой","Тут щось не так. Треба оглянутися.",1],"reference":[15.33483,4.445125,"Герой","Запам’ятати кожну дрібницю. Це може врятувати.",1],"inspect":[20.039955,2.707256,"Герой","Треба придивитися уважніше.",1],"clue":[23.007211,3.310476,"Герой","Це не випадковість. Треба запам’ятати.",1],"decision":[26.577687,1.745714,"Ліфт","Оберіть напрямок руху.",0],"correct":[28.583401,1.374195,"Ліфт","Рух дозволено.",0],"wrong":[30.217596,2.697732,"Ліфт","Помилка маршруту. Поверх повторюється.",0],"low":[33.175329,3.011202,"Герой","Я вже не певен, що прокинувся.",1],"neighbor":[36.446531,3.150113,"Сусідка","Ви чого тут стоїте? Додому йдіть.",2],"neighbor2":[39.856644,3.022812,"Сусідка","Ви ж уже приходили. Я пам’ятаю.",2],"neighbor3":[43.139456,2.292154,"Сусідка","Не дивіться на двері навпроти.",2],"child":[45.69161,1.362585,"Тихий голос","Ви мене бачите?",0],"child2":[47.314195,1.745714,"Тихий голос","Мені теж треба додому.",0],"radio":[49.319909,4.177234,"Радіо","Не виходьте з ліфта, якщо чуєте цей голос.",1],"radio2":[53.757143,3.405941,"Радіо","Світло вимкнеться. Не йдіть за звуком.",1],"whisper":[57.423084,1.463447,"Шепіт","Не обертайся.",2],"whisper2":[59.146531,1.536735,"Шепіт","Це не твій поверх.",2],"wrongfloor":[60.943265,3.046032,"Ліфт","Тринадцятий поверх. Повторюю: тринадцятий.",0],"ending_escape":[64.249297,3.356689,"Герой","Я вдома. Нарешті... чи ні?",1],"ending_trapped":[67.865986,3.85873,"Ліфт","Подорож триває. Будь ласка, залишайтеся у кабіні.",0],"ending_secret":[71.984717,3.638141,"Невідомий голос","Тепер ви знаєте. Але не всі двері варто відчиняти.",2],"ending_loop":[75.882857,4.265079,"Герой","Я пам’ятаю цей звук. Усе починається знову.",1],"doorvoice":[80.407937,2.43093,"За дверима","Не відчиняйте. Не зараз.",2]});
const W=window;
const src=new URL('floor13-voice-uk.mp3',document.currentScript?.src||document.baseURI).href;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const now=()=>performance.now();
const ranks={intro:3,intro2:3,reference:3,lift:2,wrongfloor:4,enter:1,inspect:0,clue:3,decision:0,correct:3,wrong:4,low:4,neighbor:3,neighbor2:3,neighbor3:3,child:3,child2:3,radio:3,radio2:3,whisper:2,whisper2:2,doorvoice:3,ending_escape:5,ending_trapped:5,ending_secret:5,ending_loop:5};
const repeated={inspect:12000,decision:6000,enter:5000,lift:1100,neighbor:10000,child:10000,radio:10000,whisper:9000,clue:2000,low:18000};
const alternatives={neighbor:['neighbor','neighbor2','neighbor3'],child:['child','child2'],radio:['radio','radio2'],whisper:['whisper','whisper2']};
let ctx=null,master=null,voiceBus=null,fxBus=null,noiseBuffer=null,loaded=null,decoded=null,enabled=true,voiceEnabled=true,subEnabled=true,unlocked=false,volume=.72;
let ambientNodes=[],activeFx=new Set(),voice=null,pending=null,serial=0,sceneKey=null,sceneAt=-Infinity,nextAnomaly=Infinity,nextEntity=Infinity,nextDrip=Infinity,nextFoot=0,lastPos=null,lastFoot=-Infinity,lastVoice=-Infinity,captionSerial=0;
let last=Object.create(null),choice=Object.create(null);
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
   fxBus=ctx.createGain();fxBus.gain.value=.72;voiceBus=ctx.createGain();voiceBus.gain.value=voiceEnabled?.85:0;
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
function setVoiceEnabled(on){voiceEnabled=!!on;if(voiceBus)ramp(voiceBus.gain,voiceEnabled?.85:0);if(!voiceEnabled)stopVoice(false);return voiceEnabled}
function setSubtitlesEnabled(on){if(subEnabled&&!on)clearSubtitle();subEnabled=!!on;return subEnabled}
function setVolume(v){volume=clamp(Number(v)||0,0,1);if(master)ramp(master.gain,enabled?volume*.55:0);return volume}
function disconnect(node){try{node.disconnect()}catch(_){}}
function panNode(side=0,bus=fxBus){let p;try{p=ctx.createStereoPanner?.();if(p){p.pan.value=clamp(side,-1,1);p.connect(bus);return p}}catch(_){}return bus}
function stopVoice(clear=true){serial++;pending=null;const v=voice;voice=null;if(v){try{v.source.stop()}catch(_){};v.nodes.forEach(disconnect)}if(clear)clearSubtitle()}
function chooseVoice(name){const opts=alternatives[name];if(!opts)return name;const i=(choice[name]??-1)+1;choice[name]=i%opts.length;return opts[choice[name]]}
function say(name,opts={}){
 if(!available())return false;
 const time=now(),rank=ranks[name]??1,cd=repeated[name]??1000;
 if(time-(last[name]??-Infinity)<cd)return false;
 if(voice||pending){if(rank<=Math.max(voice?.rank??-1,pending?.rank??-1)&&rank<5)return false;stopVoice(false)}
 else if(rank<2&&time-lastVoice<4800)return false;
 const key=chooseVoice(name),cue=cues[key];if(!cue)return false;
 const [offset,duration,speaker,text]=cue,token=++serial;
 last[name]=lastVoice=time;
 // Captions are independent of the audio toggle, including anomalous sound cues.
 dispatch(text,Math.ceil(duration*1000+200),speaker);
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
   source.buffer=buffer;gain.gain.value=clamp(opts.volume??.88,.15,1);
   source.connect(gain);let tail=gain;
   if(/^radio|^doorvoice|^whisper/.test(key)&&ctx.createBiquadFilter){const filt=ctx.createBiquadFilter();filt.type=key.startsWith('radio')?'bandpass':'lowpass';filt.frequency.value=key.startsWith('radio')?1250:2100;filt.Q.value=.8;tail.connect(filt);tail=filt;nodes.push(filt)}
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
function play(name,opts={}){
 if(typeof name==='object'&&name){opts=name;name=name.name||name.kind}
 if(!available()||typeof name!=='string')return false;
 if(name==='start')name='intro';
 if(name==='intro2')name='intro2';
 if(name==='pause'){stop();return true}
 if(name==='lift')sound('doors',opts);
 sound(name,opts);
 if(Object.prototype.hasOwnProperty.call(cues,name))return say(name,opts);
 return true;
}
function clearAmbient(){for(const e of ambientNodes){try{e.source.stop()}catch(_){};e.nodes.forEach(disconnect)}ambientNodes=[]}
function continuousOsc(freq,amp,type='sine'){
 try{
 const s=ctx.createOscillator(),g=ctx.createGain();s.type=type;s.frequency.value=freq;g.gain.value=.0001;s.connect(g);g.connect(fxBus);s.start();ramp(g.gain,amp,.8);ambientNodes.push({source:s,nodes:[s,g],gain:g})
 }catch(_){}
}
function continuousNoise(){
 try{
 const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=noiseBuffer;s.loop=true;f.type='lowpass';f.frequency.value=190;g.gain.value=.0001;s.connect(f);f.connect(g);g.connect(fxBus);s.start();ramp(g.gain,.055,.85);ambientNodes.push({source:s,nodes:[s,g,f],gain:g})
 }catch(_){}
}
function ensureAmbient(){if(!available()||ctx.state!=='running'||ambientNodes.length)return;continuousOsc(52.5,.032);continuousOsc(104.6,.009,'triangle');continuousOsc(132.8,.004,'triangle');continuousNoise()}
function sideFor(player,x,z){let dx=x-(player?.x??0),dz=z-(player?.z??1),yaw=player?.yaw||0,d=Math.max(.7,Math.hypot(dx,dz));return {side:clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/d,-1,1),volume:clamp(1.16/(1+d*.115),.3,1)}}
function relativeLabel(p){return p<-.28?'ліворуч':p>.28?'праворуч':'поруч'}
function parseSide(value){if(value==='left')return -1;if(value==='right')return 1;const n=Number(value);return Number.isFinite(n)?clamp(n,-1,1):0}
function sceneSound(scene,player){
 const info=scene?.sound;if(!info?.kind)return;
 const kind=String(info.kind).toLowerCase(),side=parseSide(info.side);
 const pos=sideFor(player,Number.isFinite(info.x)?info.x:side*2.15,Number.isFinite(info.z)?info.z:7.6);
 const where=relativeLabel(pos.side),options={side:pos.side,volume:pos.volume};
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
 if(id!==sceneKey){sceneKey=id;sceneAt=t;nextAnomaly=t+1250;nextEntity=t+2700;nextDrip=t+19000;lastPos=null;nextFoot=t+350}
 // Walking is explicit from engine; fallback movement detection does not double-trigger.
 const dist=lastPos?Math.hypot(player.x-lastPos.x,player.z-lastPos.z):0;lastPos={x:player.x,z:player.z};
 if(opts.walking||dist>.012){if(t>=nextFoot&&t-lastFoot>=230){sound('footstep',{volume:.65});nextFoot=t+410}}
 else nextFoot=Math.min(nextFoot,t+220);
 if(scene.sound?.kind&&t>=nextAnomaly){sceneSound(scene,player);nextAnomaly=t+4800+(Math.abs(Math.sin(t*.00071))*1800)}
 if(t>=nextEntity&&scene.entity&&scene.entity.kind!=='none'&&/neighbor|child|figure|shadow/.test(scene.entity.kind)){
   const e=scene.entity,d=Math.hypot((e.x??0)-player.x,(e.z??8)-player.z);
   if(d<7.2&&!scene.sound?.kind){const p=sideFor(player,e.x??0,e.z??8);if(/neighbor/.test(e.kind))say('neighbor',p);else if(/child/.test(e.kind))say('child',p);else say('whisper',p)}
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
