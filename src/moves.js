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
 const z=PART[e.at],full=e.c===1;
 G.atk=[...G.atk,{a:e.a,m,by,full,q:z?.mat?{x:z.x+z.w/2,y:num(y-42,z.y+10,z.y+z.h-10)+34,vx:0,vy:0}:q,f:e.f<0?-1:1,t:0,x,y,ang:0,len:0,hit:new Set}].slice(-8);sfx('c_'+e.a,by);
 if(q&&q.id===me){banner(m.n+' from '+by.name,m.c+.5);sfx('warn')}}
// kicks and punches that take you along: they fly the way you hold, or at the cracked spot, or at the floor under the closest racer in front of you, so jumping still gets them away
function flyOff(w,by,m){const c=by.bot?0:by.inp||(by.id===me?inp:0),y=c?(c.down?1:0)-(c.up?1:0):0,q=G.ps.filter(q=>q!==by&&!ally(by,q)&&!q.out&&!gone(q)&&(q.x-by.x)*w.f>0&&Math.abs(q.x-by.x)<1500&&Math.abs(q.y-by.y)<500).sort((a,b)=>Math.abs(a.x-by.x)-Math.abs(b.x-by.x))[0],fl=q&&floorAt(q.x,q.y-8);
 by.rush=m.d;by.zoom=m.d+.7;G.fx.push({x:by.x,y:by.y-40,vx:0,vy:0,gr:0,r:m.big?260:170,t:0,d:.45,kind:'wave',col:m.big?'#fff':m.col});if(m.big&&by.ground)G.fx.push({x:by.x,y:by.y,vx:0,vy:0,gr:0,r:60,t:0,d:.9,kind:'crack'});burst(by.x,by.y-10,14,m.col,520);
 if(!by.local)return;w.ang=y?y*.7:w.q?num(w.ang,-.6,.6):q?num(Math.atan2((fl-q.y<260?fl:q.y)-by.y,Math.abs(q.x-by.x)),-.3,.3):0;by.rd=[w.f*Math.cos(w.ang)*m.rush,Math.sin(w.ang)*m.rush];by.face=w.f;by.mo=1;by.rope=by.hk=null}
function runMoves(dt){for(const p of G.ps)p.cast=0;if(G.stop&&(G.stop.t+=dt)>1.2)G.stop=null;for(const c of G.cuts)c.t+=dt;G.cuts=G.cuts.filter(c=>c.t<1.7);
 for(const w of G.atk){const m=w.m,by=w.by,was=w.t;w.t+=was<m.c?dt/SPD:dt;
  // until it is let go it moves with the racer, and hitting that racer stops it
  if(!m.v||was<m.c){if(by.out||by.stun>0||by.tu>0){w.end=1;continue}w.x=by.x+w.f*26;w.y=by.y-42;by.castK=w.a;by.cast=w.t<m.c?1:2;by.castF=w.f;
   // the aim follows its target while it charges, then holds still so there is a moment to get away
   if(w.q&&was<m.c){const X=w.q.x-by.x,T=(m.c-was)*SPD,d=(w.q.vx-by.vx)*T;if(Math.abs(X)>40)w.f=X<0?-1:1;w.x=by.x+w.f*26;if(was<=m.c-m.k)w.ang=angTo(w,w.q,d+(m.v?lead(w,w.q,m.v,X+d):(w.q.vx-by.vx)*Math.abs(X)/9000))}by.castA=w.ang}
  if(w.t<m.c)continue;
  if(was<m.c){w.ang=w.a0===undefined?w.ang:(w.q?w.ang:0)+w.a0;sfx('r_'+w.a,by);if(Math.abs(w.x-G.cx)<VW/2)G.shake=Math.max(G.shake,m.big?.8:.35);
   // fired backwards, the kick throws you forward
   if(m.rush)flyOff(w,by,m);else if(by.local&&by.vx*w.f<0){by.vx=num(by.vx-w.f*(m.big?420:240),-HARD,HARD);trick(by,'Recoil boost')}}
  if(m.h&&w.q&&!w.q.out&&(w.q.x-w.x)*w.f>0)w.ang=toward(w.ang,angTo(w,w.q,lead(w,w.q,m.v)),m.h*dt);
  if(m.rush){if(by.local?!(by.rush>0):w.t>m.c+m.d){w.end=1;continue}if(!by.local&&Math.abs(by.vx)>300)w.ang=num(Math.atan2(by.vy,Math.abs(by.vx)),-1,1)}
  // the rocket turns toward its target, and picks another way when a wall is right in front of it
  if(m.turn){const go=w.q&&!w.q.out&&!gone(w.q)?Math.atan2(w.q.y-34-w.y,(w.q.x-w.x)*w.f):w.ang,open=a=>!blocked(w.x+w.f*Math.cos(a)*90,w.y+Math.sin(a)*90),to=[0,.7,-.7,1.4,-1.4].map(o=>go+o).find(open)??go,d=Math.atan2(Math.sin(to-w.ang),Math.cos(to-w.ang));w.ang+=num(d,-m.turn*dt,m.turn*dt)*(open(w.ang)?1:3)}
  const dx=w.f*Math.cos(w.ang),dy=Math.sin(w.ang);
  if(m.rush){w.x=by.x+dx*m.reach;w.y=by.y-40+dy*m.reach;if(w.full)for(const s of[0,-1])cracks(w.x+dx*s*m.reach,w.y+dy*s*m.reach,m.r+30,by);G.merch=G.merch.filter(b=>{const hit=Math.hypot(b.x-w.x,b.y-w.y)<m.r+34;if(hit){burst(b.x,b.y-16,10,'#e0a45c',420);sfx('crate',b)}return!hit})}
  else if(w.p){w.x+=w.f*m.v*dt;w.y=toward(w.y,floorAt(w.x,w.y-46)-18,2600*dt);w.p.unshift([w.x,w.y]);w.p.length=Math.min(w.p.length,16);if(blocked(w.x+w.f*16,w.y-14)){w.end=1;burst(w.x,w.y,10,m.col,360);sfx('crate',{x:w.x,y:w.y});continue}}
  else if(m.v){w.x+=dx*m.v*dt;w.y+=dy*m.v*dt;if(w.full)cracks(w.x,w.y,m.r+30,by);if(m.thru)G.merch=G.merch.filter(b=>Math.hypot(b.x-w.x,b.y-w.y)>m.r+10);else if(blocked(w.x,w.y)){w.end=1;if(m.turn)boom(w);burst(w.x,w.y,14,m.col,420);sfx(m.turn?'h_big':m.look?'h_star':'blast',{x:w.x,y:w.y});continue}}
  else{w.len=Math.min((w.t-m.c)*9000,ray(w.x,w.y,dx,dy,m.len));if(w.full&&by.local&&!(m.a&&w.t>m.c+m.a))for(let d=0;d<=w.len+30;d+=40)cracks(w.x+dx*d,w.y+dy*d,m.r+24,by)}
  // a big wave only hurts while it is at full width, not while it thins out
  if(m.a&&w.t>m.c+m.a)continue;
  for(const q of G.ps){if(q===by||q.out||ally(by,q)||w.hit.has(q.id))continue;const X=q.x-w.x,Y=q.y-(q.slide?15:34)-w.y,al=X*dx+Y*dy,off=Math.abs(Y*dx-X*dy);
   if(m.rush?Math.hypot(al-num(al,-m.reach*.6,0),off)>m.r+26:m.v?Math.hypot(X,Y)>m.r+26:al<10||al>w.len+20||off>m.r+(q.slide?12:26))continue;w.hit.add(q.id);
   const s=m.s*(w.full?1.5:1),miss=safe(q)||q.inv>0||(!m.big&&(q.slide||q.dive));pop(miss?'Dodged!':m.hit?m.hit:m.big?'Obliterated!':'Blasted!',q.x,q.y-90,miss?'#3fd07c':'#ffd42e',62);style(miss?q:by,miss?40:50);if(miss){perfect(q);continue}
   burst(q.x,q.y-40,18,m.col,480);if(q.id===me)G.shake=1;if(w.p&&q.local)q.meter=0;if((w.p||w.a==='stars')&&by.local){by.hype=Math.max(by.hype,1.5)}if(m.rush){G.shake=Math.max(G.shake,.7);G.fx.push({x:q.x,y:q.y-40,vx:0,vy:0,gr:0,r:180,t:0,d:.35,kind:'wave',col:'#fff'});sfx('h_big',q)}if(q.local)m.rush?knock(q,w.f*260,m.big?-1000:-760,s,0,w.a,by):knock(q,q.vx*w.f>0?q.vx*.3:w.f*520,-400,s,0,w.a,by);if(m.v&&!m.thru&&!w.p){w.end=1;if(m.turn)boom(w);break}}}
 for(const w of G.atk)if(w.m.turn&&!w.end&&w.t>=w.m.c+w.m.d)boom(w);
 clashes();for(const w of G.atk)if(w.end&&w.m.rush)w.by.rush=0;G.atk=G.atk.filter(w=>!w.end&&w.t<w.m.c+w.m.d)}
