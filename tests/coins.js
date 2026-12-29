// Coins, levels, quests, catalog, tickets and saving checks
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',n,JSON.stringify(x))};
const c=await b.newContext({viewport:{width:1280,height:720}}),p=await c.newPage();
p.on('pageerror',e=>{bad++;console.log('PAGEERR',e.message)});
await p.goto(require('./track').URL);await p.waitForFunction(()=>READY);
const r=await p.evaluate(()=>{
 resetCoins();saveCoins(false);
 const a={net:coinAmt(20,'net'),cpu:coinAmt(20,'cpu'),none:coinAmt(20,'none'),podium:[coinAmt(40,'net'),coinAmt(25,'net'),coinAmt(15,'net')],cpuPodium:[coinAmt(40,'cpu'),coinAmt(25,'cpu'),coinAmt(15,'cpu')]};
 const rw=payRoundWin('net'),rc=payRoundWin('cpu'),rn=payRoundWin('none');
 const me2=payMatchEnd({place:1,won:true,award:true,mode:'net'});
 const cp=payMatchEnd({place:2,won:false,award:true,mode:'cpu'});
 const before=COIN_DATA.coins;
 const bought=[];for(let i=0;i<6;i++)bought.push(buyTicket().ok);
 const spendFail=spendCoins(999999);
 const ticketsBefore=COIN_DATA.tickets;
 resetRoundTicket();
 const used1=spendTicket(),used2=spendTicket();
 resetRoundTicket();
 pub=true;const quickBlock=canUseTicket()||spendTicket();pub=false;
 const tAfter=COIN_DATA.tickets;
 // bad local storage cannot crash or inject negative coins
 lset(COIN_KEY,JSON.stringify({coins:-50,tickets:99,xp:'bad'}));loadCoins();
 const clamped={coins:COIN_DATA.coins,tickets:COIN_DATA.tickets,xp:COIN_DATA.xp};
 // persistence across save/load
 resetCoins();addCoins(500,'test');const ok5=[0,1,2,3,4,5].map(()=>buyTicket().ok);const snap=COIN_DATA.coins;COIN_DATA.coins=0;loadCoins();
 return{a,rw,rc,rn,me2,cp,before,bought,spendFail,ticketsBefore,used1,used2,quickBlock,tAfter,clamped,ok5,persisted:COIN_DATA.coins===snap&&COIN_DATA.tickets===5};
});
ok('Coin rates match spec (full online, 1/3 CPU, 0 none)',r.a.net===20&&r.a.cpu===7&&r.a.none===0&&r.a.podium.join()==='40,25,15'&&r.a.cpuPodium.join()==='13,8,5',r.a);
ok('Round win pays 10 online, 3 CPU, 0 none',r.rw===10&&r.rc===3&&r.rn===0,[r.rw,r.rc,r.rn]);
ok('Match end pays win + podium + award',r.me2.total===70&&r.cp.total===11,[r.me2,r.cp]);
ok('Spending more than balance fails',r.spendFail===false);
ok('Tickets buy up to max 5 at 40 coins each',r.bought.join()==='true,true,false,false,false,false'&&r.ticketsBefore===2&&r.ok5.join()==='true,true,true,true,true,false',[r.bought,r.ok5]);
ok('Ticket spends once per round and is blocked in Quick match',r.used1===true&&r.used2===false&&r.quickBlock===false&&r.tAfter===1,[r.used1,r.used2,r.quickBlock,r.tAfter]);
ok('Corrupt saved data is clamped cleanly',r.clamped.coins===0&&r.clamped.tickets===5&&r.clamped.xp===0,r.clamped);
ok('Coins and tickets persist on device',r.persisted,r.persisted);
await p.reload();await p.waitForFunction(()=>READY);
ok('Reload keeps saved coins and tickets',await p.evaluate(()=>COIN_DATA.coins===300&&COIN_DATA.tickets===5),await p.evaluate(()=>[COIN_DATA.coins,COIN_DATA.tickets]));
// Step 2: levels, XP rewards, daily quests and catalog purchases
const r2=await p.evaluate(()=>{
 // the next day it is in the shop
 const on=id=>{for(let i=0;i<20;i++){const d=new Date(Date.UTC(2026,11,28+i)).toISOString().slice(0,10);if(todays(d).some(e=>e.id===id))return d}};
 resetCoins();
 const l1=levelOf();
 // Lv1->5 takes 100+140+180+220 = 640 XP
 const up5=addXp(640);
 const lv5=levelOf();
 const neonUnlocked=itemOwned('trail','tr_neon')&&trailOwned(TRAILS[10]);
 const up10=addXp(260+300+340+380+420); // 1700 more -> Lv10
 const crownUnlocked=itemOwned('emote','em_crown');
 const lvCoins=COIN_DATA.coins; // Lv2,3,4,6,7,8,9 (7*25) + Lv5,10 (2*50) = 275
 // Catalog sizes and prices
 const counts={trails:TRAIL_SHOP.filter(t=>t.price).length,emotes:EMOTE_SHOP.filter(e=>e.price).length,kos:KO_SHOP.length,dances:DANCE_SHOP.length};
 addCoins(2500,'shop');
 const bTrail=buyShopItem('trail','tr_drip',on('tr_drip'));
 const bTrailDup=buyShopItem('trail','tr_drip',on('tr_drip'));
 const bEmote=buyShopItem('emote','em_bop',on('em_bop'));
 const bKo=buyShopItem('ko','ko_hole',on('ko_hole'));
 const bDance=buyShopItem('dance','dn_flare',on('dn_flare'));
 const bLvlOnly=buyShopItem('trail','tr_neon');
 const eqOk=equipItem('trail','tr_drip')&&equipItem('ko','ko_hole')&&equipItem('dance','dn_flare')&&equipItem('emote','em_bop');
 // Daily quests: deterministic per day, rotates next day, manual claim, CPU = 1/3
 resetCoins();ensureQuests();const today=COIN_DATA.quest.day;
 ensureQuests(today);
 const qDay1=COIN_DATA.quest.list.map(q=>q.id);
 ensureQuests(today);
 const qSame=COIN_DATA.quest.list.map(q=>q.id).join()===qDay1.join();
 const q0=COIN_DATA.quest.list[0],q1=COIN_DATA.quest.list[1];
 questStep(q0.id,q0.goal,'cpu');
 const c0=claimQuest(0); // CPU only -> 17
 questStep(q1.id,q1.goal,'net');
 const c1=claimQuest(1); // online -> 50
 const c1Dup=claimQuest(1);
 ensureQuests('2001-01-01');
 const qDay2=COIN_DATA.quest.list.map(q=>q.id);
 return{l1:l1.lv,lv5:lv5.lv,up5:up5.rewards.length,neonUnlocked,lv10:up10.lv,crownUnlocked,lvCoins,counts,bTrail:bTrail.ok,bTrailDup:bTrailDup.ok,bEmote:bEmote.ok,bKo:bKo.ok,bDance:bDance.ok,bLvlOnly:bLvlOnly.ok,eqOk,qSame,c0,c1,c1Dup:c1Dup.ok,rotated:qDay2.length===3&&COIN_DATA.quest.list.every(q=>!q.done&&!q.claimed)};
});
ok('Level curve reaches Lv5 and unlocks Neon line + coins',r2.l1===1&&r2.lv5===5&&r2.up5===4&&r2.neonUnlocked,r2);
ok('Lv10 unlocks Crown tip and total level coins equal 275',r2.lv10===10&&r2.crownUnlocked&&r2.lvCoins===275,[r2.lv10,r2.crownUnlocked,r2.lvCoins]);
ok('Catalog has 8 trails, 8 emotes, 4 KO effects, 6 win dances',r2.counts.trails===8&&r2.counts.emotes===8&&r2.counts.kos===4&&r2.counts.dances===6,r2.counts);
ok('Buying and equipping works, duplicates and level exclusives rejected',r2.bTrail&&!r2.bTrailDup&&r2.bEmote&&r2.bKo&&r2.bDance&&!r2.bLvlOnly&&r2.eqOk,r2);
ok('Daily quests rotate by date, claim manually, pay 50 net / 17 CPU',r2.qSame&&r2.c0.ok&&r2.c0.coins===17&&r2.c1.ok&&r2.c1.coins===50&&!r2.c1Dup&&r2.rotated,[r2.c0,r2.c1,r2.c1Dup,r2.rotated]);
// Step 3: same-screen pays 0, CPU match pays 1/3, ticket toggle hides in Quick match
const r3=await p.evaluate(()=>{
 resetCoins();
 $('party').click();const partyMode=coinMode();
 goHome();$('versus').click();const cpuMode=coinMode();
 pub=true;options();const quickHidden=$('tktRule').hidden&&!ticketsAllowed();
 pub=false;setTicketRule(false);options();const offTxt=$('tktRule').textContent;setTicketRule(true);options();const onTxt=$('tktRule').textContent;
 launch();G.time=1;G.ps[0].score=3;tal(G.ps[0]).ko=2;finish('Done');
 const afterCpu={coins:COIN_DATA.coins,xp:COIN_DATA.xp,tkt:ticketsAllowed()};
 goHome();
 return{partyMode,cpuMode,quickHidden,offTxt,onTxt,afterCpu};
});
// the shop: six a day, everything within five days, four places for emotes, and nothing worn that isn't yours
const r5=await p.evaluate(()=>{
 const D=i=>new Date(Date.UTC(2026,11,28+i)).toISOString().slice(0,10),days=[...Array(60)].map((_,i)=>todays(D(i)).map(e=>e.id)),k=Math.ceil(FORSALE.length/SIX),n0=dayNo(D(0))%k;
 const six=days.every(l=>l.length===6&&new Set(l).size===6),same=todays(D(3)).map(e=>e.id).join()===days[3].join();
 let all=true;for(let s=(k-n0)%k;s+k<=60;s+=k)if(new Set(days.slice(s,s+k).flat()).size!==FORSALE.length)all=false;
 let gap=0;for(const e of FORSALE){let l=0;days.forEach((d,i)=>{if(d.includes(e.id)){gap=Math.max(gap,i-l);l=i}})}
 resetCoins();addCoins(9000,'t');const no=FORSALE.find(e=>daysTo(e.id,D(0))),notToday=buyShopItem(no.cat,no.id,D(0));
 // emotes: the free one is there from the start, a bought one goes into the next empty place, the same one never sits twice
 const start=COIN_DATA.eq.emote.join();COIN_DATA.owned.emote=['em_bop','em_flex'];equipItem('emote','em_bop',1);equipItem('emote','em_flex',3);equipItem('emote','em_bop',0);const four=COIN_DATA.eq.emote.join(),stolen=equipItem('emote','em_laugh',2);equipItem('emote','',3);const off=COIN_DATA.eq.emote.join();
 COIN_DATA.owned.dance=['dn_bow'];equipItem('dance','dn_bow');const fl=myFlair();COIN_DATA.eq.ko='ko_hole';saveCoins(false);loadCoins();const ko=COIN_DATA.eq.ko;
 lset(COIN_KEY,JSON.stringify({coins:5,eq:{emote:'em_nod',ko:'',dance:''}}));loadCoins();const old=COIN_DATA.eq.emote;
 return{six,same,all,gap,notToday:notToday.ok,start,four,stolen,off,fl,ko,old:Array.isArray(old)&&old.length===4}});
