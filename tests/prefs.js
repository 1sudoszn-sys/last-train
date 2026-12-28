// The settings page: keys, controller buttons, phone buttons, volumes, press on and off, hints, streamer mode, and all of it kept.
const{chromium}=require('playwright');let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,v?'':typeof x==='string'?x:JSON.stringify(x))};
(async()=>{const b=await chromium.launch(),open=async(o={viewport:{width:1280,height:720}},c)=>{c||=await b.newContext(o);const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n').slice(1,3).join('|'))});await p.goto(require('./track').URL);await p.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));return p};
let p=await open();const E=(f,a)=>p.evaluate(f,a);
// a controller that can shake
const fake=()=>{window.PB=[];window.BZ=[];const pad={index:0,connected:true,id:'Wireless Controller 054c',axes:[0,0],get buttons(){return Array.from({length:17},(_,i)=>({pressed:PB.includes(i),value:PB.includes(i)?1:0}))},vibrationActuator:{playEffect:(k,o)=>{BZ.push(o);return Promise.resolve()}}};navigator.getGamepads=()=>[pad]};await E(fake);
const press=async i=>{await E(i=>{PB=[i]},i);await p.waitForTimeout(90);await E(()=>{PB=[]});await p.waitForTimeout(90)};
// ---- controller buttons
await E(()=>{$('optsBtn').click();keyPage('pad');$('keyRows').querySelector('[data-a=flash]').click()});await press(8);ok('Back is not free to take',await E(()=>!!WAITKEY&&/Pick another/.test($('keyMsg').textContent)),await E(()=>$('keyMsg').textContent));await press(0);
ok('A button changes, and its old move gets the other one',await E(()=>PADB.flash.join()==='0'&&PADB.jump.join()==='4'&&!WAITKEY),await E(()=>PADB));ok('PlayStation names on a PlayStation controller',await E(()=>$('keyRows').querySelector('[data-a=flash]').textContent==='Cross'&&KEYCAP.pad.dash[0]==='Cross'&&document.querySelector('[data-pads=flash]').textContent==='Cross'));
await E(()=>$('keyRows').querySelector('[data-a=sp]').click());await p.waitForTimeout(80);await press(9);ok('Start keeps the old one',await E(()=>!WAITKEY&&$('dOpts').open&&PADB.sp.join()==='3'));
// ---- volumes
await E(()=>{for(const[i,v]of[['volFx',.3],['volUi',.1],['vol',.7],['volMenu',.2]]){$(i).value=v;$(i).oninput()}});ok('Four volumes, each on its own',await E(()=>[lget('lt-vfx'),lget('lt-vui'),lget('lt-vmu'),lget('lt-vmenu')].join()==='0.3,0.1,0.7,0.2'));
await E(()=>{setTo('stream',1);setTo('hBoost',1);setTo('hDown',1);setTo('hHook',1);setTo('qual',3);setTo('hudz',1);setTo('see',2);setTo('fps',1)});
await p.reload();await p.waitForFunction(()=>READY);await E(fake);
ok('Everything is still there after a reload',await E(()=>PADB.flash.join()==='0'&&SET.stream===1&&SET.hBoost===1&&Q===.45&&$('volMenu').value==='0.2'&&$('volUi').value==='0.1'&&!$('fps').hidden),await E(()=>[PADB,SET,Q]));
// ---- press on, press off
await E(()=>{$('solo').click();PR.mode=0;launch();G.time=1;window.runK=(n,o)=>{for(const k in kb)delete kb[k];Object.assign(kb,o);for(let i=0;i<n;i++)tick(1/60)}});
let v=await E(()=>{const m=mine(),o=[];m.meter=1;runK(20,{KeyD:1});runK(3,{KeyD:1,KeyV:1});runK(20,{KeyD:1});o.push(m.boosting);runK(3,{KeyD:1,KeyV:1});runK(10,{KeyD:1});o.push(m.boosting);m.vx=700;runK(3,{KeyS:1});runK(10,{});o.push(!!m.slide);runK(3,{KeyS:1});runK(12,{});o.push(!!m.slide);
 m.meter=.05;runK(3,{KeyD:1,KeyV:1});runK(80,{KeyD:1});o.push(STUCK.boost.on);return o});ok('Boost and slide stay on after one press and stop with the next, and an empty meter ends it',v[0]&&!v[1]&&v[2]&&!v[3]&&!v[4],v);
v=await E(()=>{setTo('hBoost',0);const m=mine();m.meter=1;runK(20,{KeyD:1,KeyV:1});const a=m.boosting;runK(5,{KeyD:1});return[a,m.boosting]});ok('Holding works the normal way again',v[0]&&!v[1],v);
// ---- the race screen
v=await E(()=>{const a=HS;setTo('hudz',0);const b=HS;setTo('hudz',2);return[a/b,HS/b]});ok('The race screen gets bigger and smaller',Math.abs(v[0]-1.2)<.01&&Math.abs(v[1]-.82)<.01,v);await p.waitForTimeout(700);ok('The frame counter counts',/^\d+ fps/.test(await p.textContent('#fps')),await p.textContent('#fps'));
// ---- a hint shows until you know the move
v=await E(()=>{setTo('hint',0);const m=mine();DEV='kb';tutor.s=null;m.item='mic';for(let i=0;i<620&&!m.used;i++){tick(1/60);tutor(m,i/60,1/60,1280,500,13);m.used=TEACH[tutor.s.i]?.[1]==='Use it'&&tutor.s.on>.7}const a=tutor.s.i;m.used=0;m.item=null;tick(1/60);tutor(m,9,1/60,1280,500,13);return[a>=0&&TEACH[a][1],LEARN]});ok('A power-up you never use brings up a hint, and using it counts as learned',v[0]==='Use it'&&Object.values(v[1]).join()==='1',v);
// ---- shaking: only on a controller, only as strong as you asked
v=await E(()=>{const m=mine(),n=()=>{BZ.length=0;m.fst=0;m.stun=.4;feel();const a=BZ[0]?.strongMagnitude||0;m.stun=0;feel();return a};DEV='pad';const a=n();setTo('rumble',1);const b=n();setTo('rumble',2);const c=n();setTo('rumble',0);DEV='kb';return[a,b,c,n()]});ok('A hit shakes the controller: strong, light or not at all',v[0]>v[1]&&v[1]>0&&!v[2]&&!v[3],v);
// ---- streamer mode
v=await E(()=>{goHome();const q=alias({id:'z',name:'Real Name',ch:4});setTo('stream',0);return[q===CH[4].n,alias({id:'z',name:'Real Name',ch:4}),alias({id:me,name:'Me',ch:1})]});ok('Streamer mode shows the racer instead of the name',v[0]&&v[1]==='Real Name'&&v[2]==='Me',v);
v=await E(()=>{setTo('stream',1);$('code').textContent='ABCDE';$('codeBox').hidden=false;$('room').hidden=false;const f=getComputedStyle($('code')).fontSize;setTo('stream',0);return[f,getComputedStyle($('code')).fontSize]});ok('and hides the room code',v[0]==='0px'&&v[1]!=='0px',v);
// ---- quiet in another tab
v=await E(()=>{const w=document.hasFocus;document.hasFocus=()=>false;const a=noSound();setTo('away',1);const b=noSound();document.hasFocus=w;setTo('away',0);return[a,b]});ok('Quiet in another tab, unless you say so',v[0]&&!v[1],v);
// ---- rubbish in the browser's memory does no harm
await E(()=>{lset('lt-binds','{"kb":{"jump":["KeyP",7],"l":"x"},"pad":3}');lset('lt-set','{"shake":99,"size":"a"}');lset('lt-touch','{"tall":{"jump":[1,"a",3],"hook":[9999999,0,50]}}')});await p.reload();await p.waitForFunction(()=>READY);ok('Broken saved settings fall back to normal ones',await E(()=>KEY.Space==='jump'&&KEY.KeyA==='l'&&PADB.jump.join()==='0'&&SET.shake===2&&SET.size===0&&!TCH.tall.jump&&TCH.tall.hook[2]===1.7),await E(()=>[KEY,SET,TCH]));
await p.context().close();
// ---- a phone: drag a button, make it bigger, and it is there in the race
for(const[w,h]of[[390,844],[844,390]]){p=await open({viewport:{width:w,height:h},hasTouch:true,isMobile:true});await E(()=>{$('optsBtn').click()});ok('A phone opens on its own buttons '+w,await E(()=>KDEV==='touch'&&!$('padTouch').hidden));await p.click('#tOpen');
 const q=await p.locator('#tEdit .tb[data-a=jump]').boundingBox(),x=q.x+q.width/2,y=q.y+q.height/2;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-50,y-20,{steps:4});await p.mouse.up();await p.click('#tPlus');await p.click('#tPlus');v=await E(()=>TCH[isTall()?'tall':'wide'].jump);ok('Dragging and + move and grow it '+w,v&&Math.abs(v[0]+50)<3&&Math.abs(v[1]+20)<3&&v[2]===1.2,v);
 // however far you drag it, it stays on the screen
 const s=await p.locator('#tEdit .stick i').boundingBox();await p.mouse.move(s.x+60,s.y+60);await p.mouse.down();await p.mouse.move(-400,h+400,{steps:4});await p.mouse.up();const r=await p.locator('#tEdit .stick i').boundingBox();ok('Nothing can be lost off the screen '+w,r.x>=0&&r.y+r.height<=h+1,r);await p.screenshot({path:'p_edit.png'});
 await p.click('#dTouch [data-shut]');await E(()=>{$('dOpts').close();$('versus').click();launch()});await p.waitForTimeout(150);const g=await p.locator('#race .tb[data-a=jump]').boundingBox();ok('It is there in the race '+w,Math.abs(g.x+g.width/2-(x-50))<14&&Math.abs(g.width/q.width-1.2)<.02,[q,g]);
 // and the stick still works where it is now
 await p.context().close()}
await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(2)});
