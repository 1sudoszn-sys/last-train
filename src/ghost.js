// ---------- how Night Yard looks: green mist, a full moon and trains that should not be there ----------
Object.assign(PROP,{
 // the stacks, out in the open
 tower(c,n){for(const x of[-34,24])bx(c,x,-560,10,560,'#1b3a3a');for(let y=-540,i=0;y<0;y+=90,i++)line(c,[[i%2?-30:30,y],[i%2?30:-30,y+90]],6,'#1b3a3a');bx(c,-90,-606,180,56,'#1b3a3a');for(let i=0;i<4;i++){dot(c,-66+i*44,-578,15,15,'#f4ffd8');dot(c,-66+i*44,-578,34,34,'#d8ffb028')}cone(c,0,-560,70,330,560,'#d8ffb0')},
 pileup(c,n){for(const[x,y,q]of[[-300,0,'#2a5450'],[60,0,'#24494a'],[-190,-150,'#30605a'],[-60,-300,'#24494a']]){bx(c,x,y-150,340,146,q);for(let i=0;i<8;i++)bx(c,x+14+i*41,y-138,14,122,'#1d3e3f')}},
 dead(c,n){const w=(x,y,a,l,k)=>{const X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l;line(c,[[x,y],[X,Y]],k,'#173433');if(k>6)for(const d of[-.55,.4,n%2?.75:-.9])w(X,Y,a+d,l*.68,k*.62)};w(0,0,n%2?.08:-.1,170,26)},
 bumper(c,n){for(const x of[-54,40])bx(c,x,-120,16,120,'#3f5a52');rect(c,-84,-150,168,46,'#a8433a',6,6);bx(c,-76,-134,152,10,'#e8d9b0');line(c,[[-46,-10],[46,-100]],9,'#3f5a52')},
 // the old coach you run through
 shell(c,n){bx(c,-740,-200,1480,200,'#4f3a3c');bx(c,-740,-84,1480,12,'#6b4c48');for(let i=0;i<9;i++){const x=-716+i*162;c.fillStyle='#23424a';c.beginPath();c.roundRect(x,-180,118,82,10);c.fill();bx(c,x+54,-180,10,82,'#4f3a3c');poly(c,'#c8ffd01c',[x+6,-104],[x+50,-176],[x+80,-176],[x+36,-104])}for(let i=0;i<5;i++){const x=-640+i*320;rect(c,x-52,-52,104,16,'#7a4038',6,0);bx(c,x-44,-36,10,36,'#2f2426');bx(c,x+34,-36,10,36,'#2f2426')}},
 // the main line: coaches that never left. They have no wheels, only mist
 phantom(c,n){const q=new Path2D;q.moveTo(-400,-60);q.lineTo(-400,-270);q.quadraticCurveTo(-390,-330,-320,-334);q.lineTo(320,-334);q.quadraticCurveTo(390,-330,400,-270);q.lineTo(400,-60);for(let i=0;i<10;i++)q.quadraticCurveTo(380-i*80,i%2?-10:-34,360-i*80,-56);
  c.globalAlpha=.2;c.fillStyle='#b8ffd6';c.beginPath();c.ellipse(0,-170,500,230,0,0,7);c.fill();c.globalAlpha=.6;c.fillStyle='#7fd8ae';c.fill(q);c.globalAlpha=1;bx(c,-392,-150,784,12,'#56ab88');for(let i=0;i<5;i++){const x=-352+i*146;c.fillStyle='#e9ffd2';c.beginPath();c.roundRect(x,-280,112,104,14);c.fill();bx(c,x+52,-280,8,104,'#7fd8ae');if((i+n)%3===1){dot(c,x+30,-206,26,34,'#4d9c7c');bx(c,x+4,-206,52,30,'#4d9c7c');for(const d of[20,38])dot(c,x+d,-214,5,7,'#e9ffd2')}}},
 semaphore(c,n){bx(c,-8,-520,16,520,'#234b45');rect(c,-20,-510,28,130,'#234b45',6,0);dot(c,0,-486,15,15,n%2?'#ff6a55':'#5a3530');dot(c,0,-486,38,38,n%2?'#ff6a5530':'#0000');dot(c,0,-444,15,15,n%2?'#2f5a3c':'#b6ff8a');dot(c,0,-444,38,38,n%2?'#0000':'#b6ff8a30');c.save();c.translate(0,-400);c.rotate(n%2?.0:.6);bx(c,0,-13,130,26,'#a8433a');bx(c,92,-13,14,26,'#e8d9b0');c.restore();bx(c,-34,-12,68,12,'#234b45')},
 crane2(c,n){bx(c,-22,-420,44,420,'#234b45');bx(c,-50,-20,100,20,'#234b45');bx(c,-16,-440,230,26,'#234b45');bx(c,188,-420,26,120,'#1b3a3a');dot(c,0,-436,44,30,'#2c5d54')},
 sleepers(c,n){for(let j=0;j<4;j++)for(let i=0;i<4-j%2;i++)rect(c,-150+i*76+j%2*38,-34-j*34,70,32,i%2?'#4f4236':'#5d4d3e',4,4)},
 // the coal sheds
 coal(c,n){const q=[];for(let i=0;i<=12;i++)q.push([-230+i*38,-Math.sin(i/12*Math.PI)*170*(.86+i*37%10/40)]);c.fillStyle='#17181d';c.fill(hard([[-230,0],...q,[230,0]]));for(let i=0;i<18;i++){const a=-170+i*20,h=Math.sin((a+230)/460*Math.PI)*130;poly(c,i%3?'#2b2d36':'#3d4150',[a,-h*.2-i*31%Math.max(8,h*.7)],[a+20,-h*.2-i*31%Math.max(8,h*.7)-12],[a+28,-h*.2-i*31%Math.max(8,h*.7)+8])}line(c,[[120,-60],[196,-230]],10,'#8a5a30');line(c,[[186,-206],[214,-262]],24,'#8b90a6')},
 wheels(c,n){for(const[x,r]of[[-110,84],[70,84],[190,50]]){dot(c,x,-r,r,r,'#23272b');dot(c,x,-r,r*.82,r*.82,'#6b4038');dot(c,x,-r,r*.62,r*.62,'#2f2a2c');for(let i=0;i<4;i++){const a=i*Math.PI/4+n;line(c,[[x-Math.cos(a)*r*.7,-r-Math.sin(a)*r*.7],[x+Math.cos(a)*r*.7,-r+Math.sin(a)*r*.7]],9,'#6b4038')}dot(c,x,-r,r*.2,r*.2,'#8a5a4c')}},
 chains(c,n){for(const[x,l]of[[-70,260],[0,360],[64,210]]){for(let y=-760;y<-760+l;y+=26)dot(c,x,y,y/26&1?6:10,13,'#231c1e');line(c,[[x,-760+l],[x,-736+l],[x+20,-720+l],[x+12,-698+l]],11,'#8b90a6')}},
 barrels(c,n){for(const[x,y,q]of[[-60,0,'#5d4a86'],[36,0,'#7a5a34'],[-10,-116,'#3f6a5c']]){rect(c,x-40,y-112,80,110,q,12,5);for(const d of[-86,-34])bx(c,x-40,y+d,80,9,'#00000040')}dot(c,-10,-172,16,20,'#ffffff20')},
 lantern(c,n){bx(c,-6,-330,12,330,'#231c1e');line(c,[[0,-326],[54,-326]],10,'#231c1e');rect(c,34,-312,40,58,'#ffcf7a',8,5);dot(c,54,-284,90,90,'#ffb45c22');dot(c,54,-284,46,46,'#ffb45c33')},
 // the roundhouse: old engines asleep in their stalls
 engine(c,n){rect(c,-190,-60,380,40,'#7a2f2a',6,6);for(const x of[-140,140])dot(c,x,-40,30,30,'#8b90a6');rect(c,-120,-420,60,120,'#1f2a2c',8,6);rect(c,-134,-434,88,30,'#2c3a3c',8,6);ink(c,ball(0,-200,170),'#26363a',8);ink(c,ball(0,-200,136),'#31474a',6);for(let i=0;i<12;i++){const a=i*TAU/12;dot(c,Math.cos(a)*152,-200+Math.sin(a)*152,8,8,'#5b7a78')}
  // its face
  for(const x of[-54,54]){c.fillStyle='#15101a';c.beginPath();c.ellipse(x,-226,34,9,0,0,7);c.fill();line(c,[[x-30,-214],[x,-206],[x+30,-214]],7,'#5b7a78')}ink(c,ball(0,-160,24),'#5b7a78',5);line(c,[[-52,-118],[-20,-106],[20,-106],[52,-118]],8,'#15101a');if(n%2)for(const[x,y,s]of[[100,-330,40],[140,-390,56],[190,-460,74]])put(c,piece('z',s*1.6,'#c8ffe0','#7fd8ae',0,'#1f3a36'),x,y)},
 tools(c,n){rect(c,-150,-330,300,190,'#4b3a30',8,5);for(let i=0;i<5;i++){const x=-116+i*58;line(c,[[x,-306],[x,-216]],10,i%2?'#8b90a6':'#8a5a30');dot(c,x,-206,16,16,i%2?'#8b90a6':'#5b7a78');dot(c,x,-206,7,7,'#4b3a30')}bx(c,-160,-90,320,16,'#6b4f3a');for(const x of[-146,130])bx(c,x,-80,16,80,'#6b4f3a')},
 // the drain
 eyes(c,n){dot(c,0,-190,120,130,'#0d211d');for(const[x,y,s]of[[-44,-220,1],[34,-160,.8],[-30,-130,.6]]){for(const d of[-15,15])dot(c,x+d*s,y,11*s,15*s,'#f4ffb0');for(const d of[-13,17])dot(c,x+d*s,y+2,4*s,9*s,'#0d211d')}bx(c,-126,-70,252,70,'#2b5a4c');for(let i=0;i<5;i++)bx(c,-108+i*50,-310,12,250,'#3f7a68')},
 bones(c,n){dot(c,-20,-46,48,42,'#d6e6c4');bx(c,-44,-20,46,22,'#d6e6c4');for(const x of[-38,-2])dot(c,x,-50,12,14,'#1d3a34');for(let i=0;i<4;i++)bx(c,-40+i*11,-14,4,14,'#1d3a34');line(c,[[50,-12],[130,-30]],14,'#d6e6c4');for(const[x,y]of[[50,-20],[48,-4],[132,-40],[134,-22]])dot(c,x,y,11,11,'#d6e6c4')},
 spout(c,n){rect(c,-70,-420,140,96,'#3f7a68',14,6);dot(c,0,-372,50,34,'#0d211d');bx(c,-28,-372,56,372,'#4fd39a');bx(c,-14,-372,12,372,'#c8ffe0');dot(c,0,-6,90,14,'#c8ffe0')}});
