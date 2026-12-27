// ---------- the second fifteen racers ----------
// fr: locs hanging in front [x, y, length, lean]. up: locs standing up [x, y, angle, length]. len: length of the sides and back.
const DK='#2a2529',DR='#1d191f',FRINGE=[[-12,-19,34,.18],[-7,-24,20,.2],[-2,-26,15,.1],[4,-27,17,.02],[10,-26,15,-.05],[16,-23,22,-.12],[21,-18,34,-.06]];
CH.push(
 {n:'Kankan',skin:'#83543a',hair:'dred',hc:DK,root:DR,len:40,fr:[[-11,-21,38,.14],[-6,-26,28,.22],[5,-27,31,.02],[16,-24,24,-.16],[20,-19,34,-.06]],top:'#2b2732',sl:'#2b2732',leg:'#5a6275',cut:'baggy',shoe:'sneak',sc:'#f4efe4',sole:'#2b2732',tag:'#8fa8d6',gear:'hoodie',str:'#fff',art:'zig',chain:'#e3e7ee',goat:DR,lid:.42,idle:'lean',bio:'Dallas, Texas. Rapper and producer; albums RR (2021) and #F.E.B (2025).'},
 {n:'Slump6s',skin:'#93613f',hair:'dred',hc:DK,root:DR,len:27,up:[[-8,-26,-1.05,24],[-2,-30,-.42,27],[6,-30,.35,30],[13,-26,.95,27]],fr:[[-10,-22,18,.25],[0,-26,8,.2],[10,-26,8,-.1],[19,-20,24,-.08]],top:'#6a2fb0',sl:'#6a2fb0',tee:'#241f2a',lap:'#2fb3d8',leg:'#2f2c37',cut:'baggy',shoe:'sneak',sc:'#6a2fb0',sole:'#ff8a1f',tag:'#ff9a2e',gear:'open',art:'fire',chain:1,shades:1,frame:'#fff',mouth:'smirk',idle:'bounce',bio:'Rochester, New York. Albums Genesis (2022) and Mayhem (2026).'},
 {n:'Tana',skin:'#7f4f37',hair:'dred',hc:DK,root:DR,len:52,fr:[[-10,-22,50,.12],[-5,-26,16,.55],[15,-26,12,-.7],[20,-20,46,-.05]],top:'#d3242e',sl:'#d3242e',strp:'#fff',tee:'#f3f1ec',leg:'#d3242e',cut:'flare',shoe:'sneak',sc:'#ffffff',sole:'#d3242e',tag:'#ff5564',gear:'open',art:'bolt',chain:1,shades:1,mouth:'smirk',idle:'jerk',bio:'Columbus, Georgia. Once known as BabySantana; debut album Gaultier.'},
 {n:'Izaya Tiji',skin:'#99653f',hair:'',hc:DK,hat:'eye',top:'#ece3d0',sl:'#ece3d0',leg:'#8b7f6b',cut:'baggy',shoe:'boot',sc:'#d8c9a8',sole:'#5d5240',tag:'#e9d9a6',gear:'tee',art:'eye',chain:'#e3e7ee',goat:DR,tash:1,lid:.4,mouth:'smirk',idle:'bang',bio:'Rapper and producer. An early name in plugg and pluggnb.'},
 {n:'Glokk40Spaz',skin:'#86553a',hair:'dred',tall:1,hc:DK,root:DR,len:0,up:[[-12,-34,-.75,13],[-7,-37,-.45,15],[-1,-39,-.18,16],[5,-40,.05,16],[11,-39,.28,16],[16,-37,.5,15],[20,-33,.8,13]],fr:[[-6,-25,7,.3],[1,-26,6,.1],[8,-26,6,0],[14,-25,6,-.2]],top:'#241f2a',sl:'#241f2a',short:1,bare:1,ink:1,leg:'#3d4a3a',cut:'baggy',shoe:'boot',sc:'#b98a4e',sole:'#5d4526',tag:'#e07b3c',gear:'tank',chain:'#e3e7ee',chain2:1,mean:1,mouth:'grin',lid:.15,idle:'bang',bio:'Decatur, Georgia. Raps over dark plugg.'},
 {n:'Yhapojj',skin:'#5b3826',hair:'dred',hc:'#e5b96a',root:'#8a5a2c',len:26,up:[[-8,-26,-1.05,24],[-2,-30,-.4,27],[5,-31,.25,30],[12,-27,.95,26]],fr:FRINGE.map(([x,y,l,b])=>[x,y,l*.82,b]),top:'#f07a1c',sl:'#f07a1c',tee:'#241f2a',lap:'#b85510',leg:'#2f2c37',cut:'baggy',shoe:'sneak',sc:'#f07a1c',sole:'#fff',tag:'#ffb02e',gear:'puffer',art:'medal',goat:DR,wild:1,mouth:'laugh',idle:'bounce',bio:'Huntsville, Alabama. Melodic and fast-moving; album No Ceilings.'},
 {n:'Okaymar',skin:'#d3a07a',hair:'crown',hc:'#a35f35',len:0,top:'#241f2a',sl:'#241f2a',short:1,ink:1,leg:'#4a4f63',cut:'baggy',shoe:'sneak',sc:'#241f2a',sole:'#f3f1ec',tag:'#ff5fa2',gear:'tee',art:'marks',chain:'#e3e7ee',goat:'#7a4526',mouth:'frown',lid:.42,idle:'lean',bio:'Bloomington, Minnesota. Runs with Tdf, Smokingskul and 1oneam.'},
 {n:'1oneam',skin:'#7a4a31',hair:'dred',hc:'#b8842f',root:'#6b4520',len:42,fr:[[-10,-22,40,.14],[-4,-27,24,.4],[15,-26,22,-.4],[20,-20,40,-.05]],top:'#2b2732',sl:'#2b2732',leg:'#241f2a',cut:'flare',shoe:'boot',sc:'#17151b',sole:'#b8842f',tag:'#d9a441',gear:'tee',art:'stars',chain:'#e3e7ee',chain2:1,glass:1,goat:DR,mouth:'frown',lid:.44,idle:'jerk',bio:'Toured with OsamaSon and features on Flex Musix (2023).'},
 {n:'Bleood',skin:'#553526',hair:'dred',hc:'#6f49e0',root:'#221d2b',len:32,fr:FRINGE,top:'#262230',sl:'#262230',leg:'#3b2f63',cut:'slim',shoe:'boot',sc:'#17151b',sole:'#6f49e0',tag:'#8b6bff',gear:'hoodie',str:'#6f49e0',snake:1,mouth:'lips',lid:.4,idle:'bang',bio:'Rage, trap and stranger things; projects Pain and Protagonist.'},
 {n:'Nine Vicious',skin:'#5a3827',hair:'dred',hc:'#e2532a',root:'#8f2416',len:42,fr:[[-11,-21,42,.14],[-6,-25,28,.25],[0,-27,15,.5],[15,-26,18,-.3],[20,-20,40,-.05]],top:'#35313b',sl:'#35313b',leg:'#4b1f1c',cut:'slim',shoe:'boot',sc:'#2a2730',sole:'#e2532a',tag:'#ff6b3a',gear:'fur',chain:'#e3e7ee',mouth:'grin',lid:.4,idle:'jerk',bio:'Atlanta area. Signed to Young Stoner Life; Tumblr Music (2025).'},
 {n:'Slayr',skin:'#4d3124',hair:'',hc:'#1a1518',hat:'check',top:'#2b2732',sl:'#2b2732',leg:'#241f2a',cut:'baggy',shoe:'sneak',sc:'#d3242e',sole:'#17151b',tag:'#e8404c',gear:'hoodie',str:'#e03a3a',chain:1,watch:1,mouth:'smirk',lid:.36,idle:'lean',bio:'Philadelphia. Rapper, singer and producer; mixtape Half Blood (2025).'},
 {n:'Pradabagshawty',skin:'#784a31',hair:'dred',hc:DK,root:DR,len:32,up:[[-12,-24,-1.25,22],[-8,-27,-.85,25],[-3,-30,-.42,27],[3,-31,-.05,28],[9,-30,.38,27],[14,-27,.8,25],[18,-23,1.2,21]],fr:[[-12,-19,32,.3],[-6,-25,14,.35],[1,-27,10,.1],[8,-27,10,-.1],[15,-24,14,-.35],[21,-18,32,-.2]],top:'#33303a',sl:'#33303a',tee:'#17151b',leg:'#17151b',cut:'flare',shoe:'boot',sc:'#17151b',sole:'#9aa0ad',tag:'#b7c0d4',gear:'puffer',chain:'#e3e7ee',cross:1,goat:DR,tash:1,lid:.38,idle:'lean',bio:'Atlanta by way of Columbia, South Carolina. First project: Bloxk Addikktion.'},
 {n:'Boolymon',skin:'#f0cdb6',hair:'mess',hc:'#8a6040',len:0,top:'#2b63cf',sl:'#2b63cf',leg:'#1b2030',cut:'baggy',shoe:'sneak',sc:'#2b63cf',sole:'#d3242e',tag:'#4f8dff',gear:'race',art:'race',bag:1,mouth:'frown',lid:.44,idle:'bounce',bio:'Minnesota. Rapper and producer, one of the pioneers of dark plugg.'},
 {n:'Elijxhwtf',skin:'#17131a',hair:'',hc:DR,hood:1,top:'#3d4273',sl:'#3d4273',leg:'#262b4d',cut:'baggy',shoe:'sneak',sc:'#25c9c9',sole:'#ff5fa2',tag:'#25d0c8',gear:'hoodie',str:'#ffd42e',idle:'jerk',bio:'Underground artist who keeps the hood up. The mystery pick.'},
 {n:'Heygwuapo',skin:'#9a663f',hair:'dred',hc:DK,root:DR,len:25,up:[[-11,-25,-1.1,16],[-7,-28,-.75,18],[-2,-30,-.38,19],[4,-31,0,19],[10,-30,.38,19],[15,-27,.75,18],[18,-24,1.1,16]],fr:[[-12,-19,26,.3],[-6,-25,12,.3],[1,-27,9,.1],[8,-27,9,-.1],[15,-24,12,-.3],[21,-18,26,-.18]],top:'#5b6a45',sl:'#5b6a45',tee:'#241f2a',lap:'#46532f',leg:'#46532f',cut:'baggy',shoe:'boot',sc:'#c8a26a',sole:'#5d4526',tag:'#a3bf62',gear:'open',art:'pocket',chain:'#e3e7ee',goat:DR,mouth:'grin',lid:.12,idle:'bounce',bio:'Atlanta, Georgia. Singer and producer.'});
