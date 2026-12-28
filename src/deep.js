// ---------- Jungle Line ----------
// Through a crashed train in the treetops, down a waterfall, left over the mushrooms, down again, across the croc pool and up the hollow giant tree. Then the rope bridge, the stone face,
// a long drop past the idol room, and home along the underground river, over or under a giant snake, to the hot spring that shoots you back up.
// The snake: its back is the high road along the river. It sleeps in the first round, after that it crawls and takes you along.
const BOA={a:8000,b:12860},boaY=x=>{const u=(BOA.b-x)/(BOA.b-BOA.a);return 10010+u*520+Math.sin(u*TAU*4)*85*sat(u*6)},
 onBoa=p=>MAP.boa&&p.ground&&p.x>BOA.a&&p.x<BOA.b&&Math.abs(p.y-boaY(p.x))<7;
// The dam: once a round it breaks, and a wall of water runs down the river road behind everyone. crest is how high its top is
const DAM={a:17300,v:1120,dur:13.8,crest:230,tail:3400},
 lowRoad=x=>{const s=SEG.find(s=>s.ux<-.5&&s.b>1e4&&x<=s.a&&x>=s.a+s.ux*s.l);return s?s.b+60+(x-s.a)*s.uy/s.ux:x>9e3?10600:10200},
 waveAt=t=>{const u=MAP.big?.k==='dam'?bigAge(t):-1;if(u<0||u>=DAM.dur)return null;const x=DAM.a-u*DAM.v;return{x,y:lowRoad(x),u}};
