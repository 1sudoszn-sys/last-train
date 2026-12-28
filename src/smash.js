// ---------- breaking the map ----------
// Only a fully charged attack breaks things, and they stay broken until the next match. Everything that can break is in PART with a mat, what it is made of:
// cracked spots (kind crack) and whatever stands on the ground (kind loose, see useMap). The ground itself, swing bars, speakers and the tube never break.
const STRONG=/^(cero|kame|purple|hado|shinra|titan|push|bass)$/,MAT={glass:'#8fd6ff',sign:'#ffd42e',crate:'#b9793f',wall:'#7d889c',low:'#7d889c',floor:'#8a7a5c',gate:'#8b90a6',car:'#dfe6f2',roof:'#7d889c',plank:'#c98a3a',deck:'#5d6b80',cont:'#b5673a',log:'#8f5d36'};
// asked by the machine of whoever did it, so everybody sees it break at the same moment
const smash=(d,by)=>{if(by.local&&!G.brk[d.i])fire({k:'brk',i:d.i,by:by.id})};
const cracks=(x,y,r,by)=>{for(const d of PART)if(d.mat&&!isOff(d)&&x+r>d.x&&x-r<d.x+d.w&&y+r>d.y&&y-r<d.y+d.h)smash(d,by)};
function smashed(d,by){if(G.brk[d.i])return;if(by&&counted())tal(by).boom++;const X=d.x+d.w/2,Y=d.y+d.h/2,at={x:X,y:Y};G.brk={...G.brk,[d.i]:1};
 sfx('crate',at);sfx('thud',at);G.shake=Math.max(G.shake,.5);if(!G.pops.some(q=>q.s==='Smashed!'&&q.t<.3))pop('Smashed!',X,d.y-40,'#ffd42e',62);if(by)style(by,60);
 const c=Math.max(2,Math.round(d.w/75)),r=Math.max(1,Math.min(4,Math.round(d.h/90)));burst(X,Y,18,MAT[d.mat],560);puff2(X,Y,12);
 for(let i=0;i<c;i++)for(let j=0;j<r;j++){const h=((d.i*31+i*7+j*13)%11)/11-.5;G.rub.push({x:d.x+d.w*(i+.5)/c,y:d.y+d.h*(j+.5)/r,vx:h*520,vy:-260-h*320,s:num(d.w/c*.8,26,80),a:h*6,t:0,mat:d.mat,by:by?.id})}
 G.rub=G.rub.slice(-60)}
// Falling pieces knock down whoever they land on, but not the one who did it. They never put anyone out by themselves.
function rubble(dt){const wave=MAP.boa&&waveAt(G.time);for(const r of G.rub){r.t+=dt;r.vy+=1900*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;if(r.t>.12&&hitS(r.x-4,r.y,r.x+4,r.y+r.s/2)){r.end=1;burst(r.x,r.y,4,MAT[r.mat],240)}
  // what the wave throws ahead of it is only for show: the wave itself is enough to deal with
  if(!wave||r.by)for(const q of G.ps)if(q.local&&!q.out&&q.id!==r.by&&!q.ct?.big&&!(q.inv>0)&&!safe(q)&&Math.abs(q.x-r.x)<r.s/2+13&&q.y>r.y-r.s/2&&q.y-q.h<r.y+r.s/2)knock(q,q.vx*.3+r.vx*.5,-240,.35,0,'rubble',G.ps.find(p=>p.id===r.by))}
 G.rub=G.rub.filter(r=>!r.end&&r.t<4)}
// drawn every frame, because they change
function drawCracks(vis){for(const d of PART){if(!d.mat||isOff(d)||!vis(d.x-60,d.y-20,d.w+120,d.k==='loose'?900:d.h+40))continue;if(d.k==='loose'){thing(g,d);continue}if(d.mat==='cont'){contain(g,d);continue}const m=MAT[d.mat],q=new Path2D;
  g.globalAlpha=d.mat==='glass'?.72:1;rect(g,d.x,d.y,d.w,d.h,m,4,6);g.globalAlpha=1;if(d.mat==='low')stripes(g,d.x,d.y+d.h-26,d.w,26);
  // planks with a frame and nails, blocks, or a shine
  {const x=d.x,y=d.y,w=d.w,h=d.h,b=new Path2D;if(d.mat==='crate'){for(let v=y+38;v<y+h-14;v+=38){b.moveTo(x+4,v);b.lineTo(x+w-4,v)}g.fillStyle='#ffffff22';g.fillRect(x+4,y+4,w-8,8);g.fillStyle='#0000001f';g.fillRect(x+4,y+h-12,w-8,9);g.fillStyle='#8a5629';for(const v of[x+5,x+w-23])g.fillRect(v,y+5,18,h-10);g.fillStyle='#3b2413';for(const v of[x+11,x+w-17])for(const z of[y+16,y+h-22])g.fillRect(v,z,6,6)}
   else if(/wall|low|floor/.test(d.mat)){const z=d.mat==='low'?h-26:h;for(let v=y,r=0;v<y+z-10;v+=50,r++){if(r){b.moveTo(x+4,v);b.lineTo(x+w-4,v)}for(let u=x+(r%2?40:80);u<x+w-14;u+=80){b.moveTo(u,v+3);b.lineTo(u,Math.min(v+50,y+z)-3)}}g.fillStyle='#ffffff26';g.fillRect(x+4,y+4,w-8,7)}
   else if(d.mat==='glass'){for(let v=y+26;v<y+h-60;v+=120){b.moveTo(x+w*.2,v+46);b.lineTo(x+w*.8,v)}}
   g.lineCap='butt';g.lineWidth=d.mat==='glass'?6:4;g.strokeStyle=d.mat==='glass'?'#ffffff90':'#00000038';g.stroke(b)}
  // the crack is the sign that it leads somewhere
  const L=Math.max(d.w,d.h),up=d.h>d.w,k=Math.min(d.w,d.h)*.36,s=Math.max(3,Math.round(L/70));for(let i=0;i<=s;i++){const u=i/s*L,v=(i%2?1:-1)*k*(.4+(i*37%10)/16),x=d.x+(up?d.w/2+v:u),y=d.y+(up?u:d.h/2+v);i?q.lineTo(x,y):q.moveTo(x,y);if(i%2&&i<s){q.lineTo(x+(up?-v*.9:20),y+(up?20:-v*.9));q.moveTo(x,y)}}
  g.lineJoin=g.lineCap='round';for(const[w,c]of[[8,INK],[2.5,'#fff']]){g.lineWidth=w;g.strokeStyle=c;g.stroke(q)}}
 for(const r of G.rub||[])if(vis(r.x-60,r.y-60,120,120)){g.save();g.translate(r.x,r.y);g.rotate(r.a*r.t);const s=r.s/2;ink(g,hard([[-s,-s*.6],[s*.5,-s],[s,s*.3],[s*.2,s],[-s*.8,s*.7]]),MAT[r.mat],5);g.restore()}}
