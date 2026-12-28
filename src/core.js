// itch.io and anywhere else that is not our own page gets the demo: one track, the first 8 racers and no online play
const DEMO=/[?&]demo\b/.test(location.search)||!/^$|^localhost$|^127\.|github\.io$|claude/.test(location.hostname);
const bk=()=>'lt-best2'+(MAPI||'');// each track keeps its own best lap
const LINE=CH.map(k=>k.tag);
const num=(v,a,b)=>Math.min(b,Math.max(a,Number.isFinite(v)?v:a));
const toward=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d);
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,14)||'Player',NCH=CH.length,PICKS=DEMO?8:NCH;
const lget=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}},lset=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const say=t=>{$('msg').textContent=t||'Stay on screen. Last one left wins the round.';$('toast').textContent=t||'';$('toast').hidden=!t};
const show=id=>{$('home').hidden=id!=='home';$('room').hidden=id!=='room';$('menu').hidden=!id;$('race').hidden=!!id;document.documentElement.style.overflow=id?'':'hidden';seeTape()};
// ---------- your own music ----------
const song=new Audio();let list=[],si=0,songUrl='';
function playSong(i,tries=0){if(!list.length)return;si=i%list.length;URL.revokeObjectURL(songUrl);songUrl=URL.createObjectURL(list[si]);song.src=songUrl;song.volume=+$('vol').value;song.muted=muted;
 $('track').textContent='Playing '+(si+1)+' of '+list.length+': '+list[si].name;
 song.play().catch(e=>{if(e.name==='NotSupportedError'){if(tries+1<list.length)playSong(si+1,tries+1);else $('track').textContent="This browser can't play those files. MP3 works everywhere."}})}
song.onended=()=>playSong(si+1);
$('pickSongs').onclick=()=>$('songs').click();$('nextSong').onclick=()=>playSong(si+1);
$('songs').onchange=e=>{const f=[...e.target.files];if(!f.length)return;list=f;$('nextSong').hidden=list.length<2;$('ownBeat').hidden=false;playSong(0)};
// ---------- map: a loop. Right along the bottom, up the shaft, left along the top, drop down. ----------
// Most of it splits in two: a high way over decks and beams, and a low way with trains, tunnels and slime.
const R=(x,y,w,h,k)=>({x,y,w,h,k});
const S=[],ONE=[],SL=[],STRIP=[],BOX=[],GOO=[],PATH=[],SEG=[],SPOTS=[],PART=[],CART=[];let LOOP=0,MW=0,MH=0,TR,RAIL,START,MAP,MAPI=0;
const CITY={song:2,beat:1,name:'Last Stop',places:['Start line','Train tracks','Over the tracks','Low ceilings','Parked train','Foot of the climb','Top floor','Upper ramps','Slime patch','The big drop'],w:16000,h:3600,start:[1000,3300],train:{a:2600,b:6600,top:3312,bed:3420,len:2000},rail:[10400,12400,1660],
 solid:[[0,0,16000,140],[0,0,200,3600],[15700,0,300,3600],
  [760,1560,9640,380],[10400,1660,2000,280],[12400,1560,2500,380],
  [0,3300,2600,300],[2600,3420,4000,180],[6600,3300,8100,300],[14600,2960,1400,640],[15440,1700,40,1080],
  [8000,2928,150,336,'low'],[8700,2928,420,336,'low'],[12800,3206,380,94,'car'],[13500,3220,50,80,'gate'],[8480,2820,50,80,'gate'],
  [13000,1480,50,80,'gate'],[6700,1466,380,94,'car'],[6200,1188,150,336,'low'],[5500,1188,420,336,'low'],[6000,1080,50,80,'gate'],[2250,1188,160,336,'low']],
 // striped beams the hook can hold: x, y, width
 grip:[[2150,2790,420],[2900,2930,420],[3700,2930,640],[4700,2930,420],[5300,2930,620],[6080,2930,420],[7000,2790,420],[9650,2790,560],[11500,2790,420],[13850,2700,420],
  [2900,2310,420],[3640,2310,640],[4560,2310,420],[5220,2310,640],[6080,2310,400],[7000,2390,460],[7900,2390,420],[8650,2390,420],[9450,2390,740],[10500,2390,420],[11350,2390,460],[12050,2310,420],[12750,2310,420],[13500,2310,560],[14250,2390,420],
  [14980,1130,420],[14100,1050,420],[13250,1050,420],[12000,1050,420],[11350,1050,480],[10500,1050,480],[7700,1000,420],[7050,900,300],[4700,1050,420],[3950,1050,480],[2900,1050,420],[1300,1050,480],
  [13600,570,420],[12600,570,420],[11650,570,700],[11100,570,420],[10300,570,720],[9300,570,480],[8000,570,560],[7200,570,460],[6450,650,420],[5600,650,420],[4350,650,740],[3600,650,420],[2750,650,700],[2050,650,420],[1050,650,480]],
 // one-way floors: small planks, and decks (last value 1)
 one:[[2380,3060,230],[3000,3260,260],[4000,3250,260],[5000,3260,260],[5900,3250,240],[7420,3090,210],[12300,3060,240],
  [2760,2820,860,1],[4420,2820,780,1],[6000,2820,700,1],[7700,2900,1700,1],[10300,2900,900,1],[12650,2820,900,1],
  // the climb: one jump per step
  [15170,2810,250],[14950,2660,250],[15170,2510,250],[14950,2360,250],[15170,2210,250],[14950,2060,250],[15170,1910,250],[14950,1760,250],[15170,1640,250],
  [13500,1320,230],[11900,1500,230],[11300,1500,230],[10700,1500,230],[7250,1340,210],[4650,1360,220],[2820,1360,210],
  [12500,1080,700,1],[11100,1080,600,1],[8760,1080,1540,1],[5200,1160,1900,1],[3500,1160,700,1],[2000,1160,700,1]],
 // ramps: x0, y0, x1, y1, and 1 for an open ramp you can run behind
 slope:[[200,3020,760,3300],[6700,2820,7300,3300,1],[9700,3300,10050,3160],[10050,3160,10400,3300],[11200,2900,11700,3300,1],[14000,3300,14600,2960],
  [8200,1560,8700,1380],[8700,1380,9200,1560],[3000,1560,3400,1400],[3400,1400,3800,1560]],
 strip:[[1250,3300,360],[3400,3420,420],[4560,2820,420],[6780,3300,300],[8900,2900,360],[10450,2900,420],[11950,3300,420],[13900,1560,420],[9700,1560,360],[9000,1080,420],[5300,1160,420],[7700,1560,360],[1500,1560,420]],
 goo:[[10650,3300,440],[4150,1560,420]],
 box:[[1850,3235],[3130,3195],[5130,3195],[7400,3235],[10050,3095],[12500,3235],[14800,2895],[3250,2755],[4800,2755],[8250,2835],[10900,2835],[13100,2755],
  [13700,1495],[11415,1435],[8700,1315],[6890,1400],[4760,1295],[1950,1495],[12800,1015],[9900,1015],[6400,1095],[3850,1095]],
 path:[[1000,3240],[14000,3240],[14600,2900],[15300,2900],[15300,1500],[480,1500],[480,3200],[1000,3240]],
 murals:[['808',1500,2560,260,'#35c8ee',-.05],['Bass',3990,2590,240,'#ff8a3c',.04],['Rage',7050,2690,230,'#ff5a4f',-.04],['Loud',9800,2560,240,'#f3f1ec',.05],['Jerk',12250,2620,230,'#ffd42e',-.05],['Underground',4600,850,240,'#35c8ee',-.03],['Turn up',14000,830,240,'#ff86c0',.05],['Distort',10900,860,230,'#ffd42e',-.04],['Night ride',7750,770,230,'#f3f1ec',.03],['Last stop',1450,820,240,'#ff5a4f',-.04]],
 signs:[['High road',2495,2960],['Low road',2300,3160],['Watch for trains',2700,3190],['Up to street',14300,2700],['High road',13615,1230],['Live rail',12520,1440],['Way down',980,1290],['High road',7355,1250]],
 // sprayed arrows show the way round: x, y, turn
 arrows:[...[1450,7000,9500,12200,13700].map(x=>[x,3120,0]),...[2620,2150].map(y=>[15580,y,-1.57]),...[14300,9500,7600,4500,1350].map(x=>[x,1400,Math.PI]),...[1250,1900,2500].map(y=>[480,y,1.57])],
 spots:[[2300,3300],[5130,3260],[7600,3300],[12100,3300],[14900,2960],[13300,1560],[9450,1560],[5050,1560],[1800,1560]]}; // spots stay over 1300 apart, or the target comes back a whole lap ahead
function useMap(m){const put=(a,b)=>{a.length=0;a.push(...b)},P=(m.parts||[]).map(([k,x,y,w,h,q],i)=>({k,i,x,y,w,h,q,s:/pad|vine/.test(k)?0:R(x,y,w,k==='grate'?0:h,k)})),of=(...k)=>P.filter(d=>k.includes(d.k)).map(d=>d.s);MAP={signs:[],murals:[],arrows:[],...m};put(PART,P);put(CART,m.cart||[]);MW=m.w;MH=m.h;TR=m.train;RAIL=m.rail;START=m.start;
 put(S,[...m.solid.map(s=>R(...s)),...m.grip.map(([x,y,w])=>R(x,y,w,24,'grip')),...of('door','turn')]);put(ONE,[...m.one.map(([x,y,w,k])=>R(x,y,w,0,k)),...of('grate')]);put(SL,m.slope);put(STRIP,m.strip.map(s=>R(...s)));put(GOO,m.goo||[]);put(BOX,m.box);put(PATH,m.path);put(SPOTS,m.spots);
 SEG.length=0;LOOP=0;for(let i=0;i<PATH.length-1;i++){const[a,b]=PATH[i],[c,d]=PATH[i+1],l=Math.hypot(c-a,d-b);SEG.push({a,b,ux:(c-a)/l,uy:(d-b)/l,l,at:LOOP});LOOP+=l}}
useMap(CITY);
function track(p){const m=((p.prog%LOOP)+LOOP)%LOOP;let best=1e9,dl=0,near=1e9,back=0,px=0,py=0;
 for(const s of SEG){const t=num((p.x-s.a)*s.ux+(p.y-60-s.b)*s.uy,0,s.l),d=Math.hypot(s.a+s.ux*t-p.x,s.b+s.uy*t-p.y+60);let e=s.at+t-m;e-=Math.round(e/LOOP)*LOOP;if(Math.abs(e)<900){if(d<best){best=d;dl=e;px=s.a+s.ux*t;py=s.b+s.uy*t}}else if(d<near){near=d;back=e>4000?e-LOOP:e}}
 // fell from the high road to the low one: you are as far round as where you landed, and a fall never skips part of the lap
 if(p.ground&&p.y-60-py>1000&&Math.abs(p.x-px)<99&&near<best/2)p.prog+=back;else if(best<1e9)p.prog+=dl}
