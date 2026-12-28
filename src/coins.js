// ---------- coins, levels, daily quests, tickets and the shop ----------
// Earning rates, prices and limits (no real-money purchases anywhere)
const COIN_KEY='lt-coins',TKT_KEY='lt-tkt',TICKET_MAX=5,
 COIN_RATE={match:20,round:10,podium:[40,25,15,0],award:10,quest:50},
 COIN_PRICE={ticket:40,emote:300,trail:400,ko:600,dance:800},
 XP_RATE={round:20,roundWin:15,match:40,matchWin:30,quest:40};

// Trail catalog mapped onto TRAILS (indices 0..9 stay in extras.js; level-5 bonus trails append below)
const TRAIL_SHOP=[
 {id:'tr_drip',i:1,n:'Fresh paint',price:400},
 {id:'tr_stripe',i:2,n:'Three stripe',price:400},
 {id:'tr_check',i:3,n:'Checkers',price:400},
 {id:'tr_sunset',i:4,n:'Sunset',price:400},
 {id:'tr_slime',i:5,n:'Slime',price:400},
 {id:'tr_fire',i:6,n:'Flames',price:400},
 {id:'tr_rainbow',i:7,n:'Rainbow',price:400},
 {id:'tr_gold',i:8,n:'Gold drip',price:400},
 {id:'tr_neon',i:10,n:'Neon line',lvl:5,c:['#35c8ee','#9bf25a','#ff4f93']},
 {id:'tr_volt',i:11,n:'Volt flash',lvl:15,c:['#fff','#ffd42e','#35c8ee']},
 {id:'tr_night',i:12,n:'Night drift',lvl:25,c:['#2a1650','#7a4fd0','#ff4f93','#35c8ee']}
];
// Tag existing TRAILS entries with shop ids, and append the level-5 exclusive trails
for(const t of TRAIL_SHOP){if(TRAILS[t.i]){TRAILS[t.i].id=t.id;TRAILS[t.i].shop=1}else TRAILS.push({n:t.n,at:0,id:t.id,lvl:t.lvl,c:t.c})}

// one emote for everybody, 8 to buy and 3 for levels (original moves and poses). The order is what goes over the network: only add at the end
const EMOTE_SHOP=[
 {id:'em_nod',n:'What up',desc:'Chin up, hand out',free:1},
 {id:'em_bop',n:'Head bop',desc:'Nod along to the beat',price:300},
 {id:'em_lean',n:'Two-step',desc:'Side to side, easy',price:300},
 {id:'em_flex',n:'Arm flex',desc:'Both arms, then the big one',price:300},
 {id:'em_shrug',n:'Easy shrug',desc:'Was that supposed to hurt?',price:300},
 {id:'em_pose',n:'Hero pose',desc:'Finger to the sky, wind and all',price:300},
 {id:'em_wave',n:'Peace out',desc:'Two fingers, see you later',price:300},
 {id:'em_laugh',n:'Big laugh',desc:'Points and laughs',price:300},
 {id:'em_aura',n:'Power flare',desc:'Power up in golden light',price:300},
 {id:'em_crown',n:'Crown tip',desc:'Lifts a little crown',lvl:10},
 {id:'em_spark',n:'Gold charge',desc:'Lightning in your fist',lvl:20},
 {id:'em_zen',n:'Float stance',desc:'Four lights circle you',lvl:30}
];

// 4 knockout effects
const KO_SHOP=[
 {id:'ko_graffiti',n:'Graffiti splash',desc:'Your paint all over the wall',price:600},
 {id:'ko_train',n:'Hit by a train',desc:'The express, right on time',price:600},
 {id:'ko_bass',n:'Bass drop',desc:'A huge speaker, three hits',price:600},
 {id:'ko_hole',n:'Black hole',desc:'Swallows them and snaps shut',price:600}
];

// 6 win dances
const DANCE_SHOP=[
 {id:'dn_bounce',n:'Street bounce',desc:'Bounce, step and roll the arms',price:800},
 {id:'dn_spin',n:'Spin drop',desc:'Two turns into a low freeze',price:800},
 {id:'dn_flare',n:'Gold surge',desc:'Charge up, then let it out',price:800},
 {id:'dn_turn',n:'Cold shoulder',desc:'Turn away, one look back',price:800},
 {id:'dn_flop',n:'Flop dance',desc:'Noodle arms, then the floor',price:800},
 {id:'dn_bow',n:'Mic bow',desc:'Last verse, a bow, mic drop',price:800}
];

