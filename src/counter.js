// ---------- reading an attack and getting away from it ----------
// Every attack has one of four shapes, and each shape has one answer: slide under a line, jump a wave, flash step through a ring, get away from a body.
// what it is called, its shape, and how to get away next time
const WHY={cero:['Cero','slide','Slide under the beam.'],hado:['Hadouken','slide','Slide under the fireball.'],mic:['Mic Drop','slide','Slide and the mic flies over you.'],diss:['Diss Track','slide','Slide as the CD gets close.'],gum:['Gum-Gum Grab','slide','Slide under the fist.'],swap:['Beat Switch','slide','Slide to stay where you are.'],bolt:['Lightning','slide','Slide just before it strikes.'],stars:['Shooting Stars','slide','Slide under the stars.'],jump:['Jump Out','slide','Slide when they take off.'],
 shinra:['Shinra Kick','slide','Slide under the kick.'],titan:['Titan Punch','jump','Jump over the fist.'],
 kame:['Kamehameha','jump','Too big to slide under. Jump it.'],purple:['Hollow Purple','jump','Jump it. Walls will not stop it.'],quake:['Quake','jump','Be in the air when it reaches you.'],snake:['Snake Bite','jump','Jump over the snake.'],fire:['Fire Trail','jump','Jump over the flames.'],merch:['Merch Drop','jump','Jump over the boxes.'],
 stop:['Time Stop','ring','Flash step on the last tick.'],push:['Almighty Push','ring','Flash step as the ring closes. Boost halves it.'],bass:['808 Blast','ring','Boost through it, or flash step.'],mute:['Mute','ring','Flash step through the ring.'],rocket:['Rock-et Science','ring','Flash step through the rocket.'],eye:['Third Eye','ring','Flash step through the ring.'],slow:['Slow Motion','ring','Flash step through the ring.'],feat:['A feature','ring','Flash step through the ring.'],
 star:['Super Star','move','Change road. Merch boxes slow it down.'],ape:['Gorilla Ride','move','Hook a beam and let it run past under you.'],kart:['Go-Kart','move','Hook a beam. A kart can\'t climb.'],mosh:['Mosh Pit','move','Stay clear of the spikes.'],pnc:['Pounce','move','Slide out from under the shadow.'],under:['Undercover Slide','move','Jump over it.'],tackle:['Tackle','move','Jump over it, or slide too.'],
 rubble:['Falling pieces','move','Watch out near cracked spots.'],flood:['The flood','jump','Jump on top of the wave, or climb.'],croc:['A crocodile','move','Stay out of the water, or ride on its back.'],lightning:['Lightning','move','Get away from the yellow ring.'],branch:['A falling branch','move','Watch for the shadow on the ground.'],train:['The train','move','Take the high road when the bell rings.'],rail:['The live rail','jump','Jump over it.']};
// Waves that leave from a racer. c: wind-up and o: time to reach the edge, both on a real clock. r: how far. A hit during the wind-up stops them.
const RING={stop:{c:.5,o:.3,r:2200,col:'#ffd42e'},push:{c:.5,o:0,r:640,col:'#b06bff'},mute:{c:.25,o:.5,r:1400,col:'#25c9e8'},eye:{c:.25,o:.5,r:1100,col:'#a06be0'},slow:{c:.25,o:.5,r:1500,col:'#8fd6ff'},quake:{c:.2,o:.4,r:900,col:'#e0a45c'},jump:{c:0,o:.2,r:170,col:'#fff'},feat:{c:.2,o:.5,r:1300,col:'#8fe04a'}};
function pulse(k,by,x,y,full){G.pulse=[...G.pulse,{k,by,full,x,y,t:0,...RING[k],hit:new Set}].slice(-8);const m=mine();if(RING[k].c&&m&&m!==by&&!ally(m,by)&&!m.out&&Math.hypot(m.x-x,m.y-y)<RING[k].r*1.1){banner(WHY[k][0]+' from '+by.name,1);sfx('warn')}}
const front=w=>w.o?w.r*sat((w.t-w.c)/w.o):w.r;
function runPulses(dt){for(const w of G.pulse){const by=w.by,held=w.t<w.c;w.t+=dt/SPD;
  if(held){if(by.out||by.stun>0||by.frz>0){w.end=1;if(!by.out){pop('Stopped!',by.x,by.y-90,'#3fd07c',62);sfx('fizzle',by)}continue}
   w.x=by.x;w.y=by.y;by.cast=1;by.castK=w.k;by.castF=by.face;by.castA=0;if(w.t<w.c)continue;release(w)}
  if(w.k!=='push'){const R=front(w);for(const q of G.ps)if(q!==by&&!ally(by,q)&&!q.out&&!w.hit.has(q.id)&&Math.hypot(q.x-w.x,q.y-w.y)<=R){w.hit.add(q.id);land(w,q)}}
  if(w.t>=w.c+w.o)w.end=1}
 G.pulse=G.pulse.filter(w=>!w.end)}
