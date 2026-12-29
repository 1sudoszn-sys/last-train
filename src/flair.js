// ---------- emotes, win dances and knockout effects: the things from the shop, moving ----------
// Every racer carries six numbers: four emotes (tap, left, up, right), a knockout effect and a win dance. A number is a place in the shop list, 0 is nothing
const FITS=[EMOTE_SHOP,EMOTE_SHOP,EMOTE_SHOP,EMOTE_SHOP,KO_SHOP,DANCE_SHOP],
 cleanFlair=a=>FITS.map((l,i)=>num(Array.isArray(a)?a[i]:0,0,l.length)|0),
 myFlair=()=>[...COIN_DATA.eq.emote,COIN_DATA.eq.ko,COIN_DATA.eq.dance].map((id,i)=>FITS[i].findIndex(e=>e.id===id)+1),
 // computers show off too: each racer has favorites
 botFlair=ch=>FITS.map((l,i)=>1+(ch*7+i*5+(ch>>1)*i)%l.length),
 // up at a, down again at b
 bump2=(x,a,b)=>ease(sat((x-a)/.12))*(1-ease(sat((x-b)/.16))),
 stand=o=>Object.assign([0,-43,0,0,0,10,-6,0,-10,-6,0,15,14,-12,16],o);
// Emotes: how long, and what the top half does while the legs keep running. Slot 1 is added to the height of the hips, the rest replaces the pose
const EMO=[
 [1,(x,t,A)=>{const u=bump2(x,.06,.24)+bump2(x,.44,.7);A.sgn='palm';return{2:-.07*u,4:.06-.44*u,11:mix(17,28,u),12:mix(9,-9,u),13:-14,14:16}}],
 [2,x=>{const b=Math.abs(Math.sin(x*7.2));return{1:b*3,2:.06+b*.1,4:-.16+b*.5,11:27,12:13-b*22,13:-12+b*3,14:20-b*6}}],
 [2.1,x=>{const s=Math.sin(x*6),b=Math.abs(Math.cos(x*6));return{1:3-b*3,2:s*.2,4:-s*.28,11:15+s*15,12:10-b*8,13:-11+s*15,14:11-b*8}}],
 [2,(x,t,A)=>{const a=bump2(x,.08,.92),b=bump2(x,1.02,1.82),p=Math.sin(x*15)*1.6;A.mood='go';return{1:b*6,2:-.1*a+.36*b,4:-.12*a+.05*b,11:mix(mix(14,29,a),17,b),12:mix(mix(14,-14-p,a),15+p,b),13:mix(mix(-12,-29,a),9,b),14:mix(mix(16,-14-p,a),16+p,b)}}],
 [1.5,(x,t,A)=>{const u=bump2(x,.1,1.1);A.sgn='palm';A.two=1;return{1:-2*u,2:-.06*u,4:(.24+.06*Math.sin(x*9))*u,11:mix(14,28,u),12:mix(16,-1,u),13:mix(-10,-26,u),14:mix(16,0,u)}}],
 [1.9,(x,t,A)=>{const q=go(x,.12,.16),a=mix(2.5,-.62,q);A.sgn='point';A.mood='go';return{2:mix(.24,-.3,q),4:mix(.3,-.08,q),11:Math.cos(a)*34,12:Math.sin(a)*34,13:mix(12,-28,q),14:mix(-2,15,q)}}],
 [1.8,(x,t,A)=>{const s=Math.sin(x*11);A.sgn='peace';return{2:-.12+.04*s,4:.12*s,11:28+s*4,12:-14-s*3,13:-12,14:17}}],
 [2,(x,t,A)=>{const h=Math.sin(x*25);A.sgn='point';A.mood='win';return{1:Math.abs(h)*2,2:-.24+.05*h,4:-.42+.08*h,11:30,12:-6+h,13:7,14:14+h*2}}],
 [2.4,(x,t,A)=>{const u=bump2(x,.08,2.1),w=calm?0:Math.sin(x*46)*.9;A.gold=u;A.mood='go';return{1:5*u,2:-.12,4:-.2*u,11:20,12:13+w,13:-20,14:13-w}}],
 [1.9,(x,t,A)=>{const q=bump2(x,.5,1.15);return{1:3*q,2:.34*q,4:.3*q,11:mix(27,28,q),12:mix(-22,-17,q),13:-16,14:mix(14,4,q)}}],
 [2.1,(x,t,A)=>{const q=go(x,.06,.16),w=calm?0:Math.sin(x*50)*.8*q;A.mood='go';return{2:-.3*q,4:-.2*q,11:mix(16,25,q)+w,12:mix(14,-24,q),13:-21,14:12-w}}],
 [2.6,(x,t,A,still)=>{const u=bump2(x,.1,2.3);A.sgn='palm';A.two=1;return{1:still&&!calm?-6*u-3*Math.sin(x*3)*u:0,2:0,4:.08*u,11:mix(15,17,u),12:mix(14,9,u),13:mix(-12,13,u),14:mix(16,10,u)}}]];
