// ---------- what kind of match it is, who fills the empty seats, second chances, and people who only watch ----------
// OPT is what the host picked. A race reads G.mode and G.goal, so changing a setting in the lobby never touches a race that runs.
const KINDS=['Race','Crown chase','2 against 2'],GOALS=[1,2,3,5],LEVELS=['Easy','Normal','Hard'],TEAMS=['Uptown','Downtown'],TEAMC=[['#35c8ee','#a5e6ff'],['#ff8a3c','#ffcf7a']],
 OPT={mode:0,goal0:2,goal1:0,goal2:2,fill:0,lvl:1,frm:1,off:0,maps:0},OPT0={...OPT},OPTN={mode:3,goal0:4,goal1:4,goal2:4,fill:2,lvl:3,frm:3,off:1<<GIFTS.length,maps:7},
 // Crown chase, on the race clock: how long a round is, and how long you sit out
 CROWNT=120*SPD,SITOUT=3*SPD,
 // a second chance can be asked for this long. Pulling a partner back takes a rest in between. Two specials this close together make a feature
 ASK=7*SPD,PULLS=9*SPD,DUET=2.5*SPD;
let PAIR=0,CROWD=[];
function loadOpt(){let s;try{s=JSON.parse(lget('lt-setup','{}'))}catch{}for(const k in OPT)OPT[k]=num(s?.[k]??OPT0[k],0,OPTN[k]-1)|0;PAIR=0}loadOpt();
// off and maps are what the host left out, one bit each: nothing saved means everything is in
const gifts=()=>alone()||PARK?GIFTS:GIFTS.filter((k,i)=>!(OPT.off>>i&1)),mapsIn=()=>MAPS.map((m,i)=>i).filter(i=>solo()||!(OPT.maps>>i&1)),
 // how fast the frame closes: slow, normal, fast
 FRAME=[.65,1,1.6],closing=t=>t*(RIDE?1:FRAME[OPT.frm]);
// a room with people in it goes on to another track after every match, one of those that are in
function nextMap(){const l=mapsIn().filter(i=>i!==MAPI);if(role==='host'&&!pub&&l.length&&!DEMO)pickMap(any(l))}
const kind=()=>alone()||RIDE?0:OPT.mode,goalAt=()=>GOALS[OPT['goal'+kind()]],
 // computers take the empty seats: always in 2 against 2, and where the host wants them. Against the computer you choose how many
 filled=()=>!alone()&&!RIDE&&(kind()===2||!!OPT.fill&&!(solo()&&KO===1)),
 ally=(p,q)=>G?.mode===2&&!!p&&!!q&&p!==q&&p.tm===q.tm,mate=p=>G?.mode===2&&p?G.ps.find(q=>ally(p,q)):undefined,friendly=(id,p)=>id!==p.id&&ally(G.ps.find(q=>q.id===id),p),
 ours=w=>!!w&&(w.id===me||ally(mine(),w)),holder=()=>G.cr&&G.ps.find(p=>p.id===G.cr.h&&!p.out);
// everybody who races: the people first, then the computers. The first seat's partner is seat PAIR + 1
function lineup(l){l=[...l];if(solo()&&KO<2)l.push(...crew());if(filled()&&l.length)while(l.length<4){let ch=(l[0].ch+3+l.length*5)%NCH;while(l.some(r=>r.ch===ch))ch=(ch+1)%NCH;l.push({id:'cpu'+l.length,name:NAMES[ch],ch,bot:true})}
 return l.map((r,i)=>({...r,fl:r.bot||/^target/.test(r.id)?botFlair(r.ch):r.fl,tm:kind()===2&&i&&i!==PAIR+1?1:0}))}
