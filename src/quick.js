// ---------- Quick match: a waiting line for each kind of match, a vote between two tracks, and computers in the empty seats ----------
// The line is a list of open rooms in the database, line/{kind of match}/{code}. Every host keeps their own room in it.
let QM=0,VOTE=null,WHEEL=null,LINED='',lineN=0,lineAt=0,hopAt=0;
// when the line is out of reach: 4 rooms for a race, 2 each for the others
const openOf=m=>OPEN.filter((c,i)=>[0,0,0,0,1,1,2,2][i]===m),
 lineList=async()=>Object.entries(await rtdb('line/'+QM)||{}).filter(([c,r])=>/^[A-Z2-9]{5}$/.test(c)&&r&&clockNow()-r.at<45e3&&r.n<4&&r.h!==ME.id).map(([c,r])=>({c,n:r.n})).sort((a,b)=>b.n-a.n||(a.c<b.c?-1:1));
async function quick(m){QM=num(m,0,2)|0;if(!social())return joinRoom(openOf(QM));busy(true);say('Looking for racers...');let l;try{l=await lineList()}catch{return joinRoom(openOf(QM))}l.length?joinRoom(l.slice(0,4).map(r=>r.c)):hostRoom('',true)}
// everybody plays by the same rules here
function strangerRules(){Object.assign(OPT,OPT0,{mode:QM,fill:1});RULE=0;PAIR=0;WHEEL=null;newVote()}
function lineTick(){const code=pub&&role==='host'&&!racing()&&!WHEEL&&roster.length<4&&!OPEN.includes($('code').textContent)?$('code').textContent:'',n=roster.length,now=Date.now();if(LINED&&LINED!==QM+'/'+code)lineOut();if(!code)return;
 if(!LINED||n!==lineN||now-lineAt>15e3){LINED=QM+'/'+code;lineN=n;lineAt=now;rtdb('line/'+LINED,{h:ME.id,n,at:STAMP},'PUT').catch(()=>{})}
 // two people who wait alone: the one with the later code goes over to the other
 if(n===1&&now-hopAt>4e3){hopAt=now;lineList().then(l=>{const r=l.find(r=>r.n>1||r.c<code);if(r&&pub&&role==='host'&&!racing()&&!WHEEL&&roster.length===1&&$('code').textContent===code){lineOut();closeNet();joinRoom([r.c])}},()=>{})}}