// the moment the wind-up is over
function release(w){const{k,by,x,y}=w,at={vx:0,vy:0,gr:0},show=(kind,d)=>G.fx.push({x,y,...at,r:0,t:0,d,kind,who:by});
 if(k==='push')return blast(by,x,y-30,true,w.full);
 if(k==='stop'){G.stop={x,y,t:0,by};sfx('stop',by)}
 if(k==='eye')show('eye',.95);if(k==='slow')show('clock',1.2);
 if(k==='quake'){const s=[];for(let i=0;i<9;i++)for(const d of[-1,1]){const X=x+d*(74+i*92),Y=floorAt(X,y-40);if(Math.abs(Y-y)<70)s.push([X,Y,i,d])}G.fx.push({x,y,...at,r:0,t:-.1,d:.95,kind:'quake',s},{x,y,...at,r:900,t:0,d:.6,kind:'ring',col:w.col},{x,y,...at,r:60,t:0,d:.9,kind:'crack'});G.shake=1}}
// it reaches somebody
function land(w,q){const{k,by}=w;
 if(k==='quake'?!q.ground:k==='jump'?q.slide||q.dive:q.gh>0){if(Math.abs(q.y-w.y)<300||k!=='quake')dodged(q);return}if(safe(q))return dodged(q);if(q.ears>0)return deaf(q);
 if(k==='feat'){if(q.local)knock(q,q.vx*.2+(q.x<w.x?-1:1)*420,-620,.4,0,k,by);return}if(k==='quake'||k==='jump'){if(q.local)k==='quake'?knock(q,q.vx*.5,-600,.3,0,k,by):knock(q,q.vx*.4+(q.x<w.x?-1:1)*140,-340,.35,0,k,by);return}
 hurt(q,k,by);if(k==='stop')q.frz=MOVES.stop.d;if(k==='mute')q.mute=2.6;if(k==='eye')q.flip=1.6;if(k==='slow')q.slo=1.7;
 if(q.id===me)banner(by.name+({stop:' stopped time',mute:' muted you',eye:' hypnotized you. Steer backwards!',slow:' slowed you down'})[k],1.3)}
// ---------- getting away with it ----------
function dodged(q){if(gone(q))return;pop('Dodged!',q.x,q.y-90,'#3fd07c',62);style(q,40);perfect(q)}
// A flash step in the last moment: the step is free, you leave faster, and time holds its breath.
// Against the computer the race really slows down. With other people in it, only your own picture does.
const HOLD=.28;
function perfect(q){if(!(q.dash>0)||G.time<q.pf)return;q.pf=G.time+.5;if(counted())tal(q).perf++;G.pops=G.pops.filter(o=>o.s!=='Dodged!'||o.t>0);pop('Perfect!',q.x,q.y-190,'#ffd42e',84,q);G.fx.push({x:q.x,y:q.y-40,vx:0,vy:0,gr:0,r:190,t:0,d:.4,kind:'wave',col:'#b06bff'});burst(q.x,q.y-40,16,'#e6d0ff',560);
 if(q.local){q.meter=Math.min(1,q.meter+q.paid);q.paid=0;if(q.dv)q.dv=Math.min(HARD,q.dv+260);else q.vx+=q.face*260;q.mo=Math.min(1,q.mo+.12)}style(q,60);if(q.id===me&&KO!==2||q.inp)sfx('perfect',q);if(q.id===me&&KO!==2)G.sm=HOLD}
