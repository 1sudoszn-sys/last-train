// ---------- The playground: a rooftop everybody in the room can run around on until the race starts ----------
// Nobody is in charge here and nothing counts. Every machine moves its own racer and its own dummies and tells the others where its racer is
// (m:'y', passed on by the host whether or not the host is up here too). What people do to each other goes out as in a race, marked y:1.
const PLAYGROUND={name:'Playground',song:0,beat:0,out:3000,w:7000,h:3000,start:[900,2240],train:null,rail:null,places:['Start line'],
 areas:[[0,0,7000,3000,'roof'],[5560,1500,6800,2240,'store']],rock:[[0,3000,'house']],
 solid:[[0,0,240,3000],[6760,0,240,3000],[240,2240,6520,760],
  // the store room with the cracked door
  [5560,1500,1200,440],[5560,1940,60,40]],
 slope:[[560,2020,1500,1300,1]],
 one:[[1500,1300,1500,1],[2720,1900,380],[3200,1620,380],[3700,1240,760,1],[4760,1700,300]],
 grip:[[2050,1840,420],[3160,1010,420]],strip:[[1180,2240,420],[4300,2240,420]],
 parts:[['pad',2560,2240,170,1300],['pad',3060,2240,170,1750],['pad',3560,2240,170,2150],
  ['vine',4700,1300,0,560,1],['vine',5080,1300,0,560,-1],
  ['crack',5560,1980,60,260,'wall'],['crack',5385,2080,160,160,'crate'],['crack',2120,1140,160,160,'crate']],
 box:[[1700,2180],[4100,2180],[5100,2180],[3950,1180],[5860,2180],[6080,2180],[6300,2180],[2640,1240]],
 spots:[],path:[[420,2180],[5400,2180],[5400,1240],[420,1240],[420,2180]]},
 POSTS=[[1950,2240],[2330,2240],[1850,1300],[4320,1240],[6550,2240]],
 // the dummy. It joins the list of racers behind everybody else, and only once somebody comes up here, so nobody can pick it or get it by chance
 DUMMY=NCH,dummyUp=()=>{CH[DUMMY]||=({n:'Dummy',skin:'#ffcf3f',hair:'',hc:'#ffcf3f',len:0,top:'#ffcf3f',sl:'#ffcf3f',leg:'#2b2930',cut:'slim',shoe:'sneak',sc:'#2b2930',sole:'#f3f1ec',tag:'#ffcf3f',gear:'tee',print:'X',lid:.5,idle:'lean',bio:''});SPECIAL[DUMMY]||=['',99,'']};
function enterPark(){if(PARK||racing()||WHEEL||KO===2&&solo()||ready&&solo()||topPage()||!roster.some(r=>r.id===me))return;sfx('doors');dummyUp();PARK={fix:{}};HR=0;useMap(PLAYGROUND);TILES.clear();build();
 const n=Math.max(0,roster.findIndex(r=>r.id===me)),x=START[0]+n*90;
 G={mode:0,goal:1,ps:[racer(roster[n],n),...POSTS.map((p,i)=>Object.assign(racer({id:'dummy'+i,name:'Dummy',ch:DUMMY},i),{local:true,bot:true,dummy:true,home:p}))],best:0,net:0,pts:0,run:0,part:[],brk:{},over:false,quiet:true};
 resetRound(0,{x,y:START[1],at:x-PATH[0][0],f:1});G.time=.01;for(const p of G.ps)if(p.dummy)post(p);$('pm').hidden=true;document.activeElement?.blur();show(null);fit();banner('Playground',1.6);parkBar()}
