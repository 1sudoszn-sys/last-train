// Every attack: standing there gets you hit, doing what the warning says gets you out. Then the other ways out, and the replay card. node counters.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x))};
p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n')[1])});await p.goto(require('./track').URL);await p.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));await require('./track').small(p);
const r=await p.evaluate(OLD=>{window.requestAnimationFrame=()=>0;advance=()=>{};useMap({...OLD,w:16000,solid:[[0,0,16000,140],[0,0,200,1800],[15700,0,300,1800],[200,1560,15500,240]],grip:[[1100,1165,3000]],one:[],slope:[],strip:[],box:[],train:null,rail:null,path:[[700,1500],[14000,1500],[14000,400],[700,400],[700,1500]]});
 const m=G.ps[0],d=G.ps[1],o={},pops=[],pp=pop;window.pop=(...a)=>{pops.push(a[0]);pp(...a)};
 const zero={vx:0,vy:0,h:58,ground:true,grade:0,stun:0,inv:0,item:null,face:1,rope:null,hk:null,slide:false,dive:false,air:1,cd:0,lock:0,coy:0,wallT:0,tk:0,meter:1,onT:false,hop:false,turn:0,down:0,crawl:0,side:0,sw:0,trk:0,dash:0,dv:0,ride:0,chg:0,wr:0,hero:0,...Object.fromEntries(TIMERS.map(k=>[k,0])),slo:0,frz:0,mad:0,spc:9,out:false,mo:0,wear:null,cast:0,ss:false,last:null,pf:0,paid:0,ch:0,face:1};
 const at=(z,e)=>{for(const k in kb)delete kb[k];for(const k in tap)delete tap[k];readInput();Object.assign(G,{pulse:[],sm:0,fly:[],merch:[],zones:[],fires:[],rings:[],fx:[],atk:[],cuts:[],cards:[],stop:null,time:1,dg:0});pops.length=0;Object.assign(inp,{jump:0,cast:0,use:0,dash:0,sp:0,hold:0});Object.assign(m,zero,{x:1000,y:1560},z);m.prog=0;track(m);Object.assign(d,zero,{x:600,y:1560},e);d.dummy=d.local=true;d.prog=e?.prog??m.prog-400};
 const run=(n,f)=>{for(let i=0;i<n;i++){if(f?.(i)===0)return;G.time=1+i/60;m.trk=9;tick(1/60)}};
 // what each attack is set off with, and the racer it takes
 const use=k=>{const sp={mute:4,bolt:10,eye:11,quake:12,stars:15,snake:16,slow:18}[k];if(sp){d.ch=sp;specialEv({k:'sp',by:d.id,x:d.x,y:d.y,f:1,c:sp,to:m.id},d)}else if(k==='fire')G.fires=[{x:m.x+260,y:1560,t:0,by:d.id,w:0}];else if(k==='merch')G.merch=[{x:m.x+260,y:1560,t:2,by:d.id,n:'n1',vy:0,ground:true}];else if(k==='mic'||k==='diss')applyEv({k,by:d.id,to:m.id});else{d.item=k;useItem(d)}};
 // press what the warning over the racer asks for, at the last moment, the way a person does
 const answer=()=>{const w=threat(m);if(!w)return;o.seen[w.k]=w.how;if(w.how==='slide'&&w.t<.3)kb.ArrowDown=1;if(w.how==='jump'&&w.t<.2&&m.ground&&!m.jt){tap.jump=1;kb.Space=1}if(w.how==='ring'&&w.t<.06&&!m.dash&&!m.t1){tap.r=tap.flash=1;m.t1=tickN}};
 const bad=()=>m.last?.k||0;o.seen={};
 const round=(k,on)=>{m.t1=0;at({x:1000,vx:['fire','merch'].includes(k)?500:0},{x:k==='push'?800:600,vx:0,face:1});if(['fire','merch'].includes(k))kb.ArrowRight=1;use(k);run(120,()=>{if(on)answer()});return bad()};
 o.stood={};o.dodged={};for(const k of['cero','shinra','titan','hado','mic','diss','gum','bolt','stars','kame','purple','quake','snake','fire','merch','stop','push','mute','eye','slow'])for(const on of[0,1])o[on?'dodged':'stood'][k]=round(k,on);
 // a hit during the wind-up means it never happens
 o.stopped=['stop','push','mute','eye','slow','quake'].map(k=>{at({x:900},{});use(k);run(6);d.inv=0;knock(d,-200,-300,.4,0,'mic',m);run(90);return[k,bad(),pops.includes('Stopped!'),G.pulse.length]});
 const push=boost=>{at({x:800},{x:600});use('push');let v=0;run(60,()=>{m.x=800;m.vx=0;kb.KeyV=kb.ArrowRight=boost;if(m.last){v=-m.vy;return 0}});return Math.round(v)};o.push=[push(0),push(1)];
 // a perfect dodge gives the step back, a push forward, and the slow moment
 at({x:1000,vx:500},{});m.meter=.2;m.t1=0;use('stop');let v0=0;run(60,()=>{answer();if(!v0&&pops.includes('Perfect!'))v0=[m.meter,m.dv,G.sm,m.frz];if(v0)return 0});o.perfect=v0;at({x:1000},{});run(5);run(6);tap.r=tap.flash=1;run(3);o.plain=[m.meter,G.sm];
 // attacks that meet
 const meet=(a,b,n=0)=>{at({x:600,face:1},{x:1700,face:-1,prog:400});m.item=a;useItem(m);run(110,i=>{if(i===n){d.item=b;useItem(d)}});return[bad(),d.last?.k||0,pops.includes('Clash!')]};o.clash=[meet('cero','cero'),meet('hado','hado'),meet('purple','hado',30),meet('shinra','shinra'),meet('titan','titan')];
 // the star, the kart, the pounce and the 808
 at({star:2.6,vx:1100,x:1000},{});G.merch=[{x:1200,y:1560,t:2,by:d.id,n:'n2',vy:0,ground:true}];kb.ArrowRight=1;let lo=9e9;run(50,()=>{if(m.x>1200)lo=Math.min(lo,m.vx)});o.star=[pops.includes('Slowed!'),Math.round(lo),!!m.last];
 at({kart:2.6,vx:900,x:1000},{});kb.ArrowRight=1;run(3);tap.hook=1;kb.KeyX=1;let r2=0;run(40,()=>{if(m.rope||m.hk)r2=1});o.kart=[r2];at({vx:900,x:1000},{});kb.ArrowRight=1;run(3);tap.hook=1;kb.KeyX=1;r2=0;run(40,()=>{if(m.rope||m.hk)r2=1});o.kart.push(r2);
 at({kart:2.6,vx:900,x:1000},{});G.merch=[{x:1200,y:1560,t:2,by:d.id,n:'n3',vy:0,ground:true}];kb.ArrowRight=1;run(50);o.kart.push(pops.includes('Spun out!'),m.kart);
 PR.fight=1;const pounce=s=>{at({x:1000},{x:1000,y:1200,ground:false,pnc:1,vy:600});if(s){kb.ArrowDown=1;m.slide=true;m.vx=500}let sign=0;run(45,()=>{if(threat(m)?.k==='pnc')sign=1;if(s)kb.ArrowDown=kb.ArrowRight=1});return[bad(),sign]};o.pounce=[pounce(0),pounce(1)];PR.fight=0;
 at({x:1000},{});G.zones=[{x:1100,y:1520,t:5,by:d.id},{x:1050,y:1520,t:5,by:d.id,smoke:1},{x:1080,y:1520,t:5,by:m.id},{x:3000,y:1520,t:5,by:d.id}];m.item='bass';useItem(m);run(3);o.clear=G.zones.map(z=>[z.x,z.by===m.id]);
 // the sign over the racer draws whatever is coming
 for(const k of['cero','kame','shinra','titan','stop','push']){at({x:1000},{});use(k);for(let i=0;i<40;i++){tick(1/60);draw(1/60,i/60)}}
 return o},require('./track').OLD);
