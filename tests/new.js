// New power-ups and invite link in one real browser, solo.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,x)};
p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n')[1])});await p.goto(require('./track').URL);await p.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));await p.waitForTimeout(300);
await p.screenshot({path:'n_menu.png',fullPage:true});await require('./track').small(p);
const r=await p.evaluate(()=>{const m=G.ps[0],d=G.ps[1],run=(n,f)=>{for(let i=0;i<n;i++){f?.(i);tick(1/60)}},at=(o)=>Object.assign(m,{x:2460,y:1520,vx:0,vy:0,ground:true,stun:0,inv:0,item:null,face:1,rope:null,slide:false,...o}),out={};
 G.time=.1;at({x:700,y:1560,prog:0});
 // Diss Track stops the target; a sliding target is missed
 m.item='diss';useItem(m);const f=G.fly[0];out.dur=+f.d.toFixed(2);run(125);out.dissStun=d.inv>0;
 
 // Merch lands on the floor on flats, ramps, planks and the upper level
 out.land=[];for(const[x,y,q]of[[900,1560,1],[5250,1500,1],[5700,1435,1],[2400,1520,1],[2300,617,-1],[900,700,-1],[6200,1260,1]]){G.merch=[];applyEv({k:'merch',by:me,x,y,f:q,n:1});out.land.push(G.merch.map(b=>Math.round(b.x)+','+Math.round(b.y)).join(' '))}
 // running into a box trips you once and removes it; jumping clears it
 const box=()=>{G.merch=[{x:900,y:1560,y0:1500,t:5,by:'z',n:'a.0'}]};
 box();at({x:760,y:1560,prog:60});kb.ArrowRight=1;run(40);out.trip=[G.merch.length,m.inv>0];
 box();at({x:700,y:1560,prog:0,vx:560});run(50,()=>{if(m.x>800&&m.x<840)tap.jump=kb.Space=1});delete kb.Space;out.jump=[G.merch.length,m.inv,Math.round(m.x)];
 // the owner is safe at first
 at({x:700,y:1560,prog:0,item:'merch',vx:560});G.merch=[];useItem(m);run(30);out.own=[G.merch.length,m.inv];
 // the train clears the tracks
 G.merch=[{x:2000,y:1680,y0:1600,t:5,by:'z',n:'b.0'}];run(60*14);out.train=G.merch.length;delete kb.ArrowRight;return out});
console.log(JSON.stringify(r));
ok('Diss Track hits the target',r.dissStun);ok('Merch lands in every spot',r.land.every(s=>s.length>0));ok('Box trips once and breaks',r.trip[0]===0&&r.trip[1]);ok('Jump clears a box',r.jump[0]===1&&!r.jump[1]&&r.jump[2]>930);ok('Own boxes are safe at first',r.own[0]===3&&!r.own[1]);ok('Train clears boxes',r.train===0);
// pictures
await p.evaluate(()=>{const m=G.ps[0],d=G.ps[1];G.merch=[];G.fly=[];Object.assign(m,{x:4380,y:1680,vx:0,vy:0,ground:true,stun:0,inv:0,prog:3700,item:null,slide:false});G.time=1;d.spot=0;place(d);d.inv=d.stun=0;G.cx=4500;G.cy=1400;Object.assign(m,{x:4700,y:1560,prog:4000});place(d);Object.assign(d,{x:5060,y:1455,prog:4400});m.item='merch';useItem(m);m.item='diss'});
await p.waitForTimeout(500);await p.evaluate(()=>{tap.item=1});await p.waitForTimeout(480);await p.screenshot({path:'n_items.png'});
await b.close();
// invite link over a local web server
const http=require('http'),fs=require('fs');const s=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(require('./track').FILE))}).listen(8765,'127.0.0.1');
const c=await chromium.launch(),x=await c.newContext({permissions:['clipboard-read','clipboard-write']}),h=await x.newPage();await h.goto('http://127.0.0.1:8765/');await h.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));
await h.evaluate(()=>{role='host';roster=[self('h')];$('code').textContent='AB2CD';roomView()});await h.click('#invite');await h.waitForTimeout(200);const u=await h.evaluate(()=>navigator.clipboard.readText());ok('Copy invite link',u==='http://127.0.0.1:8765/#AB2CD',u);
await h.screenshot({path:'n_room.png'});const j=await x.newPage();await j.goto(u);await j.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));ok('Link fills in the room code',await j.inputValue('#joinCode')==='AB2CD',await j.textContent('#msg'));
await c.close();s.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)})