const slowmo=()=>(RIDE?.slow??1)*(G?.sm>0&&solo()?mix(1,.2,sat(G.sm*9)):1);
// ---------- the most urgent thing heading for a racer: what it is, how to get away, and the time left on a real clock ----------
function threat(p){let b=null;if(p.out||p.stun>0||gone(p)||p.ears>0||p.bats>0||p.star>0||p.mosh>0||p.inv>.3)return b;
 const add=(o,k,t,how=WHY[k][1],dir=0)=>{if(t<(b?b.t:1))b={o,k,t:Math.max(0,t),how,dir}},v=Math.abs(p.vx),s=Math.sign(p.vx)||p.face;
 for(const f of G.fly)if(f.q===p&&!f.hit&&!f.done)add(f,f.swap?'swap':f.bolt?'bolt':f.gum?'gum':f.mic?'mic':'diss',f.t);
 for(const w of G.atk){if(w.by===p||ally(w.by,p)||w.hit.has(p.id))continue;if(w.m.turn){const d=Math.hypot(p.x-w.x,p.y-34-w.y);if(w.t>w.m.c&&w.q===p||d<200)add(w,w.a,d/w.m.v/SPD+Math.max(0,w.m.c-w.t));continue}const m=w.m,sp=m.v||m.rush,held=w.t<m.c,X=(p.x-w.x)*w.f,off=Math.abs((p.y-34-w.y)*Math.cos(w.ang)-X*Math.sin(w.ang)),fly=sp?Math.max(0,X-(m.rush?m.r+(held?m.reach:0):20))/sp/SPD:0;
  if(held?w.q===p||!w.q?.id&&X>0&&X<(m.rush?1300:800)&&off<120:X>-20&&off<m.r+(sp?90:60)&&(sp?fly<.5:X<w.len+60&&!(m.a&&w.t>m.c+m.a)))add(w,w.a,(held?m.c-w.t:0)+fly)}
 for(const w of G.pulse){if(w.by===p||ally(w.by,p)||w.hit.has(p.id))continue;const d=Math.hypot(p.x-w.x,p.y-w.y);if(d<w.r&&(w.k!=='quake'||Math.abs(p.y-w.y)<300))add(w,w.k,w.c-w.t+w.o*d/w.r)}
 // things on the floor ahead of you
 if(p.ground&&v>200){for(const f of G.fires)if(f.by!==p.id&&!friendly(f.by,p)&&(f.x-p.x)*s>0&&(f.x-p.x)*s<v*.55&&Math.abs(f.y-p.y)<40)add('fire'+f.by,'fire',(f.x-p.x)*s/v/SPD);
  for(const q of G.merch)if(q.t>(q.by===p.id?1.2:0)&&!friendly(q.by,p)&&(q.x-p.x)*s>0&&(q.x-p.x)*s<v*.55&&Math.abs(q.y-p.y)<40)add(q,'merch',(q.x-p.x)*s/v/SPD)}
 // and racers you do not want to touch
 for(const q of G.ps){if(q===p||ally(p,q)||q.out||q.stun>0||p.inv>0)continue;
  if(q.pnc>0&&!q.ground){const z=lands(q);if(Math.abs(z.x-p.x-p.vx*z.t)<150&&Math.abs(z.y-p.y)<90)add(q,'pnc',z.t/SPD,'move',2);continue}
  const k=q.star>0?'star':q.ape>0?'ape':q.kart>0?'kart':q.mosh>0?'mosh':q.under>0?'under':0,X=p.x-q.x,d=Math.abs(X);if(!k||d>800||Math.abs(p.y-q.y)>90)continue;const t=Math.max(0,d-60)/Math.max(1,(q.vx-p.vx)*Math.sign(X))/SPD;if(t<.8||d<150)add(q,k,Math.min(t,.7),'move',k==='under'||k==='mosh'?-1:other(p))}
 return b}