const JUNGLELINE=(()=>{const back=[];for(let x=BOA.a;x<BOA.b;x+=60)back.push([x,boaY(x),x+60,boaY(x+60),2]);
return carve({song:1,beat:3,name:'Jungle Line',sky:2,out:4400,boa:1,
 areas:[[0,0,17800,4300,'canopy'],[12700,1000,15700,4300,'temple'],[0,4300,17800,6600,'grove'],[0,6600,17800,8640,'pool'],[0,8640,17800,12800,'river'],[5900,2400,7300,5800,'gorge'],[2200,5900,3600,8400,'gorge'],[9600,2720,11200,6700,'tree'],[15900,2700,17300,9700,'sink'],[13200,3200,15700,8640,'vault'],[500,3120,1900,8640,'spring']],
 rock:[[0,1800,'leaves'],[1800,4700,'cliff'],[4700,8900,'roots'],[8900,12800,'cavern']],
 w:17800,h:12800,half:7,start:[2300,3000],
 roads:[[[12,30,13],[32,30,13],[44,24,12],[66,24,13]],[[66,58,15],[58,58,14],[54,61,16],[42,61,16],[38,58,13],[29,58,13]],[[29,84,14],[44,84,13],[50,82,13],[72,82,14],[77,86,18],[93,86,18],[98,82,14],[104,82,15]],[[104,26,14],[112,26,13],[118,31,18],[120,31,18],[126,26,13],[132,32,19],[151,32,18],[158,28,13],[166,28,14]],
  [[166,106,15],[160,106,14],[157,106,7.5],[134,106,7.5],[130,106,14],[126,106,14],[118,110,17],[84,110,16],[76,106,13],[46,106,14],[40,102,13],[12,102,14]]],
 side:[[[160,100,8],[155,95,8.5],[136,95,8.5],[129,100,9]],[[80,107.5,7],[73,114.5,7],[52,114.5,7],[42,104,8]]],
 secret:[[[141,32,3],[141,62,7]],[[134,62,7],[149,62,7]],[[152,62,7],[152,95,8]]],
 places:['Start line','Mushroom grove','Croc bank','Giant tree','Stone face','River cave','Bat gallery','Snake river','Root bridge','Root tunnel','Hot spring'],
 train:null,rail:null,
 big:{k:'dam',say:'The dam is breaking',from:[16600,10540],zone:[-7600,1200],warn:4.2,dur:DAM.dur,top:10600},
 news:['','The rain makes the river rise','A storm is right above you'],
 // what comes down from above: [x from, to, how far apart, highest and lowest roof it falls from, what, first and last act]
 cave:[[1900,5900,1000,0,1750,'branch',1,1],[10900,13000,1050,0,1750,'branch',1,1],[1900,5900,1000,0,1750,'bolt',2,2],[10900,16500,1120,0,1750,'bolt',2,2]],
 falls:[[6640,7290,1100,5562],[2900,3590,5800,8400]],
 solid:[
  // the floors over the two tubes, and what the tubes come out of
  [500,3000,1400,120],[500,8640,1400,160],[500,8800,900,1400],[9700,2600,1400,120],[9700,6540,1400,160],[10500,6700,600,1500],
  // the rock that splits the waterfall in two
  [6420,3500,200,1100],
  [3700,8306,380,94,'car'],[5400,7828,420,336,'low'],[6150,7960,740,44,'roof'],
  [5650,2320,50,80,'gate'],[10950,2520,50,80,'gate'],
  [13560,2050,1100,810,'head'],
  [14300,10228,420,336,'low'],[6000,10228,420,336,'low'],[6300,10850,420,564,'low'],
  [15100,10506,380,94,'car'],[5200,11356,380,94,'car'],[7250,10520,50,80,'gate'],[3250,10120,50,80,'gate'],[3700,9960,740,44,'roof']],
 parts:[['door',4408,10004,26,196],['door',6156,8004,26,196],['pad',5150,6100,220,1650],['pad',4350,6100,220,1650],['pad',1410,10200,480,1700,[1640,.55]],['pad',10010,8200,480,1700,[10260,.55]],
  ['pad',7030,8200,150,1560],['pad',11800,3100,200,1500],['pad',12700,10600,170,1720],
  ['vine',7950,7480,0,620,1],['vine',9100,7480,0,620,1],['vine',11900,1880,0,620,1],
  // the old rope bridge: its planks fall
  ['grate',11200,2600,280],['grate',11480,2600,280],['grate',11760,2600,280],['grate',12040,2600,280],['grate',12320,2600,280],
  ['crack',13750,3200,700,200,'floor'],['crack',5000,2180,200,220,'crate'],['crack',5900,4700,360,60,'wall'],['crack',3500,5580,240,220,'crate'],['crack',14060,1890,120,160,'wall'],['crack',14850,2980,240,220,'crate'],
  ['crack',14300,5980,200,220,'crate'],['crack',13350,10264,300,300,'low'],['crack',6900,10380,200,220,'crate'],['crack',5600,11210,200,240,'crate'],['crack',2650,9900,200,300,'crate'],
  // branches the rain broke off
  ['crack',2000,2890,240,110,'log',6],['crack',4700,5990,240,110,'log',6],['crack',15300,2990,240,110,'log',6],['crack',8080,10490,240,110,'log',6]],
 chute:[{mid:1200,skin:2,path:[[1720,9570],[1430,9555],[1190,9360],[1120,9050],[1450,7900],[930,6800],[1450,5700],[930,4600],[1230,3500],[1200,2880],[1330,2600],[1580,2535]]},
  {mid:10400,skin:2,path:[[10180,7570],[10470,7555],[10710,7360],[10780,7050],[10380,6100],[10760,5100],[10200,4000],[10420,3000],[10400,2480],[10530,2200],[10780,2135]]}],
 // crocs: where they swim, and where they sleep in the first round
 cart:[{a:7480,b:7930,y:8272,w:340,T:5.2,nap:[7760,8505]},{a:8160,b:8620,y:8272,w:340,T:4.6,nap:[8380,8505]},{a:8840,b:9220,y:8272,w:340,T:5.6,nap:[9000,8505]},{a:10600,b:11300,y:10835,w:340,T:6.2,nap:[10700,10905]},{a:9200,b:10000,y:10835,w:340,T:6.8,nap:[9500,10905]},
  {big:u=>u<0||u>=DAM.dur?[-9e3,-9e3]:[DAM.a-u*DAM.v+30,lowRoad(DAM.a-u*DAM.v+240)-DAM.crest],w:440}],
 // the last two are the first and last act it looks like this
 water:[[7560,9440,8480,8600,'#3cc3cf','#eafff4',0,0],[7420,9580,8290,8600,'#2fa9b8','#eafff4',1],[10250,11350,10935,11000,'#35c0c0','#d8fff0',0,0],[8620,9800,10935,11000,'#35c0c0','#d8fff0',0,0],[8450,11780,10850,11000,'#2796a8','#d8fff0',1]],
 grip:[
  [5600,5220,420],[4150,4900,420],[3000,5220,420],[3700,7740,480],[4750,7640,440],[5700,7440,420],[6300,7440,420],
  [1500,2440,420],[2700,2400,480],[3650,1760,480],[4550,1480,480],[5450,1480,420],
  [6950,7560,420],[8300,7360,420],[9500,7540,420],
  [10950,2040,420],[12400,2000,420],[12950,1620,480],[13800,1500,480],[14550,1500,480],[15400,2140,420],
  [16000,9560,420],[14950,10040,480],[13750,10040,420],[14100,8960,480],[13100,9060,420],
  [12050,9560,480],[11000,9620,520],[9900,9680,520],[8800,9780,520],[7300,10020,480],[6200,9900,480],[5000,10040,480],[3900,9500,480],[2500,9620,520],
  [7000,10900,420],[5700,10900,420]],
 one:[
  [5900,3800,330],[4600,5330,420,1],[3560,5270,360,1],[3240,6900,350],[4200,7830,500,1],
  [7600,7700,600,1],[9250,7680,450,1],[11250,2240,400,1],[12080,2200,400,1],
  [6500,10240,600,1],[4850,10260,600,1],[2350,9840,250,1],[7450,10250,230],
  [15900,4300,420],[16880,5500,420],[15900,6900,420],[16950,8300,350]],
 slope:[[6300,5800,7300,5100],[2200,7700,3200,8400],[16300,10600,17300,9900],
  // the train: up its first car, along the second, inside or on the roof, and down the third into the waterfall
  [3500,2760,4300,2140,2],[4300,2140,5420,2140,2],[4300,1930,5420,1930,2],[5560,1990,6350,2420,2],
  // the steps up the stone face, and the way down behind it
  [12740,2510,13560,2050,2],[14660,2050,15420,2680,2],...back],
 strip:[[1950,3000,300],[4420,2400,240],[5880,5800,300],[3300,8400,260],[5880,8200,220],[9805,8200,190],[11060,2600,130],[13250,3200,380],[13650,2050,360],[15500,10600,360],[13700,10600,420],[14000,9500,420],[6440,10600,210],[5130,10600,400],[2950,10200,260],[6750,11450,420]],
 goo:[[5350,2400,260],[5850,11450,300]],
 box:[[3900,2585],[4850,2075],[4600,1865],[5250,1865],[5850,2335],[6060,3735],[6960,4600],[5420,6035],[4800,5265],[3740,5205],[4050,6035],[3300,6600],[3890,8240],[4450,7765],[5610,7763],[6500,7895],[7900,7635],[8500,7960],[9480,7615],[9640,8135],
  [11450,2175],[12280,2135],[13320,3135],[14100,1825],[14550,3135],[15600,2745],[13550,6135],[13780,6135],[16100,4235],[17090,5435],[16100,6835],
  [15700,10535],[13850,10535],[14600,9435],[13600,9435],[11600,boaY(11600)-70],[9960,boaY(9960)-70],[8700,boaY(8700)-70],[11050,10860],[9000,10860],
  [6800,10175],[5150,10195],[5700,10535],[2760,9540],[3550,10135],[6900,11385],[5450,11385]],
 spots:[[5780,5800],[5060,8200],[11050,2600],[13280,3200],[15900,10600],[14700,9500],[11700,11000],[6870,10600],[6950,11450],[3200,10200]],
 dress:[['idol',13640,6200],['bole',5900,5800],['bole',3600,8400]],bare:[[3300,6500,1900,2500],[13200,14900,3e3,3300],[13400,14300,6100,6300]],
 murals:[],signs:[],arrows:[]})})();