// it goes off: a ring, a puff and cracked walls in pieces
function boom(w){const at={x:w.x,y:w.y,vx:0,vy:0,gr:0};G.fx.push({...at,r:210,t:0,d:.45,kind:'wave',col:'#ff9a2e'});burst(w.x,w.y,24,'#ffd42e',700);puff2(w.x,w.y,14);cracks(w.x,w.y,90,w.by);if(Math.abs(w.x-G.cx)<VW/2)G.shake=Math.max(G.shake,.5);sfx('h_big',w)}
// burning floor behind a Fire Trail
function runFire(dt){for(const p of G.ps)if(p.fire>0&&!p.out&&(p.fw=(p.fw||0)-dt)<=0){p.fw=.055;const x=p.x-p.face*26,y=floorAt(x,p.y-8);if(y-p.y<220)G.fires.push({x,y,t:0,by:p.id,d:p.face,w:Math.random()*9})}
 G.fires=G.fires.filter(f=>(f.t+=dt)<2.6).slice(-90);for(const q of G.ps)if(q.local&&!q.out&&!q.dummy&&!(q.inv>0)&&!safe(q)&&G.fires.some(f=>f.by!==q.id&&!friendly(f.by,q)&&Math.abs(f.x-q.x)<22&&q.y>f.y-34&&q.y<f.y+16)){pop('Hot feet!',q.x,q.y-90,'#ff8a3c',62);burst(q.x,q.y-10,12,'#ff8a1f',420);knock(q,q.vx*.45,-360,.3,0,'fire')}}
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
 shinra(c){ink(c,soft([[-17,-15],[-17,-15],[-15,-36],[3,-43],[19,-35],[21,-16],[21,-16],[2,-19]]),'#20283c');ink(c,soft([[-20,-15],[-20,-15],[3,-20.5],[31,-17],[32,-12],[3,-15],[-20,-10]]),'#2f3a55',2.6);ink(c,hard([[-1,8],[18.5,6],[16,15],[2,17]]),'#fff',2.2);if(HALO)return;for(const y of[-23.5,-30])line(c,[[-16,y],[3,y-4],[20,y]],2.6,'#4fd8ff');line(c,[[0,11],[4,13.4],[7,10.6],[10,13],[13,9.8],[17,11.6]],1.6)},
 titan(c,A,th,t){ink(c,soft([[-13,-20],[4,-32],[20,-25],[25,-9],[19,-15],[9,-20],[-1,-17],[-8,-8],[-11,10],[-18,28],[-28,16],[-22,-6]]),'#33251f');ink(c,soft([[-1,7],[18,6],[18,16],[8,19],[1,17]]),'#fff',2.4);if(HALO)return;line(c,[[0,12.4],[18,11.4]],1.8);for(const x of[4,8,12,15.5])line(c,[[x,7.4],[x,17]],1.4);for(const x of[2.6,16.2]){dot(c,x,-5,3.6,3.6,'#3fdc86');dot(c,x,-5,1.6,1.6,INK)}line(c,[[-9,-13],[7,-9]],3.2);line(c,[[23,-14],[12,-9.4]],3.2)},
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
// a jet of fire that starts at x, y and blows along dx, dy: L long, R wide
function blaze(x,y,dx,dy,L,R,t){for(const[o,l,c]of[[1.3,1.07,INK],[1,1,'#ff4b1f'],[.7,.8,'#ff9a2e'],[.38,.55,'#fff0a0']]){const q=[];for(let i=0;i<20;i++){const s=i<10?1:-1,j=i<10?i:19-i,u=j/9,r=s*R*o*Math.sin(Math.min(1,u*3+.3)*1.57)*(1-u)**.8*(j%2?1.24:.86)+Math.sin(u*7-t*42)*R*.4*u;q.push([x+dx*L*l*u-dy*r,y+dy*L*l*u+dx*r])}g.fillStyle=c;g.fill(hard(q))}}
const SPARK=()=>['#ff4b1f','#ff9a2e','#fff0a0'][Math.random()*3|0];
// behind the racer: the fire they leave, or the lightning that comes down on them
function rushBack(w,t){const{by,m,f}=w,held=w.t<m.c,k=held?w.t/m.c:1,go=w.t-m.c,out=held?1:Math.min(1,go*9)*sat((m.d-go)*7),dx=f*Math.cos(w.ang),dy=Math.sin(w.ang);
 if(w.a==='shinra'){if(held){for(const s of[14,-12])blaze(by.x+f*s,by.y-5,-f*.94,-.34+s*.006,26+120*k,8+10*k,t+s);if(!calm&&Math.random()<.5)burst(by.x-f*10,by.y-4,1,SPARK(),260);return}
  blaze(w.x+dx*4,w.y+dy*4,-dx,-dy,60+350*out,10+38*out,t);for(const s of[-1,1])blaze(w.x+dx*(26+4*Math.sin(t*50)),w.y+dy*26,-dx*.86-s*dy*.5,-dy*.86+s*dx*.5,95*out,13*out,t+s);
  if(!calm&&G.fx.length<180)for(let i=0;i<2;i++)G.fx.push({x:by.x-dx*60,y:by.y-30-Math.random()*30,vx:-dx*300,vy:-60-Math.random()*160,gr:200,r:2+Math.random()*4,t:0,d:.4,col:SPARK(),kind:'dot'});return}
 if(held&&!calm)for(let j=0;j<2;j++){const n=Math.floor(t*15)+j*7,X=by.x+((n*53)%9-4)*(j?60:24),q=new Path2D,H=1000;q.moveTo(X,by.y-H);for(let i=1;i<20;i++)q.lineTo(mix(X,by.x,i/20)+(((n*31+i*47)%11)/11-.5)*(i%2?120:60),by.y-H+i*H/20.6);q.lineTo(by.x,by.y-30);g.lineJoin='miter';for(const[z,c]of j?[[9,INK],[4,'#ffe98a']]:[[20,INK],[13,'#ffd42e'],[5,'#fff']]){g.lineWidth=z*k;g.strokeStyle=c;g.stroke(q)}}}
