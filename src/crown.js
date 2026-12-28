// ---------- Match setup, and what the match types look and sound like ----------
// What each one is, in a line under its card and again before the first round
const ABOUT=['Stay in the frame. The last one in it wins the round.','Hold the crown longest in 2 minutes. It slows you down and speeds up everyone behind you. Any hit makes you drop it.','Two teams. Partners can not hurt each other, and pull each other back into the frame.'],
 HINT=()=>G.mode===1?'Hold the crown the longest. It is heavy!':G.mode===2&&mate(mine())?'You and '+mate(mine()).name:'';
function setOpt(k,v){OPT[k]=v;lset('lt-setup',JSON.stringify(OPT));sfx('dial');sync()}
const turn=(v,x,n)=>(v+x+n)%n,versus=()=>solo()&&KO===1,setP2=(k,v)=>{PR[k]=v;lset(PKEY(),JSON.stringify(PR));sfx('dial');sync()},
 // id, name, choices, what it stands at now, a new choice, and whether it does anything in this kind of match
 SETUP=[['sMap','Track',()=>MAPS.map(m=>m.name),()=>MAPI,(v,x)=>cycle('map',x)],
  ['sGoal','Rounds to win',()=>GOALS.map(String),()=>OPT['goal'+kind()],v=>setOpt('goal'+kind(),v)],
  ['rule','Rules',()=>RULES,()=>RULE,(v,x)=>cycle('rule',x)],
  ['tktRule','Ghost train tickets',()=>['Off','On'],()=>+ticketsAllowed(),()=>cycle('tkt'),()=>kind()!==1,'Not needed'],
  ['sFill','Computers',()=>versus()?['1','2','3']:['Off','Fill empty seats'],()=>versus()?PR.n:OPT.fill,v=>versus()?setP2('n',v):setOpt('fill',v),()=>kind()!==2,'Fill empty seats'],
  ['sLvl','Computer speed',()=>LEVELS,()=>versus()?PR.lvl:OPT.lvl,v=>versus()?setP2('lvl',v):setOpt('lvl',v),()=>versus()||filled(),'No computers'],
  ['sFrm','Frame closes',()=>['Slowly','Normal','Fast'],()=>OPT.frm,v=>setOpt('frm',v),()=>kind()!==1,'Not needed'],
  ['sPair','Partners',()=>[0,1,2].map(pairText),()=>PAIR,()=>swapPair(),()=>kind()===2,'Only in 2 against 2']];
function pairText(n){const l=lineup(roster),w=i=>l[i]?l[i].id===me&&!(KO===2&&solo())?'You':l[i].name:i+1+'P';return l.length?w(0)+' and '+w(n+1):''}
// everybody in the room may change who races with whom
function swapPair(){sfx('dial');if(role==='client')return up?.send({m:'pair'});PAIR=(PAIR+1)%3;sync()}
function readSetup(o){if(!Array.isArray(o))return;OPT.mode=num(o[0],0,2)|0;OPT['goal'+OPT.mode]=num(o[1],0,3)|0;OPT.fill=num(o[2],0,1)|0;OPT.lvl=num(o[3],0,2)|0;PAIR=num(o[4],0,2)|0;OPT.frm=num(o[5]??1,0,2)|0;OPT.off=num(o[6]??0,0,OPTN.off-1)|0;OPT.maps=num(o[7]??0,0,OPTN.maps-1)|0}
// the tracks and power-ups that are in: tap one to leave it out. One track always stays
function leaveOut(k,i,n){const v=OPT[k]^1<<i;if(k==='maps'&&v===(1<<n)-1)return sfx('error');OPT[k]=v;lset('lt-setup',JSON.stringify(OPT));sfx(v>>i&1?'shut':'open');if(k==='maps'&&!mapsIn().includes(MAPI)){pickMap(mapsIn()[0]);lset('lt-map',MAPI)}sync()}
function tiles(){MAPS.forEach((m,i)=>{const b=shopEl('button','','tile track');b.style.setProperty('--shot','var(--s'+[0,1,3][i]+')');b.append(shopEl('b',m.name));b.onclick=()=>leaveOut('maps',i,MAPS.length);$('setMaps').append(b)});
 GIFTS.forEach((k,i)=>{const b=shopEl('button','','tile'),c=sheet(88,72);b.append(c,shopEl('b',ITEMS[k]));b.onclick=()=>leaveOut('off',i);$('setItems').append(b)})}