const SHOP_CAT={trail:TRAIL_SHOP,emote:EMOTE_SHOP,ko:KO_SHOP,dance:DANCE_SHOP};

// Daily quests: 3 per UTC day, seeded from the date string
const QUEST_POOL=[
 {id:'rounds',n:'Finish 3 rounds',goal:3},
 {id:'round_win',n:'Win 2 rounds',goal:2},
 {id:'match_play',n:'Play 2 matches',goal:2},
 {id:'match_win',n:'Win 1 match',goal:1},
 {id:'ko',n:'Score 2 knockouts',goal:2},
 {id:'hit',n:'Land 4 hits',goal:4},
 {id:'perf',n:'2 perfect dodges',goal:2},
 {id:'award',n:'Win 2 awards',goal:2},
 {id:'podium',n:'Finish top 3 twice',goal:2}
];
const todayKey=()=>{const d=new Date();return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')};
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function pickQuests(day){let h=hashStr('lt-q-'+day);const pool=[...QUEST_POOL],out=[];for(let i=0;i<3;i++){const j=h%pool.length;h=Math.imul(h^0x9e3779b9,1664525)>>>0;const q=pool.splice(j,1)[0];out.push({id:q.id,prog:0,goal:q.goal,done:false,claimed:false,net:false,cpu:false})}return out}
const questInfo=id=>QUEST_POOL.find(q=>q.id===id)||QUEST_POOL[0];

const freshCoinData=()=>({coins:0,xp:0,tickets:0,owned:{trail:[],emote:[],ko:[],dance:[]},eq:{emote:['em_nod','','',''],ko:'',dance:''},quest:{day:'',list:[]},earned:0,lastPay:[],lastLv:[]});
const cleanIds=(l,max=64)=>[...new Set((Array.isArray(l)?l:[]).filter(v=>typeof v==='string'&&/^[a-z0-9_]{1,24}$/.test(v)))].slice(0,max);
function cleanQuestList(l){if(!Array.isArray(l))return[];return l.slice(0,3).map(q=>{if(!q||typeof q!=='object')return null;const info=QUEST_POOL.find(p=>p.id===q.id);if(!info)return null;const prog=num(Math.floor(+q.prog||0),0,info.goal);return{id:info.id,prog,goal:info.goal,done:prog>=info.goal||!!q.done,claimed:!!q.claimed&&prog>=info.goal,net:!!q.net,cpu:!!q.cpu}}).filter(Boolean)}
function cleanCoins(raw){const o=freshCoinData();if(!raw||typeof raw!=='object')return o;
 o.coins=num(Math.floor(+raw.coins||0),0,1e9);
 o.xp=num(Math.floor(+raw.xp||0),0,1e9);
 o.tickets=num(Math.floor(+raw.tickets||0),0,TICKET_MAX);
 o.earned=num(Math.floor(+raw.earned||0),0,1e9);
 if(raw.owned&&typeof raw.owned==='object')for(const k of['trail','emote','ko','dance'])o.owned[k]=cleanIds(raw.owned[k]);
 if(raw.eq&&typeof raw.eq==='object'){const id=v=>typeof v==='string'&&/^[a-z0-9_]{0,24}$/.test(v)?v:'',e=raw.eq.emote;if(Array.isArray(e))o.eq.emote=[0,1,2,3].map(i=>id(e[i]));for(const k of['ko','dance'])o.eq[k]=id(raw.eq[k])}
 if(raw.quest&&typeof raw.quest==='object'&&typeof raw.quest.day==='string')o.quest={day:raw.quest.day.slice(0,10),list:cleanQuestList(raw.quest.list)};
 return o}

let COIN_DATA=freshCoinData(),TKT_RULE=lget(TKT_KEY,'1')!=='0',ROUND_TKT_USED=false;
const packCoins=(d=COIN_DATA)=>JSON.stringify({coins:d.coins,xp:d.xp,tickets:d.tickets,owned:d.owned,eq:d.eq,quest:d.quest,earned:d.earned});
// you can only wear what is yours
function wearable(){const e=COIN_DATA.eq;e.emote=e.emote.map(id=>itemOwned('emote',id)?id:'');for(const k of['ko','dance'])if(!itemOwned(k,e[k]))e[k]=''}
function loadCoins(){try{COIN_DATA=cleanCoins(JSON.parse(lget(COIN_KEY,'null')))}catch{COIN_DATA=freshCoinData()}TKT_RULE=lget(TKT_KEY,'1')!=='0';wearable();ensureQuests();return COIN_DATA}
function saveCoins(pushAcct=true){lset(COIN_KEY,packCoins());if(pushAcct)sendCoins()}
function resetCoins(){COIN_DATA=freshCoinData();ROUND_TKT_USED=false;ensureQuests();lset(COIN_KEY,'');lset(COIN_KEY+'-was','')}

// Levels and XP: fast arcade curve (~100 XP for Lv2, +40 per level), +25 coins per level (+50 on every 5th)
const xpNeed=lv=>100+(Math.max(1,lv)-1)*40;
function levelOf(xp=COIN_DATA.xp){let lv=1,left=Math.max(0,Math.floor(xp||0));while(lv<999&&left>=xpNeed(lv)){left-=xpNeed(lv);lv++}const need=xpNeed(lv);return{lv,cur:left,need,pct:need?left/need:0}}
function levelReward(lv){const item=TRAIL_SHOP.find(t=>t.lvl===lv)||EMOTE_SHOP.find(e=>e.lvl===lv)||null;return{lv,coins:lv%5===0?(item?50:75):25,item:item?{cat:TRAIL_SHOP.includes(item)?'trail':'emote',id:item.id,n:item.n}:null}}
function addXp(n,record=false){n=Math.max(0,Math.floor(n||0));if(!n)return{lv:levelOf().lv,gained:0,rewards:[]};
 const before=levelOf().lv;COIN_DATA.xp=Math.min(1e9,COIN_DATA.xp+n);const after=levelOf().lv,rewards=[];
 for(let lv=before+1;lv<=after;lv++){const r=levelReward(lv);rewards.push(r);COIN_DATA.coins=Math.min(1e9,COIN_DATA.coins+r.coins);COIN_DATA.earned=Math.min(1e9,COIN_DATA.earned+r.coins);if(record)COIN_DATA.lastLv.push(r)}
 saveCoins();return{lv:after,gained:n,rewards}}

// Daily quests helpers
function ensureQuests(day=todayKey()){if(COIN_DATA.quest.day!==day||COIN_DATA.quest.list.length!==3)COIN_DATA.quest={day,list:pickQuests(day)};return COIN_DATA.quest}
const questReward=q=>q.net?COIN_RATE.quest:Math.round(COIN_RATE.quest/3);
function questStep(id,n=1,mode=coinMode()){if(!n||mode==='none')return;ensureQuests();let hit=false;for(const q of COIN_DATA.quest.list){if(q.id!==id||q.done)continue;q.prog=Math.min(q.goal,q.prog+n);if(mode==='net')q.net=true;else q.cpu=true;if(q.prog>=q.goal)q.done=true;hit=true}if(hit)saveCoins()}
function claimQuest(i){ensureQuests();const q=COIN_DATA.quest.list[i];if(!q||!q.done||q.claimed)return{ok:false,why:'Quest not ready.'};q.claimed=true;const coins=questReward(q),xp=q.net?XP_RATE.quest:Math.round(XP_RATE.quest/3);COIN_DATA.coins=Math.min(1e9,COIN_DATA.coins+coins);COIN_DATA.earned=Math.min(1e9,COIN_DATA.earned+coins);const lv=addXp(xp,false);saveCoins();return{ok:true,coins,xp,lv}}
const questsReady=()=>{ensureQuests();return COIN_DATA.quest.list.filter(q=>q.done&&!q.claimed).length};

// Ownership, buying and equipping
function itemOwned(cat,id){if(!cat||!id)return false;const entry=SHOP_CAT[cat]?.find(x=>x.id===id);if(!entry)return false;if(entry.free||entry.lvl&&levelOf().lv>=entry.lvl)return true;return COIN_DATA.owned[cat]?.includes(id)||false}
function trailOwned(t){if(!t)return false;if(t.gift)return lget('lt-ride','')==='2';if(!t.id)return true;return itemOwned('trail',t.id)}
// Six things are for sale each day. In five days everything has been there, then the order changes
const FORSALE=Object.entries(SHOP_CAT).flatMap(([cat,l])=>l.filter(e=>e.price).map(e=>({cat,id:e.id}))),SIX=6,
 dayNo=day=>Math.floor(Date.parse(day+'T00:00:00Z')/864e5),
 todays=(day=todayKey())=>{const n=dayNo(day),k=Math.ceil(FORSALE.length/SIX),l=FORSALE.map(e=>[hashStr(e.id+'.'+Math.floor(n/k)),e]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]),i=n%k*SIX;return[...l.slice(i,i+SIX),...l.slice(0,Math.max(0,i+SIX-l.length))]},
 // days until it is for sale: 0 is today
 daysTo=(id,day=todayKey())=>{const t0=Date.parse(day+'T00:00:00Z');for(let i=0;i<20;i++)if(todays(new Date(t0+i*864e5).toISOString().slice(0,10)).some(e=>e.id===id))return i;return 9};