// close up, locs show their twists
function ridges(c,p,col){if(HALO||LW===1)return;for(let j=1;j<p.length;j++){const[a,b]=p[j-1],[x,y]=p[j],d=Math.hypot(x-a,y-b)||1,nx=-(y-b)/d*2.3,ny=(x-a)/d*2.3;for(const z of[.25,.75]){const X=mix(a,x,z),Y=mix(b,y,z);line(c,[[X-nx,Y-ny],[X+nx,Y+ny]],1.1,col)}}}
const twist=k=>k.twist??=shade(k.hc,k.hc===DK?1.9:.68);
// a loc: like a strand, with a rounded tip
function tipped(c,p,col){const n=p.length-1,[a,b]=p[n-1],[x,y]=p[n],d=Math.hypot(x-a,y-b)||1;ink(c,tube([...p,[x+(x-a)/d*2.4,y+(y-b)/d*2.4]],z=>z>.99?3.4:mix(7,6,z)),col,2.8)}
function loc(c,k,A,th,x,y,len,lean,ph,dark){const n=len>24?5:3,p=[[x,y]];for(let i=0;i<n;i++){const a=lean*(1-i/n)+A.hr[Math.min(3,i)]*(.75+i*.08)-th+Math.sin(ph*2.1+i)*.09;x-=Math.sin(a)*len/n;y+=Math.cos(a)*len/n;p.push([x,y])}tipped(c,p,dark?shade(k.hc,.8):k.hc);ridges(c,p,twist(k))}
function dredBack(c,k,A,th,t){if(k.len){for(let i=0;i<6;i++)loc(c,k,A,th,-14+i*3.2,-15+i*1.2,k.len*(1.04-.05*i),.42-i*.1,t+i,i%2);loc(c,k,A,th,19,-14,k.len*.86,-.1,t+9,1)}
 // sprouts trail link by link, stand up in a fall and splay out on landing
 for(const[x,y,a,l]of k.up||[]){const p=[[x,y+5]];let X=x,Y=y;const w=Math.sin(t*2.6+x*.7)*.08,o=Math.sign(a)*Math.max(-.5,Math.min(.9,-A.sq*5));for(let i=1;i<=5;i++){const s=i/5,q=a*(.7+1.3*s)*(1-.45*Math.max(0,A.lk))+(w+o-A.hr[Math.min(3,i-1)]*.42)*s;X+=Math.sin(q)*l/5;Y-=Math.cos(q)*l/5;p.push([X,Y+A.sq*18*s])}tipped(c,p,k.hc);ridges(c,p.slice(1),twist(k))}}