// back to the room. 1: a race is about to start, so only the page changes. 0: not even that
function leavePark(k){if(!PARK)return;const i=MAPI;PARK=null;G=null;MAPI=-1;pickMap(i);parkBar();if(k===0)return;show('room');if(k)return;sfx('back');sync()}
const post=p=>Object.assign(p,{x:p.home[0],y:p.home[1],nx:p.home[0],ny:p.home[1],ox:p.home[0],oy:p.home[1],vx:0,vy:0,stun:0,inv:0,ground:true,rope:null,hk:null,A:null,rest:1.6});
function parkTick(dt){const T=G.time,m=mine();if(!m)return;m.meter=Math.min(1,m.meter+dt*.4);m.spc=Math.min(m.spc,.4);
 for(const p of [...G.ps]){if(p===m)continue;
  // everybody is ahead of you, the closest one first, so whatever looks for somebody ahead finds them
  p.prog=m.prog+1+Math.hypot(p.x-m.x,p.y-m.y);
  if(p.dummy){p.c||=ctl();if(p.stun>0||!p.ground||Math.hypot(p.x-p.home[0],p.y-p.home[1])<12)p.rest=1.6;else if((p.rest-=dt)<0){puff2(p.x,p.y-30,10);post(p);puff2(p.x,p.y-30,10)}if(p.ground&&!p.stun&&m.x!==p.x)p.face=Math.sign(m.x-p.x)}
  else if(T-p.seen>1.6||!roster.some(r=>r.id===p.id)){puff2(p.x,p.y-30,10);G.ps=G.ps.filter(q=>q!==p)}}
 // what got smashed is put back once nobody stands in the way. ponytail: each machine on its own clock, so whoever just came in may see a wall others don't for a few seconds
 for(const i in G.brk){const d=PART[i],at=PARK.fix[i]??=T;if(T-at<9*SPD||G.ps.some(p=>p.x>d.x-60&&p.x<d.x+d.w+60&&p.y>d.y-40&&p.y-70<d.y+d.h+40))continue;delete PARK.fix[i];const b={...G.brk};delete b[i];G.brk=b;puff2(d.x+d.w/2,d.y+d.h/2,14);sfx('crate',{x:d.x+d.w/2,y:d.y})}}
function parkSend(){const p=mine();if(p)send({m:'y',id:me,ch:p.ch,k:G.time,a:pack(p)})}
// only numbers, yes or no, and short lists of numbers get through, however much somebody sends
const numbers=a=>Object.fromEntries(Object.entries(a&&typeof a==='object'?a:{}).slice(0,30).filter(([k,v])=>k.length<3&&(typeof v==='boolean'||Number.isFinite(v)||Array.isArray(v)&&v.length<3&&v.every(Number.isFinite))));
function parkFrom(c,d){const n=performance.now();if(n-(c.yAt??-99)<20)return;c.yAt=n;const o={m:'y',id:c.peer,ch:num(d.ch,0,NCH-1)|0,k:num(d.k,-9,1e5),a:numbers(d.a)};parkSee(o);send(o,c.peer)}
function parkSee(o){if(!PARK||!G||o.id===me)return;const a=numbers(o.a),i=roster.findIndex(r=>r.id===o.id),ch=num(o.ch,0,NCH-1)|0;if(i<0)return;let p=G.ps.find(p=>p.id===o.id);
 if(!p){p=racer(roster[i],i);spawn(p,num(a.x,0,MW),num(a.y,0,MH),0);G.ps.push(p);puff2(p.x,p.y-30,12);sfx('join')}
 if(p.ch!==ch){p.ch=ch;p.A=null;puff2(p.x,p.y-30,12)}unpack(p,a,o.k);p.seen=G.time}
function nextRacer(){const m=mine();if(!PARK||!m)return;if(ready){sfx('error');return banner('You are locked in',1)}choose((pick+1)%PICKS);m.ch=pick;m.A=null;m.spc=0;puff2(m.x,m.y-30,14);burst(m.x,m.y-40,16,CH[pick].tag,420);sfx('tag'+pick);banner(CH[pick].n+': '+SPECIAL[pick][0],1.8)}
function parkBar(){const b=$('parkBar');b.hidden=!PARK;if(!PARK)return;const net=role!=='solo',n=roster.filter(r=>r.ok).length,s=!net?'Playground':left?'Race in '+Math.ceil(left):roster.length<2?'Waiting for friends':n+' of '+roster.length+' ready',l=net?ready?'Not ready':'Lock in':'Race';
 if($('pkLed').textContent!==s)$('pkLed').textContent=s;if($('pkLock').textContent!==l){$('pkLock').textContent=l;$('pkLock').classList.toggle('alt',ready)}$('pkTalk').hidden=!net||SET.chat===2}