// in front: the giant arm, four fingers and a thumb
function rushFront(w,t){const{by,m,f}=w,held=w.t<m.c,k=held?w.t/m.c:1,go=w.t-m.c;if(w.a==='shinra')return;
 const z=held?.2+.8*over(k):sat((m.d-go)*9),u=held?0:ease(sat(go/.07)),sx=by.x-f*8,sy=by.y-50,R=m.r*.86*z,X=mix(sx-f*112*z,mix(sx,w.x,z),u),Y=mix(sy-58*z,mix(sy,w.y,z),u),sk=CH[by.ch].skin,dk=shade(sk,.74),lt=shade(sk,1.16),dx=f*Math.cos(w.ang),dy=Math.sin(w.ang);if(z<.05)return;
 const E=[mix(sx-f*70*z,mix(sx,X,.4),u),mix(sy+34*z,mix(sy,Y,.4)+10*z,u)],arm=[[sx,sy],E,[X,Y]];
 ink(g,tube(arm,q=>(26+66*Math.sin(Math.min(1,q*1.25)*2.1))*z),sk,6);if(!held)for(const s of[-1,0,1]){const a=[mix(E[0],X,-.15),mix(E[1],Y,-.15)+s*17*z],b=[mix(E[0],X,.42),mix(E[1],Y,.42)+s*13*z];line(g,[a,b],4.5*z,dk)}
 g.save();g.translate(X,Y);g.scale(f,1);g.rotate(held?-.3*k+Math.sin(t*50)*.03:w.ang);const P=l=>l.map(([a,b])=>[a*R,b*R]);
 ink(g,soft(P([[-.98,-.56],[-.5,-.86],[.12,-1],[.52,-.9],[.62,0],[.5,.86],[-.2,.92],[-.95,.62]])),sk,6);
 for(let i=0;i<4;i++){const y=-.96+i*.44,o=[0,.1,.07,-.04][i];ink(g,soft(P([[.3,y+.03],[.78+o,y-.02],[1.1+o,y+.08],[1.14+o,y+.36],[.8+o,y+.47],[.3,y+.43]])),sk,5.5);line(g,P([[.74+o,y+.1],[.72+o,y+.34]]),4,dk);line(g,P([[.92+o,y+.09],[1.02+o,y+.12]]),4,lt)}
 ink(g,soft(P([[-.42,.2],[.1,.12],[.62,.3],[.92,.5],[.82,.78],[.42,.76],[-.02,.66],[-.46,.66]])),sk,5.5);line(g,P([[.7,.46],[.8,.6]]),4,lt);
 for(const y of[-.62,-.2])line(g,P([[-.7,y*.8],[.12,y]]),4.5,dk);g.restore();
 if(!calm)zap(X,Y,R*1.25,5,t,held?'#ffd42e':'#fff');if(!held){const a=Math.atan2(dy,dx);for(let i=0;i<3;i++){g.globalAlpha=(.75-i*.2)*z;g.lineWidth=9-i*2;g.lineCap='round';g.strokeStyle='#fff';g.beginPath();g.arc(X,Y,R*(1.42+i*.26),a-.62+i*.1,a+.62-i*.1);g.stroke()}g.globalAlpha=1}
 if(!calm&&G.fx.length<180&&Math.random()<.7)G.fx.push({x:mix(sx,X,Math.random()),y:mix(sy,Y,Math.random())-R*.4,vx:-dx*120,vy:-160-Math.random()*120,r:9+Math.random()*10,t:0,d:.5,col:'#ffffff',kind:'mist',gr:0})}
