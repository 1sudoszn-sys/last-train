// ---------- sound. Everything you hear is made here from oscillators and noise. Nothing is downloaded. ----------
let ac=null,muted=lget('lt-mute','')==='1',OUT=null,T0=0,PV=1,NOISE,CRACK;
const BUS={},hz=n=>440*2**((n-69)/12);
// sounds go through a tunnel echo and a filter that muffles the world, then a limiter so nothing ever crackles. Menu sounds skip the filter.
function wire(){const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g},sr=ac.sampleRate,buf=(s,ch,f)=>{const b=ac.createBuffer(ch,sr*s|0,sr);for(let c=0;c<ch;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=f(i/sr,i,d)}return b};
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-14;lim.knee.value=10;lim.ratio.value=14;lim.attack.value=.002;lim.release.value=.18;BUS.out=gain(noSound()?0:.62,ac.destination);lim.connect(BUS.out);
 BUS.lp=ac.createBiquadFilter();BUS.lp.type='lowpass';BUS.lp.frequency.value=20000;BUS.lp.connect(lim);BUS.fx=gain(+$('volFx').value,BUS.lp);BUS.ui=gain(+$('volUi').value,lim);BUS.lpm=ac.createBiquadFilter();BUS.lpm.type='lowpass';BUS.lpm.frequency.value=20000;BUS.lpm.connect(BUS.out);BUS.mus=gain(0,BUS.lpm);BUS.duck=gain(1,BUS.mus);
 NOISE=buf(2,1,()=>Math.random()*2-1);let k=0;CRACK=buf(2,1,()=>{if(Math.random()<26/sr)k=(Math.random()<.5?-1:1)*(.3+Math.random()*.7);k*=.93;return k*(Math.random()*.6+.7)});
 const e=ac.createConvolver();e.buffer=buf(1.1,2,t=>(Math.random()*2-1)*Math.exp(-t*5.2));e.connect(BUS.fx);BUS.wet=gain(.16,e);TRACKS.forEach(load)}
function wake(){try{if(!ac){ac=new AudioContext({latencyHint:'interactive'});wire()}if(ac.state!=='running'&&!document.hidden)ac.resume()}catch{}}
for(const e of['pointerup','keydown','touchend'])addEventListener(e,()=>wake(),{passive:true});
document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden){ac.suspend();for(const k of TRACKS)k.a.pause()}else ac.resume()}});
// ---------- building blocks: w is a delay, a is how long it takes to swell ----------
function env(d,v,w,a){const g=ac.createGain(),t=T0+w;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(d,a+.02));g.connect(OUT);return g}
function tone(f,f2,d,type,v,w=0,a=.004){const o=ac.createOscillator(),t=T0+w;o.type=type;o.frequency.setValueAtTime(f*PV,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f2*PV),t+d);o.connect(env(d,v,w,a));o.start(t);o.stop(t+d+.03);return o}
function hiss(d,f,v,f2=f,q=1,w=0,a=.003,src=NOISE,type='bandpass'){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),t=T0+w;s.buffer=src;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f*PV,t);b.frequency.exponentialRampToValueAtTime(f2*PV,t+d);s.connect(b).connect(env(d,v,w,a));s.start(t,Math.random()*1.5);s.stop(t+d+.03)}
const crack=(d,f,v,w=0,a=.003,q=.6)=>hiss(d,f,v,f,q,w,a,CRACK),thump=(f,d,v,w=0)=>tone(f,f*.28,d,'sine',v,w,.002),
 // struck metal and glass
 bell=(f,d,v,w=0,r=2.76,m=1.6)=>{const o=tone(f,f,d,'sine',v,w,.002),k=ac.createOscillator(),g=ac.createGain(),t=T0+w;k.frequency.value=f*r*PV;g.gain.setValueAtTime(f*m,t);g.gain.exponentialRampToValueAtTime(1,t+d*.7);k.connect(g).connect(o.frequency);k.start(t);k.stop(t+d+.03)},
 // a pitch that wobbles
 wob=(f,f2,d,type,v,r,depth,w=0,a=.01)=>{const o=tone(f,f2,d,type,v,w,a),k=ac.createOscillator(),g=ac.createGain(),t=T0+w;k.frequency.value=r;g.gain.value=depth;k.connect(g).connect(o.detune);k.start(t);k.stop(t+d+.03)},
 // a voice-like sound: a buzz shaped by the mouth
 VOWEL={a:[800,1200,2600],o:[480,880,2400],e:[520,1850,2500],i:[300,2300,3000],u:[330,760,2300]},
 vox=(f,f2,d,v,m='a',w=0,a=.02)=>{const o=ac.createOscillator(),t=T0+w,e=env(d,v*3.4,w,a);o.type='sawtooth';o.frequency.setValueAtTime(f*PV,t);o.frequency.exponentialRampToValueAtTime(f2*PV,t+d);VOWEL[m].forEach((q,i)=>{const b=ac.createBiquadFilter(),g=ac.createGain();b.type='bandpass';b.frequency.value=q;b.Q.value=9;g.gain.value=[1,.6,.25][i];o.connect(b).connect(g).connect(e)});o.start(t);o.stop(t+d+.03)},
 run=(l,gap,d,type,v,w=0)=>l.forEach((n,i)=>tone(hz(n),hz(n),d,type,v,w+i*gap)),
 crowd=(d,v,m='a',w=0)=>{for(let i=0;i<7;i++){const f=130+i*31+Math.random()*24;vox(f,f*(1.05+Math.random()*.12),d*(.7+Math.random()*.3),v*.3,m,w+Math.random()*.12,d*.18)}hiss(d,1300,v*.35,1700,.7,w,d*.2)},
 claps=(d,v,w=0)=>{for(let i=0;i<d*26;i++)hiss(.05,1100+Math.random()*900,v*(.3+Math.random()*.5),1300,1.4,w+Math.random()*d)},
 // everything inside goes through a fuzz box
 fuzz=(k,f)=>{const s=ac.createWaveShaper(),o=OUT,c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*k);s.curve=c;s.connect(o);OUT=s;f();OUT=o};
// how loud something is from where you are, and which side it is on
const mine=()=>G?.ps.find(p=>p.id===me);
function ear(at){const m=mine();if(at===m||at.id&&at.id===me)return[1,0];if(!G)return[1,0];const o=m&&!m.out?m:{x:G.cx,y:G.cy},d=Math.hypot(at.x-o.x,(at.y-o.y)*1.3);return d>3600?[0,0]:[.85/(1+(d/850)**2),num((at.x-G.cx)/(VW/2),-1,1)*.7]}
const LASTS=new Map();let LATELY=[];
// play a sound. With a place it happens in the world; without one it is part of the menus and screen
function sfx(n,at,v=1,wait=0){if(G?.quiet)return;const f=SFX[n];if(!f||!ac||muted||ac.state!=='running')return;const t=ac.currentTime,k=n+(at?.id??''),own=!at||at.id===me;if(t+wait-(LASTS.get(k)??-9)<.04)return;let a=1,pan=0;if(at){[a,pan]=ear(at);if(a<.03)return}
 if(!own){LATELY=LATELY.filter(x=>x>t-.25);if(LATELY.length>12)return;LATELY.push(t)}LASTS.set(k,t+wait);
 const g=ac.createGain();g.gain.value=a*v*(LOUD[n]??1);let o=g;if(pan){o=ac.createStereoPanner();o.pan.value=pan;g.connect(o)}o.connect(at?BUS.fx:BUS.ui);if(at)o.connect(BUS.wet);
 const s=[OUT,T0,PV];OUT=g;T0=t+wait;PV=at?.95+Math.random()*.1:1;try{f(at)}finally{[OUT,T0,PV]=s}}
