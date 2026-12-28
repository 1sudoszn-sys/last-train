// Runs the game inside a frame that forbids controllers, like the Claude preview does. node nopad.js [file]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs');const file=process.argv[2]||require('./track').FILE;
(async()=>{const s=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(q.url==='/game'?fs.readFileSync(file):`<iframe src="/game" allow="gamepad 'none'; autoplay 'none'; clipboard-write 'none'" sandbox="allow-scripts" style="width:1200px;height:680px"></iframe>`)}).listen(0,'127.0.0.1');await new Promise(r=>s.once('listening',r));
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});const errs={};p.on('pageerror',e=>errs[e.message]=(errs[e.message]||0)+1);p.on('console',m=>{if(m.type()==='error')errs['console: '+m.text()]=(errs['console: '+m.text()]||0)+1});
await p.goto('http://127.0.0.1:'+s.address().port+'/');const f=p.frames().find(f=>f.url().endsWith('/game'));await f.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));
console.log('controllers blocked:',await f.evaluate(()=>{try{navigator.getGamepads();return false}catch(e){return e.name}}));
await f.click('#solo');await f.click('#rideNo');await f.click('#lock');await p.waitForTimeout(5200);await p.keyboard.down('ArrowRight');await p.waitForTimeout(900);await p.keyboard.up('ArrowRight');
const r=await f.evaluate(()=>({time:+G.time.toFixed(1),x:Math.round(G.ps[0].x)}));console.log(r.time>0&&r.x>1100?'PASS race runs':'FAIL race is frozen',JSON.stringify(r));console.log('errors',JSON.stringify(errs));
await b.close();s.close();process.exit(r.time>0&&r.x>1100&&!Object.keys(errs).length?0:1)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)})