// the rocket: round, cheerful, and looking right at you
function drawRocket(w,t){if(w.t<w.m.c)return;const k=over((w.t-w.m.c)/.14),n=G.ps.some(q=>q!==w.by&&!q.out&&Math.hypot(q.x-w.x,q.y-34-w.y)<270)?1:0;w.j=(w.j||0)+(n-(w.j||0))*.2;const dx=w.f*Math.cos(w.ang),dy=Math.sin(w.ang);if(!calm&&G.fx.length<150)G.fx.push({x:w.x-dx*46,y:w.y-dy*46,vx:-dx*120,vy:-dy*120-30,gr:0,r:10+Math.random()*8,t:0,d:.6,col:'#cfd3dc',kind:'mist'});
 blaze(w.x-dx*30,w.y-dy*30,-dx,-dy,74+Math.sin(t*41)*12,15,t);g.save();g.translate(w.x,w.y);g.scale(k,k);g.rotate(Math.atan2(dy,dx)+Math.sin(t*13)*.05);if(dx<0)g.scale(1,-1);
 for(const s of[-1,1])ink(g,hard([[-34,s*8],[-50,s*31],[-22,s*20],[-8,s*16]]),'#2f58b3',5);ink(g,soft([[-40,-15],[-16,-23],[16,-22],[42,-9],[50,0],[42,9],[16,22],[-16,23],[-40,15]]),'#ff5a4f',5);line(g,[[-28,-19],[-30,0],[-28,19]],6,'#fff');
 for(const x of[8,28]){ink(g,ball(x,-8,9.5,11),'#fff',3.6);dot(g,x+3.4,-7+Math.sin(t*5)*1.4,3.8,4.6,INK)}line(g,[[0,-21],[13,-16]],4.4);line(g,[[38,-19],[25,-16]],4.4);
 const m=mix(3,9,w.j);ink(g,soft([[4,5],[4,5],[32,4],[32,4],[25,6+m],[11,7+m]]),'#5a1420',3.6);if(w.j>.3)line(g,[[9,7],[28,6]],4,'#fff');g.restore()}
