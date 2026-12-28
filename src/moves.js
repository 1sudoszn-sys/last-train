// ---------- what the pickup attacks do. Every machine plays them; each one only knocks over the racers it controls. ----------
const blocked=(x,y)=>{const s=hitS(x-2,y-2,x+2,y+2);return!!s&&!/grip|low|gate|turn/.test(s.k)};
// how far up or down to aim, from the hands to the racer it is locked on to
// (lead: how far the gap between them will have changed by the time it lands)
const lead=(w,q,v,X=q.x-w.x)=>q.vx*Math.hypot(X,q.y-34-w.y)/Math.max(400,v-q.vx*Math.sign(X));
const angTo=(w,q,lead=0)=>q&&!q.out?num(Math.atan2(q.y-34-w.y,Math.max(90,Math.abs(q.x-w.x+lead))),-1.3,1.3):0;
// brackets close in on whoever is locked on to, and turn white once the aim stops following. Circles are kept for ring attacks
function ring(x,y,k,t,col,set){const r=mix(104,42,ease(k));for(const[w,c]of[[11,INK],[5.6,set&&Math.sin(t*40)>0?'#fff':col]]){g.lineWidth=w;g.strokeStyle=c;g.lineCap='round';g.beginPath();for(const i of[-1,1])for(const j of[-1,1]){g.moveTo(x+i*r,y-44+j*r*.55);g.lineTo(x+i*r,y-44+j*r);g.lineTo(x+i*r*.55,y-44+j*r)}g.stroke()}}
function ray(x,y,dx,dy,len){for(let d=30;d<len;d+=24)if(blocked(x+dx*d,y+dy*d))return d;return len}
// the racer puts on something from the show or game the move comes from, and a small card slides in on every screen
function peek(by,a){by.wear=a;by.wearT=a==='star'?2.6:1.7;G.cuts=[...G.cuts.filter(c=>c.by!==by),{by,a,t:0}].slice(-2)}
function attack(e,by){const m=MOVES[e.a],q=G.ps.find(p=>p.id===e.to),x=num(e.x,0,MW),y=num(e.y,0,MH);peek(by,e.a);
 if(e.a==='star'){by.star=m.d;sfx('star',by);return}
 if(e.a==='stop'){pulse('stop',by,x,y);sfx('c_stop',by);return}
 G.atk=[...G.atk,{a:e.a,m,by,q,f:e.f<0?-1:1,t:0,x,y,ang:0,len:0,hit:new Set}].slice(-8);sfx('c_'+e.a,by);
 if(q&&q.id===me){banner(m.n+' from '+by.name,m.c+.5);sfx('warn')}}
function runMoves(dt){for(const p of G.ps)p.cast=0;if(G.stop&&(G.stop.t+=dt)>1.2)G.stop=null;for(const c of G.cuts)c.t+=dt;G.cuts=G.cuts.filter(c=>c.t<1.7);
 for(const w of G.atk){const m=w.m,by=w.by,was=w.t;w.t+=was<m.c?dt/SPD:dt;
  // until it is let go it moves with the racer, and hitting that racer stops it
  if(!m.v||was<m.c){if(by.out||by.stun>0){w.end=1;continue}w.x=by.x+w.f*26;w.y=by.y-42;by.cast=w.t<m.c?1:2;by.castF=w.f;
   // the aim follows its target while it charges, then holds still so there is a moment to get away
   if(w.q&&was<m.c){const X=w.q.x-by.x,T=(m.c-was)*SPD,d=(w.q.vx-by.vx)*T;if(Math.abs(X)>40)w.f=X<0?-1:1;w.x=by.x+w.f*26;if(was<=m.c-m.k)w.ang=angTo(w,w.q,d+(m.v?lead(w,w.q,m.v,X+d):(w.q.vx-by.vx)*Math.abs(X)/9000))}by.castA=w.ang}
  if(w.t<m.c)continue;
  if(was<m.c){w.ang=w.a0===undefined?w.ang:(w.q?w.ang:0)+w.a0;sfx('r_'+w.a,by);if(Math.abs(w.x-G.cx)<VW/2)G.shake=Math.max(G.shake,m.big?.8:.35);
   // fired backwards, the kick throws you forward
   if(by.local&&by.vx*w.f<0){by.vx=num(by.vx-w.f*(m.big?420:240),-HARD,HARD);trick(by,'Recoil boost')}}
  if(m.h&&w.q&&!w.q.out&&(w.q.x-w.x)*w.f>0)w.ang=toward(w.ang,angTo(w,w.q,lead(w,w.q,m.v)),m.h*dt);
  const dx=w.f*Math.cos(w.ang),dy=Math.sin(w.ang);
  if(w.p){w.x+=w.f*m.v*dt;w.y=toward(w.y,floorAt(w.x,w.y-46)-18,2600*dt);w.p.unshift([w.x,w.y]);w.p.length=Math.min(w.p.length,16);if(blocked(w.x+w.f*16,w.y-14)){w.end=1;burst(w.x,w.y,10,m.col,360);sfx('crate',{x:w.x,y:w.y});continue}}
  else if(m.v){w.x+=dx*m.v*dt;w.y+=dy*m.v*dt;if(m.thru)G.merch=G.merch.filter(b=>Math.hypot(b.x-w.x,b.y-w.y)>m.r+10);else if(blocked(w.x,w.y)){w.end=1;burst(w.x,w.y,14,m.col,420);sfx(m.look?'h_star':'blast',{x:w.x,y:w.y});continue}}
  else w.len=Math.min((w.t-m.c)*9000,ray(w.x,w.y,dx,dy,m.len));
  // a big wave only hurts while it is at full width, not while it thins out
  if(m.a&&w.t>m.c+m.a)continue;
  for(const q of G.ps){if(q===by||q.out||w.hit.has(q.id))continue;const X=q.x-w.x,Y=q.y-(q.slide?15:34)-w.y,al=X*dx+Y*dy,off=Math.abs(Y*dx-X*dy);
   if(m.v?Math.hypot(X,Y)>m.r+26:al<10||al>w.len+20||off>m.r+(q.slide?12:26))continue;w.hit.add(q.id);
   const miss=safe(q)||q.inv>0||(!m.big&&(q.slide||q.dive));pop(miss?'Dodged!':m.hit?m.hit:m.big?'Obliterated!':'Blasted!',q.x,q.y-90,miss?'#3fd07c':'#ffd42e',62);style(miss?q:by,miss?40:50);if(miss){perfect(q);continue}
   burst(q.x,q.y-40,18,m.col,480);if(q.id===me)G.shake=1;if(w.p&&q.local)q.meter=0;if((w.p||w.a==='stars')&&by.local){by.hype=Math.max(by.hype,1.5)}if(q.local)knock(q,q.vx*w.f>0?q.vx*.3:w.f*520,-400,m.s,0,w.a,by);if(m.v&&!m.thru&&!w.p){w.end=1;break}}}
 clashes();G.atk=G.atk.filter(w=>!w.end&&w.t<w.m.c+w.m.d)}
