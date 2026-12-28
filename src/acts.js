// ---------- once a round something big happens, and the map changes from round to round ----------
// act 0 is the first round, 1 the rounds after it, 2 as soon as someone needs only one more win.
const act=()=>G&&!lone()&&G.act||0,setup=()=>MAP.restack?(G?.n||0)%3:act(),
 // broken, not part of this round, or behind the switch: a broken floor there only lets you through while the switch points down
 isOff=(d,p)=>(!d.sw||phase(p)===d.sw)&&!!G?.brk?.[d.i]||!!d.act&&!(d.act>>setup()&1);
// Which way the track switch points for this racer, so nobody can take a wrong turn. What everybody sees is where it points for the last one in the race.
function phase(p){if(!SW)return 0;p||=lone()||!G?.ps?.length?G?.ps?.[0]:(alive().length?alive():G.ps).reduce((a,b)=>b.prog<a.prog?b:a);const m=(((p?.prog||0)%LOOP)+LOOP)%LOOP;return m>SW[0]&&m<SW[1]?2:1}
// floors that turn: [from, to, height, top speed, how long a turn there and back takes]
const spinAt=(p,t)=>{if(act()&&onBoa(p))return-240*act();const z=MAP.spin?.find(z=>p.x>z[0]&&p.x<z[1]&&Math.abs(p.y-z[2])<3);return z?z[3]*Math.sin(t*TAU/z[4]):0};
// The host starts the big moment when the leader gets close to its place (from, and how far before and after it), everyone counts down from there. In the last act it keeps coming back.
const bigAge=t=>G&&G.big!==undefined?t-G.big:-1e9,bigOn=t=>{const u=bigAge(t);return!!MAP.big&&u>=0&&u<MAP.big.dur},bigSoon=t=>{const u=bigAge(t);return!!MAP.big&&u<0&&u>-MAP.big.warn};
// only told to those it can reach
const bigNear=()=>Math.abs(G.cy-MAP.big.top)<2700;
function bigGo(d,w){if(w){G.eng=G.time+d;if(!MAP.ghost)return;banner('The ghost engine is behind you',2.2);return sfx('haunt')}G.bigT=G.time;G.big=G.time+d;if(bigNear()){banner(MAP.big.say,2.4);sfx(MAP.big.k==='dam'?'rumble':'siren')}}
function bigTick(dt){const B=MAP.big,t=G.time;if(!B||RIDE)return;
 if((role==='host'||solo())&&G.phase==='run'&&!(bigAge(t)<B.dur&&G.big!==undefined)&&!(solo()&&PR.train)){const l=alive().reduce((a,b)=>b.prog>a.prog?b:a,alive()[0]),at=B.at??=SEG.find(s=>s.a===B.from[0]&&s.b===B.from[1]).at,q=l&&((l.prog-at)%LOOP+LOOP*1.5)%LOOP-LOOP/2,first=G.big===undefined;
  const near=t>3&&q>B.zone[0]&&q<B.zone[1];if(l&&(act()===2?(first?t>5:t>G.big+B.dur+4)&&(B.k!=='dam'||near):(first||lone())&&near)){let d=B.warn;if(B.k==='express')while(d<13&&sched(t+d))d+=.25;fire({k:'big',d})}}
 if(B.k==='express')expressTick(B,t,dt);if(B.k==='crane'){const u=bigAge(t);if(u<9)for(const k of[0,5.9])if(u>=k&&u-dt<k){sfx(k?'thud':'magnet',{x:haul(k)[0]+HAUL.w/2,y:haul(k)[1]});if(bigNear())G.shake=Math.max(G.shake,.4)}}if(B.k==='dam')damTick(t,dt);engineTick(t,dt);if(MAP.cave)for(const c of MAP.cave)if(act()>=c[6]&&act()<=c[7])caveTick(c,dt)}