function buyShopItem(cat,id,day=todayKey()){const list=SHOP_CAT[cat],entry=list?.find(x=>x.id===id);if(!entry)return{ok:false,why:'Item not found.'};
 if(entry.lvl)return{ok:false,why:'Unlocked at level '+entry.lvl+'.'};
 if(itemOwned(cat,id))return{ok:false,why:'Already owned.'};
 if(daysTo(id,day))return{ok:false,why:'Not in the shop today.'};
 const price=COIN_PRICE[cat];if(!spendCoins(price))return{ok:false,why:'Need '+price+' coins.'};
 COIN_DATA.owned[cat].push(id);
 if(cat==='trail'){TRAIL=entry.i;lset('lt-trail',TRAIL)}
 else if(cat==='emote'){const i=COIN_DATA.eq.emote.indexOf('');if(i>=0)COIN_DATA.eq.emote[i]=id}
 else COIN_DATA.eq[cat]=id;
 saveCoins();return{ok:true,coins:COIN_DATA.coins,id}}
// slot: which of the four emotes. The same one never sits in two places
function equipItem(cat,id,slot=0){if(cat==='trail'){const i=TRAILS.findIndex(t=>id?t.id===id:!t.id&&!t.gift);if(i<0||!trailOwned(TRAILS[i]))return false;TRAIL=i;lset('lt-trail',i);saveCoins();return true}
 if(!(cat in COIN_DATA.eq)||id&&!itemOwned(cat,id))return false;if(cat==='emote'){const e=COIN_DATA.eq.emote,j=id?e.indexOf(id):-1;if(j>=0)e[j]=e[slot];e[slot]=id||''}else COIN_DATA.eq[cat]=id||'';saveCoins();return true}