Object.assign(SIZE,{tower:[100,620],shell:[740,200],pileup:[350,460],dead:[180,480],bumper:[90,160],phantom:[430,350],semaphore:[110,530],crane2:[220,460],sleepers:[170,150],coal:[240,270],wheels:[210,180],chains:[90,770],barrels:[110,240],lantern:[80,340],engine:[210,450],tools:[170,340],eyes:[130,330],bones:[140,100],spout:[100,430]});
Object.assign(PLACE,{
 stacks:{block:['#5d3a30','#7d4c3a'],props:['pileup','tower','dead','bill','bumper','pileup','tower','dead'],gap:300,ooze:'#9bf2b8',trim:'#a86a44',back(){},
  lip(c,a,b,y,x0,x1){bx(c,a,y,b-a,34,'#a8623c');across(44,Math.floor(a/44)*44,b,x0,x1,44,x=>{if(x>a&&x+18<b)bx(c,x,y+12,18,22,'#8a4c2e')});bx(c,a,y,b-a,9,'#ffd9a0');bx(c,a,y+34,b-a,8,'#3a2320')}},
 line:{block:['#234b45','#30655a'],props:['phantom','face','semaphore','sleepers','phantom','crane2','face'],gap:330,snap:[840,680],ooze:'#9bf2b8',trim:'#5f8f80',
  // rails on sleepers
  lip(c,a,b,y,x0,x1){bx(c,a,y+10,b-a,44,'#33463f');across(58,Math.floor(a/58)*58,b,x0,x1,58,x=>{const l=Math.max(a,x),r=Math.min(b,x+32);if(r>l)bx(c,l,y+14,r-l,20,'#6b5644')});bx(c,a,y,b-a,14,'#7f9a90');bx(c,a,y,b-a,6,'#f0fff0');bx(c,a,y+54,b-a,7,'#14211f')},
  back(c,x0,y0,x1,y1,A){const l=c.createLinearGradient(0,3700,0,5650);l.addColorStop(0,'#10292b');l.addColorStop(.55,'#275a50');l.addColorStop(1,'#5fae84');c.fillStyle=l;c.fillRect(x0,y0,x1-x0,y1-y0);
   // trains far off in the mist, and the steel legs that hold up the stacks
   across(2100,A[0]+500,A[2],x0,x1,900,(x,i)=>{c.fillStyle='#8ff0bc1c';c.beginPath();c.roundRect(x-800,4560,1500,230,40);c.fill();for(let k=0;k<9;k++)bx(c,x-750+k*160,4600,96,76,'#e9ffd21f')});
   across(840,A[0]+260,A[2],x0,x1,120,x=>{bx(c,x-52,y0,30,y1-y0,'#17383a');bx(c,x+22,y0,30,y1-y0,'#17383a');for(let y=Math.floor(y0/150)*150,i=Math.round(y/150);y<y1;y+=150,i++)line(c,[[i%2?x-36:x+36,y],[i%2?x+36:x-36,y+150]],12,'#17383a')});
   across(1680,A[0]+900,A[2],x0,x1,520,x=>{cone(c,x,3720,90,480,1500,'#d8ffb0');rect(c,x-96,3800,192,26,'#17383a',8,0);bx(c,x-80,3816,160,12,'#f4ffd8')})}},
 sheds:{seam:'#5f4a3c',block:['#4b3a30','#6b523f'],props:['coal','face','lantern','wheels','chains','face','barrels','lantern'],gap:320,snap:[1040,0],ooze:'#ffb45c',trim:'#a8794e',
  lip(c,a,b,y,x0,x1){bx(c,a,y,b-a,34,'#c08a58');across(76,Math.floor(a/76)*76,b,x0,x1,76,x=>{if(x>a&&x<b)bx(c,x,y+9,6,25,'#8a5c38')});bx(c,a,y,b-a,9,'#ffe6b8');bx(c,a,y+34,b-a,8,'#2b1f1c')},
  back(c,x0,y0,x1,y1,A){bx(c,x0,y0,x1-x0,y1-y0,'#4a3c40');c.fillStyle='#403438';for(let y=Math.floor(y0/58)*58,i=Math.round(y/58);y<y1;y+=58,i++){c.fillRect(x0,y,x1-x0,6);across(136,(i%2)*68,MW,x0,x1,0,x=>c.fillRect(x,y,6,58))}
   // tall windows with the moon behind them
   across(1040,A[0]+520,A[2],x0,x1,560,(x,i)=>{c.fillStyle='#2c2326';c.beginPath();c.moveTo(x-170,7780);c.lineTo(x-170,7060);c.arc(x,7060,170,Math.PI,0);c.lineTo(x+170,7780);c.fill();const l=c.createLinearGradient(0,6900,0,7760);l.addColorStop(0,'#c8ffd0');l.addColorStop(1,'#4f9a7c');c.fillStyle=l;c.beginPath();c.moveTo(x-146,7756);c.lineTo(x-146,7062);c.arc(x,7062,146,Math.PI,0);c.lineTo(x+146,7756);c.fill();if(i%3===1)dot(c,x+40,7060,52,52,'#fbffe0');for(const d of[-54,42])bx(c,x+d,6920,12,840,'#2c2326');for(let y=7062;y<7760;y+=170)bx(c,x-146,y,292,10,'#2c2326');if(i%2)poly(c,'#2c2326',[x-146,7400],[x-60,7480],[x-100,7756],[x-146,7756]);
    poly(c,'#c8ffd012',[x-146,7062],[x+146,7062],[x+560,A[3]],[x+160,A[3]])});
   across(1040,A[0],A[2],x0,x1,60,x=>{bx(c,x-40,y0,80,y1-y0,'#5a4a4c');bx(c,x-40,y0,10,y1-y0,'#75625f')});for(let y=6660;y<y1;y+=1e4)if(y>y0-60)bx(c,x0,y,x1-x0,44,'#5a4a4c')}},
 round:{block:['#3a4a4a','#52686a'],ooze:'#ffd42e',trim:'#8fa89c',
  lip(c,a,b,y,x0,x1){bx(c,a,y,b-a,36,'#93a89e');across(120,Math.floor(a/120)*120,b,x0,x1,120,x=>{if(x>a+10&&x<b-10)dot(c,x,y+22,6,6,'#55685f')});bx(c,a,y,b-a,9,'#f0fff0');bx(c,a,y+36,b-a,8,'#1c2826')},
  back(c,x0,y0,x1,y1,A){const m=(A[0]+A[2])/2;bx(c,x0,y0,x1-x0,y1-y0,'#3c4c4a');for(let i=-9;i<=9;i++)line(c,[[m,5200],[m+i*260,7060]],16,'#46595a');bx(c,x0,7050,x1-x0,26,'#5b7270');
   across(520,A[0]+230,A[2],x0,x1,260,(x,i)=>{c.fillStyle='#22302f';c.beginPath();c.moveTo(x-218,A[3]);c.lineTo(x-218,7330);c.arc(x,7330,218,Math.PI,0);c.lineTo(x+218,A[3]);c.fill();c.strokeStyle='#7a5a4a';c.lineWidth=26;c.stroke();c.save();c.translate(x,A[3]-206);if(i%4===2){c.scale(.9,.9);PROP.tools(c,i)}else{c.scale(.96,.96);PROP.engine(c,i)}c.restore()})}},
 drain:{seam:'#2f5a4c',block:['#2b5a4c','#3f7a68'],props:['eyes','bones','spout','shrooms','face','eyes','valve'],gap:330,ooze:'#4fd39a',trim:'#5fae8a',drip:'#c8ffe0',
  lip(c,a,b,y){bx(c,a,y,b-a,30,'#4f8a70');bx(c,a,y,b-a,8,'#d8ffe0');bx(c,a,y+30,b-a,8,'#122822')},
  back(c,x0,y0,x1,y1,A){const l=c.createLinearGradient(0,8000,0,9200);l.addColorStop(0,'#1d4038');l.addColorStop(1,'#3a8064');c.fillStyle=l;c.fillRect(x0,y0,x1-x0,y1-y0);across(300,0,MW,x0,x1,60,(x,i)=>{bx(c,x,y0,34,y1-y0,'#00000022');bx(c,x+34,y0,8,y1-y0,'#ffffff10')});bx(c,x0,8640,x1-x0,30,'#2b5a4c');bx(c,x0,8644,x1-x0,8,'#5fae8a')}},
 // behind the tubes, and down the secret drop
 chutes:{block:['#2b4246','#3d5a5e'],ooze:'#9bf2b8',trim:'#6b8a86',lip(c,a,b,y){bx(c,a,y,b-a,28,'#7f9a90');bx(c,a,y,b-a,8,'#f0fff0')},
  back(c,x0,y0,x1,y1,A){const l=c.createLinearGradient(0,A[1],0,A[3]);l.addColorStop(0,'#1c4144');l.addColorStop(1,'#3a3238');c.fillStyle=l;c.fillRect(x0,y0,x1-x0,y1-y0);for(let y=Math.floor(y0/240)*240;y<y1;y+=240){bx(c,x0,y,x1-x0,9,'#00000026');bx(c,x0,y+9,x1-x0,4,'#ffffff12')}const w=A[2]-A[0];bx(c,A[0]+w-110,y0,9,y1-y0,'#ffffff1c');bx(c,A[0]+w-48,y0,9,y1-y0,'#ffffff1c');for(let y=Math.floor(y0/60)*60;y<y1;y+=60)bx(c,A[0]+w-110,y,70,9,'#ffffff1c');for(const x of[60,96])bx(c,A[0]+x,y0,18,y1-y0,'#00000034')}}});
