// ---------- accounts and leaderboards: plain requests to Google's Firebase, no library ----------
// All of these are meant to be public. server/firestore.rules and server/database.rules.json decide who may write what.
// rt: the address of the Realtime Database, for friends, chat and Quick match. Without it those stay away
const FB={key:'AIzaSyDreG1QeF-3RUrk7Q2ipNefBUGsVGinOLs',id:'last-train-ab498',rt:'https://last-train-ab498-default-rtdb.firebaseio.com/'},API={auth:'https://identitytoolkit.googleapis.com/v1/accounts:',tok:'https://securetoken.googleapis.com/v1/token',db:'https://firestore.googleapis.com/v1/'};
const accounts=()=>!DEMO&&!!FB.key&&!window.claude&&!/claude/.test(location.hostname);
// ME: your public player, as the server last had it. AUTH: the pass that proves it is you. SKEW: the server's clock minus this one
let ME=null,AUTH=null,SKEW=0;const kept=(k,d)=>{try{return JSON.parse(lget(k,''))||d}catch{return d}},LAPMIN=[20000,20000,20000],lapKey=i=>'lt-best3'+(i||'');
const SORRY={EMAIL_EXISTS:'That email already has an account. Log in instead.',INVALID_LOGIN_CREDENTIALS:"That email and password don't match.",EMAIL_NOT_FOUND:"That email and password don't match.",INVALID_PASSWORD:"That email and password don't match.",INVALID_EMAIL:'Check the email address.',MISSING_EMAIL:'Type your email first.',WEAK_PASSWORD:'Use at least 8 characters.',PASSWORD_DOES_NOT_MEET_REQUIREMENTS:'Use a longer password, with letters and numbers.',TOO_MANY_ATTEMPTS_TRY_LATER:'Too many tries. Wait a few minutes.',USER_DISABLED:'This account is switched off.',CREDENTIAL_TOO_OLD_LOGIN_AGAIN:'Log out and back in first, then delete it.',NAME_TAKEN:'Someone already has that name. Try another.',NAME_BAD:"That name isn't allowed. Try another.",LOGIN:'Log in again, please.',RESOURCE_EXHAUSTED:'Too many people looked today. Try again tomorrow.',NOBODY:'No player has that name.',SELF:"That's you."};
const sorry=e=>SORRY[e.message]||"Couldn't reach the server. Check your internet connection and try again.";
async function fb(url,body,t,method='POST'){const r=await fetch(url,{method,headers:{...body?{'content-type':'application/json'}:{},...t?{authorization:'Bearer '+t}:{}},body:body&&JSON.stringify(body),signal:AbortSignal.timeout?.(12000)}),j=await r.json().catch(()=>null);
 if(!r.ok){const e=(Array.isArray(j)?j[0]:j)?.error;throw Error(/^[A-Z_]{5,}/.exec(e?.message)?.[0]||e?.status||'HTTP'+r.status)}return j}
const base2=()=>'projects/'+FB.id+'/databases/(default)/documents',docs=(q,body,t,m)=>fb(API.db+base2()+q+(q.includes('?')?'&':'?')+'key='+FB.key,body,t,m);
const fval=v=>typeof v==='string'?{stringValue:v}:typeof v==='boolean'?{booleanValue:v}:{integerValue:String(v)},vals=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,fval(v)]));
const plain=(d,o={id:d.name.split('/').pop()})=>{for(const k in d.fields||{}){const[t,v]=Object.entries(d.fields[k])[0];o[k]=t==='integerValue'?+v:t==='mapValue'?plain(v,{}):v}return o};
const stamp=k=>({fieldPath:k,setToServerValue:'REQUEST_TIME'}),plus=(k,n)=>({fieldPath:k,increment:fval(n)}),at2=p=>base2()+'/'+p;
function keepAuth(id,r,t,secs){AUTH={id,r,t,till:Date.now()+secs*1e3};lset('lt-auth',JSON.stringify({id,r}))}
// a pass lasts an hour, then the longer one that is kept on this computer gets a new one
async function pass(){if(!AUTH)throw Error('LOGIN');if(AUTH.t&&AUTH.till>Date.now()+6e4)return AUTH.t;
 const r=await fetch(API.tok+'?key='+FB.key,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:AUTH.r}),signal:AbortSignal.timeout?.(12000)}),j=await r.json().catch(()=>null);
 if(r.status===400){logOut();throw Error('LOGIN')}if(!r.ok||!j)throw Error('HTTP');keepAuth(j.user_id,j.refresh_token,j.id_token,+j.expires_in);return AUTH.t}