// Full pay when somebody real raced with you, a third against computers only, nothing in practice, First Ride or on one screen
const realRace=()=>G.ps.some(p=>!p.bot&&p.id!==me);
function coinMode(){return RIDE?'none':solo()?KO===1?'cpu':'none':!G||G.real?'net':'cpu'}
function coinAmt(base,mode=coinMode()){if(!base||mode==='none')return 0;return mode==='cpu'?Math.round(base/3):Math.round(base)}
function addCoins(n,why='',record=false){n=Math.max(0,Math.floor(n||0));if(!n)return 0;COIN_DATA.coins=Math.min(1e9,COIN_DATA.coins+n);COIN_DATA.earned=Math.min(1e9,COIN_DATA.earned+n);if(record)COIN_DATA.lastPay.push({why,n});saveCoins();return n}
function spendCoins(n){n=Math.floor(n||0);if(n<0||COIN_DATA.coins<n)return false;COIN_DATA.coins-=n;saveCoins();return true}

// Match and round payouts
function payRoundWin(mode=coinMode()){const n=coinAmt(COIN_RATE.round,mode);if(mode!=='none'){questStep('rounds',1,mode);if(n)addCoins(n,'Round win',true);addXp(mode==='cpu'?Math.round((XP_RATE.round+XP_RATE.roundWin)/3):XP_RATE.round+XP_RATE.roundWin,true)}return n}
function payRoundEnd(won=false,mode=coinMode()){if(mode==='none')return 0;if(won){questStep('round_win',1,mode);return payRoundWin(mode)}questStep('rounds',1,mode);addXp(mode==='cpu'?Math.round(XP_RATE.round/2):XP_RATE.round,true);return 0}
function payMatchEnd({place=0,won=false,award=false,mode=coinMode()}={}){const lines=[],push=(why,base)=>{const n=coinAmt(base,mode);if(n)lines.push([why,addCoins(n,why,true)])};
 if(mode!=='none'){questStep('match_play',1,mode);if(won)questStep('match_win',1,mode);if(place>=1&&place<=3)questStep('podium',1,mode);if(award)questStep('award',1,mode)}
 if(won)push('Match win',COIN_RATE.match);
 if(place>=1&&place<=3)push(['1st','2nd','3rd'][place-1]+' place',COIN_RATE.podium[place-1]);
 if(award)push('Award',COIN_RATE.award);
 const xp=mode==='none'?0:(mode==='cpu'?Math.round((XP_RATE.match+(won?XP_RATE.matchWin:0))/2):XP_RATE.match+(won?XP_RATE.matchWin:0));
 const lv=xp?addXp(xp,true):{lv:levelOf().lv,gained:0,rewards:[]};
 return{total:lines.reduce((s,[,n])=>s+n,0),lines,xp,lv}}