// burning floor behind a Fire Trail
function runFire(dt){for(const p of G.ps)if(p.fire>0&&!p.out&&(p.fd=(p.fd||0)-dt)<=0){p.fd=.055;const x=p.x-p.face*26,y=floorAt(x,p.y-8);if(y-p.y<220)G.fires.push({x,y,t:0,by:p.id,d:p.face,w:Math.random()*9})}
 G.fires=G.fires.filter(f=>(f.t+=dt)<2.6).slice(-90);for(const q of G.ps)if(q.local&&!q.out&&!q.dummy&&!(q.inv>0)&&!safe(q)&&G.fires.some(f=>f.by!==q.id&&Math.abs(f.x-q.x)<22&&q.y>f.y-34&&q.y<f.y+16)){pop('Hot feet!',q.x,q.y-90,'#ff8a3c',62);burst(q.x,q.y-10,12,'#ff8a1f',420);knock(q,q.vx*.45,-360,.3,0,'fire')}}
// ---------- how they look ----------
// Props sit on the head, in the same space as the face: eyes at (1.5,-5) and (15,-5).
const spikes=(c,h,col)=>ink(c,hard([[-14,4],[-22,-6],[-17,-14],[-28,-14-h*.45],[-15,-22-h*.2],[-20,-20-h],[-4,-26-h*.4],[4,-26-h*1.15],[10,-27-h*.4],[24,-22-h],[20,-22-h*.25],[31,-17-h*.5],[22,-16],[23,-7],[18,-17],[13,-9],[9,-19],[4,-10],[0,-19],[-6,-9],[-9,2]]),col),
 band=(c,y,w,col)=>ink(c,tube([[-15,y+1],[4,y-2],[21.5,y+1]],()=>w),col,2.6);
const WEAR={
 gum(c){ink(c,ball(3,-23,32,7.5),'#efc75c');ink(c,soft([[-15,-24],[-15,-24],[-13,-43],[3,-50],[18,-43],[21,-24],[21,-24],[3,-20]]),'#f6d775');if(HALO)return;c.save();c.clip(soft([[-15,-24],[-15,-24],[-13,-43],[3,-50],[18,-43],[21,-24],[21,-24],[3,-20]]));line(c,[[-18,-28],[3,-25],[24,-28]],8.5,'#d8322e');c.restore();for(const x of[-6,4,13])line(c,[[x,-46],[x-1,-34]],1.3,'#c99a34');line(c,[[-24,-23],[-14,-19]],1.3,'#c99a34');line(c,[[20,-19],[29,-22]],1.3,'#c99a34')},
 cero(c){ink(c,soft([[-13,-25],[4,-31],[20,-26],[22,-6],[19,9],[12,21],[0,21],[-9,11],[-14,-6]]),'#f7f4ec');if(HALO)return;for(const x of[1.5,15]){dot(c,x,-5,6.6,6,INK);dot(c,x+1.4,-4.6,2.3,2.3,'#ffd42e')}for(const[a,b,e]of[[-9,-24,-10],[-4,-27,-13],[1,-28,-14]])line(c,[[a,b],[a-1.5,e]],3.2,'#d3222f');line(c,[[-8,2],[-5,13]],3.2,'#d3222f');line(c,[[-1,11],[18,10]],2);line(c,[[1,15.6],[16,14.8]],2);for(const x of[2,6,10,14])line(c,[[x,10.6],[x,15.6]],1.6)},
 kame(c){spikes(c,32,'#ffdc4a');if(HALO)return;for(const q of[[[-8,-26],[-14,-42]],[[3,-27],[4,-48]],[[13,-27],[20,-40]]])line(c,q,2,'#d99a1c')},
 push(c){band(c,-19,9.5,'#2f3646');ink(c,hard([[-5,-25.5],[15,-26],[15.5,-16],[-5,-15]]),'#b9c2cf',2.4);if(HALO)return;line(c,[[-3,-20],[13.5,-21.5]],2.2,'#4a5262');for(const[x,r]of[[1.5,7.8],[15,7.1]]){dot(c,x,-5,r-1,r-1,'#b79ce8');c.lineWidth=1.2*LW;c.strokeStyle='#4a2f86';for(const q of[5.4,3.4]){c.beginPath();c.arc(x,-5,q,0,7);c.stroke()}dot(c,x,-5,1.3,1.3,INK)}for(const y of[1,4])dot(c,8.6,y,1.1,1.1,INK)},
 stop(c,A,th,t){band(c,-19,9.5,'#3fae4a');ink(c,soft([[4,-26],[9,-29],[12,-24],[4,-13],[-4,-24],[-1,-29]]),'#8fe04a',2.2);ink(c,ball(27,-36,13),'#fff',3);if(HALO)return;for(let i=0;i<12;i+=3){const a=i/12*TAU;line(c,[[27+Math.cos(a)*9,-36+Math.sin(a)*9],[27+Math.cos(a)*11,-36+Math.sin(a)*11]],1.6)}line(c,[[27,-36],[27+Math.sin(t*9)*8,-36-Math.cos(t*9)*8]],2.4);line(c,[[27,-36],[27+Math.sin(t*2)*5,-36-Math.cos(t*2)*5]],2.6,'#d3222f')},
 purple(c){spikes(c,15,'#f1f3fa');ink(c,soft([[-15,-14],[-15,-14],[4,-16],[22,-13],[22,-13],[21,4],[21,4],[4,4],[-14,4],[-14,4]]),'#17151b');line(c,[[-9,-9],[12,-11]],1.8,'#4b4658')},
 hado(c,A,th,t){strand(c,A,th,-14,-19,34,7,5,.5,t*3,'#e03a2e',4);strand(c,A,th,-14,-18,27,7,5,.1,t*3+2,'#b92a20',4);band(c,-19,8.5,'#e03a2e');ink(c,ball(-14.5,-18.4,4),'#e03a2e',2.4)},
 star(c,A,th,t){ink(c,soft([[-17,-17],[-17,-17],[-16,-38],[2,-46],[18,-38],[21,-18],[21,-18],[2,-21]]),'#e2312b');ink(c,soft([[7,-22],[7,-22],[27,-21],[34,-14],[20,-14],[8,-15]]),'#b8221e');ink(c,ball(8,-31,7.4),'#fff',2.4);star(c,8,-31,5.2,'#ffd42e',1.4)}};
