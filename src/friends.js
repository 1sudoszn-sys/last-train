// ---------- friends, messages and invites: Google's Realtime Database, spoken to directly ----------
// Whatever other people send you lands in your own box, u/{your id}, and one open line brings it here at once.
// server/database.rules.json decides who may put what where. FB.rt is its address; without it, racing and accounts work as before.
const social=()=>!!(FB.rt&&ME&&AUTH&&accounts()),STAMP={'.sv':'timestamp'},rtUrl=p=>FB.rt+p+'.json?'+(FB.ns?'ns='+FB.ns+'&':'')+'auth=',newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10),clockNow=()=>Date.now()+SKEW;
async function rtdb(p,body,m=body===undefined?'GET':'PATCH'){const r=await fetch(rtUrl(p)+await pass(),{method:m,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout?.(12000)}),j=await r.json().catch(()=>null);if(!r.ok)throw Error(r.status===401||r.status===403?'DENIED':'HTTP'+r.status);return j}
// MYBOX: a copy of your box. WHOIS: the public player of everybody we met. TALK: what you and a friend wrote, gone with the tab. PAL: whose page is open
let MYBOX={},LINK=null,linkT=0,linkN=0,linkTries=0,hereKey='',hereAt=0,PAL='',PALL=[],UNREAD={},TALK={},WHOIS={},RACED=kept('lt-raced',[]);const SEENBOX=new Set,ASKED=new Set;
const kids=k=>Object.keys(MYBOX[k]||{}),isPal=u=>!!u&&!!MYBOX.pals?.[u],barred=u=>!!u&&!!MYBOX.no?.[u],goodId=u=>typeof u==='string'&&/^[A-Za-z0-9]{10,40}$/.test(u)?u:undefined,mineAt=k=>'u/'+ME.id+'/'+k;
async function whois(ids){const l=[...new Set(ids)].filter(i=>!(WHOIS[i]?.got>Date.now()-6e5));if(l.length){const r=await players(l);for(const i of l)WHOIS[i]={...r.find(p=>p.id===i)||{id:i,name:'Player',ch:0},got:Date.now()}}return ids.map(i=>WHOIS[i])}
const palName=u=>SET.stream?CH[mainOf(WHOIS[u]||{ch:0})[0]].n:WHOIS[u]?.name||'Player',palFace=u=>mainOf(WHOIS[u]||{ch:0})[0];
// ---------- the open line ----------
let linkFor='';function linkMe(){const id=social()?ME.id:'';if(id===linkFor)return;linkFor=id;id?openLink():leaveBox()}
// your seat in a room carries who you are and a fresh secret word. Only you can put that word in here/{your id}, so nobody can pose as you for long
const idCard=()=>{if(!social())return{};const k=newId();rtdb('here',{[ME.id]:k}).catch(()=>{});return{u:ME.id,k}},proven=async r=>!!r.u&&!!r.k&&social()&&await rtdb('here/'+r.u).catch(()=>'')===r.k;
function openLink(){shutLink();if(!social())return;const n=++linkN;pass().then(t=>{if(n!==linkN)return;const s=LINK=new EventSource(rtUrl('u/'+ME.id)+t),on=join=>e=>{linkTries=0;const d=JSON.parse(e.data);if(d&&typeof d.path==='string')boxSet(d.path,d.data,join)};
 s.addEventListener('put',on(false));s.addEventListener('patch',on(true));for(const k of['auth_revoked','cancel','error'])s.addEventListener(k,()=>{if(s===LINK)relink()})},()=>{if(n===linkN)relink()})}