const CROWN=[[[-18,-19,7.6],[-17,-31,8.6],[-9,-41,9],[3,-45,9.4],[14,-42,9],[22,-33,8.4],[24,-21,6.6]],[[-14.5,-10,5],[-13,-19,6.6],[-7,-29,7.6],[3,-33,8],[13,-31,7.6],[20,-23,6.2],[-3,-22,5],[5,-23.5,5.2],[13,-22,5]]];
// messy hair: spikes all around, a choppy fringe that stops above the eyes
function messBack(c,k,A){const s=A.hr[2]*5,o=[],n=[[-15,14],[-22,8],[-25,-3],[-28,-13],[-26,-25],[-20,-35],[-11,-43],[1,-47],[13,-45],[23,-38],[29,-27],[31,-14],[29,-2],[25,9],[20,14]];n.forEach(([x,y],i)=>{const m=n[i+1];o.push([x-s*sat((10-y)/50),y+A.sq*14]);if(m)o.push([(x+m[0])*.43-s*.5,(y+m[1])*.43-4])});ink(c,hard([...o,[8,0]]),shade(k.hc,.82))}
function messFront(c,k,A){const s=A.hr[0]*2;ink(c,hard([[-14,6],[-19,-4],[-18,-18],[-13,-31],[0,-38],[14,-36],[23,-27],[25,-14],[20,-9],[18.6,-17],[15,-12.4],[11,-19],[7.6,-11.6],[3,-18.6],[-1,-11.4],[-5,-18],[-9,-7],[-10,4]].map(([x,y])=>[x-s*sat(-y/40),y])),k.hc);for(const q of[[[-9,-29],[-12,-17]],[[0,-34],[-1,-24]],[[9,-33],[10,-23]],[[17,-29],[19,-19]]])line(c,q,1.6,shade(k.hc,.7));line(c,[[-6,-31],[2,-34.6]],1.8,shade(k.hc,1.35));line(c,[[8,-34],[14,-32.6]],1.8,shade(k.hc,1.35))}
function dredFront(c,k,A,th,t){ink(c,soft(k.tall?[[-14,-3],[-17,-16],[-15,-32],[3,-39],[20,-33],[21,-15],[17,-20],[5,-22],[-7,-18],[-10,-4]]:[[-14,-1],[-18,-12],[-13,-27],[3,-33.5],[18,-27],[22,-15],[17,-19],[5,-22],[-6,-17],[-10,-3]]),k.root);k.fr.forEach(([x,y,l,b],i)=>loc(c,k,A,th,x,y,l,b,t+x,i%2))}
const DOME=[[-17,-15],[-17,-15],[-17,-35],[-6,-47],[12,-47],[22,-35],[22.5,-15],[22.5,-15],[3,-18]];
function hat(c,k,A,t){c.save();c.translate(3,-16);c.rotate(-Math.max(-1.2,Math.min(1.2,A.hr[1]))*.1);c.translate(-3,16+A.hb);cap(c,k,A,t);c.restore()}
function cap(c,k,A,t){const eye=k.hat==='eye',q=soft(DOME);if(eye)curls(c,k,A,[[-16,-7,5.6],[-17.5,-.5,4.6],[25,-12.5,4.2]]);ink(c,q,eye?'#f7f4ec':'#d3242e');
 if(!eye&&!HALO){c.save();c.clip(q);c.fillStyle='#17151b';for(let i=0;i<7;i++)for(let j=0;j<6;j++)if(i+j&1)c.fillRect(-18+i*6,-49+j*6,6,6);c.restore();c.lineWidth=3*LW;c.strokeStyle=INK;c.stroke(q)}
 const b=soft([[-18.5,-11],[-18.5,-11],[-19,-21],[3,-26],[24,-21],[23.5,-11],[23.5,-11],[3,-16]]);ink(c,b,eye?'#f7f4ec':'#d3242e');if(HALO)return;
 if(eye){c.save();c.translate(5,-35.4);c.scale(1,wink(t,.29));ink(c,soft([[-8,.4],[0,-5.6],[8,.4],[0,5.4]]),'#fff',2);dot(c,.4+Math.sin(t*1.1)*2.4,0,3.1,3.1,INK);c.restore()}else{c.save();c.clip(b);c.fillStyle='#17151b';for(let i=0;i<7;i++)if(i&1)c.fillRect(-19+i*6.4,-26+Math.abs(i-3.4)*1.1,6.4,6);c.restore()}}
