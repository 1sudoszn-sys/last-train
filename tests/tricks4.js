// The flying hook and the eight special moves, each against doing the same thing without it. node tricks4.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x))};
p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n')[1])});await p.goto(require('./track').URL);await p.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));await require('./track').old(p);await require('./track').small(p);
const r=await p.evaluate(OLD=>{const m=G.ps[0],d=G.ps[1],o={};
 const at=(z,e)=>{for(const k in kb)delete kb[k];for(const k in tap)delete tap[k];readInput();const zero={vx:0,vy:0,h:58,ground:true,grade:0,stun:0,inv:0,item:null,face:1,rope:null,hk:null,slide:false,dive:false,air:1,cd:0,lock:0,coy:0,wallT:0,tk:0,meter:1,onT:false,mo:0,hop:false,turn:0,down:0,crawl:0,side:0,sw:0,trk:0,dash:0,dv:0,ride:0,chg:0,wr:0,hero:0,mosh:0,ghost:0,cloud:0,mute:0,spc:0,out:false};
  Object.assign(m,zero,{x:900,y:1560,ch:0},z);m.prog=0;track(m);G.fly=[];G.merch=[];G.pulse=[];G.sm=0;G.zones=[];G.fx=[];G.time=1;Object.assign(inp,{jump:0,cast:0,use:0,dash:0,sp:0});Object.assign(d,zero,{x:6000,y:1260,ch:1},e);d.prog=e?.prog??m.prog+3000};
 const run=(n,f)=>{for(let i=0;i<n;i++){f?.(i);G.time=1;m.trk=0;tick(1/60)}};
 const hook=(z,n=60)=>{at(z);let far=0,rope=0,back=0,gone=0;kb.KeyX=1;run(n,i=>{if(m.hk){far=Math.max(far,m.hk.d);if(m.hk.back)back||=i}else if(i>2&&!rope&&!m.rope)gone||=i;if(m.rope)rope||=i});return{far:Math.round(far),rope,back,gone}};
 o.miss=hook({x:600,y:1560,face:-1});o.grab=hook({x:1500,y:1500,ground:false,vx:300});o.roof=hook({x:560,y:1250,ground:false});
 at({x:600,y:1560});kb.KeyX=1;run(4);const first=!!m.hk;m.x=600;run(4);o.solid=!m.rope&&first;
 const sp=(ch,z,e,n=60,f)=>{at({ch,...z},e);tap.sp=1;const s=[];run(n,i=>{f?.(i);s.push([m.x,m.y,m.vx,m.item,m.mute])});return s},no=(z,e,n=60,f)=>{at(z,e);const s=[];run(n,i=>{f?.(i);s.push([m.x,m.y,m.vx])});return s};
 const go=()=>{kb.ArrowRight=1},near={x:760,y:1560};
 no({x:600,vx:560},near,30,go);const a0=d.stun>0||d.inv>0;sp(0,{x:600,vx:560},near,30,go);o.mosh=[a0,d.stun>0||d.inv>0,Math.round(d.vx)];
 at({ch:0});tap.sp=1;run(5);applyEv({k:'bass',by:d.id,x:m.x+40,y:m.y-30});o.moshSafe=m.inv===0&&m.stun===0;
 const top=s=>Math.round(1560-Math.min(...s.map(q=>q[1])));o.leap=[top(sp(1,{x:700},{x:780,y:1560},60,go)),d.stun>0||d.inv>0];
 {const s=sp(2,{x:700,vx:560},null,2,go);o.portal=[Math.round(s[1][0]-700),Math.round(m.vx)];}
 // portals from everywhere on the real map, both ways: never into a wall, never out of the map
 useMap(MAPS[3]);let bad=[],n=0,moved=0;for(let x=240;x<MW-340;x+=90)for(let y=400;y<3420;y+=130)for(const f of[1,-1]){if(hitS(x-14,y-59,x+14,y-1))continue;at({x,y,ch:2,face:f,ground:false});special(m);n++;moved+=Math.abs(m.x-x);if(hitS(m.x-14,m.y-59,m.x+14,m.y-1)||m.x<200||m.x>MW-300)bad.push([x,y,f,m.x|0])}o.portals=[n,bad.length,Math.round(moved/n),bad.slice(0,3)];useMap(OLD);
 const thrown=g=>{at({ch:3,x:900,vx:300},{x:700,y:1560,prog:-500});if(g){tap.sp=1;run(3)}d.item='diss';d.prog=m.prog-200;const q=(()=>{useItem(d);return G.fly.length})();run(80);return[q,m.inv>0||m.stun>0]};o.ghost=[thrown(0),thrown(1)];
 at({x:900,vx:560,item:'mic',meter:1},{x:1200,y:1560,ch:4});applyEv({k:'sp',by:d.id,x:d.x,y:d.y});run(32);kb.ArrowRight=kb.KeyV=1;tap.item=1;run(10);o.mute=[m.mute>0,m.boosting,m.item,m.meter];run(170);o.mute.push(m.mute>0,m.boosting);
 const air=s=>{let i=s.findIndex((q,k)=>k>8&&q[1]>=1559.9);return i<0?s.length:i};
 at({x:300});useMap({...OLD,solid:[[0,0,6600,140],[0,0,200,1800],[6300,0,300,1800],[200,1560,6100,240]],grip:[],one:[],slope:[],strip:[],train:null,rail:null});const j=no({x:300,vx:560},null,220,i=>{go();if(i===1||i===20)tap.jump=1}),c=sp(5,{x:300,vx:560},null,220,go);o.cloud=[air(j),air(c),Math.round(j[air(j)-1][0]-300),Math.round(c[air(c)-1][0]-300)];useMap(OLD);
 sp(6,{meter:.1},null,3);o.cook=[m.item,m.meter];
 const slow=z=>{at({x:600,vx:560},{x:700,y:1560,ch:7});if(z)applyEv({k:'sp',by:d.id,x:760,y:1560});kb.ArrowRight=1;run(20);return Math.round(m.vx)};o.stat=[slow(0),slow(1)];
 sp(7,{x:700,vx:560},null,20,go);o.own=Math.round(m.vx);
 at({ch:5});tap.sp=1;run(2);const c1=m.spc;tap.sp=1;run(30);o.cool=[SPECIAL[5][1],+c1.toFixed(2),+m.spc.toFixed(2)];resetRound(1);o.start=m.spc;return o},require('./track').OLD).catch(e=>{console.log('CRASH',e.message);process.exit(2)});
