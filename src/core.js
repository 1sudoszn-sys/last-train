// itch.io and anywhere else that is not our own page gets the demo: one track, the first 8 racers and no online play
const DEMO=/[?&]demo\b/.test(location.search)||!/^$|^localhost$|^127\.|github\.io$|claude/.test(location.hostname);
const bk=()=>'lt-best3'+(MAPI||'');// each track keeps its own best lap
const LINE=CH.map(k=>k.tag);
const num=(v,a,b)=>Math.min(b,Math.max(a,Number.isFinite(v)?v:a));
const toward=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d);
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,14)||'Player',NCH=CH.length,PICKS=DEMO?8:NCH;
const lget=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}},lset=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const say=t=>{$('msg').textContent=t||'Stay on screen. Last one left wins the round.';$('msg').hidden=!t;$('toast').textContent=t||'';$('toast').hidden=!t;$('netMsg').textContent=t||''};
let homeT=0;
const show=id=>{clearTimeout(homeT);if(id!=='home')for(const d of document.querySelectorAll('dialog.page[open]'))d.close();
 // the room stays behind for a blink while the screen you picked grows over it
 const gone2=()=>{$('home').hidden=id!=='home'};id==='room'&&!$('home').hidden&&READY?homeT=setTimeout(gone2,280):gone2();$('room').hidden=id!=='room';$('menu').hidden=!id;$('race').hidden=!!id;if(id==='home'&&READY){cabText();placeCabs()}seeTape()};
// ---------- your own music ----------
const song=new Audio();let list=[],si=0,songUrl='';
function playSong(i,tries=0){if(!list.length)return;si=i%list.length;URL.revokeObjectURL(songUrl);songUrl=URL.createObjectURL(list[si]);song.src=songUrl;song.volume=+$('vol').value;song.muted=noSound();
 $('track').textContent='Playing '+(si+1)+' of '+list.length+': '+list[si].name;
 song.play().catch(e=>{if(e.name==='NotSupportedError'){if(tries+1<list.length)playSong(si+1,tries+1);else $('track').textContent="This browser can't play those files. MP3 works everywhere."}})}
song.onended=()=>playSong(si+1);
$('pickSongs').onclick=()=>$('songs').click();$('nextSong').onclick=()=>playSong(si+1);
$('songs').onchange=e=>{const f=[...e.target.files];if(!f.length)return;list=f;$('nextSong').hidden=list.length<2;$('ownBeat').hidden=false;playSong(0)};
// ---------- the map in play. Every map is a loop of roads (see carve.js) ----------
const R=(x,y,w,h,k,e)=>({x,y,w,h,k,e});
const S=[],ONE=[],SL=[],STRIP=[],BOX=[],GOO=[],PATH=[],SEG=[],SPOTS=[],PART=[],CART=[];let LOOP=0,MW=0,MH=0,TR,RAIL,START,MAP,SW=null,MAPI=0;
function useMap(m){const put=(a,b)=>{a.length=0;a.push(...b)},P=(m.parts||[]).map(([k,x,y,w,h,q,act,sw],i)=>({k,i,x,y,w,h,q,act,sw,s:/pad|vine/.test(k)?0:R(x,y,w,k==='grate'?0:h,k),...(k==='crack'&&{mat:q})})),of=(...k)=>P.filter(d=>k.includes(d.k)).map(d=>d.s);MAP={signs:[],murals:[],arrows:[],...m};put(CART,m.cart||[]);MW=m.w;MH=m.h;TR=m.train;put(CHUTES,[m.chute||[]].flat().map(chute));CHUTE=CHUTES[0]||null;RAIL=m.rail;START=m.start;
 put(S,[...m.solid.map(s=>R(...s)),...m.grip.map(([x,y,w])=>R(x,y,w,24,'grip')),...of('door','turn','crack','hatch')]);for(const d of P)if(d.mat)Object.assign(d.s,{k:d.mat,crack:d});
 // long decks come in pieces, so a hit takes out a piece and not the whole deck. The bridge the train runs on is part of the ground
 put(ONE,[...m.one.flatMap(([x,y,w,k])=>{const n=m.loose&&k&&y!==m.train?.bed?Math.round(w/300)||1:1;return Array.from({length:n},(_,i)=>R(x+w*i/n,y,w/n,0,k))}),...of('grate')]);
 // everything that stands on the ground can be smashed by a charged attack. The ground itself never changes
 if(m.loose)for(const s of[...S,...ONE]){const mat=S.includes(s)?/^(gate|car|low|roof)$/.test(s.k)&&!s.crack&&s.k:s.k?s.y!==m.train?.bed&&'deck':'plank';if(mat){s.loose=1;P.push({k:'loose',i:P.length,x:s.x,y:s.y,w:s.w,h:s.h||20,mat,s})}}
 put(PART,P);put(SL,m.slope);put(STRIP,m.strip.map(s=>R(...s)));put(GOO,m.goo||[]);put(BOX,m.box);for(const b of BOX)b.in=P.find(d=>d.mat==='cont'&&!d.act&&b[0]>d.x&&b[0]<d.x+d.w&&b[1]>d.y&&b[1]<d.y+d.h);put(PATH,m.path);put(SPOTS,m.spots);
 SEG.length=0;LOOP=0;for(let i=0;i<PATH.length-1;i++){const[a,b]=PATH[i],[c,d]=PATH[i+1],l=Math.hypot(c-a,d-b);SEG.push({a,b,ux:(c-a)/l,uy:(d-b)/l,l,at:LOOP});LOOP+=l}
 // where a tube puts you, as a way round the loop: the start of the road after the shaft it climbs
 for(const T of CHUTES){const[x,y]=T.pts.at(-1),i=SEG.findIndex(s=>s.uy<-.9&&Math.abs(s.a-T.x)<900&&s.b>T.y&&s.b-T.y<1100),n=SEG[(i+1)%SEG.length];T.up=SEG[i].at;T.to=n.at+Math.abs(x-n.a)}
 for(const s of STRIP){let b=1e9;for(const q of SEG)if(Math.abs(q.ux)>.5&&s.x+s.w/2>Math.min(q.a,q.a+q.ux*q.l)-200&&s.x+s.w/2<Math.max(q.a,q.a+q.ux*q.l)+200){const d=Math.abs(q.b+60+(s.x+s.w/2-q.a)*q.uy/q.ux-s.y);if(d<b){b=d;s.d=q.ux>0?1:-1}}}
 // the track switch: 1 on the way to the first of its two shafts, 2 on the way to the second
 SW=null;if(m.sw){const[a,b]=SEG.filter(s=>s.a===m.sw[0]&&s.b===m.sw[1]);SW=[a.at+1300,b.at+2500]}}
useMap(LASTSTOP);
// height counts half, so going high over a dip in the road still counts as going forward
function track(p){const m=((p.prog%LOOP)+LOOP)%LOOP;let best=1e9,dl=0,near=1e9,back=0;
 for(const s of SEG){const t=num((p.x-s.a)*s.ux+(p.y-60-s.b)*s.uy,0,s.l),d=Math.hypot(s.a+s.ux*t-p.x,(s.b+s.uy*t-p.y+60)/2);let e=s.at+t-m;e-=Math.round(e/LOOP)*LOOP;if(Math.abs(e)<900){if(d<best){best=d;dl=e}}else if(d<near){near=d;back=e}}
 // through a secret road, or out of a swap: far from where you were on the loop and close to another part of it, so that is where you are now
 if(p.ground&&best>700&&near<best*.6)p.prog+=back;else if(best<1e9)p.prog+=dl}
// a mixtape inside a container nobody has opened yet
const shutIn=i=>!!BOX[i].in&&!G.brk?.[BOX[i].in.i];
const hitS=(l,t,r,b)=>S.find(s=>!s.off&&r>s.x&&l<s.x+s.w&&b>s.y&&t<s.y+s.h);
const slopeY=(s,x)=>s[1]+(s[3]-s[1])*(x-s[0])/(s[2]-s[0]);
const TV=760,TPER=17;
function floorAt(x,y){let r=MH;for(const l of[S,ONE])for(const s of l)if(!s.off&&x>=s.x&&x<=s.x+s.w&&s.y>=y-4&&s.y<r)r=s.y;for(const s of SL)if(x>=s[0]&&x<=s[2]){const q=slopeY(s,x);if(q>=y-14&&q<r)r=q}return r}
// ---------- player movement ----------
// Attacks borrowed from anime and games. c: wind-up, k: how long before firing the aim stops following (the time to get away), h: how hard a shot in flight turns toward its target, d: how long it lasts, r: half its thickness, len: beam reach, v: flying speed, s: stun, big: sliding won't dodge it
const MOVES={
 cero:{n:'Cero',from:'Bleach',c:.45,k:.1,d:.4,len:1900,r:24,s:.35,col:'#ff2844',core:'#2a0410',info:'A quick red beam that locks on to the closest racer. They can slide under it.'},
 kame:{n:'Kamehameha',from:'Dragon Ball',c:.75,k:.46,d:.5,a:.24,len:2400,r:62,big:1,s:.4,col:'#35b8ff',core:'#fff',info:'Locks on to the closest racer, charges, then fires a huge blue wave. Too big to slide under, so they have to jump.'},
 push:{n:'Almighty Push',from:'Naruto',col:'#b06bff',info:'Half a second to charge, then everyone inside the ring is thrown away and anything flying at you is gone. They can flash step through it, and boosting halves it.'},
 gum:{n:'Gum-Gum Grab',from:'One Piece',col:'#ff8a3c',info:'Your arm stretches to the next racer ahead and drags them back to you. They can slide under it.'},
 purple:{n:'Hollow Purple',from:'Jujutsu Kaisen',c:.7,k:.4,d:2.6,v:2100,r:86,thru:1,big:1,s:.45,col:'#a24bff',core:'#fff',info:'A giant orb that locks on to the closest racer and goes through walls. Nothing blocks it, so they have to jump clear.'},
 stop:{n:'Time Stop',from:"JoJo's Bizarre Adventure",d:.7,col:'#ffd42e',info:'Four ticks of a clock, then everyone else freezes while you keep running. They can flash step on the last tick, or hit you first.'},
 hado:{n:'Hadouken',from:'Street Fighter',c:.4,k:0,h:1.5,d:1.6,v:2300,r:30,s:.35,col:'#4f8dff',core:'#fff',info:'A fast fireball that chases the closest racer. They can slide under it, and walls stop it.'},
 shinra:{n:'Shinra Kick',from:'Fire Force',c:.3,d:.55,rush:2300,reach:34,r:46,s:.4,hit:'Kicked!',col:'#ff6a1f',core:'#fff0a0',info:'Fire shoots out of your feet and you fly forward, kicking everyone in the way. Hold up or down to aim it. They can slide under it.'},
 titan:{n:'Titan Punch',from:'Attack on Titan',c:.6,d:.45,rush:2050,reach:140,r:92,big:1,thru:1,s:.5,hit:'Flattened!',col:'#ffd42e',core:'#fff',info:'Lightning strikes, your arm grows huge, and the punch flings you forward through anybody in the way. Hold up or down to aim it. They have to jump over it.'},
 star:{n:'Super Star',from:'Super Mario',d:2.6,col:'#ff5a4f',info:'Nothing can hurt you, you run past max speed, and anyone you touch goes flying. Merch boxes still slow you down. You blink just before it ends.'}};
const ITEMS={...Object.fromEntries(Object.entries(MOVES).map(([k,m])=>[k,m.n])),mic:'Mic Drop',bass:'808 Blast',diss:'Diss Track',merch:'Merch Drop',swap:'Beat Switch'},ITEM_WAIT=4,any=a=>a[Math.random()*a.length|0];
let me='h',role='solo',G=null,roster=[],pick=num(+lget('lt-pick',0),0,PICKS-1)|0;
const ctl=()=>({l:0,r:0,up:0,jump:0,hold:0,down:0,hook:0,cast:0,boost:0,use:0,uh:0,dash:0,sp:0});
const inp=ctl();
function moveX(p,dx){if(!dx)return;const nx=p.x+dx,s=hitS(nx-14,p.y-p.h+2,nx+14,p.y-1);
 if(!s){p.x=nx;return}
 if((p.ground||p.coy>0)&&p.y-s.y<=14+Math.abs(p.grade)*26&&!hitS(nx-14,s.y-p.h+1,nx+14,s.y-1)){p.y=s.y;p.x=nx;return}
 p.x=dx>0?Math.max(Math.min(p.x,nx),s.x-14.01):Math.min(Math.max(p.x,nx),s.x+s.w+14.01);p.hitV=p.vx;p.vx=0}