async function players(ids){if(!ids.length)return[];const l=await docs(':batchGet',{documents:ids.map(i=>at2('players/'+i))});if(l[0]?.readTime)SKEW=Date.parse(l[0].readTime)-Date.now();return l.filter(d=>d.found).map(d=>plain(d.found))}
const idOf=n=>docs('/names/'+n.toLowerCase(),null,null,'GET').then(d=>d.fields.uid.stringValue,e=>{if(e.message==='NOT_FOUND')return'';throw e});
const goodName=n=>/^[A-Za-z0-9_]{3,14}$/.test(n);
// ---------- your player ----------
// true once the server turned down what only the newer rules know (m0 to m2, lv, trails after 9). Then the rest is sent without it, and the next visit tries again
let OLDR=false;
// What the account holds replaces what this computer had. extra: style points earned here that never got sent
function adopt(p,extra=0){ME={...p,owe:p.owe|0};STYLE=p.style+extra;lset('lt-style',STYLE);lset('lt-run',HIGH=p.run|0);for(let i=0;i<3;i++)lset(lapKey(i),p['m'+i]?p['m'+i]/1000:'');if(p.ride)lset('lt-ride','2');TRAIL=has(TRAILS[p.trail|0]||{at:1/0})?p.trail|0:0;lset('lt-trail',TRAIL);keepMe();who()}
const keepMe=()=>lset('lt-me',JSON.stringify(ME));
async function makePlayer(name){if(!goodName(name))throw Error('NAME_BAD');const id=AUTH.id,laps=[0,1,2].map(i=>lget(lapKey(i),'')),f={name,ch:pick,style:Math.min(STYLE,30000),run:Math.min(HIGH,STYLE,30000),wins:0,trail:OLDR&&TRAIL>9?0:TRAIL,ride:lget('lt-ride','')==='2'};for(let i=0;i<3&&!OLDR;i++){const b=Math.round(+lget(lapKey(i),0)*1000);if(b>=LAPMIN[i])f['m'+i]=b}
 const fresh={currentDocument:{exists:false}};try{await docs(':commit',{writes:[{update:{name:at2('players/'+id),fields:vals(f)},updateTransforms:[stamp('at')],...fresh},{update:{name:at2('names/'+name.toLowerCase()),fields:vals({uid:id})},...fresh}]},await pass())}
 catch(e){if(e.message==='PERMISSION_DENIED'&&!OLDR){OLDR=true;try{return await makePlayer(name)}catch(x){OLDR=false;throw x}}throw/EXISTS|PRECONDITION/.test(e.message)?Error('NAME_TAKEN'):e.message==='PERMISSION_DENIED'?Error('NAME_BAD'):e}
 adopt((await players([id]))[0]||{id,...f},Math.max(0,STYLE-f.style));laps.forEach((b,i)=>{if(b&&!lget(lapKey(i),''))lset(lapKey(i),b)});sendPrefs(0);sendCoins(0)}
