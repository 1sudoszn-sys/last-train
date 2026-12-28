// Lock-on: throws and beams go for the closest racer, a runner who does nothing gets hit, one who reacts can get away, and mixtapes are fair. node aim.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x))};
p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n')[1])});await p.goto(require('./track').URL);await p.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));
const r=await p.evaluate(OLD=>{const o={};$('versus').click();launch();
 // mixtapes: first and last place, races and practice
 const m=G.ps[0],BX=BOX[0],odds=(ko,lead)=>{KO=ko;const n={};for(const k in ITEMS)n[k]=0;for(let i=0;i<5200;i++){G.time=9;G.box=BOX.map(()=>0);G.fx=[];G.pops=[];for(const q of G.ps)q.prog=lead?-9e3:9e3;Object.assign(m,{x:BX[0],y:BX[1]+30,vx:0,vy:0,prog:0,item:null,out:false,stun:0,inv:9});step(m,ctl(),1/60);n[m.item]++}KO=1;return n};
 o.odds=[odds(1,1),odds(1,0),odds(0,1)];
 // an open floor with one high platform
 useMap({...OLD,w:16000,solid:[[0,0,16000,140],[0,0,200,1800],[15700,0,300,1800],[200,1560,15500,240]],grip:[],one:[[250,1160,15400]],slope:[],strip:[],box:[],train:null,rail:null,path:[[700,1500],[14000,1500],[14000,400],[700,400],[700,1500]]});
 const Z={vx:0,vy:0,h:58,ground:true,grade:0,stun:0,inv:0,item:null,face:1,rope:null,hk:null,slide:false,dive:false,air:1,cd:0,lock:0,coy:0,wallT:0,tk:0,meter:.4,onT:false,turn:0,down:0,crawl:0,trk:0,dash:0,dv:0,ride:0,chg:0,wr:0,spc:9,out:false,mo:1,mad:0,y:1560,...Object.fromEntries(TIMERS.map(k=>[k,0])),slo:0,frz:0};
 referee=()=>{};coach=()=>{for(const q of G.ps)if(q.bot)q.pace=.95};think=q=>q.go?q.go(q.c||=ctl()):ctl();G.ps.length=3;const[,d,e]=G.ps,clean=()=>{Object.assign(G,{fly:[],atk:[],merch:[],zones:[],fx:[],pops:[],cuts:[],time:9,phase:'run'});for(const q of G.ps){q.c=null;q.go=null;q.A=null}};
 const lock=(k,a,b,z)=>{clean();Object.assign(m,Z,{x:6000,item:k,prog:0},z);Object.assign(d,Z,a,{prog:a.x-6000});Object.assign(e,Z,b,{prog:b.x-6000});useItem(m);const w=G.atk[0]||G.fly[0];return[d,e].indexOf(w.q)+(w.f<0?'<':'')};
 o.lock={};for(const k of['cero','kame','purple','hado','mic','diss'])o.lock[k]=[lock(k,{x:6400},{x:7200}),lock(k,{x:5700},{x:6900}),lock(k,{x:7300},{x:5500}),lock(k,{x:5500},{x:7000},{face:-1}),lock(k,{x:6400},{x:6300},{ghost:0})].join(' ');
 clean();Object.assign(m,Z,{x:6000,item:'cero',prog:0});Object.assign(d,Z,{x:6200,ghost:3,prog:200});Object.assign(e,Z,{x:6900,prog:900});useItem(m);o.ghost=G.atk[0].q===e;
 // how: what the target does, late: seconds on a real clock before they react
 const shot=(k,dx,vx,mv,up,how,late)=>{clean();Object.assign(m,Z,{x:7000,vx:mv,face:1,item:k,prog:0});Object.assign(d,Z,{x:7000+dx,y:up?1160:1560,vx,face:vx<0?-1:1,prog:dx});Object.assign(e,Z,{x:500,prog:-6500});let t=0;
  const go=(c,v)=>{Object.assign(c,ctl());if(v)c[v>0?'r':'l']=1;return c};d.go=c=>{go(c,vx);const w=G.atk[0];if(!d.go0&&t>=late&&(!w||!w.m.v||Math.abs(w.x-d.x)<650))d.go0=t;const u=t-d.go0;if(d.go0){if(how==='slide')c.down=1;if(how==='jump'){c.hold=1;if(!d.j1){d.j1=1;c.jump=.13}else if(u>.3&&!d.j2){d.j2=1;c.jump=.13}}}return c};d.j1=d.j2=d.go0=0;const sm=step;let hit=0;
  step=(q,c,dt)=>{if(q===m)c=go(ctl(),mv);sm(q,c,dt)};useItem(m);for(let i=0;i<150&&!hit;i++){t=i/60;e.x=500;G.fx=[];G.pops=[];tick(1/60*SPD);if(d.stun>0)hit=t||.01}step=sm;return+hit.toFixed(2)};
 const WAY={cero:'slide',kame:'jump',purple:'jump',hado:'slide',mic:'slide',diss:'slide'},cases=[];for(const dx of[-900,-500,-250,250,500,900])for(const vx of[0,700,1200])for(const mv of[0,1200])for(const up of[0,1])if(Math.abs(dx+(vx-mv)*.6)>150)cases.push([dx,vx,mv,up]);
 o.shots={};for(const k in WAY){const l=cases.map(c=>[c,shot(k,...c,'',0),shot(k,...c,WAY[k],.3)]);o.shots[k]={n:l.length,hit:l.filter(x=>x[1]).length,soonest:Math.min(...l.map(x=>x[1]||9)),dodged:l.filter(x=>x[1]&&!x[2]).length,bad:l.filter(x=>!x[1]||x[2]).map(x=>x.flat().join())}}
 return o},require('./track').OLD).catch(e=>{console.log('CRASH',e.message);process.exit(2)});
const fair=n=>Object.keys(n).length===15&&Object.values(n).every(v=>v>275&&v<420);
ok('Mixtapes give every power-up equally often, whatever your place',r.odds.every(fair),r.odds);
ok('Locks on to the closest racer, in front or behind',Object.values(r.lock).every(s=>/^0 0<? 1<? 0<? 1$/.test(s)),r.lock);ok('A ghost is skipped',r.ghost,r.ghost);
for(const[k,s]of Object.entries(r.shots)){ok(k+' hits a racer who does nothing',s.hit>=s.n*.9,s);ok(k+' can be dodged after a 0.3 s reaction',s.dodged>=s.hit*.9&&s.soonest>=.4,[s.dodged,s.hit,s.soonest])}
console.log(bad?bad+' problems':'all good');await b.close();process.exit(bad?1:0)})()