function recordMatchQuests(t,mode=coinMode()){if(!t||mode==='none')return;if(t.ko>0)questStep('ko',Math.floor(t.ko),mode);if(t.hit>0)questStep('hit',Math.floor(t.hit),mode);if(t.perf>0)questStep('perf',Math.floor(t.perf),mode)}

// Second chance tickets: buying, counting and host rule
const ticketsAllowed=()=>!pub&&!!TKT_RULE;
const canUseTicket=()=>ticketsAllowed()&&COIN_DATA.tickets>0&&!ROUND_TKT_USED;
function resetRoundTicket(){ROUND_TKT_USED=false}
function setTicketRule(on){TKT_RULE=!!on;lset(TKT_KEY,TKT_RULE?'1':'0')}
function buyTicket(){if(COIN_DATA.tickets>=TICKET_MAX)return{ok:false,why:'You can hold at most '+TICKET_MAX+' tickets.'};
 if(!spendCoins(COIN_PRICE.ticket))return{ok:false,why:'Need '+COIN_PRICE.ticket+' coins.'};
 COIN_DATA.tickets++;saveCoins();return{ok:true,tickets:COIN_DATA.tickets,coins:COIN_DATA.coins}}
function spendTicket(){if(!canUseTicket())return false;COIN_DATA.tickets--;ROUND_TKT_USED=true;saveCoins();return true}

// ---------- coins go with your account, in a place only you can read ----------
// The computer remembers what it last agreed on with the server. Two places that both earned something are added up, and nothing is counted twice
const coinAt=()=>at2('players/'+ME.id+'/own/coins'),idList=l=>['x',...l].join(',');let coinT=0,coinBusy=false;
const coinDoc=d=>({coins:d.coins,xp:d.xp,tickets:d.tickets,earned:d.earned,...Object.fromEntries(Object.entries(d.owned).map(([k,l])=>[k,idList(l)])),eq:JSON.stringify(d.eq),quest:JSON.stringify(d.quest)}),
 coinRead=d=>{const j=s=>{try{return JSON.parse(s)}catch{return null}};return cleanCoins({...d,owned:Object.fromEntries(Object.keys(SHOP_CAT).map(k=>[k,String(d[k]||'').split(',').slice(1)])),eq:j(d.eq),quest:j(d.quest)})};
// s: what the server holds, m: what is here, w: what both last agreed on
function mergeCoins(s,m,w){const o=cleanCoins(m),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);for(const k of['coins','xp','earned'])o[k]=Math.max(0,s[k]+m[k]-w[k]);o.tickets=num(s.tickets+m.tickets-w.tickets,0,TICKET_MAX);for(const k in o.owned)o.owned[k]=[...new Set([...s.owned[k],...m.owned[k]])];if(same(m.eq,w.eq))o.eq=s.eq;
 if(s.quest.day>m.quest.day)o.quest=s.quest;else if(s.quest.day===m.quest.day)o.quest={day:m.quest.day,list:m.quest.list.map(q=>{const r=s.quest.list.find(r=>r.id===q.id)||q;return{...q,prog:Math.max(q.prog,r.prog),done:q.done||r.done,claimed:q.claimed||r.claimed,net:q.net||r.net,cpu:q.cpu||r.cpu}})};return o}
