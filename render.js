/* ПОВЕРХ 13 — procedural first-person 3D. No external runtime or assets. */
(() => {
'use strict';
const HALL_SCALE=.77, mapZ=z=>z<=12?z*HALL_SCALE:12*HALL_SCALE+(z-12), mapPitch=(p,y)=>Math.atan2(Math.sin(p),Math.cos(p)*Math.hypot(Math.sin(y),Math.cos(y)*HALL_SCALE));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), hex=(c,f='#807f76')=>{let s=typeof c==='string'&&/^#[0-9a-f]{3,6}$/i.test(c)?c:f;if(s.length===4)s='#'+Array.from(s.slice(1),x=>x+x).join('');return [parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255]},
mul=(v,n)=>v.map(a=>a*n),add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1)),
color=c=>Array.isArray(c)?c:hex(c), shade=(c,k)=>mul(color(c),k), n=(x,d)=>Number.isFinite(+x)?+x:d, safe=(v,l=170)=>String(v??'').slice(0,l),
M={plain:0, plaster:1, tile:2, wood:3, metal:4, carpet:5, glass:6, glow:7, text:8, water:9, dark:10, checker:11, mirror:12, terrazzo:13},
VSH=`attribute vec3 aPos;attribute vec3 aNormal;attribute vec3 aColor;attribute vec2 aUv;attribute vec2 aMat;
uniform vec3 uEye;uniform vec3 uActorOffset;uniform vec2 uActorRot;uniform vec2 uActorAnim;uniform vec2 uYaw;uniform vec2 uPitch;uniform float uAspect;uniform float uZoom;
varying vec3 vPos;varying vec3 vNormal;varying vec3 vColor;varying vec2 vUv;varying vec2 vMat;varying vec3 vCam;
void main(){vec3 p=aPos;p.x+=sin(uActorAnim.x+p.y*3.)*uActorAnim.y*min(p.y,1.5);p.z+=sin(uActorAnim.x*1.7+p.x*6.)*uActorAnim.y*max(0.,1.-p.y);p=vec3(p.x*uActorRot.x-p.z*uActorRot.y,p.y,p.x*uActorRot.y+p.z*uActorRot.x)+uActorOffset;vec3 d=p-uEye;float xx=dot(d,vec3(uYaw.x,0.,-uYaw.y));float zz=dot(d,vec3(uYaw.y,0.,uYaw.x));float yy=d.y*uPitch.x-zz*uPitch.y;float depth=d.y*uPitch.y+zz*uPitch.x;
vPos=p;vNormal=vec3(aNormal.x*uActorRot.x-aNormal.z*uActorRot.y,aNormal.y,aNormal.x*uActorRot.y+aNormal.z*uActorRot.x);vColor=aColor;vUv=aUv;vMat=aMat;vCam=vec3(xx,yy,depth);
gl_Position=vec4(xx*uZoom/uAspect,yy*uZoom,1.0032*depth-.0601,depth);}`,
FSH=`precision mediump float;
uniform sampler2D uAtlas;uniform vec3 uEye;uniform vec3 uLight;uniform float uIntensity;uniform float uFlash;uniform float uHeight;uniform float uTime;uniform float uBrightness;uniform float uTransition;uniform float uAspect;uniform float uZoom;uniform float uMotion;
varying vec3 vPos;varying vec3 vNormal;varying vec3 vColor;varying vec2 vUv;varying vec2 vMat;varying vec3 vCam;
float hash(vec2 p){return fract(sin(dot(p,vec2(37.13,91.97)))*17931.319);}
float snoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec3 base=vColor;float m=vMat.x;float emissive=vMat.y;vec2 p=vUv;
if(m>7.5&&m<8.5){vec4 t=texture2D(uAtlas,p);if(t.a<.4)discard;base=t.rgb;}
else if(m>.5&&m<1.5){float tex=snoise(p*19.)*.11+snoise(p*2.8)*.16+hash(floor(p*132.))*.08;
float damp=smoothstep(.37,.62,snoise(vec2(p.x*.92,p.y*.27))) * (1.-smoothstep(.15,1.8,vPos.y));
float streak=smoothstep(.60,.83,snoise(vec2(p.x*12.,p.y*.39)));float peel=smoothstep(.78,.84,snoise(p*7.5)+snoise(p*28.)*.18);base*=.85+tex-damp*.49-streak*.19;base=mix(base,vec3(.36,.34,.27)*(.85+tex),peel*.48);}
else if(m>1.5&&m<2.5){vec2 tile=fract(p*2.15);float edge=min(min(tile.x,1.-tile.x),min(tile.y,1.-tile.y));float highlight=smoothstep(.036,.06,edge)*(1.-smoothstep(.06,.105,edge));base*=mix(.38,1.03,smoothstep(.012,.040,edge))*(.79+snoise(p*4.)*.24+hash(floor(p*130.))*.11)+highlight*.055;}
else if(m>2.5&&m<3.5){base*=.83+snoise(vec2(p.x*26.,p.y*.65))*.22+.045*sin(p.x*79.+snoise(p*4.)*6.);}
else if(m>3.5&&m<4.5){base*=.89+.14*snoise(vec2(p.x*40.,p.y*1.7))+.08*sin(p.x*64.);}
else if(m>4.5&&m<5.5){base*=.68+hash(floor(p*150.))*.34+snoise(p*5.)*.1;}
else if(m>5.5&&m<6.5){base*=.78+sin((p.x+p.y)*12.)*.10+snoise(p*7.)*.09;}
else if(m>8.5&&m<9.5){base*=.84+.10*sin(p.x*21.+sin(p.y*6.+uTime*.40*uMotion))+.14*snoise(p*3.);}
else if(m>12.5){vec2 slab=fract(p*1.3);float seam=min(min(slab.x,1.-slab.x),min(slab.y,1.-slab.y));float chips=hash(floor(p*96.));float chips2=hash(floor(p*53.+vec2(4.,6.)));base*=.81+snoise(p*4.)*.16+step(.86,chips)*.34-step(.90,chips2)*.27;base*=mix(.84,1.,smoothstep(.004,.014,seam));}
else if(m>11.5){float f=fract(p.x*5.5+(vPos.z-uEye.z)*.35);float ref=smoothstep(.15,.25,f)*(1.-smoothstep(.68,.76,f));float slit=1.-smoothstep(.032,.091,abs(p.y-.83));base*=.64+.30*ref+slit*.29+abs(sin(uEye.x*.45))*.12;}
else if(m>10.5){float k=mod(floor(p.x*1.8)+floor(p.y*1.8),2.);vec2 fc=fract(p*1.8);float edge=min(min(fc.x,1.-fc.x),min(fc.y,1.-fc.y));base*=mix(.42,1.38,k)*mix(.4,1.,smoothstep(.018,.04,edge));}
float f=min(1.,max(.10,uIntensity));vec3 normal=normalize(vNormal);float ceilingLight=.0;
for(int i=0;i<3;i++){float zz=(2.5+float(i)*4.)*.77;vec3 dr=vec3(0.,uHeight-.05,zz)-vPos;float dist=length(dr);float face=max(.22,dot(normal,dr/max(.01,dist)));ceilingLight+=face/(1.+dist*dist*.67);}
float len=length(vCam);float cone=pow(max(0.,vCam.z/max(len,.001)),44.);float fl=uFlash*cone/(.74+len*.10+len*len*.013);
float light=max(.032,(.15+ceilingLight*.84)*f)+fl*.96;
float forest=.12+smoothstep(.05,1.3,vPos.y)*.07;
vec3 rgb=base*(light*uLight + vec3(forest*.26,forest*.40,forest*.47))+base*emissive*.76;
if(m>8.5&&m<9.5)rgb+=vec3(.012,.022,.03)*fl;
float fog=1.-exp(-len*.048);rgb=mix(rgb,vec3(.015,.023,.031),fog*.79);
float edge=length(vec2(vCam.x*uZoom/uAspect,vCam.y*uZoom)/max(.001,vCam.z));rgb*=1.-smoothstep(.35,1.45,edge)*.37;
rgb=pow(max(rgb*uBrightness,vec3(0.)),vec3(.88));
rgb*=1.-clamp(uTransition,0.,1.);gl_FragColor=vec4(clamp(rgb,0.,1.),1.);}`;
function sized(canvas,quality){const rect=canvas.getBoundingClientRect?.(),w=Math.max(1,Math.round(rect?.width||canvas.clientWidth||canvas.width||390)),h=Math.max(1,Math.round(rect?.height||canvas.clientHeight||canvas.height||844)),dpr=typeof devicePixelRatio==='number'?devicePixelRatio:1,max=quality==='high'||quality===2?1.8:quality==='low'||quality===0?.8:1.28,d=Math.min(dpr,max,Math.sqrt(1700000/(w*h)));return {w,h,bw:Math.max(1,Math.round(w*d)),bh:Math.max(1,Math.round(h*d)),d}}
function makeAtlas(reuse){
 const cv=reuse||(typeof OffscreenCanvas==='function'?new OffscreenCanvas(1024,1024):document.createElement('canvas'));if(cv.width!==1024||cv.height!==1024){cv.width=1024;cv.height=1024;}const c=cv.getContext('2d');c.clearRect(0,0,1024,1024);let index=0;
 return {cv,write(title,body='',style='paper',fg='',bg=''){
  let id=index++%32,x=id%4*256,y=Math.floor(id/4)*128,w=256,h=128;
  c.clearRect(x,y,w,h);c.save();c.translate(x,y);
  let digital=style==='digital',label=style==='label',chalk=style==='chalk';c.fillStyle=bg||(digital?'#131c20':label?'#30383a':chalk?'#292e29':'#c7c3a3');c.fillRect(1,1,w-2,h-2);
  if(!digital){c.strokeStyle=label?'#61615b':'#767363';c.lineWidth=2;c.strokeRect(4,4,w-8,h-8)}
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg||(digital?'#ed7f59':label?'#dad7bd':chalk?'#b6a893':'#38392d');
  if(style==='buttons'){
   const tokens=String(title??'').trim().split(/\s+/).slice(0,9),cols=3,rows=Math.ceil(tokens.length/cols)||1,cw=78,ch=Math.min(37,Math.floor(115/rows));
   c.fillStyle='#5a6156';c.fillRect(1,1,w-2,h-2);
   for(let i=0;i<tokens.length;i++){let px=11+(i%cols)*cw,py=5+Math.floor(i/cols)*ch;c.fillStyle='#303b33';c.fillRect(px,py,cw-5,ch-4);c.strokeStyle='#9f9c86';c.strokeRect(px+1,py+1,cw-7,ch-6);c.fillStyle='#ded8be';c.font='700 '+(tokens[i].length>3?23:30)+'px monospace';c.fillText(tokens[i],px+(cw-5)/2,py+(ch-4)/2,cw-10);}
   c.restore();return [(x+.5)/1024,(1024-y-h+.5)/1024,(x+w-.5)/1024,(1024-y-.5)/1024];
  }
  let t=safe(title,42),lines=String(body??'').split('\n'),font=digital?69:label?61:25;
  if(t.length>8&&label)font=37;if(t.length>17)font=digital?31:21;if(t.length>27)font=16;
  c.font=(digital?'700 ':'600 ')+font+'px '+(digital?'monospace':'system-ui,sans-serif');
  c.fillText(t,w/2,body?30:64,w-18);
  if(body){c.font='19px system-ui,sans-serif';let wrapped=[];for(let ln of lines){let acc='';for(let word of ln.split(' ')){if(c.measureText(acc+' '+word).width>w-22&&acc){wrapped.push(acc);acc=word}else acc+=(acc?' ':'')+word}if(acc)wrapped.push(acc)}for(let k=0;k<Math.min(4,wrapped.length);k++)c.fillText(wrapped[k],w/2,56+k*19,w-14)}
  c.restore();return [(x+.5)/1024,(1024-y-h+.5)/1024,(x+w-.5)/1024,(1024-y-.5)/1024];
 }}
}
function builder(scene,atlas,monsterOnly=null){
 let vertices=[],faces=[],layer=0;let H=clamp(n(scene.ceiling?.height,2.65),1.9,4.3);
 function quad(points,col,mat=M.plain,em=0,uv=null,normal=null){col=color(col);const normv=normal||norm(cross(sub(points[1],points[0]),sub(points[2],points[0])));const a=uv||[0,0,Math.hypot(...sub(points[1],points[0])),Math.hypot(...sub(points[3],points[0]))];const coords=[[a[0],a[1]],[a[2],a[1]],[a[2],a[3]],[a[0],a[3]]];for(let i of [0,1,2,0,2,3])vertices.push(...points[i],...normv,...col,...coords[i],mat,em);faces.push({points,col,mat,em,uv:a,layer});}
 function tri(a,b,c,col,em=0){quad([a,b,c,c],col,0,em,[0,0,1,1]);}
 function box(x,y,z,w,h,d,col,mat=0,em=0,off=0){const lo=-w/2,hi=w/2,bo=-d/2,ba=d/2;let c=Math.cos(off),s=Math.sin(off),pt=(xx,yy,zz)=>[x+xx*c+zz*s,y+yy,z-xx*s+zz*c];let p=[pt(lo,0,bo),pt(hi,0,bo),pt(hi,0,ba),pt(lo,0,ba),pt(lo,h,bo),pt(hi,h,bo),pt(hi,h,ba),pt(lo,h,ba)];
 for(const [ix,k] of [[[0,4,5,1],.93],[[1,5,6,2],.78],[[2,6,7,3],.89],[[3,7,4,0],.86],[[4,7,6,5],1.06],[[0,1,2,3],.61]])quad(ix.map(i=>p[i]),shade(col,k),mat,em)
 }
 function cyl(x,y,z,r,h,col,mat=0,segments=12,r2=r,em=0){for(let i=0;i<segments;i++){let a=i*Math.PI*2/segments,b=(i+1)*Math.PI*2/segments,pt=(t,yy,rr)=>[x+Math.cos(t)*rr,y+yy,z+Math.sin(t)*rr];quad([pt(b,0,r),pt(a,0,r),pt(a,h,r2),pt(b,h,r2)],col,mat,em);tri([x,y+h,z],pt(b,h,r2),pt(a,h,r2),shade(col,1.07),em)}}
 function balloon(x,y,z,rx,ry,rz,col,em=0){let lat=7,lon=10;for(let j=0;j<lat;j++){let a=-Math.PI/2+j*Math.PI/lat,b=a+Math.PI/lat;for(let i=0;i<lon;i++){let p=i*Math.PI*2/lon,q=p+Math.PI*2/lon;const pt=(a,b)=>[x+Math.cos(a)*Math.cos(b)*rx,y+Math.sin(a)*ry,z+Math.cos(a)*Math.sin(b)*rz];quad([pt(a,q),pt(a,p),pt(b,p),pt(b,q)],col,0,em)}}}
 function beam(a,b,width,col,mat=0,em=0){let d=sub(b,a),right=norm(cross(d,Math.abs(norm(d)[1])>.9?[1,0,0]:[0,1,0])),up=norm(cross(right,d));right=mul(right,width*.5);up=mul(up,width*.5);const p=[add(add(a,right),up),add(sub(a,right),up),sub(sub(a,right),up),sub(add(a,right),up)],q=p.map(t=>add(t,d));for(let i=0;i<4;i++)quad([p[i],p[(i+1)%4],q[(i+1)%4],q[i]],col,mat,em);}
 const sideOf=x=>x<0?-1:1;
 function panel(side,z,y,w,h,col,mat=0,em=0,depth=.020){const x=side*(2.25-depth),a=z-side*w/2,b=z+side*w/2;quad([[x,y,b],[x,y,a],[x,y+h,a],[x,y+h,b]],col,mat,em,mat===M.text?null:[0,0,w,h],[-side,0,0]);}
 function label(side,z,y,w,h,title,body='',style='paper',bg='',fg='',depth=.05){const x=side*(2.25-depth),a=z-side*w/2,b=z+side*w/2,uv=atlas.write(title,body,style,fg,bg);quad([[x,y,b],[x,y,a],[x,y+h,a],[x,y+h,b]],'#fff',M.text,.19,uv,[-side,0,0])}
 function zlabel(z,x,y,w,h,title,body='',style='paper',bg='',fg=''){let side=z<1?1:-1,uv=atlas.write(title,body,style,fg,bg);quad([[x+side*w/2,y,z],[x-side*w/2,y,z],[x-side*w/2,y+h,z],[x+side*w/2,y+h,z]],'#fff',M.text,.2,uv,[0,0,side]);}
 function ring(side,x,y,z,r,col,segments=32,em=0){for(let i=0;i<segments;i++){let a=i*2*Math.PI/segments,b=(i+1)*2*Math.PI/segments;beam([x,y+Math.sin(a)*r,z+Math.cos(a)*r],[x,y+Math.sin(b)*r,z+Math.cos(b)*r],.025,col,0,em)}}
 // Eight separate low-poly monsters, all geometry real and shaded; no gore or sprite overlays.
 function monster(id){
  const B=box,E=balloon,T=beam;
  const boot=(x,z=0,c='#232827')=>{B(x,.025,z-.035,.16,.09,.29,c,M.wood);};
  const limb=(a,b,c,w,col)=>{T(a,b,w,col,M.carpet);T(b,c,w*.79,shade(col,.89),M.carpet);E(c[0],c[1],c[2],w*.44,w*.72,w*.40,'#8c8b77');};
  const eyes=(x,y,z,sep=.043,col='#b3c6bf',gl=.33)=>{for(let sign of [-1,1])E(x+sign*sep,y,z,.018,.014,.009,col,gl);};
  const coat=(y,w,h,d,c)=>{E(0,y+h*.69,0,w*.52,h*.35,d*.53,c);B(0,y,0,w*.90,h*.58,d,c,M.carpet);for(let i of [-1,1]){T([i*w*.14,y+h*.8,-d*.51],[i*w*.37,y+.015,-d*.52],.025,shade(c,1.25),M.carpet);T([i*w*.04,y+h*.89,-d*.54],[i*w*.17,y+h*.68,-d*.55],.033,shade(c,.75),M.carpet);}for(let k=0;k<4;k++)E(.01,y+.15+k*.14,-d*.56,.014,.014,.008,'#777c68');};
  const legs=(cx=0,h=.85,col='#303635')=>{for(let a of [-1,1]){T([cx+a*.13,.08,0],[cx+a*.12,h*.52,.035],.15,col,M.carpet);T([cx+a*.12,h*.52,.035],[cx+a*.11,h,0],.17,col,M.carpet);boot(cx+a*.13);}};
  if(id==='faceless'){
   legs(0,.82,'#2b3433');coat(.64,.62,.89,.34,'#545544');for(let a of [-1,1])limb([a*.30,1.42,0],[a*.39,1.10,.035],[a*.36,.78,-.065],.12,'#424639');
   E(0,1.66,0,.102,.16,.105,'#6b6b57');E(0,1.82,-.012,.135,.185,.127,'#c8c4aa'); E(0,1.825,-.123,.113,.151,.017,'#b7b9a4');
   // Hat brim casts a shadow over a completely blank face.
   E(0,1.97,.025,.18,.045,.15,'#383e37');E(0,2.015,.025,.132,.07,.113,'#353a32');
  }else if(id==='stair'){
   for(let a of [-1,1]){T([a*.23,.015,-.10],[a*.15,.79,.13],.075,'#1d262b');T([a*.15,.79,.13],[a*.09,1.46,.02],.10,'#262c2e');boot(a*.23,-.10);}
   E(0,1.72,.04,.16,.38,.10,'#273137');E(0,2.04,.04,.145,.20,.10,'#30383e');T([0,2.11,.05],[0,2.31,-.075],.075,'#4d5755');
   E(0,2.43,-.08,.105,.18,.11,'#4d5753');E(0,2.42,-.177,.088,.135,.015,'#131e23');eyes(0,2.45,-.189,.041,'#b7c9b9',.53);
   for(let a of [-1,1]){limb([a*.15,2.02,.04],[a*.45,1.25,-.11],[a*.27,.34,-.24],.077,'#263034');for(let j=0;j<3;j++)T([a*.27+(j-1)*.030,.34,-.24],[a*.31+(j-1)*.04,.14,-.29],.022,'#737b71');}
  }else if(id==='crawler'){
   E(0,.43,.05,.25,.23,.43,'#3f4b42');E(0,.42,-.26,.23,.18,.24,'#515b48');E(0,.33,-.46,.115,.12,.13,'#a4ad91');E(0,.34,-.56,.105,.086,.017,'#4c5345');eyes(0,.37,-.578,.046,'#d4d6bc',.36);
   for(let a of [-1,1]){limb([a*.18,.48,-.20],[a*.47,.30,-.38],[a*.52,.035,-.68],.105,'#505b4f');limb([a*.18,.45,.28],[a*.46,.59,.51],[a*.62,.03,.34],.105,'#465043');for(let j=0;j<3;j++)T([a*.51+(j-1)*.03,.055,-.68],[a*.54+(j-1)*.045,.025,-.77],.026,'#9aab91');}
   for(let i=0;i<6;i++)E(0,.63-Math.abs(i-2.5)*.018,-.24+i*.12,.053,.038,.058,'#697965');
  }else if(id==='doorman'){
   legs(0,.91,'#555b45');E(0,1.33,0,.25,.36,.16,'#5d6752');B(0,.68,0,.48,.13,.30,'#292e25',M.wood);
   for(let a of [-1,1]){T([a*.15,1.59,-.10],[a*.19,.99,-.165],.056,'#b6a77a',M.carpet);limb([a*.24,1.56,0],[a*.42,1.06,-.02],[a*.29,.85,-.19],.115,'#59634e');}
   E(0,1.79,-.025,.13,.17,.123,'#9b9982');E(0,1.865,.018,.154,.094,.14,'#4b5849');B(0,1.82,-.11,.30,.026,.22,'#3b453b',M.wood);eyes(0,1.78,-.139,.045,'#d4d9b7',.22);
   B(.30,.79,-.17,.17,.15,.08,'#2b3027',M.wood);for(let i=0;i<5;i++){T([.26+i*.026,.82,-.22],[.26+i*.026,.64-i*.009,-.24],.018,'#c0aa71',M.metal);B(.26+i*.026,.64-i*.009,-.24,.05,.025,.033,'#a59b6d',M.metal);}
  }else if(id==='mimic'){
   legs(-.09,.83,'#3a373d');legs(.18,.71,'#42454d');E(-.12,1.24,.015,.25,.39,.17,'#54505a');E(.18,1.12,.15,.22,.34,.16,'#3d474d');
   E(-.17,1.83,-.055,.13,.18,.125,'#a5a096');E(.23,1.58,-.09,.13,.19,.122,'#9b9e90');eyes(-.17,1.86,-.165,.043,'#dad1b0',.25);eyes(.23,1.52,-.202,.043,'#dad1b0',.32);
   T([.10,1.40,-.02],[.23,1.49,-.09],.09,'#6f776b');T([-.11,1.60,0],[-.165,1.68,-.04],.09,'#65635b');
   limb([-.35,1.51,0],[-.55,1.20,-.19],[-.18,1.28,-.40],.10,'#4d5059');limb([.35,1.36,.12],[.53,1.57,-.15],[.27,1.88,-.14],.095,'#454b55');limb([.07,1.48,.15],[.01,1.19,-.22],[-.39,.92,-.16],.075,'#58606b');
  }else if(id==='chalk'){
   for(let a of [-1,1]){T([a*.17,.05,0],[a*.12,.97,.04],.10,'#c2c5b1',M.plaster);T([a*.12,.97,.04],[a*.09,1.18,0],.13,'#b7bfaa',M.plaster);boot(a*.17,0,'#a4afa0');limb([a*.20,1.57,0],[a*.38,1.11,-.07],[a*.28,.76,-.11],.105,'#c9cab5');}
   E(0,1.37,0,.215,.38,.13,'#d4d2b8');E(0,1.92,-.045,.126,.185,.105,'#d3d5bd');E(0,1.92,-.135,.072,.085,.011,'#727e6e');eyes(0,1.96,-.142,.041,'#3b4a44',.04);
   for(let i=0;i<9;i++){let y=1.15+i*.073;T([-.18,y,-.112],[.10+(i%3)*.028,y+.028,-.13],.016,'#8b9482',M.plaster);}
  }else if(id==='elevator'){
   legs(0,.95,'#393d38');coat(.70,.49,.85,.31,'#706858');for(let a of [-1,1])limb([a*.23,1.49,0],[a*.25,1.08,0],[a*.25,.87,-.025],.095,'#655c50');
   E(0,1.75,.01,.125,.19,.118,'#a29c84');E(0,1.88,.025,.13,.09,.13,'#6a6957');eyes(0,1.77,-.107,.039,'#d8d3b0',.19);B(0,1.66,-.107,.072,.010,.012,'#4b5144');
   B(.355,.31,-.03,.30,.43,.27,'#414038',M.wood);B(.355,.735,-.03,.11,.035,.18,'#7c7158',M.metal);for(let a of [-1,1])B(.355+a*.09,.34,-.17,.02,.35,.01,'#8d7758',M.wood);
  }else{
   // Mirror-double: two intersecting profiles, uneven heights and offset limbs.
   for(let a of [-1,1]){let xx=a*.15,hh=a<0?1:1.12;legs(xx,.79*hh,'#425b60');E(xx,1.24*hh,.04*a,.225,.37*hh,.15,'#526e71');E(xx,1.76*hh,-.04,.12,.175*hh,.115,'#809e9b');eyes(xx,1.79*hh,-.141,.042,'#d3e0d1',.40);limb([xx+a*.19,1.46*hh,.04*a],[xx+a*.37,1.12*hh,-.04],[xx+a*.30,.75*hh,-.19],.09,'#597477');}
   for(let i=0;i<8;i++){let yy=.72+i*.17;T([-.32,yy,-.15],[.34,yy+.09,-.12],.014,'#9bb8b3',M.glass,.22);}
  }
 }
 if(monsterOnly){monster(monsterOnly);return finish();}
 const wall=scene.wall||{},wallC=wall.color||'#9a9c90',stripe=wall.stripe||'#607e7c',floor=scene.floorStyle||{},fc=floor.color||'#697875',light=scene.light||{},lc=light.color||'#f1ddaf',pattern={tile:M.tile,checker:M.checker,carpet:M.carpet,water:M.water,terrazzo:M.terrazzo}[floor.pattern]??M.tile;
 // Concrete shell, lower paint band, skirting, worn floor, ceiling seams.
 layer=-2;quad([[-2.25,0,0],[-2.25,0,12],[2.25,0,12],[2.25,0,0]],fc,pattern,0,[0,0,12,4.5],[0,1,0]);
 quad([[-2.25,H,0],[2.25,H,0],[2.25,H,12],[-2.25,H,12]],scene.ceiling?.color||'#a2a79d',M.plaster,0,[0,0,4.5,12],[0,-1,0]);
 for(let s of [-1,1]){layer=-2;let x=2.25*s;quad([[x,0,0],[x,0,12],[x,H,12],[x,H,0]],wallC,M.plaster,0,[0,0,12,H],[-s,0,0]);quad([[x-s*.006,0,0],[x-s*.006,0,12],[x-s*.006,1.12,12],[x-s*.006,1.12,0]],stripe,M.plaster,0,[0,0,12,1.12],[-s,0,0]);layer=-1;box(x-s*.029,.02,6,.064,.085,12,'#6b7065',M.terrazzo);box(x-s*.013,1.12,6,.022,.019,12,shade(stripe,.79));box(x-s*.033,H-.13,6,.042,.033,12,'#a3a79a',M.wood);
   // Limewash cracks, flaking green oil paint and original panel-joint hairlines.
   for(let i=0;i<29;i++){let zz=.24+(i*3.517+s*.37+12)%11.5,yy=.12+(i*.231+s*.05+1.0)%.925,a=.018+(i%4)*.014,hh=.021+(i%5)*.013,xx=x-s*.010;quad([[xx,yy,zz-a],[xx,yy,zz+a],[xx,yy+hh,zz+a*.32],[xx,yy+hh*.47,zz-a*.7]],i%5===0?'#77735e':shade(wallC,.82),M.plaster,0,null,[-s,0,0])}
   for(let i=0;i<16;i++){let zz=.28+(i*1.877+s*.42+13)%11.31,yy=.20+(i*.331+3.0)%1.90,w=.04+(i%5)*.017,h=.005+(i%4)*.007,xx=x-s*.012;quad([[xx,yy,zz-w],[xx,yy+.008,zz+w],[xx,yy+h,zz+w*.9],[xx,yy+h,zz-w*.9]],shade(yy<1.12?stripe:wallC,.63+(i%4)*.085),M.plaster,0,null,[-s,0,0])}
   // Old plaster patches around the service wiring and damp corners.
   for(let z of [1.13,7.77,11.13]){panel(s,z,1.98,.29,.17,shade(wallC,.88),M.plaster,0,.015);beam([x-s*.028,2.00,z-.13],[x-s*.028,2.00,z+.12],.008,shade(wallC,.74),M.plaster);}
   for(let z of [2.70,5.97,9.17]){
    // Thick bearing-wall piers define separate apartment alcoves, not a continuous corridor.
    box(s*2.025,0,z,.455,H,.23,wallC,M.plaster);box(s*2.012,.005,z,.47,1.105,.245,stripe,M.plaster);box(s*1.995,.015,z,.51,.085,.29,'#707268',M.terrazzo);
    box(s*1.785,1.12,z,.018,.020,.251,shade(stripe,.72),M.plaster);box(s*1.785,1.13,z,.016,H-1.15,.014,shade(wallC,.88),M.plaster);
   }
   // Painted cable duct over doorbells and exposed risers by the landing.
   beam([x-s*.053,2.22,.18],[x-s*.053,2.22,11.85],.027,'#a8a598',M.plaster);
   for(let z of [3.89,7.17,10.23]){box(x-s*.058,1.15,z,.105,.092,.078,'#c0b9a2',M.plaster);box(x-s*.116,1.173,z,.018,.036,.040,'#615b4c',M.wood);beam([x-s*.045,1.22,z],[x-s*.045,2.22,z],.012,'#a5a192',M.wood)}
   for(let z=0;z<12;z+=1.65){box(x-s*.017,H-.03,z,.025,.019,.025,'#363d39')}
   if(wall.damp!==false){for(let i=0;i<13;i++){const z=.58+(i*2.173)%11,y=.07+(i*.27)%1.62,a=.09+(i%4)*.055,h=.12+(i%3)*.17,x2=s*(2.25-.009);quad([[x2,y,z-a],[x2,y,z+a*.8],[x2,y+h,z+a*.56],[x2,y+h*.77,z-a*.63]],shade(y<1.12?stripe:wallC,.82+(i%3)*.05),M.plaster,0,null,[-s,0,0]);if(i%3===0)beam([x2,y+h,z],[x2,y+h+.10,z+.019],.004,shade(wallC,.66));}}
 }
 layer=-1;for(let z=1;z<12;z+=1.8){box(0,H-.034,z,4.46,.021,.018,'#6a6a62')}
 layer=-1;for(let z of [2.70,5.97,9.17]){box(0,H-.31,z,4.49,.31,.23,scene.ceiling?.color||'#c8c8b7',M.plaster);box(0,H-.318,z,3.52,.017,.26,'#8e9386',M.plaster);}
 layer=0;for(let z of [2.5,6.5,10.5]){
  // Round pressed-glass ceiling globe on a discoloured bakelite backplate.
  cyl(0,H-.062,z,.165,.055,'#62685f',M.metal,14,.18);
  balloon(0,H-.115,z,.142,.095,.142,lc,.80);
  for(let i=0;i<4;i++){let a=i*Math.PI/2,dx=Math.cos(a)*.142,dz=Math.sin(a)*.142;beam([dx,H-.045,z+dz],[dx*.72,H-.193,z+dz*.72],.012,'#656b61',M.metal)}
 }
 // Apartment end walls: metal elevator behind, stairs and courtyard window ahead.
 layer=-2;box(0,0,-.065,4.5,H,.13,wallC,M.plaster);
 // At the far end, the window wall is interrupted by the real, two-flight stairwell.
 box(-.87,0,12.045,2.76,H,.09,wallC,M.plaster);
 box(-.87,.005,11.983,2.76,1.12,.012,stripe,M.plaster);
 box(2.21,0,12.045,.09,H,.10,wallC,M.plaster);
 box(1.36,H-.29,12.045,1.79,.29,.13,wallC,M.plaster);
 // Lift wall is also two-colour oil paint with a rugged stone skirting.
 for(let z of [.011]){box(-1.46,.006,z,1.52,1.105,.018,stripe,M.plaster);box(1.46,.006,z,1.52,1.105,.018,stripe,M.plaster);}
 box(-1.46,.02,.04,1.52,.085,.065,'#6b7065',M.terrazzo);box(1.46,.02,.04,1.52,.085,.065,'#6b7065',M.terrazzo);layer=0;
 const elev=scene.elevator||{},ec=elev.color||'#777f72';
 // Narrow two-leaf Soviet passenger lift, painted portal and a small steel threshold.
 box(0,0,.045,1.26,2.14,.115,'#56564c',M.metal);
 box(0,0,.110,1.055,2.015,.035,elev.open?'#111818':ec,M.metal);
 for(let s of [-1,1]){box(s*.59,.03,.155,.076,2.06,.09,'#aaa89b',M.metal);box(s*.625,.08,.21,.032,1.96,.025,'#7b7b72',M.metal)}
 box(0,2.039,.155,1.22,.074,.083,'#aaa79a',M.metal);
 if(!elev.open){for(let s of [-1,1]){box(s*.251,.075,.155,.494,1.91,.037,shade(ec,s<0?1.07:.87),M.metal);box(s*.015,.08,.190,.021,1.91,.014,'#292e2b');let xx=s*.36;for(let j=0;j<3;j++)box(xx,.10+j*.04,.18,.18,.007,.014,shade(ec,.65),M.metal);}}
 else {for(let s of [-1,1])box(s*.485,.045,.18,.10,1.97,.04,ec,M.metal);box(0,.02,.26,1.02,.055,.22,'#424743',M.metal);if(elev.passenger)human(.11,.31,'#303238',.80,'neighbor')}
 box(0,.015,.27,1.13,.036,.23,'#898d84',M.metal);for(let i=0;i<4;i++)box(0,.053,.17+i*.046,1.10,.003,.007,'#434b48',M.metal);
 box(0,2.20,.065,.36,.25,.08,'#676a60',M.metal);zlabel(.113,0,2.247,.265,.16,elev.number??scene.display??scene.floor,'','digital','#272c28','#df6e42');
 // Landing call-button plate and a faded button-number strip preserving all lift anomalies.
 box(.84,.92,.07,.14,.30,.045,'#888a80',M.metal);box(.84,.945,.103,.092,.12,.022,'#3d4842',M.metal);balloon(.84,1.005,.124,.025,.026,.014,'#d0a45d',.28);
 zlabel(.10,.84,1.074,.102,.10,'⇧ / ⇩','','label');
 const eb=safe(elev.buttons??'1 2 3 4 5 6 7 8 9',55);
 box(.84,1.27,.104,.31,.38,.08,'#575d53',M.metal);
 zlabel(.151,.84,1.289,.285,.34,eb,'','buttons','#575d53','#e5dfc7');
 // Electrical meter cabinet, surface wiring and fuse windows, no invented mailbox bank on upper floor.
 box(-1.17,1.14,.045,.48,.65,.105,'#858b7b',M.metal);
 box(-1.17,1.17,.108,.43,.58,.043,'#929a89',M.metal);
 for(let q of [-1,1]){box(-1.17+q*.102,1.51,.138,.13,.15,.022,'#363d38',M.metal);box(-1.17+q*.102,1.54,.154,.102,.096,.009,'#a4ac97',M.glass);for(let j=0;j<3;j++)box(-1.17+q*.102+(j-1)*.024,1.574,.160,.014,.022,.004,'#4a4f48')}
 box(-1.17,1.34,.158,.027,.043,.021,'#454d43');zlabel(.164,-1.17,1.225,.19,.087,'⚡','','label','#a19a72','#3b3e31');
 beam([-1.17,1.81,.085],[-1.17,2.49,.085],.042,'#a5a79a',M.wood);
 // Courtyard window, rain-streaked glass and exterior scene. Frame and sill.
 const win=scene.window||{},wcol=win.color||'#557b90',view=win.view||'city';
 box(-.48,.61,11.916,1.82,1.80,.08,'#303c40',M.metal);
 let glow=view==='day'?0.6:view==='red'?.30:.08;
 box(-.48,.69,11.85,1.58,1.57,.04,view==='void'?'#071013':view==='red'?'#982e38':view==='day'?'#bccddd':view==='ocean'?'#285875':view==='forest'?'#243d38':view==='wall'?'#71756b':wcol,M.glass,glow);
 // Exterior silhouettes and lit windows inside a flush window recess.
 if(view==='city'||view==='day'){
   // Ordinary nine-storey slab blocks in the adjacent sleeping district.
   const day=view==='day';
   for(let i=0;i<3;i++){let xx=[-1.05,-.52,.08][i],ww=[.43,.52,.37][i],top=[1.61,1.99,1.74][i],bottom=.71,fac=day?['#9aa6a4','#b4b2a4','#9ea89e'][i]:['#435654','#51605c','#4d5c5b'][i];
    box(xx,bottom,11.816,ww,top-bottom,.012,fac,M.plaster,day?.18:.09);box(xx,top,11.807,ww+.012,.015,.01,shade(fac,.68),M.wood,.06);
    for(let k=0;k<9;k++){let yp=bottom+.025+k*(top-bottom-.025)/9;box(xx,yp-.016,11.807,ww,.008,.008,shade(fac,.68),M.plain);for(let j=0;j<3;j++){let wx=xx+(j-1)*ww*.27,lit=((i*13+k*7+j*3)%11)<3,cc=lit?'#e7bb78':day?'#677b7b':'#263b3b';box(wx,yp,11.802,ww*.16,.052,.007,cc,lit?M.glow:M.glass,lit?.55:.07);if(j===1){box(wx,yp-.003,11.793,ww*.22,.020,.007,shade(fac,.90),M.plaster);box(wx-.04,yp,11.791,.006,.047,.006,shade(fac,.67))}}}
   }
   for(let j=0;j<9;j++){let xx=-1.25+j*.19;box(xx,.71,11.784,.008,.065+(j%3)*.026,.005,'#24362f');}
  }
 if(view==='ocean'){for(let i=0;i<7;i++)box(-.48,.75+i*.09,11.82,1.45,.025,.006,i%2?'#97b9c9':'#395b7b',M.water,.20);box(-.48,1.58,11.82,1.48,.025,.008,'#b4b2a2',M.glow,.25)}
 if(view==='forest'){for(let i=0;i<6;i++){let xx=-1.12+i*.24;box(xx,.71,11.817,.025,.9+(i%3)*.18,.006,'#1a2023');for(let k=0;k<3;k++)tri([xx-.16,.84+k*.28,11.812],[xx+.16,.84+k*.28,11.812],[xx,1.32+k*.28,11.812],'#122925',.12)}}
 if(view==='wall')for(let i=0;i<5;i++)box(-.48,.75+i*.31,11.81,1.53,.018,.004,'#55574e');
 if(view==='red'){for(let i=0;i<4;i++)box(-1.12+i*.4,.72,11.82,.026,1.5,.01,'#411d25',M.plaster)}
 for(let x of [-1.30,-.48,.34]){box(x,.65,11.72,.077,1.77,.13,'#c3c5b3',M.wood);for(let k=0;k<5;k++)box(x+(k%2?.011:-.009),.74+k*.29,11.641,.021,.043,.007,'#898b76',M.wood)}for(let y of [.65,1.51,2.40])box(-.48,y,11.72,1.74,.069,.13,'#b7b9a5',M.wood);
 box(-.51,1.35,11.64,.10,.072,.032,'#aaa48a',M.metal);
 box(-.48,.61,11.64,1.93,.069,.30,'#a5afaa',M.plaster);
 if(win.caption)zlabel(11.57,-.48,.43,1.75,.17,win.caption,'','paper');
 // Real precast concrete stairwell: opening off the landing, lower and upper switchback flights.
 // Geometry extends beyond playable bounds; the inspection floor remains traversable.
 const rise=.155,run=.26,flightCount=10,midY=rise*flightCount,landingZ=14.85;
 layer=-4;
 box(.48,-3.15,13.82,.14,8.15,3.93,wallC,M.plaster);box(3.63,-3.15,13.82,.14,8.15,3.93,wallC,M.plaster);
 box(2.06,-3.15,15.76,3.3,8.15,.16,wallC,M.plaster);
 box(2.05,H+2.42,13.8,3.25,.12,3.9,'#969b8d',M.plaster);
 for(let xx of [.56,3.55])for(let yy of [-3.10,0,3.10])box(xx,yy,13.85,.021,1.12,3.85,stripe,M.plaster);
 for(let yy of [-3.10,0,3.10])box(2.06,yy,15.665,3.18,1.12,.02,stripe,M.plaster);
 layer=0;
 // Stair opening structural jambs and lintel, scuffed cast-concrete edges.
 box(.61,0,12.03,.16,H,.28,'#a5a495',M.plaster);box(.62,.005,12.03,.18,1.12,.29,stripe,M.plaster);
 box(2.22,0,12.03,.15,H,.28,'#a6a698',M.plaster);box(2.21,.005,12.03,.17,1.12,.29,stripe,M.plaster);
 box(1.42,H-.32,12.04,1.78,.28,.27,'#a7a79a',M.plaster);box(1.4,-.11,12.01,1.75,.11,.35,'#686c64',M.terrazzo);
 layer=-3;
 // Midlanding with exposed slab nosing; next flight turns back above the first.
 for(let y of [-midY,midY]){box(2.05,y-.17,15.25,3.02,.17,.96,'#777b72',M.terrazzo);box(2.05,y-.015,15.25,3.06,.015,.96,'#a0a196',M.terrazzo);box(2.05,y-.13,14.76,3.04,.13,.048,'#6c7068',M.plaster);}
 // Two narrow, opposing flights: one starts at this floor, the other comes from downstairs.
 const stair=(x,startY,startZ,direction,up,railX)=>{
   for(let i=0;i<flightCount;i++){const zz=startZ+direction*(i+.5)*run,yy=startY+up*i*rise,top=yy+(up>0?rise:0);
    box(x,top-.22,zz,1.39,.22,run+.008,'#909289',M.terrazzo);box(x,top+.003,zz-direction*(run/2-.025),1.42,.014,.046,'#b5b5a8',M.terrazzo);
    box(x,top-.10,zz-direction*run/2,1.36,.10,.011,'#666b64',M.plaster);
    if(i%2===0){beam([railX,top+.01,zz],[railX,top+.86,zz],.031,'#596653',M.metal);beam([railX+.013,top+.43,zz],[railX+.013,top+.50,zz+direction*.11],.017,'#74816a',M.metal);}
   }
   const a=[railX,startY+.90,startZ],b=[railX,startY+up*flightCount*rise+.90,startZ+direction*flightCount*run];beam(a,b,.065,'#654f42',M.wood);beam([a[0],a[1]-.52,a[2]],[b[0],b[1]-.52,b[2]],.030,'#52624f',M.metal);
 };
 stair(1.36,0,12.20,1,1,2.075);
 stair(2.84,0,12.20,1,-1,2.105);
 stair(2.84,midY,14.80,-1,1,2.105);
 stair(1.36,-midY,14.80,-1,-1,2.075);
 // Vintage thin steel landing rails and wooden handrail on the central stair well.
 for(let y of [-midY,midY]){for(let j=0;j<6;j++){let xx=.64+j*.57;beam([xx,y,14.84],[xx,y+.86,14.84],.031,'#596653',M.metal);}beam([.64,y+.89,14.84],[3.50,y+.89,14.84],.067,'#654f42',M.wood);}
 // Deep shaft, tall landing window above the half-landing and old cast iron radiator.
 box(2.06,2.17,15.64,1.67,1.75,.075,'#3b4d52',M.glass,.18);
 for(let xx of [1.25,2.06,2.87])box(xx,2.16,15.56,.075,1.77,.071,'#b0b1a1',M.wood);
 for(let yy of [2.16,3.01,3.89])box(2.06,yy,15.56,1.69,.075,.071,'#b0b1a1',M.wood);
 box(2.06,2.12,15.50,1.88,.073,.24,'#9b9d8e',M.plaster);
 for(let j=0;j<8;j++)box(1.46+j*.16,1.68,15.46,.075,.34,.14,'#8c9384',M.metal);
 layer=0;
 // The concrete guard-wall beside the descending flight is only waist-high at the portal.
 box(2.20,.005,12.33,.15,.12,.47,'#686f60',M.terrazzo);
 // Walled landing corner, old painted steel radiator and heating riser below the landing window.
 box(-.50,.10,11.45,1.27,.41,.025,'#8c9485',M.metal);
 for(let j=0;j<11;j++)box(-1.05+j*.109,.125,11.36,.056,.37,.15,'#a2a597',M.metal);
 beam([.12,.23,11.47],[.55,.23,11.47],.059,'#a2a597',M.metal);beam([.55,.10,11.47],[.55,H-.10,11.47],.053,'#a0a192',M.metal);
 // Hallway numbered doors and their anomalies. Jambs, peephole, panels, lock and handle.
 for(let d of scene.doors||[]){if(d.missing)continue;let s=d.side==='left'?-1:1;if(d.wrongSide)s=-s;let z=clamp(n(d.z,4),.65,11.3),w=clamp(n(d.width,.90),.35,2.05),h=clamp(n(d.height,2.05),.55,H-.09),co=d.color||'#617479',rot=clamp(n(d.rotation,0),-.7,.7),wood=['r1','l3','l2'].includes(String(d.id)),dm=wood?M.wood:M.metal,frameC=wood?'#655b48':'#4f5b51';
  for(let end of [-1,1])box(s*2.19,0,z+end*(w/2+.049),.14,h+.08,.09,frameC,dm);box(s*2.19,h+.01,z,.14,.08,w+.18,frameC,dm);
  panel(s,z,.012,w,h,d.open?'#0c1315':shade(co,.75),M.plain,0,.078);
  if(d.open){let hinge=z-w*.44;box(s*1.92,.045,hinge,.075,h-.07,w*.96,co,dm,0,s*.95)}
  else{if(Math.abs(rot)>.01){let X=s*2.10,q=(yy,zz)=>[X,h/2+(yy-h/2)*Math.cos(rot)-zz*Math.sin(rot),z+(yy-h/2)*Math.sin(rot)+zz*Math.cos(rot)];quad([q(.02,-w*.49),q(.02,w*.49),q(h-.03,w*.49),q(h-.03,-w*.49)],co,dm,0,null,[-s,0,0]);}else box(s*2.14,.025,z,.055,h-.055,w-.03,co,dm);
    // narrow decorative strips and scuffed kick plate
    panel(s,z,.037,w-.10,.11,shade(co,.63),M.metal,0,.14);
    if(wood){panel(s,z,h*.46,w*.76,h*.41,shade(co,.83),M.wood,0,.141);panel(s,z,.26,w*.76,h*.35,shade(co,.85),M.wood,0,.141);for(let yy of [.24,h*.46,h*.87])panel(s,z,yy,w*.81,.035,shade(co,1.22),M.wood,0,.146);}
    else{for(let j of [-1,1])panel(s,z+j*w*.34,.17,.015,h-.38,shade(co,1.15),M.metal,0,.14);for(let yy of [.18,h*.90])panel(s,z,yy,w*.80,.016,shade(co,.61),M.metal,0,.14);}
    // Hinge cylinders, aged lock escutcheon and a scuffed threshold.
    box(s*2.035,.02,z,.21,.04,w+.10,'#8b8172',M.terrazzo);for(let yy of [.25,h*.76])cyl(s*2.075,yy,z-(s<0?1:-1)*w*.46,.022,.10,'#7f8373',M.metal,7);
    let hd=d.handleSide??(s<0?'right':'left'),hz=z+(hd==='left'?-1:1)*w*.36;
    if(hd!=='none'){box(s*2.06,h*.45,hz,.12,.20,.045,'#424744',M.metal);box(s*2.01,h*.54,hz,.11,.035,.13,'#c5b99d',M.metal);}
    if(d.eye!==false){balloon(s*2.067,h*.72,z,.027,.028,.028,'#ac9867');balloon(s*2.040,h*.72,z,.015,.014,.014,'#232b28');}
  }
  if(d.label!==undefined){let plateWood=wood,plateColor=plateWood?'#80765a':(String(d.id).endsWith('2')?'#e0ded0':'#394745'),plateInk=plateWood?'#e9dfb4':(String(d.id).endsWith('2')?'#343b35':'#d7d9c3');label(s,z,Math.min(h-.30,h*.80),Math.min(.37,w*.54),.145,d.label,'','label',plateColor,plateInk,.20);}
  if(d.symbol)label(s,z,Math.min(h-.65,h*.58),Math.min(.58,w*.74),.34,d.symbol,'','chalk','#342d2b','#c6b59e',.205)
 }
 // Old painted distribution box on side wall, recessed glass and rusted hinges.
 box(-2.165,1.32,2.83,.14,.52,.32,'#8d9585',M.metal);panel(-1,2.83,1.37,.26,.42,'#798774',M.metal,0,.15);panel(-1,2.83,1.56,.18,.14,'#444d44',M.glass,0,.16);for(let k=0;k<3;k++)panel(-1,2.76+k*.07,1.61,.036,.054,'#a5a58c',M.glass,0,.17);panel(-1,2.93,1.43,.018,.056,'#414b40',M.metal,0,.17);
  // Household props as three-dimensional meshes, arranged against the walls.
 function human(x,z,col,scale=1,kind='figure',pose='',y0=0){let k=clamp(scale,.25,2.5),body=col||'#31393c',skin=kind==='shadow'?'#121719':kind==='child'?'#89766f':'#796e65',h=kind==='child'?1.10:1.70;h*=k;let arms=pose==='arms-up'||pose==='raised'?1:0;
   for(let s of [-1,1]){beam([x+s*.11*k,y0+.02,z],[x+s*.10*k,y0+h*.45,z+.03],.17*k,shade(body,.72));box(x+s*.12*k,y0+.01,z-.04,.17*k,.08*k,.24*k,'#242c2f')}
   balloon(x,y0+h*.56,z,.25*k,h*.22,.14*k,body);for(let s of [-1,1]){let a=[x+s*.20*k,y0+h*.68,z],b=[x+s*.34*k,y0+h*(arms?.93:.39),z+.05];beam(a,b,.13*k,body);balloon(b[0],b[1],b[2],.046*k,.067*k,.047*k,skin)}
   balloon(x,y0+h*.88,z,.105*k,.15*k,.10*k,skin);balloon(x,y0+h*.94,z+.022,.11*k,.087*k,.10*k,shade(body,.70));
   if(kind==='shadow'||kind==='figure'){balloon(x,y0+h*.887,z-.079,.078*k,.103*k,.025*k,'#181b1d')}else if(pose!=='back'){for(let i of [-1,1])balloon(x+i*.033*k,y0+h*.893,z-.095,.014*k,.012*k,.010*k,'#22292b')}
 }
 function prop(p){if(p.hidden)return;let x=n(p.x,0),z=n(p.z,0),y=n(p.y,0),sc=clamp(n(p.scale,1),.15,3),co=p.color||'#897665',kind=p.kind,side=p.side==='left'?-1:p.side==='right'?1:sideOf(x),B=(dx,dy,dz,w,h,d,c=co,m=0,em=0)=>box(x+dx*sc,y+dy*sc,z+dz*sc,w*sc,h*sc,d*sc,c,m,em),C=(dx,dy,dz,r,h,c=co,m=0,r2=r)=>cyl(x+dx*sc,y+dy*sc,z+dz*sc,r*sc,h*sc,c,m,12,r2*sc),S=(a,b,t,c=co,m=0)=>beam([x+a[0]*sc,y+a[1]*sc,z+a[2]*sc],[x+b[0]*sc,y+b[1]*sc,z+b[2]*sc],t*sc,c,m),variant=safe(p.variant,35);
  switch(kind){
   case'bench':for(let k of [-1,1]){B(0,0,k*.36,.31,.44,.07,'#5a605d',M.metal);B(0,.47,k*.37,.31,.065,.07,'#4a514d')}for(let i=0;i<3;i++)B((i-1)*.13,.44,0,.124,.07,.94,co,M.wood);B(side*.14,.69,0,.07,.22,.95,co,M.wood);break;
   case'plant':C(0,0,0,.19,.37,co,M.plaster,.25);C(0,.35,0,.24,.06,'#383c31',M.plaster);for(let i=0;i<7;i++){let a=i*2.41,xx=Math.cos(a)*.18,zz=Math.sin(a)*.18,hh=.55+(i%3)*.14;S([0,.39,0],[xx,hh,zz],.021,'#70836a');balloon(x+xx*sc,y+hh*sc,z+zz*sc,.15*sc,.062*sc,.083*sc,variant.includes('dead')?'#655749':shade(co||'#42724f',.75+(i%3)*.15))}break;
   case'mat':B(0,.012,0,.55,.023,.88,co,M.carpet);B(0,.037,0,.43,.006,.74,shade(co,.78),M.carpet);break;
   case'shoes':for(let i of [-1,1]){B(i*.105,.05,0,.17,.15,.29,co,M.wood);B(i*.105,.17,-.055,.16,.11,.15,shade(co,.83));B(i*.105,.015,0,.17,.035,.30,'#292e2d',M.metal)}break;
   case'bin':C(0,.025,0,.21,.55,co,M.metal,.25);C(0,.57,0,.25,.045,'#555c56',M.metal);B(0,.62,0,.12,.045,.07,'#4c5651');break;
   case'pipe':C(0,0,0,.06,H-.09,co,M.metal);B(0,.6,0,.19,.09,.18,'#464f4f',M.metal);S([0,.5,0],[-side*.28,.5,0],.085,co,M.metal);break;
   case'lamp':C(0,-.03,0,.16,.05,'#676d61',M.metal,.18);balloon(x,y-.105*sc,z,.135*sc,.085*sc,.135*sc,co||lc,.72);for(let i=0;i<4;i++){let a=i*Math.PI/2;S([Math.cos(a)*.137,-.025,Math.sin(a)*.137],[Math.cos(a)*.095,-.17,Math.sin(a)*.095],.010,'#666c60',M.metal)}break;
   case'frame':case'painting':case'notice':case'sign':{let yy=y||1.25;panel(side,z,yy-.24*sc,.62*sc,.45*sc,'#353e3b',M.wood,0,.045);label(side,z,yy-.21*sc,.56*sc,.39*sc,p.label??(variant|| (kind==='painting'?'◇':kind==='sign'?'СХОДИ':'ОГОЛОШЕННЯ')),'','paper',co,'#34382d',.071);break}
   case'parcel':case'box':B(0,0,0,.45,.37,.43,co,M.wood);B(0,.371,0,.075,.008,.44,'#aaa58c');B(0,.18,-.22,.25,.10,.005,'#c7bba4');break;
   case'chair':for(let a of [-1,1])for(let b of [-1,1])B(a*.19,0,b*.19,.05,.47,.05,'#5b5f57',M.metal);B(0,.44,0,.45,.07,.45,co,M.wood);B(side*.18,.51,0,.07,.39,.43,co,M.wood);break;
   case'stroller':for(let a of [-1,1])for(let b of [-1,1])balloon(x+a*.18*sc,y+.09*sc,z+b*.22*sc,.07*sc,.09*sc,.09*sc,'#22272a');B(0,.19,0,.39,.30,.61,co);B(0,.48,-.12,.34,.23,.33,shade(co,.76));for(let a of [-1,1])S([a*.18,.26,-.28],[a*.19,.90,-.45],.035,'#545c58',M.metal);S([-.19,.90,-.45],[.19,.90,-.45],.040,'#8b938c',M.metal);break;
   case'clock':{let yy=y||1.72;panel(side,z,yy-.23*sc,.46*sc,.46*sc,'#9da49a',M.plain,0,.07);label(side,z,yy-.15*sc,.37*sc,.30*sc,p.label||'23:41','','digital','','',.08);break}
   case'candle':C(0,0,0,.045,.25,'#c4bca1');C(0,.25,0,.013,.025,'#4e4636');balloon(x,y+.32*sc,z,.035*sc,.066*sc,.026*sc,'#f7b35e',1.0);break;
   case'radio':B(0,0,0,.38,.24,.22,co||'#484d49',M.metal);B(0,.055,-.116,.31,.10,.012,'#333e3b');B(-.08,.13,-.117,.12,.065,.013,'#b3a97e',M.glow,.13);S([.12,.24,.02],[.2,.58,.02],.012,'#a1a6a1',M.metal);break;
   case'keys':for(let i=0;i<3;i++){B(i*.045,.025,0,.035,.018,.10,'#a69d80',M.metal);B(i*.045,.04,-.04,.06,.015,.025,'#c8bc9b',M.metal)}break;
   case'umbrella':if(variant.includes('open')||sc>=1.2){for(let i=0;i<10;i++){let a=i*Math.PI/5,b=a+Math.PI/5;tri([x,y+.77*sc,z],[x+Math.cos(a)*.29*sc,y+.46*sc,z+Math.sin(a)*.29*sc],[x+Math.cos(b)*.29*sc,y+.46*sc,z+Math.sin(b)*.29*sc],co)}}S([0,.01,0],[side*.14,.80,.03],.028,co,M.metal);B(side*.14,.77,.03,.10,.07,.07,'#837a6a');B(side*.03,.12,.01,.11,.45,.12,co,M.carpet);break;
   case'doll':human(x,z,co,.29*sc,'child','',y);break;
   case'tape':B(0,.72,0,.13,.09,.75,co||'#c9b951');B(0,.81,0,.13,.045,.75,'#3c4540');break;
   case'bicycle':for(let w0 of [-.37,.37]){ring(side,x,.35*sc,z+w0*sc,.29*sc,'#292e2e',24);S([0,.35,w0],[0,.38,w0],.045,'#818c85',M.metal)}S([0,.33,-.37],[0,.70,0],.035,co);S([0,.70,0],[0,.33,.37],.035,co);S([0,.33,-.37],[0,.33,.37],.035,co);B(0,.70,-.04,.15,.07,.18,'#33393a');S([0,.48,.37],[0,.85,.39],.035,co);S([-.14,.85,.39],[.14,.85,.39],.03,'#545c55',M.metal);break;
   case'handprint':{let yy=y||1.31;panel(side,z,yy,.23*sc,.25*sc,co||'#513b39',0,0,.035);for(let i=0;i<5;i++)panel(side,z+(.09-i*.044)*sc,yy+.22*sc,.033*sc,(.10+((i+1)%3)*.05)*sc,co||'#513b39',0,0,.037);break}
   case'shadow':panel(side,z,y+.02,1.03*sc,1.70*sc,co||'#202529',M.dark,0,.021);break;
   case'puddle':B(0,.014,0,.78,.010,1.08,co||'#475f62',M.water,.06);break;
   default:B(0,0,0,.39,.35,.39,co,M.plaster);
  }
  if(p.label&&!['frame','painting','notice','sign','clock'].includes(kind)){let yy=Math.max(.13,y+.38*sc);label(side,z,yy,.52*sc,.18*sc,p.label,'','label','','',.065)}
 }
 for(let p of scene.props||[])prop(p);
 // Main mirror, analog clock and building notice, separate familiar landmarks.
 const mir=scene.mirror||{},mm=mir.mode||'normal';if(mm!=='none'){
  panel(-1,5.04,.68,.78,1.30,'#363f40',M.wood,0,.06);panel(-1,5.04,.75,.67,1.16,mm==='black'?'#0b1014':mm==='still'?'#b3b1a5':'#627979',mm==='black'||mm==='still'?M.glass:M.mirror,.045,.075);
  if(mm!=='black'){for(let i=0;i<4;i++)panel(-1,4.8+i*.14,.79,.04,1.08,mm==='still'?'#a1a19a':'#465a5e',M.glass,0,.078);panel(-1,5.04,1.68,.63,.03,'#becabe',0,.1,.078);}
  if(mm==='cracked'){let a=[-2.168,1.16,5.01];for(let end of [[-2.168,.78,4.75],[-2.168,1.89,5.27],[-2.168,1.63,4.73],[-2.168,.78,5.29]])beam(a,end,.009,'#b7c8c5',0,.25)}
  if(mm==='figure'||mm==='double'){for(let z of (mm==='double'?[4.88,5.21]:[5.04])){panel(-1,z,.81,.17,.64,'#2a3031',0,0,.084);balloon(-2.157,1.59,z,.006,.13,.104,'#262b2c');}}
  if(mir.label)label(-1,5.04,.78,.56,.18,mir.label,'','chalk','','',.088);
 }
 let clock=scene.clock||{},cy=2.05,cz=7.72;panel(1,cz,cy-.29,.58,.58,'#454e4c',M.wood,0,.06);panel(1,cz,cy-.24,.48,.48,'#b2b0a0',M.plain,.04,.085);ring(1,2.157,cy,cz,.23,'#46534e',28);
 let ct=safe(clock.time||'23:41',12).split(':'),hrs=+ct[0]||0,mins=+ct[1]||0,sg=clock.reverse?-1:1;
 for(let k=0;k<12;k++){let a=k*Math.PI/6;beam([2.151,cy+Math.cos(a)*.195,cz+Math.sin(a)*.195],[2.151,cy+Math.cos(a)*.215,cz+Math.sin(a)*.215],.014,'#4b5550')}
 for(let [a,r,ww] of (/^\d{1,2}:\d{2}$/.test(clock.time||'23:41')?[[(hrs%12+mins/60)*Math.PI/6*sg,.13,.024],[mins*Math.PI/30*sg,.19,.014]]:[]))beam([2.148,cy,cz],[2.148,cy+Math.cos(a)*r,cz-Math.sin(a)*r],ww,'#323b36');
 label(1,cz,cy-.375,.44,.14,(clock.time||'23:41')+(clock.reverse?' ↶':''),'','label','','',.10);
 const post=scene.poster||{};label(1,5.77,1.33,.75,.56,post.title??'БУДИНКОВИЙ КОМІТЕТ',post.body??'', 'paper',post.color||'#c4bca1','#353b32',.048);
 if(scene.clue){let p=scene.clue;box(n(p.x,0),.020,n(p.z,3),.32,.016,.27,'#d5c8aa');let uv=atlas.write(p.title||'Записка',p.body||'','paper');let xx=n(p.x,0),zz=n(p.z,3);quad([[xx-.155,.039,zz-.125],[xx+.155,.039,zz-.125],[xx+.155,.039,zz+.125],[xx-.155,.039,zz+.125]],'#fff',M.text,.1,uv,[0,1,0])}
 let e=scene.entity;if(e&&e.kind&&e.kind!=='none'&&e.kind!=='monster')human(n(e.x,0),n(e.z,5),e.color||'#343c3c',n(e.scale,1),e.kind,e.pose);
 return finish();
 function finish(){
 // Keep the logical movement/inspection coordinates unchanged while presenting a more compact,
 // physically plausible landing. Apply exactly the same world transform to vertices and eye.
 for(let i=0;i<vertices.length;i+=13){const zz=vertices[i+2],scale=zz<=12?HALL_SCALE:1;vertices[i+2]=mapZ(zz);const normal=norm([vertices[i+3],vertices[i+4],vertices[i+5]/scale]);vertices[i+3]=normal[0];vertices[i+4]=normal[1];vertices[i+5]=normal[2];}
 for(let f of faces)f.points=f.points.map(p=>[p[0],p[1],mapZ(p[2])]);
 return {vertices:new Float32Array(vertices),faces,H};
 }
}
function monsterPose(scene,player,opts){
 const e=scene?.entity;if(e?.kind!=='monster')return null;
 const t=opts.threat||{},id=safe(t.id||e.monsterId||'faceless',24).replace(/^monster[-_]/,'');
 const x=n(t.x,n(e.x,0)),z=n(t.z,n(e.z,5)),phase=t.phase||'idle',running=['chase','warning','retreat','caught'].includes(phase);
 const angle=Math.atan2(n(player.x,0)-x,mapZ(z)-mapZ(n(player.z,1))); // rotates local front (-z) toward eye
 const wave=opts.motion===false?0:running?(phase==='chase'?.045:.025):.009;
 return {id,x,z:mapZ(z),angle,phaseTime:n(opts.time,0)*(phase==='chase'?9:2.5),wave};
}
function posePoint(p,t){const x=p[0]+Math.sin(t.phaseTime+p[1]*3)*t.wave*Math.min(p[1],1.5),z=p[2]+Math.sin(t.phaseTime*1.7+p[0]*6)*t.wave*Math.max(0,1-p[1]),c=Math.cos(t.angle),s=Math.sin(t.angle);return[x*c-z*s+t.x,p[1],x*s+z*c+t.z];}
function compile(gl,type,src){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh)||'shader');return sh}
function createGL(gl,canvas){
 let program=gl.createProgram(),vs=compile(gl,gl.VERTEX_SHADER,VSH),fs=compile(gl,gl.FRAGMENT_SHADER,FSH);gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'link');gl.useProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);const buf=gl.createBuffer(),actorBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 const stride=13*4;function attributes(buffer){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [name,size,offset] of [['aPos',3,0],['aNormal',3,3],['aColor',3,6],['aUv',2,9],['aMat',2,11]]){let loc=gl.getAttribLocation(program,name);if(loc<0)continue;gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride,offset*4)}}attributes(buf);
 const uni={};for(let name of ['uEye','uYaw','uPitch','uAspect','uZoom','uAtlas','uLight','uIntensity','uFlash','uHeight','uTime','uBrightness','uTransition','uMotion','uActorOffset','uActorRot','uActorAnim'])uni[name]=gl.getUniformLocation(program,name);
 const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(uni.uAtlas,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
 let last=null,key='',mesh,atlas,actorId='',actorMesh;
 return {mode:'webgl',draw(scene,player,opts={}){
   let dim=sized(canvas,opts.quality);if(canvas.width!==dim.bw||canvas.height!==dim.bh){canvas.width=dim.bw;canvas.height=dim.bh}gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.012,.021,.026,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   if(!scene||!player)return;
   if(scene!==last){let newkey=JSON.stringify(scene);if(newkey!==key||!mesh){atlas=makeAtlas(atlas?.cv);mesh=builder(scene,atlas);key=newkey;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas.cv);}last=scene}
   const time=n(opts.time,0),motion=opts.motion!==false,fl=n(scene.light?.flicker,0),flick=motion?(1+clamp(fl,0,1)*.18*Math.sin(time*3.1+Math.sin(time*1.4)*2.4)):1;
   const y=clamp(n(player.y,1.63),.7,mesh.H-.2),rawYaw=n(player.yaw,0),yaw=Math.atan2(Math.sin(rawYaw),Math.cos(rawYaw)*HALL_SCALE),pitch=mapPitch(clamp(n(player.pitch,0),-1.4,1.4),rawYaw),asp=canvas.width/canvas.height,zoom=asp<.94? .91+asp*.25 :1.37;
   gl.uniform3f(uni.uEye,n(player.x,0),y,mapZ(n(player.z,1)));gl.uniform2f(uni.uYaw,Math.cos(yaw),Math.sin(yaw));gl.uniform2f(uni.uPitch,Math.cos(pitch),Math.sin(pitch));gl.uniform1f(uni.uAspect,asp);gl.uniform1f(uni.uZoom,zoom);gl.uniform3fv(uni.uLight,hex(scene.light?.color,'#fff1cb').map(x=>.35+.65*x));
   gl.uniform1f(uni.uIntensity,clamp(n(scene.light?.intensity,1),.1,2)*flick);gl.uniform1f(uni.uFlash,opts.flashlight===false?0:.82);gl.uniform1f(uni.uHeight,mesh.H);gl.uniform1f(uni.uTime,time);gl.uniform1f(uni.uBrightness,clamp(n(opts.brightness,1),.55,1.7));gl.uniform1f(uni.uTransition,clamp(n(opts.transition,0),0,1));gl.uniform1f(uni.uMotion,motion?1:0);attributes(buf);gl.uniform3f(uni.uActorOffset,0,0,0);gl.uniform2f(uni.uActorRot,1,0);gl.uniform2f(uni.uActorAnim,0,0);gl.drawArrays(gl.TRIANGLES,0,mesh.vertices.length/13);
   const actor=monsterPose(scene,player,opts);if(actor){if(actor.id!==actorId){actorMesh=builder({},null,actor.id);actorId=actor.id;gl.bindBuffer(gl.ARRAY_BUFFER,actorBuf);gl.bufferData(gl.ARRAY_BUFFER,actorMesh.vertices,gl.STATIC_DRAW);}attributes(actorBuf);gl.uniform3f(uni.uActorOffset,actor.x,0,actor.z);gl.uniform2f(uni.uActorRot,Math.cos(actor.angle),Math.sin(actor.angle));gl.uniform2f(uni.uActorAnim,actor.phaseTime,actor.wave);gl.drawArrays(gl.TRIANGLES,0,actorMesh.vertices.length/13);}
 },resize(){},destroy(){gl.deleteBuffer(actorBuf);gl.deleteBuffer(buf);gl.deleteTexture(texture);gl.deleteProgram(program)}};
}
function fallback(canvas){
 const c=canvas.getContext('2d');if(!c)return null;
 let prev=null,key='',mesh,atlas,grain=null,actorId='',actorMesh;
 try{const cv=typeof OffscreenCanvas==='function'?new OffscreenCanvas(100,100):document.createElement('canvas');cv.width=100;cv.height=100;let tx=cv.getContext('2d');let pix=tx.createImageData(100,100);let seed=197;for(let i=0;i<10000;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let v=(seed>>>24);pix.data[i*4]=pix.data[i*4+1]=pix.data[i*4+2]=v;pix.data[i*4+3]=90;}tx.putImageData(pix,0,0);grain=c.createPattern(cv,'repeat')}catch(_){}
 const clip=(points,near=.045)=>{let out=[];for(let i=0;i<points.length;i++){let a=points[i],b=points[(i+1)%points.length],A=a[2]>=near,B=b[2]>=near;if(A)out.push(a);if(A!==B){let t=(near-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,near])}}return out};
 return {mode:'canvas',draw(scene,player,opts={}){
  let d=sized(canvas,opts.quality),W=d.bw,H=d.bh;if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}c.setTransform(1,0,0,1,0,0);c.fillStyle='#141e24';c.fillRect(0,0,W,H);
  if(!scene||!player)return;
  if(scene!==prev){let k=JSON.stringify(scene);if(k!==key||!mesh){atlas=makeAtlas(atlas?.cv);mesh=builder(scene,atlas);key=k;const floor=scene.floorStyle||{};if(floor.pattern==='tile'||floor.pattern==='checker'||floor.pattern==='terrazzo'||!floor.pattern){const terra=floor.pattern==='terrazzo',gap=terra?1.18:.47,ink=terra?.88:.62;for(let z=.01;z<12;z+=gap){mesh.faces.push({points:[[-2.24,.004,mapZ(z)],[2.24,.004,mapZ(z)],[2.24,.004,mapZ(z+.008)],[-2.24,.004,mapZ(z+.008)]],col:shade(floor.color||'#697875',ink),mat:0,em:0,layer:-1})}for(let x=-2.20;x<2.25;x+=gap){mesh.faces.push({points:[[x,.004,mapZ(.01)],[x+.008,.004,mapZ(.01)],[x+.008,.004,mapZ(11.99)],[x,.004,mapZ(11.99)]],col:shade(floor.color||'#697875',ink),mat:0,em:0,layer:-1})}}}prev=scene}
  let eye=[n(player.x,0),clamp(n(player.y,1.63),.7,mesh.H-.2),mapZ(n(player.z,1))],rawYaw=n(player.yaw,0),yaw=Math.atan2(Math.sin(rawYaw),Math.cos(rawYaw)*HALL_SCALE),pitch=mapPitch(clamp(n(player.pitch,0),-1.4,1.4),rawYaw),cs=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),asp=W/H,zoom=asp<.94?.91+asp*.25:1.37,ratio=H*.5*zoom;
  const camera=p=>{let d=sub(p,eye),x=d[0]*cs-d[2]*sn,z=d[0]*sn+d[2]*cs;return [x,d[1]*cp-z*sp,d[1]*sp+z*cp]},project=p=>[W/2+p[0]*ratio/p[2],H/2-p[1]*ratio/p[2]],sceneLight=hex(scene.light?.color,'#fff1cb').map(x=>.35+x*.65),int=clamp(n(scene.light?.intensity,1),.08,2),bright=clamp(n(opts.brightness,1),.55,1.7),flash=opts.flashlight===false?0:.76;
  let frames=[],allFaces=mesh.faces,actor=monsterPose(scene,player,opts);
  if(actor){if(actor.id!==actorId){actorMesh=builder({},null,actor.id);actorId=actor.id;}allFaces=allFaces.concat(actorMesh.faces.map(f=>({...f,points:f.points.map(p=>posePoint(p,actor))})));}
  for(let f of allFaces){let pp=f.points.map(camera);if(pp.every(p=>p[2]<.045))continue;let cl=clip(pp);if(cl.length<3)continue;let dest=cl.map(project);if(dest.every(p=>p[0]<0)||dest.every(p=>p[0]>W)||dest.every(p=>p[1]<0)||dest.every(p=>p[1]>H))continue;let mid=f.points.reduce((s,p)=>add(s,mul(p,.25)),[0,0,0]),dm=camera(mid),dist=Math.hypot(...dm),nrm=norm(cross(sub(f.points[1],f.points[0]),sub(f.points[2],f.points[0]))),illum=0;
    for(let z of [2.5,6.5,10.5]){let l=sub([0,mesh.H-.08,mapZ(z)],mid),dl=Math.hypot(...l);illum+=Math.max(.20,dot(nrm,norm(l)))/(1+dl*dl*.70)}
    let fl=flash*Math.pow(Math.max(0,dm[2]/Math.max(.01,dist)),15)/(.8+dist*.13+dist*dist*.022),ll=.12+(int*(.28+illum*.94))+fl*.85+f.em*.73,fog=(1-Math.exp(-dist*.05))*.76;
    let cc=f.col.map((x,i)=>Math.round(clamp(Math.pow((x*ll*sceneLight[i]*(1-fog)+(.018+i*.006)*fog)*bright,.88),0,1)*255));frames.push({f,pp,dest,z:Math.max(.02,pp.reduce((z,p)=>z+p[2]/pp.length,0)),cc})
  }
  frames.sort((a,b)=>(a.f.layer||0)-(b.f.layer||0)||b.z-a.z);for(let q of frames){let dest=q.dest;c.beginPath();dest.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle='rgb('+q.cc.join(',')+')';c.fill();
   // Label atlas projected onto its original quad, no external assets.
   if(q.f.mat===M.text&&q.pp.every(p=>p[2]>=.045)&&q.pp.length===4){let v=q.pp.map(project),uv=q.f.uv;if(!uv)continue;let sx=uv[0]*1024,sy=(1-uv[3])*1024,sw=(uv[2]-uv[0])*1024,sh=(uv[3]-uv[1])*1024,p0=v[3],pX=v[2],pY=v[0];c.save();c.clip();c.globalAlpha=.70;c.transform((pX[0]-p0[0])/sw,(pX[1]-p0[1])/sw,(pY[0]-p0[0])/sh,(pY[1]-p0[1])/sh,p0[0],p0[1]);c.drawImage(atlas.cv,sx,sy,sw,sh,0,0,sw,sh);c.restore()}
  }
  if(grain){c.globalAlpha=.16;c.fillStyle=grain;c.fillRect(0,0,W,H);c.globalAlpha=1;}let grd=c.createRadialGradient(W*.5,H*.5,H*.10,W*.5,H*.5,Math.max(W,H)*.75);grd.addColorStop(0,'#00000000');grd.addColorStop(.44,'#00000020');grd.addColorStop(.75,'#02060a73');grd.addColorStop(1,'#03070be4');c.fillStyle=grd;c.fillRect(0,0,W,H);if(opts.transition){c.fillStyle='rgba(0,0,0,'+clamp(n(opts.transition,0),0,1)+')';c.fillRect(0,0,W,H)}
 },resize(){},destroy(){}};
}
function create(canvas){
 let impl=null,gl=null,alternate=null,contextLost=false;
 const makeFallback=()=>{let r=fallback(canvas);if(!r&&typeof document!=='undefined'){alternate=document.createElement('canvas');alternate.className=canvas.className;alternate.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';canvas.parentElement?.insertBefore(alternate,canvas.nextSibling);r=fallback(alternate)}return r};
 try{gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,preserveDrawingBuffer:false,powerPreference:'high-performance'})||canvas.getContext('experimental-webgl');if(gl)impl=createGL(gl,canvas)}catch(e){console.warn('Floor 13 WebGL fallback',e)}
 if(!impl)impl=makeFallback();
 canvas.addEventListener?.('webglcontextlost',e=>{e.preventDefault();contextLost=true;try{impl=makeFallback()}catch(_){}});canvas.addEventListener?.('webglcontextrestored',()=>{try{impl=createGL(gl,canvas);contextLost=false;alternate?.remove();alternate=null}catch(_){}});
 return {get mode(){return impl?.mode||'unavailable'},draw(scene,player,opts){if(impl)impl.draw(scene,player,opts||{})},resize(){impl?.resize?.()},destroy(){if(!contextLost)impl?.destroy?.();alternate?.remove();impl=null}};
}
window.FLOOR13_RENDERER=Object.freeze({create});
})();