function paintTiles(){GIFTS.forEach((k,i)=>{const c=$('setItems').children[i].firstChild.getContext('2d');c.clearRect(0,0,88,72);itemIcon(c,k,44,36,1.05,1)})}
const enough=()=>roster.length>1||filled()&&roster.length>0,matchName=()=>KINDS[kind()]+(goalAt()>1?', first to '+goalAt():'');
function setupPage(){KINDS.forEach((n,i)=>{const b=document.createElement('button'),c=sheet(460,190),t=document.createElement('b'),s=document.createElement('span');b.setAttribute('role','radio');if(!i)b.dataset.first='';t.textContent=n;s.textContent=ABOUT[i];b.append(c,t,s);b.onclick=()=>{if(i!==kind())setOpt('mode',i)};$('kinds').append(b)});
 for(const[id,n,l,at,go2,on]of SETUP){const r=spinRow(n,l().length-1,x=>{if(r.classList.contains('off'))return sfx('error');go2(turn(at(),x,l().length),x)});r.id=id;$('setRows').append(r)}
 tiles();$('setup').onclick=()=>{kindPics();paintTiles();$('dSetup').showModal();$('kinds').children[kind()].focus()};$('pair').onclick=swapPair;$('sit').onclick=()=>{const w=roster.some(r=>r.id===me);if(ready)ready=false;sfx(w?'leave':'join');role==='client'?up?.send({m:'seat',w:+w}):takeSeat(me,w)};$('chance').onclick=askBack}
// what the page says now. Guests can look, only the host changes things
function setupRows(){const guest=role==='client';$('setup').hidden=alone();$('setup').textContent='Match: '+matchName();$('map').hidden=pub;
 [...$('kinds').children].forEach((b,i)=>{b.setAttribute('aria-checked',i===kind());b.disabled=guest||pub});
 for(const[id,,l,at,,on,why]of SETUP){const r=$(id),v=at(),ok=!on||on(),lock=pub;r.querySelector('b').textContent=ok?l()[v]:why;r.setAttribute('aria-valuenow',v);r.setAttribute('aria-valuetext',ok?l()[v]:why);r.setAttribute('aria-valuemax',l().length-1);r.classList.toggle('off',!ok||lock||guest&&id!=='sPair');r.tabIndex=r.classList.contains('off')?-1:0}
 for(const[id,k]of[['setMaps','maps'],['setItems','off']])[...$(id).children].forEach((b,i)=>{const on=!(OPT[k]>>i&1);b.setAttribute('aria-pressed',on);b.disabled=guest});$('setMaps').previousElementSibling.hidden=$('setMaps').hidden=pub||solo();$('setItems').previousElementSibling.hidden=$('setItems').hidden=pub||RULE===1||RULE===3;
 $('tktRule').hidden=pub;$('sPair').hidden=$('sMap').hidden=pub;$('sPair').hidden||=kind()!==2;$('setNote').textContent=guest?'The host picks these. Anyone can change the partners.':pub?'Quick match always uses the normal rules. You all vote for the track.':'';}
// each card shows the match type with your own racer in it
function kindPics(){[...$('kinds').children].forEach((b,i)=>{const c=b.firstChild,x=c.getContext('2d'),who=[pick,(pick+5)%NCH,(pick+11)%NCH,(pick+16)%NCH],w=c.width,h=c.height,man=(ch,X,Y,s,col)=>{const m=bodyIcon(ch);x.save();x.translate(X,Y);x.scale(s,s);if(col){x.fillStyle=col+'70';x.beginPath();x.ellipse(0,-70,58,82,0,0,7);x.fill()}x.drawImage(m,-55,-157);x.restore()};
  x.clearRect(0,0,w,h);const q=x.createLinearGradient(0,0,w,h);q.addColorStop(0,['#1a4a2a','#5a4310','#123f5c'][i]);q.addColorStop(1,'#0a0812');x.fillStyle=q;x.fillRect(0,0,w,h);x.strokeStyle='#ffffff20';x.lineWidth=5;for(let j=0;j<9;j++){const y=14+j*21;x.beginPath();x.moveTo((j*83)%w,y);x.lineTo((j*83)%w+70+j%3*30,y);x.stroke()}x.fillStyle='#07060c';x.fillRect(0,h-20,w,20);
  if(!i){x.strokeStyle=INK;x.lineWidth=14;x.strokeRect(118,16,w-134,h-32);x.strokeStyle=SLIME;x.lineWidth=7;x.strokeRect(118,16,w-134,h-32);man(who[2],66,h-20,.86);man(who[1],215,h-20,.94);man(who[0],355,h-20,1)}
  else if(i===1){man(who[2],70,h-20,.74);man(who[1],180,h-20,.78);man(who[0],355,h-20,.8);crownPic(x,360,38,1.05,.08,0)}
  else{man(who[1],56,h-20,.88,TEAMC[1][0]);man(who[3],138,h-20,.88,TEAMC[1][1]);man(who[2],312,h-20,.94,TEAMC[0][1]);man(who[0],398,h-20,.94,TEAMC[0][0]);x.font='400 34px Pix';x.textAlign='center';x.lineWidth=12;x.strokeStyle='#07060c';x.strokeText('VS',226,112);x.fillStyle='#ffd42e';x.fillText('VS',226,112)}})}