const hitS=(l,t,r,b)=>S.find(s=>!s.off&&r>s.x&&l<s.x+s.w&&b>s.y&&t<s.y+s.h);
const slopeY=(s,x)=>s[1]+(s[3]-s[1])*(x-s[0])/(s[2]-s[0]);
const TV=760,TPER=13;
function train(t){const u=((t-5)%TPER+TPER)%TPER;if(t<5||!TR||solo()&&PR.train)return null;const f=TR.a+u*TV,a=Math.max(TR.a,f-TR.len),b=Math.min(TR.b,f);return a<b?{a,b,f}:null}
const trainSoon=t=>{const u=((t-5)%TPER+TPER)%TPER;return!!TR&&!(solo()&&PR.train)&&u>TPER-1.8};
function floorAt(x,y){let r=MH;for(const l of[S,ONE])for(const s of l)if(!s.off&&x>=s.x&&x<=s.x+s.w&&s.y>=y-4&&s.y<r)r=s.y;for(const s of SL)if(x>=s[0]&&x<=s[2]){const q=slopeY(s,x);if(q>=y-14&&q<r)r=q}return r}
// ---------- player movement ----------
// Attacks borrowed from anime and games. c: wind-up, k: how long before firing the aim stops following (the time to get away), h: how hard a shot in flight turns toward its target, d: how long it lasts, r: half its thickness, len: beam reach, v: flying speed, s: stun, big: sliding won't dodge it
const MOVES={
 cero:{n:'Cero',from:'Bleach',c:.45,k:.1,d:.4,len:1900,r:24,s:.35,col:'#ff2844',core:'#2a0410',info:'A quick red beam that locks on to the closest racer. They can slide under it.'},
 kame:{n:'Kamehameha',from:'Dragon Ball',c:.75,k:.46,d:.5,a:.24,len:2400,r:62,big:1,s:.4,col:'#35b8ff',core:'#fff',info:'Locks on to the closest racer, charges, then fires a huge blue wave. Too big to slide under, so they have to jump.'},
 push:{n:'Almighty Push',from:'Naruto',col:'#b06bff',info:'Half a second to charge, then everyone inside the ring is thrown away and anything flying at you is gone. They can flash step through it, and boosting halves it.'},
 gum:{n:'Gum-Gum Grab',from:'One Piece',col:'#ff8a3c',info:'Your arm stretches to the next racer ahead and drags them back to you. They can slide under it.'},
 purple:{n:'Hollow Purple',from:'Jujutsu Kaisen',c:.7,k:.4,d:2.6,v:1900,r:88,thru:1,big:1,s:.45,col:'#a24bff',core:'#fff',info:'A giant orb that locks on to the closest racer and goes through walls. Nothing blocks it, so they have to jump clear.'},
 stop:{n:'Time Stop',from:"JoJo's Bizarre Adventure",d:.7,col:'#ffd42e',info:'Four ticks of a clock, then everyone else freezes while you keep running. They can flash step on the last tick, or hit you first.'},
 hado:{n:'Hadouken',from:'Street Fighter',c:.4,k:0,h:1.5,d:1.6,v:2300,r:30,s:.35,col:'#4f8dff',core:'#fff',info:'A fast fireball that chases the closest racer. They can slide under it, and walls stop it.'},
 star:{n:'Super Star',from:'Super Mario',d:2.6,col:'#ff5a4f',info:'Nothing can hurt you, you run past max speed, and anyone you touch goes flying. Merch boxes still slow you down. You blink just before it ends.'}};
const ITEMS={...Object.fromEntries(Object.entries(MOVES).map(([k,m])=>[k,m.n])),mic:'Mic Drop',bass:'808 Blast',diss:'Diss Track',merch:'Merch Drop',swap:'Beat Switch'},ITEM_WAIT=4,any=a=>a[Math.random()*a.length|0];
let me='h',role='solo',G=null,roster=[],pick=num(+lget('lt-pick',0),0,PICKS-1)|0;
const ctl=()=>({l:0,r:0,jump:0,hold:0,down:0,hook:0,cast:0,boost:0,use:0,dash:0,sp:0});
const inp=ctl();
function moveX(p,dx){if(!dx)return;const nx=p.x+dx,s=hitS(nx-14,p.y-p.h+2,nx+14,p.y-1);
 if(!s){p.x=nx;return}
 if((p.ground||p.coy>0)&&p.y-s.y<=14&&!hitS(nx-14,s.y-p.h+1,nx+14,s.y-1)){p.y=s.y;p.x=nx;return}
 p.x=dx>0?Math.max(Math.min(p.x,nx),s.x-14.01):Math.min(Math.max(p.x,nx),s.x+s.w+14.01);p.hitV=p.vx;p.vx=0}
function moveY(p,dy,t){const ny=p.y+dy,was=p.ground;
 if(dy<0){const s=hitS(p.x-13,ny-p.h,p.x+13,ny-1);if(s&&s.y+s.h<=p.y){p.y=Math.max(ny,s.y+s.h+p.h);if(p.vy<0)p.vy=0}else p.y=ny;
  p.ground=false;p.onT=false;p.ct=null;return}
 let y=1e9,g=0,on=false,ct=null;
 for(const s of S)if(!s.off&&p.x+13>s.x&&p.x-13<s.x+s.w&&s.y>=p.y-1&&s.y<=ny+.01&&s.y<y)y=s.y;
 for(const s of ONE)if(!s.off&&p.x+13>s.x&&p.x-13<s.x+s.w&&s.y>=p.y-1&&s.y<=ny+.01&&s.y<y)y=s.y;
 for(const s of SL)if(p.x>=s[0]&&p.x<=s[2]){const q=slopeY(s,p.x);if(q>=p.y-14&&q<=ny+(was?14:.01)&&q<y){y=q;g=(s[3]-s[1])/(s[2]-s[0])}}
 for(const c of CART){const x=cartX(c,t);if(p.x+13>x&&p.x-13<x+c.w&&c.y>=p.y-14&&c.y<=ny+.01&&c.y<y){y=c.y;g=0;ct=c}}
 const tr=train(t);if(tr&&p.x>tr.a&&p.x<tr.b&&TR.top>=p.y-14&&TR.top<=ny+.01&&TR.top<y){y=TR.top;on=true;g=0;ct=null}
 p.ct=y<1e9?ct:null;
 if(y<1e9){if(!was&&g*p.face>0&&p.vy>380&&!p.stun){p.vx+=p.face*Math.min(1400,p.vy)*.5;trick(p,'Slope launch')}if(!was&&p.dive&&!g&&p.vy>(p.drop?1950:1240))p.hero=1;p.y=y;p.vy=0;p.ground=true;p.grade=g;p.onT=on}else{p.y=ny;p.ground=false;p.grade=0;p.onT=false;if(was)p.coy=.12}}
// The hook is a real thing that flies. With a beam in reach it goes there; otherwise it shoots out at 45 degrees and reels back in.
const REACH=700,HOUT=5200,HIN=4200;
function aim(p){const hx=p.x,hy=p.y-42;let best=null,bs=1e9;for(const s of S)if(s.k==='grip'){const y=s.y+s.h,dy=hy-y;if(dy<60||dy>REACH)continue;
  const x=num(hx+p.face*dy,s.x+8,s.x+s.w-8),dx=(x-hx)*p.face,e=Math.abs(dx-dy);if(dx<dy*.42||dx>dy*1.5||e>=bs||Math.hypot(dx,dy)>REACH)continue;
  const n=Math.ceil(Math.hypot(dx,dy)/18);let clear=true;for(let i=1;i<n&&clear;i++){const q=hitS(hx+(x-hx)*i/n,hy-dy*i/n,hx+(x-hx)*i/n+.1,hy-dy*i/n+.1);if(q&&q!==s)clear=false}if(clear){bs=e;best={x,y}}}
 return best}
// where the tip is now, seen from the racer's hand
function tip(p){const h=p.hk,hx=p.x,hy=p.y-42;if(h.at){const l=Math.hypot(h.at.x-hx,h.at.y-hy)||1,q=Math.min(1,h.d/l);return[hx+(h.at.x-hx)*q,hy+(h.at.y-hy)*q,l]}return[hx+h.f*h.d*.707,hy-h.d*.707,REACH]}
function cast(p){p.hk={at:aim(p),d:20,f:p.face,back:false};}
function reel(p,dt){const h=p.hk;if(!h)return;if(h.back){h.d-=HIN*dt;if(h.d<=0)p.hk=null;return}
 if(!h.at&&p.local)h.at=aim(p);h.d+=HOUT*dt;const[x,y,l]=tip(p);
 if(h.at){if(h.d>=l){if(!p.local){h.d=l;h.back=true;return}p.hk=null;p.rope={x,y,l,t:0};p.cd=.1;p.air=1;p.ground=false;
   if(p.turn>0&&p.vx*p.face<0){p.vx=p.face*(Math.abs(p.vx)*1.15+140);trick(p,'Switchback')}else if(p.sw)trick(p,p.sw<3?[,'Double swing','Triple swing'][p.sw]:'Swing x'+(p.sw+1))}}
 else if(h.d>=l||hitS(x,y,x+.1,y+.1)){h.back=true;p.cd=.1;if(h.d<l)burst(x,y,5,'#fff',190);}}
const loose=(p,x,y)=>{if(!vineAt(x,y))p.hk={at:{x,y},d:Math.hypot(x-p.x,y-p.y+42),f:p.face,back:true}};
function drop(p,kick){if(!p.rope)return;loose(p,p.rope.x,p.rope.y);p.rope=null;if(kick){p.sw++;p.vx*=1.06;p.vy=Math.min(p.vy-160,p.vy)}}
// ---------- one special move per racer ----------
const SPECIAL=[['Mosh Pit',14,'Spin with spikes out. Anyone you touch goes flying.'],['Jump Out',10,'One huge leap. It trips everyone close to you, unless they slide.'],['Portal Dash',11,'Step through a portal and come out far ahead.'],['Runway Ghost',14,'Turn invisible. Nothing can target or hit you.'],
 ['Mute',15,'A ring that takes away boost and power-ups for a moment. They can flash step through it.'],['Cloud Nine',12,'Ride a cloud. A long, fast glide.'],['Cook Up',15,'Make a power-up out of nothing.'],['Static',13,'Leave a noisy field that slows everyone else.'],
 ['Zero to Max',11,'Hit max speed instantly, even from a standstill.'],['Fire Trail',13,'Leave flames behind you. Anyone who runs through them trips.'],['Lightning',13,'A bolt strikes the next racer ahead. They can slide to dodge it.'],['Third Eye',14,'A ring that hypnotizes. Left becomes right. They can flash step through it.'],
 ['Quake',12,'Slam the floor. Everyone standing on it near you gets thrown up. Jumping saves them.'],['Hype Mode',14,'Boost that never runs out for a few seconds.'],['Undercover Slide',12,'A long slide past max speed, under everything, that trips people.'],['Shooting Stars',8,'Throw three stars at the closest racer. You boost for free while they fly. They can slide under them.'],
 ['Snake Bite',8,'A snake races along the floor and trips everyone in its way. You boost for free while it hunts. They can jump over it.'],['Pounce',12,'Leap at the next racer ahead and knock them over. Your shadow shows where, so they can slide out from under it.'],['Slow Motion',14,'A ring that puts everyone else in slow motion. They can flash step through it.'],['Halo',13,'A halo that takes the next hit for you.'],
 ['Go-Kart',14,'Drive a kart faster than max speed and bump people out of the way. It can not climb ropes, and merch boxes spin it out.'],['Wild Card',12,'Does the special move of someone else, picked at random.'],['Smoke Screen',13,'Drop a cloud of smoke. Nobody inside can see a thing.']];
// moves that last a while, counted down on every screen
const TIMERS=['mosh','ghost','cloud','mute','star','wearT','fire','flip','hype','under','pnc','halo','kart','gh','clog'],
 STARM={v:1900,r:22,c:.3,k:.1,d:1.5,s:.5,col:'#ffd42e',core:'#fff',look:'star',hit:'Star struck!'},SNAKE={v:2000,r:22,c:.3,d:1.9,s:.5,big:1,col:'#f3e08a',core:'#fff',look:'snake',hit:'Bitten!'};
