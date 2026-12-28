// ---------- settings: tabs on the left. Everything is kept on this device, and in your account too ----------
const GRIPW=['While you hold it','Press on, press off'],SHOW=['Show','Hide'],
 TABS={Keybinds:[],Sound:[['away','When you leave the tab',['Go quiet','Keep playing'],'The game goes quiet when you switch to another tab or window.']],
 Screen:[['full','Full screen',['Off','On'],'Fills the whole screen. Esc brings it back.'],['qual','Picture quality',['Automatic','High','Medium','Low'],'Low draws fewer dots, so old laptops and Chromebooks run smoother. Automatic goes lower by itself.'],['fps','Frame counter',['Off','On'],'Shows frames per second and, online, how long a message takes to the other side.'],
  ['hudz','Race screen size',['Normal','Big','Small'],'The cards on top, the bars and the small map.'],['see','Race screen look',['Solid','A bit see-through','Very see-through'],'Lets you see the track behind the cards, the bars and the small map.'],['size','Text size',['Normal','Big','Biggest'],'All the text in the menus and in the race.'],
  ['shake','Screen shake',['Full','Less','Off'],'How much the picture shakes on hits and landings.'],['flash','Flashes and zooms',['Full','Less','Off'],'The camera leaning in on a perfect dodge or a big hit.'],['tv','TV effect',['Full','Light','Off'],'Lines and glow like an old arcade screen.'],['col','Player colors',['Normal','Color blind'],'Colors that stay apart for every kind of color blindness.']],
 Game:[['hBoost','Boost',GRIPW,'Press on, press off: one press starts it, the next one stops it.'],['hDown','Slide',GRIPW,'Press on, press off: one press starts it, the next one or a jump stops it.'],['hHook','Swing',GRIPW,'Press on, press off: one press hooks on, the next one lets go.'],
  ['names','Name tags',SHOW,'The names over the other racers.'],['words','Trick words',SHOW,'The words that pop up, like Perfect and Dodged.'],['warn','Warnings over you',SHOW,'The arrows and rings that show how to dodge what is coming.'],
  ['hint','Button hints',['Until you know them','Always','Off'],'Shows the right button at the right moment in a race.'],['rumble','Controller shaking',['Strong','Light','Off'],'When you get hit, land hard or smash something.']],
 Online:[['stream','Streamer mode',['Off','On'],'Hides room codes, your email and the names of the people you race. They show as their racer. Plays the game\'s own beats, so no song gets your stream muted.'],
  ['tw','Twitch chat vote',['Off','On'],'Your viewers type 1, 2 or 3 to vote for the next track in a room you made or against the computer. Only chat is read, nobody has to log in.'],
  ['ask','Friend requests',['On','Off'],'Off: nobody can ask to be your friend.'],['inv','Who can invite me',['Friends','Nobody'],'An invite pops up on any page, and after a race. Friends can always join a room you made, unless streamer mode is on.'],
  ['chat','Chat',['Everybody','Friends only','Off'],'Strangers in Quick match can only tap ready-made lines. In a room with a code, everybody in it can type.'],['swear','Word filter',['On','Off'],'Turns swearing into stars. Slurs, links and phone numbers never get through, even when this is off.']]},
 SETS=Object.values(TABS).flat(),SET=Object.fromEntries(SETS.map(s=>[s[0],0])),SHAKE=[1,.4,0],FLASHY=[1,.35,0],BIG=[1,1.15,1.3],HUDZ=[1,1.2,.82],SEE=[1,.7,.42],SHARP=[1,1,.7,.45];