// a hill is solid all the way down: whoever gets pushed into one, from any side, comes out on top of it
const hill=(x,y)=>SL.find(s=>!s[4]&&x>=s[0]&&x<=s[2]&&y>slopeY(s,x)&&y<Math.max(s[1],s[3])+8);
function moveY(p,dy,t){const ny=p.y+dy,was=p.ground;
 if(dy<0){const s=hitS(p.x-13,ny-p.h,p.x+13,ny-1);if(s&&s.y+s.h<=p.y){p.y=Math.min(p.y,Math.max(ny,s.y+s.h+p.h));if(p.vy<0)p.vy=0}else p.y=ny;
  p.ground=false;p.onT=false;p.ct=null;const h=hill(p.x,p.y);if(h){p.y=slopeY(h,p.x);p.vy=0;p.ground=true;p.grade=(h[3]-h[1])/(h[2]-h[0])}return}
 let y=1e9,g=0,on=false,ct=null;
 for(const s of S)if(!s.off&&p.x+13>s.x&&p.x-13<s.x+s.w&&s.y>=p.y-1&&s.y<=ny+.01&&s.y<y)y=s.y;
 for(const s of ONE)if(!s.off&&p.x+13>s.x&&p.x-13<s.x+s.w&&s.y>=p.y-1&&s.y<=ny+.01&&s.y<y)y=s.y;
 for(const s of SL)if(p.x>=s[0]&&p.x<=s[2]){const q=slopeY(s,p.x);if((q>=p.y-14||!s[4]&&p.y<Math.max(s[1],s[3])+8)&&q<=ny+(was?14:.01)&&q<y){y=q;g=(s[3]-s[1])/(s[2]-s[0])}}
 for(const c of CART){const x=cartX(c,t),Y=cartY(c,t);if(p.x+13>x&&p.x-13<x+c.w&&Y>=p.y-14&&Y<=ny+.01&&Y<y){y=Y;g=0;ct=c}}
 const tr=train(t);if(tr&&p.x>tr.a&&p.x<tr.on&&tr.o.top>=p.y-14&&tr.o.top<=ny+.01&&tr.o.top<y){y=tr.o.top;on=true;g=0;ct=null}
 p.ct=y<1e9?ct:null;
 if(y<1e9){if(!was&&g&&p.vy>200&&!p.stun&&!p.dummy&&(p.want||0)*g>=0){const v=Math.min(2300,p.vy),slam=(p.dive||p.comet)&&v>600;p.face=Math.sign(g);p.vx+=p.face*v*(slam?.95:.65);p.mo=Math.min(1,p.mo+v/(slam?1000:3500));
  // a fast fall is worth far more: past the usual top speed, and it takes a while to wear off
  if(slam){p.zoom=.8+v/1500;p.meter=Math.min(1,p.meter+.25);p.dash=p.fd=p.dv=0;trick(p,'Slope slam');sfx('slope',p);G.fx.push({x:p.x,y:p.y-30,vx:p.face*300,vy:0,gr:0,r:170,t:0,d:.4,kind:'wave',col:'#bff0ff'});burst(p.x,p.y-6,16,'#bff0ff',620);if(p.id===me)G.shake=Math.max(G.shake,.4)}else if(v>380)trick(p,'Slope launch')}if(!was&&p.dive&&!g&&p.vy>(p.drop?1950:1240))p.hero=1;p.y=y;p.vy=0;p.ground=true;p.grade=g;p.onT=on}else{p.y=ny;p.ground=false;p.grade=0;p.onT=false;if(was)p.coy=.12}}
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
 ['Mute',15,'A ring that takes away boost and power-ups for a moment. They can flash step through it.'],['Cloud Nine',12,'Ride a cloud. A long, fast glide.'],['Bat Flight',14,'Turn into a swarm of bats and fly for a moment. Hold jump to climb, down to dive. Nothing can hit you.'],['Headphones In',14,'Block out the world. For a few seconds rings, stuns and slows do nothing to you.'],
 ['Zero to Max',11,'Hit max speed instantly, even from a standstill.'],['Fire Trail',13,'Leave flames behind you. Anyone who runs through them trips.'],['Lightning',13,'A bolt strikes the next racer ahead. They can slide to dodge it.'],['Third Eye',14,'A ring that hypnotizes. Left becomes right. They can flash step through it.'],
 ['Quake',12,'Slam the floor. Everyone standing on it near you gets thrown up. Jumping saves them.'],['Rock-et Science',13,'Fire a slow rocket with a face. It turns to follow the closest racer. They can flash step through it.'],['Undercover Slide',12,'A long slide past max speed, under everything, that trips people.'],['Shooting Stars',8,'Throw three stars at the closest racer. You boost for free while they fly. They can slide under them.'],
 ['Snake Bite',8,'A snake races along the floor and trips everyone in its way. You boost for free while it hunts. They can jump over it.'],['Pounce',12,'Leap at the next racer ahead and knock them over. Your shadow shows where, so they can slide out from under it.'],['Slow Motion',14,'A ring that puts everyone else in slow motion. They can flash step through it.'],['Halo',13,'A halo that takes the next hit for you.'],
 ['Go-Kart',14,'Drive a kart faster than max speed and bump people out of the way. It can not climb ropes, and merch boxes spin it out.'],['Wild Card',12,'Does the special move of someone else, picked at random.'],['Gorilla Ride',15,'A giant gorilla bursts out of a comic book and carries you. It smashes cracked walls, boxes and anyone in the way.']];
// moves that last a while, counted down on every screen
const TIMERS=['rush','zoom','slip','mosh','ghost','cloud','mute','star','wearT','fire','flip','hype','under','pnc','halo','kart','gh','clog','bats','ears','ape'],
 STARM={v:1900,r:22,c:.3,k:.1,d:1.5,s:.5,col:'#ffd42e',core:'#fff',look:'star',hit:'Star struck!'},SNAKE={v:2000,r:22,c:.3,d:1.9,s:.5,big:1,col:'#f3e08a',core:'#fff',look:'snake',hit:'Bitten!'},
 ROCKET={v:1120,r:30,c:.45,k:.1,d:3.2,s:.5,big:1,turn:2.6,col:'#ff5a4f',core:'#fff',look:'rocket',hit:'Boom!'};
// on wheels or on a gorilla
const rides=p=>p.kart>0||p.ape>0;
// a pounce goes over anyone who slides
const beneath=(p,q)=>p.pnc>0&&!(p.mosh>0||p.star>0||rides(p))&&(q.slide||q.dive);
// while true, nothing can hit this racer
// nobody can aim at someone invisible or inside the tube
const gone=q=>q.ghost>0||q.tu>0||!!q.gt;
// how fast someone looks: in the tube that is flat out, whichever way it bends
const pace=p=>p.tu?MAXV:Math.abs(p.vx);
const bump=p=>p.mosh>0||p.star>0||p.pnc>0||rides(p),safe=p=>p.bats>0||p.tu>0||!!p.gt||p.dash>0||p.rush>0||p.mosh>0||p.ghost>0||p.star>0;
function special(p){let c=p.ch;p.spc=SPECIAL[c][1];if(c===21){c=Math.random()*(NCH-1)|0;if(c===21)c=22}
 const e={k:'sp',by:p.id,x:p.x,y:p.y,f:p.face,c},ahead=()=>alive().filter(q=>q!==p&&!ally(p,q)&&!gone(q)&&q.prog>p.prog).sort((a,b)=>a.prog-b.prog)[0];trick(p,SPECIAL[c][0]);
 if(c===1){p.rope=p.hk=null;p.vy=-1180;p.vx=num(p.vx+p.face*300,-HARD,HARD);p.ground=p.onT=p.slide=p.hop=false;p.air=1}
 if(c===2){let x=p.x;for(let d=40;d<=660;d+=20){const q=p.x+p.face*d;if(q<220||q>MW-320)break;if(!hitS(q-14,p.y-59,q+14,p.y-1))x=q}p.rope=p.hk=null;p.x=p.nx=x;p.ground=p.ground&&floorAt(x,p.y-15)<=p.y+2;p.vx=p.face*Math.max(700,Math.abs(p.vx));e.x2=x}
 if(c===8){p.mo=1;p.vx=p.face*Math.max(MAXV,Math.abs(p.vx))}
 if(c===10)e.to=(ahead()||alive().filter(q=>q!==p&&!ally(p,q)&&!gone(q)).sort((a,b)=>b.prog-a.prog)[0])?.id;
 if(c===13||c===15||c===16){const q=lockOn(p,c===16?'':'hado');if(q&&Math.abs(q.x-p.x)<1800&&(c!==16||Math.abs(q.y-p.y)<160)){e.to=q.id;if(Math.abs(q.x-p.x)>20)e.f=Math.sign(q.x-p.x)}}
 if(c===17){const q=ahead(),near=q&&Math.abs(q.x-p.x)<1300&&Math.abs(q.y-p.y)<700,T=.55;p.rope=p.hk=null;if(near){p.vx=num((q.x+q.vx*T-p.x)/T,-HARD,HARD);p.vy=num((q.y-p.y)/T-GRAV/2*T,-1300,300);p.face=Math.sign(p.vx)||p.face}else{p.vx=p.face*Math.max(1300,Math.abs(p.vx));p.vy=-620}p.ground=p.onT=p.slide=p.hop=false;p.air=1}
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
 if(c===5){by.cloud=2.4;puff2(x,y,10);if(by.local){by.rope=by.hk=null;by.vy=Math.min(by.vy,-560);by.ground=by.onT=by.slide=by.hop=false}}
 if(c===6){by.bats=2.5;puff2(x,y-30,12);if(by.local){by.rope=by.hk=null;by.vy=-520;by.ground=by.onT=by.slide=by.hop=false;by.air=1}}
 if(c===7){by.ears=5;by.flip=by.slo=by.clog=0;wave(150,'#fff')}
 if(c===8){wave(260,CH[by.ch].tag);burst(x,y-40,16,'#fff',620)}
 if(c===9){by.fire=2.4;by.fd=0}
 if(c===10){const q=G.ps.find(q=>q.id===e.to);if(q&&q!==by&&!q.out){G.fly.push({q,by,d:.65,t:.65,hit:0,bolt:1,x,y:y-60});if(q.id===me)banner('Lightning from '+by.name,.9)}}
 if(c===11){pulse('eye',by,x,y)}
 if(c===12){pulse('quake',by,x,y)}
 if(c===13){G.atk.push({a:'rocket',m:ROCKET,by,q:G.ps.find(q=>q.id===e.to&&q!==by)||null,f,t:0,x,y:y-42,ang:0,len:0,hit:new Set});if(e.to===me){banner('Rocket from '+by.name,1);sfx('warn')}}
 if(c===14){by.under=1.3}
 if(c===15){for(const a0 of by.ground?[-.44,-.22,0]:[-.26,0,.26])G.atk.push({a:'stars',m:STARM,by,q:G.ps.find(q=>q.id===e.to&&q!==by)||null,f,t:0,x,y:y-42,ang:0,a0,len:0,hit:new Set})}
 if(c===16){G.atk.push({a:'snake',m:SNAKE,by,q:null,f,t:0,x,y:y-18,ang:0,a0:0,len:0,hit:new Set,p:[]})}
 if(c===15||c===16)by.hype=1.5;
 if(c===17){by.pnc=1;puff2(x,y,10)}
 if(c===18){pulse('slow',by,x,y)}
 if(c===19){by.halo=9}
 if(c===20){by.kart=2.8;puff2(x,y,12);if(by.local){by.rope=by.hk=null;by.mo=1}}
 if(c===22){by.ape=3;puff2(x,y,14);G.fx.push({x,y:y-60,vx:0,vy:0,gr:0,r:0,t:0,d:.75,kind:'page',f});G.shake=Math.max(G.shake,.5);if(by.local){by.rope=by.hk=null;by.mo=1}}}
// A hit sends you tumbling, then pays you back once you are up (see step). own: trains and the live rail pay nothing.
// what hurt a racer last, who did it and when
const hurt=(p,k,by)=>{p.last={k,by,t:G.time};
 // a hit of yours lands harder: the race stops for a blink, and the view leans in. Online nobody can be stopped, so it only leans
 if(k&&[p,by].some(q=>q&&(q.id===me||q.inp))){G.kick=1;if(solo()&&KO&&!calm)G.hz=.06}};
// someone with headphones in does not notice
const deaf=p=>{pop("Can't hear you",p.x,p.y-90,'#fff',62);sfx('block',p)};
function knock(p,vx,vy,s,own,why,by){if(p.inv>0||p.out||safe(p)||ally(p,by))return;if(solo()&&PR.safe&&!p.bot){trick(p,'Blocked!');return}if(p.halo>0){p.halo=0;p.inv=.9;trick(p,'Blocked!');fire({k:'sp',by:p.id,off:1});return}if(p.ears>0&&!own){p.inv=.5;p.vx*=.8;return deaf(p)}hurt(p,why,by);p.ape=p.kart=p.pnc=p.under=p.hype=0;if(p.rope)loose(p,p.rope.x,p.rope.y);p.rope=null;p.cloud=0;p.frz=0;p.mo*=.85;p.vx=vx*p.vx<0?vx*.8:vx+p.vx*.3;p.vy=vy;if(vy<0){p.ground=false;p.onT=false}p.stun=s=s*1.35+.08;p.inv=s+1.1;p.mad=!own}
const trick=(p,s)=>{if((p.id===me||p.inp)&&G.time>p.trk){p.trk=G.time+.7;pop(s,p.x,p.y-190,'#25c9e8',54,p);TRICK.n=G.time-TRICK.t<2.6&&G.time>TRICK.t?TRICK.n+1:0;TRICK.t=G.time;if(s!=='Blocked!')style(p,10*Math.min(6,TRICK.n+1));sfx(s==='Blocked!'?'block':'trick',p);if(/launch|Slope|Recoil|Slingshot/.test(s))sfx('launch',p)}};
const wallAt=(p,d)=>{const l=d>0?p.x+14:p.x-17,s=hitS(l,p.y-46,l+3,p.y-3);return s&&s.k!=='grip'?s:null};
const onStrip=p=>STRIP.some(s=>p.x>s.x&&p.x<s.x+s.w&&Math.abs(p.y-s.y)<2);
function charge(p,c,dt,early){
 if(c.down&&c.boost&&!(c.r-c.l)&&p.ground&&!p.stun&&Math.abs(p.vx)<90&&(p.meter>0||p.chg>=1)){const q=Math.min(1-p.chg,dt/.7);p.vx=0;p.chg+=q;p.meter=Math.max(0,p.meter-q*.35);return}
 if(early)p.meter=Math.min(1,p.meter+p.chg*.35);else if(p.chg>.25){p.vx=p.face*(420+p.chg*780);p.ride=.5;p.mo=Math.max(p.mo,p.chg*.6);trick(p,'Record spin')}p.chg=0}