function shutLink(){linkN++;clearTimeout(linkT);LINK?.close();LINK=null}
// the line fell, or the free plan has no line left: look in once by hand, then try again, a bit later each time
function relink(){shutLink();const n=linkN;linkT=setTimeout(async()=>{try{const d=await rtdb('u/'+ME?.id);if(n===linkN)boxSet('/',d)}catch{}if(n===linkN)openLink()},Math.min(6e4,1e3*2**linkTries++))}
function leaveBox(){hereNow(true);shutLink();MYBOX={};PALL=[];UNREAD={};TALK={};PAL='';hereKey='';SEENBOX.clear();ASKED.clear();palsPage()}
function boxSet(path,d,join){const l=path.split('/').filter(Boolean);if(join)for(const k in d||{})boxPut([...l,...k.split('/')],d[k]);else boxPut(l,d);gotBox()}
function boxPut(l,d){if(!l.length){MYBOX=d&&typeof d==='object'?d:{};return}let o=MYBOX;for(const k of l.slice(0,-1))o=o[k]&&typeof o[k]==='object'?o[k]:o[k]={};if(d===null)delete o[l.at(-1)];else o[l.at(-1)]=d}
// something changed in the box: read the letters, throw them away, and look who is asking
function gotBox(){const gone={},asks=kids('ask').filter(u=>!ASKED.has(u)),mail=[];
 for(const[id,m]of Object.entries(MYBOX.box||{})){gone[mineAt('box/'+id)]=null;if(!SEENBOX.has(id)&&m&&isPal(m.f)&&clockNow()-m.at<18e4)mail.push(m);SEENBOX.add(id)}MYBOX.box={};
 if(Object.keys(gone).length)rtdb('',gone).catch(()=>{});for(const u of asks)ASKED.add(u);if(mail.length||asks.length)readMail(mail,asks).catch(()=>{});
 if(!MYBOX.set?.moved&&LINK&&!gotBox.t)gotBox.t=setTimeout(()=>{gotBox.t=0;moveOld().catch(()=>{})},3000);cabText();palsPage();chatPage()}
async function readMail(mail,asks){await whois([...mail.map(m=>m.f),...asks]);
 for(const m of mail)if(typeof m.c==='string'&&/^[A-Z2-9]{5}$/.test(m.c)){if(SET.inv!==1)ping({u:m.f,n:palName(m.f),t:'wants you in their room: '+whatOn(m),yes:'Join',go:()=>joinCode(m.c),secs:25,wait:1})}
  else if(typeof m.t==='string'&&SET.chat!==2){const t=tidy(m.t);if(!t)continue;(TALK[m.f]||=[]).push({t});if($('dPals').open&&PAL===m.f)sfx('okay',undefined,.6);else{UNREAD[m.f]=(UNREAD[m.f]|0)+1;ping({u:m.f,n:palName(m.f),t,yes:'Answer',go:()=>openPals(m.f),secs:7})}}
 // whoever is on your list already does not have to wait for an answer
 const l=asks.length?await friendIds().catch(()=>[]):[];for(const u of asks)if(l.includes(u))yesPal(u).catch(()=>{});else ping({u,n:palName(u),t:MYBOX.ask?.[u]===2?'raced you and wants to be friends':'wants to be friends',yes:'Yes',go:()=>yesPal(u).catch(()=>{}),stop:'Later',secs:12,wait:1});palsPage();cabText()}
const whatOn=o=>[KINDS[num(o.m,0,2)|0],MAPS[num(o.v,0,MAPS.length-1)|0].name].join(' on ');
// friends from before the update were on one list only. They all get one request, and two people who had each other are friends at once
async function moveOld(){if(!social()||MYBOX.set?.moved)return;await rtdb(mineAt('set'),{moved:1});for(const u of(await friendIds()).slice(0,40))if(!isPal(u)){if(MYBOX.ask?.[u])await yesPal(u).catch(()=>{});else await askId(u,1).catch(()=>{});await new Promise(r=>setTimeout(r,600))}}
// ---------- who is here. You tell your friends about once a minute, and right away when something changes ----------
const palOn=u=>{const o=MYBOX.on?.[u];return o&&isPal(u)&&clockNow()-o.at<15e4?o:null},palsOn=()=>kids('pals').filter(palOn);
function myState(){const o={s:racing()&&!WATCH?lone()?3:2:role!=='solo'?1:0};if(o.s===1||o.s===2){o.m=kind();o.v=MAPI}if(role==='host'&&!pub&&!SET.stream)o.c=$('code').textContent;return o}
function hereNow(off){if(!social()||!kids('pals').length||off&&!AUTH.t)return;const o={},s={...myState(),at:STAMP};for(const u of kids('pals'))o['u/'+u+'/on/'+ME.id]=off?null:s;
 // leaving the page: there is no time to wait for a new pass
 if(off)return fetch(rtUrl('')+AUTH.t,{method:'PATCH',body:JSON.stringify(o),keepalive:true}).catch(()=>{});return rtdb('',o).catch(()=>{})}