// ---------- trains ----------
// The everyday one keeps to its timetable and stays in the depot while the Express has the line.
function sched(t){const u=((t-5)%TPER+TPER)%TPER;if(t<5||!TR||solo()&&PR.train||G?.bigT!==undefined&&MAP.big.k==='express'&&t-u>G.bigT&&t-u<G.big+MAP.big.dur)return null;return runs(TR,u,TV)}
function runs(o,u,v){const f=o.a+u*v,a=Math.max(o.a,f-o.len),b=Math.min(o.b,f);return a<b?{a,b,f,v,o,on:Math.min(b,o.off??1e9)}:null}
const train=t=>MAP.big?.k==='express'&&bigOn(t)?runs(MAP.big,bigAge(t),MAP.big.v):sched(t);
const trainSoon=t=>{const u=((t-5)%TPER+TPER)%TPER;return MAP.big?.k==='express'&&bigSoon(t)||!!TR&&!(solo()&&PR.train)&&u>TPER-1.8&&!!sched(t+1.8)};
// how fast the train under a racer is going
const tv=()=>train(G.time)?.v||TV;
// The Express: smashes whatever stands on the line, and the signals over it come down for whoever rides on top
function expressTick(B,t,dt){const tr=bigOn(t)&&train(t);if(!tr)return;
 for(const d of PART)if(d.mat&&!isOff(d)&&d.y+d.h>B.top&&d.y<B.bed-2&&d.x<tr.b&&d.x+d.w>tr.f-500&&d.x+d.w>B.a)smashed(d);
 for(const p of G.ps)if(p.local&&!p.out&&p.onT&&!p.slide&&B.sig.some(s=>p.ox<s&&p.x>=s)&&p.y-p.h<B.top-42&&p.y>B.top-130){burst(p.x,p.y-60,12,'#ffd42e',420);sfx('clank',p);knock(p,-260,-420,.35,0,'signal')}
 const near=Math.abs(num(G.cx,tr.a,tr.b)-G.cx)<VW*.6&&Math.abs(G.cy-B.top)<VH*.7;if(near){G.shake=Math.max(G.shake,.42);
  if(!calm&&G.fx.length<150)for(const x of[tr.f-60,tr.f-560,tr.f-1100])if(Math.random()<dt*26)G.fx.push({x,y:B.bed-6,vx:-300-Math.random()*500,vy:-80-Math.random()*240,gr:900,r:3+Math.random()*4,t:0,d:.4,col:'#ffd42e',kind:'dot'})}}
// the arm of one signal: 0 is up, 1 is down in the way
const armAt=(s,t)=>{const B=MAP.big,u=bigAge(t)-(s-B.a)/B.v;return ease(sat((u+1.1)/.3))*(1-ease(sat((u-B.len/B.v-.1)/.4)))};
// ---------- the roof of the tunnel comes down: worked out from the clock, so everyone sees the same stones ----------
const CAVE=4.4;
function chunk(c,i,t){const v=t/CAVE+i*.618%1,n=Math.floor(v),u=(v-n)*CAVE,x=c[0]+(i+.5)*c[2]+((i*37+n*53)%9-4)*c[2]/9;if(c[0]+(i+1)*c[2]>c[1])return null;
 let top=c[3];for(const s of S)if(!s.k&&x>s.x&&x<s.x+s.w&&s.y+s.h<c[4]&&s.y+s.h>top)top=s.y+s.h;const y=top+20+Math.max(0,u-1.1)**2*1700,f=floorAt(x,top+40);return{x,y:c[5]==='bolt'?f:y,top,f,u,n,down:c[5]==='bolt'?u>1.1:y>f-24}}
function caveTick(c,dt){const T=G.time,zap=c[5]==='bolt';for(let i=0,k;k=chunk(c,i,T);i++){const was=chunk(c,i,T-dt);if(k.down&&!was.down&&k.n===was.n){burst(k.x,k.f-10,12,zap?'#fff6b0':c[5]==='branch'?WOOD:'#7d889c',460);puff2(k.x,k.f,8);if(Math.abs(k.x-G.cx)<VW*.6&&Math.abs(k.f-G.cy)<VH*.7)sfx(zap?'thunder':'thud',{x:k.x,y:k.f})}
  if(zap?k.u>1.1&&k.u<1.32:!k.down&&k.u>1.1)for(const p of G.ps)if(p.local&&!p.out&&!(p.inv>0)&&!safe(p)&&Math.abs(p.x-k.x)<50&&(zap?p.y>k.top&&p.y<k.f+20:p.y>k.y-34&&p.y-p.h<k.y+34))knock(p,p.vx*.3,-240,.4,0,zap?'lightning':c[5]==='branch'?'branch':'rubble')}}
// ---------- how it looks ----------
const BIGCAR=[];
function paintExpress(){if(BIGCAR.length)return;for(let i=0;i<3;i++){const c=sheet(494*1.2,118*1.2),x=c.getContext('2d'),q=new Path2D;x.scale(1.2,1.2);
 // the last car, the middle ones, and the nose
 if(i===2){q.moveTo(3,6);q.lineTo(330,6);q.bezierCurveTo(410,8,470,40,490,84);q.lineTo(490,102);q.lineTo(3,102)}else q.roundRect(3,6,488,96,i?6:[22,6,6,6]);
 ink(x,q,'#d8343f',6);x.save();x.clip(q);bx(x,0,74,494,40,'#8f1c33');bx(x,0,66,494,9,'#ffd42e');bx(x,0,12,494,8,'#ff8a80');x.restore();
 for(let k=0;k<(i===2?3:5);k++)rect(x,24+k*92,26,66,32,k%3===1?'#7a2436':'#ffe9a8',6,3.4);if(i===2){ink(x,hard([[310,24],[368,24],[424,56],[310,56]]),'#8fd6ff',4);dot(x,462,86,9,9,'#fff6c8')}
 put(x,piece(['Express','No stops','Express'][i],50,'#fff','#ffd42e'),i===2?200:246,70,.8,-.03);BIGCAR.push(c)}}
