// ---------- racers: a jointed body with springy hair, posed by what the racer is doing ----------
// Body units: feet at y=0, about 120 tall, always facing right. The game draws them at SCALE.
const INK='#15101a',SCALE=.7,TAU=Math.PI*2;
const CH=[
 {n:'Che',skin:'#8d5f45',hair:'locs',hc:'#211c22',len:34,top:'#2b2930',sl:'#2b2930',tee:'#f3f1ec',leg:'#54476f',cut:'flare',shoe:'boot',sc:'#2a262d',sole:'#8d8796',tag:'#a06be0',gear:'leather',lid:.46,bag:1,ring:'#dfe3ea',idle:'bang',bio:'Album is called Rest in Bass. Your speakers already did.'},
 {n:'OsamaSon',skin:'#7d5339',hair:'dreads',hc:'#35251f',len:50,top:'#d13a34',sl:'#d13a34',leg:'#4a5468',cut:'baggy',shoe:'sneak',sc:'#f4efe4',sole:'#d3322f',tag:'#ff4b3e',gear:'hoodie',chain:1,shades:1,stub:1,idle:'lean',bio:'It is supposed to sound like that. Turn it up until the neighbors know the ad-libs.'},
 {n:'Xaviersobased',skin:'#cf9a78',hair:'curl',hc:'#bccf62',len:0,top:'#454c78',sl:'#454c78',short:1,leg:'#2b2a30',band:'#56593a',cut:'baggy',shoe:'sneak',sc:'#ffffff',sole:'#35a262',tag:'#3fd07c',gear:'tee',chain:'#e3e7ee',pend:1,print:'whatever...',lid:.2,wild:1,idle:'jerk',bio:'Hit the jerk so hard it left town. The hair is still arriving.'},
 {n:'Nettspend',skin:'#f1cbb2',hair:'crop',hc:'#7a5138',len:0,top:'#2c3350',sl:'#25242b',leg:'#3a4152',cut:'baggy',shoe:'boot',sc:'#2a262d',sole:'#8d8796',tag:'#ffd42e',gear:'polo',tat:1,ring:'#dfe3ea',stud:1,lid:.4,idle:'bounce',bio:'Walked for Miu Miu. Runs for the last train.'},
 {n:'Molly Santana',skin:'#bd845f',hair:'bangs',hc:'#31c2c6',len:50,top:'#ef69a7',sl:'#ef69a7',leg:'#2c2833',cut:'slim',shoe:'boot',sc:'#2c2833',sole:'#ff4f93',tag:'#25c9e8',gear:'hoodie',star:1,phones:1,lid:0,idle:'lean',bio:'New hair color every lap. The leaderboard can not keep up.'},
 {n:'Skaiwater',skin:'#8a5b41',hair:'puff',hc:'#f38cba',len:0,top:'#2f58b3',sl:'#2f58b3',tee:'#f3f1ec',leg:'#39404f',cut:'flare',shoe:'sneak',sc:'#f4efe4',sole:'#2f58b3',tag:'#ff86c0',gear:'varsity',chain:1,ring:'#ffd42e',lid:0,idle:'bounce',bio:'Names songs like hashtags. #late #again'},
 {n:'Carti',skin:'#7d4c35',hair:'dred',hc:'#2a2529',root:'#1d191f',len:58,fr:[[-12,-15,52,.1],[-7,-15,44,.16],[20,-15,50,-.08]],hat:'beanie',top:'#cf2430',sl:'#cf2430',leg:'#efece6',cut:'baggy',shoe:'boot',sc:'#17151b',sole:'#3a3741',tag:'#d61f4e',gear:'hoodie',str:'#fff',art:'script',goat:'#1d191f',tash:1,ring:'#dff4ff',watch:2,lid:.44,mouth:'smirk',idle:'carti',dash:'plane',gait:[.04,0,.8],sign:'claw',win:2,bio:'The album drops tonight. It is always tonight.'},
 {n:'Kllhhr',skin:'#6f4632',hair:'dred',hc:'#332a29',root:'#241d1f',len:56,fr:[[-12,-20,52,.12],[-7,-25,50,.12],[-1,-27,46,.06],[5,-28,42,.02],[11,-27,42,-.03],[16,-24,46,-.07],[21,-18,48,-.07]],top:'#211f27',sl:'#211f27',leg:'#17151b',cut:'slim',shoe:'sneak',sc:'#1d1a21',sole:'#45414d',tag:'#a9b86a',gear:'hoodie',str:'#5b5864',art:'scratch',wire:1,pack:'#565943',lid:.5,mouth:'frown',idle:'kllhhr',dash:'cool',gait:[.16,0,.5],sign:'palm',win:0,bio:'Hair down, headphones in, missed three stops already.'}
];
const mix=(a,b,t)=>a+(b-a)*t,sat=v=>Math.min(1,Math.max(0,v)),ease=t=>t*t*(3-2*t);
const SH={},shade=(c,f=.72)=>SH[c+f]||=('#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*f)).toString(16).padStart(2,'0')).join(''));
const newBody=()=>({P:null,ph:0,hr:[0,0,0,0],hv:[0,0,0,0],sq:0,sv:0,face:1,flip:0,st:'',age:0,thr:9,slam:9,spin:0,rot:0,g:true,vy:0,rope:null,hand:[0,-100],mood:'chill',lk:0,tilt:0,f:1,air:'',leap:9,pull:9,wk:9,ws:1,alt:0,vx:0,kicks:0,sky:9,hero:9,gl:0,fk:'',ft:9,fall:0,br:0,wr:0,tw:0,rec:0,wp:0,dash:0,z:{},sp:-1,spT:9,sgn:'',sn:'',two:0,snb:0,fg:0,pk:1,hb:0,hbv:0});
// a flash step each way: how long it plays, how many turns head over heels (back is minus), how many round your own middle
const FLASH={step:[.14],sway:[.3],roll:[.42,()=>0,1],back:[.44,u=>-ease(u)],rise:[.5,u=>-(1-(1-u)**2)],soar:[.5,u=>ease(sat((u-.18)/.74))],drill:[.5,u=>u<.24?.5*ease(u/.24):u<.64?.5:.5+.5*ease((u-.64)/.36),2],kick:[.5,()=>0]};
// Pose slots: hip x,y | lean, bend, head | foot A x,y,angle | foot B x,y,angle | hand A x,y | hand B x,y (from the shoulder)
function pose(A,p,k,t,v,vx,win){
 const s=Math.min(v/560,1.5),st=A.st;let T,rot=0;A.mood='chill';A.sgn='';A.two=0;
 if(st==='run'||st==='wallrun'){if(st==='wallrun')rot=-1.5;
  const amp=13+19*Math.min(s,1.25),lift=12+19*s;
  const foot=f=>{f=((f%1)+1)%1;if(f<.4){const q=f/.4;return[mix(amp,-amp,q),-6-Math.max(0,q-.7)*10,Math.max(0,q-.6)*1.6]}const q=(f-.4)/.6;return[mix(-amp,amp,ease(q)),-6-Math.sin(Math.PI*q**.75)*lift,mix(1.1,-.35,q)]};
  const a=foot(A.ph),b=foot(A.ph+.5),c=Math.cos(A.ph*2*TAU);
  T=[0,-43-3.4*s*c,.06+.3*s,c*2,-.05-.17*s,...a,...b,4-a[0]*.8,21-Math.max(0,-a[0])*.75-3*s,4-b[0]*.8,21-Math.max(0,-b[0])*.75-3*s];
  // on the ground they skate: one leg glides under the body while the other pushes out behind and swings back in. With no key held both feet glide
  if(st==='run'&&vx>=0){const z=Math.min(1,s),far=26+22*z,leg=f=>{f=((f%1)+1)%1;if(f<.44)return[mix(20,2,f/.44),-6,0];if(f<.7){const q=(f-.44)/.26;return[mix(2,-far,ease(q)),-6-q*q*7,q*.8]}if(f<.8)return[-far,-13-(f-.7)*50,.95];const q=ease((f-.8)/.2);return[mix(-far,20,q),mix(-18,-6,q)-Math.sin(Math.PI*q)*10,mix(.95,0,q)]},F=leg(A.ph),H=leg(A.ph+.5),w=Math.sin((A.ph-.1)*TAU),d=Math.sin(t*3.2)*2;
   T=[0,-42+z*5+Math.abs(w)*3,.16+.44*z,4,-.1-.3*z,...F,...H,2-w*(18+20*z),14-Math.abs(w)*17,2+w*(18+20*z),14-Math.abs(w)*17];
   if(A.gl>.01)T=blend(T,[-3,-38,.02,3,-.04,21,-6,0,-15,-6,0,36,-15+d,-36,-13-d],ease(A.gl));a.splice(0,3,...F);b.splice(0,3,...H)}
  if(k.gait){const[l,u,w]=k.gait;T[2]+=l*Math.min(1,s);T[1]-=u*s*c;T[11]=4-a[0]*.8*w;T[13]=4-b[0]*.8*w}
  if(vx<0){T[2]=-.1;T[4]=.05}else if(p.boosting||(v>700&&st==='run')){const w=Math.sin(t*34)*3;T[2]=.72;T[4]=-.5;T[11]=-27;T[12]=-2+w;T[13]=-24;T[14]=7-w;DASH[k.dash]?.(T,w,a,b,t,A);A.mood='go'}else if(s>.8)A.mood='go'}
 else if(st==='flash'){const u=sat(A.ft/FLASH[A.fk][0]),w=Math.sin(t*36)*1.5,tuck=[0,-44,.5,5,.35,8,-29,.5,1,-26,.7,14,13,11,17],open=[0,-46,.04,2,-.1,11,-9,-.1,-10,-12,.5,28,-14,-26,-16],reach=[0,-47,.05,2,-.2,-5+w,-3,1.3,6-w,-6,1.35,12,-39,-14,5];A.mood='go';
  if(A.fk==='sway'){const q=Math.sin(Math.PI*sat(u*1.12)),z=Math.sin(TAU*u);T=[-7*q+5*z,-43+7*q,-.72*q+.2*z,-4,.5*q,13-6*q,-12+5*z,-.5,-15-5*q,-9-6*z,.35,21,-3,-20,-2]}
  else if(A.fk==='step'){rot=.1;T=[3,-35,.95,4,-.55,-25,-9,1.05,15,-13,-.3,-27,-7,-23,3]}
  else if(A.fk==='roll'){rot=1.22*(1-ease(sat((u-.72)/.28)));T=blend(reach,open,ease(sat((u-.7)/.3)))}
  else if(A.fk==='back'){T=blend(blend([0,-50,-.5,-5,-.35,14,-20,-.6,8,-24,-.3,10,-38,-4,-37],tuck,ease(sat((u-.12)/.25))),open,ease(sat((u-.68)/.3)));if(p.ground)T[1]-=Math.sin(Math.PI*u)*62}
  else if(A.fk==='rise')T=blend(blend([0,-46,-.3,-4,-.3,25,-60,-1.3,-6,-6,.7,24,8,-27,-4],tuck,ease(sat((u-.34)/.22))),open,ease(sat((u-.76)/.24)));
  else if(A.fk==='soar'){rot=.62*(1-ease(sat((u-.2)/.2)));T=blend(blend(reach,tuck,ease(sat((u-.22)/.2))),open,ease(sat((u-.76)/.24)))}
  else if(A.fk==='drill')T=blend(reach,open,ease(sat((u-.74)/.26)));
  else{rot=-.3;T=blend([0,-44,-.3,-3,.35,36,-13+w,-.4,-3,-27,.95,-17,10,-25,-7],open,ease(sat((u-.8)/.2)))}}
 else if(st==='shinra1'){const w=Math.sin(t*50)*1.4;T=[-5,-31+w,.62,4,-.5,17,-6,0,-21,-9,.7,-17,15+w,-22,10-w];A.mood='go'}
 else if(st==='shinra2'){const w=Math.sin(t*44)*1.2;rot=Math.atan2(p.vy,Math.max(300,vx))*.8;T=[-6,-38,-1.02,-3,.72,46,-37+w,-1.5,12,-25-w,.2,-22,13+w,-9,21];A.mood='go'}
 else if(st==='titan1'){const w=Math.sin(t*46)*1.6,q=ease(sat(A.age/.4));T=[mix(0,-8,q),-36+w,mix(.1,-.3,q),-4,mix(-.1,.24,q),20,-6,0,-19,-6,.1,24,-6+w,-28,-16-w];A.mood='go'}
 else if(st==='titan2'){const w=Math.sin(t*40);rot=Math.atan2(p.vy,Math.max(300,vx))*.7;T=[-4,-40,1.02,4,-.75,-29,-22+w,1.2,-17,-9-w,.9,35,-12,-27,6];A.mood='go'}
 else if(st==='sky'){T=blend([0,-46,.1,4,-.15,14,-29,-.1,-2,-2,.3,21,-17,-21,-9],[0,-47,.16,2,-.15,9,-21,.1,-9,-13,.7,24,-10,-22,-14],ease(sat((A.sky-.1)/.2)));if(A.alt)T=[...T.slice(0,5),...T.slice(8,11),...T.slice(5,8),T[13],T[14],T[11],T[12]];A.mood='go'}
 else if(st==='charge'){const w=Math.sin(t*44)*p.chg*1.6;T=[w,-29+p.chg*4,.18,5,-.1,14,-9,-.1,-12,-9,.1,24,3-p.chg*9,-24,4-p.chg*9];A.mood='go'}
 else if(st==='ride'){const w=Math.sin(t*12)*3;T=[-2,-29,-.16,4,.2,17,-9,-.15,-14,-9,.1,23,-9+w,-23,-12-w];A.mood='go'}
 else if(st==='mosh'){const w=t*19;T=[0,-44+Math.sin(w)*2,.12+Math.sin(w)*.12,3,-.1,14*Math.cos(w*.6),-9-7*Math.max(0,Math.sin(w*.6)),0,-14*Math.cos(w*.6),-9-7*Math.max(0,-Math.sin(w*.6)),0,27,-13+Math.sin(w)*9,-27,-13-Math.sin(w)*9];A.mood='go'}
 else if(st==='cloud'){const w=Math.sin(t*5)*2;T=[-3,-31+w*.5,.02,4,-.08,20,-9,-.1,-13,-9,.2,25,-14+w*2,-24,-17-w*2];A.mood='win'}
 else if(st==='kart'){const w=Math.sin(t*40)*.8,y=Math.sin(t*3.1)*3,a=A.age,n=ease(sat((a-.75)/.16))*(1-ease(sat((a-1.5)/.2)));rot=p.ground?0:Math.max(-.4,Math.min(.4,p.vy/1500));if(n>.4)A.sgn=k.sign||'rock';
  T=blend([0,-66,.25,3,-.1,13,-40,-.3,-3,-37,.3,20,-28,-22,-24],[-6,-25+w,-.14-n*.1,3,.1+Math.sin(t*2.1)*.05,19,-13,-.2,15,-13,-.2,mix(24,19,n),mix(2+w+y,-30+w*2,n),20,4+w-y],ease(sat((a-.06)/.2)));A.mood='win'}
 // up on the shoulders: one hand holds on, the other points where to go
 else if(st==='ape'){const g=p.A.ape||{s:0,air:0,b:0},w=Math.sin(t*5)*2;rot=0;A.sgn='point';T=blend([0,-60,.1,2,0,12,-30,-.2,-8,-30,.2,20,-20,-20,-20],[-6-g.air*6,-146-g.b*1.4-g.s*3,.16+g.s*.09,3,-.06,22,-122-g.b*1.4,.5,14,-120-g.b*1.4,.5,29,-13+w-g.air*9,mix(17,-24,g.air),mix(20,-22,g.air)],ease(sat((A.age-.04)/.22)));A.mood='win'}
 else if(st==='pounce'){const w=Math.sin(t*30)*1.2,q=ease(sat((A.age-.17)/.15));rot=Math.atan2(p.vy,Math.max(300,vx))*.5*q+mix(-.12,.35,q);A.sgn='claw';A.two=1;T=blend([0,-46,-.22,-5,.02,16,-27,-.3,2,-24,.3,-8,-34,-22,-27],[0,-46,.6,6,-.66,-24,-4+w,1.25,-29,-12-w,1.25,33,-7+w,29,9-w],q);A.mood='go'}
 else if(st==='hero'){const q=ease(sat((A.hero-.34)/.24));T=blend([-4,-18,1.12,3,-.75,13,-6,0,-25,-5,1.1,11,28,-20,-28],[0,-38,.2,2,-.1,13,-6,0,-11,-6,.2,10,18,-12,14],q);A.mood='go'}
 else if(st==='power'){const w=Math.sin(t*40)*.7;T=[0,-27+w,-.5,0,.3,-16,-5,1.25,-10,-5,1.25,25,-20,-25,-17];A.mood='win'}
 else if(st==='skid'){const w=Math.sin(t*30)*.8;T=[-9,-35+w,-.42,-3,.36,24,-6,-.3,6,-6,-.12,21,-2+w,-23,2-w];A.mood='fall'}
 else if(st==='ski'){const w=Math.sin(t*38)*1.2;T=[-9,-36+w,-.42,-2,.2,21,-6,-.22,8,-6,-.12,29,-7+w,25,-1-w];A.mood='go'}
 else if(st==='surf'){const w=Math.sin(t*9)*4,q=Math.sin(t*31)*.7;T=[-3,-33+q,.16+w*.012,4,-.12,20,-7,-.05,-15,-7,.08,27,-21+w,-26,-25-w];A.mood='go'}
 else if(st==='slide'){T=[-6,-13,-1.22,3,.62,37,-6,-.15+Math.sin(t*30)*.06,24,-13,-.5,-10,17,17,3];A.mood='go'}
 else if(st==='dive'){rot=.3;T=[0,-40,-.62,3,.45,31,-15,.15,23,-23,-.2,-13,8,-20,-13];A.mood='go'}
 else if(st==='air'||st==='long'||st==='pad'){const a=A.age,r=(Math.max(-1,Math.min(1,-p.vy/640))+1)/2,fl=Math.sin(t*17)*5*(1-r);
  T=[0,-46,mix(.02,.2,r)+vx/4200,mix(-2,3,r),mix(.12,-.16,r),mix(14,12,r),mix(-11,-27,r),mix(-.2,.35,r),mix(-13,-11,r),mix(-15,-9,r),mix(.5,1,r),mix(27,24,r),mix(-15+fl,-15,r),mix(-25,-20,r),mix(-15-fl,6,r)];
  {const w=Math.sin(a*8)*3;T[5]+=w;T[8]-=w}
  if(st==='pad')T=blend([0,-50,.02,-4,-.2,25,-25,-.5,-21,-23,.9,24,-29,-24,-27],T,ease(sat((a-.18)/.26)));
  if(st==='long'){const S=Math.sin(a*10.5),C=Math.cos(a*10.5);T=blend([0,-47,.2,2,-.15,2+S*27,-17-C*9,.3-S*.5,2-S*27,-17+C*9,.3+S*.5,5-S*24,-6+C*13,5+S*24,-6-C*13],[-2,-41,.36,4,-.3,23,-11,-.35,11,-13,-.2,25,-6,15,5],ease(sat((.4-r)/.4)))}
  // falling: first the arms go round and the legs run on nothing, then flat out like a skydiver, and feet first when the floor is close
  if(A.fall>0){const a1=t*14,b=t*11,j=Math.sin(t*31)*2.2,l=Math.sin(t*37)*2.2,w=ease(sat((A.fall-.02)/.14)),d=ease(sat((A.fall-.24)/.18))*(1-A.br),z=A.br;
   T=blend(T,[0,-46,.16,3,.12,9+Math.sin(b)*15,-15-Math.cos(b)*9,.3+Math.sin(b)*.4,-5-Math.sin(b)*15,-15+Math.cos(b)*9,.3-Math.sin(b)*.4,5+Math.cos(a1)*29,-7+Math.sin(a1)*29,-5-Math.cos(a1)*29,-7-Math.sin(a1)*29],w);
   T=blend(T,[0,-46,-.34,-5,-.55,17+j,-11+l,.9,-17+l,-15-j,1.1,31+j,-21+l,-22+l,-31+j],d);rot=1.12*d;T=blend(T,[0,-47,.1,2,.2,11,-4,-.15,-9,-7,.1,27,-25+j,-26,-24-j],z)}
  A.mood=r<.25?'fall':'go'}
 else if(st==='leap'){rot=.22;T=[2,-48,.24,5,-.3,-11,-8,1,-19,-13,1.2,26,-26,17,-31];A.mood='go'}
 else if(st==='climb'){T=blend([-6,-43,-.34,-4,.25,26,-16,-1.2,17,-4,-1.05,20,-8,12,6],[1,-46,.1,3,-.25,13,-25,-.9,3,-15,-.3,20,-34,17,-13],ease(sat((A.wk-.07)/.17)));if(A.alt)T=[...T.slice(0,5),...T.slice(8,11),...T.slice(5,8),T[13],T[14],T[11],T[12]];A.mood='go'}
 else if(st==='rocket'){const q=ease(sat((A.slam-.04)/.13)),w=Math.sin(t*30)*1.5;rot=Math.atan2(vx,Math.max(90,-p.vy))*.8*q;T=blend([0,-37,.4,4,-.2,11,-19,.3,1,-16,.5,15,22,5,24],[0,-48,.02,2,-.2,-4+w,-4,1.3,5-w,-7,1.35,7,-39,-9,25],q);A.mood='go'}
 else if(st==='flip'){T=[0,-42,.5,5,.35,8,-29,.5,1,-26,.7,14,13,11,17];A.mood='go'}
 else if(st==='wall'){const j=Math.sin(t*26)*1.2;T=[-5,-42,-.2,-3,.12,13,-22+j,-1.25,12,-5-j,-1.35,17,-19+j,15,-4-j]}
 else if(st==='swing'){const dx=(p.rope.x-p.x)*p.face,dy=p.y-57-p.rope.y,th=Math.atan2(dx,Math.max(40,dy)),q=Math.max(-1,Math.min(1,vx/700));
  rot=th*.8;T=[0,-46,.05,2+q*2,-.12-th*.3,2-th*14-q*4,-7-Math.abs(th)*4,.7,-5-th*20-q*7,-13,.9,6,-34,1,-31];if(p.boosting){const w=Math.sin(t*32)*2.5;T[2]=.16;T[5]-=11;T[6]-=5-w;T[7]=1.1;T[8]-=10;T[9]-=5+w;T[10]=1.25}A.mood='go'}
 else if(st==='hurt'){const w=n=>Math.sin(t*(21+n*3)+n*2);A.mood='hurt';
  T=p.ground?[-2,-25,-.55,-5,.35+w(1)*.1,20,-7,-.5,13,-9+w(2)*2,-.2,-16,13+w(3)*2,14,-9+w(4)*3]:[0,-44,-.3,-5,.3,15+w(1)*5,-14+w(2)*6,.2,-10+w(3)*6,-10+w(4)*6,.9,18+w(2)*5,-16+w(1)*8,-18+w(4)*5,-12+w(3)*8]}
 else if(st==='tube'){const w=Math.sin(t*15)*3,u=Math.sin(t*9);T=[0,-46,.05+u*.04,2,-.16,-5+w,-3,1.3,6-w,-6,1.35,9+u*2,-38,-7+u*2,-36];A.mood='win'}
  else if(st==='win'){const b=Math.abs(Math.sin(t*7)),h=Math.sin(t*7);A.mood='win';
  if(p.dance){T=DANCES[p.dance-1](A.age,t,A,k);rot=A.roll}else T=k.win!=null?WIN[k.win](b,h,t,A,k):[[0,-45-b*9,0,0,-.1,8,-6-b*11,b*.6,-8,-6-b*11,b*.6,25,-24+h*4,-22,-25-h*4],
     [h*3,-42,.12*h,h*3,.1*h,10,-6,0,-9,-6-Math.max(0,h)*9,.5,20,-12+h*12,-20,-12-h*12],
     [h*5,-38-b*5,-.1,h*2,.1,h>0?14:4,-6-Math.max(0,h)*12,0,h>0?-4:-13,-6-Math.max(0,-h)*12,0,17,2-b*14,-14,14],
     [0,-40,.35+h*.3,h*4,.2+h*.35,12,-6,0,-12,-6,0,15,-20+h*14,8,14]][p.ch%4]}
 else{const b=Math.sin(t*4.6),h=Math.sin(t*2.3),q=Math.abs(b); // idle, one stance per personality
  T=STANCE[k.idle]?STANCE[k.idle](b,h,q,t,A):{bang:[0,-42+q*2,.1+q*.16,q*3,.05+b*.24,10,-6,0,-9,-6,0,8,27+b*2,-8,28-b*2],
     lean:[-2,-43+b*.8,-.14,-2,.14+h*.05,12,-6,-.1,-7,-6,0,10,21,-9,28+b],
     jerk:[h*3,-41-q*2,.03+h*.08,h*2,-h*.08,10+h*3,-6-Math.max(0,b)*5,0,-9+h*3,-6-Math.max(0,-b)*5,0,15+b*4,14-b*6,-12+b*4,17+b*6],
     bounce:[0,-41-q*3.4,.05,b,.04+h*.1,9,-6,0,-9,-6,0,15,17+b*4,-11,24-b*2]}[k.idle]}
 if(A.thr<.6&&st!=='hurt'&&st!=='rocket'){const q=ease(sat((A.thr-.08)/.16)),o=1-ease(sat((A.thr-.28)/.3)),b=A.prop==='merch';T[11]=mix(T[11],b?mix(20,-31,q):mix(-23,32,q),o);T[12]=mix(T[12],b?mix(8,-12,q):mix(-16,-5,q)-Math.sin(q*Math.PI)*16,o);T[2]+=mix(-.25,.25,q)*o;if(b)T[4]-=.3*q*o;A.mood='go'}
 if(A.slam<.6&&st!=='hurt'&&st!=='rocket'){const q=ease(sat((A.slam-.04)/.1)),o=1-ease(sat((A.slam-.32)/.28)),S=[,-49,-.12,,-.2,,,,,,,9,-33,-3,-33],E=[,-29,.6,,-.2,,,,,,,16,22,6,24];for(const i of[1,2,4,11,12,13,14])T[i]=mix(T[i],mix(S[i],E[i],q),o);A.mood='go'}
 // hands cupped at the hip while a move charges, then thrust out
 if(p.cast&&!/hurt|shinra|titan/.test(st)){const w=Math.sin(t*52);if(p.cast===1){T[11]=-15;T[12]=7+w;T[13]=-9;T[14]=11-w;T[2]+=.1}else{const s=Math.sin(p.castA||0),k=Math.cos(p.castA||0);T[11]=30*k+7*s;T[12]=30*s-7*k+w;T[13]=28*k+2*s;T[14]=28*s-2*k-w;T[2]-=.12}A.mood='go'}
 {const C=CAST[A.sp];if(C&&A.spT<C[0]&&!p.rope&&!/hurt|kart|ape|pounce/.test(st)){const x=A.spT,o=ease(sat(x/.07))*(1-ease(sat((x-C[0]+.24)/.24))),q=C[1](x,t,A,k);for(const i in q)if(st!=='slide'||i>4)T[i]=mix(T[i],q[i],o);if(o<.3)A.sgn='';A.mood='go'}}
 if(p.em&&/^(run|idle|air|long|leap|pad|skid)?$/.test(st))emotePose(p,T,t,A,st==='idle');
 if(A.pull<.34&&st!=='ski'&&st!=='hurt'&&!p.rope){const o=1-ease(sat((A.pull-.2)/.14));T[11]=mix(T[11],29,o);T[12]=mix(T[12],-9,o);T[13]=mix(T[13],24,o);T[14]=mix(T[14],-3,o)}
 // turning round in the air tucks the body in, like a twist
 if(!p.ground&&st!=='hurt'){const o=1-Math.abs(A.face);T[6]-=13*o;T[9]-=13*o;T[11]=mix(T[11],9,o*.7);T[12]=mix(T[12],10,o*.7);if(!p.rope){T[13]=mix(T[13],-7,o*.7);T[14]=mix(T[14],11,o*.7)}}
 if(st!=='slide'&&st!=='kart'&&st!=='ape'&&st!=='power'&&st!=='hero'&&st!=='cloud'&&!(st==='hurt'&&p.ground))T[1]-=9;if(p.ground)T[1]+=Math.max(0,-A.sq)*46;for(let i=11;i<15;i++)T[i]*=1.24;
 return[T,rot]}
const blend=(a,b,q)=>a.map((v,i)=>mix(v,b[i],q));
// ---------- ragdoll: a racer who gets hit goes limp ----------
// The hips follow the racer. Neck, head, feet and hands are loose weights tied to them, and they fall, whip about and land on the real floor.
// Each frame the weights are turned back into the same 15 numbers a pose has, so the body is drawn the usual way and nothing snaps.
const spin2=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return[x*c-y*s,x*s+y*c]},turnTo=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
function limp(p,A,dt,ox,oy){const s=SCALE,P=A.P,f=A.f,up=(CH[p.ch].tat?30:21)*s,body=31*s;let r=A.rag;
 if(!r){const L=P[2],hip=[P[0],P[1]],neck=[hip[0]+Math.sin(L)*31,hip[1]-Math.cos(L)*31],sh=[neck[0]-Math.sin(L)*5,neck[1]+Math.cos(L)*5],hd=L*.6+P[4],
   out=([x,y])=>{[x,y]=spin2(x,y-P[1],A.full);[x,y]=spin2(x,y+P[1],A.tilt);return[p.x+(x+(A.hx||0)-30*A.wr)*f*s,p.y+y*s]},H=out(hip),far=(a,x,y,m)=>{const k=Math.min(1,m/(Math.hypot(x,y)||1));return[a[0]+x*k,a[1]+y*k]};
  // the body keeps some of the speed it had, so it folds around the hit
  let vx=ox-p.vx,vy=oy-p.vy;const k=Math.min(1,270/(Math.hypot(vx,vy)||1)),w=(Math.sign(vx)||-f)*(5+Math.random()*4);vx*=k;vy*=k;
  r=A.rag={x:p.x,y:p.y,H:p.y-H[1],hv:0,off:H[0]-p.x,g:p.ground,vy:p.vy,q:[neck,[neck[0]+Math.sin(hd)*up/s,neck[1]-Math.cos(hd)*up/s],far(hip,P[5]-hip[0],P[6]-hip[1],54),far(hip,P[8]-hip[0],P[9]-hip[1],54),far(sh,P[11],P[12],42),far(sh,P[13],P[14],42)].map((a,i)=>{const[x,y]=out(a),e=i<2?.7:.6+Math.random()*.7;return{x,y,vx:p.vx+vx*e-w*(y-H[1]),vy:p.vy+vy*e+w*(x-H[0])}})};A.wr=0}
 const Q=r.q,[N,D,F1,F2,H1,H2]=Q,n=Math.ceil(dt*120)||1,h=dt/n;let sx=(p.x-r.x)/n,sy=(p.y-r.y)/n,hx=0,hy=0;
 // moved by a portal or a switch: bring everything along
 if(Math.hypot(sx,sy)*n>170){for(const q of Q){q.x+=sx*n;q.y+=sy*n}r.x=p.x;r.y=p.y;sx=sy=0}
 // keep two points between a shortest and a longest distance apart. w: how much of the fix the first one takes
 const tie=(a,x,y,lo,hi,b,w=1)=>{const dx=a.x-x,dy=a.y-y,d=Math.hypot(dx,dy)||1e-6,e=d<lo?lo-d:d>hi?hi-d:0;if(!e)return;a.x+=dx/d*e*w;a.y+=dy/d*e*w;if(b){b.x-=dx/d*e*(1-w);b.y-=dy/d*e*(1-w)}};
 if(p.ground&&!r.g)r.hv=-Math.min(420,Math.max(0,r.vy)*.5);r.g=p.ground;r.vy=p.vy;
 for(let i=1;i<=n;i++){r.x+=sx;r.y+=sy;
  if(p.ground){r.hv-=GRAV*h;r.H+=r.hv*h;if(r.H<9){r.H=9;r.hv=r.hv<-120?-r.hv*.3:0}}else{r.hv=0;r.H+=(32-r.H)*(1-Math.exp(-12*h))}
  r.off*=Math.exp(-9*h);hx=r.x+r.off;hy=r.y-r.H;
  for(const q of Q){const d=1-2.4*h;q.vx=p.vx+(q.vx-p.vx)*d;q.vy+=GRAV*h;q.ox=q.x;q.oy=q.y;q.x+=q.vx*h;q.y+=q.vy*h;const R=q===D?14:q===N?8:4;
   // in the air a limb only lands on a floor it was above. Once the racer lies on the floor, limbs that hang below it are lifted up, but never in one jump
   q.f=Math.max(Math.min(floorAt(q.x,q.oy+R-(p.ground?26:2)),p.onT?p.y:1e9)-R,q.oy-700*h)}
  for(let j=0;j<5;j++){tie(N,hx,hy,body,body);tie(D,N.x,N.y,up,up,N,.75);tie(D,hx,hy,.88*(body+up),1e9,0,.6);
   for(const q of[F1,F2]){tie(q,hx,hy,26*s,54*s);tie(q,N.x,N.y,44*s,1e9,N,.8)}
   for(const q of[H1,H2]){const X=mix(N.x,hx,.16),Y=mix(N.y,hy,.16);tie(q,X,Y,14*s,42*s)}
   for(const q of Q)if(q.y>q.f)q.y=q.f}
  for(const q of Q){const w=hitS(q.x-1,q.y-1,q.x+1,q.y+1);if(w&&w.y<q.y-14){if(hx<=w.x)q.x=w.x-1;else if(hx>=w.x+w.w)q.x=w.x+w.w+1;else if(hy>w.y+w.h)q.y=w.y+w.h+1}
   q.vx=num((q.x-q.ox)/h,p.vx-900,p.vx+900);q.vy=num((q.y-q.oy)/h,-1500,1500);if(q.y>=q.f-.5)q.vx*=Math.exp(-9*h)}}
 // back into a pose: the spine sets the turn, everything else is measured against it
 const e=1-Math.exp(-14*dt),loc=(q,x,y)=>spin2((q.x-x)*f/s,(q.y-y)/s,-A.full);P[2]+=(.12-P[2])*e;P[3]+=(3-P[3])*e;P[0]=0;P[1]=(hy-p.y)/s;A.hx=(hx-p.x)*f/s;A.tilt=A.rot=0;
 A.full+=turnTo(Math.atan2((N.x-hx)*f,hy-N.y)-P[2]-A.full);A.spin=A.full;
 {const[x,y]=loc(D,N.x,N.y);P[4]=num(turnTo(Math.atan2(x,-y)-P[2]*.6),-1.3,1.3)}
 for(const[q,i]of[[F1,5],[F2,8]]){const[x,y]=loc(q,hx,hy);P[i]=x;P[i+1]=y+P[1];P[i+2]+=(num(Math.atan2(-x,y)*.8+.3,-1.6,1.6)-P[i+2])*e}
 for(const[q,i]of[[H1,11],[H2,13]])[P[i],P[i+1]]=loc(q,mix(N.x,hx,.16),mix(N.y,hy,.16));
 A.V.fill(0);A.up=.5}