async function signUp(email,password,name){if(!goodName(name))throw Error('NAME_BAD');if(await idOf(name))throw Error('NAME_TAKEN');const j=await fb(API.auth+'signUp?key='+FB.key,{email,password,returnSecureToken:true});keepAuth(j.localId,j.refreshToken,j.idToken,+j.expiresIn);await makePlayer(name)}
// false: the login is right, but it still needs a player name
async function logIn(email,password){const j=await fb(API.auth+'signInWithPassword?key='+FB.key,{email,password,returnSecureToken:true});keepAuth(j.localId,j.refreshToken,j.idToken,+j.expiresIn);const[p]=await players([j.localId]);if(p){adopt(p);pullPrefs(true).catch(()=>{});pushCoins(true).catch(()=>{})}return!!p}
function logOut(){leaveBox();AUTH=ME=null;clearTimeout(saving);clearTimeout(coinT);resetCoins();for(const k of['lt-auth','lt-me','lt-secs'])lset(k,'');SECS={};STYLE=TRAIL=HIGH=0;lset('lt-style',0);lset('lt-run',0);lset('lt-trail',0);for(let i=0;i<3;i++)lset(lapKey(i),'');if(lget('lt-ride','')==='2')lset('lt-ride','1');who()}
async function deleteMe(){const t=await pass(),{id,name}=ME,l=await friendIds();if(social())await rtdb('',Object.fromEntries([['u/'+id,null],...l.flatMap(f=>['pals','on','ask'].map(k=>['u/'+f+'/'+k+'/'+id,null]))])).catch(()=>{});await fb(API.auth+'delete?key='+FB.key,{idToken:t});const wipe=own=>docs(':commit',{writes:[...l.map(f=>({delete:at2('players/'+id+'/friends/'+f)})),...own,{delete:at2('names/'+name.toLowerCase())},{delete:at2('players/'+id)}]},t);await wipe([{delete:at2('players/'+id+'/own/settings')},{delete:at2('players/'+id+'/own/coins')}]).catch(()=>wipe([])).catch(()=>{});logOut()}
// Everything worth keeping is sent a moment after it happens, all together. Whatever the server turns down waits for the next time
let saving=0,sending=false;const save=(ms=1500)=>{if(ME&&accounts()){keepMe();clearTimeout(saving);saving=setTimeout(push,ms)}};
async function push(){if(!ME)return;if(sending)return save();const p=ME,secs=Math.max(0,(Date.now()+SKEW-Date.parse(p.at||0))/1e3-1),f={},t=[],add=num(STYLE-p.style,0,Math.min(6000,Math.floor(30*secs))),ride=lget('lt-ride','')==='2';
 // the time played goes up for one racer at a time, and never faster than the clock
 const[ck,cs]=Object.entries(SECS).sort((a,b)=>b[1]-a[1])[0]||['',0],played=num(Math.floor(cs),0,Math.floor(secs)),ch=played?+ck.slice(1):pick,run=Math.min(HIGH,p.style+add);if(played)t.push(plus('time.'+ck,played));if(run>(p.run|0))f.run=run;
 if(ch!==p.ch)f.ch=ch;if(TRAIL!==(p.trail|0)&&!(OLDR&&TRAIL>9))f.trail=TRAIL;if(ride&&!p.ride)f.ride=true;if(!OLDR&&levelOf().lv!==(p.lv||1))f.lv=levelOf().lv;for(let i=0;i<3&&!OLDR;i++){const b=Math.round(+lget(lapKey(i),0)*1000);if(b>=LAPMIN[i]&&!(p['m'+i]<=b))f['m'+i]=b}
 if(add)t.push(plus('style',add));if(p.owe)t.push(plus('wins',1),stamp('won'));if(!t.length&&!Object.keys(f).length)return;sending=true;
 try{const r=await docs(':commit',{writes:[{update:{name:at2('players/'+p.id),fields:vals(f)},updateMask:{fieldPaths:Object.keys(f)},updateTransforms:[...t,stamp('at')],currentDocument:{exists:true}}]},await pass());Object.assign(p,f,{style:p.style+add,at:r.commitTime});if(played){p.time={...p.time,[ck]:(p.time?.[ck]|0)+played};SECS[ck]-=played;lset('lt-secs',JSON.stringify(SECS))}if(p.owe){p.wins++;p.owe--}if(p===ME){keepMe();TOPS={}}}
 catch(e){if(e.message==='PERMISSION_DENIED'&&ME===p){if(!OLDR&&Object.keys(f).some(k=>/^m\d$|^lv$/.test(k)||k==='trail'&&f.trail>9)){OLDR=true;save(300)}else await fresh().catch(()=>{})}}finally{sending=false}if(ME===p&&(p.owe||STYLE-p.style>50))save(45000)}
// the same account may have played somewhere else since
async function fresh(){const p=ME,laps=[0,1,2].map(i=>+lget(lapKey(i),0)),tr=TRAIL,run=HIGH,[q]=await players([AUTH.id]);if(p!==ME||!q)return;adopt({...q,owe:p.owe},Math.max(0,STYLE-p.style));if(run>HIGH)lset('lt-run',HIGH=run);
 laps.forEach((b,i)=>{if(b&&!(q['m'+i]<=Math.round(b*1000)))lset(lapKey(i),b)});if(has(TRAILS[tr])){TRAIL=tr;lset('lt-trail',tr)}}