// partners share a color, light and dark, in the lobby and in the race
function paintSeats(l,two){const n=[0,0];COL.splice(0,4,...PAINT[SET.col].map((c,i)=>two&&l[i]?TEAMC[l[i].tm][n[l[i].tm]++%2]:c))}
// computers in somebody's room or on one screen race with the settings from the setup page, not with those of the practice menu
function wakeBots(){if(solo()&&(KO===1||!filled()))return;if(!solo()){KO=1;PR={...PR0}}Object.assign(PR,{mode:3,dodge:1,fight:3,lvl:OPT.lvl})}
const paceBots=()=>{const a=alive().filter(p=>!p.bot),m=(a.length?a:alive()).reduce((a,b)=>b.prog>a.prog?b:a,G.ps[0]);for(const p of G.ps)if(p.bot){const gap=p.prog-m.prog;p.pace=[.89,.97,1.05][PR.lvl]*(gap>900?.84:gap<-600?1.06:1)}};
// ---------- the road, as a line you can walk along ----------
function roadAt(at){const m=((at%LOOP)+LOOP)%LOOP,s=SEG.findLast(s=>s.at<=m)||SEG[0],d=m-s.at;return[s.a+s.ux*d,s.b+s.uy*d,s.ux,s.uy]}
// back from there to the last bit of road you can stand on
function flatAt(at){for(let i=0;i<40&&Math.abs(roadAt(at)[2])<.55;i++)at-=90;return at}
// ---------- the next round starts where the last one ended ----------
const from=at=>{const[x,y,ux]=roadAt(at);return{x,y:y+60,at:((at%LOOP)+LOOP)%LOOP,f:ux<0?-1:1}};
// four seats on flat, firm ground, and nothing there that moves, bounces, zaps or breaks
function roomy(at){if(Math.abs(roadAt(at)[2])<.999)return false;const{x,y,f}=from(at),a=Math.min(x-50*f,x+260*f),b=a+310,hit=(l,t,r,d)=>l<b&&r>a&&t<y+30&&d>y-90;gates({prog:at,x:-1e4,y:0,vx:0,h:58});
 for(let q=-50;q<=270;q+=15){const X=x+q*f;if(floorAt(X,y-10)!==y||hitS(X-16,y-90,X+16,y-2))return false}
 return!(PART.some(d=>d.k!=='loose'&&!(d.k==='crack'&&d.y>=y&&!d.sw)&&(d.sw||!isOff(d))&&hit(d.x,d.y,d.x+d.w,d.y+(d.h||20)))||CART.some(c=>!c.big&&hit(c.a,c.y,c.b+c.w,c.y+40))||[...GOO,...RAIL?[[RAIL[0],RAIL[2],RAIL[1]-RAIL[0]]]:[],...(MAP.spin||[]).map(z=>[z[0],z[2],z[1]-z[0]])].some(([X,Y,w])=>hit(X,Y,X+w,Y+9)))}
function restAt(at){for(let d=0;d<LOOP/2;d+=60)for(const s of[-1,1])if(roomy(at+d*s))return from(at+d*s);return startPos()}
// ---------- the crown ----------
// Loose, it has little wings and flies along the road, a bit slower than a runner. Touch it to wear it. The host decides who has it, every screen counts along.
const newCrown=at=>({h:0,at,x:0,y:0,fx:0,fy:0,t:9,ex:0,vx:0,vy:0,ground:true,dash:0,face:1,prog:at});
// It is heavy the whole time you wear it. Everyone who chases it runs faster the further back they are, charges their special twice as fast, and finds new tapes sooner.
// What the wearer picks up is back almost at once, or the one in front would take everything
const HEAVY=.82,CHASE=.3,wears=p=>!!G?.cr&&G.cr.h===p.id,chases=p=>{const h=holder();return!!h&&h!==p&&!p.out},tow=p=>chases(p)?sat((G.cr.at-p.prog-60)/900):0,
 tapeWait=by=>PARK?2:ITEM_WAIT*(G.mode!==1?1:G.cr?.h===by?.15:.5);
function crownTick(dt){const C=G.cr;if(!C||G.phase!=='run')return;const h=holder();C.t+=dt;
 if(h){h.hold+=dt/SPD;C.at=C.prog=h.prog;C.x=h.x;C.y=h.y}
 else{const l=alive().filter(p=>!p.gt),lead=l.length?Math.max(...l.map(p=>p.prog)):C.at,v=C.at-lead>1000?200:lead-C.at>500?1250:520,ox=C.x,oy=C.y;C.at+=v*dt;C.prog=C.at;const[x,y]=roadAt(C.at),k=ease(sat(C.t/.8));C.x=mix(C.fx,x,k);C.y=mix(C.fy,y+60,k)-Math.sin(k*Math.PI)*170;if(k===1){C.vx=(C.x-ox)/dt;C.vy=(C.y-oy)/dt}}
 const left=(CROWNT-G.time)/SPD;if(left<10&&left+dt/SPD>=10)banner('10 seconds left',1.4);if(left<5&&Math.ceil(left)<Math.ceil(left+dt/SPD))sfx('tick')}