const flashTurn=A=>A.fk&&FLASH[A.fk][1]?FLASH[A.fk][1](sat(A.ft/FLASH[A.fk][0]))*TAU:0;
function animate(p,dt,t,win){
 const A=p.A||=newBody(),k=CH[p.ch],v=Math.abs(p.vx),ovx=A.vx,ovy=A.vy;
 const air=!p.ground&&!p.rope,wall=air&&p.vy>-60&&p.wall===(p.face<0?-1:1),ev=[];
 // take-offs, landings and tricks are read from motion, so online racers get them too
 if(p.ground&&!A.g){const q=sat((A.vy-250)/800);A.sv-=2.4+q*8.6;if(A.vy>1600)ev.push('slam');if(q>.05)ev.push('land');if(A.vy>(p.drop?1850:1150)&&A.st==='dive'&&v<420){A.hero=0;ev.push('hero')}}
 if(!p.ground&&A.g&&p.vy<-300&&!p.dash){A.sv+=6.6;A.air=v>300&&STRIP.some(s=>p.x>s.x-20&&p.x<s.x+s.w+20&&Math.abs(p.y-s.y)<60)?'pad':v>640?'long':'';ev.push(A.air||'jump');if(A.air==='pad')A.sv+=3}
 if(A.rope&&!p.rope&&air){if(!p.dive&&v>330&&!p.stun)A.leap=0}
 else if(air&&!p.tu&&!A.g&&p.vy<-380&&p.vy<A.vy-200&&!p.stun&&A.slam>.12&&!p.wr&&!p.dash){A.sv+=5.4;A.leap=9;A.air='';
  const w=[1,-1].find(d=>{const l=d>0?p.x+10:p.x-62,s=p.vx*d<0&&hitS(l,p.y-46,l+52,p.y-12);return s&&s.k!=='grip'});
  if(w){A.ws=w;A.wk=0;A.alt^=1;A.flip=0;A.kicks=0;ev.push('wallkick')}else if(A.kicks++){if(A.flip){A.spin+=ease(A.flip)*TAU;A.flip=0}A.sky=0;A.alt^=1;ev.push('sky')}else{A.flip=.001;ev.push('kick')}}
 if(!air)A.kicks=0;if(p.wr>0||p.tu||p.rush>0){A.air='';A.leap=9;if(A.flip){A.spin+=ease(A.flip)*TAU;A.flip=0}}
 if(p.dash>0&&!A.dash){A.sv-=5;A.leap=9;A.air='';if(A.flip){A.spin+=ease(A.flip)*TAU;A.flip=0}if(A.fk)A.spin+=flashTurn(A);
  const[x,y]=way(p.fd||0);A.fk=p.fd===9?'sway':y<0?x?'soar':'rise':y>0?x?'kick':'drill':ovx*x<-150?'back':p.ground?'step':'roll';A.ft=0;ev.push(p.fd===9?'sway':y<0?'flashup':y>0?'flashdown':'flash')}else A.ft+=dt;A.dash=p.dash>0;
 if(A.fk&&(A.ft>=FLASH[A.fk][0]||A.flip||p.rope||p.stun||p.tu||p.slide||!p.dash&&(p.ground&&A.fk!=='back'||wall||p.wr))){if(A.ft<FLASH[A.fk][0])A.spin+=flashTurn(A);A.fk=''}
 if(p.rope&&!A.rope){A.sv+=4;ev.push(A.vx*p.vx<0&&v>300?'switch':'hook')}A.vx=p.vx;
 // a swing lets go into a reach for the next beam. With none hooked, it becomes a somersault.
 if(A.leap<.17){A.leap+=dt;if(!air||p.dive||p.stun)A.leap=9;else if(A.leap>=.17)A.flip=.001}
 if(!air||p.dive||p.stun)A.air='';else if(A.slam<.12){if(A.air!=='rocket')A.sv+=5;A.air='rocket';A.flip=0}
 else if(A.air==='rocket'&&A.slam>.3&&p.vy>-200){A.air='';A.flip=.001}
 A.g=p.ground;A.vy=p.vy;A.rope=p.rope;
 if(A.flip){if(p.ground||p.rope||p.stun||wall){A.spin+=ease(A.flip)*TAU;A.flip=0}else if((A.flip+=dt/.5)>=1)A.flip=0}
 // how long this fall has lasted, and whether the floor is about to be there
 A.fall=air&&p.vy>450&&!p.dive&&!p.cloud&&!p.stun&&!p.tu&&!A.fk&&!A.flip?A.fall+dt:0;A.br+=((A.fall&&floorAt(p.x,p.y)-p.y<p.vy*.15?1:0)-A.br)*(1-Math.exp(-dt*24));
 // which way the body looks: kept on the wall just after kicking off it, and turned round to throw at someone behind
 let f=p.face<0?-1:1;if(!p.ground&&!p.rope&&A.wk<.2)f=A.ws;else if(A.fk==='back')f=-f;else if(p.cast)f=p.castF;else if(A.back&&A.thr<.34&&A.prop!=='merch'&&!p.rope&&!p.slide&&!(p.stun>0))f=-f;A.f=f;const vx=p.vx*f;
 const on=p.ground&&SL.find(s=>p.x>=s[0]&&p.x<=s[2]&&Math.abs(slopeY(s,p.x)-p.y)<12);
 const st=p.tu?'tube':p.gt&&!p.gt.by?'surf':p.stun>0?'hurt':p.rope?'swing':A.fk?'flash':p.cast&&/shinra|titan/.test(p.castK)?p.castK+p.cast:p.chg>0?'charge':p.mosh>0&&!p.slide?'mosh':p.cloud>0&&!p.ground?'cloud':p.ape>0?'ape':p.kart>0?'kart':p.pnc>0&&!p.ground?'pounce':A.hero<.58&&p.ground&&v<420&&!win?'hero':p.slide?(p.ride>0&&!hitS(p.x-(f>0?20:120),p.y-58,p.x+(f>0?120:20),p.y-3)?'ride':'slide'):p.wr>0&&!p.ground?'wallrun':air&&p.dive?'dive':wall?'wall':air?(A.air==='rocket'?'rocket':A.flip?'flip':A.wk<.5?'climb':A.leap<.17?'leap':A.sky<.34?'sky':A.air||'air'):win?(v>150?'power':'win'):A.pull<.3?'ski':(on?(on[3]-on[1])*p.vx>0:p.slip>0&&!p.want)&&v>130?'surf':p.vx*p.face<-150?'skid':v>45?'run':'idle';
 if(st!==A.st){A.st=st;A.age=0;if(st==='win'&&p.dance)ev.push(DANCE_SHOP[p.dance-1].id)}
 A.age+=dt;A.thr+=dt;A.slam+=dt;A.pull+=dt;A.wk+=dt;A.sky+=dt;A.hero+=dt;A.spT+=dt;
 if(st==='wallrun'){const w=Math.max(300,Math.abs(p.vy));A.ph=(A.ph+w*dt/(5.6*(13+19*Math.min(w/560,1.25))))%1}
 A.gl+=((st==='run'&&p.want===0?1:0)-A.gl)*(1-Math.exp(-dt*9));if(st==='run')A.ph=(A.ph+(vx<0?-v/140:(1.35+.35*Math.min(1,v/MAXV)+.9*sat(1-v/420))*(1-A.gl))*dt+1)%1;
 emoting(p,dt);const climb=Math.abs(p.vy),[T,rot]=st==='wallrun'?pose(A,p,k,t,climb,climb,win):pose(A,p,k,t,v,vx,win);
 if(wears(p)&&/^(run|idle|air|long|leap|pad|skid)?$/.test(st)){T[1]+=4;T[2]+=.14;T[4]-=.1;T[13]=2;T[14]=-40;if(p.ground&&Math.floor(A.ph*2)!==A.cs){A.cs=Math.floor(A.ph*2);A.sv-=1.5}}
 // joints ease in and out of every target (critically damped spring, exact step, so it is stable at any frame rate)
 const flop=p.stun>.17&&!calm&&!!A.P;if(!A.P){A.P=T;A.V=T.map(()=>0)}else if(!flop){if(A.rag){A.rag=null;A.spin=turnTo(A.spin)}A.hx=(A.hx||0)*Math.exp(-14*dt);const w=A.age<.16?36:64,e=Math.exp(-w*dt);for(let i=0;i<15;i++){const x=A.P[i]-T[i],q=(A.V[i]+w*x)*dt;A.V[i]=(A.V[i]-w*q)*e;A.P[i]=T[i]+(x+q)*e}}
 if(flop){}else if(st==='hurt'&&!p.ground&&calm)A.spin-=8*dt;else if(A.spin){const a=A.spin%TAU,go=!(A.up>0)&&Math.abs(a)>1.3?Math.sign(a)*TAU:0,d=go-a;A.spin=Math.abs(d)<.02?0:a+Math.sign(d)*Math.min(Math.abs(d),Math.min(Math.abs(d)*13,A.up>0?11:17)*dt)}A.up=(A.up||0)-dt;
 // lean the whole body onto ramps, from the feet
 {const s=st!=='hurt'&&on;A.tilt+=((s?Math.atan2(s[3]-s[1],s[2]-s[0])*f*(/slide|kart|surf/.test(st)?1:.55):0)-A.tilt)*(1-Math.exp(-dt*18))}
 if(st==='tube'){const s=Math.sign(A.face)||1,w=A.rot*(A.tf||s);A.rot=(w+turnTo(p.ta-w)*(1-Math.exp(-dt*16)))*s;A.tf=s}else{A.tf=0;A.rot+=((st==='hurt'&&p.ground?0:rot)-A.rot)*(1-Math.exp(-dt*16))}
 A.sv+=(-420*A.sq-17*A.sv)*dt;A.sq=Math.max(-.3,Math.min(.25,A.sq+A.sv*dt));
 // spinning on the record, then settling back to facing forward
 if(st==='charge'||st==='mosh'){A.tw+=dt*(9+20*(p.chg||.6));A.face=Math.cos(A.tw)*f}else{A.tw=0;const tw=A.fk&&FLASH[A.fk][2];if(A.turn&&st==='win')A.face=Math.cos(A.turn)*f;else if(tw)A.face+=(f*Math.cos(TAU*tw*ease(sat(A.ft/FLASH[A.fk][0])))-A.face)*(1-Math.exp(-dt*70));else A.face+=((st==='tube'?-Math.tanh(2.6*Math.cos(7*Math.PI*ease(sat((p.tu-.08)/.8)))):f)-A.face)*(1-Math.exp(-dt*22))}
 A.wr+=((st==='wallrun'?1:0)-A.wr)*(1-Math.exp(-dt*18));A.cl=(A.cl||0)+((st==='cloud'?1:0)-(A.cl||0))*(1-Math.exp(-dt*14));A.rec+=((p.chg>0||p.ride>0?1:0)-A.rec)*(1-Math.exp(-dt*16));
 if(flop&&dt>0)limp(p,A,dt,ovx,ovy);
 // hair and loose cloth: each link chases the one before it
 A.full=A.rot+A.spin+(A.flip?ease(Math.min(1,A.flip))*TAU:0)+flashTurn(A);
 const want=Math.atan2(vx/430,Math.max(-1.2,1-p.vy/520-2.1*(calm?0:A.gold||0)))-A.full+(st==='run'?Math.sin(A.ph*2*TAU)*.22:st==='idle'||st==='win'?Math.sin(t*4.6)*.1:0);
 let up=want;for(let i=0;i<4;i++){const d=(((up-A.hr[i]+Math.PI)%TAU)+TAU)%TAU-Math.PI;A.hv[i]+=(d*(230-i*42)-A.hv[i]*(17-i*2))*dt;A.hr[i]+=Math.max(-14,Math.min(14,A.hv[i]))*dt;if(Math.abs(A.hr[i])>TAU)A.hr[i]%=TAU;up=A.hr[i]*.55+want*.45}
 A.lk+=((p.ground?0:Math.max(-1,Math.min(1,p.vy/500)))-A.lk)*(1-Math.exp(-dt*12));
 if(A.sgn){A.sn=A.sgn;A.snb=A.two}A.fg+=((A.sgn?1:0)-A.fg)*(1-Math.exp(-dt*20));
 // hats float up in a fall and settle with a bounce; what a special puts on springs in, past full size, and out again
 A.hbv+=(((A.lk>0?-7*A.lk:-1.5*A.lk)-A.hb)*430-A.hbv*15)*dt;A.hb+=A.hbv*dt;
 A.pk+=((A.sp===16&&A.spT<1.5?0:1)-A.pk)*(1-Math.exp(-dt*(A.spT<1.5?26:5)));
 for(const n of POPS){const z=A.z[n]||=[0,0],on=p[n]>0&&!(n==='kart'&&p.stun>0);if(!on&&!z[0])continue;z[1]+=(((on?1:0)-z[0])*300-z[1]*(on?17:34))*dt;z[0]+=z[1]*dt;if(!on&&z[0]<.01)z[0]=z[1]=0}
 return ev}