// the beat dips under the biggest hits
const duck=(v,d)=>{const q=BUS.duck.gain,t=T0;q.cancelScheduledValues(t);q.setTargetAtTime(v,t,.01);q.setTargetAtTime(1,t+d*.4,d*.4)};
const TRICK={n:0,t:-9},UP=[0,3,5,7,10,12,15,17,19,22,24],DROP=[.05,.13,.2,.26,.31,.35];
const SFX={
 glitch(){fuzz(5,()=>{for(let i=0;i<5;i++)tone([90,1400,220,2600,60][i],[70,300,1900,140,45][i],.026,'square',.05,i*.028)});hiss(.13,5200,.3,900,.7);for(let i=0;i<9;i++)tone(1250+i%3*180,1200,.012,'square',.035,.17+i*.042)},
 // ---- menus ----
 hover(){tone(1500,1700,.03,'sine',.05)},
 click(){tone(620,250,.06,'square',.05);hiss(.02,4200,.2)},
 move(){tone(330,495,.06,'square',.05);hiss(.02,2600,.12)},
 open(){hiss(.16,700,.22,3200,1.2,0,.05);tone(392,588,.12,'triangle',.08,.04)},
 shut(){hiss(.14,2800,.2,600,1.2);tone(520,300,.1,'triangle',.08)},
 back(){tone(440,220,.14,'square',.05);hiss(.12,1800,.18,500)},
 key(){hiss(.018,3600+Math.random()*1400,.3);tone(900+Math.random()*200,700,.025,'square',.03)},
 erase(){hiss(.03,1500,.25);tone(420,260,.04,'square',.04)},
 slider(){tone(700,760,.03,'triangle',.08)},
 error(){fuzz(3,()=>{tone(196,185,.14,'sawtooth',.07);tone(147,138,.24,'sawtooth',.08,.13)})},
 copy(){hiss(.03,3000,.2);run([79,86],.07,.12,'triangle',.09,.03)},
 room(){hiss(.35,400,.25,1800,1,0,.2);run([57,64,69,76],.08,.3,'triangle',.09,.05)},
 join(){run([64,71,76],.07,.16,'square',.05);hiss(.1,900,.2,2400)},
 leave(){run([71,64,57],.08,.18,'square',.05)},
 okay(){hiss(.04,2200,.25);run([72,79],.06,.14,'square',.05)},
 lock(){hiss(.05,1800,.4);thump(180,.22,.35);tone(300,1400,.2,'sawtooth',.05);bell(1175,.6,.1,.13);crack(.2,4000,.3,.1)},
 unlock(){tone(640,260,.14,'square',.06);hiss(.05,1200,.25)},
 tick(){tone(880,880,.06,'square',.06);thump(140,.1,.2)},
 doors(){bell(659,.7,.12,0,2,.6);bell(523,.9,.12,.2,2,.6);hiss(.55,2400,.24,500,.8,.42,.1);thump(120,.2,.45,.95);hiss(.05,900,.35,900,1,.95)},
 dial(){hiss(.015,3000,.3);tone(560,620,.04,'square',.05)},
 glitch(){fuzz(5,()=>{for(let i=0;i<5;i++)tone([90,1400,220,2600,60][i],[70,300,1900,140,45][i],.026,'square',.05,i*.028)});hiss(.13,5200,.3,900,.7);for(let i=0;i<9;i++)tone(1250+i%3*180,1200,.012,'square',.035,.17+i*.042)},
 flip(){hiss(.03,900,.45);thump(150,.09,.3);hiss(.1,2400,.18,900,2,.05);hiss(.025,1400,.4,1400,1,.17);thump(190,.08,.3,.17)},
 pause(){tone(700,90,.32,'sawtooth',.06);hiss(.05,1200,.3);thump(150,.1,.3,.04)},
 resume(){tone(110,680,.22,'sawtooth',.06);hiss(.04,1600,.3,1600,1,.2)},
 again(){for(let i=0;i<6;i++)tone(500+i*220,900+i*260,.045,'sawtooth',.045,i*.035);hiss(.24,1500,.2,4800)},
 hop(){tone(240,560,.14,'triangle',.12);vox(210,300,.12,.06,'e',.01)},
 unmute(){run([67,74],.06,.1,'triangle',.1)},
 // ---- the race itself ----
 count(){tone(392,392,.16,'square',.07);tone(784,784,.1,'sine',.08);thump(110,.2,.4)},
 go(){for(const n of[67,71,74,79])tone(hz(n),hz(n),.5,'sawtooth',.035);thump(150,.5,.6);hiss(.5,5000,.3,1500,.6);crowd(.6,.14,'o',.02);duck(.4,.5)},
 lap(){run([72,76,79,84],.07,.24,'triangle',.1);hiss(.3,6000,.1,6000,1,.1)},
 best(){run([72,76,79,84,88,91],.065,.34,'square',.045);run([60,64,67],.13,.4,'triangle',.08);claps(.9,.16,.25);crowd(.8,.16,'a',.2)},
 bell(){for(let i=0;i<4;i++)bell(i%2?587:784,.3,.12,i*.19,1.5,.9);hiss(.8,300,.2,500,.8,.1,.4)},
 horn(){fuzz(2,()=>{for(const f of[233,277,349]){tone(f,f,.2,'sawtooth',.06);tone(f,f*.97,.55,'sawtooth',.07,.26,.03)}});hiss(.7,1200,.08,900,.6)},
 clack(){hiss(.03,1700,.5,1700,3);thump(120,.07,.4);hiss(.03,1500,.4,1500,3,.07);thump(105,.07,.3,.07)},
 trainhit(){thump(120,.5,.8);hiss(.25,600,.7,200,.6);bell(190,.7,.2,0,1.41,3);duck(.4,.4)},
 railzap(){fuzz(5,()=>{for(let i=0;i<5;i++)tone(90+Math.random()*60,1400+Math.random()*900,.05,'sawtooth',.1,i*.05)});crack(.4,3500,1)},
 win(){run([60,64,67,72,76,79],.075,.5,'sawtooth',.045);run([48,55,60],.15,.6,'square',.05);claps(1.5,.2,.2);crowd(1.3,.24,'a',.15);duck(.5,1)},
 lose(){run([67,65,63,60],.15,.3,'triangle',.12);vox(150,95,.6,.12,'o',.5)},
 champ(){[[60,64,67],[65,69,72],[67,71,74],[72,76,79,84]].forEach((c,i)=>c.forEach(n=>tone(hz(n),hz(n),i>2?1.4:.22,'sawtooth',.05,i*.2)));thump(130,.5,.6,.6);claps(2.4,.24,.5);crowd(2.2,.3,'a',.5);for(let i=0;i<5;i++){tone(500,2400,.22,'sine',.05,.8+i*.27);crack(.35,3000,.5,1+i*.27)}duck(.3,1.6)},
 beaten(){run([67,63,60,55,51],.17,.42,'triangle',.12);crowd(1,.12,'o',.6)},
 out(){tone(520,70,.5,'sawtooth',.09);hiss(.4,2600,.3,300);thump(140,.3,.5,.36);bell(330,.3,.06,.36)},
 outme(){fuzz(3,()=>tone(440,48,.85,'sawtooth',.12));thump(110,.6,.8,.1);hiss(.7,3200,.35,160);vox(220,90,.6,.2,'a',.05);duck(.2,1)},
 danger(){tone(932,880,.06,'square',.08);tone(466,440,.08,'square',.06)},
 alarm(){for(let i=0;i<3;i++)fuzz(2,()=>tone(330,660,.3,'sawtooth',.09,i*.34));thump(80,.6,.5)},
 lead(){run([79,83,86],.05,.16,'square',.05);hiss(.12,3000,.15,6000)},
 lost(){run([74,69],.09,.16,'square',.05)},
 pass(){hiss(.26,500,.6,2400,1.4,0,.11);tone(190,120,.24,'sawtooth',.04,0,.08)},
 // ---- moving ----
 step_stone(){hiss(.035,900,.5,500,1.2);thump(120,.05,.3)},
 step_metal(){hiss(.03,2100,.4,1500,4);bell(420,.08,.1,0,1.7,1.4);thump(150,.05,.2)},
 step_train(){thump(95,.08,.4);bell(260,.12,.12,0,1.41,1.8);hiss(.03,1300,.3)},
 step_strip(){hiss(.03,1500,.35);tone(700,980,.06,'triangle',.1)},
 step_wood(){thump(190,.05,.45);hiss(.03,1100,.35,700,2);tone(420,300,.03,'triangle',.16)},
 step_grass(){hiss(.06,2600,.3,1500,.8);thump(110,.05,.3)},
 splash(){hiss(.22,900,.55,2600,1.2);hiss(.3,3800,.2,1800,.8,.05);tone(200,520,.1,'sine',.2,.03)},
 step_goo(){hiss(.09,500,.55,1500,3);tone(150,330,.07,'sine',.22)},
 step_wall(){hiss(.03,1700,.5,900,1.5);thump(170,.05,.3)},
 jump(){tone(250,560,.13,'triangle',.18);hiss(.08,900,.24,2200)},
 long(){tone(230,680,.18,'triangle',.18);hiss(.18,700,.34,2800,1,0,.03)},
 pad(){tone(300,1300,.24,'square',.07);tone(150,650,.2,'triangle',.16);bell(1568,.3,.05,.06)},
 kick(){tone(400,900,.12,'triangle',.17);hiss(.14,1400,.3,3600)},
 wallkick(){hiss(.05,1100,.5);thump(170,.1,.35);tone(320,760,.13,'triangle',.16,.015)},
 sky(){hiss(.1,2600,.4,900);tone(720,380,.09,'square',.07);thump(210,.08,.22)},
 land(){thump(120,.12,.45);hiss(.07,650,.45,300)},
 landwood(){thump(150,.12,.5);tone(330,210,.07,'triangle',.25);hiss(.06,1200,.3,600,1.5)},
 vine(){hiss(.16,1500,.5,3600,1);tone(210,340,.16,'sawtooth',.07);tone(330,190,.14,'triangle',.16,.12);hiss(.2,4200,.2,2200,.8,.1)},
 landmetal(){thump(130,.12,.35);bell(310,.22,.16,0,1.53,2.2);hiss(.05,1800,.3,900)},
 splat(){hiss(.18,420,.7,1500,2.5);tone(120,300,.13,'sine',.3);tone(260,130,.1,'sine',.2,.08)},
 slam(){thump(105,.34,.85);hiss(.2,480,.7,160,.7);crack(.22,1200,.7,.03)},
 hero(){thump(85,.6,1);hiss(.4,700,.8,120,.6);crack(.45,900,1,.04);bell(98,.7,.2,0,1.41,2);duck(.45,.4)},
 skid(){hiss(.2,2500,.45,1500,3);tone(1250,820,.16,'sawtooth',.03)},
 slide(){hiss(.16,1100,.45,2300,1.1);thump(150,.07,.25)},
 dive(){tone(900,230,.2,'sine',.13);hiss(.24,2600,.3,700,1.2,0,.04)},
 head(){thump(260,.1,.45);hiss(.04,1000,.4);vox(260,180,.09,.1,'o',.01)},
 thud(){thump(130,.16,.6);hiss(.09,520,.6,250);bell(180,.2,.08,0,1.41,1.5)},
 shoot(){tone(420,1500,.1,'square',.07);hiss(.13,1600,.35,4600,1.4);hiss(.02,2600,.4)},
 hook(){bell(880,.2,.18,0,1.9,2);hiss(.03,3400,.5);tone(190,330,.12,'triangle',.18,.02)},
 'switch'(){bell(1046,.22,.17,0,1.9,2);tone(300,800,.16,'sawtooth',.06);hiss(.16,900,.4,3400,1.2)},
 miss(){hiss(.03,1800,.35);tone(360,190,.1,'square',.06);hiss(.12,3600,.2,1200,2,.04)},
 clank(){bell(620,.16,.2,0,1.33,3);hiss(.03,2600,.4);hiss(.12,3600,.2,1200,2,.05)},
 letgo(){hiss(.14,800,.4,2600,1.1);tone(330,520,.09,'triangle',.12)},
 flashup(){hiss(.13,1400,.5,6200,1.2);tone(300,1900,.14,'sawtooth',.06);tone(90,210,.12,'sine',.35);bell(2637,.16,.05,.05)},
 flashdown(){hiss(.14,6000,.5,500,1.2);tone(1900,120,.17,'sawtooth',.07);tone(170,45,.18,'sine',.4)},
 skate(){hiss(.13,2300,.34,5200,2.2);tone(3100,3900,.07,'sine',.02)},
 slope(){thump(120,.22,.8);hiss(.5,900,.6,4800,1);tone(180,900,.34,'sawtooth',.06,0,.05)},
 sway(){hiss(.16,900,.42,3400,1.1);hiss(.12,3000,.24,700,1.4,.1);tone(520,210,.16,'sine',.16)},
 flash(){hiss(.09,5200,.5,1200,1.2);tone(2400,260,.12,'sawtooth',.07);tone(140,60,.1,'sine',.35);bell(2093,.16,.05,.05)},
 ignite(){thump(140,.16,.5);hiss(.2,400,.6,1500,.8)},
 empty(){for(let i=0;i<3;i++)hiss(.05,600-i*120,.45,300,1,i*.075);tone(220,80,.22,'sawtooth',.06)},
 spin(){for(let i=0;i<3;i++)tone(i%2?1500:320,i%2?300:1500,.06,'sawtooth',.06,i*.06);hiss(.25,2200,.35,5200,1.6)},
 wallrun(){hiss(.22,1300,.5,3000,1.4);tone(260,820,.22,'sawtooth',.05)},
 max(){fuzz(2,()=>tone(170,1500,.3,'sawtooth',.09));hiss(.6,1400,.6,5200,.8);thump(120,.4,.7);bell(1568,.5,.07,.12);duck(.6,.3)},
 unmax(){tone(760,190,.3,'sawtooth',.06);hiss(.3,2600,.25,500)},
 hurt(p){const f=250-(p?.ch??0)*37%110;vox(f,f*.55,.22,.26,(p?.ch??0)%2?'o':'a');thump(170,.18,.5);hiss(.09,900,.5,350)},
 up(){tone(260,440,.09,'triangle',.12);hiss(.06,1200,.2,2200)},
 trick(){const n=76+UP[Math.min(UP.length-1,TRICK.n)];run([n,n+7],.055,.16,'triangle',.13);if(TRICK.n>3)bell(hz(n+12),.3,.05,.1);if(TRICK.n>6)hiss(.2,7000,.15,7000,1,.05)},
 launch(){tone(180,900,.24,'triangle',.16);hiss(.26,600,.5,3000,1)},
 refill(){tone(500,1100,.16,'triangle',.1);tone(1000,2200,.16,'sine',.05)},
 // ---- power-ups ----
 tape(){hiss(.03,1700,.45);hiss(.03,1200,.4,1200,1,.05);tone(700,1400,.12,'sine',.1,.04)},
 item(){run([72,79,84],.055,.18,'square',.055);bell(2093,.35,.05,.14)},
 respawn(){tone(600,1200,.1,'sine',.1);hiss(.03,2000,.2)},
 nope(){tone(150,140,.07,'square',.08);tone(150,120,.1,'square',.08,.09)},
 warn(){for(const w of[0,.11,.22])tone(1318,1318,.07,'square',.09,w)},
 dodge(){hiss(.16,1400,.5,5200,1.4);tone(700,1500,.13,'sine',.12)},
 block(){bell(740,.4,.22,0,1.5,3);thump(200,.12,.4);hiss(.05,3000,.4)},
 blast(){thump(110,.4,.8);hiss(.32,1500,.7,200,.6);crack(.4,1600,.8,.03)},
 crate(){hiss(.07,700,.7,350);crack(.18,1500,.9,.02);thump(160,.1,.4)},
 mic(){tone(2500,3300,.16,'sine',.06);hiss(.24,900,.5,3800,1.6);hiss(.02,2000,.5);tone(200,420,.2,'triangle',.14)},
 gum(){wob(170,900,.32,'triangle',.2,26,140);wob(340,1800,.32,'sine',.07,26,140);hiss(.2,700,.25,2400,2,.05)},
 diss(){for(let i=0;i<4;i++)tone(i%2?1500:300,i%2?260:1500,.07,'sawtooth',.075,i*.065);hiss(.3,3200,.3,5200,5,.2);tone(420,900,.2,'square',.04,.2)},
 merch(){hiss(.13,3800,.4,1500,1.6);for(const w of[.09,.19,.29]){thump(170-w*160,.1,.5,w);hiss(.06,620,.5,300,1,w)}},
 swap(){for(let i=0;i<8;i++)tone(300+i*130,520+i*190,.05,'sawtooth',.045,i*.045);tone(620,60,.5,'sine',.2);hiss(.42,3000,.22,500,1,0,.2)},
 bass(){fuzz(2.6,()=>{tone(190,43,.16,'sine',.6);tone(46,31,1.15,'sine',.55,.06)});hiss(.12,1100,.6,300);hiss(.5,220,.5,90,.7);duck(.12,.9)},
 push(){tone(70,520,.16,'sine',.3);thump(95,.9,1,.1);hiss(.8,300,.9,2400,.6,.1,.05);hiss(.5,120,.8,70,.7,.1);duck(.15,.8)},
 star(){run([72,76,79,84,79,84,88,91],.06,.16,'square',.05);bell(1568,.6,.07,.45)},
 c_stop(){for(let i=0;i<4;i++){const w=i*.125;hiss(.012,3000+i*500,.8,3000+i*500,3,w);bell(1500+i*220,.07,.16,w)}hiss(.5,300,.3,2600,1.2,0,.4)},
 c_push(){tone(48,190,.5,'sine',.45,0,.35);wob(120,360,.5,'triangle',.12,11,120,0,.3);hiss(.5,200,.4,1700,1.2,0,.4)},
 perfect(){hiss(.3,6000,.5,500,1,0,.004);bell(1568,.9,.16,0,2,.8);bell(2349,.9,.1,.05,2,.8);tone(900,180,.4,'sine',.2);tone(180,1200,.2,'triangle',.14,.24);duck(.15,.5)},
 card(){hiss(.26,700,.4,4200,1.2);for(let i=0;i<5;i++)hiss(.02,2400-i*260,.5,2400-i*260,3,.1+i*.035);tone(900,260,.22,'triangle',.1,.08)},
 clash(){bell(420,.5,.26,0,1.41,4);thump(140,.4,.9);hiss(.3,2600,.8,300,.7);crack(.35,2600,.9,.03);duck(.4,.4)},
 fizzle(){tone(700,90,.3,'sawtooth',.08);hiss(.25,3000,.35,400)},
 stop(){for(const w of[0,.09,.18]){hiss(.012,4200,.7,4200,3,w);bell(1900,.05,.12,w)}tone(900,40,.7,'sawtooth',.1,.05);bell(98,1.6,.4,.1,1.41,4);hiss(.45,6000,.35,200,.7,.1);duck(.05,1)},
 unstop(){hiss(.012,3600,.7,3600,3);tone(60,700,.2,'sawtooth',.09);hiss(.2,400,.4,4000)},
 c_cero(){fuzz(3,()=>wob(70,340,.33,'sawtooth',.1,31,90,0,.12));crack(.33,3200,.9,0,.1);tone(500,2200,.32,'sine',.05,0,.2)},
 r_cero(){fuzz(4,()=>{tone(2600,180,.4,'sawtooth',.12);tone(1300,90,.42,'square',.06)});hiss(.36,4200,.6,700,.7);thump(150,.3,.7);duck(.4,.4)},
 c_shinra(){hiss(.32,500,.6,4200,1.1,0,.26);tone(120,560,.3,'sawtooth',.08,0,.2);crack(.28,2400,.6,0,.1)},
 r_shinra(){hiss(.7,4200,.9,420,.7);fuzz(3,()=>tone(880,120,.5,'sawtooth',.1));thump(130,.3,.8);duck(.3,.4)},
 c_titan(){crack(.55,3400,1,0,.25);for(let i=0;i<4;i++)tone(2400-i*300,160,.07,'square',.06,.02+i*.12);thump(64,.6,.7);vox(82,118,.55,.22,'a')},
 r_titan(){thump(84,.8,1);fuzz(3,()=>tone(300,44,.6,'sawtooth',.13));hiss(.7,900,.9,160,.6);duck(.15,.7)},
 c_kame(){wob(90,420,.7,'sawtooth',.09,14,60,0,.4);wob(180,840,.7,'sine',.12,14,60,0,.4);hiss(.7,400,.5,3400,1.4,0,.5);for(let i=0;i<9;i++)tone(700+i*110,900+i*140,.05,'sine',.05,.1+i*.06)},
 r_kame(){fuzz(3,()=>{tone(420,62,.9,'sawtooth',.13);tone(211,55,.95,'sawtooth',.13);tone(68,34,1,'sine',.5)});hiss(1,900,.9,260,.5);hiss(.5,5000,.4,1500,.7);duck(.12,1.1)},
 c_purple(){tone(1200,300,.5,'sine',.14,0,.2);tone(75,300,.5,'sine',.3,0,.2);hiss(.48,5000,.35,300,2,0,.4);bell(1396,.3,.06,.36)},
 r_purple(){thump(130,1,1);tone(52,30,1.3,'sine',.55,.04);wob(620,150,.9,'triangle',.12,9,200);hiss(.9,240,.9,1300,.6);bell(2093,1,.06,.05,1.41,2);duck(.1,1.2)},
 c_hado(){hiss(.13,900,.5,2600,1.4,0,.08);tone(180,520,.13,'triangle',.16)},
 r_hado(){tone(640,170,.32,'triangle',.24);hiss(.32,1900,.6,650,1);thump(150,.18,.6);vox(190,130,.2,.12,'o')},
 r_stars(){[91,95,98].forEach((n,i)=>{bell(hz(n),.32,.1,i*.05);hiss(.14,2600,.3,6000,1.6,i*.05)})},
 r_rocket(){thump(74,.45,1);hiss(.7,420,.9,2600,.6);wob(300,900,.5,'triangle',.12,9,60)},
 r_snake(){hiss(.55,5200,.7,6800,1.4,0,.04);for(let i=0;i<9;i++)hiss(.02,3600,.5,3600,3,.05+i*.04)},
 // ---- landing a hit ----
 h_tackle(){thump(150,.18,.7);hiss(.12,620,.8,250);vox(210,120,.14,.16,'u',.02)},
 h_bonk(){bell(520,.3,.26,0,1.33,2);thump(230,.15,.6);tone(300,900,.14,'triangle',.12,.04)},
 h_pounce(){for(let i=0;i<3;i++)hiss(.06,3400,.6,1400,2.4,i*.045);thump(140,.2,.6);fuzz(3,()=>tone(130,75,.24,'sawtooth',.09))},
 h_mosh(){thump(160,.2,.7);hiss(.1,900,.7,300);crowd(.35,.2,'e',.03)},
 h_trip(){hiss(.09,700,.8,300);thump(170,.1,.5);for(let i=0;i<3;i++)thump(260-i*50,.06,.3,.1+i*.07);tone(700,180,.22,'triangle',.12)},
 h_gotcha(){hiss(.03,1500,.8);thump(200,.12,.6);wob(900,160,.3,'triangle',.18,24,160,.03)},
 h_zap(){fuzz(5,()=>{for(let i=0;i<6;i++)tone(200+Math.random()*2400,100+Math.random()*500,.045,'sawtooth',.12,i*.035)});crack(.35,4200,1);thump(120,.25,.6)},
 h_yoink(){tone(300,2100,.16,'square',.09);hiss(.18,900,.5,4200,1.8);thump(210,.1,.5)},
 h_diss(){tone(1700,210,.2,'sawtooth',.12);hiss(.22,3800,.5,600,2);thump(150,.16,.6,.03);crowd(.6,.22,'o',.12)},
 h_big(){thump(100,.6,1);hiss(.5,1300,.9,150,.6);crack(.55,1100,1,.04);duck(.3,.5)},
 h_small(){thump(150,.26,.8);hiss(.2,1900,.7,350,.8);tone(900,120,.2,'sawtooth',.08)},
 h_star(){for(const[n,w]of[[91,0],[98,.05],[86,.1]])bell(hz(n),.35,.13,w);thump(190,.15,.6)},
 h_bite(){hiss(.03,1300,.9,1300,2);hiss(.03,1700,.8,1700,2,.05);hiss(.25,5200,.4,3000,1.4,.05);thump(170,.12,.5);tone(700,240,.2,'sawtooth',.06,.06)},
 h_fire(){hiss(.35,900,.7,3000,.8);crack(.4,2500,1);vox(330,520,.24,.2,'a',.02);thump(140,.12,.4)},
 h_swap(){tone(220,1100,.12,'square',.08);tone(1100,220,.12,'square',.08,.12);hiss(.24,700,.5,3800,1.4);thump(150,.16,.5,.22);bell(1318,.3,.07,.22)},
 // ---- one for each racer's special move ----
 sp0(){fuzz(5,()=>{for(const w of[0,.13,.26])for(const n of[40,47,52])tone(hz(n),hz(n),.12,'sawtooth',.09,w)});crowd(.7,.24,'e',.04);for(let i=0;i<6;i++)hiss(.07,1300,.35,2600,2,i*.09)},
 sp1(){hiss(.3,400,.8,3200,.9);tone(110,1000,.34,'triangle',.24);thump(130,.35,.9);vox(170,330,.3,.14,'a',.02)},
 sp2(){hiss(.2,400,.5,5000,3,0,.15);wob(180,1500,.24,'sine',.2,18,120);hiss(.03,1500,.6,1500,1,.24);wob(1500,240,.36,'sine',.16,18,120,.24);bell(1175,.4,.08,.26)},
 sp3(){for(const w of[0,.09]){hiss(.015,3800,.8,3800,2,w);hiss(.02,2200,.6,2200,2,w+.03)}for(const n of[74,77,81])wob(hz(n),hz(n)*.98,.9,'sine',.07,5,22,.08,.2);hiss(.8,3000,.25,7000,1,.08,.3)},
 sp4(){fuzz(2,()=>tone(700,30,.5,'sawtooth',.13));hiss(.45,4800,.4,120,.8);hiss(.02,1500,.8,1500,1,.5);thump(90,.12,.7,.5)},
 sp5(){run([67,71,74,79,83,86],.05,.5,'sine',.08);hiss(.8,600,.35,2400,.7,0,.35);for(const n of[55,62])tone(hz(n),hz(n),.8,'triangle',.08,0,.25)},
 sp6(){for(let i=0;i<9;i++)tone(2500+Math.random()*1500,3600+Math.random()*1400,.045,'sine',.07,.04+i*.06);for(let i=0;i<8;i++)hiss(.035,700+i*90,.5,500,1.4,i*.05);hiss(.5,300,.6,1900,.8,0,.06);tone(130,62,.5,'triangle',.3)},
 sp7(){for(const w of[0,.13]){hiss(.02,2600,.7,2600,3,w);thump(210,.05,.4,w)}hiss(.45,6000,.5,240,.7,.16);for(const[n,w]of[[64,.3],[71,.4],[76,.5]])bell(hz(n),.5,.1,w)},
 sp8(){fuzz(3,()=>{tone(60,140,.16,'sawtooth',.14);tone(90,760,.4,'sawtooth',.14,.1)});hiss(.5,700,.7,5200,.8,.08);hiss(.05,1200,.9,400,1,.12);thump(120,.4,.9,.12);duck(.5,.4)},
 sp9(){hiss(.02,4800,.8,4800,2);hiss(.03,3200,.5,3200,1,.05);hiss(.6,300,.9,1800,.6,.08,.07);thump(95,.4,.7,.1);crack(.6,2400,1,.12)},
 sp10(){crack(.65,4200,.9,0,.3);tone(300,1700,.62,'sawtooth',.045,0,.5);fuzz(4,()=>tone(2600,70,.2,'sawtooth',.14,.65));hiss(.16,5200,1,1500,.6,.65);thump(80,1,1,.67);hiss(1.1,260,.9,80,.7,.7)},
 sp11(){for(const f of[196,197.6,294])wob(f,f*.72,1,'sine',.13,4.2,150,0,.12);bell(130,1.4,.2,0,1.41,3);wob(880,520,.9,'triangle',.05,7,260,.05,.2)},
 sp12(){thump(82,1,1);hiss(.8,340,1,70,.6);crack(.95,700,1,.05);for(let i=0;i<8;i++){thump(150-i*8,.12,.55*(1-i*.09),.08+i*.08);hiss(.08,520,.5*(1-i*.08),250,1,.08+i*.08)}duck(.2,.8)},
 sp13(){hiss(.03,1800,.8,1800,2);thump(190,.08,.5,.03);run([60,67,72],.05,.08,'square',.04,.14);thump(74,.5,1,.45);hiss(.6,500,.9,2600,.6,.45);wob(300,900,.55,'triangle',.12,9,60,.5)},
 sp14(){hiss(.5,800,.6,3400,1.2,0,.04);tone(420,150,.4,'sawtooth',.06);run([50,53,56],.09,.1,'triangle',.18,.05)},
 sp15(){[84,88,91,96].forEach((n,i)=>bell(hz(n),.4,.1,i*.045));hiss(.4,2600,.45,7000,1.2);tone(600,2000,.22,'sine',.1)},
 sp16(){hiss(.65,5400,.8,7000,1.3,0,.08);for(let i=0;i<14;i++)hiss(.014,3300,.7,3300,3,.08+i*.036);tone(180,120,.3,'triangle',.12)},
 sp17(){fuzz(4,()=>wob(95,190,.3,'sawtooth',.13,28,260,0,.05));hiss(.3,700,.6,3000,1,.14);tone(200,820,.24,'triangle',.16,.14)},
 sp18(){[0,.16,.36,.62].forEach((w,i)=>{hiss(.015,3600-i*600,.8,3600-i*600,3,w);bell(1300-i*230,.07,.14,w)});tone(640,70,.95,'sine',.2);hiss(.9,2600,.3,200,.8,0,.2);for(const n of[45,52])wob(hz(n),hz(n)*.94,1,'triangle',.1,2.4,40,.1,.3)},
 sp19(){for(const n of[64,71,76,80])vox(hz(n),hz(n),.95,.07,'a',0,.25);[88,92,95,100].forEach((n,i)=>bell(hz(n),.7,.08,.1+i*.08,2,.8))},
 sp20(){fuzz(3,()=>{for(const w of[0,.1,.2])tone(52,70,.08,'sawtooth',.13,w);tone(60,210,.5,'sawtooth',.14,.3)});for(const w of[.55,.72])for(const f of[523,659])tone(f,f,.11,'square',.05,w);hiss(.4,500,.4,1600,.8,.3)},
 sp21(){for(let i=0;i<12;i++)hiss(.018,2600+i*120,.55,2600+i*120,2,i*.02);hiss(.08,1800,.5,4200,1.4,.26);bell(1760,.45,.12,.32);run([72,79],.06,.14,'square',.05,.32)},
 sp22(){for(let i=0;i<5;i++)hiss(.06,3800-i*320,.8,5200,1,i*.03);thump(70,.6,1,.12);fuzz(3,()=>{tone(150,82,.5,'sawtooth',.2,.16);tone(196,104,.42,'sawtooth',.12,.2)});vox(120,210,.36,.3,'o',.16);for(const w of[.62,.76,.9])thump(120,.09,.7,w)},
 ready(){run([79,86,91],.05,.22,'triangle',.11);bell(2349,.5,.07,.1)},
 end(){tone(620,250,.18,'triangle',.13);hiss(.16,2600,.25,700)},
 fading(){tone(988,988,.05,'square',.06);tone(988,988,.05,'square',.06,.12)},
 clear(){tone(300,900,.16,'sine',.14);hiss(.16,800,.25,4200)},
 halobreak(){for(let i=0;i<7;i++)bell(1400+Math.random()*2200,.25,.09,i*.03);hiss(.25,6000,.5,2500);thump(200,.14,.5)},
 pulse(){thump(120,.14,.55);hiss(.04,6000,.14)},
 spark(){const n=[72,76,79,84,88,84,79,76][SEEN.sp++%8];tone(hz(n),hz(n),.09,'square',.06)},
 // ---- the subway ----
 drip(){tone(900+Math.random()*700,1900+Math.random()*600,.05,'sine',.2);tone(700,1200,.05,'sine',.08,.11)},
 far(){hiss(3,140,.9,90,.7,0,1.3);for(let i=0;i<6;i++)thump(90,.08,.15,.9+i*.2)},
 chime(){bell(659,.9,.14,0,2,.5);bell(523,1.2,.14,.32,2,.5)},
 squeak(){for(const w of[0,.09,.2])tone(2300,3000,.05,'sine',.12,w)},
 pipe(){bell(240+Math.random()*120,.8,.2,0,1.71,2.4);hiss(.5,3600,.12,2600,1,.1)},
 flicker(){fuzz(3,()=>{for(let i=0;i<4;i++)tone(120,120,.03+Math.random()*.04,'square',.08,i*.08+Math.random()*.04)})},
 // ---- the jungle ----
 bird(){const f=1500+Math.random()*1300,n=2+Math.random()*4|0;for(let i=0;i<n;i++)tone(f*(1+i%2*.2),f*(1.5-i%3*.2),.07,'sine',.13,i*.11)},
 parrot(){for(const w of[0,.16])fuzz(2.5,()=>tone(1500,820,.12,'sawtooth',.09,w));hiss(.1,2500,.14,1500,3,.02)},
 croak(){for(let i=0;i<5;i++)fuzz(3,()=>tone(150,115,.035,'sawtooth',.16,i*.05))},
 howl(){for(let i=0;i<4;i++)vox(300+i*38,430+i*48,.13,.12,i%2?'o':'u',i*.19)},
 leaves(){hiss(.5,3200,.22,5200,.7,0,.15);hiss(.4,4600,.14,2600,.8,.35,.12)},
 bubble(){tone(170+Math.random()*120,420+Math.random()*200,.09,'sine',.25);tone(300,130,.05,'sine',.1,.09)}};
