// The game's own driver (the one practice rivals use) runs both tracks: low way, high way with the hook, and random buttons.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x))};
const run=async(mode,secs,map)=>{const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>{bad++;console.log('PAGEERR',mode,e.message,e.stack.split('\n')[1])});await p.goto(require('./track').URL);await p.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));
 return p.evaluate(([mode,secs,map])=>{lset('lt-map',map);$('solo').click();launch();const m=G.ps[0],o={laps:[],stuck:[],oob:0,swings:0,special:0,box:0,high:0};let still=0,lx=0,ly=0,seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;const set=(k,v)=>{v?kb[k]=1:delete kb[k]};
  if(mode!=='random'){m.hi=mode==='high';const s0=step,n0=drive;let mine=0;drive=p=>n0(p);step=(p,c,dt)=>{if(p!==m)return s0(p,c,dt);const M=PR.mode;PR.mode=3;c=think(m,dt);PR.mode=M;if(m.item==='swap')m.item=null;/* trading places skips part of a lap */c.sp=mode==='high'&&!m.spc?1:0;c.use=m.item&&o.i%60===0?1:0;s0(m,c,dt)}}
  for(let i=0;i<60*secs;i++){o.i=i;if(mode==='random'){if(i%12===0){for(const k of['ArrowRight','ArrowLeft','ArrowDown','Space','KeyX','KeyV','KeyC','KeyZ'])set(k,rnd()<(k==='ArrowRight'?.6:.3))}m.item||=['mic','bass','diss','merch','swap'][i%5]}
   const lap=G.lap,had=!!m.rope,it=m.item,sp=m.spc,y=m.y;tick(1/60);if(i%3===0)G.fx=[];if(m.rope&&!had)o.swings++;if(m.spc>sp)o.special++;if(m.item&&!it)o.box++;if(G.lap>lap)o.laps.push(+G.last.toFixed(1));if(y<1700?y<1200:y<2900)o.high++;
   if(!(m.x>=200&&m.x<=MW-300&&m.y>=140&&m.y<=MH-100&&Number.isFinite(m.vx+m.vy)))o.oob++;
   if(mode!=='random'){if(Math.hypot(m.x-lx,m.y-ly)>120){lx=m.x;ly=m.y;still=0}else if(++still===240){o.stuck.push([Math.round(m.x),Math.round(m.y),m.ground?'g':m.wall?'w':'air']);still=0}}}
  o.high=Math.round(o.high/(60*secs)*100)+'%';o.at=[m.x|0,m.y|0];o.least=+(LOOP/HARD/SPD).toFixed(1);return o},[mode,secs,map])};
for(const[M,N]of['Last Stop','Night Yard','Jungle Line'].entries()){
const[l,h,q]=await Promise.all([run('low',150,M),run('high',150,M),run('random',300,M)]);
ok(N+': Low way: laps with no dead ends',l.laps.length>=3&&!l.stuck.length&&!l.oob,l);ok(N+': High way: laps by hook with no dead ends',h.laps.length>=3&&!h.stuck.length&&!h.oob&&h.swings>12,h);ok(N+': No lap is faster than anyone could run',[...l.laps,...h.laps].every(s=>s>l.least),[l.laps,h.laps]);ok(N+': Random buttons never leave the map',!q.oob,q);}
await b.close();console.log(bad?bad+' problems':'all good')})().catch(e=>{console.log('CRASH',e.message);process.exit(2)})