// which way the other road is: -1 up, 1 down
const other=p=>{for(const l of[ONE,S])for(const s of l)if(s.k!=='grip'&&!s.off&&p.x>s.x&&p.x<s.x+s.w&&s.y<p.y-120&&s.y>p.y-660)return-1;return floorAt(p.x,p.y+40)<p.y+900?1:-1};
// where a racer in the air comes down, and when
function lands(p){let{x,y,vx,vy}=p,t=0;while(t<1.2){t+=1/30;const[a,m]=weigh({...p,vy});vy=Math.min(m,vy+a/30);x+=vx/30;const f=floorAt(x,y-10);y+=vy/30;if(vy>0&&y>=f){y=f;break}}return{x,y,t}}
// a step costs nothing when it saves you, so a racer with no boost left still has an answer
const due=p=>{const w=threat(p);return!!w&&w.t<.2};
// ---------- two attacks that meet burst and are gone. Hollow Purple only stops for the big ones. ----------
function clashes(){const L=[];for(const w of G.atk)if(!w.end&&w.t>=w.m.c&&!(w.m.a&&w.t>w.m.c+w.m.a))L.push({w,by:w.by,x:w.x,y:w.y,r:w.m.r,X:w.len?w.f*Math.cos(w.ang)*w.len:0,Y:w.len?Math.sin(w.ang)*w.len:0,big:w.m.big&&!w.p});
 for(const f of G.fly)if(!f.swap&&!f.bolt&&!f.hit){const k=1-f.t/f.d;L.push({w:f,by:f.by,x:mix(f.x,f.q.x,k),y:mix(f.y,f.q.y-46,k)-Math.sin(k*Math.PI)*60,r:16,X:0,Y:0})}
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.by===b.by||a.w.end||b.w.end)continue;const n=1+Math.ceil(Math.hypot(a.X,a.Y)/60),q=b.X*b.X+b.Y*b.Y;let hit=null;
  for(let u=0;u<n&&!hit;u++){const x=a.x+a.X*u/n,y=a.y+a.Y*u/n,v=q?sat(((x-b.x)*b.X+(y-b.y)*b.Y)/q):0,X=b.x+b.X*v,Y=b.y+b.Y*v;if(Math.hypot(x-X,y-Y)<a.r+b.r+34)hit=a.X&&b.X?[(a.x+b.x)/2,(a.y+b.y)/2]:a.X?[X,Y]:[x,y]}
  if(!hit)continue;if(!a.w.m?.thru||b.big)a.w.end=1;if(!b.w.m?.thru||a.big)b.w.end=1;const[x,y]=hit;pop('Clash!',x,y-60,'#ffd42e',84);sfx('clash',{x,y});for(const o of[a,b]){burst(x,y,12,o.w.m?.col||'#ff4f93',620);style(o.by,30)}G.fx.push({x,y,vx:0,vy:0,gr:0,r:170,t:0,d:.45,kind:'wave',col:'#fff'});G.shake=Math.max(G.shake,.6)}
 G.fly=G.fly.filter(f=>!f.end)}
// ---------- how it all looks ----------
const RINGC='#b06bff',TELL={slide:'#ffd42e',jump:'#35c8ee',move:'#ff4b3e'},ARROW=hard([[-13,-36],[13,-36],[13,-2],[34,-2],[0,36],[-34,-2],[-13,-2]]);
// one sign for every person on this screen: an arrow over the head, or a ring that closes in on them
function warnings(t,dt){if(G.phase!=='run'||G.time<0||SET.warn)return;for(const p of G.ps){if(p.id!==me&&!p.inp)continue;const s=p.wn||={k:0,left:0,age:9},w=threat(p);
  if(w&&(w.t<.85||w.how==='ring')){if(s.o!==w.o){s.o=w.o;s.age=0;if(w.how==='move')sfx('warn')}s.w=w;s.left=.12}else s.left-=dt;s.age+=dt;s.k=toward(s.k,!p.out&&s.left>0?1:0,dt/.09);if(s.k<=0||!s.w)continue;
  const{how,t:T,dir}=s.w,near=1-sat(T/.6),now=T<.16&&s.left>0,z=Math.max(1,HS*.5)*s.k;
  if(how==='ring'){const x=p.x,y=p.y-46,R=mix(56,250,sat(T/.7)),c=now&&!calm&&Math.floor(t*30)%2?'#fff':RINGC;g.globalAlpha=s.k;for(const[r,w,q]of[[56,9,INK],[56,4,'#e6d0ff'],[R,20,INK],[R,11,c]]){g.lineWidth=w;g.strokeStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.stroke()}g.globalAlpha=1;continue}
  const bob=calm?0:Math.sin(s.age*(16+near*12))*(5+near*5),d=how==='slide'?1:how==='jump'?-1:dir===2?1:dir,y=Math.max(p.y-(how==='move'?266:226)*Math.min(1.25,z),G.cy-VH/2+90*HS*.5)+bob*d;
  g.save();g.translate(p.x,y);g.scale(z*(1+near*.25),z*(1+near*.25));if(how==='move')label('Move!',0,28,34,'#fff','#e0241b');g.scale(1,d);HALO=9;HC='#fff';ink(g,ARROW,TELL[how],6);HALO=0;ink(g,ARROW,now&&!calm&&Math.floor(t*30)%2?'#fff':TELL[how],6);g.restore()}}
