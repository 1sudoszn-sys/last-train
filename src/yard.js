// ---------- track parts. A track lists them as [kind, x, y, width, height, extra] ----------
// door: shuts behind the first racer through, once a round is 6 seconds old and the pack has spread. turn: only max speed opens it. pad: a speaker that throws you up (height is the launch speed,
// extra is where it throws you and how long that takes). grate: drops a moment after someone lands on it, then comes back.
const SHUTS=4,HOLDS=.35,GONE=3.6,cartX=(c,t)=>c.nap&&!act()?c.nap[0]:c.big?c.big(bigAge(t))[0]:c.a+(c.b-c.a)*(.5-.5*Math.cos(t*TAU/c.T)),cartY=(c,t)=>c.nap&&!act()?c.nap[1]:c.big?c.big(bigAge(t))[1]:c.y,since=i=>G.time-(G.part?.[i]??-99);
const touching=(p,d,w=15)=>p.x+w>d.x&&p.x-w<d.x+d.w&&p.y>d.y&&p.y-p.h<d.y+d.h,inside=(p,d)=>p.x+13>d.x&&p.x-13<d.x+d.w;
// What is solid for this racer right now. Nobody is ever caught inside a door.
function gates(p){for(const d of PART)if(d.mat)d.s.off=isOff(d,p);else if(d.k==='hatch')d.s.off=phase(p)===d.sw;else if(d.s){const a=since(d.i);d.s.off=d.k==='grate'?a>HOLDS&&a<GONE:!!p&&touching(p,d,13)||(d.k==='door'?a>SHUTS:!!p&&(p.ss||Math.abs(p.vx)>=MAXV*.97))}}
function touch(p,dt){wild2(p,dt);if(p.ground)p.pad=-1;suck(p);for(const d of PART){if(d.mat||d.k==='hatch'||d.sw&&phase(p)!==d.sw)continue;const a=since(d.i);if(d.k==='vine'){grab(p,d);continue}
 if(d.k==='door'){if(a>SHUTS&&(!KO||G.time>6)&&touching(p,d))fire({k:'part',i:d.i,by:p.id})}
 else if(d.k!=='turn'&&p.ground&&inside(p,d)&&Math.abs(p.y-d.y)<2){if(d.k==='grate'){if(a>GONE+.3)fire({k:'part',i:d.i,by:p.id})}
  else{p.vy=-d.h*(p.drop&&!d.q?1.12:1);if(d.q)p.vx=(d.q[0]-p.x)/d.q[1];p.ground=p.onT=p.slide=p.hop=false;p.ct=null;p.h=58;p.air=1;p.coy=0;p.pad=d.i;trick(p,p.drop&&!d.q?'Big bounce':wild()?'Mushroom bounce':PARK?'Boing!':'Speaker bounce')}}}}
// spinning arms and thumping speakers are worked out from where everyone is, so no message is needed
function spinners(){gates();for(const d of PART){if(d.k==='hatch'){const v=phase();if(d.v&&v!==d.v){G.part[d.i]=G.time;sfx('shutter',{x:d.x+d.w/2,y:d.y})}d.v=v;continue}const a=since(d.i);if(d.k==='door'&&a>SHUTS&&a<=SHUTS+1/60)sfx('slideopen',{x:d.x,y:d.y});if(d.k!=='turn'&&d.k!=='pad')continue;
 for(const p of G.ps)if(!p.out&&(d.k==='turn'?a>.7&&touching(p,d):a>.25&&inside(p,d)&&Math.abs(p.y-d.y)<80&&p.vy<-700)){G.part[d.i]=G.time;d.f=Math.sign(p.vx)||1;const at={x:d.x+d.w/2,y:d.y,id:p.id};
  if(d.k==='turn'){sfx('spinopen',at);burst(at.x,d.y+50,12,'#9bf25a',420)}else{sfx('boing',at);for(const r of[150,95])G.fx.push({x:p.x,y:d.y-6,vx:0,vy:-260,gr:0,r,t:0,d:.4,kind:'ring',col:'#ff86c0'})}break}}}