// every racer has a short tag of their own, heard when you point at them and louder when you lock in
const TAGS=[[0,7,12],[12,10,7],[0,3,7,10],[7,0,12],[0,12,7,15],[0,5,3],[15,12,7],[3,7,3,0]];
CH.forEach((_,i)=>{SFX['tag'+i]=()=>{const l=TAGS[(i*3)%8],k=57+i*5%12,s=i%6,g=[.075,.09,.06][i%3];l.forEach((n,j)=>{const f=hz(k+n+(s===4?-24:0)),w=j*g;if(s===0)bell(f*2,.32,.14,w);else if(s===1)tone(f,f,.13,'square',.075,w);else if(s===2)fuzz(2,()=>tone(f,f*1.01,.14,'sawtooth',.08,w));else if(s===3)tone(f*2,f*2,.22,'triangle',.17,w);else if(s===4)fuzz(2.4,()=>tone(f*1.3,f,.24,'sine',.3,w));else vox(f*.5,f*.5,.15,.18,'aoeiu'[j%5],w,.01)});hiss(.03,2400+i*130,.25)}});
// what the words that pop up over a hit sound like
const HITS={'Dodged!':'dodge','Blocked!':'block','Tackled!':'h_tackle','Bonk!':'h_bonk','Flattened!':'h_big','Pounced!':'h_pounce','Moshed!':'h_mosh','Tripped!':'h_trip','Slowed!':'h_trip','Spun out!':'h_trip','Gotcha!':'h_gotcha','Zapped!':'h_zap','Yoink!':'h_yoink','Dissed!':'h_diss','Obliterated!':'h_big','Blasted!':'h_small','Star struck!':'h_star','Bitten!':'h_bite','Hot feet!':'h_fire','Switched!':'h_swap'};
// how much to turn each sound up or down so they sit together. Measured, not guessed. ~ marks the ones that last
const LOUD={glitch:1,c_shinra:.59,r_shinra:.25,c_titan:.34,r_titan:.18,hover:1.7,click:1.27,move:2.02,open:1.58,shut:1.74,back:1.95,key:.69,erase:.88,slider:1.62,error:.8,copy:1.78,room:.88,join:1.72,leave:1.88,okay:1.6,lock:.78,unlock:2.02,tick:.99,doors:.35,dial:1.16,flip:.72,pause:.68,resume:2.75,again:1.74,hop:1.82,unmute:1.86,count:.52,go:.47,lap:2.14,best:2.51,bell:.94,horn:1.07,clack:.25,trainhit:.49,railzap:1.27,win:2.11,lose:3.16,champ:.48,beaten:2.82,out:.52,outme:.47,danger:1.91,alarm:.36,lead:1.46,lost:2.11,pass:.77,step_stone:.57,step_metal:.71,step_train:.38,step_strip:1.16,step_wood:.43,step_grass:.52,splash:.72,step_goo:.69,step_wall:.59,jump:1.36,long:1.02,pad:.99,kick:1.27,wallkick:.65,sky:.88,land:.48,landwood:.45,vine:1,landmetal:.55,splat:.86,slam:.22,hero:.24,skid:1.33,slide:.88,dive:.84,head:.81,thud:.47,shoot:1.23,hook:.69,'switch':.82,miss:1.7,clank:.82,letgo:1.64,flash:.75,flashup:0.75,flashdown:0.75,skate:.5,slope:.8,ignite:.38,empty:2.99,spin:1.58,wallrun:1.57,max:.24,unmax:1.5,hurt:.48,up:2.21,trick:1.15,launch:1,refill:1.97,tape:2.11,item:2.07,respawn:.94,nope:1.7,warn:3.8,dodge:1.53,block:.55,blast:.34,crate:.84,mic:1.84,gum:1.53,diss:2.66,merch:1.01,swap:1.19,bass:.43,push:.32,star:2.45,stop:.75,unstop:2.57,c_cero:.84,r_cero:.29,c_kame:.81,r_kame:.26,c_purple:.47,r_purple:.31,c_hado:1.38,r_hado:.54,r_stars:1.2,r_rocket:.4,r_snake:.48,h_tackle:.61,h_bonk:.68,h_pounce:.5,h_mosh:.58,h_trip:1.08,h_gotcha:.81,h_zap:.48,h_yoink:1.15,h_diss:.71,h_big:.36,h_small:.44,h_star:.69,h_bite:.85,h_fire:.93,h_swap:.88,sp0:.81,sp1:.27,sp2:1.17,sp3:.89,sp4:.62,sp5:.98,sp6:1.04,sp7:.85,sp8:.26,sp9:.33,sp10:.17,sp11:.6,sp12:.3,sp13:1.19,sp14:1.27,sp15:.93,sp16:.37,sp17:.62,sp18:.88,sp19:1.04,sp20:.73,sp21:1.46,sp22:.39,ready:1.19,end:1.07,fading:3.43,clear:1.15,halobreak:.43,pulse:.53,spark:2.02,drip:.62,far:.28,chime:.31,squeak:.6,pipe:.23,flicker:.3,bird:.65,parrot:.49,croak:.32,howl:.51,leaves:.26,bubble:.44,tag0:.61,tag1:1.23,tag2:.85,tag3:.67,tag4:.15,tag5:1.27,tag6:.58,tag7:1.14,tag8:.9,tag9:.66,tag10:.16,tag11:1.04,tag12:.6,tag13:1.14,tag14:.87,tag15:.7,tag16:.15,tag17:1.17,tag18:.51,tag19:1.12,tag20:.87,tag21:.65,tag22:.14,'~wind':.08,'~rush':.12,'~slide':.15,'~grind':.07,'~boost':.19,'~swing':.15,'~scrape':.12,'~spin':.28,'~kart':.32,'~cloud':.14,'~fire':.31,'~bats':.2,'~ape':.5,'~rocket':.3,'~ghost':.16,'~mosh':.27,'~halo':.12,'~beam':.35,'~laser':.35,'~orb':.26,'~ball':.33,'~snake':.14,'~cable':.15,'~disc':.24,'~train':.27,'~rail':.27,'~falls':.16,'~bugs':.09,'~room':.04,'~hypno':.18,'~slow':.09,'~dread':.21};
// ---------- sounds that last: made when needed, faded and thrown away when not ----------
let SRC=[],WANT={};const ON={};
const osc=(o,type,f,v)=>{const s=ac.createOscillator(),g=ac.createGain();s.type=type;s.frequency.value=f;g.gain.value=v;s.connect(g).connect(o);s.start();SRC.push(s);return s},
 nz=(o,f,q,v,type='bandpass',src=NOISE)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=src;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=v;s.connect(b).connect(g).connect(o);s.start(0,Math.random()*1.5);SRC.push(s);return b},
 // everything put into this pulses
 trem=(o,r,d)=>{const g=ac.createGain(),k=ac.createOscillator(),q=ac.createGain();g.gain.value=1-d/2;k.frequency.value=r;q.gain.value=d/2;k.connect(q).connect(g.gain);k.start();SRC.push(k);g.connect(o);return g},
 glide=(q,v)=>q.setTargetAtTime(v,ac.currentTime,.07);
