// A beginner plays First Ride through the real keys. Exposed as page function pupil(opts): returns times per lesson
module.exports=()=>{window.pupil=(o={})=>{const step={},shots=[];let real=0,ac=0,last=-1,rel=0,thr=null,seen=0,tapAt=0,log=[],n=0;
 const press=k=>{tap[KEY[k]]=1};
 while(RIDE&&real<(o.max||240)){const R=RIDE,m=G.ps[0];if(R.i!==last){last=R.i;step[R.i]=+real.toFixed(1)}if(o.until&&o.until(R,m,real))break;
  const k={KeyD:1};const wall=S.find(s=>s.k!=='low'&&s.k!=='grip'&&s.x>m.x&&s.x-m.x<110+Math.abs(m.vx)*.12&&s.y<m.y-4&&s.y+s.h>m.y-40),low=S.find(s=>s.k==='low'&&m.x>s.x-180-Math.abs(m.vx)*.1&&m.x<s.x+s.w+20);
  if(!o.idle){if(low&&m.ground)k.KeyS=1;else if(wall&&m.ground){press('Space');k.Space=1;rel=0}else if(!m.ground&&!m.rope){k.Space=1;if(wall&&m.vy>-150&&m.air)press('Space')}
  if(R.i===2){const b=S.find(s=>s.k==='grip');if(m.ground&&m.x>7180&&m.x<7350)press('Space');if(!m.ground&&!m.rope&&m.x>b.x-260&&m.x<b.x+260&&!o.clumsy){k.KeyX=1;if(!m.hk)press('KeyX')}if(m.rope&&!(m.x>m.rope.x+90&&m.vy<0))k.KeyX=1}
  if(R.i===3||R.i===7&&!low)k.KeyV=1;if(R.i===4&&m.item&&n++%30===0)press('KeyC');if(R.i===6&&m.spc===0&&n++%30===20)press('KeyZ');
  if(R.i===5&&R.v?.on){const key=VOLLEY[R.v.n][2];if(thr!==R.v.at){thr=R.v.at;seen=real;tapAt=0}const late=real-seen;if(late>(o.react||.6)&&!(o.miss&&log.length<o.miss)){if(key==='slide')k.KeyS=1;else if(key==='jump'){if(m.ground)press('Space');k.Space=1}else{delete k.KeyD;tapAt++;if(tapAt%45===10||tapAt%45===18)press('KeyD')}}else if(o.miss&&late>9&&!log.includes(thr))log.push(thr)}}
  for(const c in kb)delete kb[c];Object.assign(kb,k);
  real+=1/60;ac+=rate()/60;while(ac>=1/60&&RIDE){ac-=1/60;tick(1/60)}if(G?.sm>0)G.sm-=1/60;if(!RIDE)break;if(o.draw){draw(1/60*rate(),real)}else{G.fx.length=0;for(const q of G.pops)q.t+=1/60*rate();G.pops=G.pops.filter(q=>q.t<.9);for(const p of G.ps)animate(p,1/60*rate(),real)}}
 for(const c in kb)delete kb[c];return{step,real:+real.toFixed(1),done:lget('lt-ride'),trail:TRAIL,i:RIDE?.i,x:G?.ps[0].x|0,room:!$('room').hidden,falls:RIDE?.falls}}}