// ---------- the login window ----------
let acctMode='in',after=null;
function who(){const on=accounts();$('acct').hidden=!on;$('wallet').textContent=walletText();$('acct').textContent=ME?ME.name:'Log in';if(on){$('name').disabled=!!ME;$('name').value=ME?ME.name:lget('lt-name','')}if(!$('room').hidden)options();linkMe()}
function acctView(m,t=''){acctMode=m;const f=(k,on)=>{$(k).closest('label').hidden=!on;$(k).disabled=!on};f('mail',m==='in'||m==='up');f('pw',m==='in'||m==='up');f('pname',m==='up'||m==='name');f('age',m==='up');$('acctForm').hidden=m==='me';$('acctMe').hidden=m!=='me';
 $('acctH').textContent={in:'Log in',up:'Make an account',name:'Pick a player name',me:ME?.name}[m];$('acctGo').textContent={in:'Log in',up:'Make an account',name:'Save'}[m]||'';$('acctSwap').textContent=m==='up'?'I have an account':'Make an account';$('acctSwap').hidden=m==='name';$('acctForgot').hidden=m!=='in';$('acctFine').hidden=m!=='up';$('pw').autocomplete=m==='up'?'new-password':'current-password';$('acctMsg').textContent=t;$('acctDel').textContent='Delete account';
 if(m==='me')$('acctStats').textContent=[ME.style.toLocaleString('en')+' style points',...ME.run?['Best race '+ME.run.toLocaleString('en')+' points']:[],ME.wins+(ME.wins===1?' online win':' online wins'),...MAPS.map((a,i)=>ME['m'+i]?a.name+' '+(ME['m'+i]/1000).toFixed(2)+' s':'')].filter(Boolean).join('. ')+'.'}
function openAcct(why='',then=null){after=then;$('acctWhy').textContent=why;$('acctWhy').hidden=!why;acctView(ME?'me':AUTH?'name':'in');if(!$('dAcct').open)$('dAcct').showModal()}
// online play needs an account. Once you are in, it carries on with what you pressed
const gate=f=>()=>{wake();accounts()&&!ME?openAcct('Log in or make an account to play online. It saves your progress, too.',f):f()};
$('acct').onclick=()=>openAcct();$('acctSwap').onclick=()=>acctView(acctMode==='up'?'in':'up');
$('acctForm').onsubmit=async e=>{e.preventDefault();const go=$('acctGo');if(go.disabled)return;go.disabled=true;$('acctMsg').textContent='One moment...';const m=acctMode;let t='',next2='';
 try{if(m==='in'){if(!await logIn($('mail').value.trim(),$('pw').value))next2='name'}else if(m==='up')await signUp($('mail').value.trim(),$('pw').value,$('pname').value.trim());else await makePlayer($('pname').value.trim())}
 catch(x){t=sorry(x);if(m==='up'&&AUTH&&!ME)next2='name'}
 go.disabled=false;if(ME){$('pw').value='';sfx('best');$('dAcct').close();const f=after;after=null;f?f():say('Welcome, '+ME.name+'.')}else{if(t)sfx('error');acctView(next2||m,t)}};
