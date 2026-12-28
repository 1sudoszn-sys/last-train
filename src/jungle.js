// ---------- the jungle ----------
// Low road: a river of crocs, a mushroom grove, a ruined temple, a mud swamp under an old bridge, and a train that never made it. High road: boughs and beams.
// Then up the great tree, and home along its branches with vines over the gaps. Vines grab whoever jumps at them.
const JUNGLE={name:'Jungle Line',sky:2,song:1,beat:3,places:['Start line','Croc river','Mushroom grove','Temple doors','Old bridge','Lost train','Top of the tree','Vine valley','Tree village','The falls'],w:20000,h:4200,start:[1000,3900],train:null,rail:null,climb:18900,up:2160,low:3900,
 solid:[[0,-300,20000,200,'sky'],[0,0,200,4200,'trunk'],[19700,0,300,4200,'trunk'],
  [0,3900,2600,300],[2600,4030,3700,170],[6300,3900,6500,300],[12800,4030,2900,170],[15700,3900,4300,300],
  [7500,3528,420,336,'low'],[8250,3820,50,80,'gate'],
  [9300,3660,900,44,'slab'],[10900,3700,500,200,'stone'],[12150,3750,320,150,'stone'],
  [16000,3660,1100,44,'wreck'],[17500,3528,420,336,'low'],[19400,3050,300,850,'stump'],
  // up in the branches
  [16300,2160,2600,230,'bough'],[12900,2360,3400,130,'bough'],[9900,2160,3000,230,'bough'],[7700,2360,2200,130,'bough'],[4900,2160,2800,230,'bough'],[2160,2360,2740,130,'bough'],[760,2160,1400,230,'bough'],
  [17500,2080,50,80,'gate'],[12000,2000,440,160,'hut'],[11200,2000,440,160,'hut'],[10500,1788,300,336,'low'],[6900,1788,420,336,'low'],[5900,1788,420,336,'low'],[1500,2080,50,80,'gate']],
 parts:[...[3200,4450,5700,13400,14650].map(x=>['vine',x,3180,0,620,1]),...[15700,14450,13200,4300,3050].map(x=>['vine',x,1440,0,620,-1]),
  ['pad',6780,3900,170,1700],['pad',18950,3900,450,1960,[19540,1.11]],['pad',19400,3050,300,2010,[18600,1.15]],['pad',7560,2160,110,1650],
  ['door',9306,3704,26,196],['door',16006,3704,26,196],
  ...Array.from({length:8},(_,i)=>['grate',12800+i*312,3900,312]),...Array.from({length:6},(_,i)=>['grate',9580-i*316,2160,316])],
 cart:[{a:2760,b:3300,y:3915,w:340,T:5.2,leg:4080},{a:3720,b:4400,y:3915,w:340,T:4.6,leg:4080},{a:4860,b:5420,y:3915,w:340,T:5.6,leg:4080}],
 // slow water: from, to, surface, where the bank starts, mud
 water:[[2600,6100,3965,5900],[12800,15500,3965,15300,1]],
 grip:[[1450,3390,420],[2080,3130,420],[2900,2620,480],[3750,2620,560],[4750,2620,560],[5750,2620,560],[6650,2790,480],[7300,2790,560],[8200,2900,480],[8900,2900,420],
  [9900,2730,520],[10700,2700,520],[11600,2680,560],[11800,3390,420],[12500,2760,480],[13200,2620,480],[14000,2620,560],[14900,2620,560],[15700,2700,420],[16300,2740,560],[17100,2740,480],[17900,3390,480],[17900,2900,480],
  [18000,1650,560],[17100,1500,560],[16100,900,520],[15200,880,560],[14100,880,560],[13000,900,520],[12300,1620,480],[11800,1160,520],[10900,1160,560],[10000,1160,520],[9500,1640,560],[8600,1620,560],[7750,1620,480],[7000,1130,560],[6100,1130,560],[5250,1160,480],[4300,900,520],[3300,880,560],[2300,1000,480],[1300,1620,480]],
 one:[[1960,3660,230],[2330,3420,260],[6420,3420,230],[9050,3640,200],[12560,3420,230],[17250,3620,200],[2750,3120,1000,1],[4050,3120,850,1],[5250,3120,950,1],[7000,3280,1000,1],[8350,3420,700,1],[9500,3200,1100,1],[10950,3180,1050,1],[12950,3120,800,1],[14150,3120,950,1],[16200,3240,1000,1],
  [17600,1900,230],[16850,1640,240],[15300,1380,950,1],[13950,1380,900,1],[12800,1380,700,1],[10150,1660,1500,1],[9950,1900,230],[7450,1660,240],[5700,1660,1500,1],[4950,1500,240],[3900,1380,900,1],[2650,1380,800,1],[2150,1700,230]],
 slope:[[200,3620,760,3900],[5900,4030,6300,3900],[10500,3900,10900,3700],[11400,3700,11800,3900],[15300,4030,15700,3900],[12900,2160,13200,2360],[7700,2160,8000,2360],[2160,2160,2460,2360]],
 strip:[[1250,3900,420],[6350,3900,360],[8450,3900,420],[10950,3700,400],[9600,3660,420],[16350,3660,420],[15750,3900,240],[18350,3900,420],[4400,3120,420],[7250,3280,420],[11250,3180,420],[18150,2160,420],[16500,2160,420],[12600,2160,280],[10250,2160,240],[6300,1660,420],[5000,2160,420],[1000,2160,400],[14200,1380,420]],
 goo:[[14300,2360,420],[3400,2360,420]],
 box:[[1850,3835],[3500,3840],[4650,3840],[6000,3055],[7050,3835],[7400,3215],[8700,3355],[9900,3595],[9750,3835],[11150,3635],[11600,3115],[12650,3835],[13900,3835],[14600,3055],[16700,3595],[16600,3835],[18150,3835],[19180,2680],
  [18300,2095],[17000,1575],[15000,2090],[14400,1315],[12700,2095],[11800,1935],[11000,1595],[10050,2095],[8800,2095],[7300,2095],[6550,1595],[5300,2095],[3700,2090],[3050,1315],[1800,2095]],
 path:[[1000,3840],[18600,3840],[19300,3800],[19300,2100],[480,2100],[480,3800],[1000,3840]],
 spots:[[2450,3900],[6450,3900],[9100,3900],[12650,3900],[15800,3900],[18300,2160],[16450,2160],[12750,2160],[1900,2160]],
 murals:[],signs:[],arrows:[]};