const BOXCOL=['#a8493c','#3f7f8c','#c2913a','#6a5a9c','#4f8a5c'];
Object.assign(ROCKS,{
 // containers all the way down
 pile(c,x0,y0,x1,y1){bx(c,x0,y0,x1-x0,y1-y0,'#22302f');for(let j=Math.floor(y0/210)-1;j*210<y1;j++)across(520,(j%2)*260-520,MW+520,x0,x1,520,(x,i)=>{const r=mixer3(i,j),q=['#6b3b35','#35575e','#75592f','#4b4470','#3d6048'][r*5|0],y=j*210;bx(c,x+6,y+6,508,198,q);bx(c,x+6,y+6,508,14,'#ffffff16');bx(c,x+6,y+190,508,14,'#00000030');if(mixer3(j,i)<.3){for(const X of[130,250,370])bx(c,x+X,y+20,10,170,'#00000038');for(const X of[190,310])dot(c,x+X,y+110,10,10,'#00000050');bx(c,x+246,y+20,18,170,'#00000028')}else for(let X=40;X<490;X+=44)bx(c,x+X,y+24,18,160,'#00000024')})},
 // big rough blocks, wet and mossy
 bank(c,x0,y0,x1,y1){bx(c,x0,y0,x1-x0,y1-y0,'#2f403c');for(let j=Math.floor(y0/120)-1;j*120<y1;j++)across(210,(j%2)*105-210,MW+210,x0,x1,210,(x,i)=>{const r=mixer3(i,j);c.fillStyle=['#3a4e48','#405650','#364943'][r*3|0];c.beginPath();c.roundRect(x+5,j*120+5,200,110,14);c.fill();if(r>.8)clump(c,[[x+60,j*120+14,26],[x+100,j*120+10,32],[x+140,j*120+16,24]],'#4f7a52')})}});