// nobody has seen what is under the hood
const wink=(t,s)=>Math.max(.08,1-sat(1.5-Math.abs((t*s)%1-.9)/.02));
function hooded(c,k,A,hurt,t){const T=A.hr[1]*7,gl=(t*.23)%1>.93?Math.sin(t*95)*2.6:0;ink(c,soft([[-19,24],[-25,-4],[-20-T*.4,-30],[-T,-46+A.hb],[17,-35],[27,-12],[25,14],[15,27],[0,29]]),k.top);ink(c,soft([[-8,15],[-10,-8],[-4,-26],[10,-31],[21,-20],[23,0],[19,16],[8,23],[-3,21]]),'#17131a',2.6);if(HALO)return;
 const v=soft([[-7,-13],[6,-16],[21,-13],[21,-2],[16,7],[7,8.6],[-4,5],[-8,-4]]);c.save();c.clip(v);c.fillStyle='#25c9c9';c.fillRect(-12,-20,38,34);c.fillStyle='#ff5f95';c.beginPath();c.moveTo(-12,-1);c.quadraticCurveTo(0,-8,8,-3);c.quadraticCurveTo(16,1,26,-4);c.lineTo(26,14);c.lineTo(-12,14);c.fill();line(c,[[-4,-11],[-6,-6]],2.2,'#fff');if(gl){c.fillStyle='#fff';c.fillRect(-12,-8+gl*2,38,2);c.fillStyle='#ffd42e';c.fillRect(-12,2-gl*2,38,1.6)}const sh=(t*.4)%1*70-20;c.fillStyle='#ffffff38';c.beginPath();c.moveTo(sh,-20);c.lineTo(sh+7,-20);c.lineTo(sh-2,14);c.lineTo(sh-9,14);c.fill();c.restore();c.lineWidth=2.4*LW;c.strokeStyle=INK;c.stroke(v);
 c.save();c.translate(7.4+gl,-3);c.rotate(Math.sin(t*2.3)*.1);c.translate(-7.4,3);for(const[w,q]of[[6,INK],[3,'#fff']]){c.lineWidth=w;c.strokeStyle=c.fillStyle=q;c.lineCap=c.lineJoin='round';c.beginPath();if(hurt)for(const x of[1,13]){c.moveTo(x-3,-6);c.lineTo(x+3,0);c.moveTo(x+3,-6);c.lineTo(x-3,0)}else{c.arc(7.4,-7,4.3,Math.PI*1.05,Math.PI*2.35);c.lineTo(7.4,-.6);c.moveTo(7.4,4.4);c.lineTo(7.4,4.5)}c.stroke()}c.restore();
 for(const y of[12.5,15.5])line(c,[[4,y],[11,y]],1.5,shade(k.top,1.4))}