// Win dances: the whole body, from the first moment of standing still. A.turn spins the racer round, A.roll tips them over
const DANCES=[
 // bounce and step from side to side; the arms roll, then swing
 a=>{const s=Math.sin(a*6.8),b=Math.abs(s),m=ease(sat(Math.sin(a*1.7)*4+.5)),r=a*10,u=Math.max(0,s),d=Math.max(0,-s);
  return stand({0:s*5,1:-39-b*6,2:s*.13,3:s*3,4:-s*.22,5:11+u*6,6:-6-u*10,7:-u*.35,8:-10-d*6,9:-6-d*10,10:d*.35,11:mix(18+s*13,15+9*Math.cos(r),m),12:mix(4-b*10,7+9*Math.sin(r),m),13:mix(-14+s*13,12-9*Math.cos(r),m),14:mix(9-b*8,7-9*Math.sin(r),m)})},
 // wind up, two turns, down into a freeze
 (a,t,A)=>{const c=a%3,w=bump2(c,.02,.2),q=ease(sat((c-.24)/.8)),d=go(c,1.04,.15)*(1-go(c,2.55,.3)),n=Math.sin(c*8)*d,sp=sat((c-.24)/.1)*(1-sat((c-.98)/.1));A.turn=q<1?TAU*2*q:0;
  return stand({1:mix(-44-sp*4,-23,d),2:mix(-.16*w,-.36,d),4:mix(0,.22+n*.12,d),5:mix(mix(10,4,sp),31,d),7:mix(0,-.5,d),8:mix(mix(-10,-3,sp),-8,d),11:mix(mix(15-26*w,8,sp),29,d),12:mix(mix(12,4,sp),-12+n*4,d),13:mix(mix(-12-10*w,-5,sp),-27,d),14:mix(mix(14,5,sp),21,d)})},
 // pull all the power in, then let it out
 (a,t,A)=>{const c=a%3.4,q=go(c,1,.12)*(1-go(c,3.05,.3)),w=calm?0:Math.sin(c*48)*(1-q*.6);A.gold=ease(sat(c*.7))*(.45+.55*q)*(1-go(c,3.05,.3));A.mood='go';
  return stand({1:mix(-31,-46,q),2:mix(.34,-.2,q),4:mix(.2,-.3,q),5:14,8:-14,11:mix(13,26,q)+w,12:mix(9,8,q),13:mix(-11,-26,q)-w,14:mix(11,8,q)})},
 // turn away slowly, arms folded, and one look back over the shoulder
 (a,t,A)=>{const c=a%4.4,q=ease(sat((c-.2)/1)),r=ease(sat((c-3.4)/.8)),l=go(c,1.35,.35)*(1-go(c,3.1,.25)),b=Math.sin(c*3);A.turn=r<1?Math.PI*(q+r):0;A.mood='go';A.glint=l>.9?c-1.65:-1;
  return stand({1:-43+b*.8,2:-.04-.12*l,4:.06-.5*l,5:9,8:-9,11:14,12:10+b*.6,13:7,14:12+b*.6})},
 // arms like noodles, then flat on the floor and wriggling
 (a,t,A)=>{const c=a%3.6,w=Math.sin(c*12),z=Math.cos(c*12),q=go(c,1.5,.24)*(1-go(c,3.05,.32)),s=Math.max(0,w),e=Math.max(0,-w);A.roll=1.5*q;
  return stand({0:w*3*(1-q),1:mix(-39-Math.abs(w)*4,-13-s*9,q),2:mix(.2*w,-.2*w,q),4:mix(-.34*w,-.5+.2*w,q),5:mix(12,4,q),6:mix(-6-s*8,-e*10,q)+q*34,7:q*.7,8:mix(-12,-4,q),9:mix(-6-e*8,-e*12,q)+q*34,10:q*.7,11:mix(23,12,q),12:mix(-10+20*z,-26,q),13:mix(-23,-2,q),14:mix(-10-20*z,-27,q)})},
 // one last verse, a deep bow, and the mic hits the floor
 (a,t,A)=>{const c=a%4.4,b=Math.sin(c*7),v=1-go(c,1.45,.2),q=bump2(c,1.6,2.45),d=go(c,2.7,.2),u=bump2(c,3.2,4.1);A.mic=c;A.sgn=u>.3?'palm':'';A.two=u>.3;
  return stand({1:-42-Math.abs(b)*2*v+q*4,2:mix(-.1*v+b*.04*v,.95,q),4:mix((-.2+b*.08)*v,.25,q),5:13,8:-11,11:mix(mix(mix(15,23,v),24,q),mix(31,28,u),d),12:mix(mix(mix(10,-3,v),14,q),mix(-5,0,u),d),13:mix(mix(-12,-24-b*4,v),mix(-24,-26,u),Math.max(q,u)),14:mix(mix(16,-6-b*9,v),mix(-8,0,u),Math.max(q,u))})}];