// Keep moving and your top speed climbs from RUN to MAXV. Stopping, turning back or getting hit costs some of it.
// Racers who are behind build it faster, so one hit does not end the round.
const RUN=640,MAXV=1200,HARD=1450,GRAV=2150;
// and up to this much quicker overall
const GLIDE=460,CATCH=.12,SLIP=.3,ZOOM=300;
// The race clock runs this much faster than a real one. Jumps, hooks and ramps keep their shape, everything just happens sooner.
const SPD=1.3;
// Going up you float into the top of a jump. Coming down you really drop: half as heavy again, and three quarters faster than you ever run
// charging a kick or a punch in the air: you hang there, so holding down aims instead of dropping you
const hangs=p=>p.cast===1&&!!MOVES[p.castK]?.rush&&!(p.stun>0);
const weigh=p=>hangs(p)?[GRAV*.4,150]:p.drop?[9000,2600]:p.dive?[4400,2000]:p.wr?[900,1700]:p.cloud?[500,1700]:p.rope||p.pnc>0||p.stun>0?[GRAV,1400]:[p.vy>0?GRAV*1.55:GRAV,1700];
// a flash step goes one of 8 ways, packed in one number: 1 right, -1 left, -3 up, 3 down, and sums of those. 9 is no way in particular
const way=c=>{const y=c===9?0:Math.round(c/3);return c===9?[0,0]:[c-y*3,y]};
function step(p,c,dt){
 if(p.frz>0){p.frz-=dt;return}
 const t=G.time;gates(p);for(const k of['stun','inv','lock','cd','coy','miss','wallT','tk','turn','down','crawl','dash','ride','wr','spc',...TIMERS])p[k]=Math.max(0,p[k]-dt);c.jump=Math.max(0,c.jump-dt);if(p.rush>0)c.jump=c.cast=c.dash=c.sp=0;
 if(p.mad&&!p.stun){p.mad=0;p.meter=Math.min(1,p.meter+.4);p.spc=Math.max(0,p.spc-3);burst(p.x,p.y-40,12,CH[p.ch].tag,420);trick(p,'Payback!')}
 // whoever is well behind runs in the slipstream: boost comes back by itself
 if(!lone()&&!p.boosting&&alive().reduce((a,q)=>Math.max(a,q.prog),0)-p.prog>500)p.meter=Math.min(1,p.meter+SLIP*dt);
 const can=!p.stun&&G.phase!=='won',free=()=>!hitS(p.x-13,p.y-58,p.x+13,p.y-1);let mv=can&&!p.lock?(c.r-c.l)*(p.flip?-1:1):0;if(p.hype)p.meter=1;
 if(mv&&!p.rope){if(mv!==p.face&&!p.ground)p.turn=.35;p.face=mv}
 if(can)charge(p,c,dt);else p.chg=0;
 // in a tight spot you stay low, also in the air. Bats fit anywhere
 if(p.bats)p.slide=false;else if(can&&(c.down||p.ride||p.under)&&p.ground||p.rush>0&&p.castK==='shinra')p.slide=true;else if(free())p.slide=false;else if(p.ground||p.h===30)p.slide=true;p.h=p.slide||p.bats?30:58;p.dive=!!(can&&c.down&&!p.ground&&!p.rope&&!p.bats&&!hangs(p));p.drop=p.dive&&(!p.dn||p.drop);if(p.drop&&!p.dn)p.vy=Math.max(p.vy,700);p.dn=c.down;if(p.ground){p.air=1;p.sw=p.comet=0;if(p.slide&&p.grade*p.vx>0)p.down=.12}
 p.boosting=!!(can&&c.boost&&p.meter>0&&mv&&!p.mute);if(p.boosting)p.meter=Math.max(0,p.meter-.5*dt);
 if(c.dash){let[x,y]=way(c.dash);const still=c.dash===9;x*=p.flip?-1:1;if(y>0&&p.ground)y=0;if(!x&&!y&&!still)x=p.face;c.dash=0;if(can&&!p.dash&&!p.chg&&!p.mute&&(p.meter>=.3||due(p))){p.paid=Math.min(.3,p.meter);p.meter-=p.paid;if(!still)p.rope=null;p.dash=still?.3:.14;p.gh=.45;p.fd=still?9:x+y*3;if(x)p.face=x;p.dd=p.face;p.dv=x?Math.max(p.vx*x,740):still?p.vx:0;p.comet=y>0?1:0;if(!still)p.hop=false;trick(p,still?'Dodge':y<0?x?'Flash flip':'Rising flip':y>0?x?'Comet kick':'Drill drop':'Flash step')}}
 if(c.sp){c.sp=0;if(can&&!p.spc&&!p.mute)special(p);else if(p.id===me)sfx('nope')}
 // slime drags you down; a glide keeps you quick
 const drag=!p.ears&&((p.ground&&!p.onT&&GOO.some(z=>p.x>z[0]&&p.x<z[0]+z[2]&&Math.abs(p.y-z[1])<3))||p.clog>0);if(wet(p)&&Math.abs(p.vx)>720)p.vx=toward(p.vx,Math.sign(p.vx)*720,3000*dt);if(drag&&Math.abs(p.vx)>300)p.vx=toward(p.vx,Math.sign(p.vx)*300,3600*dt);
 if(p.cloud){if(p.ground&&p.cloud<2.2)p.cloud=0;else if(!p.rope){p.vx=toward(p.vx,(mv||p.face)*Math.max(820,RUN+(MAXV-RUN)*p.mo),2400*dt)}}
 if(p.bats){p.vx=toward(p.vx,(mv||p.face)*1080,3200*dt);c.jump=0}
 const v=Math.abs(p.vx),same=mv&&Math.sign(p.vx)===mv;
 // every slope is slippery: unless you push uphill you slide down it, faster and faster, and that builds momentum. It lasts a moment on the flat after
 const down=p.ground&&!p.onT&&!drag&&!p.dummy?Math.sign(p.grade):0,slip=down&&mv!==-down;p.want=mv;
 if(slip){p.slip=.5;if(p.vx*down>60){if(can&&!mv)p.face=down;p.mo=Math.min(1,p.mo+Math.abs(p.grade)*.7*dt)}}
 // how far behind the first racer: 0 to 2. It helps you back up to speed
 const late=num((alive().reduce((a,q)=>q.dummy?a:Math.max(a,q.prog),p.prog)-p.prog)/500,0,2);
 if(p.star||rides(p)||HR===2)p.mo=1;else if(v>RUN*.75&&(same||p.rope||p.slide||p.dash||p.slip)&&!drag&&!p.stun)p.mo=Math.min(1,p.mo+dt/2.8*(p.boosting?2:1)*(1+late));else if(!p.stun&&!p.inv&&!(p.pad>=0))p.mo=Math.max(0,p.mo-(p.ground&&v>300?.45:.9)*dt);
 const base=RUN+(MAXV-RUN)*p.mo,fast=p.star||rides(p)?MAXV+150:Math.min(MAXV,base+240),top=drag?300:wet(p)?720:p.boosting||p.star||rides(p)?(p.onT?420:fast):p.onT?250:base;
 if(p.rope){}
 else if(p.slide&&p.under)p.vx=p.face*Math.max(v,MAXV+150);
 else if(p.slide){p.vx=!p.boosting?toward(p.vx,0,(p.zoom?30:130)*dt):v<fast?toward(p.vx,mv*fast,900*dt):p.vx;if(Math.abs(p.vx)<170&&(mv||!free()))p.vx=(mv||p.face)*170}
 else if(slip&&(!mv||same&&v>top));
 // running is like skating: each push adds speed, strong at first and less the faster you go. Let go and you glide a long way. Turn round and you carve to a stop first
 else if(p.ground){if(mv)p.vx=same&&v>top?toward(p.vx,mv*top,(p.zoom?60:260)*dt):toward(p.vx,mv*top,(same||!v?1450-750*sat(v/top):down?1400:2200)*Math.max(1,top/900)*(p.boosting?1.7:1)*(1+late)*dt);else p.vx=toward(p.vx,0,(can?GLIDE:800)*dt)}
 else if(mv)p.vx=same&&v>top?toward(p.vx,mv*top,60*dt):toward(p.vx,mv*top,(p.crawl&&mv===p.side?5400:1950*Math.max(1,top/700))*dt);else if(!p.lock)p.vx=toward(p.vx,0,150*dt);
 if(p.ground&&p.grade)p.vx+=p.grade*(p.slide?1900:slip?p.vx*down<MAXV?1700:0:300)*dt;
 p.wall=0;if(!p.ground&&!p.rope)for(const d of[1,-1]){const l=d>0?p.x+14:p.x-17,s=hitS(l,p.y-46,l+3,p.y-12);if(s&&s.k!=='grip'){p.wall=d;p.wallWas=d;p.wallT=.1}}
 if(c.jump>0&&can){
  if(p.rope){drop(p,true);p.vy-=260;c.jump=0}
  else if((p.ground||p.coy>0)&&(!p.slide||free())){if(p.onT)p.vx+=tv()*.7;const v0=p.vx,s0=Math.sign(v0);if(p.down){p.vx+=s0*220;trick(p,'Slope jump')}else if(Math.abs(v0)>300&&p.ground&&onStrip(p)){p.vx+=s0*150;trick(p,'Pad hop')}p.vy=-900;p.ground=p.onT=p.slide=false;p.h=58;p.coy=0;p.hop=true;c.jump=0}
  else if(p.wallT>0&&!p.ground){const w=p.wallWas;if(p.crawl&&p.side===w)trick(p,'Wall crawl');p.side=w;p.crawl=.9;p.vx=-w*530;p.vy=-820;p.face=-w;p.lock=.17;p.hop=true;c.jump=0;p.wall=p.wallT=0;p.air=1}
  // one more jump in the air, unless the ground is so close that the press is meant for the landing
  else if(!p.ground&&!(p.vy>0&&floorAt(p.x,p.y)-p.y<p.vy*.085)){
   if(p.air){p.air=0;p.vy=-760;p.hop=true;c.jump=0}
   else if(p.meter>=.3&&p.vy>-250){p.meter-=.3;p.vy=-590;p.hop=false;c.jump=0;trick(p,'Sky walk')}}}
 if(p.hop&&!c.hold&&p.vy<-430&&p.vy>-1000)p.vy=-430;if(p.vy>=0)p.hop=false;
 if(c.cast){c.cast=0;if(can&&!p.rope&&!rides(p)&&!p.bats&&!p.cd&&!p.slide&&(!p.hk||p.hk.back))cast(p)}
 if(!can&&p.hk)p.hk.back=true;reel(p,dt);
 // letting go right after hooking snaps you down, which feeds the next swing or ramp
 if(p.rope&&(!can||!c.hook&&!p.rope.v||p.rope.v&&p.rope.t>1.7)){const snap=can&&p.rope.t<.2;drop(p,can&&!snap);if(snap){p.vy=Math.max(0,p.vy)+450;p.cd=.05;trick(p,'Drop swing')}}
 {const h=HARD+Math.min(ZOOM,p.zoom*600);p.vx=num(p.vx,-h,h)}{const[a,m]=weigh(p);p.vy=Math.min(m,p.vy+a*dt)}if(p.cloud&&!p.dive&&p.vy>90)p.vy=90;
 // the swarm goes where you point it, and climbs whatever it runs into
 if(p.bats)p.vy=toward(p.vy,p.wall&&mv!==-p.wall?-640:c.down?640:c.hold||c.up||p.bats>2.25?-640:Math.sin(t*7)*60-(p.ground?160:0),5200*dt);if(p.wall&&mv===p.wall&&!p.dive&&p.vy>300)p.vy=300;
 if(p.rope){const r=p.rope;r.t+=dt;if(!r.v)r.l=Math.max(130,r.l-170*dt);if(p.y-42>r.y+60)p.vx+=p.face*(p.boosting?1450:800)*dt}
 // a rocket kick or a giant punch carries you with it
 if(p.rush>0&&p.rd){[p.vx,p.vy]=p.rd;p.rope=null;if(p.vy<0)p.ground=p.onT=false}else if(p.rd){p.rd=null;p.vy=num(p.vy,-430,700)}
 else if(p.dash&&p.fd!==9){const[x,y]=way(p.fd);if(x)p.vx=x*Math.max(1500,Math.abs(p.dv)+450)*(y?.82:1);p.vy=y*(x?1150:1500)}
 // on the spot you keep the speed you came with, unless you steer or swing
 else if(p.dash){if(!mv&&!p.rope)p.vx=p.dv}
 // out of it: your own speed back, a little hop left over going up, and going down you keep falling hard
 else if(p.fd&&!p.dash){const[x,y]=way(p.fd);if(x&&p.dv)p.vx=x*p.dv;if(y)p.vy=y<0?-430:1500;p.fd=p.dv=0}
 // fast racers move in two half steps, so they never skip past a slope or a thin wall
 const tr0=p.onT,air0=!p.ground,vy0=p.vy,n=Math.ceil(Math.abs(p.vx)/620)||1;p.hitV=0;if(p.ct&&p.ground){const dx=cartX(p.ct,t)-cartX(p.ct,t-1/60);if(Math.abs(dx)>200){p.ct=null;p.ground=false}/* the crane went home without you */else{moveX(p,dx);p.y=cartY(p.ct,t)}}if(p.ground)moveX(p,spinAt(p,t)*dt);for(let i=0;i<n;i++){moveX(p,(p.vx+(p.onT?tv():0))*dt/n);moveY(p,p.vy*dt/n,t)}
 // someone who is out cold bounces off walls and floors
 if(p.stun){if(p.hitV){if(Math.abs(p.hitV)>300)sfx('thud',p);p.vx=-p.hitV*.4}if(air0&&p.ground&&vy0>330&&p.stun>.2){p.vy=-vy0*.38;p.ground=p.onT=false;puff2(p.x,p.y,5,p.vx);sfx('thud',p,.7)}}
 if(p.hitV){if(p.rush>0){p.rush=0;sfx('thud',p);G.shake=Math.max(G.shake,.6);G.fx.push({x:p.x+Math.sign(p.hitV)*20,y:p.y-40,vx:0,vy:0,gr:0,r:150,t:0,d:.4,kind:'wave',col:'#fff'})}if(p.fd!==9)p.dash=0;p.dv=0;const d=Math.sign(p.hitV),v=Math.abs(p.hitV),s=wallAt(p,d);
  if(s?.k==='turn'&&v>200){p.vx=-d*170;if(p.id===me||p.inp){pop('Too slow!',p.x,p.y-190,'#ff8a7a',54,p);sfx('nope')}}
  if(can&&!p.bats&&!p.rope&&!p.slide&&!p.wr&&v>760&&mv===d&&s&&s.k!=='low'&&s.k!=='turn'){p.wr=.55;p.wv=v;p.vy=-Math.min(1000,v*1.05);p.ground=p.onT=p.hop=false;trick(p,'Wall run')}}
 // off the top of the wall, or let go of it
 if(p.wr){if(mv!==p.face||!can||p.vy>-60)p.wr=0;else if(!wallAt(p,mv)){p.wr=0;p.vx=mv*Math.max(420,p.wv*.75);p.vy=Math.max(p.vy,-330)}}
 if(p.hero){p.hero=0;let hit=0;if(can&&!p.tk&&!p.dummy)for(const q of G.ps)if(q!==p&&!ally(p,q)&&!q.out&&!(q.inv>0)&&!q.slide&&!q.dive&&!safe(q)&&Math.abs(q.x-p.x)<130&&Math.abs(q.y-p.y)<60){hit=1;p.tk=.8;fire({k:'tackle',by:p.id,to:q.id})}if(hit||Math.abs(p.vx)<420){trick(p,'Hero landing');if(p.id===me)G.shake=Math.max(G.shake,.45)}}
 if(tr0&&!p.onT&&p.vy>=0){p.vx+=tv()*.6;if(!p.ground&&tv()>TV){p.zoom=1.6;trick(p,'End of the line')}}
 if(p.rope){const r=p.rope,dx=p.x-r.x,dy=p.y-42-r.y,d=Math.hypot(dx,dy)||1;
  if(d>r.l){const ux=dx/d,uy=dy/d;moveX(p,-ux*(d-r.l));moveY(p,-uy*(d-r.l),t);const o=p.vx*ux+p.vy*uy;if(o>0){const s=Math.hypot(p.vx,p.vy);p.vx-=o*ux;p.vy-=o*uy;const q=Math.hypot(p.vx,p.vy);if(!r.taut&&q>s*.3){p.vx*=s*.94/q;p.vy*=s*.94/q}r.taut=1}}
  if(dx*p.face>r.l*.84||dy<24)drop(p,true)}
 // last resort: stuck inside something solid or off the map for a moment puts you back where you last stood
 if(p.x<0||p.x>MW||p.y<0||p.y>MH-20||hitS(p.x-1,p.y-24,p.x+1,p.y-20)){if((p.lost=(p.lost||0)+dt)>.3&&p.stood){[p.x,p.y]=p.stood;p.vx=p.vy=p.lost=0;p.rope=p.hk=null}}else{p.lost=0;if(p.ground&&!p.ct&&!p.onT)p.stood=[p.x,p.y]}
 const tr=train(t);if(tr&&!p.onT&&p.y>tr.o.top+14&&p.y-p.h<tr.o.bed&&p.x>tr.a-10&&p.x<tr.b+14){if(!p.inv)sfx('trainhit',p);knock(p,Math.max(780,tr.v*.6),-780,.5,1,'train')}
 if(RAIL&&p.ground&&p.y===RAIL[2]&&p.x>RAIL[0]&&p.x<RAIL[1]){if(!p.inv)sfx('railzap',p);knock(p,p.vx*.6,-560,.45,1,'rail')}
 touch(p,dt);
 if(p.ground&&onStrip(p))p.meter=Math.min(1,p.meter+1.3*dt);
 BOX.forEach((b,i)=>{if(G.box[i]<=t&&!shutIn(i)&&Math.abs(b[0]-p.x)<34&&Math.abs(b[1]-p.y+30)<52&&(!p.bot||KO)){
  if(lone()||HR===3)p.meter=1;else if(p.item)return;
  const had=p.item;p.item=HR===3?null:!PARK&&had||(HR===1?'bass':RIDE?'mic':any(gifts()));
  fire({k:'box',i});burst(b[0],b[1],14,CH[p.ch].tag,260);if(p.id===me&&!had&&!RIDE&&STRONG.test(p.item)&&!G.told){G.told=1;banner('Hold the power-up button to charge it and smash things',2.4)}if((p.id===me||p.inp)&&!had)pop(p.item?ITEMS[p.item]:'Full boost',b[0],b[1]-60,'#ffd42e',54)}});
 // tap: the attack goes off. Hold: it charges, and letting go when it is full smashes whatever it hits. Being hit loses the charge, not the power-up
 if(c.use){c.use=0;if(can&&!p.mute)if(c.uh&&p.item&&STRONG.test(p.item)&&!canPull(p))p.pow=.001;else useItem(p)}
 if(p.pow>0){if(!can||p.mute||!p.item)p.pow=0;else if(c.uh){if(p.pow<1&&(p.pow=Math.min(1,p.pow+dt/SPD))===1){G.fx.push({x:p.x,y:p.y-40,vx:p.vx*.5,vy:0,gr:0,r:130,t:0,d:.35,kind:'wave',col:'#ffd42e'});if(p.id===me)sfx('ready',p)}}else{const full=p.pow===1;p.pow=0;useItem(p,full)}}
 // a mosh pit bounces whoever it touches
 if(p.ape){cracks(p.x+p.face*46,p.y-60,58,p);G.merch=G.merch.filter(b=>{const hit=Math.hypot(b.x-p.x,b.y-p.y)<80;if(hit){burst(b.x,b.y-16,10,'#e0a45c',420);sfx('crate',b)}return!hit})}
 if((p.mosh||p.star||p.pnc||rides(p))&&(!p.dummy||PR.fight)){const q=G.ps.find(q=>q!==p&&!ally(p,q)&&!q.out&&!(q.inv>0)&&!safe(q)&&!beneath(p,q)&&Math.abs(q.x-p.x)<(p.ape?92:64)&&Math.abs(q.y-p.y)<(p.ape?110:72));if(q&&!p.tk){p.tk=.12;fire({k:'tackle',by:p.id,to:q.id,m:1})}}
 // hitting max speed is an event: a ring, a bang and a shout
 if(Math.abs(p.vx)>=MAXV*.985){if(p.rush>0)p.ss=true;if(!p.ss&&!p.dash){p.ss=true;if(!p.dummy){G.fx.push({x:p.x,y:p.y-40,vx:p.vx*.5,vy:0,gr:0,r:150,t:0,d:.4,kind:'wave',col:'#fff'});burst(p.x,p.y-40,14,CH[p.ch].tag,520)}if(p.id===me){pop('Max speed!',p.x,p.y-190,'#ffd42e',76,p);p.trk=G.time+.7;G.shake=Math.max(G.shake,.4)}}}else if(Math.abs(p.vx)<MAXV*.86)p.ss=false;
 // sliding or diving into someone who is not doing the same trips them
 if(can&&!p.tk&&!p.dummy&&(p.slide||p.dive)&&Math.hypot(p.vx,p.vy)>300){const q=G.ps.find(q=>q!==p&&!ally(p,q)&&!q.out&&!(q.inv>0)&&!q.slide&&!q.dive&&!safe(q)&&Math.abs(q.x-p.x)<34&&Math.abs(q.y-p.y)<46);if(q){p.tk=.8;fire({k:'tackle',by:p.id,to:q.id})}}
 // merch trips anyone who runs into it, and its owner too once it has settled
 if(!p.inv&&(!safe(p)||p.star>0&&!p.dash)&&!p.dummy){const b=G.merch.find(b=>b.t>(b.by===p.id?1.2:0)&&!friendly(b.by,p)&&Math.abs(b.x-p.x)<27&&p.y>b.y-32&&p.y<b.y+12);if(b)fire({k:'trip',by:p.id,n:b.n})}
 track(p);
 if(lone()&&!PARK&&!p.bot&&Math.floor((p.prog-G.p0)/LOOP)>G.lap){G.lap=Math.floor((p.prog-G.p0)/LOOP);const s=(t-G.lapAt)/SPD;G.lapAt=t;G.last=s;const b=+lget(bk(),0);if(!G.easy&&(!b||s<b)){lset(bk(),s);save();G.best=s;sfx('best');banner('Best lap: '+s.toFixed(2)+' s')}else sfx('lap'),banner('Lap: '+s.toFixed(2)+' s');G.easy=0}}