const MOUTH={smirk:c=>line(c,[[4,12.6],[10,14.8],[16.8,10.6]],2),frown:c=>line(c,[[4,14.6],[10,12.4],[16,14]],2),
 lips(c,k){ink(c,soft([[4,13],[10,10.8],[16,12],[10,15.6]]),k.hc,1.8)},
 grin(c){const q=soft([[2,9.6],[2,9.6],[17.6,8.8],[17.6,8.8],[15.6,15],[5,16]]);ink(c,q,'#fff',2);line(c,[[3.4,12.6],[16.6,11.8]],1.1);for(const x of[6,9.6,13.2])line(c,[[x,9.6],[x,15]],1.1)},
 laugh(c){const q=soft([[1,9],[1,9],[18,8],[18,8],[15.6,19.6],[5.4,20.6]]);c.save();c.fillStyle='#4d1620';c.fill(q);c.clip(q);c.fillStyle='#fff';c.fillRect(-2,7,24,4.4);dot(c,10,19,5.6,3.8,'#e0606f');c.restore();c.lineWidth=2;c.strokeStyle=INK;c.stroke(q)}};
// what is on the front of the clothes, clipped to the body
const ART={zig:c=>line(c,[[-9,-13],[-6,-17.5],[-3,-12],[0,-17.5],[3,-12],[6,-17.5],[9,-13]],1.9,'#fff'),
 fire(c,t){const a=Math.sin(t*9)*1.8,b=Math.sin(t*12+2)*1.8;c.fillStyle='#ff8a1f';c.fill(soft([[-16,10],[-15,-8],[-11+a,-17-b],[-9,-8],[-6+b,-13+a],[-4,0],[-3,10]]));c.fillStyle='#ffd42e';c.fill(soft([[-13,10],[-12,-1],[-10+b*.6,-6+a],[-8,1],[-6,10]]))},
 bolt(c,t){ink(c,hard([[-5,-24],[-10,-14],[-7.4,-14],[-9.4,-6],[-3.4,-16.6],[-6,-16.6],[-3,-24]]),(t*.7)%1>.9?'#fff':'#ffd42e',1.4)},
 eye(c,t){c.save();c.translate(2,-15.2);c.scale(1,wink(t,.21));ink(c,soft([[-10,0],[-3,-5.6],[4,-5],[9,0],[3,5],[-4,5]]),'#fff',1.8);const x=.4+Math.sin(t*1.3)*2.2;dot(c,x,0,3.9,3.9,'#7a3fd0');dot(c,x,0,1.8,1.8,INK);c.restore()},
 marks(c){for(const q of[[[-8,-15],[-6.4,-17.6],[-4.6,-15]],[[-2.6,-18],[-2.6,-12.6]],[[-.4,-12.6],[1.4,-17.6],[3,-12.6]],[[4.6,-17.6],[7.6,-12.6]],[[7.6,-17.6],[4.6,-12.6]],[[9.6,-17.8],[9.6,-12.6]]])line(c,q,1.6,'#f3f1ec')},
 stars(c,t){const w=Math.sin(t*5);star(c,-4,-13,4+w*.7,'#fff',.8);star(c,7,-12,4-w*.7,'#fff',.8)},
 race(c){c.fillStyle='#1b2030';c.fillRect(-7,-40,16,24);c.fillStyle='#d3242e';c.fillRect(-26,-3,50,4.4);c.fillStyle='#1b2030';c.fillRect(-26,1.4,50,14);line(c,[[3,-36],[3,10]],1.4);for(const x of[-6,-3,4.6,7.6])line(c,[[x,-15],[x+2.4,-20]],1.7,'#fff')},
 pocket(c){ink(c,hard([[-10,-10],[-3.6,-10],[-3.8,-2],[-9.8,-2]]),'#6f8054',1.6);line(c,[[-10,-7.6],[-3.6,-7.6]],1.3);dot(c,-6.8,-5.6,.9,.9,'#ffd42e');line(c,[[-10,-20],[-4,-21]],1.3,'#46532f')},
 medal(c,t,A){const x=5-A.hr[1]*3;ink(c,ball(x,-12,5),'#d3242e',1.6);star(c,x,-12,3.6,'#ffd42e',.8)}};
// a spiky edge, for fur
const jag=(p,a,t=0)=>{const o=[];for(let i=1;i<p.length;i++){const[x,y]=p[i-1],[X,Y]=p[i],d=Math.hypot(X-x,Y-y)||1,n=Math.max(1,Math.round(d/4.4)),nx=(Y-y)/d,ny=-(X-x)/d;for(let j=0;j<n;j++){const z=j/n,s=(o.length&1)*a*(1+.28*Math.sin(t*8+o.length*.9));o.push([mix(x,X,z)+nx*s,mix(y,Y,z)+ny*s])}}return o};
function pet(c,A,n,t){const K=A.pk*7;if(K<.5)return;const s=A.hr[0]*3,e=A.hr[2]*4,w=Math.sin(t*2.6),B=[[-19,22],[-15,13],[-6,10],[5,10],[18,7],[30-s*.4,-3],[34-s*.7+w,-18],[32-e+w*2.4,-31+Math.sin(t*1.7)*1.6]].map(([x,y],i)=>{const o=Math.sin(i*1.5-t*4.4)*1.4;return[n[0]+x+(i>4?o:0),n[1]+y+(i>4?0:o)]}),q=B.slice(0,Math.floor(K)+1),r=K%1,l=q.length;if(l<8)q.push([mix(B[l-1][0],B[l][0],r),mix(B[l-1][1],B[l][1],r)]);
 const h=q.at(-1),L=sat(Math.sin(t*3.4)*4-2.4),bl=wink(t,.17),lk=Math.sin(t*.9)*1.2;ink(c,tube(q,z=>mix(5.5,8.4,Math.min(1,z*2.4))),'#f3e08a',2.8);if(!HALO)for(let i=1;i<q.length-1;i++)for(const z of[.2,.7]){const x=mix(q[i][0],q[i+1][0],z),y=mix(q[i][1],q[i+1][1],z),d=Math.hypot(q[i+1][0]-q[i][0],q[i+1][1]-q[i][1])||1,a=-(q[i+1][1]-q[i][1])/d*2.6,b=(q[i+1][0]-q[i][0])/d*2.6;line(c,[[x-a,y-b],[x+a,y+b]],2.6,'#d99a2b')}
 if(L>.05){const x=h[0]+Math.sin(t*24)*1.4*L,y=h[1]-6-8*L;line(c,[[h[0],h[1]-6],[x,y]],1.6,'#d3242e');line(c,[[x-2.6*L,y-3*L],[x,y],[x+2.8*L,y-3*L]],1.6,'#d3242e')}ink(c,ball(h[0],h[1]-2,6,7.4),'#f3e08a',2.8);dot(c,h[0]-2.2+lk,h[1]-3,1.3,1.7*bl,INK);dot(c,h[0]+2.8+lk,h[1]-3,1.3,1.7*bl,INK)}