function drawMove(w,t){if(w.p)return drawSnake(w,t);if(w.m.turn)return drawRocket(w,t);if(w.m.rush)return rushFront(w,t);const m=w.m,by=w.by,held=w.t<m.c;if(m.look==='star'){const k=over(w.t/m.c),n=w.a0*w.f,x=held?by.x+w.f*(26+10*k):w.x,y=held?by.y-46+Math.sin(w.a0)*46*k:w.y,dx=w.f*Math.cos(w.ang),dy=Math.sin(w.ang),r=m.r*1.25*(held?k:1+.1*Math.sin(t*26));if(!held){const l=Math.min(150,(w.t-m.c)*1500);dart(x,y,x-dx*l,y-dy*l,15,INK);dart(x,y,x-dx*l*.93,y-dy*l*.93,10,'#ff9a2e');dart(x,y,x-dx*l*.62,y-dy*l*.62,6,'#fff3b0');if(!calm&&Math.random()<.35)G.fx.push({x:x-dx*20,y:y-dy*20,vx:0,vy:-30,gr:140,r:5,t:0,d:.34,col:Math.random()<.5?'#fff':'#ffd42e',kind:'dot'})}g.save();g.translate(x,y);g.rotate(n+t*(held?22:13)*w.f);star(g,0,0,r,m.col,5);star(g,0,0,r*.5,'#fff7c8',.01);g.restore();return}const go=w.t-m.c,o=34+m.r*.7,x=held?by.x-w.f*4:m.v?w.x:by.x+w.f*Math.cos(w.ang)*o,y=held?by.y-34:m.v?w.y:by.y-50+Math.sin(w.ang)*o;if(w.q&&!w.q.out&&(held||m.v&&!w.hit.size&&(w.q.x-w.x)*w.f>0))ring(w.q.x,w.q.y,held?w.t/m.c:1,t,m.col,w.t>m.c-m.k);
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
function wind(m,dt,t){const v=m&&!m.out?pace(m):0,k=calm?0:sat((v-760)/(MAXV-760)),d=m?Math.sign(m.vx)||1:1;
 if(k&&!m.tu&&WIND.length<44&&Math.random()<k*dt*75){const y=Math.random()*VH;if(Math.abs(y-(m.y-40-G.cy+VH/2))>120)WIND.push({x:d>0?VW+60:-60,y,l:200+Math.random()*460,s:-d*(3000+Math.random()*2600),w:2+Math.random()*5})}
 if(WIND.length){g.fillStyle='#fff';g.globalAlpha=.2+.3*k;g.beginPath();for(const q of WIND){q.x+=q.s*dt;const e=q.x-Math.sign(q.s)*q.l;g.moveTo(q.x,q.y);g.lineTo(mix(q.x,e,.3),q.y-q.w);g.lineTo(e,q.y);g.lineTo(mix(q.x,e,.3),q.y+q.w)}g.fill();for(let i=WIND.length;i--;)if(WIND[i].x<-700||WIND[i].x>VW+700)WIND.splice(i,1)}
 G.maxed=(G.maxed||0)+((k>=.97?1:0)-(G.maxed||0))*Math.min(1,dt*8);if(G.maxed>.05){const f=Math.floor(t*14);g.globalAlpha=.55*G.maxed;g.fillStyle='#fff';g.beginPath();for(let i=0;i<34;i++){const r=(i*7919+f*4751)%997/997,u=(i+r)/34*TAU,X=Math.cos(u),Y=Math.sin(u),s=1/Math.max(Math.abs(X),Math.abs(Y)),n=1-(.09+r*.13);const x=VW/2*(1+X*s*1.02),y=VH/2*(1+Y*s*1.02);g.moveTo(x-Y*13,y+X*13);g.lineTo(VW/2*(1+X*s*n),VH/2*(1+Y*s*n));g.lineTo(x+Y*13,y-X*13)}g.fill()}g.globalAlpha=1}
// what other special moves put on or around a racer, behind them or in front
const over=x=>{x=sat(x)-1;return 1+2.7*x*x*x+1.7*x*x}; // eases in, a little past full size, and settles
const dart=(x,y,X,Y,w,c)=>{const d=Math.hypot(X-x,Y-y)||1,u=-(Y-y)/d*w,v=(X-x)/d*w;g.fillStyle=c;g.beginPath();g.moveTo(x+u,y+v);g.lineTo(X,Y);g.lineTo(x-u,y-v);g.fill()};
const rim=(q,w,c)=>{for(const[l,s]of[[w+7,INK],[w,c]]){g.lineWidth=l;g.strokeStyle=s;g.stroke(q)}};
function flame(x,y,h,t,w=0,ln=0){if(h<2)return;const s=Math.sin(t*15+w),u=Math.sin(t*23+w*2.3),L=ln*h,q=k=>soft([[x-h*.42*k,y+2],[x-h*.47*k+u*h*.03,y-h*.34*k],[x-h*.18*k+s*h*.1+L*.5,y-h*.72*k],[x+s*h*.2*k+L,y-h*(1.2+u*.1)*k],[x+h*.17*k+s*h*.06+L*.5,y-h*.62*k],[x+h*.36*k+L*.4,y-h*(.62-u*.12)*k],[x+h*.46*k,y-h*.3*k],[x+h*.38*k,y+2]]);ink(g,q(1),'#ff5a1f',4);g.fillStyle='#ff9a2e';g.fill(q(.74));g.fillStyle='#ffe27a';g.fill(q(.42))}
function aura(p,t,front){const X=p.x,Y=p.y,f=p.face<0?-1:1,A=p.A,z=n=>A.z[n]?.[0]||0,tag=A.tag||0,I=Y-208+tag;
 if(!front){
  const ap=z('ape');if(ap>.02)gorilla(p,t,ap);
  if(z('bats')>.02)swarm(p,t,z('bats'));
  // the launcher: a big toy tube that swings up onto the shoulder and kicks when it goes off
  if(A.sp===13&&A.spT<1.05&&!p.stun){const u=A.spT,k=over(u/.16)*(1-ease(sat((u-.85)/.2))),c=ROCKET.c*SPD,kick=u>c?Math.exp(-(u-c)*11)*22:-Math.sin(sat(u/c)*Math.PI)*5;g.save();if(u<c||!A.lf)A.lf=A.f||f;g.translate(X-A.lf*4,Y-62+(A.st==='run'?Math.sin(A.ph*12.6)*2:0));g.scale(A.lf*k,k);g.translate(-kick,Math.sin(t*30)*(u<c?1:0));g.rotate(-.05-kick*.012);ink(g,soft([[-58,-17],[-58,-17],[36,-16],[36,-16],[36,16],[36,16],[-58,17],[-58,17]]),'#ffb02e',5);ink(g,hard([[34,-17],[56,-25],[56,25],[34,17]]),'#ff5a4f',5);ink(g,hard([[-56,-17],[-72,-24],[-72,24],[-56,17]]),'#ff5a4f',5);line(g,[[-34,-14],[-34,14]],7,'#fff');star(g,-8,0,11,'#fff',3);ink(g,ball(20,-22,8,6),'#59e0ff',4);if(u>c&&u<c+.16)for(let i=0;i<7;i++){const a=(i-3)*.36;dart(58,0,58+Math.cos(a)*62,Math.sin(a)*62,9,i%2?'#ffd42e':'#ff9a2e')}g.restore()}
  // a starburst that beats like a speaker, and shivers when it is about to run out
  const hy=z('hype')*(p.hype>0&&p.hype<.8?.84+.16*Math.sin(t*36):1);if(hy>.02){const b=Math.abs(Math.sin(t*6.5)),q=(m,R)=>{const o=[];for(let i=0;i<20;i++){const a=i/20*TAU+t*.9,r=(i%2?42+b*5:64+b*12+Math.sin(t*19+i*2.1)*5)*hy*m;o.push([X+Math.cos(a)*r*.88,Y-46+Math.sin(a)*r*1.12])}return hard(o)};g.globalAlpha=.9;ink(g,q(1),SLIME,5);g.fillStyle='#d9ffb5';g.fill(q(.72));g.globalAlpha=1;if(!calm&&Math.random()<HD*.3)G.fx.push({x:X+(Math.random()-.5)*90,y:Y-20-Math.random()*50,vx:0,vy:-210,gr:-80,r:7,t:0,d:.5,col:Math.random()<.5?SLIME:'#fff',kind:'dot'})}
  {const h=sat(z('halo'));if(h>.02){const r=(118+(calm?0:Math.sin(t*4)*8))*h,q=g.createRadialGradient(X,Y-46,20,X,Y-46,r);q.addColorStop(0,'#ffe27ad0');q.addColorStop(.55,'#ffe27a66');q.addColorStop(1,'#ffe27a00');g.fillStyle=q;g.beginPath();g.arc(X,Y-46,r,0,7);g.fill()}}
  if(p.under>0&&p.slide&&!calm){for(let i=0;i<3;i++){const l=90+((i*61+t*700)%90);dart(X-f*(14+i*6),Y-6-i*13,X-f*(l+40),Y-4-i*13,4.5-i,i?'#ffffffb0':LOWC)}if(Math.random()<HD*.8)burst(X-f*20,Y-4,1,LOWC,460)}
  // Zero to Max: the air rips open behind the kick-off
  if(A.sp===8&&A.spT<.45){const u=A.spT/.45,k=Math.sin(Math.PI*Math.min(1,u*1.05)**.6),l=230*k;for(const[o,w,c]of[[-34,8,'#fff'],[-12,13,CH[p.ch].tag],[10,13,CH[p.ch].tag],[32,8,'#fff']])dart(X-f*18,Y-44+o*.7,X-f*(30+l*(1-Math.abs(o)/90)),Y-44+o*(1.3+u),w*(1-u*.6),c)}
  return}
 const ap2=z('ape');
 const kt=z('kart');if(kt>.02){A.kOn=1;const w=Math.sin(t*43)*.9,b=Math.max(-7,Math.min(9,A.sq*-34))+w,hy=A.P[1]*SCALE,sp=X*f/12,v=sat(Math.abs(p.vx)/MAXV);g.save();g.translate(X,Y);g.scale(f,1);g.rotate(A.tilt);g.translate(0,hy);g.rotate(A.rot);g.translate(0,-hy);g.scale(kt,kt);
  // exhaust, flag, body on its springs, wheels that turn with the road
  if(v>.3){const l=(26+34*Math.random())*v;dart(-54,-16+b,-60-l,-17+b,9,'#ff5a1f');dart(-54,-16+b,-60-l*.6,-17+b,5,'#ffe27a')}
  const fx=-Math.max(-.6,Math.min(1.2,A.hr[1]))*17,fl=Math.sin(t*17)*4;line(g,[[-49,-44+b],[-50+fx*.4,-66+b],[-50+fx,-88+b]],4.4);ink(g,soft([[-50+fx,-89+b],[-66+fx,-86+b+fl],[-80+fx,-82+b-fl],[-66+fx,-76+b+fl],[-50+fx,-76+b]]),'#ffd42e',3.4);
  ink(g,hard([[-56,-46+b],[-44,-46+b],[-41,-28+b],[-52,-28+b]]),'#d3242e',4);line(g,[[17,-22+b],[24,-37+b]],4);line(g,[[18,-41+b],[30,-34+b]],5.6);
  ink(g,soft([[-52,-10+b],[-54,-26+b],[-38,-32+b],[-30,-19+b],[14,-19+b],[24,-29+b],[50,-20+b],[56,-8+b],[40,-5+b],[-44,-5+b]]),'#2b63cf',5);line(g,[[-22,-12+b],[30,-12+b]],5,'#fff');line(g,[[38,-22+b],[48,-18+b]],4,'#d3242e');
  for(const x of[-34,34]){ink(g,ball(x,-10,12.5),'#17151b',4);dot(g,x,-10,6,6,'#cfd3dc');for(let i=0;i<3;i++){const a=sp+i*TAU/3;line(g,[[x,-10],[x+Math.cos(a)*6,-10+Math.sin(a)*6]],2.4,'#5b6070')}}g.restore();if(!calm&&p.ground&&Math.random()<HD*.4)puff2(X-f*52,Y-4,1,-f*220)}
 else if(A.kOn){A.kOn=0;A.sv+=5;puff2(X,Y-10,9);burst(X,Y-20,8,'#2b63cf',420)}
 // headphones in: a quiet bubble that sound bounces off, and a tune only they can hear
 const ep=z('ears');if(ep>.02){const r=74*ep,u=t*1.1%1,Yc=Y-46;g.globalAlpha=.13*sat(ep);dot(g,X,Yc,r,r*1.06,'#dff4ff');for(const[l,c]of[[8,INK],[4,'#fff']]){g.globalAlpha=sat(ep)*(p.ears<.8&&!calm&&Math.floor(t*10)%2?.35:.85);g.lineWidth=l;g.strokeStyle=c;g.setLineDash([22,13]);g.lineDashOffset=calm?0:-t*50;g.beginPath();g.ellipse(X,Yc,r,r*1.06,0,0,7);g.stroke()}g.setLineDash([]);
  for(const s of[-1,1]){g.globalAlpha=sat(ep)*(1-u);g.lineWidth=5;g.strokeStyle='#8b90a6';g.beginPath();g.arc(X+s*(r+44-u*34),Yc,20,s>0?2.3:-.85,s>0?4:.85);g.stroke()}
  for(let i=0;i<3;i++){const q=(t*.55+i/3)%1,x=X+Math.sin(q*7+i*2)*18+(i-1)*17,y=Y-74-q*58+tag;g.globalAlpha=sat(ep)*sat((1-q)*4)*sat(q*6);for(const[l,c]of[[8,INK],[3.6,'#9bf25a']]){line(g,[[x+5,y],[x+5,y-17],[x+13,y-13]],l,c);dot(g,x,y,l===8?7.4:5.2,l===8?6:3.8,c)}}g.globalAlpha=1}
 if(ap2>.02)gorillaArm(p,t,ap2);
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
// ---------- Bat Flight: one bat still has the beanie on ----------
function bat(x,y,s,w,r,hat){const u=Math.sin(w),q=[[0,-5],[9,-11-u*9],[24,-13-u*15],[35,-3-u*19],[27,0-u*10],[22,8-u*9],[15,4-u*4],[9,11],[0,14]];g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);ink(g,hard([...q,...q.slice(1,-1).reverse().map(([a,b])=>[-a,b])]),hat?'#7a4fb0':'#5b3a86',4);ink(g,hard([[-9,-5],[-9,-17],[-3,-11],[3,-11],[9,-17],[9,-5],[6,6],[-6,6]]),hat?'#8f63c6':'#6d4799',3.6);for(const e of[-3.6,3.6])dot(g,e,-4,2.3,2.7,'#ff4b5f');if(hat){ink(g,soft([[-10,-9],[-10,-9],[-9,-24],[0,-29],[9,-24],[10,-9],[10,-9]]),'#1f3a80',3.4);star(g,0,-18,5,'#a8d4ee',.01)}line(g,[[-2.4,2],[-1.4,5]],2,'#fff');line(g,[[2.4,2],[1.4,5]],2,'#fff');g.restore()}
function swarm(p,t,k){const f=p.face<0?-1:1,r=num(Math.atan2(p.vy,Math.max(300,Math.abs(p.vx))),-.7,.7)*f,tr=p.tr||[],go=Math.max(0,1-k);for(let i=8;i>=0;i--){const o=tr[Math.min(tr.length-1,i)]||[p.x,p.y-32],a=i*2.4+t*2.2,R=i?(40+i%3*17)*Math.min(1.1,k)+go*70:0;bat(mix(p.x,o[0],i?.55:0)+Math.cos(a)*R*1.25,mix(p.y-44,o[1]-12,i?.55:0)+Math.sin(a*1.3)*R*.8,(i?.62+i%3*.14:1.35)*sat(k*1.3),t*(i?26:19)+i*1.7,r,!i)}}
// ---------- Gorilla Ride ----------
// It runs on its knuckles: the back drops as the arms reach, and it leaps with both arms up
const APE='#4a4668',APE2='#6d6891',MUG='#a79ac0';
function apePose(p,t,k){const A=p.A,v=Math.abs(p.vx);A.gp=(A.gp||0)+Math.min(26,4+v*.019)*HD/60;const a=p.ground&&!calm||v>60?A.gp:t*2,run=p.ground?sat(v/300):.0,air=A.ga=toward(A.ga||0,p.ground?0:1,HD*.11),s=Math.sin(a),c=Math.cos(a);return{f:p.face<0?-1:1,k,a,s:s*run,c:c*run,air,b:Math.abs(s)*7*run+Math.sin(t*3)*1.4*(1-run),r:-.12*air+s*.07*run+(p.A.tilt||0)*.8*(p.face<0?-1:1)*(p.face<0?-1:1)}}
const limb=(P,w,col)=>ink(g,tube(P,z=>mix(w[0],w[1],z)),col,5);
function gorilla(p,t,k){const o=apePose(p,t,k),q=p.A.ape=o,{f,s,c,air,b,r}=o;g.save();g.translate(p.x,p.y);g.scale(f*k,k);g.rotate(r);g.translate(0,-b);
 const leg=(x,ph,col)=>{const u=Math.sin(o.a+ph)*Math.min(1,Math.abs(o.s)+Math.abs(o.c)),X=x+u*26*(1-air)-22*air,Y=b-7-Math.max(0,Math.cos(o.a+ph))*13*(1-air)-10*air;limb([[x,-44],[x+11+u*8,-25],[X,Y]],[31,20],col);ink(g,soft([[X-13,Y-7],[X+12,Y-8],[X+22,Y+2],[X+17,Y+7],[X-12,Y+7]]),shade(MUG,col===APE?1:.8),4.4)};
 const arm=(x,ph,col)=>{const u=Math.sin(o.a+ph)*Math.min(1,Math.abs(o.s)+Math.abs(o.c)),X=mix(x+18+u*40,x+58,air),Y=mix(b-9-Math.max(0,Math.cos(o.a+ph))*22,-112+ph*4,air);limb([[x,-84],[x+mix(-2+u*18,34,air),mix(-46,-82,air)],[X,Y]],[33,27],col);ink(g,soft([[X-13,Y-12],[X+12,Y-13],[X+17,Y+1],[X+12,Y+10],[X-12,Y+10]]),shade(MUG,col===APE?1:.8),4.4);line(g,[[X+1,Y-1],[X+1,Y+8]],3);line(g,[[X+8,Y-1],[X+8,Y+7]],3)};
 o.arm=arm;arm(32,2.5,shade(APE,.78));leg(-30,3.4,shade(APE,.78));
 // back and belly, with comic book dots
 const body=soft([[-54,-46],[-50,-74],[-22,-99],[20,-108],[46,-94],[50,-66],[30,-44],[-8,-34],[-42,-32]]);ink(g,body,APE,5.5);g.save();g.clip(body);g.fillStyle=APE2;for(let i=0;i<7;i++)for(let j=0;j<4;j++){g.beginPath();g.arc(-50+i*13+j%2*6,-96+j*11,4.4-j*.9,0,7);g.fill()}g.restore();
 leg(-22,.3,APE);
 // the head hangs in front of the shoulders. Not evil, only very determined
 const h=Math.sin(o.a*2+.6)*2.4;g.save();g.translate(57,-92+h);g.rotate(.05*c-.1*air);ink(g,soft([[-24,8],[-26,-16],[-12,-34],[6,-36],[22,-22],[26,-6],[20,8],[0,16]]),APE,5);ink(g,ball(-17,-5,6.4,8),MUG,3.6);ink(g,soft([[-8,-17],[8,-20],[24,-15],[25,-4],[8,-1],[-7,-4]]),MUG,3.6);ink(g,soft([[-8,2],[2,-6],[22,-7],[32,1],[31,14],[18,22],[0,19]]),MUG,4.4);
 for(const x of[3,17]){dot(g,x,-9,5,4.6,'#fff');dot(g,x+1.6,-8.6,2.2,2.6,INK)}line(g,[[-6,-17],[8,-13],[25,-16]],6);dot(g,17,1,2.2,1.6,INK);dot(g,25,1,2.2,1.6,INK);const m=air>.4||Math.abs(p.vx)>700?1:0;if(m){ink(g,soft([[6,8],[6,8],[29,6],[29,6],[25,16],[12,18]]),'#5a1420',3.4);line(g,[[9,9.6],[27,8]],3.6,'#fff')}else line(g,[[7,12],[18,13],[28,8]],3.6);g.restore();
 // a chain, because of course
 line(g,[[24,-100],[33,-78],[48,-72]],8);line(g,[[24,-100],[33,-78],[48,-72]],4.4,'#ffcf3a');ink(g,ball(37,-68,9.5),'#ffcf3a',3.6);txt33(37,-68);g.restore()}
function txt33(x,y){g.font='600 11px '+BODY;g.textAlign='center';g.fillStyle=INK;g.save();g.translate(x,y+4);if(g.getTransform().a<0)g.scale(-1,1);g.fillText('33',0,0);g.restore()}
function gorillaArm(p,t,k){const o=p.A.ape;if(!o?.arm)return;g.save();g.translate(p.x,p.y);g.scale(o.f*k,k);g.rotate(o.r);g.translate(0,-o.b);o.arm(26,0,APE);g.restore()}
// a comic book page that something just ran through
function comicPage(f){const u=f.t/f.d,k=over(u*3.4),o=1-ease(sat((u-.6)/.4)),w=112,h=96;g.save();g.translate(f.x,f.y-14);g.globalAlpha=o;g.rotate(-.08*f.f);g.scale(k*f.f,k);const e=[];for(let i=0;i<18;i++){const a=i/18*TAU,z=(i%2?38:62)*(1+u*.5);e.push([Math.cos(a)*z*1.15,Math.sin(a)*z])}const hole=hard(e),q=new Path2D;q.rect(-w,-h,2*w,2*h);q.addPath(hole);g.fillStyle='#fffbe8';g.fill(q,'evenodd');g.save();g.clip(q,'evenodd');for(const[x,y,a,b,c]of[[-w+9,-h+9,100,82,'#ffd42e'],[-w+117,-h+9,98,56,'#35c8ee'],[-w+9,-h+99,64,84,'#ff5a4f'],[-w+81,-h+99,134,84,'#8fe04a']]){g.fillStyle=c;g.fillRect(x,y,a,b);g.fillStyle='#ffffff66';for(let i=0;i<a;i+=13)for(let j=0;j<b;j+=13){g.beginPath();g.arc(x+i+6,y+j+6,3.2,0,7);g.fill()}g.lineWidth=4;g.strokeStyle=INK;g.strokeRect(x,y,a,b)}g.restore();g.lineWidth=6;g.strokeStyle=INK;g.strokeRect(-w,-h,2*w,2*h);g.stroke(hole);
 // the torn corners fly off
 for(let i=0;i<8;i++){const a=i/8*TAU+.3,r=58+u*150;g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r+u*u*90);g.rotate(a+u*7);ink(g,hard([[-11,-8],[12,-5],[4,12]]),['#fffbe8','#ffd42e','#35c8ee'][i%3],3.4);g.restore()}g.restore()}
