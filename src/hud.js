// ---------- the race screen: players and wins on top, clock and knockouts at the right, your place and bars below ----------
const pix=(s,x,y,z,col='#fff',al='left')=>{s=s.toUpperCase();g.font='400 '+z+'px Pix';g.textAlign=al;g.lineJoin='miter';g.miterLimit=2;g.lineWidth=Math.max(3,z*.32);g.strokeStyle='#07060c';g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)},
 frame2=(x,y,w,h,col)=>{g.fillStyle='#07060cd9';g.fillRect(x,y,w,h);g.lineWidth=3;g.strokeStyle=col;g.strokeRect(x+1.5,y+1.5,w-3,h-3)};
// a bar cut into blocks, q of it full
function segs(x,y,w,n,q,col){g.fillStyle='#fff';g.fillRect(x,y,w,20);g.fillStyle='#07060c';g.fillRect(x+3,y+3,w-6,14);const s=(w-8)/n;for(let i=0;i<n;i++){const k=sat(q*n-i);g.fillStyle='#ffffff1c';g.fillRect(x+5+i*s,y+5,s-2,10);if(k>.04){g.fillStyle=col;g.fillRect(x+5+i*s,y+5,(s-2)*k,10)}}}
const frame3=(x,y,s,col,t)=>{const o=calm?0:Math.sin(t*14)*3;g.lineWidth=5;g.strokeStyle=col;g.strokeRect(x-4-o,y-4-o,s+8+o*2,s+8+o*2)};
const BODIES=[],bodyIcon=ch=>{if(BODIES[ch])return BODIES[ch];const c=sheet(110,164),x=c.getContext('2d'),p=demo(ch);for(let i=0;i<40;i++)animate(p,1/60,.35);x.translate(55,157);HC='#f3f1ec';drawRacer(x,p,.35,4);HC='#fff';return BODIES[ch]=c};
// Where everything goes. On a phone held sideways the stick and the buttons take the bottom corners, so the row sits between them and the map moves up
let LAY={};
function layout(w,tall){const W=VW/HS,H=VH/HS,u=W/w,cx=(innerWidth-w)/2,low=touchUI()&&!tall,small=W<900,e=small?10:24,x0=low?Math.max(14,(172-cx)*u):e,x1=W-(low?Math.max(14,(282-cx)*u):e),pz=small||low?38:56,is=small||low?62:96,mw=small?112:low?140:180,mh=num(mw*MH/MW,mw*.34,mw*.7),pad=Math.max(e,tall?0:(122-cx)*u),by=H-(small?12:26);
 const bx=x0+pz*2+(low?is+14:0)+18,room=Math.min(540,(low?x1:x1-is-mw-44)-bx),bw=room*.6-10,item=low?[x0+pz*2+10,by-is]:[x1-is,by-is],my=Math.max(88,64*u),map=low?[my+mh>(innerHeight-272)*u?Math.min(W-14-mw,(innerWidth-cx-186)*u-mw):W-14-mw,my]:[x1-is-16-mw,by-mh];
 LAY={W,H,low,small,e,x0,pz,is,mw,mh,by,item,map,b:[bx,bw],s:[bx+bw+20,room*.4-10],clock:W-pad,feed:low?[map[0]-12,my+16]:[W-e,small?64:100]}}