// Throws and beams go for the closest racer, in front or behind. A shot that walls stop picks the closest one it can reach.
function lockOn(p,k=p.item){const m=MOVES[k],l=G.ps.filter(q=>q!==p&&!ally(p,q)&&!q.out&&!gone(q)).map(q=>[Math.hypot(q.x-p.x,q.y-p.y),q]).sort((a,b)=>a[0]-b[0]||b[1].prog-a[1].prog);
 return((m&&!m.thru&&l.find(([d,q])=>ray(p.x,p.y-42,(q.x-p.x)/d,(q.y+8-p.y)/d,d)>=d))||l[0])?.[1]}
// what a charged shot goes for: a cracked spot right in front that is closer than the racer it would go for, or with nobody around, anything that breaks
function spotOn(p,q){const far=q?Math.hypot(q.x-p.x,q.y-p.y):1e9;if(p.bot)return;let best,bs=1e9;for(const d of PART){if(!d.mat||G.brk[d.i]||d.k==='loose'&&far<1500)continue;const a=(d.x+d.w/2-p.x)*p.face,h=Math.abs(num(p.y-42,d.y,d.y+d.h)-p.y+42),s=a+h*(d.k==='loose'?3:0);if(a>0&&a-d.w/2<700&&a<far&&h<320&&s<bs){bs=s;best=d}}return best}
const LOCKS=/^(mic|diss|cero|kame|purple|hado)$/;
function useItem(p,full){if(canPull(p)){p.pow=0;return fire({k:'pull',by:p.id,to:mate(p).id})}if(!p.item)return p.id===me&&sfx('nope');const alive=()=>G.ps.filter(q=>!q.out&&!ally(p,q)&&(q===p||!gone(q)));
 // nobody else on the track: say so and make room for the next one
 if(G.ps.length<2&&/^(mic|diss|gum|swap)$/.test(p.item)){p.item=null;if(p.id===me){banner('Nobody to use it on. Add rivals in the menu',1.6);sfx('nope')}return}
 if(p.item==='mic'||p.item==='diss'){const a=lockOn(p);if(!a)return;fire({k:p.item,by:p.id,to:a.id})}
 else if(p.item==='gum'){const l=alive().filter(q=>q!==p).sort((a,b)=>a.prog-b.prog),a=l.find(q=>q.prog>p.prog)||l.at(-1);if(!a)return;fire({k:'mic',gum:1,by:p.id,to:a.id})}
 else if(p.item==='swap'){const a=alive().filter(q=>q!==p&&q.prog>p.prog).sort((a,b)=>a.prog-b.prog)[0];if(!a){if(p.id===me){banner('Nobody ahead to switch with',1);sfx('nope')}return}fire({k:'swap',by:p.id,to:a.id})}
 else if(p.item==='merch')fire({k:'merch',by:p.id,x:p.x,y:p.y,f:p.face,n:Math.random()*1e9|0});
 else if(MOVES[p.item]?.d){let q=LOCKS.test(p.item)?lockOn(p):0;const z=full&&spotOn(p,q);if(z)q=0;fire({k:'atk',a:p.item,c:full?1:0,by:p.id,x:p.x,y:p.y,f:q&&Math.abs(q.x-p.x)>20?Math.sign(q.x-p.x):p.face,to:q?.id,at:z?.i})}
 else fire({k:'bass',a:p.item==='push'?'push':0,c:full?1:0,by:p.id,x:p.x,y:p.y-30});
 p.item=null}