// brackets close in on the target, a cloud rumbles, then the strike comes down and flickers out
function bolt(f,t){const q=f.q,k=1-sat(f.t/f.d),u=.06-f.t,x=u>0?f.X??=q.x:q.x,y=u>0?f.Y??=q.y:q.y,S=over(k*3.4)*(1-ease(sat((u-.14)/.18))),R=sat((k-.5)/.4)*5,cx=x+Math.sin(t*61)*R,cy=y-268+Math.sin(t*47)*R*.6,lit=u>0?u<.1:R>1&&Math.sin(t*64)>.7;
 if(u<=0)ring(x,y,k,t,'#ffd42e',k>.7);
 else if(u<.32){if(!f.sc){f.sc=1;G.fx.push({x,y,vx:0,vy:0,gr:0,r:0,t:0,d:.8,kind:'crack'},{x,y,vx:0,vy:0,gr:0,r:150,t:0,d:.42,kind:'ring',col:'#ffd42e'});if(!calm)burst(x,y-8,12,'#ffd42e',620)}
  const s=Math.floor(u*34),J=i=>((i*7919+s*4751)%997/997-.5),W=mix(34,0,ease(sat((u-.1)/.2))),n=7,grow=sat(u/.05),P=[];for(let i=0;i<=n;i++)P.push([mix(cx,x,i/n)+(i%n?J(i+1)*84:0),mix(cy+20,y-4,i/n)]);const end=Math.max(2,Math.ceil((n+1)*grow)),A=P.slice(0,end),B=[2,4].filter(i=>i<end).map((i,j)=>[P[i],[P[i][0]+(j?-1:1)*(48+J(i)*30),P[i][1]+34],[P[i][0]+(j?-1:1)*(78+J(i+3)*50),P[i][1]+86]]);
  g.globalAlpha=sat(1-u/.16)*.7;dot(g,x,y-16,50+u*900,34+u*520,'#fff3b0');g.globalAlpha=1;if(W>1)for(const[m,c]of[[1,INK],[.66,'#ffd42e'],[.28,'#fff']]){line(g,A,W*m,c);for(const b of B)line(g,b,W*m*.5,c)}}
 if(S>.03)cloud(g,cx,cy,1.35*S,lit?'#fff3b0':u>0?'#4a5068':'#6b7288',lit?'#fff':'#a9b1c6')}
