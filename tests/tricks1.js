// Each trick measured against doing the same thing without it.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x))};
p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n')[1])});await p.goto(require('./track').URL);await p.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));await require('./track').small(p);
const r=await p.evaluate(()=>{const m=G.ps[0],d=G.ps[1],o={};
 const at=z=>{for(const k in kb)delete kb[k];for(const k in tap)delete tap[k];readInput();Object.assign(m,{x:900,y:1560,vx:0,vy:0,ground:true,grade:0,stun:0,inv:0,item:null,face:1,rope:null,slide:false,dive:false,air:1,cd:0,lock:0,coy:0,wallT:0,tk:0,meter:1,onT:false,mo:0,hop:false},z);m.prog=0;track(m);G.fly=[];G.merch=[];G.time=1;Object.assign(inp,{jump:0,cast:0,use:0})};
 const run=(n,f)=>{for(let i=0;i<n;i++){f?.(i);G.time=1;tick(1/60)}},air={x:3000,y:1150,ground:false,vy:0};
 const peak=(second)=>{at({x:700,meter:0});kb.Space=1;let t=1e9,j=0;run(70,i=>{if(i===20)delete kb.Space;if(second&&i===22)kb.Space=1;if(second==='three'&&i===40)delete kb.Space;if(second==='three'&&i===42)kb.Space=1;t=Math.min(t,m.y)});return Math.round(1560-t)};
 o.jump=[peak(0),peak(1),peak('three')];
 const fall=k=>{at({x:900,y:1100,ground:false});if(k)kb.ArrowDown=1;let n=0;while(!m.ground&&n<200){run(1);n++}return n};o.fall=[fall(0),fall(1)];
 const ramp=(key,dive)=>{at({x:300,y:760,ground:false,vy:0});if(key)kb[key]=1;if(dive)kb.ArrowDown=1;let v=0;run(120,()=>{if(m.x>470)delete kb.ArrowDown;v=Math.max(v,m.vx)});return Math.round(v)};
 // hold still in the fall, press right just before landing
 const ramp2=dive=>{at({x:300,y:760,ground:false});if(dive)kb.ArrowDown=1;let v=0;run(120,()=>{if(m.y>1250)kb.ArrowRight=1;v=Math.max(v,m.vx)});return Math.round(v)};o.ramp=[ramp('ArrowLeft'),ramp2(0),ramp2(1)];
 const swing=drop=>{at({x:1560,y:1420,vx:560,vy:-250,ground:false});kb.ArrowRight=1;let v=0;const f=[];run(110,i=>{if(drop){kb.KeyX=i<3||i>9?1:0;if(!kb.KeyX)delete kb.KeyX}else kb.KeyX=1;v=Math.max(v,Math.hypot(m.vx,m.vy)*(m.rope?1:0));f.push(m.rope?1:0)});return[Math.round(v),Math.round(m.x)]};o.swing=[swing(0),swing(1)];
 const sl=bo=>{at({x:600,vx:560});kb.ArrowDown=kb.ArrowRight=1;if(bo)kb.KeyV=1;run(50);return[Math.round(m.vx),m.slide]};o.slide=[sl(0),sl(1)];
 const hop=j=>{at({x:1600,y:1680,vx:1200});kb.ArrowRight=1;run(110,i=>{if(j){if(m.ground||floorAt(m.x,m.y)-m.y<40&&m.vy>0){delete kb.Space;run0()}}});return Math.round(m.vx)};function run0(){tap.jump=1}o.hop=[hop(0),hop(1)];
 const put=z=>Object.assign(d,{x:760,y:1560,vx:0,vy:0,ground:true,stun:0,inv:0,slide:false,dive:false},z);
 const tk=(slide,vx=560)=>{at({x:600,vx});put({});if(slide)kb.ArrowDown=1;kb.ArrowRight=1;run(24);return d.stun>0||d.inv>0};o.tackle=[tk(0),tk(1)];
 const dk=()=>{at({x:660,y:1400,vx:400,vy:300,ground:false});put({});kb.ArrowDown=1;run(20);return d.inv>0};o.diveKick=dk();
 const blast=bo=>{at({x:900,vx:560});kb.ArrowRight=1;if(bo)kb.KeyV=1;run(3);applyEv({k:'bass',by:d.id,x:m.x+50,y:m.y-30});return m.inv>0};put({x:1000});o.blast=[blast(0),blast(1)];
 const hit=(k,how)=>{at({x:900,vx:300});put({x:700});applyEv({k,by:d.id,to:me});const f=G.fly[0];while(!f.hit){if(how==='merch'&&f.t<.3&&!G.merch.length)applyEv({k:'merch',by:me,x:m.x,y:m.y,f:1,n:3});if(how==='dive'&&f.t<.12){Object.assign(m,{ground:false,y:1300,vy:0});kb.ArrowDown=1}run(1)}const v=m.inv>0;return v};
 o.mic=[hit('mic'),hit('mic','merch'),hit('mic','dive')];o.diss=[hit('diss'),hit('diss','merch'),hit('diss','dive')];
 at({x:700,vx:300});put({x:1100});d.prog=m.prog+400;m.item='mic';useItem(m);let v0=0,v1=0;const f=G.fly[0];while(!f.hit){v0=m.vx;run(1);v1=m.vx}o.sling=[Math.round(v0),Math.round(v1)];return o});
ok('Double jump goes higher, and only once',r.jump[1]>r.jump[0]+60&&r.jump[2]<=r.jump[1]+2,r.jump);ok('Fast fall lands sooner',r.fall[1]<r.fall[0]*.8,r.fall);ok('Ramp launches you when facing down it',r.ramp[1]>560+200&&r.ramp[2]>=r.ramp[1],r.ramp);
ok('Drop swing is faster than a plain swing',r.swing[1][0]>r.swing[0][0]+80,r.swing);ok('Slide boost keeps speed',r.slide[1][0]>r.slide[0][0]+150&&r.slide[1][1],r.slide);ok('Hopping keeps more speed than running',r.hop[1]>r.hop[0]+50,r.hop);
ok('Sliding tackles, running does not',!r.tackle[0]&&r.tackle[1],r.tackle);ok('Dive kick tackles',r.diveKick,r.diveKick);ok('Boost goes through an 808',r.blast[0]&&!r.blast[1],r.blast);ok('Merch or a dive stops the mic',r.mic[0]&&!r.mic[1]&&!r.mic[2],r.mic);ok('Merch or a dive stops the CD',r.diss[0]&&!r.diss[1]&&!r.diss[2],r.diss);ok('Slingshot pulls you forward',r.sling[1]>r.sling[0]+200,r.sling);
await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)})
