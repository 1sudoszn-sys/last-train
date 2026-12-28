// The rules for friends, chat and Quick match, against Google's local copy. Run from server/: npx firebase-tools@14 emulators:exec --project demo-lasttrain --only auth,firestore,database 'node ../tests/boxrules.js'
const A='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:',B='http://127.0.0.1:9000/',NS='demo-lasttrain-default-rtdb';
let bad=0;const T=(n,ok,x='')=>{console.log(ok?'PASS':'FAIL',n,ok?'':JSON.stringify(x));if(!ok)bad++},wait=s=>new Promise(r=>setTimeout(r,s*1e3)),AT={'.sv':'timestamp'};
const user=async e=>{const j=await fetch(A+'signUp?key=x',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:e,password:'password1',returnSecureToken:true})}).then(r=>r.json());return{id:j.localId,t:j.idToken}};
const db=async(as,m,p,b)=>{const r=await fetch(B+p+'.json?ns='+NS+(as?'&auth='+as.t:''),{method:m,body:b===undefined?undefined:JSON.stringify(b)});return{ok:r.ok,j:await r.json().catch(()=>null)}};
const up=(as,o)=>db(as,'PATCH','',o),ok=async p=>(await p).ok,no=async p=>!(await p).ok;
(async()=>{const[a,b,c]=await Promise.all(['a@x.co','b@x.co','c@x.co'].map(user));let n=0;const rate=u=>({['rate/'+u.id]:AT}),
 ask=(f,t,v=1)=>up(f,{['u/'+t.id+'/ask/'+f.id]:v,...rate(f)}),yes=(me,o)=>up(me,{['u/'+me.id+'/pals/'+o.id]:true,['u/'+o.id+'/pals/'+me.id]:true,['u/'+me.id+'/ask/'+o.id]:null}),
 here=(f,t,x={})=>up(f,{['u/'+t.id+'/on/'+f.id]:{at:AT,s:1,...x}}),msg=(f,t,x={t:'hey'},r=f)=>up(f,{['u/'+t.id+'/box/k'+n++]:{f:f.id,at:AT,...x},...rate(r)});
 T('Nobody gets in without an account',await no(db(null,'GET','u/'+a.id))&&await no(db(null,'PATCH','',{['u/'+a.id+'/ask/x']:1})));
 T('Nobody can make themselves your friend',await no(yes(b,a))&&await no(up(b,{['u/'+a.id+'/pals/'+b.id]:true})));
 T('A request arrives, and only its owner can read it',await ok(ask(b,a))&&(await db(a,'GET','u/'+a.id)).j?.ask?.[b.id]===1&&await no(db(b,'GET','u/'+a.id))&&await no(db(b,'GET','u')));
 T('You can not ask in somebody else\'s name, or say yes to your own request',await no(up(c,{['u/'+a.id+'/ask/'+b.id]:1,...rate(c)}))&&await no(yes(b,a)));
 T('No messages before they said yes',await no(msg(b,a)));
 T('Saying yes makes both of them friends',await ok(yes(a,b))&&(await db(b,'GET','u/'+b.id)).j.pals[a.id]===true&&(await db(a,'GET','u/'+a.id)).j.ask===undefined);
 await wait(.6);T('Friends can only write to each other while both are here',await no(msg(a,b)));
 T('A friend can say they are here, a stranger can not',await ok(here(b,a,{c:'ABCDE',m:1,v:2}))&&await ok(here(a,b))&&await no(here(c,a))&&await no(here(b,a,{c:'<b>'}))&&await no(here(b,a,{s:9}))&&await no(here(b,a,{note:'x'})));
 await wait(.6);T('Now a message arrives',await ok(msg(a,b)),await msg(a,b));T('but not two at once',await no(msg(a,b)));
 await wait(.6);T('nor one that is too long, or in somebody else\'s name',await no(msg(a,b,{t:'x'.repeat(161)}))&&await no(msg(a,b,{t:''}))&&await no(msg(a,b,{t:'hi',f:c.id}))&&await no(up(a,{['u/'+b.id+'/box/zz']:{f:a.id,at:AT,t:'hi'}})));
 T('An invite needs a real room code',await no(msg(a,b,{c:'nope'}))&&await no(msg(a,b,{c:'ABCDE',t:'and text'}))&&await ok(msg(a,b,{c:'ABCDE',m:0,v:1})));
 T('Only you can empty your box',await no(db(a,'DELETE','u/'+b.id+'/box'))&&await ok(up(b,{['u/'+b.id+'/box/k1']:null})));
 await wait(.6);T('Chat and invites can be switched off, each on its own',await ok(db(b,'PUT','u/'+b.id+'/set',{ask:1,inv:0,msg:1}))&&await no(msg(a,b))&&await ok(msg(a,b,{c:'ABCDE',m:0,v:1})));
 await wait(.6);T('Requests too',await no(ask(c,b))&&await no(db(c,'PUT','u/'+b.id+'/set',{ask:0})));
 T('Whoever you block can not ask again',await ok(up(a,{['u/'+a.id+'/no/'+c.id]:true}))&&await no(ask(c,a)));
 T('Either side can end it, for both',await ok(up(b,{['u/'+a.id+'/pals/'+b.id]:null,['u/'+b.id+'/pals/'+a.id]:null,['u/'+a.id+'/on/'+b.id]:null,['u/'+b.id+'/on/'+a.id]:null}))&&!(await db(a,'GET','u/'+a.id)).j.pals);
 await wait(.6);T('and after that no more messages',await no(msg(a,b,{c:'ABCDE'})));
 const room=(as,x={},m=1,k='QWERT',h=as)=>db(as,'PUT','line/'+m+'/'+k,{h:h.id,n:1,at:AT,...x});
 T('A room can stand in the line, and everybody with an account sees it',await ok(room(a))&&(await db(b,'GET','line/1')).j.QWERT.n===1&&await no(db(null,'GET','line/1')));
 T('but nobody can change or remove it, or make up a kind of match',await no(room(b))&&await no(db(b,'DELETE','line/1/QWERT'))&&await no(room(b,{},7))&&await no(room(b,{n:9},1,'ZZZZZ'))&&await no(room(b,{},1,'ZZZZZ',a)));
 T('Its owner can',await ok(room(a,{n:2}))&&await ok(db(a,'DELETE','line/1/QWERT')));
 const rep=(by,who,x={})=>db(by,'PUT','report/'+who.id+'/'+by.id,{at:AT,why:1,said:'something',...x});
 T('A report goes in once, and no player can read it',await ok(rep(a,c))&&await no(rep(a,c))&&await no(rep(a,b,{said:'x'.repeat(700)}))&&await no(db(c,'GET','report/'+c.id))&&await no(db(a,'GET','report')));
 T('Your box can be wiped',await ok(db(a,'DELETE','u/'+a.id))&&(await db(a,'GET','u/'+a.id)).j===null&&await no(db(a,'DELETE','u/'+b.id)));
 console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)});
