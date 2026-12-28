// ---------- track parts. A track lists them as [kind, x, y, width, height, extra] ----------
// door: shuts behind the first racer through, once a round is 6 seconds old and the pack has spread. turn: only max speed opens it. pad: a speaker that throws you up (height is the launch speed,
// extra is where it throws you and how long that takes). grate: drops a moment after someone lands on it, then comes back.
const SHUTS=4,HOLDS=.35,GONE=3.6,cartX=(c,t)=>c.a+(c.b-c.a)*(.5-.5*Math.cos(t*TAU/c.T)),since=i=>G.time-(G.part?.[i]??-99);
const touching=(p,d,w=15)=>p.x+w>d.x&&p.x-w<d.x+d.w&&p.y>d.y&&p.y-p.h<d.y+d.h,inside=(p,d)=>p.x+13>d.x&&p.x-13<d.x+d.w;
// What is solid for this racer right now. Nobody is ever caught inside a door.
function gates(p){for(const d of PART)if(d.s){const a=since(d.i);d.s.off=d.k==='grate'?a>HOLDS&&a<GONE:!!p&&touching(p,d,13)||(d.k==='door'?a>SHUTS:!!p&&(p.ss||Math.abs(p.vx)>=MAXV*.97))}}
function touch(p){if(p.ground)p.pad=-1;for(const d of PART){const a=since(d.i);if(d.k==='vine'){grab(p,d);continue}
 if(d.k==='door'){if(a>SHUTS&&(!KO||G.time>6)&&touching(p,d))fire({k:'part',i:d.i,by:p.id})}
 else if(d.k!=='turn'&&p.ground&&inside(p,d)&&Math.abs(p.y-d.y)<2){if(d.k==='grate'){if(a>GONE+.3)fire({k:'part',i:d.i,by:p.id})}
  else{p.vy=-d.h*(p.drop&&!d.q?1.12:1);if(d.q)p.vx=(d.q[0]-p.x)/d.q[1];p.ground=p.onT=p.slide=p.hop=false;p.ct=null;p.h=58;p.air=1;p.coy=0;p.pad=d.i;trick(p,p.drop&&!d.q?'Big bounce':wild()?'Mushroom bounce':'Speaker bounce')}}}}
// spinning arms and thumping speakers are worked out from where everyone is, so no message is needed
function spinners(){gates();for(const d of PART){const a=since(d.i);if(d.k==='door'&&a>SHUTS&&a<=SHUTS+1/60)sfx('slideopen',{x:d.x,y:d.y});if(d.k!=='turn'&&d.k!=='pad')continue;
 for(const p of G.ps)if(!p.out&&(d.k==='turn'?a>.7&&touching(p,d):a>.25&&inside(p,d)&&Math.abs(p.y-d.y)<80&&p.vy<-700)){G.part[d.i]=G.time;d.f=Math.sign(p.vx)||1;const at={x:d.x+d.w/2,y:d.y,id:p.id};
  if(d.k==='turn'){sfx('spinopen',at);burst(at.x,d.y+50,12,'#9bf25a',420)}else{sfx('boing',at);for(const r of[150,95])G.fx.push({x:p.x,y:d.y-6,vx:0,vy:-260,gr:0,r,t:0,d:.4,kind:'ring',col:'#ff86c0'})}break}}}