// a pounce goes over anyone who slides
const beneath=(p,q)=>p.pnc>0&&!(p.mosh>0||p.star>0||p.kart>0)&&(q.slide||q.dive);
// while true, nothing can hit this racer
const bump=p=>p.mosh>0||p.star>0||p.pnc>0||p.kart>0,safe=p=>p.dash>0||p.mosh>0||p.ghost>0||p.star>0;
function special(p){let c=p.ch;p.spc=SPECIAL[c][1];if(c===21){c=Math.random()*(NCH-1)|0;if(c===21)c=22}
 const e={k:'sp',by:p.id,x:p.x,y:p.y,f:p.face,c},ahead=()=>alive().filter(q=>q!==p&&!(q.ghost>0)&&q.prog>p.prog).sort((a,b)=>a.prog-b.prog)[0];trick(p,SPECIAL[c][0]);
 if(c===1){p.rope=p.hk=null;p.vy=-1180;p.vx=num(p.vx+p.face*300,-HARD,HARD);p.ground=p.onT=p.slide=p.hop=false;p.h=58;p.air=1}
 if(c===2){let x=p.x;for(let d=40;d<=660;d+=20){const q=p.x+p.face*d;if(q<220||q>MW-320)break;if(!hitS(q-14,p.y-59,q+14,p.y-1))x=q}p.rope=p.hk=null;p.x=p.nx=x;p.ground=p.ground&&floorAt(x,p.y-15)<=p.y+2;p.vx=p.face*Math.max(700,Math.abs(p.vx));e.x2=x}
 if(c===8){p.mo=1;p.vx=p.face*Math.max(MAXV,Math.abs(p.vx))}
 if(c===10)e.to=(ahead()||alive().filter(q=>q!==p&&!(q.ghost>0)).sort((a,b)=>b.prog-a.prog)[0])?.id;
 if(c===15||c===16){const q=lockOn(p,c===15?'hado':'');if(q&&Math.abs(q.x-p.x)<1800&&(c===15||Math.abs(q.y-p.y)<160)){e.to=q.id;if(Math.abs(q.x-p.x)>20)e.f=Math.sign(q.x-p.x)}}
 if(c===17){const q=ahead(),near=q&&Math.abs(q.x-p.x)<1300&&Math.abs(q.y-p.y)<700,T=.55;p.rope=p.hk=null;if(near){p.vx=num((q.x+q.vx*T-p.x)/T,-HARD,HARD);p.vy=num((q.y-p.y)/T-GRAV/2*T,-1300,300);p.face=Math.sign(p.vx)||p.face}else{p.vx=p.face*Math.max(1300,Math.abs(p.vx));p.vy=-620}p.ground=p.onT=p.slide=p.hop=false;p.h=58;p.air=1}
 if(c===6){p.meter=1;p.item=HR===3?null:HR===1?'bass':any(['mic','diss','bass','merch','swap'].filter(k=>k!==p.item&&(k!=='swap'&&k!=='mic'&&k!=='diss'||alive().some(q=>q.prog>p.prog))))}
 fire(e)}
function specialEv(e,by){if(e.off){by.halo=0;if(by.A?.z.halo)by.A.z.halo=[0,0];sfx('halobreak',by);burst(by.x,by.y-80,10,'#ffe27a',420);G.fx.push({x:by.x,y:by.y,vx:0,vy:0,gr:0,r:0,t:0,d:.6,kind:'shard'});return}
 const x=num(e.x,0,MW),y=num(e.y,0,MH),f=e.f<0?-1:1,c=by.ch===21?num(e.c,0,NCH-1)|0:by.ch,wave=(r,col,kind='wave')=>G.fx.push({x,y:kind==='ring'?y:y-40,vx:0,vy:0,gr:0,r,t:0,d:.6,kind,col});
 {const z={x,y,id:by.id};if(by.ch===21){sfx('sp21',z);sfx('sp'+c,z,1,.42)}else sfx('sp'+c,z)}
 if(by.A){by.A.sp=c;by.A.spT=0;if(c>7)by.A.sv+=c===8?7:3}
 if(c===0){by.mosh=1.5}
 if(c===1){if(by.A)by.A.slam=.05;G.fx.push({x,y,vx:0,vy:0,gr:0,r:170,t:0,d:.45,kind:'ring'});puff2(x,y,10);pulse('jump',by,x,y)}
 if(c===2){const x2=num(e.x2,0,MW);G.fx.push({x,y:y-40,vx:0,vy:0,gr:0,r:62,t:0,d:.6,kind:'portal'},{x:x2,y:y-40,vx:0,vy:0,gr:0,r:62,t:0,d:.75,kind:'portal'});if(!by.local){by.x=by.nx=x2;by.y=by.ny=y}by.ox=x2;by.oy=y;if(by.tr)by.tr.length=0}
 if(c===3){by.ghost=2.8;puff2(x,y-30,10)}
 if(c===4){pulse('mute',by,x,y)}
 if(c===5){by.cloud=2.4;puff2(x,y,10);if(by.local){by.rope=by.hk=null;by.vy=Math.min(by.vy,-560);by.ground=by.onT=by.slide=by.hop=false;by.h=58}}
 if(c===6){if(by.A){by.A.thr=0;by.A.prop='';by.A.back=false}burst(x,y-60,18,'#9bf25a',420)}
 if(c===7){G.zones=[...G.zones,{x,y,t:4.5,by:by.id}].slice(-8)}
 if(c===8){wave(260,CH[by.ch].tag);burst(x,y-40,16,'#fff',620)}
 if(c===9){by.fire=2.4;by.fd=0}
 if(c===10){const q=G.ps.find(q=>q.id===e.to);if(q&&q!==by&&!q.out){G.fly.push({q,by,d:.65,t:.65,hit:0,bolt:1,x,y:y-60});if(q.id===me)banner('Lightning from '+by.name,.9)}}
 if(c===11){pulse('eye',by,x,y)}
 if(c===12){pulse('quake',by,x,y)}
 if(c===13){by.hype=4;wave(200,SLIME)}
 if(c===14){by.under=1.3}
 if(c===15){for(const a0 of by.ground?[-.44,-.22,0]:[-.26,0,.26])G.atk.push({a:'stars',m:STARM,by,q:G.ps.find(q=>q.id===e.to&&q!==by)||null,f,t:0,x,y:y-42,ang:0,a0,len:0,hit:new Set})}
 if(c===16){G.atk.push({a:'snake',m:SNAKE,by,q:null,f,t:0,x,y:y-18,ang:0,a0:0,len:0,hit:new Set,p:[]})}
 if(c===15||c===16)by.hype=1.5;
 if(c===17){by.pnc=1;puff2(x,y,10)}
 if(c===18){pulse('slow',by,x,y)}
 if(c===19){by.halo=9}
 if(c===20){by.kart=2.8;puff2(x,y,12);if(by.local){by.rope=by.hk=null;by.mo=1}}
 if(c===22){G.zones=[...G.zones,{x,y,t:5,by:by.id,smoke:1}].slice(-8);puff2(x,y,14)}}
// A hit sends you tumbling, then pays you back once you are up (see step). own: trains and the live rail pay nothing.
// what hurt a racer last, who did it and when
const hurt=(p,k,by)=>{p.last={k,by,t:G.time}};
function knock(p,vx,vy,s,own,why,by){if(p.inv>0||p.out||safe(p))return;if(solo()&&PR.safe&&!p.bot){trick(p,'Blocked!');return}if(p.halo>0){p.halo=0;p.inv=.9;trick(p,'Blocked!');fire({k:'sp',by:p.id,off:1});return}hurt(p,why,by);p.kart=p.pnc=p.under=p.hype=0;if(p.rope)loose(p,p.rope.x,p.rope.y);p.rope=null;p.cloud=0;p.frz=0;p.mo*=.85;p.vx=vx*p.vx<0?vx*.8:vx+p.vx*.3;p.vy=vy;if(vy<0){p.ground=false;p.onT=false}p.stun=s=s*1.35+.08;p.inv=s+1.1;p.mad=!own}
const trick=(p,s)=>{if((p.id===me||p.inp)&&G.time>p.trk){p.trk=G.time+.7;pop(s,p.x,p.y-190,'#25c9e8',54,p);TRICK.n=G.time-TRICK.t<2.6&&G.time>TRICK.t?TRICK.n+1:0;TRICK.t=G.time;if(s!=='Blocked!')style(p,10*Math.min(6,TRICK.n+1));sfx(s==='Blocked!'?'block':'trick',p);if(/launch|Slope|Recoil|Slingshot/.test(s))sfx('launch',p)}};
const wallAt=(p,d)=>{const l=d>0?p.x+14:p.x-17,s=hitS(l,p.y-46,l+3,p.y-3);return s&&s.k!=='grip'?s:null};
const onStrip=p=>STRIP.some(s=>p.x>s.x&&p.x<s.x+s.w&&Math.abs(p.y-s.y)<2);
function charge(p,c,dt,early){
 if(c.down&&c.boost&&!(c.r-c.l)&&p.ground&&!p.stun&&Math.abs(p.vx)<90&&(p.meter>0||p.chg>=1)){const q=Math.min(1-p.chg,dt/.7);p.vx=0;p.chg+=q;p.meter=Math.max(0,p.meter-q*.35);return}
 if(early)p.meter=Math.min(1,p.meter+p.chg*.35);else if(p.chg>.25){p.vx=p.face*(420+p.chg*780);p.ride=.5;p.mo=Math.max(p.mo,p.chg*.6);trick(p,'Record spin')}p.chg=0}