const free2=p=>!(p.out||p.stun>0||p.rope||p.slide||p.cast||p.dash>0||p.tu||p.gt||p.wr>0||p.chg>0||rides(p)||p.bats>0||p.pnc>0||!p.ground&&p.vy<-380);
// n: which of the four
function emote(p,n){const e=p.fl?.[n];if(!e||!free2(p))return;p.em=e;p.emT=0;sfx(EMOTE_SHOP[e-1].id,p)}
// called for every racer on every frame, on every screen: it ends by itself, or with the first move or hit
function emoting(p,dt){if(p.em&&((p.emT+=dt)>EMO[p.em-1][0]||!free2(p)))p.em=0;const A=p.A;A.gold=(A.gold||0)*Math.exp(-dt*9);A.turn=A.roll=0;A.glint=-1;A.mic=-1}
// what the pose of a runner turns into while an emote plays
function emotePose(p,T,t,A,still){const[d,f]=EMO[p.em-1],x=p.emT,o=ease(sat(x/.1))*(1-ease(sat((x-d+.2)/.2))),q=f(x,t,A,still);for(const i in q)T[i]=i==='1'?T[1]+q[1]*o:mix(T[i],q[i],o);if(o<.4)A.sgn=''}
// ---------- hold the button and pick one with a direction ----------
// While you hold it, your racer keeps running the way they were. SWIPE: a thumb that slides off the button on a phone
let SWIPE=0;
function pickEmote(now,q,play){const w=q.wh||={on:0,raw:{}},raw={l:now.l,u:now.up,r:now.r};let d=q===prev?SWIPE:0;if(q===prev)SWIPE=0;
 if(now.emote&&!q.emote&&!w.on)Object.assign(w,{on:1,t:tickN,l:raw.l,r:raw.r,d:0});
 if(w.on===1){d||=raw.l&&!w.raw.l?1:raw.u&&!w.raw.u?2:raw.r&&!w.raw.r?3:0;if(d||!now.emote){w.on=2;w.d=d;w.t2=tickN;play(d)}}else if(w.on===2&&!now.emote&&!raw[' lur'[w.d]])w.on=0;
 if(w.on){now.l=w.l;now.r=w.r;if(raw.u)now.up=now.jump=0}w.raw=raw}
