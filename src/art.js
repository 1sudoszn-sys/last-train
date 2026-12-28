// ---------- drawing: a slimy subway in clean cartoon outlines ----------
const cv=$('view'),g=cv.getContext('2d',{alpha:false}),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let K=1,HS=1,Q=1,DONE=false;
const touchUI=()=>$('race').classList.contains('touch');
let rs=11;const rnd=(a=1,b=0)=>{rs=rs*16807%2147483647;return b+(a-b)*rs/2147483647};
const TAG='Tag,"Comic Sans MS",cursive',BODY='Body,"Arial Narrow",Arial,sans-serif';
const DARK='#2b3442',PANEL='#364253',STEEL='#5b6a80',SLIME='#8fe04a',OOZE='#c98bff',LOWC='#ffd42e',TOPC='#ff4f93',COL=['#ffd42e','#ff4f93','#35c8ee','#9bf25a'];
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
// Dripping letters: slime glow, ink line, two-tone fill, shine and drips. Built once per word, then reused.
const PC=new Map();
function piece(text,size,col,col2=shade(col,.72),drip=1,glow='#9bf25a'){const key=[text,size,col,col2,drip,glow].join('|');if(PC.has(key))return PC.get(key);
 if(PC.size>90)for(const[k,v]of PC)if(!v.keep){PC.delete(k);if(PC.size<=60)break}
 const u=size/100,m=sheet(1,1).getContext('2d'),font=size+'px '+TAG;m.font=font;const tw=m.measureText(text).width;const w=tw+70*u,h=size*1.98,x=36*u,y=size*1.04,L=sheet(w,h),l=L.getContext('2d');
 l.font=font;l.lineJoin=l.lineCap='round';l.fillStyle=l.strokeStyle=col;l.lineWidth=(drip?4:3)*u;l.strokeText(text,x,y);l.fillText(text,x,y);
 const px=l.getImageData(0,0,L.width,L.height).data,low=X=>{for(let Y=L.height-1;Y>0;Y--)if(px[(Y*L.width+X|0)*4+3]>200)return Y;return 0};
 l.globalCompositeOperation='source-atop';l.fillStyle=col2;l.beginPath();l.moveTo(0,h);l.lineTo(0,y-size*.26);for(let X=0;X<=w;X+=size*.3)l.quadraticCurveTo(X+size*.08,y-size*(.42+rnd(.1)),X+size*.3,y-size*.26);l.lineTo(w,h);l.fill();
 l.fillStyle='#ffffffcc';for(let X=x;X<w-30*u;X+=size*rnd(.5,.28)){l.beginPath();l.ellipse(X,y-size*rnd(.62,.46),5*u,2.4*u,-.6,0,7);l.fill()}
 const C=sheet(w,h),c=C.getContext('2d'),st=(dx,dy,lw,q)=>{c.lineWidth=lw*u;c.strokeStyle=q;c.strokeText(text,x+dx*u,y+dy*u)};c.font=font;c.lineJoin=c.lineCap='round';
 const D=[];if(drip)for(let X=x+8*u;X<w-40*u;X+=size*rnd(.62,.25)){const Y=low(Math.round(X));if(Y>size*.6&&Y<size*1.2)D.push([X,Y-3*u,rnd(30,9)*u,rnd(5,3)*u])}
 const e=drip?15:13;st(0,3,e+17,shade(glow,.45));st(0,0,e+13,glow);st(0,0,e,INK);
 for(const[X,Y,l2,r]of D){c.strokeStyle=INK;c.lineWidth=(r+3.4*u)*2;c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y+l2);c.stroke()}
 c.drawImage(L,0,0);for(const[X,Y,l2,r]of D){c.strokeStyle=col2;c.lineWidth=r*1.7;c.beginPath();c.moveTo(X,Y-2*u);c.lineTo(X,Y+l2);c.stroke()}
 PC.set(key,C);return C}
function put(c,im,x,y,s=1,rot=0,a=1){c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=a;c.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);c.restore()}
// Quick marker doodles for the walls and the display
function doodle(c,kind,x,y,s,col,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineCap=c.lineJoin='round';const P=(p,w=5,shut)=>{c.beginPath();for(const a of p)c.lineTo(...a);if(shut)c.closePath();c.lineWidth=w;c.strokeStyle=col;c.stroke()};
 if(kind==='crown')P([[-24,14],[-28,-14],[-12,0],[0,-22],[12,0],[28,-14],[24,14]],5,1);
 if(kind==='star')P([[-20,20],[0,-26],[20,20],[-26,-8],[26,-8]],5,1);
 if(kind==='arrow'){P([[-90,16],[-50,-8],[-10,12],[40,0]],17);P([[18,-34],[66,-4],[26,32]],17)}
 c.restore()}
// ---------- the level art. Everything that never moves is painted once into tiles. ----------
function rect(c,x,y,w,h,fill,r=0,lw=4){const q=new Path2D;q.roundRect(x,y,w,h,r);ink(c,q,fill,lw)}
// a slime edge: a glossy strip with drips
function drips(x,y,w,col){const q=new Path2D,hi=new Path2D;q.moveTo(x-3,y-4);q.lineTo(x+w+3,y-4);q.lineTo(x+w+3,y+9);let X=x+w-rnd(26,8);while(X>x+18){const r=rnd(8,4),l=rnd(1)<.3?rnd(60,26):rnd(18,5);q.lineTo(X+r+6,y+10);q.quadraticCurveTo(X+r,y+11,X+r,y+15);q.lineTo(X+r,y+10+l);q.arc(X,y+10+l,r,0,Math.PI);q.lineTo(X-r,y+15);q.quadraticCurveTo(X-r,y+11,X-r-6,y+10);hi.moveTo(X-r*.3,y+10);hi.lineTo(X-r*.3,y+7+l);X-=r*2+rnd(120,30)}q.lineTo(x-3,y+9);q.closePath();return{q,hi,x,y,w,col}}
const wild=()=>MAP.sky===2,wallOf=y=>wild()?{base:'#3a6b55',dark:'#274b3d',lite:'#4f8a6c',ooze:MOSS}:MAP.sky?{base:'#2b2b45',dark:'#1f2036',lite:'#3c3d5e',ooze:'#8b94c4'}:y<1750?{base:'#788583',dark:'#687472',lite:'#87948f',ooze:OOZE}:{base:'#938f7c',dark:'#807c6a',lite:'#a19d89',ooze:SLIME};
let READY=false;const DECO=[],CAPS=[],CARS=[],PIPES=[],RODS=[];
function alien(c,s,col){c.save();c.scale(s,s);const q=soft([[-15,-10],[-13,-24],[13,-24],[15,-10],[9,8],[0,17],[-9,8]]);c.lineWidth=12;c.strokeStyle='#eef0e6';c.lineJoin='round';c.stroke(q);ink(c,q,col,3);for(const d of[-1,1]){c.save();c.translate(d*6.5,-6);c.rotate(d*.55);dot(c,0,0,3.6,6.4,INK);dot(c,-1,-2.4,1,1.8,'#fff');c.restore()}line(c,[[-3,8],[3,8]],1.8);c.restore()}
// posters, stickers, cracks, screens, faded tags
function prop(c,d){c.save();c.translate(d.x,d.y);c.rotate(d.r);c.scale(d.s,d.s);const W=wallOf(d.y),keep=rs;rs=d.seed;
 if(d.k==='crack'){c.strokeStyle=W.dark;c.lineCap=c.lineJoin='round';for(let j=0;j<3;j++){let x=0,y=0,a=rnd(6.3);c.beginPath();c.moveTo(0,0);for(let i=0;i<6;i++){a+=rnd(.8,-.8);x+=Math.cos(a)*24;y+=Math.sin(a)*24;c.lineTo(x,y)}c.lineWidth=4-j;c.stroke()}}
 if(d.k==='tag'){c.globalAlpha=.42;c.font='110px '+TAG;c.textAlign='center';c.fillStyle=c.strokeStyle='#3d3f3c';c.fillText(d.t,0,0);c.lineWidth=4;for(let i=0;i<4;i++){const x=rnd(110,-110);c.beginPath();c.moveTo(x,0);c.lineTo(x,rnd(60,20));c.stroke()}}
 if(d.k==='poster'){rect(c,-52,-68,104,136,'#cdd6bd',3,3);c.strokeStyle='#6f9c86';c.lineWidth=2;c.beginPath();c.arc(0,-18,28,0,7);c.moveTo(-28,-18);c.lineTo(28,-18);c.moveTo(0,-46);c.lineTo(0,10);for(const y of[28,38,48]){c.moveTo(-38,y);c.lineTo(38-rnd(34),y)}c.stroke();c.fillStyle='#e6e2cfd0';for(const x of[-50,50]){c.save();c.translate(x,-64);c.rotate(x<0?-.7:.7);c.fillRect(-20,-8,40,16);c.restore()}}
 if(d.k==='alien')alien(c,1.5,d.c);
 if(d.k==='screen'){rect(c,-70,-34,140,68,'#454f5d',8,4);rect(c,-60,-25,120,50,'#0f1d18',4,3);c.fillStyle='#7ddb5a';for(let i=0;i<4;i++)c.fillRect(-52,-18+i*10.5,rnd(100,34),4)}
 if(d.k==='vent'){rect(c,-62,-40,124,80,'#66727c',6,4);for(let i=0;i<4;i++)rect(c,-50,-29+i*16,100,8,'#39434f',3,2.4)}
 if(d.k==='splat'){const q=[];for(let i=0;i<14;i++){const a=i/14*TAU,z=i%2?rnd(30,20):rnd(58,36);q.push([Math.cos(a)*z,Math.sin(a)*z*.8])}ink(c,soft(q),W.ooze,3.4);dot(c,-12,-10,8,4.6,'#ffffff90');const x=rnd(16,-6);ink(c,tube([[x,16],[x,48],[x,rnd(110,70)]],t=>10-t*3),W.ooze,3.4);c.fillStyle=W.ooze;c.fillRect(x-4.6,10,9.2,18)}
 if(d.k==='mural')put(c,piece(d.t,d.z,d.a,undefined,1,W.ooze),0,0,1,0,.9);
 if(d.k==='arrow')doodle(c,'arrow',0,0,1.5,'#f1efe2b0');
 rs=keep;c.restore()}
function build(){for(const l of[DECO,CAPS,PIPES,RODS])l.length=0;rs=11;const caps=!MAP.sky;for(const d of PART)if(d.s)d.s.off=d.k==='grate'; // legs stand on solid floor, never on a grate
 const solid=(x,y,m=0)=>S.some(s=>s.k!=='grip'&&x>s.x-m&&x<s.x+s.w+m&&y>s.y-m&&y<s.y+s.h+m)||SL.some(s=>!s[4]&&x>s[0]&&x<s[2]&&y>slopeY(s,x)-m);
 if(wild())jungleBuild();if(caps||wild())for(const s of S)if((!s.k||wild()&&/^(bough|slab|stone|wreck|stump)$/.test(s.k))&&s.y>140&&s.y<MH-100&&s.k!=='stump')CAPS.push(drips(s.x,s.y,s.w,wallOf(s.y).ooze));
 // rods hold every beam up from whatever is above it
 for(const s of S)if(s.k==='grip')for(const x of[s.x+30,s.x+s.w-38]){let y=140;for(const l of[S,ONE])for(const q of l)if(q!==s&&q.k!=='grip'&&x>q.x&&x<q.x+q.w&&q.y+(q.h||28)<=s.y&&q.y+(q.h||28)>y)y=q.y+(q.h||28);
  // out in the open there is nothing to hang from, so they stand on legs
  if(wild()){if(y===140)y=0}else if(MAP.sky&&y===140)y=s.y+20;RODS.push(y>s.y?[x,y,floorAt(x,y+30)-y]:[x,y,s.y-y])}
 const add=(k,x,y,o={})=>DECO.push({k,x,y,s:1,r:0,seed:1+DECO.length*7919,R:150,...o});
 const words=['808','Bass','Loud','Rage','Jerk','Run','No sleep','Night ride'];
 if(caps)for(let y=300;y<MH-200;y+=330)for(let x=360;x<MW-300;x+=430){const X=x+rnd(150,-150),Y=y+rnd(110,-110),z=rnd(1);if(solid(X,Y,120)||Math.abs(Y-1750)<330)continue;const k=z<.27?'crack':z<.45?'tag':z<.57?'poster':z<.67?'alien':z<.75?'screen':z<.82?'vent':z<.93?'splat':'';if(k)add(k,X,Y,{s:k==='alien'?rnd(1.2,.8):rnd(1.35,.9),r:k==='screen'||k==='vent'||k==='splat'?0:rnd(.22,-.22),t:words[rnd(words.length)|0],c:rnd(1)<.5?'#8fdc5a':'#a584e0',R:k==='tag'?280:170})}
 for(const[t,x,y,z,a,r]of MAP.murals)add('mural',x,y,{t,z,a,r,R:t.length*z*.33+z});
 for(const[x,y,r]of MAP.arrows)add('arrow',x,y,{r});
 if(caps)for(let x=1700;x<MW-1200;x+=2150)for(const[a,b]of[[140,1560],[1940,3300]])if(!solid(x,b-260,40)&&!solid(x,a+400,40))PIPES.push([x,a,b]);
 for(let i=CARS.length;i<4;i++){const c=sheet(494*1.2,118*1.2),x=c.getContext('2d');x.scale(1.2,1.2);const r=i===3?[10,46,8,8]:10;rect(x,3,6,488,96,'#8d9aa8',r,5);x.fillStyle='#5fae3a';x.fillRect(6,76,482,10);for(let k=0;k<5;k++)rect(x,24+k*90,22,58,34,k%3===1?'#39434f':'#c9f28a',6,3.4);const d=drips(6,6,480,SLIME);x.lineWidth=5;x.strokeStyle=INK;x.stroke(d.q);x.fillStyle=SLIME;x.fill(d.q);put(x,piece(['Last Train','808 808','Get on','No brakes'][i],62,['#35c8ee','#ff86c0','#ffd42e','#ff5a4f'][i]),240,68,.86,-.03);CARS.push(c)}
 READY=true}