// Keep moving and your top speed climbs from RUN to MAXV. Stopping, turning back or getting hit costs some of it.
// Racers who are behind build it faster, so one hit does not end the round.
const RUN=640,MAXV=1200,HARD=1450,GRAV=2150;
// The race clock runs this much faster than a real one. Jumps, hooks and ramps keep their shape, everything just happens sooner.
const SPD=1.3;
function step(p,c,dt){
 if(p.frz>0){p.frz-=dt;return}
 const t=G.time;gates(p);for(const k of['stun','inv','lock','cd','coy','miss','wallT','tk','turn','down','crawl','dash','ride','wr','spc',...TIMERS])p[k]=Math.max(0,p[k]-dt);c.jump=Math.max(0,c.jump-dt);
 if(p.mad&&!p.stun){p.mad=0;p.meter=Math.min(1,p.meter+.4);p.spc=Math.max(0,p.spc-3);burst(p.x,p.y-40,12,CH[p.ch].tag,420);trick(p,'Payback!')}
 const can=!p.stun&&G.phase!=='won',free=()=>!hitS(p.x-13,p.y-58,p.x+13,p.y-1);let mv=can&&!p.lock?(c.r-c.l)*(p.flip?-1:1):0;if(p.hype)p.meter=1;
 if(mv&&!p.rope){if(mv!==p.face&&!p.ground)p.turn=.35;p.face=mv}
 if(can)charge(p,c,dt);else p.chg=0;
 if(can&&(c.down||p.ride||p.under)&&p.ground)p.slide=true;else if(p.slide&&free())p.slide=false;p.h=p.slide?30:58;p.dive=!!(can&&c.down&&!p.ground&&!p.rope);p.drop=p.dive&&(!p.dn||p.drop);if(p.drop&&!p.dn)p.vy=Math.max(p.vy,700);p.dn=c.down;if(p.ground){p.air=1;p.sw=0;if(p.slide&&p.grade*p.vx>0)p.down=.12}
 p.boosting=!!(can&&c.boost&&p.meter>0&&mv&&!p.mute);if(p.boosting)p.meter=Math.max(0,p.meter-.5*dt);
 if(c.dash){const d=c.dash*(p.flip?-1:1);c.dash=0;if(can&&!p.dash&&!p.chg&&!p.mute&&(p.meter>=.3||due(p))){p.paid=Math.min(.3,p.meter);p.meter-=p.paid;p.rope=null;p.dash=.14;p.gh=.45;p.dd=p.face=d;p.dv=Math.max(p.vx*d,740);trick(p,'Flash step')}}
 if(c.sp){c.sp=0;if(can&&!p.spc&&!p.mute)special(p);else if(p.id===me)sfx('nope')}
 // slime and static drag you down; a glide keeps you quick
 const drag=(p.ground&&!p.onT&&GOO.some(z=>p.x>z[0]&&p.x<z[0]+z[2]&&Math.abs(p.y-z[1])<3))||p.clog>0||(!safe(p)&&G.zones.some(z=>!z.smoke&&z.by!==p.id&&Math.hypot(z.x-p.x,z.y-40-p.y)<270));if(wet(p)&&Math.abs(p.vx)>560)p.vx=toward(p.vx,Math.sign(p.vx)*560,3000*dt);if(drag&&Math.abs(p.vx)>300)p.vx=toward(p.vx,Math.sign(p.vx)*300,3600*dt);
 if(p.cloud){if(p.ground&&p.cloud<2.2)p.cloud=0;else if(!p.rope){p.vx=toward(p.vx,(mv||p.face)*Math.max(820,RUN+(MAXV-RUN)*p.mo),2400*dt)}}
 const v=Math.abs(p.vx),same=mv&&Math.sign(p.vx)===mv;
 if(p.star||p.kart||HR===2)p.mo=1;else if(v>RUN*.75&&(same||p.rope||p.slide||p.dash)&&!drag&&!p.stun)p.mo=Math.min(1,p.mo+dt/3.4*(p.boosting?2:1)*(1+num((alive().reduce((a,q)=>q.dummy?a:Math.max(a,q.prog),p.prog)-p.prog)/500,0,2)));else if(!p.stun&&!p.inv&&!(p.pad>=0))p.mo=Math.max(0,p.mo-.9*dt);
 const base=RUN+(MAXV-RUN)*p.mo,fast=p.star||p.kart?MAXV+150:Math.min(MAXV,base+240),top=drag?300:wet(p)?560:p.boosting||p.star||p.kart?(p.onT?420:fast):p.onT?250:base;
 if(p.rope){}
 else if(p.slide&&p.under)p.vx=p.face*Math.max(v,MAXV+150);
 else if(p.slide){p.vx=!p.boosting?toward(p.vx,0,130*dt):v<fast?toward(p.vx,mv*fast,900*dt):p.vx;if(Math.abs(p.vx)<170&&(mv||!free()))p.vx=(mv||p.face)*170}
 else if(p.ground){if(mv)p.vx=same&&v>top?toward(p.vx,mv*top,350*dt):toward(p.vx,mv*top,(same||!v?2700:4300)*Math.max(1,top/560)*(p.boosting?1.5:1)*dt);else p.vx=toward(p.vx,0,(can?3300:1100)*dt)}
 else if(mv)p.vx=same&&v>top?toward(p.vx,mv*top,60*dt):toward(p.vx,mv*top,(p.crawl&&mv===p.side?5400:1950*Math.max(1,top/700))*dt);else if(!p.lock)p.vx=toward(p.vx,0,150*dt);
 if(p.ground&&p.grade)p.vx+=p.grade*(p.slide?1900:300)*dt;
 p.wall=0;if(!p.ground&&!p.rope)for(const d of[1,-1]){const l=d>0?p.x+14:p.x-17,s=hitS(l,p.y-46,l+3,p.y-12);if(s&&s.k!=='grip'){p.wall=d;p.wallWas=d;p.wallT=.1}}
 if(c.jump>0&&can){
  if(p.rope){drop(p,true);p.vy-=260;c.jump=0}
  else if((p.ground||p.coy>0)&&(!p.slide||free())){if(p.onT)p.vx+=TV*.7;const v0=p.vx,s0=Math.sign(v0);if(p.down){p.vx+=s0*220;trick(p,'Slope jump')}else if(Math.abs(v0)>300&&p.ground&&onStrip(p)){p.vx+=s0*150;trick(p,'Pad hop')}p.vy=-900;p.ground=p.onT=p.slide=false;p.h=58;p.coy=0;p.hop=true;c.jump=0}
  else if(p.wallT>0&&!p.ground){const w=p.wallWas;if(p.crawl&&p.side===w)trick(p,'Wall crawl');p.side=w;p.crawl=.9;p.vx=-w*530;p.vy=-820;p.face=-w;p.lock=.17;p.hop=true;c.jump=0;p.wall=p.wallT=0;p.air=1}
  // one more jump in the air, unless the ground is so close that the press is meant for the landing
  else if(!p.ground&&!(p.vy>0&&floorAt(p.x,p.y)-p.y<p.vy*.085)){
   if(p.air){p.air=0;p.vy=-760;p.hop=true;c.jump=0}
   else if(p.meter>=.3&&p.vy>-250){p.meter-=.3;p.vy=-590;p.hop=false;c.jump=0;trick(p,'Sky walk')}}}
 if(p.hop&&!c.hold&&p.vy<-430)p.vy=-430;if(p.vy>=0)p.hop=false;
 if(c.cast){c.cast=0;if(can&&!p.rope&&!p.kart&&!p.cd&&!p.slide&&(!p.hk||p.hk.back))cast(p)}
 if(!can&&p.hk)p.hk.back=true;reel(p,dt);
 // letting go right after hooking snaps you down, which feeds the next swing or ramp
 if(p.rope&&(!can||!c.hook&&!p.rope.v||p.rope.v&&p.rope.t>1.7)){const snap=can&&p.rope.t<.2;drop(p,can&&!snap);if(snap){p.vy=Math.max(0,p.vy)+450;p.cd=.05;trick(p,'Drop swing')}}
 p.vx=num(p.vx,-HARD,HARD);p.vy=Math.min(p.drop?2300:p.dive||p.rope?1400:1050,p.vy+(p.drop?9000:p.dive?4400:p.wr?900:p.cloud?500:GRAV)*dt);if(p.cloud&&!p.dive&&p.vy>90)p.vy=90;if(p.wall&&mv===p.wall&&!p.dive&&p.vy>300)p.vy=300;
 if(p.rope){const r=p.rope;r.t+=dt;if(!r.v)r.l=Math.max(130,r.l-170*dt);if(p.y-42>r.y+60)p.vx+=p.face*(p.boosting?1450:800)*dt}
 if(p.dash){p.vx=p.dd*Math.max(1500,Math.abs(p.dv)+450);p.vy=0}else if(p.dv){p.vx=p.dd*p.dv;p.dv=0}
 // fast racers move in two half steps, so they never skip past a slope or a thin wall
 const tr0=p.onT,air0=!p.ground,vy0=p.vy,n=Math.ceil(Math.abs(p.vx)/620)||1;p.hitV=0;if(p.ct&&p.ground)moveX(p,cartX(p.ct,t)-cartX(p.ct,t-1/60));for(let i=0;i<n;i++){moveX(p,(p.vx+(p.onT?TV:0))*dt/n);moveY(p,p.vy*dt/n,t)}
 // someone who is out cold bounces off walls and floors
 if(p.stun){if(p.hitV){if(Math.abs(p.hitV)>300)sfx('thud',p);p.vx=-p.hitV*.4}if(air0&&p.ground&&vy0>330&&p.stun>.2){p.vy=-vy0*.38;p.ground=p.onT=false;puff2(p.x,p.y,5,p.vx);sfx('thud',p,.7)}}
 if(p.hitV){p.dash=p.dv=0;const d=Math.sign(p.hitV),v=Math.abs(p.hitV),s=wallAt(p,d);
  if(s?.k==='turn'&&v>200){p.vx=-d*170;if(p.id===me||p.inp){pop('Too slow!',p.x,p.y-190,'#ff8a7a',54,p);sfx('nope')}}
  if(can&&!p.rope&&!p.slide&&!p.wr&&v>760&&mv===d&&s&&s.k!=='low'&&s.k!=='turn'){p.wr=.55;p.wv=v;p.vy=-Math.min(1000,v*1.05);p.ground=p.onT=p.hop=false;trick(p,'Wall run')}}
 // off the top of the wall, or let go of it
 if(p.wr){if(mv!==p.face||!can||p.vy>-60)p.wr=0;else if(!wallAt(p,mv)){p.wr=0;p.vx=mv*Math.max(420,p.wv*.75);p.vy=Math.max(p.vy,-330)}}
 if(p.hero){p.hero=0;let hit=0;if(can&&!p.tk&&!p.dummy)for(const q of G.ps)if(q!==p&&!q.out&&!(q.inv>0)&&!q.slide&&!q.dive&&!safe(q)&&Math.abs(q.x-p.x)<130&&Math.abs(q.y-p.y)<60){hit=1;p.tk=.8;fire({k:'tackle',by:p.id,to:q.id})}if(hit||Math.abs(p.vx)<420){trick(p,'Hero landing');if(p.id===me)G.shake=Math.max(G.shake,.45)}}
 if(tr0&&!p.onT&&p.ground)p.vx+=TV*.6;
 if(p.rope){const r=p.rope,dx=p.x-r.x,dy=p.y-42-r.y,d=Math.hypot(dx,dy)||1;
  if(d>r.l){const ux=dx/d,uy=dy/d;moveX(p,-ux*(d-r.l));moveY(p,-uy*(d-r.l),t);const o=p.vx*ux+p.vy*uy;if(o>0){const s=Math.hypot(p.vx,p.vy);p.vx-=o*ux;p.vy-=o*uy;const q=Math.hypot(p.vx,p.vy);if(!r.taut&&q>s*.3){p.vx*=s*.94/q;p.vy*=s*.94/q}r.taut=1}}
  if(dx*p.face>r.l*.84||dy<24)drop(p,true)}
 if(p.y>MH-20){p.y=floorAt(p.x,0);p.vy=0}
 const tr=train(t);if(tr&&!p.onT&&p.y>TR.top+14&&p.x>tr.a-10&&p.x<tr.b+14){if(!p.inv)sfx('trainhit',p);knock(p,780,-780,.5,1,'train')}
 if(RAIL&&p.ground&&p.y===RAIL[2]&&p.x>RAIL[0]&&p.x<RAIL[1]){if(!p.inv)sfx('railzap',p);knock(p,p.vx*.6,-560,.45,1,'rail')}
 touch(p);
 if(p.ground&&onStrip(p))p.meter=Math.min(1,p.meter+1.3*dt);
 BOX.forEach((b,i)=>{if(G.box[i]<=t&&Math.abs(b[0]-p.x)<34&&Math.abs(b[1]-p.y+30)<52&&(!p.bot||KO)){
  if(lone()||HR===3)p.meter=1;else if(p.item)return;
  const had=p.item;p.item=HR===3?null:had||(HR===1?'bass':RIDE?'mic':any(GIFTS));
  fire({k:'box',i});burst(b[0],b[1],14,CH[p.ch].tag,260);if((p.id===me||p.inp)&&!had)pop(p.item?ITEMS[p.item]:'Full boost',b[0],b[1]-60,'#ffd42e',54)}});
 if(c.use){c.use=0;if(can&&!p.mute)useItem(p)}
 // a mosh pit bounces whoever it touches
 if((p.mosh||p.star||p.pnc||p.kart)&&(!p.dummy||PR.fight)){const q=G.ps.find(q=>q!==p&&!q.out&&!(q.inv>0)&&!safe(q)&&!beneath(p,q)&&Math.abs(q.x-p.x)<64&&Math.abs(q.y-p.y)<72);if(q&&!p.tk){p.tk=.12;fire({k:'tackle',by:p.id,to:q.id,m:1})}}
 // hitting max speed is an event: a ring, a bang and a shout
 if(Math.abs(p.vx)>=MAXV*.985){if(!p.ss&&!p.dash){p.ss=true;if(!p.dummy){G.fx.push({x:p.x,y:p.y-40,vx:p.vx*.5,vy:0,gr:0,r:150,t:0,d:.4,kind:'wave',col:'#fff'});burst(p.x,p.y-40,14,CH[p.ch].tag,520)}if(p.id===me){pop('Max speed!',p.x,p.y-190,'#ffd42e',76,p);p.trk=G.time+.7;G.shake=Math.max(G.shake,.4)}}}else if(Math.abs(p.vx)<MAXV*.86)p.ss=false;
 // sliding or diving into someone who is not doing the same trips them
 if(can&&!p.tk&&!p.dummy&&(p.slide||p.dive)&&Math.hypot(p.vx,p.vy)>300){const q=G.ps.find(q=>q!==p&&!q.out&&!(q.inv>0)&&!q.slide&&!q.dive&&!safe(q)&&Math.abs(q.x-p.x)<34&&Math.abs(q.y-p.y)<46);if(q){p.tk=.8;fire({k:'tackle',by:p.id,to:q.id})}}
 // merch trips anyone who runs into it, and its owner too once it has settled
 if(!p.inv&&(!safe(p)||p.star>0&&!p.dash)&&!p.dummy){const b=G.merch.find(b=>b.t>(b.by===p.id?1.2:0)&&Math.abs(b.x-p.x)<27&&p.y>b.y-32&&p.y<b.y+12);if(b)fire({k:'trip',by:p.id,n:b.n})}
 track(p);
 if(lone()&&!p.bot&&Math.floor((p.prog-G.p0)/LOOP)>G.lap){G.lap=Math.floor((p.prog-G.p0)/LOOP);const s=(t-G.lapAt)/SPD;G.lapAt=t;G.last=s;const b=+lget(bk(),0);if(!G.easy&&(!b||s<b)){lset(bk(),s);save();G.best=s;sfx('best');banner('Best lap: '+s.toFixed(2)+' s')}else sfx('lap'),banner('Lap: '+s.toFixed(2)+' s');G.easy=0}}
