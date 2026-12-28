// Momentum, max speed, the danger warning and the anime attacks. node tricks5.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x))};
p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message,e.stack.split('\n')[1])});await p.goto(require('./track').URL);await p.waitForFunction(()=>READY&&(lset('lt-ride','1'),1));await require('./track').small(p);
const r=await p.evaluate(OLD=>{const FLAT={...OLD,w:16000,solid:[[0,0,16000,140],[0,0,200,1800],[15700,0,300,1800],[200,1560,15500,240]],grip:[],one:[],slope:[],strip:[],box:[],train:null,rail:null,path:[[700,1500],[14000,1500],[14000,400],[700,400],[700,1500]]};useMap(FLAT);const m=G.ps[0],d=G.ps[1],o={};
 const zero={vx:0,vy:0,h:58,ground:true,grade:0,stun:0,inv:0,item:null,face:1,rope:null,hk:null,slide:false,dive:false,air:1,cd:0,lock:0,coy:0,wallT:0,tk:0,meter:1,onT:false,hop:false,turn:0,down:0,crawl:0,side:0,sw:0,trk:0,dash:0,dv:0,ride:0,chg:0,wr:0,hero:0,mosh:0,ghost:0,cloud:0,mute:0,spc:9,out:false,mo:0,star:0,frz:0,wear:null,wearT:0,cast:0,ss:false};
 const at=(z,e)=>{for(const k in kb)delete kb[k];for(const k in tap)delete tap[k];readInput();Object.assign(m,zero,{x:1000,y:1560},z);m.prog=0;track(m);Object.assign(G,{pulse:[],sm:0,fly:[],merch:[],zones:[],fx:[],atk:[],cuts:[],stop:null,pops:[],time:1,dg:0});Object.assign(inp,{jump:0,cast:0,use:0,dash:0,sp:0,hold:0});Object.assign(d,zero,{x:9000,y:1560,face:-1},e);d.prog=e?.prog??m.prog+3000};
 const run=(n,f)=>{for(let i=0;i<n;i++){f?.(i);G.time=1;m.trk=9;tick(1/60)}},R=()=>{kb.ArrowRight=1};
 at({x:300});let v=[],pops=0;run(420,i=>{R();if(i%60===59)v.push(Math.round(m.vx));if(m.ss)pops||=i});o.build=v;o.maxAt=+(pops/60).toFixed(1);
 at({x:300});let q=0;run(300,i=>{R();kb.KeyV=1;if(m.ss)q||=i});o.boostAt=+(q/60).toFixed(1);o.boosting=m.boosting;
 at({x:900,vx:1200,mo:1,ss:true});run(120);const mo=m.mo;at({x:4000,vx:1200,mo:1});run(1);knock(m,-200,-300,.4);o.lose=[+mo.toFixed(2),+m.mo.toFixed(2)];
 d.dummy=false;d.local=false;at({x:900,vx:640,mo:0},{x:900,prog:2000});run(60,R);const behind=m.mo;at({x:900,vx:640,mo:0},{x:900,prog:-300});run(60,R);o.catchup=[+m.mo.toFixed(2),+behind.toFixed(2)];d.dummy=d.local=true;
 // every attack: hits someone standing, and the stated way out works
 const hit=(k,e,f,z)=>{at({item:k,...z},{x:1500,dummy:false,...e});d.dummy=true;run(1);tap.item=1;let h=0,x=d.x;run(110,i=>{f?.(i);if(d.stun>0)h||=i});return[h,Math.round(d.x-x)]};
 for(const k of['cero','kame','hado','purple','push','shinra','titan'])o[k]=hit(k,k==='push'?{x:1300}:0);
 const slideStep=()=>{};const real=step;
 const dodge=(k,how,x=1500)=>{at({item:k},{x});run(1);tap.item=1;let h=0;run(110,()=>{if(how==='slide'){d.slide=true;d.h=30}if(how==='jump'){d.y=1260;d.vy=0;d.ground=false}if(how==='star')d.star=1;if(d.stun>0)h=1});return h};
 // the dummy would stand back up by itself, so it is not stepped here
 const keep=d.local;d.local=false;const seen=(k,how)=>{at({item:k},{x:1500,nx:1500,ny:1560});run(1);tap.item=1;let g='';run(110,()=>{d.nx=1500;d.ny=how==='jump'?1210:1560;d.x=1500;d.y=d.ny;d.ground=how!=='jump';d.slide=how==='slide';d.star=how==='star'?1:0;for(const q of G.pops)if(/Dodged|Blasted|Obliter|Kicked|Flatt/.test(q.s||q.text||q.t||''))g=q.s||q.text||q.t});return g};
 o.pop=G.pops[0]?Object.keys(G.pops[0]):0;o.dodge={ceroSlide:seen('cero','slide'),hadoSlide:seen('hado','slide'),kameSlide:seen('kame','slide'),kameStar:seen('kame','star'),purpleSlide:seen('purple','slide'),kickSlide:seen('shinra','slide'),punchSlide:seen('titan','slide')};d.local=keep;
 // the arm drags the next racer back
 at({item:'gum',prog:0},{x:1700,prog:1600});run(1);tap.item=1;let far=0,near=9e9;run(70,()=>{near=Math.min(near,Math.abs(d.x-m.x))});o.gum=[Math.round(1700-d.x),Math.round(near)];
 at({item:'stop',vx:640},{x:1600,vx:300,ground:true});run(1);tap.item=1;let x0;run(76,i=>{R();if(i===48)x0=[m.x,d.x]});o.stop=[Math.round(m.x-x0[0]),Math.round(d.x-x0[1]),+d.frz.toFixed(2)];
 at({item:'star'},{x:1500});run(1);tap.item=1;let st=0,top=0;run(150,()=>{R();top=Math.max(top,m.vx);if(d.stun>0)st=1});at({star:2});knock(m,-200,-300,.4);o.star=[st,Math.round(top),m.stun];
 // the push clears a CD flying at you
 at({item:'push'},{x:900,item:'diss',prog:-300});applyEv({k:'diss',by:d.id,to:m.id});run(2);tap.item=1;run(80);o.clear=[m.stun,m.inv];
 // recoil: fired behind you, it throws you forward
 at({item:'cero',vx:640,ground:false,y:1100,vy:-400},{x:400,prog:-600});run(1);tap.item=1;let vr=m.vx,kick=0;run(38,()=>{kick=Math.max(kick,m.vx-vr);vr=m.vx});o.recoil=[0,Math.round(kick)];
 // junk from the network
 for(const a of['__proto__','constructor','gum','',null,{},'push'])applyEv({k:'atk',a,by:d.id,x:'x',y:NaN,f:'z',to:5});applyEv({k:'atk',a:'cero',by:d.id,x:'x',y:NaN,f:'z',to:{}});run(60);o.junk=Number.isFinite(m.x)&&Number.isFinite(m.vx);
 at({item:'cero'},{x:1500});tap.item=1;run(5);o.peek=[m.wear,m.wearT>0,G.cuts.length,G.cuts[0]?.a];
 // the danger warning: only online, only near the edge, only for me
 const dg=(role2,x,who)=>{role=role2;at({x:8000});G.phase='run';G.cx=8000;G.cy=900;m.x=8000;m.y=900;d.y=900;d.x=8000;(who==='me'?m:d).x=8000+x;for(let i=0;i<30;i++)danger(m,5,i/60,1/60);const v=+G.dg.toFixed(2);role='solo';return v};
 o.danger=[dg('host',0,'me'),dg('host',700,'me'),dg('host',1000,'me'),dg('host',-1280,'me'),dg('host',1280,'other'),dg('solo',1280,'me')];return o},require('./track').OLD).catch(e=>{console.log('CRASH',e.message);process.exit(2)});
