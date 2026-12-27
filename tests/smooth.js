// Measures smoothness with a fake clock, so results do not depend on this machine's speed.
// node smooth.js [file]   pace: how even each frame's movement is. snaps: biggest body jump between two frames.
const {chromium}=require('playwright');const file=process.argv[2]||require('./track').FILE;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('PAGEERR',e.message,e.stack.split('\n')[1]));
await p.addInitScript(()=>{let T=1000;const raf=[],iv=[];performance.now=()=>T;window.requestAnimationFrame=f=>raf.push(f);const si=window.setInterval;window.setInterval=(f,ms)=>ms===8?(iv.push({f,ms,at:T+ms}),1):si(f,ms);
 window.__run=(hz,secs,each)=>{const end=T+secs*1000;let next=T+1000/hz,i=0;while(next<end){while(true){const q=iv.find(q=>q.at<=next);if(!q)break;T=Math.max(T,q.at+((i*7)%5)*.4);q.at=T+q.ms;q.f()}T=Math.max(T,next);const f=raf.splice(0);each&&each(i);for(const k of f)k(next);i++;next+=1000/hz}T=end}});
await p.goto('file://'+file);await p.waitForTimeout(900);
const out=await p.evaluate(OLD=>{const o={pace:{},snaps:{}};__run(60,.2);useMap(OLD);$('solo').click();launch();const m=G.ps[0],d=G.ps[1];let rec=null;const dr=drawRacer;
 window.drawRacer=(c,q,t,h)=>{dr(c,q,t,h);if(rec&&G&&c===cv.getContext('2d')){const M=c.getTransform();rec(q,M.e/K,M.f/K)}};
 const at=z=>{for(const k in kb)delete kb[k];Object.assign(m,{x:1600,y:1680,vx:0,vy:0,ground:true,grade:0,stun:0,inv:0,item:null,face:1,rope:null,slide:false,dive:false,air:1,cd:0,lock:0,coy:0,wallT:0,tk:9,meter:1,onT:false,hop:false,tr:null},z);m.prog=0;track(m);G.fly=[];G.merch=[];G.fx=[];G.time=1;Object.assign(inp,{jump:0,cast:0,use:0})};
 const keepD=()=>{Object.assign(d,{x:m.x+300,y:m.y-60,vx:0,vy:0,ground:true})};
 for(const hz of[60,120,144]){at({vx:560,x:1550,mo:1});kb.ArrowRight=1;d.x=2600;d.y=1400;d.prog=1e7;G.cx=1800;G.cy=1440;__run(hz,.9);const w=[],s=[];let mx=0;rec=(q,x)=>{if(q===m)mx=x;else s.push([mx-x+d.x,-x])};
  // the target is drawn first, so pair it with the previous racer position by index
  const me=[],dm=[];rec=(q,x)=>(q===m?me:dm).push(x);__run(hz,1.6);rec=null;const n=Math.min(me.length,dm.length),v=[],c=[];for(let i=1;i<n;i++){v.push((me[i]-dm[i])-(me[i-1]-dm[i-1]));c.push(dm[i-1]-dm[i])}
  const st=a=>{const u=a.reduce((x,y)=>x+y,0)/a.length;return{even:Math.round(100*Math.sqrt(a.reduce((x,y)=>x+(y-u)**2,0)/a.length)/Math.abs(u))+'% off',stuck:a.filter(x=>Math.abs(x)<Math.abs(u)*.1).length+' of '+a.length}};
  o.pace[hz+'Hz']={racer:st(v),camera:st(c)}}
 // body: rotation and joint positions, frame to frame, in each move
 const S={
  run_stop:[{vx:560},i=>{i<40?kb.ArrowRight=1:delete kb.ArrowRight}],
  turn:[{vx:560},i=>{if(i<40)kb.ArrowRight=1;else{delete kb.ArrowRight;kb.ArrowLeft=1}}],
  jump:[{vx:560},i=>{kb.ArrowRight=1;if(i===20)tap.jump=1}],
  double_jump_land:[{vx:560},i=>{kb.ArrowRight=1;if(i===20||i===80)kb.Space=1;if(i===70)delete kb.Space}],
  flip_cut_by_dive:[{vx:560},i=>{kb.ArrowRight=1;if(i===20)tap.jump=1;if(i===60)tap.jump=1;if(i===80)kb.ArrowDown=1;if(i===130)delete kb.ArrowDown}],
  slide:[{vx:560},i=>{if(i===20)kb.ArrowDown=1;if(i===90)delete kb.ArrowDown;kb.ArrowRight=1}],
  tumble_recover:[{vx:560,x:1700},i=>{kb.ArrowRight=1;if(i===20){m.inv=0;knock(m,200,-520,.35)}}],
  tumble_ground:[{vx:560,x:1700},i=>{kb.ArrowRight=1;if(i===20){m.inv=0;knock(m,200,-340,.6)}}],
  swing:[{x:1560,y:1420,vx:560,vy:-250,ground:false},i=>{kb.ArrowRight=1;if(i<100)kb.KeyX=1;else delete kb.KeyX}],
  throw_:[{vx:560},i=>{kb.ArrowRight=1;if(i===20&&m.A)m.A.thr=0}],
  slam:[{vx:560},i=>{kb.ArrowRight=1;if(i===20&&m.A)m.A.slam=0}],
  ramp:[{x:4650,y:1560,vx:560},i=>{kb.ArrowRight=1}],
  drop_ramp:[{x:300,y:1000,vx:0,ground:false},i=>{if(i>20)kb.ArrowRight=1}]};
 for(const[k,[z,f]]of Object.entries(S)){at(z);keepD();d.x=m.x-900;G.cx=m.x+100;G.cy=Math.min(1440,m.y-60);m.A=null;f(0);__run(144,.02);let L=null,rm=0,jm=0,ri=0,ji=0,n=0;
  rec=q=>{if(q!==m)return;const A=m.A,a=A.full+(A.tilt||0),j=[A.hd,[A.P[5],A.P[6]],[A.P[8],A.P[9]],A.hl].flat(),r=[Math.cos(a),Math.sin(a)];if(L){const da=Math.abs(Math.atan2(r[1]*L.r[0]-r[0]*L.r[1],r[0]*L.r[0]+r[1]*L.r[1]));let dj=0;for(let i=0;i<j.length;i++)dj=Math.max(dj,Math.abs(j[i]-L.j[i]));if(da>rm){rm=da;ri=n}if(dj>jm){jm=dj;ji=n}}L={r,j};n++};
  __run(144,1.5,f);rec=null;o.snaps[k]='turn '+Math.round(rm*57.3)+' deg @'+ri+', limb '+jm.toFixed(1)+' px @'+ji}
 return o},require('./track').OLD);
for(const[k,v]of Object.entries(out.pace))console.log(k.padEnd(6),'racer',v.racer.even.padEnd(9),'repeated',v.racer.stuck.padEnd(11),'| camera',v.camera.even.padEnd(9),'repeated',v.camera.stuck);
for(const[k,v]of Object.entries(out.snaps))console.log(k.padEnd(18),v);
await b.close()})().catch(e=>{console.log('CRASH',e.message);process.exit(2)})