// Throws and beams go for the closest racer, in front or behind. A shot that walls stop picks the closest one it can reach.
function lockOn(p,k=p.item){const m=MOVES[k],l=G.ps.filter(q=>q!==p&&!q.out&&!(q.ghost>0)).map(q=>[Math.hypot(q.x-p.x,q.y-p.y),q]).sort((a,b)=>a[0]-b[0]||b[1].prog-a[1].prog);
 return((m&&!m.thru&&l.find(([d,q])=>ray(p.x,p.y-42,(q.x-p.x)/d,(q.y+8-p.y)/d,d)>=d))||l[0])?.[1]}
const LOCKS=/^(mic|diss|cero|kame|purple|hado)$/;
function useItem(p){if(!p.item)return p.id===me&&sfx('nope');const alive=()=>G.ps.filter(q=>!q.out&&(q===p||!(q.ghost>0)));
 // nobody else on the track: say so and make room for the next one
 if(G.ps.length<2&&/^(mic|diss|gum|swap)$/.test(p.item)){p.item=null;if(p.id===me){banner('Nobody to use it on. Add rivals in the menu',1.6);sfx('nope')}return}
 if(p.item==='mic'||p.item==='diss'){const a=lockOn(p);if(!a)return;fire({k:p.item,by:p.id,to:a.id})}
 else if(p.item==='gum'){const l=alive().filter(q=>q!==p).sort((a,b)=>a.prog-b.prog),a=l.find(q=>q.prog>p.prog)||l.at(-1);if(!a)return;fire({k:'mic',gum:1,by:p.id,to:a.id})}
 else if(p.item==='swap'){const a=alive().filter(q=>q!==p&&q.prog>p.prog).sort((a,b)=>a.prog-b.prog)[0];if(!a){if(p.id===me){banner('Nobody ahead to switch with',1);sfx('nope')}return}fire({k:'swap',by:p.id,to:a.id})}
 else if(p.item==='merch')fire({k:'merch',by:p.id,x:p.x,y:p.y,f:p.face,n:Math.random()*1e9|0});
 else if(MOVES[p.item]?.d){const q=LOCKS.test(p.item)?lockOn(p):0;fire({k:'atk',a:p.item,by:p.id,x:p.x,y:p.y,f:q&&Math.abs(q.x-p.x)>20?Math.sign(q.x-p.x):p.face,to:q?.id})}
 else fire({k:'bass',a:p.item==='push'?'push':0,by:p.id,x:p.x,y:p.y-30});
 p.item=null}
const toss=(p,k,back)=>{if(p.A){p.A.thr=0;p.A.prop=k;p.A.back=back}};
// Tuned so one hit costs a racer at max speed 370 to 700 units (bal5.js): painful, but it takes two to push someone off screen.
// Every machine applies events, but only knocks over the players it controls.
function applyEv(e){if(!G||!e)return;const by=G.ps.find(p=>p.id===e.by);
 if(e.k==='box'&&Number.isInteger(e.i)&&BOX[e.i]){G.box[e.i]=G.time+ITEM_WAIT;sfx('tape',{x:BOX[e.i][0],y:BOX[e.i][1],id:e.by})}
 else if(e.k==='part'&&PART[e.i]&&/door|grate/.test(PART[e.i].k)&&since(e.i)>GONE){G.part[e.i]=G.time;sfx(PART[e.i].k==='door'?'shutter':'creak',{x:PART[e.i].x,y:PART[e.i].y,id:e.by})}
 else if((e.k==='mic'||e.k==='diss')&&by){const q=G.ps.find(p=>p.id===e.to),mic=e.k==='mic',gum=mic&&!!e.gum;if(q){const l=Math.hypot(q.x-by.x,q.y-by.y),d=gum?num(l/2600,.32,.6):mic?num(l/1500,.4,.75):num(l/620,.9,1.8);if(gum)peek(by,'gum');G.fly.push({q,by,v:by.vx,d,t:d,hit:0,mic,gum,x:by.x,y:by.y-60});toss(by,gum?'':e.k,(q.x-by.x)*by.face<0);sfx(gum?'gum':e.k,by);if(q.id===me){banner((gum?'Gum-Gum Grab from ':mic?'Mic from ':'Diss from ')+by.name,d+.3);sfx('warn')}}}
 else if(e.k==='swap'&&by){const q=G.ps.find(p=>p.id===e.to);if(q&&q!==by&&!q.out){G.fly.push({swap:true,q,by,d:.6,t:.6,hit:0});toss(by,'');sfx('swap',by);if(q.id===me){banner('Beat Switch from '+by.name,.9);sfx('warn')}}}
 // the target's own machine decides whether the switch landed; both racers then trade spots
 else if(e.k==='swapped'&&by){const f=G.fly.find(f=>f.swap&&!f.done&&f.q===by&&f.by.id===e.to);if(f){const o=f.by;f.done=true;f.t=Math.min(f.t,0);f.hit=e.ok&&!o.out?1:2;pop(f.hit===1?'Switched!':'Dodged!',by.x,by.y-90,f.hit===1?'#a06be0':'#3fd07c',62);
  if(f.hit===1){const a=Array.isArray(e.a)?e.a:[],P=[num(a[0],200,MW-300),num(a[1],140,MH-20),num(a[2],-HARD,HARD),num(a[3],-9999,1e7)],O=[o.x,o.y,o.vx,o.prog];
   hurt(by,'swap',o);for(const[r,[x,y,vx,prog]]of[[o,P],[by,O]])if(r.local){Object.assign(r,{x,y,vx,prog,nx:x,ny:y,vy:0,rope:null,hk:null,ground:false,onT:false,slide:false,grade:0,dash:0,dv:0,wr:0,chg:0,ride:0,face:Math.sign(vx)||r.face});r.inv=Math.max(r.inv,.4)}}}}
 else if(e.k==='merch'&&by){const x=num(e.x,0,MW),y=num(e.y,0,MH),f=e.f<0?-1:1;toss(by,'merch',true);sfx('merch',by);
  for(let i=0;i<3;i++){const X=x-f*(50+i*80),Y=floorAt(X,y-80);if(!hitS(X-15,Y-28,X+15,Y-2))G.merch.push({x:X,y:Y,y0:y-60,t:-i*.07,by:by.id,n:e.n+'.'+i})}G.merch=G.merch.slice(-24)}
 else if(e.k==='tackle'&&by){const q=G.ps.find(p=>p.id===e.to);if(q&&q!==by&&!q.out&&!(q.inv>0)&&!safe(q)&&(e.m&&bump(by)?!beneath(by,q):!q.slide&&!q.dive)&&Math.hypot(q.x-by.x,q.y-by.y)<200){const m=e.m&&bump(by);burst(q.x,q.y-14,12,'#fff',420);pop(m?by.star>0||by.kart>0?'Bonk!':by.pnc>0?'Pounced!':'Moshed!':'Tackled!',q.x,q.y-90,'#ff8a3c',62);if(m&&by.pnc>0)G.fx.push({x:q.x,y:q.y-44,vx:0,vy:0,gr:0,r:0,t:0,d:.42,kind:'claw',dir:by.face<0?-1:1});style(by,50);if(q.local)knock(q,m?(q.x<by.x?-1:1)*420:q.vx*.3,m?-520:-320,m?.45:.35,0,m?by.star>0?'star':by.kart>0?'kart':by.pnc>0?'pnc':'mosh':by.under>0?'under':'tackle',by)}}
 else if(e.k==='sp'&&by&&!by.out)specialEv(e,by);
 else if(e.k==='atk'&&by&&!by.out&&Object.hasOwn(MOVES,e.a)&&MOVES[e.a].d)attack(e,by);
 else if(e.k==='trip'&&by){const b=G.merch.find(b=>b.n===e.n);G.merch=G.merch.filter(q=>q!==b);if(b){burst(b.x,b.y-16,14,'#e0a45c',420);pop(by.star>0?'Slowed!':by.kart>0?'Spun out!':'Tripped!',b.x,b.y-90,'#ff8a3c',62)}if(by.star>0)by.clog=.6;else if(by.local)knock(by,by.vx*.35,-340,.35,0,'merch')}
 else if(e.k==='bass'&&by&&!by.out){const x=num(e.x,0,MW),y=num(e.y,0,MH);if(e.a==='push'){peek(by,'push');pulse('push',by,x,y+30);sfx('c_push',by)}else blast(by,x,y)}
 else if(e.k==='out'){const q=G.ps.find(p=>p.id===e.id);if(q&&!q.out){replay(q);q.out=true;q.rope=null;q.outAt=G.time;{const m=mine();if(m&&!m.out)style(m,50)}sfx(q.id===me?'outme':'out',q.id===me?undefined:q);pop('Out!',num(q.x,G.cx-VW*.4,G.cx+VW*.4),num(q.y-50,G.cy-VH*.33,G.cy+VH*.33),'#ff4b3e',130);burst(q.x,q.y-40,24,CH[q.ch].tag,500);G.shake=.6;if(G.ps.length>2||q.id===me)banner(q.id===me?"You're out":q.name+' is out',1.4)}}}
// an 808 Blast, or an Almighty Push once it has charged
function blast(by,x,y,big){const R=big?RING.push.r:340;sfx(big?'push':'bass',{x,y,id:by.id});if(big)G.fx.push({x,y,vx:0,vy:0,gr:0,r:R,t:0,d:.6,kind:'dome',col:MOVES.push.col});else{G.rings.push({x,y,t:-.04});pop('808!',x,y-90,'#ff4f93',140)}if(by.A)by.A.slam=0;G.shake=1;burst(x,y+26,26,big?MOVES.push.col:'#ffd42e',big?900:620);
  for(const w of G.atk)if(w.by!==by&&w.m.v&&!w.m.thru&&w.t>w.m.c&&Math.hypot(w.x-x,w.y-y)<R+90){w.end=1;burst(w.x,w.y,14,w.m.col,420);trick(by,'Blocked!')}
  G.merch=G.merch.filter(b=>{const hit=Math.hypot(b.x-x,b.y-30-y)<R;if(hit){burst(b.x,b.y-16,10,'#e0a45c',420);sfx('crate',b)}return!hit});
  for(const f of G.fly)if(f.swap){if(f.q===by&&!f.done){f.done=true;f.hit=2;f.t=0;trick(by,'Blocked!')}}else if(f.q===by){f.q=f.by;f.by=by;f.o=f.at;[f.x,f.y]=f.at||[by.x,by.y-60];f.d=f.t=.6;f.hit=0;burst(f.x,f.y,10,'#fff',420);if(by.A){const back=(f.q.x-by.x)*by.face<0;arc(by,back?-by.face:by.face);if(by.ground){by.A.slam=9;toss(by,'',back);by.A.thr=.05}}trick(by,'Sent back');if(by.id===me)G.msgT=0;if(f.q.id===me){banner('It came back',.8);sfx('warn')}}
  if(by.local){const s=Math.hypot(by.vx,by.vy);if(s>60){by.vx=num(by.vx+by.vx/s*260,-HARD,HARD);by.vy=num(by.vy+by.vy/s*260,-1300,1400);by.hop=false}}
  // the air clears
  if(!big)G.zones=G.zones.filter(z=>{const hit=z.by!==by.id&&Math.hypot(z.x-x,z.y-40-y)<R+270;if(hit)puff2(z.x,z.y-40,12);return!hit});
  for(const q of G.ps)if(q!==by&&!q.out&&Math.hypot(q.x-x,q.y-30-y)<R)if(safe(q)||q.gh>0)dodged(q);else if(!q.local)continue;else if(q.boosting&&!big)trick(q,'Blocked!');else if(big){const k=q.boosting?.5:1;knock(q,(q.x<x?-1:1)*420*k,-480*k,.4*k,0,'push',by)}else knock(q,q.vx*.3+(q.x<x?-1:1)*160,-520,.35,0,'bass',by)}