MAPS.push(JUNGLE);
// A vine rests tied back toward the racers. Jump anywhere near it and it swings you across; it lets go by itself at the top, or when you jump. Diving goes under it.
const REST=-.66,vineAt=(x,y)=>PART.find(d=>d.k==='vine'&&d.x===x&&d.y===y);
function grab(p,d){if(p.ground||p.rope||p.kart||p.stun||p.dive||p.vn===d.i&&G.time<p.vt)return;const f=d.q,X=(p.x-d.x)*f,Y=p.y-42-d.y,l=Math.hypot(X,Y),a=Math.atan2(X,Y);
 if(p.vx*f<150||Y<80||a<-1.08||a>.1||l>d.h+30||l<d.h*.5)return;
 p.rope={x:d.x,y:d.y,l,t:0,v:1};p.hk=null;p.cd=.1;p.air=1;p.onT=p.slide=false;p.face=f;p.vn=d.i;p.vt=G.time+.9;p.vx=f*Math.max(620,Math.abs(p.vx));trick(p,p.sw?'Vine x'+(p.sw+1):'Vine swing')}
const wet=p=>!!MAP.water&&MAP.water.some(([a,b,y])=>p.x>a&&p.x<b&&p.y>y+30);
// ---------- how it looks ----------
const WOOD='#8f5d36',BARK='#6b452e',EARTH='#4d3529',MOSS='#74cf45',ROCK='#93a08b',GREENS=['#3f9d4f','#58b54a','#2f8556','#7cc653'],FAR=['#6f9a72','#7ba67b','#648f6c'];
const seeded=(n,f)=>{const k=rs;rs=n*7919%2147483646+1;f();rs=k};
// one leaf: l long, turned by a (0 hangs straight down)
function leaf(c,x,y,l,a,col,w=.34,lw=0){c.save();c.translate(x,y);c.rotate(a);const q=new Path2D;q.moveTo(0,0);q.quadraticCurveTo(l*w,l*.34,0,l);q.quadraticCurveTo(-l*w,l*.34,0,0);if(lw)ink(c,q,col,lw);else{c.fillStyle=col;c.fill(q)}c.strokeStyle='#ffffff38';c.lineWidth=Math.max(1.6,l*.03);c.beginPath();c.moveTo(0,l*.12);c.lineTo(0,l*.8);c.stroke();c.restore()}
// a round bunch of leaves
function clump(c,l,col,lw=0){c.beginPath();for(const[x,y,r]of l){c.moveTo(x+r,y);c.arc(x,y,r,0,7)}if(lw){c.strokeStyle=INK;c.lineWidth=lw*2;c.stroke()}c.fillStyle=col;c.fill()}
const fern=(c,x,y,s,n)=>seeded(n,()=>{for(let i=0;i<7;i++){const a=(i-3)*.42+rnd(.16,-.16);leaf(c,x,y+4,s*rnd(1.15,.75),Math.PI+a,GREENS[(n+i)%4],.2,2.6)}});
// a tree far enough back to stay out of the way
function trunk(c,x,a,b,w,n){const col=FAR[n%3];c.fillStyle=col;c.beginPath();c.moveTo(x-w/2,a);c.lineTo(x-w/2,b-90);c.quadraticCurveTo(x-w/2,b-20,x-w,b);c.lineTo(x+w,b);c.quadraticCurveTo(x+w/2,b-20,x+w/2,b-90);c.lineTo(x+w/2,a);c.fill();c.fillStyle='#ffffff1c';c.fillRect(x-w/2+8,a,w*.16,b-a-70);c.strokeStyle='#33594a55';c.lineWidth=5;c.lineCap='round';seeded(n+3,()=>{c.beginPath();for(let y=a+40;y<b-120;y+=rnd(150,80)){const X=x+rnd(w*.32,-w*.2);c.moveTo(X,y);c.quadraticCurveTo(X+rnd(9,-9),y+30,X,y+rnd(80,40))}c.stroke()})}
let JSKY=null,JMID=null,jungleK=0;
function paintJungle(){jungleK=K;const z=Math.min(K,.6),W=VW+1100,H=VH+560;JSKY=sheet(W*z,H*z);let c=JSKY.getContext('2d',{alpha:false});c.scale(z,z);rs=5151;
 let q=c.createLinearGradient(0,0,0,H);for(const[a,k]of[[0,'#3fa69a'],[.3,'#7cc9a4'],[.58,'#cfe9b0'],[.8,'#f6efb4'],[1,'#a9d79c']])q.addColorStop(a,k);c.fillStyle=q;c.fillRect(0,0,W,H);
 q=c.createRadialGradient(W*.62,620,30,W*.62,620,900);q.addColorStop(0,'#fffbe0');q.addColorStop(.16,'#fff4bfb0');q.addColorStop(1,'#fff4bf00');c.fillStyle=q;c.fillRect(0,0,W,H);dot(c,W*.62,620,110,110,'#fffdf0');
 // flat-topped mountains with a waterfall
 for(const[b,h,k]of[[1500,760,'#9fcfaa'],[1600,560,'#86bf9a']]){c.fillStyle=k;c.beginPath();c.moveTo(0,H);c.lineTo(0,b);for(let x=0;x<W;){const w=rnd(420,220),t=b-h*rnd(1,.35);c.lineTo(x+w*.24,t);c.lineTo(x+w*.62,t+rnd(20,-20));c.lineTo(x+w,b-rnd(120));x+=w}c.lineTo(W,H);c.fill()}
 for(const[x,y,w]of[[W*.3,1010,34],[W*.83,1080,26]]){c.fillStyle='#f4fff4d0';c.fillRect(x,y,w,520);dot(c,x+w/2,y+520,w*2.4,30,'#f4fff490')}
 // treetops, each row nearer and darker
 for(const[b,r,k]of[[1500,120,'#78b98a'],[1640,150,'#5da67a'],[1790,180,'#479068']]){const l=[];for(let x=-60;x<W+100;x+=r*.72)l.push([x,b+rnd(70,-90),r*rnd(1.1,.7)]);clump(c,l,k);c.fillRect(0,b,W,H-b);for(let i=0;i<9;i++){const x=rnd(W),h=rnd(330,170);c.strokeStyle=c.fillStyle=k;c.lineCap='round';c.lineWidth=13;c.beginPath();c.moveTo(x-20,b);c.quadraticCurveTo(x+12,b-h*.5,x,b-h);c.stroke();for(let j=0;j<7;j++){const d=(j-3)/3,l=rnd(150,115);c.beginPath();c.moveTo(x,b-h);c.quadraticCurveTo(x+d*l*.55,b-h-l*(.62-Math.abs(d)*.24),x+d*l,b-h+l*(Math.abs(d)*.62-.18));c.quadraticCurveTo(x+d*l*.5,b-h-l*(.3-Math.abs(d)*.3),x,b-h);c.fill()}}}
 // sunbeams
 c.save();c.globalCompositeOperation='soft-light';for(let i=0;i<7;i++){const x=W*.12+i*W*.14+rnd(90),w=rnd(190,80);c.fillStyle='#ffffc8'+(i%2?'70':'a0');c.beginPath();c.moveTo(x+520,0);c.lineTo(x+520+w,0);c.lineTo(x+w*2.1-260,H);c.lineTo(x-260,H);c.fill()}c.restore();
 // a nearer row of trees that slides past faster, and joins up with itself
 JMID=sheet(2560*z,2000*z);c=JMID.getContext('2d');c.scale(z,z);rs=777;c.globalAlpha=.8;
 for(const[x,w,k]of[[180,90,'#4f9470'],[760,150,'#418462'],[1330,80,'#4f9470'],[1890,170,'#418462'],[2370,70,'#4f9470']]){const r0=rs;for(const o of[-2560,0,2560]){rs=r0;c.save();c.translate(o,0);c.fillStyle=k;c.fillRect(x-w/2,0,w,2000);for(let i=0;i<3;i++){const y=rnd(1500,250),d=i%2?1:-1;ink(c,tube([[x,y+90],[x+d*w,y+30],[x+d*(w+120),y-20]],t=>w*.16*(1-t*.7)),k,0.01);clump(c,[[x+d*(w+90),y-30,70],[x+d*(w+170),y-10,56],[x+d*(w+30),y-54,52]],k)}
  c.strokeStyle=k;c.lineWidth=7;c.beginPath();c.moveTo(x,rnd(200));c.quadraticCurveTo(x+260,rnd(900,500),x+rnd(470,380),0);c.stroke();c.restore()}}
 c.globalAlpha=1}
