// ---------- First Ride: the closed station at night. Eight short lessons sprayed on the walls. Nobody can fail it ----------
const FL=1560,TUN=9700,END=56000,LAST=END-14000,HOME=LAST+9000;
const STATION={name:'Closed Station',sky:0,night:1,song:4,beat:1,climb:1e9,places:['Start line'],w:END,h:FL+300,start:[900,FL],train:null,rail:null,
 solid:[[0,0,END,140],[0,0,200,FL+300],[END-300,0,300,FL+300],[0,FL,7350,300],[8750,FL,END-8750,300],
  [1950,FL-56,220,56,'bench'],[2480,FL-56,220,56,'bench'],[3300,FL-280,340,280,'kiosk'],[4850,140,620,FL-176,'low'],
  [LAST+1500,FL-56,220,56,'bench'],[LAST+2700,140,380,FL-176,'low'],[LAST+4300,FL-56,220,56,'bench'],[LAST+5600,140,380,FL-176,'low']],
 grip:[[7650,1030,640]],one:[],slope:[],box:[],spots:[],
 strip:[...Array.from({length:23},(_,i)=>[TUN+500+i*1450,FL,420]),[LAST+300,FL,420],[LAST+3500,FL,420],[LAST+6500,FL,420]],
 path:[[900,FL-60],[END-600,FL-60],[END-600,300],[900,300],[900,FL-60]],
 murals:[['Last Train',600,560,150,'#f3f1ec',-.04],['Closed',3470,760,150,'#ff5a4f',.05],['808',6350,560,220,'#35c8ee',-.05],['Loud',12600,620,240,'#ff86c0',.04],['Bass',17800,640,240,'#ff8a3c',-.04],['Rage',23300,620,230,'#ff5a4f',.05],['Underground',29200,620,220,'#8fe04a',-.03],['Jerk',34800,620,240,'#ffd42e',.05]],
 signs:[['No trains tonight',1500,1130],['Tickets',3470,1210],['Track closed',7100,1240]],arrows:[]};
const LESSON=['Run and jump','Slide','Swing','Max speed','Throw','Dodge','Special move','Stay in the frame'],
 // what to press, for whatever you are playing on
 KEYCAP={kb:{run:['D'],jump:['Space'],jump2:['Space','Space'],slide:['S'],hook:['X'],boost:['V'],item:['C'],sp:['Z'],dash:['D','D']},
  pad:{run:['Stick'],jump:['A'],jump2:['A','A'],slide:['Stick down'],hook:['X'],boost:['Trigger'],item:['B'],sp:['Y'],dash:['Flick','Flick']},
  touch:{run:['Drag'],jump:['Jump'],jump2:['Jump','Jump'],slide:['Pull down'],hook:['Swing'],boost:['Boost'],item:['Item'],sp:['Special'],dash:['Flick','Flick']}},
 HOLDS2={hook:1,boost:1,slide:1,run:1},PADS_={jump:'jump',jump2:'jump',hook:'hook',boost:'boost',item:'item',sp:'sp'};
const VOLLEY=[['cero','Slide','slide'],['kame','Jump','jump'],['stop','Flash step','dash']];
// what the walls say from the start. The rest is sprayed ahead of you as you go
const WALLS=[[1080,1000,'Run','run'],[1900,1060,'Jump','jump'],[2950,1000,'Jump twice','jump2'],[4350,1040,'Slide','slide'],[6700,1000,'Swing','hook','Jump first. Let go on the way up'],[TUN+500,1040,'Boost','boost','Blue strips fill it up']];
let RIDE=null,DEV='kb';
addEventListener('keydown',()=>DEV='kb');
const spray=(x,y,s,key,sub)=>{RIDE.walls.push({x,y,s,key,sub,k:0,n:RIDE.walls.length});if(RIDE.walls.length>16)RIDE.walls.shift()};
function firstRide(then){lset('lt-ride',lget('lt-ride','')||'1');wake();closeNet();rules(0);PR={...PR0,mode:0};roster=[self('h')];useMap(STATION);TILES.clear();build();
 RIDE={i:0,t:0,slow:1,falls:0,then,walls:[],fade:1,calmT:0};for(const w of WALLS)spray(...w);launch();G.time=1;{const a=TRACKS[STATION.song].a;if(a)a.currentTime=0}G.ps[0].spc=9;$('quit').textContent='Skip';$('pm').hidden=true}
