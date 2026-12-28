// Doors, turnstiles, speakers, grates and carts, the jungle's vines, crocs and river, then house rules, style points and friends on one screen. node yard.js
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x??''))},E=f=>p.evaluate(f);
p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n')[1])});
await p.addInitScript(()=>{const mk=i=>({index:i,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))});window.PADS=[mk(0),mk(1),null,null];navigator.getGamepads=()=>PADS});
await p.goto(require('./track').URL);await p.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));
const o=await E(()=>{const o={};lset('lt-map',1);$('solo').click();launch();const m=G.ps[0],q=G.ps[1],D=(k,n=0)=>PART.filter(d=>d.k===k)[n],put=(p,z)=>{Object.assign(p,{vx:0,vy:0,h:58,ground:true,rope:null,stun:0,inv:0,slide:false,mo:0,ss:false,ct:null,pad:-1,coy:0,lock:0,wall:0,item:null},z);p.prog=0;track(p)},go=(n,f)=>{for(let i=0;i<n;i++){f?.(i);G.fx=[];tick(1/60)}},R=()=>{kb.ArrowRight=1},off=()=>{for(const k in kb)delete kb[k]};
 q.dummy=true;const far=()=>put(q,{x:14000,y:3300});G.time=1;
 // door: open for the first, shut for the next, then open again. Leaning on it does not get you through, and nobody is caught in it.
 const d=D('door');far();put(m,{x:3700,y:3300,vx:900});R();go(20);o.first=m.x>d.x+60;off();put(m,{x:3700,y:3300,vx:900});R();go(100);o.next=m.x<=d.x-13;off();put(m,{x:d.x+13,y:3300,vx:300});R();go(12);o.caught=m.x>d.x+40;off();put(m,{x:3600,y:3300});go(170);put(m,{x:3700,y:3300,vx:900});R();go(20);o.again=m.x>d.x+60;off();
 // turnstile: too slow bounces back, max speed goes through
 const t=D('turn');put(m,{x:9430,y:2800,vx:600});G.part=[];R();go(6);o.slow=m.x<t.x;go(20);o.slow2=m.x<t.x;off();put(m,{x:9250,y:2800,vx:MAXV,mo:1});R();go(25);o.fast=m.x>t.x+60;off();
 // speakers
 const s=D('pad');put(m,{x:s.x+80,y:3300});let top=9e9;go(70,()=>top=Math.min(top,m.y));o.pad=Math.round(3300-top);
 const L=D('pad',1);o.lift=[0,120,300,430].map(x=>{put(m,{x:L.x+x,y:3300});let up=0;go(420,()=>{off();if(m.pad===D('pad',2).i)up=1;kb[up?'ArrowLeft':'ArrowRight']=1;if(up&&m.ground&&m.y===1560)up=2;if(up===2)off()});off();return m.y});
 // grate: holds a moment, drops, comes back
 const g=PART.find(d=>d.k==='grate'&&d.x===11648);put(m,{x:11800,y:1560});go(12);o.hold=m.y===1560;go(50);o.fell=m.y>1700;put(m,{x:13000,y:1560});go(210);put(m,{x:11800,y:1560});go(8);o.back=m.y===1560;
 // a cart carries whoever stands on it
 const c=CART[0];put(m,{x:cartX(c,G.time)+160,y:3300});go(2);const x0=m.x-cartX(c,G.time);let slip=0;go(200,()=>{slip=Math.max(slip,Math.abs(m.x-cartX(c,G.time)-x0))});o.cart=[Math.round(slip),m.y];
 // the jungle: a vine takes whoever jumps near it and throws them across, going up. A slide-dive goes under it, and it cannot take you twice in a row
 G=null;goHome();lset('lt-map',2);$('solo').click();launch();{const m=G.ps[0],v=PART.find(d=>d.k==='vine'&&d.y>2000),hop=()=>{put(m,{x:v.x-640,y:3900,vx:900});m.vn=-1;R()};G.ps.length=1;G.time=1;PR.train=1;
  hop();let t=0,lx=0,up=0,far=0;m.y=3700;m.ground=false;m.vy=-500;go(150,()=>{if(m.rope?.v){t++;lx=m.x}else if(t&&!far){far=m.x;up=m.vy}});off();o.vine=[t,Math.round(far-v.x),Math.round(up)];
  hop();m.y=3700;m.ground=false;m.vy=300;kb.ArrowDown=1;let took=0;go(60,()=>took+=!!m.rope);off();o.under=took;
  hop();m.y=3700;m.ground=false;m.vy=-500;go(20);Object.assign(inp,{jump:.17});go(4);took=!!m.rope;go(40,()=>took=took||!!m.rope);off();o.leap=took;
  const c=CART[1];put(m,{x:cartX(c,G.time)+160,y:3915});go(2);const x0=m.x-cartX(c,G.time);let slip=0;go(200,()=>{slip=Math.max(slip,Math.abs(m.x-cartX(c,G.time)-x0))});o.croc=[Math.round(slip),m.y];
  put(m,{x:5300,y:4030,vx:900});R();go(20);o.wade=Math.round(m.vx);off()}
 // every start place on every map is solid ground
 o.places=[0,1,2].map(i=>{G=null;goHome();lset('lt-map',i);$('solo').click();launch();return PLACES.map((_,i)=>{PR.at=i;again();go(90);return G.ps[0].ground&&!G.ps[0].stun}).every(Boolean)&&PLACES.length===10});PR.at=0;
 // style: tricks in a race pay, and the points and trails stay
 G=null;goHome();STYLE=590;lset('lt-style',590);$('versus').click();launch();G.time=1;style(G.ps[0],10);o.style=[STYLE,+lget('lt-style',0),G.pts];style(G.ps[1],500);o.bot=STYLE;G=null;goHome();$('versus').click();cycle('trail');o.trail=TRAIL;cycle('trail');o.locked=TRAIL;
 // house rules
 o.rules=[0,1,2,3].map(r=>{lset('lt-rule',r);goHome();$('versus').click();launch();G.time=1;const got=new Set;let mo=1;for(const p of G.ps)p.mo=0;for(let k=0;k<40;k++){const m=G.ps[0];m.item=null;G.box.fill(0);const b=BOX[k%BOX.length];Object.assign(m,{x:b[0],y:b[1]+30,vx:0,vy:0,stun:0,out:false});step(m,ctl(),1/60);if(m.item)got.add(m.item);mo=Math.min(mo,m.mo)}G=null;return[got.size,[...got][0]==='bass',mo===1]});lset('lt-rule',0);goHome();return o});