// ---------- how the second fifteen move ----------
const POPS=['hype','halo','kart','flip','slo'];
// hand signs: fingers from [x, y] to [x, y], along the forearm
const SIGN={peace:[[4,-3,15,-8],[4,1,16,3]],rock:[[4,-4,15,-8],[3,4,13,8]],cross:[[4,-3,16,3],[4,3,16,-3]],point:[[4,-2,17,-3]],palm:[[4,-4,12,-9],[5,-1.5,15,-4],[5,1.5,14.5,2],[3,5,11,8]],claw:[[4,-4,12,-9],[5,0,14,-2],[4,4,12,6]]};
function fingers(c,k,n,s,d){for(const[a,b,x,y]of SIGN[n])ink(c,tube([[a,b],[mix(a,x,.55*s),mix(b,y,.55*s)],[mix(a,x,s),mix(b,y,s)]],()=>4.2),shade(k.skin,d),2.4)}
// up, hold, down: a gesture of length L every P seconds
const ges=(t,P,L)=>{const x=t%P/L;return x>1?0:ease(sat(x*4))*ease(sat((1-x)*4))};
// Idle stances. Same slots as pose(): hip, lean, bend, head, foot, foot, hand, hand.
const STANCE={
 kankan(b,h,q,t,A){const g=ges(t,4.6,2.8);if(g>.4)A.sgn='peace';return[-2,-43+b*.7,-.14+g*.06,-2,.1+h*.05,12,-6,-.1,-7,-6,0,mix(9,31,g),mix(22,-13+b,g),-9,27+b]},
 slump(b,h,q,t,A){const g=ges(t,5,1.7);if(g>.6)A.sgn='point';return[h*2,-41-q*3,-.04+h*.06,b*2,.03-h*.07-g*.12,10,-6,0,-9,-6,0,mix(14,18,g),mix(15+b*4,-21,g),-11,22-b*4]},
 tana(b,h,q,t){const g=ges(t,4.4,1.8);return[h*4,-42-q*1.4,-.06+h*.07,h*2,.02+h*.08,11,-6,0,-9,-6,0,mix(9,20,g),4+b,mix(5,-14,g),6-b]},
 izaya(b,h,q,t){const g=ges(t,5.4,2.8);return[0,-42+q*1.6,.07+q*.1,q*2,.05+b*.16-g*.08,10,-6,0,-9,-6,0,mix(8,16,g),mix(26+b,-6+b*1.6,g),-8,27-b]},
 glokk:(b,h,q)=>[h*2,-41-q*5,.14,b*2,-.05+h*.1,11,-6-q*3,0,-10,-6-q*3,0,15,-3+b*7,7,-3-b*7],
 yhapojj(b,h,q,t,A){A.sgn='cross';A.two=1;return[h*3,-41-q*4,.02+h*.07,h*2,-h*.1,10,-6-Math.max(0,b)*7,0,-9,-6-Math.max(0,-b)*7,0,30,-15+b*4,-28,-13-b*4]},
 okaymar(b,h,q,t){const g=ges(t,4.2,2.2);return[-2,-43+b*.8,-.12+g*.04,-2,.12+h*.05,12,-6,-.1,-7,-6,0,mix(10,30,g),mix(22,-8-q*9,g),-9,27+b]},
 oneam(b,h,q,t,A){const g=ges(t,5.6,1.6);if(g>.6)A.sgn='point';return[-1,-43,-.07,-1,.06+h*.04-g*.08,12,-6,-Math.max(0,b)*.4,-8,-6,0,mix(12,18,g),mix(4,-19,g),8,8+b*.6]},
 bleood(b,h,q,t,A){A.sgn='palm';return[0,-42+b*.8,-.07+h*.04,h*1.5,.05+h*.09,11,-6,0,-9,-6,0,21+h*2,3+b*2,-11,24-b]},
 vicious(b,h,q,t,A){const g=ges(t,4.8,2.4);A.sgn=g>.4?'rock':'claw';A.two=g<=.4;return[h*4,-39-q*1.6,.24-g*.14,h*2,-.2+h*.07+g*.1,14,-6,0,-12,-6,0,mix(18,31,g),mix(10+b*2,-13+b*2,g),-14,14-b*3]},
 slayr(b,h,q,t){const g=ges(t,5.2,2.2);return[-2,-43+b*.8,-.12+g*.08,-2,.08+h*.05+g*.2,12,-6,-.1,-7,-6,0,mix(10,17,g),mix(22,-3,g),-9,27+b]},
 prada(b,h,q,t,A){const g=ges(t,5,2.4);if(g>.4){A.sgn='palm';A.two=1}return[0,-44+h*1.4,-.02,h,.04+h*.05-g*.12,8,-6,0,-8,-6,0,mix(9,29,g),mix(15+h,-3+h*2,g),mix(4,-24,g),mix(16+h,-2-h*2,g)]},
 booly(b,h,q,t,A){const g=ges(t,4.6,2);if(g>.4)A.sgn='rock';return[-1,-40+b*.5,.2-g*.14,4-g*3,.26-g*.3+h*.04,9,-6,0,-9,-6,0,mix(7,31,g),mix(27,-13+b*2,g),-3,28]},
 elijah(b,h,q,t,A){const s=Math.round(Math.sin(t*1.4)*1.5),g=ges(t,5,1.3);if(g>.5)A.sgn='point';return[s,-42,-.03,0,s*.2,9,-6,0,-9,-6,0,mix(11,31,g),mix(13,-10,g),5,14]},
 wuapo(b,h,q,t){const c=Math.cos(t*2.3);return[h*6,-41-Math.abs(c)*2,.03-h*.06,h*3,h*.11,11+h*5,-6-Math.max(0,c)*6,0,-9+h*5,-6-Math.max(0,-c)*6,0,16+h*4,8-b*5,-12+h*4,11+b*5]}};