function drawTrain(tr,t){const o=tr.o,big=o!==TR,n=o.len/500,x=tr.f-o.len,j=calm?0:Math.sin(t*40)*(big?2.4:1.4);if(big)paintExpress();g.save();g.beginPath();g.rect(o.a,o.top-80,o.b-o.a,o.bed-o.top+82);g.clip();
 for(let i=Math.max(0,Math.floor((G.cx-VW/2-60-x)/500));i<n&&x+i*500<G.cx+VW/2+60;i++){g.drawImage(big?BIGCAR[i===0?0:i===n-1?2:1]:CARS[i%4],x+i*500+3,o.top-7+j,494,118);for(const w of[60,110,390,440]){const X=x+i*500+w,a=tr.f/11;ink(g,ball(X,o.bed-8,11),'#8b90a6',4);line(g,[[X-Math.cos(a)*7,o.bed-8-Math.sin(a)*7],[X+Math.cos(a)*7,o.bed-8+Math.sin(a)*7]],2.6)}}
 if(big&&!calm){g.fillStyle='#ffffff50';for(let i=0;i<9;i++){const X=G.cx+VW*(((i*.37-t*2.6)%1+1)%1-.5);if(X>tr.a&&X<tr.b)g.fillRect(X,o.top-46+i*19%130,170,5)}}
 g.fillStyle='#fff2a840';g.beginPath();g.moveTo(tr.f-6,o.top+52);g.lineTo(tr.f+(big?900:430),o.top-10);g.lineTo(tr.f+(big?900:430),o.top+108);g.lineTo(tr.f-6,o.top+80);g.fill();if(!big)ink(g,ball(tr.f-18,o.top+64,8),'#fff6c8',3.4);g.restore()}
// what belongs to the big moment and the act: the two doors of the Express, its signals and alarm lamps, and the holes in the roof
function drawActs(t,vis){const B=MAP.big,T=G.time;drawYard(t,vis);if(B?.k==='crane')craneBack(t,vis);if(B?.k==='express'){const on=bigSoon(T)||bigOn(T),q=bigAge(T);
  for(const[x,d]of[[B.a,1],[B.b,-1]])if(vis(x-140,B.top-160,280,300)){const X=d>0?x-96:x-4,k=on?ease(sat(d>0?(q+1)/.6:(q-(B.b-B.a)/B.v+1.4)/.5)):0;rect(g,X,B.top-52,100,B.bed-B.top+54,'#10161d',6,6);g.save();g.beginPath();g.rect(X+6,B.top-46,88,B.bed-B.top+46);g.clip();for(let i=0;i<4;i++)rect(g,X+4,B.top-46+i*39-k*170,92,37,i%2?'#59697a':'#6b7c8e',2,4);g.restore();ink(g,ball(X+50,B.top-78,16),on&&(calm||Math.floor(t*6)%2)?'#ff4b3e':'#5b1b17',5)}
  for(const s of B.sig)if(vis(s-120,B.top-460,240,460)){const a=armAt(s,T),y=B.top-196,r=(1-a)*1.45;bx(g,s-5,y-240,10,240,'#465a6c');rect(g,s-22,y-34,44,68,'#2b3947',8,5);ink(g,ball(s,y-12,10),a>.5?'#ff4b3e':'#7a2436',3);ink(g,ball(s,y+14,10),a>.5?'#254a2c':'#9bf25a',3);g.save();g.translate(s,y+30);g.rotate(r);rect(g,-7,0,14,54,'#8b90a6',0,4);stripes(g,-17,50,34,74);g.restore();if(a>.6)label('Duck!',s,y-62,34,'#ffd42e','#7a1238')}
  if(on){const a=calm?.7:.6+.4*Math.sin(t*9);for(let x=Math.ceil((G.cx-VW/2-400)/1100)*1100;x<G.cx+VW/2+400;x+=1100)if(x>B.a&&x<B.off&&vis(x-400,B.top-720,800,760)){g.globalAlpha=a;cone(g,x,B.top-560,20,340,560,'#ff3c32');g.globalAlpha=1;ink(g,ball(x,B.top-566,20),'#ff4b3e',5)}}}
 for(const C of MAP.cave||[])if(act()>=C[6]&&act()<=C[7])for(let i=0,k;k=chunk(C,i,T);i++){if(!vis(k.x-160,k.top-60,320,k.f-k.top+80))continue;if(C[5]!=='rock'){fromAbove(C,i,k);continue}const X=C[0]+(i+.5)*C[2];
  ink(g,hard([[X-190,k.top-8],[X-150,k.top+18],[X-90,k.top-4],[X-40,k.top+34],[X+30,k.top+6],[X+90,k.top+30],[X+170,k.top-8]]),'#141b26',6);line(g,[[X-60,k.top],[X-84,k.top+70],[X-66,k.top+110]],7,'#7d889c');line(g,[[X+66,k.top],[X+80,k.top+54]],7,'#7d889c');
  if(k.u<1.1){g.globalAlpha=.75;for(let j=0;j<5;j++){const u=(k.u*1.5+j*.2)%1;g.fillStyle='#b9c3d2';g.fillRect(k.x-16+j*8,k.top+u*420,5,16)}g.globalAlpha=.3*sat(k.u/.8);dot(g,k.x,k.f-3,54,9,'#000');g.globalAlpha=1}
  else if(!k.down){g.save();g.translate(k.x,k.y);g.rotate(k.u*(i%2?3:-3));ink(g,hard([[-36,-20],[4,-38],[38,-14],[30,24],[-8,36],[-38,14]]),'#7d889c',6);line(g,[[-14,-12],[8,0],[2,16]],4,'#59657a');g.restore()}}}