// ---------- drawing the body ----------
let HALO=0,HC='#fff',LW=1; // while HALO is set, every shape is a fat blob in HC: the outline that tells players apart
function ink(c,q,fill,w=3){c.lineJoin=c.lineCap='round';if(HALO){c.strokeStyle=HC;c.lineWidth=w+HALO;c.stroke(q);return}
 if(fill){c.fillStyle=fill;c.fill(q)}c.strokeStyle=INK;c.lineWidth=w*LW;c.stroke(q)}
function line(c,pts,w,col=INK){if(HALO)return;c.beginPath();for(const[x,y]of pts)c.lineTo(x,y);c.lineWidth=w*LW;c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.stroke()}
function dot(c,x,y,a,b,col){if(HALO||!(a>0&&b>0))return;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=col;c.fill()}
function soft(p){const q=new Path2D,n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];q.moveTo(...m(p[n-1],p[0]));for(let i=0;i<n;i++)q.quadraticCurveTo(...p[i],...m(p[i],p[(i+1)%n]));q.closePath();return q}
const hard=p=>{const q=new Path2D;for(const a of p)q.lineTo(...a);q.closePath();return q},ball=(x,y,a,b=a)=>{const q=new Path2D;q.ellipse(x,y,a,b,0,0,TAU);return q};
function tube(pts,w,off=0){const L=[],R=[],n=pts.length-1;pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,h=w(i/n)/2,x=-(b[1]-a[1])/d,y=(b[0]-a[0])/d;L.push([p[0]+x*(h+off),p[1]+y*(h+off)]);R.push([p[0]-x*(h-off),p[1]-y*(h-off)])});return soft([L[0],...L,L[n],R[n],...R.reverse(),R[n]])}
function curve(a,j,d,n=6){const cx=1.6*j[0]-.3*(a[0]+d[0]),cy=1.6*j[1]-.3*(a[1]+d[1]),o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*a[0]+2*u*t*cx+t*t*d[0],u*u*a[1]+2*u*t*cy+t*t*d[1]])}return o}
function reach(a,b,l1,l2,dir){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;const m=Math.min(d,l1+l2-.5);if(d>m){dx*=m/d;dy*=m/d;d=m}d=Math.max(d,Math.abs(l1-l2)+2);const an=Math.atan2(dy,dx)+dir*Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));return[[a[0]+Math.cos(an)*l1,a[1]+Math.sin(an)*l1],[a[0]+dx,a[1]+dy]]}
function strand(c,A,th,x,y,len,w0,w1,base,ph,col,n=5){const p=[[x,y]];for(let i=0;i<n;i++){const a=base*(1-i/n)+A.hr[Math.min(3,i)]*(.75+i*.08)-th+Math.sin(ph*2.1+i)*.09;x-=Math.sin(a)*len/n;y+=Math.cos(a)*len/n;p.push([x,y])}ink(c,tube(p,t=>mix(w0,w1,t)),col,2.8);return p}
function drawLeg(c,k,A,hip,P,i,dark){const[kn,an]=reach(hip,[P[i],P[i+1]],28,27,-1),col=dark?shade(k.leg,.8):k.leg,W={baggy:[12,13,15],flare:[10,10,18],slim:[9.5,9,8.5]}[k.cut],w=t=>t<.5?mix(W[0],W[1],t*2):mix(W[1],W[2],t*2-1),cv=curve(hip,kn,an);
 const shoe=()=>{c.save();c.translate(...an);c.rotate(P[i+2]);const s=dark?shade(k.sc,.82):k.sc,o=dark?shade(k.sole,.82):k.sole;
  if(k.shoe==='boot'){ink(c,soft([[-7,-15],[-7,-15],[5,-15],[5,-15],[6,-6],[17,-4],[19,3],[-8,3],[-8,3]]),s);ink(c,hard([[-9,1.5],[19,1.5],[18,6.5],[-8,6.5]]),o,2.4)}
  else{ink(c,soft([[-8,-7],[-8,-7],[4,-9],[9,-5],[19,-3],[20,4],[-9,4],[-9,4]]),s);ink(c,hard([[-10,2],[20,2],[19,6],[-9,6]]),o,2.4);line(c,[[5,-5],[9,-1]],1.6,shade(k.sc,.6))}c.restore()};
 if(k.cut==='slim'){ink(c,tube(cv,w),col);shoe()}else{shoe();ink(c,tube(cv,w),col)}}