function crownJudge(){const C=G.cr,h=holder();
 for(const p of G.ps)if(p.out){if(G.time-p.outAt>SITOUT)fire({k:'back',id:p.id})}else if(p.off>GRACE&&p!==h)fire({k:'out',id:p.id});
 if(h?h.stun>0:C.h)fire({k:'crown',h:0,x:h?.x??C.x,y:h?.y??C.y,at:C.at+120});
 else if(!h&&C.t>.6){const p=alive().filter(p=>!p.stun&&!gone(p)&&(p.id!==C.ex||C.t>1.4*SPD)&&Math.hypot(p.x-C.x,p.y-C.y)<105).sort((a,b)=>Math.hypot(a.x-C.x,a.y-C.y)-Math.hypot(b.x-C.x,b.y-C.y))[0];if(p)fire({k:'crown',h:p.id})}
 if(G.time>=CROWNT){const w=[...G.ps].sort((a,b)=>b.hold-a.hold)[0];award(w?.hold>0?[w]:[])}}
const crownPack=()=>G.cr?{c:[G.cr.h,G.cr.at,...G.ps.map(p=>[p.id,p.hold])]}:{};
function crownRead(c){const C=G.cr;if(!C||!Array.isArray(c))return;C.h=typeof c[0]==='string'?c[0]:0;const at=num(c[1],-9999,1e7);C.at=Math.abs(at-C.at)>400?at:mix(C.at,at,.1);for(const r of c.slice(2,6)){const p=Array.isArray(r)&&G.ps.find(p=>p.id===r[0]);if(p)p.hold=num(r[1],0,999)}}
// ---------- who wins the round ----------
function award(w){for(const p of G.ps)if(w.includes(p)||ally(w[0],p))p.score++;send({m:'rend',w:w[0]?.id,sc:G.ps.map(p=>[p.id,p.score])});roundWon(w[0])}
const lastOnes=()=>{const l=alive();return l.length<2||G.mode===2&&l.every(p=>p.tm===l[0].tm)?l:null},
 // the order on the podium
 ranked=l=>l.sort((a,b)=>b.score-a.score||(b.held||0)-(a.held||0)||b.tal.lead-a.tal.lead);
// ---------- the ghost train: it picks you up, catches up with the others and drops you off just behind them. A partner's rope works the same way ----------
function ghostRide(p,dt){const r=p.gt,c=p.inp||p.c||(p.id===me?inp:null);r.t+=dt;if(c)c.jump=c.cast=c.use=c.dash=c.sp=0;p.off=0;for(const k of['inv','spc',...TIMERS])p[k]=Math.max(0,p[k]-dt);
 if(r.by){const q=r.by,u=sat(r.t/.55),k=ease(u);p.x=p.nx=mix(r.x,q.x,k);p.y=p.ny=mix(r.y,q.y,k)-Math.sin(u*Math.PI)*130;p.prog=mix(r.at,q.prog-30,k);p.vx=(q.x-r.x)*1.6;p.vy=-120;p.face=Math.sign(q.vx)||q.face;
  if(u===1||q.out){p.gt=null;Object.assign(p,{vx:q.vx||q.face*700,vy:-260,inv:1.1,mo:Math.max(p.mo,.8),meter:Math.max(p.meter,.5),stun:0,off:-SPD,ground:false});sfx('letgo',p)}return}
 const l=G.cr?[G.cr]:G.ps.filter(q=>!q.out&&!q.gt),lead=G.cr?G.cr.at:Math.max(...l.map(q=>q.prog)),tail=G.cr?lead-120:Math.min(...l.map(q=>q.prog)),to=flatAt(Math.max(tail-260,lead-760*zoneAt(G.time)));
 r.e=r.e===undefined?l.length?to:p.prog:l.length?mix(r.e,to,Math.min(1,dt*7)):r.e;const u=sat(r.t/(1.7*SPD)),at=r.e-2300*(1-u)**2.2,[x,y,ux,uy]=roadAt(at);p.vx=p.vy=0;p.x=p.nx=x;p.y=p.ny=y+60-RIDEUP;p.prog=at;p.face=Math.sign(ux)||p.face;r.a=toward(r.a??0,ux?Math.atan2(uy*p.face,Math.abs(ux)):0,dt*3);p.ground=true;
 if(u<1)return;p.gt=null;if(hitS(x-14,p.y-59,x+14,p.y-1))p.y=p.ny=y+58;
 Object.assign(p,{vx:p.face*1080,vy:-330,ground:false,inv:1.7,mo:.9,meter:.7,off:-1.3*SPD,air:1,stood:[x,y+58]});G.fx.push({x,y:y+60,vx:p.face*900,vy:-60,gr:-200,r:0,t:0,d:.9,kind:'gtrain',dir:p.face,a:r.a});sfx('ghostoff',p);puff2(p.x,p.y,8,p.face*400)}
