// Races against the computer, the closing frame, payback and the ragdoll.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:640,height:360}});let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x??''))};
p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n')[1])});await p.goto(require('./track').URL);await p.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));await require('./track').old(p);
const o=await p.evaluate(()=>{const o={},go=(n,f)=>{for(let i=0;i<n&&G;i++){f?.(i);tick(1/60);if(G&&i%9===0)G.fx=[]}},start=k=>{$(k).click();launch();G.time=1};
 // practice has no frame, and keeps its own settings
 start('solo');o.practice=[zoneAt(99),G.ps.length];G.ps[1].x=9000;go(30);o.practice.push(G.ps.some(p=>p.out),PR.mode);G=null;
 start('versus');o.versus=[G.ps.length,G.ps.every(p=>!p.dummy),PR.mode];o.zone=[1,8,20,40,70,200].map(t=>+zoneAt(t).toFixed(2));
 // left far behind: out, and the last one left wins the round. Three rounds win the match.
 const m=()=>G.ps[0];let r=0;while(G&&r++<9){const n=G.n;G.time=1;for(const p of G.ps.slice(1)){p.x=2000;p.y=3199;p.prog=0}Object.assign(m(),{x:7500,y:3100,prog:7000,inv:9});G.cx=7500;go(420,()=>{if(G.phase==='run')Object.assign(m(),{x:7500,y:3100,vx:0,prog:7000,inv:9})});(o.rounds||=[]).push([G?.phase,G?.ps.map(p=>p.score).join('')]);for(let i=0;i<260&&G&&G.n===n;i++)tick(1/60)}o.ended=!G&&!$('room').hidden;
 // the high and the low road are both in the frame early on
 start('versus');G.ps.length=2;Object.assign(G.ps[0],{x:5400,y:2400,vx:0,prog:4760});Object.assign(G.ps[1],{x:5400,y:3420,vx:0,prog:4700});G.cx=5400;G.cy=2300;for(let i=0;i<60;i++)camera(1/60);o.roads=G.ps.map(p=>+edge(p,1).toFixed(2));G=null;
 // the frame belongs to whoever is ahead: still the middle of it on either road, in the air or mid climb, with a smooth pan when the lead changes
 start('versus');G.ps.length=2;{const[a,c]=G.ps,put=(p,x,y,prog)=>Object.assign(p,{x,y,vx:0,vy:0,ground:true,rope:null,prog}),mid=()=>{for(let i=0;i<90;i++)camera(1/60);return+edge(a,1).toFixed(2)};
  o.mid=[[5400,2400],[5400,3420],[9000,1500],[9000,700],[3000,3420]].map(([x,y])=>{put(a,x,y,5000);put(c,x-900,y,4100);return mid()});
  put(a,5400,2400,5000);put(c,5400,3420,4990);mid();put(c,5400,3420,5200);let was=G.cy,top=0,jolt=0,v0=0;for(let i=0;i<90;i++){camera(1/60);const v=G.cy-was;top=Math.max(top,Math.abs(v));jolt=Math.max(jolt,Math.abs(v-v0));v0=v;was=G.cy}o.pan=[+edge(c,1).toFixed(2),+top.toFixed(1),+jolt.toFixed(1)];
  let sw=0;for(let i=0;i<120;i++){c.prog=5200;a.prog=5200+(i%2?60:-60);const l=G.ld;camera(1/60);if(l!==G.ld)sw++}o.side=sw}
 // too high or too low has a moment to get back, left behind is out at once
 start('versus');G.ps.length=3;{const[a,c,d]=G.ps,k=camera;camera=()=>{};G.cx=5400;G.cy=2300;for(const q of[a,d])Object.assign(q,{x:5400,y:2300});const s0=step;step=()=>{};const t=(x,y,n)=>{c.off=0;c.out=false;G.phase='run';G.time=1;for(let i=0;i<n;i++){Object.assign(c,{x,y});tick(1/60)}return c.out};o.grace=[t(5200,3400,80),t(5200,3400,130),t(5200,1200,80),t(3900,2300,80),t(3900,2300,130)];step=s0;camera=k}G=null;
 // whoever leads always fits in the smallest frame, all the way round, on either road
 o.lead=[0,1].map(k=>{const hi=k%2;lset('lt-map',k>>1);start('versus');G.ps.length=2;const q=G.ps[1],s=step;let w=0,at;q.hi=hi;step=(p,c,dt)=>s(p,p===q?c:ctl(),dt);G.ps[0].out=true;referee=()=>{};PR.train=1;go(60*170,i=>{G.time=90+i/60;if(i>90){const e=edge(q,LEAST);if(e>w){w=e;at=[q.x|0,q.y|0]}}});step=s;PR.train=0;const laps=q.prog/LOOP;G=null;return[+w.toFixed(2),at,+laps.toFixed(1)]});
 // payback
 const pay=own=>{start('versus');const m=G.ps[0];Object.assign(m,{x:3000,y:3420,meter:.2,spc:9,inv:0});G.ps.length=1;const w=referee;knock(m,300,-300,.35,own);const down=m.stun;let n=0;while(m.stun&&n++<200)step(m,ctl(),1/60);step(m,ctl(),1/60);const v=[+m.meter.toFixed(2),+(9-m.spc-n/60).toFixed(1),+down.toFixed(2)];G=null;return v};o.pay=[pay(0),pay(1)];
 // ragdoll: every racer, every kind of hit, drawn at 144 frames a second
 lset('lt-map',3);start('versus');G.ps.length=1;const R=o.rag={n:0,nan:0,limb:0,under:0,turn:0,jump:0,left:0,tilt:0};{const m=G.ps[0],spots=[[3200,3420],[1500,3300],[13000,2300],[5400,2400]],hits=[[300,-320,.35],[-300,-520,.35],[420,-480,.4],[780,-780,.5],[900,-300,.5],[0,-60,.3]];
  for(let ch=0;ch<NCH;ch++)hits.forEach(([a,c,s],k)=>{const[x,y]=spots[(ch+k)%4];Object.assign(m,{ch,x,y:floorAt(x,y-80),vx:k%2?1100:-600,vy:0,face:k%2?1:-1,ground:true,inv:0,stun:0,halo:0,rope:null,A:null,out:false,mosh:0});for(let i=0;i<30;i++)animate(m,1/144,i/144);m.ox=m.x;m.oy=m.y;knock(m,a,c,s);let L=null,ac=0;R.n++;
   for(let i=0;i<144*1.6;i++){ac+=1/144;while(ac>=1/60){ac-=1/60;m.ox=m.x;m.oy=m.y;G.time=9;step(m,ctl(),1/60)}const X=m.x,Y=m.y,q=1-ac*60;m.x+=(m.ox-X)*q;m.y+=(m.oy-Y)*q;animate(m,1/144,1+i/144);const A=m.A,P=A.P;m.x=X;m.y=Y;if(!P.every(Number.isFinite)||!Number.isFinite(A.full))R.nan++;
    if(A.rag){R.limb=Math.max(R.limb,Math.hypot(P[5],P[6]-P[1]),Math.hypot(P[8],P[9]-P[1]),Math.hypot(P[11],P[12]),Math.hypot(P[13],P[14]));for(const q of A.rag.q)R.under=Math.max(R.under,q.y-q.f)}
    if(L){R.turn=Math.max(R.turn,Math.abs(turnTo(A.full-L[0])));R.jump=Math.max(R.jump,...[5,6,8,9,11,12,13,14].map(j=>Math.abs(P[j]-L[1][j])))}L=[A.full,[...P]]}
   if(m.A.rag||m.stun)R.left++;R.tilt=Math.max(R.tilt,Math.abs(turnTo(m.A.spin)))})}
 for(const k in R)R[k]=+R[k].toFixed(2);G=null;return o});
