// ---------- practice menu: change the rules, then pick what the rivals do ----------
// Every setting is the index of a choice below. Nothing here reaches an online race.
const PLACES=[...LASTSTOP.places],
 RATE=[.5,.75,1,1.25,1.5],PACE=[.84,.95,1.05],GIFTS=Object.keys(ITEMS),NAMES=CH.map(k=>k.n),
 PR0={at:0,spd:2,mo:0,boost:0,sp:0,item:0,safe:0,train:0,mode:1,n:0,who:0,lvl:1,dodge:0,fight:0,gift:0},
 SIDES=[[['ch','Racer',NAMES.slice(0,PICKS)],['at','Start from',PLACES],['spd','Game speed',RATE.map(r=>r*100+'%')],['mo','Your speed',['Builds up','Always max']],['boost','Boost',['Runs out','Never runs out']],['sp','Special move',['Recharges','Always ready']],['item','Power-up',['From mixtapes',...GIFTS.map(k=>ITEMS[k])]],['safe','When you get hit',['You fall','Nothing happens']],['train','Trains',['On','Off']]],
  [['n','How many',['1','2','3']],['who','Racer',['Mixed',...NAMES]],['lvl','Their speed',['Easy','Normal','Hard']],['dodge','Dodge attacks',['Never','Sometimes','Always']],['fight','Attack',['Never','With specials','With power-ups','With both']],['gift','Their power-up',['Random',...GIFTS.map(k=>ITEMS[k])]]]],
 MODES=['Nobody','Stand still','Hop and slide','Race you'],LEN={...Object.fromEntries(SIDES.flat().map(([k,,l])=>[k,l.length])),mode:4};