const LOOPS={
 wind(o){const b=nz(o,500,.8,.9);return x=>glide(b.frequency,300+x*1500)},
 rush(o){nz(o,3400,1.4,.5);const t=trem(o,11,.5);osc(t,'sawtooth',55,.1);osc(t,'sawtooth',55.8,.1)},
 slide(o){const b=nz(o,1800,1.3,.8);nz(o,380,1,.6);return x=>glide(b.frequency,900+x*1700)},
 grind(o){nz(o,3100,9,2);nz(o,1460,8,1.6);nz(o,700,2,.4)},
 boost(o){nz(o,460,.8,1);nz(o,1900,.8,.3);const t=trem(o,23,.6);osc(t,'sawtooth',61,.14)},
 swing(o){const b=nz(o,600,1.6,1);return x=>glide(b.frequency,300+x*1100)},
 scrape(o){nz(o,1500,2,.9);nz(o,600,1.5,.5)},
 spin(o){const s=osc(o,'sawtooth',160,.13),q=osc(o,'triangle',160,.2);nz(o,2400,1,.3,'bandpass',CRACK);return x=>{glide(s.frequency,110+x*330);glide(q.frequency,220+x*660)}},
 kart(o){const t=trem(o,27,.5),a=osc(t,'sawtooth',60,.2),b=osc(t,'square',90,.1);nz(o,420,1,.3);return x=>{glide(a.frequency,50+x*95);glide(b.frequency,75+x*142)}},
 cloud(o){const t=trem(o,3,.5);for(const f of[392,494,587])osc(t,'sine',f,.12);nz(o,900,.5,.3)},
 fire(o){nz(o,1800,.5,1.4,'bandpass',CRACK);nz(o,320,.7,.8)},
 bats(o){const t=trem(o,17,1);nz(t,900,1.2,1.6);nz(trem(o,23,1),1500,2,.8);osc(trem(o,6,1),'sine',3100,.02)},
 ape(o){const t=trem(o,5.4,1);nz(t,150,1,2.2,'lowpass');osc(t,'sine',62,.5)},
 rocket(o){const t=trem(o,31,.5);nz(t,700,.7,1.2);nz(o,2300,1,.3);osc(o,'sawtooth',88,.1)},
 ghost(o){const t=trem(o,4.5,.7);for(const f of[523,622,784])osc(t,'sine',f,.09);nz(o,5200,1,.2)},
 mosh(o){const t=trem(o,10,1);nz(t,1100,1.6,1.2);osc(t,'sawtooth',82,.12)},
 halo(o){const t=trem(o,5.5,.6);osc(t,'sine',1318,.1);osc(t,'sine',1976,.06)},
 beam(o){const t=trem(o,34,.4);for(const f of[55,55.7,82.6])osc(t,'sawtooth',f,.2);nz(o,800,.6,.8);osc(o,'sine',41,.4)},
 laser(o){const t=trem(o,47,.6);osc(t,'sawtooth',233,.18);osc(t,'sawtooth',235,.18);nz(o,3300,1,.5)},
 orb(o){const t=trem(o,7,.8);osc(t,'sine',58,.6);osc(t,'triangle',174,.14);nz(t,260,1,.8)},
 ball(o){const t=trem(o,21,.7);nz(t,1200,1.1,.9);osc(t,'triangle',190,.2)},
 snake(o){const t=trem(o,25,1);nz(t,5400,1.3,1.4);nz(o,6200,1,.2)},
 cable(o){nz(trem(o,15,.9),2300,3,1.6)},
 disc(o){const t=trem(o,19,.9);osc(t,'triangle',415,.3);nz(t,3700,4,1.4)},
 train(o){nz(o,130,.6,2.6,'lowpass');nz(trem(o,6.2,.5),620,.7,.6);osc(o,'sawtooth',41,.14)},
 rail(o){const t=trem(o,12,.4);osc(t,'sawtooth',100,.16);osc(t,'square',200,.06);nz(o,3600,.6,1.2,'bandpass',CRACK)},
 falls(o){const b=nz(o,620,.5,1.2,'lowpass');nz(o,2400,.6,.35);return x=>glide(b.frequency,500+x*500)},
 bugs(o){const t=trem(o,23,.9);nz(t,5200,9,.5);const u=trem(o,3.1,.8);nz(u,4100,12,.3);nz(o,300,.6,.35,'lowpass')},
 room(o){nz(o,150,.5,1.4,'lowpass');osc(o,'sine',60,.1);osc(o,'sine',120,.04)},
 hypno(o){for(const f of[220,226]){const s=osc(o,'sine',f,.16),k=ac.createOscillator(),g=ac.createGain();k.frequency.value=1.8;g.gain.value=300;k.connect(g).connect(s.detune);k.start();SRC.push(k)}},
 slow(o){osc(trem(o,1.6,.7),'sine',73,.5);nz(o,190,1,.5)},
 dread(o){const t=trem(o,5,.8);osc(t,'sawtooth',49,.2);osc(t,'sine',98,.3)}};