// ---------- the sky: a full moon in green mist ----------
function yardSky(){const z=Math.min(K,.6),W=VW+1100,H=VH+560;SKY=sheet(W*z,H*z);let c=SKY.getContext('2d',{alpha:false});c.scale(z,z);rs=1313;
 let q=c.createLinearGradient(0,0,0,H*.86);for(const[a,k]of[[0,'#071a22'],[.34,'#0f3a3d'],[.62,'#23695a'],[.84,'#5fb384'],[1,'#b6eeaa']])q.addColorStop(a,k);c.fillStyle=q;c.fillRect(0,0,W,H);
 for(let i=0;i<90;i++){const x=rnd(W),y=rnd(H*.42),r=rnd(3.2,1.2);c.globalAlpha=rnd(.9,.3);dot(c,x,y,r,r,'#e9ffe0')}c.globalAlpha=1;
 const X=W*.44,Y=440;for(const[r,a]of[[560,.07],[430,.1],[330,.16]])dot(c,X,Y,r,r,'rgba(216,255,190,'+a+')');ink(c,ball(X,Y,236),'#f6ffd8',8);for(const[x,y,r]of[[-90,-60,44],[60,40,62],[110,-90,28],[-40,96,34],[-130,40,20],[20,-130,22]])dot(c,X+x,Y+y,r,r*.9,'#d6e8b0');
 // bats, and thin cloud across the moon
 for(const[x,y,s]of[[-330,-150,1.3],[-250,-60,.9],[300,-210,1.1],[380,60,.8]]){c.save();c.translate(X+x,Y+y);c.scale(s,s);c.fillStyle='#0a1f24';c.beginPath();c.moveTo(0,10);c.quadraticCurveTo(-26,-26,-66,-14);c.quadraticCurveTo(-46,-2,-44,14);c.quadraticCurveTo(-26,2,-14,16);c.lineTo(0,26);c.lineTo(14,16);c.quadraticCurveTo(26,2,44,14);c.quadraticCurveTo(46,-2,66,-14);c.quadraticCurveTo(26,-26,0,10);c.fill();c.restore()}
 for(let i=0;i<16;i++){const x=rnd(W),y=rnd(H*.7,260),w=rnd(620,240);c.globalAlpha=rnd(.3,.12);dot(c,x,y,w,rnd(34,16),i%2?'#8fe0a8':'#0f3a3d')}c.globalAlpha=1;
 // cranes and stacks far away
 const far=(col,base,k)=>{for(let x=-60;x<W;){const w=rnd(230,120)*k,h=rnd(5,1)|0;for(let i=0;i<=h;i++)bx(c,x,base-i*54*k,w,50*k,col);bx(c,x,base+44*k,w,700,col);if(rnd(1)<.3){const H2=rnd(620,420)*k;bx(c,x+w*.3,base-H2,16*k,H2,col);bx(c,x+w*.9,base-H2,16*k,H2,col);bx(c,x-w*.7,base-H2,w*2.6,20*k,col);line(c,[[x-w*.7,base-H2],[x+w*.6,base-H2-110*k],[x+w*1.9,base-H2]],7*k,col);bx(c,x-w*.4,base-H2,5*k,170*k,col)}x+=w+rnd(40,8)}};
 far('#2f7a66',1560,.8);far('#1d5550',1660,1.1);
 TOWN=sheet(2560*z,900*z);c=TOWN.getContext('2d');c.scale(z,z);{const W0=W;for(let x=0;x<2500;){const w=Math.min(rnd(420,240),2560-x),n=rnd(4,1)|0;for(let i=0;i<=n;i++){bx(c,x,560-i*96,w,92,'#123a3a');for(let k=x+16;k<x+w-20;k+=38)bx(c,k,572-i*96,12,68,'#0e3031')}bx(c,x,650,w,400,'#123a3a');x+=w+rnd(30,6)}}}