const fire=e=>{applyEv(e);send({m:'ev',e})};
// ---------- rounds ----------
const banner=(s,t=2)=>{if(G&&!RIDE?.v?.on){G.msg=s;G.msgT=t;G.msgAt=G.time}};
function racer(d,i){return{id:d.id,name:d.name,ch:d.ch,i,score:0,pt:d.tr|0,dev:d.dev,inp:d.dev?ctl():null,local:d.id===me||solo(),bot:solo()&&d.id!==me&&!d.dev,dummy:solo()&&d.id!==me&&!d.dev&&PR.mode<3}}
function spawn(p,x,y,prog){Object.assign(p,{x,y,vx:0,vy:0,h:58,face:1,ground:true,grade:0,onT:false,slide:false,stun:0,inv:0,lock:0,cd:0,coy:0,miss:0,wallT:0,wallWas:0,meter:.4,item:null,rope:null,out:false,hop:false,wall:0,boosting:false,prog,nx:x,ny:y,A:null,air:1,dive:false,drop:false,dn:0,tk:0,trk:0,ss:false,tr:null,lag:NaN,turn:0,down:0,crawl:0,side:0,sw:0,dash:0,dv:0,dd:1,ride:0,chg:0,wr:0,wv:0,hero:0,hitV:0,hk:null,spc:4,...Object.fromEntries(TIMERS.map(k=>[k,0])),slo:0,mo:0,frz:0,wear:null,last:null,pf:0,paid:0,wn:null,cast:0,mad:0,ct:null,pad:-1,off:0,vn:-1,vt:0})}
function resetRound(n){REC.length=0;G.n=n;G.time=-3;if(n)sfx('doors');G.box=BOX.map(()=>0);G.part=[];G.fly=[];G.merch=[];G.atk=[];G.pulse=[];G.sm=0;G.cuts=[];G.stop=null;G.dg=0;G.maxed=0;WIND.length=0;G.zones=[];G.fires=[];G.fog=0;G.rings=[];G.fx=[];G.pops=[];G.shake=0;G.phase='run';G.lap=0;G.lapAt=0;G.msgT=0;
 const o=startPos();G.p0=solo()&&PR.at?o.at:0;G.easy=0;G.trail=[];G.tt=0;
 G.ps.forEach((p,i)=>{const k=(i+n)%G.ps.length*70;spawn(p,o.x+o.f*k,o.y,o.at+k);p.face=o.f});for(const p of G.ps)if(p.dummy)place(p);
 G.cx=num(o.x+o.f*200,VW/2,MW-VW/2);G.cy=num(o.y-200,VH/2,MH-VH/2);G.ld=G.cam=null;Object.assign(inp,ctl());for(const p of G.ps)if(p.inp)Object.assign(p.inp,ctl())}
function begin(l){if(WATCH)shutTape(null);HR=lone()?0:RULE;ready=false;left=0;for(const q of roster)q.ok=false;if(solo())l=[...l,...crew()];$('pm').hidden=!solo();$('pm').querySelector('kbd').textContent=KO===2?'Esc':'P';sfx('doors');G={ps:l.map(racer),best:+lget(bk(),0),net:0,pts:0,run:0,part:[],over:false};if(!lone())REEL={map:MAPI,me,ko:KO||1,shots:[]};resetRound(0);document.activeElement?.blur();say();show(null);fit()}
// The frame closes in all through a round. Leave it and you are out. Practice is the only place without it.
const SHUT=20,lone=()=>solo()&&!KO&&!RIDE?.cam;
function zoneAt(t){if(RIDE)return RIDE.z||1;return lone()?1:shrink(t)}
const shrink=t=>t<SHUT?1:Math.max(.3,1-(t-SHUT)/90);
const alive=()=>G.ps.filter(p=>!p.out);let VW=2560,VH=1440;
// It belongs to whoever is ahead, however high or low they are. It only leans, a little, to keep somebody close behind them on the other road in it.
// Who is ahead changes once they are clearly past, so two racers side by side don't throw it about. Small hops don't move it either.
function camera(dt){if(RIDE?.cam){const m=G.ps[0];G.cx+=(num(RIDE.cam.x,VW/2,MW-VW/2)-G.cx)*Math.min(1,dt*12);G.cy+=(num(m.y-160,VH/2,MH-VH/2+300)-G.cy)*Math.min(1,dt*6);return}const a=alive().filter(p=>!p.bot||KO),z=zoneAt(G.time),h=VH/2*z,w=VW/2*z;if(!a.length)return;let L=a.reduce((m,p)=>p.prog>m.prog?p:m);if(a.includes(G.ld)&&L.prog-G.ld.prog<80)L=G.ld;
 const C=G.cam||(G.cam={y:L.y,l:0,vx:0,vy:0}),same=L===G.ld;if(!same){G.ld=L;C.y=L.y}
 const ys=a.filter(p=>Math.abs(p.x-L.x)<w).map(p=>p.y),lean=num(Math.max(...ys)-L.y+60-h,0,320*z)-num(L.y-Math.min(...ys)+40-h,0,320*z),v=(L.dash>0?L.face*740:L.vx||0)+(L.onT?TV:0);
 C.l+=(lean-C.l)*Math.min(1,dt*5);if(L.ground||L.rope)C.y+=(L.y-C.y)*Math.min(1,dt*8);C.y=num(C.y,L.y-110*z,L.y+110*z);
 const tx=num(L.x+num(v*.1,-100,100)*z,w-400,MW-w+400),ty=num(C.y-60+C.l,h,MH-h+300),ff=(t,o)=>same&&Math.abs(t-o)<60?(t-o)/dt:0;
 // a spring that keeps up with a steady runner without trailing behind, and pans over smoothly when the lead changes
 C.vx+=(64*(tx-G.cx)+16*(ff(tx,C.tx)-C.vx))*dt;C.vy+=(64*(ty-G.cy)+16*(ff(ty,C.ty)-C.vy))*dt;C.tx=tx;C.ty=ty;G.cx+=C.vx*dt;G.cy+=C.vy*dt}
function tick(dt){if(!G||G.over)return;for(const p of G.ps){p.ox=p.x;p.oy=p.y}G.ox=G.cx;G.oy=G.cy;readInput();const b=G.time;G.time+=dt;G.msgT-=dt;
 if(G.time<0){if(b===-3||Math.floor(b)!==Math.floor(G.time))sfx('count');inp.jump=inp.cast=inp.use=inp.dash=inp.sp=0;for(const p of G.ps)if(p.inp){p.inp.jump=p.inp.cast=p.inp.use=p.inp.dash=p.inp.sp=0;charge(p,p.inp,dt,true)}else if(p.id===me)charge(p,inp,dt,true);camera(dt);return}
 if(b<0)sfx('go');if(b<SHUT&&G.time>=SHUT&&!lone()&&!RIDE)banner('The frame is closing in',1.6);
 if(RIDE){ride(dt);if(!G)return}else if(solo())coach(dt);if(trainSoon(G.time)&&!trainSoon(b)){const m=mine();sfx('bell',undefined,m&&m.y>TR.top-700?1:.35)}
 for(const p of G.ps){if(p.out)continue;p.slo=Math.max(0,p.slo-dt);if(p.local)step(p,p.bot?think(p,dt):p.inp||inp,(p.slo?dt*.5:dt)*(p.pace||1));else{if(p.frz>0){p.frz-=dt;continue}for(const k of TIMERS)p[k]=Math.max(0,p[k]-dt);reel(p,dt);p.nx+=(p.vx+(p.onT?TV:0))*dt;if(!p.ground&&!p.rope){p.vy=Math.min(2300,p.vy+(p.cloud?500:p.dive?7000:GRAV)*dt);p.ny=Math.min(p.ny+p.vy*dt,floorAt(p.nx,p.ny))}p.x+=(p.nx-p.x)*Math.min(1,16*dt);p.y+=(p.ny-p.y)*Math.min(1,20*dt);const l=p.face>0?p.x+14:p.x-17,h=!p.ground&&!p.rope&&hitS(l,p.y-46,l+3,p.y-12);p.wall=h&&h.k!=='grip'?p.face:0}}
 spinners();
 for(const z of G.zones)z.t-=dt;G.zones=G.zones.filter(z=>z.t>0);
 runMoves(dt);runPulses(dt);runFire(dt);
 for(const f of G.fly){f.t-=dt/SPD;if(f.swap){const q=f.q;if(f.t<=0&&!f.hit&&!f.done&&q.local)fire({k:'swapped',by:q.id,to:f.by.id,ok:!(q.slide||q.dive||safe(q)||q.inv>0||q.out||f.by.out),a:[q.x,q.y,q.vx,q.prog]})}
  else if(f.t<=0&&!f.hit){const q=f.q;f.hit=q.slide||q.dive||safe(q)?2:1;if(q.out)continue;
  // merch dropped just in time takes the hit instead
  const box=f.hit===1&&G.merch.find(b=>b.by===q.id&&b.t<2&&Math.hypot(b.x-q.x,b.y-q.y)<300);if(box){f.hit=2;G.merch=G.merch.filter(b=>b!==box);burst(box.x,box.y-16,12,'#e0a45c',420);sfx('crate',box)}
  const x=Math.max(0,Math.abs(q.vx)-900);if(f.hit===1&&f.mic&&f.by.A&&!f.by.out){f.by.A.pull=0;if(x&&!calm)for(let i=0;i<16&&G.fx.length<220;i++)G.fx.push({x:q.x+(Math.random()-.5)*30,y:q.y-15-Math.random()*50,vx:(f.by.x-q.x)*(2.2+Math.random()*1.2)+f.by.vx,vy:(f.by.y-q.y)*2.6,r:8+Math.random()*7,t:0,d:.3+Math.random()*.15,col:CH[q.ch].tag,kind:'mist',gr:0})}
  if(f.hit===1&&f.mic&&f.by.local&&!f.by.out){const s=Math.sign(f.by.vx)||f.by.face;f.by.vx=num(f.by.vx+s*(300+x*.6),-HARD,HARD);trick(f.by,x?'Speed steal':'Slingshot')}
  pop(box?'Blocked!':f.hit===2?'Dodged!':f.gum?'Gotcha!':f.bolt?'Zapped!':f.mic?'Yoink!':'Dissed!',q.x,q.y-90,f.hit===2?'#3fd07c':'#ffd42e',62);style(f.hit===1?f.by:q,f.hit===1?50:40);if(f.hit===2)perfect(q);if(f.hit===1){burst(q.x,q.y-40,16,'#ffd42e',420);if(q.id===me)G.shake=.7;if(q.local)f.gum?knock(q,num(f.v+(f.by.x-q.x)/.5,-1300,1300),num((f.by.y-q.y)/.5-GRAV/4,-1000,500),.45,0,'gum',f.by):f.mic?knock(q,Math.sign(f.by.x-q.x)*240,-280,.3,0,'mic',f.by):knock(q,q.vx*.25,-400,.35,0,f.bolt?'bolt':'diss',f.by)}}}
 {const tr=train(G.time);G.merch=G.merch.filter(b=>{b.t+=dt;const hit=tr&&b.y>TR.top+14&&b.x>tr.a&&b.x<tr.b;if(hit){burst(b.x,b.y-16,10,'#e0a45c',420);sfx('crate',b)}return!hit&&b.t<40})}
 G.fly=G.fly.filter(f=>f.t>(f.swap&&!f.done?-1.2:-.35));for(const r of G.rings)r.t+=dt;G.rings=G.rings.filter(r=>r.t<.5);
 camera(dt);
 record();
 if((G.net+=dt)>.04){G.net=0;netState()}
 if(role==='host'||solo()&&KO)referee(dt)}