function sendCoins(ms=3000){if(ME&&accounts()){clearTimeout(coinT);coinT=setTimeout(()=>pushCoins().catch(()=>{}),ms)}}
// look: ask the server first, because the same account may have played somewhere else
async function pushCoins(look){if(!ME)return;if(coinBusy)return sendCoins();coinBusy=true;const id=ME.id,key=COIN_KEY+'-was';try{let w=kept(key,null);if(w?.id!==id)w=null;
  for(let i=0;i<3;i++){
   if(!w||look||i){const r=await docs('/players/'+id+'/own/coins',null,await pass(),'GET').catch(e=>{if(e.message==='NOT_FOUND')return null;throw e});if(ME?.id!==id)return;
    if(r){const s=coinRead(plain(r)),{lastPay,lastLv}=COIN_DATA;COIN_DATA=Object.assign(w?mergeCoins(s,COIN_DATA,cleanCoins(w.d)):s,{lastPay,lastLv});w={id,up:r.updateTime,d:JSON.parse(packCoins(s))};ensureQuests();wearable();lset(COIN_KEY,packCoins());lset(key,JSON.stringify(w));
     const tr=ME.trail|0;if(!TRAIL&&tr&&has(TRAILS[tr])){TRAIL=tr;lset('lt-trail',tr)}updateWalletUI();if($('dShop').open)renderShop()}else w={id,up:null,d:JSON.parse(packCoins(freshCoinData()))}}
   const now=packCoins();if(w.up&&now===JSON.stringify(w.d))return;
   try{const r=await docs(':commit',{writes:[{update:{name:coinAt(),fields:vals(coinDoc(JSON.parse(now)))},updateTransforms:[stamp('at')],currentDocument:w.up?{updateTime:w.up}:{exists:false}}]},await pass());lset(key,JSON.stringify({id,up:r.writeResults[0].updateTime,d:JSON.parse(now)}));return}
   catch(e){if(e.message==='PERMISSION_DENIED'){sendCoins(6e4);return}if(i>1||!/PRECONDITION|EXISTS|ABORTED/.test(e.message))throw e}}}finally{coinBusy=false}}
// ---------- shop arcade page ----------
const SHOP_TABS=[['today','Today'],['quests','Quests'],['tickets','Tickets'],['trail','Trails'],['emote','Emotes'],['ko','Knockouts'],['dance','Dances']];
let shopTab='today',SHOP_PREV=[],shopSay='',shopSayT=0,emSlot=0;
const readyText=q=>q+(q===1?' quest':' quests')+' ready';
function shopCabText(){const q=questsReady();return COIN_DATA.coins.toLocaleString('en')+' coins\nLevel '+levelOf().lv+'\n'+(q?readyText(q):COIN_DATA.tickets+'/'+TICKET_MAX+' tickets')}
function walletText(){const q=questsReady();return COIN_DATA.coins.toLocaleString('en')+' coins · Lv '+levelOf().lv+(q?' · '+readyText(q):'')+' · '+STYLE.toLocaleString('en')+' style'}
function updateWalletUI(){$('wallet').textContent=walletText();if(cabEl[6])cabEl[6].querySelector('em').textContent=shopCabText()}
function setShopMsg(t){shopSay=t||'';shopSayT=3;$('shopMsg').textContent=shopSay}
function shopEl(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e}
function openShop(tab=questsReady()?'quests':'today'){ensureQuests();shopTab=tab;renderShop();if(!$('dShop').open)$('dShop').showModal();updateWalletUI()}
const wornAt=(cat,id)=>cat==='trail'?(TRAILS[TRAIL].id||'')===id:cat==='emote'?COIN_DATA.eq.emote.indexOf(id)===emSlot:COIN_DATA.eq[cat]===id;
// one thing: a moving picture, what it is, and the one button that makes sense right now
function shopCard(cat,it){const own=it.gift?trailOwned(it):!it.id||itemOwned(cat,it.id),on=wornAt(cat,it.id||'')&&(cat!=='trail'||TRAILS[TRAIL]===it),price=COIN_PRICE[cat],wait=own||it.gift||it.lvl?0:daysTo(it.id),card=shopEl('div',undefined,'scard'+(on?' eq':own?' own':'')),cv=shopEl('canvas');cv.width=480;cv.height=shopTab==='trail'?192:300;cv.className=shopTab==='trail'?'':'tall';SHOP_PREV.push({cv,cat,id:cat==='trail'?TRAILS.indexOf(it):it.id});
 const off=on&&cat!=='trail',what=it.gift?'First Ride gift':it.lvl?'Level '+it.lvl+' reward':it.id?it.desc||'Paint behind you at top speed':'The one you start with';
 const btn=shopEl('button',on?off?'Take off':'On':own?cat==='emote'?'Set to '+SLOTS4[emSlot][0]:'Put on':it.gift?'Finish First Ride':it.lvl?'Reach level '+it.lvl:wait?wait===1?'In the shop tomorrow':'In the shop in '+wait+' days':'Buy for '+price,'go'+(on?' main':own?'':' alt'));btn.disabled=on&&!off||!own&&(!!it.gift||!!it.lvl||!!wait||COIN_DATA.coins<price);
 btn.onclick=()=>{if(own){equipItem(cat,on?'':it.id||'',emSlot);sfx('dial');setShopMsg((on?'Took off ':'Put on ')+it.n+'.')}else{const r=buyShopItem(cat,it.id);sfx(r.ok?'best':'error');setShopMsg(r.ok?'Bought '+it.n+'!':r.why)}tellPick();updateWalletUI();renderShop()};
 card.append(cv,shopEl('b',it.n),shopEl('span',what),btn);return card}