function lineOut(quit){if(!LINED)return;const p='line/'+LINED;LINED='';if(!AUTH)return;quit?AUTH.t&&fetch(rtUrl(p)+AUTH.t,{method:'DELETE',keepalive:true}).catch(()=>{}):rtdb(p,undefined,'DELETE').catch(()=>{})}
// ---------- the vote ----------
function newVote(){const l=MAPS.map((m,i)=>i),a=l.splice(Math.random()*l.length|0,1)[0];VOTE={m:[a,l[Math.random()*l.length|0]],v:{}}}
function readVote(y){VOTE=pub&&Array.isArray(y)&&y[2]&&typeof y[2]==='object'?{m:[0,1].map(i=>num(y[i],0,MAPS.length-1)|0),v:Object.fromEntries(Object.entries(y[2]).slice(0,4).map(([k,v])=>[k,v?1:0]))}:null}
function castVote(id,i){if(!pub||role!=='host'||!VOTE||WHEEL||!roster.some(r=>r.id===id))return;VOTE.v[id]=i?1:0;sync()}
const votesIn=()=>[0,1].map(i=>roster.filter(r=>VOTE.v[r.id]===i).length);
function votes(){const box=$('vote');box.hidden=!VOTE;if(!VOTE)return;const n=votesIn();[...box.querySelectorAll('button')].forEach((b,i)=>{b.style.setProperty('--shot','var(--s'+[0,1,3][VOTE.m[i]]+')');b.querySelector('b').textContent=MAPS[VOTE.m[i]].name;b.querySelector('i').textContent=n[i]===1?'1 vote':n[i]+' votes';b.setAttribute('aria-checked',VOTE.v[me]===i)})}
function voteFor(i){if(!VOTE||WHEEL)return;VOTE.v[me]=i;if(role==='host')return sync();up?.send({m:'vote',i});votes()}
[...$('vote').querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>voteFor(i));
// the clock ran out: the track with more votes wins, and a tie goes to the wheel, which starts the race when it stops
function callVote(){if(WHEEL)return;const n=votesIn(),tie=n[0]===n[1],w=tie?Math.random()*2|0:+(n[1]>n[0]),to=VOTE.m[w],go2=()=>{VOTE=WHEEL=null;pickMap(to);PAIR=Math.random()*3|0;launch()};if(!tie)return go2();spin(w);send({m:'wheel',w});const W=WHEEL;setTimeout(()=>{if(WHEEL===W&&pub&&role==='host'&&!racing())go2()},3300)}
// ---------- the wheel ----------
const SLICE=8,WHEELC=['#ffd42e','#a78bff','#6fe05a'];
function spin(w){if(!VOTE)return;WHEEL={w,t:0,n:0,m:VOTE.m,off:.2+Math.random()*.6,a:0};lineOut();$('wheel').hidden=false;sfx('launch')}
function wheelFrame(dt){const W=WHEEL,c=$('wheel');if($('room').hidden||W.t>6){WHEEL=null;c.hidden=true;return}W.t+=dt;const one=Math.PI*2/SLICE,k=sat(W.t/2.4),e=calm?1:1-(1-k)**3,end=Math.PI*2*(calm?0:4)+(SLICE-(W.w?1:0)-W.off)*one;W.a=end*e;
 const n=Math.floor(W.a/one);if(n!==W.n&&k<1){W.n=n;sfx('tick',undefined,.7)}if(k>=1&&!W.ok){W.ok=1;sfx('best')}
 const b=board2(c,2);if(!b)return;const[x,w,h]=b,z=Math.min(w,h)/520;x.setTransform(z,0,0,z,w/2,h/2);x.save();x.rotate(W.a);
 for(let i=0;i<SLICE;i++){const m=W.m[i%2];x.save();x.rotate(i*one-Math.PI/2);x.beginPath();x.moveTo(0,0);x.arc(0,0,196,0,one);x.closePath();x.fillStyle=i%4<2?WHEELC[m]:shade(WHEELC[m],.86);x.fill();x.lineWidth=7;x.strokeStyle=INK;x.stroke();x.rotate(one/2);x.font='400 17px Pix';x.textAlign='right';x.textBaseline='middle';x.fillStyle=INK;const t=MAPS[m].name.split(' ');t.forEach((s,j)=>x.fillText(s.toUpperCase(),182,(j-(t.length-1)/2)*24));x.restore()}
 x.restore();x.lineWidth=22;x.strokeStyle=INK;x.beginPath();x.arc(0,0,202,0,7);x.stroke();x.lineWidth=11;x.strokeStyle='#f3f1ec';x.stroke();for(let i=0;i<16;i++){const a=i*Math.PI/8;dot(x,Math.cos(a)*202,Math.sin(a)*202,5,5,(i+(W.t*7|0))%2?'#ff4f93':'#ffd42e')}
 dot(x,0,0,30,30,INK);dot(x,0,0,23,23,'#ff4b3e');dot(x,-7,-8,7,5,'#ffb3a8');
 // the pointer on top flicks when a slice goes by
 x.save();x.translate(0,-226);x.rotate(k<1?-Math.max(0,.4-(W.a/one%1))*.9:0);ink(x,hard([[-22,-22],[22,-22],[0,34]]),'#ff4b3e',6);x.restore();
 if(k>=1){const im=piece(MAPS[W.m[W.w]].name,84,WHEELC[W.m[W.w]]),s=(calm?1:1+.5*(1-sat((W.t-2.4)/.18)))*Math.min(1,480/im.width);x.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s)}}