const RIDEUP=150;
const canAsk=m=>!!m?.out&&G?.phase==='run'&&G.mode!==1&&!lone()&&!RIDE&&!(KO===2&&solo())&&!G.back.has(m.id)&&ticketsAllowed()&&!ROUND_TKT_USED&&(COIN_DATA.tickets>0||COIN_DATA.coins>=COIN_PRICE.ticket)&&G.time-m.outAt<ASK&&G.time-m.outAt>.5*SPD;
function askBack(){if(!canAsk(mine()))return;sfx('go');if(role==='client'){up?.send({m:'back'});G.back.add(me)}else grantBack(me)}
// only the host lets somebody back in: once each per round, and only while the others still race
function grantBack(id){const p=G?.ps.find(p=>p.id===id);if(!p?.out||G.phase!=='run'||G.mode===1||!ticketsAllowed()||G.gave.has(id))return;G.gave.add(id);fire({k:'back',id})}
// the button that offers it
function chanceFrame(m){const b=$('chance'),on=canAsk(m),y=DEV==='pad'&&!!padNow().y;if(on&&y&&!b.was)askBack();b.was=y;if(b.hidden===on){b.hidden=!on;if(on)sfx('lead')}if(!on)return;b.style.setProperty('--q',1-sat((G.time-m.outAt)/ASK));const s=(COIN_DATA.tickets?'1 ticket':COIN_PRICE.ticket+' coins')+(touchUI()?'':DEV==='pad'?' (Y)':' (Enter)');if(b.lastChild.textContent!==s)b.lastChild.textContent=s}
addEventListener('keydown',e=>{if(e.code==='Enter'&&!e.repeat&&!topPage()&&!$('chance').hidden&&!$('race').hidden&&e.target!==$('chance'))askBack()});
// ---------- what happens on every screen ----------
const MODEV={
 crown(e){const C=G.cr,p=G.ps.find(p=>p.id===e.h);if(!C)return;C.t=0;if(p){C.h=p.id;sfx('crown',p);burst(p.x,p.y-90,18,'#ffd42e',520);G.fx.push({x:p.x,y:p.y-60,vx:0,vy:0,gr:0,r:190,t:0,d:.45,kind:'wave',col:'#ffd42e'});banner(p.id===me?'You have the crown!':p.name+' has the crown',1.3);style(p,30);return}
  C.ex=C.h;C.h=0;C.fx=num(e.x,0,MW);C.fy=num(e.y,0,MH);C.at=C.prog=num(e.at,-9999,1e7);sfx('crownoff',{x:C.fx,y:C.fy});pop('Dropped!',C.fx,C.fy-150,'#ffd42e',62)},
 back(e){const p=G.ps.find(p=>p.id===e.id);if(!p?.out)return;const at=p.prog,m=p.last;spawn(p,p.x,p.y,at);p.last=m;p.gt={t:0};G.back.add(p.id);G.cards=(G.cards||[]).filter(c=>c.id!==p.id);sfx('ghostin',p.id===me?undefined:p);if(G.mode===1)return;
  if(p.id===me){if(!COIN_DATA.tickets)buyTicket();spendTicket()}banner(p.id===me?'Second chance!':p.name+' is back',1.4)},
 pull(e,by){const q=G.ps.find(p=>p.id===e.to);if(!ally(by,q)||by.out||q.out||gone(q)||G.time<(by.pulled??-99)+PULLS)return;by.pulled=G.time;Object.assign(q,{rope:null,hk:null,ground:false,onT:false,slide:false,dash:0,dv:0,fd:0,wr:0,chg:0,ride:0,rush:0,h:58,ct:null,grade:0,gt:{t:0,by,x:q.x,y:q.y,at:q.prog}});toss(by,'mic',(q.x-by.x)*by.face<0);pop('Got you!',q.x,q.y-90,'#3fd07c',62);sfx('mic',by);style(by,60);if(q.id===me)banner(by.name+' pulls you back',1)},
 feat(e){const a=G.ps.find(p=>p.id===e.a),b=G.ps.find(p=>p.id===e.b);if(!ally(a,b))return;G.duet={a,b,t:0};for(const p of[a,b]){p.spAt=undefined;p.hype=4;p.halo=Math.max(p.halo,5);if(p.local){p.mo=1;p.meter=1;p.stun=0;p.vx=p.face*Math.max(MAXV,Math.abs(p.vx))}pulse('feat',p,p.x,p.y);style(p,80)}sfx('feat');banner(named(a)+' feat. '+named(b),1.6);G.shake=Math.max(G.shake,.6)}};