const NOHAIR={hr:[0,0,0,0]};
// the pickup's picture is its prop on a plain dummy head
function moveIcon(c,a,t){const b=[];for(let i=0;i<20;i++){const q=i/20*TAU+t*.5,r=i%2?22:28;b.push([Math.cos(q)*r,Math.sin(q)*r])}ink(c,hard(b),MOVES[a].col,3.6);c.save();c.scale(.66,.66);c.translate(-3,a==='kame'?14:9);
 ink(c,soft([[-13,-8],[-11,-25],[4,-29],[18,-24],[20.6,-8],[18.6,8],[13,20],[4,23],[-7,17],[-12.5,5]]),'#e9c9ab');for(const[x,r]of[[1.5,7.8],[15,7.1]]){ink(c,ball(x,-5,r),'#fff',2.4);dot(c,x+1.6,-5,1.9,1.9,INK)}line(c,[[4,13],[10,14],[16,12]],2);WEAR[a](c,NOHAIR,0,t);c.restore()}
const orb=(x,y,r,col,t,core='#fff')=>{const b=[];for(let i=0;i<22;i++){const a=i/22*TAU+t*7,z=r*(i%2?1:1.22+Math.sin(t*31+i*2)*.12);b.push([x+Math.cos(a)*z,y+Math.sin(a)*z])}ink(g,hard(b),col,6);dot(g,x,y,r*.72,r*.72,shade(col,1.35));dot(g,x,y,r*.42,r*.42,core)};
function zap(x,y,r,n,t,col){g.strokeStyle=col;g.lineWidth=4;g.lineJoin='round';g.beginPath();for(let i=0;i<n;i++){const a=i/n*TAU+Math.floor(t*18)*1.7;let q=r*.6;g.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q);for(let j=1;j<4;j++){q=r*(.6+j*.24);const b=a+(j%2?.22:-.16);g.lineTo(x+Math.cos(b)*q,y+Math.sin(b)*q)}}g.stroke()}
function drawSnake(w,t){const p=w.p.length>1?w.p:[[w.x,w.y],[w.x-w.f*30,w.y]],k=Math.min(1,w.t*7,(w.m.c+w.m.d-w.t)*6),f=w.f,near=G.ps.some(q=>q!==w.by&&!q.out&&(q.x-w.x)*f>-20&&(q.x-w.x)*f<260&&Math.abs(q.y-w.y)<90)?1:0;w.j=(w.j||0)+(near-(w.j||0))*.25;
 const q=p.map(([x,y],i)=>[x+w.x-p[0][0],y+Math.sin(i*1.05-t*27)*(3+i*.45)+6]),n=q.length-1;ink(g,tube([...q].reverse(),z=>k*(z<.86?mix(4,20,Math.min(1,z*1.7)):14)),'#f3e08a',5);for(let i=2;i<n;i+=2){const[x,y]=q[i],[a,b]=q[i-1],d=Math.hypot(a-x,b-y)||1,u=-(b-y)/d*7*k,v=(a-x)/d*7*k;line(g,[[x-u,y-v],[(x+a)/2,(y+b)/2],[x+u,y+v]],5.4,'#d99a2b')}
 // the head rears up and the jaws open as it gets close to someone
 const[x,y0]=q[0],y=y0-w.j*16,L=sat(Math.sin(t*15)*1.4+.3)*(1-w.j);g.save();g.translate(x,y);g.scale(f*k,k);g.rotate(-w.j*.16);if(L>.05){line(g,[[16,2],[18+14*L,0]],4,'#d3242e');line(g,[[24+14*L,-5],[18+14*L,0],[24+14*L,5]],3,'#d3242e')}
 g.save();g.rotate(w.j*.62);ink(g,soft([[-10,0],[8,1],[21,1],[18,9],[-10,11]]),'#e6cf6d',5);g.restore();if(w.j>.15){dot(g,8,2,8,5*w.j,'#a3202c')}g.save();g.rotate(-w.j*.42);ink(g,soft([[-14,-12],[8,-15],[22,-5],[21,3],[-12,6]]),'#f3e08a',5);dot(g,6,-6,3.6,4.8,INK);dot(g,7,-7.6,1.2,1.5,'#fff');line(g,[[0,-13],[11,-10]],3);if(w.j>.15)line(g,[[16,2],[15,2+9*w.j]],3.4,'#fff');g.restore();g.restore()}
