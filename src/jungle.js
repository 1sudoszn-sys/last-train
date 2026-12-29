// ---------- the jungle ----------
// Low road: a river of crocs, a mushroom grove, a ruined temple, a mud swamp under an old bridge, and a train that never made it. High road: boughs and beams.
// Then up the great tree, and home along its branches with vines over the gaps. Vines grab whoever jumps at them.
// A vine rests tied back toward the racers. Jump anywhere near it and it swings you across; it lets go by itself at the top, or when you jump. Diving goes under it.
const REST=-.66,vineAt=(x,y)=>PART.find(d=>d.k==='vine'&&d.x===x&&d.y===y);
function grab(p,d){if(p.ground||p.rope||rides(p)||p.bats||p.stun||p.dive||p.vn===d.i&&G.time<p.vt)return;const f=d.q,X=(p.x-d.x)*f,Y=p.y-42-d.y,l=Math.hypot(X,Y),a=Math.atan2(X,Y);
 if(p.vx*f<150||Y<80||a<-1.08||a>.1||l>d.h+30||l<d.h*.5)return;
 p.rope={x:d.x,y:d.y,l,t:0,v:1};p.hk=null;p.cd=.1;p.air=1;p.onT=p.slide=false;p.face=f;p.vn=d.i;p.vt=G.time+.9;p.vx=f*Math.max(620,Math.abs(p.vx));trick(p,p.sw?'Vine x'+(p.sw+1):'Vine swing')}