// ask for a lasting sound this frame. The loudest one of a kind wins, so four racers boosting costs the same as one
const hum=(k,v,at,x=0)=>{let pan=0;if(at){const[a,s]=ear(at);v*=a;pan=s}if(v>.004&&!(WANT[k]?.[0]>=v))WANT[k]=[v,pan,x]};
function settle(dt){const t=ac.currentTime;for(const k in WANT){const[v,pan,x]=WANT[k];let o=ON[k];if(!o){const g=ac.createGain(),s=ac.createStereoPanner();g.gain.value=0;g.connect(s).connect(BUS.fx);SRC=[];const f=LOOPS[k](g);o=ON[k]={g,s,f,src:SRC,v:0,p:0}}
  o.off=0;const w=v*(LOUD['~'+k]??.3);if(Math.abs(o.v-w)>.004||Math.abs(o.v-w)>w*.06){o.v=w;o.g.gain.setTargetAtTime(w,t,.045)}if(Math.abs(o.p-pan)>.03){o.p=pan;o.s.pan.setTargetAtTime(pan,t,.05)}if(o.f&&Math.abs((o.x??-9)-x)>.02){o.x=x;o.f(x)}}
 for(const k in ON)if(!WANT[k]){const o=ON[k];if(!o.off)o.g.gain.setTargetAtTime(0,t,.05);o.v=0;if((o.off+=dt)>.45){for(const s of o.src)s.stop();o.g.disconnect();delete ON[k]}}}
