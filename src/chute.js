// ---------- the tube ----------
// It starts at a wide mouth, up off the floor. Swing at it and it sucks you in for the fast shot. Miss, and the speaker under it throws you in for a slower one.
// Every screen moves everyone through it by itself, so it looks the same online. In there nothing can hit you, and nobody is put out while the leader is in it.
const CATCHES=[190,430],SHOTS=[2150,2750];
function suck(p){if(p.tu||p.ground||p.stun)return;const q=p.rope||p.sw>0?1:0;CHUTES.forEach((T,i)=>{if((!T.sw||phase(p)===T.sw)&&!p.tu&&Math.hypot(p.x-T.x,p.y-34-T.y)<CATCHES[q||PART[p.pad]?.q?1:0])fire({k:'tube',by:p.id,q,i})})}
function sucked(p,q,i=0){const T=CHUTES[i];p.tc=i;let to=Math.floor(p.prog/LOOP)*LOOP+T.to;while(to<p.prog)to+=LOOP;p.tq={t:0,d:0,v:SHOTS[q],q,x:p.x,y:p.y,p:p.prog,to};
 Object.assign(p,{tu:.001,ta:-Math.PI/2*T.in,rope:null,hk:null,ground:false,onT:false,slide:false,dive:false,drop:false,boosting:false,hop:false,wall:0,wr:0,dash:0,dv:0,fd:0,chg:0,ride:0,stun:0,frz:0,h:58,ct:null,grade:0});
 sfx('tubein',p);for(let i=0;i<8;i++)G.fx.push({x:p.x+(Math.random()-.5)*90,y:p.y-34+(Math.random()-.5)*90,vx:(T.x-p.x)*3-300*T.in,vy:(T.y-p.y)*3,gr:0,r:8+Math.random()*8,t:0,d:.32,col:'#bff0ff',kind:'mist'})}
function shoot(p,dt){const T=CHUTES[p.tc],u=p.tq,c=p.inp||p.c||(p.id===me?inp:null);for(const k of['inv','spc','cd',...TIMERS])p[k]=Math.max(0,p[k]-dt);if(c)c.jump=c.cast=c.use=c.dash=c.sp=0;
 u.t+=dt;u.d=Math.min(T.l,u.d+u.v*(.3+.7*sat(u.t/.35))*dt);const[x,y,a]=along(T,u.d),k=ease(sat(u.t/.24));
 p.x=p.nx=mix(u.x,x,k);p.y=p.ny=mix(u.y,y+34,k);p.vx=Math.sin(a)*u.v;p.vy=-Math.cos(a)*u.v;p.tu=Math.max(.001,u.d/T.l);p.ta=a;p.face=p.tu<.5?-T.in:T.out;p.prog=u.p+(u.to-u.p)*u.d/T.l;
 if(u.d<T.l)return;
 // and out. You ran in holding left, so steering waits a moment or you would pull yourself straight back
 p.tu=0;p.tq=null;Object.assign(p,{vx:T.out*(u.q?1300:1080),vy:-380,lock:.7,air:1,sw:0,pad:-1,mo:Math.max(p.mo,u.q?1:.5)});if(u.q)p.meter=Math.min(1,p.meter+.4);if(p.A){p.A.flip=.001;p.A.sv+=5}
 sfx('tubeout',p);puff2(p.x,p.y-30,12,700*T.out);G.fx.push({x:p.x,y:p.y-34,vx:300*T.out,vy:0,gr:0,r:190,t:0,d:.45,kind:'wave',col:SLIME});if(p.id===me)G.shake=Math.max(G.shake,.45);if(u.q&&p.local)trick(p,'Tube shot')}
// ---------- its sounds ----------
Object.assign(SFX,{
 tubein(){hiss(.32,500,.7,4200,1.4);tone(150,620,.26,'sine',.5);thump(110,.2,.7);wob(300,900,.3,'triangle',.12,30,160,.04)},
 tubeout(){thump(92,.36,1);hiss(.42,4600,.75,500,1);tone(760,170,.2,'triangle',.3);run([72,79,84],.045,.14,'square',.05,.03)}});
