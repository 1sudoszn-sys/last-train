// The game inside a page on another address, the way itch.io shows it. Then it redraws the store pictures in media/.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs');const O=__dirname+'/../media/';
(async()=>{const html=fs.readFileSync(require('./track').FILE);let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,x)};
const s=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(q.url.startsWith('/html')?html:`<body style="margin:0"><iframe src="http://localhost:${s.address().port}/html/1/index.html" allow="autoplay; fullscreen *; gamepad" allowfullscreen scrolling="no" style="width:1280px;height:720px;border:0"></iframe>`)}).listen(0);await new Promise(r=>s.once('listening',r));
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1300,height:760}});p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});await p.goto('http://127.0.0.1:'+s.address().port);const f=p.frames().find(f=>f.url().includes('/html'));await f.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));
ok('Title screen fits the frame',await f.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),await f.evaluate(()=>document.documentElement.scrollHeight));
await f.evaluate(()=>{role='host';me='h';roster=[self('h')];$('code').textContent='ABCDE';roomView()});ok('Pick screen fits the frame',await f.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),await f.evaluate(()=>document.documentElement.scrollHeight));
await f.evaluate(()=>{window.got='';document.addEventListener('copy',()=>{got=document.activeElement.value||''})});await f.click('#invite');await p.waitForTimeout(300);ok('Invite copies your site link',await f.evaluate(()=>$('invite').textContent==='Link copied'&&(!got||got==='https://richoffyarts.github.io/last-train/#ABCDE')),await f.evaluate(()=>got||'(clipboard)'));
await f.evaluate(()=>goHome());await f.click('#solo');await f.click('#lock');await p.waitForTimeout(4600);await p.keyboard.down('ArrowRight');await p.waitForTimeout(900);await p.keyboard.up('ArrowRight');ok('Race plays with the keyboard',await f.evaluate(()=>G.ps[0].x>1300),await f.evaluate(()=>Math.round(G.ps[0].x)));await p.keyboard.press('p');ok('Practice menu opens',await f.evaluate(()=>held()));s.close();s.closeAllConnections?.();
// pictures: each on a page of its own, stepped by hand, so they look the same every time. Computers drive everybody
const only=process.argv[2],pose=async(n,f,w=700)=>{if(only&&!n.includes(only))return;const j=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5});j.on('pageerror',e=>{bad++;console.log('PAGEERR',n,e.message)});await j.goto(require('./track').URL);await j.waitForFunction(()=>READY&&(lset('lt-ride','1'),1),null,{timeout:60000});
 await j.evaluate(()=>{let s=77;Math.random=()=>(s=s*16807%2147483647)/2147483647;window.T=0;const real=[advance,render];window.still=()=>{advance=()=>{};render=()=>{}};window.awake=()=>{[advance,render]=real;requestAnimationFrame(render)};
  window.roll=(n,f)=>{Q=.08;fit();try{return roll2(n,f)}finally{Q=1;fit()}};window.roll2=(n,f)=>{for(let i=0;i<n;i++){if(f?.(i)===0)return true;tick(1/60);draw(1/60,T+=1/60)}};window.near=(m,w=1100)=>G.ps.filter(p=>p!==m&&!p.out&&Math.abs(p.x-m.x)<w&&Math.abs(p.y-m.y)<480).length;
  window.enter=(map,ch,mode=0)=>{lset('lt-map',map);$('versus').click();pickMap(map);OPT.mode=mode;PR.n=2;choose(ch);launch();still();const m=G.ps[0];m.bot=true;m.hi=false;return m}});
 const v=await j.evaluate(f);ok(n+' has what it should show',v===true,v);await j.waitForTimeout(w);await j.evaluate(()=>{if(G&&!$('race').hidden)draw(0,T)});await j.screenshot({path:O+n+'.jpg',type:'jpeg',quality:88});await j.close()},
 duel=`(m,d,ch)=>{referee=()=>{};roll(360);roll(1500,()=>m.ground&&!m.slide&&m.vx>600&&!m.grade&&floorAt(m.x-d,m.y-20)===m.y&&floorAt(m.x+500,m.y-20)===m.y?0:1);const q=G.ps[1];Object.assign(q,{x:m.x-d,y:m.y,vx:m.vx,vy:0,ground:true,rope:null,hk:null,stun:0,slide:false,h:58,ch,A:null,prog:m.prog-d});for(const p of G.ps){p.item=null;p.spc=9;p.inv=p.gh=0;p.last=null}return q}`;