ok('Six different things a day, the same for everybody, and all of them within five days',r5.six&&r5.same&&r5.all&&r5.gap<=9,r5);
ok('Only what is in the shop today can be bought',r5.notToday===false);
ok('Four places for emotes, one emote never in two places',r5.start==='em_nod,,,'&&r5.four==='em_bop,em_nod,,em_flex'&&!r5.stolen&&r5.off==='em_bop,em_nod,,',r5);
ok('What you wear goes along into a race, and only what is yours',r5.fl.join()==='2,1,0,0,0,6'&&r5.ko===''&&r5.old,r5);
// two places that both earned something: added up, nothing twice
const r6=await p.evaluate(()=>{resetCoins();const w=cleanCoins(JSON.parse(packCoins())),s=cleanCoins(JSON.parse(packCoins())),m=cleanCoins(JSON.parse(packCoins()));
 for(const q of[w,s,m])q.coins=q.earned=1000;s.coins=700;s.owned.emote=['em_bop'];s.tickets=0;m.coins=600;m.owned.trail=['tr_drip'];m.coins+=50;m.earned+=50;m.xp=80;m.tickets=1;const o=mergeCoins(s,m,w),back=coinRead(JSON.parse(JSON.stringify(coinDoc(o))));
 return{o,back:packCoins(back)===packCoins(cleanCoins(o)),again:packCoins(mergeCoins(o,o,o))===packCoins(cleanCoins(o))}});