function jungleSky(L,U){if(!JSKY||jungleK!==K)paintJungle();const v=num(U/(MH-VH),0,1),z=JSKY.width/(VW+1100);g.drawImage(JSKY,num(L/(MW-VW),0,1)*1100*z,v*540*z,VW*z,VH*z,L,U,VW,VH);
 for(let X=L-(((L*.3)%2560)+2560)%2560;X<L+VW;X+=2560)g.drawImage(JMID,X,U-v*(1990-VH),2561,2000)}
// What never moves behind the racers. TREES holds up every bough: worked out once in jungleBuild.
const TREES=[];
function jungleBuild(){TREES.length=0;const up=(x,y)=>{let r=0;for(const s of S)if(/bough/.test(s.k)&&x>s.x&&x<s.x+s.w&&s.y+s.h<y)r=Math.max(r,s.y+s.h-6);return r};
 for(const s of ONE)if(s.k===1){const n=TREES.length,x=s.x+s.w*(.3+(n%3)*.2);TREES.push([x,up(x,s.y),floorAt(x,s.y+40),86+(n*37%4)*22,n])}
 for(const[x,y]of[[1300,3890],[9700,3890],[18000,3890],[6500,3890],[17800,2150],[8900,2150],[1100,2150],[12700,2150]])TREES.push([x,up(x,y-300),floorAt(x,y),130,TREES.length]);TREES.sort((a,b)=>a[3]-b[3])}