function referee(dt){
 if(G.phase==='won'){if((G.wait-=dt)<0){const w=G.ps.find(p=>p.score>=3);if(w){send({m:'end'});finish(outcome())}else{send({m:'round',n:G.n+1});resetRound(G.n+1)}}return}
 const z=zoneAt(G.time),a=alive();
 if(a.length>1){let worst=null,wd=0;for(const p of a){const[x,y]=far(p,z),d=Math.max(x,y);p.off=y>1?p.off+dt:0;if((x>1||p.off>1.5)&&d>wd){wd=d;worst=p}} // left behind is out at once, too high or too low has a moment to get back
 if(worst)fire({k:'out',id:worst.id})}
 const l=alive();if(l.length<2){const w=l[0];if(w)w.score++;const sc=G.ps.map(p=>[p.id,p.score]);send({m:'rend',w:w?.id,sc});roundWon(w)}}
function roundWon(w){G.phase='won';G.wait=3;if(w)style(w,w.score>=3?300:150);bank();if(w)for(let i=0;i<5;i++)burst(w.x,w.y-80,10,LINE[i],560);if(w){banner(w.id===me?'You win the round!':w.name+' wins the round',3);sfx(w.id===me||w.inp?'win':'lose')}}
const outcome=()=>(G.ps.find(p=>p.score>=3)?.name||'Somebody')+' won the match '+G.ps.map(p=>p.score).sort((a,b)=>b-a).join(' to ');
function finish(s){sfx(!G.ps.some(p=>p.score>=3)?'leave':KO===2&&solo()||mine()?.score>=3?'champ':'beaten');if(pub&&ME&&mine()?.score>=3)ME.owe++;bank();s+=earned();G.over=true;G=null;roomView();say(s)}
// ---------- network: the host relays; each player moves their own racer ----------
let peer=null,conns=new Map(),up=null;const PRE='lasttrain-v13-';
// Strangers: eight rooms whose codes every copy of the game knows. Look in all of them at once, and if nobody is waiting, open one.
// ponytail: 8 rooms hold 32 players at a time; past that, keep a list on a small server
const OPEN=[...'23456789'].map(n=>'OPEN'+n);let pub=false;
// what a stranger typed as their name never reaches your screen
const nameOf=(id,n)=>!pub?cleanName(n):id===me?cleanName($('name').value):'Rider '+(10+[...String(id)].reduce((a,c)=>(a*31+c.charCodeAt(0))%90,7));
function send(o,skip){if(role==='host'){for(const[id,c]of conns)if(id!==skip&&c.open)c.send(o)}else if(role==='client'&&up?.open)up.send(o)}
const pack=p=>({id:p.id,x:p.x,y:p.y,vx:p.frz>0?0:p.vx,vy:p.frz>0?0:p.vy,f:p.face,g:p.ground,t:p.onT,l:p.slide,d:p.dive,s:p.stun,i:p.inv,b:p.boosting,r:p.rope&&[p.rope.x,p.rope.y],p:p.prog,h:p.dash>0,w:p.wr>0,q:p.chg,o:p.ride>0,j:p.hk&&!p.hk.back?(p.hk.at?[p.hk.at.x,p.hk.at.y]:1):0});
// k is the sender's clock. An update that took longer than usual is moved ahead by that much, so uneven internet does not show.
function unpack(p,s,k){const l=G.time-num(k,-9,1e5);p.lag=Math.abs(l-p.lag)<.3?p.lag+(l-p.lag)*.08:l;const e=num(l-p.lag,-.12,.12);
 p.nx=num(num(s.x,0,MW)+(num(s.vx,-HARD,HARD)+(s.t?TV:0))*e,0,MW);p.ny=num(s.y,0,MH);if(!s.g&&!s.r)p.ny=Math.min(p.ny+num(s.vy,-HARD,HARD)*e,floorAt(p.nx,p.ny));if(Math.hypot(p.nx-p.x,p.ny-p.y)>260){p.x=p.nx;p.y=p.ny}p.vx=num(s.vx,-HARD,HARD);p.vy=num(s.vy,-HARD,HARD);p.face=s.f<0?-1:1;p.ground=!!s.g;p.onT=!!s.t;p.slide=!!s.l;p.dive=!!s.d;p.h=p.slide?30:58;p.stun=num(s.s,0,2);p.inv=num(s.i,0,3);p.boosting=!!s.b;{const o=p.rope;p.rope=Array.isArray(s.r)?{x:num(s.r[0],0,MW),y:num(s.r[1],0,MH)}:null;if(p.rope)p.hk=null;else if(o)loose(p,o.x,o.y)}p.prog=num(s.p,-9999,1e7);p.dash=s.h?.1:0;p.wr=s.w?.1:0;p.ride=s.o?.1:0;if(s.j&&(!p.hk||p.hk.back)&&!p.rope){const a=Array.isArray(s.j)?{x:num(s.j[0],0,MW),y:num(s.j[1],0,MH)}:null;p.hk={at:a,d:60,f:p.face,back:false}}p.chg=num(s.q,0,1)}
function netState(){if(role==='solo')return;const m=G.ps.find(p=>p.id===me);if(role==='client'){if(m)send({m:'s',n:G.n,k:G.time,a:[pack(m)]})}else send({m:'s',n:G.n,k:G.time,a:G.ps.map(pack)})}
let libP=null;
function loadPeer(){return libP||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;s.onerror=()=>{libP=null;s.remove();no(Error("Couldn't load the online part. Check your internet connection."))};document.head.append(s)})}
function closeNet(){const p=peer;peer=null;up=null;pub=false;conns.clear();role='solo';me='h';roster=[];ready=false;left=0;if(p)p.destroy();RULE=num(+lget('lt-rule',0),0,RULES.length-1)|0;pickMap(lget('lt-map',0))}
function goHome(t){if(RIDE)return endRide();if(G&&!WATCH)bank();sfx(t?'error':'back');if(WATCH)shutTape(null);closeNet();G=null;busy(false);show('home');say(t)}
const self=id=>({id,name:cleanName($('name').value),ch:pick,ok:false,tr:TRAIL});
const busy=b=>{for(const k of['versus','solo','match','host','join'])$(k).disabled=b};
async function hostRoom(code=Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')){busy(true);say('Creating room...');try{await loadPeer()}catch(e){busy(false);return say(e.message)}
 const p=peer=new Peer(PRE+code);pub=OPEN.includes(code);
 p.on('open',()=>{if(peer!==p||role==='host')return;busy(false);role='host';me='h';roster=[self('h')];$('code').textContent=code;roomView();say()});
 p.on('connection',c=>{c.on('data',d=>{if(peer===p&&d&&typeof d==='object')fromClient(c,d)});c.on('close',()=>dropClient(c));c.on('error',()=>dropClient(c))});
 p.on('disconnected',()=>{if(peer===p&&!p.destroyed)setTimeout(()=>{if(peer===p&&p.disconnected&&!p.destroyed)p.reconnect()},2000)});
 p.on('error',e=>{if(peer!==p)return;if(role==='host')say('Connection problem: '+e.type);else if(pub&&e.type==='unavailable-id'){closeNet();joinRoom(true)}else goHome("Couldn't create a room ("+e.type+'). Try again.')})}
function fromClient(c,d){
 if(d.m==='hello'){if(conns.has(c.peer))return;if(roster.length>=4||G){c.send({m:'no',why:G?'That match already started. Try again when it ends.':'That room is full.'});setTimeout(()=>c.close(),500);return}
  conns.set(c.peer,c);roster.push({id:c.peer,name:nameOf(c.peer,d.name),ch:num(d.ch,0,NCH-1)|0,ok:false,tr:num(d.tr,0,TRAILS.length-1)|0});roomView();return}
 if(conns.get(c.peer)!==c)return;
 if(d.m==='pick'){const q=roster.find(q=>q.id===c.peer);if(q&&!G){q.ch=num(d.ch,0,NCH-1)|0;q.ok=d.ok===true;q.tr=num(d.tr,0,TRAILS.length-1)|0;sync()}return}
 if(!G)return;
 if(d.m==='s'&&d.n===G.n){const p=G.ps.find(p=>p.id===c.peer);if(p&&d.a?.[0])unpack(p,d.a[0],d.k)}
 else if(d.m==='ev'&&d.e&&['box','mic','bass','diss','merch','trip','tackle','swap','swapped','sp','atk','part'].includes(d.e.k)){
  // real play peaks near 4 of these a second; without a limit one player could flood everyone's screen
  const n=performance.now();c.ev=Math.min(20,(c.ev??20)+(n-(c.evAt??n))/200);c.evAt=n;if(c.ev<1)return;c.ev--;
  d.e.by=c.peer;applyEv(d.e);send({m:'ev',e:d.e},c.peer)}}
function dropClient(c){if(conns.get(c.peer)!==c)return;const id=c.peer,who=roster.find(r=>r.id===id);conns.delete(id);roster=roster.filter(r=>r.id!==id);
 if(!G){roomView();return}G.ps=G.ps.filter(p=>p.id!==id);G.fly=G.fly.filter(f=>f.q.id!==id&&f.by.id!==id);send({m:'left',id});if(G.ps.length<2)finish((who?.name||'A player')+' left the match.')}
async function joinRoom(any){const one=$('joinCode').value.trim().toUpperCase(),list=any===true?OPEN:[one];any=any===true;if(!any&&!/^[A-Z2-9]{5}$/.test(one)){sfx('error');return say('Enter the 5-character room code.')}
 busy(true);say(any?'Looking for players...':'Joining...');try{await loadPeer()}catch(e){busy(false);return say(e.message)}
 pub=OPEN.includes(list[0]);const p=peer=new Peer(),wait=[],free=[];let n=list.length;
 const none=t=>{if(peer!==p||role==='client')return;clearTimeout(late);if(!any)return goHome(t);const c=free.sort()[0];closeNet();c?hostRoom(c):goHome('Every room is busy right now. Try again in a minute.')},
  late=setTimeout(()=>none("Couldn't reach that room. Some networks block direct connections."),any?6000:15000),gone=()=>{if(!--n)none('No room with that code.')},
  ask=()=>{if(!up&&(up=wait.shift()||null))up.send({m:'hello',name:cleanName($('name').value),ch:pick,tr:TRAIL})},skip=()=>{up=null;gone();ask()};
 p.once('open',()=>{if(peer===p)for(const code of list){const c=p.connect(PRE+code,{reliable:true,serialization:'json'});c.on('open',()=>{if(peer!==p||role==='client')return c.close();wait.push(c);ask()});
  c.on('data',d=>{if(peer!==p||c!==up||!d||typeof d!=='object')return;if(any&&d.m==='no'&&role!=='client')return skip();if(d.m==='room'&&role!=='client'){clearTimeout(late);busy(false);role='client';me=p.id;$('code').textContent=code;for(const o of wait)o.close();say()}fromHost(d)});
  c.on('close',()=>{if(peer!==p||c!==up)return;if(any&&role!=='client')return skip();clearTimeout(late);goHome('The host closed the room.')})}});
 p.on('error',e=>{if(peer!==p||role==='client')return;if(e.type==='peer-unavailable'){const c=/OPEN\d/.exec(e.message);if(c)free.push(c[0]);return gone()}clearTimeout(late);goHome("Couldn't connect ("+e.type+').')})}
