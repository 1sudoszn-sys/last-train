// ---------- house rules, style points, paint trails, and friends on one screen ----------
const RULES=['Everything','808s only','Always max speed','No power-ups'];let RULE=num(+lget('lt-rule',0),0,RULES.length-1)|0,HR=0; // RULE is picked, HR is what the race runs on
// Points come from tricks, dodges, hits and wins. They stay on this computer and only buy looks. c: bands of color, k: a pattern, col: its color (yours if left out)
const TRAILS=[{n:'Speed streak',at:0},{n:'Fresh paint',at:600,k:'drip'},{n:'Three stripe',at:1500,c:['#35c8ee','#fff','#ff4f93']},{n:'Checkers',at:3000,k:'check'},{n:'Sunset',at:5000,c:['#ffd42e','#ff8a3c','#ff4f93','#7a4fd0']},{n:'Slime',at:8000,k:'drip',col:'#8fe04a'},{n:'Flames',at:12000,k:'fire'},{n:'Rainbow',at:18000,c:['#ff4b3e','#ff8a3c','#ffd42e','#5fbf33','#35c8ee','#a06be0']},{n:'Gold drip',at:26000,k:'drip',col:'#ffd42e'},{n:'Spray paint',at:0,gift:1,k:'spray'}];
// one trail is a present for finishing First Ride; the rest are bought in the shop or earned at every 5th level
const has=r=>trailOwned(r);
let STYLE=num(+lget('lt-style',0),0,1e9)|0,TRAIL=num(+lget('lt-trail',0),0,TRAILS.length-1)|0;if(!has(TRAILS[TRAIL]))TRAIL=0;
// HIGH: the most points you ever made in one race. SECS: seconds played with each racer that no server has yet
const TOPRUN=20000;let HIGH=num(+lget('lt-run',0),0,TOPRUN)|0,SECS={};try{SECS=JSON.parse(lget('lt-secs',''))||{}}catch{}
const clock=d=>{if(!mine()&&KO!==2)return;const k='c'+(mine()?.ch??pick);SECS[k]=(SECS[k]||0)+d};
const bank=()=>{lset('lt-style',STYLE);lset('lt-run',HIGH);lset('lt-secs',JSON.stringify(SECS));save()},earned=()=>G.pts?'. You earned '+G.pts+' style points.':'';
function style(p,n){if(!G||!p||p.bot||p.id!==me&&!p.inp||PARK||lone()&&easy())return;STYLE+=n;lset('lt-style',STYLE);G.pts+=n;if(p.id===me&&!lone()&&!RIDE&&(G.run+=n)>HIGH)HIGH=Math.min(G.run,TOPRUN);{const on=G.time-(G.stT??-9)<1.6*SPD;G.stN=on?G.stN+n:n;G.stC=on?G.stC+1:1}G.stT=G.time}
// q: where the racer has been, newest first, as [x, y, time]. w: half the width.
function paint(c,q,i,col,t,w=25){const n=q.length,T=TRAILS[i],W=j=>w*Math.min(1,j/2.5+.35)*(1-(j/n)**2.2),nx=[];if(n<4)return;
 for(let j=0;j<n;j++){const a=q[Math.max(0,j-1)],b=q[Math.min(n-1,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;nx.push([-(b[1]-a[1])/l,(b[0]-a[0])/l])}if(nx[n>>1][1]<0)for(const v of nx){v[0]*=-1;v[1]*=-1}
 const at=(j,o)=>[q[j][0]+nx[j][0]*W(j)*o,q[j][1]+nx[j][1]*W(j)*o],band=(a,b,f)=>{c.fillStyle=f;c.beginPath();for(let j=0;j<n;j++)c.lineTo(...at(j,a));for(let j=n-1;j>=0;j--)c.lineTo(...at(j,b));c.fill()},
  // marks stay where they were sprayed, because they are pinned to the level and not to the racer
  marks=(s,f)=>{for(let j=1;j<n;j++){const A=q[j-1][0]+q[j-1][1]*.6,B=q[j][0]+q[j][1]*.6,lo=Math.min(A,B),hi=Math.max(A,B);for(let k=Math.ceil(lo/s);k*s<hi;k++)f(j-1+(k*s-A)/(B-A||1),k)}},
  mid=(u,o)=>{const j=Math.min(n-2,u|0),[a,b]=at(j,o),[d,e]=at(j+1,o);return[mix(a,d,u-j),mix(b,e,u-j)]};
 if(T.k==='drip'){const f=T.col||col,D=[];marks(34,(u,k)=>{const[x,y]=mid(u,.7),h=((k*7919)%17+17)%17;if(h<9)D.push([x,y,8+h*3+Math.max(0,t-q[u|0][2])*(50+h*9),3+h%4])});c.lineCap='round';for(const[z,F]of[[7,INK],[0,shade(f,.86)]])for(const[x,y,l,r]of D){c.strokeStyle=F;c.lineWidth=r*2+z;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+l);c.stroke()}band(-1.2,1.2,INK);band(-1,1,f);band(.35,1,shade(f,.8));band(-.72,-.4,'#ffffffb0');return}
 // wet paint out of a can: soft at the edges, thin at the end, with specks around it and long runs down the wall
 if(T.k==='spray'){const a=q[0],b=q[n-1],F=c.createLinearGradient(a[0],a[1],b[0]+.1,b[1]);for(const[o,z]of[[0,'ff'],[.55,'e0'],[1,'00']])F.addColorStop(o,col+z);c.globalAlpha=.3;band(-1.5,1.5,F);c.globalAlpha=1;band(-1,1,F);band(-.62,-.3,'#ffffff70');c.fillStyle=col;marks(13,(u,k)=>{const h=((k*7919)%97+97)%97,f=1-u/n;for(const s of[-1,1]){const[x,y]=mid(u,s*(1.15+(h*(s+2)%23)/23*.9));c.globalAlpha=f*.85;c.beginPath();c.arc(x,y,(1.2+(h*(s+3))%4)*w/25,0,7);c.fill()}});c.strokeStyle=col;c.lineCap='round';marks(58,(u,k)=>{const h=((k*7919)%13+13)%13;if(h>8)return;const[x,y]=mid(u,.8),f=1-u/n,l=(10+Math.max(0,t-q[u|0][2])*(120+h*22))*w/25;c.globalAlpha=f;c.lineWidth=(3+h%3)*w/25;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+l);c.stroke();c.beginPath();c.arc(x,y+l,(3.4+h%3)*w/25,0,7);c.fill()});c.globalAlpha=1;return}
 if(T.k==='fire'){const J=(o,a)=>j=>[at(j,o)[0],at(j,o)[1]+Math.sin(j*1.9+t*38+o*3)*a*(.3+j/n)],z=(o,a,f)=>{c.fillStyle=f;c.beginPath();for(let j=0;j<n;j++)c.lineTo(...J(-o,a)(j));for(let j=n-1;j>=0;j--)c.lineTo(...J(o,a)(j));c.fill()};z(1.35,17,INK);z(1.1,16,'#ff5a2e');z(.68,12,'#ff9a2e');z(.32,7,'#ffe27a');return}
 band(-1.2,1.2,INK);
 if(T.k==='check'){band(-1,1,'#fff');c.fillStyle=INK;let P=null;marks(26,(u,k)=>{if(P&&Math.abs(P[1]-k)===1){const m=Math.min(P[1],k),o=((m%2)+2)%2?[-1,0]:[0,1];c.beginPath();for(const[v,e]of[[P[0],o[0]],[u,o[0]],[u,o[1]],[P[0],o[1]]])c.lineTo(...mid(v,e));c.fill()}P=[u,k]});return}
 const l=T.c||[col];l.forEach((f,j)=>band(-1+j*2/l.length-(j?.04:0),-1+(j+1)*2/l.length,f))}