$('acctForgot').onclick=async()=>{const email=$('mail').value.trim();try{if(!email)throw Error('MISSING_EMAIL');await fb(API.auth+'sendOobCode?key='+FB.key,{requestType:'PASSWORD_RESET',email});$('acctMsg').textContent='If that email has an account, a reset link is on its way. Check your spam folder too.'}catch(x){$('acctMsg').textContent=/NOT_FOUND/.test(x.message)?'If that email has an account, a reset link is on its way. Check your spam folder too.':sorry(x)}};
$('acctOut').onclick=async()=>{clearTimeout(saving);await push();logOut();$('dAcct').close();say('You logged out. Your progress is safe in your account.')};
$('acctDel').onclick=async()=>{const b=$('acctDel');if(!/again/.test(b.textContent))return b.textContent='Press again to delete it for good';b.disabled=true;try{await deleteMe();$('dAcct').close();say('Your account and scores are deleted.')}catch(x){$('acctStats').textContent=sorry(x)}b.disabled=false};
// ---------- leaderboards ----------
const BOARDS=[...MAPS.map((m,i)=>[m.name,'m'+i]),['Online wins','wins'],['Style','run']],TOPN=25;let TOPS={},bWho='all',bKind='m0',bTurn=0;
const isLap=k=>k[0]==='m',shown=(k,v)=>isLap(k)?(v/1000).toFixed(2)+' s':v.toLocaleString('en');
// one look at a board costs up to 25 reads, and a day has 50,000 for free, so look again after a minute at the soonest
async function top25(k){const c=TOPS[k];if(c&&Date.now()-c.at<6e4)return c.l;const l=(await docs(':runQuery',{structuredQuery:{from:[{collectionId:'players'}],orderBy:[{field:{fieldPath:k},direction:isLap(k)?'ASCENDING':'DESCENDING'}],limit:TOPN}})).filter(r=>r.document).map(r=>plain(r.document)).filter(p=>p[k]>0);TOPS[k]={at:Date.now(),l};return l}
async function rankOf(k){const r=await docs(':runAggregationQuery',{structuredAggregationQuery:{structuredQuery:{from:[{collectionId:'players'}],where:{fieldFilter:{field:{fieldPath:k},op:isLap(k)?'LESS_THAN':'GREATER_THAN',value:fval(ME[k])}}},aggregations:[{alias:'n',count:{}}]}});return+r[0].result.aggregateFields.n.integerValue+1}
const friendIds=async()=>((await docs('/players/'+ME.id+'/friends?pageSize=100',null,await pass(),'GET')).documents||[]).map(d=>plain(d).id);
async function befriend(n){if(!goodName(n))throw Error('NOBODY');const id=await idOf(n);if(!id)throw Error('NOBODY');if(id===ME.id)throw Error('SELF');if(social()){await whois([id]);return addPal(id).catch(e=>{if(!/ALREADY|NOASK/.test(e.message))throw e})}await docs(':commit',{writes:[{update:{name:at2('players/'+ME.id+'/friends/'+id),fields:{}},updateTransforms:[stamp('at')]}]},await pass())}
const unfriend=async id=>docs(':commit',{writes:[{delete:at2('players/'+ME.id+'/friends/'+id)}]},await pass());
// who somebody plays as the most, and for how many seconds
const mainOf=p=>{const[k,v]=Object.entries(p.time||{}).sort((a,b)=>b[1]-a[1])[0]||[];return[num(k?+k.slice(1):p.ch,0,NCH-1)|0,v|0]},hours=s=>!s?'':s<3600?Math.max(1,Math.floor(s/60))+'M':(s/3600).toFixed(s<36e3?1:0)+'H';
// the screen tears for a moment with the old board still on it, then the new one types itself in
const tear=()=>new Promise(r=>{const c=$('crt');c.classList.remove('gl');void c.offsetWidth;c.classList.add('gl');sfx('glitch');setTimeout(r,calm?0:150)});
async function board(t='',flip=false){const n=++bTurn,k=bKind,fr=bWho==='friends',el=(q,x,c)=>{const e=document.createElement(q);if(x!==undefined)e.textContent=x;if(c)e.className=c;return e};
 const get=(async()=>{if(fr&&!ME)return[[],0];let l,my=0;if(fr)l=(await players([ME.id,...await friendIds()])).sort((a,b)=>isLap(k)?(a[k]||1/0)-(b[k]||1/0):(b[k]|0)-(a[k]|0));else{l=await top25(k);if(ME?.[k]>0&&!l.some(p=>p.id===ME.id))my=await rankOf(k)}return[l,my]})();get.catch(()=>{});
 if(flip)await tear();if(n!==bTurn)return;const say2=s=>{$('bMsg').textContent=s};
 for(const[w,v]of[['bWho',bWho],['bTabs',k]])for(const b of $(w).children)if(b.dataset.v){const on=b.dataset.v===v;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1}
 $('bH').textContent=BOARDS.find(b=>b[1]===k)[0]+' ranking';$('bHead').children[1].textContent=isLap(k)?'Time':k==='wins'?'Wins':'Points';$('crt').classList.toggle('nowins',k==='wins');$('crt').classList.toggle('mates',fr);$('fAdd').hidden=!fr||!ME;$('bList').replaceChildren();
 if(fr&&!ME)return say2('Log in to see how your friends are doing.');say2(t||'Loading...');
 try{const[l,my]=await get;if(n!==bTurn)return;
  say2(t||(l.length?fr&&l.length<2?'Add a friend by their player name to race them for the top.':k==='run'?'Most points in one race.':'':'Nobody is on this board yet. Be the first.'));
  let r=0,at=0;const row=(p,i)=>{const li=el('li'),[ch,s]=mainOf(p),face=el('canvas'),who2=el('span','','rc'),cut=String(p.name).slice(0,14);face.width=face.height=88;face.getContext('2d').drawImage(headIcon(ch),0,0,88,88);who2.append(face,el('span',CH[ch].n),el('i',hours(s)));li.style.setProperty('--i',at++);li.classList.toggle('me',p.id===ME?.id);li.classList.toggle('no1',i===1&&p[k]>0);
   li.append(el('b',p[k]>0?i:'-'),el('em',p[k]>0?isLap(k)?(p[k]/1000).toFixed(2):p[k]:'---'),el('span',cut,'nm'),who2,el('u',p.wins|0));
   if(fr&&p.id!==ME.id){const x=el('button','x');x.setAttribute('aria-label','Remove '+p.name);x.onclick=async()=>{try{await(social()?dropPal:unfriend)(p.id);board()}catch(e){say2(sorry(e))}};li.append(x)}$('bList').append(li)};
  // the same score is the same place
  l.forEach((p,i)=>{if(!i||p[k]!==l[i-1][k])r=i+1;row(p,r)});if(my)row(ME,my)}
 catch(e){if(n===bTurn)say2(sorry(e))}}