const wet=p=>!!MAP.water&&MAP.water.some(([a,b,y,f,,,n,m=9])=>p.x>a&&p.x<b&&p.y>y+30&&p.y<f+20&&act()>=(n||0)&&act()<=m);
// ---------- how it looks ----------
const WOOD='#8f5d36',BARK='#6b452e',EARTH='#4d3529',MOSS='#74cf45',ROCK='#93a08b',GREENS=['#3f9d4f','#58b54a','#2f8556','#7cc653'],FAR=['#6f9a72','#7ba67b','#648f6c'];
const seeded=(n,f)=>{const k=rs;rs=n*7919%2147483646+1;f();rs=k};
// one leaf: l long, turned by a (0 hangs straight down)
function leaf(c,x,y,l,a,col,w=.34,lw=0){c.save();c.translate(x,y);c.rotate(a);const q=new Path2D;q.moveTo(0,0);q.quadraticCurveTo(l*w,l*.34,0,l);q.quadraticCurveTo(-l*w,l*.34,0,0);if(lw)ink(c,q,col,lw);else{c.fillStyle=col;c.fill(q)}c.strokeStyle='#ffffff38';c.lineWidth=Math.max(1.6,l*.03);c.beginPath();c.moveTo(0,l*.12);c.lineTo(0,l*.8);c.stroke();c.restore()}
// a round bunch of leaves
function clump(c,l,col,lw=0){c.beginPath();for(const[x,y,r]of l){c.moveTo(x+r,y);c.arc(x,y,r,0,7)}if(lw){c.strokeStyle=INK;c.lineWidth=lw*2;c.stroke()}c.fillStyle=col;c.fill()}
const fern=(c,x,y,s,n)=>seeded(n,()=>{for(let i=0;i<7;i++){const a=(i-3)*.42+rnd(.16,-.16);leaf(c,x,y+4,s*rnd(1.15,.75),Math.PI+a,GREENS[(n+i)%4],.2,2.6)}});
// a tree far enough back to stay out of the way
function trunk(c,x,a,b,w,n){const col=FAR[n%3];c.fillStyle=col;c.beginPath();c.moveTo(x-w/2,a);c.lineTo(x-w/2,b-90);c.quadraticCurveTo(x-w/2,b-20,x-w,b);c.lineTo(x+w,b);c.quadraticCurveTo(x+w/2,b-20,x+w/2,b-90);c.lineTo(x+w/2,a);c.fill();c.fillStyle='#ffffff1c';c.fillRect(x-w/2+8,a,w*.16,b-a-70);c.strokeStyle='#33594a55';c.lineWidth=5;c.lineCap='round';seeded(n+3,()=>{c.beginPath();for(let y=a+40;y<b-120;y+=rnd(150,80)){const X=x+rnd(w*.32,-w*.2);c.moveTo(X,y);c.quadraticCurveTo(X+rnd(9,-9),y+30,X,y+rnd(80,40))}c.stroke()})}
let JSKY=null,JMID=null,jungleK=0;
function paintJungle(){jungleK=K;const z=Math.min(K,.6),W=VW+1100,H=VH+560;JSKY=sheet(W*z,H*z);let c=JSKY.getContext('2d',{alpha:false});c.scale(z,z);rs=5151;
 let q=c.createLinearGradient(0,0,0,H);for(const[a,k]of[[0,'#3fa69a'],[.3,'#7cc9a4'],[.58,'#cfe9b0'],[.8,'#f6efb4'],[1,'#a9d79c']])q.addColorStop(a,k);c.fillStyle=q;c.fillRect(0,0,W,H);
 q=c.createRadialGradient(W*.62,620,30,W*.62,620,900);q.addColorStop(0,'#fffbe0');q.addColorStop(.16,'#fff4bfb0');q.addColorStop(1,'#fff4bf00');c.fillStyle=q;c.fillRect(0,0,W,H);dot(c,W*.62,620,110,110,'#fffdf0');
 // flat-topped mountains with a waterfall
 for(const[b,h,k]of[[1500,760,'#9fcfaa'],[1600,560,'#86bf9a']]){c.fillStyle=k;c.beginPath();c.moveTo(0,H);c.lineTo(0,b);for(let x=0;x<W;){const w=rnd(420,220),t=b-h*rnd(1,.35);c.lineTo(x+w*.24,t);c.lineTo(x+w*.62,t+rnd(20,-20));c.lineTo(x+w,b-rnd(120));x+=w}c.lineTo(W,H);c.fill()}
 for(const[x,y,w]of[[W*.3,1010,34],[W*.83,1080,26]]){c.fillStyle='#f4fff4d0';c.fillRect(x,y,w,520);dot(c,x+w/2,y+520,w*2.4,30,'#f4fff490')}
 // treetops, each row nearer and darker
 for(const[b,r,k]of[[1500,120,'#78b98a'],[1640,150,'#5da67a'],[1790,180,'#479068']]){const l=[];for(let x=-60;x<W+100;x+=r*.72)l.push([x,b+rnd(70,-90),r*rnd(1.1,.7)]);clump(c,l,k);c.fillRect(0,b,W,H-b);for(let i=0;i<9;i++){const x=rnd(W),h=rnd(330,170);c.strokeStyle=c.fillStyle=k;c.lineCap='round';c.lineWidth=13;c.beginPath();c.moveTo(x-20,b);c.quadraticCurveTo(x+12,b-h*.5,x,b-h);c.stroke();for(let j=0;j<7;j++){const d=(j-3)/3,l=rnd(150,115);c.beginPath();c.moveTo(x,b-h);c.quadraticCurveTo(x+d*l*.55,b-h-l*(.62-Math.abs(d)*.24),x+d*l,b-h+l*(Math.abs(d)*.62-.18));c.quadraticCurveTo(x+d*l*.5,b-h-l*(.3-Math.abs(d)*.3),x,b-h);c.fill()}}}
 // sunbeams
 c.save();c.globalCompositeOperation='soft-light';for(let i=0;i<7;i++){const x=W*.12+i*W*.14+rnd(90),w=rnd(190,80);c.fillStyle='#ffffc8'+(i%2?'70':'a0');c.beginPath();c.moveTo(x+520,0);c.lineTo(x+520+w,0);c.lineTo(x+w*2.1-260,H);c.lineTo(x-260,H);c.fill()}c.restore();
 // a nearer row of trees that slides past faster, and joins up with itself
 JMID=sheet(2560*z,2000*z);c=JMID.getContext('2d');c.scale(z,z);rs=777;c.globalAlpha=.8;
 for(const[x,w,k]of[[180,90,'#4f9470'],[760,150,'#418462'],[1330,80,'#4f9470'],[1890,170,'#418462'],[2370,70,'#4f9470']]){const r0=rs;for(const o of[-2560,0,2560]){rs=r0;c.save();c.translate(o,0);c.fillStyle=k;c.fillRect(x-w/2,0,w,2000);for(let i=0;i<3;i++){const y=rnd(1500,250),d=i%2?1:-1;ink(c,tube([[x,y+90],[x+d*w,y+30],[x+d*(w+120),y-20]],t=>w*.16*(1-t*.7)),k,0.01);clump(c,[[x+d*(w+90),y-30,70],[x+d*(w+170),y-10,56],[x+d*(w+30),y-54,52]],k)}
  c.strokeStyle=k;c.lineWidth=7;c.beginPath();c.moveTo(x,rnd(200));c.quadraticCurveTo(x+260,rnd(900,500),x+rnd(470,380),0);c.stroke();c.restore()}}
 c.globalAlpha=1}
