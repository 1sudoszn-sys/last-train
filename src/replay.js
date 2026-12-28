// ---------- the replay card: what put you out, in slow motion, with a tip for next time ----------
// The last second and a bit is kept as light copies of the race. The replay runs those copies through the same drawing as the race itself.
const KEEP=1.15,REC=[];
function record(){if(lone()||G.phase!=='run'||G.time<0){REC.length=0;return}const ids=o=>({...o,by:o.by?.id,q:o.q?.id,p:o.p?.slice()}),own=o=>({...o});
 if(!(REC.at(-1)?.time>G.time-1/31)){REC.push({n:G.n,box:G.box.slice(),part:G.part.slice(),brk:G.brk,big:G.big,bigT:G.bigT,eng:G.eng,act:G.act,rub:G.rub.map(own),mode:G.mode,goal:G.goal,cr:G.cr&&{...G.cr},duet:G.duet&&{a:G.duet.a.id,b:G.duet.b.id,t:G.duet.t},time:G.time,cx:G.cx,cy:G.cy,stop:G.stop&&{...G.stop},ps:G.ps.map(({A,tr,wn,last,...p})=>({...p,gt:p.gt&&{...p.gt,by:p.gt.by?.id},hk:p.hk&&{...p.hk}})),atk:G.atk.map(ids),fly:G.fly.map(ids),pulse:G.pulse.map(ids),rings:G.rings.map(own),merch:G.merch.map(own),fires:G.fires.map(own),zones:G.zones.map(own)});keepShot(REC.at(-1));while(REC[0].time<G.time-KEEP)REC.shift()}
 // half a second after something lands, that is the clip to show if it turns out to be the end
 for(const p of G.ps)if((p.id===me||p.inp)&&p.last&&!p.last.clip&&G.time>p.last.t+.45)p.last.clip=REC.slice()}
const JOKE={wall:['That wall never saw you coming. You never saw it either.','You stopped to enjoy the artwork.','No parking on the platform.'],tank:['A full tank of boost, and nowhere to be.','You were saving that boost for a special day.'],item:['That power-up was still in the wrapper.'],high:['Lovely view up there. The race was downstairs.'],low:['Wrong floor. The race was upstairs.'],
 any:['The train left. You were still tying your shoes.','Scenic route. Nice views?','You let them win. Very kind.','The others say hi, from very far away.','Next train in two minutes.','You had one job. It was running.']};
let joked='';
function joke(p,clip){const v=clip.reduce((n,s)=>n+Math.hypot(...['vx','vy'].map(k=>s.ps[p.i]?.[k]||0)),0)/(clip.length||1),up=p.y-G.cy,k=up<-VH*.46?'high':up>VH*.46?'low':v<230?'wall':p.item&&Math.random()<.6?'item':p.meter>.9&&Math.random()<.6?'tank':'any',l=JOKE[k].filter(s=>s!==joked);return joked=l[Math.random()*l.length|0]||JOKE.any[0]}
// called as a racer goes out
function replay(p){if(!(p.id===me&&KO!==2||p.inp)||lone())return;const L=p.last&&G.time-p.last.t<4&&WHY[p.last.k]?p.last:null,clip=L?.clip||REC.slice();if(clip.length<8)return;const from=L?.by&&L.by!==p?' from '+L.by.name:'';
 (G.cards||=[]).push({id:p.id,name:p.name,col:CH[p.ch].tag,clip,hit:L?L.t:clip.at(-1).time,title:L?WHY[L.k][0]+from:'Fell behind',tip:L?WHY[L.k][2]:joke(p,clip),lost:!L,t:-.25});G.cards=G.cards.slice(-3)}