// ---------- mist that rolls along the floors ----------
let MIST=null;
function mist(t,L,U){if(!MIST){MIST=sheet(240,80);const c=MIST.getContext('2d');for(const[x,y,w,h]of[[120,50,118,26],[70,56,66,20],[168,54,68,22],[118,38,70,24]]){const q=c.createRadialGradient(0,0,0,0,0,w);q.addColorStop(0,'#c8ffd670');q.addColorStop(1,'#c8ffd600');c.save();c.translate(x,y);c.scale(1,h/w);c.fillStyle=q;c.fillRect(-w,-w,w*2,w*2);c.restore()}}
 g.imageSmoothingEnabled=true;const S0=430;for(const[a,v,...q]of MAP.mist){const x0=q[0][0],x1=q.at(-1)[0],n=Math.ceil((x1-x0)/S0),W=n*S0,o=calm?0:((t*v)%W+W)%W;
  for(let i=0;i<n;i++){const x=x0+(i*S0+o)%W;if(x<L-520||x>L+VW+520)continue;const k=Math.max(1,q.findIndex(p=>p[0]>=x)),A=q[k-1],B=q[k],y=mix(A[1],B[1],sat((x-A[0])/(B[0]-A[0])));if(y<U-120||y>U+VH+260)continue;
   g.globalAlpha=Math.min(1,a*(1+act()*.3)*sat(Math.min(x-x0,x1-x)/420)*(.65+.35*Math.sin(i*2.4+(calm?0:t*.5))));const z=1+.28*Math.sin(i*4.1);g.drawImage(MIST,x-480*z,y-250*z+36,960*z,300*z)}}g.globalAlpha=1}