function jungleSky(L,U){if(!JSKY||jungleK!==K)paintJungle();const v=num(U/((MAP.out||MH)-VH),0,1),z=JSKY.width/(VW+1100);g.drawImage(JSKY,whole(num(L/(MW-VW),0,1)*1100)*z,whole(v*540)*z,VW*z,VH*z,L,U,VW,VH);
 for(let X=L-(((L*.3)%2560)+2560)%2560;X<L+VW;X+=2560)g.drawImage(JMID,X,U-v*(1990-VH),2561,2000)}
const mossy=(c,x,y,w)=>{c.fillStyle='#4c9a38';c.fillRect(x+3,y+3,w-6,13);c.fillStyle='#a5ec6b';c.fillRect(x+8,y+2,w-16,4)};
const wood=(c,x,y,w,h)=>{c.strokeStyle='#5f3b22';c.lineWidth=4;c.lineCap='round';c.beginPath();for(let X=x+24;X<x+w-70;X+=104){c.moveTo(X,y+h*.62);c.quadraticCurveTo(X+30,y+h*.8,X+64,y+h*.62)}c.stroke()};
// boughs you run along, small branches, and the ones with yellow rope that hold a hook
function jungleDeck(c,s){const{x,y,w}=s;if(s.k){rect(c,x-6,y,w+12,40,WOOD,18,6);wood(c,x,y,w,40);mossy(c,x+4,y,w-8);seeded(x,()=>{for(let X=x+30;X<x+w;X+=rnd(190,90))leaf(c,X,y+34,rnd(58,34),rnd(.5,-.5),GREENS[rnd(4)|0],.32,3)})}
 else{rect(c,x-4,y,w+8,22,'#a8703f',11,5);mossy(c,x+2,y-1,w-4);for(const d of[-1,1])for(const j of[0,.5])leaf(c,d<0?x+4:x+w-4,y+12,46,d*(-1.2-j),GREENS[j?1:3],.34,3)}}