const toss=(p,k,back)=>{if(p.A){p.A.thr=0;p.A.prop=k;p.A.back=back}};
// Tuned so one hit costs a racer at max speed 370 to 700 units (bal5.js): painful, but it takes two to push someone off screen.
// Every machine applies events, but only knocks over the players it controls.
function applyEv(e){if(!G||!e)return;const by=G.ps.find(p=>p.id===e.by);
 if(e.k==='emo'){if(by)emote(by,num(e.i,0,3)|0);return}
 if(e.k==='box'&&Number.isInteger(e.i)&&BOX[e.i]){G.box[e.i]=G.time+tapeWait(e.by);sfx('tape',{x:BOX[e.i][0],y:BOX[e.i][1],id:e.by})}
 else if(e.k==='part'&&PART[e.i]&&/door|grate/.test(PART[e.i].k)&&since(e.i)>GONE){G.part[e.i]=G.time;sfx(PART[e.i].k==='door'?'shutter':'creak',{x:PART[e.i].x,y:PART[e.i].y,id:e.by})}
 else if(e.k==='brk'&&PART[e.i]?.mat)smashed(PART[e.i],by)
 else if(e.k==='big'&&MAP.big)bigGo(num(e.d,0,14),e.w)
 else if(e.k==='tube'&&CHUTES[e.i|0]&&by&&!by.out&&!by.tu)sucked(by,e.q?1:0,e.i|0)
 else if((e.k==='mic'||e.k==='diss')&&by){const q=G.ps.find(p=>p.id===e.to),mic=e.k==='mic',gum=mic&&!!e.gum;if(q){const l=Math.hypot(q.x-by.x,q.y-by.y),d=gum?num(l/2600,.32,.6):mic?num(l/1500,.4,.75):num(l/620,.9,1.8);if(gum)peek(by,'gum');G.fly.push({q,by,v:by.vx,d,t:d,hit:0,mic,gum,x:by.x,y:by.y-60});toss(by,gum?'':e.k,(q.x-by.x)*by.face<0);sfx(gum?'gum':e.k,by);if(q.id===me){banner((gum?'Gum-Gum Grab from ':mic?'Mic from ':'Diss from ')+by.name,d+.3);sfx('warn')}}}
 else if(e.k==='swap'&&by){const q=G.ps.find(p=>p.id===e.to);if(q&&q!==by&&!q.out){G.fly.push({swap:true,q,by,d:.6,t:.6,hit:0});toss(by,'');sfx('swap',by);if(q.id===me){banner('Beat Switch from '+by.name,.9);sfx('warn')}}}
 // the target's own machine decides whether the switch landed; both racers then trade spots
 else if(e.k==='swapped'&&by){const f=G.fly.find(f=>f.swap&&!f.done&&f.q===by&&f.by.id===e.to);if(f){const o=f.by;f.done=true;f.t=Math.min(f.t,0);f.hit=e.ok&&!o.out?1:2;pop(f.hit===1?'Switched!':'Dodged!',by.x,by.y-90,f.hit===1?'#a06be0':'#3fd07c',62);
  if(f.hit===1){const a=Array.isArray(e.a)?e.a:[],P=[num(a[0],200,MW-300),num(a[1],140,MH-20),num(a[2],-HARD,HARD),num(a[3],-9999,1e7)],O=[o.x,o.y,o.vx,o.prog];
   hurt(by,'swap',o);for(const[r,[x,y,vx,prog]]of[[o,P],[by,O]])if(r.local){Object.assign(r,{x,y,vx,prog,nx:x,ny:y,vy:0,rope:null,hk:null,ground:false,onT:false,slide:false,grade:0,dash:0,dv:0,fd:0,wr:0,chg:0,ride:0,face:Math.sign(vx)||r.face});r.inv=Math.max(r.inv,.4)}}}}
 else if(e.k==='merch'&&by){const x=num(e.x,0,MW),y=num(e.y,0,MH),f=e.f<0?-1:1;toss(by,'merch',true);sfx('merch',by);
  for(let i=0;i<3;i++){const X=x-f*(50+i*80),Y=floorAt(X,y-80);if(!hitS(X-15,Y-28,X+15,Y-2))G.merch.push({x:X,y:Y,y0:y-60,t:-i*.07,by:by.id,n:e.n+'.'+i})}G.merch=G.merch.slice(-24)}
 else if(e.k==='tackle'&&by){const q=G.ps.find(p=>p.id===e.to);if(q&&q!==by&&!ally(by,q)&&!q.out&&!(q.inv>0)&&!safe(q)&&(e.m&&bump(by)?!beneath(by,q):!q.slide&&!q.dive)&&Math.hypot(q.x-by.x,q.y-by.y)<200){const m=e.m&&bump(by);burst(q.x,q.y-14,12,'#fff',420);pop(m?by.ape>0?'Flattened!':by.star>0||by.kart>0?'Bonk!':by.pnc>0?'Pounced!':'Moshed!':'Tackled!',q.x,q.y-90,'#ff8a3c',62);if(m&&by.pnc>0)G.fx.push({x:q.x,y:q.y-44,vx:0,vy:0,gr:0,r:0,t:0,d:.42,kind:'claw',dir:by.face<0?-1:1});style(by,50);if(q.local)knock(q,m?(q.x<by.x?-1:1)*420:q.vx*.3,m?-520:-320,m?.45:.35,0,m?by.star>0?'star':by.ape>0?'ape':by.kart>0?'kart':by.pnc>0?'pnc':'mosh':by.under>0?'under':'tackle',by)}}
 else if(e.k==='sp'&&by&&!by.out){specialEv(e,by);if(!e.off)heardSpecial(by)}
 else if(e.k==='atk'&&by&&!by.out&&Object.hasOwn(MOVES,e.a)&&MOVES[e.a].d)attack(e,by);
 else if(e.k==='trip'&&by){const b=G.merch.find(b=>b.n===e.n);G.merch=G.merch.filter(q=>q!==b);if(b){burst(b.x,b.y-16,14,'#e0a45c',420);pop(by.star>0?'Slowed!':by.kart>0?'Spun out!':'Tripped!',b.x,b.y-90,'#ff8a3c',62)}if(by.star>0)by.clog=.6;else if(by.local)knock(by,by.vx*.35,-340,.35,0,'merch')}
 else if(e.k==='bass'&&by&&!by.out){const x=num(e.x,0,MW),y=num(e.y,0,MH);if(e.a==='push'){peek(by,'push');pulse('push',by,x,y+30,e.c===1);sfx('c_push',by)}else blast(by,x,y,false,e.c===1)}
 else if(Object.hasOwn(MODEV,e.k))MODEV[e.k](e,by);
 else if(e.k==='out'){const q=G.ps.find(p=>p.id===e.id);if(q&&!q.out){if(!G.cr)replay(q);knocked(q);koShow(q);q.out=true;q.rope=null;q.outAt=G.time;{const m=mine();if(m&&!m.out)style(m,50)}sfx(q.id===me?'outme':'out',q.id===me?undefined:q);pop('Out!',num(q.x,G.cx-VW*.4,G.cx+VW*.4),num(q.y-50,G.cy-VH*.33,G.cy+VH*.33),'#ff4b3e',130);burst(q.x,q.y-40,24,CH[q.ch].tag,500);G.shake=.6;if(G.ps.length>2||q.id===me)banner(q.id===me?G.cr?'Back in 3 seconds':"You're out":q.name+' is out',1.4)}}}
// an 808 Blast, or an Almighty Push once it has charged
function blast(by,x,y,big,full){const R=big?RING.push.r:340;sfx(big?'push':'bass',{x,y,id:by.id});if(big)G.fx.push({x,y,vx:0,vy:0,gr:0,r:R,t:0,d:.6,kind:'dome',col:MOVES.push.col});else{G.rings.push({x,y,t:-.04});pop('808!',x,y-90,'#ff4f93',140)}if(by.A)by.A.slam=0;G.shake=1;burst(x,y+26,26,big?MOVES.push.col:'#ffd42e',big?900:620);
  for(const w of G.atk)if(w.by!==by&&w.m.v&&!w.m.thru&&w.t>w.m.c&&Math.hypot(w.x-x,w.y-y)<R+90){w.end=1;burst(w.x,w.y,14,w.m.col,420);trick(by,'Blocked!')}
  G.merch=G.merch.filter(b=>{const hit=Math.hypot(b.x-x,b.y-30-y)<R;if(hit){burst(b.x,b.y-16,10,'#e0a45c',420);sfx('crate',b)}return!hit});
  for(const f of G.fly)if(f.swap){if(f.q===by&&!f.done){f.done=true;f.hit=2;f.t=0;trick(by,'Blocked!')}}else if(f.q===by){f.q=f.by;f.by=by;f.o=f.at;[f.x,f.y]=f.at||[by.x,by.y-60];f.d=f.t=.6;f.hit=0;burst(f.x,f.y,10,'#fff',420);if(by.A){const back=(f.q.x-by.x)*by.face<0;arc(by,back?-by.face:by.face);if(by.ground){by.A.slam=9;toss(by,'',back);by.A.thr=.05}}trick(by,'Sent back');if(by.id===me)G.msgT=0;if(f.q.id===me){banner('It came back',.8);sfx('warn')}}
  if(by.local){const s=Math.hypot(by.vx,by.vy);if(s>60){by.vx=num(by.vx+by.vx/s*260,-HARD,HARD);by.vy=num(by.vy+by.vy/s*260,-1300,1400);by.hop=false}}
  if(full)for(const d of PART)if(d.mat&&Math.hypot(num(x,d.x,d.x+d.w)-x,num(y,d.y,d.y+d.h)-y)<R)smash(d,by);
  for(const q of G.ps)if(q!==by&&!ally(by,q)&&!q.out&&Math.hypot(q.x-x,q.y-30-y)<R)if(safe(q)||q.gh>0)dodged(q);else if(q.ears>0)deaf(q);else if(!q.local)continue;else if(q.boosting&&!big)trick(q,'Blocked!');else if(big){const k=q.boosting?.5:1;knock(q,(q.x<x?-1:1)*420*k,-480*k,.4*k*(full?1.5:1),0,'push',by)}else knock(q,q.vx*.3+(q.x<x?-1:1)*160,-520,full?.52:.35,0,'bass',by)}
const fire=e=>{applyEv(e);send({m:'ev',e,...PARK&&{y:1}})};
// ---------- rounds ----------
const banner=(s,t=2)=>{if(G&&!RIDE?.v?.on){G.msg=s;G.msgT=t;G.msgAt=G.time}};
function racer(d,i){return{id:d.id,name:alias(d),nm:d.name,ch:d.ch,i,score:0,pt:d.tr|0,fl:cleanFlair(d.fl),dance:cleanFlair(d.fl)[5],em:0,emT:0,dev:d.dev,inp:d.dev?ctl():null,tm:d.tm|0,hold:0,held:0,local:d.id===me||solo()||!!d.bot&&role==='host',bot:!!d.bot||solo()&&d.id!==me&&!d.dev,dummy:solo()&&d.id!==me&&!d.dev&&PR.mode<3}}
function spawn(p,x,y,prog){Object.assign(p,{x,y,vx:0,vy:0,h:58,face:1,ground:true,grade:0,onT:false,slide:false,stun:0,inv:0,lock:0,cd:0,coy:0,miss:0,wallT:0,wallWas:0,meter:.4,item:null,rope:null,out:false,hop:false,wall:0,boosting:false,prog,nx:x,ny:y,A:null,air:1,dive:false,drop:false,dn:0,tk:0,trk:0,ss:false,tr:null,lag:NaN,turn:0,down:0,crawl:0,side:0,sw:0,dash:0,dv:0,dd:1,fd:0,comet:0,rd:null,lost:0,stood:[x,y],pow:0,ride:0,chg:0,wr:0,wv:0,hero:0,hitV:0,hk:null,spc:4,...Object.fromEntries(TIMERS.map(k=>[k,0])),slo:0,mo:0,frz:0,wear:null,last:null,pf:0,paid:0,wn:null,cast:0,mad:0,ct:null,pad:-1,off:0,tu:0,ta:0,tq:null,vn:-1,vt:0})}
function resetRound(n,o){const last=G.ld?.prog;resetRoundTicket();G.back=new Set;G.gave=new Set;G.duet=null;REC.length=0;G.n=n;G.time=-3;if(n)sfx('doors');G.box=BOX.map(()=>0);G.part=[];G.fly=[];G.merch=[];G.atk=[];G.pulse=[];G.sm=0;G.cuts=[];G.stop=null;G.dg=0;G.maxed=0;WIND.length=0;G.fires=[];G.rings=[];G.fx=[];G.pops=[];G.shake=0;G.rub=[];G.phase='run';G.big=G.bigT=G.eng=G.rank=undefined;G.feed=[];G.stT=-9;G.hz=G.kick=0;G.act=G.goal>1&&G.ps.some(p=>p.score>G.goal-2)?2:n||G.mode===1?1:0;G.lap=0;G.lapAt=0;G.msgT=0;
 o=G.from=o||(n&&!lone()&&Number.isFinite(last)?restAt(last):startPos());G.p0=solo()&&PR.at?o.at:0;G.easy=0;G.trail=[];G.tt=0;
 G.ps.forEach((p,i)=>{const k=(i+n)%G.ps.length*70;spawn(p,o.x+o.f*k,o.y,o.at+k);p.face=o.f});for(const p of G.ps){if(p.dummy)place(p);p.held+=p.hold;p.hold=0;p.pulled=p.spAt=undefined}
 G.cr=G.mode===1?newCrown(o.at+900):null;if(G.cr)[G.cr.x,G.cr.y]=roadAt(G.cr.at),G.cr.y+=60,G.cr.fx=G.cr.x,G.cr.fy=G.cr.y;
 G.cx=num(o.x+o.f*200,VW/2,MW-VW/2);G.cy=num(o.y-200,VH/2,MH-VH/2);G.ld=G.cam=null;Object.assign(inp,ctl());for(const p of G.ps)if(p.inp)Object.assign(p.inp,ctl())}