function endRide(){const{then,done}=RIDE;RIDE=null;$('quit').textContent='Quit';for(const b of document.querySelectorAll('.tb'))b.classList.remove('hint');MAPI=-1;closeNet();G=null;const t=done?'Spray paint trail unlocked. It is on, and you can change it under Trail.':'';if(then===undefined){show('home');say(t)}else{rules(then);roster=then===2?[]:[self('h')];roomView();say(t)}}
// the lights blink out and you are somewhere else
const hop=(x,keep)=>{if(!RIDE.to)RIDE.to={x,keep}};
function moved(d){const m=G.ps[0],q=G.ps[1];for(const w of RIDE.walls)if(w.x>TUN+1500&&Math.abs(w.x-m.x)<3000)w.x+=d;if(BOX[0])BOX[0][0]+=d;for(const p of G.ps){p.x+=d;p.ox+=d;p.rope=p.hk=null;p.tr=null}G.cx+=d;G.ox+=d;G.ld=G.cam=null;if(q)track(q);m.prog=m.x-900;if(q)q.prog=q.x-900}
function rival(x){PR.mode=3;const i=(G.ps[0].ch+7)%NCH,p=racer({id:'r1',name:CH[i].n,ch:i},1);spawn(p,x,FL,x-900);p.vx=700;G.ps.push(p);return p}
function rideBot(p,dt){const c=ctl(),m=G.ps[0];if(RIDE.i<7){const v=m.vx+(m.x+620-p.x)*2;c.r=v>150?1:0;p.pace=p.stun>0?1:num(v/Math.max(300,p.vx),.05,1.7);return c}
 const o=drive(p);p.pace=.93;c.r=o.r?1:0;c.boost=o.b?1:0;c.down=o.d?1:0;if(o.j&&p.ground)c.jump=.13;return c}