// KO: a real race against the computer, with the frame, the rounds and rivals who fight anyone. It keeps its own settings.
let PR,KO=0,side=0,stale=0;const base=()=>KO===2?{...PR0,mode:0}:KO?{...PR0,mode:3,n:2,dodge:1,fight:3}:PR0,PKEY=()=>['lt-prac','lt-ko','lt-party'][KO|0];
function rules(ko){KO=ko;PR={...base()};try{const s=JSON.parse(lget(PKEY(),'{}'));for(const k in PR0)PR[k]=num(s?.[k]??PR[k],0,LEN[k]-1)|0}catch{}if(ko)PR.mode=ko===2?0:3}
rules(0);
const solo=()=>role==='solo',held=()=>$('dPrac').open,rate=()=>SPD*(solo()?RATE[PR.spd]:1)*slowmo();
// lap records only count under the normal rules
const easy=()=>PR.spd<2||PR.mo||PR.boost||PR.sp||PR.item||PR.safe||PR.train;
// a waiting place on the loop: where it is, how far round, and which way the race goes there
function spot(i){const[x,y]=SPOTS[i];let b=1e9,at=0,f=1;for(const s of SEG){const t=num((x-s.a)*s.ux+(y-60-s.b)*s.uy,0,s.l),e=Math.hypot(s.a+s.ux*t-x,s.b+s.uy*t-y+60);if(e<b){b=e;at=s.at+t;f=s.ux<-.5?-1:1}}return{x,y,at,f}}
const startPos=()=>solo()&&PR.at&&PR.at<=SPOTS.length?spot(PR.at-1):{x:START[0],y:START[1],at:START[0]-PATH[0][0],f:1};
// rivals who wait take the next free spot ahead of you, facing you
function place(d){const m=G.ps[0].prog,o=SPOTS.map((_,i)=>spot(i)).map(o=>{while(o.at<m+200)o.at+=LOOP;return o}).filter(o=>!G.ps.some(q=>q!==d&&q.dummy&&Math.hypot(q.x-o.x,q.y-o.y)<90)).sort((a,b)=>a.at-b.at)[0];if(o)Object.assign(d,{x:o.x,y:o.y,nx:o.x,ny:o.y,ox:o.x,oy:o.y,vx:0,vy:0,face:-o.f,stun:0,inv:0,ground:true,rope:null,hk:null,prog:o.at,A:null})}
const crew=()=>Array.from({length:PR.mode?PR.n+1:0},(_,i)=>{const ch=PR.who?PR.who-1:(pick+3+i*5)%NCH;return{id:'target'+(i||''),name:NAMES[ch],ch}});
// new rivals join where you are
function recruit(){const m=G.ps[0];if(KO){G.ps=lineup([m]).map((d,i)=>i?racer(d,i):m);return again()}G.fly=[];G.atk=[];G.pulse=[];G.zones=[];G.fires=[];G.ps=[m,...crew().map((d,i)=>{const p=racer(d,i+1);spawn(p,m.x,m.ground?m.y:floorAt(m.x,m.y),m.prog);p.face=m.face;p.inv=.8;return p})];for(const p of G.ps)if(p.dummy)place(p)}
function again(){if(RIDE)return;sfx('again');for(const p of G.ps)p.score=0;resetRound(0);G.time=-1}
// Drives a racer round any map with the same buttons a person has: along the road, down the shaft at its end or up the tube, and into the next one.
// Even-numbered rivals keep to the floor and drop into side roads, odd ones jump the gaps and hook along the beams.
function drive(p){const d=p.dr||={n:0,w:0,h:0,s:0},{x,y}=p,n=(gates(p),d.n++),hi=p.hi??p.i%2,m=((p.prog%LOOP)+LOOP)%LOOP,o={};
 let i=SEG.findLastIndex(s=>s.at<=m),w=SEG[i];const next=()=>SEG[i=(i+1)%SEG.length],flat=s=>Math.abs(s.ux)>.3;
 // the tube: most of them swing at it, better ones more often. The rest take the speaker
 const T=CHUTES.find(T=>Math.abs(x-T.x)<1700&&(!T.sw||phase(p)===T.sw)&&y>T.y-300&&y<T.y+900&&(x-T.x)*T.in>-400);if(T){const z=(x-T.x)*T.in,a=T.in>0?'l':'r',b=T.in>0?'r':'l';d.sw??=Math.random()<[.4,.7,.95][PR.lvl];if(climb(p,o))return o;o[a]=z>0;o[b]=!o[a];o.b=p.meter>.25;
  if(p.rope||p.hk&&!p.hk.back)o.h=1;else if(d.sw&&p.ground&&(aim(p)?.x-T.x)*T.in<840)o.h=1;else if(p.sw>0&&!p.ground&&p.vy>0&&p.air>0)o.j=1;return o}d.sw=undefined;
 // close enough to the end of the road to think about the shaft
 if(flat(w)){let j=(i+1)%SEG.length;const e=w.a+w.ux*w.l;if(!flat(SEG[j])&&Math.abs(x-e)<(MAP.half||7)*100+20)w=next()}
 if(!flat(w)){const up=w.uy<0,c=w.a;while(!flat(w))w=next();const out=Math.sign(w.ux),end=w.b+60;
  if(up){if(y<=end+30&&(!p.ct||y<=end)&&y>end-900&&(p.ground||(x-c)*out>0)){o[out>0?'r':'l']=1;o.b=p.meter>.25;return o}
   climb(p,o);return o}
  // falling: stay off the ledges, then turn round just before the floor so the corner ramp throws you out
  if(p.ground&&y<end-300){const s=ONE.find(s=>Math.abs(s.y-y)<3&&x>s.x-20&&x<s.x+s.w+20);if(s&&s.w<800){const r=c>s.x+s.w/2;o.r=r;o.l=!r}else{const q=Math.sign(c-x)||1;o.r=q>0;o.l=q<0}return o}
  if(y<end-420){const X=c-out*120;o.r=X>x+40;o.l=X<x-40;return o}o[out>0?'r':'l']=1;return o}
 const dir=Math.sign(w.ux),left=(w.a+w.ux*w.l-x)*dir,shaftNext=!flat(SEG[(i+1)%SEG.length]);
 o.r=dir>0;o.l=!o.r;o.b=p.meter>.25&&!p.rope;
 // not getting anywhere: back off and jump
 if(Math.abs(x-(d.x??1e9))>90||Math.abs(y-(d.y??0))>160){d.x=x;d.y=y;d.s=0}else if(++d.s>50){o.j=n%14===0;if(d.s%120<34){o.r=dir<0;o.l=dir>0}}
 const v=Math.abs(p.vx),f=x+dir*(60+v*.14),low=S.some(s=>!s.off&&s.k==='low'&&(dir>0?f>s.x-30&&x<s.x+s.w+20:f<s.x+s.w+30&&x>s.x-20)&&y>s.y&&y<s.y+s.h+90),
  wall=S.some(s=>!s.off&&s.k!=='grip'&&s.k!=='low'&&(dir>0?s.x>x&&s.x<f+40:s.x+s.w<x&&s.x+s.w>f-40)&&s.y<y-14-(p.grade*dir<0?Math.abs(p.grade)*(f-x)*dir+30:0)&&s.y+s.h>y-50&&!s.e);
 if(low)o.d=1;else if(p.ground&&wall)o.j=1;if(p.wall&&!p.ground){const s=wallAt(p,p.wall);
  // something that hangs from above: drop and go under it
  if(s&&floorAt(p.x+p.wall*30,s.y+s.h+4)-s.y-s.h>90){o.r=o.l=0}else{o.j=d.w++%10===0;o.r=p.wall>0;o.l=!o.r}}
 // a gap in the floor: odd ones jump it, the others see where it leads
 if(!low&&!(shaftNext&&left<900)){const q=x+dir*(50+v*.1),drop=floorAt(q,y-30)-y;const rail=TR&&Math.abs(y-TR.bed)<20&&q>TR.a-700&&q<TR.b;if(p.ground&&drop>220&&(hi||drop>2600)&&!(rail&&(train(G.time)||trainSoon(G.time))))o.j=1;else if(!p.ground&&!p.rope&&p.vy>60&&p.air>0&&hi&&floorAt(x+dir*v*.22,y)-y>330&&n%3===0)o.j=1}
 // a door that shut a moment ago: over the roof instead
 if(PART.some(q=>q.k==='door'&&since(q.i)>.25&&since(q.i)<SHUTS-.4&&(q.x-x)*dir>0&&(q.x-x)*dir<620&&y>q.y-40&&y<q.y+q.h+10)&&(p.ground||p.vy>-260&&p.air>0))o.j=1;
 {const tr=train(G.time),X=tr&&tr.o!==TR&&tr;if(p.onT&&X){if(X.o.sig.some(s=>s-x>-50&&s-x<(X.v+v)*.3+80)){o.d=1;o.j=0}}
  else if(TR&&y>TR.top+20&&y<TR.bed+20&&p.ground&&!low&&(X?X.f-x>-460&&x>X.a:x>TR.a-700&&x<TR.b&&(tr||trainSoon(G.time)&&!bigSoon(G.time))))o.j=1}
 if(RAIL&&Math.abs(y-RAIL[2])<400&&(p.ground?(x-RAIL[dir>0?0:1])*dir>-110&&(x-RAIL[dir>0?1:0])*dir<30:x>RAIL[0]-60&&x<RAIL[1]+60&&p.vy>100&&p.air>0))o.j=1;
 // the wave: slow down, a double jump as it arrives, then stay in the middle. Better ones manage it more often
 if(MAP.boa){const w=waveAt(G.time);if(!w)d.sf=undefined;else if(p.ct?.big){const q=cartX(p.ct,G.time)+p.ct.w*.55-x;o.l=q<-40;o.r=q>40;o.b=o.j=0;return o}
  else if((d.sf??=Math.random()<[.4,.7,.95][PR.lvl])&&y>lowRoad(x)-400&&y<lowRoad(x)+30){const gap=w.x-x,q=gap/Math.max(200,DAM.v+p.vx);if(gap>-40&&gap<900){o.l=o.r=o.b=0;if(p.ground?q<.68:q<.4&&p.vy>-120&&p.air>0)o.j=1;return o}}}
 // a vine across a gap: jump for it, and let go near the top of the swing
 if(p.rope?.v){o.j=(x-p.rope.x)*dir>p.rope.l*.62&&n%4===0;return o}
 if(p.ground&&PART.some(q=>q.k==='vine'&&q.q===dir&&q.y<y&&q.y>y-900&&(q.x-x)*dir>260&&(q.x-x)*dir<660))o.j=1;
 if(hi&&!low&&!(shaftNext&&left<1200)){const up=S.some(s=>s.k==='grip'&&s.y<y-100&&s.y>y-660&&(s.x+s.w/2-x)*dir>0&&(s.x+s.w/2-x)*dir<700);if(p.ground&&up&&n%30===0)o.j=1;if(!p.ground&&!p.rope&&p.vy>-300&&up)d.h=1;
  if(p.rope){o.h=1;if((x-p.rope.x)*dir>p.rope.l*.45||p.rope.t>1.2){o.h=d.h=0;o.j=1}}else if(d.h){o.h=1;if(p.ground||p.hk?.back)o.h=d.h=0}}
 return o}