ok('Practice has no frame',o.practice[0]===1&&!o.practice[2],o.practice);ok('Racing the computer: three rivals who really race',o.versus[0]===4&&o.versus[1]&&o.versus[2]===3,o.versus);
ok('The frame keeps getting smaller',o.zone.every((z,i)=>!i||z<=o.zone[i-1])&&o.zone[0]===1&&o.zone[2]===1&&o.zone[4]<1&&o.zone.at(-1)===.4,o.zone);
ok('Left behind means out, three rounds win the match',o.rounds.length===3&&o.rounds[0][1]==='1000'&&o.rounds[1][1]==='2000'&&o.ended,o.rounds);
ok('Both roads fit in the frame',o.roads.every(e=>e<.9),o.roads);ok('The leader always fits, even in the smallest frame',o.lead.every(l=>l[0]<1&&l[2]>1),o.lead);
ok('The leader is the middle of the frame at any height',o.mid.every(e=>e<.35),o.mid);ok('The frame pans smoothly to a new leader',o.pan[0]<.5&&o.pan[1]<60&&o.pan[2]<20,o.pan);ok('Racers side by side do not throw the frame about',o.side<=1,o.side);
ok('Whoever is outside the frame has a second and a half to get back',o.grace.join()==='false,true,false,false,true',o.grace);
ok('A hit pays back boost and special, a train does not',Math.abs(o.pay[0][0]-.6)<.02&&o.pay[0][1]>2.8&&o.pay[1][0]===.2&&o.pay[1][1]<.2,o.pay);
ok('Ragdoll: never breaks, limbs stay attached, nobody sinks into the floor',!o.rag.nan&&o.rag.limb<60&&o.rag.under<3,o.rag);ok('Ragdoll: no snaps, and everyone gets back up',o.rag.turn<.7&&o.rag.jump<28&&!o.rag.left&&o.rag.tilt<.1,o.rag);
await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)})