// ---------- listening to the race: compare each racer with how they were a frame ago ----------
let SEEN={T:9e9,sp:0};
const floorKind=p=>wild()?wet(p)?'goo':jungleKind(p):p.onT?'train':p.ct?'metal':GOO.some(z=>p.x>z[0]&&p.x<z[0]+z[2]&&Math.abs(p.y-z[1])<3)?'goo':onStrip(p)?'strip':ONE.some(s=>p.x>s.x-14&&p.x<s.x+s.w+14&&Math.abs(s.y-p.y)<3)||S.some(s=>/^(car|box|roof|shed|steel|amp|cont)$/.test(s.k)&&p.x>s.x&&p.x<s.x+s.w&&Math.abs(s.y-p.y)<3)?'metal':'stone';
const LASTING=['mosh','ghost','cloud','star','fire','hype','under','kart','bats','ears','ape'],AILING=['mute','flip','slo','frz'];
// take-offs, landings and tricks that the animation spots
function heard(e,p){if(p.ghost>0&&p.id!==me)return;if(e==='land'){if(p.pad>=0)return;const k=floorKind(p);sfx(k==='goo'?'splat':k==='wood'?'landwood':/stone|strip|grass/.test(k)?'land':'landmetal',p,sat((p.S?.vy??600)/1200)*.7+.3)}else sfx(p.rope&&/hook|switch/.test(e)&&vineAt(p.rope.x,p.rope.y)?'vine':e,p)}
function watch(dt){const T=G.time,m=mine();if(SEEN.G!==G||T<SEEN.T-.3){SEEN={G,T,sp:0,box:G.box.map(()=>1),led:null,n:0};for(const p of G.ps)p.S=null}
 for(const p of G.ps){if(p.out||!p.A){p.S=null;continue}const s=p.S,own=p===m,v=Math.abs(p.vx),A=p.A,hid=p.ghost>0&&!own,n=p.S={x:p.x,vy:p.vy,vx:p.vx,v,g:p.ground,rope:!!p.rope,hk:p.hk,back:!!p.hk?.back,boost:p.boosting,slide:p.slide&&p.ground,wr:p.wr>0,stun:p.stun>0,ride:p.ride>0,item:p.item,spc:p.spc,fast:s?.fast?v>MAXV*.86:v>=MAXV*.985,st:A.st,ph:A.ph,dive:p.dive,pad:p.ground&&onStrip(p),wall:p.wall};
  for(const k of LASTING)n[k]=p[k];for(const k of AILING)n[k]=p[k]>0;if(!s||T<=0||hid){if(p.chg>0)hum('spin',.7,p,p.chg);continue}
  // feet
  if((A.st==='run'||A.st==='wallrun')&&Math.floor(A.ph*2)!==Math.floor(s.ph*2)&&!(rides(p)||p.bats>0))sfx('step_'+(A.st==='wallrun'?'wall':floorKind(p)),p,own?.35:.6);
  if(wears(p)&&A.st==='run'&&Math.floor(A.ph*2)!==Math.floor(s.ph*2))sfx('step_crown',p,own?.8:.6);
  if(A.st==='run'&&v>240&&A.gl<.5&&Math.floor(A.ph*2)!==Math.floor(s.ph*2)&&!(rides(p)||p.bats>0))sfx('skate',p,own?.8:.6);
  if(n.slide&&!s.slide&&v>150)sfx('slide',p);if(n.st==='skid'&&s.st!=='skid')sfx('skid',p);if(n.dive&&!s.dive&&!p.stun)sfx('dive',p);if(n.wr&&!s.wr)sfx('wallrun',p);if(n.pad&&!s.pad&&own)sfx('refill',p);
  if(s.vy<-260&&p.vy>-1&&p.vy<140&&!p.ground&&!p.rope&&!p.dash&&!p.cloud&&!p.bats&&!n.frz)sfx('head',p);if(s.v>560&&v<60&&!p.stun&&n.wall&&!n.frz)sfx('thud',p);
  // hook
  if(p.hk&&!n.back&&p.hk!==s.hk)sfx('shoot',p);if(n.back&&!s.back&&s.hk===p.hk&&!s.rope)sfx(p.hk.d<REACH-20?'clank':'miss',p);if(s.rope&&!n.rope&&!p.stun)sfx('letgo',p);if(MAP.water&&wet(p)!==!!s.wet)sfx('splash',p,own?.8:.5);n.wet=wet(p);
  // boost, spin and top speed
  if(n.boost&&!s.boost)sfx('ignite',p);if(own&&s.boost&&!n.boost&&p.meter<.02)sfx('empty',p);if(n.ride&&!s.ride&&v>300)sfx('spin',p);if(n.fast&&!s.fast&&!p.dummy)sfx('max',p,own?1:.5);if(own&&s.fast&&!n.fast&&!p.stun)sfx('unmax',p);
  // hits, effects and power-ups
  if(n.stun&&!s.stun)sfx('hurt',p);if(s.stun&&!n.stun)sfx('up',p);if(own){if(n.item&&n.item!==s.item)sfx('item',p);if(s.spc>0&&!p.spc)sfx('ready',p)}
  for(const k of LASTING){if(s[k]>0&&!(p[k]>0)&&k!=='under'&&k!=='mosh')sfx('end',p,own?1:.6);if(own&&s[k]>.75&&p[k]<=.75&&p[k]>0&&/star|hype|kart|ghost|bats|ears|ape/.test(k))sfx('fading',p)}
  if(own)for(const k of AILING)if(s[k]&&!n[k]&&k!=='frz')sfx('clear',p);
  // someone blows past you
  if(!own&&m?.S&&!m.out&&Math.sign(p.x-m.x)!==Math.sign(s.x-(SEEN.mx??m.x))&&Math.abs(p.y-m.y)<260&&Math.abs(p.vx-m.vx)>260&&Math.abs(p.x-s.x)<200)sfx('pass',p);
  // what goes on for a while
  const q=own?1:.8,k=v/MAXV;if((n.slide||n.st==='surf')&&v>80)hum(/stone|grass|wood/.test(floorKind(p))?'slide':'grind',q*Math.min(1,k+.25),p,k);if(p.boosting)hum('boost',q,p);if(p.pow>0)hum('spin',q*.8,p,p.pow);if(p.rope)hum('swing',q*Math.min(1,Math.hypot(p.vx,p.vy)/1100),p,k);if(n.wr)hum('scrape',q,p);else if(A.st==='wall'&&p.vy>40)hum('scrape',q*.6,p);if(p.chg>0)hum('spin',q,p,p.chg);
  if(p.kart>0)hum('kart',q,p,k);if(p.bats>0)hum('bats',q,p);if(p.ape>0&&p.ground&&k>.1)hum('ape',q,p);if(p.cloud>0||p.tu)hum('cloud',q,p);if(p.ghost>0)hum('ghost',q,p);if(p.mosh>0)hum('mosh',q,p);if(p.halo>0)hum('halo',q,p);if(p.under>0)hum('slide',q,p,1.2);
  if(p.star>0&&(p.sS=(p.sS||0)-dt)<0){p.sS=.085;sfx('spark',p,.7)}if(p.hype>0&&(p.sH=(p.sH||0)-dt)<0){p.sH=.29;sfx('pulse',p,.8)}
  if(own){hum('wind',sat((v-420)/800)*.8+sat((p.vy-700)/1200)*.7,null,Math.max(k,p.vy/1800));if(n.fast)hum('rush',1);if(p.flip>0)hum('hypno',1);if(p.slo>0)hum('slow',1)}}
 SEEN.mx=m?.x;
 for(const w of G.atk)if(w.t>=w.m.c){if(w.p)hum('snake',1,w);else if(w.m.v)hum(w.m.turn?'rocket':w.m.thru?'orb':'ball',1,w);else hum(w.m.big?'beam':'laser',1,{x:num(mine()?.x??w.x,Math.min(w.x,w.x+w.f*w.len),Math.max(w.x,w.x+w.f*w.len)),y:w.y})}
 for(const f of G.fly)if(!f.hit&&!f.bolt&&!f.swap)hum(f.mic?'cable':'disc',.9,{x:mix(f.q.x,f.x,sat(f.t/f.d)),y:mix(f.q.y,f.y,sat(f.t/f.d))});
 const o=m&&!m.out?m:{x:G.cx,y:G.cy},near=l=>l.reduce((a,b)=>Math.abs(b.x-o.x)+Math.abs(b.y-o.y)<Math.abs(a.x-o.x)+Math.abs(a.y-o.y)?b:a);if(G.fires.length)hum('fire',1,near(G.fires));
 // the place
 hum('room',.6);if(wild()){hum('bugs',.8);for(const[a,b,y,Y]of MAP.falls||[])hum('falls',1,{x:num(o.x,a,b),y:num(o.y,y,Y)},.4);for(const w of MAP.water||[])if(act()>=(w[6]||0)&&act()<=(w[7]??9))hum('falls',.4,{x:num(o.x,w[0],w[1]),y:w[2]},.9);const w=waveAt(T);if(w)hum('falls',1.7,{x:num(o.x,w.x,w.x+900),y:w.y-100},.1);if(act()&&o.y<3400)hum('falls',.2*act(),null,1.4)}if(T>0){const tr=train(T);if(tr){const at={x:num(o.x,tr.a,tr.b),y:tr.o.top+40};hum('train',tr.o===TR?1:1.6,at);if((SEEN.ck=(SEEN.ck||0)-dt)<0){SEEN.ck=.21;sfx('clack',at,.8)}}
  const rl=RAIL&&{x:num(o.x,RAIL[0],RAIL[1]),y:RAIL[2]};if(rl)hum('rail',.8,rl);if(tr&&!SEEN.tr)sfx('horn',tr.o===TR?{x:TR.a,y:TR.top}:undefined);SEEN.tr=!!tr;
  G.box.forEach((b,i)=>{const up=b<=T;if(up&&!SEEN.box[i])sfx('respawn',{x:BOX[i][0],y:BOX[i][1]});SEEN.box[i]=up});
  if((SEEN.goo=(SEEN.goo??1)-dt)<0){SEEN.goo=.3+Math.random()*.7;for(const z of GOO){const x=num(o.x,z[0],z[0]+z[2]);if(Math.abs(x-o.x)<900&&Math.abs(z[1]-o.y)<500)sfx('bubble',{x,y:z[1]},.7)}}
  if(SEEN.stop&&!G.stop&&G.time>0)sfx('unstop');SEEN.stop=!!G.stop;
  if(!lone()&&closing(T)>=SHUT&&closing(SEEN.T)<SHUT)sfx('alarm');if(G.dg>.03&&m&&!m.out)hum('dread',G.dg);
  // taking or losing first place
  const l=alive().filter(p=>!p.dummy);if(m&&!m.out&&l.length>1&&T>2){const a=l.every(p=>p===m||p.prog<m.prog);if(a!==SEEN.led){SEEN.lt=(SEEN.lt||0)+dt;if(SEEN.lt>.35){if(SEEN.led!==null)sfx(a?'lead':'lost');SEEN.led=a;SEEN.lt=0}}else SEEN.lt=0}}
 SEEN.T=T}