const SLOTS4=[['Tap',0,1],['Left',-1,0],['Up',0,-1],['Right',1,0]],EMOPIC={};
// a small picture of a racer in the middle of an emote
function emoIcon(ch,e){const k=ch+'.'+e;if(EMOPIC[k])return EMOPIC[k];const c=sheet(120,120),x=c.getContext('2d'),p=demo(ch);p.em=e;p.emT=0;const at=EMO[e-1][0]*.42;for(let i=0;i<at*60;i++)animate(p,1/60,.35+i/60);x.translate(56,150);x.scale(1.12,1.12);flairBack(x,p,.35);HC='#f3f1ec';drawRacer(x,p,.35,4);HC='#fff';flairFront(x,p,.35);return EMOPIC[k]=c}
function drawWheel(t){for(const p of G.ps){const w=(p.inp?p.was:p.id===me&&!WATCH?prev:null)?.wh;if(!w?.on||p.out||tickN-w.t<8)continue;const k=ease(sat((tickN-w.t-8)/6))*(w.on===2?1-sat((tickN-w.t2)/14):1),z=Math.max(1,HS*.42);if(k<=0)continue;
 g.globalAlpha=k;SLOTS4.forEach(([,dx,dy],i)=>{const e=p.fl[i],on=w.on===2&&w.d===i,x=p.x+dx*150*z*k,y=p.y-66+dy*(i?132:122)*z*k,r=(on?56:48)*z;g.beginPath();g.arc(x,y,r+5*z,0,7);g.fillStyle='#07060c';g.fill();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=on?'#ffd42e':'#2b2140';g.fill();g.lineWidth=4*z;g.strokeStyle=e?on?'#fff':CH[p.ch].tag:'#6b6780';g.stroke();
  if(e){g.save();g.clip();g.drawImage(emoIcon(p.ch,e),x-r,y-r,r*2,r*2);g.restore()}else txt('?',x,y+14*z,40*z,'#6b6780','center',TAG)});g.globalAlpha=1}}
// ---------- what is drawn around a racer who emotes or dances. The middle of the feet is 0, 0 ----------
const flame2=(c,k,t,R,H,col)=>{c.beginPath();for(let i=0;i<9;i++){const u=i/4-1,x=u*R,h=((1-u*u)*H*.8+H*.22)*k*(calm?.85:.74+.26*Math.sin(t*(11+i%3*4)+i*2.3)),w=R*.3,s=calm?0:Math.sin(t*7+i*1.9)*R*.12;c.moveTo(x-w,2);c.bezierCurveTo(x-w*1.5,-h*.4,x-w*.4+s,-h*.55,x+s-u*R*.25,-h);c.bezierCurveTo(x+w*.5+s,-h*.55,x+w*1.5,-h*.35,x+w,2);c.closePath()}c.fillStyle=col;c.fill()};
function flairBack(c,p,t){const A=p.A,u=A.gold||0;
 if(u>.03){goldPic();c.globalAlpha=.85*u;c.drawImage(GOLD,-105,-150,210,190);c.globalAlpha=.5*u;flame2(c,.4+.6*u,t,50,176,'#ffb52e');c.globalAlpha=.65*u;flame2(c,.4+.6*u,t+1.7,34,150,'#fff0a8');c.globalAlpha=1}
 if(p.em===6){const x=p.emT-.24;if(x>0&&x<.75){c.save();c.translate(0,-48);c.fillStyle=CH[p.ch].tag;c.globalAlpha=1-x/.75;for(let i=0;i<14;i++){const a=i/14*TAU+.2,r=44+ease(sat(x*4))*26,l=r+(24+i%3*16)*ease(sat(x*5));c.beginPath();c.moveTo(Math.cos(a-.05)*r,Math.sin(a-.05)*r);c.lineTo(Math.cos(a)*l,Math.sin(a)*l);c.lineTo(Math.cos(a+.05)*r,Math.sin(a+.05)*r);c.fill()}c.restore();c.globalAlpha=1}}
 if(p.em===12)orbs(c,p,t,false)}