// ---------- what you can break: containers, painted once for each colour ----------
const CONTS=[];
function contain(c,d){const i=d.i%5,j=BOX.some(b=>b.in===d),k=i+(j?5:0);if(!CONTS[k]){const s=CONTS[k]=sheet(500,176),x=s.getContext('2d'),q=BOXCOL[i];x.translate(10,8);rect(x,0,0,480,160,q,5,7);for(let X=22;X<460;X+=30)bx(x,X,14,12,130,shade(q,.82));bx(x,4,4,472,10,'#ffffff40');bx(x,4,144,472,12,'#00000038');for(const X of[4,460])bx(x,X,4,16,152,shade(q,.7));
  if(j){rect(x,166,34,148,92,'#15101a',10,0);rect(x,176,44,128,72,'#ffd42e',9,5);rect(x,194,56,92,34,'#fff',5,4);for(const X of[220,260])dot(x,X,73,10,10,INK);for(const[a,b]of[[150,24],[330,24],[150,132],[330,132]])star(x,a,b,11,'#ffd42e',4)}
  else{x.fillStyle='#ffffff55';x.font='600 46px '+BODY;x.fillText(['LT 23','808','B-SIDE','NY 04','NO 9'][i],300,64)}}
 c.drawImage(CONTS[k],d.x-10,d.y-8)}
// ---------- the magnet crane ----------
function craneSpot(t){const u=bigAge(t),[x,y]=haul(u),B=MAP.big,d=u<0?u>-B.warn?ease(sat((u+B.warn)/(B.warn*.8))):0:1-ease(sat((u-13.2)/.8));return{x:x+HAUL.w/2,y,u,hang:mix(y-HAUL.h-520,y-HAUL.h-26,d),sway:u>0&&!calm?Math.sin(u*2.1)*.05*(u<6||u>9?1:.2):0}}
function open20(c,x,y){bx(c,x,y-HAUL.h,HAUL.w,HAUL.h,'#5f2f2a');for(let X=x+26;X<x+HAUL.w-20;X+=44)bx(c,X,y-HAUL.h+20,18,HAUL.h-36,'#51261f');for(const X of[x+250,x+HAUL.w-250]){dot(c,X,y-HAUL.h+38,20,12,'#fff6cf');cone(c,X,y-HAUL.h+36,18,110,170,'#ffe6a0')}}
function craneBack(t,vis){const s=craneSpot(G.time),x=s.x-HAUL.w/2;if(!vis(x-300,Math.min(s.y,s.hang)-1300,HAUL.w+600,2e3))return;
 // the trolley on its rail, and the cables
 for(const X of[-70,70]){line(g,[[s.x+X,760],[s.x+X*.7,s.hang-50]],14);line(g,[[s.x+X,760],[s.x+X*.7,s.hang-50]],6,'#c9d6c0')}rect(g,s.x-130,716,260,56,'#ffd42e',8,6);stripes(g,s.x-120,752,240,26);
 open20(g,x,s.y)}