// arms in a full sprint; without one of these a racer throws both arms back
const DASH={
 pump(T,w,a,b){T[2]=.52;T[4]=-.34;T[11]=6-a[0]*.95;T[12]=9-Math.max(0,-a[0])*.7;T[13]=6-b[0]*.95;T[14]=9-Math.max(0,-b[0])*.7},
 plane(T,w,a,b,t){const q=Math.sin(t*9)*5;T[2]=.6;T[4]=-.42;T[11]=-21;T[12]=-18+q+w*.4;T[13]=22;T[14]=-15-q},
 hold(T,w){T[2]=.58;T[4]=-.4;T[11]=17;T[12]=-29+w*.3;T[13]=-25;T[14]=4-w},
 claw(T,w,a,b,t,A){T[1]+=7;T[2]=1;T[4]=-.76;T[11]=20-a[0]*.45;T[12]=16;T[13]=-20;T[14]=-7+w;A.sgn='claw';A.two=1},
 cool(T,w,a){T[2]=.4;T[4]=-.28;T[11]=1-a[0]*.1;T[12]=18;T[13]=-25;T[14]=3-w}};
const WIN=[
 (b,h,t,A,k)=>{A.sgn=k.sign;return[0,-43-b*8,-.06,0,-.08,9,-6-b*10,b*.5,-9,-6-b*10,b*.5,30,-15+h*4,-18,8+b*4]},
 (b,h,t)=>{const a=t*5.2,s=Math.sin(a),c=Math.cos(a);return[s*4,-41-Math.abs(c)*2,.09*s,s*3,-.1*s,12,-6-Math.max(0,s)*4,0,-11,-6-Math.max(0,-s)*4,0,10+17*c,-6+13*s,-4+15*Math.cos(a+2.6),-4+13*Math.sin(a+2.6)]},
 (b,h,t)=>{const x=t*.95%1,q=ease(sat(x/.36)),a=q*TAU*1.5-1,f=ease(sat((x-.36)/.1))*(1-ease(sat((x-.86)/.14)));return[f*-4,-41+f*5-b*2*(1-f),mix(.05,-.24,f),0,mix(0,.24,f),13,-6,0,-12,-6,0,mix(13+9*Math.cos(a),23,f),mix(-5+9*Math.sin(a),-13,f),mix(-9+9*Math.cos(a+3),12,f),mix(-3+9*Math.sin(a+3),-16,f)]},
 (b,h,t,A,k)=>{A.sgn=k.sign;A.two=1;return[h*5,-42-b*4,h*.08,h*2,-h*.1,11,-6-Math.max(0,h)*8,0,-10,-6-Math.max(0,-h)*8,0,29+h*3,-14-b*6,-26+h*3,-14-b*6]},
 (b,h,t)=>[0,-40-b*4,.08+h*.08,h*3,-.06-h*.08,12+h*11,-6-Math.max(0,h)*9,h*-.25,-9+h*11,-6-Math.max(0,-h)*9,h*.25,16-h*9,12-b*14,-13-h*9,8-b*10]];