// real seconds into the replay -> the moment of the race. Slow, and it holds its breath as the hit lands
const SLOW=.6,HANG=.22,moment=(c,u)=>{const a=(c.hit-c.clip[0].time)/SLOW;return u<a?c.clip[0].time+u*SLOW:u<a+HANG&&!c.lost?c.hit:c.hit+(u-a-(c.lost?0:HANG))*SLOW};
const span=c=>(c.clip.at(-1).time-c.clip[0].time)/SLOW+(c.lost?.2:HANG);
// puts the race back the way it was at T, between two kept moments
const blank=a=>({quiet:1,fx:[],pops:[],cuts:[],phase:'run',shake:0,sm:0,msgT:0,ps:a.ps.map(()=>({}))});
function relive(F,a,b,k,T){F.ps.length=Math.min(F.ps.length,a.ps.length);a.ps.forEach((s,j)=>{const p=F.ps[j]||(F.ps[j]={});Object.assign(p,s);const q=b.ps.find(q=>q.id===s.id);if(q&&Math.hypot(q.x-p.x,q.y-p.y)<150){p.x=mix(p.x,q.x,k);p.y=mix(p.y,q.y,k)}});
 const at=id=>F.ps.find(p=>p.id===id),link=(o,l)=>({...o,by:at(o.by),q:at(o.q),t:o.t+l*(T-a.time)});Object.assign(F,{time:T,box:a.box,part:a.part,brk:a.brk,mode:a.mode,goal:a.goal,cr:a.cr,duet:a.duet&&at(a.duet.a)&&at(a.duet.b)?{a:at(a.duet.a),b:at(a.duet.b),t:a.duet.t}:null,big:a.big,bigT:a.bigT,eng:a.eng,act:a.act,rub:a.rub,stop:a.stop,atk:a.atk.map(o=>link(o,1)).filter(o=>o.by&&o.t<o.m.c+o.m.d),fly:a.fly.map(o=>link(o,-1/SPD)).filter(o=>o.by&&o.q),pulse:a.pulse.map(o=>link(o,1/SPD)).filter(o=>o.by),rings:a.rings,merch:a.merch,fires:a.fires,zones:a.zones})}
function scene2(c,x,y,w,h,dt,t){const T=Math.min(moment(c,Math.max(0,calm?(c.hit-c.clip[0].time)/SLOW:c.t)),c.clip.at(-1).time),i=num(c.clip.findIndex(s=>s.time>T)-1,0,c.clip.length-2),a=c.clip[i<0?c.clip.length-2:i],b=c.clip[c.clip.indexOf(a)+1],k=sat((T-a.time)/(b.time-a.time||1)),F=c.F||=blank(a);
 const step=Math.max(0,T-(c.was??T));c.was=T;relive(F,a,b,k,T);const me2=F.ps.find(p=>p.id===c.id);if(!me2)return;
 if(!c.lost&&!c.done&&T>=c.hit){c.done=1;F.fx.push({x:me2.x,y:me2.y-40,vx:0,vy:0,gr:0,r:210,t:0,d:.7,kind:'wave',col:'#ff4b3e'})}
 // stay on the racer, and lean in as it lands
 const X=me2.x+(c.lost?120*(me2.vx<0?-1:1):0),Y=me2.y-125;c.X=c.X===undefined?X:mix(c.X,X,Math.min(1,dt*9));c.Y=c.Y===undefined?Y:mix(c.Y,Y,Math.min(1,dt*9));const W=mix(880,660,c.lost?0:ease(sat(1-Math.abs(T-c.hit)/.3))),H=W*h/w,z=w/W,L=c.X-W/2,U=num(c.Y-H/2,0,MH-H),keep=[G,VW,VH,HD];
 F.cx=L+W/2;F.cy=U+H/2;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);g.scale(z,z);g.fillStyle=DARK;g.fillRect(0,0,W,H);g.translate(-L,-U);
 try{G=F;VW=W;VH=H;HD=step*60/SPD;world(step/SPD,t,me2,L,U,(a,b,w,h)=>a+w>L-60&&a<L+W+60&&b+h>U-60&&b<U+H+60)}finally{[G,VW,VH,HD]=keep}
 // when nobody hit you, show the edge of the frame leaving you behind
 if(c.lost){const Z=zoneAt(T),cx=mix(a.cx,b.cx,k),cy=mix(a.cy,b.cy,k),q=new Path2D;q.rect(L,U,W,H);q.rect(cx+VW/2*Z,cy-VH/2*zy(Z),-VW*Z,VH*zy(Z));g.fillStyle='#4a9a2a90';g.fill(q,'evenodd');for(const[l,s]of[[20,INK],[10,SLIME]]){g.strokeStyle=s;g.lineWidth=l;g.strokeRect(cx-VW/2*Z,cy-VH/2*zy(Z),VW*Z,VH*zy(Z))}}
 g.restore()}