// who only watches, and the button to sit down or get up
function watchers(){const net=role!=='solo'&&!pub,here=roster.some(r=>r.id===me);$('crowd').hidden=!CROWD.length;$('crowd').textContent='Watching: '+CROWD.map(r=>r.id===me?'You':alias(r)).join(', ');$('sit').hidden=!net||here&&(CROWD.length>3||roster.length<2)||!here&&roster.length>3;$('sit').textContent=here?'Just watch':'Take a seat';$('pair').hidden=pub||alone()||kind()!==2}
// ---------- the crown, with its wings while nobody wears it ----------
function crownPic(c,x,y,s,a,t,wings=0){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
 if(wings)for(const d of[-1,1]){c.save();c.scale(d,1);c.translate(24,-10);c.rotate(-.25+Math.sin(t*17)*.5*wings);ink(c,soft([[0,8],[16,-22],[44,-34],[62,-30],[54,-16],[60,-10],[46,-2],[48,6],[30,10]]),'#fff',4);c.strokeStyle='#b8c4d8';c.lineWidth=2.5;c.beginPath();c.moveTo(12,2);c.quadraticCurveTo(26,-18,46,-22);c.moveTo(16,6);c.quadraticCurveTo(30,-6,46,-8);c.stroke();c.restore()}
 ink(c,hard([[-28,14],[-34,-20],[-16,-5],[0,-31],[16,-5],[34,-20],[28,14]]),'#ffd42e',5);c.fillStyle='#ffef9e';c.beginPath();c.moveTo(-24,2);c.lineTo(-28,-11);c.lineTo(-15,1);c.lineTo(-2,-21);c.lineTo(0,2);c.fill();c.fillStyle='#d99a1c';c.fillRect(-25.6,5,51.2,7);
 for(const[X,Y,r,f]of[[-34,-21,4.6,'#ff4f93'],[0,-32,5.6,'#35c8ee'],[34,-21,4.6,'#ff4f93'],[0,7,4,'#ff4b3e'],[-14,7,3,'#35c8ee'],[14,7,3,'#35c8ee']])dot(c,X,Y,r,r,f);c.restore()}
// everyone who chases it: a gold glow, and gold lines behind them that get longer the more catch-up speed they have
let GOLD=null;
function goldPic(){if(GOLD)return;GOLD=sheet(128,128);const c=GOLD.getContext('2d'),q=c.createRadialGradient(64,64,6,64,64,64);q.addColorStop(0,'#fff0a8');q.addColorStop(.4,'#ffd42eb0');q.addColorStop(1,'#ffb52e00');c.fillStyle=q;c.fillRect(0,0,128,128)}
function chaseGlow(p,t,dt){const A=p.A,k=A.cw=toward(A.cw??0,chases(p)&&!p.tu&&!p.gt?.5+.5*tow(p):0,dt*2.5);if(k<.02)return;
 goldPic();
 g.globalAlpha=k*(calm?.8:.8+.12*Math.sin(t*8+p.i*2));g.drawImage(GOLD,p.x-125,p.y-172,250,250);const v=Math.hypot(p.vx,p.vy),l=sat((k-.55)*3);
 if(!calm&&v>320&&l){g.save();g.translate(p.x,p.y-44);g.rotate(Math.atan2(p.vy,p.vx));g.lineCap='round';for(let i=0;i<6;i++){const u=(t*2.4+i*.39)%1,y=(i-2.5)*19;g.globalAlpha=l*Math.sin(u*Math.PI);g.strokeStyle=i%2?'#fff3c0':'#ffd42e';g.lineWidth=i%2?4:7;g.beginPath();g.moveTo(-46-u*130,y);g.lineTo(-46-u*130-70*l*(1+i%3*.4),y);g.stroke()}g.restore()}
 g.globalAlpha=1}