// how close to the edge a racer is: 1 means out
const far=(p,z)=>[Math.abs(p.x-G.cx)/(VW/2*z+40),Math.abs(p.y-30-G.cy)/(VH/2*zy(z)+100)],edge=(p,z)=>Math.max(...far(p,z));
function danger(m,T,t,dt){const z=zoneAt(T),on=!lone()&&m&&!m.out&&T>0&&G.phase==='run'?sat((edge(m,z)-.6)/.36):0;G.dg=(G.dg||0)+(on-(G.dg||0))*Math.min(1,dt*10);if(G.dg<.03)return;
 if(on&&(G.dgB=(G.dgB||0)-dt)<0){G.dgB=.55-.42*on;sfx('danger',undefined,.4+.6*on)}
 const X=(m.x-G.cx)/(VW/2*z+40),Y=(m.y-30-G.cy)/(VH/2*zy(z)+100),side=Math.abs(X)>Math.abs(Y),s=Math.sign(side?X:Y),w=VW/2*z,h=VH/2*zy(z),x0=VW/2-w,y0=VH/2-h,k=G.dg*(calm?1:.72+.28*Math.sin(t*(9+on*14))),D=side?w*.55:h*.6;
 const a=side?(s>0?x0+2*w:x0):(s>0?y0+2*h:y0),q=side?g.createLinearGradient(a,0,a-s*D,0):g.createLinearGradient(0,a,0,a-s*D);q.addColorStop(0,'#ff1f2d');q.addColorStop(1,'#ff1f2d00');g.globalAlpha=.6*k;g.fillStyle=q;g.fillRect(x0,y0,2*w,2*h);g.globalAlpha=G.dg;
 // chevrons point the way back
 const sx=num(m.x-G.cx+VW/2,x0+110,x0+2*w-110),sy=num(m.y-40-G.cy+VH/2,y0+150,y0+2*h-150),o=calm?0:(t*90)%40;g.save();g.translate(side?a-s*(150-o*.6)*Math.min(1,HS):sx,side?sy-(sy<VH/2?-170:170):a-s*(190-o*.6));g.rotate(side?(s>0?Math.PI:0):(s>0?-Math.PI/2:Math.PI/2));g.scale(1.5,1.5);for(const i of[0,1,2]){const e=[[i*34-34,-30],[i*34,0],[i*34-34,30]];line(g,e,20);line(g,e,11,'#ffd42e')}g.restore();
 const im=piece('Danger!',120,'#ff4b3e','#c71826',0,'#fff');put(g,im,VW/2,y0+h*.8,(calm?1:1+Math.sin(t*16)*.05*on)*Math.min(1,VW/2560*1.3)*(.4+.6*z),-.03,sat((G.dg-.25)*3));g.globalAlpha=1}