Object.assign(LOUD,{tubein:.6,tubeout:.5});
// ---------- how it looks ----------
// what each one is made of: outside, inside, air, mouth, inside of the mouth, glass, rings, their lights
const SKINS=[['#8793a8','#33708f','#c4f3ff','#ff4f93','#1d4660','#a8e6ff24','#aab6c9','#4d5b70'],['#6d5a4c','#28463c','#b9ffd2','#d99a2e','#16302a','#a8ffd01c','#8f7a66','#3f5347'],['#7a5632','#3b5a34','#e4ffb0','#5fa84a','#223a22','#d8ffa01c','#96703f','#5c7a3c']];
// the part of it that is in view, as one line, o to the side of the middle
function chuteLine(T,U,o=0){const P=T.pts,q=new Path2D;let n=0;for(let i=0;i<P.length;i++){const[x,y]=P[i];if(y<U-260||y>U+VH+260)continue;const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;q.lineTo(x-(b[1]-a[1])/l*o,y+(b[0]-a[0])/l*o);n++}return n>1&&q}
const chutesNear=L=>CHUTES.filter(T=>L<T.x+1500&&L+VW>T.x-1500),shutT=T=>!!T.sw&&phase()!==T.sw;
function chuteBack(t,L,U,vis){for(const T of chutesNear(L)){const q=chuteLine(T,U),K=SKINS[T.skin],off=shutT(T);if(q){g.lineCap='butt';g.lineJoin='round';for(const[w,c]of[[222,INK],[208,K[0]],[180,K[1]]]){g.lineWidth=w;g.strokeStyle=c;g.stroke(q)}
  // air rushing up it
  if(!off){g.lineCap='round';g.lineWidth=7;g.strokeStyle=K[2];g.globalAlpha=.42;g.setLineDash([110,270]);for(const o of[-56,-18,24,60]){const l=chuteLine(T,U,o);g.lineDashOffset=-(t*(calm?260:2300)+o*9)%380;g.stroke(l)}g.setLineDash([]);g.globalAlpha=1}}
 const{x,y}=T,d=T.in;if(!vis(x-1200,y-420,2400,900))continue;
 g.save();g.translate(x,y);g.scale(d,1);ink(g,hard([[-150,-106],[-60,-118],[50,-214],[84,-214],[84,214],[50,214],[-60,118],[-150,106]]),K[3],8);ink(g,ball(72,0,46,196),K[4],7);
 if(off){rect(g,58,-190,40,380,'#8b90a6',12,7);stripes(g,60,-24,36,48)}
 // what it pulls in
 else if(!calm){g.lineCap='round';for(let i=0;i<9;i++){const u=(t*1.5+i*.37)%1,a=(i-4)*.2,r=mix(520,80,u*u),r2=r+90*(1-u)+30;g.globalAlpha=Math.sin(u*Math.PI)*.6;g.lineWidth=6;g.strokeStyle='#dff7ff';g.beginPath();g.moveTo(70+Math.cos(a)*r2,Math.sin(a)*r2);g.lineTo(70+Math.cos(a)*r,Math.sin(a)*r);g.stroke()}g.globalAlpha=1}
 g.restore();if(off)continue;
 put(g,piece('Swing in',104,'#ffd42e','#ff8a3c',0,'#f3f1ec'),x+740*d,y+235,1,-.05*d);
 {const o=calm?0:Math.sin(t*6)*10;for(const[w,c]of[[26,INK],[13,'#9bf25a']])line(g,[[x+(330-o)*d,y-190],[x+(250-o)*d,y-140],[x+(330-o)*d,y-90]],w,c)}}}
// glass in front of whoever is inside, and rings with a light that runs up
function chuteFront(t,L,U,vis){for(const T of chutesNear(L)){const q=chuteLine(T,U),K=SKINS[T.skin],off=shutT(T);if(q){g.lineCap='butt';g.lineJoin='round';for(const[o,w,c]of[[0,180,K[5]],[-62,13,'#ffffff70'],[66,8,'#ffffff30']]){g.lineWidth=w;g.strokeStyle=c;g.stroke(o?chuteLine(T,U,o):q)}}
 for(let d=170,i=0;d<T.l;d+=430,i++){const[x,y,a]=along(T,d);if(!vis(x-130,y-130,260,260))continue;const on=!off&&(i-Math.floor(t*(calm?1.5:9)))%5===0;g.save();g.translate(x,y);g.rotate(a);rect(g,-116,-15,232,30,K[6],7,6);g.fillStyle=on?'#9bf25a':K[7];for(const X of[-84,-34,16,66])g.fillRect(X,-6,22,12);g.restore()}
 {const[x,y]=T.pts.at(-1);if(vis(x-80,y-160,200,320))rect(g,x-19,y-124,38,248,K[3],9,7)}}}