function orbs(c,p,t,near){const o=bump2(p.emT,.1,2.3);if(o<.03)return;for(let i=0;i<4;i++){const a=(calm?0:t*3)+i*TAU/4,z=Math.sin(a);if(z>0!==near)continue;c.globalAlpha=o;const x=Math.cos(a)*50*o,y=-46+z*13,r=7+z*2;dot(c,x,y,r+3,r+3,INK);dot(c,x,y,r,r,['#9bf25a','#35c8ee','#ff4f93','#ffd42e'][i]);dot(c,x-2,y-2,r*.35,r*.35,'#fff')}c.globalAlpha=1}
function flairFront(c,p,t){const A=p.A,f=p.face<0?-1:1,x=p.emT,hd=A.hd||[4,-96];
 // big laugh: the ha-ha-ha jumps out
 if(p.em===8)for(let i=0;i<4;i++){const u=(x-.18-i*.42)/.6;if(u<=0||u>=1)continue;c.save();c.globalAlpha=1-sat((u-.6)/.4);c.translate(f*(34+i%2*18+u*16),-104-u*30-i%2*8);c.rotate(f*(i%2?.18:-.12));c.font='400 '+(15+i%2*3)+'px Pix';c.textAlign='center';c.lineJoin='miter';c.miterLimit=2;c.lineWidth=6;c.strokeStyle='#07060c';c.strokeText('HA',0,0);c.fillStyle='#ffd42e';c.fillText('HA',0,0);c.restore()}
 // crown tip: a small crown, lifted a little and put back
 if(p.em===10){const o=bump2(x,.05,1.7),q=bump2(x,.5,1.15);if(o>.03){c.save();c.scale(f,1);crownPic(c,hd[0]*Math.abs(A.face)+q*8,hd[1]-20-q*9-(1-o)*26,.55*o,q*.5+(A.P?.[4]||0)*.6,0);c.restore()}}
 // gold charge: lightning runs into the fist
 if(p.em===11){const o=bump2(x,.2,1.75),[hx,hy]=A.hand,n=calm?0:Math.floor(t*18);if(o>.03){c.lineJoin='round';const q=[];for(let i=0;i<=7;i++){const h=((i*37+n*53)%17/17-.5)*34*(i&&i<7?1:0);q.push([hx+h,hy-i*17*o])}for(const[w,k]of[[9,INK],[5,'#ffd42e'],[2,'#fff']])line(c,q,w,k);c.globalAlpha=.8*o;star(c,hx,hy,9+(calm?0:n%3*4),'#fff3a0',3);c.globalAlpha=1}}
 if(p.em===12)orbs(c,p,t,true);
 if(A.st!=='win'||!p.dance)return;
 // a glint in the eye
 if(A.glint>0&&A.glint<.5){const k=Math.sin(A.glint/.5*Math.PI);star(c,(hd[0]+7)*A.face,hd[1]-3,17*k,'#fff',2.5)}
 if(A.mic>=0){const c0=A.mic,[hx,hy]=A.hand;if(c0<2.95){if(c0<.1)A.drop2=null;micIcon(c,hx,hy-6,.8,-.7*f)}else{const[dx,dy]=A.drop2||=[hx,hy],u=c0-2.95,T0=Math.sqrt(Math.max(1,-dy-8)/420),b=u<T0?dy+420*u*u:-8-Math.abs(Math.sin(Math.min(1,(u-T0)*3)*Math.PI))*16*Math.exp(-(u-T0)*3);micIcon(c,dx+f*Math.min(u,T0+.3)*22,b,.8,-.7*f+Math.min(u,T0+.3)*7*f)}}}