setInterval(()=>{pingTick();if(!social())return;const k=JSON.stringify(myState())+kids('pals').join();if(k===hereKey?Date.now()-hereAt>6e4:Date.now()-hereAt>2500){hereKey=k;hereAt=Date.now();hereNow()}lineTick()},1000);
addEventListener('pagehide',()=>{lineOut(true);hereNow(true);hereKey=''});
// ---------- asking, saying yes, letting go, blocking ----------
const askId=(u,how)=>rtdb('',{['u/'+u+'/ask/'+ME.id]:how,['rate/'+ME.id]:STAMP}),yesPal=async u=>{await rtdb('',{[mineAt('pals/'+u)]:true,['u/'+u+'/pals/'+ME.id]:true,[mineAt('ask/'+u)]:null});listed(u).catch(()=>{});sfx('best');hereKey='';await whois([u]).catch(()=>{});palsPage()},noPal=u=>rtdb('',{[mineAt('ask/'+u)]:null});
const listed=u=>docs(':commit',{writes:[{update:{name:at2('players/'+ME.id+'/friends/'+u),fields:{}},updateTransforms:[stamp('at')]}]},null).catch(async()=>docs(':commit',{writes:[{update:{name:at2('players/'+ME.id+'/friends/'+u),fields:{}},updateTransforms:[stamp('at')]}]},await pass()));
// how: 1 by name, 2 because you raced each other. Both your list and theirs know about it
async function addPal(u,how=1){if(u===ME.id)throw Error('SELF');if(isPal(u))throw Error('ALREADY');await listed(u);if(!PALL.includes(u))PALL.push(u);if(MYBOX.ask?.[u])return yesPal(u);if(barred(u))await rtdb('',{[mineAt('no/'+u)]:null});try{await askId(u,how)}catch(e){throw e.message==='DENIED'?Error('NOASK'):e}}
async function dropPal(u){await rtdb('',{[mineAt('pals/'+u)]:null,['u/'+u+'/pals/'+ME.id]:null,[mineAt('on/'+u)]:null,['u/'+u+'/on/'+ME.id]:null,[mineAt('ask/'+u)]:null,['u/'+u+'/ask/'+ME.id]:null});PALL=PALL.filter(i=>i!==u);delete TALK[u];delete UNREAD[u];if(PAL===u)PAL='';await unfriend(u);palsPage()}
async function blockId(u){await rtdb('',{[mineAt('no/'+u)]:true});await dropPal(u);for(const r of[...roster,...CROWD])if(r.u===u){MUTED.add(r.id);if(role==='host')throwOut(r.id)}RACED=RACED.filter(r=>r.u!==u);lset('lt-raced',JSON.stringify(RACED));palsPage();chatPage();blockRows()}
Object.assign(SORRY,{NOASK:'They take no friend requests right now, or you asked already.',ALREADY:'You are friends already.',DENIED:"That didn't work. Try again in a moment."});
// what you switched off has to stand in the box, so nobody can get around it
let switchT=0;const sendSwitches=()=>{clearTimeout(switchT);switchT=setTimeout(()=>{if(social())rtdb(mineAt('set'),{ask:+(SET.ask===1),inv:+(SET.inv===1),msg:+(SET.chat===2)}).catch(()=>{})},300)};
// ---------- writing ----------
// What never gets through: slurs, links, email addresses and long numbers. With the word filter on, swearing turns into stars, too
const stars=s=>'*'.repeat(Math.min(8,s.length)),SLURS=/n[i1!]+gg+\w*|f[a4@]+gg*[o0]t\w*|\bk[i1]kes?\b|\br[a4@]p(?:e|ist)\w*|h[i1]tler|\bn[a4]z[i1]\w*|\bch[i1]nks?\b|tr[a4]nn[yi]\w*|\bret[a4]rd\w*|\bsp[i1]cs?\b|\bkys\b|kill your ?self/gi,SWEARS=/\b(?:mother)?f+u+c*k+\w*|\b(?:bull)?s+h+[i1!]+t+\w*|\bb[i1!]+tch\w*|\bcunt\w*|\ba+s+h[o0]le\w*|\bd[i1]ck\w*|\bpuss(?:y|ies)\b|\bwh[o0]re\w*|\bslut\w*|\bp[o0]rn\w*/gi;
const tidy=t=>{t=String(t).normalize('NFKC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,' ').replace(/(\p{M}{2})\p{M}+/gu,'$1').replace(/\s+/g,' ').trim().slice(0,160).replace(/(?:https?:\/\/|www\.)\S+|\S+@\S+\.\S+|\b[\w-]+\.(?:com|net|org|gg|io|xyz|ru|co|tv|me|link|app|ly)\b\S*|\+?\d[\d\s().-]{6,}\d/gi,stars).replace(SLURS,stars);return SET.swear===1?t:t.replace(SWEARS,stars)};
// ready to tap, for everyone. Only the number goes over the network, so add new ones at the end
const LINES=['Hi!','Good luck','Nice one!','Good race','So close','That was wild','Oops, sorry','One more?','Ready?','Wait for me','Watch this','Got to go, bye'];
let wroteAt=0;const tooSoon=()=>{const n=Date.now();if(n-wroteAt<700)return true;wroteAt=n;return false};
async function sayTo(u,t){t=tidy(t);if(!t||tooSoon())return;const l=TALK[u]||=[],m={t,me:1};l.push(m);if(l.length>60)l.shift();sfx('okay',undefined,.6);palsPage();try{await rtdb('',{['u/'+u+'/box/'+newId()]:{f:ME.id,at:STAMP,t},['rate/'+ME.id]:STAMP})}catch{m.no=1;palsPage()}}
// waits until something is true, at most so long
const until=(f,ms=12000)=>new Promise(r=>{const e=Date.now()+ms,i=setInterval(()=>{const v=f();if(v||Date.now()>e){clearInterval(i);r(!!v)}},100)});
// no room yet: this makes one first
async function inviteTo(u){if(pub)return palSay('Quick match is for strangers. Make a room to play with friends.');if(tooSoon())return;if(role==='solo'){palSay('Making a room...');hostRoom();if(!await until(()=>role==='host'))return palSay("Couldn't create a room. Try again.")}
 try{await rtdb('',{['u/'+u+'/box/'+newId()]:{f:ME.id,at:STAMP,c:$('code').textContent,m:kind(),v:MAPI},['rate/'+ME.id]:STAMP});sfx('copy');(TALK[u]||=[]).push({t:'You invited '+palName(u)+'.',sys:1});const s='Invite sent to '+palName(u)+'.'+(palOn(u)?.s===2?' They see it after their race.':'');palSay(s);say(s)}catch{palSay(palName(u)+' takes no invites right now.')}}
function joinCode(c){for(const d of document.querySelectorAll('dialog[open]'))d.close();if(role!=='solo'||G)goHome();$('joinCode').value=c;joinRoom()}
// ---------- the little card on top of any page: somebody writes, asks or invites you ----------
const PINGS=[];let PINGED=null;const pingFree=()=>!racing()||!!WATCH;
function ping(o){if(o.u&&PINGED?.u===o.u&&!o.wait===!PINGED.wait)PINGED=null;PINGS.push({at:Date.now(),secs:6,...o});if(PINGS.length>6)PINGS.shift();if(!PINGED)pingNext()}
function pingNext(){PINGED=null;const box=$('ping');if(box.matches(':popover-open'))box.hidePopover();if(!pingFree())return;let o;while((o=PINGS.shift())&&Date.now()-o.at>12e4);if(!o)return;PINGED=o;o.end=Date.now()+o.secs*1e3;const c=$('pingPic').getContext('2d');c.clearRect(0,0,88,88);c.drawImage(headIcon(o.ch??palFace(o.u)),0,0,88,88);$('pingWho').textContent=o.n;$('pingWhat').textContent=o.t;const k=touchUI()?['','']:DEV==='pad'?[' (Y)',' (View)']:[' (Y)',' (N)'];
 $('pingYes').hidden=!o.yes;$('pingNo').hidden=!o.yes;$('pingYes').textContent=(o.yes||'')+k[0];$('pingNo').textContent=(o.stop||'Later')+k[1];placePing();sfx(o.wait?'join':'okay')}
// a page that opens would cover it, so it moves along
function placePing(){const box=$('ping'),d=topPage()||document.body;if(box.parentNode!==d)d.append(box);if(!box.matches(':popover-open'))box.showPopover()}
function pingTick(){if(!PINGED)return pingNext();if(!pingFree()){if(PINGED.wait)PINGS.unshift(PINGED);return pingNext()}if(Date.now()>PINGED.end)return pingNext();placePing()}
function pingDo(y){const o=PINGED;if(!o?.yes)return false;sfx('click');pingNext();if(y)o.go();return true}
$('pingYes').onclick=()=>pingDo(true);$('pingNo').onclick=()=>pingDo(false);
addEventListener('keydown',e=>{if(PINGED&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&(e.code==='KeyY'||e.code==='KeyN')&&pingDo(e.code==='KeyY'))e.preventDefault()},true);
// ---------- the Friends page ----------
const palSay=t=>{$('palMsg').textContent=t||''},chip=(t,f,c='')=>{const b=shopEl('button',t,'go '+c);b.type='button';b.onclick=async e=>{e.stopPropagation();b.disabled=true;try{await f()}catch(x){sfx('error');$($('dChat').open?'chatMsg':'palMsg').textContent=sorry(x)}b.disabled=false};return b},faceOf=ch=>{const c=document.createElement('canvas');c.width=c.height=88;c.getContext('2d').drawImage(headIcon(ch),0,0,88,88);return c};
const stateOf=u=>{const o=palOn(u);return o?['In the menus','In a room: '+whatOn(o),'Racing: '+whatOn(o),'Practicing'][num(o.s,0,3)|0]:isPal(u)?'Not here right now':'Waiting for their answer'};
async function openPals(u=''){if(!social())return;PAL=u;palSay();if(!$('dPals').open)$('dPals').showModal();delete UNREAD[u];palsPage();try{PALL=await friendIds();await whois([...new Set([...PALL,...kids('pals'),...kids('ask')])]);palsPage()}catch(e){palSay(sorry(e))}}
function palsPage(){if(!$('dPals').open)return;const at=document.activeElement?.dataset?.id,list=$('palList'),rows=[],head=t=>rows.push(shopEl('h3',t)),row=(u,ch,n,s,btns,pick)=>{const r=shopEl(pick?'button':'div','','pal'+(pick&&palOn(u)?' on':'')+(pick&&PAL===u?' sel':'')),t=shopEl('span','','who');t.append(shopEl('b',n,'nm'),shopEl('small',s));r.append(faceOf(ch),t);if(UNREAD[u])r.append(shopEl('i',String(UNREAD[u]),'new'));if(pick){r.dataset.id=u;r.onclick=()=>{PAL=u;delete UNREAD[u];palSay();palsPage();cabText();(innerWidth>760?$('palLog'):$('palBack')).focus()}}r.append(...btns);rows.push(r)};
 const asks=kids('ask').filter(u=>WHOIS[u]);if(asks.length){head('Want to be friends');for(const u of asks)row(u,palFace(u),palName(u),MYBOX.ask[u]===2?'You raced each other':'Knows your player name',[chip('Yes',()=>yesPal(u),'main'),chip('No',()=>noPal(u))])}
 const all=[...new Set([...kids('pals'),...PALL])].filter(u=>WHOIS[u]&&!asks.includes(u)&&!barred(u)).sort((a,b)=>!!palOn(b)-!!palOn(a)||isPal(b)-isPal(a)||(palName(a)<palName(b)?-1:1));head(all.length?'Friends':'No friends here yet');for(const u of all)row(u,palFace(u),palName(u),stateOf(u),[],1);
 if(!all.length)rows.push(shopEl('p','Type a player name above, or add somebody you raced. They have to say yes.','fine'));
 const met=RACED.filter(r=>!isPal(r.u)&&!barred(r.u)&&!all.includes(r.u)&&!asks.includes(r.u));if(met.length){head('You raced');for(const r of met)row(r.u,r.ch,r.n,CH[r.ch].n,[chip('Add',async()=>{await addPal(r.u,2);palSay(r.n+' gets your request.');await whois([r.u]);palsPage()})])}
 list.replaceChildren(...rows);if(at)list.querySelector('[data-id="'+at+'"]')?.focus({preventScroll:true});
 const p=WHOIS[PAL],o=palOn(PAL);$('dPals').classList.toggle('pick',!!p);$('palR').hidden=!p;if(!p)return;const[ch,s]=mainOf(p);$('palH').textContent=palName(PAL);
 $('palStat').textContent=[p.lv?'Level '+p.lv:'',(p.wins|0)+(p.wins===1?' online win':' online wins'),s?'Plays '+CH[ch].n+' the most':'',...MAPS.map((a,i)=>p['m'+i]?a.name+' '+(p['m'+i]/1000).toFixed(2)+' s':'')].filter(Boolean).join('. ')+'.';
 $('palBtns').replaceChildren(...[o?.c&&chip(o.s===2?'Watch, then race':'Join',()=>joinCode(o.c),'main'),isPal(PAL)&&o&&chip('Invite',()=>inviteTo(PAL),o.c?'':'main'),chip(isPal(PAL)?'Remove':'Take it back',()=>dropPal(PAL)),chip('Block',()=>blockId(PAL)),chip('Report',()=>openReport({u:PAL,n:palName(PAL),said:(TALK[PAL]||[]).filter(m=>!m.me&&!m.sys).map(m=>m.t)}))].filter(Boolean));
 const l=TALK[PAL]||[],can=isPal(PAL)&&!!o&&SET.chat!==2,log=$('palLog');log.replaceChildren(...l.map(m=>shopEl('p',m.t+(m.no?' (not sent)':''),m.sys?'sys':m.me?'me':'')));if(!l.length)log.append(shopEl('p',SET.chat===2?'Chat is off in your settings.':!isPal(PAL)?'You can write to each other once they say yes.':o?'Say hi. Messages are gone when one of you leaves.':'You can write to each other when you are both here.','sys'));log.scrollTop=1e6;
 $('palForm').hidden=$('palLines').hidden=!can}
for(const[box,f]of[['palLines',i=>sayTo(PAL,LINES[i])],['chatLines',i=>roomSay(i)]])$(box).append(...LINES.map((t,i)=>{const b=shopEl('button',t);b.type='button';b.onclick=()=>f(i);return b}));
$('palForm').onsubmit=e=>{e.preventDefault();const t=$('palText').value;if(t.trim()&&Date.now()-wroteAt>=700){sayTo(PAL,t);$('palText').value=''}};$('palBack').onclick=()=>{const u=PAL;PAL='';palsPage();$('palList').querySelector('[data-id="'+u+'"]')?.focus()};
$('palAdd').onsubmit=async e=>{e.preventDefault();const n=$('palName').value.trim();try{if(!goodName(n))throw Error('NOBODY');const u=await idOf(n);if(!u)throw Error('NOBODY');await whois([u]);await addPal(u);$('palName').value='';sfx('best');palSay(isPal(u)?'You and '+n+' are friends now.':n+' gets your request.')}catch(x){sfx('error');palSay(sorry(x))}palsPage()};
let PALME=null;function palFrame(dt,t){const p=WHOIS[PAL],c=$('palPic'),b=p&&c.offsetWidth&&board2(c);if(!b)return;const[x,w,h]=b,ch=palFace(PAL),on=!!palOn(PAL);if(PALME?.ch!==ch)PALME=someone(ch);idle(PALME,on?dt:dt*.3,t,1);if(!on)PALME.wait=9;const z=Math.min(h/150,w/110);x.globalAlpha=on?1:.45;x.setTransform(z,0,0,z,w/2,h*.95);x.fillStyle='#0007';x.beginPath();x.ellipse(0,2,34,6,0,0,7);x.fill();x.translate(0,PALME.y);drawRacer(x,PALME,t,5);x.globalAlpha=1}
$('palsBtn').onclick=()=>openPals();
// ---------- talking in a room. Strangers can only tap the ready-made lines ----------
const MUTED=new Set,KICKED=new Set;let SAID=[],SAIDN=0;
function roomSay(o){if(role==='solo'||tooSoon())return;const d=typeof o==='number'?{m:'say',i:o}:{m:'say',t:tidy(o)};if(typeof o!=='number'&&(pub||!d.t))return;role==='client'?up?.send(d):send({...d,id:me});hearRoom(me,d)}
function hearRoom(id,d){const q=[...roster,...CROWD].find(r=>r.id===id),t=typeof d.i==='number'?LINES[num(d.i,0,LINES.length-1)|0]:!pub&&typeof d.t==='string'?tidy(d.t):'';if(!q||!t||id!==me&&(SET.chat===2||SET.chat===1&&!isPal(q.u)||MUTED.has(id)||barred(q.u)))return;
 SAID.push({id,n:id===me?'You':alias(q),t,at:Date.now()});if(SAID.length>50)SAID.shift();if(id!==me){if(!$('dChat').open){SAIDN++;if(!G&&(topPage()||$('room').hidden))ping({ch:q.ch,n:alias(q),t,secs:4})}sfx('okay',undefined,.6)}chatPage();if(!G)seats();setTimeout(()=>{if(!G&&!$('room').hidden)seats()},4600)}
const saying=id=>{const s=SAID.findLast(s=>s.id===id);return s&&Date.now()-s.at<4500?s.t:''};
function chatPage(){$('talk').hidden=$('winTalk').hidden=role==='solo'||SET.chat===2;$('talk').textContent=SAIDN?'Chat '+SAIDN:'Chat';$('talk').classList.toggle('alt',!!SAIDN);$('palsBtn').hidden=!social()||alone()||pub;if(!$('dChat').open)return;const log=$('chatLog');log.replaceChildren(...SAID.map(s=>{const p=shopEl('p','',s.id===me?'me':'');p.append(shopEl('b',s.n+': '),s.t);return p}));if(!SAID.length)log.append(shopEl('p',pub?'Tap a line to say it. Strangers can not type to each other.':'Nothing yet. Tap a line, or type.','sys'));log.scrollTop=1e6;$('chatForm').hidden=pub;
 const l=[...roster,...CROWD].filter(r=>r.id!==me);$('chatWho').replaceChildren(...l.map(r=>{const d=shopEl('div','','pal'),t=shopEl('span','','who');t.append(shopEl('b',alias(r),'nm'),shopEl('small',CH[r.ch].n));d.append(faceOf(r.ch),t);const add=(n,f,c)=>d.append(chip(n,f,c));
  if(r.u&&social()&&!isPal(r.u)&&r.u!==ME.id)add('Add friend',async()=>{if(!await proven(r))throw Error('DENIED');await addPal(r.u,2);$('chatMsg').textContent=alias(r)+' gets your request.'},'main');add(MUTED.has(r.id)?'Unmute':'Mute',()=>{MUTED.has(r.id)?MUTED.delete(r.id):MUTED.add(r.id);chatPage()});
  add('Report',()=>openReport({u:r.u,r,id:r.id,n:alias(r),said:SAID.filter(s=>s.id===r.id).map(s=>s.t)}));if(r.u&&social())add('Block',async()=>{if(await proven(r))return blockId(r.u);MUTED.add(r.id);chatPage()});if(role==='host'&&!pub)add('Remove',()=>throwOut(r.id));return d}));$('chatWhoH').hidden=!l.length}
function openChat(){if(role==='solo'||SET.chat===2)return;SAIDN=0;$('chatMsg').textContent='';if(!$('dChat').open)$('dChat').showModal();chatPage();if(!pub&&!touchUI())$('chatText').focus()}
$('talk').onclick=openChat;$('winTalk').onclick=openChat;$('chatForm').onsubmit=e=>{e.preventDefault();const t=$('chatText').value;if(t.trim()&&Date.now()-wroteAt>=700){roomSay(t);$('chatText').value=''}};
// a new room starts with an empty page
function freshTalk(){SAID=[];SAIDN=0;MUTED.clear();KICKED.clear();for(const d of['dChat','dRep'])if($(d).open)$(d).close();chatPage()}
// the host can send somebody away. They can not come back into this room
function throwOut(id){const c=conns.get(id),q=[...roster,...CROWD].find(r=>r.id===id);if(!c)return;if(q?.u)KICKED.add(q.u);c.send({m:'no',why:'The host closed the door on you.'});setTimeout(()=>{c.close();dropClient(c)},300);sfx('leave')}
// whoever you race goes on a short list, so you can still add them later
async function metAll(l){for(const r of l)if(r.u&&r.id!==me&&r.u!==ME?.id&&await proven(r)){RACED=[{u:r.u,ch:r.ch,n:nameOf(r.id,r.name)},...RACED.filter(q=>q.u!==r.u)].slice(0,8)}lset('lt-raced',JSON.stringify(RACED))}
// ---------- reports. The owner of the game reads them ----------
const WHYS=['Mean or hateful messages','A bad name','Cheating','Something else'];let REP=null;
function openReport(o){REP=o;$('repH').textContent='Report '+o.n;$('repMsg').textContent='What did they do?';$('repWhy').hidden=false;$('dRep').showModal()}
$('repWhy').append(...WHYS.map((t,i)=>{const b=shopEl('button',t);b.type='button';b.onclick=async()=>{const{u,r,id,said}=REP;if(id)MUTED.add(id);try{if(u&&social()&&(!r||await proven(r)))await rtdb('report/'+u+'/'+ME.id,{at:STAMP,why:i,...said?.length?{said:said.slice(-8).join(' / ').slice(0,600)}:{}},'PUT');$('repMsg').textContent='Thanks. The report is on its way, and '+(id?'they are muted for you.':'you can block them, too.')}catch(e){$('repMsg').textContent=e.message==='DENIED'?'You reported them already. You can block them, too.':sorry(e)}$('repWhy').hidden=true;chatPage()};return b}));
// ---------- the list of blocked players in the settings ----------
async function blockRows(){const l=kids('no'),box=$('blocks');box.hidden=!social();if(box.hidden)return;await whois(l).catch(()=>{});box.replaceChildren(shopEl('h3','Blocked players'),...l.length?l.map(u=>{const d=shopEl('div','','pal'),t=shopEl('span','','who');t.append(shopEl('b',palName(u),'nm'));d.append(faceOf(palFace(u)),t,chip('Unblock',async()=>{await rtdb('',{[mineAt('no/'+u)]:null});delete MYBOX.no?.[u];blockRows()}));return d}):[shopEl('p','Nobody. You can block somebody from the chat in a room, or on the Friends page.','fine')])}
// what the machine in the arcade room says
function palCabText(){if(!FB.rt||!accounts())return DEMO||!accounts()?'Full game only':'Opening soon';if(!ME)return'Log in to\nadd friends';const u=Object.values(UNREAD).reduce((a,b)=>a+b,0),q=kids('ask').length,l=palsOn();return[u?u+(u===1?' new message':' new messages'):'',q?q+(q===1?' request':' requests'):'',l.length?l.length+' here now':'Nobody here',...l.slice(0,3).map(u=>palName(u).slice(0,14))].filter(Boolean).join('\n')}