// ---------- the pick screen's own settings ----------
function options(){document.documentElement.style.setProperty('--shot','var(--s'+[0,1,3][MAPI]+')');$('map').disabled=role==='client';$('map').textContent='Track: '+MAP.name;paintSeats(lineup(roster),kind()===2);setupRows();if(!has(TRAILS[TRAIL]))TRAIL=0;$('trail').firstChild.textContent='Trail: '+TRAILS[TRAIL].n;$('style').textContent=STYLE.toLocaleString('en')+' style points.';
 const c=$('trailPic').getContext('2d'),q=[];c.clearRect(0,0,150,48);for(let i=0;i<26;i++)q.push([138-i*5,20+Math.sin(i*.3)*4,9-i*.02]);if(TRAIL)paint(c,q,TRAIL,CH[pick].tag,9,11);else{const f=c.createLinearGradient(138,0,10,0);f.addColorStop(0,CH[pick].tag);f.addColorStop(1,CH[pick].tag+'00');c.fillStyle=f;c.beginPath();c.moveTo(138,10);c.lineTo(8,24);c.lineTo(138,34);c.fill()}}
function cycle(k,d=1){if(G||role==='client'&&k!=='trail')return;if(k==='map'){if(DEMO){sfx('error');return say(MAPS.slice(1).map(m=>m.name).join(' and ')+' are in the full game. It is free.')}const l=mapsIn(),n=MAPS.length;let i=MAPI;do i=(i+d+n)%n;while(!l.includes(i)&&i!==MAPI);pickMap(i);lset('lt-map',MAPI)}else if(k==='rule'){RULE=(RULE+d+RULES.length)%RULES.length;lset('lt-rule',RULE)}else if(k==='tkt'){if(pub)return sfx('error');setTicketRule(!TKT_RULE)}else{do TRAIL=(TRAIL+1)%TRAILS.length;while(!has(TRAILS[TRAIL]));lset('lt-trail',TRAIL)}sfx('dial');tellPick()}
for(const k of['map','trail'])$(k).onclick=()=>cycle(k);
// ---------- friends on one screen: every controller, and each half of the keyboard, is a player of its own ----------
const KEY2={KeyA:['wasd','l'],KeyD:['wasd','r'],KeyW:['wasd','jump'],Space:['wasd','jump'],KeyS:['wasd','down'],KeyF:['wasd','hook'],KeyG:['wasd','boost'],KeyE:['wasd','item'],KeyQ:['wasd','sp'],KeyT:['wasd','flash'],KeyC:['wasd','emote'],
 ArrowLeft:['arrows','l'],ArrowRight:['arrows','r'],ArrowUp:['arrows','jump'],ArrowDown:['arrows','down'],KeyK:['arrows','hook'],KeyL:['arrows','boost'],KeyI:['arrows','item'],KeyO:['arrows','sp'],KeyU:['arrows','flash'],KeyJ:['arrows','emote']},
 MENU2={l:'l',r:'r',jump:'u',down:'d',hook:'ok',boost:'ok',item:'back',sp:'back'},PADW=[];