function renderShop(){const lv=levelOf(),readyN=questsReady(),at=document.activeElement,key=at?.closest('#dShop')?[at.dataset.tab,[...$('shopBody').querySelectorAll('button')].indexOf(at)]:null;
 $('shopStat').textContent=COIN_DATA.coins.toLocaleString('en')+' coins · Lv '+lv.lv+(innerWidth>700?' ('+lv.cur+'/'+lv.need+' XP)':'');
 $('shopTabs').replaceChildren(...SHOP_TABS.map(([k,n],idx)=>{const b=shopEl('button',n);b.dataset.tab=k;b.setAttribute('role','radio');b.setAttribute('aria-checked',k===shopTab);if(idx===0)b.dataset.first='';if(k==='quests'&&readyN)b.append(shopEl('span',String(readyN),'bdg'));b.onclick=()=>{shopTab=k;sfx('dial');renderShop()};return b}));
 const body=$('shopBody');body.replaceChildren();SHOP_PREV=[];
 if(shopTab==='quests'){const list=shopEl('div',undefined,'qlist');
  COIN_DATA.quest.list.forEach((q,i)=>{const info=questInfo(q.id),rew=questReward(q),row=shopEl('div',undefined,'qrow'+(q.claimed?' done':q.done?' ready':'')),left=shopEl('div'),bar=shopEl('div',undefined,'qbar'),fill=shopEl('i');fill.style.width=Math.round(q.prog/q.goal*100)+'%';bar.append(fill);
   left.append(shopEl('b',info.n),bar,shopEl('div',q.prog+'/'+q.goal+' · '+rew+' coins'+(q.done&&!q.net?' (against computers)':''),'qmeta'));
   const btn=shopEl('button',q.claimed?'Claimed':q.done?'Claim '+rew:'In progress','go'+(q.done&&!q.claimed?' alt':''));btn.disabled=!q.done||q.claimed;
   btn.onclick=()=>{const res=claimQuest(i);if(res.ok){sfx('best');setShopMsg('Claimed '+res.coins+' coins and '+res.xp+' XP!'+(res.lv?.rewards?.length?' Level '+res.lv.lv+'!':''));updateWalletUI();renderShop()}};
   row.append(left,btn);list.append(row)});
  body.append(list,shopEl('p','Three new quests every day. Do one against computers only and it pays a third.','fine'));
 }else if(shopTab==='tickets'){const box=shopEl('div',undefined,'tktbox'),full=COIN_DATA.tickets>=TICKET_MAX;
  box.append(shopEl('b',COIN_DATA.tickets+' / '+TICKET_MAX+' tickets'),shopEl('p','Knocked out? Once a round, a ticket gets you on the ghost train, and it drops you off just behind the others. Not in Quick match, or when the host turns tickets off.'),shopEl('p','In your own matches they are '+(TKT_RULE?'on':'off')+'.','fine'));
  const buy=shopEl('button',full?'You have the most':'Buy a ticket for '+COIN_PRICE.ticket,'go main');buy.disabled=full||COIN_DATA.coins<COIN_PRICE.ticket;
  buy.onclick=()=>{const res=buyTicket();sfx(res.ok?'best':'error');setShopMsg(res.ok?'Bought a ticket. You have '+res.tickets+'.':res.why);updateWalletUI();renderShop()};box.append(buy);body.append(box);
 }else{const cat=shopTab,grid=shopEl('div',undefined,'sgrid');
  if(cat==='emote'){const row=shopEl('div',undefined,'slots4');row.setAttribute('role','radiogroup');row.setAttribute('aria-label','Place for the emote');SLOTS4.forEach(([n],i)=>{const b=shopEl('button',undefined,'slot4'),e=EMOTE_SHOP.findIndex(e=>e.id===COIN_DATA.eq.emote[i])+1,c=shopEl('canvas');c.width=c.height=120;if(e)c.getContext('2d').drawImage(emoIcon(pick,e),0,0);b.setAttribute('role','radio');b.setAttribute('aria-checked',i===emSlot);b.append(c,shopEl('b',n),shopEl('span',e?EMOTE_SHOP[e-1].n:'Empty'));b.onclick=()=>{emSlot=i;sfx('dial');renderShop()};row.append(b)});
   const k=touchUI()?'the Emote button':keyName('emote',DEV==='pad'?'pad':'kb');body.append(row,shopEl('p','Tap '+k+' in a race for the first one. Hold it and '+(touchUI()?'slide your thumb':'press a direction')+' for the others.','fine'))}
  if(cat==='today'){for(const{cat:c,id}of todays())grid.append(shopCard(c,c==='trail'?TRAILS.find(t=>t.id===id):SHOP_CAT[c].find(e=>e.id===id)));body.append(grid,shopEl('p','Six things every day. Everything comes back within ten days.','fine'))}
  else{for(const it of cat==='trail'?TRAILS:SHOP_CAT[cat])grid.append(shopCard(cat,it));body.append(grid)}
 }
 // the page is made anew after every press, so a keyboard or a controller finds its place again
 if(key)(key[0]?$('shopTabs').querySelector('[data-tab='+key[0]+']'):body.querySelectorAll('button')[Math.max(0,key[1])]||$('shopTabs').querySelector('[data-tab='+shopTab+']'))?.focus({preventScroll:true});
 $('shopMsg').textContent=shopSay}