function drawArm(c,k,A,sh,P,i,dark){const[el,ha]=reach(sh,[sh[0]+P[i],sh[1]+P[i+1]],22,21,1),d=dark?.8:1,col=shade(k.sl,d),cv=curve(sh,el,ha),a=Math.atan2(ha[1]-el[1],ha[0]-el[0]);
 c.save();c.translate(...ha);c.rotate(a);if(A.fg>.05&&(!dark||A.snb))fingers(c,k,A.sn,A.fg,d);ink(c,soft([[-3,-5],[3,-6.4],[8,-4],[8.4,3],[3,6],[-3,5]]),shade(k.skin,d),2.8);line(c,[[4.6,-2.6],[8,-2.2]],1.3);line(c,[[5,.8],[8.2,1]],1.3);c.restore();
 const s=cv.slice(0,6);if(k.short){ink(c,tube(s,t=>mix(8.6,7.6,t)),shade(k.skin,d));if(!k.bare)ink(c,tube(cv.slice(0,4),t=>mix(11,13,t)),col)}else ink(c,tube(s,t=>k.gear==='polo'?mix(12,13,Math.sin(t*3)):k.gear==='puffer'||k.gear==='fur'?mix(13.4,12,t):mix(10.5,9.5,t)),col);if(HALO)return[ha,a];
 if(k.gear==='polo'){ink(c,tube(cv.slice(0,3),()=>10),shade(k.top,d),2.4);line(c,[[cv[2][0]-5,cv[2][1]-1],[cv[2][0]+5,cv[2][1]+2]],2.6,'#c9ced8')}
 if(k.gear==='puffer')for(const j of[1,2,3,4]){const[x,y]=cv[j],[X,Y]=cv[j+1],d=Math.hypot(X-x,Y-y)||1,u=-(Y-y)/d*5.4,v=(X-x)/d*5.4;line(c,[[x-u,y-v],[x+u,y+v]],1.7,shade(k.sl,.62))}
 if(k.gear==='fur')for(const j of[1,3,5]){const[x,y]=cv[j];line(c,[[x-4,y-1],[x-2,y+2],[x,y-1],[x+2,y+2],[x+4,y-1]],1.4,'#77717f')}
 if(k.strp)line(c,cv.slice(0,6).map(([x,y])=>[x-3,y-1]),2,k.strp);
 if(k.ink){const[x,y]=cv[4];line(c,[[x-3,y-2],[x+1,y],[x-3,y+2]],1.4,shade(k.skin,.55));line(c,[[cv[5][0]-2,cv[5][1]-2],[cv[5][0]+2,cv[5][1]+2]],1.4,shade(k.skin,.55))}
 if(k.watch&&!dark){const[x,y]=cv[5];line(c,[[x-4,y-3],[x+4,y+3]],4,k.watch===2?'#e3e7ee':'#ffcf3a');ink(c,ball(x,y,3.6),'#dff4ff',1.8)}
 const cuff=(j,w,q)=>{const[x,y]=s[j],b=a+1.57;line(c,[[x-Math.cos(b)*4,y-Math.sin(b)*4],[x+Math.cos(b)*4,y+Math.sin(b)*4]],w,q)};
 if(k.gear==='varsity'){cuff(5,4.4,shade('#f3f1ec',d));cuff(4,1.8,shade('#f3f1ec',d))}else if(k.gear!=='coat'&&!k.short)cuff(5,2.2,k.gear==='polo'?'#4a4853':shade(k.sl,.6));
 if(k.gear==='leather'&&!dark)for(const j of[1,2]){const[x,y]=cv[j];ink(c,hard([[x-5,y-2],[x-11,y-1],[x-5,y+3]]),'#dfe3ea',1.8)}
 return[ha,a]}