const ORD=['1st','2nd','3rd','4th'],MEDAL=['#ffd42e','#dfe6f2','#ff9a45','#ff6b78'];
const spot2=p=>1+G.ps.filter(q=>q!==p&&!q.out&&!q.dummy&&q.prog>p.prog).length;
// who sent this racer out: 0 is nobody, 1 to 4 a seat. Only their own machine knows who hit them last, so it travels with every update
const blame=p=>p.local?p.last?.by&&p.last.by!==p&&G.time-p.last.t<4*SPD?p.last.by.i+1:0:p.zb|0,seatOf=i=>G.ps.find(p=>p.i===i);
function knocked(q){fell(q);(G.feed||=[]).unshift({a:seatOf(blame(q)-1),b:q,t:G.time});G.feed.length=Math.min(G.feed.length,3)}
const named=p=>(p.id===me&&KO!==2?'You':p.name).slice(0,10);
const ga=v=>{g.globalAlpha=v*SEE[SET.see]};
function hud(T,t,m,soon){const{W,H,low,small,e,pz,is,mw,mh,by}=LAY;g.save();g.scale(HS,HS);ga(1);const L1=lone(),run=T>=0;
 if(RIDE)rideHud();
 else if(PARK);
 else if(L1){pix('Lap',e,38,11,'#35c8ee');pix((Math.max(0,T-G.lapAt)/SPD).toFixed(1),e,68,24,'#ffd42e');pix(G.best?'Best '+G.best.toFixed(2):'No best yet',e,90,10,'#c4cede')}
 else{const n=G.ps.length,two=G.mode===2,L4=two?[...G.ps].sort((a,b)=>a.tm-b.tm):G.ps,cw=Math.min(195,((small?LAY.clock-76:LAY.clock-150)-e)/n-14),thin=cw<150,h=thin?46:62;
  L4.forEach((p,i)=>{const x=e+i*(cw+14)+(two?p.tm?6:-6:0)*(small?.5:1),y=14,c=p.out?'#767b72':COL[p.i%4],tx=x+(thin?38:62);frame2(x,y,cw,h,c);ga(p.out?.45:1);const k=(thin?.27:.4)*(p.out?1:1),im=bodyIcon(p.ch);g.drawImage(im,x+(thin?6:10),y+h-3-im.height*k,im.width*k,im.height*k);ga(1);seatMark(g,p.i,x+4,y+4,thin?8:10,c);
   pix(named(p),tx,y+(thin?20:26),Math.min(thin?9:11,(x+cw-10-tx)/named(p).length),p.out?'#9aa09a':'#fff');
   const hot2=p.id===G.cr?.h;if(p.out)pix(G.mode===1?'Back '+Math.max(1,Math.ceil((SITOUT-T+p.outAt)/SPD)):'Out',tx,y+(thin?36:47),thin?9:11,'#ff6b78');else if(G.mode===1){pix((p.hold||0).toFixed(p.hold<100?1:0),tx,y+(thin?38:50),thin?12:16,hot2?'#ffd42e':'#fff');const X=x+cw-(thin?16:24),Y=y+(thin?33:42);if(hot2){crownPic(g,X,Y,thin?.3:.46,0,t);crownSign(X-(thin?17:29),Y,thin?6:9,false,t)}else if(chases(p))crownSign(X,Y,thin?6:9,true,t)}else for(let k=0;k<(G.goal>1?G.goal:0);k++){const s=Math.min(thin?9:13,(x+cw-tx-6)/G.goal-4),X=tx+k*(s+4),Y=y+(thin?27:35);g.lineWidth=2;g.strokeStyle=k<p.score?c:'#ffffff70';g.strokeRect(X+1,Y+1,s-2,s-2);if(k<p.score){g.fillStyle=c;g.fillRect(X,Y,s,s)}}
   // friends on one screen: what each of them is holding sits under their box
   if(p.inp&&!p.out){frame2(x,y+h+4,cw,34,c);if(p.item)itemIcon(g,p.item,x+20,y+h+21,.5,t);segs(x+38,y+h+11,cw-76,6,p.meter,p.mute?'#6b778a':'#ffd42e');ga(p.spc?.3:1);specialIcon(g,p.ch,x+cw-19,y+h+21,.48,t);ga(1)}});
  pix(G.goal>1?'Round '+(G.n+1):KINDS[G.mode||0],LAY.clock,26,small?8:11,'#35c8ee','right');const s=G.mode===1?Math.ceil(num(CROWNT-Math.max(0,T),0,CROWNT)/SPD):Math.max(0,T)/SPD|0;pix(String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0'),LAY.clock,small?50:62,small?17:26,(G.mode===1?s<11:closing(s*SPD)>=SHUT)&&Math.floor(t*2)%2&&!calm?'#ff6b78':'#ffd42e','right');
  (G.feed||[]).forEach((f,i)=>{const o=sat((7-(T-f.t)/SPD)*2);if(!o||T<f.t)return;const z=small||low?8:11,y=LAY.feed[1]+i*z*1.9;ga(o);let x=LAY.feed[0];const w=(s,c)=>{pix(s,x,y,z,c,'right');x-=g.measureText(s).width+z*.8};w(named(f.b),COL[f.b.i%4]);w('>>','#fff');w(f.a?named(f.a):'Frame',f.a?COL[f.a.i%4]:SLIME);ga(1)})}
 // the whole loop, with everyone on it
 if(VW>2000&&!RIDE&&!L1||L1&&!small&&!PARK){const[x,y]=LAY.map,mx=v=>x+9+v*(mw-18)/MW,my=v=>y+7+v*(mh-14)/MH;frame2(x,y,mw,mh,'#35c8ee');g.strokeStyle='#5fd8ff';g.lineWidth=small||low?3:4;g.lineJoin='miter';g.beginPath();PATH.forEach(([a,b])=>g.lineTo(mx(a),my(b)));g.stroke();for(const p of G.ps)if(p!==m&&!p.out&&!p.dummy&&!(p.ghost>0))seatMark(g,p.i,mx(p.x),my(p.y),5);if(m&&!m.out)seatMark(g,m.i,mx(m.x),my(m.y),7)}
 if(m&&!m.out){G.bar=(G.bar??m.meter)+(m.meter-(G.bar??m.meter))*Math.min(1,.2*HD);if(m.item!==G.had){G.had=m.item;G.hadAt=t}
  // your place, big enough to read without looking down
  if(!L1&&!RIDE&&G.ps.length>1&&!G.ps[1].dummy){const n=run?G.mode===1?1+G.ps.filter(q=>q.hold>m.hold+.05).length:spot2(m):0;if(n&&n!==G.rank){G.rank=n;G.rankAt=t}const k=calm?1:1+Math.max(0,1-(t-(G.rankAt??-9))/.25)*.5,c=MEDAL[(G.rank||1)-1];if(G.rank&&run){g.save();g.translate(LAY.x0,by);g.scale(k,k);pix(String(G.rank),0,0,pz,c);pix(ORD[G.rank-1].slice(1),pz*1.06,0,pz*.4,c);g.restore()}}
  const[bx,bw]=LAY.b,[sx,sw]=LAY.s,z=small||low?8:11,y=by-20,mx=pace(m)>=MAXV*.985,q=1-m.spc/SPECIAL[m.ch][1],on=!m.spc,key=touchUI()||DEV==='pad'?'':' '+keyLetter('sp');if(on&&G.spOn===false)G.spAt=t;G.spOn=on;
  pix(m.mute?'Muted':'Boost',bx,y-7,z,m.mute?'#ff6b78':'#fff');if(mx)pix(bw>190?'Max speed':'Max',bx+bw,y-7,z,Math.floor(t*8)%2||calm?'#ff86c0':'#ffd42e','right');segs(bx,y,bw,10,G.bar,m.mute?'#6b778a':G.bar<.12?'#ff6b78':'#ffd42e');
  pix('Special',sx,y-7,z);if(sw>150||on)pix(on?sw>150?'Ready'+key:'':String(Math.ceil(m.spc/SPD)),sx+sw,y-7,z,on?'#9bf25a':'#c4cede','right');const fl=on&&!calm&&t-(G.spAt??-9)<.4&&Math.floor(t*16)%2;segs(sx,y,sw,6,q,fl?'#fff':on?'#9bf25a':'#4d8a34');
  // what you are holding: tap to throw it, hold to charge it. The box fills up from the bottom
  const[ix,iy]=LAY.item,pw=m.pow,big=is>80,col=pw===1?Math.sin(t*30)>0||calm?'#ffd42e':'#fff':m.mute?'#ff6b78':m.item?'#ffd42e':'#767b8c';frame2(ix,iy,is,is,col);if(pw>0){g.fillStyle=pw<1?'#ff8a3c':col;g.fillRect(ix+4,iy+is-4-(is-8)*pw,is-8,(is-8)*pw)}
  const pull=canPull(m)&&mate(m),pop1=calm?1:1+Math.max(0,1-(t-G.hadAt)/.22)*.7;if(pull){const z2=is-14;g.drawImage(headIcon(pull.ch),ix+7,iy+(big?-6:7),z2,z2);frame3(ix,iy,is,'#3fd07c',t)}else if(m.item)itemIcon(g,m.item,ix+is/2,iy+is*(big?.42:.5),(big?1:.8)*pop1,t);
  if(pull)pix('Pull'+(big&&DEV!=='pad'&&!touchUI()?' '+keyLetter('item'):''),ix+is/2,iy+is-(big?10:6),8,'#9bf25a','center');else if(big)pix(m.mute?'Muted':pw===1?'Let go':pw>.15?'Charge':m.item?keyLetter('item').length<3&&DEV!=='pad'?STRONG.test(m.item)?'Hold '+keyLetter('item'):'Use '+keyLetter('item'):STRONG.test(m.item)?'Hold':'Use':HR===3?'Boost':'Empty',ix+is/2,iy+is-10,8,m.item?'#fff':'#767b8c','center');
  if(m.item&&!small&&!pull)pix(ITEMS[m.item],Math.min(ix+is,W-e),iy-8,z,'#fff',low?'left':'right')}
 g.globalAlpha=1;tutor(m,t,Math.min(.05,HD/60),W,by-(small||low?54:92),small||low?9:13);
 // tricks and hits in a row
 if((m||KO===2)&&T>0){const q=T-(G.stT??-9),o=sat((1.7*SPD-q)*3),n=G.stC||0,y=H*(low||small?.42:.5),k=calm?1:1+Math.max(0,1-q/.16)*.45;if(o){g.globalAlpha=o;if(n>1){const z=small||low?26:44;g.save();g.translate(e,y);g.scale(k,k);pix(String(n),0,0,z,'#ff86c0');g.restore();pix('Combo',e,y+20,small||low?9:12,'#ff86c0')}pix('+'+G.stN,e,y+(n>1?40:0),small||low?9:12,'#ffd42e');g.globalAlpha=1}}
 const word=(s,y,z,col,k=1,o=1,cx=W/2,room=W)=>{if(o<=0)return;g.font='400 '+z+'px Pix';const f=Math.min(1,(room-30)/g.measureText(s).width)*k;g.save();g.globalAlpha=o;g.translate(cx,y);g.scale(f,f);pix(s,0,z*.09,z,shade(col,.5),'center');pix(s,0,0,z,col,'center');g.restore()},
  band2=(y,h,k,col)=>{if(k<=0)return;h*=k;g.fillStyle='#07060cd0';g.fillRect(0,y-h/2,W,h);g.fillStyle=col;g.fillRect(0,y-h/2-3,W,3);g.fillRect(0,y+h/2,W,3)};
 if(T<0){const q=1-(-T%1||1),y=H*.36,v=sat((-T-2.62)/.38);if(!L1&&!RIDE){word(G.goal>1&&(G.n||!G.mode)?'Round '+(G.n+1):KINDS[G.mode],y-104,18,'#35c8ee',1,sat((3+T)*4));const nw=!G.n&&HINT()||MAP.news?.[act()];if(nw&&(G.act||!G.n))word(nw,y+52,16,'#ffb52a',1,sat((3+T)*4))}
  word(String(Math.ceil(-T)),y,96,'#ffd42e',calm?1:q<.18?mix(1.6,1,ease(q/.18)):1-Math.max(0,q-.82)*.8,sat((1-q)*7));if(v){g.globalAlpha=v;g.fillStyle=INK;g.fillRect(0,0,W,H);g.globalAlpha=1}}
 else if(T<.8)word('Go!',H*.36,96,'#9bf25a',calm?1:1+Math.max(0,.2-T)*3,sat((.8-T)*5));
 else if(G.msgT>0){const a=T-(G.msgAt??T),k=calm?1:Math.min(sat(a/.12),sat(G.msgT*6)),b=G.cards?.[0]?.box,l=b?b[0]:0,r=b?1-b[1]:0,side2=!b||Math.max(l,r)>.35,cut=l>.5&&G.cuts.length?.26:0,room=b&&side2?(Math.max(l,r)-cut)*W:W,y=side2?H*.27:Math.min(b[2]*H+44,H*.66);band2(y,small?44:62,k,'#ffd42e');if(k>.5)word(G.msg,y+(small?7:10),small?15:22,'#ffd42e',calm?1:a<.2?mix(1.25,1,sat((a-.06)/.14)):1,1,b&&side2?l>r?cut*W+room/2:W-room/2:W/2,room)}
 if(soon&&T>0&&G.msgT<=0&&(!bigSoon(T)||bigNear())&&(Math.floor(t*4)%3||calm)){band2(H*.2,small?32:42,1,'#ff5a4f');word(bigSoon(T)?MAP.big.say:'Train coming',H*.2+(small?5:7),small?11:15,'#fff')}
 if(!m&&!WATCH&&!RIDE&&KO!==2&&!G.ps.some(p=>p.id===me)){frame2(W/2-88,H-52,176,34,'#35c8ee');pix('Watching',W/2,H-29,12,'#fff','center')}
 g.restore();g.globalAlpha=1;if(!WATCH){chanceFrame(m);feel()}}
// how far along the first ride you are, in place of the clock
function rideHud(){frame2(14,14,300,62,'#9bf25a');pix(LESSON[RIDE.i],28,42,12,'#9bf25a');for(let i=0;i<8;i++){g.fillStyle=i<RIDE.i||RIDE.done?SLIME:i===RIDE.i?'#ffd42e':'#ffffff2c';g.fillRect(28+i*33,54,27,10)}}
// anyone outside the frame: their face at the edge, an arrow to where they are, and the time they have left to get back in
function strays(z){if(!G.ps.some(p=>p.off>.05&&!p.out)||G.phase!=='run')return;const w=VW/2*z-90*HS,h=VH/2*zy(z)-90*HS;for(const p of G.ps){if(p.out||!(p.off>.05))continue;const s=HS*(p.id===me?1.5:1),X=p.x-G.cx,Y=p.y-60-G.cy,edge2=LAY.low?Math.min(w,VW/2-(LAY.x0+50)*HS):w,x=VW/2+num(X,-edge2,edge2),y=VH/2+num(Y,-h,h),k=sat(1-p.off/GRACE),c=COL[p.i%4],a=Math.atan2(VH/2+Y-y,VW/2+X-x);
 if(Math.hypot(VW/2+X-x,VH/2+Y-y)>60){g.save();g.translate(x,y);g.rotate(a);ink(g,hard([[50*s,-15*s],[74*s,0],[50*s,15*s]]),c,6);g.restore()}
 ink(g,ball(x,y,40*s),'#07060c',7);g.drawImage(headIcon(p.ch),x-31*s,y-31*s,62*s,62*s);g.lineWidth=9*s;g.strokeStyle=k<.4?'#ff4b3e':c;g.beginPath();g.arc(x,y,40*s,-Math.PI/2,-Math.PI/2+TAU*k);g.stroke();seatMark(g,p.i,x-32*s,y-32*s,11*s);pix((GRACE-p.off>0?(GRACE-p.off)/SPD:0).toFixed(1),x,y+66*s,18*s,k<.4?'#ff8a7a':'#ffd42e','center')}}