function begin(l){if(WATCH)shutTape(null);leavePark(0);COIN_DATA.lastPay=[];COIN_DATA.lastLv=[];HR=lone()?0:gifts().length||RULE===1?RULE:3;ready=false;left=0;VOTE=WHEEL=null;if(role!=='solo')metAll([...roster,...CROWD]);for(const q of roster)q.ok=false;wakeBots();if(solo())l=lineup(l);paintSeats(l,kind()===2);$('pm').hidden=false;sfx('doors');G={mode:kind(),goal:goalAt(),ps:l.map(racer),best:+lget(bk(),0),net:0,pts:0,run:0,part:[],brk:{},over:false};G.real=!solo()&&realRace();if(!lone())REEL={map:MAPI,me,ko:KO||1,shots:[]};resetRound(0);document.activeElement?.blur();say();show(null);fit()}
// The frame closes in all through a round. Leave it and you are out. Practice is the only place without it.
// Seconds on a real clock: when it starts to close, how long that takes, how small it gets, and how long you have to get back in.
const SHUT=30*SPD,CLOSE=190*SPD,LEAST=.4,GRACE=1.5*SPD,alone=()=>solo()&&!KO&&!RIDE?.cam,lone=()=>alone()||!!PARK;
// PARK: running around in the playground (park.js) while the room is still open. A race is only a race without it
let PARK=null;const racing=()=>!!G&&!PARK;
function zoneAt(t){if(RIDE)return RIDE.z||1;return lone()||G?.mode===1?1:shrink(t)}
// it closes from the sides first and stays tall, so the road above or below still fits in it
const zy=z=>Math.max(z,.72);
const shrink=T=>{const t=closing(T);return t<SHUT?1:Math.max(LEAST,1-(t-SHUT)/CLOSE)};
const alive=()=>G.ps.filter(p=>!p.out);let VW=2560,VH=1440;
// It belongs to whoever is ahead, however high or low they are. It only leans, a little, to keep somebody close behind them on the other road in it.
// Who is ahead changes once they are clearly past, so two racers side by side don't throw it about. Small hops don't move it either.
function camera(dt){if(RIDE?.cam){const m=G.ps[0];G.cx+=(num(RIDE.cam.x,VW/2,MW-VW/2)-G.cx)*Math.min(1,dt*12);G.cy+=(num(m.y-160,VH/2,MH-VH/2+300)-G.cy)*Math.min(1,dt*6);return}const a=alive().filter(p=>PARK?p.id===me:!p.bot||KO),z=zoneAt(G.time),h=VH/2*zy(z),w=VW/2*z;if(!a.length&&!G.cr)return;let L=G.cr?holder()||G.cr:a.reduce((m,p)=>p.prog>m.prog?p:m);if(!G.cr&&a.includes(G.ld)&&L.prog-G.ld.prog<80)L=G.ld;
 const C=G.cam||(G.cam={y:L.y,l:0,vx:0,vy:0}),same=L===G.ld;if(!same){G.ld=L;C.y=L.y}
 const ys=a.filter(p=>Math.abs(p.x-L.x)<w).map(p=>p.y),lean=L.tu||!ys.length?0:num(Math.max(...ys)-L.y+60-h,0,h*.66)-num(L.y-Math.min(...ys)+40-h,0,h*.66),v=L.tu?0:(L.dash>0&&L.dv?L.face*740:L.vx||0)+(L.onT?tv():0);
 C.l+=(lean-C.l)*Math.min(1,dt*5);if(L.ground||L.rope)C.y+=(L.y-C.y)*Math.min(1,dt*8);C.y=num(C.y,L.y-110*z,L.y+110*z);
 const tx=num((L.tu?CHUTES[L.tc].mid:L.x)+num(v*.1,-100,100)*z,w-400,MW-w+400),ty=num(C.y-60+C.l,h,MH-h+300),ff=(t,o)=>same&&Math.abs(t-o)<60?(t-o)/dt:0;
 // a spring that keeps up with a steady runner without trailing behind, and pans over smoothly when the lead changes
 C.vx+=(64*(tx-G.cx)+16*(ff(tx,C.tx)-C.vx))*dt;C.vy+=(64*(ty-G.cy)+16*(ff(ty,C.ty)-C.vy))*dt;C.tx=tx;C.ty=ty;G.cx+=C.vx*dt;G.cy+=C.vy*dt}
function tick(dt){if(!G||G.over)return;for(const p of G.ps){p.ox=p.x;p.oy=p.y}G.ox=G.cx;G.oy=G.cy;readInput();const b=G.time;G.time+=dt;G.msgT-=dt;
 if(G.time<0){if(b===-3||Math.floor(b)!==Math.floor(G.time))sfx('count');inp.jump=inp.cast=inp.use=inp.dash=inp.sp=0;for(const p of G.ps)if(p.inp){p.inp.jump=p.inp.cast=p.inp.use=p.inp.dash=p.inp.sp=0;charge(p,p.inp,dt,true)}else if(p.id===me)charge(p,inp,dt,true);camera(dt);return}
 if(b<0)sfx('go');if(closing(b)<SHUT&&closing(G.time)>=SHUT&&!lone()&&!RIDE&&!G.cr)banner('The frame is closing in',1.6);
 if(RIDE){ride(dt);if(!G)return}else if(PARK)parkTick(dt);else if(solo())coach(dt);else if(role==='host')paceBots();if(trainSoon(G.time)&&!trainSoon(b)){const m=mine();sfx('bell',undefined,m&&m.y>TR.top-700?1:.35)}
 const ahead=Math.max(0,...alive().map(p=>p.prog));for(const p of G.ps){if(p.out)continue;if(p.tu){shoot(p,dt);continue}if(p.gt){ghostRide(p,dt);continue}p.slo=Math.max(0,p.slo-dt);if(p.local){step(p,G.phase==='won'?(p.vx*=Math.exp(-4*dt),ctl()):p.bot?think(p,dt):p.inp||inp,(p.slo?dt*.5:dt)*(p.pace||1)*(wears(p)?HEAVY:1)*(lone()||RIDE?1:1+Math.max(CATCH*sat((ahead-p.prog-250)/900),CHASE*tow(p))));if(chases(p))p.spc=Math.max(0,p.spc-dt)}else{if(p.frz>0){p.frz-=dt;continue}for(const k of TIMERS)p[k]=Math.max(0,p[k]-dt);reel(p,dt);p.nx+=(p.vx+(p.onT?tv():0))*dt;if(p.ground)carried(p,dt);if(!p.ground&&!p.rope){p.vy=Math.min(2600,p.vy+(p.dive?7000:weigh(p)[0])*dt);p.ny=Math.min(p.ny+p.vy*dt,floorAt(p.nx,p.ny))}p.x+=(p.nx-p.x)*Math.min(1,16*dt);p.y+=(p.ny-p.y)*Math.min(1,20*dt);const l=p.face>0?p.x+14:p.x-17,h=!p.ground&&!p.rope&&hitS(l,p.y-46,l+3,p.y-12);p.wall=h&&h.k!=='grip'?p.face:0}}
 spinners();rubble(dt);bigTick(dt);crownTick(dt);showOff(dt);if(G.duet&&(G.duet.t+=dt)>4)G.duet=null;
 runMoves(dt);runPulses(dt);runFire(dt);
 for(const f of G.fly){f.t-=dt/SPD;if(f.swap){const q=f.q;if(f.t<=0&&!f.hit&&!f.done&&q.local)fire({k:'swapped',by:q.id,to:f.by.id,ok:!(q.slide||q.dive||safe(q)||q.inv>0||q.out||f.by.out||f.by.tu),a:[q.x,q.y,q.vx,q.prog]})}
  else if(f.t<=0&&!f.hit){const q=f.q;f.hit=q.slide||q.dive||safe(q)?2:1;if(q.out)continue;
  // merch dropped just in time takes the hit instead
  const box=f.hit===1&&G.merch.find(b=>b.by===q.id&&b.t<2&&Math.hypot(b.x-q.x,b.y-q.y)<300);if(box){f.hit=2;G.merch=G.merch.filter(b=>b!==box);burst(box.x,box.y-16,12,'#e0a45c',420);sfx('crate',box)}
  const x=Math.max(0,Math.abs(q.vx)-900);if(f.hit===1&&f.mic&&f.by.A&&!f.by.out){f.by.A.pull=0;if(x&&!calm)for(let i=0;i<16&&G.fx.length<220;i++)G.fx.push({x:q.x+(Math.random()-.5)*30,y:q.y-15-Math.random()*50,vx:(f.by.x-q.x)*(2.2+Math.random()*1.2)+f.by.vx,vy:(f.by.y-q.y)*2.6,r:8+Math.random()*7,t:0,d:.3+Math.random()*.15,col:CH[q.ch].tag,kind:'mist',gr:0})}
  if(f.hit===1&&f.mic&&f.by.local&&!f.by.out){const s=Math.sign(f.by.vx)||f.by.face;f.by.vx=num(f.by.vx+s*(300+x*.6),-HARD,HARD);trick(f.by,x?'Speed steal':'Slingshot')}
  pop(box?'Blocked!':f.hit===2?'Dodged!':f.gum?'Gotcha!':f.bolt?'Zapped!':f.mic?'Yoink!':'Dissed!',q.x,q.y-90,f.hit===2?'#3fd07c':'#ffd42e',62);style(f.hit===1?f.by:q,f.hit===1?50:40);if(f.hit===2)perfect(q);if(f.hit===1){burst(q.x,q.y-40,16,'#ffd42e',420);if(q.id===me)G.shake=.7;if(q.local)f.gum?knock(q,num(f.v+(f.by.x-q.x)/.5,-1300,1300),num((f.by.y-q.y)/.5-GRAV/4,-1000,500),.45,0,'gum',f.by):f.mic?knock(q,Math.sign(f.by.x-q.x)*240,-280,.3,0,'mic',f.by):knock(q,q.vx*.25,-400,.35,0,f.bolt?'bolt':'diss',f.by)}}}
 {const tr=train(G.time);G.merch=G.merch.filter(b=>{b.t+=dt;const hit=tr&&b.y>tr.o.top+14&&b.y<tr.o.bed+40&&b.x>tr.a&&b.x<tr.b;if(hit){burst(b.x,b.y-16,10,'#e0a45c',420);sfx('crate',b)}return!hit&&b.t<40})}
 G.fly=G.fly.filter(f=>f.t>(f.swap&&!f.done?-1.2:-.35));for(const r of G.rings)r.t+=dt;G.rings=G.rings.filter(r=>r.t<.5);
 camera(dt);
 // outside the frame a clock starts. Every machine runs it so everyone sees it, but only the host acts on it
 if(!lone()&&!RIDE&&G.phase==='run'){const z=zoneAt(G.time);for(const p of alive())p.off=!p.tu&&!p.gt&&p.id!==G.cr?.h&&!G.ld?.tu&&Math.max(...far(p,z))>1?p.off+dt:Math.max(0,p.off-dt*2)}
 record();tally(dt);
 if((G.net+=dt)>.04){G.net=0;netState()}
 if(!PARK&&(role==='host'||solo()&&KO))referee(dt)}
function referee(dt){
 if(G.phase==='won'){if((G.wait-=dt)<0){const w=G.ps.find(p=>p.score>=G.goal);if(w){const r=report();send({m:'end',...r});finish(outcome(),r.c||[])}else{resetRound(G.n+1);send({m:'round',n:G.n,s:G.from.at})}}return}
 if(G.cr)return crownJudge();
 if(alive().length>1){const w=alive().filter(p=>p.off>GRACE).sort((a,b)=>b.off-a.off||a.prog-b.prog)[0];if(w)fire({k:'out',id:w.id})}
 const l=lastOnes();if(l)award(l)}
function roundWon(w){G.phase='won';G.wait=3;if(w)style(ours(w)?mine():w,w.score>=G.goal?300:150);if(mine()&&!lone()&&!RIDE&&!(KO===2&&solo()))payRoundEnd(ours(w));bank();if(w)for(let i=0;i<5;i++)burst(w.x,w.y-80,10,LINE[i],560);const s=G.goal>1?'the round':'the match';if(w){banner(G.mode===2?TEAMS[w.tm]+' win '+s:w.id===me?'You win '+s+'!':w.name+' wins '+s,3);sfx(ours(w)||w.inp?'win':'lose')}else banner('Nobody wins '+s,3)}
const outcome=()=>{const w=G.ps.find(p=>p.score>=G.goal);return(w?G.mode===2?TEAMS[w.tm]:w.name:'Somebody')+' won the match'+(G.goal>1?' '+(G.mode===2?[w,G.ps.find(p=>p.tm!==w?.tm)]:G.ps).map(p=>p?.score|0).sort((a,b)=>b-a).join(' to '):'')};
function finish(s,clip){const doneMatch=G.ps.some(p=>p.score>=G.goal),m2=mine(),won=m2?.score>=G.goal;let payNote='';for(const p of G.ps){p.held+=p.hold;p.hold=0}
 if(doneMatch&&m2&&!lone()&&!RIDE&&!(KO===2&&solo())){const l=ranked(G.ps.map(p=>({id:p.id,score:p.score,held:p.held,tal:tal(p)}))),at=l.findIndex(p=>p.id===me),aw=!/Along/.test(prizes(l)[at][0]),res=payMatchEnd({place:G.mode===2?won?1:3:at+1,won,award:aw});recordMatchQuests(tal(m2));if(res.total)payNote='. Earned '+res.total+' coins'+(res.xp?', '+res.xp+' XP':'')+'.'}
 sfx(!doneMatch?'leave':KO===2&&solo()||won?'champ':'beaten');if(pub&&ME&&won&&G.real)ME.owe++;bank();s=(s+earned()).replace(/\.$/,'')+payNote;G.over=true;if(clip)openPodium(clip.length?clip:null);G=null;if(doneMatch)nextMap();chatNew();if(role==='host')seatWaiting();roomView();say(s);if(clip)$('dWin').showModal()}