ok('A miss still shoots out to full reach and reels back in',r.miss.far>600&&r.miss.back>4&&r.miss.gone>r.miss.back+4&&!r.miss.rope,r.miss);ok('A hit takes real flight time, then holds',r.grab.rope>=3&&r.grab.rope<=9,r.grab);ok('The hook bounces off a plain ceiling',r.roof.far<620&&r.roof.back>0&&!r.roof.rope,r.roof);
ok('Mosh Pit bounces whoever you touch, running does not',!r.mosh[0]&&r.mosh[1],r.mosh);ok('Mosh Pit shrugs off an 808',r.moshSafe,r.moshSafe);ok('Jump Out is a huge leap that trips others',r.leap[0]>300&&r.leap[1],r.leap);
ok('Portal Dash moves you far ahead',r.portal[0]>450,r.portal);ok('Portals never open inside a wall',r.portals[0]>5000&&!r.portals[1],r.portals);ok('Runway Ghost cannot be aimed at or hit',r.ghost[0][1]&&!r.ghost[1][1],r.ghost);
ok('Mute stops boost and power-ups, then wears off',r.mute[0]&&!r.mute[1]&&r.mute[2]==='mic'&&r.mute[3]===1&&!r.mute[4],r.mute);ok('Cloud Nine glides much farther than a double jump',r.cloud[1]>r.cloud[0]*1.3&&r.cloud[3]>r.cloud[2]*1.3,r.cloud);
ok('Cook Up makes a power-up and fills boost',!!r.cook[0]&&r.cook[1]>.95,r.cook);ok('Static slows others, not its owner',r.stat[1]<330&&r.stat[0]>500&&r.own>500,[r.stat,r.own]);ok('A special cannot be used again until it recharges',r.cool[1]>11&&r.cool[2]<r.cool[1]&&r.start===4,[r.cool,r.start]);
await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})()