// computer racers sometimes hold it for a full charge, more often on Hard
function press(p,c){c.use=1;if(STRONG.test(p.item)&&!(p.pow>0)&&Math.random()<[.15,.35,.6][PR.lvl]){p.press=SPD*1.15;c.uh=1}}
function think(p,dt){if(RIDE)return rideBot(p,dt);if(PARK)return p.c||=ctl();const c=p.c||=ctl(),far=q=>Math.hypot(q.x-p.x,q.y-p.y),H=KO&&holder(),m=KO?(H&&H!==p&&!gone(H)&&far(H)<1500?H:alive().filter(q=>q!==p&&!ally(p,q)&&!gone(q)).sort((a,b)=>far(a)-far(b))[0]):G.ps[0],o=PR.mode===3?drive(p):{};if(KO)botPlan(p,o,H,dt);
 if(PR.mode===2){const u=(G.time+p.i*.9)%2.8;o.j=u<.1||u>.62&&u<.7;o.d=u>1.6&&u<2.4}
 // see an attack coming, decide once whether to do something about it, then give the same answer a person would. In a race that depends on how fast they are
 const w=PR.dodge&&threat(p);let dash=0;if(w&&w.o!==p.th){p.th=w.o;p.wise=Math.random()<(PR.dodge>1?1:KO?[.15,.45,.85][PR.lvl]:.5)}
 if(w&&p.wise){if(w.how==='slide'||w.dir===2){if(w.t<.24){o.d=1;o.j=0}}else if(w.how==='jump'||w.k==='under'){if(w.t<.2){o.d=0;o.j=p.ground}}else if(w.t<.07)dash=p.face-(Math.random()<.4?3:0)}
 c.sp=c.use=0;c.uh=(p.press=(p.press||0)-dt)>0;if(p.join)c.sp=1;p.cool=(p.cool??1.5)-dt;if(m&&PR.fight&&p.cool<0&&G.time>(KO?4:1)&&!m.inv&&Math.abs(m.x-p.x)<1500&&Math.abs(m.y-p.y)<600){if(p.dummy&&m.x!==p.x)p.face=Math.sign(m.x-p.x);
  if(PR.fight&1&&!p.spc){c.sp=1;p.cool=2+Math.random()*2}else if(KO){const k=p.item;if(PR.fight&2&&k&&far(m)<({bass:320,push:460,shinra:620,titan:520}[k]||1e4)&&(!MOVES[k]?.rush||(m.x-p.x)*p.face>0&&Math.abs(m.y-p.y)<160||Math.random()<dt*.2)){press(p,c);p.cool=.8+Math.random()*1.6}}else if(PR.fight&2){p.item=PR.gift?GIFTS[PR.gift-1]:any(GIFTS);press(p,c);p.cool=2.4+Math.random()*2}}
 if(o.j&&!c.hold){c.hold=1;c.jump=.13}else if(!(p.vy<-60&&c.hold&&!p.wall))c.hold=0;if(o.h&&!c.hook)c.cast=1;c.hook=o.h?1:0;c.l=o.l?1:0;c.r=o.r?1:0;c.down=o.d?1:0;c.boost=o.b?1:0;c.dash=dash;return c}