function drawMove(w,t){if(w.p)return drawSnake(w,t);const m=w.m,by=w.by,held=w.t<m.c;if(m.look==='star'){const k=over(w.t/m.c),n=w.a0*w.f,x=held?by.x+w.f*(26+10*k):w.x,y=held?by.y-46+Math.sin(w.a0)*46*k:w.y,dx=w.f*Math.cos(w.ang),dy=Math.sin(w.ang),r=m.r*1.25*(held?k:1+.1*Math.sin(t*26));if(!held){const l=Math.min(150,(w.t-m.c)*1500);dart(x,y,x-dx*l,y-dy*l,15,INK);dart(x,y,x-dx*l*.93,y-dy*l*.93,10,'#ff9a2e');dart(x,y,x-dx*l*.62,y-dy*l*.62,6,'#fff3b0');if(!calm&&Math.random()<.35)G.fx.push({x:x-dx*20,y:y-dy*20,vx:0,vy:-30,gr:140,r:5,t:0,d:.34,col:Math.random()<.5?'#fff':'#ffd42e',kind:'dot'})}g.save();g.translate(x,y);g.rotate(n+t*(held?22:13)*w.f);star(g,0,0,r,m.col,5);star(g,0,0,r*.5,'#fff7c8',.01);g.restore();return}const go=w.t-m.c,o=34+m.r*.7,x=held?by.x-w.f*4:m.v?w.x:by.x+w.f*Math.cos(w.ang)*o,y=held?by.y-34:m.v?w.y:by.y-50+Math.sin(w.ang)*o;if(w.q&&!w.q.out&&(held||m.v&&!w.hit.size&&(w.q.x-w.x)*w.f>0))ring(w.q.x,w.q.y,held?w.t/m.c:1,t,m.col,w.t>m.c-m.k);
 if(held){const k=w.t/m.c,a=w.ang,L=m.len||m.v*m.d;g.save();g.globalAlpha=.25+.35*k;g.strokeStyle=m.col;g.lineWidth=5;g.setLineDash([30,24]);g.lineDashOffset=-t*400;g.beginPath();g.moveTo(by.x+w.f*50,by.y-44);g.lineTo(by.x+w.f*Math.cos(a)*L*.7,by.y-44+Math.sin(a)*L*.7);g.stroke();g.restore();
  orb(x,y,m.r*(.18+.3*k)+6,m.col,t,m.core);if(!calm&&G.fx.length<150){const q=Math.random()*TAU,r=90+m.r;G.fx.push({x:x+Math.cos(q)*r,y:y+Math.sin(q)*r,vx:-Math.cos(q)*r*3.6+by.vx,vy:-Math.sin(q)*r*3.6,r:7,t:0,d:.24,col:m.col,kind:'mist',gr:0})}return}
 if(m.v){if(m.thru){const k=Math.min(1,go*6,(m.d-go)*5);g.save();g.globalAlpha=.3;g.fillStyle=m.col;g.beginPath();g.arc(x,y,m.r*1.45*k,0,7);g.fill();g.restore();orb(x,y,m.r*k,m.col,t,'#f3d9ff');zap(x,y,m.r*k*1.25,7,t,'#fff')}
  else{const dx=Math.cos(w.ang)*w.f,dy=Math.sin(w.ang),q=[];for(let i=0;i<=8;i++){const z=i/8,s=(i%2?1:.55)*m.r*(1-z);q.push([x-dx*z*150-dy*s,y-dy*z*150+dx*s])}for(let i=8;i>=0;i--){const z=i/8,s=(i%2?.55:1)*m.r*(1-z);q.push([x-dx*z*150+dy*s,y-dy*z*150-dx*s])}ink(g,hard(q),shade(m.col,.85),6);orb(x,y,m.r*.92,m.col,t)}return}
 const th=Math.min(1,go*14,(m.d-go)*(m.a?1/(m.d-m.a):9)),L=Math.max(20,w.len),n=Math.min(40,Math.ceil(L/46)),edge=(r,s)=>{const q=[];for(let i=0;i<=n;i++)q.push([i/n*L,-r*(1+Math.sin(i*1.9-t*55)*.13)-s]);for(let i=n;i>=0;i--)q.push([i/n*L,r*(1+Math.sin(i*2.3-t*49)*.13)+s]);return hard(q)};
 if(L>40){g.save();g.translate(x,y);g.rotate(Math.atan2(Math.sin(w.ang),Math.cos(w.ang)*w.f));for(const[r,s,q]of[[m.r*th,7,INK],[m.r*th,0,m.col],[m.r*.64*th,0,shade(m.col,1.45)],[m.r*.32*th,0,m.core]]){g.fillStyle=q;g.fill(edge(r,s))}
 if(w.len<m.len-30){const b=[];for(let i=0;i<18;i++){const a=i/18*TAU+t*9,z=m.r*th*(i%2?1.1:2.1);b.push([L+Math.cos(a)*z,Math.sin(a)*z])}ink(g,hard(b),m.col,6);dot(g,L,0,m.r*.9*th,m.r*.9*th,'#fff')}g.restore()}orb(x,y,m.r*(m.big?.95:1.2)*th,m.col,t,m.core);if(m.big)zap(x,y,m.r*1.7*th,6,t,'#fff')}
// the arm that stretches: skin all the way, sleeve at the shoulder, fist at the end
function stretchArm(p,x0,y0,x,y,am,t,shut){const k=CH[p.ch],d=Math.hypot(x-x0,y-y0)||1,nx=-(y-y0)/d,ny=(x-x0)/d,q=[];for(let i=0;i<=16;i++){const z=i/16,o=Math.sin(z*9-t*34)*am*Math.sin(z*Math.PI);q.push([mix(x0,x,z)+nx*o,mix(y0,y,z)+ny*o])}ink(g,tube(q,z=>15-z*3),k.skin,4.4);ink(g,tube(q.slice(0,2),()=>19),k.sl,4);
 g.save();g.translate(x,y);g.rotate(Math.atan2(y-y0,x-x0));ink(g,soft([[-12,-13],[4,-17],[17,-11],[18,9],[6,16],[-12,12]]),k.skin,4.4);for(const v of[-6,0,6])line(g,shut?[[5,v],[16,v]]:[[8,v],[17,v]],2.4);g.restore()}