// ---------- knockout effects: about a third of the screen, for a second, behind the racers. u goes from 0 to 1 ----------
const KOFX=[
 // paint hits the wall and runs down, then dries up
 (c,u,f)=>{const o=Math.max(0,over(sat(u*5.5))),run2=ease(sat((u-.12)/.6)),z=1-ease(sat((u-.82)/.16));if(z<.02)return;c.lineCap='round';c.save();c.scale(z,z);for(const[grow,col]of[[13,INK],[0,f.col]]){c.fillStyle=c.strokeStyle=col;for(const[x,y,r,l]of f.p){const R=r*o,X=x*o,Y=y*o;if(R<1)continue;c.beginPath();c.arc(X,Y,R+grow,0,7);c.fill();
   if(Math.hypot(x,y)>130)c.fill(tube([[0,0],[X*.5,Y*.5],[X*.93,Y*.93]],v=>mix(46,r*.34,v)+grow*2));if(l){c.lineWidth=r*.3+grow*2;c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y+R+l*run2);c.stroke()}}}
  c.globalAlpha=.65;c.fillStyle='#fff';for(const[x,y,r]of f.p.slice(0,4)){c.beginPath();c.ellipse(x*o-r*.3,y*o-r*.42,r*.26*o,r*.13*o,-.6,0,7);c.fill()}c.restore()},
 // one subway car, straight through
 (c,u,f,t)=>{const s=f.dir,x=mix(-2300,2300,u)*s;c.globalAlpha=1;for(let i=0;i<9;i++){const y=-150+i*36,l=380+i*83%260;c.globalAlpha=.55*(1-Math.abs(u-.5)*1.7);c.fillStyle=i%3?'#fff':f.col;c.fillRect(Math.min(x-s*(420+i*47%190),x-s*(420+i*47%190)-s*l),y,l,i%2?5:9)}c.globalAlpha=1;c.save();c.translate(x,(calm?0:Math.sin(t*60)*3));c.scale(s,1);c.drawImage(trainPic(),-450,-170);c.fillStyle=f.col;c.fillRect(-432,52,850,20);
  c.globalAlpha=.32;poly(c,'#fff6c8',[430,60],[1000,-60],[1000,250],[430,100]);c.restore();const k=1-Math.abs(u-.47)*7;if(k>0){c.globalAlpha=1;star(c,0,0,230*ease(k),'#fff',9);star(c,0,0,140*ease(k),f.col,.01)}},
 // a speaker as tall as the station, three hits
 (c,u,f)=>{const o=over(sat(u*6))*(1-ease(sat((u-.84)/.16))),b=u*3.3%1,n=Math.floor(u*3.3),h=Math.exp(-b*5)*(u<.9?1:0),z=o*(1+h*.07);for(let i=0;i<4;i++){const q=(u-i/3.3)*1.9;if(q<=0||q>=1)continue;for(const[w,k]of[[26,INK],[14,i%2?'#fff':f.col]]){c.globalAlpha=1-q;c.lineWidth=w*(1-q)+2;c.strokeStyle=k;c.beginPath();c.arc(0,0,150+ease(q)*330,0,7);c.stroke()}}c.globalAlpha=1;if(z<.03)return;c.save();c.scale(z*1.3,z*1.3);
  rect(c,-150,-215,300,430,'#1b1826',26,13);rect(c,-128,-193,256,386,'#2b2738',18,6);for(const[x,y]of[[-118,-183],[118,-183],[-118,183],[118,183]])dot(c,x,y,8,8,'#8b90a6');for(const[y,r]of[[-112,58],[72,104]]){dot(c,0,y,r+10,r+10,INK);dot(c,0,y,r,r,'#4b4660');dot(c,0,y,r*.82,r*.82,'#14111d');dot(c,0,y,r*(.55+h*.16),r*(.55+h*.16),f.col);dot(c,0,y,r*(.26+h*.12),r*(.26+h*.12),INK);dot(c,-r*.12,y-r*.14,r*.07,r*.05,'#fff')}c.restore()},
 // everything bends towards the middle, and it snaps shut
 (c,u,f,t)=>{const o=ease(sat(u*4))*(1-ease(sat((u-.8)/.16))),R=175*o+(calm?0:Math.sin(t*20)*4*o),s=calm?0:u*9;if(R>4){goldPic();for(let i=0;i<5;i++){const a=i/5*TAU+s,q=[];for(let j=0;j<=12;j++){const v=j/12,r=R*(1.02+v*1.35),b=a-v*2.1;q.push([Math.cos(b)*r,Math.sin(b)*r*.8])}for(const[w,k]of[[34,INK],[22,i%2?'#a06be0':f.col],[7,'#fff']]){c.fillStyle=k;c.fill(tube(q,v=>w*(1-v)*o))}}
   c.lineWidth=16*o;c.strokeStyle='#d9b8ff';c.beginPath();c.ellipse(0,0,R*1.05,R*.95,0,0,7);c.fillStyle='#05030a';c.fill();c.stroke()}
  for(let i=0;i<18;i++){const v=(u*1.7+i*.31)%1,a=i*2.4+s*.5,r=mix(430,R*.9,v*v);if(u>.8)break;c.globalAlpha=v;dot(c,Math.cos(a)*r,Math.sin(a)*r*.8,9*(1-v*.6),9*(1-v*.6),i%3?'#d9b8ff':f.col)}c.globalAlpha=1;
  if(u>.84){const q=(u-.84)/.16;c.globalAlpha=1-q;c.lineWidth=18*(1-q)+2;c.strokeStyle='#fff';c.beginPath();c.arc(0,0,30+ease(q)*360,0,7);c.stroke();c.globalAlpha=1}}];