// Paints whatever is still in the world rectangle x0,y0,w,h.
function scene(c,x0,y0,w,h){const vis=(x,y,a,b)=>x+a>x0-8&&x<x0+w+8&&y+b>y0-8&&y<y0+h+8,x1=x0+w,y1=y0+h;if(MAP.sky)(wild()?jungleBack:yardBack)(c,x0,y0,w,h,vis);else{
 for(const[a,b]of[[0,1750],[1750,MH]])if(vis(x0,a,w,b-a)){const W=wallOf(a);c.fillStyle=W.base;c.fillRect(x0,a,w,b-a);
  for(let y=a+(a?190:140);y<b;y+=360){for(const[o,q]of[[0,W.dark],[5,W.lite]]){c.fillStyle=q;c.fillRect(x0,y+o,w,5)}}
  for(let x=Math.floor(x0/480)*480;x<x1;x+=480)for(let y=a+(a?190:140),i=0;y<b;y+=360,i++){const X=x+(i%2)*240;c.fillStyle=W.dark;c.fillRect(X,y,5,360);c.fillStyle=W.lite;c.fillRect(X+5,y,4,360);dot(c,X+30,y+30,6,6,W.dark);dot(c,X+450,y+30,6,6,W.dark)}}}
 // columns, lamps with a soft cone, loose cables
 if(!MAP.sky)for(let x=Math.floor((x0-80)/1280)*1280;x<x1+80;x+=1280)for(const[a,b,q]of[[140,1560,'#66716f'],[1940,3420,'#7b7766']])if(vis(x,a,76,b-a)){rect(c,x,a,64,b-a,q,0,5);c.fillStyle='#ffffff20';c.fillRect(x+9,a,9,b-a);rect(c,x-12,a,88,26,shade(q,.85),4,5)}
 for(const[x,a,b]of PIPES)if(vis(x-30,a,60,b-a)){rect(c,x-15,a,30,b-a,'#5d6b57',0,4);c.fillStyle='#ffffff28';c.fillRect(x-9,a,6,b-a);for(let y=a+200;y<b;y+=420)rect(c,x-22,y,44,26,'#6f7e67',5,4)}
 for(const d of DECO)if(vis(d.x-d.R,d.y-d.R,d.R*2,d.R*2))prop(c,d);
 if(!MAP.sky)for(const y of[140,1940])for(let x=Math.floor((x0-400)/1100)*1100+500;x<x1+400;x+=1100)if(x>400&&x<MW-500&&!(y===1940&&x>14900)&&vis(x-330,y,660,900)){const q=c.createLinearGradient(0,y,0,y+850);q.addColorStop(0,'#f4ffc840');q.addColorStop(1,'#f4ffc800');c.fillStyle=q;c.beginPath();c.moveTo(x-70,y+40);c.lineTo(x+70,y+40);c.lineTo(x+320,y+850);c.lineTo(x-320,y+850);c.fill();rect(c,x-5,y,10,26,INK,0,2);rect(c,x-76,y+24,152,18,'#f4ffc8',8,4.4)}
 if(!MAP.sky)for(const y of[134,1934])for(let i=Math.floor((x0-900)/420);i*420<x1+20;i++)if(!(y===1934&&(i*420>14500||i*420<700))){const a=i*420,b=a+520+(i*97%5)*60,z=70+(i*53%7)*22;if(!vis(a,y,b-a,z+20))continue;c.lineCap='round';for(const[lw,q]of[[13,INK],[7,['#8e3f39','#4b5668','#3d5140'][(i%3+3)%3]]]){c.lineWidth=lw;c.strokeStyle=q;c.beginPath();c.moveTo(a,y);c.quadraticCurveTo((a+b)/2,y+z*2,b,y);c.stroke()}}
 for(const[t,x,y]of MAP.signs)if(vis(x-200,y,400,70))sign(c,t,x,y,36);
 // track bed
 if(TR&&vis(TR.a,TR.bed-120,TR.b-TR.a,140)){c.fillStyle='#1d2430';c.fillRect(TR.a,TR.bed-120,TR.b-TR.a,120);for(let x=Math.max(TR.a+10,TR.a+10+Math.floor((x0-TR.a-60)/62)*62);x<Math.min(TR.b,x1);x+=62){c.fillStyle='#5b4a38';c.fillRect(x,TR.bed-16,34,16)}c.fillStyle=INK;c.fillRect(TR.a,TR.bed-21,TR.b-TR.a,12);c.fillStyle='#aab6c2';c.fillRect(TR.a,TR.bed-18,TR.b-TR.a,5)}
 // posts, open ramps, solid ramps
 const post=(x,y,z,a,q)=>{if(wild())return;const f=floorAt(x+a/2,y+30);if(vis(x,y,a,f-y))rect(c,x,y,a,f-y,q,0,3.4)};
 for(const s of ONE){if(s.k!=='grate'&&vis(s.x,s.y,s.w,900))for(const x of s.k?[s.x+40,s.x+s.w-60]:[s.x+18,s.x+s.w-28])post(x,s.y+10,0,s.k?20:10,s.k?'#4a5669':'#8b90a6')}
 for(const s of SL)if(vis(s[0],Math.min(s[1],s[3]),s[2]-s[0],600)){const b=Math.max(s[1],s[3]),q=wallOf(s[1]).ooze;if(s[4])for(let x=s[0]+60;x<s[2]-30;x+=130)post(x,slopeY(s,x)+4,0,14,'#4a5669');else{c.fillStyle=wild()?s[3]<3000?WOOD:EARTH:DARK;c.beginPath();c.moveTo(s[0],s[1]);c.lineTo(s[2],s[3]);c.lineTo(s[2],b+3);c.lineTo(s[0],b+3);c.fill()}
  for(const[w,k]of s[4]?[[32,INK],[24,STEEL],[9,q]]:[[21,INK],[13,q]]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';const o=s[4]&&w>9?13:5;c.beginPath();c.moveTo(s[0],s[1]+o);c.lineTo(s[2],s[3]+o);c.stroke()}}
 // solid ground: dark plates with rivets
 for(const s of S)if(vis(s.x,s.y,s.w,s.h)){
  if(/^(grip|car|gate|door|turn)$/.test(s.k)&&!(wild()&&s.k==='gate'))continue;if(s.k==='bench'||s.k==='kiosk'){stationSolid(c,s);continue}if(wild()){jungleSolid(c,s,x0,y0,x1,y1);continue}if(s.k!=='low'&&MAP.sky){yardSolid(c,s,x0,y0,x1,y1);continue}const a=Math.max(s.x,x0-20),b=Math.min(s.x+s.w,x1+20),m=Math.max(s.y,y0-20),n=Math.min(s.y+s.h,y1+20);
  c.strokeStyle=INK;c.lineWidth=10;c.strokeRect(s.x,s.y,s.w,s.h);c.fillStyle=DARK;c.fillRect(s.x,s.y,s.w,s.h);
  if(s.k==='low'){stripes(c,s.x,s.y+s.h-26,s.w,26);for(let x=s.x+Math.min(75,s.w/2);x<s.x+s.w;x+=270)put(c,piece('Slide',84,'#ff86c0'),x,s.y+s.h-100,Math.min(1,s.w/170),-.08);continue}
  c.fillStyle=PANEL;for(let x=Math.floor(a/240)*240;x<b;x+=240)for(let y=s.y+34;y<n;y+=150){const l=Math.max(x+10,s.x+10),r=Math.min(x+230,s.x+s.w-10),d=Math.min(y+138,s.y+s.h-10);if(r-l>30&&d-y>20&&d>m){c.beginPath();c.roundRect(l,y,r-l,d-y,8);c.fill()}}
  c.fillStyle='#212936';for(let x=Math.floor(a/240)*240;x<b;x+=240)for(let y=s.y+34;y<n;y+=150)if(x+22>s.x&&x+22<s.x+s.w-10&&y+16<s.y+s.h-12)dot(c,x+24,y+15,4.6,4.6,'#212936')}
 for(const[x,y,z]of RODS)if(vis(x,y,8,z))wild()?liana(c,x,y,z):rect(c,x,y,8,z,'#8b90a6',0,3);
 for(const q of CAPS)if(vis(q.x,q.y-8,q.w,100)){c.strokeStyle=INK;c.lineWidth=8;c.lineJoin='round';c.stroke(q.q);c.fillStyle=q.col;c.fill(q.q);c.fillStyle='#ffffff80';c.fillRect(q.x+10,q.y-1,q.w-20,3);c.strokeStyle='#ffffff60';c.lineWidth=2.4;c.lineCap='round';c.stroke(q.hi)}
 // decks, planks, beams, hurdles, slime
 for(const s of ONE)if(s.k!=='grate'&&vis(s.x-50,s.y-10,s.w+100,90)){if(wild())jungleDeck(c,s);else if(s.k){rect(c,s.x,s.y,s.w,28,STEEL,5,5);c.fillStyle='#ffffff30';c.fillRect(s.x+6,s.y+13,s.w-12,3);c.fillStyle='#39434f';for(let x=s.x+20;x<s.x+s.w-30;x+=46)c.fillRect(x,s.y+18,26,5);c.fillStyle=wallOf(s.y).ooze;c.fillRect(s.x+3,s.y+2,s.w-6,8)}else{rect(c,s.x,s.y,s.w,17,'#c98a3a',6,4.4);line(c,[[s.x+16,s.y+9],[s.x+s.w*.4,s.y+8]],2.4,'#94601f');line(c,[[s.x+s.w*.55,s.y+10],[s.x+s.w-18,s.y+9]],2.4,'#94601f')}}
 for(const s of S)if(vis(s.x-10,s.y-10,s.w+20,s.h+30)){if(s.k==='grip')(wild()?jungleBeam:stripes)(c,s.x,s.y,s.w,s.h);
  if(s.k==='car'){c.drawImage(CARS[0],s.x-4,s.y-6,s.w+8,s.h+12);for(const w of[50,100,280,330])ink(c,ball(s.x+w,s.y+s.h,10),'#8b90a6',4)}
  if(s.k==='gate'&&!wild()){rect(c,s.x,s.y,s.w,s.h,'#39434f',6,5);for(const[y,r]of[[20,10],[52,17]]){ink(c,ball(s.x+25,s.y+y,r),'#8b90a6',4);dot(c,s.x+25,s.y+y,r*.45,r*.45,SLIME)}}}
 for(const[x,y,w]of GOO)if(vis(x-20,y-20,w+40,50)){const q=new Path2D;q.moveTo(x,y+8);for(let i=0;i<=w;i+=w/9)q.quadraticCurveTo(x+i-w/18,y-(i%2?15:21),x+i,y-9);q.quadraticCurveTo(x+w+16,y+2,x+w,y+9);q.closePath();ink(c,q,wild()?'#d99a2e':'#6cc52f',5);for(let i=30;i<w-20;i+=62){ink(c,ball(x+i,y-10+(i%3)*2,8+(i%4)*2),wild()?'#ffd42e':'#a5ef62',2.6);dot(c,x+i-3,y-13+(i%3)*2,2.4,2.4,'#fff')}}}
// ---------- tiles: at most one is painted ahead of time per frame, so the picture never hitches ----------
const TW=1024,TH=768,TILES=new Map();let tileK=0;
function tile(i,j){const key=i+','+j;let c=TILES.get(key);if(c){TILES.delete(key);TILES.set(key,c);return c}
 c=TILES.size>=28?TILES.values().next().value:null;if(c)TILES.delete(TILES.keys().next().value);const z=tileK,w=Math.ceil((TW+4)*z),h=Math.ceil((TH+4)*z);if(!c||c.width!==w||c.height!==h)c=sheet(w,h);
 const x=c.getContext('2d',{alpha:!!MAP.sky});if(MAP.sky){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h)}x.setTransform(z,0,0,z,-(i*TW-2)*z,-(j*TH-2)*z);scene(x,i*TW-2,j*TH-2,TW+4,TH+4);TILES.set(key,c);return c}
function ground(L,U){if(tileK!==K){tileK=K;TILES.clear()}if(MAP.sky)sky(L,U);const a=Math.floor(L/TW),b=Math.floor((L+VW)/TW),m=Math.floor(U/TH),n=Math.floor((U+VH)/TH);
 for(let j=m;j<=n;j++)for(let i=a;i<=b;i++){const c=tile(i,j);g.drawImage(c,i*TW-2,j*TH-2,c.width/K,c.height/K)}
 if(U+VH>MH){g.fillStyle=wild()?EARTH:MAP.sky?'#241a45':'#2c3746';g.fillRect(L,MH-3,VW,U+VH-MH+3)}if(wild()&&U+VH>MAP.low){g.fillStyle=EARTH;if(L<0)g.fillRect(L,MAP.low,-L+3,MH-MAP.low);if(L+VW>MW)g.fillRect(MW-3,MAP.low,L+VW-MW+3,MH-MAP.low)} // the ground goes on below the track
 for(let j=m-1;j<=n+1;j++)for(let i=a-1;i<=b+1;i++)if(i>=0&&j>=0&&i*TW<MW&&j*TH<MH&&!TILES.has(i+','+j)){tile(i,j);return}}
// ---------- effects ----------
function burst(x,y,n,col,sp=300,kind='dot'){if(!G)return;if(calm)n=Math.ceil(n/4);for(let i=0;i<n&&G.fx.length<160;i++){const a=Math.random()*TAU,v=sp*(.3+Math.random()*.7);G.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,r:5+Math.random()*8,t:0,d:.35+Math.random()*.4,col,kind,gr:900})}}
function puff2(x,y,n,vx=0){if(!G)return;if(calm)n=Math.min(n,1);for(let i=0;i<n&&G.fx.length<160;i++)G.fx.push({x:x+(Math.random()-.5)*26,y:y-4,vx:vx*.4+(Math.random()-.5)*170,vy:-Math.random()*70,r:7+Math.random()*9,t:0,d:.28+Math.random()*.25,col:'#eef0e6',kind:'puff',gr:-60})}
// a painted crescent that sweeps past the racer
const arc=(p,d)=>{if(G&&!calm)G.fx.push({x:p.x+d*6,y:p.y-42,vx:p.vx*.5,vy:0,r:64,t:0,d:.3,col:CH[p.ch].tag,kind:'arc',gr:0,dir:d})};
// a flash step leaves colored copies of the pose behind
function ghost(p,t){const s=.8,c=sheet(240*s,240*s),x=c.getContext('2d');x.setTransform(s*SCALE,0,0,s*SCALE,120*s,180*s);drawRacer(x,p,t,0);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=.82;x.fillStyle=['#35c8ee','#a06be0','#9bf25a'][p.A.gi=((p.A.gi??-1)+1)%3];x.fillRect(0,0,c.width,c.height);G.fx.push({x:p.x,y:p.y,vx:0,vy:0,gr:0,r:0,t:0,d:.34,kind:'ghost',im:c})}
function vinyl(x,y,s,a,tilt,col){g.save();g.translate(x,y);g.rotate(tilt);g.scale(s*1.3,s*.42);g.beginPath();g.arc(0,0,40,0,7);g.fillStyle=INK;g.fill();g.lineWidth=5;g.strokeStyle='#fff';g.stroke();for(const r of[31,24]){g.beginPath();g.arc(0,0,r,0,7);g.lineWidth=2.4;g.strokeStyle='#6d7a90';g.stroke()}g.fillStyle='#ffffff99';for(const o of[0,Math.PI]){g.beginPath();g.moveTo(0,0);g.arc(0,0,37,a+o,a+o+.5);g.fill()}g.beginPath();g.arc(0,0,20,0,7);g.fillStyle=col;g.fill();g.lineWidth=3;g.strokeStyle=INK;g.stroke();g.restore()}
// one swirl picture, spun for every portal
let SWIRL=null;function swirl(){if(SWIRL)return SWIRL;const c=SWIRL=sheet(256,256),x=c.getContext('2d');x.translate(128,128);const q=x.createRadialGradient(0,0,6,0,0,126);q.addColorStop(0,'#f2ffd0');q.addColorStop(.35,'#8fe04a');q.addColorStop(1,'#2f8f2a');x.fillStyle=q;x.beginPath();x.arc(0,0,126,0,7);x.fill();x.lineCap='round';for(let k=0;k<7;k++){x.strokeStyle=['#d9ff9a','#5fbf33','#1f7a26'][k%3];x.beginPath();for(let i=0;i<=30;i++){const a=k/7*TAU+i*.13,r=10+i*3.75;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.lineWidth=k%3?9:6;x.stroke()}return c}
function portal(c,x,y,rx,ry,t){c.save();c.translate(x,y);c.scale(rx/126,ry/126);c.beginPath();c.arc(0,0,132,0,7);c.fillStyle=INK;c.fill();c.rotate(-t*3);c.drawImage(swirl(),-128,-128);c.rotate(t*7);c.globalAlpha*=.45;c.drawImage(swirl(),-90,-90,180,180);c.restore()}
function pop(s,x,y,col,size=60,who){if(HITS[s])sfx(HITS[s],{x,y});if(G&&who)G.pops=G.pops.filter(q=>!q.who);if(G&&G.pops.length<8)G.pops.push({s,x,y,t:0,col,size,who})}
function itemIcon(c,it,x,y,s=1,t=0){c.save();c.translate(x,y);c.scale(s,s);
 if(MOVES[it])moveIcon(c,it,t);
 else if(it==='swap'){ink(c,ball(0,0,24),'#7a4fd0',4);const o=Math.sin(t*4)*2;for(const[d,y,col]of[[1,-7,'#fff'],[-1,8,'#ffd42e']]){line(c,[[-11*d+o*d,y],[11*d+o*d,y]],8.5);line(c,[[4*d+o*d,y-6],[11*d+o*d,y],[4*d+o*d,y+6]],8.5);line(c,[[-11*d+o*d,y],[11*d+o*d,y]],4.4,col);line(c,[[4*d+o*d,y-6],[11*d+o*d,y],[4*d+o*d,y+6]],4.4,col)}}
 else if(it==='mic')micIcon(c,-3,-3,1.05,.7+Math.sin(t*4)*.08);
 else if(it==='diss')disc(c,0,0,1.05,Math.sin(t*3)*.4);
 else if(it==='merch')crate(c,0,4,1,Math.sin(t*4)*.06);
 else{const b=[];for(let i=0;i<18;i++){const a=i/18*TAU,r=i%2?17:26;b.push([Math.cos(a)*r,Math.sin(a)*r])}ink(c,hard(b),'#ff4f93',4);ink(c,ball(0,0,14),'#2c2833',3.4);const q=1+Math.max(0,Math.sin(t*9))*.12;dot(c,0,0,9.5*q,9.5*q,'#8b90a6');dot(c,0,0,4.2*q,4.2*q,'#ffd42e')}
 c.restore()}
// a small sign for each special move
function specialIcon(c,k,x,y,s=1,t=0){c.save();c.translate(x,y);c.scale(s,s);const w=Math.sin(t*4);
 if(k===0){const b=[];for(let i=0;i<16;i++){const a=i/16*TAU+t*2,r=i%2?13:25;b.push([Math.cos(a)*r,Math.sin(a)*r])}ink(c,hard(b),'#dfe3ea',3.4);ink(c,ball(0,0,8),'#a06be0',3)}
 if(k===1){ink(c,hard([[0,-25],[18,-3],[8,-3],[8,12+w*2],[-8,12+w*2],[-8,-3],[-18,-3]]),'#ff5a4f',3.6);line(c,[[-13,20],[13,20]],6);line(c,[[-13,20],[13,20]],2.6,LOWC)}
 if(k===2){c.save();portal(c,0,0,18,25,t);c.restore()}
 if(k===3){ink(c,soft([[-16,-6],[-14,-24],[14,-24],[16,-6],[17,20],[9,14],[4,22],[-3,14],[-9,22],[-17,18]]),'#eef0f7',3.4);dot(c,-5,-8,3,4.6,INK);dot(c,7,-8,3,4.6,INK)}
 if(k===4){ink(c,hard([[-22,-8],[-11,-8],[2,-20],[2,20],[-11,8],[-22,8]]),'#35c8ee',3.6);line(c,[[9,-9],[23,9]],7);line(c,[[23,-9],[9,9]],7);line(c,[[9,-9],[23,9]],3.6,'#ff5a4f');line(c,[[23,-9],[9,9]],3.6,'#ff5a4f')}
 if(k===5)cloud(c,0,2+w,.62);
 if(k===6){ink(c,soft([[-6,-24],[-6,-24],[6,-24],[6,-24],[6,-8],[19,14],[14,23],[-14,23],[-19,14],[-6,-8]]),'#dfe9ee',3.6);if(!HALO){c.save();c.clip(soft([[-9,-2],[9,-2],[18,13],[13,21],[-13,21],[-18,13]]));c.fillStyle=SLIME;c.fillRect(-24,2+w,48,24);c.restore();dot(c,-4,12,3,3,'#fff');dot(c,5,16,2,2,'#fff')}line(c,[[-9,-24],[9,-24]],4)}
 if(k===7){rect(c,-23,-17,46,34,'#454f5d',7,3.6);c.save();c.beginPath();c.rect(-17,-11,34,22);c.clip();for(let i=0;i<24;i++){c.fillStyle=['#fff','#1b2028','#ff8a3c','#8b90a6'][(i*7+(t*12|0))%4];c.fillRect(-17+(i%6)*6,-11+(i/6|0)*6,6,6)}c.restore();line(c,[[-10,-27],[0,-18],[10,-27]],3.4)}
 if(k>7)SIGNS[k-8](c,t,w);c.restore()}
function cloud(c,x,y,s,col='#ffc3dd',hi='#fff'){c.save();c.translate(x,y);c.scale(s,s);const q=new Path2D;for(const[a,b,r]of[[-28,2,14],[-12,-6,17],[9,-8,18],[28,2,14],[0,6,16]]){q.moveTo(a+r,b);q.arc(a,b,r,0,TAU)}c.lineWidth=8;c.strokeStyle=INK;c.stroke(q);c.fillStyle=col;c.fill(q);dot(c,-10,-11,8,4,hi);c.restore()}
const wheel=(c,x,y,r)=>{ink(c,ball(x,y,r),'#17151b',3);dot(c,x,y,r*.4,r*.4,'#cfd3dc')};
const SIGNS=[
 (c,t,w)=>{ink(c,ball(0,2,23),'#1d2430',4);c.lineWidth=6;c.strokeStyle='#ff4f93';c.beginPath();c.arc(0,2,15,2.5,6.9);c.stroke();line(c,[[0,2],[12+w,-9]],4.4,'#fff')},
 (c,t)=>{const s=Math.sin(t*8)*2;ink(c,soft([[-17,16],[-18,0],[-8,-8],[-6+s,-26],[6,-12],[12,-16],[18,2],[15,18],[0,24]]),'#ff8a1f',4);dot(c,1,12,8,10,'#ffd42e')},
 c=>ink(c,hard([[6,-26],[-15,4],[-2,4],[-8,26],[16,-6],[3,-6],[12,-26]]),'#ffd42e',4),
 (c,t,w)=>{ink(c,soft([[-27,0],[-10,-17],[10,-17],[27,0],[10,16],[-10,16]]),'#fff',4);dot(c,w*4,0,11,11,'#7a3fd0');dot(c,w*4,0,5,5,INK)},
 (c,t,w)=>{ink(c,hard([[-26,6],[26,6],[26,20],[-26,20]]),'#8b7a63',4);line(c,[[-2,6],[4,12],[-3,16],[2,20]],3);ink(c,soft([[-12,-24],[12,-24],[14,-6+w],[8,2+w],[-8,2+w],[-14,-6+w]]),'#e0a45c',4);line(c,[[-5,-6+w],[-5,1+w]],2.4);line(c,[[4,-6+w],[4,1+w]],2.4)},
 (c,t)=>{rect(c,-24,-14,44,28,'#1d2430',5,4);ink(c,hard([[21,-6],[27,-6],[27,6],[21,6]]),'#fff',3);for(let i=0;i<3;i++){c.fillStyle=SLIME;c.fillRect(-19+i*12.4,-9,9.4,18)}},
 c=>{for(const q of[[[-25,-9],[-2,-9],[-5,8],[-20,8]],[[2,-9],[25,-9],[20,8],[5,8]]])ink(c,hard(q),'#17151b',3.4);line(c,[[-4,-8],[4,-8]],5);line(c,[[-19,-4],[-13,-4]],3,'#fff');line(c,[[8,-4],[14,-4]],3,'#fff');line(c,[[-18,17],[18,17]],4,SLIME)},
 (c,t)=>{line(c,[[-24,18],[-4,2]],7,'#fff3b0');c.save();c.translate(7,-4);c.rotate(t*2);star(c,0,0,18,'#ffd42e',4);c.restore()},
 (c,t,w)=>{ink(c,tube([[-20,20],[8,20],[18,10],[4,2],[-12,-4],[-6,-16]],()=>11),'#f3e08a',4);ink(c,ball(-3,-17,11,9),'#f3e08a',4);dot(c,1,-19,2.4,3,INK);line(c,[[8,-15],[17+w,-17]],2.6,'#d3242e')},
 c=>{for(const x of[-13,0,13])ink(c,soft([[x+9,-24],[x+1,-4],[x-8,24],[x-3,2],[x+4,-14]]),'#fff',3.6)},
 (c,t)=>{ink(c,ball(0,0,23),'#dff4ff',4);for(let i=0;i<4;i++){const a=i*TAU/4;line(c,[[Math.cos(a)*15,Math.sin(a)*15],[Math.cos(a)*18,Math.sin(a)*18]],3)}line(c,[[0,0],[Math.sin(t)*13,-Math.cos(t)*13]],3.6);line(c,[[0,0],[8,4]],3.6,'#3a78c0')},
 (c,t,w)=>{for(const[l,q]of[[11,INK],[5.6,'#ffe27a']]){c.lineWidth=l;c.strokeStyle=q;c.beginPath();c.ellipse(0,-14+w,19,7,0,0,7);c.stroke()}ink(c,soft([[-14,0],[0,-5],[14,0],[12,16],[0,25],[-12,16]]),'#fff3b0',3.6);line(c,[[0,3],[0,16]],3.4,'#d99a2b');line(c,[[-6,8],[6,8]],3.4,'#d99a2b')},
 (c,t,w)=>{ink(c,soft([[-27,8],[-28,-6],[-15,-9],[-6,0],[6,0],[13,-8],[27,0],[27,9]]),'#2b63cf',4);ink(c,ball(-4,-10+w,8),'#d3242e',3.6);line(c,[[-1,-11+w],[4,-11+w]],3.4,'#dff4ff');wheel(c,-16,12,8);wheel(c,16,12,8)},
 (c,t,w)=>{c.save();c.rotate(w*.12);rect(c,-17,-24,34,48,'#25c9c9',5,4);c.fillStyle='#ff5f95';c.fillRect(-13,3,26,17);c.lineCap=c.lineJoin='round';for(const[l,q]of[[10,INK],[5,'#fff']]){c.lineWidth=l;c.strokeStyle=q;c.beginPath();c.arc(0,-7,7.4,3.3,7.4);c.lineTo(0,5);c.moveTo(0,13);c.lineTo(0,13.2);c.stroke()}c.restore()},
 (c,t,w)=>{const q=new Path2D;for(const[a,b,r]of[[-14,8,12],[2,10,13],[16,7,10],[-7,-6,12],[8,-9,13]]){q.moveTo(a+r+w,b);q.arc(a+w,b,r,0,TAU)}c.lineWidth=8;c.strokeStyle=INK;c.stroke(q);c.fillStyle='#9aa1ac';c.fill(q);dot(c,4,-12,6,5,'#c9ced6')}];
const HEADS=[];
const demo=ch=>({ch,x:0,y:0,vx:0,vy:0,ground:true,face:1,slide:false,stun:0,rope:null,wall:0,boosting:false});
function headIcon(ch){if(HEADS[ch])return HEADS[ch];const c=sheet(132,132),x=c.getContext('2d'),p=demo(ch);for(let i=0;i<40;i++)animate(p,1/60,.35);x.beginPath();x.arc(66,66,60,0,7);x.fillStyle=CH[ch].tag;x.fill();x.save();x.clip();drawRacer(sheet(1,1).getContext('2d'),p,.35,0);x.translate(62-p.A.hd[0]*1.4,74-p.A.hd[1]*1.4);x.scale(1.4,1.4);drawRacer(x,p,.35,0);x.restore();x.lineWidth=8;x.strokeStyle=INK;x.beginPath();x.arc(66,66,60,0,7);x.stroke();return HEADS[ch]=c}
function txt(s,x,y,size,col='#fff',al='left',f=BODY){g.font='600 '+size+'px '+f;g.textAlign=al;g.fillStyle=col;g.fillText(s,x,y)}
function label(s,cx,y,size,col='#fff',bg=INK){g.font='400 '+size+'px '+TAG;const w=g.measureText(s).width+size*1.1;g.fillStyle=INK;g.beginPath();g.roundRect(cx-w/2-3,y-3,w+6,size*1.45+6,size*.5);g.fill();g.fillStyle=bg;g.beginPath();g.roundRect(cx-w/2,y,w,size*1.45,size*.4);g.fill();txt(s,cx,y+size*1.08,size,col,'center',TAG)}
function sign(c,s,x,y,size){c.font='600 '+size+'px '+BODY;const w=c.measureText(s).width+size*1.5;rect(c,x-w/2,y,w,size*1.8,'#1d2430',8,5);c.fillStyle=SLIME;c.fillRect(x-w/2+5,y+5,w-10,5);c.textAlign='center';c.fillStyle='#fff';c.fillText(s,x,y+size*1.32)}
function stripes(c,x,y,w,h){rect(c,x,y,w,h,LOWC,4,5);c.save();c.beginPath();c.roundRect(x+2,y+2,w-4,h-4,3);c.clip();c.fillStyle=INK;for(let i=-h;i<w;i+=38){c.beginPath();c.moveTo(x+i,y+h);c.lineTo(x+i+h,y);c.lineTo(x+i+h+18,y);c.lineTo(x+i+18,y+h);c.fill()}c.restore()}
function fit(){stale=1;const W=innerWidth,H=innerHeight,tall=touchUI()&&H>W*1.1;$('race').classList.toggle('tall',tall);VW=2560;VH=1440;let w=Math.min(W,H*16/9);
 if(tall){w=W;if(lone()){VW=1250;VH=Math.min(1500,VW*H*.57/W)}}
 const h=w*VH/VW,d=Math.min(devicePixelRatio||1,1920/w)*Q;cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width=w+'px';cv.style.height=h+'px';K=cv.width/VW;HS=VW/1280*num(1280/w*.62,1,2.1);if(tall&&VW<2000)HS=VW/w*.62}
addEventListener('resize',fit);
const FRONT={dot:1,claw:1,shard:1};
function drawFx(back){for(const f of G.fx)if(f.t>=0&&!FRONT[f.kind]===back){const k=1-f.t/f.d,u=1-k;g.globalAlpha=1;
 // Third Eye: a huge eye opens behind the racer, its spiral turning
 if(f.kind==='eye'){const o=over(u*4)*(1-ease(sat((u-.72)/.28))),{x,y}=f.who;g.save();g.translate(x,y-58);g.scale(1,Math.max(.03,o));ink(g,soft([[-112,0],[-44,-72],[44,-72],[112,0],[44,68],[-44,68]]),'#fff',7);dot(g,0,0,44,44,'#7a3fd0');g.lineWidth=6;g.strokeStyle='#d9b8ff';g.beginPath();for(let i=0;i<34;i++){const a=i*.42+f.t*13,r=4+i*1.15;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke();dot(g,0,0,12,12,INK);g.restore();continue}
 // Slow Motion: a clock face winds down behind the racer
 if(f.kind==='clock'){const o=over(u*5)*(1-ease(sat((u-.74)/.26))),{x,y}=f.who,a=ease(sat(u*1.15));g.save();g.translate(x,y-58);g.scale(o,o);g.globalAlpha=.94;ink(g,ball(0,0,82),'#dff4ff',8);for(let i=0;i<12;i++){const q=i*TAU/12,r=i%3?66:58;line(g,[[Math.cos(q)*r,Math.sin(q)*r],[Math.cos(q)*71,Math.sin(q)*71]],i%3?4:7)}for(const[l,w,s,c]of[[60,7,15,INK],[38,9,2.6,'#3a78c0']]){const q=s*(1-(1-a)**2.4);line(g,[[0,0],[Math.sin(q)*l,-Math.cos(q)*l]],w,c)}dot(g,0,0,7,7,INK);g.restore();continue}
 // Quake: slabs of floor jump up one after another, running outward
 if(f.kind==='quake'){for(const[x,y,i,d]of f.s){const q=(f.t-i*.036)/.4;if(q<=0||q>=1)continue;const h=Math.sin(Math.PI*q**.6)*(76-i*5),b=[[x-30,y+3],[x-20+d*8,y-h*.72],[x+d*13,y-h],[x+18+d*6,y-h*.55],[x+30,y+3]];ink(g,hard(b),'#b9793f',5);g.fillStyle='#e0a45c';g.beginPath();g.moveTo(x-18,y);g.lineTo(x-12+d*8,y-h*.6);g.lineTo(x+d*11,y-h*.86);g.lineTo(x+2,y);g.fill();if(!calm&&q<.2&&Math.random()<HD*.5)burst(x,y-h,1,'#e0a45c',380)}continue}
 // Pounce: three claw marks rip across
 if(f.kind==='claw'){for(let j=0;j<3;j++){const a=ease(sat(u*4.4-j*.4)),b=ease(sat((u-.42-j*.05)*2.6)),q=[];if(a-b<.05)continue;for(let i=0;i<=8;i++){const z=mix(b,a,i/8);q.push([f.x+f.dir*(mix(-54,50,z)+(j-1)*25),f.y+mix(-62,56,z)-Math.sin(z*Math.PI)*-12])}for(const[w,c]of[[17,INK],[10,'#fff']])ink(g,tube(q,z=>Math.sin(Math.PI*mix(.06,.94,z))*w),c,.01)}continue}
 // a spent halo snaps into pieces
 if(f.kind==='shard'){g.lineCap='round';for(let i=0;i<9;i++){const a=i/9*TAU,r=ease(sat(u*1.5))*78,x=f.x+Math.cos(a)*(26+r),y=f.y-(i%3?52:112)+Math.sin(a)*(18+r*.8)+u*u*70,q=new Path2D;q.arc(0,0,15,-.5,.5);g.save();g.translate(x,y);g.rotate(a+u*7*(i%2?1:-1));g.scale(k**.5,k**.5);rim(q,6,i%2?'#ffe27a':'#fffbe0');g.restore()}continue}
 if(f.kind==='ghost'){g.globalAlpha=.75*k;g.drawImage(f.im,f.x-120,f.y-180,240,240);continue}
 if(f.kind==='ring'||f.kind==='wave'){const e=ease(1-k),y=f.kind==='ring'?.28:1;for(const[w,c]of[[10,INK],[5,f.col||'#fff']]){g.globalAlpha=sat(k*2);g.lineWidth=(w*k+1)*(y===1?2.4:1);g.strokeStyle=c;g.beginPath();g.ellipse(f.x,f.y,8+f.r*e,(8+f.r*e)*y,0,0,7);g.stroke()}continue}
 if(f.kind==='dome'){const R=f.r*ease(sat((1-k)*2.2));g.globalAlpha=.34*k;g.fillStyle=f.col;g.beginPath();g.arc(f.x,f.y,R,0,7);g.fill();for(const[w,c,q]of[[16,INK,1],[9,f.col,1],[5,'#fff',.72]]){g.globalAlpha=sat(k*2);g.lineWidth=w*k+1;g.strokeStyle=c;g.beginPath();g.arc(f.x,f.y,R*q,0,7);g.stroke()}continue}
 if(f.kind==='portal'){const e=Math.min(1,(1-k)*7,k*5);g.globalAlpha=1;if(e>.02)portal(g,f.x,f.y,f.r*.62*e,f.r*e,f.t);continue}
 if(f.kind==='crack'){g.globalAlpha=sat(k*2.5);g.lineCap=g.lineJoin='round';for(const[w,c]of[[8,INK],[3.6,'#fff']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();for(const[a,b,x]of[[-.35,.15,62],[-.1,.35,44],[.3,.1,36]])for(const d of[-1,1]){const z=ease(sat((1-k)*5));g.moveTo(f.x+d*8,f.y+4);g.lineTo(f.x+d*x*.5*z,f.y+4+x*b*z*.6);g.lineTo(f.x+d*x*z,f.y+4+x*(b+a*.3)*z)}g.stroke()}continue}
 if(f.kind==='arc'){const a=-1.9+ease(1-k)*2.6,b=Math.max(-1.9,a-1.7*Math.sin(Math.PI*Math.min(1,.15+(1-k)*.85)));g.save();g.translate(f.x,f.y);g.scale(f.dir,1);for(const[w,c]of[[1,f.col],[.4,'#fff']]){g.globalAlpha=.85*sat(k*2);g.fillStyle=c;g.beginPath();g.arc(0,0,f.r,b,a);g.arc(-9*w,0,f.r-13*w,a,b,true);g.fill()}g.restore();continue}
 g.globalAlpha=f.kind==='mist'?.55*k:1;g.beginPath();g.arc(f.x,f.y,Math.max(.1,f.kind==='mist'?f.r*(1.6-k*.6):f.r*k),0,7);if(f.kind!=='mist'){g.lineWidth=4;g.strokeStyle=INK;g.stroke()}g.fillStyle=f.col;g.fill()}g.globalAlpha=1}
let was=0,HD=1,slow=0;
function render(now){requestAnimationFrame(render);advance(now);const t=now/1000,gap=t-was,dt=Math.min(.05,gap||.016);was=t;if(!READY)return;mixer(dt);if(!$('menu').hidden)return menuFrame(dt,t);if(WATCH)return playTape(dt,t);if(!G||$('race').hidden)return;if(solo())pracPads();
 if(held()){if(stale){stale=0;draw(0,t)}return tape(dt,t)}
 // Too slow for this computer? Draw with fewer pixels. The race itself never changes.
 if(gap<.25&&G.time>0){slow+=(gap-slow)*.03;if(slow>1/42&&Q>.5){Q*=.8;slow=0;fit()}}
 // The game moves in 60 steps a second. Draw partway between the last two, so motion is even on any screen.
 const back=1-num((now-last)/1000*60*rate()+acc*60,-.6,1),keep=[],set=(o,k,v)=>{keep.push([o,k,o[k]]);o[k]=v},ease=(o,k,q)=>{const d=o[k]-o[q];if(Math.abs(d)<60)set(o,k,o[k]-d*back)};
 for(const p of G.ps){ease(p,'x','ox');ease(p,'y','oy')}ease(G,'cx','ox');ease(G,'cy','oy');set(G,'time',G.time-back/60);for(const f of G.fly)set(f,'t',f.t+back/60/SPD);for(const w of G.atk)if(w.m.v&&w.t>w.m.c+.02){set(w,'x',w.x-w.f*Math.cos(w.ang)*w.m.v*back/60);set(w,'y',w.y-Math.sin(w.ang)*w.m.v*back/60)}for(const r of[...G.rings,...G.merch])set(r,'t',r.t-back/60);for(const w of G.pulse)set(w,'t',w.t-back/60/SPD);
 for(const p of G.ps)if(p.hk)set(p.hk,'d',Math.max(1,p.hk.d+(p.hk.back?HIN:-HOUT)*back/60));
 try{draw(Math.min(.05,dt*rate()),t)}finally{for(const[o,k,v]of keep)o[k]=v}}
// how many particles to add this frame for a given number per second
const per=(n,dt)=>{n*=dt;return Math.floor(n)+(Math.random()<n%1)};
// everything that lives in the race, seen from L, U. The replay card draws its own little race with it.
function world(dt,t,m,L,U,vis){const T=G.time;
 // poses and effects run at screen speed; the simulation stays at its own fixed step
 for(const p of G.ps)if(!p.out){const ev=animate(p,p.frz>0?0:dt,t+p.i,G.phase==='won');for(const e of ev){heard(e,p);if(e==='land')puff2(p.x,p.y,6,p.vx);if(e==='slam'){puff2(p.x-18,p.y,4,-360);puff2(p.x+18,p.y,4,360);G.fx.push({x:p.x,y:p.y,vx:0,vy:0,gr:0,r:96,t:0,d:.32,kind:'ring'});if(p===m)G.shake=Math.max(G.shake,.24)}if(e==='jump')puff2(p.x,p.y,4);if(e==='kick')puff2(p.x-p.face*14,p.y-24,6);if(e==='long')puff2(p.x-p.face*14,p.y,8,-p.vx*.5);if(e==='pad'){puff2(p.x,p.y,5);burst(p.x,p.y-6,12,'#35c8ee',380)}
   if(e==='wallkick')puff2(p.x+p.A.ws*20,p.y-10,6,-p.A.ws*60);if(e==='switch')arc(p,p.face);if((e==='switch'||e==='hook')&&p.rope){p.A.rt=0;burst(p.rope.x,p.rope.y,wild()?9:5,wild()?GREENS[3]:LOWC,190)}
   if(e==='flash')puff2(p.x,p.y-8,7,-p.vx*.2);if(e==='sky')G.fx.push({x:p.x,y:p.y+3,vx:0,vy:60,gr:0,r:50,t:0,d:.34,kind:'ring'});if(e==='hero'){puff2(p.x-20,p.y,6,-420);puff2(p.x+20,p.y,6,420);G.fx.push({x:p.x,y:p.y,vx:0,vy:0,gr:0,r:0,t:0,d:.7,kind:'crack'},{x:p.x,y:p.y,vx:0,vy:0,gr:0,r:120,t:0,d:.4,kind:'ring'})}}
  p.A.rt=(p.A.rt??9)+dt;
  const gs=p.dash>0?34:p.A.sp===8&&p.A.spT<.4?84:p.under>0&&p.slide?130:p.slo>0&&Math.abs(p.vx)>140?52:0;if(gs&&!calm){if(Math.abs(p.x-(p.A.gx??1e9))>gs){p.A.gx=p.x;ghost(p,t+p.i)}}else p.A.gx=undefined;
  if(p.A.st==='wallrun')puff2(p.x+p.face*10,p.y-16,per(34,dt),-p.face*160);if(p.A.st==='power'){puff2(p.x+p.face*24,p.y,per(40,dt),p.vx*.4);if(Math.random()<dt*40)burst(p.x+p.face*26,p.y-3,1,LOWC,320)}if(p.chg>.1&&Math.random()<dt*(10+50*p.chg))burst(p.x+(Math.random()<.5?-1:1)*46,p.y-2,1,CH[p.ch].tag,300);if(p.ride>0)puff2(p.x-p.face*26,p.y,per(36,dt),-p.vx*.3);
  if(p.mosh>0&&Math.random()<dt*46)burst(p.x+(Math.random()-.5)*90,p.y-20-Math.random()*60,1,['#dfe3ea',CH[p.ch].tag][Math.random()*2|0],380);
  {const s=G.fly.find(f=>f.swap&&!f.done&&(f.q===p||f.by===p)&&f.t<.14);p.A.wp=num(p.A.wp+(s?dt/.13:-dt/.17),0,1)}
  if(p.A.st==='rocket'&&p.A.slam<.4)puff2(p.x,p.y+8,per(60,dt),-p.vx*.3);if(p.A.st==='ski')puff2(p.x+p.face*12,p.y,per(50,dt),-p.vx*.4);
  const v=Math.abs(p.vx);if(p.boosting&&!calm)for(let i=per(70,dt);i>0;i--)if(G.fx.length<160)G.fx.push({x:p.x-p.face*(16+Math.random()*24),y:p.y-12-Math.random()*50,vx:-p.vx*.1,vy:-20,r:9+Math.random()*10,t:0,d:.45,col:CH[p.ch].tag,kind:'mist',gr:60});
  if(p.slide&&v>150)puff2(p.x+p.face*16,p.y,per(26,dt),-p.vx*.5);if(p.ground&&p.vx*p.face<-150)puff2(p.x-p.face*18,p.y,per(40,dt),p.vx);else if(p.ground&&v>420)puff2(p.x-p.face*10,p.y,per(7,dt))}
 for(const f of G.fx){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=f.gr*dt;f.vx*=1-1.6*dt}G.fx=G.fx.filter(f=>f.t<f.d);for(const q of G.pops)q.t+=dt;G.pops=G.pops.filter(q=>q.t<.9);G.shake=Math.max(0,G.shake-dt*2.6);
 ground(L,U);if(MAP.night)dusk(L,U,t);if(RIDE)sprayed(t,dt,vis);
 // train, live rail, boost strips and lights are the only parts of the level that move
 const soon=trainSoon(T),tr=T>0&&train(T);if(tr&&vis(TR.a,TR.top-40,TR.b-TR.a,160)){g.save();g.beginPath();g.rect(TR.a,TR.top-60,TR.b-TR.a,TR.bed-TR.top+62);g.clip();const x=tr.f-TR.len,j=calm?0:Math.sin(t*40)*1.4;for(let i=0;i<4;i++)if(vis(x+i*500,TR.top,500,100)){g.drawImage(CARS[i],x+i*500+3,TR.top-7+j,494,118);for(const w of[60,110,390,440]){const X=x+i*500+w,a=tr.f/11;ink(g,ball(X,TR.bed-8,11),'#8b90a6',4);line(g,[[X-Math.cos(a)*7,TR.bed-8-Math.sin(a)*7],[X+Math.cos(a)*7,TR.bed-8+Math.sin(a)*7]],2.6)}}g.fillStyle='#fff2a840';g.beginPath();g.moveTo(tr.f-6,TR.top+52);g.lineTo(tr.f+430,TR.top-10);g.lineTo(tr.f+430,TR.top+108);g.lineTo(tr.f-6,TR.top+80);g.fill();ink(g,ball(tr.f-18,TR.top+64,8),'#fff6c8',3.4);g.restore()}
 if(RAIL&&vis(RAIL[0],RAIL[2]-60,RAIL[1]-RAIL[0],80)){for(const[w,q]of[[11,INK],[5,!calm&&Math.floor(t*14)%3===0?'#fff':'#59e0ff']]){g.strokeStyle=q;g.lineWidth=w;g.lineJoin='round';g.beginPath();for(let x=Math.max(RAIL[0]+6,Math.floor(L/24)*24);x<=Math.min(RAIL[1]-6,L+VW+24);x+=24)g.lineTo(x,RAIL[2]-12+(calm?(x/24%2)*6:Math.sin(x*1.7+Math.floor(t*14)*2)*9));g.stroke()}}
 for(const s of STRIP)if(vis(s.x,s.y-10,s.w,24)){rect(g,s.x,s.y-4,s.w,17,'#0e4f66',8,5);const d=s.y<1750?-1:1,o=calm?0:((t*90)%40);g.fillStyle='#59e0ff';g.beginPath();for(let i=0;i<s.w/40;i++){const x=s.x+(((i*40+o*d)%s.w)+s.w)%s.w;if(x<s.x+s.w-24&&x>s.x+5){g.moveTo(x+(d>0?0:17),s.y-1);g.lineTo(x+(d>0?17:0),s.y+4.5);g.lineTo(x+(d>0?0:17),s.y+10)}}g.fill()}
 if(wild())falls(t,vis);drawParts(t,vis);if(wild())vines(dt,vis);
 if(TR)for(const x of[TR.a,TR.b]){const q=x+(x===TR.a?-30:30);if(vis(q,3200,20,120)){rect(g,q-6,TR.top-88,12,76,'#8b90a6',0,3.4);ink(g,ball(q,TR.top-96,17),soon&&Math.floor(t*6)%2?'#ff4b3e':'#5b1b17',5)}}
 // mixtape pickups
 BOX.forEach(([x,y],i)=>{if(G.box[i]<=T&&vis(x-50,y-50,100,100)){const o=calm?0:Math.sin(t*3+i)*6,q=t*3;g.save();g.translate(x,y+o);g.rotate(calm?0:Math.sin(t*2+i)*.09);g.scale(1.25,1.25);HC=SLIME;HALO=9;rect(g,-30,-20,60,40,'#fff',7);HALO=0;HC='#fff';rect(g,-30,-20,60,40,['#ff4f93','#35c8ee','#ffd42e','#ff8a3c'][i%4],7);rect(g,-22,-12,44,20,'#fff',4,3);for(const X of[-10,10]){dot(g,X,-2,6.5,6.5,INK);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(X-Math.cos(q)*4,-2-Math.sin(q)*4);g.lineTo(X+Math.cos(q)*4,-2+Math.sin(q)*4);g.stroke()}g.restore()}});
 for(const b of G.merch)if(b.t>0&&vis(b.x-40,b.y-60,80,80)){const k=sat(b.t/.28),z=k<1?1:1+Math.sin(sat((b.t-.28)/.2)*Math.PI)*-.14;g.save();g.translate(b.x,mix(Math.min(b.y0,b.y),b.y,k*k)+2);g.scale(2-z,z);HALO=7;crate(g,0,-16,1,(1-k)*2);HALO=0;crate(g,0,-16,1,(1-k)*2);g.restore()}
 // fields of static
 for(const f of G.fires)if(vis(f.x-30,f.y-60,60,60)){flame(f.x,f.y,over(f.t*4.4)*ease(sat((2.6-f.t)*2.2))*40*(.8+f.w*.035),t,f.w,(f.d||0)*-.9*Math.exp(-f.t*3.6));if(!calm&&G.fx.length<130&&Math.random()<dt*.8)G.fx.push({x:f.x,y:f.y-30,vx:(Math.random()-.5)*60,vy:-120,gr:-160,r:4.5,t:0,d:.55,col:'#ffb02e',kind:'dot'})}
 for(const z of G.zones)if(!z.smoke&&vis(z.x-280,z.y-320,560,560)){const k=sat(z.t*3)*sat((4.5-z.t)*6),n=Math.floor(t*16);g.save();g.beginPath();g.arc(z.x,z.y-40,270*k,0,7);g.globalAlpha=.3;g.fillStyle='#1b2028';g.fill();g.clip();g.globalAlpha=.75;for(let i=0;i<70;i++){const h=(i*7919+n*104729)%99991;g.fillStyle=['#fff','#ff8a3c','#8b90a6'][h%3];g.fillRect(z.x-270+h%540,z.y-310+(h*31)%540,18+h%46,5)}g.restore();g.globalAlpha=k;g.lineWidth=6;g.strokeStyle='#ff8a3c';g.setLineDash([26,18]);g.lineDashOffset=-t*80;g.beginPath();g.arc(z.x,z.y-40,270*k,0,7);g.stroke();g.setLineDash([]);g.globalAlpha=1}
 // the 808 lettering goes behind the racers so it never hides them
 const pops=low=>{for(const q of G.pops)if((q.s==='808!')===low){if(q.who){q.x=q.who.x;q.y=q.who.y-190}const s=q.t<.12?mix(.4,1.18,q.t/.12):q.t<.2?mix(1.18,1,(q.t-.12)/.08):1;put(g,piece(q.s,q.size,q.col,undefined,0,'#f3f1ec'),q.x,q.y-q.t*60,s*Math.max(1,HS*.4),-.08,sat((.9-q.t)*5))}};
 pops(true);drawFx(true);
 // Beat Switch: shadow pools open under both racers and a dark ripple runs between them
 for(const f of G.fly)if(f.swap&&!(f.hit===2&&f.t<-.2)){const k=f.done?sat(1+f.t/.35):ease(sat((f.d-f.t)/.35)),a=f.by,b=f.q,q=f.done?1:ease(sat((f.d-f.t)/.45));if(!f.done)for(const[w,c]of[[13,INK],[7,'#7a4fd0']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<=26;i++){const z=i/26*q;g.lineTo(mix(a.x,b.x,z),mix(a.y,b.y,z)-2+Math.sin(z*26-t*22)*9*Math.sin(z*Math.PI))}g.stroke()}
  for(const p of[a,b]){g.beginPath();g.ellipse(p.x,p.y+2,52*k,13*k,0,0,7);g.fillStyle='#1b1030';g.fill();g.lineWidth=5*k;g.strokeStyle='#a06be0';g.stroke()}}
 for(const r of G.rings){if(r.t<0)continue;const k=ease(sat(r.t*2.4)),R=340*k,q=[];for(let i=0;i<44;i++){const a=i/44*TAU,z=R*(i%2?.93:1.05);q.push([r.x+Math.cos(a)*z,r.y+Math.sin(a)*z*.86])}g.globalAlpha=sat(2-r.t*4);const h=hard(q);for(const[w,c]of[[40,INK],[28,'#ff4f93'],[14,LOWC],[5,'#fff']]){g.lineWidth=w*(1.1-k*.6);g.strokeStyle=c;g.stroke(h)}g.globalAlpha=1}
 // stopped time: the station goes dark behind the racers and a ring races out
 if(G.stop){const s=G.stop,k=Math.min(1,s.t*9,(1.15-s.t)*8);if(k>0){g.globalAlpha=.62*k;g.fillStyle='#2a1b52';g.fillRect(L,U,VW,VH);g.globalAlpha=1}}
 floorMarks(t);
 const net=G.ps.length>1&&!lone();
 for(const p of[...G.ps.filter(q=>q!==m),...(m?[m]:[])])if(!p.out&&vis(p.x-120,p.y-160,240,220)){const hid=p.ghost>0;
  // superspeed leaves a painted streak
  const tr=p.tr||=[];if(tr[0]&&Math.hypot(tr[0][0]-p.x,tr[0][1]-p.y+32)>200)tr.length=0;tr.unshift([p.x,p.y-32,t]);while(t-tr.at(-1)[2]>(p.pt?.5:.21))tr.pop();
  const pw=p.A.pw=toward(p.A.pw??0,p.pt&&Math.hypot(p.vx,p.vy)>MAXV*.92?1:0,dt*5);if(!hid&&pw>.02)paint(g,tr,p.pt,CH[p.ch].tag,t,25*pw);else if(!calm&&!hid&&Math.abs(p.vx)>820&&tr.length>2){const e=tr.at(-1);for(const[w,c]of[[28,CH[p.ch].tag],[10,'#ffffff']]){const f=g.createLinearGradient(p.x,0,e[0],0);f.addColorStop(0,c+'cc');f.addColorStop(1,c+'00');g.fillStyle=f;g.beginPath();tr.forEach(([x,y],i)=>g.lineTo(x,y-w*(1-i/tr.length)));for(let i=tr.length-1;i>=0;i--)g.lineTo(tr[i][0],tr[i][1]+w*(1-i/tr.length));g.fill()}}
  if(!hid){g.fillStyle='#10141c66';const fy=floorAt(p.x,p.y-6);if(fy-p.y<260){g.beginPath();g.ellipse(p.x,(p.onT?p.y:fy)+3,num(28-(fy-p.y)*.07,8,28),6,0,0,7);g.fill()}}
  if(p.A.rec>.03)vinyl(p.x,p.y-3,p.A.rec,t*(8+(p.chg||.7)*26),p.A.tilt*p.face,CH[p.ch].tag);
  // a wall of air in front of anyone at max speed
  if(!calm&&!hid&&Math.abs(p.vx)>=MAXV*.985){const d=Math.sign(p.vx),w=Math.sin(t*46)*3,a=d>0?0:Math.PI;g.strokeStyle='#fff';g.lineCap='round';for(const[R,q,l]of[[62,.95,8],[80,.55,5],[98,.3,3]]){g.globalAlpha=q;g.lineWidth=l;g.beginPath();g.ellipse(p.x-d*16,p.y-40,R+w,R*.78+w,0,a-.95,a+.95);g.stroke()}g.globalAlpha=1}
  if(p.star>0&&!calm&&Math.random()<dt*30)G.fx.push({x:p.x+(Math.random()-.5)*60,y:p.y-20-Math.random()*70,vx:-p.vx*.1,vy:-40,gr:0,r:9,t:0,d:.4,col:COL[Math.random()*4|0],kind:'dot'});
  // spikes warn everyone near a mosh pit
  if(p.mosh>0){const q=[],k=Math.min(1,p.mosh*5,(1.5-p.mosh)*8+.2);for(let i=0;i<20;i++){const a=i/20*TAU+t*9,z=(i%2?44:70)*k;q.push([p.x+Math.cos(a)*z,p.y-42+Math.sin(a)*z])}ink(g,hard(q),CH[p.ch].tag,5);ink(g,hard(q.map(([x,y])=>[mix(p.x,x,.72),mix(p.y-42,y,.72)])),'#dfe3ea',3)}
  if(!hid)aura(p,t,false);
  if(p.A.cl>.03)cloud(g,p.x,p.y+6,p.A.cl);
  // the hook: a cable that wobbles as it flies, snaps tight when it holds, and reels back in
  const hx=p.x+(p.A.hand?.[0]||0)*SCALE,hy=p.y+(p.A.hand?.[1]||-60)*SCALE;
  const claw=(x,y,open)=>{const d=Math.hypot(x-hx,y-hy)||1,ux=(x-hx)/d,uy=(y-hy)/d,nx=-uy,ny=ux;for(const[w,c]of[[10,INK],[5,'#dfe3ea']])for(const o of[-1,0,1])  {g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x-ux*8,y-uy*8);g.lineTo(x+ux*4+nx*o*(9+open*5),y+uy*4+ny*o*(9+open*5));g.lineTo(x+ux*15+nx*o*(3+open*11),y+uy*15+ny*o*(3+open*11));g.stroke()}},
   cord=(x,y,am)=>{const d=Math.hypot(x-hx,y-hy)||1,nx=-(y-hy)/d,ny=(x-hx)/d,n=am>.6?Math.max(6,Math.ceil(d/34)):1;for(const[w,c]of[[9,INK],[4.6,LOWC]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(hx,hy);for(let i=1;i<=n;i++){const q=i/n,o=n>1?Math.sin(q*d*.035-t*46)*am*Math.sin(q*Math.PI):0;g.lineTo(mix(hx,x,q)+nx*o,mix(hy,y,q)+ny*o)}g.stroke()}};
  if(!hid||p===m){if(p.rope){if(!vineAt(p.rope.x,p.rope.y)){cord(p.rope.x,p.rope.y,16*Math.exp(-p.A.rt*13));claw(p.rope.x,p.rope.y,0)}}else if(p.hk){const[x,y]=tip(p),k=p.hk.back?1:1-sat(p.hk.d/REACH);cord(x,y,p.hk.back?13:7+9*k);claw(x,y,1)}}
  g.save();g.translate(p.x,p.y);g.scale(SCALE,SCALE);if(hid)g.globalAlpha=p===m?.42:.05+.05*Math.max(0,Math.sin(t*9));else if((p.inv>0&&!p.stun||p.star>0&&p.star<.6*SPD)&&!calm&&Math.floor(t*12)%2)g.globalAlpha=.55;HC=p.star>0?COL[Math.floor(t*16)%4]:net?COL[p.i%4]:'#f3f1ec';drawRacer(g,p,t+p.i,hid&&p!==m?0:p.star>0?12:net?8:6);HC='#fff';g.restore();g.globalAlpha=1;if(!hid)aura(p,t,true);
  if(p.stun>0&&p.ground)for(let i=0;i<3;i++){const a=t*5+i*2.1;star(g,p.x+Math.cos(a)*34,p.y-88+Math.sin(a)*9,9,LOWC,3)}
  if(p.mute>0){g.save();g.globalAlpha=sat(p.mute*3);specialIcon(g,4,p.x+(p.face>0?-44:44),p.y-104,.8+Math.sin(t*12)*.05,t);g.restore()}
  if(p.inp&&T>0&&G.phase==='run'&&edge(p,zoneAt(T))>.74&&Math.floor(t*6)%2)label('Hurry!',p.x,p.y-206,34,'#fff','#ff4b3e');
  if(G.ps.length>1&&(!hid||p===m))label(p===m?'You':p.name,p.x,p.y-158-26*(p.A.z.halo?.[0]||0)+(p.A.tag=(p.A.tag??0)+((/slide|hero/.test(p.A.st)?56:/charge|ride/.test(p.A.st)?12:p.ch===2||p.ch===5?-14:/crown/.test(CH[p.ch].hair)||CH[p.ch].hat||CH[p.ch].up||CH[p.ch].hood?-20:0)-(p.A.tag??0))*Math.min(1,.2*HD)),26*Math.max(1,HS*.42),INK,net?COL[p.i%4]:p===m?LOWC:'#fff')}
 // the mic flies out on its cable, then drags its target back
 for(const f of G.fly){if(f.swap||f.bolt)continue;if(!f.mic){if(f.hit===1)continue;const k=1-f.t/f.d,w=Math.max(0,1-k),x=mix(f.x,f.q.x,k),y=mix(f.y,f.q.y-52,k)-Math.sin(sat(k)*Math.PI)*70+Math.sin(k*15)*34*w-(k>1?(k-1)*500:0);f.at=[x,y];if(!calm&&G.fx.length<160)G.fx.push({x,y,vx:0,vy:0,r:12,t:0,d:.3,col:'#ff4b3e',kind:'mist',gr:0});HALO=8;disc(g,x,y,1.3,t*16);HALO=0;disc(g,x,y,1.3,t*16);continue}
  const h=f.by.A?.hand||[0,-60],x0=f.by.x+h[0]*SCALE,y0=f.by.y+h[1]*SCALE,k=sat(1-f.t/f.d),b=f.hit===2?sat(-f.t/.3):0,tx=f.q.x,ty=f.q.y-46,[sx,sy]=f.o||[x0,y0],x=mix(mix(sx,tx,k),x0,b),y=mix(mix(sy,ty,k)-Math.sin(k*Math.PI)*50,y0,b),d=Math.hypot(x-x0,y-y0)||1,nx=-(y-y0)/d,ny=(x-x0)/d,am=f.hit===1?3:16*(1-k*.5);f.at=[x,y];if(f.gum){stretchArm(f.by,x0,y0,x,y,am,t,f.hit===1);continue}
  for(const[w,c]of[[11,INK],[5.6,'#ff4f93']]){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.beginPath();for(let i=0;i<=22;i++){const q=i/22,o=Math.sin(q*13-t*30)*am*Math.sin(q*Math.PI);g.lineTo(mix(x0,x,q)+nx*o,mix(y0,y,q)+ny*o)}g.stroke()}
  micIcon(g,x,y,1.5,f.hit?1.6:t*18)}
 if(wild())jungleFront(t,vis);for(const w of G.pulse)drawPulse(w,t);for(const w of G.atk)drawMove(w,t);
 // who a throw is heading for, and who yours would go to right now
 for(const f of G.fly)if(!f.swap&&!f.bolt&&!f.hit)ring(f.q.x,f.q.y,1-f.t/f.d,t,f.gum?MOVES.gum.col:f.mic?'#ff4f93':'#ff4b3e',f.t<.25);
 if(m&&!m.out&&!m.mute&&LOCKS.test(m.item)&&!m.cast){const q=lockOn(m);if(q){const y=q.y-206-Math.sin(t*7)*5;ink(g,hard([[q.x-15,y-12],[q.x+15,y-12],[q.x,y+9]]),MOVES[m.item]?.col||'#ff4f93',4)}}
 for(const f of G.fly)if(f.bolt)bolt(f,t);
 for(const z of G.zones)if(z.smoke&&vis(z.x-480,z.y-400,960,520))smoke(z,t);
 drawFx(false);
 pops(false);warnings(t,dt);}
function draw(dt,t){HD=dt*60;
 const T=G.time,m=G.ps.find(p=>p.id===me);
 // a perfect dodge leans in on you for a moment
 const zk=!calm&&G.sm>0&&m&&!m.out?ease(sat(Math.min((HOLD-G.sm)*13,G.sm*8))):0,Z=1+.17*zk,at=(o,c)=>zk?c-(c-o)/Z:o;
 const sk=calm?0:G.shake*G.shake*22,L=at(G.cx-VW/2+Math.sin(t*71)*sk,m?.x),U=at(G.cy-VH/2+Math.cos(t*83)*sk,m?.y-40),vis=(x,y,w,h)=>x+w>L-60&&x<L+VW+60&&y+h>U-60&&y<U+VH+60;
 g.setTransform(K,0,0,K,0,0);g.fillStyle=DARK;g.fillRect(0,0,VW,VH);g.save();g.scale(Z,Z);g.translate(-L,-U);world(dt,t,m,L,U,vis);
 g.restore();
 if(zk>.02){const x=m.x-G.cx+VW/2,y=m.y-40-G.cy+VH/2,q=g.createRadialGradient(x,y,260,x,y,1500);q.addColorStop(0,'#2a1b5200');q.addColorStop(1,'#2a1b52');g.globalAlpha=.75*zk;g.fillStyle=q;g.fillRect(0,0,VW,VH);g.globalAlpha=1}
 fog(m,dt,t);wind(m,dt,t);
 const z=zoneAt(T);if(z<1){const w=VW/2*z,h=VH/2*z,q=new Path2D;q.rect(0,0,VW,VH);q.rect(VW/2+w,VH/2-h,-2*w,2*h);g.fillStyle='#4a9a2ac8';g.fill(q,'evenodd');for(const[l,c]of[[26,INK],[13,SLIME]]){g.strokeStyle=c;g.lineWidth=l;g.strokeRect(VW/2-w,VH/2-h,2*w,2*h)}}
 {const o=!!m?.out&&KO!==2;if(o!==DONE)$('race').classList.toggle('done',DONE=o)}
 danger(m,T,t,dt);hud(T,t,m,trainSoon(T));g.save();g.scale(HS,HS);drawCuts(t,dt);g.restore();if(RIDE)blink();drawCards(dt/rate(),t)}
const card=(x,y,w,h,fill=DARK,r=12)=>{rect(g,x,y,w,h,fill,r,5);if(fill===DARK){g.lineWidth=2;g.strokeStyle='#55647b';g.beginPath();g.roundRect(x+5,y+5,w-10,h-10,r-4);g.stroke()}};
function hud(T,t,m,soon){const W=VW/HS,H=VH/HS;g.save();g.scale(HS,HS);
 if(RIDE)rideHud();else if(lone()){card(14,14,204,68);txt('Lap '+(Math.max(0,T-G.lapAt)/SPD).toFixed(1)+' s',30,46,27,'#9bf25a','left',TAG);txt(G.best?'Best '+G.best.toFixed(2)+' s':'No best lap yet',30,70,18,'#c4cede')}
 else{const n=G.ps.length,cw=Math.min(178,(W-(HS>3?100:16))/n-10),small=cw<140;G.ps.forEach((p,i)=>{const x=14+i*(cw+10);g.globalAlpha=p.out?.55:1;card(x+18,16,cw-22,46,COL[p.i%4]);g.drawImage(headIcon(p.ch),x-4,10,56,56);if(!small)txt((p===m?'You':p.name).slice(0,11),x+58,37,17,INK);for(let k=0;k<3;k++)doodle(g,'crown',x+(small?66:68)+k*(small?17:24),small?40:51,small?.24:.32,k<p.score?INK:'#15101a30');
  // friends on one screen: what each of them is holding sits under their name
  if(p.inp&&!p.out){rect(g,x+18,64,cw-22,34,'#1d2430',8,4);if(p.item)itemIcon(g,p.item,x+38,81,.5,t);g.fillStyle='#364253';g.fillRect(x+60,75,cw-104,12);g.fillStyle=p.mute?'#6b778a':CH[p.ch].tag;g.fillRect(x+60,75,(cw-104)*p.meter,12);g.globalAlpha=p.spc?.3:1;specialIcon(g,p.ch,x+cw-24,81,.48,t)}g.globalAlpha=1})}
 const mw=230,x0=W-mw-14,y0=68,mx=x=>x0+12+x*(mw-24)/MW,my=y=>y0+4+y*(60/MH);if(VW>2000&&!RIDE){card(x0,y0,mw,68);g.strokeStyle='#7f8da3';g.lineWidth=5;g.lineJoin='round';g.beginPath();PATH.forEach(([x,y])=>g.lineTo(mx(x),my(y)));g.stroke();for(const p of G.ps)if(!p.out&&!p.dummy&&!(p.ghost>0&&p!==m))ink(g,ball(mx(p.x),my(p.y),p===m?7:5),lone()?CH[p.ch].tag:COL[p.i%4],3)}
 if(m&&!m.out){G.bar=(G.bar??m.meter)+(m.meter-(G.bar??m.meter))*Math.min(1,.2*HD);if(m.item!==G.had){G.had=m.item;G.hadAt=t}const pop1=calm?1:1+Math.max(0,1-(t-G.hadAt)/.22)*.7;const tall=$('race').classList.contains('tall'),x=touchUI()&&!tall?W/2-212:14,y=H-88;card(x,y,250,74);rect(g,x+9,y+9,56,56,'#1d2430',8,3);if(m.item)itemIcon(g,m.item,x+37,y+37,pop1,t);txt(m.mute?'Muted!':m.item?ITEMS[m.item]:HR===3?'Tapes fill boost':'Grab a mixtape',x+78,y+33,m.item||m.mute?24:19,m.mute?'#ff8a7a':'#fff','left',m.item||m.mute?TAG:BODY);
  rect(g,x+78,y+44,158,17,'#1d2430',8,3);if(G.bar>.02){g.save();g.beginPath();g.roundRect(x+79,y+45,156*G.bar,15,7);g.fillStyle=m.mute?'#6b778a':CH[m.ch].tag;g.fill();g.fillStyle='#ffffff80';g.fillRect(x+82,y+48,Math.max(0,156*G.bar-8),3);g.restore()}
  // the special move fills up like a clock
  const X=x+296,Y=y+37,q=1-m.spc/SPECIAL[m.ch][1],on=!m.spc;if(on&&G.spOn===false)G.spAt=t;G.spOn=on;const z=calm?1:1+Math.max(0,1-(t-(G.spAt??-9))/.3)*.4;ink(g,ball(X,Y,34),on?'#3b7a2a':'#1d2430',5);g.lineWidth=7;g.strokeStyle=on?'#9bf25a':'#6b778a';g.beginPath();g.arc(X,Y,28,-Math.PI/2,-Math.PI/2+TAU*q);g.stroke();g.globalAlpha=on?1:.45;specialIcon(g,m.ch,X,Y,.72*z,on?t:0);g.globalAlpha=1;if(!on)txt(String(Math.ceil(m.spc/SPD)),X,Y+9,25,'#fff','center',TAG);
  // speed: the ring fills toward max, then catches fire
  const sx=X+80,v=Math.abs(m.vx),sp=sat(v/MAXV);G.sp=(G.sp??0)+(sp-(G.sp??0))*Math.min(1,.25*HD);const mx=v>=MAXV*.985,zc=mx?'#ff4f93':G.sp>.8?'#ff8a3c':G.sp>.55?'#ffd42e':'#35c8ee';if(mx){const b=[];for(let i=0;i<24;i++){const a=i/24*TAU+(calm?0:t*4),r=i%2?38:calm?48:47+Math.sin(t*30+i*2)*5;b.push([sx+Math.cos(a)*r,Y+Math.sin(a)*r])}ink(g,hard(b),'#ffd42e',5)}ink(g,ball(sx,Y,34),mx?'#7a1238':'#1d2430',5);g.lineWidth=8;g.lineCap='butt';g.strokeStyle='#ffffff22';g.beginPath();g.arc(sx,Y,27,2.36,7.07);g.stroke();g.strokeStyle=zc;g.beginPath();g.arc(sx,Y,27,2.36,2.36+4.71*Math.max(.01,G.sp));g.stroke();txt(mx?'MAX':String(Math.round(v/10)),sx,Y+(mx?8:9),mx?23:25,mx?'#ffd42e':'#fff','center',TAG);txt('speed',sx,Y+27,12,'#c4cede','center')}
 // style points, with what the last moves were worth
 if((m||KO===2)&&T>0){const o=num(1-(T-(G.stT??-9))/1.5,0,1),z=touchUI()?14:14,Y=touchUI()?112:H-(m&&!m.out?102:16);txt('Style '+STYLE.toLocaleString('en'),z,Y,21,'#fff','left',TAG);if(o)txt('+'+G.stN,z+16+g.measureText('Style '+STYLE.toLocaleString('en')).width,Y-(1-o)*10,23,'#9bf25a','left',TAG)}
 const cx=W/2,cy=H*.33;if(T<0){const q=1-(-T%1||1);put(g,piece(String(Math.ceil(-T)),190,'#35c8ee'),cx,cy,calm?1:q<.18?mix(1.6,1,ease(q/.18)):1-Math.max(0,q-.82)*.8,-.06,sat((1-q)*7));const v=sat((-T-2.62)/.38);if(v){g.globalAlpha=v;g.fillStyle=INK;g.fillRect(0,0,W,H);g.globalAlpha=1}}
 else if(T<.8)put(g,piece('Go!',190,'#ffd42e'),cx,cy,calm?1:1+Math.max(0,.2-T)*3,-.06,sat((.8-T)*5));
 else if(G.msgT>0){const a=T-(G.msgAt??T),s=calm?1:a<.12?mix(.5,1.1,a/.12):1,im=piece(G.msg,66,'#ffd42e','#ffb52a',0,'#f3f1ec');put(g,im,cx,H*.25,s*Math.min(1,(W-20)/im.width),-.03,sat(G.msgT*5))}
 if(soon&&T>0&&G.msgT<=0){const im=piece('Train coming',56,'#fff','#ffe3df',0,'#ff5a4f');put(g,im,cx,H*.18,1,0,Math.floor(t*5)%2?1:.75)}
 g.restore()}
// ---------- the arcade: title screen, then pick your racer ----------
function backdrop(){const c=$('bg'),w=innerWidth,h=innerHeight,d=Math.min(1.5,devicePixelRatio||1);c.width=w*d;c.height=h*d;const x=c.getContext('2d'),k=Math.max(.5,Math.min(1,w/1500))*d,W=c.width/k,H=c.height/k,B=wallOf(3000);x.scale(k,k);x.fillStyle=B.base;x.fillRect(0,0,W,H);
 for(let y=200,i=0;y<H+300;y+=300,i++){x.fillStyle=B.dark;x.fillRect(0,y,W,5);x.fillStyle=B.lite;x.fillRect(0,y+5,W,4);for(let X=(i%2)*300-20;X<W;X+=600){x.fillStyle=B.dark;x.fillRect(X,y-300,5,300)}}
 rs=77;for(let i=0;i<26;i++){const e=i%2?rnd(.16,.01):rnd(.99,.84),k2=['crack','tag','alien','poster','splat','crack'][i%6];prop(x,{k:k2,x:W*e,y:rnd(H*.95,H*.12),s:rnd(1.2,.8),r:k2==='splat'?0:rnd(.3,-.3),t:['808','Rage','Jerk','Loud'][i%4],c:i%4?'#8fdc5a':'#a584e0',seed:i*991+5})}
 for(let i=0;i<9;i++){const a=i<5?-60+i*W*.05:W*.76+(i-5)*W*.05,b=a+W*(.1+(i%3)*.05),z=60+(i*53%7)*22;x.lineCap='round';for(const[lw,q]of[[14,INK],[8,['#8e3f39','#4b5668','#6a4b3c'][i%3]]]){x.lineWidth=lw;x.strokeStyle=q;x.beginPath();x.moveTo(a,-8);x.quadraticCurveTo((a+b)/2,z*2,b,-8);x.stroke()}}
 const dr=drips(-10,-4,W+20,SLIME);x.lineWidth=8;x.strokeStyle=INK;x.stroke(dr.q);x.fillStyle=SLIME;x.fill(dr.q)}
addEventListener('resize',()=>{if(READY)backdrop()});new ResizeObserver(()=>{if(CARDS.length)cursors()}).observe($('cards'));
// Every card holds a live racer. The one under your cursor moves at full speed, the rest every third frame.
const CARDS=[],CARDV=[[86,.46],[112,.64],[90,.48],[94,.58],[106,.62],[110,.64],[92,.55],[88,.48],[92,.5],[88,.48],[92,.58],[114,.64],[92,.55],[92,.54],[104,.6]];let frameN=0;
function cardFrame(o,i,dt,t){const c=o.cv,r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(!w)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const x=o.x,on=i===pick||KO===2&&solo()&&roster.some(q=>q.ch===i),lock=roster.some(q=>q.ok&&q.ch===i),p=o.p;p.vx=lock?540:0;p.boosting=false;o.act=(o.act||0)+dt;animate(p,dt,t+i*1.7,false);if(!on)o.sp=.2;else if(i>7&&(o.sp-=dt)<0){o.sp=3.6;p.A.sp=i;p.A.spT=0;p.A.sv+=3}if(on||lock)p.A.mood=CH[i].mean||CH[i].shades?'go':'win';
 x.setTransform(1,0,0,1,0,0);if(lock)portal(x,w/2,h/2,w*.8,w*.8,t);else{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,on?'#6b7f9c':'#55657d');q.addColorStop(1,'#333f51');x.fillStyle=q;x.fillRect(0,0,w,h)}
 // the head stays centered, a beat behind, so every racer fills their card
 const z=h/(lock?96:([84,84,102,80,86,96,92,82][i]||CARDV[i-8][0])),H=p.A.hd||[4,-96],k=o.hx===undefined?1:Math.min(1,dt*5);o.hx=mix(o.hx??0,H[0],k);o.hy=mix(o.hy??0,H[1],k);x.setTransform(z,0,0,z,w*(lock?.56:.5)-o.hx*z,h*([.44,.46,.6,.48,.48,.57,.54,.46][i]||CARDV[i-8][1])-o.hy*z);LW=.8;drawRacer(x,p,t+i*1.7,0);LW=1;x.setTransform(1,0,0,1,0,0);x.drawImage(o.over||(o.over=overlay(w,h,i)),0,0,w,h)}
function overlay(w,h,i){const c=sheet(w,h),x=c.getContext('2d'),k=w/280;x.scale(k,k);const H=h/k;rs=31+i*17;x.strokeStyle='#ffffff24';x.lineWidth=2;for(let j=0;j<4;j++){x.beginPath();x.moveTo(14,16+j*7);x.lineTo(14+rnd(46,18),16+j*7);x.stroke()}
 const L=i%2?200:-10,d=drips(L,-3,i%2?95:80,SLIME);x.lineWidth=6;x.strokeStyle=INK;x.stroke(d.q);x.fillStyle=SLIME;x.fill(d.q);x.strokeStyle='#1b2430';x.lineWidth=2.4;x.beginPath();x.moveTo(280,H*.6);x.lineTo(262,H*.68);x.lineTo(268,H*.75);x.lineTo(250,H*.84);x.stroke();return c}
const st=$('stage'),sg=st.getContext('2d'),PARADE=CH.map((k,i)=>({...demo(i),x:i*-190}));
function menuFrame(dt,t){menuPads();
 if(!$('room').hidden){frameN++;CARDS.forEach((o,i)=>{o.dt=(o.dt||0)+dt;if(i===pick||roster.some(q=>q.ok&&q.ch===i)||(frameN+i)%5===0){cardFrame(o,i,Math.min(.05,o.dt),t);o.dt=0}});return}
 // the title screen: everyone runs past, forever
 const r=st.getBoundingClientRect();if(!r.width||r.bottom<0)return;const d=Math.min(1.5,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(st.width!==w||st.height!==h){st.width=w;st.height=h}
 const Z=h/190,W=w/Z;sg.setTransform(Z,0,0,Z,0,0);sg.clearRect(0,0,W,190);sg.fillStyle=DARK;sg.fillRect(0,166,W,30);sg.fillStyle=INK;sg.fillRect(0,158,W,16);sg.fillStyle=SLIME;sg.fillRect(0,161,W,9);
 const span=Math.max(PARADE.length*190,W+300);for(const p of PARADE){p.vx=calm?0:p.boost?760:430;p.x+=p.vx*dt*.36;if(p.x>W+130)p.x-=span;if(p.x<-140)continue;if(!calm&&Math.random()<dt*.25)p.hop=.84;if(p.hop>0){p.hop-=dt;const q=.84-p.hop;p.ground=false;p.vy=-840+q*2000;p.y=Math.min(0,(-840*q+1000*q*q)*.4)}else{p.ground=true;p.vy=0;p.y=0}animate(p,dt,t+p.ch,calm);sg.save();sg.translate(p.x,160+p.y);sg.scale(.92,.92);HC='#f3f1ec';drawRacer(sg,p,t+p.ch,6);HC='#fff';sg.restore()}}
st.onclick=()=>{for(const p of PARADE)if(!(p.hop>0))p.hop=.84};
// colored frames that glide between the cards, one per player
function cursors(){const box=$('cards'),mine=roster.length?roster:[{id:me,name:'You',ch:pick,ok:false}];for(const e of[...box.querySelectorAll('.cur')])if(!mine.some(r=>r.id===e.dataset.id))e.remove();
 mine.forEach((r,i)=>{let e=[...box.querySelectorAll('.cur')].find(e=>e.dataset.id===r.id);if(!e){e=document.createElement('div');e.className='cur';e.dataset.id=r.id;e.append(document.createElement('b'));box.append(e)}const c=CARDS[r.ch]?.b;if(!c)return;const o=roster.length<2?0:i*5;e.style.setProperty('--c',COL[i%4]);e.style.transform='translate('+(c.offsetLeft-o)+'px,'+(c.offsetTop-o)+'px)';e.style.width=c.offsetWidth+o*2+'px';e.style.height=c.offsetHeight+o*2+'px';e.firstChild.textContent=(r.id===me?'You':r.name)+(r.ok?' \u2713':'');e.firstChild.style.left=3+i*24+'%';e.classList.toggle('ok',!!r.ok)});
 CARDS.forEach((o,i)=>{o.b.setAttribute('aria-pressed',i===pick);o.b.classList.toggle('lock',mine.some(r=>r.ok&&r.ch===i))})}
function choose(i){if(i>=PICKS){sfx('error');return say(CH[i].n+' is in the full game. It is free.')}if(roster.find(r=>r.id===me)?.ok)return;if(i!==pick&&!$('room').hidden){sfx('move');sfx('tag'+i,undefined,.55,.03)}pick=i;lset('lt-pick',i);about(i);tellPick()}
function about(i){$('tName').textContent=CH[i].n;$('bio').textContent=CH[i].bio;$('tSpec').textContent='Special: '+SPECIAL[i][0]+'. '+SPECIAL[i][2]}
function menu(){backdrop();
 CH.forEach((k,i)=>{const b=document.createElement('button');b.className='card';b.setAttribute('aria-label',k.n);const c=sheet(280,220),n=document.createElement('span'),s=document.createElement('i');n.textContent=k.n;s.textContent=i<PICKS?'Selected!':'Full game';b.classList.toggle('full',i>=PICKS);b.append(c,n,s);b.onclick=()=>{if(KO===2&&solo())return;if(i===pick)lockIn(true);else choose(i)};$('cards').append(b);CARDS.push({b,cv:c,x:c.getContext('2d'),p:demo(i)})});
 choose(pick);{const l=$('logo').getContext('2d'),im=piece('Last Train',250,'#35c8ee','#2788b5');put(l,im,640,252,Math.min(1,1180/im.width),-.03)}{const l=$('pickLogo').getContext('2d'),im=piece('Pick your racer',120,'#35c8ee','#2788b5');put(l,im,500,112,Math.min(1,980/im.width),-.02)}
 const row=(box,draw,text)=>{const d=document.createElement('div'),c=sheet(128,128),p=document.createElement('p');d.className='item';draw(c.getContext('2d'));p.textContent=text;d.append(c,p);$(box).append(d)};
 for(const k in ITEMS)row('items',c=>itemIcon(c,k,64,64,2.1,.4),MOVES[k]?MOVES[k].n+' ('+MOVES[k].from+'): '+MOVES[k].info:ITEMS[k]+': '+INFO[k]);
 SPECIAL.forEach(([n,,s],i)=>row('specs',c=>specialIcon(c,i,64,64,2.1,.4),CH[i].n+', '+n+': '+s))}
const INFO={mic:'Throw a mic on a cable at the closest racer and yank them toward you. They can slide under it.',bass:'Slam the ground and knock back everyone close to you.',diss:'A flying CD chases the closest racer and stops them cold. They can slide under it.',merch:'Leave three boxes behind you. Anyone who runs into one trips, even you, so jump over them.',swap:'Sink into the shadows and swap places with the next racer ahead. They can slide to dodge it.'};
$('name').value=lget('lt-name','');$('name').onchange=()=>lset('lt-name',cleanName($('name').value));
for(const[k,ko]of[['versus',1],['solo',0],['party',2]])$(k).onclick=()=>{wake();closeNet();rules(ko);roster=ko===2?[]:[self('h')];roomView();say();newHere(ko)};$('host').onclick=gate(()=>hostRoom());$('match').onclick=gate(()=>lget('lt-match','')?joinRoom(true):$('dMatch').showModal());$('matchYes').onclick=()=>{lset('lt-match','1');$('dMatch').close();joinRoom(true)};$('join').onclick=gate(()=>joinRoom());
$('leave').onclick=()=>goHome();$('quit').onclick=()=>goHome();$('lock').onclick=()=>{wake();lockIn(!roster.find(r=>r.id===me)?.ok)};
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>$(b.dataset.open).showModal();
for(const d of document.querySelectorAll('dialog'))d.onclick=e=>{if(e.target===d||e.target.dataset.shut!==undefined)d.close()};
// An invite link carries the room code after the #.
if(/^#[A-Z2-9]{5}$/i.test(location.hash)){$('joinCode').value=location.hash.slice(1).toUpperCase();$('msg').textContent='You were invited. Add your name, then press Join room.'}
// Claude's preview pages block player-to-player connections, so offer only what works there.
if(DEMO||window.claude||/claude/.test(location.hostname)){for(const e of document.querySelectorAll('.net'))e.hidden=true;$(DEMO?'demo':'offline').hidden=false}
welcome();
// Fixed steps on a timer, so a host in a background tab keeps the match alive.
let last=performance.now(),acc=0;
function advance(n){if(n<=last)return;const d=Math.min(1.2,(n-last)/1000);last=n;countdown(d);if(G?.sm>0)G.sm-=d;if(held()){acc=0;return}if(G&&!G.over&&!WATCH)clock(d);acc+=d*rate();while(acc>=1/60){acc-=1/60;tick(1/60)}}
setInterval(()=>advance(performance.now()),8);
pickMap(lget('lt-map',0));
Promise.all([document.fonts.load('40px Tag'),document.fonts.load('600 20px Body'),document.fonts.load('8px Pix')]).catch(()=>{}).then(()=>{build();menu();requestAnimationFrame(render);
 // draw the big in-race words now, so the first hit or countdown never stutters
 for(const n of['3','2','1'])piece(n,190,'#35c8ee').keep=1;piece('Go!',190,'#ffd42e').keep=1;piece('Train coming',56,'#fff','#ffe3df',0,'#ff5a4f').keep=1;
 for(const[w,z,c]of[['808!',140,'#ff4f93'],['Yoink!',62,'#ffd42e'],['Dodged!',62,'#3fd07c'],['Out!',130,'#ff4b3e'],['Dissed!',62,'#ffd42e'],['Tripped!',62,'#ff8a3c'],['Tackled!',62,'#ff8a3c'],['Moshed!',62,'#ff8a3c'],['Blocked!',62,'#ffd42e'],['Blasted!',62,'#ffd42e'],['Gotcha!',62,'#ffd42e'],['Obliterated!',62,'#ffd42e'],['Max speed!',76,'#ffd42e'],...Object.values(ITEMS).map(w=>[w,54,'#ffd42e']),['Perfect!',84,'#ffd42e'],['Clash!',84,'#ffd42e'],['Stopped!',62,'#3fd07c'],['Slowed!',62,'#ff8a3c'],['Spun out!',62,'#ff8a3c'],...['Payback!','Speaker bounce','Mushroom bounce','Vine swing','Vine x2','Vine x3','Slope launch','Drop swing','Slingshot',...SPECIAL.map(s=>s[0]),'Recoil boost','Blocked!','Flash step','Sky walk','Wall run','Double swing','Triple swing',...SPECIAL.map(s=>s[0])].map(w=>[w,54,'#25c9e8'])])piece(w,z,c,undefined,0,'#f3f1ec').keep=1});
</script>
</body>
</html>