function craneFront(t,vis){const s=craneSpot(G.time),x=s.x-HAUL.w/2,y=s.y,H=HAUL;if(!vis(x-300,Math.min(y,s.hang)-300,H.w+600,900))return;const on=s.u>-MAP.big.warn&&s.u<H.dur;
 // only its frame is in front of you
 rect(g,x-6,y-H.h-14,H.w+12,34,'#c2523f',6,6);bx(g,x,y-H.h-10,H.w,8,'#ffb79a');rect(g,x-6,y-6,H.w+12,26,'#c2523f',6,6);for(const X of[x-6,x+H.w-24]){rect(g,X,y-H.h,30,H.h,'#a8433a',4,6)}for(const X of[x+H.w/3,x+H.w*2/3])rect(g,X-9,y-H.h+18,18,H.h-22,'#a8433a',2,4);
 label('Ride it',s.x,y-H.h-64+(calm?0:Math.sin(t*5)*6),44,on?'#ffd42e':'#c8ffe0');
 // the magnet
 g.save();g.translate(s.x,s.hang);g.rotate(s.sway);rect(g,-46,-64,92,40,'#8b90a6',8,6);rect(g,-170,-30,340,44,'#d8343f',16,7);for(const X of[-170,104])rect(g,X,-30,66,44,'#e6ecf4',12,6);if(on&&!calm){g.lineWidth=6;g.strokeStyle='#8ff0ff';g.beginPath();for(let i=0;i<=12;i++)g.lineTo(-150+i*25,30+(i%2?16:0)*Math.sin(t*40+i));g.stroke()}g.restore();
 if(on){const a=Math.floor(t*6)%2||calm;for(const X of[x+16,x+H.w-16])ink(g,ball(X,y-H.h-30,14),a?'#ff4b3e':'#5b1b17',5)}}
// ---------- the ghost engine of the deciding round. G.eng is when it sets off ----------
function engineAt(t){const o=MAP.ghost,u=o&&G&&G.eng!==undefined?t-G.eng:-1,x=o?o.a+u*o.v:0;if(!o||u<0||x-o.len>o.b)return null;const s=SEG.find(s=>s.ux>.5&&x>=s.a&&x<=s.a+s.ux*s.l);return{x,y:s?s.b+60+(x-s.a)*s.uy/s.ux:5200,a:s?Math.atan2(s.uy,s.ux):0,u}}
function engineTick(t,dt){if((role==='host'||solo())&&act()===2&&G.phase==='run'&&MAP.ghost){const l=alive().reduce((a,b)=>b.prog<a.prog?b:a,alive()[0]);if(l&&!l.tu&&t>1&&l.x>2300&&l.x<5600&&l.y>4600&&l.y<5650&&!(t-(G.eng??-99)<18))fire({k:'big',w:1,d:.8})}
 const e=engineAt(t);if(!e)return;const o=MAP.ghost;for(const d of PART)if(d.mat&&d.mat!=='floor'&&d.mat!=='deck'&&!isOff(d)&&d.x<e.x+40&&d.x+d.w>e.x-300&&d.y+d.h>e.y-260&&d.y<e.y-6)smashed(d);
 for(const p of G.ps)if(p.local&&!p.out&&p.eng!==G.eng&&!safe(p)&&!(p.inv>0)&&p.x>e.x-o.len+60&&p.x<e.x+16&&p.y>e.y-250&&p.y-p.h<e.y){p.eng=G.eng;sfx('trainhit',p);knock(p,420,-880,.5,1,'ghost engine')}
 if(Math.abs(e.x-G.cx)<VW*.6&&Math.abs(e.y-G.cy)<VH*.7){G.shake=Math.max(G.shake,.34);if(!calm&&G.fx.length<150&&Math.random()<dt*30)G.fx.push({x:e.x-150,y:e.y-330,vx:-200,vy:-120,gr:-60,r:16+Math.random()*16,t:0,d:.8,col:'#b8ffd6',kind:'mist'})}}
