// ---------- for streamers: Twitch chat votes for the next track ----------
// Chat is only read, as a guest without an account, and only while this is switched on. Nothing about you or your room is sent there.
// TWV: one vote for each viewer, the last thing they typed
let TWS=null,TWT=0,TWWAIT=0;const TWV=new Map(),twChan=()=>lget('lt-tw','');
const twSay=s=>{$('twSay').textContent=s};
function chatJoin(){clearTimeout(TWT);const o=TWS;TWS=null;o?.close();$('twRow').hidden=!SET.tw;chatShow();const ch=twChan();if(!SET.tw||!ch)return twSay('');twSay('Connecting...');
 const w=TWS=new WebSocket('wss://irc-ws.chat.twitch.tv:443');let ok=false;const quietly=setTimeout(()=>{if(TWS===w&&!ok)twSay('No channel called '+ch+' answered.')},9000);
 w.onopen=()=>{w.send('NICK justinfan'+(10000+Math.random()*80000|0));w.send('JOIN #'+ch)};
 w.onmessage=e=>{if(TWS!==w)return;for(const l of String(e.data).slice(0,2e4).split('\r\n')){if(l.startsWith('PING'))w.send('PONG :tmi.twitch.tv');else if(/^:\S+ JOIN #/.test(l)){ok=true;TWWAIT=0;twSay('Reading the chat of '+ch+'.');chatShow()}else{const m=/^:(\w{1,30})!\S+ PRIVMSG #\w+ :\s*!?(?:vote\s*)?(\d)\s*$/i.exec(l);if(m)chatVote(m[1],+m[2])}}};
 w.onclose=()=>{clearTimeout(quietly);if(TWS!==w)return;twSay('Lost the connection. Trying again.');TWWAIT=Math.min(60,(TWWAIT||2)*2);TWT=setTimeout(chatJoin,TWWAIT*1000)}}
// what chat can choose from: the two tracks of a Quick match, or the tracks that are in
const chatList=()=>pub?VOTE&&!WHEEL?VOTE.m:[]:role==='client'||alone()?[]:mapsIn(),chatOpen=()=>!!SET.tw&&!!twChan()&&!racing()&&(!$('room').hidden||!!PARK)&&chatList().length>1;
function chatVote(who,n){if(!chatOpen()||n<1||n>chatList().length||TWV.size>=2e4&&!TWV.has(who))return;TWV.set(who,n-1);
 // in a Quick match chat only decides what you vote for
 if(pub&&VOTE.v[me]!==chatTop())voteFor(chatTop());chatShow()}
const chatCount=()=>{const n=chatList().map(()=>0);for(const v of TWV.values())if(v<n.length)n[v]++;return n},chatTop=()=>{const n=chatCount();return n.indexOf(Math.max(...n))};
function chatNew(){TWV.clear();chatShow()}
// the race is about to start: the track with the most votes it is. The first one wins a tie
function chatPicks(){if(!pub&&chatList().length>1&&SET.tw&&TWV.size){const i=chatList()[chatTop()];if(i!==MAPI)pickMap(i)}TWV.clear()}
function chatShow(){const on=chatOpen()&&TWS,l=on?chatList():[],n=on?chatCount():[],top=Math.max(...n,1);for(const p of document.querySelectorAll('.chatvote')){p.hidden=!on;if(!on)continue;p.replaceChildren('Chat, type a number: ',...l.flatMap((m,i)=>{const b=document.createElement('b');b.textContent=(i+1)+' '+MAPS[m].name+' ('+n[i]+')';if(n[i]===top)b.className='up';return i?['  ',b]:[b]}))}}
$('twName').value=twChan();$('twName').onchange=()=>{const v=$('twName').value.trim().replace(/^.*\//,'').replace(/^[@#]/,'').toLowerCase();if(v&&!/^\w{2,25}$/.test(v))return twSay('That is not a channel name.');$('twName').value=v;lset('lt-tw',v);TWV.clear();chatJoin()};
chatJoin();