function jungleBack(c,x0,y0,w,h,vis){const x1=x0+w,y1=y0+h;
 // the great tree, wide enough to climb
 if(vis(18760,0,1000,4000)){c.fillStyle='#5d7f5f';c.beginPath();c.moveTo(18860,0);c.lineTo(18860,3560);c.quadraticCurveTo(18850,3800,18680,3900);c.lineTo(19720,3900);c.lineTo(19720,0);c.fill();c.fillStyle='#4a6b50';c.beginPath();c.moveTo(18860,0);c.lineTo(18860,3560);c.quadraticCurveTo(18850,3800,18680,3900);c.lineTo(18800,3900);c.quadraticCurveTo(18920,3760,18920,3520);c.lineTo(18920,0);c.fill();c.fillStyle='#74966f';c.fillRect(18990,0,70,3700);c.fillRect(19250,0,30,3820);for(const[x,y,s]of[[18880,2860,1],[18880,2960,.7],[18880,1320,.9],[18880,640,1.1]]){c.fillStyle='#d99a5e';c.beginPath();c.ellipse(x,y,84*s,34*s,0,Math.PI,TAU);c.fill();c.fillStyle='#f0c48a';c.fillRect(x-84*s,y-3,168*s,8)}c.strokeStyle='#3d604b';c.lineWidth=9;c.lineCap='round';seeded(5,()=>{c.beginPath();for(let i=0;i<70;i++){const x=rnd(19680,18900),y=rnd(3800);c.moveTo(x,y);c.quadraticCurveTo(x+rnd(26,-26),y+80,x+rnd(12,-12),y+rnd(260,120))}c.stroke()});for(const[x,y,r]of[[19180,3390,60],[19330,2560,74],[19090,1840,52]]){dot(c,x,y,r,r*1.3,'#2b463a');dot(c,x+4,y+8,r*.72,r,'#1d3029');for(const d of[-1,1])dot(c,x+d*r*.26,y,7,9,'#ffe27a')}}
 for(const[x,a,b,z,n]of TREES)if(vis(x-z,a,z*2,b-a))trunk(c,x,a,b,z,n);
 // the temple
 if(vis(8900,2880,3900,1030)){for(const[a,b,y]of[[9180,12560,3420],[9560,12200,3200],[9980,11780,3000]]){c.fillStyle='#8fa58c';c.fillRect(a,y,b-a,3900-y);c.fillStyle='#a9bca0';c.fillRect(a,y,b-a,16);c.fillStyle='#7a927b';for(let Y=y+90;Y<Math.min(3900,y+230);Y+=90)c.fillRect(a,Y,b-a,5);for(let X=a+110;X<b;X+=150)for(let Y=y+16,i=0;Y<y+200;Y+=90,i++)c.fillRect(X+(i%2)*70,Y,5,76)}
  for(let i=0;i<7;i++){const X=9420+i*430;c.fillStyle='#4f6b5b';c.beginPath();c.moveTo(X,3900);c.lineTo(X,3560);c.arc(X+75,3560,75,Math.PI,0);c.lineTo(X+150,3900);c.fill();c.fillStyle='#3f584b';c.fillRect(X,3560,26,340)}
  // the big stone face
  const X=10880,Y=3060;c.fillStyle='#9fb397';c.beginPath();c.roundRect(X-190,Y-190,380,330,60);c.fill();c.fillStyle='#6d866f';for(const d of[-1,1]){c.beginPath();c.roundRect(X+d*92-52,Y-86,104,56,18);c.fill();dot(c,X+d*92,Y-58,16,16,'#ffd42e')}c.beginPath();c.roundRect(X-26,Y-50,52,90,20);c.fill();c.beginPath();c.roundRect(X-110,Y+62,220,40,18);c.fill();c.fillStyle='#9fb397';for(let i=-2;i<3;i++)c.fillRect(X+i*42-3,Y+62,6,40)}
 // old bridge ropes, and the posts that hold them
 for(const[a,b,y]of[[12800,15296,3900],[8000,9896,2160]])if(vis(a-40,y-170,b-a+80,190)){for(const X of[a-12,b-8])rect(c,X,y-150,22,170,BARK,4,5);const n=Math.round((b-a)/630),s=(b-a)/n;for(const[l,q]of[[13,INK],[6,'#c9a063']])for(const o of[-140,-76]){c.strokeStyle=q;c.lineWidth=l;c.lineCap='round';c.beginPath();c.moveTo(a,y+o);for(let i=0;i<n;i++)c.quadraticCurveTo(a+(i+.5)*s,y+o+(o<-100?88:60),a+(i+1)*s,y+o);c.stroke()}for(let i=1;i<n;i++)rect(c,a+i*s-8,y-146,16,150,BARK,3,4)}
 // the train that never made it, full of leaves
 for(const s of S)if(s.k==='wreck'&&vis(s.x-30,s.y,s.w+60,260)){rect(c,s.x+4,s.y+30,s.w-8,s.h+162,'#74876f',0,5);for(let X=s.x+60;X<s.x+s.w-90;X+=128){rect(c,X,s.y+58,92,70,X%3?'#3d5548':'#e9f2b0',6,4);line(c,[[X+18,s.y+60],[X+50,s.y+96],[X+44,s.y+126]],3,'#ffffff70');rect(c,X+6,s.y+170,80,44,'#a34a57',10,4)}for(const X of[110,200,s.w-210,s.w-120])ink(c,ball(s.x+X,s.y+234,15),'#9c6b45',4);seeded(9,()=>{for(let X=s.x+30;X<s.x+s.w;X+=rnd(120,60))leaf(c,X,s.y+40,rnd(90,50),rnd(.3,-.3),GREENS[rnd(4)|0],.3,3)})}
 // painted boards on ropes
 for(const[t,x,Y,z,,,b]of MAP.murals)if(b){const W=t.length*z*.42+120,H=z*b,y=Y-(1.7-b)*z/2;if(!vis(x-W/2-20,y-H/2-700,W+40,H+720))continue;for(const X of[x-W*.36,x+W*.36])line(c,[[X,y-H/2-700],[X,y-H/2+10]],10,'#4a6b3f');rect(c,x-W/2,y-H/2,W,H,'#7a4f30',12,8);c.fillStyle='#8f6039';for(let i=0;i<4;i++)c.fillRect(x-W/2+10,y-H/2+12+i*(H-16)/4,W-20,(H-16)/4-8)}
 for(const[,x,y]of MAP.signs)if(vis(x-90,y-600,180,640))for(const d of[-60,60])line(c,[[x+d,y-600],[x+d,y+6]],6,'#4a6b3f');
 // ferns and flowers along the ground
 for(const s of S)if((!s.k&&s.y===MAP.low||s.k==='bough')&&vis(s.x,s.y-130,s.w,140))for(let X=Math.ceil(Math.max(s.x+50,x0-320)/170)*170;X<Math.min(s.x+s.w-40,x1+160);X+=170){const n=X*31%97;if(n<46)fern(c,X+n,s.y,52+n%5*13,n+1);else if(n>84){line(c,[[X,s.y],[X+4,s.y-54]],5,'#2f8556');for(let i=0;i<6;i++)leaf(c,X+4,s.y-56,24,i*TAU/6,n%2?'#ff86c0':'#ffd42e',.5,2);dot(c,X+4,s.y-56,7,7,'#fff3b0')}}
 // leaves under every bough, and right along the top
 for(const s of S)if(s.k==='bough'&&vis(s.x,s.y+s.h-20,s.w,230))for(let X=Math.ceil(Math.max(s.x+60,x0-240)/150)*150;X<Math.min(s.x+s.w-40,x1+240);X+=150)seeded(X,()=>{const y=s.y+s.h-16;clump(c,[[X,y+rnd(26),rnd(74,50)],[X+66,y+rnd(20),rnd(60,40)],[X-50,y+rnd(14),44]],'#3b7d58');for(let i=0;i<4;i++)leaf(c,X+rnd(70,-70),y+34,rnd(110,60),rnd(.35,-.35),['#3b7d58','#4a9163'][i%2],.3)});
 if(y0<240)for(let X=Math.floor((x0-240)/140)*140;X<x1+240;X+=140)seeded(X+5e4,()=>{clump(c,[[X,rnd(40),rnd(120,80)],[X+70,rnd(20),rnd(110,70)]],'#3b7d58');for(let i=0;i<4;i++)leaf(c,X+rnd(70,-70),rnd(90,50),rnd(130,70),rnd(.4,-.4),['#3b7d58','#4a9163'][i%2],.3)})}