// before each step in practice: your help, and rivals who fell far behind or got stuck rejoin off screen on ground you already ran
function coach(dt){const m=G.ps[0];if(KO)paceBots();if(PR.boost)m.meter=1;if(PR.mo)m.mo=1;if(PR.sp)m.spc=Math.min(m.spc,.35);if(PR.item)m.item||=GIFTS[PR.item-1];if(easy())G.easy=1;
 if(m.ground&&!m.onT&&(G.tt-=dt)<0){G.tt=.25;G.trail.push([m.x,m.y,m.prog,m.face]);if(G.trail.length>80)G.trail.shift()}
 for(const p of G.ps){if(!p.bot)continue;const gap=p.prog-m.prog;if(p.dummy){if(gap<-1300)place(p);continue}if(KO)continue;p.pace=PACE[PR.lvl]*(gap>1500?.75:gap<-1300?1.15:1);
  if(Math.hypot(p.x-(p.sx??-1e9),p.y-(p.sy??0))>120){p.sx=p.x;p.sy=p.y;p.still=0}else p.still+=dt;
  if(gap<-3600||p.still>4){const q=G.trail.findLast(q=>q[2]<m.prog-1700),stuck=p.still>4;p.still=0;if(q&&(stuck||q[2]>p.prog+400)){const[x,y,at,f]=q;spawn(p,x,y,at);p.face=f;p.vx=f*800;p.mo=.5}}}}