// say it again further along when you have run past it
const remind=(s,key)=>{const m=G.ps[0];if(RIDE.walls.at(-1).x<m.x-500)spray(m.x+Math.max(700,m.vx*.9),1060,s,key)};
const next2=(s)=>{RIDE.i++;RIDE.t=0;RIDE.st=0;RIDE.falls=0;if(s!==' ')pop(s||'Nice!',G.ps[0].x,G.ps[0].y-190,'#9bf25a',84,G.ps[0]);sfx('lap')};
// runs once every step of the race, before anyone moves
function ride(dt){const R=RIDE,m=G.ps[0],q=G.ps[1],rt=dt/SPD;R.t+=rt;R.slow=toward(R.slow,R.want??1,dt*7);R.want=1;m.inv=Math.max(m.inv,R.to?.2:0);
 if(R.to){R.fade=Math.min(1,R.fade+rt*6);if(R.fade>=1){const{x,keep}=R.to;R.to=null;if(keep)moved(x-m.x);else{const d=x-m.x;moved(d);Object.assign(m,{y:FL,vx:0,vy:0,ground:true,stun:0,mo:0});G.cy=num(FL-200,VH/2,MH-VH/2)}G.fly=[];G.atk=[];G.pulse=[]}return}R.fade=Math.max(0,R.fade-rt*3);
 if(R.i<6)m.spc=Math.max(m.spc,9);if(m.item&&m.item!=='mic')m.item='mic';if(m.item&&R.i!==4)m.item=null;
 if(R.i===0){if(m.x>4100)next2()}
 else if(R.i===1){if(m.x>5700)next2()}
 // the broken track: a fall puts you back, and after three of them somebody gives you a lift
 else if(R.i===2){if(m.y>FL+200&&!R.to){if(++R.falls>3){hop(9000)}else{pop('Again!',m.x,FL-160,'#ffd42e',84);hop(6900)}}else if(m.x>8900&&m.ground)next2()}
 else if(R.i===3){m.meter=Math.max(m.meter,.12);if(m.boosting)R.st+=rt;if(R.st>1&&Math.abs(m.vx)>=MAXV*.98){next2(' ');rival(m.x+900)}else if(m.x>TUN+30000)hop(TUN+1500,1)}
 else if(R.i===4){if(q.last?.by===m&&q.last.k==='mic'){if(q.stun<=0)next2()}
  else if(!R.st&&R.t>1&&!m.item||m.item==null&&R.st&&m.x>BOX[0][0]+500&&!G.fly.length){R.st=1;BOX[0]=[m.x+Math.max(900,m.vx*1.1),FL-62];G.box=[0];spray(BOX[0][0],1130,'Grab it');spray(BOX[0][0]+1300,1060,'Throw it','item')}else if(m.item)remind('Throw it','item')}
 else if(R.i===5)volley(R,m,q,dt);
 else if(R.i===6){if(!R.st){R.st=1;m.spc=0;spray(m.x+Math.max(500,m.vx*.7),1060,'Special move','sp')}if(m.spc>1){R.st+=rt;if(R.st>2.4&&m.ground&&!R.go){hop(LAST);R.go=1}}else remind('Special move','sp')}
 if(R.go&&!R.to){R.go=0;if(R.i<7)next2('Now race!');for(const w of[[LAST+700,1040,'Stay in the frame','run'],[LAST+1650,1060,'Jump','jump'],[LAST+2350,1060,'Slide','slide'],[LAST+4300,1060,'Jump','jump'],[LAST+5250,1060,'Slide','slide']])spray(...w);Object.assign(q,{x:LAST+160,y:FL,vx:0,stun:0,rope:null});R.cam={x:LAST+500,v:0}}
 // keep the long tunnel long enough
 if(R.i>2&&R.i<7&&m.x>LAST-2600&&!G.atk.length&&!G.pulse.length&&!G.fly.length)hop(TUN+2500,1);
 if(R.cam&&!R.end)chase(R,m,q,dt);
 if(R.end&&(R.end-=rt)<=0)return endRide();
 for(const p of pads())if(p?.buttons.some(b=>b.pressed)||p?.axes.some(a=>Math.abs(a)>.5))DEV='pad';if(touchUI())DEV='touch';
 {const w=R.walls.filter(w=>w.key&&Math.abs(w.x-m.x)<900).sort((a,b)=>Math.abs(a.x-m.x)-Math.abs(b.x-m.x))[0]?.key,a=DEV==='touch'?PADS_[R.key||w]:0;if(a!==R.hint){R.hint=a;for(const b of document.querySelectorAll('.tb'))b.classList.toggle('hint',b.dataset.a===a)}}}
// the rival answers with one attack of each shape. Time slows down, and the attack waits until you have the answer
function volley(R,m,q,dt){const v=R.v||={n:0,rest:1.4},[a,s,key]=VOLLEY[v.n]||[];R.key=v.on?key:0;
 if(!v.on){if((v.rest-=dt/SPD)<0&&m.ground&&!m.slide&&!(m.stun>0)&&!(q.stun>0)&&q.ground&&q.x-m.x>330&&q.x-m.x<1100&&!(m.frz>0)){v.on=1;v.at=G.time;v.ok=0;v.held=0;q.item=a;useItem(q);spray(m.x+330+m.vx*.3,1060,s,key)}return}
 const w=[...G.atk,...G.pulse].find(w=>w.by===q),c=w?w.m?.c??w.c:0;
 if(!w){v.on=0;R.key=0;if(m.last?.by===q&&m.last.t>=v.at){v.rest=1.1;pop('One more time!',m.x,m.y-190,'#ffd42e',84,m)}else{v.n++;v.rest=.9;if(v.n>2)next2();else pop('Nice!',m.x,m.y-190,'#9bf25a',84,m)}return}
 if(!v.ok&&(key==='slide'?m.slide&&m.ground:key==='jump'?!m.ground&&m.vy<-200:m.dash>0)){v.ok=1;if(key!=='slide')w.t=Math.max(w.t,c-(key==='dash'?.001:.12))} // it never comes too late for whoever was quick
 if(!v.ok){R.want=.32;if(w.t<c&&w.t>c-(key==='dash'?.06:.17)&&v.held<7){w.t-=dt/SPD;v.held+=dt/SPD}}else R.want=key==='slide'?.8:.7}