// under the racers: how far a push will reach, and where a pounce comes down
function floorMarks(t){for(const w of G.pulse)if(w.k==='push'&&w.t<w.c){const k=w.t/w.c,y=floorAt(w.x,w.y-10);g.globalAlpha=.16+.12*k;g.fillStyle=RINGC;g.beginPath();g.arc(w.x,w.y-30,w.r,0,7);g.fill();g.globalAlpha=1;g.setLineDash([34,22]);g.lineDashOffset=calm?0:-t*160;for(const[l,c]of[[13,INK],[7,RINGC]]){g.lineWidth=l;g.strokeStyle=c;g.beginPath();g.arc(w.x,w.y-30,w.r,0,7);g.stroke()}g.setLineDash([]);for(const d of[-1,1])for(const[l,c]of[[17,INK],[9,'#e6d0ff']])line(g,[[w.x+d*w.r,y-58],[w.x+d*w.r,y],[w.x+d*(w.r-70),y]],l,c)}
 for(const p of G.ps)if(p.pnc>0&&!p.ground&&!p.out){const z=lands(p),k=1-sat(z.t/.7)*.5;g.fillStyle='#10141cb0';g.beginPath();g.ellipse(z.x,z.y+2,74*k,15*k,0,0,7);g.fill();for(const[l,c]of[[11,INK],[6,'#ff4b3e']]){g.lineWidth=l;g.strokeStyle=c;g.beginPath();g.ellipse(z.x,z.y+2,92*k,19*k,0,0,7);g.stroke()}}}
// the wind-up around whoever is doing it, then the wave itself
function drawPulse(w,t){const{x,y,col}=w,held=w.t<w.c,k=held?w.t/w.c:0;
 if(held){if(w.k==='stop'){const n=Math.floor(k*4),a=(n+ease(sat((k*4-n)*4)))*TAU/4,Y=y-46;g.globalAlpha=.9;ink(g,ball(x,Y,92),'#241a45d0',7);g.globalAlpha=1;g.lineWidth=7;g.strokeStyle=col;g.beginPath();g.arc(x,Y,80,-Math.PI/2,-Math.PI/2+TAU*k);g.stroke();for(let i=0;i<12;i++){const q=i*TAU/12;line(g,[[x+Math.cos(q)*66,Y+Math.sin(q)*66],[x+Math.cos(q)*74,Y+Math.sin(q)*74]],i%3?3:6,'#fff')}line(g,[[x,Y],[x+Math.sin(a)*62,Y-Math.cos(a)*62]],8,col)}
  else for(let i=0;i<2;i++){const r=mix(150,34,(k+i*.5)%1);for(const[l,c]of[[10,INK],[5,col]]){g.globalAlpha=sat(k*3);g.lineWidth=l;g.strokeStyle=c;g.beginPath();g.arc(x,y-46,r,0,7);g.stroke()}}g.globalAlpha=1;return}
 if(w.k==='jump'||w.k==='push')return;const R=front(w);if(R<8)return;g.globalAlpha=sat((1-R/w.r)*5+.15);if(w.k==='quake'){for(const d of[-1,1])for(const[h,c]of[[92,INK],[78,col]]){const X=x+d*R,Y=floorAt(X,y-40);if(Math.abs(Y-y)<90)dart(X-d*6,Y,X+d*16,Y-h,c===INK?22:15,c)}}
 else for(const[l,c]of[[26,INK],[14,col],[5,'#fff']]){g.lineWidth=l;g.strokeStyle=c;g.beginPath();g.arc(x,y-40,R,0,7);g.stroke()}g.globalAlpha=1}