// a computer rival in the air above a speaker steers for the spot it aims at
function climb(p,o){const d=PART[p.pad];if(!d?.q||p.ground)return false;o.r=p.x<d.q[0]-30;o.l=p.x>d.q[0]+30;return true}
const MAPS=[LASTSTOP,NIGHTYARD,JUNGLELINE];
function pickMap(i){i=DEMO?0:num(+i,0,MAPS.length-1)|0;if(i===MAPI)return;MAPI=i;if(PARK)return;useMap(MAPS[i]);PLACES.splice(0,PLACES.length,...MAP.places);TILES.clear();if(READY)build()}
// ---------- its sounds ----------
Object.assign(SFX,{
 shutter(){hiss(.13,2600,.35,500,1.2);thump(120,.26,.9,.1);crack(.12,900,.5,.1);bell(190,.5,.16,.11,1.41,2.4);hiss(.3,3200,.12,1800,1,.14)},
 slideopen(){hiss(.34,500,.2,2400,1.4,0,.12);bell(320,.2,.08,.28,1.5,1)},
 creak(){wob(210,150,.34,'sawtooth',.07,31,340);hiss(.3,2400,.18,1500,5,0,.05);bell(150,.7,.22,.36,1.9,3);thump(90,.3,.5,.4)},
 spinopen(){for(let i=0;i<6;i++){hiss(.03,3400-i*220,.4,2200,2,i*.045);tone(700-i*50,420,.03,'square',.05,i*.045)}run([76,83,88],.05,.16,'square',.05,.05)},
 boing(){tone(70,210,.16,'sine',.8);tone(140,420,.2,'triangle',.22,.01);thump(150,.24,.7);hiss(.18,600,.3,2600,1,0,.01);wob(420,640,.3,'sine',.1,24,220,.06)}});
