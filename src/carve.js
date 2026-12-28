// ---------- maps carved out of rock ----------
// A map is a loop of roads cut into a block of rock. roads, side and secret are lists of [x, floor, height] in hundreds.
// Where one road ends the next one starts at the same x, and a shaft joins them. Side roads are open to everyone, secret ones start behind something you have to break.
// The result is what useMap reads: boxes of rock, slopes, floors that hang in the air, and the line that says how far round you are.
function carve(m){const hw=m.half*100,A=[],solid=[],slope=[],one=[],path=[],U=v=>Math.round(v*100);
 // every open space is a slab with a sloping top and bottom: [x0, x1, top0, top1, floor0, floor1, side]
 const shaft=(x,t,f,w)=>A.push([x-w,x+w,t,t,f,f,0]),
  dig=(c,w,side)=>{for(let i=1;i<c.length;i++){let[a,f,h]=c[i-1].map(U),[b,F,H]=c[i].map(U);if(a===b){shaft(a,Math.min(f-h,F-H),Math.max(f,F),w);continue}if(a>b)[a,f,h,b,F,H]=[b,F,H,a,f,h];A.push([a,b,f-h,F-H,f,F,side])}};
 m.roads.forEach((c,i)=>{const n=m.roads[(i+1)%m.roads.length][0].map(U),e=c.at(-1).map(U);if(m.roads.indexOf(c)===i)dig(c,hw,0);shaft(e[0],Math.min(e[1]-e[2],n[1]-n[2]),Math.max(e[1],n[1]),hw);for(const q of c)path.push([U(q[0]),U(q[1])-60])});path.push([...path[0]]);
 for(const c of m.side||[])dig(c,450,1);for(const c of m.secret||[])dig(c,350,1);
 // cut the block into upright strips, thin ones where something slopes
 const xs=new Set([0,m.w]);for(const[a,b,t,T,f,F]of A){xs.add(a);xs.add(b);if(t!==T||f!==F)for(let x=a+100;x<b;x+=100)xs.add(x)}const X=[...xs].sort((a,b)=>a-b),at=(a,b,x0,x1,x)=>a+(b-a)*(x-x0)/(x1-x0);
 let open=[],runs=A.map(()=>null);const end=i=>{const r=runs[i],s=A[i];runs[i]=null;if(!r)return;const y0=at(s[4],s[5],s[0],s[1],r.a),y1=at(s[4],s[5],s[0],s[1],r.b);if(y0!==y1)slope.push([r.a,y0,r.b,y1,...r.air?[1]:[]]);else if(r.air)one.push([r.a,y0,r.b-r.a,1])};
 for(let i=1;i<X.length;i++){const a=X[i-1],b=X[i],L=[];
  for(const s of A)if(s[0]<=a&&s[1]>=b){const t=[at(s[2],s[3],s[0],s[1],a),at(s[2],s[3],s[0],s[1],b)],f=[at(s[4],s[5],s[0],s[1],a),at(s[4],s[5],s[0],s[1],b)];L.push([Math.min(...t),Math.max(...f)+(f[0]!==f[1]?6:0),f[0]!==f[1]])}
  L.sort((p,q)=>p[0]-q[0]);const gaps=[];for(const g of L){const p=gaps.at(-1);if(p&&g[0]<=p[1]){if(g[1]>p[1]){p[1]=g[1];p[2]=g[2]}}else gaps.push([...g])}
  const rock=[];let y=0,e=0;for(const g of gaps){if(g[0]>y)rock.push([y,g[0],e]);y=g[1];e=g[2]}if(y<m.h)rock.push([y,m.h,e]);
  // strips that look the same grow into one box
  const now=[];for(const[t,f,e]of rock){const o=open.find(o=>o[1]===t&&o[1]+o[3]===f&&!o[5]===!e);if(o){o[2]+=b-a;now.push(o)}else{const s=[a,t,b-a,f-t,,e?1:0];solid.push(s);now.push(s)}}open=now;
  // where a sloping or a side floor has nothing under it, it hangs in the air
  A.forEach((s,j)=>{const on=s[0]<=a&&s[1]>=b,x=(a+b)/2,f=at(s[4],s[5],s[0],s[1],x),flat=s[4]===s[5],air=on&&gaps.some(g=>f>g[0]+20&&f<g[1]-90),cut=on&&!air&&gaps.some(g=>f>g[0]&&f<g[1]-60),want=on&&(s[6]?!flat||air:!flat&&!air&&!cut);
   if(runs[j]&&(!want||runs[j].air!==air))end(j);if(want){if(runs[j])runs[j].b=b;else runs[j]={a,b,air}}});}
 A.forEach((s,j)=>end(j));
 // hills added by hand get rock under them too
 const fill=(m.slope||[]).filter(s=>!s[4]).flatMap(([a,y,b,Y])=>{const o=[],h=Math.max(y,Y);for(let x=a;x<b;x+=100){const t=Math.max(at(y,Y,a,b,x),at(y,Y,a,b,x+100))+6;if(h-t>1)o.push([x,t,100,h-t,,1])}return o});
 return{...m,loose:1,solid:[...solid,...fill,...m.solid||[]],slope:[...slope,...m.slope||[]],one:[...one,...m.one||[]],path}}