// the green frame moves on by itself and shrinks until the bell
function chase(R,m,q,dt){const C=R.cam;C.t=(C.t||0)+dt/SPD;R.z=mix(1,.52,ease(sat((C.t-1.5)/8)));C.v=toward(C.v,mix(420,900,sat(C.t/7)),900*dt);C.x+=C.v*dt;C.x=Math.max(C.x,m.x-60);
 for(const p of G.ps)if(!p.out&&p.x<G.cx-VW/2*R.z-20){if(p===m){pop('Again!',G.cx,G.cy,'#ffd42e',110);R.cam=null;R.z=1;R.walls.length-=5;R.go=1;hop(LAST);q.out=false;return}q.out=true;sfx('out',q);pop('Out!',G.cx-VW/2*R.z+120,p.y-90,'#ff4b3e',130)}
 if(C.t>10||m.x>HOME){G.cam={y:m.y,l:0,vx:m.vx,vy:0};G.ld=m;R.cam=null;R.end=3.2;R.done=1;R.z=undefined;lset('lt-ride','2');save(4000);TRAIL=TRAILS.findIndex(r=>r.gift);lset('lt-trail',TRAIL);m.pt=TRAIL;m.mo=1;sfx('bell');sfx('champ');banner('New trail: Spray paint',3.2);for(let i=0;i<6;i++)burst(m.x+(i-3)*120,m.y-200,12,COL[i%4],620)}}
// ---------- its look ----------
function stationSolid(c,s){const{x,y,w,h}=s;if(s.k==='bench'){for(const a of[24,w-36])rect(c,x+a,y+14,14,h-14,'#39434f',3,4);rect(c,x,y,w,18,'#c98a3a',6,5);rect(c,x+8,y+27,w-16,9,'#94601f',4,4);line(c,[[x+18,y+8],[x+w*.5,y+7]],2.4,'#94601f');return}
 // a ticket kiosk with its shutter down
 rect(c,x,y,w,h,'#2a4a5e',6,7);rect(c,x+26,y+92,w-52,120,'#1d2430',4,5);c.fillStyle='#39434f';for(let i=0;i<7;i++)c.fillRect(x+32,y+98+i*16,w-64,10);rect(c,x+14,y+222,w-28,16,'#8b90a6',3,4);
 for(let i=0,n=8,u=(w+30)/n;i<n;i++){const X=x-15+i*u;ink(c,hard([[X,y],[X+u,y],[X+u,y+50],[X+u/2,y+66],[X,y+50]]),i%2?'#f3f1ec':'#ff4f93',4)}rect(c,x-18,y-6,w+36,16,'#39434f',4,5);put(c,piece('Closed',44,'#ff5a4f'),x+w/2,y+152,1,-.06)}
