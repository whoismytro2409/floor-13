/* ПОВЕРХ 13 — canonical ordinary floor and authored anomaly catalogue.
 * Geometry/props on a normal floor never vary except for natural floor numbering.
 * All catalogue mutations are local; no network dependencies or dynamic code. */
(()=>{
'use strict';
const cat={doors:'Двері й геометрія',objects:'Речі та сліди',space:'Матеріали й освітлення',text:'Написи й час',mirror:'Дзеркало та вікно',lift:'Ліфт',entity:'Присутність',sound:'Звукові передвісники'};
const anomalies=[],byId=new Map();
const A=(id,title,category,severity,description,apply)=>{
 if(byId.has(id))throw new Error('duplicate anomaly '+id);
 const a=Object.freeze({id,title,category,severity,description,apply});
 anomalies.push(a);byId.set(id,a);
};
const prop=(id,kind,x,z,extra={})=>({id,kind,x,z,...extra});
const door=(id,side,z,label,color='#715f4e',extra={})=>({id,side,z,label,color,open:false,missing:false,wrongSide:false,height:2.05,width:.90,handleSide:side==='left'?'right':'left',eye:true,rotation:0,...extra});
function baseline(floor=7,seed=0){
 const f=Number.isFinite(Number(floor))?Math.trunc(Number(floor)):7;
 const label=n=>String(f*10+n);
 return {
 floor:f,display:String(f),
 doors:[door('l1','left',3.25,label(1),'#715f4e'),door('r1','right',3.25,label(2),'#5e4b3b'),door('l2','left',6.55,label(3),'#8c6c4c'),door('r2','right',6.55,label(4),'#4f5250'),door('l3','left',9.75,label(5),'#6a493a'),door('r3','right',9.75,label(6),'#48494a')],
 props:[
 prop('bench','bench',-1.90,1.95,{color:'#655448'}),
 prop('plant','plant',1.95,2.25,{color:'#52644c'}),
 prop('mat','mat',-1.73,4.20,{color:'#5c6a63'}),
 prop('shoes','shoes',1.83,5.05,{color:'#3c4245'}),
 prop('frame','frame',-2.12,8.10,{y:1.55,color:'#695b4b',label:'План поверху'}),
 prop('bin','bin',1.95,8.30,{color:'#727e7b'}),
 prop('pipe','pipe',-2.08,10.75,{color:'#737e77'}),
 prop('sign','sign',1.95,10.70,{y:1.82,color:'#e0dfc9',label:'ВИХІД'}),
 prop('lamp','lamp',0,4.80,{y:2.57,color:'#d9d4b2'}),
 prop('parcel','parcel',1.87,10.65,{color:'#a58b68'})
 ],
 light:{color:'#e2d5b1',intensity:.86,flicker:0},
 wall:{color:'#d2d0bd',stripe:'#557460',damp:false},
 ceiling:{color:'#d0d1c3',height:2.65},
 floorStyle:{color:'#858782',pattern:'terrazzo'},
 window:{view:'city',color:'#788b9b',caption:''},
 mirror:{mode:'normal',label:''},
 clock:{time:'23:41',reverse:false},
 poster:{title:'БУДИНКОВИЙ КОМІТЕТ',body:'Не залишайте речі на сходах',color:'#ded8ba'},
 elevator:{number:String(f),buttons:'1 2 3 4 5 6 7 8 9',open:false,passenger:false,color:'#777d71'},
 entity:{kind:'none',x:0,z:10.8},
 tags:[]
 };
}
const D=(s,id,p)=>Object.assign(s.doors.find(d=>d.id===id),p);
const P=(s,id,p)=>Object.assign(s.props.find(o=>o.id===id),p);
const hide=(s,id)=>P(s,id,{hidden:true});
const add=(s,id,kind,x,z,more)=>s.props.push(prop(id,kind,x,z,more));
const extra=(s,e)=>s.doors.push(e);
const obj=(id,title,severity,desc,apply)=>A(id,title,cat.objects,severity,desc,apply);
const arch=(id,title,severity,desc,apply)=>A(id,title,cat.doors,severity,desc,apply);
const material=(id,title,severity,desc,apply)=>A(id,title,cat.space,severity,desc,apply);
const note=(id,title,severity,desc,apply)=>A(id,title,cat.text,severity,desc,apply);
const optics=(id,title,severity,desc,apply)=>A(id,title,cat.mirror,severity,desc,apply);
const lift=(id,title,severity,desc,apply)=>A(id,title,cat.lift,severity,desc,apply);
const presence=(id,title,severity,desc,apply)=>A(id,title,cat.entity,severity,desc,apply);
const noise=(id,title,severity,desc,kind,side,apply)=>A(id,title,cat.sound,severity,desc,s=>{apply(s);s.sound={kind,side};s.tags.push('audio-visual')});
/* Doors and spatial geometry. */
arch('extra-door','Сьомі двері',2,'Між першими й другими дверима ліворуч з’явилося сьоме помешкання, якого немає на звичайному поверсі.',s=>extra(s,door('extra','left',4.92,'0','#3a4042')));
arch('extra-pair','Дві зайві квартири',3,'У вільних проміжках обох стін виникли ще двоє дверей під одним номером.',s=>{extra(s,door('extraL','left',4.92,'13','#3a4042'));extra(s,door('extraR','right',8.13,'13','#3a4042'))});
arch('missing-first','Глуха стіна біля ліфта',2,'Перші двері ліворуч зникли: на їхньому місці глуха стіна.',s=>D(s,'l1',{missing:true}));
arch('missing-far-pair','Зниклі кінцеві квартири',3,'Обидві дальні квартири стали стінами, хоча решта коридору не змінилася.',s=>{D(s,'l3',{missing:true});D(s,'r3',{missing:true})});
arch('right-only','Тільки права сторона',3,'Усі двері на лівій стіні зникли, залишивши три двері праворуч.',s=>{for(const d of s.doors)if(d.side==='left')d.missing=true});
arch('wrong-side','Квартира змінила стіну',2,'Другі двері ліворуч опинилися на протилежній стіні, майже біля сусідньої квартири.',s=>{D(s,'l2',{wrongSide:true,z:7.65})});
arch('near-lift-door','Двері поряд з ліфтом',2,'З’явилися двері без номера відразу біля ліфта, у місці лавки.',s=>{hide(s,'bench');extra(s,door('service','left',1.35,'?','#77847d'))});
arch('door-crowding','Двері впритул',2,'Середні й дальні двері справа стоять майже поруч, залишивши порожнім колишнє місце.',s=>{D(s,'r2',{z:8.72});D(s,'r3',{z:9.80})});
arch('drifted-left','Зсув ряду',2,'Лівий ряд дверей зсунувся на метр ближче до вікна, номера залишилися колишніми.',s=>{D(s,'l1',{z:4.25});D(s,'l2',{z:7.45});D(s,'l3',{z:10.68})});
arch('open-near','Прочинені двері',1,'Перші праві двері стоять прочиненими, хоча на нормальному поверсі всі були зачинені.',s=>D(s,'r1',{open:true}));
arch('all-ajar','Усі квартири відкриті',3,'Усі шість дверей відчинені в темні помешкання.',s=>s.doors.forEach(d=>d.open=true));
arch('dark-open','Чорний одвірок',2,'Кінцеві ліві двері відчинені, а полотно й одвірок чорні як ніч.',s=>D(s,'l3',{open:true,color:'#17191c'}));
arch('mini-door','Дверцята біля підлоги',2,'Перші ліві двері зменшилися до розміру шафки.',s=>D(s,'l1',{height:.86,width:.55}));
arch('giant-door','Двері під стелю',2,'Другі праві двері стали неприродно високими й широкими.',s=>D(s,'r2',{height:2.62,width:1.39}));
arch('narrow-door','Вузький отвір',1,'Дальні праві двері стали вузькими, наче для людини без плечей.',s=>D(s,'r3',{width:.38}));
arch('wide-door','Подвійна ширина',2,'Другі ліві двері розтягнулися до подвійної ширини.',s=>D(s,'l2',{width:1.65}));
arch('slanted-left','Похилі двері',2,'Двері першої лівої квартири стоять під кутом замість прямокутного одвірка.',s=>D(s,'l1',{rotation:.29}));
arch('slanted-pair','Двері нахилились одна до одної',2,'Двоє дальніх дверей мають протилежні нахили, наче коридор перекосило.',s=>{D(s,'l3',{rotation:-.25});D(s,'r3',{rotation:.31})});
arch('handle-back','Ручка змінила бік',1,'На перших правих дверях ручка опинилася не з того боку.',s=>D(s,'r1',{handleSide:'right'}));
arch('handle-absent','Двері без способу відчинити',1,'У других лівих дверей зникла ручка.',s=>D(s,'l2',{handleSide:'none'}));
arch('no-eyes','Жодного вічка',1,'Усі двері втратили звичне кругле вічко.',s=>s.doors.forEach(d=>d.eye=false));
arch('one-eye-gone','Порожнє місце вічка',1,'Вічко на першій правій квартирі зникло.',s=>D(s,'r1',{eye:false}));
arch('red-door','Червона квартира',1,'Дальні ліві двері раптово стали яскраво-червоними.',s=>D(s,'l3',{color:'#962c37'}));
arch('white-door','Білі двері без номера',1,'Другі праві двері перетворилися на чисто-білі й втратили номер.',s=>D(s,'r2',{color:'#f7f7ed',label:''}));
arch('all-blue','Однакові двері',2,'Кожна квартира отримала те саме яскраво-синє полотно замість різних звичних кольорів.',s=>s.doors.forEach(d=>d.color='#315d9b'));
arch('target-door','Білий круг на дверях',1,'На перших лівих дверях з’явився великий круг, якого раніше не було.',s=>D(s,'l1',{symbol:'○'}));
arch('cross-door','Косий знак',1,'На дальніх правих дверях намальовано велике «×».',s=>D(s,'r3',{symbol:'×'}));
arch('spiral-doors','Однакові спіралі',2,'На трьох дверях ліворуч повторюється спіраль, неначе мітка.',s=>{for(const d of s.doors)if(d.side==='left')d.symbol='◎'});
arch('arrow-door','Стрілка в квартиру',1,'Другі праві двері позначені великою стрілкою вгору, якої не було.',s=>D(s,'r2',{symbol:'↑'}));
arch('door-door','Двері з номером ЛІФТ',2,'На других лівих дверях замість номера написано «ЛІФТ», а полотно нагадує метал.',s=>D(s,'l2',{label:'ЛІФТ',color:'#777d71'}));
arch('tiny-and-open','Відчинені крихітні двері',2,'Дальні праві двері стали маленькими й відчиненими.',s=>D(s,'r3',{height:1.08,width:.59,open:true}));
arch('opposite-doors','Змінені кольори й бік',2,'Перші двері обох сторін помінялися місцями, разом із кольорами та номерами.',s=>{const l=s.doors[0],r=s.doors[1];[l.label,r.label]=[r.label,l.label];[l.color,r.color]=[r.color,l.color]});
arch('brass-threshold','Золотий поріг',1,'Дальні двері справа сяють латунним кольором, на них немає вічка.',s=>D(s,'r3',{color:'#c5a257',eye:false}));
arch('door-merged','Подвоєні двері',3,'На місці середньої лівої квартири видно два вузькі полотна з однаковим номером.',s=>{D(s,'l2',{width:.55,z:6.12});extra(s,door('copy','left',6.89,s.doors.find(d=>d.id==='l2').label,s.doors.find(d=>d.id==='l2').color,{width:.55}))});
/* Familiar objects and material traces. */
obj('bench-missing','Порожнє місце лавки',1,'Звична лавка біля ліфта відсутня.',s=>hide(s,'bench'));
obj('bench-duplicated','Дві лавки',2,'Біля вікна з’явилася друга точна копія лавки.',s=>add(s,'second-bench','bench',-1.90,10.72,{color:'#655448'}));
obj('bench-long','Лавка на три квартири',2,'Лавка біля ліфта стала вдвічі більшою.',s=>P(s,'bench',{scale:1.95}));
obj('bench-changed-wall','Лавка біля рослини',1,'Лавка переїхала на правий бік коридору, а рослина змістилася ліворуч.',s=>{P(s,'bench',{x:1.90});P(s,'plant',{x:-1.95})});
obj('plant-missing','Зниклий вазон',1,'На звичному місці біля ліфта більше немає рослини.',s=>hide(s,'plant'));
obj('plant-oversize','Рослина до стелі',2,'Вазон розрісся настільки, що майже торкається стелі.',s=>P(s,'plant',{scale:2.4}));
obj('plant-black','Чорний вазон',1,'Листя й горщик стали майже чорними замість природних зелених тонів.',s=>P(s,'plant',{color:'#22272a',variant:'wilted'}));
obj('three-plants','Зарослий коридор',2,'По всій правій стіні з’явились три додаткові вазони.',s=>{for(let i=0;i<3;i++)add(s,'plant-copy'+i,'plant',1.91,4.14+i*2.08,{color:'#667b55',scale:1.2})});
obj('mat-missing','Зник килимок',1,'Перед першими лівими дверима немає звичного килимка.',s=>hide(s,'mat'));
obj('mat-floating','Килимок на стіні',2,'Килимок піднявся над підлогою й завис біля дверей.',s=>P(s,'mat',{y:1.14,scale:1.15,color:'#a08d65'}));
obj('mat-red','Червоний килимок',1,'Килимок став яскраво-червоним.',s=>P(s,'mat',{color:'#ba344d'}));
obj('shoes-six','Шість черевиків',2,'Поряд із відомою парою взуття з’явилося ще дві пари.',s=>{add(s,'shoes2','shoes',1.85,5.73,{color:'#3c4245'});add(s,'shoes3','shoes',1.8,6.08,{color:'#3c4245'})});
obj('shoes-ceiling','Взуття висить у повітрі',2,'Пара черевиків зависла на рівні грудей.',s=>P(s,'shoes',{y:1.23}));
obj('shoes-bench','Черевики на лавці',1,'Пара черевиків лежить на лавці, а не біля квартири.',s=>P(s,'shoes',{x:-1.91,z:1.95,y:.53}));
obj('bin-missing','Зник смітник',1,'Смітник біля дальньої правої квартири зник.',s=>hide(s,'bin'));
obj('bin-giant','Велетенський смітник',2,'Смітник збільшився до розміру людської постаті.',s=>P(s,'bin',{scale:2.25,color:'#475d69'}));
obj('parcel-open','Посилка тричі розпакована',2,'Замість однієї посилки біля вікна стоїть ряд коробок різних розмірів.',s=>{hide(s,'parcel');add(s,'box1','box',1.79,10.58,{scale:1.3,color:'#d3a270'});add(s,'box2','box',1.84,10.58,{scale:.9,y:.7,color:'#c29f7a'});add(s,'box3','box',1.87,10.58,{scale:.65,y:1.18,color:'#a38b66'})});
obj('parcel-floating','Посилка зависла',2,'Звична посилка висить у повітрі біля дальніх дверей.',s=>P(s,'parcel',{y:1.48}));
obj('parcel-black','Чорна коробка',1,'Звична посилка перетворилася на чорну коробку.',s=>P(s,'parcel',{kind:'box',color:'#242629',scale:1.15,variant:'sealed'}));
obj('pipe-missing','Відсутня труба',1,'Вертикальна труба біля вікна зникла.',s=>hide(s,'pipe'));
obj('pipe-overgrowth','Коридор у трубах',2,'Між трьома правими дверима з’явились незнайомі великі труби.',s=>{add(s,'pipe2','pipe',2.04,4.90,{color:'#4d747b',scale:1.3});add(s,'pipe3','pipe',2.03,8.92,{color:'#4d747b',scale:1.3})});
obj('chair-alone','Стілець без господаря',1,'Біля лівих середніх дверей стоїть незнайомий стілець.',s=>add(s,'chair','chair',-1.95,5.72,{color:'#6f5143'}));
obj('chair-row','Стільці вздовж стіни',2,'У коридорі стоять три однакові стільці, яких не було.',s=>{for(let i=0;i<3;i++)add(s,'chair'+i,'chair',-1.87,4.62+i*2.44,{color:'#6f5143'})});
obj('child-stroller','Покинутий візочок',2,'Біля правої стіни з’явився дитячий візочок, поруч немає нікого.',s=>add(s,'stroller','stroller',1.82,4.42,{color:'#69788c',scale:1.25}));
obj('stroller-giant','Завеликий візочок',2,'Біля дальніх дверей стоїть дивно великий дитячий візочок.',s=>add(s,'stroller','stroller',-1.77,10.66,{color:'#7c5f72',scale:2.05}));
obj('doll-bench','Лялька на лавці',2,'Посеред лавки сидить велика лялька.',s=>add(s,'doll','doll',-1.9,1.95,{y:.53,scale:1.6,color:'#c29f81'}));
obj('doll-pair','Дві ляльки',2,'Під дальніми дверима стоять дві однакові ляльки, повернені одна до одної.',s=>{add(s,'doll1','doll',-1.79,10.58,{scale:1.3,color:'#a18983'});add(s,'doll2','doll',1.79,10.58,{scale:1.3,color:'#a18983'})});
obj('bicycle','Нічний велосипед',1,'Біля дальніх лівих дверей з’явився велосипед.',s=>add(s,'bicycle','bicycle',-1.91,8.93,{color:'#42616b',scale:1.12}));
obj('two-bikes','Два велосипеди одного кольору',2,'Обидва боки коридору перегороджені однаковими велосипедами.',s=>{add(s,'bikeL','bicycle',-1.78,5.40,{color:'#ae6850',scale:1.12});add(s,'bikeR','bicycle',1.78,8.88,{color:'#ae6850',scale:1.12})});
obj('umbrella','Парасоля без дощу',1,'Біля входу з’явилася розкрита парасоля.',s=>add(s,'umbrella','umbrella',-1.76,2.52,{color:'#b9424c',scale:1.3}));
obj('umbrella-air','Парасоля під стелею',2,'Посеред проходу під стелею зависла розкрита парасоля.',s=>add(s,'umbrella','umbrella',.25,5.28,{y:1.65,color:'#363943',scale:1.4}));
obj('three-candles','Свічки перед квартирою',2,'Перед другою лівою квартирою запалено три свічки.',s=>{for(let i=0;i<3;i++)add(s,'candle'+i,'candle',-1.73,6.1+i*.38,{color:'#e6bd73',scale:1.4})});
obj('keys-giant','Непропорційні ключі',2,'На лавці лежить в’язка ключів розміром майже з лавку.',s=>add(s,'keys','keys',-1.85,1.95,{y:.58,scale:3.2,color:'#b2a36b'}));
obj('radio-bench','Радіо на лавці',1,'На лавці з’явилося старе радіо.',s=>add(s,'radio','radio',-1.9,1.95,{y:.54,color:'#7d634a',scale:1.35}));
obj('picture-twins','Здвоєний план поверху',2,'На правій стіні з’явилася точна копія плану поверху.',s=>add(s,'frame-copy','frame',2.12,8.10,{y:1.55,color:'#695b4b',label:'План поверху'}));
obj('painting-void','Темна картина',2,'Замість плану поверху висить темна картина без знайомого креслення.',s=>P(s,'frame',{kind:'painting',label:'',color:'#242b34',scale:1.3,variant:'void'}));
obj('frame-fallen','План на підлозі',1,'Картина, що висіла на стіні, лежить майже на підлозі.',s=>P(s,'frame',{y:.23,z:8.05}));
obj('tape-door','Стрічка на дверях',2,'Перед першими правими дверима натягнуто яскраву сигнальну стрічку.',s=>add(s,'tape','tape',1.78,3.25,{y:1.06,color:'#e4b54c',scale:1.4,label:'НЕ ВХОДИТИ'}));
obj('handprint','Слід долоні',2,'На лівій стіні біля другої квартири видно великий темний слід долоні.',s=>add(s,'handprint','handprint',-2.12,5.42,{y:1.76,color:'#343f43',scale:1.4}));
obj('handprints','Сліди долонь',3,'Кілька темних долонь утворили ряд, що веде до вікна.',s=>{for(let i=0;i<4;i++)add(s,'print'+i,'handprint',2.10,4.30+1.62*i,{y:1.65,color:'#454b50',scale:1.2+i*.15})});
obj('small-puddle','Калюжа на сухому поверсі',1,'Перед вікном з’явилася калюжа, хоча підлога була сухою.',s=>add(s,'puddle','puddle',0,10.45,{color:'#66879c',scale:1.35}));
obj('puddle-trail','Сліди води від ліфта',2,'Чотири калюжі тягнуться від ліфта до середини коридору.',s=>{for(let i=0;i<4;i++)add(s,'puddle'+i,'puddle',i%2*.45-.23,2.82+i*1.55,{color:'#42647a',scale:.96+i*.17})});
obj('shadow-wall','Тінь без людини',2,'На правій стіні стоїть силует, але в коридорі немає того, хто його відкидає.',s=>add(s,'shadow','shadow',2.07,7.72,{y:.1,scale:1.55,color:'#30343b'}));
obj('empty-hall','Зовсім порожній коридор',3,'Усі звичні предмети зникли одночасно.',s=>s.props.forEach(p=>p.hidden=true));
/* Architectural materials, light and colour: authored, not random atmospheric drift. */
material('darkness','Неприродні сутінки',2,'Коридор освітлений набагато слабше за звичайне, світильник майже погас.',s=>{s.light.intensity=.34;P(s,'lamp',{color:'#51534d'})});
material('bright-hall','Засліплена буденність',2,'Холодне світло робить звичні стіни майже білими.',s=>{s.light.intensity=1.46});
material('crimson-light','Багряне світло',3,'Світло всього коридору стало багряним, а лампа червона.',s=>{s.light.color='#de6670';s.light.intensity=.70;P(s,'lamp',{color:'#de6670'})});
material('blue-light','Холодне синє світло',2,'Теплий світильник змінився холодним синім, яке забарвлює коридор.',s=>{s.light.color='#7b9de9';s.light.intensity=.78;P(s,'lamp',{color:'#7b9de9'})});
material('green-light','Зелене світло',2,'Стеля й стіни освітлені неприродним зеленим кольором.',s=>{s.light.color='#8ccf9e';s.light.intensity=.73;P(s,'lamp',{color:'#8ccf9e'})});
material('second-lamp','Додатковий світильник',2,'Біля кінцевих дверей з’явилась ще одна стельова лампа.',s=>add(s,'lamp2','lamp',0,9.0,{y:2.57,color:'#f1cda0',scale:1.25}));
material('lamp-low','Лампа зависла над головою',2,'Звичний світильник опустився до рівня голови.',s=>P(s,'lamp',{y:1.8,scale:1.35}));
material('lamp-missing','Світ без джерела',2,'Коридор освітлений, хоча звичний стельовий світильник зник.',s=>hide(s,'lamp'));
material('damp-walls','Намоклі стіни',2,'На стінах з’явилися великі плями вологи.',s=>{s.wall.damp=true;s.wall.color='#7d8786'});
material('red-stripe','Інша смуга на стіні',1,'Зелено-сіра смуга навколо коридору стала темно-червоною.',s=>s.wall.stripe='#903c4c');
material('no-stripe','Зникла межа фарби',1,'У стіни тепер суцільне забарвлення без знайомої зеленої смуги.',s=>s.wall.stripe=s.wall.color);
material('blue-walls','Усі стіни сині',2,'Стіни перефарбовані в синій колір, наче інший будинок.',s=>{s.wall.color='#677eae';s.wall.stripe='#344f87'});
material('yellow-walls','Жовта фарба',2,'Стіни стали гірчично-жовтими, смуги змінилися на руді.',s=>{s.wall.color='#b5a06a';s.wall.stripe='#8e6c40'});
material('black-walls','Темний тунель',3,'Стіни стали майже чорними, а зелена смуга — світлою.',s=>{s.wall.color='#34383c';s.wall.stripe='#c1c3bc'});
material('low-ceiling','Стеля опустилася',3,'Стеля неприродно низька, світильник також опустився.',s=>{s.ceiling.height=2.12;P(s,'lamp',{y:2.05})});
material('high-ceiling','Стеля зникла вгорі',3,'Стеля стала набагато вищою, лампа висить у далечині над головою.',s=>{s.ceiling.height=4.28;P(s,'lamp',{y:4.15})});
material('black-ceiling','Чорна стеля',2,'Стеля, яка була світлою, стала майже чорною.',s=>s.ceiling.color='#20252f');
material('blue-ceiling','Синя стеля',1,'Уся стеля над коридором стала яскраво-синьою.',s=>s.ceiling.color='#365b9c');
material('checker-floor','Шахова підлога',2,'Підлога перетворилася зі звичного сірого терраццо на шахівницю.',s=>{s.floorStyle.pattern='checker';s.floorStyle.color='#757b86'});
material('red-carpet','Червоний килим',2,'Замість сірої мозаїчної підлоги весь коридор вкриває червоний килим.',s=>{s.floorStyle.pattern='carpet';s.floorStyle.color='#7e3f4d'});
material('dark-carpet','Темний килим',2,'Замість сірої мозаїчної підлоги під ногами темно-синє ворсисте покриття.',s=>{s.floorStyle.pattern='carpet';s.floorStyle.color='#273c60'});
material('flood-floor','Вода під ногами',3,'Увесь коридор залитий водою, яка відбиває холодне світло.',s=>{s.floorStyle.pattern='water';s.floorStyle.color='#577f98'});
material('white-floor','Зовсім біла плитка',1,'Звична сіра мозаїчна підлога стала майже білою.',s=>s.floorStyle.color='#e4e8df');
material('yellow-floor','Підлога з іржавим відтінком',1,'Мозаїчна підлога набула незвичного рудого кольору.',s=>s.floorStyle.color='#a18464');
material('palette-inverted','Переплутані кольори',2,'Стеля стала сірою, а мозаїчна підлога — кольору світлої стелі.',s=>{s.ceiling.color='#858782';s.floorStyle.color='#d0d1c3';s.wall.stripe='#b3b6a8'});
/* Apartment numbers, notices and time. */
note('door-one-different','Квартира 999',1,'Номер на перших лівих дверях став 999 замість природного номера поверху.',s=>D(s,'l1',{label:'999'}));
note('door-one-negative','Від’ємна квартира',1,'Другі праві двері отримали номер −17.',s=>D(s,'r2',{label:'−17'}));
note('door-text-zero','Квартира нуль',1,'Дальні ліві двері мають номер 0, хоча він не відповідає поверху.',s=>D(s,'l3',{label:'0'}));
note('door-same-number','Один номер на всіх дверях',2,'Усі шість дверей підписані однаковим номером 13.',s=>s.doors.forEach(d=>d.label='13'));
note('door-reversed-pair','Номери навпаки',2,'Номери на других дверях зліва й справа помінялися місцями.',s=>{const l=s.doors.find(d=>d.id==='l2'),r=s.doors.find(d=>d.id==='r2');[l.label,r.label]=[r.label,l.label]});
note('door-blank','Безіменні квартири',2,'З усіх дверей зникли звичні номери.',s=>s.doors.forEach(d=>d.label=''));
note('door-your-home','Твій дім за дверима',2,'Дальні праві двері підписані «ТВІЙ ДІМ» замість номера.',s=>D(s,'r3',{label:'ТВІЙ ДІМ'}));
note('door-wait','Квартира, що чекає',2,'На перших правих дверях написано «ЧЕКАЮ».',s=>D(s,'r1',{label:'ЧЕКАЮ',symbol:'…'}));
note('sign-noexit','Виходу немає',2,'Знайома табличка «ВИХІД» тепер каже «ВИХОДУ НЕМА».',s=>P(s,'sign',{label:'ВИХОДУ НЕМА',color:'#bc7676',scale:1.35}));
note('sign-up','Стрілка не туди',1,'Табличка біля вікна вказує тільки вгору замість звичного слова «ВИХІД».',s=>P(s,'sign',{label:'ТІЛЬКИ ↑',color:'#e2c272'}));
note('sign-stay','Залишся тут',2,'Вивіска біля кінця коридору наказує залишитися.',s=>P(s,'sign',{label:'ЗАЛИШСЯ ТУТ',color:'#a297c1',scale:1.3}));
note('sign-missing','Зникла табличка виходу',1,'Табличка «ВИХІД» на дальній правій стіні відсутня.',s=>hide(s,'sign'));
note('extra-signs','Повторення напису',2,'На правій стіні з’явилися додаткові таблички з дивним «НЕ ПОВЕРТАЙСЯ».',s=>{add(s,'sign2','sign',2.00,4.47,{y:1.72,label:'НЕ ПОВЕРТАЙСЯ',color:'#bb8478',scale:1.3});add(s,'sign3','sign',2.00,7.92,{y:1.72,label:'НЕ ПОВЕРТАЙСЯ',color:'#bb8478',scale:1.3})});
note('poster-missing-person','Оголошення про зниклого',2,'Будинкове оголошення замінилося плакатом про людину, яка зникла саме в цьому під’їзді.',s=>s.poster={title:'ЗНИКЛА ЛЮДИНА',body:'Останній раз бачили у ліфті. Поверх 13.',color:'#e2c1a3'});
note('poster-your-name','Неправильне оголошення',2,'Оголошення просить повідомити про зниклого мешканця квартири 71, хоча такого тексту не було.',s=>s.poster={title:'РОЗШУК: КВ. 71',body:'Якщо бачите мешканця — не наближайтесь.',color:'#cfbaa1'});
note('poster-warning','Оголошення від невідомих',2,'На плакаті попереджають: «Не вірте дзеркалу».',s=>s.poster={title:'НЕ ВІРТЕ ДЗЕРКАЛУ',body:'Воно не завжди повторює рухи.',color:'#dec58f'});
note('poster-empty','Білий плакат',1,'Усі слова на звичному плакаті зникли, залишилася порожня поверхня.',s=>s.poster={title:'',body:'',color:'#f6f4e9'});
note('poster-black','Темний плакат',1,'Замість знайомого оголошення висить чорний аркуш.',s=>s.poster={title:'',body:'',color:'#21232a'});
note('poster-repeat','Ти вже був тут',2,'На плакаті великий напис «ТИ ВЖЕ БУВ ТУТ».',s=>s.poster={title:'ТИ ВЖЕ БУВ ТУТ',body:'Не кожен вихід веде додому.',color:'#c6cbb0'});
note('poster-floor','Плакат чотирнадцятого поверху',1,'Будинковий комітет повідомляє про неіснуючий 14-й поверх, хоча будинок дев’ятиповерховий.',s=>s.poster={title:'14-Й ПОВЕРХ',body:'Роботи завершено. Вхід дозволено.',color:'#e1d1a2'});
note('clock-midnight','Північ',1,'Годинник замість 23:41 показує рівно 00:00.',s=>s.clock.time='00:00');
note('clock-impossible','Неможливий час',2,'На годиннику неможливий час 25:77.',s=>s.clock.time='25:77');
note('clock-reverse','Час іде назад',2,'Стрілки годинника обертаються назад, а показник змінився на 13:13.',s=>{s.clock.time='13:13';s.clock.reverse=true});
note('clock-blank','Годинник без часу',1,'Циферблат більше не показує звичного часу.',s=>s.clock.time='--:--');
note('clock-doubles','Другий годинник',2,'Біля дзеркала з’явився додатковий годинник з написом 03:03.',s=>add(s,'clock2','clock',-2.09,2.62,{y:1.85,label:'03:03',color:'#c0b7a0',scale:1.3}));
note('plan-spiral','Неправильний план будинку',1,'Замість напису «План поверху» на рамці з’явився напис «КОЛО».',s=>P(s,'frame',{label:'КОЛО ◎',color:'#9e807a',scale:1.18}));
note('plan-map','Карта неіснуючих поверхів',2,'План поверху замінився табличкою з цифрами −17 та 13.',s=>P(s,'frame',{kind:'notice',label:'−17 / 13 / 00',color:'#d3b47e',scale:1.4}));
/* Reflections and the impossible exterior. */
optics('mirror-still','Дзеркало завмерло',2,'Відображення перестало повторювати ваш рух; у дзеркалі наче застиг інший кадр.',s=>s.mirror={mode:'still',label:'ЗАВМЕРЛО'});
optics('mirror-black','Чорне дзеркало',2,'У дзеркалі замість звичного коридору — суцільна чорна поверхня.',s=>s.mirror.mode='black');
optics('mirror-cracked','Тріщина в дзеркалі',1,'На дзеркалі з’явилася розгалужена тріщина.',s=>s.mirror.mode='cracked');
optics('mirror-figure','Постать у відображенні',3,'У дзеркалі видно постать, хоча в реальному коридорі нікого немає.',s=>s.mirror.mode='figure');
optics('mirror-double','Подвійне відображення',2,'У дзеркалі одночасно видно два неприродні відображення.',s=>s.mirror.mode='double');
optics('mirror-gone','Дзеркало зникло',2,'На місці знайомого дзеркала залишилася лише стіна.',s=>s.mirror.mode='none');
optics('mirror-inscription','Напис у дзеркалі',1,'У відображенні з’явився напис «ОБЕРНИСЬ», якого не було.',s=>s.mirror.label='ОБЕРНИСЬ');
optics('mirror-numbers','Цифри на склі',2,'На тріснутому дзеркалі з’явилися великі цифри 13:13.',s=>s.mirror={mode:'cracked',label:'13:13'});
optics('ocean','Море за вікном',3,'Замість вогнів міста під вікном простягається безмежне море.',s=>s.window={view:'ocean',color:'#436d94',caption:''});
optics('window-void','Порожнеча за вікном',3,'За вікном замість нічного міста немає нічого — тільки чорна порожнеча.',s=>s.window={view:'void',color:'#07090e',caption:''});
optics('day-outside','Ніч стала днем',3,'Вікно виходить на яскравий день, хоча щойно була ніч.',s=>s.window={view:'day',color:'#9ac5e4',caption:''});
optics('forest-outside','Ліс за вікном',3,'За вікном верхнього поверху виріс темний ліс замість міських вогнів.',s=>s.window={view:'forest',color:'#446455',caption:''});
optics('red-outside','Багряне небо',2,'Місто за вікном змінилося на червоний безлюдний краєвид.',s=>s.window={view:'red',color:'#9f394b',caption:''});
optics('brick-outside','Глухий мур',3,'За шибкою видно суцільний мур, хоча перед вікном мав бути простір.',s=>s.window={view:'wall',color:'#827975',caption:''});
optics('window-warning','Напис на шибці',2,'На звичному нічному вікні видно напис «НЕ ДИВИСЬ».',s=>s.window.caption='НЕ ДИВИСЬ');
optics('window-pale','Безбарвне місто',1,'Нічний краєвид за вікном став вицвілим і неприродно світлим.',s=>{s.window.color='#d5d9d5';s.window.caption='ТИ ВСЕ ЩЕ ТУТ'});
optics('window-mirror','Подвійна порожнеча',3,'І вікно, і дзеркало стали суцільними чорними площинами.',s=>{s.window.view='void';s.window.color='#090b12';s.mirror.mode='black'});
optics('mirror-neighbor','Сусід без відображення',3,'Перед дзеркалом стоїть сусід, але саме дзеркало завмерло.',s=>{s.mirror.mode='still';s.entity={kind:'neighbor',x:-1.64,z:2.78,color:'#686f79',scale:1.0,pose:'back'}});
/* Elevator deviations. */
lift('lift-17','Мінус сімнадцятий',3,'Табло ліфта показує −17, хоча ви вийшли на інший поверх.',s=>s.elevator.number='−17');
lift('lift-13-repeat','Ліфт показує не ваш поверх',2,'На табло ліфта з’явилося 13:13, а не звичайний номер поверху.',s=>s.elevator.number='13:13');
lift('lift-blank','Згасле табло',1,'Табло над ліфтом більше не показує цифру поверху.',s=>s.elevator.number='--');
lift('lift-infinite','Нескінченне табло',2,'На табло ліфта замість цифри з’явився знак нескінченності.',s=>s.elevator.number='∞');
lift('lift-buttons-none','Без кнопок',2,'Панель ліфта втратила всі знайомі цифри.',s=>s.elevator.buttons='— — —');
lift('lift-buttons-13','Незнайомі кнопки',2,'На панелі з’явилися кнопки 13, −17 і 0 замість звичайних поверхів.',s=>s.elevator.buttons='−17 0 13');
lift('lift-buttons-repeat','Одна кнопка багато разів',2,'Кожна кнопка ліфта тепер підписана 13.',s=>s.elevator.buttons='13 13 13 13 13 13 13 13 13');
lift('lift-buttons-up','Кнопки без спуску',2,'Усі цифри на панелі замінені знаками стрілок вгору.',s=>s.elevator.buttons='↑ ↑ ↑ ↑ ↑ ↑');
lift('lift-color','Червоний ліфт',2,'Двері ліфта стали темно-червоними замість звичайного металу.',s=>s.elevator.color='#883946');
lift('lift-open','Темна кабіна',2,'Двері ліфта відчинені в темну кабіну, а на табло світиться 0.',s=>{s.elevator.open=true;s.elevator.number='0'});
lift('lift-passenger','Пасажир у ліфті',3,'У відчиненій кабіні ліфта стоїть нерухомий незнайомець.',s=>{s.elevator.open=true;s.elevator.passenger=true});
lift('lift-passenger-void','Пасажир неіснуючого поверху',3,'У відчиненому чорному ліфті стоїть пасажир, табло показує −17.',s=>{s.elevator.open=true;s.elevator.passenger=true;s.elevator.number='−17';s.elevator.color='#262831'});
lift('lift-blue','Синя кабіна',2,'Металеві двері ліфта стали яскраво-синіми, табло показує 00.',s=>{s.elevator.color='#42649b';s.elevator.number='00'});
/* Visible entities, never graphic; moving silhouettes only if renderer permits. */
presence('neighbor-end','Сусід наприкінці коридору',2,'Біля вікна стоїть нерухомий сусід. Звичайний поверх був порожнім.',s=>s.entity={kind:'neighbor',x:0,z:10.55,color:'#717576',scale:1,pose:'idle'});
presence('neighbor-near','Сусід неподалік ліфта',3,'Сусід стоїть збоку майже біля ліфта.',s=>s.entity={kind:'neighbor',x:1.25,z:2.75,color:'#737562',scale:1,pose:'idle'});
presence('neighbor-wall','Сусід дивиться на стіну',2,'Біля дальніх дверей постать сусіда повернулася лицем до стіни.',s=>s.entity={kind:'neighbor',x:-1.82,z:9.25,color:'#7a6d63',scale:1,pose:'back'});
presence('neighbor-tall','Зависокий сусід',3,'Постать у дальній частині коридору неприродно висока майже до стелі.',s=>s.entity={kind:'neighbor',x:.35,z:8.72,color:'#555761',scale:1.65,pose:'idle'});
presence('neighbor-copy','Сусід повернувся',3,'Той самий сусід тепер стоїть біля лавки, де його не повинно бути; поруч з’явилися його черевики.',s=>{s.entity={kind:'neighbor',x:-1.38,z:2.4,color:'#717576',scale:1,pose:'idle'};add(s,'neighbor-shoes','shoes',-1.88,2.7,{color:'#3c4245'})});
presence('shadow-end','Темна постать у вікні',3,'Перед вікном видно майже чорний силует без знайомих рис.',s=>s.entity={kind:'shadow',x:0,z:10.74,color:'#242731',scale:1.12,pose:'idle'});
presence('shadow-side','Тінь біля квартири',2,'Темний силует стоїть біля других правих дверей.',s=>s.entity={kind:'shadow',x:1.38,z:6.55,color:'#242731',scale:1.08,pose:'idle'});
presence('shadow-giant','Витягнута тінь',3,'Силует перед кінцевими дверима заввишки майже зі стелю.',s=>s.entity={kind:'shadow',x:-.75,z:9.85,color:'#242731',scale:1.65,pose:'idle'});
presence('child-end','Дитина біля вікна',2,'У кінці коридору стоїть маленька постать. На звичайному поверсі нікого не було.',s=>s.entity={kind:'child',x:0,z:10.50,color:'#b2a28b',scale:.95,pose:'idle'});
presence('child-by-stroller','Дитина біля візочка',3,'Незнайомий візочок та маленька постать стоять у середині коридору.',s=>{add(s,'stroller','stroller',1.81,6.0,{color:'#707e93',scale:1.1});s.entity={kind:'child',x:1.04,z:5.72,color:'#8e7587',scale:.95,pose:'idle'}});
presence('white-figure','Бліда постать',3,'Неприродно світла постать нерухомо стоїть перед вікном.',s=>s.entity={kind:'figure',x:.15,z:10.1,color:'#c8c6b9',scale:1.12,pose:'idle'});
presence('grey-figure','Постать серед коридору',3,'Незнайома сіра постать опинилася посеред коридору.',s=>s.entity={kind:'figure',x:0,z:5.73,color:'#65747c',scale:1.07,pose:'idle'});
presence('figure-corner','Постать у кутку',3,'Вузька нерухома постать стоїть у дальньому правому кутку.',s=>s.entity={kind:'figure',x:1.76,z:10.85,color:'#5d5865',scale:1.43,pose:'back'});
presence('door-neighbor','Незнайомець у прочиненій квартирі',3,'Другі ліві двері прочинені, перед ними нерухома постать.',s=>{D(s,'l2',{open:true});s.entity={kind:'neighbor',x:-1.65,z:6.55,color:'#7a776c',scale:1.13,pose:'idle'}});
presence('neighbor-ocean','Сусід спостерігає за морем',3,'За вікном море, а перед ним сусід, повернений спиною.',s=>{s.window.view='ocean';s.window.color='#446a8d';s.entity={kind:'neighbor',x:0,z:10.42,color:'#74776e',scale:1,pose:'back'}});
/* Sound-paired clues: each remains distinguishable when muted. */
noise('knock-door','Стук у зачинені двері',2,'Чутно стук ліворуч; на других лівих дверях з’явився великий знак оклику.','knock',-1,s=>D(s,'l2',{symbol:'!',color:'#867575'}));
noise('whisper-notice','Пошепки біля плаката',2,'Чути шепіт; плакат тепер містить слова «Я ТУТ».','whisper',1,s=>s.poster={title:'Я ТУТ',body:'Не підходь ближче.',color:'#d0bdac'});
noise('footsteps-shadow','Кроки без людини',3,'Лунають кроки, вздовж лівої стіни з’явився великий темний силует.','footsteps',-1,s=>add(s,'shadow','shadow',-2.1,5.40,{scale:1.65,color:'#2a3038'}));
noise('hum-lamp','Дзижчить інша лампа',2,'Чути низький гул; світильник став неприродно великим і синім.','hum',0,s=>{P(s,'lamp',{scale:2.1,color:'#789fc3'});s.light.color='#a2b6d0';s.light.intensity=.66});
noise('chime-clock','Дивний дзвін годинника',2,'Чутно металевий дзвін, годинник показує 06:66.','chime',0,s=>s.clock={time:'06:66',reverse:false});
noise('radio-sign','Радіо кличе',2,'Біля вікна гуде старе радіо під табличкою «СЛУХАЙ».','radio',1,s=>{add(s,'radio','radio',1.80,10.22,{label:'13',color:'#927052',scale:1.65});P(s,'sign',{label:'СЛУХАЙ',color:'#ddbd83'})});
noise('wind-forest','Вітер із лісу',3,'З боку вікна чути сильний вітер; за склом ліс, якого раніше не було.','wind',0,s=>{s.window.view='forest';s.window.color='#537265';s.window.caption='НЕ ВІДЧИНЯЙ'});
noise('scrape-chair','Стілець шкрябає підлогою',2,'Чутно шкряботіння; посеред проходу з’явився стілець.','scrape',1,s=>add(s,'chair','chair',1.39,5.52,{scale:1.45,color:'#6a4e59'}));
noise('drip-pipes','Краплі з труби',2,'Чути краплі, під звичною трубою виникла велика темна калюжа.','drip',-1,s=>{add(s,'puddle','puddle',-1.67,10.68,{scale:1.9,color:'#3d657b'});P(s,'pipe',{color:'#3d657b'})});
noise('breath-mirror','Подих у дзеркалі',3,'Чути тихий подих, відображення в дзеркалі подвоїлося, а на склі напис «НЕ ТИ».','breath',-1,s=>s.mirror={mode:'double',label:'НЕ ТИ'});
noise('knock-lift','Стук із кабіни',3,'Чутно стукіт позаду, на червоному табло ліфта з’явився напис «ВПУСТИ».','knock',0,s=>{s.elevator.number='ВПУСТИ';s.elevator.color='#b06160'});
noise('radio-corridor','Два радіоприймачі',3,'З двох боків коридору чути уривчасті шуми, на обох стінах з’явилися радіоприймачі.','radio',0,s=>{add(s,'radioL','radio',-1.84,4.45,{color:'#927052',scale:1.6});add(s,'radioR','radio',1.84,8.74,{color:'#927052',scale:1.6})});
noise('footsteps-empty','Кроки в порожньому коридорі',3,'Лунають кроки; лавка, рослина, взуття й килимок зникли, хоча ніякого мешканця не видно.','footsteps',0,s=>['bench','plant','mat','shoes'].forEach(id=>hide(s,id)));
noise('whisper-door','Ти вже вдома',3,'Чути шепіт; на лівих дальніх дверях замість номера великий напис «ТИ ВДОМА».','whisper',-1,s=>D(s,'l3',{label:'ТИ ВДОМА',symbol:'⌂'}));
noise('chime-lift','Кнопки як годинник',2,'Чутно дзвін ліфта, усі кнопки панелі показують час 23:41.','chime',0,s=>s.elevator.buttons='23:41 23:41 23:41');
/* Eight authored supernatural encounters. Their initial geometry and lore are
 * canonical; the engine owns time, movement, sight and safe-lift boundary rules.
 * A normal floor never receives any of these entities. */
const monster=(id,title,desc,x,z,color,scale,pose,rule,hint,decorate)=>presence('monster-'+id,title,3,desc,s=>{
 s.entity={kind:'monster',monsterId:id,x,z,color,scale,pose,rule,hint};
 s.tags.push('monster');
 if(decorate)decorate(s);
});
monster('faceless','Безликий сусід','Біля дальніх дверей стояв сусід у старому пальті, але там, де мало бути обличчя, — гладка бліда поверхня. Він завмирає під поглядом і наближається, коли його не бачать.',-.25,9.50,'#655f56',1.02,'standing','unseen','Поки дивишся на нього, він не рухається. Відступай обличчям до нього.');
monster('stair','Довгий зі сходів','Над поручнями сходової клітки схилився неприродно високий силует з вузькими плечима. Він переслідує лише того, хто біжить; спокійний крок залишає його нерухомим.',1.45,10.70,'#343e39',1.43,'lean','running','Не біжи. Іди спокійно, не набираючи швидкості.');
monster('crawler','Той, хто повзе','Низька, неприродно зігнута постать лежить у тіні біля підлоги й повзе за променем ліхтарика. Вимкнений ліхтар позбавляє її орієнтира.',.82,8.10,'#5a5452',.91,'crawl','beam','Вимкни ліхтарик, щойно помітиш цю постать; вона йде за світлом.');
monster('doorman','Сторож дверей','Біля середньої лівої квартири стоїть зігнута постать зі зв’язкою ключів. Вона стереже саме цей поріг і підходить, тільки якщо наблизитися до неї. Тримайтеся протилежного боку.',-1.47,6.55,'#67553e',1.09,'guard','near','Не наближайся до дверей, які він стереже. Обходь протилежним боком.',s=>D(s,'l2',{open:true,symbol:'○'}));
monster('mimic','Наслідувач','Майже позаду виявилася постать, силует якої нагадує ваш власний. Вона повторює напрям і повільно скорочує відстань, доки ви блукаєте коридором. Не зволікай із поверненням до ліфта.',.82,.70,'#59686e',1.00,'mimic','following','Він з’являється позаду. Не стій на місці поза безпечною зоною; повернись до ліфта.');
monster('chalk','Крейдяна постать','На зеленій стіні біля останньої квартири ожив блідий силует, ніби намальований крейдою. У темряві він наближається, а промінь ліхтарика змушує його відступати.',-1.22,9.20,'#d2cbbb',1.10,'rigid','darkness','Тримай постать у світлі ліхтарика. У темряві вона наближається.',s=>add(s,'chalk-mark','handprint',-2.10,8.92,{y:1.55,color:'#ddd8c7',scale:1.25}));
monster('elevator','Пасажир без поверху','Вузька постать у вицвілій формі чекає біля ліфта й тримається поруч із дверима. Вона не переступає межі освітленої безпечної зони та не заважає скористатися кнопками.',1.55,2.68,'#767b69',1.0,'waiting','wait','Ліфтова зона безпечна. Не підходь до пасажира збоку, а прямуй до кнопок.',s=>{s.elevator.number='—';s.elevator.open=true});
monster('reflection','Друге відображення','У дзеркалі з’явився другий силует, а потім його бліда копія проступила біля стіни. Якщо дивитися на неї надто довго, вона починає наближатися. Відведи погляд і прямуй назад.',-1.52,5.04,'#979a90',1.04,'mirror','stare','Не вдивляйся надто довго. Відведи погляд від цієї постаті й відступай.',s=>s.mirror={mode:'double',label:''});
const clues={
 'note-7':{id:'note-7',title:'Записка з сьомого поверху',body:'Якщо звичне змінилося, ліфт підіймає тебе до виходу. Якщо все на місці, спускайся. Не довіряй номеру на табло.',x:-1.38,z:2.38},
 'photograph':{id:'photograph',title:'Пожовкла світлина',body:'На світлині той самий під’їзд, але навколо ліфта стоять люди, яких ніхто вже не пам’ятає. Число 13 написано на звороті.',x:1.50,z:5.26},
 'old-key':{id:'old-key',title:'Старий ключ',body:'На бирці вицвіла цифра 7. Тепер ти певен: будинок не забув, де твій дім. Треба лише згадати шлях.',x:-1.48,z:8.04},
 'missing-file':{id:'missing-file',title:'Архів зниклих',body:'У папці збережено імена тих, хто йшов проти правила ліфта. Останній рядок порожній. Вихід можливий, але коридор запам’ятовує помилки.',x:1.54,z:10.15}
};
function makeScene(floor=7,anomalyId=null,seed=0,context={}){
 const s=baseline(floor,seed);
 // Accept records as well as IDs; never invoke untrusted client-supplied callbacks.
 const key=typeof anomalyId==='string'?anomalyId:anomalyId?.id,a=byId.get(key);
 if(a&&!context?.reference){
  a.apply(s);
  s.anomaly={id:a.id,title:a.title,category:a.category,description:a.description,severity:a.severity};
 }
 const c=clues[context?.clueId]||((context?.clue&&typeof context.clue==='object'&&Number.isFinite(context.clue.x)&&Number.isFinite(context.clue.z))?context.clue:null);
 if(c&&!context?.reference)s.clue={...c};
 return s;
}
function seedHash(input){
 let h=2166136261;
 for(const ch of String(input??0)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}
 h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^(h>>>16))>>>0;
}
function idSet(input){if(input==null)return null;try{return new Set(Array.from(input,v=>typeof v==='string'?v:v?.id).filter(Boolean))}catch(_){return null}}
function pick(seed=0,unseen,recent){
 const available=idSet(unseen),excluded=idSet(recent)||new Set();
 let pool=available?anomalies.filter(a=>available.has(a.id)):anomalies.slice();
 if(!pool.length)pool=anomalies.slice(); // The whole collection has been exhausted.
 let safe=pool.filter(a=>!excluded.has(a.id));if(safe.length)pool=safe;
 return pool.length?pool[seedHash(seed)%pool.length]:null;
}
const monsters=Object.freeze(anomalies.filter(a=>a.id.startsWith('monster-')).map(a=>{
 const e=makeScene(13,a.id).entity;
 return Object.freeze({id:a.id,monsterId:e.monsterId,title:a.title,description:a.description,hint:e.hint,rule:e.rule,category:a.category,severity:a.severity});
}));
const api=Object.freeze({anomalies:Object.freeze(anomalies),monsters,categories:Object.freeze({...cat}),clues:Object.freeze(clues),baseline,makeScene,pick,seedHash});
if(typeof window!=='undefined')window.FLOOR13_DATA=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