const showBoard=(k,w=bWho)=>{if(k===bKind&&w===bWho)return;bKind=k;bWho=w;board('',true)};
$('bTabs').append(...BOARDS.map(([n,k])=>{const b=document.createElement('button');b.textContent=n;b.dataset.v=k;b.setAttribute('role','radio');b.onclick=()=>showBoard(k);return b}));for(const b of $('bWho').children)if(b.dataset.v)b.onclick=()=>showBoard(bKind,b.dataset.v);
// left and right turn through the boards, or between World and Friends when you are up there
$('dBoard').addEventListener('keydown',e=>{const d=e.code==='ArrowRight'?1:e.code==='ArrowLeft'?-1:0;if(!d||e.target.id==='fName')return;e.preventDefault();const up=$('bWho').contains(document.activeElement);if(up)showBoard(bKind,bWho==='all'?'friends':'all');else{const i=BOARDS.findIndex(b=>b[1]===bKind);showBoard(BOARDS[(i+d+BOARDS.length)%BOARDS.length][1])}$(up?'bWho':'bTabs').querySelector('[data-v="'+(up?bWho:bKind)+'"]').focus()});
$('boards').onclick=()=>{bKind='m'+MAPI;$('dBoard').showModal();if(ME&&!ME.owe)clearTimeout(saving),push().then(()=>board('',true));else board('',true)};
$('fAdd').onsubmit=async e=>{e.preventDefault();const n=$('fName').value.trim();try{await befriend(n);$('fName').value='';sfx('best');board(n+' is on your list.')}catch(x){sfx('error');$('bMsg').textContent=sorry(x)}};
// ---------- your settings go with your account, in a place only you can read. The newest ones win ----------
const prefAt=()=>'players/'+ME.id+'/own/settings';let prefT=0;
function sendPrefs(ms=2500){if(ME&&accounts()){clearTimeout(prefT);prefT=setTimeout(()=>pushPrefs().catch(()=>{}),ms)}}
const pushPrefs=async()=>docs(':commit',{writes:[{update:{name:at2(prefAt()),fields:vals({v:JSON.stringify(Object.fromEntries(PREF.map(k=>[k,lget(k,'')]))),n:+lget('lt-pref-at',0)||1})}}]},await pass());
// first: you just logged in here, so what the account holds counts, whatever this computer had
async function pullPrefs(first){const d=await docs('/'+prefAt(),null,await pass(),'GET').then(plain,e=>{if(e.message==='NOT_FOUND')return null;throw e}),here=+lget('lt-pref-at',0);if(!d)return pushPrefs();if(!first&&d.n<=here)return d.n<here?pushPrefs():0;
 const o=JSON.parse(d.v);for(const k of PREF)if(typeof o[k]==='string')lset(k,o[k]);lset('lt-pref-at',d.n);readPrefs();fit()}
// back again: show what we knew, then ask the server
function welcome(){if(!accounts())return who();AUTH=kept('lt-auth',null);const p=kept('lt-me',null);if(!AUTH?.r)AUTH=null;if(AUTH&&p?.id===AUTH.id){ME=p;fresh().then(()=>save(),()=>{});pullPrefs().catch(()=>{});pushCoins(true).catch(()=>{})}who()}