const pkDo=(id,f)=>$(id).onclick=e=>{e.currentTarget.blur();f()};
pkDo('pkLock',()=>{if(role!=='solo')return lockIn(!ready);leavePark();lockIn(true)});pkDo('pkNext',nextRacer);pkDo('pkTalk',()=>openChat());pkDo('pkBack',()=>leavePark());$('parkBtn').onclick=enterPark;
addEventListener('keydown',e=>{if(!PARK||topPage()||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='KeyR')nextRacer();else if(e.code==='Enter'){e.preventDefault();openChat()}});
// ---------- what only stands up here ----------
PLACE.store={block:PLACE.roof.block,ooze:'#ffb52a',trim:'#7566c8',lip:PLACE.roof.lip,back(c,x0,y0,x1,y1,A){bx(c,x0,y0,x1-x0,y1-y0,'#5b3f6e');c.fillStyle='#503662';for(let y=A[1]+20;y<A[3];y+=64)bx(c,x0,y,x1-x0,6,'#503662');
 for(const y of[2010,2110]){bx(c,A[0]+110,y,900,12,'#2f2147');across(74,A[0]+120,A[0]+1000,x0,x1,60,(x,i)=>{const h=26+mixer3(i,y)*36,q=['#ff4f93','#35c8ee','#ffd42e','#8f7bd8'][(i*7+y/100|0)%4];bx(c,x+6,y-h,52,h,q);bx(c,x+12,y-h+8,40,8,'#ffffff70')})}cone(c,A[0]+560,1962,60,420,280,'#ffe9a0');bx(c,A[0]+500,1950,120,14,'#fff6cf')}};
// a trampoline: the mat sinks under you and throws you out again. The stronger ones have more stripes
function bouncer(d,k){const{x,y,w}=d,X=x+w/2,n=d.h>2000?3:d.h>1500?2:1,q=['#9bf25a','#ffd42e','#ff4f93'][n-1],s=k*30;for(const a of[x+4,x+w-4])line(g,[[a,y+2],[a+(a<X?-12:12),y+30]],11,'#28203f');
 rect(g,x-10,y-8,w+20,14,q,7,5);for(const[l,c]of[[17,INK],[9,'#35c8ee']]){g.strokeStyle=c;g.lineWidth=l;g.lineCap='round';g.beginPath();g.moveTo(x+8,y-8);g.quadraticCurveTo(X,y-8+s*2,x+w-8,y-8);g.stroke()}
 for(let i=0;i<n;i++){g.fillStyle='#fff';g.fillRect(X-5+(i-(n-1)/2)*22,y+s-12,10,8)}}
// the frame the ropes hang from
function parkBack(t,vis){const[a,b]=PART.filter(d=>d.k==='vine');if(vis(a.x-260,a.y-60,b.x-a.x+520,1000)){for(const[x,d]of[[a.x-190,-1],[b.x+190,1]]){line(g,[[x,a.y-6],[x+d*46,2240]],24,'#28203f');line(g,[[x-d*4,a.y-6],[x+d*42,2240]],7,'#7566c8')}rect(g,a.x-220,a.y-30,b.x-a.x+440,26,'#ff4f93',8,6);g.fillStyle='#ffffff50';g.fillRect(a.x-212,a.y-26,b.x-a.x+424,6)}
 if(vis(560,1500,900,300))put(g,piece('Playground',150,'#ffd42e'),1010,1610,1,-.06)}
// what people say floats over their heads
function parkTop(){for(const p of G.ps){const s=!p.dummy&&saying(p.id);if(s)label(s,p.x,p.y-236,40,INK,'#fff')}}