// a drip, a far-off train, a flickering light
let quiet=3;const around=dt=>{if((quiet-=dt)<0){quiet=2.5+Math.random()*5;const x=(Math.random()-.5)*2200,n=any(wild()?['bird','bird','bird','parrot','croak','howl','leaves','leaves']:MAP.sky===3?['howl','howl','far','chime','squeak','pipe']:[...MAP.sky?['far','far']:['drip','drip','drip','far'],'chime','squeak','pipe','flicker']),m=mine();sfx(n,m?{x:m.x+x,y:m.y-300}:undefined,m?.8:.3)}};
// ---------- the beats: original loops, played one sixteenth note at a time ----------
// lead: semitones above the key in base 36, one per sixteenth. hat: 1 is a hit, 2 and 3 are rolls. s: which sound the lead has
const SONGS=[{bpm:136,key:33,roots:[0,8,3,10],lead:'c...7...a.7.3...c...f...e.c.a...',bass:'x.....x...x.....',hat:'1.1.1.1.1.1.1.2.',s:0},
 {bpm:152,key:29,roots:[0,0,8,10],lead:'c.f.j.f.m.j.f.c.c.f.j.f.o.m.j.f.',bass:'x..x..x...x..x..',hat:'1.1.1.2.1.1.3.1.',s:1},
 {bpm:148,key:32,roots:[0,3,8,7],lead:'c..j..f.c..j..h.c..j..f.k.j.f.e.',bass:'x.....x..x....x.',hat:'1.112.1.1.1.3.1.',s:0},
 {bpm:158,key:27,roots:[0,10,8,10],lead:'o.o...m.j...m...o.o...m.r...o.m.',bass:'x...x..x..x...x.',hat:'1.1.1.1.2.1.1.3.',s:2}];