let GHOST=null;
function paintGhost(){const c=(GHOST=sheet(1300*.8,420*.8)).getContext('2d');c.scale(.8,.8);c.translate(40,400);const B='#9ff0c4',D='#4fae88',W='#f0ffe0',hem=(a,b)=>{const q=[];for(let x=b,i=0;x>a;x-=46,i++)q.push([x,i%2?-6:-40]);return q};
 // coach, tender and engine, all of it one ghost with a torn hem
 c.lineJoin='round';ink(c,hard([[0,-40],[0,-290],[40,-330],[560,-330],[600,-290],[600,-46],...hem(0,600)]),B,8);for(let i=0;i<4;i++){rect(c,44+i*138,-276,96,96,W,14,5);for(const d of[34,62])dot(c,44+i*138+d,-226,8,12,INK)}bx(c,8,-150,584,14,D);
 ink(c,hard([[620,-50],[620,-230],[800,-230],[800,-50],...hem(620,800)]),D,8);for(let i=0;i<6;i++)dot(c,650+i*26,-236-i%2*14,24,20,'#2f6b56');
 ink(c,hard([[815,-46],[815,-350],[960,-350],[960,-280],[1150,-280],[1186,-250],[1190,-130],[1236,-20],...hem(815,1236)]),B,8);rect(c,840,-318,88,84,W,10,5);rect(c,1064,-378,50,104,D,6,6);rect(c,1050,-390,78,26,D,8,6);dot(c,1000,-286,30,24,D);
 // the face on its front: narrow eyes and a grin of iron
 for(const[x,r]of[[1070,1],[1140,1]]){ink(c,hard([[x-30,-232],[x+26,-214],[x+16,-186],[x-20,-190]]),'#15101a',4);dot(c,x+2,-202,8,8,'#ff5a4f')}ink(c,hard([[1020,-150],[1184,-150],[1200,-96],[1036,-96]]),'#15101a',5);for(let i=0;i<7;i++)poly(c,W,[1030+i*23,-148],[1050+i*23,-148],[1041+i*23,-118]);for(let i=0;i<6;i++)poly(c,W,[1046+i*23,-98],[1066+i*23,-98],[1055+i*23,-122])}
function drawEngine(t,vis){const e=engineAt(G.time);if(!e||!vis(e.x-1400,e.y-600,2e3,900))return;if(!GHOST)paintGhost();const j=calm?0:Math.sin(t*9)*7;g.save();g.beginPath();g.rect(MAP.ghost.a,e.y-900,MAP.ghost.b-MAP.ghost.a,1300);g.clip();g.translate(e.x,e.y+j);g.rotate(e.a*.7);
 g.globalAlpha=.22;g.fillStyle='#c8ffd6';g.beginPath();g.ellipse(-560,-170,900,330,0,0,7);g.fill();if(!calm){g.globalAlpha=.25;for(const o of[70,150])g.drawImage(GHOST,-1240-o,-400+Math.sin(t*9-o*.02)*12,1300,420)}g.globalAlpha=.9;g.drawImage(GHOST,-1240,-400,1300,420);
 g.globalAlpha=.3;poly(g,'#f0ffe0',[-10,-150],[900,-330],[900,60],[-10,-110]);g.restore()}
// ---------- the track switch: the floor that opens, the lamp over it, and the turning floor of the roundhouse ----------
function drawYard(t,vis){const T=G.time;
 for(const d of PART)if(d.k==='hatch'&&vis(d.x-100,d.y-700,d.w+200,1500)){const down=phase()===d.sw,a=sat(since(d.i)/.3),k=down?ease(a):1-ease(a),W=d.w/2;
  for(const s of[1,-1]){g.save();g.translate(s>0?d.x:d.x+d.w,d.y);g.scale(s,1);g.rotate(k*1.5);rect(g,0,0,W-3,34,'#c9a23a',4,6);stripes(g,W-120,2,112,28);bx(g,8,3,W-140,6,'#fff0b0');g.restore()}}
 if(SW){const x=14790,y=4350,up=phase()===1;if(vis(x-200,y-200,400,500)){for(const X of[-60,60])bx(g,x+X-5,3740,10,y-3840,'#17383a');rect(g,x-150,y-110,300,220,'#15252a',18,7);const q=up?'#8fd6ff':'#ff86c0',o=calm?0:Math.sin(t*6)*8;ink(g,hard((up?[[0,-86],[78,-6],[34,-6],[34,70],[-34,70],[-34,-6],[-78,-6]]:[[0,76],[78,-4],[34,-4],[34,-80],[-34,-80],[-34,-4],[-78,-4]]).map(([a,b])=>[x+a,y+b+(up?-o:o)*.6])),q,6);label(up?'Going up':'Going down',x,y+168,46,q)}}
 for(const[a,b,y,v,T0]of MAP.spin||[])if(vis(a,y-60,b-a,120)){const w=TAU/T0,o=-v/w*Math.cos(T*w),s=Math.sin(T*w),r=(b-a);rect(g,a,y-2,r,30,'#c9a23a',14,6);g.save();g.beginPath();g.roundRect(a+3,y+1,r-6,24,11);g.clip();for(let x=a+((o%110)+110)%110-110;x<b;x+=110)poly(g,'#6b4a1c',[x,y],[x+46,y],[x+46+18*s,y+13],[x+46,y+28],[x,y+28],[x+18*s,y+13]);g.restore();bx(g,a+10,y+1,r-20,5,'#fff0b0')}}
Object.assign(SFX,{
 magnet(){thump(64,.5,1);tone(90,46,.7,'sawtooth',.2);hiss(.4,900,.4,300,2);bell(150,.9,.2,.05,1.7,3);wob(120,124,1.4,'square',.05,17,30,.1)},
 haunt(){for(const[f,d]of[[196,0],[233,.02],[277,.04]]){wob(f,f*.94,1.7,'triangle',.16,5,14,d);wob(f*2,f*1.9,1.5,'sine',.07,6,20,d+.05)}hiss(1.6,700,.25,200,1,0,.4);thump(58,.8,.7)}});
Object.assign(LOUD,{magnet:.9,haunt:1});