ok('Playing in two places adds up',r6.o.coins===350&&r6.o.earned===1050&&r6.o.xp===80&&r6.o.tickets===1&&r6.o.owned.emote.join()==='em_bop'&&r6.o.owned.trail.join()==='tr_drip'&&r6.back&&r6.again,r6);
ok('Same-screen pays 0 coins and CPU mode pays 1/3',r3.partyMode==='none'&&r3.cpuMode==='cpu'&&r3.afterCpu.coins>0&&r3.afterCpu.xp>0,r3);
ok('A room full of computers pays a third, one real person makes it full pay',await p.evaluate(()=>{const o=role;role='host';G={ps:[{id:me},{id:'b',bot:true}]};G.real=realRace();const a=coinMode();G.ps.push({id:'x'});G.real=realRace();const b=coinMode();G=null;role=o;return a==='cpu'&&b==='net'}));
ok('Host ticket toggle switches On/Off and hides in Quick match',r3.quickHidden&&/Off/.test(r3.offTxt)&&/On/.test(r3.onTxt),r3);
// Step 4: Shop UI opens, tabs render, buying works, and fits a 390x844 phone
const r4=await p.evaluate(()=>{
 resetCoins();addCoins(2000,'ui');openShop('quests');
 const tabs=[...$('shopTabs').children].map(b=>b.textContent.trim());
 const qRows=$('shopBody').querySelectorAll('.qrow').length;
 openShop('tickets');$('shopBody').querySelector('button').click();
 const tkt=COIN_DATA.tickets;
 openShop('trail');const trailCards=$('shopBody').querySelectorAll('.scard').length;
 openShop('ko');const koCards=$('shopBody').querySelectorAll('.scard').length;
 openShop('emote');const emCards=$('shopBody').querySelectorAll('.scard').length;
 openShop('dance');const dnCards=$('shopBody').querySelectorAll('.scard').length;
 openShop('today');const today=$('shopBody').querySelectorAll('.scard').length;const cpu=/\bCPU\b/.test($('dShop').textContent+$('stage')?.textContent+$('room').textContent);
 return{today,cpu,tabs,qRows,tkt,trailCards,koCards,emCards,dnCards,open:$('dShop').open};
});
ok('Shop opens with all tabs and renders catalog cards',r4.open&&r4.tabs.length===7&&r4.qRows===3&&r4.tkt===1&&r4.trailCards===13&&r4.koCards===4&&r4.emCards===12&&r4.today===6&&!r4.cpu&&r4.dnCards===6,r4);
await p.setViewportSize({width:390,height:844});
const phoneFit=await p.evaluate(()=>{openShop('trail');return document.documentElement.scrollWidth<=390&&$('shopBody').scrollWidth<=$('shopBody').clientWidth+2});
ok('Shop fits 390x844 phone without horizontal overflow',phoneFit,phoneFit);
await p.evaluate(()=>$('dShop').close());
await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)});