// What the body does during a special: [seconds, slots to override]. Wind up, let go, recover.
const go=(x,a,d)=>ease(sat((x-a)/d)),CAST={
 8:[.6,x=>({1:-40+go(x,0,.08)*5,2:.98,4:-.62,11:-30,12:4,13:-28,14:12})],
 9:[.55,(x,t,A)=>{const q=go(x,.1,.12);A.sgn='point';return{2:mix(-.3,.3,q),4:mix(.15,-.1,q),11:mix(27,-27,q),12:mix(-17,12,q)-Math.sin(q*Math.PI)*14,13:mix(-24,-20,q),14:mix(-8,16,q)}}],
 10:[.95,(x,t,A)=>{const q=go(x,.5,.1);A.sgn='point';return{1:mix(-46,-38,q),2:mix(-.24,.46,q),4:mix(-.34,.06,q),11:mix(7,31,q),12:mix(-34,7,q),13:mix(-16,-24,q),14:mix(14,-4,q)}}],
 11:[.75,(x,t,A)=>{const q=go(x,.22,.14);A.sgn=q>.3?'palm':'point';A.two=1;return{2:mix(.12,-.1,q),4:mix(.18,-.12,q),11:mix(16,28,q),12:mix(-22,-14,q),13:mix(7,-22,q),14:mix(-23,-20,q)}}],
 12:[.7,x=>{const q=go(x,.05,.09);return{1:mix(-54,-26,q),2:mix(-.2,.7,q),4:mix(-.25,-.1,q),11:mix(8,18,q),12:mix(-34,23,q),13:mix(-4,8,q),14:mix(-34,25,q)}}],
 13:[1.1,(x,t,A)=>{const b=Math.sin(t*15);A.sgn='cross';A.two=1;return{1:-43-Math.abs(b)*7,2:-.06,4:-.12+b*.08,11:29,12:-16+b*7,13:-26,14:-16-b*7}}],
 14:[1.3,(x,t,A)=>{A.sgn='point';return{11:20,12:-24+Math.sin(t*24),13:-20,14:16}}],
 15:[.55,(x,t,A)=>{const q=go(x,.06,.14),a=mix(-2.7,.25,q);A.sgn='palm';return{2:mix(-.22,.34,q),4:mix(.12,-.16,q),11:Math.cos(a)*31,12:Math.sin(a)*30,13:mix(18,-22,q),14:mix(2,6,q)}}],
 16:[.6,(x,t,A)=>{const q=go(x,.06,.12);A.sgn='palm';return{1:mix(-44,-35,q),2:mix(-.2,.5,q),4:mix(.05,-.24,q),11:mix(-8,31,q),12:mix(-30,14,q),13:-20,14:mix(10,-8,q)}}],
 17:[.6,(x,t,A)=>{const q=go(x,.16,.12);A.sgn='claw';A.two=1;return{2:mix(-.2,.45,q),4:mix(0,-.3,q),11:mix(-6,31,q),12:mix(-34,8,q),13:mix(-20,24,q),14:mix(-27,14,q)}}],
 18:[.95,(x,t,A)=>{const a=-1.9+go(x,.08,.6)*2.1;A.sgn='palm';return{2:-.12,4:-.04,11:Math.cos(a)*30,12:Math.sin(a)*28-2,13:-14,14:14}}],
 19:[1,(x,t,A)=>{const q=go(x,.42,.16);A.sgn='palm';A.two=1;return{1:mix(-41,-46,q),2:mix(.08,-.1,q),4:mix(.24,-.24,q),11:mix(17,29,q),12:mix(2,-15,q),13:mix(12,-25,q),14:mix(1,-22,q)}}],
 20:[1,(x,t)=>{const s=Math.sin(x*11)*7;return{1:-38,2:-.12,4:.06+s*.012,11:23,12:1+s,13:20,14:3-s}}],
 21:[.8,(x,t,A)=>{const q=go(x,.1,.1);A.sgn='point';return{2:mix(.14,-.1,q),4:mix(.1,-.26,q),11:mix(6,29,q),12:mix(12,-19,q),13:-16,14:12}}],
 22:[.55,x=>{const q=go(x,.07,.1);return{1:mix(-48,-34,q),2:mix(-.24,.52,q),4:mix(-.1,-.12,q),11:mix(4,24,q),12:mix(-34,23,q),13:mix(-18,-24,q),14:mix(4,-6,q)}}]};
// idle, sprint, [lean, bounce, arm swing], hand sign, win dance
[['kankan','cool',[-.1,0,.7],'peace',0],['slump','plane',[0,3,1.1],'peace',4],['tana','',[.05,1,1],'point',1],['izaya','hold',[-.06,1.5,.8],'palm',2],['glokk','pump',[.1,1,1.3],'rock',4],['yhapojj','plane',[-.05,5,1.3],'cross',3],['okaymar','cool',[-.12,0,.6],'peace',2],['oneam','',[0,1.5,.9],'peace',1],
 ['bleood','cool',[.05,0,.6],'claw',3],['vicious','claw',[.22,-1,1.1],'rock',0],['slayr','hold',[-.08,1,.9],'point',2],['prada','',[0,2,.8],'palm',3],['booly','pump',[.14,0,.6],'rock',0],['elijah','',[.08,1,1],'point',4],['wuapo','pump',[0,3,1.1],'peace',1]].forEach(([idle,dash,gait,sign,win],i)=>Object.assign(CH[i+8],{idle,dash,gait,sign,win}));