const mossy=(c,x,y,w)=>{c.fillStyle='#4c9a38';c.fillRect(x+3,y+3,w-6,13);c.fillStyle='#a5ec6b';c.fillRect(x+8,y+2,w-16,4)};
function jungleSolid(c,s,x0,y0,x1,y1){const{x,y,w,h,k}=s,a=Math.max(x,x0-20),b=Math.min(x+w,x1+20);
 if(k==='sky')return;
 if(k==='gate'){for(const X of[2,26])rect(c,x+X-4,y+8,28,h-8,X>9?'#7c5131':WOOD,8,5);ink(c,ball(x+25,y+16,31,15),'#d9a566',5);dot(c,x+25,y+16,17,8,'#b98248');dot(c,x+25,y+16,7,3.4,'#8a5a35');return}
 if(k==='low'){rect(c,x,y,w,h,ROCK,16,7);c.fillStyle='#7c8a77';c.fillRect(x+14,y+h*.36,w-28,6);for(const d of[-1,1]){const X=x+w/2+d*w*.24;rect(c,X-46,y+50,92,46,'#5c6b5b',16,5);dot(c,X,y+74,13,13,'#ffd42e')}stripes(c,x,y+h-26,w,26);put(c,piece('Slide',84,'#ff86c0'),x+w/2,y+h-88,1.1,-.08);return}
 if(k==='stump'){rect(c,x+6,y+20,w-12,h-20,'#e8d9b8',20,6);c.fillStyle='#00000014';for(let X=x+40;X<x+w-20;X+=46)c.fillRect(X,y+60,12,h-60);return}
 if(k==='hut'){rect(c,x,y,w,h,'#b07a45',6,6);c.fillStyle='#8d5c30';for(let X=x+34;X<x+w-10;X+=42)c.fillRect(X,y+26,5,h-30);for(const X of[w*.24,w*.76]){ink(c,ball(x+X,y+92,32),'#ffe39a',6);line(c,[[x+X-30,y+92],[x+X+30,y+92]],5,'#6b452e');line(c,[[x+X,y+62],[x+X,y+122]],5,'#6b452e')}rect(c,x+w/2-34,y+56,68,h-56,'#5a3a26',8,5);seeded(x,()=>{for(let X=x+4;X<x+w;X+=24)leaf(c,X,y+6,rnd(62,40),rnd(.16,-.16),GREENS[rnd(4)|0],.3,3)});return}
 c.strokeStyle=INK;c.lineWidth=10;c.strokeRect(x,y,w,k?h:4030-y);
 if(k==='trunk'){c.fillStyle=BARK;c.fillRect(x,y,w,h);seeded(x+7,()=>{for(let Y=0;Y<h;Y+=70){const X=x+rnd(w-40,20),l=rnd(170,70);if(Y+l<y0||Y>y1)continue;c.strokeStyle=Y%140?'#4c3020':'#87593b';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+rnd(20,-20),Y+l/2,X,Y+l);c.stroke()}});const e=x?x:x+w-14;c.fillStyle='#8f6241';c.fillRect(e,y,14,h);seeded(x+11,()=>{for(let Y=120;Y<h;Y+=rnd(420,210)){const l=rnd(100,60);if(Y+130<y0||Y-130>y1)continue;for(const j of[-.5,0,.5])leaf(c,x?x+6:x+w-6,Y,l,(x?1:-1)*(1.3+j),GREENS[rnd(4)|0],.3,3)}});return}
 if(k==='bough'){c.fillStyle=WOOD;c.fillRect(x,y,w,h);c.fillStyle='#7a4d2c';c.fillRect(x,y+h*.62,w,h*.38);c.strokeStyle='#5f3b22';c.lineWidth=6;c.lineCap='round';c.beginPath();for(let X=Math.floor(a/190)*190;X<b;X+=190)for(let i=0;i<3;i++){const p=X+i*67%190,Y=y+38+i*(h-60)/3;if(p<x+20||p+130>x+w-10)continue;c.moveTo(p,Y);c.quadraticCurveTo(p+60,Y+12,p+124,Y)}c.stroke();for(let X=Math.floor(a/760)*760+300;X<b;X+=760)if(X>x+60&&X<x+w-60){ink(c,ball(X,y+h*.5,34,24),'#7a4d2c',5);dot(c,X,y+h*.5,18,12,'#5f3b22')}return}
 if(k==='slab'||k==='stone'){c.fillStyle=ROCK;c.fillRect(x,y,w,h);c.fillStyle='#74836f';for(let Y=y+(h>60?70:0);Y<y+h-10;Y+=70)if(Y>y)c.fillRect(x,Y,w,5);for(let X=x+100,i=0;X<x+w-20;X+=100,i++)c.fillRect(X,y+(h>60&&i%2?70:12),5,Math.min(70,h-14));c.fillStyle='#ffffff30';c.fillRect(x+4,y+h-9,w-8,4);return}
 if(k==='wreck'){c.fillStyle='#b9c4a4';c.fillRect(x,y,w,h);c.fillStyle='#b8613c';for(let X=x+50;X<x+w-60;X+=170)c.fillRect(X,y+16,64,12);c.fillStyle='#d6496a';c.fillRect(x+4,y+h-13,w-8,8);return}
 // earth, with stones and roots in it
 c.fillStyle=EARTH;c.fillRect(x,y,w,h);c.fillStyle='#5f4232';c.fillRect(x,y,w,58);seeded(3,()=>0);for(let X=Math.floor(a/64)*64;X<b;X+=64){const n=Math.abs(Math.sin(X*12.9898)*43758.5453)%1*101|0;if(X<x+24||X>x+w-24)continue;if(n<50)ink(c,ball(X,y+76+n%5*36,9+n%4*5,7+n%3*4),n%2?'#8d7a66':'#6f5a4a',3);else if(n>90){c.strokeStyle='#7a573f';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(X,y+16);c.quadraticCurveTo(X+34,y+60,X+4,y+96);c.moveTo(X+18,y+56);c.quadraticCurveTo(X+44,y+66,X+48,y+92);c.stroke()}}}
