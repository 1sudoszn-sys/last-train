// First Ride, played from start to finish through the real keys by a pretend beginner who does what the walls say. node ride.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x))};
const open=async()=>{const p=await(await b.newContext({viewport:{width:640,height:360}})).newPage();p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n')[1])});await p.goto(require('./track').URL);await p.waitForFunction(()=>READY);await p.evaluate(()=>{window.requestAnimationFrame=()=>0;advance=()=>{}});await p.evaluate(require('./pupil'));return p};
const p=await open(),shown=()=>p.evaluate(()=>[$('dRide').open,$('room').hidden]);await p.click('#versus');const a=await shown();await p.click('#rideNo');const c=await shown();await p.evaluate(()=>goHome());await p.click('#versus');const d=await shown();
ok('The first race asks "New here?", once, and Just race goes on to the race',a[0]&&!c[0]&&!c[1]&&!d[0]&&await p.evaluate(()=>lget('lt-ride'))==='1',[a,c,d]);
ok('The spray trail is locked until First Ride is done',await p.evaluate(()=>!has(TRAILS.find(t=>t.gift))),'');
const runs=await Promise.all([['a beginner',{}],['slow hands',{react:1.4}],['someone who misses every hook',{clumsy:1}],['someone who takes the first two hits',{miss:2}]].map(async([n,o])=>{const q=await open();await q.click('#party');await q.click('#rideYes');return[n,await q.evaluate(o=>pupil(o),o),await q.evaluate(()=>[has(TRAILS.find(t=>t.gift)),$('room').hidden,!!RIDE])]}));
for(const[n,r,e]of runs)ok('First Ride can be finished by '+n,r.done==='2'&&r.step[7]&&r.real<100&&e[0]&&!e[1]&&!e[2],[r.step,r.real,e]);
await p.evaluate(()=>{goHome();$('teach').click()});const i=await p.evaluate(()=>{for(let n=0;n<60*20;n++)tick(1/60);return[RIDE.i,mine().out,G.phase]});ok('Doing nothing just waits for you',i[0]===0&&!i[1]&&i[2]==='run',i);
await p.click('#quit');const s=await p.evaluate(()=>[!!RIDE,!!G,$('home').hidden&&$('room').hidden,$('quit').textContent]);ok('Skip leaves it and gives the menu back',!s[0]&&!s[1]&&!s[2]&&s[3]!=='Skip',s);
await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)})