// ---------- Last Stop ----------
// Rooftops to the right, down a shaft, the ticket hall to the left, the escalators, the express tunnel to the right, down again, the flooded line to the left, and up the tube, back to the roof.
// a tube through the map: a smooth line through the points it is given. mid is the line the camera keeps to while someone shoots up it
// in and out: the side its mouth opens to, and the way it shoots you out. sw: only open while the track switch points its way
let CHUTE=null;const CHUTES=[];
function chute(q){const P=q.path,pts=[];let l=0;for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];
  for(let k=i?1:0;k<=20;k++){const u=k/20,[x,y]=[0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u**3)),e=pts.at(-1);if(e)l+=Math.hypot(x-e[0],y-e[1]);pts.push([x,y,l])}}
 return{pts,l,x:P[0][0],y:P[0][1],mid:q.mid,in:P[1][0]<P[0][0]?1:-1,out:P.at(-1)[0]>P.at(-2)[0]?1:-1,sw:q.sw,skin:q.skin||0}}
// a spot along it, and which way it runs there: 0 is straight up
function along(T,d){const p=T.pts,i=Math.max(1,p.findIndex(q=>q[2]>=d)),a=p[i-1],b=p[i],k=(d-a[2])/(b[2]-a[2]||1);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,Math.atan2(b[0]-a[0],a[1]-b[1])]}
const LASTSTOP=carve({song:2,beat:1,name:'Last Stop',out:4400,
 areas:[[0,0,17800,4400,'roof'],[4400,3190,8800,3910,'glass'],[15900,3300,17300,4400,'well'],[0,4400,17800,6500,'hall'],[0,6500,17800,8800,'express'],[6650,5712,7350,6600,'closed'],[0,8800,17800,12200,'flood'],[500,3320,1900,8700,'pipes']],
 rock:[[0,2020,'line'],[2020,4520,'house'],[4520,6640,'slab'],[6640,8960,'brick'],[8960,12200,'mud']],
 w:17800,h:12200,half:7,start:[2600,3200],
 roads:[[[12,32,13],[44,32,12],[54,39,19],[78,39,19],[88,32,12],[92,32,12],[96,32,7],[134,32,7],[138,32,12],[166,32,13]],[[166,57,13],[126,57,12],[120,61,16],[96,61,16],[88,57,12],[36,57,13]],[[36,78,13],[70,78,12],[80,82,16],[112,82,16],[122,78,12],[166,78,13]],[[166,104,14],[116,104,14],[106,100,12],[44,100,12],[36,104,16],[12,104,16]]],
 // about 1000 from the main road, so the frame can hold racers on both
 side:[[[80,27,8],[88,22,9],[136,22,9],[146,28,8]],[[92,98,7],[82,107.5,6],[54,107.5,6],[43,99,8]]],secret:[[[70,55,7],[70,72,7]]],
 places:['Start line','Glass roof','Rooftop billboards','Ticket hall','Lost property','Express platform','Express bridge','Flooded line','Pump room'],
 train:{a:7600,b:11600,top:7692,bed:7800,len:1500},rail:[13250,14150,7800],
 big:{k:'express',say:'The Express is coming',from:[3600,7740],zone:[-2600,2400],warn:3.6,dur:9.8,a:3750,b:17300,off:15900,top:7692,bed:7800,len:3000,v:1700,sig:[6700,9000,10700,13300,15000]},
 news:['','Power cut','The tunnel is caving in'],dark:[4390,'rgba(6,8,30,.57)'],cave:[[4300,15700,880,6500,7560,'rock',2,2]],
 solid:[
  // the shaft the tube runs up: a floor on top, a lid below, and the machine it comes out of
  [500,3200,1400,120],[500,8640,1400,160],[500,8800,900,1600],
  // rooftops
  [3900,3120,50,80,'gate'],[10400,2828,420,336,'low'],[11900,3120,50,80,'gate'],[12700,3106,380,94,'car'],
  // ticket hall
  [13000,5460,740,44,'roof'],[4900,5620,50,80,'gate'],[8000,5620,50,80,'gate'],
  // express tunnel: the two mouths the train comes out of and goes into
  [7400,7360,200,240,'mouth'],[11600,7360,200,240,'mouth'],[5100,7428,300,336,'low'],[6250,7720,50,80,'gate'],[14600,7706,380,94,'car'],
  // flooded line and the sewer under it
  [7300,9628,420,336,'low'],[6700,10150,420,564,'low'],[5900,10670,50,80,'gate']],
 parts:[['door',13708,5504,26,196],['pad',8250,8200,170,1500],['pad',5650,3900,170,1700],['pad',1410,10400,480,1700,[1640,.55]],
  // cracked things: x, y, width, height, and what it is made of
  ['crack',5500,3200,740,30,'glass'],['crack',6240,3200,740,30,'glass'],['crack',6980,3200,740,30,'glass'],
  ['crack',10700,1940,60,260,'sign'],['crack',12200,1940,60,260,'sign'],
  ['crack',11200,5880,300,220,'crate'],['crack',10250,5880,300,220,'crate'],['crack',6650,5700,700,200,'floor'],['crack',5600,5328,420,336,'low'],
  ['crack',12300,7428,420,336,'low'],['crack',15900,8900,520,60,'wall'],['crack',6250,10510,200,240,'crate'],
  // rubble that lies there once the tunnel starts to cave in
  ['crack',8750,8060,230,140,'wall',4],['crack',10700,8060,230,140,'wall',4],['crack',9500,5880,240,130,'wall',4]],
 chute:{mid:1200,path:[[1720,9770],[1430,9755],[1190,9560],[1120,9250],[1450,8100],[930,7000],[1450,5900],[930,4800],[1230,3700],[1200,3080],[1330,2800],[1580,2735]]},
 cart:[{a:12000,b:12800,y:10290,w:340,T:5.2,leg:10400},{a:13100,b:13900,y:10290,w:340,T:5.8,leg:10400}],
 water:[[11900,14300,10335,10400,'#7fdf6a','#eaffb0'],[5450,8150,10650,10750,'#7fdf6a','#eaffb0',1]],
 grip:[
  [2900,2640,420],[4750,2640,560],[6050,2560,520],[7050,2420,480],[9100,2640,480],[9900,2620,480],[11300,2640,480],[12200,2640,480],[15000,2600,480],
  [9700,1640,480],[11200,1640,480],[12600,1640,480],
  [15000,5140,480],[14100,5000,480],[12300,5160,480],[11500,5400,520],[10600,5400,520],[9500,5140,480],[8100,5140,480],[7100,5140,560],[6250,4880,420],[4700,5140,480],
  [4500,7240,420],[6500,7240,480],[8200,7240,520],[9300,7240,520],[10400,7240,520],[12300,6980,420],[13500,7240,560],[15100,7240,420],
  [14600,9840,560],[13500,9840,560],[12400,9840,560],[10900,9640,420],[9400,9440,520],[8500,9440,560],[6300,9440,480],[4700,9440,480],[3700,9600,480],[2200,9840,520],
  [7300,10190,420],[5800,10190,420]],
 one:[
  // planks and decks: the last value 1 makes a deck
  [3300,3010,230],[7330,2980,230],[7640,2840,230],[9250,2980,230],[9600,2790,1500,1],[13100,2960,230],
  [14700,5500,230],[13900,5290,700,1],[8000,5490,230],[7000,5290,800,1],[5100,5290,1300,1],
  [7000,7800,400,1],[7600,7800,1700,1],[9800,7800,1800,1],[11800,7800,400,1],[12100,7390,900,1],[13600,7640,220],[15000,7560,230],
  [10900,10090,230],[7100,9590,900,1],
  // ledges on the way down
  [15900,4050,420],[16950,4650,350],[2900,6350,450],[3800,6850,500],[16950,9250,350]],
 // corner ramps turn a fall into speed
 slope:[[16300,5700,17300,5000],[2900,7100,3900,7800],[16300,10400,17300,9700]],
 strip:[[2900,3200,360],[5700,3900,420],[9200,3200,420],[13900,3200,420],[9200,2200,420],[11300,2200,420],[14700,5700,420],[8300,5700,360],[6000,5290,360],[4600,7800,360],[8900,8200,420],[7800,7800,420],[10300,7800,420],[12500,7800,360],[9900,10000,420],[6300,10000,420],[3100,10400,360],[7600,10750,360]],
 goo:[[6500,3900,420],[11200,3200,360],[7600,5700,300],[10300,8200,420],[5450,10750,300]],
 box:[[3500,3135],[5900,3135],[7350,3135],[6900,3835],[9800,2725],[12890,3041],[14700,2690],[11700,2135],[15200,3135],
  [15300,5635],[13400,5395],[14200,5225],[11350,5815],[10400,5815],[8600,5635],[7400,5225],[5300,5635],[5700,5225],
  [4900,7735],[6600,7735],[8600,7635],[10900,7635],[9700,8135],[12600,7325],[13710,7575],[15500,7735],
  [15600,10335],[13100,10200],[11000,10025],[9300,9900],[7400,9525],[5700,9940],[3300,10335],[2200,10335],[7350,10685],[5750,10685]],
 spots:[[5000,3500],[9400,2200],[15000,5700],[8900,5730],[4800,7800],[9000,8200],[15600,10400],[6500,10000]],
 murals:[],signs:[],arrows:[]});