const wood=(c,x,y,w,h)=>{c.strokeStyle='#5f3b22';c.lineWidth=4;c.lineCap='round';c.beginPath();for(let X=x+24;X<x+w-70;X+=104){c.moveTo(X,y+h*.62);c.quadraticCurveTo(X+30,y+h*.8,X+64,y+h*.62)}c.stroke()};
// boughs you run along, small branches, and the ones with yellow rope that hold a hook
function jungleDeck(c,s){const{x,y,w}=s;if(s.k){rect(c,x-6,y,w+12,40,WOOD,18,6);wood(c,x,y,w,40);mossy(c,x+4,y,w-8);seeded(x,()=>{for(let X=x+30;X<x+w;X+=rnd(190,90))leaf(c,X,y+34,rnd(58,34),rnd(.5,-.5),GREENS[rnd(4)|0],.32,3)})}
 else{rect(c,x-4,y,w+8,22,'#a8703f',11,5);mossy(c,x+2,y-1,w-4);for(const d of[-1,1])for(const j of[0,.5])leaf(c,d<0?x+4:x+w-4,y+12,46,d*(-1.2-j),GREENS[j?1:3],.34,3)}}
function jungleBeam(c,x,y,w,h){rect(c,x-10,y-2,w+20,h+4,WOOD,13,5.4);wood(c,x,y-4,w,h);const n=Math.max(2,Math.round(w/130));for(let i=0;i<n;i++){const X=x+w*(i+.5)/n;rect(c,X-24,y-6,48,h+12,LOWC,6,4.6);for(const o of[-9,9])line(c,[[X+o-5,y+h+3],[X+o+5,y-3]],6)}for(const d of[-1,1])leaf(c,d<0?x-6:x+w+6,y+10,50,d*-1.1,GREENS[1],.34,3)}
function liana(c,x,y,l){line(c,[[x+4,y],[x+4,y+l]],10,'#2c4a30');line(c,[[x+4,y],[x+4,y+l]],5,'#5f9a45');for(let Y=y+60;Y<y+l-30;Y+=150)leaf(c,x+4,Y,30,Y%300<150?1:-1,'#4a9163',.36)}
// ---------- the parts that move ----------
const swayOf=d=>calm?0:Math.sin(G.time*1.3+d.i*1.7)*.035;
// Where a vine hangs right now. It snaps to whoever takes it, and swings back like a real one when they let go.
function vines(dt,vis){for(const d of PART){if(d.k!=='vine')continue;const p=G.ps.filter(p=>!p.out&&p.rope&&p.rope.x===d.x&&p.rope.y===d.y),rest=REST*d.q+swayOf(d);if(d.a===undefined){d.a=rest;d.v=0;d.l=d.h}
  const h=p[0];if(h){const hx=h.x+(h.A?.hand?.[0]||0)*SCALE,hy=h.y+(h.A?.hand?.[1]||-60)*SCALE,a=Math.atan2(hx-d.x,hy-d.y),k=Math.min(1,dt*26);d.v=(a-d.a)*Math.min(9,1/Math.max(dt,.004))*.6;d.a+=(a-d.a)*k;d.l+=(Math.hypot(hx-d.x,hy-d.y)-d.l)*k}
  else{const n=Math.max(1,Math.ceil(dt*120));for(let i=0;i<n;i++){d.v+=((rest-d.a)*13-d.v*2.1)*dt/n;d.a+=d.v*dt/n}d.l+=(d.h-d.l)*Math.min(1,dt*5)}
  if(!vis(d.x-700,d.y-40,1400,d.h+160))continue;for(const o of p.slice(1)){const X=o.x+(o.A?.hand?.[0]||0)*SCALE,Y=o.y+(o.A?.hand?.[1]||-60)*SCALE;line(g,[[d.x,d.y],[X,Y]],15);line(g,[[d.x,d.y],[X,Y]],8,'#5f9a45')}const x=d.x+Math.sin(d.a)*d.l,y=d.y+Math.cos(d.a)*d.l,b=h?0:num(d.v*24,-46,46),mx=mix(d.x,x,.5)-Math.cos(d.a)*b,my=mix(d.y,y,.5)+Math.sin(d.a)*b,tl=h?70:46,ex=x+Math.sin(d.a*.3)*tl,ey=y+tl;
  for(const[w,c]of[[19,INK],[11,'#5f9a45'],[4,'#a5ec6b']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(d.x,d.y-12);g.quadraticCurveTo(mx,my,x,y);g.lineTo(ex,ey);g.stroke()}
  for(let i=1;i<7;i++){const u=i/7,X=(1-u)*(1-u)*d.x+2*u*(1-u)*mx+u*u*x,Y=(1-u)*(1-u)*d.y+2*u*(1-u)*my+u*u*y;leaf(g,X,Y,34,(i%2?1:-1)*1.05-d.a,GREENS[i%4],.38,3)}
  // a bright grip at the end shows it is there to be taken
  g.save();g.translate(x,y);g.rotate(-d.a);rect(g,-14,-34,28,40,LOWC,7,5);line(g,[[-10,-12],[10,-24]],6);g.restore();rect(g,d.x-26,d.y-22,52,24,WOOD,9,5)}}
// a crocodile that does not mind being stood on. Every second one has shades
function croc(c,x,f,t,i){const w=c.w,y=c.y,m=calm?0:Math.max(0,Math.sin(t*1.6+i*2)-.55)*.9,col='#63ad3f';g.save();g.translate(x+w/2,y);g.scale(f,1);
 const tl=calm?0:Math.sin(t*5+i)*16;ink(g,tube([[-w*.4,34],[-w*.62,40+tl*.4],[-w*.8,30+tl]],k=>26*(1-k*.86)),col,6);
 ink(g,soft([[-w*.46,30],[-w*.4,4],[-w*.2,-1],[w*.2,-1],[w*.34,4],[w*.36,60],[0,82],[-w*.38,66]]),col,6);
 for(let k=0;k<7;k++){const X=-w*.36+k*w*.095;ink(g,hard([[X,8],[X+13,-3],[X+26,8]]),'#3f8130',3.4)}
 g.save();g.translate(w*.33,38);g.rotate(m*.3);ink(g,soft([[-8,-6],[w*.12,2],[w*.27,2],[w*.27,16],[w*.1,22],[-10,20]]),'#4f9434',5);g.restore();
 g.save();g.translate(w*.33,26);g.rotate(-m*.75);ink(g,soft([[-16,-16],[6,-26],[w*.14,-14],[w*.27,-12],[w*.28,4],[w*.1,8],[-14,12]]),col,5.4);for(let k=0;k<5;k++)g.fillStyle='#fff',g.beginPath(),g.moveTo(w*.05+k*17,6),g.lineTo(w*.05+k*17+6,17),g.lineTo(w*.05+k*17+12,6),g.fill();dot(g,w*.255,-9,4,3,INK);
 if(i%2){rect(g,-6,-33,34,17,INK,5,2);line(g,[[-20,-28],[-4,-27]],5);g.fillStyle='#ffffff80';g.fillRect(0,-30,9,4)}else{ink(g,ball(8,-25,12),'#fff3b0',4.4);dot(g,11,-25,3.4,7,INK)}g.restore();g.restore()}
function mushroom(d,k,t){const x=d.x+d.w/2,w=d.w/2+14,y=d.y-6-k*-26,h=Math.min(64,26+d.w*.11)*(1-k*.3),q=new Path2D;q.moveTo(x-w,d.y+34);q.bezierCurveTo(x-w*1.02,y-h*.16,x-w*.62,y-3,x,y-3);q.bezierCurveTo(x+w*.62,y-3,x+w*1.02,y-h*.16,x+w,d.y+34);q.quadraticCurveTo(x,d.y+52,x-w,d.y+34);ink(g,q,'#ff5a4f',6);g.save();g.clip(q);for(const[a,b,r]of[[-.62,24,.13],[-.24,8,.17],[.2,18,.12],[.6,20,.15],[.02,36,.09]])dot(g,x+a*w,d.y+b,Math.max(10,r*w),Math.max(6,r*w*.5),'#fff3e0');g.restore()}
// the waterfall at the way down, and light that drifts through the trees
function falls(t,vis){if(vis(200,0,560,3860)){const y0=Math.max(0,G.cy-VH/2-60),y1=Math.min(3850,G.cy+VH/2+60),e=y=>738+(calm?0:Math.sin(y*.011-t*7)*9+Math.sin(y*.027-t*11)*5);g.globalAlpha=.6;g.fillStyle='#9adcef';g.beginPath();g.moveTo(206,y0);for(let y=y0;y<=y1;y+=40)g.lineTo(e(y),y);g.lineTo(e(y1),y1);g.lineTo(206,y1);g.fill();g.strokeStyle='#f2fdff';g.lineWidth=8;g.beginPath();for(let y=y0;y<=y1;y+=40)g.lineTo(e(y),y);g.stroke();g.lineCap='round';for(let i=0;i<44;i++){const x=226+i%22*23.6,l=150+i*67%170,u=calm?i*.13%1:(t*(.46+i%5*.06)+i*.37)%1,y=u*(3850-l);if(y>y1||y+l<y0)continue;g.globalAlpha=.75*Math.min(1,u*14,(1-u)*14);g.strokeStyle=i%3?'#f2fdff':'#58b7dc';g.lineWidth=5+i%4*3;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+l);g.stroke()}
  for(let i=0;i<9;i++){const u=calm?.5:(t*.7+i/9)%1;g.globalAlpha=.5*(1-u);dot(g,240+i*62,3780-u*70+(i*37%60),40+u*46,30+u*30,'#f2fdff')}g.globalAlpha=1}
 if(calm)return;for(let i=0;i<14;i++){const x=G.cx-VW/2+((i*397+t*(9+i%4*5)-G.cx*.15)%VW+VW)%VW,y=G.cy-VH/2+((i*263+Math.sin(t*.7+i)*60-G.cy*.1)%VH+VH)%VH,a=.5+.5*Math.sin(t*2.1+i*1.9);g.globalAlpha=.25*a;dot(g,x,y,15,15,'#fff7a8');g.globalAlpha=.9*a;dot(g,x,y,4.4,4.4,'#fffbd6')}g.globalAlpha=1}