// somebody used their special. The host sees whether their partner just did, too
function heardSpecial(by){if(G.mode!==2||role==='client')return;by.spAt=G.time;const q=mate(by);if(q&&!q.out&&!gone(q)&&G.time-(q.spAt??-99)<DUET&&Math.hypot(q.x-by.x,q.y-by.y)<2200)fire({k:'feat',a:q.id,b:by.id})}
// a partner who is about to be left behind can be pulled back with the power-up button, whatever you hold
const inNeed=q=>!!q&&!q.out&&!gone(q)&&G.phase==='run'&&(q.off>.05||edge(q,zoneAt(G.time))>.97),canPull=p=>G.mode===2&&!p.out&&G.time>(p.pulled??-99)+PULLS&&!inNeed(p)&&inNeed(mate(p));
// ---------- people who only watch ----------
// They get everything the racers get, and send nothing but where they want to sit
const seatable=()=>role==='host'&&!racing()&&!pub;
function takeSeat(id,w){if(!seatable())return;if(w){const q=roster.find(r=>r.id===id);if(!q||CROWD.length>3)return;roster=roster.filter(r=>r!==q);CROWD.push({...q,ok:false,late:undefined})}else{const q=CROWD.find(r=>r.id===id);if(!q||roster.length>3)return;CROWD=CROWD.filter(r=>r!==q);roster.push({...q,ok:false,late:undefined})}sync()}
// whoever came during a race wanted to play, so they get a free seat as soon as there is one
function seatWaiting(){for(const q of CROWD.filter(q=>q.late))if(roster.length<4){CROWD=CROWD.filter(r=>r!==q);roster.push({...q,ok:false,late:undefined})}}
// how the race stands right now, for somebody who comes in the middle of it, and the same thing read back carefully
const catchUp=()=>({n:G.n,s:G.n?G.from.at:null,t:G.time,a:G.act,sc:G.ps.map(p=>[p.id,p.score,p.out?1:0]),b:Object.keys(G.brk).map(Number),x:G.box,p:G.part,w:G.phase==='won'?1:0});
function comeIn(z){if(!G||!z||typeof z!=='object')return;resetRound(num(z.n,0,99)|0,Number.isFinite(z.s)?from(z.s):undefined);G.time=num(z.t,-3,9999);G.act=num(z.a,0,2)|0;if(z.w)G.phase='won';if(Array.isArray(z.sc))for(const r of z.sc){const p=Array.isArray(r)&&G.ps.find(p=>p.id===r[0]);if(p){p.score=num(r[1],0,9)|0;p.out=r[2]===1;p.outAt=-99}}
 if(Array.isArray(z.b))for(const i of z.b)if(PART[i]?.mat)G.brk[i]=-99;if(Array.isArray(z.x))BOX.forEach((b,i)=>{G.box[i]=num(z.x[i],0,9999)});if(Array.isArray(z.p))PART.forEach((d,i)=>{if(Number.isFinite(z.p[i]))G.part[i]=z.p[i]});banner('You are watching. You get a seat after this match',3)}