function star(c,x,y,r,fill,w=1.6){const p=[];for(let i=0;i<10;i++){const a=i*TAU/10-1.57,q=i%2?r*.45:r;p.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}ink(c,hard(p),fill,w)}
function torso(c,k,A,hip,P,t){const L=P[2],sway=Math.max(-.7,Math.min(.9,A.hr[1]))*7,b=P[3],w=11,G=k.gear,hem=G==='coat'?20:G==='leather'?5:8;c.save();c.translate(...hip);c.rotate(L);
 if(k.pack){ink(c,soft([[-8,-35],[-19,-38],[-29,-29],[-31,-7],[-23,3],[-8,1]]),k.pack);line(c,[[-29,-15],[-13,-14]],2,shade(k.pack,.6));line(c,[[-24,-31],[-14,-32]],2,shade(k.pack,.6))}
 if(G==='coat'||G==='leather')ink(c,soft([[-9,-3],[9,-3],[9,8],[-9,8]]),k.leg);
 const e=G==='coat'?1.7:.6,body=soft([[-w-sway*e,hem],[-w-sway*e,hem],[w-2-sway*e*.6,hem],[w-2-sway*e*.6,hem],[w-1-b,-12],[w-1,-28],[5,-35],[-6,-35],[-w,-27],[-w+1-b,-12]]);
 if(G==='fur')ink(c,hard(jag([[-w-2,hem+3],[-w-3,-12],[-w-4,-28],[-6,-39],[7,-39],[w+3,-28],[w+2-b,-12],[w,hem+3],[-w-2,hem+3]],4.4,t)),k.top);else ink(c,body,k.top);
 if(!HALO){c.save();c.clip(body);c.fillStyle=shade(k.top,.84);c.beginPath();c.moveTo(-28,-40);c.lineTo(-9,-36);c.quadraticCurveTo(-5-b,-12,-9-sway,hem+6);c.lineTo(-34,hem+6);c.fill();
  if(k.tee){c.fillStyle=k.tee;c.beginPath();c.moveTo(-1,-38);c.lineTo(11,-38);c.lineTo(9-sway*.4,hem+4);c.lineTo(3-sway*.4,hem+4);c.fill();line(c,[[-1,-36],[0,-20],[3-sway*.4,hem+3]],2);line(c,[[11,-34],[11,-20],[9-sway*.4,hem+3]],2)}
  if(G==='puffer')for(const y of[-25,-15,-5])line(c,[[-20,y+2],[-9,y],[-1,y+1]],1.7,shade(k.top,k.tee==='#17151b'?1.7:.66));
  if(G==='tank'){c.fillStyle=k.skin;c.fill(hard([[-18,-42],[-7,-42],[-8.6,-27],[-18,-20]]));c.fill(hard([[8,-42],[18,-42],[18,-22],[9.6,-27]]));line(c,[[-7,-38],[-8.6,-27],[-13,-21]],1.8);line(c,[[8,-38],[9.6,-27],[13,-23]],1.8)}
  if(G==='fur')for(const[x,y]of[[-9,-24],[0,-19],[-8,-10],[2,-6],[-9,2]])line(c,[[x-3,y-1],[x-1.4,y+2],[x,y-1],[x+1.4,y+2],[x+3,y-1]],1.4,'#77717f');
  if(k.art)ART[k.art](c,t,A);
  if(k.print){c.fillStyle='#a9b08a';c.font='600 6.4px Body,sans-serif';c.textAlign='center';c.fillText(k.print,1,-19.5)}
  if(G==='polo'){c.fillStyle='#25242b';c.beginPath();c.moveTo(-22,-24);c.lineTo(-9,-22);c.lineTo(-6-sway*.4,12);c.lineTo(-22,12);c.fill();line(c,[[-9,-22],[-6-sway*.4,12]],2.4,'#c9ced8');line(c,[[6,-33],[6-b*.5,-17]],1.4,'#151a2c');for(const y of[-29,-22])dot(c,6-b*.2,y,1.2,1.2,'#8a90a8')}
  if(G==='hoodie'){line(c,[[-7,2],[-5,-6],[5,-7],[7,1]],1.8,shade(k.top,.6))}
  if(G==='bomber'){line(c,[[6,-34],[7-b,-14],[7-sway*.5,9]],2,shade(k.top,.5));line(c,[[-16,5],[14,5]],5,shade(k.top,.62))}
  if(G==='varsity')for(const y of[3.4,7])line(c,[[-18,y],[1,y]],1.8,'#f3f1ec');
  if(G==='leather'){line(c,[[-8,-20],[-3,-24]],1.8,'#5b5864');line(c,[[-16,3],[2,3]],2.4,'#5b5864')}
  c.restore();if(k.star)star(c,3-b*.6,-17,7.4,'#ffd94a')}
 if(G==='hoodie'){ink(c,soft([[-14,-36],[-7,-41],[7,-39],[9,-32],[-4,-28],[-14,-29]]),shade(k.top,.92),2.8);for(const x of[1,6])line(c,[[x,-31],[x+.6-A.hr[0]*2,-22]],1.7,k.str||shade(k.top,k.top==='#33313a'?2.6:1.5))}
 if(G==='leather'){ink(c,hard([[-2,-37],[-9,-34],[-3,-22],[1,-29]]),'#3a3741',2.4);for(const x of[-13,-8])ink(c,hard([[x-2.6,-32],[x-2,-41],[x+2.8,-34]]),'#dfe3ea',1.8)}
 if(G==='coat'){ink(c,hard([[-1,-37],[-8,-34],[-3,-18],[2,-27]]),'#dcdce3',2.2);if(!HALO)line(c,[[-9,0],[-3,0]],1.8,'#9a9aa8')}
 if(k.band)ink(c,soft([[-10,5],[8,5],[8,11],[-10,11]]),k.band,2.4);
 if(G==='polo'){ink(c,hard([[-5,-43],[11,-43],[10,-31],[4,-21],[-3,-31]]),shade(k.skin,.93),2.2);for(const q of[[[-2,-38],[1,-35],[-1,-32],[2,-29]],[[4,-39],[6,-36],[3,-34],[6,-31]],[[9,-38],[7,-35],[8,-32]],[[3,-28],[5,-26]]])line(c,q,1.5,'#3d3a46');ink(c,hard([[-11,-35],[-5,-40],[4,-22],[-4,-22]]),shade(k.top,1.3),2.2);ink(c,hard([[11,-40],[14,-35],[10,-24],[4,-22]]),shade(k.top,1.3),2.2)}
 if(k.lap)ink(c,hard([[-1,-38],[-9,-35],[-5.6,-24],[1,-30]]),k.lap,2.2);
 if(G==='race')ink(c,soft([[-9,-42],[8,-43],[10,-33],[2,-30],[-9,-33]]),'#1b2030',2.6);
 if(k.chain2){const s=A.hr[0]*3.6,q=[[-5,-33],[-1-s*.5,-21],[5-s,-17],[10,-24],[11,-33]];line(c,q,4.4);line(c,q,2.4,'#e3e7ee')}
 if(k.chain){const s=A.hr[0]*3,q=[[-4,-34],[0-s*.5,-25],[5-s,-22],[9,-27],[10,-34]];line(c,q,5.4);line(c,q,3.2,k.chain===1?'#ffcf3a':k.chain);if(k.cross){const x=5-s;for(const[w,q]of[[5,INK],[2.4,'#dfe3ea']]){line(c,[[x,-21],[x,-10]],w,q);line(c,[[x-3.4,-17.4],[x+3.4,-17.4]],w,q)}}if(k.pend){const x=5-s,y=-14;ink(c,ball(x,y-3,3.4,4),'#cfd3dc',1.8);ink(c,soft([[x-7,y+1],[x+7,y+1],[x+7,y+4.4],[x-7,y+4.4]]),'#c02a3a',1.8);if(!HALO){dot(c,x-4,y+5.6,1.3,1.3,'#f3f1ec');dot(c,x+4,y+5.6,1.3,1.3,'#f3f1ec')}}}
 if(k.pack)line(c,[[-6,-34],[-8,-20],[-7,-8]],4.4,shade(k.pack,.7));
 if(k.scarf){const s=Math.max(-1.2,Math.min(1.2,A.hr[1]));ink(c,tube([[4,-34],[2-s*5,-22],[-2-s*13,-4]],()=>10),shade(k.scarf,.9),2.6);line(c,[[-5-s*13,-4],[-6-s*14,1]],1.6);line(c,[[1-s*13,-3],[1-s*14,2]],1.6);ink(c,soft([[-15,-38],[0,-45],[14,-39],[14,-28],[0,-25],[-15,-28]]),k.scarf,2.8)}
 c.restore()}