// water goes over the racers' legs
function jungleFront(t,vis){for(const[a,b,y,bank,mud]of MAP.water){if(!vis(a,y-20,b-a,140))continue;const x0=Math.max(a,G.cx-VW/2-60),x1=Math.min(b,G.cx+VW/2+60),Y=x=>y+(calm?0:Math.sin(x*.016+t*2.4)*5+Math.sin(x*.041-t*3.1)*3),q=new Path2D;for(let x=x0;x<=x1;x+=32)q.lineTo(x,Y(x));q.lineTo(x1,Y(x1));const s=new Path2D(q);q.lineTo(x1,4030-Math.max(0,x1-bank)*.325);q.lineTo(Math.min(x1,bank),4030);q.lineTo(x0,4030);q.closePath();g.globalAlpha=.66;g.fillStyle=mud?'#7a5a34':'#2fa7a0';g.fill(q);g.globalAlpha=1;g.lineCap=g.lineJoin='round';for(const[w,c]of[[11,INK],[5,mud?'#c9a063':'#c9f4ff']]){g.strokeStyle=c;g.lineWidth=w;g.stroke(s)}
  g.fillStyle=mud?'#c9a06370':'#c9f4ff70';for(let i=Math.ceil(x0/190);i*190<x1-60;i++)g.fillRect(i*190+(calm?0:Math.sin(t+i)*22),y+30+i*37%44,44+i*13%30,5)}}
// what is underfoot, for the sounds
function jungleKind(p){const on=s=>p.x>s.x-14&&p.x<s.x+s.w+14&&Math.abs(s.y-p.y)<3,z=GOO.some(z=>p.x>z[0]&&p.x<z[0]+z[2]&&Math.abs(p.y-z[1])<3),s=S.find(on);return z?'goo':onStrip(p)?'strip':p.ct||ONE.some(on)||/bough|hut|gate/.test(s?.k)?'wood':s?.k==='wreck'?'metal':/slab|stone|low|stump/.test(s?.k)?'stone':'grass'}