// ---------- network: the host relays; each player moves their own racer ----------
let peer=null,conns=new Map(),up=null;const PRE='lasttrain-v16-';
// pub: a Quick match room, with strangers in it. quick.js finds them. These codes are for when its waiting line is out of reach:
// every copy of the game knows them, looks in all of them at once, and opens one if nobody is waiting
const OPEN=[...'23456789'].map(n=>'OPEN'+n);let pub=false;
// what a stranger typed as their name never reaches your screen
const nameOf=(id,n)=>!pub?cleanName(n):id===me?cleanName($('name').value):'Rider '+(10+[...String(id)].reduce((a,c)=>(a*31+c.charCodeAt(0))%90,7));
function send(o,skip){if(role==='host'){for(const[id,c]of conns)if(id!==skip&&c.open)c.send(o)}else if(role==='client'&&up?.open)up.send(o)}
// somebody on another screen who stands on a raft or cart moves with it between messages
function carried(p,dt){const t=G.time;for(const c of CART){const x=cartX(c,t),y=cartY(c,t);if(p.nx+13<x||p.nx-13>x+c.w||Math.abs(y-p.ny)>(c.big?40:9))continue;const dx=x-cartX(c,t-dt);p.nx+=dx;p.x+=dx;p.ny=y;return}}
const pack=p=>({id:p.id,x:p.x,y:p.y,vx:p.frz>0?0:p.vx,vy:p.frz>0?0:p.vy,f:p.face,g:p.ground,t:p.onT,l:p.slide,d:p.dive,s:p.stun,i:p.inv,b:p.boosting,r:p.rope&&[p.rope.x,p.rope.y],p:p.prog,h:p.dash>0?p.fd:0,w:p.wr>0,q:p.chg,u:p.pow,o:p.ride>0,m:p.want||0,j:p.hk&&!p.hk.back?(p.hk.at?[p.hk.at.x,p.hk.at.y]:1):0,z:blame(p)});
// k is the sender's clock. An update that took longer than usual is moved ahead by that much, so uneven internet does not show.
function unpack(p,s,k){const l=G.time-num(k,-9,1e5);p.lag=Math.abs(l-p.lag)<.3?p.lag+(l-p.lag)*.08:l;if(p.tu||p.gt)return;const e=num(l-p.lag,-.12,.12);
 p.nx=num(num(s.x,0,MW)+(num(s.vx,-2400,2400)+(s.t?tv():0))*e,0,MW);p.ny=num(s.y,0,MH);if(!s.g&&!s.r)p.ny=Math.min(p.ny+num(s.vy,-2600,2600)*e,floorAt(p.nx,p.ny));
 // on a raft: they stood where it was when they sent this, so move them along with it
 if(s.g){const at=c=>cartX(c,G.time-l),c=CART.find(c=>Math.abs(cartY(c,G.time)-p.ny)<9&&p.nx>at(c)-14&&p.nx<at(c)+c.w+14);if(c)p.nx+=cartX(c,G.time)-at(c)}
 if(Math.hypot(p.nx-p.x,p.ny-p.y)>260){p.x=p.nx;p.y=p.ny}p.vx=num(s.vx,-2400,2400);p.vy=num(s.vy,-2600,2600);p.face=s.f<0?-1:1;p.ground=!!s.g;p.onT=!!s.t;p.slide=!!s.l;p.dive=!!s.d;p.h=p.slide?30:58;p.stun=num(s.s,0,2);p.inv=num(s.i,0,3);p.boosting=!!s.b;{const o=p.rope;p.rope=Array.isArray(s.r)?{x:num(s.r[0],0,MW),y:num(s.r[1],0,MH)}:null;if(p.rope)p.hk=null;else if(o)loose(p,o.x,o.y)}p.prog=num(s.p,-9999,1e7);p.fd=s.h===9?9:num(s.h,-4,4)|0;p.dash=p.fd?.1:0;p.wr=s.w?.1:0;p.ride=s.o?.1:0;p.want=num(s.m,-1,1)|0;if(s.j&&(!p.hk||p.hk.back)&&!p.rope){const a=Array.isArray(s.j)?{x:num(s.j[0],0,MW),y:num(s.j[1],0,MH)}:null;p.hk={at:a,d:60,f:p.face,back:false}}p.chg=num(s.q,0,1);p.pow=num(s.u,0,1);p.zb=num(s.z,0,4)|0}
function netState(){if(role==='solo')return;if(PARK)return parkSend();const m=G.ps.find(p=>p.id===me);if(role==='client'){if(m)send({m:'s',n:G.n,k:G.time,a:[pack(m)]})}else send({m:'s',n:G.n,k:G.time,a:G.ps.map(pack),...crownPack()})}
let libP=null;
function loadPeer(){return libP||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;s.onerror=()=>{libP=null;s.remove();no(Error("Couldn't load the online part. Check your internet connection."))};document.head.append(s)})}
function closeNet(){const p=peer;peer=null;up=null;pub=false;VOTE=WHEEL=null;freshTalk();conns.clear();role='solo';me='h';roster=[];CROWD=[];loadOpt();ready=false;left=0;if(p)p.destroy();RULE=num(+lget('lt-rule',0),0,RULES.length-1)|0;TKT_RULE=lget(TKT_KEY,'1')!=='0';pickMap(lget('lt-map',0))}
function goHome(t){if(RIDE)return endRide();if(G&&!WATCH)bank();sfx(t?'error':'back');if(WATCH)shutTape(null);leavePark(0);closeNet();G=null;busy(false);show('home');say(t)}
const self=id=>({id,name:cleanName($('name').value),ch:pick,ok:false,tr:TRAIL,fl:myFlair()});
const busy=b=>{for(const k of['versus','solo','match','host','join'])$(k).disabled=b};
async function hostRoom(code,strangers=false){code||=Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');busy(true);say('Creating room...');try{await loadPeer()}catch(e){busy(false);return say(e.message)}
 const p=peer=new Peer(PRE+code);pub=strangers;
 p.on('open',()=>{if(peer!==p||role==='host')return;busy(false);role='host';me='h';roster=[{...self('h'),...idCard()}];$('code').textContent=code;if(pub)strangerRules();roomView();say()});
 p.on('connection',c=>{c.on('data',d=>{if(peer===p&&d&&typeof d==='object')fromClient(c,d)});c.on('close',()=>dropClient(c));c.on('error',()=>dropClient(c))});
 p.on('disconnected',()=>{if(peer===p&&!p.destroyed)setTimeout(()=>{if(peer===p&&p.disconnected&&!p.destroyed)p.reconnect()},2000)});
 p.on('error',e=>{if(peer!==p)return;if(role==='host')say('Connection problem: '+e.type);else if(pub&&e.type==='unavailable-id'){closeNet();quick(QM)}else goHome("Couldn't create a room ("+e.type+'). Try again.')})}
function fromClient(c,d){
 if(d.m==='hello'){if(conns.has(c.peer))return;const full=roster.length>=4||racing();if(full&&(pub||CROWD.length>3)){c.send({m:'no',why:racing()?'That match already started. Try again when it ends.':'That room is full.'});setTimeout(()=>c.close(),500);return}
  if(barred(d.u)||KICKED.has(d.u)){c.send({m:'no',why:'That room is full.'});setTimeout(()=>c.close(),500);return}
  const q={id:c.peer,u:goodId(d.u),k:String(d.k||'').slice(0,40),name:nameOf(c.peer,d.name),ch:num(d.ch,0,NCH-1)|0,ok:false,tr:num(d.tr,0,TRAILS.length-1)|0,fl:cleanFlair(d.fl)};conns.set(c.peer,c);
  // no seat left, or the race is on: they watch
  if(full){CROWD.push({...q,late:1});if(racing()){c.send(roomMsg());c.send({...startMsg(G.ps.map(p=>({id:p.id,name:p.nm,ch:p.ch,tr:p.pt,fl:p.fl,tm:p.tm,bot:p.bot}))),z:catchUp()})}else sync()}else{roster.push(q);if(pub)left=Math.max(left,15);roomView()}return}
 if(conns.get(c.peer)!==c)return;
 if(d.m==='pick'){const q=roster.find(q=>q.id===c.peer);if(q&&!racing()){q.ch=num(d.ch,0,NCH-1)|0;q.ok=d.ok===true;q.tr=num(d.tr,0,TRAILS.length-1)|0;q.fl=cleanFlair(d.fl);sync()}return}
 if(d.m==='say'){const n=performance.now(),o=typeof d.i==='number'?{i:num(d.i,0,LINES.length-1)|0}:!pub&&typeof d.t==='string'?{t:d.t.slice(0,160)}:null;if(!o||n-(c.sayAt??-1e4)<600)return;c.sayAt=n;hearRoom(c.peer,o);return send({m:'say',id:c.peer,...o},c.peer)}
 if(d.m==='vote')return castVote(c.peer,d.i);
 if(d.m==='seat')return takeSeat(c.peer,d.w===1);
 if(d.m==='pair'){if(!pub&&!racing()){PAIR=(PAIR+1)%3;sync()}return}
 if(!racing()){if(d.m==='y')parkFrom(c,d);else if(d.m==='ev'&&d.y===1&&evOk(c,d.e)){if(PARK)applyEv(d.e);send({m:'ev',e:d.e,y:1},c.peer)}return}
 if(d.m==='back')return grantBack(c.peer);
 if(d.m==='s'&&d.n===G.n){const p=G.ps.find(p=>p.id===c.peer);if(p&&d.a?.[0])unpack(p,d.a[0],d.k)}
 else if(d.m==='ev'&&!d.y&&evOk(c,d.e)){applyEv(d.e);send({m:'ev',e:d.e},c.peer)}}
// is this something a player may tell everybody? Then it gets their own name on it
function evOk(c,e){if(!e||!['box','mic','bass','diss','merch','trip','tackle','swap','swapped','sp','atk','part','brk','tube','pull','emo'].includes(e.k))return false;
  // real play peaks near 4 of these a second; without a limit one player could flood everyone's screen
  const n=performance.now();c.ev=Math.min(20,(c.ev??20)+(n-(c.evAt??n))/200);c.evAt=n;if(c.ev<1)return false;c.ev--;
  e.by=c.peer;if(e.k==='tube'){const q=G.ps.find(p=>p.id===c.peer);const T=CHUTES[e.i|0];if(!T||!q||Math.hypot(q.nx-T.x,q.ny-T.y)>1100)return false}return true}
function dropClient(c){if(conns.get(c.peer)!==c)return;const id=c.peer,who=roster.find(r=>r.id===id);conns.delete(id);roster=roster.filter(r=>r.id!==id);const seen=CROWD.some(r=>r.id===id);CROWD=CROWD.filter(r=>r.id!==id);
 if(!racing()){roomView();return}if(seen)return;
 // a computer takes over from whoever leaves, where computers are welcome
 const q=G.ps.find(p=>p.id===id);if(filled()&&q){Object.assign(q,{bot:true,local:true,name:NAMES[q.ch],nm:NAMES[q.ch]});return send({m:'left',id,b:1})}G.ps=G.ps.filter(p=>p.id!==id);G.fly=G.fly.filter(f=>f.q.id!==id&&f.by.id!==id);send({m:'left',id});if(G.ps.length<2)finish((who?.name||'A player')+' left the match.')}
// a list: strangers. The first of these rooms that answers is yours, and if none does, you open one
async function joinRoom(list){const one=$('joinCode').value.trim().toUpperCase(),any=Array.isArray(list);if(!any)list=[one];if(!any&&!/^[A-Z2-9]{5}$/.test(one)){sfx('error');return say('Enter the 5-character room code.')}
 busy(true);say(any?'Looking for players...':'Joining...');try{await loadPeer()}catch(e){busy(false);return say(e.message)}
 pub=any;const p=peer=new Peer(),wait=[],free=[];let n=list.length;
 const none=t=>{if(peer!==p||role==='client')return;clearTimeout(late);if(!any)return goHome(t);const c=free.sort()[0];closeNet();c||social()?hostRoom(c,true):goHome('Every room is busy right now. Try again in a minute.')},
  late=setTimeout(()=>none("Couldn't reach that room. Some networks block direct connections."),any?6000:15000),gone=()=>{if(!--n)none('No room with that code.')},
  ask=()=>{if(!up&&(up=wait.shift()||null))up.send({m:'hello',name:cleanName($('name').value),ch:pick,tr:TRAIL,fl:myFlair(),...idCard()})},skip=()=>{up=null;gone();ask()};
 p.once('open',()=>{if(peer===p)for(const code of list){const c=p.connect(PRE+code,{reliable:true,serialization:'json'});c.on('open',()=>{if(peer!==p||role==='client')return c.close();wait.push(c);ask()});
  c.on('data',d=>{if(peer!==p||c!==up||!d||typeof d!=='object')return;if(any&&d.m==='no'&&role!=='client')return skip();if(d.m==='room'&&role!=='client'){clearTimeout(late);busy(false);role='client';me=p.id;$('code').textContent=code;for(const o of wait)o.close();say()}fromHost(d)});
  c.on('close',()=>{if(peer!==p||c!==up)return;if(any&&role!=='client')return skip();clearTimeout(late);goHome('The host closed the room.')})}});
 p.on('error',e=>{if(peer!==p||role==='client')return;if(e.type==='peer-unavailable'){const c=/OPEN\d/.exec(e.message);if(c)free.push(c[0]);return gone()}clearTimeout(late);goHome("Couldn't connect ("+e.type+').')})}
function fromHost(d){
 const L=a=>a.slice(0,4).map(r=>({id:String(r.id),name:nameOf(String(r.id),r.name),ch:num(r.ch,0,NCH-1)|0,ok:r.ok===true,tr:num(r.tr,0,TRAILS.length-1)|0,fl:cleanFlair(r.fl),tm:num(r.tm,0,1)|0,bot:r.bot===true,u:goodId(r.u),k:String(r.k||'')}));
 if(d.m==='no')return goHome(String(d.why).slice(0,80));if(role!=='client')return;if(d.m==='say')return hearRoom(String(d.id),d);if(d.m==='wheel'){leavePark(1);return spin(num(d.w,0,1)|0)}if(d.m==='y')return parkSee(d);
 if((d.m==='room'||d.m==='start'&&!racing())&&Array.isArray(d.r)){pub=d.q===1;RULE=num(d.h,0,RULES.length-1)|0;TKT_RULE=!pub&&d.tk===1;readSetup(d.o);WATCH?WATCH.back=num(d.v,0,MAPS.length-1)|0:pickMap(d.v)}
 if(d.m==='room'&&Array.isArray(d.r)){roster=L(d.r);CROWD=Array.isArray(d.w)?L(d.w):[];readVote(d.y);const q=roster.find(q=>q.id===me);if(racing())G=null;else if(q&&(PARK||!$('room').hidden)){q.ch=pick;q.ok=ready}if(q)ready=q.ok;left=num(d.t,0,30);roomView()}
 else if(d.m==='start'&&Array.isArray(d.r)){begin(L(d.r));comeIn(d.z)}
 else if(!G)return;
 else if(d.m==='s'&&Array.isArray(d.a)){if(d.n===G.n)for(const s of d.a){const p=G.ps.find(p=>p.id===s?.id);if(p&&!p.local)unpack(p,s,d.k)}crownRead(d.c)}
 else if(d.m==='ev'){if(!d.y===!PARK)applyEv(d.e)}
 else if(d.m==='round')resetRound(d.n|0,Number.isFinite(d.s)?from(d.s):undefined);
 else if(d.m==='rend'&&Array.isArray(d.sc)){for(const[id,s]of d.sc){const p=G.ps.find(p=>p.id===id);if(p)p.score=num(s,0,9)}roundWon(G.ps.find(p=>p.id===d.w))}
 else if(d.m==='left'&&d.b===1){const p=G.ps.find(p=>p.id===d.id);if(p){p.bot=true;p.name=p.nm=NAMES[p.ch]}}
 else if(d.m==='left'){G.ps=G.ps.filter(p=>p.id!==d.id);G.fly=G.fly.filter(f=>f.q.id!==d.id&&f.by.id!==d.id)}
 else if(d.m==='end')finish(outcome(),readBack(d)||[])}