// lights off, except for a few lamps that hang on, and one that flickers
function dusk(L,U,t){g.fillStyle='#070a20a8';g.fillRect(L,U,VW,VH);for(let i=Math.floor((L-700)/1250);i*1250<L+VW+700;i++){const x=i*1250+400,bad=i%4===2,k=bad&&!calm?(Math.sin(t*31+i)+Math.sin(t*13)>.2?1:.25):1;const q=g.createLinearGradient(0,170,0,FL);q.addColorStop(0,'#ffe9a066');q.addColorStop(1,'#ffe9a00a');g.globalAlpha=k;g.fillStyle=q;g.beginPath();g.moveTo(x-60,170);g.lineTo(x+60,170);g.lineTo(x+430,FL);g.lineTo(x-430,FL);g.fill();g.globalAlpha=1;rect(g,x-74,146,148,24,k>.5?'#fff3c4':'#8b90a6',8,5)}}
// words go on the wall as if someone is spraying them just ahead of you
function sprayed(t,dt,vis){const m=G.ps[0];for(const w of RIDE.walls){if(!vis(w.x-900,w.y-300,1800,700))continue;if(w.x-m.x<1050)w.k=Math.min(1,w.k+(calm?1:dt/slowmo()*2));if(!w.k)continue;
  const col=['#ffd42e','#35c8ee','#ff86c0','#9bf25a'][w.n%4],im=piece(w.s,150,col),W=im.width/2,e=w.x-W+W*2*w.k;g.save();g.beginPath();g.rect(w.x-W-20,w.y-260,(W*2+40)*w.k,520);g.clip();put(g,im,w.x,w.y,1,-.03);g.restore();
  if(w.k<1&&Math.random()<dt*60)G.fx.push({x:e,y:w.y+(Math.random()-.5)*130,vx:90*Math.random(),vy:0,r:14,t:0,d:.4,col,kind:'mist',gr:60});
  if(w.k<.9)continue;const a=sat((w.k-.9)*10),caps=w.key?KEYCAP[DEV][w.key]:[];if(caps.length){g.font='400 66px '+TAG;const hold=HOLDS2[w.key]&&DEV!=='touch'||w.key==='hook'||w.key==='boost',ws=caps.map(k=>Math.max(104,g.measureText(k).width+56)),tw=ws.reduce((p,q)=>p+q+18,-18);let x=w.x-tw/2;
   caps.forEach((k,i)=>{const beat=(t*(caps.length>1?1.5:.9))%1,d=calm?0:hold?(beat<.7?12:0):Math.abs(beat-.2-i*.24)<.09?14:0,y=w.y+118;g.globalAlpha=a;rect(g,x,y+16,ws[i],92,'#8b90a6',18,7);rect(g,x,y+d,ws[i],88,'#fff',18,7);txt(k,x+ws[i]/2,y+d+66,66,INK,'center',TAG);x+=ws[i]+18});
   const sub=[hold&&w.key!=='run'?'Hold':'',w.key==='run'?{kb:'or the arrow keys',touch:'Left side of the screen',pad:''}[DEV]:'',w.sub||''].filter(Boolean).join('. ');if(sub){g.font='600 40px '+BODY;const z=g.measureText(sub).width+44;g.fillStyle='#15101ad0';g.beginPath();g.roundRect(w.x-z/2,w.y+244,z,58,14);g.fill();txt(sub,w.x,w.y+287,40,'#fff','center')}g.globalAlpha=1}}}
// how far along you are, in place of the lap clock
function rideHud(){card(14,14,268,68);txt(LESSON[RIDE.i],30,44,25,'#9bf25a','left',TAG);for(let i=0;i<8;i++)ink(g,ball(38+i*31,65,8),i<RIDE.i||RIDE.done?SLIME:i===RIDE.i?'#ffd42e':'#1d2430',3)}
function blink(){if(RIDE.fade>0){g.globalAlpha=ease(RIDE.fade);g.fillStyle=INK;g.fillRect(0,0,VW,VH);g.globalAlpha=1}}
// ---------- New here? ----------
{const d=$('dRide');let then,asked;window.newHere=ko=>{if(asked||lget('lt-ride',''))return;asked=1;then=ko;d.showModal();$('rideYes').focus()};$('rideYes').onclick=()=>{d.close();firstRide(then)};$('rideNo').onclick=()=>{lset('lt-ride','1');d.close()};$('teach').onclick=()=>firstRide()}