// the little sign next to a name: two red arrows down for the weight, two gold ones up for the chasers
function crownSign(x,y,s,up,t){const b=calm?0:Math.floor(t*3)%2;for(const i of[0,1]){g.fillStyle=i===b||calm?up?'#ffd42e':'#ff6b78':up?'#b98a14':'#a33b47';const Y=y+(i-.5)*s*1.15;for(let j=0;j<3;j++){const r=j*s*.36,h=s*.36,yy=up?Y-s*.5+r:Y+s*.5-r-h;g.fillRect(x-r-h,yy,h*1.02,h*1.7);g.fillRect(x+r,yy,h*1.02,h*1.7)}}}
function drawCrown(t){const C=G.cr;if(!C||G.mode!==1)return;const h=G.ps.find(p=>p.id===C.h&&!p.out),k=calm?0:t;
 if(h){const[a,b]=h.A?.hd||[4,-96];const u=ease(sat(C.t/.6)),z=mix(.8,1.4,u);crownPic(g,h.x+a*SCALE,h.y+b*SCALE-18-z*20-Math.max(0,1-C.t*3)*60+(h.A?.sq||0)*22,z,h.vx*-.00012+Math.sin(k*5)*.05,k);if(!calm&&Math.random()<HD*.2)G.fx.push({x:h.x+(Math.random()-.5)*70,y:h.y-60-Math.random()*60,vx:-h.vx*.1,vy:-40,gr:0,r:5,t:0,d:.5,col:'#ffd42e',kind:'dot'});return}
 const y=C.y-104+Math.sin(k*3.4)*12;g.save();g.globalAlpha=.3+.12*Math.sin(k*5);g.fillStyle='#ffd42e';g.beginPath();g.arc(C.x,y,86,0,7);g.fill();g.globalAlpha=.55;g.lineWidth=5;g.strokeStyle='#fff3c0';g.setLineDash([18,14]);g.lineDashOffset=-k*50;g.beginPath();g.arc(C.x,y,86,0,7);g.stroke();g.restore();crownPic(g,C.x,y,1.7,Math.sin(k*2.2)*.12,k,1)}
// ---------- the ghost train that brings you back: one see-through car, all its lights on ----------
let CARG=null;const CARW=620;
function paintCar(){const c=(CARG=sheet(CARW+80,240)).getContext('2d'),B='#9ff0c4',D='#4fae88',W='#f4ffe6',hem=[];c.translate(40,24);c.lineJoin='round';for(let x=CARW-10,i=0;x>4;x-=38,i++)hem.push([x,i%2?176:146]);
 ink(c,hard([[0,142],[0,22],[14,4],[CARW-70,4],[CARW-26,16],[CARW,66],[CARW,142],...hem]),B,7);rect(c,20,0,CARW-110,14,D,5,5);
 for(let i=0;i<4;i++){rect(c,26+i*122,36,66,50,W,8,5);for(const X of[20,44]){dot(c,26+i*122+X,60,5,8,INK)}if(i<3)rect(c,100+i*122,34,36,100,D,5,5)}
 rect(c,CARW-92,30,58,54,W,8,5);dot(c,CARW-18,112,11,11,'#fff8c0');rect(c,6,98,CARW-96,9,'#ff86c0',3,.01);rect(c,6,111,CARW-96,6,'#35c8ee',3,.01);
 // the face at the front: a grin, because it likes its job
 c.lineWidth=5;c.strokeStyle=INK;c.beginPath();c.arc(CARW-58,104,20,.15,Math.PI-.15);c.stroke()}