// Head space: the face looks right in three-quarter view. Eyes sit at (1.5,-5) and (15,-5).
function hairBack(c,k,A,th,t){if(k.hair==='dred')return dredBack(c,k,A,th,t);if(k.hair==='mess')return messBack(c,k,A);if(k.hair==='crown')return curls(c,k,A,CROWN[0],1);const h=k.hc,d=shade(h,.8),S=(...a)=>strand(c,A,th,...a);
 if(k.hair==='locs')for(let i=0;i<6;i++)S(-13+i*5,-18+Math.abs(i-2)*1.4,k.len*(1.1-.05*i),7,6,.3-i*.1,t+i,i%2?d:h);
 if(k.hair==='dreads'){for(let i=0;i<6;i++)S(-15+i*3,-14+i*1.6,k.len*(1.05-.05*i),7,5.4,.5-i*.13,t+i,i%2?d:h);S(17,-12,30,5.4,4.6,-.12,t+9,d,4)}
 if(k.hair==='long'||k.hair==='bangs'){for(let i=0;i<4;i++)S(-12+i*6,-10+i,k.len*(1.06-.05*i),15,8,.26-i*.1,t+i*.7,i%2?d:h);S(17,-12,k.len*.82,9,5,-.14,t+4,d)}
 if(k.hair==='shag')for(let i=0;i<5;i++)S(-14+i*5,-10+i*2,k.len*(1.1-i*.06),13,3,.55-i*.2,t+i,i%2?h:d);
 if(k.hair==='spike'){const q=A.hr[0]*5,o=[],n=[[-20,18,13],[-27,3,12],[-31,-14,14],[-24,-31,15],[-9,-44,16],[9,-46,16],[25,-36,14],[32,-19,12],[27,-2,9]];n.forEach(([x,y],i)=>{const m=n[i+1];o.push([x-(x<12?q:0),y]);if(m)o.push([(x+m[0])*.34,(y+m[1])*.36-6])});ink(c,hard([...o,[12,2],[-8,10]]),k.tip,3);if(!HALO){c.save();c.translate(0,-4);c.scale(.8,.8);c.fillStyle=h;c.fill(hard([...o,[12,2],[-8,10]]));c.restore()}}
 if(k.hair==='curl')curls(c,k,A,[[-24,4,10],[-29,-10,11],[-28,-26,12],[-18,-40,12],[-2,-47,12],[14,-46,12],[27,-36,11],[32,-20,10],[29,-5,9],[-16,14,8]],1);
 if(k.hair==='puff'){puff(c,k,A,-18,-27,14.5);puff(c,k,A,17,-31,12.5)}}