function jungleBeam(c,x,y,w,h){rect(c,x-10,y-2,w+20,h+4,WOOD,13,5.4);wood(c,x,y-4,w,h);const n=Math.max(2,Math.round(w/130));for(let i=0;i<n;i++){const X=x+w*(i+.5)/n;rect(c,X-24,y-6,48,h+12,LOWC,6,4.6);for(const o of[-9,9])line(c,[[X+o-5,y+h+3],[X+o+5,y-3]],6)}for(const d of[-1,1])leaf(c,d<0?x-6:x+w+6,y+10,50,d*-1.1,GREENS[1],.34,3)}
function liana(c,x,y,l){line(c,[[x+4,y],[x+4,y+l]],10,'#2c4a30');line(c,[[x+4,y],[x+4,y+l]],5,'#5f9a45');for(let Y=y+60;Y<y+l-30;Y+=150)leaf(c,x+4,Y,30,Y%300<150?1:-1,'#4a9163',.36)}
// ---------- the parts that move ----------
const swayOf=d=>calm?0:Math.sin(G.time*1.3+d.i*1.7)*.035;
// Where a vine hangs right now. It snaps to whoever takes it, and swings back like a real one when they let go.
function vines(dt,vis){for(const d of PART){if(d.k!=='vine')continue;const p=G.ps.filter(p=>!p.out&&p.rope&&p.rope.x===d.x&&p.rope.y===d.y),rest=REST*d.q+swayOf(d);if(d.a===undefined){d.a=rest;d.v=0;d.l=d.h}
  const h=p[0];if(h){const hx=h.x+(h.A?.hand?.[0]||0)*SCALE,hy=h.y+(h.A?.hand?.[1]||-60)*SCALE,a=Math.atan2(hx-d.x,hy-d.y),k=Math.min(1,dt*26);d.v=(a-d.a)*Math.min(9,1/Math.max(dt,.004))*.6;d.a+=(a-d.a)*k;d.l+=(Math.hypot(hx-d.x,hy-d.y)-d.l)*k}
  else{const n=Math.max(1,Math.ceil(dt*120));for(let i=0;i<n;i++){d.v+=((rest-d.a)*13-d.v*2.1)*dt/n;d.a+=d.v*dt/n}d.l+=(d.h-d.l)*Math.min(1,dt*5)}
  if(!vis(d.x-700,d.y-40,1400,d.h+160))continue;for(const o of p.slice(1)){const X=o.x+(o.A?.hand?.[0]||0)*SCALE,Y=o.y+(o.A?.hand?.[1]||-60)*SCALE;line(g,[[d.x,d.y],[X,Y]],15);line(g,[[d.x,d.y],[X,Y]],8,wild()?'#5f9a45':'#c9a36a')}const x=d.x+Math.sin(d.a)*d.l,y=d.y+Math.cos(d.a)*d.l,b=h?0:num(d.v*24,-46,46),mx=mix(d.x,x,.5)-Math.cos(d.a)*b,my=mix(d.y,y,.5)+Math.sin(d.a)*b,tl=h?70:46,ex=x+Math.sin(d.a*.3)*tl,ey=y+tl;
  for(const[w,c]of[[19,INK],[11,wild()?'#5f9a45':'#c9a36a'],[4,wild()?'#a5ec6b':'#f0dcae']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(d.x,d.y-12);g.quadraticCurveTo(mx,my,x,y);g.lineTo(ex,ey);g.stroke()}
  if(wild())for(let i=1;i<7;i++){const u=i/7,X=(1-u)*(1-u)*d.x+2*u*(1-u)*mx+u*u*x,Y=(1-u)*(1-u)*d.y+2*u*(1-u)*my+u*u*y;leaf(g,X,Y,34,(i%2?1:-1)*1.05-d.a,GREENS[i%4],.38,3)}
  // a bright grip at the end shows it is there to be taken
  g.save();g.translate(x,y);g.rotate(-d.a);rect(g,-14,-34,28,40,LOWC,7,5);line(g,[[-10,-12],[10,-24]],6);g.restore();rect(g,d.x-26,d.y-22,52,24,WOOD,9,5)}}
// a crocodile that does not mind being stood on. Every second one has shades
function croc(c,x,f,t,i){const nap=c.nap&&!act(),w=c.w,y=cartY(c,G.time),m=nap||calm&&!c.nap?0:Math.max(0,Math.sin(t*1.6+i*2)-.55)*(c.nap?1.5:.9),col='#63ad3f';g.save();g.translate(x+w/2,y);g.scale(f,1);
 const tl=calm||nap?0:Math.sin(t*5+i)*16;ink(g,tube([[-w*.4,34],[-w*.62,40+tl*.4],[-w*.8,30+tl]],k=>26*(1-k*.86)),col,6);
 ink(g,soft([[-w*.46,30],[-w*.4,4],[-w*.2,-1],[w*.2,-1],[w*.34,4],[w*.36,60],[0,82],[-w*.38,66]]),col,6);
 for(let k=0;k<7;k++){const X=-w*.36+k*w*.095;ink(g,hard([[X,8],[X+13,-3],[X+26,8]]),'#3f8130',3.4)}
 g.save();g.translate(w*.33,38);g.rotate(m*.3);ink(g,soft([[-8,-6],[w*.12,2],[w*.27,2],[w*.27,16],[w*.1,22],[-10,20]]),'#4f9434',5);g.restore();
 g.save();g.translate(w*.33,26);g.rotate(-m*.75);ink(g,soft([[-16,-16],[6,-26],[w*.14,-14],[w*.27,-12],[w*.28,4],[w*.1,8],[-14,12]]),col,5.4);for(let k=0;k<5;k++)g.fillStyle='#fff',g.beginPath(),g.moveTo(w*.05+k*17,6),g.lineTo(w*.05+k*17+6,17),g.lineTo(w*.05+k*17+12,6),g.fill();dot(g,w*.255,-9,4,3,INK);
 if(i%2){rect(g,-6,-33,34,17,INK,5,2);line(g,[[-20,-28],[-4,-27]],5);g.fillStyle='#ffffff80';g.fillRect(0,-30,9,4)}else if(nap)line(g,[[-4,-24],[8,-19],[20,-24]],5);else{ink(g,ball(8,-25,12),'#fff3b0',4.4);dot(g,11,-25,3.4,7,INK)}g.restore();g.restore();if(nap)snore(x+w/2+f*w*.34,y-40,t+i)}
function mushroom(d,k,t){const x=d.x+d.w/2,w=d.w/2+14,y=d.y-6-k*-26,h=Math.min(64,26+d.w*.11)*(1-k*.3),q=new Path2D;q.moveTo(x-w,d.y+34);q.bezierCurveTo(x-w*1.02,y-h*.16,x-w*.62,y-3,x,y-3);q.bezierCurveTo(x+w*.62,y-3,x+w*1.02,y-h*.16,x+w,d.y+34);q.quadraticCurveTo(x,d.y+52,x-w,d.y+34);ink(g,q,'#ff5a4f',6);g.save();g.clip(q);for(const[a,b,r]of[[-.62,24,.13],[-.24,8,.17],[.2,18,.12],[.6,20,.15],[.02,36,.09]])dot(g,x+a*w,d.y+b,Math.max(10,r*w),Math.max(6,r*w*.5),'#fff3e0');g.restore()}
// the waterfalls, [from, to, where it starts, the lowest it gets], and light that drifts through the trees
function falls(t,vis){for(const[a,b,y0,B]of MAP.falls||[]){const top=Math.max(y0,G.cy-VH/2-60),bed=k=>floorAt(mix(a,b,k),B-700),y1=Math.min(B,G.cy+VH/2+60);if(!vis(a-60,y0,b-a+120,B-y0)||y1<=top)continue;const e=(y,d)=>(d>0?b:a)+d*(calm?0:Math.sin(y*.011-t*7)*9+Math.sin(y*.027-t*11)*5);
  g.save();g.beginPath();g.moveTo(a-40,y0);g.lineTo(b+40,y0);for(let k=12;k>=0;k--)g.lineTo(mix(a-(k?0:40),b+(k<12?0:40),k/12),bed(k/12));g.clip();const q=new Path2D;for(let y=top;y<=y1+40;y+=40)q.lineTo(e(y,-1),y);for(let y=y1+40;y>=top;y-=40)q.lineTo(e(y,1),y);g.globalAlpha=.62;g.fillStyle='#8fd8ec';g.fill(q);g.globalAlpha=.9;g.strokeStyle='#f2fdff';g.lineWidth=8;g.stroke(q);
  g.lineCap='round';const n=Math.round((b-a)/21);for(let i=0;i<n*2;i++){const x=a+22+i%n*21,l=150+i*67%170,H=B-y0-l,u=calm?i*.13%1:(t*1700*(.8+i%5*.1)/H+i*.37)%1,y=y0+u*H;if(y>y1||y+l<top)continue;g.globalAlpha=.75*Math.min(1,u*14,(1-u)*14);g.strokeStyle=i%3?'#f2fdff':'#58b7dc';g.lineWidth=5+i%4*3;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+l);g.stroke()}g.restore();
  for(let i=0;i<10;i++){const u=calm?.5:(t*.7+i/10)%1,k=i/9;g.globalAlpha=.55*(1-u);dot(g,mix(a,b,k),bed(k)-20-u*80,46+u*50,32+u*32,'#f2fdff')}g.globalAlpha=1}
 if(calm)return;for(let i=0;i<14;i++){const x=G.cx-VW/2+((i*397+t*(9+i%4*5)-G.cx*.15)%VW+VW)%VW,y=G.cy-VH/2+((i*263+Math.sin(t*.7+i)*60-G.cy*.1)%VH+VH)%VH,a=.5+.5*Math.sin(t*2.1+i*1.9);g.globalAlpha=.25*a;dot(g,x,y,15,15,'#fff7a8');g.globalAlpha=.9*a;dot(g,x,y,4.4,4.4,'#fffbd6')}g.globalAlpha=1}
