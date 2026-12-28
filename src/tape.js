// ---------- watch your last race: every moment the replay card keeps, kept for the whole match ----------
let REEL=null,WATCH=null;const SPEEDS=[1,2,.25,.5];
function keepShot(s){const T=REEL,p=T?.shots.at(-1),same=p&&p.n===s.n&&s.time>=p.time;if(!T||(T.odd=!T.odd)&&same)return;s.r=p?p.r+!same:1;s.at=!p?0:same?p.at+(s.time-p.time)/SPD:p.at+.6;T.shots.push(s);if(T.shots.length>9000)T.shots.shift()} // about 7 minutes
const seeTape=()=>{for(const k of['seeRoom','seeHome'])$(k).hidden=!(REEL?.shots.length>40)};
function openTape(){if(!REEL||G)return;sfx('open');WATCH={t:REEL.shots[0].at,on:true,sp:0,who:REEL.me,back:MAPI,from:$('room').hidden?'home':'room',j:1};pickMap(REEL.map);paintSeats(REEL.shots[0].ps,REEL.shots[0].mode===2);$('tBar').min=REEL.shots[0].at;$('tBar').max=REEL.shots.at(-1).at;$('race').classList.add('tape');$('deck').hidden=false;show(null);fit();$('tPlay').focus({preventScroll:true})}
function shutTape(to=WATCH.from){const b=WATCH.back;WATCH=null;$('race').classList.remove('tape');$('deck').hidden=true;pickMap(b);if(to){sfx('back');show(to);if(to==='room')sync()}}
const follow=()=>{const l=['',...REEL.shots[0].ps.map(p=>p.id)];WATCH.who=l[(l.indexOf(WATCH.who)+1)%l.length];WATCH.from2=WATCH.cam;WATCH.j=0},seek=d=>{WATCH.t=num(WATCH.t+d,REEL.shots[0].at,REEL.shots.at(-1).at)},hold2=on=>{WATCH.on=on;if(on&&WATCH.t>=REEL.shots.at(-1).at-.05)WATCH.t=REEL.shots[0].at};
function playTape(dt,t){const W=WATCH,S=REEL.shots,end=S.at(-1).at,sp=SPEEDS[W.sp];if(padNow().b)return shutTape();if(W.on&&(W.t+=dt*sp)>=end){W.t=end;W.on=false}
 let lo=0,hi=S.length-1;while(hi-lo>1){const m=lo+hi>>1;S[m].at<=W.t?lo=m:hi=m}
 const a=S[lo],b=S[hi].r===a.r?S[hi]:a,k=sat((W.t-a.at)/(b.at-a.at||1)),T=mix(a.time,b.time,k);
 // a jump in time or a new round starts clean, or old smoke would hang around
 if(!W.F||W.F.r!==a.r||Math.abs(W.t-W.was)>.6){W.F=blank(a);W.F.r=a.r;W.y=undefined}W.was=W.t;const F=W.F,step=Math.max(0,T-(F.time??T));relive(F,a,b,k,T);
 const q=F.ps.find(p=>p.id===W.who&&!p.out),w2=VW*.64,h2=w2*VH/VW,go2=q?{x:q.x,y:num(q.y-125,h2/2,MH-h2/2),w:w2}:{x:mix(a.cx,b.cx,k),y:mix(a.cy,b.cy,k),w:VW};if(!!q!==W.had){W.had=!!q;if(W.cam){W.from2=W.cam;W.j=0}}
 // sideways it sticks to the racer, up and down it eases, and a new pick glides over
 W.y=W.y===undefined?go2.y:mix(W.y,go2.y,W.j<1?1:Math.min(1,dt*sp*7));go2.y=W.y;W.j=Math.min(1,W.j+dt*2.4);const e=calm?1:ease(W.j),c=W.cam=W.from2&&e<1?{x:mix(W.from2.x,go2.x,e),y:mix(W.from2.y,go2.y,e),w:mix(W.from2.w,go2.w,e)}:go2;
 const w=c.w,h=w*VH/VW,L=c.x-w/2,U=c.y-h/2,keep=[G,VW,VH,HD,KO];F.cx=c.x;F.cy=c.y;g.setTransform(K,0,0,K,0,0);g.fillStyle=DARK;g.fillRect(0,0,VW,VH);g.save();g.scale(VW/w,VW/w);g.translate(-L,-U);
 try{G=F;KO=REEL.ko;VW=w;VH=h;HD=step*60/SPD;world(step/SPD,t,W.who===REEL.me?q:undefined,L,U,(x,y,a,b)=>x+a>L-60&&x<L+w+60&&y+b>U-60&&y<U+h+60);
  const Z=shrink(T),fx=mix(a.cx,b.cx,k),fy=mix(a.cy,b.cy,k),X=keep[1]*Z,Y=keep[2]*zy(Z),o=new Path2D;if(Z<1||q){o.rect(L,U,w,h);o.rect(fx+X/2,fy-Y/2,-X,Y);g.fillStyle=Z<1?'#4a9a2ac8':'#4a9a2a50';g.fill(o,'evenodd');for(const[l,s]of[[26,INK],[13,SLIME]]){g.strokeStyle=s;g.lineWidth=l;g.strokeRect(fx-X/2,fy-Y/2,X,Y)}}
  g.restore();[,VW,VH]=keep;g.save();hud(T,t,null,false);g.restore()}finally{[G,VW,VH,HD,KO]=keep}
 const s=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0'),set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};if(document.activeElement!==$('tBar')||W.on)$('tBar').value=W.t;set('tAt','Round '+a.r+', '+s(W.t-S[0].at)+' / '+s(end-S[0].at));set('tPlay',W.on?'Pause':'Play');set('tSp',sp+'x');set('tWho','Follow: '+(W.who?W.who===REEL.me&&REEL.ko!==2?'You':F.ps.find(p=>p.id===W.who)?.name||'?':'The frame'))}
$('seeRoom').onclick=$('seeHome').onclick=openTape;$('tPlay').onclick=()=>hold2(!WATCH.on);$('tSp').onclick=()=>{WATCH.sp=(WATCH.sp+1)%SPEEDS.length};$('tWho').onclick=follow;$('tOut').onclick=()=>shutTape();$('tBar').oninput=()=>{WATCH.t=+$('tBar').value};
addEventListener('keydown',e=>{if(!WATCH||e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code,b=e.target.tagName==='BUTTON';if(c==='Escape')shutTape();else if(c==='Space'&&!b)hold2(!WATCH.on);else if(c==='ArrowLeft'||c==='KeyA')seek(-3);else if(c==='ArrowRight'||c==='KeyD')seek(3);else if(c==='KeyF')follow();else if(c==='KeyS')$('tSp').click();else return;e.preventDefault()});