console.log(JSON.stringify(r));
ok('Speed builds the longer you run, up to a set max',r.build.every((v,i,a)=>!i||v>=a[i-1]-1)&&r.build[1]>=600&&r.build[1]<1000&&r.build.at(-1)===1200&&r.maxAt>2.8&&r.maxAt<6.5,[r.build,r.maxAt]);ok('Boost reaches max sooner',r.boostAt<r.maxAt*.7,[r.boostAt,r.maxAt]);
ok('Stopping or a hit costs momentum',r.lose[0]<.2&&r.lose[1]<.9,r.lose);ok('Racers behind build speed faster',r.catchup[1]>r.catchup[0]*1.8,r.catchup);
for(const k of['cero','kame','hado','purple','push','shinra','titan'])ok(k+' hits and throws you away',r[k][0]>0&&r[k][1]>100,r[k]);
ok('Slide goes under Cero, Hadouken and the kick, not Kamehameha, Hollow Purple or the punch',/Dodged/.test(r.dodge.ceroSlide)&&/Dodged/.test(r.dodge.hadoSlide)&&/Oblit/.test(r.dodge.kameSlide)&&/Oblit/.test(r.dodge.purpleSlide)&&/Dodged/.test(r.dodge.kickSlide)&&/Flatt/.test(r.dodge.punchSlide),r.dodge);ok('Super Star shrugs off a Kamehameha',/Dodged/.test(r.dodge.kameStar),r.dodge.kameStar);
ok('The stretching arm drags them back to you',r.gum[0]>250&&r.gum[1]<220,r.gum);ok('Time Stop freezes them while you run',r.stop[0]>250&&!r.stop[1],r.stop);ok('Super Star: past max speed, bonks, cannot be hit',r.star[0]&&r.star[1]>1200&&!r.star[2],r.star);
ok('Almighty Push sends a CD back',!r.clear[0]&&!r.clear[1],r.clear);ok('Recoil boost pushes you forward',r.recoil[1]>r.recoil[0]+150,r.recoil);ok('Junk from the network is ignored',r.junk,r.junk);ok('A move shows its card and prop',r.peek[0]==='cero'&&r.peek[1]&&r.peek[2]===1,r.peek);
ok('Danger warns only me, only near the edge, only online',r.danger[0]===0&&r.danger[1]<.05&&r.danger[2]>.2&&r.danger[3]>.95&&!r.danger[4]&&!r.danger[5],r.danger);
await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})()