// Rules of its own. In the waterfall you fall faster, the wave knocks down whoever it catches on the ground and then pushes them on, and awake crocs snap at whoever wades past their mouth
const jaws=(c,t)=>Math.max(0,Math.sin(t*1.6+CART.indexOf(c)*2)-.55)*2.2,facing=(c,t)=>Math.cos(t*TAU/c.T-Math.PI/2)>=0?1:-1;
function wild2(p,dt){const t=G.time;if(MAP.falls&&!p.ground&&!p.rope&&!p.dash&&!p.cloud&&MAP.falls.some(([a,b,y,Y])=>p.x>a&&p.x<b&&p.y>y&&p.y<Y))p.vy=Math.min(2200,p.vy+1500*dt);
 if(!MAP.boa||safe(p))return;const w=waveAt(t);if(w&&p.x<w.x+DAM.tail&&p.x>w.x-20){const f=lowRoad(p.x),k=1-(p.x-w.x)/DAM.tail;
  if(p.x<w.x+240&&p.y>f-DAM.crest+50&&p.y<f+40){if(p.fl!==G.big&&!(p.inv>0)){p.fl=G.big;sfx('splash',p);knock(p,-860,-560,.4,0,'flood')}}
  else if(p.y>f-210*k+20&&p.y<f+40)p.vx=toward(p.vx,-860,2600*dt)}
 if(act()&&wet(p)&&!(p.inv>0))for(const c of CART)if(c.nap&&jaws(c,t)>.5){const x=cartX(c,t)+c.w/2+facing(c,t)*c.w*.72;if(Math.abs(p.x-x)<60&&p.y>c.y+20&&p.y<c.y+190){sfx('chomp',p);knock(p,facing(c,t)*420,-480,.4,0,'croc')}}}
// everything that stands in the way of the wave goes with it
function damTick(t,dt){const w=waveAt(t),u=bigAge(t);if(u>=0&&u-dt<0){sfx('burst',{x:DAM.a,y:10e3});if(bigNear())G.shake=Math.max(G.shake,.7)}if(!w)return;
 for(const d of PART)if(d.mat&&!/floor|deck|plank/.test(d.mat)&&!isOff(d)&&d.x<w.x+300&&d.x+d.w>w.x){const f=lowRoad(d.x+d.w/2);if(d.y+d.h>f-60&&d.y+d.h<f+30)smashed(d)}
 if(Math.abs(w.x-G.cx)<VW*.7&&Math.abs(w.y-G.cy)<VH*.7){G.shake=Math.max(G.shake,.24);if(!calm)for(let i=per(46,dt);i>0&&G.fx.length<170;i--)G.fx.push({x:w.x-10-Math.random()*60,y:w.y-DAM.crest*(.3+Math.random()*.9),vx:-500-Math.random()*500,vy:-120-Math.random()*320,gr:1100,r:5+Math.random()*8,t:0,d:.5,col:'#eafff8',kind:'dot'})}}