// ---------- cards, wind, danger ----------
function drawCuts(t,dt){G.cuts.forEach((c,i)=>{const m=MOVES[c.a],w=330,h=92,y=100+i*102,k=calm?1:ease(sat(c.t/.16))*(1-ease(sat((c.t-1.45)/.2))),x=-w-30+(w+30)*k;g.save();g.translate(x,y);const q=hard([[-20,0],[w,0],[w-34,h],[-20,h]]);ink(g,q,'#1d2430',7);g.save();g.clip(q);g.fillStyle=m.col;g.fillRect(-20,0,w,h);g.fillStyle='#ffffff55';for(let j=0;j<9;j++){const s=(j*137+t*900*(1+j%3*.3))%(w+160);g.fillRect(w-s,6+j*10,90+j%4*30,3.4)}
  const p=c.p||={...demo(c.by.ch),wear:c.a,wearT:9};p.wearT=9;animate(p,dt,t);p.A.mood='go';const H=p.A.hd||[4,-96];c.hx??=H[0];c.hy??=H[1];const z=1.3;g.translate(66-c.hx*z,(c.a==='kame'||c.a==='gum'||c.a==='star'?60:52)-c.hy*z);g.scale(z,z);HC='#fff';drawRacer(g,p,t,5);g.restore();
  g.font='400 34px '+TAG;const s=Math.min(1,168/g.measureText(m.n).width);g.textAlign='left';g.lineJoin='round';g.lineWidth=9;g.strokeStyle=INK;g.save();g.translate(122,46);g.scale(s,s);g.strokeText(m.n,0,0);g.fillStyle='#fff';g.fillText(m.n,0,0);g.restore();g.font='600 19px '+BODY;const fw=g.measureText(m.from).width+18;g.fillStyle=INK;g.beginPath();g.roundRect(120,55,fw,26,6);g.fill();g.fillStyle='#fff';g.fillText(m.from,129,75);g.restore()})}
const WIND=[];
// streaks rush past as you speed up; at max speed they close in from every edge
function wind(m,dt,t){const v=m&&!m.out?Math.abs(m.vx):0,k=calm?0:sat((v-760)/(MAXV-760)),d=m?Math.sign(m.vx)||1:1;
 if(k&&WIND.length<44&&Math.random()<k*dt*75){const y=Math.random()*VH;if(Math.abs(y-(m.y-40-G.cy+VH/2))>120)WIND.push({x:d>0?VW+60:-60,y,l:200+Math.random()*460,s:-d*(3000+Math.random()*2600),w:2+Math.random()*5})}
 if(WIND.length){g.fillStyle='#fff';g.globalAlpha=.2+.3*k;g.beginPath();for(const q of WIND){q.x+=q.s*dt;const e=q.x-Math.sign(q.s)*q.l;g.moveTo(q.x,q.y);g.lineTo(mix(q.x,e,.3),q.y-q.w);g.lineTo(e,q.y);g.lineTo(mix(q.x,e,.3),q.y+q.w)}g.fill();for(let i=WIND.length;i--;)if(WIND[i].x<-700||WIND[i].x>VW+700)WIND.splice(i,1)}
 G.maxed=(G.maxed||0)+((k>=.97?1:0)-(G.maxed||0))*Math.min(1,dt*8);if(G.maxed>.05){const f=Math.floor(t*14);g.globalAlpha=.55*G.maxed;g.fillStyle='#fff';g.beginPath();for(let i=0;i<34;i++){const r=(i*7919+f*4751)%997/997,u=(i+r)/34*TAU,X=Math.cos(u),Y=Math.sin(u),s=1/Math.max(Math.abs(X),Math.abs(Y)),n=1-(.09+r*.13);const x=VW/2*(1+X*s*1.02),y=VH/2*(1+Y*s*1.02);g.moveTo(x-Y*13,y+X*13);g.lineTo(VW/2*(1+X*s*n),VH/2*(1+Y*s*n));g.lineTo(x+Y*13,y-X*13)}g.fill()}g.globalAlpha=1}