// yellow, orange, sky and deep blue stay apart for every kind of color blindness
const PAINT=[['#ffd42e','#ff4f93','#35c8ee','#9bf25a'],['#ffd42e','#f0620f','#35c8ee','#5570ff']];
// what belongs to you and goes into your account
const PREF=['lt-set','lt-binds','lt-touch','lt-vfx','lt-vui','lt-vmu','lt-vmenu'],keepPref=(k,v)=>{lset(k,v);lset('lt-pref-at',Date.now());sendPrefs()};
function setTo(k,v){if(k==='full')return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>say('This browser does not allow full screen here.'));
 SET[k]=v;if(k==='hint')lset('lt-learn','');keepPref('lt-set',JSON.stringify(SET));if(k==='qual')Q=SHARP[v];applySets();if(k==='away')hush();if(k==='tw')chatJoin();if(/ask|inv|chat/.test(k)){sendSwitches();chatPage()}fit()}
const setRow=k=>$('optBody').querySelector('[data-k="'+k+'"]');
function applySets(){const r=document.documentElement;SET.full=+!!document.fullscreenElement;r.classList.toggle('tv0',SET.tv===2);r.classList.toggle('tv1',SET.tv===1);r.classList.toggle('still',calm);r.classList.toggle('stream',!!SET.stream);$('fps').hidden=!SET.fps;r.style.setProperty('--z',BIG[SET.size]);paintSeats(G?.ps||lineup(roster),(G?.mode??kind())===2);
 for(const[k,,l]of SETS){const e=setRow(k);e.children[2].textContent=l[SET[k]];e.setAttribute('aria-valuenow',SET[k]);e.setAttribute('aria-valuetext',l[SET[k]]);e.classList.toggle('set',!!SET[k])}
 if(G)for(const p of G.ps)if(p.nm)p.name=alias({...p,name:p.nm})}
// in streamer mode nobody watching can tell who you play with
const alias=r=>SET.stream&&r.id!==me&&!r.bot&&!r.dev?CH[r.ch].n:r.name;
// ---------- the tabs ----------
let TAB='Keybinds';
function optTab(t){TAB=t;stopWait();for(const b of $('optTabs').children){const on=b.textContent===t;b.setAttribute('aria-selected',on);b.classList.toggle('on',on);b.tabIndex=on?0:-1}for(const s of $('optBody').children)s.hidden=s.dataset.tab!==t;$('optBody').scrollTop=0;if(t==='Keybinds')keyPage();if(t==='Online')blockRows()}
function optStep(x){const l=Object.keys(TABS);optTab(l[(l.indexOf(TAB)+x+l.length)%l.length]);[...$('optTabs').children].find(b=>b.textContent===TAB).focus();sfx('flip')}
for(const t in TABS){const b=document.createElement('button');b.textContent=t;b.setAttribute('role','tab');b.onclick=()=>optTab(t);$('optTabs').append(b);
 const box=$('optBody').querySelector('[data-tab='+t+'] .sets');for(const[k,n,l,why]of TABS[t]){const e=spinRow(n,l.length-1,x=>{sfx('dial');setTo(k,(SET[k]+x+l.length)%l.length)}),p=document.createElement('p');e.dataset.k=k;p.className='why';p.textContent=why;e.append(p);box.append(e)}}
if(!document.fullscreenEnabled)setRow('full').hidden=true;
document.addEventListener('fullscreenchange',()=>{applySets();fit()});
$('optBody').addEventListener('keydown',e=>{if((e.code==='Enter'||e.code==='Space')&&e.target.bump){e.preventDefault();e.target.bump(1)}});
$('dOpts').addEventListener('keydown',e=>{const x={KeyQ:-1,KeyE:1}[e.code];if(x&&!WAITKEY&&!e.repeat&&e.target.tagName!=='INPUT'){e.preventDefault();optStep(x)}});
// ---------- keys and controller buttons: two for each move. KEY and PADB are what the race reads, and they are filled from here ----------
const MOVES3=[['l','Left'],['r','Right'],['up','Up, and jump'],['down','Down, and slide'],['jump','Jump'],['hook','Swing'],['boost','Boost'],['item','Power-up'],['sp','Special move'],['flash','Flash step'],['emote','Emote, hold for more']],BUSY=/^(KeyM|KeyP|KeyR|Escape|Tab|Enter|Meta|Control|Alt|F\d|CapsLock|ContextMenu|OS)/,
 two2=l=>[l[0]||'',l[1]||''],KEY0=JSON.stringify({kb:Object.fromEntries(MOVES3.map(([a])=>[a,two2(Object.keys(KEY).filter(c=>KEY[c]===a))])),pad:Object.fromEntries(Object.entries(PADB).map(([a,l])=>[a,two2(l.map(i=>'B'+i))]))});