// a cloud of curls: lumps around a middle, dark at the roots
function curls(c,k,A,L,back){const h=k.hc,d=shade(h,.72),sx=A.hr[back?2:0]*3.4,q=new Path2D;for(const[x,y,z]of L){const X=x-sx*sat((10-y)/50),Y=y+A.sq*22*sat((10-y)/50);q.moveTo(X+z,Y);q.arc(X,Y,z,0,TAU)}
 c.lineJoin='round';c.strokeStyle=HALO?HC:INK;c.lineWidth=HALO?3+HALO:6*LW;c.stroke(q);if(HALO)return;c.fillStyle=back?shade(h,.86):h;c.fill(q);if(back){c.beginPath();c.ellipse(0,-14,24,26,0,0,7);c.fill()}
 c.lineWidth=1.7*LW;c.strokeStyle=d;c.lineCap='round';c.beginPath();for(const[x,y,z]of L){const X=x-sx*sat((10-y)/50);for(const[a,b,e]of[[-.25,.2,.42],[.35,-.3,.34]]){c.moveTo(X+a*z+Math.cos(.4)*e*z,y+b*z+Math.sin(.4)*e*z);c.arc(X+a*z,y+b*z,e*z,.4,4.3)}}c.stroke()}
function puff(c,k,A,x,y,r){x-=A.hr[0]*3;y+=A.sq*18;const b=[];for(let i=0;i<18;i++){const a=i/18*TAU,q=i%2?r*.93:r*1.15;b.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}ink(c,soft(b),k.hc);if(HALO)return;c.lineWidth=1.7;c.strokeStyle=shade(k.hc,.74);for(const[a,b,s]of[[-4,3,3.6],[4,-3,3.2],[4,6,2.6],[-5,-5,2.8]]){c.beginPath();c.arc(x+a,y+b,s,.4,4.4);c.stroke()}}
function hairFront(c,k,A,th,t){if(k.hat){k.fr?.forEach(([x,y,l,b],i)=>loc(c,k,A,th,x,y,l,b,t+x,i%2));return hat(c,k,A,t)}if(k.hair==='dred')return dredFront(c,k,A,th,t);if(k.hair==='mess')return messFront(c,k,A);if(k.hair==='crown')return curls(c,k,A,CROWN[1]);const h=k.hc,dk=shade(h,.7),S=(...a)=>strand(c,A,th,...a),sw=Math.max(-.6,Math.min(.6,A.hr[1]))*4;
 if(k.hair==='locs'){ink(c,soft([[-15,-2],[-19,-14],[-14,-29],[2,-36],[17,-31],[22,-18],[17,-16],[6,-21],[-6,-18],[-11,-8]]),h);
  for(const[x,y,l,b]of[[20,-23,9,-.7],[14,-28,9,-.35],[7,-30,9,.05],[0,-29,10,.45],[-9,-25,30,.2],[-14,-18,32,.22]]){const p=S(x,y,l,6.6,5.6,b,t+x,x%2?h:shade(h,1.35),3);if(!HALO){const e=p[3],f=p[2],a=Math.atan2(e[1]-f[1],e[0]-f[0])+1.57;line(c,[[mix(f[0],e[0],.6)-Math.cos(a)*2.6,mix(f[1],e[1],.6)-Math.sin(a)*2.6],[mix(f[0],e[0],.6)+Math.cos(a)*2.6,mix(f[1],e[1],.6)+Math.sin(a)*2.6]],2.6,'#cfd3dc')}}}
 if(k.hair==='dreads'){ink(c,soft([[-14,3],[-18,-12],[-13,-27],[4,-32],[18,-26],[21,-15],[14,-20],[2,-21],[-7,-14],[-10,0]]),h);for(const q of[[[-14,-18],[-3,-23]],[[-10,-26],[3,-24]],[[2,-31],[11,-23]]])line(c,q,1.7,dk);S(-10,-10,44,6,5,.16,t+2,h,5)}
 if(k.hair==='long'){ink(c,soft([[-14,20],[-19,2],[-17,-20],[-6,-32],[8,-32],[8,-32],[4,-22],[-3,-12],[-7,4],[-8,20]]),h);ink(c,soft([[7,-32],[7,-32],[18,-28],[23,-14],[23,4],[20,8],[20,-8],[15,-20]]),h);line(c,[[-12,-18],[-2,-27]],1.6,dk);line(c,[[-13,-4],[-9,-14]],1.6,dk)}
 if(k.hair==='bangs'){ink(c,soft([[-14,22],[-19,4],[-19,-20],[-6,-34],[12,-33],[23,-20],[23,-11],[23,-11],[-5,-11],[-5,-11],[-7,4],[-8,22]]),h);for(const x of[1,6,11,17])line(c,[[x-1,-21],[x,-12.5]],1.5,dk);
  const p=[];for(let i=0;i<=10;i++){const a=Math.PI*(1.02+i/10*.72);p.push([1+Math.cos(a)*19,-6+Math.sin(a)*30])}line(c,p,7);line(c,p,3.8,'#59616f');ink(c,ball(-14,0,7,9.4),'#444b57',2.8);if(!HALO)dot(c,-14.6,0,3.4,5.4,'#7a8494');star(c,-3,-20,5.6,'#ffd94a',1.6)}
 if(k.hair==='shag'){ink(c,hard([[-14,20],[-18,9],[-22+sw,2],[-19,-14],[-14,-27],[-4,-34],[2,-37],[9,-33],[18,-29],[24,-17],[25+sw*.4,0],[21,-3],[20,6],[14,1],[10,7],[8,-6],[4,-14],[-1,-11],[-5,-15],[-7,-1],[-8,9],[-9,18],[-12,13]]),h);for(const q of[[[-13,-18],[-10,-6]],[[0,-28],[2,-18]],[[12,-27],[15,-8]]])line(c,q,1.6,shade(h,.76))}
 if(k.hair==='spike'){ink(c,hard([[-14,6],[-18,-10],[-15,-27],[0,-35],[17,-30],[23,-18],[17,-20],[14,-12],[8,-21],[2,-12],[-3,-21],[-7,-10],[-9,6]]),h);for(const q of[[[-9,-25],[-13,-14]],[[2,-31],[0,-24]],[[12,-28],[13,-21]]])line(c,q,1.6,k.tip)}
 if(k.hair==='curl')curls(c,k,A,[[-15,-9,7],[-14,-22,9],[-3,-30,9.5],[10,-32,9.5],[21,-25,8.5],[-6,-21,6],[4,-23,6],[13,-22,5.6],[23,-15,5]]);
 if(k.hair==='crop'){ink(c,hard([[-14,1],[-16,-10],[-18,-20],[-14,-24],[-13,-30],[-7,-31],[-4,-36],[2,-34],[7,-38],[11,-34],[17,-34],[18,-28],[22,-24],[21,-17],[17,-21],[10,-20],[3,-23],[-5,-19],[-9,-13],[-10,-3]]),h);for(const q of[[[-11,-25],[-8,-18]],[[-3,-32],[-1,-25]],[[5,-34],[6,-26]],[[13,-31],[13,-24]]])line(c,q,1.6,shade(h,.7));line(c,[[-7,-28],[0,-31]],1.8,shade(h,1.4))}
 if(k.hair==='puff'){ink(c,soft([[-14,2],[-18,-12],[-13,-27],[3,-33],[17,-28],[22,-16],[20,-13],[12,-21],[3,-25],[-6,-15],[-10,1]]),h);line(c,[[3,-32],[3,-25]],1.7,dk);line(c,[[-13,-21],[-4,-20]],1.6,dk);line(c,[[17,-25],[10,-23]],1.6,dk);ink(c,ball(-15,-19,3),'#ffcf3a',2);ink(c,ball(14,-27,3),'#ffcf3a',2)}}