// ---------- how the menu looks and works ----------
function setP(k,v){if(k==='ch'){const m=G.ps[0];m.ch=v;m.A=null;m.spc=Math.min(m.spc,1);choose(v)}else PR[k]=v;lset(PKEY(),JSON.stringify(PR));if(/^(mode|n|who)$/.test(k)||k==='ch'&&!PR.who)recruit();stale=1;sfx(k==='ch'?'tag'+v:'dial');rows()}
const val=k=>k==='ch'?pick:PR[k],bump1=(k,d)=>setP(k,(val(k)+d+LEN[k])%LEN[k]),useful=k=>!side||PR.mode>0&&(k!=='lvl'||PR.mode===3)&&(k!=='gift'||PR.fight>1);
function rows(){[0,1].forEach(i=>{$('side'+i).setAttribute('aria-selected',i===side)});$('modes').hidden=!side||!!KO;$('opts').setAttribute('aria-labelledby','side'+side);
 [...$('modes').children].forEach((b,i)=>{b.setAttribute('aria-checked',i===PR.mode);b.tabIndex=i===PR.mode?0:-1});
 for(const r of $('opts').children){const k=r.dataset.k;r.hidden=+r.dataset.s!==side||!!KO&&k==='gift';const l=SIDES[r.dataset.s].find(o=>o[0]===k)[2],v=val(k),ok=useful(k);r.querySelector('b').textContent=l[v];r.setAttribute('aria-valuenow',v);r.setAttribute('aria-valuetext',l[v]);r.classList.toggle('off',!ok);r.classList.toggle('set',ok&&k!=='ch'&&v!==base()[k]);r.tabIndex=ok?0:-1;r.setAttribute('aria-disabled',!ok)}
 $('pBack').textContent=KO===2?'Start the match over':'Restart from: '+PLACES[PR.at];$('pNote').hidden=!easy()||!!KO}
function flip(s){side=s;rows();$('side'+s).focus();sfx('flip')}
function openPrac(){if(PARK)return leavePark();if(RIDE||!G||$('race').hidden||held()||topPage())return;if(!solo()){$('dPause').showModal();return sfx('pause')}$('dPrac').classList.toggle('duo',KO===2);rows();$('dPrac').showModal();$('pGo').focus({preventScroll:true});$('dPrac').scrollTop=0;sfx('pause')}
{const d=$('dPrac'),spin=e=>e.target.closest?.('.opt');
 MODES.forEach((n,i)=>{const b=document.createElement('button');b.setAttribute('role','radio');b.textContent=n;b.onclick=()=>setP('mode',i);$('modes').append(b)});
 SIDES.forEach((l,s)=>l.forEach(([k,n,v])=>{const r=spinRow(n,v.length-1,x=>{if(useful(k))bump1(k,x)});r.dataset.k=k;r.dataset.s=s;$('opts').append(r)}));
 $('side0').onclick=()=>flip(0);$('side1').onclick=()=>flip(1);$('pm').onclick=openPrac;$('pGo').onclick=()=>d.close();$('pBack').onclick=()=>{again();d.close()};$('pReset').onclick=()=>{const n=PR.mode+'/'+PR.n+'/'+PR.who;PR={...base()};lset(PKEY(),JSON.stringify(PR));if(n!==PR.mode+'/'+PR.n+'/'+PR.who)recruit();stale=1;rows()};
 // what was pressed to leave the menu must not also fire in the race
 d.onclose=()=>{for(const k in tp)delete tp[k];for(const k in tap)delete tap[k];{const h=()=>({jump:1,hook:1,item:1,boost:1,sp:1});prev=h();if(G)for(const p of G.ps)p.was=h()}document.activeElement?.blur()}}