ok('A door lets the first racer through and shuts behind them',o.first&&o.next&&o.caught&&o.again,[o.first,o.next,o.caught,o.again]);ok('A turnstile only opens at max speed',o.slow&&o.slow2&&o.fast,[o.slow,o.slow2,o.fast]);
ok('A speaker throws you up to the beams',o.pad>600&&o.pad<800,o.pad);ok('The two big speakers reach the high road from anywhere on them',o.lift.every(y=>y===1560),o.lift);ok('A grate holds, drops and comes back',o.hold&&o.fell&&o.back,[o.hold,o.fell,o.back]);ok('A cart carries you',o.cart[0]<2&&o.cart[1]===3300,o.cart);
ok('A vine swings you across and lets go on the way up',o.vine[0]>20&&o.vine[0]<110&&o.vine[1]>120&&o.vine[2]<-150,o.vine);ok('Diving goes under a vine, jumping lets go of it early',!o.under&&!o.leap,[o.under,o.leap]);ok('A croc carries you, the river slows you',o.croc[0]<8&&o.croc[1]===3915&&o.wade<=560&&o.wade>300,[o.croc,o.wade]);
ok('Every map has ten good start places',o.places.every(Boolean),o.places);ok('Style points are kept, and rivals earn you none',o.style.join()==='600,600,10'&&o.bot===600,[o.style,o.bot]);ok('Only unlocked trails can be picked',o.trail===1&&o.locked===0,[o.trail,o.locked]);
ok('House rules change what tapes give and how fast you go',o.rules[0][0]>5&&o.rules[1][0]===1&&o.rules[1][1]&&o.rules[2][2]&&o.rules[3][0]===0,o.rules);
// four on one screen: two halves of the keyboard and two controllers
const press=async(i,n)=>{await p.evaluate(([i,n])=>{PADS[i].buttons[n].pressed=true},[i,n]);await p.waitForTimeout(70);await p.evaluate(([i,n])=>{PADS[i].buttons[n].pressed=false},[i,n]);await p.waitForTimeout(70)},K=k=>p.keyboard.press(k),who=()=>E(()=>roster.map(r=>r.dev+(r.ok?'!':'')).join());
await p.click('#party');await K('a');await K('ArrowUp');await press(0,0);await press(1,0);let v=await who();ok('Each half of the keyboard and each controller joins as a player',v==='wasd,arrows,pad0,pad1',v);
const c0=await E(()=>roster.map(r=>r.ch));await K('d');await press(1,15);const c1=await E(()=>roster.map(r=>r.ch));ok('Everyone moves only their own cursor',c1[0]!==c0[0]&&c1[1]===c0[1]&&c1[2]===c0[2]&&c1[3]!==c0[3],[c0,c1]);
await press(1,1);v=await who();ok('Backing out leaves the game',v==='wasd,arrows,pad0',v);await press(1,0);await K('f');await K('k');await press(0,0);await K('e');v=await who();ok('Locking in can be taken back',v==='wasd,arrows!,pad0!,pad1',v);await K('f');await press(1,0);
await p.waitForFunction(()=>G&&G.time>.1,null,{timeout:9000});ok('The race starts once everyone is in',await E(()=>G.ps.length===4&&G.ps.every(p=>p.inp&&!p.bot)));
const X=()=>E(()=>G.ps.map(p=>p.x));let a=await X();await p.keyboard.down('d');await E(()=>{PADS[1].axes[0]=1});await p.waitForTimeout(700);let z=await X();await p.keyboard.up('d');await E(()=>{PADS[1].axes[0]=0});ok('Everyone runs only their own racer',z[0]>a[0]+100&&Math.abs(z[1]-a[1])<9&&Math.abs(z[2]-a[2])<9&&z[3]>a[3]+100,z.map((x,i)=>Math.round(x-a[i])));
await K('p');ok('P does nothing here',!(await E(()=>held())));await K('Escape');await p.waitForTimeout(150);ok('Esc opens the menu',await E(()=>held()));await K('Escape');await p.waitForTimeout(150);
await E(()=>{for(let k=0;k<3;k++){G.phase='run';G.time=1;for(const p of G.ps.slice(1))p.out=true;G.ps[0].out=false;for(let i=0;i<60*8&&G&&G.phase==='run';i++)tick(1/60);for(let i=0;i<60*8&&G&&G.phase!=='run';i++)tick(1/60)}});ok('Three rounds win the match and everyone keeps their seat',await E(()=>!G&&/P1 won the match/.test($('msg').textContent+$('roomNote').textContent+document.body.textContent)&&roster.length===4),await E(()=>[!!G,$('msg').textContent,roster.length]));
// falling off the high road puts you where you landed; the way down at the end of the lap still counts as going forward
const fell=await E(()=>[[1,11800,1560,3300],[1,14600,1560,3300],[2,5000,2160,3900],[2,12000,2160,3900]].map(([i,x,top,low])=>{useMap(MAPS[i]);const p={x,y:top,prog:3*LOOP,ground:true},s=SEG.find(s=>s.ux<-.9);p.prog+=s.at+s.a-x;track(p);const up=p.prog;p.ground=false;for(let y=top;y<low;y+=17){p.y=y;track(p)}p.y=low;p.ground=true;track(p);const at=((p.prog%LOOP)+LOOP)%LOOP,g=SEG.findLast(s=>s.at<=at);return[Math.round(p.prog-up),Math.round(Math.hypot(g.a+g.ux*(at-g.at)-x,g.b+g.uy*(at-g.at)-low+60))]}));
ok('A fall from the high road puts you where you landed, never further round',fell.every(f=>f[0]<0&&f[1]<300),fell);
const down=await E(()=>[0,1,2].map(i=>{useMap(MAPS[i]);const c=SEG.find((s,j)=>s.uy>.9&&SEG[j-1]?.ux<-.9),r=[];for(const dx of[-200,0,200]){const p={x:c.a+dx,y:c.b+60,prog:LOOP+c.at,ground:true};track(p);const a=p.prog;p.ground=false;for(let y=c.b+60;y<c.b+c.l+60;y+=17){p.y=y;track(p)}p.ground=true;track(p);r.push(Math.round(p.prog-a-c.l))}useMap(MAPS[0]);return r}));
ok('The way down at the end of a lap still counts',down.flat().every(d=>Math.abs(d)<400),down);
await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)})