// the real tracks. They live in music/ next to the page. If they can't load, the beats above play instead.
// g: level, end: where the song is done, drops: quiet moments that slam back in, timed to land on Go
const TRACKS=[{f:'menu',g:.3,end:97.25,drops:[3.07,60.79]},{f:'race',g:1.05,end:124.6,drops:[3.1,89.26,103.48]},
 {f:'laststop',g:.49,end:132.66,drops:[12.66]},{f:'yard',g:.4,end:86.16,drops:[24.62,64.62,76.93]},
 {f:'ride',g:.76,end:126.17,drops:[3.1]}]; // end sits a whole number of bars after the first drop (76 and 78 beats a minute), so they loop without a seam
function load(k){const a=k.a=new Audio('music/'+k.f+'.mp3');k.v=0;a.preload='auto';a.onerror=()=>k.bad=true;
 // a page opened straight from a folder may not pass music through the mixer, so there it plays on its own
 if(location.protocol!=='file:'){k.n=ac.createGain();k.n.gain.value=0;ac.createMediaElementSource(a).connect(k.n).connect(BUS.duck)}else a.volume=0;
 // phones only allow a track that was started by a tap
 a.play().then(()=>{if(!k.on)a.pause()},()=>{})}
// Every map has a song of its own: MAP.song is its place in TRACKS. A map without one, or with a file that will not load, plays its beat (MAP.beat, a place in SONGS, 1 if it has none).
// To give a map a song: put music/<name>.mp3 next to the page, add a line to TRACKS, and set song on the map.
// true while a real track is doing the job. In streamer mode none does: the beats are the game's own, so nobody can have a stream muted for them
function tune(dt,race,own){const cue=race&&G.time<-1.5&&!MU.w,j=own||SET.stream?-1:race?MAP.song??-1:0;TRACKS.forEach((k,i)=>{const a=k.a;k.on=i===j&&!k.bad;k.v+=((k.on?1:0)-k.v)*Math.min(1,dt*(k.on?9:5));
  const v=k.v*k.g;if(k.n)k.n.gain.value=v;else a.volume=Math.min(1,v*$(race?'vol':'volMenu').value*.62);
  if(!k.on){if(k.v<.02&&!a.paused&&a.readyState>1)a.pause();return}
  if(cue){k.cue=1;k.r=(k.r??-1)+1;k.d=k.drops[k.r%k.drops.length];k.v=1;a.currentTime=Math.max(0,k.d+G.time/SPD)}else if(race&&G.time>=0&&k.cue){k.cue=0;if(Math.abs(a.currentTime-k.d)>.09)a.currentTime=k.d}
  if(a.currentTime>k.end)a.currentTime=race?k.drops[0]+a.currentTime-k.end:0;if(a.paused&&!k.wait){k.wait=1;a.play().catch(()=>{}).then(()=>k.wait=0)}});
 return!!TRACKS[j]&&!TRACKS[j].bad}
const MU={i:0,at:0,k:0,hot:0};
function sixteenth(s,i,race){const b=i%16,bar=i/16|0,r=s.roots[(bar>>1)%4],R=r>6?r-12:r,q=60/s.bpm/4,L=parseInt(s.lead[i%32],36),wait=race&&G?.time<0,gap=bar%16===15&&b>7,full=race?MU.hot>.5:0;
 // the low end hits the note, then slides
 if(!wait&&!gap&&s.bass[b]==='x'&&(race||bar%16>3)){const f=hz(s.key+R),last=s.bass.lastIndexOf('x')===b;fuzz(race?2.4:1.4,()=>{tone(f*3.4,f,.07,'sine',.4);tone(f,last?hz(s.key+(s.roots[((i+16)/32|0)%4]>6?s.roots[((i+16)/32|0)%4]-12:s.roots[((i+16)/32|0)%4])):f,q*(last?4:3.2),'sine',.42)})}
 if(!wait&&!gap&&b===8){hiss(.13,1500,.42,1300,.9);hiss(.03,1900,.3,1900,1,.012);tone(210,150,.08,'triangle',.14)}
 if(gap&&b%2===1)hiss(.05,1700,.12+b*.012,1700,1.2);
 const h=+s.hat[b]||0;if(!gap&&(race||bar%16>1))for(let j=0;j<h;j++)hiss(.028,8200,.13*(j?.75:1),8200,1.1,j*q/h);if(full&&b%4===2)hiss(.12,7000,.13,7000,.9);
 // melody rests now and then so it does not wear you out
 if(L>=0&&!wait&&(full||bar%16>=(race?4:2)&&bar%8<7)){const n=s.key+24+L,f=hz(n);if(s.s===0){bell(f,.55,.085,0,3,.7);bell(f,.4,.025,q*3,3,.7)}else if(s.s===1){tone(f,f,.15,'sawtooth',.04);tone(f*1.007,f*1.007,.15,'sawtooth',.04)}else{tone(f,f,.2,'square',.04);tone(f/2,f/2,.2,'triangle',.05)}if(full)tone(f*2,f*2,.09,'square',.016,q)}
 if(i%32===0)for(const n of[0,/^(8|3|10)$/.test(r)?4:3,7])tone(hz(s.key+36+R+n),hz(s.key+36+R+n),q*31,'triangle',.028,0,.5);
 if(i%256===0&&!wait)hiss(1,6500,.2,3000,.6)}
function beat(dt,race){const t=ac.currentTime,own=list.length&&!song.paused,real=tune(dt,race,own),want=real?-1:race?MAP.beat??1:0;if(MU.k!==want){MU.k=want;MU.i=0;MU.at=t+.05}
 // the drop lands on Go
 if(race&&G.time>=0&&MU.w){MU.i=0;MU.at=t+.01}MU.w=race&&G.time<0;const m=race&&mine();MU.hot+=((m&&!m.out&&Math.abs(m.vx)>MAXV*.96?1:0)-MU.hot)*Math.min(1,dt*1.6);
 const v=own?0:+$(race?'vol':'volMenu').value;if(Math.abs((MU.v??-1)-v)>.005){MU.v=v;BUS.mus.gain.setTargetAtTime(v,t,.15)}if(!v||real)return;if(MU.at<t-.2)MU.at=t+.03;
 const s=SONGS[MU.k],o=[OUT,T0,PV];OUT=BUS.duck;PV=1;while(MU.at<t+.14){T0=MU.at;sixteenth(s,MU.i++,race);MU.at+=60/s.bpm/4}[OUT,T0,PV]=o}
// ---------- once a frame ----------
function mixer(dt){if(!ac||ac.state!=='running'||muted)return;WANT={};const race=!!G&&!$('race').hidden,m=race&&mine();if(race&&!held()){watch(dt);around(dt)}else if(!race)hum('room',.35);settle(dt);beat(dt,race);
 // the world goes dull when time stops, when you are slowed, muted, out or in a menu
 const f=race?held()?520:m?.frz>0?260:G.sm>.06&&m?600:m?.slo>0?780:m?.mute>0||m?.ears>0?900:m?.out?1800:20000:20000;if(BUS.f!==f){BUS.f=f;for(const l of[BUS.lp,BUS.lpm]){l.frequency.cancelScheduledValues(ac.currentTime);l.frequency.setTargetAtTime(f,ac.currentTime,f>5000?.12:.04)}}}
const VOLS=[['volFx','lt-vfx',()=>'.8',v=>{if(ac)BUS.fx.gain.value=v}],['volUi','lt-vui',()=>lget('lt-vfx','.8'),v=>{if(ac)BUS.ui.gain.value=v}],['vol','lt-vmu',()=>'.6',v=>{song.volume=v}],['volMenu','lt-vmenu',()=>lget('lt-vmu','.6'),()=>{}]];
function setMute(v){muted=v;lset('lt-mute',v?'1':'');hush();$('mute').setAttribute('aria-pressed',v);$('mute').title=v?'Sound is off':'Sound is on';$('muteAll').textContent=v?'Turn sound on':'Mute everything';if(v&&ac){WANT={};settle(9)}else sfx('unmute')}
// ---------- the menus ----------
function lobby(){const net=role!=='solo'&&!$('room').hidden,o=lobby.o,n=net?roster.map(r=>r.id+':'+r.ch+':'+r.ok):null;lobby.o=n;if(!n||!o){if(n)sfx('room');return}if(n.length>o.length)sfx('join');else if(n.length<o.length)sfx('leave');else n.forEach((q,i)=>{if(q!==o[i]&&!q.startsWith(me+':'))sfx(q.endsWith('true')?'okay':'move',undefined,.6)})}
{const LOUDER='#map,#rule,#trail,#lock,#pm,#pGo,#pBack,#side0,#side1,#modes button,.card,.opt,#mute,#muteAll,#invite,#leave,#quit,.tb,.walk,#rnd,[data-open],[data-shut]',btn=e=>e.target.closest?.('button,.opt,input[type=range]');let on=null;
 addEventListener('pointerover',e=>{const b=btn(e);if(b&&b!==on&&e.pointerType==='mouse'&&!b.disabled)sfx('hover');on=b});
 addEventListener('click',e=>{const b=btn(e);if(b&&b.matches('button')&&!b.matches(LOUDER))sfx('click')},true);
 for(const d of document.querySelectorAll('dialog')){d.addEventListener('close',()=>sfx(d.id==='dPrac'?'resume':'shut'))}
 for(const b of document.querySelectorAll('[data-open]'))b.addEventListener('click',()=>sfx('open'));
 for(const i of document.querySelectorAll('input[type=text]'))i.addEventListener('input',e=>sfx(/^delete/.test(e.inputType)?'erase':'key'));
 $('mute').onclick=()=>setMute(!muted);$('muteAll').onclick=()=>setMute(!muted);
  for(const[i,q,,use]of VOLS)$(i).oninput=()=>{const v=+$(i).value;use(v);keepPref(q,v);sfx('slider')};
  $('ownBeat').onclick=()=>{song.pause();$('ownBeat').hidden=true;$('nextSong').hidden=true;$('track').textContent="Playing the game's own music."}
}