function party(){left=allIn()?left||3:0;$('lock').hidden=true;$('start').hidden=!enough();$('roomNote').textContent=left?'Doors closing...':roster.length<2?'Press any key or button to join. A, W, S, D is one player, the arrow keys are another, and so is every controller.':'Lock in with F, K or A on a controller. Leave with E, I or B. The race starts when everyone is in.'}
function partyDo(dev,a){if(G||$('room').hidden)return;let q=roster.find(r=>r.dev===dev);
 if(!q){if(roster.length>3)return sfx('error');const n=[1,2,3,4].find(n=>!roster.some(r=>r.id==='p'+n));q={id:'p'+n,name:'P'+n,ch:(pick+n*3-3)%PICKS,ok:false,tr:TRAIL,fl:myFlair(),dev};roster=[...roster,q].sort((a,b)=>a.id<b.id?-1:1);sfx('join')}
 else if(a==='back'){if(q.ok){q.ok=false;sfx('unlock')}else{roster=roster.filter(r=>r!==q);sfx('leave')}}
 else if(a==='ok'){if(!q.ok){q.ok=true;sfx('lock');sfx('tag'+q.ch,undefined,1,.2)}}
 else if(!q.ok&&MENU2){q.ch=next(q.ch,a==='l'?-1:a==='r'?1:0,a==='u'?-1:a==='d'?1:0);sfx('move')}
 pick=q.ch;about(pick);sync()}
function partyKey(e){const k=KEY2[e.code];if(!k||e.repeat)return;e.preventDefault();wake();partyDo(k[0],MENU2[k[1]])}
function partyPads(){[...pads()].forEach((q,i)=>{if(!q)return;const n=padBtns(q,{}),w=PADW[i]||{};for(const[k,a]of[['l','l'],['r','r'],['u','u'],['d','d'],['a','ok'],['b','back']])if(n[k]&&!w[k])partyDo('pad'+i,a);PADW[i]=n})}
function partyInput(){const l=pads();for(const p of G.ps){if(!p.inp)continue;const now=Object.fromEntries(ACT.map(a=>[a,0])),d=p.dev;if(d.startsWith('pad')){const q=l[+d.slice(3)];if(q)padIn(q,now)}else for(const k in KEY2)if(KEY2[k][0]===d&&(kb[k]||tap[k])){now[KEY2[k][1]]=1;if(/^(KeyW|ArrowUp)$/.test(k))now.up=1;delete tap[k]}feed(p.inp,now,p.was||={},p.id)}}