// your own racer shows it off
function drawShopPreview(o,t,dt){const c=o.cv.getContext('2d'),h=o.cv.height/2;c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,240,h);
 if(o.cat==='trail'){const i=o.id,q=[];c.translate(0,h/2-48);for(let j=0;j<24;j++)q.push([210-j*8,48+Math.sin(j*.35+t*3)*10,t-j*.02]);if(i)return paint(c,q,i,CH[pick].tag,t,14);const f=c.createLinearGradient(210,0,26,0);f.addColorStop(0,CH[pick].tag);f.addColorStop(1,CH[pick].tag+'00');c.fillStyle=f;c.beginPath();c.moveTo(210,36);c.lineTo(26,48);c.lineTo(210,60);c.fill();return}
 if(o.cat==='ko'){const i=KO_SHOP.findIndex(e=>e.id===o.id),u=(t%2.2)/1.15,f=o.f||={p:Array.from({length:22},(_,i)=>blot(i,i*2.4,i*.37%1,i*.61%1,i*.83%1)),dir:1,col:CH[pick].tag};c.save();c.translate(120,h*.5);c.scale(.21,.21);if(u<1)KOFX[i](c,u,f,t);c.restore();return}
 // moving pictures cost time, so the ones further down the page wait until you get there
 const r=o.cv.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const p=o.p||=demo(pick),em=o.cat==='emote';if(em){if(!p.em&&(o.w=(o.w??0)-dt)<=0){p.em=EMOTE_SHOP.findIndex(e=>e.id===o.id)+1;p.emT=0;o.w=.7}}else p.dance=DANCE_SHOP.findIndex(e=>e.id===o.id)+1;
 animate(p,dt,t,!em);c.translate(120,h-10);c.scale(.9,.9);c.fillStyle='#0008';c.beginPath();c.ellipse(0,2,34,6,0,0,7);c.fill();flairBack(c,p,t);HC='#f3f1ec';drawRacer(c,p,t,5);HC='#fff';flairFront(c,p,t)}
function shopFrame(dt,t){if(shopSayT>0&&(shopSayT-=dt)<=0)setShopMsg('');for(const o of SHOP_PREV)drawShopPreview(o,t,dt)}
$('shop').onclick=()=>openShop();
loadCoins();