// inside a smoke screen you only see a small circle around yourself
function fog(m,dt,t){const on=m&&!m.out&&G.zones.some(z=>z.smoke&&z.by!==m.id&&Math.hypot(z.x-m.x,z.y-60-m.y)<330)?1:0;G.fog+=(on-G.fog)*Math.min(1,dt*(on?9:1.6));if(G.fog<.03)return;const x=m.x-G.cx+VW/2,y=m.y-40-G.cy+VH/2,q=g.createRadialGradient(x,y,110,x,y,520);q.addColorStop(0,'#8d949f00');q.addColorStop(.45,'#8d949fd0');q.addColorStop(1,'#8d949f');g.globalAlpha=G.fog*.96;g.fillStyle=q;g.fillRect(0,0,VW,VH);g.globalAlpha=G.fog*.5;for(let i=0;i<14;i++){g.fillStyle=i%2?'#a9b0ba':'#737b87';g.beginPath();g.arc((i*367+t*60*(1+i%3))%(VW+400)-200,(i*211+Math.sin(t+i)*40)%VH,120+i%4*40,0,7);if(Math.hypot((i*367+t*60*(1+i%3))%(VW+400)-200-x,(i*211+Math.sin(t+i)*40)%VH-y)>430)g.fill()}g.globalAlpha=1}
// what other special moves put on or around a racer, behind them or in front
const over=x=>{x=sat(x)-1;return 1+2.7*x*x*x+1.7*x*x}; // eases in, a little past full size, and settles
const dart=(x,y,X,Y,w,c)=>{const d=Math.hypot(X-x,Y-y)||1,u=-(Y-y)/d*w,v=(X-x)/d*w;g.fillStyle=c;g.beginPath();g.moveTo(x+u,y+v);g.lineTo(X,Y);g.lineTo(x-u,y-v);g.fill()};
const rim=(q,w,c)=>{for(const[l,s]of[[w+7,INK],[w,c]]){g.lineWidth=l;g.strokeStyle=s;g.stroke(q)}};
function flame(x,y,h,t,w=0,ln=0){if(h<2)return;const s=Math.sin(t*15+w),u=Math.sin(t*23+w*2.3),L=ln*h,q=k=>soft([[x-h*.42*k,y+2],[x-h*.47*k+u*h*.03,y-h*.34*k],[x-h*.18*k+s*h*.1+L*.5,y-h*.72*k],[x+s*h*.2*k+L,y-h*(1.2+u*.1)*k],[x+h*.17*k+s*h*.06+L*.5,y-h*.62*k],[x+h*.36*k+L*.4,y-h*(.62-u*.12)*k],[x+h*.46*k,y-h*.3*k],[x+h*.38*k,y+2]]);ink(g,q(1),'#ff5a1f',4);g.fillStyle='#ff9a2e';g.fill(q(.74));g.fillStyle='#ffe27a';g.fill(q(.42))}
function aura(p,t,front){const X=p.x,Y=p.y,f=p.face<0?-1:1,A=p.A,z=n=>A.z[n]?.[0]||0,tag=A.tag||0,I=Y-208+tag;
 if(!front){
  // a starburst that beats like a speaker, and shivers when it is about to run out
  const hy=z('hype')*(p.hype>0&&p.hype<.8?.84+.16*Math.sin(t*36):1);if(hy>.02){const b=Math.abs(Math.sin(t*6.5)),q=(m,R)=>{const o=[];for(let i=0;i<20;i++){const a=i/20*TAU+t*.9,r=(i%2?42+b*5:64+b*12+Math.sin(t*19+i*2.1)*5)*hy*m;o.push([X+Math.cos(a)*r*.88,Y-46+Math.sin(a)*r*1.12])}return hard(o)};g.globalAlpha=.9;ink(g,q(1),SLIME,5);g.fillStyle='#d9ffb5';g.fill(q(.72));g.globalAlpha=1;if(!calm&&Math.random()<HD*.3)G.fx.push({x:X+(Math.random()-.5)*90,y:Y-20-Math.random()*50,vx:0,vy:-210,gr:-80,r:7,t:0,d:.5,col:Math.random()<.5?SLIME:'#fff',kind:'dot'})}
  {const h=sat(z('halo'));if(h>.02){const r=(118+(calm?0:Math.sin(t*4)*8))*h,q=g.createRadialGradient(X,Y-46,20,X,Y-46,r);q.addColorStop(0,'#ffe27ad0');q.addColorStop(.55,'#ffe27a66');q.addColorStop(1,'#ffe27a00');g.fillStyle=q;g.beginPath();g.arc(X,Y-46,r,0,7);g.fill()}}
  if(p.under>0&&p.slide&&!calm){for(let i=0;i<3;i++){const l=90+((i*61+t*700)%90);dart(X-f*(14+i*6),Y-6-i*13,X-f*(l+40),Y-4-i*13,4.5-i,i?'#ffffffb0':LOWC)}if(Math.random()<HD*.8)burst(X-f*20,Y-4,1,LOWC,460)}
  // Zero to Max: the air rips open behind the kick-off
  if(A.sp===8&&A.spT<.45){const u=A.spT/.45,k=Math.sin(Math.PI*Math.min(1,u*1.05)**.6),l=230*k;for(const[o,w,c]of[[-34,8,'#fff'],[-12,13,CH[p.ch].tag],[10,13,CH[p.ch].tag],[32,8,'#fff']])dart(X-f*18,Y-44+o*.7,X-f*(30+l*(1-Math.abs(o)/90)),Y-44+o*(1.3+u),w*(1-u*.6),c)}
  return}
 const kt=z('kart');if(kt>.02){A.kOn=1;const w=Math.sin(t*43)*.9,b=Math.max(-7,Math.min(9,A.sq*-34))+w,hy=A.P[1]*SCALE,sp=X*f/12,v=sat(Math.abs(p.vx)/MAXV);g.save();g.translate(X,Y);g.scale(f,1);g.rotate(A.tilt);g.translate(0,hy);g.rotate(A.rot);g.translate(0,-hy);g.scale(kt,kt);
  // exhaust, flag, body on its springs, wheels that turn with the road
  if(v>.3){const l=(26+34*Math.random())*v;dart(-54,-16+b,-60-l,-17+b,9,'#ff5a1f');dart(-54,-16+b,-60-l*.6,-17+b,5,'#ffe27a')}
  const fx=-Math.max(-.6,Math.min(1.2,A.hr[1]))*17,fl=Math.sin(t*17)*4;line(g,[[-49,-44+b],[-50+fx*.4,-66+b],[-50+fx,-88+b]],4.4);ink(g,soft([[-50+fx,-89+b],[-66+fx,-86+b+fl],[-80+fx,-82+b-fl],[-66+fx,-76+b+fl],[-50+fx,-76+b]]),'#ffd42e',3.4);
  ink(g,hard([[-56,-46+b],[-44,-46+b],[-41,-28+b],[-52,-28+b]]),'#d3242e',4);line(g,[[17,-22+b],[24,-37+b]],4);line(g,[[18,-41+b],[30,-34+b]],5.6);
  ink(g,soft([[-52,-10+b],[-54,-26+b],[-38,-32+b],[-30,-19+b],[14,-19+b],[24,-29+b],[50,-20+b],[56,-8+b],[40,-5+b],[-44,-5+b]]),'#2b63cf',5);line(g,[[-22,-12+b],[30,-12+b]],5,'#fff');line(g,[[38,-22+b],[48,-18+b]],4,'#d3242e');
  for(const x of[-34,34]){ink(g,ball(x,-10,12.5),'#17151b',4);dot(g,x,-10,6,6,'#cfd3dc');for(let i=0;i<3;i++){const a=sp+i*TAU/3;line(g,[[x,-10],[x+Math.cos(a)*6,-10+Math.sin(a)*6]],2.4,'#5b6070')}}g.restore();if(!calm&&p.ground&&Math.random()<HD*.4)puff2(X-f*52,Y-4,1,-f*220)}
 else if(A.kOn){A.kOn=0;A.sv+=5;puff2(X,Y-10,9);burst(X,Y-20,8,'#2b63cf',420)}
 // the halo drops in from above, bobs and tips with the racer, and light runs around them
 const h=z('halo');if(h>.02){const y=Y-114+tag-(1-Math.min(1,h))*110+Math.sin(t*3.4)*3,q=new Path2D;q.ellipse(0,0,26*Math.max(.3,h),8.4*Math.max(.3,h),0,0,TAU);g.save();g.globalAlpha=sat(h*2);g.translate(X-A.hr[0]*6*f,y);g.rotate(-A.hr[1]*.16*f+Math.sin(t*2.2)*.06);rim(q,6.4,'#ffe27a');g.lineWidth=2.4;g.strokeStyle='#fffbe0';g.beginPath();g.ellipse(0,-1,25*h,7.4*h,0,t*3%TAU,t*3%TAU+1.3);g.stroke();g.restore();g.lineCap='round';g.strokeStyle='#ffe27a';for(let i=0;i<3;i++){const a=t*2.6+i*TAU/3;g.globalAlpha=(.5+.25*Math.sin(t*5+i))*sat(h);g.lineWidth=4;g.beginPath();g.ellipse(X,Y-46,50*h,66*h,0,a,a+1.15);g.stroke()}g.globalAlpha=1}
 // a fast fall leaves streaks straight up
 if(p.drop&&p.vy>900){const l=sat((p.vy-900)/1000)*150;for(const o of[-22,0,22])dart(X+o,Y-(o?70:92),X+o-p.vx*.03,Y-90-l*(o?.75:1),o?5:8,o?'#ffffffc0':CH[p.ch].tag)}
 if(p.pnc>0&&!p.ground)for(const o of[-16,0,16]){const l=78+Math.sin(t*37+o)*18;dart(X-f*26,Y-46+o,X-f*(26+l),Y-46+o-p.vy*.06,5,o?'#ffffffc8':CH[p.ch].tag)}
 // a spark jumps off the raised finger until the bolt comes down
 if(A.sp===10&&A.spT<.6&&A.hand){const x=X+A.hand[0]*SCALE,y=Y+A.hand[1]*SCALE,s=Math.floor(t*22);for(const[l,c]of[[8,INK],[4,'#ffd42e']])for(let j=0;j<2;j++){const r=n=>(s*31+n*17+j*53)%23/23-.5;line(g,[[x,y-6],[x+r(1)*26,y-20],[x+r(2)*34,y-31-j*8]],l,c)}}
 // Third Eye victims: an eye opens over them and looks from side to side
 const e=z('flip');if(e>.02){const o=Math.min(1.12,e)*wink(t,.8);g.save();g.translate(X,I);g.globalAlpha=sat(e*2);for(const d of[-1,1]){const s=36+Math.sin(t*9)*4;ink(g,hard([[d*(s+13),0],[d*s,-9],[d*s,9]]),'#a06be0',3.4)}g.scale(1,Math.max(.1,o));ink(g,soft([[-28,0],[-10,-19],[10,-19],[28,0],[10,18],[-10,18]]),'#fff',4);const x=Math.sin(t*5.5)*8;dot(g,x,0,10,10,'#7a3fd0');dot(g,x,0,4.6,4.6,INK);dot(g,x-3,-4,2.4,2.4,'#fff');g.restore()}
 // Slow Motion victims: a clock whose hand ticks as if through glue
 const c=z('slo');if(c>.02){const u=t*1.4,a=(Math.floor(u)+ease(sat(u%1*2.4)))*TAU/8;g.save();g.translate(X,I);g.scale(c,c);g.rotate(Math.sin(t*2)*.12);ink(g,ball(0,0,18),'#dff4ff',4.4);for(let i=0;i<4;i++){const q=i*TAU/4;line(g,[[Math.cos(q)*12,Math.sin(q)*12],[Math.cos(q)*14,Math.sin(q)*14]],2.6)}line(g,[[0,0],[Math.sin(a)*12,-Math.cos(a)*12]],3.6);line(g,[[0,0],[Math.sin(a/8)*8,-Math.cos(a/8)*8]],3.6,'#3a78c0');g.restore()}
 // Wild Card: a fan of cards shuffles, and one flips over to show the move
 if(p.ch===21&&A.spT<1.25&&A.sp>=0){const u=A.spT,k=over(u/.16)*(1-ease(sat((u-1.05)/.2))),s=ease(sat((u-.14)/.16)),fl=Math.cos(Math.PI*ease(sat((u-.22)/.2)));g.save();g.translate(X,I-24);g.scale(k,k);for(let i=0;i<4;i++){const a=(i-1.5)*.42*(1-s)*over(u/.2);g.save();g.rotate(a+Math.sin(t*30+i)*.05*(1-s));rect(g,-17,-34,34,48,i%2?'#3d4273':'#25c9c9',5,4);g.restore()}g.scale(Math.max(.08,Math.abs(fl)),1);rect(g,-25,-38,50,66,fl<0?'#fff':'#ff5f95',7,5);if(fl<0)specialIcon(g,A.sp,0,-5,.74,t);else txt('?',0,9,42,'#fff','center',TAG);g.restore()}}