// The power is out: one small dark picture with holes for everything that shines, stretched over the view
let DIM=null,HALOS=null;
function gloom(t,L,U,vis){const d=MAP.dark;if(!d||!act())return;const W=256,H=144,k=W/VW,y0=Math.max(0,(d[0]-U)*k);if(y0>=H)return;
 if(!DIM){DIM=sheet(W,H);HALOS=sheet(64,64);const x=HALOS.getContext('2d'),q=x.createRadialGradient(32,32,4,32,32,32);q.addColorStop(0,'#000');q.addColorStop(.45,'#000c');q.addColorStop(1,'#0000');x.fillStyle=q;x.fillRect(0,0,64,64)}
 const c=DIM.getContext('2d'),spot=(x,y,a,b=a)=>c.drawImage(HALOS,(x-a-L)*k,(y-b-U)*k,a*2*k,b*2*k),blink=!calm&&t%6.5<.55&&Math.sin(t*46)>0;c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.fillStyle=d[1];c.globalAlpha=blink?.3:1;c.fillRect(0,y0,W,H-y0);c.globalAlpha=1;c.globalCompositeOperation='destination-out';
 for(const p of G.ps)if(!p.out)spot(p.x,p.y-40,p.id===me?430:300);for(const s of S)if(s.k==='grip'&&vis(s.x,s.y,s.w,60))spot(s.x+s.w/2,s.y+12,s.w*.72,90);BOX.forEach(([x,y],i)=>{if(G.box[i]<=G.time&&!shutIn(i)&&vis(x-120,y-120,240,240))spot(x,y,120)});
 for(const p of PART)if(p.k==='pad'&&vis(p.x-100,p.y-200,p.w+200,260))spot(p.x+p.w/2,p.y-30,p.w*.5+130,150);for(const w of G.atk)spot(w.x,w.y,260);
 for(const[a,b,y,,,,n]of MAP.water||[])if(act()>=(n||0)&&vis(a,y-120,b-a,300))spot((a+b)/2,y+30,(b-a)*.62,200);
 if(MAP.big?.sig)for(const s of MAP.big.sig)if(vis(s-200,MAP.big.top-400,400,400)&&armAt(s,G.time)>.3)spot(s,MAP.big.top-150,190);
 const tr=G.time>0&&train(G.time);if(tr){for(let x=tr.a;x<tr.b;x+=300)spot(x,tr.o.top+50,330,200);spot(tr.f+420,tr.o.top+50,620,260)}
 g.imageSmoothingEnabled=true;g.drawImage(DIM,L,U,VW,VW*H/W)}
Object.assign(SFX,{siren(){for(const w of[0,.62,1.24])fuzz(1.6,()=>{tone(420,880,.34,'sawtooth',.07,w,.03);tone(880,420,.26,'sawtooth',.07,w+.34,.01)});thump(70,1.6,.5);hiss(1.8,160,.4,420,.7,0,.5)}});Object.assign(LOUD,{siren:1});