function ghostCar(x,y,dir,a,al,t){if(!CARG)paintCar();const j=calm?0:Math.sin(t*11)*4;g.save();g.translate(x,y+j);g.scale(dir,1);g.rotate(a);const im=k=>g.drawImage(CARG,-CARW*.52-40-k,-24);if(!calm)for(const k of[80,40]){g.globalAlpha=al*.2;im(k)}g.globalAlpha=al*.88;im(0);g.globalAlpha=al*.28;poly(g,'#f4ffe6',[CARW*.48-18,104],[CARW*.48+330,40],[CARW*.48+330,190],[CARW*.48-18,122]);g.restore()}
function drawRides(t){for(const p of G.ps){const r=p.gt;if(!r||p.out)continue;if(!r.by){ghostCar(p.x,p.y,p.face,(r.a||0),sat(r.t/.3),t);if(!calm&&G.fx.length<160&&Math.random()<HD*.6)G.fx.push({x:p.x-p.face*CARW*.5,y:p.y+40+Math.random()*90,vx:-p.face*160,vy:-30,gr:-40,r:12+Math.random()*12,t:0,d:.6,col:'#b8ffd6',kind:'mist'});continue}
  const q=G.ps.find(q=>q===r.by||q.id===r.by);if(!q)continue;const h=q.A?.hand||[0,-60],a=q.x+h[0]*SCALE,b=q.y+h[1]*SCALE;for(const[w,c]of[[12,INK],[6,'#3fd07c']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(a,b);g.lineTo(p.x,p.y-46);g.stroke()}}
 // a feature: both partners tied together by one long note
 const D=G.duet;if(!D||D.t>1.5*SPD||D.a.out||D.b.out)return;const k=sat(D.t*4)*sat((1.5*SPD-D.t)*3),{a,b}=D,n=30;for(const[w,c]of[[20,INK],[12,'#8fe04a'],[4,'#fff']]){g.globalAlpha=k;g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<=n;i++){const q=i/n;g.lineTo(mix(a.x,b.x,q),mix(a.y,b.y,q)-44+Math.sin(q*22-(calm?0:t*26))*26*Math.sin(q*Math.PI))}g.stroke()}g.globalAlpha=1}
// what the computers do on top of racing: chase the crown, look after their partner, answer a special with their own
function botPlan(p,o,H,dt){const luck=l=>Math.random()<dt*l[PR.lvl];
 if(G.mode===2){const q=mate(p);if(canPull(p)&&luck([.5,1.2,2.6]))fire({k:'pull',by:p.id,to:q.id});p.join=!!q&&!p.spc&&!q.out&&G.time-(q.spAt??-99)<DUET&&Math.hypot(q.x-p.x,q.y-p.y)<2000&&luck([1,2,4]);return}
 if(G.mode!==1||H===p)return;const T=H||G.cr,past=p.prog-T.prog,dx=T.x-p.x,level=Math.abs(T.y-p.y)<120;
 // right behind the wearer: slide into them
 p.lunge=(p.lunge||0)-dt;if(H&&p.lunge<-1&&p.ground&&level&&dx*p.face>0&&Math.abs(dx)<170&&luck([.7,1.6,3.2]))p.lunge=.45;if(p.lunge>0&&!o.j)o.d=1;if(past<40)return;
 // already past it: turn round if it is close by on the same floor, or else wait for it to come
 if(level&&Math.abs(dx)<900&&Math.abs(floorAt((p.x+T.x)/2,p.y-30)-p.y)<70){o.r=dx>0;o.l=!o.r;o.j=0;o.d=!!H&&p.ground&&Math.abs(dx)<230}else if(past>260)o.l=o.r=o.b=o.j=0}
// ---------- how it all sounds ----------
Object.assign(SFX,{
 crown(){run([72,76,79,84,88],.06,.3,'triangle',.12);bell(2093,.8,.12,.26,2,.8);hiss(.2,6000,.2,2600,1,.02);claps(1,.14,.24);thump(58,.3,.7,.12)},
 step_crown(){thump(64,.11,.6);bell(1760,.05,.05,0,2.4,1.2)},
 crownoff(){for(const[f,w]of[[1480,0],[1180,.1],[1320,.19],[990,.27]])bell(f,.24,.16,w,2.4,1.2);tone(700,180,.3,'triangle',.1);thump(130,.14,.4,.08)},
 ghostin(){for(const[f,d]of[[262,0],[330,.03],[392,.06]])wob(f*.94,f,1.3,'triangle',.13,6,12,d);hiss(1.1,300,.3,1500,1,0,.5);for(let i=0;i<4;i++){thump(90,.09,.4,.2+i*.2);thump(76,.08,.3,.27+i*.2)}},
 ghostoff(){hiss(.5,1800,.4,300,1);wob(392,262,.6,'triangle',.12,7,14);tone(220,880,.18,'sine',.14);bell(1318,.5,.1,.06)},
 feat(){run([60,67,72,76,79,84],.05,.5,'sawtooth',.05);thump(60,.5,1);bell(1568,.9,.12,.25);hiss(.4,900,.4,5200,1,.02);claps(1,.1,.3);duck(.35,.5)}});
Object.assign(LOUD,{crown:.75,step_crown:.35,crownoff:.79,ghostin:.93,ghostoff:.89,feat:.35,sway:1.2});