const no=Object.entries(r.stood).filter(([k,v])=>v!==k),hit=Object.entries(r.dodged).filter(([k,v])=>v);
ok('Standing still gets you hit by every attack',!no.length,no);ok('Doing what the warning says gets you out of every one',!hit.length,hit);ok('Each warning asks for one of the four answers',Object.keys(r.seen).length===20,r.seen);
ok('Hit someone while they wind up and it never happens',r.stopped.every(s=>!s[1]&&s[2]&&!s[3]),r.stopped);ok('Boosting halves an Almighty Push',r.push[1]>0&&r.push[1]<r.push[0]*.75,r.push);
ok('A perfect dodge is free, speeds you up and slows time',r.perfect&&r.perfect[0]>=.2&&r.perfect[1]>200&&r.perfect[2]>0&&!r.perfect[3],r.perfect);ok('Any other flash step costs boost and does not slow time',r.plain[0]<.8&&!r.plain[1],r.plain);
ok('Beams that meet burst and nobody is hit',r.clash.slice(0,2).every(c=>!c[0]&&!c[1]&&c[2]),r.clash);ok('Hollow Purple only stops for something big',r.clash[2][1]==='purple'&&!r.clash[2][0]&&r.clash[2][2],r.clash[2]);
ok('Merch slows a star without knocking it down',r.star[0]&&r.star[1]<700&&!r.star[2],r.star);ok('A kart cannot hook, and merch spins it out',!r.kart[0]&&r.kart[1]&&r.kart[2]&&!r.kart[3],r.kart);
ok('A Pounce shows itself and misses a slider',r.pounce[0][0]&&r.pounce[0][1]&&!r.pounce[1][0],r.pounce);ok('An 808 clears the zones around you, but not your own or far ones',r.clear.length===2&&r.clear.some(z=>z[1])&&r.clear.some(z=>z[0]===3000),r.clear);
// ---- the replay card, in a race against the computer ----
const q=await b.newPage({viewport:{width:1280,height:720}});q.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n')[1])});await q.goto(require('./track').URL);await q.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));
const c=await q.evaluate(()=>{window.requestAnimationFrame=()=>0;advance=()=>{};$('versus').click();launch();const o={};let T=0;const go=(n,f)=>{for(let i=0;i<n;i++){f?.(i);T+=1/60;tick(1/60)}};referee=()=>{};
 const out=(hit)=>{resetRound(0);G.cards=[];G.time=5;const m=mine();m.last=null;go(90);if(hit){m.inv=m.gh=0;knock(m,300,-400,.6,0,'cero',G.ps[1]);go(40)}m.out=false;fire({k:'out',id:me});const c=G.cards[0];if(!c)return 0;const at=[];let n=0,j=0;while(G.cards.length&&n++<600){if(n%2)tick(1/60);const keep=[G,VW,VH];draw(1/60,T+=1/60);if(G!==keep[0]||VW!==keep[1]||VH!==keep[2])at.push('mixed up');}return{title:c.title,tip:c.tip,lost:c.lost,secs:+(n/60).toFixed(1),at}};
 o.hit=out(1);o.fell=out(0);o.who=G.ps[1].name;o.want=WHY.cero[2];o.jokes=Object.values(JOKE).flat();return o});
ok('The replay card names what put you out and how to get away',c.hit.title==='Cero from '+c.who&&c.hit.tip===c.want&&!c.hit.lost&&!c.hit.at.length,c.hit);ok('With no hit it says you fell behind, with a joke',c.fell.lost&&c.fell.title==='Fell behind'&&c.jokes.includes(c.fell.tip),c.fell);ok('The card is gone again in a few seconds',[c.hit,c.fell].every(k=>k.secs>1.5&&k.secs<5),[c.hit.secs,c.fell.secs]);
await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)})