let SLOTS=JSON.parse(KEY0),WAITKEY=null,KDEV='kb';
const PADN=[['A','B','X','Y','LB','RB','LT','RT','Back','Start','L stick','R stick'],['Cross','Circle','Square','Triangle','L1','R1','L2','R2','Share','Options','L3','R3']],PSID=/054c|dualsense|dualshock|playstation|wireless controller/i,
 cap_=c=>/^B\d+$/.test(c)?PADN[+[...pads()].some(q=>PSID.test(q?.id||''))][+c.slice(1)]:({Space:'Space',ShiftLeft:'L Shift',ShiftRight:'R Shift',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',Backquote:'`',Minus:'-',Equal:'='})[c]||c.replace(/^(Key|Digit|Arrow)/,'').replace('Numpad','Pad '),
 keysOf=(a,d='kb')=>SLOTS[d][a].filter(Boolean),keyName=(a,d)=>cap_(keysOf(a,d)[0]||'none'),
 // the key to show on screen: letters are easier to find than arrows
 keyLetter=a=>cap_(keysOf(a).find(c=>!/^Arrow/.test(c))||keysOf(a)[0]||'none');
function useKeys(){for(const k in KEY)delete KEY[k];for(const[a]of MOVES3)for(const c of keysOf(a))KEY[c]=a;for(const a in PADB)PADB[a]=keysOf(a,'pad').map(c=>+c.slice(1));
 for(const[k,a]of[['run','r'],['jump','jump'],['slide','down'],['hook','hook'],['boost','boost'],['item','item'],['sp','sp'],['dash','flash']]){KEYCAP.kb[k]=[keyLetter(a)];if(PADB[a])KEYCAP.pad[k]=[keyName(a,'pad')]}for(const d of['kb','pad'])KEYCAP[d].jump2=[...KEYCAP[d].jump,...KEYCAP[d].jump];
 for(const[q,d]of[['keys','kb'],['pads','pad']])for(const e of document.querySelectorAll('[data-'+q+']'))e.textContent=e.dataset[q].split(',').map(a=>keysOf(a,d).map(cap_).join(' or ')).join(', ');
 for(const b of $('keyRows').querySelectorAll('button')){const c=SLOTS[KDEV]?.[b.dataset.a]?.[b.dataset.j];b.textContent=c?cap_(c):'-';b.classList.toggle('none',!c)}cabText()}
const stopWait=()=>{if(WAITKEY){WAITKEY.b.classList.remove('wait');WAITKEY=null;useKeys()}};
function keyPage(d=KDEV){KDEV=d;stopWait();$('keyMsg').textContent='';const t=d==='touch',w=d==='pad'?'button':'key';for(const b of $('kbDev').children)b.setAttribute('aria-checked',b.dataset.v===d);$('padTouch').hidden=!t;$('keysBack').hidden=t;$('keyRows').hidden=t;
 $('keyFine').textContent={kb:'Pick a key to change it, then press the new one. Friends on one screen have fixed keys, and M, P, R and Esc belong to the game.',pad:'Pick a button to change it, then press the new one on your controller. You run, slide and aim with the left stick or the D-pad. Start opens the menu.',touch:''}[d];
 $('keyRows').replaceChildren(...MOVES3.filter(([a])=>SLOTS[d]?.[a]).map(([a,n])=>{const r=document.createElement('div'),s=document.createElement('span');r.className='keyrow';s.textContent=n;r.append(s);for(let j=0;j<2;j++){const b=document.createElement('button');b.className='cap';b.dataset.a=a;b.dataset.j=j;b.setAttribute('aria-label',n+', '+w+' '+(j+1));
  b.onclick=()=>{stopWait();WAITKEY={d,a,j,b};b.classList.add('wait');b.textContent='Press';$('keyMsg').textContent='Press a '+w+' for '+n.toLowerCase()+'. '+(d==='pad'?'Start keeps it.':'Backspace clears it, Esc keeps it.')};r.append(b)}return r}));useKeys()}
// c: the new key or button, or nothing to clear the slot. Taken already? Then the two moves trade
function bind(c){const{d,a,j}=WAITKEY,S=SLOTS[d],w=d==='pad'?'button':'key',name=b=>MOVES3.find(m=>m[0]===b)[1],no=s=>{sfx('error');$('keyMsg').textContent=s};let s='';
 if(!c){if(keysOf(a,d).length<2)return no(name(a)+' needs at least one '+w+'.');S[a][j]='';sfx('erase')}
 else if(d==='pad'?!/^B([0-7]|1[01])$/.test(c):BUSY.test(c))return no('The game or the browser needs that one. Pick another.');
 else{const o=Object.keys(S).find(b=>b!==a&&S[b].includes(c)),old=S[a][j];if(o){const last=keysOf(o,d).length<2;if(last&&!old)return no(name(o)+' has no other '+w+'. Change that one first.');S[o][S[o].indexOf(c)]=last?old:'';s=name(o)+(last?' got '+cap_(old)+' instead.':' lost that '+w+'.')}
  S[a]=S[a].map(k=>k===c?'':k);S[a][j]=c;sfx('okay')}
 keepPref('lt-binds',JSON.stringify(SLOTS));stopWait();$('keyMsg').textContent=s}
addEventListener('keydown',e=>{if(!WAITKEY)return;e.preventDefault();e.stopImmediatePropagation();const c=e.code;if(c==='Escape'){stopWait();return $('keyMsg').textContent=''}if(c==='Backspace')return bind('');if(WAITKEY.d==='pad'){sfx('error');return $('keyMsg').textContent='Press a button on the controller, not a key.'}bind(c||'F1')},true);
// waiting for a button: only one that goes down now counts, not the one that is still held from picking the slot
function padWait(){const now=new Set;for(const q of pads())q?.buttons.forEach((b,i)=>{if(b.pressed)now.add(i)});const was=WAITKEY.was||now;WAITKEY.was=now;for(const i of now)if(!was.has(i)){if(i===9){stopWait();$('keyMsg').textContent=''}else bind('B'+i);break}padWas=padNow()}
$('dOpts').addEventListener('cancel',e=>{if(WAITKEY){e.preventDefault();stopWait()}});$('dOpts').addEventListener('close',stopWait);
$('keysBack').onclick=()=>{SLOTS[KDEV]=JSON.parse(KEY0)[KDEV];keepPref('lt-binds',JSON.stringify(SLOTS));stopWait();useKeys();$('keyMsg').textContent='Back to normal.';sfx('dial')};
for(const b of $('kbDev').children)b.onclick=()=>{sfx('flip');keyPage(b.dataset.v)};
// ---------- the buttons on a phone: drag them where your thumbs are. Kept apart for upright and sideways: how far each one moved, and its size ----------
let TCH={tall:{},wide:{}},TSEL=null;
const isTall=()=>innerHeight>innerWidth*1.1,thumbs=root=>[...root.querySelectorAll('.tb,.stick')],
 placeThumbs=root=>{for(const e of thumbs(root)){const[x,y,s]=TCH[isTall()?'tall':'wide'][e.dataset.a]||[0,0,1];e.style.translate=x+'px '+y+'px';e.style.scale=s}};
// never let one leave the screen, whatever phone it was placed on
function keepIn(e,v){const r=(e.querySelector('i')||e).getBoundingClientRect(),dx=Math.max(0,4-r.left)-Math.max(0,r.right-innerWidth+4),dy=Math.max(0,4-r.top)-Math.max(0,r.bottom-innerHeight+4);if(dx||dy){v[0]+=dx;v[1]+=dy;e.style.translate=v[0]+'px '+v[1]+'px'}}
function fitThumbs(){placeThumbs($('race'));if(!$('race').hidden&&touchUI())for(const e of thumbs($('race'))){const v=TCH[isTall()?'tall':'wide'][e.dataset.a];if(v)keepIn(e,[...v])}}
function openThumbs(){const box=$('tEdit');box.replaceChildren(...thumbs($('race')).map(e=>{const c=e.cloneNode(true);c.removeAttribute('id');for(const k of c.querySelectorAll('[id]'))k.removeAttribute('id');c.tabIndex=-1;return c}));box.classList.toggle('tall',isTall());$('dTouch').showModal();placeThumbs(box);pickThumb(null);
 for(const e of thumbs(box)){let at=null;const grab=e.querySelector('i')||e;grab.onpointerdown=q=>{q.preventDefault();grab.setPointerCapture(q.pointerId);pickThumb(e);const v=thumbOf(e);at=[q.clientX-v[0],q.clientY-v[1]]};grab.onpointermove=q=>{if(!at)return;const v=thumbOf(e);v[0]=Math.round(q.clientX-at[0]);v[1]=Math.round(q.clientY-at[1]);placeThumbs(box);keepIn(e,v)};grab.onpointerup=grab.onpointercancel=()=>{if(at)keepThumbs();at=null}}}
const thumbOf=e=>TCH[isTall()?'tall':'wide'][e.dataset.a]||=[0,0,1],keepThumbs=()=>{keepPref('lt-touch',JSON.stringify(TCH));fitThumbs()};
function pickThumb(e){TSEL=e;for(const t of thumbs($('tEdit')))t.classList.toggle('sel',t===e);$('tMinus').disabled=$('tPlus').disabled=!e;$('tSay').textContent=e?(e.dataset.a==='stick'?'Stick':e.textContent)+' '+Math.round(thumbOf(e)[2]*100)+'%':'Drag a button. Tap it to change its size.'}
for(const[b,x]of[['tMinus',-.1],['tPlus',.1]])$(b).onclick=()=>{const v=thumbOf(TSEL);v[2]=+num(v[2]+x,.6,1.7).toFixed(2);placeThumbs($('tEdit'));keepIn(TSEL,v);keepThumbs();pickThumb(TSEL);sfx('dial')};
$('tBack').onclick=()=>{TCH[isTall()?'tall':'wide']={};keepThumbs();openThumbs2();sfx('dial')};$('tOpen').onclick=()=>{sfx('open');openThumbs()};
const openThumbs2=()=>{$('dTouch').close();openThumbs()};addEventListener('resize',()=>{if($('dTouch').open)openThumbs2()});
// ---------- press on, press off ----------
const STUCK={};
function sticky(now,m){for(const[a,k]of[['boost','hBoost'],['down','hDown'],['hook','hHook']]){const s=STUCK[a]||={on:0,was:0,t:0},hit=now[a]&&!s.was;s.was=now[a];if(!SET[k]){s.on=0;continue}if(hit){s.on=+!s.on;s.t=tickN}
  // it stops by itself too: an empty meter, a jump out of a slide, a hook that caught nothing
  if(s.on&&(!m||m.out||m.stun>0||a==='boost'&&m.meter<=.01||a==='down'&&now.jump||a==='hook'&&tickN-s.t>14&&!m.rope&&!m.hk))s.on=0;now[a]=s.on}}
// ---------- button hints: what would help right now, until you have done it three times ----------
const TEACH=[['flash','Go through it',(m,w)=>w?.how==='ring'&&w.t<.8,m=>m.dash>0],['down','Slide under it',(m,w)=>w?.how==='slide'&&w.t<.8,m=>m.slide],['jump','Jump over it',(m,w)=>w?.how==='jump'&&w.t<.8,m=>!m.ground],
 ['item','Pull your partner',m=>canPull(m),m=>m.pulled>0],['hook','Hold to swing',m=>!m.rope&&!m.hk&&!m.cd&&!m.slide&&m.vy>-500&&!!aim(m),m=>!!m.rope],['item','Use it',(m,w,s)=>m.item&&s.item>3,m=>!m.item],['sp','Special move is ready',(m,w,s)=>s.sp>4,m=>m.spc>0],['boost','Hold to boost',(m,w,s)=>s.full>3&&m.ground&&Math.abs(m.vx)>200,m=>m.boosting]];
let LEARN=kept('lt-learn',{});
function tutor(m,t,dt,W,y,z){const c=tutor.s||={item:0,sp:0,full:0,i:-1,k:0,rest:0};if(SET.hint===2||RIDE||WATCH||!m||m.out||m.dummy||G.time<.5||G.phase!=='run'){c.i=-1;c.k=0;return hintPad('')}
 c.item=m.item?c.item+dt:0;c.sp=m.spc?0:c.sp+dt;c.full=m.meter>.97?c.full+dt:0;c.rest-=dt;const w=threat(m),want=i=>TEACH[i][2](m,w,c);
 if(c.i>=0){const[a,,,done]=TEACH[c.i];c.on+=dt;if(done(m)){if(!SET.hint){LEARN[c.i]=(LEARN[c.i]|0)+1;lset('lt-learn',JSON.stringify(LEARN))}c.i=-1;c.rest=1.5}else if(c.on>.6&&!want(c.i)||c.on>5){c.i=-1;c.rest=2}}
 if(c.i<0&&c.rest<=0||c.i>2){const i=TEACH.findIndex((_,i)=>(SET.hint||!((LEARN[i]|0)>2))&&(c.i<0||i<3)&&want(i));if(i>=0){c.i=c.last=i;c.on=0}}
 c.k=toward(c.k,c.i>=0?1:0,dt*7);hintPad(c.i>=0&&touchUI()?TEACH[c.i][0]:'');if(c.k<=0||c.last===undefined)return;
 const[a,s]=TEACH[c.last],cap=touchUI()?'':DEV==='pad'?a==='down'?'Stick down':keyName(a,'pad'):keyLetter(a),h=z*3,my=(m.y-G.cy+VH/2)/HS,low=c.low=my>y-h*(c.low?2:1.4)&&my-90/HS<y+h&&Math.abs(m.x-G.cx)<520,Y=(low?my-300/HS:y)+(1-ease(c.k))*20,beat=calm?0:Math.max(0,Math.sin(t*7))*z*.3;g.save();g.globalAlpha=c.k;g.font='400 '+z+'px Pix';const sw=g.measureText(s.toUpperCase()).width,cw=cap?Math.max(h,g.measureText(cap.toUpperCase()).width+z*1.6):0,x=W/2-(sw+(cap?cw+z:0))/2;
 g.fillStyle='#07060cc8';g.fillRect(x-z,Y-h*.86,sw+(cap?cw+z:0)+z*2,h*1.5);if(cap){g.fillStyle='#8b90a6';g.fillRect(x,Y-h*.6+z*.4,cw,h);g.fillStyle='#fff';g.fillRect(x,Y-h*.6+beat,cw,h-z*.3);g.fillStyle=INK;g.textAlign='center';g.fillText(cap.toUpperCase(),x+cw/2,Y+z*.32+beat)}pix(s,x+(cap?cw+z:0),Y+z*.32,z,'#ffd42e');g.restore()}
// on a phone the button itself lights up
function hintPad(a){if(hintPad.a===a||RIDE)return;hintPad.a=a;for(const b of $('race').querySelectorAll('.tb'))b.classList.toggle('hint',b.dataset.a===a)}
// ---------- the controller shakes: with you when you get hit, and with the picture on anything heavy ----------
const buzz=(q,s,ms)=>{q?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,s*[1,.45][SET.rumble]),weakMagnitude:Math.min(1,s*[.7,.3][SET.rumble])})?.catch?.(()=>{})};
function feel(){if(SET.rumble>1||!G)return;const l=[...pads()],sk=G.shake>(G.fsk||0)+.2?G.shake:0;G.fsk=G.shake;for(const p of G.ps){const you=p.id===me&&KO!==2&&DEV==='pad',q=p.dev?.startsWith('pad')?l[+p.dev.slice(3)]:you?l.find(q=>q?.vibrationActuator):null,hit=p.stun>(p.fst||0)+.05,out=p.out&&!p.fout;p.fst=p.stun;p.fout=p.out;if(q&&(hit||out||you&&sk))buzz(q,out?1:hit?.55+p.stun*.5:sk*.8,out?420:hit?240:150)}}
// ---------- the frame counter ----------
let PING=0;function countFrame(now){if(!SET.fps)return;const c=countFrame;c.n=(c.n|0)+1;if(now-(c.t||0)<500)return;$('fps').textContent=Math.round(c.n*1000/(now-(c.t||0)))+' fps'+(role!=='solo'&&PING?'  '+PING+' ms':'');c.n=0;c.t=now}
setInterval(async()=>{if(!SET.fps||role==='solo')return;let s=0;for(const c of role==='host'?conns.values():[up])try{(await c?.peerConnection?.getStats())?.forEach(r=>{if(r.type==='candidate-pair'&&r.nominated&&r.currentRoundTripTime)s=Math.max(s,r.currentRoundTripTime)})}catch{}PING=Math.round(s*1000)},2000);
// ---------- quiet while you are somewhere else ----------
const noSound=()=>muted||!SET.away&&(document.hidden||!document.hasFocus());
function hush(){const q=noSound();song.muted=q;for(const k of TRACKS)if(k.a)k.a.muted=q;if(ac)BUS.out.gain.setTargetAtTime(q?0:.62,ac.currentTime,.015)}
setMute(muted);for(const e of['blur','focus'])addEventListener(e,hush);document.addEventListener('visibilitychange',hush);
// ---------- reading it all back, from this device or from the account ----------
function readPrefs(){const s=kept('lt-set',{}),k=kept('lt-binds',{}),t=kept('lt-touch',{});for(const[n,,l]of SETS)SET[n]=num(s[n]|0,0,l.length-1);Q=SHARP[SET.qual];
 SLOTS=JSON.parse(KEY0);for(const d in SLOTS){const S=SLOTS[d],seen=new Set,l={};let ok=true;for(const a in S){l[a]=[0,1].map(i=>{const c=(k[d]?.[a]||k[d]?.jump&&S[a])?.[i];if(typeof c!=='string'||seen.has(c)||!(d==='pad'?/^B([0-7]|1[01])$/:/^\w{1,20}$/).test(c)||d==='kb'&&BUSY.test(c))return'';seen.add(c);return c});ok&&=l[a].some(Boolean)}if(ok)SLOTS[d]=l}
 TCH={tall:{},wide:{}};for(const o in TCH)for(const e of thumbs($('race'))){const v=t[o]?.[e.dataset.a];if(Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))TCH[o][e.dataset.a]=[num(v[0],-2000,2000),num(v[1],-2000,2000),num(v[2],.6,1.7)]}
 for(const[i,q,d,use]of VOLS){$(i).value=lget(q,d());use(+$(i).value)}applySets();useKeys();fitThumbs()}
