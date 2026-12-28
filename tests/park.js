// The playground: people in a room run around together until the race starts, even when the host stays in the room. node park.js <port>
const {chromium}=require('playwright');const fs=require('fs');const {PeerServer}=require('peer');const port=+process.argv[2]||9420,N=3;
(async()=>{PeerServer({port,host:'127.0.0.1',path:'/'});
const lib=fs.readFileSync(__dirname+'/../peerjs.min.js','utf8')+`;{const P=window.Peer;window.Peer=class extends P{constructor(a){const o={host:'127.0.0.1',port:${port},path:'/',config:{iceServers:[]}};typeof a==='string'?super(a,o):super(o)}}}`;
const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});let bad=0;const er=[],ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x))};
const [h,a,c]=await Promise.all([...Array(N).keys()].map(async i=>{const x=await b.newContext({viewport:{width:480,height:270}});await x.route('**/peerjs.min.js',r=>r.fulfill({contentType:'text/javascript',body:lib}));const p=await x.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>er.push(i+': '+e.message));
 await p.addInitScript(i=>{localStorage['lt-ride']='1';localStorage['lt-name']='Kid'+i;localStorage['lt-setup']='{"fill":0}'},i);await p.goto('file://'+__dirname+'/../index.html');await p.waitForFunction(()=>READY);return p}));const ps=[h,a,c],all=(f,x)=>Promise.all(ps.map(p=>p.evaluate(f,x))),nap=ms=>new Promise(r=>setTimeout(r,ms));
await h.evaluate(()=>{$('name').value='Kid0';hostRoom('ABCDE');});await h.waitForFunction(()=>role==='host');
await Promise.all([a,c].map((p,i)=>p.evaluate(i=>{$('name').value='Kid'+(i+1);$('joinCode').value='ABCDE';joinRoom()},i)));await h.waitForFunction(()=>roster.length===3);
await h.evaluate(()=>pickMap(2));await h.evaluate(()=>sync());
// the host stays in the room while the other two go up
await Promise.all([a,c].map(p=>p.keyboard.press('p')));await Promise.all([a,c].map(p=>p.waitForFunction(()=>PARK&&G.ps.length===7)));ok('Two players see each other while the host stays in the room',await h.evaluate(()=>!PARK&&!G));
await a.evaluate(()=>Object.assign(mine(),{x:3000,nx:3000,y:2240,ny:2240}));await c.waitForFunction(()=>{const p=G.ps.find(p=>p.name==='Kid1');return p&&Math.abs(p.x-3000)<140});ok('One sees where the other one runs',true);
await h.keyboard.press('p');await h.waitForFunction(()=>PARK&&G.ps.length===8);let v=await all(()=>G.ps.filter(p=>!p.dummy).map(p=>p.name).sort().join());ok('The host comes up too, and all three are there',v.every(s=>s==='Kid0,Kid1,Kid2'),v);
v=await all(()=>MAP.name+MAPI);ok('Everybody is in the playground, and the room still has its track',v.every(s=>s==='Playground2'),v);
// what one does, the others see
await a.evaluate(()=>{const i=PART.findIndex(d=>d.mat==='wall');fire({k:'brk',i,by:me});fire({k:'emo',by:me,i:0})});await nap(250);v=await all(()=>[PART.some(d=>d.mat==='wall'&&G.brk[d.i]),G.ps.find(p=>p.name==='Kid1').em>0]);ok('A wall one of them smashes is gone for all, and emotes show',v.every(x=>x[0]&&x[1]),v);
const y0=await c.evaluate(()=>{const q=G.ps.find(p=>p.id==='dummy1');return[q.x,q.y]});await c.evaluate(()=>{const q=G.ps.find(p=>p.id==='dummy1');fire({k:'mic',by:me,to:q.id})});await nap(1500);v=await all(()=>{const q=G.ps.find(p=>p.id==='dummy1');return Math.hypot(q.x-q.home[0],q.y-q.home[1])>20});ok('A dummy one of them hits goes flying on every screen',v.filter(Boolean).length===3,[v,y0]);
await c.keyboard.press('r');await c.waitForFunction(()=>pick===1);await h.waitForFunction(()=>roster[2]?.ch===1||roster[1]?.ch===1);await nap(200);v=await all(()=>G.ps.find(p=>p.name==='Kid2').ch);ok('A new racer shows to everybody at once',v.every(n=>n===1),v);
await a.evaluate(()=>roomSay('hello up there'));await nap(200);v=await all(()=>saying(roster.find(r=>r.name==='Kid1').id));ok('What somebody says is there to float over their head',v.every(s=>/hello/.test(s)),v);
// junk from a player is not passed on as it came
v=await h.evaluate(()=>{const o=numbers({x:5,y:'<b>',vx:1/0,toolong:4,r:[1,2,3,4],g:true,j:[1,2]});return JSON.stringify(o)});ok('Only numbers get through',v==='{"x":5,"g":true,"j":[1,2]}',v);
// nothing here counts
v=await all(()=>[G.pts,STYLE,$('hudb').hidden,!!REEL]);ok('No points, no replay',v.every(x=>!x[0]&&!x[3]),v);
// one goes back to the room and is gone up there
await a.keyboard.press('Escape');await a.waitForFunction(()=>!PARK&&!$('room').hidden&&MAP.name!=='Playground');await h.waitForFunction(()=>!G.ps.some(p=>p.name==='Kid1'));ok('Whoever goes back to the room leaves the playground',true,await a.evaluate(()=>MAP.name));
// the wall is put back
await h.waitForFunction(()=>!Object.keys(G.brk).length);ok('The wall is put back after a while',true);
// lock in from up there: the race starts for everybody, on the track of the room
await a.keyboard.press('Enter');await h.evaluate(()=>$('pkLock').click());v=await h.evaluate(()=>[ready,$('pkLed').textContent,!!PARK]);ok('You can lock in from the playground',v[0]&&/2 of 3|1 of 3/.test(v[1])&&v[2],v);
await c.evaluate(()=>$('pkLock').click());await c.waitForFunction(()=>/Race in/.test($('pkLed').textContent));await Promise.all(ps.map(p=>p.waitForFunction(()=>racing())));v=await all(()=>[MAP.name,G.ps.length,PARK,$('parkBar').hidden,$('pm').hidden]);ok('The race starts on the right track, from the room and the playground alike',v.every(x=>x[0]==='Jungle Line'&&x[1]===3&&!x[2]&&x[3]&&!x[4]),v);
v=await a.evaluate(()=>{const n=G.ps.length;fromHost({m:'y',id:'zz',ch:1,a:{x:1}});fromHost({m:'ev',y:1,e:{k:'brk',i:PART.findIndex(d=>d.mat),by:'h'}});return[G.ps.length===n,Object.keys(G.brk).length]});ok('Nothing from the playground gets into the race',v[0]&&!v[1],v);
ok('No errors',!er.length,er.slice(0,4));await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)})