let TPIC=null;
function trainPic(){if(TPIC)return TPIC;const c=(TPIC=sheet(910,290)).getContext('2d');c.translate(10,10);rect(c,60,196,170,44,'#2c2833',14,9);rect(c,640,196,170,44,'#2c2833',14,9);for(const x of[95,195,675,775])ink(c,ball(x,238,25),'#8b90a6',8);
 ink(c,hard([[6,204],[6,30],[30,6],[800,6],[858,26],[884,96],[884,204]]),'#dfe3ea',11);rect(c,16,14,780,20,'#aab0c2',8,.01);for(let i=0;i<5;i++)rect(c,40+i*150,54,96,78,'#ffe9a0',12,8);for(const x of[142,292,442,592])rect(c,x+2,50,40,150,'#aab0c2',6,6);rect(c,784,48,72,74,'#8fdcff',12,8);dot(c,860,150,14,14,INK);dot(c,860,150,9,9,'#fff8c0');return TPIC}
// one drop of paint: the first six are the middle
const blot=(i,a,r,s,l)=>{const d=i<6?30+r*70:170+r*230;return[Math.cos(a)*d*1.15,Math.sin(a)*d*.75,i<6?88+s*50:13+s*s*42,i<14&&i%2?80+l*170:0]};
// where a racer went out, and who did it. The effect stays with the picture, because the race runs on
function koShow(q){const b=seatOf(blame(q)-1),n=b?.fl?.[4];if(!n)return;const r=Math.random,p=[];const n0=r()*7;for(let i=0;i<22;i++)p.push(blot(i,n0+i*2.4,r(),r(),r()))
 G.fx.push({x:0,y:0,vx:0,vy:0,gr:0,t:0,d:1.15*SPD,kind:'kofx',n:n-1,p,col:CH[b.ch].tag,dir:q.x<G.cx?1:-1,ox:num(q.x-G.cx,-VW*.33,VW*.33),oy:num(q.y-60-G.cy,-VH*.24,VH*.2)});sfx(KO_SHOP[n-1].id)
 // a computer is proud of itself
 if(b.bot&&b.local&&Math.random()<.6)b.emo9=.5}