// a computer rival in the air above a speaker steers for the spot it aims at
function climb(p,o){const d=PART[p.pad];if(!d?.q||p.ground)return false;o.r=p.x<d.q[0]-30;o.l=p.x>d.q[0]+30;return true}
// ---------- the train yard at night ----------
// Low road: parked trains, the cart pit and the shed. High road: an elevated line with old grates, the signal office and a crane.
const YARD={song:3,beat:2,name:'Night Yard',sky:1,places:['Start line','Sleeping train','Cart pit','Shed speaker','Shed roof','Speaker tower','Old bridge','Signal office','Under the crane','Way down'],w:16000,h:3600,start:[1000,3300],train:null,rail:null,
 solid:[[0,-300,16000,200,'sky'],[0,0,200,3600,'brick'],[15700,0,300,3600,'brick'],
  [0,3300,5300,300],[5300,3480,2200,120],[7500,3300,8500,300],
  [2760,3130,520,170,'box'],[3820,3060,740,44,'roof'],[12300,3060,740,44,'roof'],[13500,3140,520,160,'box'],
  // the shed: a fast roof on top, a slow floor below
  [8200,2800,1140,56,'shed'],[9470,2800,1730,56,'shed'],[9460,2240,60,450,'board'],[8600,2856,160,408,'low'],[8980,3220,50,80,'gate'],[9620,2856,300,408,'low'],[10400,3220,200,80,'crate'],
  [15400,2450,300,850,'amp'],
  // the elevated line, with a sunken stretch under the grates
  [760,1560,9940,130,'steel'],[10700,1760,1900,110,'steel'],[12600,1560,2300,130,'steel'],[12600,1690,120,180,'steel'],
  [13500,1480,50,80,'gate'],[9800,1480,50,80,'gate'],[6900,1230,900,200,'office'],[5700,1400,520,160,'box'],[4900,1400,520,160,'box'],[3500,1320,740,44,'roof'],[2900,1480,50,80,'gate'],[2150,1300,300,224,'low']],
 parts:[['door',3826,3104,26,196],['door',12306,3104,26,196],['door',4208,1364,26,196],
  ['pad',7620,3300,170,1750],['grate',9340,2800,130],['turn',9474,2690,30,110],
  ['pad',14950,3300,450,1960,[15540,1.11]],['pad',15400,2450,300,2010,[14600,1.15]],
  ['grate',12296,1560,304],['grate',11972,1560,304],['grate',11648,1560,304],['grate',11324,1560,304],['grate',11000,1560,304],
  ['pad',8560,1560,110,1650],['turn',7766,1450,30,110]],
 cart:[{a:5360,b:6040,y:3300,w:320,T:4.6,leg:3480},{a:6420,b:7120,y:3300,w:320,T:3.9,leg:3480},{a:5640,b:6500,y:1210,w:340,T:5.2,hang:880}],
 grip:[[3080,2690,620],[4640,2690,560],[5560,2690,640],[6720,2690,600],[11900,2690,560],[13240,2690,560],
  [4000,2200,560],[5300,2200,560],[6500,2200,640],[12500,2200,560],
  [13750,1010,560],[12500,1010,560],[11300,1010,560],[10000,1010,560],[4950,980,560],[3700,960,480],[2650,980,480],[1300,1010,480]],
 one:[[1960,3060,230],[13000,2830,520,1],[10150,1330,230],[9150,1200,620,1],[2900,1200,520,1]],
 slope:[[200,3020,760,3300],[2400,3300,2760,3130],[7220,3480,7500,3300],[11200,2800,11800,3300,1],[10700,1560,11000,1760],[6220,1400,6520,1560]],
 strip:[[1300,3300,360],[4000,3300,420],[9700,2800,420],[10500,2800,420],[12480,3300,420],[14250,3300,420],[14050,1560,360],[10150,1560,360],[7100,1560,420],[3640,1560,420],[1400,1560,420]],
 goo:[[5760,3480,200],[6740,3480,200],[10700,3300,360],[11900,1760,420],[11200,1760,300]],
 box:[[1850,3235],[3000,3065],[4340,3235],[6230,3415],[6900,3080],[8800,3235],[10250,2735],[10950,2735],[12860,3235],[13760,3075],[14700,3235],[15180,2080],
  [13800,1495],[12124,1495],[11620,1695],[9500,1495],[7350,1165],[7000,1495],[5960,1335],[5160,1335],[3800,1495],[2560,1495],[1250,1495]],
 path:[[1000,3240],[14600,3240],[15300,3200],[15300,1500],[480,1500],[480,3200],[1000,3240]],
 spots:[[2300,3300],[5160,3300],[7560,3300],[11000,2800],[14650,3300],[12900,1560],[9300,1560],[6680,1560],[1850,1560]],
 murals:[['Night yard',9190,3090,150,'#35c8ee',-.04],['808',10850,3040,200,'#ff4f93',.05],['No sleep',14480,2560,170,'#ffd42e',-.03,1.7],['Loud',1240,2620,230,'#ff86c0',-.03,1.3],['Night ride',7560,2420,170,'#35c8ee',.02,1.7],['Turn up',2480,980,190,'#9bf25a',-.03,1.7]],
 signs:[['Doors shut behind you',3560,2920],['Carts',5080,3170],['Speaker',7480,3170],['Max speed only',9160,2620],['Doors shut behind you',12040,2920],['Way up',14820,3130],['Old grates',12760,1400],['Max speed tunnel',8000,1290],['Doors shut behind you',4460,1180],['Way down',980,1390]],arrows:[]};
