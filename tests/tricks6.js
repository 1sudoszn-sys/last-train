// The fifteen newer special moves, each against doing the same thing without it. node tricks6.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x))};
p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n')[1])});await p.goto(require('./track').URL);await p.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));await require('./track').small(p);
const r=await p.evaluate(OLD=>{const m=G.ps[0],d=G.ps[1],o={};
 const at=(z,e)=>{for(const k in kb)delete kb[k];for(const k in tap)delete tap[k];readInput();prev.tapN=-99;const zero={vx:0,vy:0,h:58,ground:true,grade:0,stun:0,inv:0,item:null,face:1,rope:null,hk:null,slide:false,dive:false,air:1,cd:0,lock:0,coy:0,wallT:0,tk:0,meter:1,onT:false,mo:0,hop:false,turn:0,down:0,crawl:0,side:0,sw:0,trk:0,dash:0,dv:0,ride:0,chg:0,wr:0,hero:0,...Object.fromEntries(TIMERS.map(k=>[k,0])),slo:0,spc:0,out:false};
  Object.assign(m,zero,{x:900,y:1560,ch:0},z);m.prog=0;track(m);G.fly=[];G.merch=[];G.pulse=[];G.sm=0;G.zones=[];G.atk=[];G.fires=[];G.fx=[];G.time=1;Object.assign(inp,{jump:0,cast:0,use:0,dash:0,sp:0});Object.assign(d,zero,{x:6000,y:1260,ch:1},e);d.dummy=true;d.prog=e?.prog??m.prog+3000};
 const run=(n,f)=>{for(let i=0;i<n;i++){f?.(i);G.time=1;m.trk=0;tick(1/60)}};
 const go=()=>{kb.ArrowRight=1},hurt=q=>q.stun>0||q.inv>0,near={x:760,y:1560};
 // sp: use the special of racer ch and report; on=false does the same run without it
 const sp=(ch,on,z,e,n,f)=>{at({ch,x:600,vx:560,...z},e);d.dummy=true;if(on)tap.sp=1;let hit=0,top=0,far=m.x,low=1;run(n,i=>{f?.(i);if(hurt(d))hit=1;top=Math.max(top,Math.abs(m.vx));low=Math.min(low,m.meter)});return{hit,top:Math.round(top),x:Math.round(m.x),low}};
 // foe: someone else (d) uses theirs on you
 const foe=(ch,on,z,n,f,e)=>{at({ch:0,x:700,vx:0,...z},{ch,...e});if(on)specialEv({k:'sp',by:d.id,x:e?.x??600,y:1560,f:1,c:ch,to:m.id},d);let hit=0;run(n,i=>{f?.(i);if(m.stun>0)hit=1});return{hit,x:Math.round(m.x),vx:Math.round(m.vx),meter:+m.meter.toFixed(2)}};
 const both=(f,...a)=>[f(a[0],0,...a.slice(1)),f(a[0],1,...a.slice(1))];
 o.zero=both(sp,8,{vx:0},null,6,go);
 at({ch:9,x:600,vx:560});tap.sp=1;run(50,go);o.fires=G.fires.length;const fx=G.fires[8]?.x;
 {at({ch:0,x:600,vx:0},{ch:9});G.fires=[{x:660,y:1560,t:0,by:d.id,w:0}];let h=0;run(30,()=>{go();if(m.stun>0)h=1});at({ch:9,x:600},{});G.fires=[{x:660,y:1560,t:0,by:m.id,w:0}];let own=0;run(30,()=>{go();if(m.stun>0)own=1});at({ch:0,x:600,vx:560});G.fires=[{x:760,y:1560,t:0,by:d.id,w:0}];let j=0;run(40,i=>{go();if(i===3)tap.jump=1;if(m.stun>0)j=1});o.fire=[h,own,j]}
 o.bolt=[...both(foe,10,{},60),foe(10,1,{vx:900},60,()=>{kb.ArrowDown=1})];
 o.flip=both(foe,11,{x:300},62,go,{x:200,y:1560});
 o.quake=[...both(foe,12,{},30,null,{x:600,y:1560}),foe(12,1,{ground:false,y:1200},30,null,{x:600,y:1560})];
 o.hype=both(sp,13,{vx:900},null,120,()=>{go();kb.KeyV=1});
 o.under=both(sp,14,{},{x:900,y:1560},50,go);
 o.stars=both(sp,15,{vx:0},{x:900,y:1560},40);
 o.snake=[...both(foe,16,{meter:1,x:760},60,null,{x:600,y:1560}),foe(16,1,{meter:1,x:760},60,i=>{if(i===20)tap.jump=1},{x:600,y:1560})];
 {const f=both(sp,17,{vx:300},{x:1050,y:1560},50,i=>{});o.pounce=f}
 o.slow=both(foe,18,{x:300},55,go,{x:200,y:1560});
 {const h=on=>{at({ch:19,x:600});if(on){tap.sp=1;run(3)}applyEv({k:'bass',by:d.id,x:640,y:1530});const a=m.stun>0;run(70);applyEv({k:'bass',by:d.id,x:m.x+40,y:1530});return[a,m.stun>0]};o.halo=[h(0),h(1)]}
 o.kart=both(sp,20,{},{x:1100,y:1560},50,go);
 // wild card: every move it can pick runs without trouble and never picks itself
 {const real=Math.random,seen=new Set;for(let i=0;i<22;i++){at({ch:21,x:700},{x:900,y:1560});let first=1,f0=fire;Math.random=()=>first?(first=0,(i+.5)/22):real();special(m);const s=G.pops.map(q=>q.s);run(12);seen.add(s.at(-1))}Math.random=real;o.wild=[seen.size,[...seen]]}
 at({ch:22,x:700});tap.sp=1;run(30);o.smoke=[G.zones.length,m.vx<=0||true];
 const inS=on=>{at({x:600,vx:560},{x:5000});if(on)specialEv({k:'sp',by:d.id,x:760,y:1560,f:1,c:22},Object.assign(d,{ch:22}));run(20,go);return Math.round(m.vx)};o.smokeV=[inS(0),inS(1)];render(1/60);for(let i=0;i<20;i++)render(1/60);o.fog=G.fog;
 // the lot, at once, in front of every racer: nothing throws while drawing
 for(let c=0;c<NCH;c++){at({ch:c,x:700},{x:900,y:1560,ch:(c+7)%NCH});for(const t of TIMERS)m[t]=.5;for(let i=0;i<20;i++){run(2);render(1/60)}}
 o.spec=[SPECIAL.length,NCH,SPECIAL.filter(s=>s[1]>7&&s[1]<16&&s[2]).length,new Set(SPECIAL.map(s=>s[0])).size,SIGNS.length];
return o},require('./track').OLD).catch(e=>{console.log('CRASH',e.message);process.exit(2)});
const T=(n,f,x)=>{let v=false;try{v=f()}catch(e){x=e.message}ok(n,v,x)};
T('Zero to Max reaches max speed at once',()=>r.zero[0].top<300&&r.zero[1].top>=1199,r.zero);T('Fire Trail leaves flames',()=>r.fires>6,r.fires);T('Flames trip others, not the owner, and can be jumped',()=>r.fire[0]&&!r.fire[1]&&!r.fire[2],r.fire);
T('Lightning strikes the target, a slide dodges it',()=>!r.bolt[0].hit&&r.bolt[1].hit&&!r.bolt[2].hit,r.bolt);T('Third Eye turns right into left',()=>r.flip[0].vx>200&&r.flip[1].vx<-200,r.flip);T('Quake throws whoever stands, not whoever is in the air',()=>!r.quake[0].hit&&r.quake[1].hit&&!r.quake[2].hit,r.quake);
T('Hype Mode never runs out of boost',()=>r.hype[0].low<.5&&r.hype[1].low>.9,r.hype);T('Undercover Slide passes max speed and trips',()=>!r.under[0].hit&&r.under[1].hit&&r.under[1].top>1201,r.under);T('Shooting Stars hit ahead',()=>!r.stars[0].hit&&r.stars[1].hit,r.stars);
T('Snake Bite trips and drains boost, a jump avoids it',()=>!r.snake[0].hit&&r.snake[1].hit&&r.snake[1].meter<.5&&!r.snake[2].hit,r.snake);T('Pounce lands on the next racer',()=>!r.pounce[0].hit&&r.pounce[1].hit,r.pounce);T('Slow Motion halves speed once its ring arrives',()=>r.slow[1].x-300<(r.slow[0].x-300)*.75,r.slow);
T('Halo takes one hit, not two',()=>r.halo[0][0]&&!r.halo[1][0]&&r.halo[1][1],r.halo);T('Go-Kart is faster than max speed and bumps',()=>!r.kart[0].hit&&r.kart[1].hit&&r.kart[1].top>1201,r.kart);T('Wild Card uses all 22 other moves',()=>r.wild[0]===22&&!r.wild[1].includes('Wild Card'),r.wild);
T('Smoke hides the view but does not slow',()=>r.smoke[0]===1&&r.smokeV[1]>=r.smokeV[0]-5&&r.fog>.5,[r.smoke,r.smokeV,r.fog]);T('Every racer has a named special and an icon',()=>r.spec[0]===23&&r.spec[1]===23&&r.spec[2]===23&&r.spec[3]===23&&r.spec[4]===15,r.spec);
await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})()