function fromHost(d){
 const L=a=>a.slice(0,4).map(r=>({id:String(r.id),name:nameOf(String(r.id),r.name),ch:num(r.ch,0,NCH-1)|0,ok:r.ok===true,tr:num(r.tr,0,TRAILS.length-1)|0}));
 if(d.m==='no')return goHome(String(d.why).slice(0,80));if(role!=='client')return;
 if((d.m==='room'||d.m==='start'&&!G)&&Array.isArray(d.r)){RULE=num(d.h,0,RULES.length-1)|0;WATCH?WATCH.back=num(d.v,0,MAPS.length-1)|0:pickMap(d.v)}
 if(d.m==='room'&&Array.isArray(d.r)){roster=L(d.r);const q=roster.find(q=>q.id===me);if(G)G=null;else if(q&&!$('room').hidden){q.ch=pick;q.ok=ready}if(q)ready=q.ok;left=num(d.t,0,30);roomView()}
 else if(d.m==='start'&&Array.isArray(d.r))begin(L(d.r));
 else if(!G)return;
 else if(d.m==='s'&&Array.isArray(d.a)){if(d.n===G.n)for(const s of d.a){const p=G.ps.find(p=>p.id===s?.id);if(p&&!p.local)unpack(p,s,d.k)}}
 else if(d.m==='ev')applyEv(d.e);
 else if(d.m==='round')resetRound(d.n|0);
 else if(d.m==='rend'&&Array.isArray(d.sc)){for(const[id,s]of d.sc){const p=G.ps.find(p=>p.id===id);if(p)p.score=num(s,0,9)}roundWon(G.ps.find(p=>p.id===d.w))}
 else if(d.m==='left'){G.ps=G.ps.filter(p=>p.id!==d.id);G.fly=G.fly.filter(f=>f.q.id!==d.id&&f.by.id!==d.id)}
 else if(d.m==='end')finish(outcome())}
// ---------- arcade lobby: move a cursor, lock in, and a countdown starts the race once everyone has ----------
let left=0,ready=false;
const allIn=()=>roster.length>1&&roster.every(q=>q.ok);
function roomView(){if($('room').hidden&&!WATCH)show('room');sync()}
function sync(){lobby();options();if(role==='host'){left=allIn()?Math.min(left||5,5):pub&&roster.length>1?left||25:0; // with strangers, nobody can hold up the start
 send({m:'room',r:roster,t:left,v:WATCH?WATCH.back:MAPI,h:RULE})}const net=role!=='solo',n=roster.length;
 cursors();$('codeBox').hidden=!net;$('invite').hidden=!/^http/.test(location.protocol);$('invite').textContent='Copy invite link';$('start').hidden=role!=='host'||n<2;
 $('lock').textContent=ready?'Change racer':'Lock in';$('lock').classList.toggle('alt',ready);$('lock').hidden=false;
 if(KO===2&&!net)return party();
 $('roomNote').textContent=!net?(ready?'Doors closing...':'Press Enter or tap your racer again to race.'):n<2&&pub?'Nobody is waiting right now, so this room is yours. The next player to press Find a match lands here.':n<2?'You need 2 to 4 players. Send friends the '+($('invite').hidden?'code.':'invite link.'):left&&(!pub||allIn())?'Doors closing...':pub?'Pick your racer and lock in. The race starts when the clock runs out.':ready?'Waiting for the others to lock in.':'Lock in when you are ready. First to win 3 rounds takes the match.'}
function tellPick(){const q=roster.find(q=>q.id===me);if(q){q.ch=pick;q.ok=ready;q.tr=TRAIL}if(role==='client')up?.send({m:'pick',ch:pick,ok:ready,tr:TRAIL});sync()}
function lockIn(on){if(G||on===ready||$('room').hidden)return;ready=on;if(role==='solo')left=on?1.3:0;if(on){sfx('lock');sfx('tag'+pick,undefined,1,.2)}else sfx('unlock');tellPick()}
function launch(){if(WATCH)shutTape(null);left=0;send({m:'start',r:roster,v:MAPI,h:RULE});begin(roster)}
function countdown(d){if(G||$('room').hidden&&!WATCH)return;if(left){const o=Math.ceil(left);left=Math.max(role==='client'?.001:0,left-d);if(Math.ceil(left)<o&&left<5&&role!=='solo')sfx('tick');if(!left)return launch()}
 const n=roster.filter(q=>q.ok).length,b=+lget(bk(),0),s=left?'00:'+String(Math.floor(left)).padStart(2,'0')+':'+String(Math.floor(left%1*100)).padStart(2,'0'):role!=='solo'?n+'/'+roster.length+' READY':KO?'FIRST TO 3':b?'BEST '+b.toFixed(2):'00:00:00';if($('led').textContent!==s)$('led').textContent=s}
function next(at,dx,dy){const a=CARDS[at].b,rows=[...new Set(CARDS.slice(0,PICKS).map(o=>o.b.offsetTop))],y=rows[(rows.indexOf(a.offsetTop)+dy+rows.length)%rows.length],off=i=>Math.abs(CARDS[i].b.offsetLeft-a.offsetLeft);
 return dy?CARDS.map((o,i)=>i).filter(i=>i<PICKS&&CARDS[i].b.offsetTop===y).reduce((m,i)=>off(i)<off(m)?i:m):(at+dx+PICKS)%PICKS}
function nudge(dx,dy){choose(next(pick,dx,dy));CARDS[pick].b.focus();CARDS[pick].b.scrollIntoView({block:'nearest'})}
addEventListener('keydown',e=>{if($('room').hidden||$('menu').hidden||document.querySelector('dialog[open]'))return;if(KO===2&&solo())return partyKey(e);const k={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[e.code];
 if(k){e.preventDefault();nudge(...k)}else if(e.code==='Escape'){if(ready)lockIn(false)}else if((e.code==='Enter'||e.code==='Space')&&document.activeElement===document.body&&!e.repeat){e.preventDefault();lockIn(true)}});
let padWas={};
function padBtns(q,n){const b=i=>q.buttons[i]?.pressed,x=q.axes[0]||0,y=q.axes[1]||0;if(x<-.5||b(14))n.l=1;if(x>.5||b(15))n.r=1;if(y<-.5||b(12))n.u=1;if(y>.5||b(13))n.d=1;if(b(0)||b(9))n.a=1;if(b(1))n.b=1;if(b(9))n.st=1;if(b(8))n.bk=1;if(b(4))n.q=1;if(b(5))n.e=1;return n}
function padNow(){const n={};for(const q of pads())if(q)padBtns(q,n);return n}
function menuPads(){const n=padNow();
 const hit=k=>n[k]&&!padWas[k],open=document.querySelector('dialog[open]');
 if(open){if(hit('b')||hit('a'))open.close()}else if($('room').hidden){if(hit('a')&&!$('versus').disabled)$('versus').click()}
 else if(KO===2&&solo())partyPads();
 else{if(hit('q'))cycle('map');if(hit('e'))cycle(lone()?'trail':'rule');if(hit('l'))nudge(-1,0);if(hit('r'))nudge(1,0);if(hit('u'))nudge(0,-1);if(hit('d'))nudge(0,1);if(hit('a'))lockIn(true);if(hit('b'))ready?lockIn(false):goHome()}padWas=n}
$('invite').onclick=()=>{// inside someone else's page (itch.io) the address is not one a friend can open, and copying may be blocked
 const u=(window!==top?'https://richoffyarts.github.io/last-train/':location.href.split('#')[0])+'#'+$('code').textContent,done=()=>{$('invite').textContent='Link copied';sfx('copy')};
 (navigator.clipboard?.writeText(u)||Promise.reject()).then(done).catch(()=>{const t=document.createElement('textarea');t.value=u;document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();ok?done():prompt('Copy this link',u)})};
$('start').onclick=()=>{if(roster.length>1)launch()};
// ---------- input: keyboard, controller and touch feed the same actions ----------
const KEY={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'jump',ArrowUp:'jump',KeyW:'jump',ArrowDown:'down',KeyS:'down',KeyX:'hook',KeyJ:'hook',KeyC:'item',KeyK:'item',KeyV:'boost',KeyL:'boost',KeyZ:'sp',KeyI:'sp'};
const kb={},tp={},gp={},tap={};let prev={},tickN=0;
// Some embedded pages forbid controllers and throw. Ask once, then carry on without them.
let pads=()=>{try{return navigator.getGamepads?.()||[]}catch{pads=()=>[];return[]}};
const ACT=['l','r','down','jump','hook','item','boost','sp'];
function padIn(g,o){const b=i=>g.buttons[i]?.pressed,x=g.axes[0]||0,y=g.axes[1]||0;
 if(x<-.35||b(14))o.l=1;if(x>.35||b(15))o.r=1;if(y>.55||b(13))o.down=1;if(b(0))o.jump=1;if(b(2)||b(5))o.hook=1;if(b(1))o.item=1;if(b(7)||b(6))o.boost=1;if(b(3)||b(4))o.sp=1;return o}
// what is held down now becomes one-off presses. q is what was held a moment ago
function feed(o,now,q){o.l=now.l;o.r=now.r;o.down=now.down;o.hold=now.jump;o.hook=now.hook;o.boost=now.boost;
 if(now.jump&&!q.jump)o.jump=.17;if(now.hook&&!q.hook)o.cast=1;if(now.item&&!q.item)o.use=1;if(now.sp&&!q.sp)o.sp=1;
 // two quick taps left or right make a flash step that way. Less than 5 ticks apart is a stick trembling, not a tap
 for(const[a,d]of[['l',-1],['r',1]])if(now[a]&&!q[a]){const n=tickN-(q.tapN??-99);if(q.tapD===d&&n>4&&n<19){o.dash=d;q.tapN=-99}else q.tapN=tickN;q.tapD=d}for(const a of ACT)q[a]=now[a]}
function readInput(){tickN+=1/slowmo(); // fingers do not slow down with the race
 if(KO===2&&solo())return partyInput();for(const k in gp)delete gp[k];for(const g of pads())if(g)padIn(g,gp);
 const now={};for(const a of ACT){now[a]=Object.entries(KEY).some(([k,v])=>v===a&&kb[k])||tp[a]||gp[a]||tap[a]?1:0;delete tap[a]}feed(inp,now,prev)}
addEventListener('keydown',e=>{if(e.code==='KeyM'&&(e.target.tagName!=='INPUT'||e.target.type==='range'))setMute(!muted);const two=KO===2&&solo();if($('race').hidden||held()||!(two?KEY2:KEY)[e.code]||e.ctrlKey||e.metaKey)return;e.preventDefault();$('race').classList.remove('touch');if(!e.repeat){kb[e.code]=1;tap[two?e.code:KEY[e.code]]=1}});
addEventListener('keyup',e=>{delete kb[e.code]});addEventListener('blur',()=>{for(const k in kb)delete kb[k];for(const k in tp)delete tp[k]});
if(matchMedia('(pointer:coarse)').matches)$('race').classList.add('touch');
addEventListener('touchstart',()=>$('race').classList.add('touch'),{passive:true});
for(const b of document.querySelectorAll('.tb')){const a=b.dataset.a;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);tp[a]=1;tap[a]=1};b.onpointerup=b.onpointercancel=()=>delete tp[a]}
{let sx=0,sy=0,id=null;const s=$('stick'),k=$('knob'),off=()=>{id=null;delete tp.l;delete tp.r;delete tp.down;k.style.transform=''};
 s.onpointerdown=e=>{e.preventDefault();id=e.pointerId;s.setPointerCapture(id);sx=e.clientX;sy=e.clientY};
 s.onpointermove=e=>{if(e.pointerId!==id)return;const x=e.clientX-sx,y=e.clientY-sy;x<-14?tp.l=1:delete tp.l;x>14?tp.r=1:delete tp.r;y>30?tp.down=1:delete tp.down;k.style.transform='translate('+num(x,-44,44)+'px,'+num(y,-44,44)+'px)'};
 s.onpointerup=s.onpointercancel=off}
addEventListener('contextmenu',e=>{if(!$('race').hidden)e.preventDefault()});