const MAPS=[CITY,YARD];
function pickMap(i){i=DEMO?0:num(+i,0,MAPS.length-1)|0;if(i===MAPI)return;MAPI=i;useMap(MAPS[i]);PLACES.splice(0,PLACES.length,...MAP.places);TILES.clear();if(READY)build()}
// ---------- its sounds ----------
Object.assign(SFX,{
 shutter(){hiss(.13,2600,.35,500,1.2);thump(120,.26,.9,.1);crack(.12,900,.5,.1);bell(190,.5,.16,.11,1.41,2.4);hiss(.3,3200,.12,1800,1,.14)},
 slideopen(){hiss(.34,500,.2,2400,1.4,0,.12);bell(320,.2,.08,.28,1.5,1)},
 creak(){wob(210,150,.34,'sawtooth',.07,31,340);hiss(.3,2400,.18,1500,5,0,.05);bell(150,.7,.22,.36,1.9,3);thump(90,.3,.5,.4)},
 spinopen(){for(let i=0;i<6;i++){hiss(.03,3400-i*220,.4,2200,2,i*.045);tone(700-i*50,420,.03,'square',.05,i*.045)}run([76,83,88],.05,.16,'square',.05,.05)},
 boing(){tone(70,210,.16,'sine',.8);tone(140,420,.2,'triangle',.22,.01);thump(150,.24,.7);hiss(.18,600,.3,2600,1,0,.01);wob(420,640,.3,'sine',.1,24,220,.06)}});