// in the menus: dance on the spot, and hear it start
function dances(v,n,dt,t){Object.assign(v,{dance:n,face:1,vx:0,vy:0,y:0,ground:true});for(const e of animate(v,dt,t,true))if(e.startsWith('dn_'))sfx(e)}
// computers: now and then before the start, and after they knocked somebody out
function showOff(dt){for(const p of G.ps)if(p.bot&&p.local&&p.emo9>0&&(p.emo9-=dt)<=0)fire({k:'emo',by:p.id,i:Math.random()*4|0})}
// ---------- sounds ----------
Object.assign(SFX,{
 em_nod(){tone(190,260,.09,'triangle',.4);tone(210,170,.13,'triangle',.4,.12)},
 em_bop(){for(let i=0;i<4;i++){thump(92,.13,.6,i*.42);hiss(.05,3200,.25,3200,1,i*.42+.21)}},
 em_lean(){for(let i=0;i<4;i++)hiss(.12,900+i%2*500,.3,700,2,i*.5);run([57,60,64,60],.25,.2,'triangle',.12)},
 em_flex(){tone(110,170,.22,'square',.14);tone(150,100,.2,'square',.12,.3);thump(70,.25,.8,.98)},
 em_shrug(){tone(330,470,.13,'triangle',.3);tone(420,250,.24,'triangle',.3,.17)},
 em_pose(){hiss(.24,700,.4,3600,1.4);thump(60,.4,1,.26);bell(1568,.6,.16,.27)},
 em_wave(){bell(880,.25,.2);bell(1175,.35,.2,.13)},
 em_laugh(){for(let i=0;i<5;i++)tone(330-i*16,225-i*10,.13,'sawtooth',.16,i*.19,.02)},
 em_aura(){wob(90,240,1.9,'sawtooth',.13,17,60,0,.3);hiss(2,300,.4,1500,.8,0,.3);thump(48,.8,.8)},
 em_crown(){run([72,76,79],.09,.3,'triangle',.14);bell(1760,.4,.12,.55)},
 em_spark(){for(let i=0;i<9;i++)crack(.06,2600+i%3*900,.4,.2+i*.14);tone(1200,90,.5,'sawtooth',.16,.18)},
 em_zen(){bell(523,1.8,.22,0,2,.6);bell(784,1.6,.14,.3,2,.6)},
 dn_bounce(){run([57,57,60,57,62,60],.16,.24,'square',.1);for(let i=0;i<6;i++)thump(80,.12,.6,i*.23)},
 dn_spin(){hiss(.8,500,.45,2600,1.2,.2,.1);thump(55,.5,1.1,1.05);run([69,72,76],.07,.3,'triangle',.14,1.1)},
 dn_flare(){wob(70,200,1,'sawtooth',.14,15,50,0,.2);thump(44,1.1,1.2,1);hiss(1.4,500,.5,2400,.7,1);bell(1047,1.2,.15,1.02)},
 dn_turn(){tone(98,92,1.3,'triangle',.3,0,.1);bell(2093,.9,.17,1.6,2,.8)},
 dn_flop(){for(let i=0;i<5;i++)wob(170+i%2*110,300-i%2*110,.22,'triangle',.26,9,90,i*.26);thump(90,.25,.9,1.55);tone(240,120,.2,'sine',.3,1.6)},
 dn_bow(){claps(1.4,.12,1.5);thump(130,.1,.8,3.25);hiss(.5,1500,.4,900,3,3.27);run([64,67,71],.12,.4,'triangle',.12)},
 ko_graffiti(){hiss(.5,2600,.7,1100,.8);hiss(.2,420,1,1500,2,.05);tone(130,320,.16,'sine',.4,.05);tone(300,120,.5,'sine',.14,.3)},
 ko_train(){hiss(1.1,260,1,900,.6,0,.25);for(const w of[0,.13,.42,.55])thump(80,.13,.9,w+.12);for(const f of[311,392])wob(f,f*.86,.9,'sawtooth',.11,6,12,.05,.05)},
 ko_bass(){for(let i=0;i<3;i++){thump(52,.42,1.5,i*.35);crack(.05,1500,.35,i*.35)}},
 ko_hole(){wob(320,42,1.1,'sawtooth',.17,11,80,0,.05);hiss(1.1,2400,.5,180,1.2);thump(44,.6,1.3,1.02);bell(740,.5,.1,1.04)}});
Object.assign(LOUD,{em_nod:.87,em_bop:.44,em_lean:2.02,em_flex:.27,em_shrug:.89,em_pose:.19,em_wave:.79,em_laugh:1.97,em_aura:.25,em_crown:1.04,em_spark:1.15,em_zen:.52,dn_bounce:.68,dn_spin:.28,dn_flare:.25,dn_turn:.56,dn_flop:.33,dn_bow:.62,ko_graffiti:.78,ko_train:.64,ko_bass:.38,ko_hole:.49});
