// ---------- pick your racer ----------
addEventListener('resize',()=>{if(READY)backdrop()});new ResizeObserver(()=>{if(CARDS.length)cursors()}).observe($('cards'));
// Every card holds a live racer. The one under your cursor moves at full speed, the rest every third frame.
const CARDS=[],CARDV=[[86,.46],[112,.64],[90,.48],[94,.58],[106,.62],[110,.64],[92,.55],[88,.48],[92,.5],[88,.48],[92,.58],[114,.64],[92,.55],[92,.54],[104,.6]];let frameN=0;
function cardFrame(o,i,dt,t){const c=o.cv,r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(!w)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const x=o.x,on=i===pick||KO===2&&solo()&&roster.some(q=>q.ch===i),lock=roster.some(q=>q.ok&&q.ch===i),p=o.p;p.vx=lock?540:0;p.boosting=false;o.act=(o.act||0)+dt;animate(p,dt,t+i*1.7,false);if(!on)o.sp=.2;else if(i>7&&(o.sp-=dt)<0){o.sp=3.6;p.A.sp=i;p.A.spT=0;p.A.sv+=3}if(on||lock)p.A.mood=CH[i].mean||CH[i].shades?'go':'win';
 x.setTransform(1,0,0,1,0,0);if(lock)portal(x,w/2,h/2,w*.8,w*.8,t);else{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#0b0a12');q.addColorStop(1,shade(CH[i].tag,on?.85:.42));x.fillStyle=q;x.fillRect(0,0,w,h)}
 // the head stays centered, a beat behind, so every racer fills their card
 const z=h/(lock?96:([84,84,102,80,86,96,92,82][i]||CARDV[i-8][0])),H=p.A.hd||[4,-96],k=o.hx===undefined?1:Math.min(1,dt*5);o.hx=mix(o.hx??0,H[0],k);o.hy=mix(o.hy??0,H[1],k);x.setTransform(z,0,0,z,w*(lock?.56:.5)-o.hx*z,h*([.44,.46,.6,.48,.48,.57,.54,.46][i]||CARDV[i-8][1])-o.hy*z);LW=.8;drawRacer(x,p,t+i*1.7,0);LW=1}
// colored frames that glide between the cards, one per player
function cursors(){const box=$('cards'),mine=roster.length?roster:[{id:me,name:'You',ch:pick,ok:false}];for(const e of[...box.querySelectorAll('.cur')])if(!mine.some(r=>r.id===e.dataset.id))e.remove();
 mine.forEach((r,i)=>{let e=[...box.querySelectorAll('.cur')].find(e=>e.dataset.id===r.id);if(!e){e=document.createElement('div');e.className='cur';e.dataset.id=r.id;e.append(document.createElement('b'));box.append(e)}const c=CARDS[r.ch]?.b;if(!c)return;const o=roster.length<2?0:i*5;e.style.setProperty('--c',COL[i%4]);e.style.transform='translate('+(c.offsetLeft-o)+'px,'+(c.offsetTop-o)+'px)';e.style.width=c.offsetWidth+o*2+'px';e.style.height=c.offsetHeight+o*2+'px';e.firstChild.textContent=(r.id===me?'You':alias(r))+(r.ok?' \u2713':'');e.firstChild.style.left=i*25-1+'%';e.classList.toggle('ok',!!r.ok)});
 CARDS.forEach((o,i)=>{o.b.setAttribute('aria-pressed',i===pick);o.b.classList.toggle('lock',mine.some(r=>r.ok&&r.ch===i))})}
function choose(i){if(i>=PICKS){sfx('error');return say(CH[i].n+' is in the full game. It is free.')}if(roster.find(r=>r.id===me)?.ok)return;if(i!==pick&&!$('room').hidden){sfx('move');sfx('tag'+i,undefined,.55,.03)}pick=i;lset('lt-pick',i);about(i);tellPick()}
function about(i){$('tName').textContent=CH[i].n;$('bio').textContent=CH[i].bio;$('tSpec').textContent='Special: '+SPECIAL[i][0]+'. '+SPECIAL[i][2];$('tName').parentNode.style.setProperty('--tag',CH[i].tag)}
function menu(){setupPage();readPrefs();backdrop();
 CH.forEach((k,i)=>{const b=document.createElement('button');b.className='card';b.setAttribute('aria-label',k.n);const c=sheet(280,220),n=document.createElement('span'),s=document.createElement('i');n.textContent=k.n;b.style.setProperty('--n',Math.max(8,k.n.length));s.textContent=i<PICKS?'Selected!':'Full game';b.classList.toggle('full',i>=PICKS);b.append(c,n,s);b.onclick=()=>{if(KO===2&&solo())return;if(i===pick)lockIn(true);else choose(i)};$('cards').append(b);CARDS.push({b,cv:c,x:c.getContext('2d'),p:demo(i)})});
 {const b=document.createElement('button');b.className='card';b.id='rnd';b.textContent='?';b.setAttribute('aria-label','Pick one for me');b.onclick=()=>{let i=pick;while(i===pick)i=Math.random()*PICKS|0;choose(i)};$('cards').append(b)}
 choose(pick);{const l=$('logo').getContext('2d'),im=piece('Last Train',250,'#35c8ee','#2788b5');put(l,im,640,252,Math.min(1,1180/im.width),-.03)}
 const row=(box,draw,text)=>{const d=document.createElement('div'),c=sheet(128,128),p=document.createElement('p');d.className='item';draw(c.getContext('2d'));p.textContent=text;d.append(c,p);$(box).append(d)};
 for(const k in ITEMS)row('items',c=>itemIcon(c,k,64,64,2.1,.4),MOVES[k]?MOVES[k].n+' ('+MOVES[k].from+'): '+MOVES[k].info:ITEMS[k]+': '+INFO[k]);
 SPECIAL.forEach(([n,,s],i)=>row('specs',c=>specialIcon(c,i,64,64,2.1,.4),CH[i].n+', '+n+': '+s))}
const INFO={mic:'Throw a mic on a cable at the closest racer and yank them toward you. They can slide under it.',bass:'Slam the ground and knock back everyone close to you.',diss:'A flying CD chases the closest racer and stops them cold. They can slide under it.',merch:'Leave three boxes behind you. Anyone who runs into one trips, even you, so jump over them.',swap:'Sink into the shadows and swap places with the next racer ahead. They can slide to dodge it.'};
$('name').value=lget('lt-name','');$('name').onchange=()=>lset('lt-name',cleanName($('name').value));
for(const[k,ko]of[['versus',1],['solo',0],['party',2]])$(k).onclick=()=>{wake();closeNet();rules(ko);roster=ko===2?[]:[self('h')];roomView();say();newHere(ko)};$('host').onclick=gate(()=>hostRoom());$('match').onclick=gate(()=>{$('dMatch').showModal()});for(const b of $('matchKinds').children)b.onclick=()=>{$('dMatch').close();quick(+b.dataset.m)};$('pals').onclick=()=>{if(!FB.rt||!accounts()){sfx('error');return say(DEMO||!accounts()?'Friends and chat are in the full game.':'Friends and chat open soon.')}gate(()=>openPals())()};$('join').onclick=gate(()=>joinRoom());
$('leave').onclick=()=>goHome();$('quit').onclick=()=>goHome();for(const b of document.querySelectorAll('[data-quit]'))b.onclick=()=>{b.closest('dialog').close();goHome()};$('lock').onclick=()=>{wake();lockIn(!roster.find(r=>r.id===me)?.ok)};
for(const[b,d]of[['net','dNet'],['how','dHow']])$(b).dataset.open=d;for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>{if(b.dataset.tab)TAB=b.dataset.tab;if(b.dataset.open==='dOpts'){KDEV=touchUI()?'touch':DEV==='pad'?'pad':'kb';optTab(TAB)}$(b.dataset.open).showModal()};
for(const d of document.querySelectorAll('dialog'))d.onclick=e=>{if(e.target===d&&d.matches('.ask')||e.target.dataset.shut!==undefined)d.close()};
// An invite link carries the room code after the #.
if(/^#[A-Z2-9]{5}$/i.test(location.hash)){$('joinCode').value=location.hash.slice(1).toUpperCase();$('dNet').showModal();$('netMsg').textContent='You were invited. Add your name, then press Join room.'}
// Claude's preview pages block player-to-player connections, so offer only what works there.
if(DEMO||window.claude||/claude/.test(location.hostname)){for(const e of document.querySelectorAll('.net'))e.hidden=true;$(DEMO?'demo':'offline').hidden=false}
welcome();
// Fixed steps on a timer, so a host in a background tab keeps the match alive.
let last=performance.now(),acc=0;
function advance(n){if(n<=last)return;const d=Math.min(1.2,(n-last)/1000);last=n;countdown(d);if(G?.sm>0)G.sm-=d;if(G?.hz>0){G.hz-=d;return}if(held()){acc=0;return}if(G&&!G.over&&!WATCH)clock(d);acc+=d*rate();while(acc>=1/60){acc-=1/60;tick(1/60)}}
setInterval(()=>advance(performance.now()),8);
pickMap(lget('lt-map',0));
Promise.all([document.fonts.load('40px Tag'),document.fonts.load('600 20px Body'),document.fonts.load('8px Pix')]).catch(()=>{}).then(()=>{build();menu();requestAnimationFrame(render);
 // draw the big in-race words now, so the first hit or countdown never stutters
 for(const n of['3','2','1'])piece(n,190,'#35c8ee').keep=1;piece('Go!',190,'#ffd42e').keep=1;piece('Train coming',56,'#fff','#ffe3df',0,'#ff5a4f').keep=1;
 for(const[w,z,c]of[['808!',140,'#ff4f93'],['Yoink!',62,'#ffd42e'],['Dodged!',62,'#3fd07c'],['Out!',130,'#ff4b3e'],['Dissed!',62,'#ffd42e'],['Tripped!',62,'#ff8a3c'],['Tackled!',62,'#ff8a3c'],['Moshed!',62,'#ff8a3c'],['Blocked!',62,'#ffd42e'],['Blasted!',62,'#ffd42e'],['Gotcha!',62,'#ffd42e'],['Obliterated!',62,'#ffd42e'],['Kicked!',62,'#ffd42e'],['Flattened!',62,'#ffd42e'],['Max speed!',76,'#ffd42e'],...Object.values(ITEMS).map(w=>[w,54,'#ffd42e']),['Perfect!',84,'#ffd42e'],['Clash!',84,'#ffd42e'],['Stopped!',62,'#3fd07c'],['Slowed!',62,'#ff8a3c'],['Spun out!',62,'#ff8a3c'],...['Payback!','Speaker bounce','Mushroom bounce','Vine swing','Vine x2','Vine x3','Slope launch','Drop swing','Slingshot',...SPECIAL.map(s=>s[0]),'Recoil boost','Blocked!','Flash step','Sky walk','Wall run','Double swing','Triple swing',...SPECIAL.map(s=>s[0])].map(w=>[w,54,'#25c9e8'])])piece(w,z,c,undefined,0,'#f3f1ec').keep=1});
</script>
</body>
</html>