Object.assign(LOUD,{shutter:.5,slideopen:1.6,creak:.75,spinopen:1.3,boing:.55});
// ---------- how it looks ----------
// The sky is one picture that slides slowly behind the level, with a nearer row of rooftops on top. Both are painted once.
let SKY=null,TOWN=null,skyK=0;
function paintSky(){skyK=K;const z=Math.min(K,.6),W=VW+1100,H=VH+560;SKY=sheet(W*z,H*z);let c=SKY.getContext('2d',{alpha:false});c.scale(z,z);rs=4242;
 let q=c.createLinearGradient(0,0,0,H*.8);for(const[a,k]of[[0,'#0c1030'],[.35,'#1d1a4d'],[.62,'#43246b'],[.82,'#8a3a78'],[1,'#e0706f']])q.addColorStop(a,k);c.fillStyle=q;c.fillRect(0,0,W,H);
 for(let i=0;i<150;i++){const x=rnd(W),y=rnd(H*.5),r=rnd(3.4,1.2);c.globalAlpha=rnd(1,.35);c.fillStyle='#fff6d8';c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.globalAlpha=1;
 for(const[r,a]of[[300,.1],[230,.14]]){c.globalAlpha=a;c.fillStyle='#ffe9b0';c.beginPath();c.arc(W*.6,330,r,0,7);c.fill()}c.globalAlpha=1;ink(c,ball(W*.6,330,150),'#ffeebc',7);for(const[x,y,r]of[[-50,-40,30],[40,30,42],[66,-62,18],[-30,66,20]])dot(c,W*.6+x,330+y,r,r*.9,'#f2d58c');
 for(let i=0;i<9;i++){const x=rnd(W),y=rnd(H*.52,170),s=rnd(1.5,.8);c.fillStyle=i%2?'#5a3a86':'#6d4694';c.beginPath();for(const[a,b,r]of[[0,0,46],[52,-22,58],[116,-8,50],[168,6,34]]){c.moveTo(x+a*s+r*s,y+b*s);c.arc(x+a*s,y+b*s,r*s,0,7)}c.fill();c.fillRect(x-40*s,y+8*s,230*s,34*s)}
 const row=(c,W,base,lo,hi,col,lit,step)=>{for(let x=0;x<W-60;){const w=Math.min(rnd(step*1.5,step),W-x),h=rnd(hi,lo),k=rnd(1);c.fillStyle=col;c.fillRect(x,base-h,w,h+400);if(k<.25){c.fillRect(x+w*.5-5,base-h-90,10,90);dot(c,x+w*.5,base-h-92,7,7,'#ff5f6d')}else if(k<.42){c.beginPath();c.moveTo(x+w*.2,base-h);c.lineTo(x+w*.24,base-h-54);c.lineTo(x+w*.24,base-h-110);c.lineTo(x+w*.5,base-h-146);c.lineTo(x+w*.76,base-h-110);c.lineTo(x+w*.76,base-h-54);c.lineTo(x+w*.8,base-h);c.fill()}
   c.fillStyle=lit;for(let X=x+20;X<x+w-30;X+=38)for(let Y=base-h+26;Y<base-20;Y+=48)if(rnd(1)<.3){c.globalAlpha=rnd(1,.45);c.fillRect(X,Y,17,24)}c.globalAlpha=1;x+=w+rnd(14)}};
 row(c,W,1620,260,640,'#3a2362','#ffc46b',130);row(c,W,1700,170,420,'#291a4d','#ffd98a',170);
 TOWN=sheet(2560*z,900*z);c=TOWN.getContext('2d');c.scale(z,z);row(c,2560,620,120,400,'#191338','#ffb45c',260)}
function sky(L,U){if(wild())return jungleSky(L,U);if(!SKY||skyK!==K)paintSky();const x=num(L/(MW-VW),0,1)*1100,v=num(U/(MH-VH),0,1),z=SKY.width/(VW+1100);g.drawImage(SKY,x*z,v*540*z,VW*z,VH*z,L,U,VW,VH);
 const y=U+1020+(1-v)*900;if(y<U+VH)for(let X=L-(L*.32)%2560;X<L+VW;X+=2560)g.drawImage(TOWN,X,y-560,2561,900)}
const lit=(c,x,y,w,h)=>{rect(c,x,y,w,h,'#ffe39a',5,4);c.fillStyle='#ffffff70';c.beginPath();c.moveTo(x+w*.2,y+h);c.lineTo(x+w*.5,y);c.lineTo(x+w*.72,y);c.lineTo(x+w*.42,y+h);c.fill()};
// everything behind the racers: legs of the high line, floodlights, fences, and the insides of trains and buildings
function yardBack(c,x0,y0,w,h,vis){const x1=x0+w;
 for(let x=1100;x<14900;x+=1240)if(vis(x-20,1690,200,1800)){const b=floorAt(x+80,3200);for(const X of[x,x+140])rect(c,X,1690,26,b-1690,'#2b2f55',0,5);c.lineCap='round';for(let y=1700;y<b-190;y+=190)for(const[l,q]of[[13,INK],[6,'#454b7d']]){c.lineWidth=l;c.strokeStyle=q;c.beginPath();c.moveTo(x+24,y);c.lineTo(x+142,y+180);c.moveTo(x+142,y);c.lineTo(x+24,y+180);c.stroke()}}
 // floodlights
 for(const[x,y,b]of[[1720,2560,3300],[5140,2480,3300],[8330,2440,2800],[11640,2520,3300],[14160,2480,3300],[14350,1080,1560],[9000,1060,1560],[7900,1000,1560],[4500,1060,1560],[1900,1060,1560]])if(vis(x-420,y-40,840,b-y+60)){const q=c.createLinearGradient(0,y,0,b);q.addColorStop(0,'#fff0b858');q.addColorStop(1,'#fff0b808');c.fillStyle=q;c.beginPath();c.moveTo(x-60,y+20);c.lineTo(x+60,y+20);c.lineTo(x+400,b);c.lineTo(x-400,b);c.fill();rect(c,x-7,y,14,b-y,'#3a3f6b',0,4);rect(c,x-82,y-14,164,34,'#4d5489',8,5);for(const X of[-56,-18,20])rect(c,x+X,y-6,34,18,'#fff6cf',5,3)}
 // billboards for the big names
 for(const[t,x,Y,z,,,b]of MAP.murals)if(b){const W=t.length*z*.42+120,H=z*b,y=Y-(1.7-b)*z/2;if(!vis(x-W/2-20,y-H/2-20,W+40,1400))continue;const f=floorAt(x,y+H);for(const X of[x-W*.3,x+W*.3-22])rect(c,X,y+H/2,22,f-y-H/2,'#3a3f6b',0,5);line(c,[[x-W*.3+11,f-40],[x+W*.3-11,y+H/2+20]],6,'#3a3f6b');rect(c,x-W/2,y-H/2,W,H,'#262b52',10,8);rect(c,x-W/2+14,y-H/2+14,W-28,H-28,'#3c437a',5,3);for(const X of[-W*.3,0,W*.3])rect(c,x+X-26,y-H/2-22,52,16,'#fff6cf',5,4)}
 // wire fence
 for(const[a,b,y]of[[780,2400,3300],[4700,5280,3300],[11820,12280,3300],[14060,14900,3300],[12760,14860,1560],[7860,8500,1560],[800,2100,1560]])if(vis(a,y-130,b-a,130)){c.strokeStyle='#6a70a855';c.lineWidth=2.4;c.beginPath();for(let x=Math.max(a,Math.floor((x0-130)/26)*26);x<Math.min(b,x1+130);x+=26){const e=Math.min(120,b-x),f=Math.min(120,x-a);c.moveTo(x,y);c.lineTo(x+e,y-e);c.moveTo(x,y);c.lineTo(x-f,y-f)}c.stroke();c.fillStyle='#4d5489';for(let x=a;x<=b;x+=130)c.fillRect(x-4,y-128,8,128);c.fillRect(a,y-126,b-a,5)}
 // inside the shed and the signal office
 for(const[x,y,W,H,q,n]of[[8200,2856,3000,444,'#33284f',1],[6900,1430,900,130,'#3b2847',0],[10700,1560,1900,200,'#1c1838',0]])if(vis(x,y,W,H)){c.fillStyle=q;c.fillRect(x,y,W,H);c.fillStyle='#ffffff0c';for(let X=x;X<x+W;X+=44)c.fillRect(X,y,16,H);if(n)for(let X=x+130;X<x+W-160;X+=430)lit(c,X,y+46,150,92)}
 // inside the trains with open doors
 for(const s of S)if(s.k==='roof'&&vis(s.x-20,s.y,s.w+40,260)){rect(c,s.x+4,s.y+30,s.w-8,s.h+176,'#4a4f86',0,5);for(let X=s.x+50;X<s.x+s.w-90;X+=112){lit(c,X,s.y+62,84,64);rect(c,X+4,s.y+176,76,44,'#c2477a',10,4)}c.fillStyle='#2b2f55';c.fillRect(s.x+6,s.y+222,s.w-12,16);for(const X of[90,170,s.w-190,s.w-110])ink(c,ball(s.x+X,s.y+240,14),'#8b90a6',4)}
 // the crane's legs and rail
 for(const q of CART)if(q.hang&&vis(q.a-120,q.hang-40,q.b+q.w-q.a+240,740)){for(const X of[q.a-90,q.b+q.w+60]){rect(c,X,q.hang,30,1560-q.hang,'#c9772b',0,5);rect(c,X-26,1540,82,20,'#8a4d1c',4,4)}rect(c,q.a-120,q.hang-34,q.b+q.w-q.a+240,40,'#e8913a',5,5);for(let X=q.a-110;X<q.b+q.w+60;X+=60)line(c,[[X,q.hang-2],[X+30,q.hang-28],[X+60,q.hang-2]],4,'#8a4d1c')}
 // poles for the signs
 for(const[,x,y]of MAP.signs)if(vis(x,y,10,400))rect(c,x-5,y+50,10,floorAt(x,y+60)-y-50,'#4d5489',0,3)}
const PAINT=['#c2477a','#3a7fb0','#d0873a','#5b8f4a','#7a5ac0'];
function yardSolid(c,s,x0,y0,x1,y1){const{x,y,w,h,k}=s,a=Math.max(x,x0-20),b=Math.min(x+w,x1+20);
 if(k==='sky')return;
 // boxcars, painted over by whoever got there first
 if(k==='box'){const i=Math.round(x/97)%5;for(const X of[70,130,w-130,w-70])ink(c,ball(x+X,y+h-14,15),'#8b90a6',4);rect(c,x,y,w,h-20,PAINT[i],5,6);c.fillStyle='#00000026';for(let X=x+26;X<x+w-10;X+=34)c.fillRect(X,y+16,8,h-46);rect(c,x+w*.38,y+14,w*.24,h-40,shade(PAINT[i],.8),3,4);c.fillStyle='#ffffff60';c.fillRect(x+6,y+5,w-12,5);put(c,piece(['Get on','808','Rage','Jerk','Run'][i],96,['#ffd42e','#9bf25a','#35c8ee','#ff86c0','#ffd42e'][i]),x+w/2,y+h*.45,.92,-.05);return}
 if(k==='roof'){rect(c,x-6,y,w+12,h,'#d4d9f2',12,6);c.fillStyle='#ff5f95';c.fillRect(x+4,y+h-13,w-8,8);c.fillStyle='#ffffff90';c.fillRect(x+10,y+6,w-20,5);for(let X=x+70;X<x+w-60;X+=150)rect(c,X,y+12,70,10,'#8b94c4',4,3);return}
 if(k==='crate'){for(let X=x;X<x+w;X+=w/2){rect(c,X,y,w/2,h,'#b9793f',4,5);line(c,[[X+10,y+10],[X+w/2-10,y+h-10]],7,'#8a5526');line(c,[[X+w/2-10,y+10],[X+10,y+h-10]],7,'#8a5526')}return}
 if(k==='board'){rect(c,x-26,y,w+52,h-6,'#2b2f55',8,6);rect(c,x-14,y+12,w+28,h-30,'#ff4f93',6,4);c.save();c.translate(x+w/2,y+h*.4);c.rotate(-Math.PI/2);put(c,piece('Max speed',92,'#ffd42e','#ffb52a',0,'#f3f1ec'),0,0,.8);c.restore();for(const Y of[h-96,h-62])line(c,[[x+4,y+Y],[x+w/2,y+Y+24],[x+w-4,y+Y]],9,'#fff');return}
 if(k==='amp'){for(let Y=y;Y<y+h-20;Y+=170){const H=Math.min(170,y+h-Y);rect(c,x,Y,w,H,'#28203f',10,6);if(H>120)for(const X of[w*.27,w*.73]){ink(c,ball(x+X,Y+88,60),'#4d4278',5);dot(c,x+X,Y+88,44,44,'#15101a');dot(c,x+X,Y+88,18,18,'#ff4f93')}}return}
 c.strokeStyle=INK;c.lineWidth=10;c.strokeRect(x,y,w,h);
 if(k==='shed'){c.fillStyle='#4a8a96';c.fillRect(x,y,w,h);c.fillStyle='#2f6673';for(let X=Math.floor(a/30)*30;X<b;X+=30)if(X>x&&X+9<x+w)c.fillRect(X,y+12,9,h-14);c.fillStyle='#a9e3e6';c.fillRect(x,y,w,9);return}
 if(k==='steel'){c.fillStyle='#39426b';c.fillRect(x,y,w,h);if(h>100)for(let X=Math.floor(a/110)*110;X<b;X+=110)if(X>=x&&X+110<=x+w){line(c,[[X+6,y+34],[X+104,y+h-20]],8,'#262c50');line(c,[[X+104,y+34],[X+6,y+h-20]],8,'#262c50');dot(c,X,y+h-12,4,4,'#aab2de')}c.fillStyle='#59639a';c.fillRect(x,y+h-20,w,20);c.fillRect(x,y,w,26);c.fillStyle='#15101a60';for(let X=Math.floor(a/50)*50;X<b;X+=50)if(X>x&&X+26<x+w)c.fillRect(X,y+12,26,9);c.fillStyle='#d4daf6';c.fillRect(x,y,w,7);return}
 if(k==='brick'||k==='office'){c.fillStyle=k==='brick'?'#472a45':'#6e3850';c.fillRect(x,y,w,h);c.fillStyle='#00000030';for(let Y=Math.max(y,Math.floor(y0/30)*30);Y<Math.min(y+h,y1);Y+=30){c.fillRect(x,Y,w,4);for(let X=x+(Y/30%2)*34;X<x+w;X+=68)c.fillRect(X,Y,4,30)}
  if(k==='office'){c.fillStyle='#e8b7a0';c.fillRect(x,y,w,12);c.fillRect(x,y+h-14,w,14);for(let X=x+60;X<x+w-130;X+=170)lit(c,X,y+52,112,86)}else for(let Y=420;Y<3000;Y+=420)lit(c,x?x+90:50,Y,100,130);return}
 // the ground: gravel, sleepers and a rail to run on
 c.fillStyle='#241f3d';c.fillRect(x,y,w,h);c.fillStyle='#3d365e';c.fillRect(x,y,w,64);for(let X=Math.floor(a/23)*23;X<b;X+=23)if(X>x+8&&X<x+w-8){const n=(X*7919)%97;dot(c,X,y+34+n%26,6+n%4,5+n%3,n%3?'#57508a':'#2c2648')}
 c.fillStyle='#7a4f3a';for(let X=Math.floor(a/74)*74;X<b;X+=74)if(X>x&&X+46<x+w)rect(c,X,y+7,46,15,'#7a4f3a',3,3);c.fillStyle=INK;c.fillRect(x,y,w,11);c.fillStyle='#c3cbec';c.fillRect(x,y,w,6)}
// the parts and carts, drawn every frame because they move
function drawParts(t,vis){const T=G.time;
 for(const c of CART){const x=cartX(c,T);if(!vis(x-10,c.hang||c.y,c.w+20,c.hang?c.y-c.hang+40:200))continue;
  if(wild()){croc(c,x,Math.cos(T*TAU/c.T-Math.PI/2)>=0?1:-1,t,CART.indexOf(c));continue}
  if(c.hang){for(const X of[34,c.w-34]){line(g,[[x+c.w/2+(X<99?-30:30),c.hang+12],[x+X,c.y]],7);line(g,[[x+c.w/2+(X<99?-30:30),c.hang+12],[x+X,c.y]],3,'#d4daf6')}rect(g,x+c.w/2-54,c.hang-14,108,30,'#ffd42e',6,5);for(const X of[-30,30])ink(g,ball(x+c.w/2+X,c.hang-14,12),'#8b90a6',4)}
  else{for(const X of[40,c.w-58])rect(g,x+X,c.y+20,18,c.leg-c.y-34,'#59639a',0,4);line(g,[[x+50,c.leg-30],[x+c.w-50,c.y+34]],12);line(g,[[x+50,c.leg-30],[x+c.w-50,c.y+34]],5,'#59639a');for(const X of[46,c.w-46]){const a=x/16;ink(g,ball(x+X,c.leg-16,17),'#8b90a6',4);line(g,[[x+X-Math.cos(a)*11,c.leg-16-Math.sin(a)*11],[x+X+Math.cos(a)*11,c.leg-16+Math.sin(a)*11]],3)}}
  stripes(g,x,c.y,c.w,30);g.fillStyle='#fff6cf';g.fillRect(x+4,c.y+3,c.w-8,5)}
 for(const d of PART){const a=since(d.i),X=d.x+d.w/2;if(!vis(d.x-60,d.y-160,d.w+120,500))continue;
  if(d.k==='door'){const k=a<0?0:a<.12?ease(a/.12):a<SHUTS?1:1-ease(sat((a-SHUTS)/.32)),j=a>=0&&a<.4&&!calm?Math.sin(a*70)*5*(1-a/.4):0,H=d.h*k;
   if(k>.01){g.save();g.beginPath();g.rect(d.x-12,d.y,d.w+24,d.h+4);g.clip();rect(g,d.x-3+j,d.y+H-d.h,d.w+6,d.h,wild()?'#a9b59f':'#c3cbec',4,5);g.fillStyle=wild()?MOSS:'#ff5f95';g.fillRect(d.x+2+j,d.y+H-d.h*.42,d.w-4,14);rect(g,d.x+4+j,d.y+H-d.h*.86,d.w-8,64,'#2b2f55',4,3);g.restore()}
   // the lamp over the door: green to come in, red once it is shut, blinking just before it opens again
   const red=a>=0&&a<SHUTS&&(a<SHUTS-.8||calm||Math.floor(a*9)%2);g.globalAlpha=.3;dot(g,X,d.y-26,30,30,red?'#ff4b3e':'#9bf25a');g.globalAlpha=1;ink(g,ball(X,d.y-26,13),red?'#ff4b3e':'#9bf25a',5)}
  if(d.k==='turn'){const w=a<1.4?(1-(1-a/1.4)**3)*TAU*2*(d.f||1):0,y=d.y+d.h-46,on=a<.7;rect(g,X-18,y,36,46,on?'#5fbf33':'#c2477a',7,5);g.lineCap='round';for(const[l,q]of[[17,INK],[9,'#d4daf6']])for(let i=0;i<3;i++){const r=w-1.57+i*TAU/3;g.lineWidth=l;g.strokeStyle=q;g.beginPath();g.moveTo(X,y);g.lineTo(X+Math.cos(r)*44,y+Math.sin(r)*44);g.stroke()}ink(g,ball(X,y,13),on?'#9bf25a':'#ffd42e',5);if(on)label('Go!',X,d.y-46,30,'#9bf25a')}
  if(d.k==='pad'){const k=a<0?0:a<.07?a/.07:Math.exp(-(a-.07)*7)*Math.cos((a-.07)*26),bt=calm?0:Math.max(0,Math.sin(t*9))*.12;if(wild())mushroom(d,k,t);else{rect(g,d.x-8,d.y-7,d.w+16,46,'#28203f',10,6);const n=Math.max(1,Math.round(d.w/150)),W=d.w/n;
   for(let i=0;i<n;i++){const x=d.x+W*(i+.5),y=d.y+4-k*34;ink(g,ball(x,d.y+6,W*.42,13),'#4d4278',4);g.fillStyle='#15101a';g.beginPath();g.moveTo(x-W*.32,d.y+6);g.quadraticCurveTo(x,y-20*Math.max(0,k),x+W*.32,d.y+6);g.fill();ink(g,ball(x,y+2,W*(.2+bt*.3),8+Math.max(0,k)*7),'#ff4f93',4)}}
   if(!calm)for(let i=0;i<2;i++){const u=(t*1.3+i*.5)%1,y=d.y-34-u*92;g.globalAlpha=Math.sin(u*Math.PI);for(const[l,q]of[[15,INK],[8,'#ff86c0']])line(g,[[X-26,y+16],[X,y-6],[X+26,y+16]],l,q);g.globalAlpha=1}}
  if(d.k==='grate'){let y=0,r=0,k=1;if(a>=0&&a<HOLDS)y=calm?0:Math.sin(a*90)*3;else if(a>=HOLDS&&a<GONE){const u=a-HOLDS;if(u>.8)continue;y=1500*u*u;r=(d.i%2?1:-1)*u*1.5;k=sat((.8-u)*4)}else if(a<GONE+.25)k=over((a-GONE)/.25);
   g.save();g.translate(X,d.y+y);g.rotate(r);g.scale(k,k);rect(g,-d.w/2,0,d.w,18,a>=0&&a<HOLDS?'#ff8a3c':'#b5673a',3,5);g.fillStyle='#3a1f2a';for(let x=-d.w/2+14;x<d.w/2-18;x+=26)g.fillRect(x,5,15,8);g.restore()}}}