function face(c,k,A,t){const m=A.mood,sk=k.skin,hurt=m==='hurt',lo=shade(sk,.62),bl=hurt||m==='win'?0:sat(1.6-Math.abs((t*.37+k.n.length*.21)%1-.975)/.014);
 if(k.hood)return hooded(c,k,A,hurt,t);
 ink(c,ball(-13,1,4.4,6.2),sk,2.6);if(k.ring)ink(c,ball(-13.6,8,1.8),k.ring,1.6);
 ink(c,soft([[-13,-8],[-11,-25],[4,-29],[18,-24],[20.6,-8],[18.6,8],[13,20],[4,23],[-7,17],[-12.5,5]]),sk);if(k.goat)ink(c,soft([[2.6,19],[10,20.4],[16,17.6],[13,26],[8,28.4],[4,25]]),k.goat,2);if(HALO)return;
 if(!k.phones)line(c,[[-14.4,-2],[-12,.4],[-14,3]],1.3,lo);
 if(k.stub){line(c,[[5,11],[10,9.6],[16,10.4]],2,shade(sk,.5));for(const[x,y]of[[3,17],[7,19.6],[12,19],[-2,14]])dot(c,x,y,.8,.8,shade(sk,.5))}
 if(k.shades&&!hurt){if(k.frame)for(const p of[[[-10.6,-14.8],[8.8,-14.8],[8.6,3.6],[-4.4,6.4],[-9.6,-2]],[[8.8,-14.8],[27,-14],[25.6,1],[19.4,6],[8.8,4]]])ink(c,hard(p),k.frame,2.6);for(const p of[[[-7,-11],[8,-11],[7.4,1],[-3,2.4],[-6.4,-3]],[[9.6,-11],[23,-10.4],[22,-1],[18,2],[10.6,1]]]){ink(c,hard(p),'#17151b',2.4);line(c,[[p[0][0]+4,-8],[p[0][0]+2.4,-3.6]],1.8,'#6f7686')}line(c,[[-13,-6],[-7,-9]],2.6);line(c,[[7,-9.6],[10,-9.6]],2.4)}
 else for(const[x,r,i]of[[1.5,7.8,0],[15,7.1,1]]){const y=-5;
  if(hurt){const d=i?-1:1;line(c,[[x-4*d,y-4],[x+3*d,y],[x-4*d,y+4]],2.4);continue}
  const q=ball(x,y,r,r*1.04),lid=Math.max(bl,(k.lid||0)*(m==='chill'?1:m==='go'?.55:.15));c.fillStyle='#fff';c.fill(q);c.save();c.clip(q);
  if(lid<.75)dot(c,x+1.7+(k.wild?(i?1:-1.6):0),y+.4+A.lk*3+lid*2.4,1.75,1.75,INK);if(lid){c.fillStyle=shade(sk,.93);c.fillRect(x-r-1,y-r-1,r*2+2,r*2*lid+1);line(c,[[x-r-1,y-r+r*2*lid],[x+r+1,y-r+r*2*lid]],1.9)}c.restore();c.lineWidth=2.1;c.strokeStyle=INK;c.stroke(q);
  if(k.bag)line(c,[[x-4.6,y+r+2.2],[x,y+r+3.4],[x+4,y+r+2.4]],1.2,lo)}
 if(!(k.shades&&!hurt)){const u=k.mean?1.2:m==='go'?.7:m==='fall'||hurt?-1:0,z=m==='fall'||m==='win'?-3:0,h=shade(k.hc,k.hc==='#ecd889'?.7:.85);line(c,[[-3.4,-15.4-u*1.8+z],[5.4,-15+u*1.9+z]],2.4,h);line(c,[[11,-15+u*1.9+z],[18.6,-15.2-u*1.8+z]],2.4,h)}
 line(c,[[9.4,1.4],[12.8,5.4],[8.8,6.6]],1.7,shade(sk,.45));
 if(k.stud)dot(c,15,17,1.1,1.1,'#cfd3dc');
 if(k.glass&&!hurt)for(const x of[1.5,15]){for(const[w,q]of[[4.4,INK],[1.7,'#9a6a3a']]){c.lineWidth=w*LW;c.strokeStyle=q;c.beginPath();c.arc(x,-5,9.6,0,7);c.stroke()}}
 if(k.tash&&!hurt)line(c,[[4.6,9.4],[10,7.8],[16.4,8.4]],2.4,k.goat);
 if(m==='chill'&&k.mouth)MOUTH[k.mouth](c,k);
 else if(m==='chill')line(c,k.mean?[[4,13],[10,14.4],[16.6,10.4]]:k.wild?[[3,12],[9,14.6],[16,11.6]]:[[4,13.6],[9.4,14],[15,13]],2);
 else if(hurt)line(c,[[3,15],[6,12.6],[9,15],[12,12.6],[15,14.6]],2);
 else{const big=m!=='go',q=big?soft([[1,9.4],[1,9.4],[18,8.6],[18,8.6],[15.6,20],[5.4,21]]):soft([[2,10],[2,10],[17.4,9.4],[17.4,9.4],[15,17.4],[6,18]]);c.save();c.fillStyle='#4d1620';c.fill(q);c.clip(q);c.fillStyle='#fff';c.fillRect(-2,8,24,big?4.6:3.8);dot(c,10,big?20:17.6,5.6,3.6,'#d9707f');c.restore();c.lineWidth=2;c.strokeStyle=INK;c.stroke(q)}}
function bodyPass(c,p,t){const A=p.A,k=CH[p.ch],P=A.P,L=P[2],hip=[P[0],P[1]];
 const neck=[hip[0]+Math.sin(L)*31+P[3]*.3,hip[1]-Math.cos(L)*31],sh=[neck[0]-Math.sin(L)*5,neck[1]+Math.cos(L)*5],th=L*.45+P[4],up=k.tat?30:21,hd=[neck[0]+Math.sin(L*.6+P[4])*up+2,neck[1]-Math.cos(L*.6+P[4])*up];
 const n=[Math.cos(L)*4,Math.sin(L)*4];A.hd=hd;
 drawArm(c,k,A,[sh[0]+n[0],sh[1]+n[1]],P,13,true);
 c.save();c.translate(...hd);c.rotate(th);c.scale(1.04,1.04);hairBack(c,k,A,th,t);c.restore();
 drawLeg(c,k,A,[hip[0]+3,hip[1]],P,8,true);drawLeg(c,k,A,[hip[0]-3,hip[1]],P,5,false);
 ink(c,tube([[neck[0],neck[1]+4],[mix(neck[0],hd[0],.5),mix(neck[1],hd[1],.5)],hd],()=>8.6),shade(k.skin,.86),2.8);
 torso(c,k,A,hip,P,t);
 c.save();c.translate(...hd);c.rotate(th);c.scale(1.04,1.04);face(c,k,A,t);hairFront(c,k,A,th,t);if(p.wearT>0&&WEAR[p.wear])WEAR[p.wear](c,A,th,t);c.restore();
 const[ha]=drawArm(c,k,A,[sh[0]-n[0]*1.2,sh[1]-n[1]],P,11,false);A.hl=ha;if(k.snake)pet(c,A,neck,t);
 if(!HALO&&A.thr<.1&&A.prop)A.prop==='diss'?disc(c,ha[0],ha[1]-6,.6):A.prop==='merch'?crate(c,ha[0],ha[1],.7):micIcon(c,ha[0],ha[1]-6,.7)}
function drawRacer(c,p,t,halo=6){const A=p.A;if(!A?.P)return;const hy=A.P[1],lift=A.sq,ca=Math.cos(A.full),sa=Math.sin(A.full),ct=Math.cos(A.tilt),st=Math.sin(A.tilt);
 c.save();const tn=A.turn&&A.st==='win',lo=A.fk?.44:tn||/charge|mosh|tube/.test(A.st)?.34:.5,fx=Math.abs(A.face)<lo?lo*(tn||/charge|mosh|tube|flash/.test(A.st)?Math.sign(A.face)||1:A.f):A.face,ox=-30*A.wr+(A.hx||0);c.scale(fx*(1-lift*.7)*(1-.35*A.wp),(1+lift)*(1-.97*A.wp));c.translate(ox,0);c.rotate(A.tilt);c.translate(0,hy);c.rotate(A.full);c.translate(0,-hy);
 if(halo){HALO=halo;bodyPass(c,p,t);HALO=0}bodyPass(c,p,t);c.restore();
 const x=A.hl[0],y=A.hl[1]-hy,X=x*ca-y*sa,Y=x*sa+y*ca+hy;A.hand=[(X*ct-Y*st+ox)*fx,X*st+Y*ct]}
function disc(c,x,y,s=1,r=0){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);ink(c,ball(0,0,23),'#d5d9e6',4.4);
 if(!HALO){for(const[a,q]of[[.2,'#ff86c0'],[.55,'#ffd42e'],[.9,'#59e0ff']])for(const o of[0,Math.PI]){c.fillStyle=q;c.beginPath();c.moveTo(0,0);c.arc(0,0,20.5,a+o,a+o+.35);c.fill()}dot(c,0,0,12,12,'#ff4b3e');line(c,[[-7,-5],[-2,-2]],2.4);line(c,[[7,-5],[2,-2]],2.4);line(c,[[-5,6],[0,3.4],[5,6]],2.4)}c.restore()}
function crate(c,x,y,s=1,r=0){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);ink(c,hard([[-18,-16],[-29,-25],[-7,-22],[0,-17],[8,-23],[29,-24],[18,-16]]),'#b87a3a',4);if(!HALO){ink(c,hard([[-9,-17],[-7,-27],[0,-24],[7,-28],[10,-17]]),'#ff4f93',3)}ink(c,hard([[-20,-17],[20,-17],[18,16],[-18,16]]),'#e0a45c',4.4);
 if(!HALO){c.fillStyle='#ffd42e';c.fillRect(-17.5,-7,35.5,8);line(c,[[-6,12],[-6,4.5],[0,9.5],[6,4.5],[6,12]],2.6)}c.restore()}
function micIcon(c,x,y,s=1,r=-.7){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);ink(c,hard([[-4,-2],[4,-2],[2.6,22],[-2.6,22]]),'#2c2833',4);ink(c,ball(0,-9,8.5),'#d5d9e6',4.4);if(!HALO){line(c,[[-6,-12],[5,-3]],1.5,'#8b90a6');line(c,[[-2,-16],[7,-8]],1.5,'#8b90a6');line(c,[[-6,-5],[4,-15]],1.5,'#8b90a6');line(c,[[-4.5,-1],[4.5,-1]],3,'#ffd42e')}c.restore()}