function stepRow(y){const l=[...$('dPrac').querySelectorAll('button,.opt')].filter(e=>e.tabIndex>=0&&e.offsetParent),i=l.indexOf(document.activeElement),e=l[(i+y+l.length)%l.length];e.focus();e.scrollIntoView({block:'nearest'});sfx('move')}
function sideways(x){const e=document.activeElement;if(e.dataset?.k)bump1(e.dataset.k,x);else if(e.getAttribute('role')==='radio'){bump1('mode',x);$('modes').children[PR.mode].focus()}else if(e.getAttribute('role')==='tab')flip(1-side);else stepRow(x)}
addEventListener('keydown',e=>{const top2=topPage();if($('race').hidden||e.ctrlKey||e.metaKey||e.altKey||top2&&top2!==$('dPrac'))return;const c=e.code;
 if(!held()){if(KO===2&&c!=='Escape')return;if(!e.repeat&&!e.defaultPrevented&&(c==='KeyP'||c==='Escape')){e.preventDefault();openPrac()}else if(!e.repeat&&c==='KeyR'&&G&&solo()&&!PARK)again();return}
 const y={ArrowUp:-1,KeyW:-1,ArrowDown:1,KeyS:1}[c],x={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1}[c];
 if(y)stepRow(y);else if(x)sideways(x);else if(c==='KeyQ'||c==='KeyE')flip(1-side);else if(c==='KeyP'){if(!e.repeat)$('dPrac').close()}else if((c==='Enter'||c==='Space')&&document.activeElement.dataset?.k)sideways(1);else return;e.preventDefault()});
function pracPads(){const top2=topPage();if(top2&&top2!==$('dPrac'))return menuPads();const n=padNow(),hit=k=>n[k]&&!padWas[k];if(hit('st'))held()?$('dPrac').close():openPrac();else if(!held()){if(hit('bk'))PARK?nextRacer():KO!==2&&solo()&&again()}
 else{if(hit('u'))stepRow(-1);if(hit('d'))stepRow(1);if(hit('l'))sideways(-1);if(hit('r'))sideways(1);if(hit('q')||hit('e'))flip(1-side);if(hit('b'))$('dPrac').close();else if(hit('a')){const e=document.activeElement;e.dataset?.k?sideways(1):e.click()}}padWas=n}
// the display is a cassette: you, or the rivals, run on the tape at the speed you chose
const CAST2=[];
function tape(dt,t){const cv2=$('tape'),x=cv2.getContext('2d'),v=RATE[PR.spd],who=side?crew().map(d=>d.ch):[pick],fast=side?PR.mode===3?700*PACE[PR.lvl]:0:PR.mo?MAXV:620;TAPE.d=(TAPE.d||0)+dt*(fast||160)*v;const d=TAPE.d;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,1400,300);
 rect(x,8,34,1384,258,'#f3f1ec',26,9);x.fillStyle=side?'#ff4f93':'#35c8ee';x.fillRect(13,150,1374,46);x.fillStyle='#ffd42e';x.fillRect(13,196,1374,26);rect(x,300,70,800,168,'#1d2430',18,8);
 for(const X of[160,1240]){ink(x,ball(X,154,92),'#1d2430',8);ink(x,ball(X,154,56),'#fff',7);for(let i=0;i<6;i++){const a=d/70+i*TAU/6;line(x,[[X+Math.cos(a)*34,154+Math.sin(a)*34],[X+Math.cos(a)*54,154+Math.sin(a)*54]],13)}ink(x,ball(X,154,17),'#1d2430',0.01)}
 line(x,[[160,248],[1240,248]],15);x.strokeStyle='#7a4a2c';x.lineWidth=7;x.setLineDash([46,16]);x.lineDashOffset=d%62;x.beginPath();x.moveTo(160,248);x.lineTo(1240,248);x.stroke();x.setLineDash([]);
 who.forEach((ch,i)=>{const p=(CAST2[i]?.ch===ch?CAST2[i]:CAST2[i]={...demo(ch),i});p.vx=toward(p.vx,fast,2400*dt);p.slide=false;if(side&&PR.mode===2){const u=(t*v+i*.9)%2.8;if(u<.72){p.y=-Math.sin(u/.72*Math.PI)*90;p.vy=-Math.cos(u/.72*Math.PI)*620;p.ground=false}else{p.y=p.vy=0;p.ground=true;p.slide=u>1.6&&u<2.4}}else{p.y=p.vy=0;p.ground=true}
  animate(p,Math.min(.05,dt*SPD*v),t+i);x.save();x.translate(700+(i-(who.length-1)/2)*230,242+p.y);x.scale(1.3,1.3);drawRacer(x,p,t+i,6);x.restore()});
 if(!who.length){x.font='400 74px Tag';x.textAlign='center';x.fillStyle='#fff';x.fillText('Just you and the track',700,182)}}
const TAPE={};