// brackets close in on the target, a cloud rumbles, then the strike comes down and flickers out
function bolt(f,t){const q=f.q,k=1-sat(f.t/f.d),u=.06-f.t,x=u>0?f.X??=q.x:q.x,y=u>0?f.Y??=q.y:q.y,S=over(k*3.4)*(1-ease(sat((u-.14)/.18))),R=sat((k-.5)/.4)*5,cx=x+Math.sin(t*61)*R,cy=y-268+Math.sin(t*47)*R*.6,lit=u>0?u<.1:R>1&&Math.sin(t*64)>.7;
 if(u<=0)ring(x,y,k,t,'#ffd42e',k>.7);
 else if(u<.32){if(!f.sc){f.sc=1;G.fx.push({x,y,vx:0,vy:0,gr:0,r:0,t:0,d:.8,kind:'crack'},{x,y,vx:0,vy:0,gr:0,r:150,t:0,d:.42,kind:'ring',col:'#ffd42e'});if(!calm)burst(x,y-8,12,'#ffd42e',620)}
  const s=Math.floor(u*34),J=i=>((i*7919+s*4751)%997/997-.5),W=mix(34,0,ease(sat((u-.1)/.2))),n=7,grow=sat(u/.05),P=[];for(let i=0;i<=n;i++)P.push([mix(cx,x,i/n)+(i%n?J(i+1)*84:0),mix(cy+20,y-4,i/n)]);const end=Math.max(2,Math.ceil((n+1)*grow)),A=P.slice(0,end),B=[2,4].filter(i=>i<end).map((i,j)=>[P[i],[P[i][0]+(j?-1:1)*(48+J(i)*30),P[i][1]+34],[P[i][0]+(j?-1:1)*(78+J(i+3)*50),P[i][1]+86]]);
  g.globalAlpha=sat(1-u/.16)*.7;dot(g,x,y-16,50+u*900,34+u*520,'#fff3b0');g.globalAlpha=1;if(W>1)for(const[m,c]of[[1,INK],[.66,'#ffd42e'],[.28,'#fff']]){line(g,A,W*m,c);for(const b of B)line(g,b,W*m*.5,c)}}
 if(S>.03)cloud(g,cx,cy,1.35*S,lit?'#fff3b0':u>0?'#4a5068':'#6b7288',lit?'#fff':'#a9b1c6')}