// ---------- arcade lobby: move a cursor, lock in, and a countdown starts the race once everyone has ----------
let left=0,ready=false;
const allIn=()=>enough()&&roster.every(q=>q.ok);
function roomView(){if($('room').hidden&&!WATCH&&!PARK)show('room');sync()}
function sync(){if(role==='host'&&pub&&!racing()&&!VOTE&&!WHEEL)newVote();lobby();options();votes();chatPage();if(role==='host'){left=WHEEL?0:pub&&roster.length<2?left||20:allIn()?Math.min(left||5,5):pub?left||25:0; // with strangers, nobody can hold up the start
 send(roomMsg())}const net=role!=='solo',n=roster.length;
 cursors();seats();$('codeBox').hidden=!net||pub;$('invite').hidden=!net||pub||!/^http/.test(location.protocol);$('invite').textContent='Copy invite link';$('start').hidden=role!=='host'||!enough()||pub&&n>1;watchers();
 $('lock').textContent=ready?'Change racer':'Lock in';$('lock').classList.toggle('alt',ready);$('lock').hidden=net&&!roster.some(q=>q.id===me);
 $('parkBtn').hidden=!!WHEEL||KO===2&&!net||!roster.some(q=>q.id===me);chatShow();if(KO===2&&!net)return party();
 $('roomNote').textContent=!net?(ready?'Doors closing...':'Press Enter or tap your racer again to race.'):n<2&&pub?'Looking for racers. When the clock runs out, computers take the empty seats.':!roster.some(q=>q.id===me)?'You are watching. Take a seat to race.':n<2&&!ready?(enough()?'Lock in to race the computers, or send':'You need 2 to 4 players. Send')+' friends the '+($('invite').hidden?'code.':'invite link.'):left&&(!pub||allIn())?'Doors closing...':pub?'Pick your racer and lock in. The race starts when the clock runs out.':ready?'Waiting for the others to lock in.':'Lock in when you are ready. The match starts once everybody has.';parkBar()}
function tellPick(){const q=roster.find(q=>q.id===me);if(q){q.ch=pick;q.ok=ready;q.tr=TRAIL;q.fl=myFlair()}if(role==='client')up?.send({m:'pick',ch:pick,ok:ready,tr:TRAIL,fl:myFlair()});sync()}
function lockIn(on){if(racing()||on===ready||$('room').hidden&&!PARK||$('lock').hidden)return;ready=on;if(role==='solo')left=on?1.3:0;if(on){sfx('lock');sfx('tag'+pick,undefined,1,.2)}else sfx('unlock');tellPick()}
// what a room tells everybody in it, and what they get when the race starts
const rulesMsg=()=>({v:WATCH?WATCH.back:MAPI,h:RULE,tk:!pub&&TKT_RULE?1:0,q:+pub,o:[OPT.mode,OPT['goal'+OPT.mode],OPT.fill,OPT.lvl,PAIR,OPT.frm,OPT.off,OPT.maps]}),roomMsg=()=>({m:'room',r:roster,t:left,w:CROWD,y:VOTE&&[...VOTE.m,VOTE.v],...rulesMsg()}),startMsg=r=>({m:'start',r,...rulesMsg()});
function launch(){leavePark(1);if(role==='host'&&pub&&VOTE)return callVote();if(WATCH)shutTape(null);left=0;chatPicks();const l=role==='host'?lineup(roster):roster;send(startMsg(l));begin(l)}
function countdown(d){if(racing()||$('room').hidden&&!WATCH&&!PARK)return;if(left){const o=Math.ceil(left);left=Math.max(role==='client'?.001:0,left-d);if(Math.ceil(left)<o&&left<5&&role!=='solo')sfx('tick');if(!left)return launch()}
 const n=roster.filter(q=>q.ok).length,b=+lget(bk(),0),s=left?'00:'+String(Math.floor(left)).padStart(2,'0')+':'+String(Math.floor(left%1*100)).padStart(2,'0'):role!=='solo'?n+'/'+roster.length+' READY':KO?goalAt()>1?'FIRST TO '+goalAt():KINDS[kind()].toUpperCase():b?'BEST '+b.toFixed(2):'00:00:00';if($('led').textContent!==s)$('led').textContent=s;if(PARK)parkBar()}
function next(at,dx,dy){const a=CARDS[at].b,rows=[...new Set(CARDS.slice(0,PICKS).map(o=>o.b.offsetTop))],y=rows[(rows.indexOf(a.offsetTop)+dy+rows.length)%rows.length],off=i=>Math.abs(CARDS[i].b.offsetLeft-a.offsetLeft);
 return dy?CARDS.map((o,i)=>i).filter(i=>i<PICKS&&CARDS[i].b.offsetTop===y).reduce((m,i)=>off(i)<off(m)?i:m):(at+dx+PICKS)%PICKS}
function nudge(dx,dy){choose(next(pick,dx,dy));CARDS[pick].b.focus();CARDS[pick].b.scrollIntoView({block:'nearest'})}
addEventListener('keydown',e=>{if($('room').hidden||$('menu').hidden||topPage())return;if(KO===2&&solo())return partyKey(e);const k={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[e.code];
 if(k){e.preventDefault();nudge(...k)}else if(e.code==='Escape'){if(ready)lockIn(false)}else if(e.code==='KeyP'&&!e.repeat){e.preventDefault();enterPark()}else if(e.code==='KeyC'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){e.preventDefault();openChat()}else if((e.code==='Enter'||e.code==='Space')&&document.activeElement===document.body&&!e.repeat){e.preventDefault();lockIn(true)}});
let padWas={};
function padBtns(q,n){const b=i=>q.buttons[i]?.pressed,x=q.axes[0]||0,y=q.axes[1]||0;if(x<-.5||b(14))n.l=1;if(x>.5||b(15))n.r=1;if(y<-.5||b(12))n.u=1;if(y>.5||b(13))n.d=1;if(b(0)||b(9))n.a=1;if(b(1))n.b=1;if(b(9))n.st=1;if(b(8))n.bk=1;if(b(3))n.y=1;if(b(2))n.x=1;if(b(4))n.q=1;if(b(5))n.e=1;return n}
function padNow(){const n={};for(const q of pads())if(q)padBtns(q,n);return n}
function menuPads(){if(WAITKEY?.d==='pad')return padWait();const n=padNow();
 const hit=k=>+!!(n[k]&&!padWas[k]);if(PINGED&&(hit('y')||hit('bk'))&&pingDo(!!hit('y'))){padWas=n;return}const open=topPage(),x=hit('r')-hit('l'),y=hit('d')-hit('u');
 if(open){if(hit('b')||hit('st'))open.close();else if(open.id==='dOpts'&&(hit('q')||hit('e')))optStep(hit('e')-hit('q'));else if(open.id==='dBoard'){if(y)$('bList').scrollBy({top:y*150});if(x)open.dispatchEvent(new KeyboardEvent('keydown',{code:x>0?'ArrowRight':'ArrowLeft'}));if(hit('q')||hit('e'))showBoard(bKind,bWho==='all'?'friends':'all')}else if(x||y)steer(x,y);else if(hit('a')){const e=document.activeElement;e.bump?e.bump(1):e.click()}}else if($('room').hidden){if(x)walk(x);else if(hit('a')||hit('st'))cabEl[cabAt()].click();else if(hit('y')||hit('bk'))$('optsBtn').click()}
 else if(KO===2&&solo())partyPads();
 else{if(hit('q'))VOTE?voteFor(VOTE.v[me]===0?1:0):cycle('map');if(hit('y'))openChat();if(hit('x'))enterPark();if(hit('e'))lone()||pub?cycle('trail'):$('setup').click();if(hit('l'))nudge(-1,0);if(hit('r'))nudge(1,0);if(hit('u'))nudge(0,-1);if(hit('d'))nudge(0,1);if(hit('a'))lockIn(true);if(hit('b'))ready?lockIn(false):goHome()}padWas=n}
$('invite').onclick=()=>{// inside someone else's page (itch.io) the address is not one a friend can open, and copying may be blocked
 const u=(window!==top?'https://richoffyarts.github.io/last-train/':location.href.split('#')[0])+'#'+$('code').textContent,done=()=>{$('invite').textContent='Link copied';sfx('copy')};
 (navigator.clipboard?.writeText(u)||Promise.reject()).then(done).catch(()=>{const t=document.createElement('textarea');t.value=u;document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();ok?done():prompt('Copy this link',u)})};
$('start').onclick=()=>{if(enough())launch()};
// ---------- input: keyboard, controller and touch feed the same actions ----------
// two keys for each move, and which buttons of a controller do what. The settings can change both. Up jumps too
const KEY={KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',Space:'jump',KeyX:'hook',KeyJ:'hook',KeyV:'boost',KeyL:'boost',KeyC:'item',KeyK:'item',KeyZ:'sp',KeyI:'sp',KeyF:'flash',KeyT:'emote',KeyU:'emote'},PADB={jump:[0],hook:[2,5],boost:[7,6],item:[1],sp:[3],flash:[4],emote:[11]};
const kb={},tp={},gp={},tap={};let prev={},tickN=0;
// Some embedded pages forbid controllers and throw. Ask once, then carry on without them.
let pads=()=>{try{return navigator.getGamepads?.()||[]}catch{pads=()=>[];return[]}};
const ACT=['l','r','down','up','jump','hook','item','boost','sp','flash','emote'];
function padIn(g,o){const b=i=>g.buttons[i]?.pressed,x=g.axes[0]||0,y=g.axes[1]||0;
 if(x<-.35||b(14))o.l=1;if(x>.35||b(15))o.r=1;if(y>.55||b(13))o.down=1;if(y<-.5||b(12))o.up=1;for(const a in PADB)if(PADB[a].some(b))o[a]=1;return o}
// what is held down now becomes one-off presses. q is what was held a moment ago
function feed(o,now,q,id=me){pickEmote(now,q,i=>{if(G&&!WATCH)fire({k:'emo',by:id,i})});o.l=now.l;o.r=now.r;o.down=now.down;o.up=now.up;o.hold=now.jump;o.hook=now.hook;o.boost=now.boost;o.uh=now.item;
 if(now.jump&&!q.jump)o.jump=.17;if(now.hook&&!q.hook)o.cast=1;if(now.item&&!q.item)o.use=1;if(now.sp&&!q.sp)o.sp=1;
 // a flash step goes the way you hold when you press the button. 9 is no way at all: you dodge where you are
 if(now.flash&&!q.flash)o.dash=(now.r?1:0)-(now.l?1:0)+(now.up?-3:now.down?3:0)||9;
 for(const a of ACT)q[a]=now[a]}
function readInput(){tickN+=1/slowmo(); // fingers do not slow down with the race
 if(KO===2&&solo())return partyInput();for(const k in gp)delete gp[k];for(const g of pads())if(g)padIn(g,gp);for(const k in gp){DEV='pad';break}
 const now={},up=tap.up||Object.keys(KEY).some(k=>KEY[k]==='up'&&kb[k]);for(const a of ACT){now[a]=Object.entries(KEY).some(([k,v])=>v===a&&kb[k])||tp[a]||gp[a]||tap[a]?1:0;delete tap[a]}if(up)now.jump=1;sticky(now,mine());feed(inp,now,prev)}
addEventListener('keydown',e=>{if(e.code==='KeyM'&&(e.target.tagName!=='INPUT'||e.target.type==='range'))setMute(!muted);const two=KO===2&&solo();if($('race').hidden||held()||topPage()||!(two?KEY2:KEY)[e.code]||e.ctrlKey||e.metaKey)return;e.preventDefault();$('race').classList.remove('touch');if(!e.repeat){kb[e.code]=1;tap[two?e.code:KEY[e.code]]=1}});
addEventListener('keyup',e=>{delete kb[e.code]});addEventListener('blur',()=>{for(const k in kb)delete kb[k];for(const k in tp)delete tp[k]});
if(matchMedia('(pointer:coarse)').matches)$('race').classList.add('touch');
addEventListener('touchstart',()=>{$('race').classList.add('touch');DEV='touch'},{passive:true});
for(const b of document.querySelectorAll('.tb')){const a=b.dataset.a;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);tp[a]=1;tap[a]=1};b.onpointerup=b.onpointercancel=()=>delete tp[a];
 // slide off the emote button to pick one of the other three
 if(a==='emote'){let at=null;b.addEventListener('pointerdown',e=>at=[e.clientX,e.clientY]);b.onpointermove=e=>{if(!at||!tp[a])return;const x=e.clientX-at[0],y=e.clientY-at[1];if(Math.hypot(x,y)<26)return;at=null;SWIPE=Math.abs(x)>Math.abs(y)?x<0?1:3:y<0?2:0}}}
{let sx=0,sy=0,id=null;const s=$('stick'),k=$('knob'),off=()=>{id=null;delete tp.l;delete tp.r;delete tp.down;delete tp.up;k.style.transform=''};
 s.onpointerdown=e=>{e.preventDefault();id=e.pointerId;s.setPointerCapture(id);sx=e.clientX;sy=e.clientY};
 s.onpointermove=e=>{if(e.pointerId!==id)return;const x=e.clientX-sx,y=e.clientY-sy;x<-14?tp.l=1:delete tp.l;x>14?tp.r=1:delete tp.r;y>30?tp.down=1:delete tp.down;y<-30?tp.up=1:delete tp.up;k.style.transform='translate('+num(x,-44,44)+'px,'+num(y,-44,44)+'px)'};
 s.onpointerup=s.onpointercancel=off}
addEventListener('contextmenu',e=>{if(!$('race').hidden)e.preventDefault()});