// one card at a time, in a corner with nobody running through it
function drawCards(dt,t){const c=G.cards?.[0];if(!c)return;const S=HS*num(VW/HS/900,.8,1.15),W=VW/S,H=VH/S,w=Math.min(430,W-28),h=w*.5,TH2=84,full=span(c),rect2=k=>[k%2?W-w-16:16,k<2?Math.min((k%2?LAY.low?200:150:KO===2?126:96)*HS/S,H-h-TH2-10):H-h-TH2-16-(LAY.is+40)*HS/S],busy=([x,y])=>G.ps.some(p=>{if(p.out)return false;const X=(p.x-G.cx+VW/2)/S,Y=(p.y-40-G.cy+VH/2)/S;return X>x-60&&X<x+w+60&&Y>y-70&&Y<y+h+TH2+70});
 if(c.t<0&&(c.t+=dt)>=0){c.at=(LAY.low?[0]:[1,0,3,2]).find(k=>!(k===0&&G.cuts.length)&&!busy(rect2(k)))??+!LAY.low;sfx('card')}else if(c.t>=0)c.t+=dt;if(c.t<0)return;
 const[x0,y]=rect2(c.at);c.box=c.at<2&&[x0*S/VW,(x0+w)*S/VW,(y+h+TH2)*S/VH];const k=calm?1:over(c.t/.34)*(1-ease(sat((c.t-full)/.26)))**1.5,dir=c.at%2?1:-1;if(c.t>full+.28){G.cards.shift();return}c.fade=toward(c.fade??1,busy([x0,y])?.25:1,dt*6);const x=x0+dir*(w+60)*(1-k);
 g.save();g.scale(S,S);g.globalAlpha=c.fade;g.translate(x+w/2,y+h/2);g.rotate(calm?0:dir*(1-k)*.22-dir*.012);g.translate(-x-w/2,-y-h/2);
 rect(g,x-8,y-8,w+16,h+TH2+16,DARK,14,7);g.lineWidth=5;g.strokeStyle=c.lost?SLIME:'#ff4b3e';g.beginPath();g.roundRect(x-3,y-3,w+6,h+TH2+6,10);g.stroke();
 scene2(c,x,y,w,h,dt,t);g.globalAlpha=c.fade;
 // a small tape mark so it reads as a replay
 g.fillStyle='#15101ad0';g.beginPath();g.roundRect(x+10,y+10,KO===2?150:96,28,7);g.fill();g.fillStyle='#ff4b3e';g.beginPath();g.moveTo(x+20,y+17);g.lineTo(x+20,y+31);g.lineTo(x+31,y+24);g.fill();txt(KO===2?c.name.slice(0,11):'Replay',x+38,y+31,19);
 const fit=(s,X,Y,m,z,col,f)=>{g.font=(f===TAG?'400 ':'600 ')+z+'px '+f;const q=Math.min(1,m/g.measureText(s).width);g.textAlign='left';if(f===TAG){g.lineJoin='round'}g.save();g.translate(X,Y);g.scale(q,q);if(f===TAG){g.lineWidth=8;g.strokeStyle=INK;g.strokeText(s,0,0)}g.fillStyle=col;g.fillText(s,0,0);g.restore()};
 fit(c.title,x+14,y+h+36,w-28,33,c.lost?SLIME:'#ffd42e',TAG);fit(c.tip,x+14,y+h+68,w-28,23,'#fff',BODY);g.restore();g.globalAlpha=1}