Object.assign(LOUD,{shutter:.5,slideopen:1.6,creak:.75,spinopen:1.3,boing:.55});
// ---------- how it looks ----------
// The sky is one picture that slides slowly behind the level, with a nearer row of rooftops on top. Both are painted once.
let SKY=null,TOWN=null,skyK=0;
function paintSky(){skyK=K+"|"+MAP.sky;if(MAP.sky===3)return yardSky();const z=Math.min(K,.6),W=VW+1100,H=VH+560;SKY=sheet(W*z,H*z);let c=SKY.getContext('2d',{alpha:false});c.scale(z,z);rs=4242;
 let q=c.createLinearGradient(0,0,0,H*.8);for(const[a,k]of[[0,'#0c1030'],[.35,'#1d1a4d'],[.62,'#43246b'],[.82,'#8a3a78'],[1,'#e0706f']])q.addColorStop(a,k);c.fillStyle=q;c.fillRect(0,0,W,H);
 for(let i=0;i<150;i++){const x=rnd(W),y=rnd(H*.5),r=rnd(3.4,1.2);c.globalAlpha=rnd(1,.35);c.fillStyle='#fff6d8';c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.globalAlpha=1;
 for(const[r,a]of[[300,.1],[230,.14]]){c.globalAlpha=a;c.fillStyle='#ffe9b0';c.beginPath();c.arc(W*.6,330,r,0,7);c.fill()}c.globalAlpha=1;ink(c,ball(W*.6,330,150),'#ffeebc',7);for(const[x,y,r]of[[-50,-40,30],[40,30,42],[66,-62,18],[-30,66,20]])dot(c,W*.6+x,330+y,r,r*.9,'#f2d58c');
 for(let i=0;i<9;i++){const x=rnd(W),y=rnd(H*.52,170),s=rnd(1.5,.8);c.fillStyle=i%2?'#5a3a86':'#6d4694';c.beginPath();for(const[a,b,r]of[[0,0,46],[52,-22,58],[116,-8,50],[168,6,34]]){c.moveTo(x+a*s+r*s,y+b*s);c.arc(x+a*s,y+b*s,r*s,0,7)}c.fill();c.fillRect(x-40*s,y+8*s,230*s,34*s)}
 const row=(c,W,base,lo,hi,col,lit,step)=>{for(let x=0;x<W-60;){const w=Math.min(rnd(step*1.5,step),W-x),h=rnd(hi,lo),k=rnd(1);c.fillStyle=col;c.fillRect(x,base-h,w,h+400);if(k<.25){c.fillRect(x+w*.5-5,base-h-90,10,90);dot(c,x+w*.5,base-h-92,7,7,'#ff5f6d')}else if(k<.42){c.beginPath();c.moveTo(x+w*.2,base-h);c.lineTo(x+w*.24,base-h-54);c.lineTo(x+w*.24,base-h-110);c.lineTo(x+w*.5,base-h-146);c.lineTo(x+w*.76,base-h-110);c.lineTo(x+w*.76,base-h-54);c.lineTo(x+w*.8,base-h);c.fill()}
   c.fillStyle=lit;for(let X=x+20;X<x+w-30;X+=38)for(let Y=base-h+26;Y<base-20;Y+=48)if(rnd(1)<.3){c.globalAlpha=rnd(1,.45);c.fillRect(X,Y,17,24)}c.globalAlpha=1;x+=w+rnd(14)}};
 row(c,W,1620,260,640,'#3a2362','#ffc46b',130);row(c,W,1700,170,420,'#291a4d','#ffd98a',170);
 TOWN=sheet(2560*z,900*z);c=TOWN.getContext('2d');c.scale(z,z);row(c,2560,620,120,400,'#191338','#ffb45c',260)}
function sky(L,U){if(wild())return jungleSky(L,U);if(!SKY||skyK!==K+"|"+MAP.sky)paintSky();const x=num(L/(MW-VW),0,1)*1100,v=num(U/(MAP.out-VH/2),0,1),z=SKY.width/(VW+1100);g.drawImage(SKY,whole(x)*z,whole(v*540)*z,VW*z,VH*z,L,U,VW,VH);
 const y=U+1020+(1-v)*900;if(y<U+VH)for(let X=L-(L*.32)%2560;X<L+VW;X+=2560)g.drawImage(TOWN,X,y-560,2561,900)}
// the parts and carts, drawn every frame because they move
function drawParts(t,vis){const T=G.time;
 for(const c of CART){const x=cartX(c,T);if(c.big||!vis(x-10,c.hang||c.y,c.w+20,c.hang?c.y-c.hang+40:200))continue;
  if(wild()){croc(c,x,c.nap&&!act()?CART.indexOf(c)%2?-1:1:facing(c,T),T,CART.indexOf(c));continue}
  if(c.hang){for(const X of[34,c.w-34]){line(g,[[x+c.w/2+(X<99?-30:30),c.hang+12],[x+X,c.y]],7);line(g,[[x+c.w/2+(X<99?-30:30),c.hang+12],[x+X,c.y]],3,'#d4daf6')}rect(g,x+c.w/2-54,c.hang-14,108,30,'#ffd42e',6,5);for(const X of[-30,30])ink(g,ball(x+c.w/2+X,c.hang-14,12),'#8b90a6',4)}
  else{for(const X of[40,c.w-58])rect(g,x+X,c.y+20,18,c.leg-c.y-34,'#59639a',0,4);line(g,[[x+50,c.leg-30],[x+c.w-50,c.y+34]],12);line(g,[[x+50,c.leg-30],[x+c.w-50,c.y+34]],5,'#59639a');for(const X of[46,c.w-46]){const a=x/16;ink(g,ball(x+X,c.leg-16,17),'#8b90a6',4);line(g,[[x+X-Math.cos(a)*11,c.leg-16-Math.sin(a)*11],[x+X+Math.cos(a)*11,c.leg-16+Math.sin(a)*11]],3)}}
  stripes(g,x,c.y,c.w,30);g.fillStyle='#fff6cf';g.fillRect(x+4,c.y+3,c.w-8,5)}
 for(const d of PART){const a=since(d.i),X=d.x+d.w/2;if(d.sw&&phase()!==d.sw||!vis(d.x-60,d.y-160,d.w+120,500))continue;
  if(d.k==='door'){const k=a<0?0:a<.12?ease(a/.12):a<SHUTS?1:1-ease(sat((a-SHUTS)/.32)),j=a>=0&&a<.4&&!calm?Math.sin(a*70)*5*(1-a/.4):0,H=d.h*k;
   if(k>.01){g.save();g.beginPath();g.rect(d.x-12,d.y,d.w+24,d.h+4);g.clip();rect(g,d.x-3+j,d.y+H-d.h,d.w+6,d.h,wild()?'#a9b59f':'#c3cbec',4,5);g.fillStyle=wild()?MOSS:'#ff5f95';g.fillRect(d.x+2+j,d.y+H-d.h*.42,d.w-4,14);rect(g,d.x+4+j,d.y+H-d.h*.86,d.w-8,64,'#2b2f55',4,3);g.restore()}
   // the lamp over the door: green to come in, red once it is shut, blinking just before it opens again
   const red=a>=0&&a<SHUTS&&(a<SHUTS-.8||calm||Math.floor(a*9)%2);g.globalAlpha=.3;dot(g,X,d.y-26,30,30,red?'#ff4b3e':'#9bf25a');g.globalAlpha=1;ink(g,ball(X,d.y-26,13),red?'#ff4b3e':'#9bf25a',5)}
  if(d.k==='turn'){const w=a<1.4?(1-(1-a/1.4)**3)*TAU*2*(d.f||1):0,y=d.y+d.h-46,on=a<.7;rect(g,X-18,y,36,46,on?'#5fbf33':'#c2477a',7,5);g.lineCap='round';for(const[l,q]of[[17,INK],[9,'#d4daf6']])for(let i=0;i<3;i++){const r=w-1.57+i*TAU/3;g.lineWidth=l;g.strokeStyle=q;g.beginPath();g.moveTo(X,y);g.lineTo(X+Math.cos(r)*44,y+Math.sin(r)*44);g.stroke()}ink(g,ball(X,y,13),on?'#9bf25a':'#ffd42e',5);if(on)label('Go!',X,d.y-46,30,'#9bf25a')}
  if(d.k==='pad'){const k=a<0?0:a<.07?a/.07:Math.exp(-(a-.07)*7)*Math.cos((a-.07)*26),bt=calm?0:Math.max(0,Math.sin(t*9))*.12;if(wild())mushroom(d,k,t);else if(PARK)bouncer(d,k);else{rect(g,d.x-8,d.y-7,d.w+16,46,'#28203f',10,6);const n=Math.max(1,Math.round(d.w/150)),W=d.w/n;
   for(let i=0;i<n;i++){const x=d.x+W*(i+.5),y=d.y+4-k*34;ink(g,ball(x,d.y+6,W*.42,13),'#4d4278',4);g.fillStyle='#15101a';g.beginPath();g.moveTo(x-W*.32,d.y+6);g.quadraticCurveTo(x,y-20*Math.max(0,k),x+W*.32,d.y+6);g.fill();ink(g,ball(x,y+2,W*(.2+bt*.3),8+Math.max(0,k)*7),'#ff4f93',4)}}
   if(!calm)for(let i=0;i<2;i++){const u=(t*1.3+i*.5)%1,y=d.y-34-u*92;g.globalAlpha=Math.sin(u*Math.PI);for(const[l,q]of[[15,INK],[8,'#ff86c0']])line(g,[[X-26,y+16],[X,y-6],[X+26,y+16]],l,q);g.globalAlpha=1}}
  if(d.k==='grate'){let y=0,r=0,k=1;if(a>=0&&a<HOLDS)y=calm?0:Math.sin(a*90)*3;else if(a>=HOLDS&&a<GONE){const u=a-HOLDS;if(u>.8)continue;y=1500*u*u;r=(d.i%2?1:-1)*u*1.5;k=sat((.8-u)*4)}else if(a<GONE+.25)k=over((a-GONE)/.25);
   g.save();g.translate(X,d.y+y);g.rotate(r);g.scale(k,k);rect(g,-d.w/2,0,d.w,18,a>=0&&a<HOLDS?'#ff8a3c':'#b5673a',3,5);g.fillStyle='#3a1f2a';for(let x=-d.w/2+14;x<d.w/2-18;x+=26)g.fillRect(x,5,15,8);g.restore()}}}