// water goes over the racers' legs: [from, to, surface, floor, its colour, its foam]
function waters(t,vis){for(const[a,b,y,f,col,foam,n,m=9]of MAP.water||[]){if(act()<(n||0)||act()>m||!vis(a,y-20,b-a,f-y+40))continue;const x0=Math.max(a,G.cx-VW/2-60),x1=Math.min(b,G.cx+VW/2+60),Y=x=>mix(f-3,y+(calm?0:Math.sin(x*.016+t*2.4)*5+Math.sin(x*.041-t*3.1)*3),ease(sat(Math.min(x-a,b-x)/170))),q=new Path2D;for(let x=x0;x<=x1;x+=32)q.lineTo(x,Y(x));q.lineTo(x1,Y(x1));const s=new Path2D(q);q.lineTo(x1,f);q.lineTo(x0,f);q.closePath();g.globalAlpha=.6;g.fillStyle=col;g.fill(q);g.globalAlpha=1;g.lineCap=g.lineJoin='round';for(const[w,c]of[[11,INK],[5,foam]]){g.strokeStyle=c;g.lineWidth=w;g.stroke(s)}
  g.globalAlpha=.45;g.fillStyle=foam;for(let i=Math.ceil(x0/190);i*190<x1-60;i++)g.fillRect(i*190+(calm?0:Math.sin(t+i)*22),y+24+i*37%Math.max(20,f-y-30),44+i*13%30,5);g.globalAlpha=1}}
// what is underfoot, for the sounds
function jungleKind(p){const A=areaAt(p.x,p.y-30),on=s=>p.x>s.x-14&&p.x<s.x+s.w+14&&Math.abs(s.y-p.y)<3,z=GOO.some(z=>p.x>z[0]&&p.x<z[0]+z[2]&&Math.abs(p.y-z[1])<3),s=S.find(on);return z?'goo':onStrip(p)?'strip':p.ct||ONE.some(on)||/car|gate/.test(s?.k)||A==='tree'?'wood':A==='canopy'&&p.x>3500&&p.x<6350&&p.y<2390?'metal':onBoa(p)?'grass':/head|low|roof/.test(s?.k)||/temple|vault|river|spring|sink/.test(A)?'stone':'grass'}