for(const l of[[
 ['screenshot-1-race',()=>{const m=enter(0,0);referee=()=>{};roll(1500);return near(m,2600)>0}],
 ['screenshot-2-pick',()=>{$('versus').click();choose(11);return!$('room').hidden},1500],
 ['screenshot-3-arcade',()=>!$('home').hidden,1500]],[
 ['screenshot-6-yard',()=>{const m=enter(1,9,1);return roll(3600,i=>{const h=i>400&&G.cr?.h&&G.ps.find(p=>p.id===G.cr.h&&!p.out);return h&&Math.abs(h.x-G.cx)<900&&Math.abs(h.y-G.cy)<420&&G.ps.filter(p=>!p.out&&Math.abs(p.x-G.cx)<1200&&Math.abs(p.y-G.cy)<620).length>1?0:1})||'no crown '+JSON.stringify([G.mode,G.cr])}],
 ['screenshot-8-jungle',()=>{const m=enter(2,4);referee=()=>{};return roll(4200,i=>i>200&&m.rope?.v&&m.rope.t>.3&&near(m)>0?0:1)||'no vine'}],
 ['screenshot-7-shop',()=>{addCoins(1450);addXp(2600);$('shop').click();return $('dShop').open},1800]],[
 ['screenshot-4-beam','(()=>{const m=enter(0,16),q=('+duel+')(m,520,4);applyEv({k:"atk",a:"kame",by:q.id,x:q.x,y:q.y,f:1,to:m.id});roll(300,()=>G.atk.some(w=>w.a==="kame"&&w.t>w.m.c+.16)?0:1);return G.atk.some(w=>w.a==="kame")})()'],
 ['screenshot-9-warning','(()=>{const m=enter(1,4),q=('+duel+')(m,480,9);applyEv({k:"atk",a:"kame",by:q.id,x:q.x,y:q.y,f:1,to:m.id});m.bot=false;roll(24);return threat(m)?.k==="kame"||"no threat"})()'],
 ['screenshot-10-replay','(()=>{const m=enter(2,9),q=('+duel+')(m,420,16);knock(m,500,-420,.6,0,"kame",q);roll(30);fire({k:"out",id:me});return roll(400,()=>{const c=G.cards?.[0];return c&&c.t>0&&c.was>=c.hit+.05?0:1})||"no card"})()']],[
 ['screenshot-5-podium',()=>{enter(0,0);roll(500);G.ps.forEach((p,i)=>{p.score=i?i%3:3;p.out=false});hot(G.ps[0],0,99);G.phase='won';G.wait=0;tick(1/60);awake();return $('dWin').open},2600],
 ['screenshot-11-first-ride',()=>{$('teach').click();still();const m=G.ps[0];kb.ArrowRight=1;roll(400,()=>m.x>1500?0:1);tap.jump=1;kb.Space=1;roll(16);return m.y<FL-40}],
 ['screenshot-12-playground',()=>{role='host';me='h';roster=[self('h'),{id:'a',name:'Milo',ch:9,ok:true},{id:'b',name:'Rae',ch:4,ok:false}];$('code').textContent='ABCDE';roomView();enterPark();return!!PARK},1500]]])await Promise.all(l.map(x=>pose(...x)));
if(only&&!'cover'.includes(only)){await b.close();process.exit(bad?1:0)}
const c=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5});await c.goto(require('./track').URL);await c.waitForFunction(()=>READY);
const u=await c.evaluate(()=>{const W=1260,H=1000,k=sheet(W,H),x=k.getContext('2d'),R=(n=>()=>(n=n*16807%2147483647)/2147483647)(11);
// tunnel wall
x.fillStyle='#8f8a76';x.fillRect(0,0,W,H);x.strokeStyle='#7a7562';x.lineWidth=6;for(let y=-20;y<900;y+=150){x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke();for(let i=((y+20)/150%2)*160;i<W;i+=320){x.beginPath();x.moveTo(i,y);x.lineTo(i,y+150);x.stroke()}}
// the train tears past behind them
x.save();x.translate(W/2,600);x.rotate(-.035);x.drawImage(CARS[1],-1130,-215,1900,453);x.restore();
// glow, dark edges and speed lines out from the runners
const cx=640,cy=560;let g=x.createRadialGradient(cx,cy,120,cx,cy,860);g.addColorStop(0,'rgba(255,244,190,.42)');g.addColorStop(.45,'rgba(255,244,190,.05)');g.addColorStop(.62,'rgba(23,18,28,.12)');g.addColorStop(1,'rgba(23,18,28,.72)');x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<64;i++){const a=i/64*6.283+R()*.08,r0=470+R()*190,w=.006+R()*.012;x.beginPath();x.moveTo(cx+Math.cos(a)*r0*1.12,cy+Math.sin(a)*r0*.86);x.lineTo(cx+Math.cos(a-w)*1300,cy+Math.sin(a-w)*1300);x.lineTo(cx+Math.cos(a+w)*1300,cy+Math.sin(a+w)*1300);x.fill()}
// slime floor
const F=868;x.fillStyle='#242f40';x.fillRect(0,F+30,W,H);const e=[[-30,F],[W+30,F],[W+30,F+48]];for(let i=W+20;i>-20;i-=84){const d=28+(i*37%46+46)%46;e.push([i,F+48],[i-16,F+50+d],[i-40,F+46+d],[i-54,F+48])}e.push([-30,F+48]);ink(x,soft(e),'#9bf25a',10);
// racers: who, where, size, pose
const who=[
 [16,126,880,2.25,{vx:1100},.10],
 [2,1116,880,2.3,{vx:1100},.45],
 [4,322,756,2.95,{vx:900,vy:-420,ground:false},.0],
 [13,928,892,3.0,{vx:1150},.27],
 [1,626,912,3.95,{vx:1200},.62]];
who.forEach(([ch,X,Y,z,q,o],i)=>{const p={...demo(ch),i};for(let j=0;j<40;j++){Object.assign(p,{vx:1100,vy:0,ground:true});animate(p,1/60,j/60+o)}for(let j=0;j<9;j++){Object.assign(p,q);animate(p,1/60,1+j/60+o)}
 x.save();x.translate(X,Y);x.scale(z,z);drawRacer(x,p,1+o,7);x.restore()});
const im=piece('Last Train',250,'#35c8ee','#2788b5'),s=Math.min(1120/im.width,1.2);put(x,im,W/2,240,s,-.03);
return k.toDataURL('image/png')});fs.writeFileSync(O+'cover.png',Buffer.from(u.split(',')[1],'base64'));
await b.close();console.log(bad?bad+' problems':'all good')})().catch(e=>{console.log('CRASH',e.message);process.exit(1)})