// smoke bursts out from the ground, keeps rolling, and thins as it lifts off
function smoke(z,t){const u=5-z.t,e=1-sat(z.t/1.1),A=(z.by===me?.5:mix(.93,.08,sat(G.fog*1.3)))*(1-e*e);for(let i=0;i<14;i++){const v=u-i*.022;if(v<=0)continue;const a=i*2.4+t*.05*(i%2?1:-1),b=over(v/.55),r=(i?190:0)*(i%3?1:.6)*b*(1+e*.2),x=z.x+Math.cos(a)*r*1.35+Math.sin(t*.9+i)*14,y=mix(z.y-10,z.y-110+Math.sin(a)*r*.62+Math.cos(t*.7+i)*10,sat(v*4))-e*90,R=(104+i%4*16)*Math.max(0,b)*(1+Math.sin(t*1.3+i*1.7)*.05)*(1+e*.25);g.globalAlpha=A;g.fillStyle=i%2?'#9aa1ac':'#858d99';g.beginPath();g.arc(x,y,R,0,7);g.fill();g.globalAlpha=A*.6;g.fillStyle='#b9c0c9';g.beginPath();g.arc(x-R*.22,y-R*.26,R*.55,0,7);g.fill()}g.globalAlpha=1}
// how close to the edge a racer is: 1 means out
const far=(p,z)=>[Math.abs(p.x-G.cx)/(VW/2*z+40),Math.abs(p.y-30-G.cy)/(VH/2*z+100)],edge=(p,z)=>Math.max(...far(p,z));
function danger(m,T,t,dt){const z=zoneAt(T),on=!lone()&&m&&!m.out&&T>0&&G.phase==='run'?sat((edge(m,z)-.6)/.36):0;G.dg=(G.dg||0)+(on-(G.dg||0))*Math.min(1,dt*10);if(G.dg<.03)return;
 if(on&&(G.dgB=(G.dgB||0)-dt)<0){G.dgB=.55-.42*on;sfx('danger',undefined,.4+.6*on)}
 const X=(m.x-G.cx)/(VW/2*z+40),Y=(m.y-30-G.cy)/(VH/2*z+100),side=Math.abs(X)>Math.abs(Y),s=Math.sign(side?X:Y),w=VW/2*z,h=VH/2*z,x0=VW/2-w,y0=VH/2-h,k=G.dg*(calm?1:.72+.28*Math.sin(t*(9+on*14))),D=side?w*.55:h*.6;
 const a=side?(s>0?x0+2*w:x0):(s>0?y0+2*h:y0),q=side?g.createLinearGradient(a,0,a-s*D,0):g.createLinearGradient(0,a,0,a-s*D);q.addColorStop(0,'#ff1f2d');q.addColorStop(1,'#ff1f2d00');g.globalAlpha=.6*k;g.fillStyle=q;g.fillRect(x0,y0,2*w,2*h);g.globalAlpha=G.dg;
 // chevrons point the way back
 const sx=num(m.x-G.cx+VW/2,x0+110,x0+2*w-110),sy=num(m.y-40-G.cy+VH/2,y0+150,y0+2*h-150),o=calm?0:(t*90)%40;g.save();g.translate(side?a-s*(150-o*.6)*Math.min(1,HS):sx,side?sy-(sy<VH/2?-170:170):a-s*(190-o*.6));g.rotate(side?(s>0?Math.PI:0):(s>0?-Math.PI/2:Math.PI/2));g.scale(1.5,1.5);for(const i of[0,1,2]){const e=[[i*34-34,-30],[i*34,0],[i*34-34,30]];line(g,e,20);line(g,e,11,'#ffd42e')}g.restore();
 const im=piece('Danger!',120,'#ff4b3e','#c71826',0,'#fff');put(g,im,VW/2,y0+h*.8,(calm?1:1+Math.sin(t*16)*.05*on)*Math.min(1,VW/2560*1.3)*(.4+.6*z),-.03,sat((G.dg-.25)*3));g.globalAlpha=1}
