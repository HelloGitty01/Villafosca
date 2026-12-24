// Villafosca - audio: sintesi Web Audio + campioni (versi dei Risaliti, porta, presenze, tema)
const R=Math.random;
let VOL=1,ac=null,master,noise,growl,deep,tickOn=false;
export const audioOn=()=>!!ac;
export function startAudio(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  master=ac.createGain();master.gain.value=.6*VOL;master.connect(ac.destination);
  [[55,.08],[55.6,.08],[82.5,.025]].forEach(([f,v])=>{const o=ac.createOscillator();o.frequency.value=f;const g=ac.createGain();g.gain.value=v;o.connect(g).connect(master);o.start();});
  noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;
  loadSamples();
  // vento
  const s=ac.createBufferSource();s.buffer=noise;s.loop=true;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;
  const wg=ac.createGain();wg.gain.value=.16;const lfo=ac.createOscillator();lfo.frequency.value=.06;const lg=ac.createGain();lg.gain.value=260;lfo.connect(lg).connect(lp.frequency);
  s.connect(lp).connect(wg).connect(master);s.start();lfo.start();
  // ringhio dei Risaliti
  const gs=ac.createBufferSource();gs.buffer=noise;gs.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=170;bp.Q.value=4;
  const am=ac.createGain();am.gain.value=.5;const amo=ac.createOscillator();amo.frequency.value=5.5;const amg=ac.createGain();amg.gain.value=.5;amo.connect(amg).connect(am.gain);
  growl=ac.createGain();growl.gain.value=0;gs.connect(bp).connect(am).connect(growl).connect(master);gs.start();amo.start();
  // pulsazione profonda del santuario
  const o=ac.createOscillator();o.frequency.value=31;const po=ac.createOscillator();po.frequency.value=.4;const pg=ac.createGain();pg.gain.value=.5;
  const pm=ac.createGain();pm.gain.value=.5;po.connect(pg).connect(pm.gain);deep=ac.createGain();deep.gain.value=0;o.connect(pm).connect(deep).connect(master);o.start();po.start();
  // musica della paura: un accordo di archi dissonante, sempre acceso ma a volume zero
  music=ac.createGain();music.gain.value=0;music.connect(master);
  const pf=ac.createBiquadFilter();pf.type='lowpass';pf.frequency.value=650;pf.Q.value=3;pf.connect(music);
  const pl=ac.createOscillator();pl.frequency.value=.09;const plg=ac.createGain();plg.gain.value=350;pl.connect(plg).connect(pf.frequency);pl.start();
  [110,116.54,155.56,233.08,246.94].forEach((f,i)=>{for(const d of[-4,4]){const v=ac.createOscillator();v.type='sawtooth';v.frequency.value=f;v.detune.value=d;
    const tr=ac.createGain();tr.gain.value=.022;const tl=ac.createOscillator();tl.frequency.value=3+i*.7;const tg=ac.createGain();tg.gain.value=.01;tl.connect(tg).connect(tr.gain);
    v.connect(tr).connect(pf);v.start();tl.start();}});}
let music=null,musicLvl=0,nextPulse=0,nextShriek=0,pulseN=0;
// livello 0..1: sale quando compaiono i Risaliti, scende piano quando spariscono
export function setMusic(lvl){if(!ac||Math.abs(lvl-musicLvl)<.01)return;const up=lvl>musicLvl;musicLvl=lvl;music.gain.setTargetAtTime(lvl*.9,ac.currentTime,up?.6:2.2);}
export function musicUpdate(){if(!ac||musicLvl<.05)return;const t=ac.currentTime;
  if(t>nextPulse){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=pulseN++%4===3?58.27:55;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35*musicLvl,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(master);o.start(t);o.stop(t+.35);
    nextPulse=t+(musicLvl>.8?.34:.46);}
  if(t>nextShriek){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),d=2+R()*2;o.type='sawtooth';
    const f0=900+R()*500;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*(R()<.5?.94:1.06),t+d);
    const vb=ac.createOscillator();vb.frequency.value=6;const vg=ac.createGain();vg.gain.value=f0*.008;vb.connect(vg).connect(o.frequency);
    f.type='bandpass';f.frequency.value=f0*1.5;f.Q.value=2;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05*musicLvl,t+.8);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(f).connect(g).connect(master);o.start(t);vb.start(t);o.stop(t+d+.1);vb.stop(t+d+.1);nextShriek=t+3+R()*5;}}
export function resume(){if(ac&&ac.state==='suspended')ac.resume();}
export function hold(on){if(!ac)return;if(on)ac.suspend();else ac.resume();}
export function burst(freq,q,vol,dur,type='bandpass'){if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=noise;const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
  const g=ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(master);s.start(t,R()*3,dur+.05);}
export function boom(f0,f1,vol,dur){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.6);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.1);}
// fumetto delle deduzioni: un pennino che graffia la carta, una macchina da scrivere lontana, e una musica sospesa
let vg=null,vgT=0;
export function vigMusic(on){if(!ac)return;const t=ac.currentTime;
  if(on&&!vg){vg=ac.createGain();vg.gain.setValueAtTime(.0001,t);vg.gain.exponentialRampToValueAtTime(.16,t+1.5);const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.connect(vg);vg.connect(master);vg.o=[];
    for(const [f,d] of[[110,-5],[110,5],[164.8,-3],[130.8,4]]){const o=ac.createOscillator();o.type='triangle';o.frequency.value=f;o.detune.value=d;const g=ac.createGain();g.gain.value=.12;o.connect(g).connect(lp);o.start();vg.o.push(o);}
    const ping=()=>{if(!vg)return;const n=[220,261.6,329.6,392,440,523.3][(Math.random()*6)|0],o=ac.createOscillator(),g=ac.createGain(),tt=ac.currentTime;o.type='sine';o.frequency.value=n;
      g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.12,tt+.01);g.gain.exponentialRampToValueAtTime(.0005,tt+2.6);o.connect(g).connect(vg);o.start(tt);o.stop(tt+2.7);vgT=setTimeout(ping,1800+Math.random()*1800);};vgT=setTimeout(ping,700);}
  else if(!on&&vg){const v=vg;vg=null;clearTimeout(vgT);v.gain.setTargetAtTime(.0001,t,.4);setTimeout(()=>{v.o.forEach(o=>o.stop());v.disconnect();},2000);}}
export const sfx={
  tick:hi=>burst(hi?2600:2100,9,.9,.05),
  step:()=>burst(260,1,.35,.09,'lowpass'),
  wade:()=>{burst(900,.7,.35,.25,'lowpass');burst(2200,1,.08,.15);},
  thud:()=>boom(70,28,.8,1.6),
  beat:()=>{boom(55,40,.7,.18);setTimeout(()=>boom(50,38,.5,.18),170);},
  splash:()=>{burst(700,.7,.9,1.4,'lowpass');setTimeout(()=>burst(400,.7,.6,1.2,'lowpass'),300);},
  drip:()=>{if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();const f=900+R()*900;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.2,t+.08);
    g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g).connect(master);o.start(t);o.stop(t+.15);},
  creak:()=>{if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain();o.type='sawtooth';
    o.frequency.setValueAtTime(70+R()*30,t);o.frequency.linearRampToValueAtTime(140+R()*40,t+.7);o.frequency.linearRampToValueAtTime(85,t+1.6);lf.frequency.value=9+R()*6;lg.gain.value=18;lf.connect(lg).connect(o.frequency);
    f.type='bandpass';f.frequency.value=1100;f.Q.value=7;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.26,t+.15);g.gain.setValueAtTime(.2,t+1.2);g.gain.exponentialRampToValueAtTime(.001,t+1.8);
    o.connect(f).connect(g).connect(master);o.start(t);lf.start(t);o.stop(t+1.9);lf.stop(t+1.9);burst(180,1,.25,.5,'lowpass');},
  // pianoforte: tre note che si spengono lentamente
  piano:()=>{if(!ac)return;const t=ac.currentTime;[[146.8,0],[174.6,.45],[207.7,.9]].forEach(([f,d])=>{for(const [m,a] of[[1,.35],[2,.12],[3,.05],[4.01,.03]]){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f*m;
    g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(a*.5,t+d+.008);g.gain.exponentialRampToValueAtTime(.0005,t+d+2.6/m);o.connect(g);g.connect(master);o.start(t+d);o.stop(t+d+2.8);}});},
  organ:()=>{if(!ac)return;const t=ac.currentTime;[[146.8,0],[174.6,.5],[207.7,1]].forEach(([f,d])=>{for(const m of[1,2,3]){const o=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter();o.type=m===1?'sawtooth':'triangle';o.frequency.value=f*m;
      lp.type='lowpass';lp.frequency.value=1400;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.09/m,t+d+.25);g.gain.setValueAtTime(.09/m,t+d+2.2);g.gain.exponentialRampToValueAtTime(.0001,t+d+3.4);
      o.connect(lp).connect(g).connect(master);o.start(t+d);o.stop(t+d+3.5);}});},
  rattle:()=>{for(let i=0;i<3;i++)setTimeout(()=>burst(2400+R()*600,5,.3,.06),i*110);},
  clank:()=>burst(1800,3,.35,.15),
  scratch:()=>burst(3800+Math.random()*1800,1.2,.05+Math.random()*.04,.09),
  type:()=>{burst(2600,4,.1,.025);burst(900,2,.06,.03);},
  // spada: il fischio della lama che taglia l'aria, il suono dell'acciaio, il colpo che affonda nella carne bagnata
  swish:(k=1)=>{if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=noise;const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=2.2;
    f.frequency.setValueAtTime(500*k,t);f.frequency.exponentialRampToValueAtTime(2600*k,t+.11);f.frequency.exponentialRampToValueAtTime(700*k,t+.3);
    const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.55,t+.08);g.gain.exponentialRampToValueAtTime(.001,t+.32);s.connect(f).connect(g).connect(master);s.start(t,R()*3,.4);},
  steel:(v=.3,d=1.6)=>{if(!ac)return;const t=ac.currentTime;for(const [f,a] of[[2350,1],[3310,.7],[4870,.5],[6120,.35],[7930,.2]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*(1+(R()-.5)*.01);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*a*.18,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d*(1-f/12000));o.connect(g).connect(master);o.start(t);o.stop(t+d+.05);}
    burst(5200,1.5,v*.8,.08);},
  slash:()=>{boom(140,50,.75,.28);burst(900,.8,.8,.22,'lowpass');burst(2400,1.2,.35,.12);setTimeout(()=>sfx.steel(.12,.7),10);},
  draw:()=>{if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=noise;const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=6;f.frequency.setValueAtTime(3000,t);f.frequency.linearRampToValueAtTime(6500,t+.45);
    const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.05);g.gain.setValueAtTime(.3,t+.38);g.gain.exponentialRampToValueAtTime(.001,t+.5);s.connect(f).connect(g).connect(master);s.start(t,R()*3,.55);
    setTimeout(()=>sfx.steel(.35,2.2),430);},
  hit:()=>{boom(120,60,.7,.4);burst(1500,2,.7,.2);},
  hurt:()=>{boom(70,28,.8,1.6);burst(300,1,.8,.4,'lowpass');},
  whoosh:()=>burst(500,.8,.4,.4,'lowpass'),
  fire:()=>{boom(80,40,.6,.8);burst(800,.5,.6,1.5,'lowpass');},
  ignite:()=>{boom(90,40,.9,1.4);burst(900,.5,.7,2,'lowpass');},
  rumble:()=>{boom(45,30,.9,4);burst(200,.5,.7,4,'lowpass');},
  pick:()=>burst(3000,6,.25,.12),
  howl:()=>{if(!ac)return;const n=1+(R()<.6?1:0)+(R()<.3?1:0);for(let w=0;w<n;w++)setTimeout(()=>howl(.5+R()*.5,R()<.5?-1:1),w*(700+R()*900));}};
// ululato di lupo lontano: glissando con vibrato, filtrato e con eco
function howl(vol,pan){const t=ac.currentTime,base=330+R()*90,dur=2.6+R()*1.4;
  const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=.9;
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1600;
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09*vol,t+.5);g.gain.setValueAtTime(.09*vol,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  const dl=ac.createDelay(1);dl.delayTime.value=.27;const fb=ac.createGain();fb.gain.value=.42;dl.connect(fb).connect(dl);
  const p=ac.createStereoPanner?ac.createStereoPanner():null;
  const out=p?(p.pan.value=pan*.6,p):g;if(p)g.connect(p);
  out.connect(master);out.connect(dl);dl.connect(lp);lp.connect(master);
  for(const det of[0,6]){const o=ac.createOscillator();o.type='triangle';o.frequency.setValueAtTime(base+det,t);o.frequency.exponentialRampToValueAtTime(base*1.75+det,t+.7);
    o.frequency.setValueAtTime(base*1.75+det,t+dur*.6);o.frequency.exponentialRampToValueAtTime(base*1.15,t+dur);
    const v=ac.createOscillator();v.frequency.value=5+R();const vg=ac.createGain();vg.gain.value=9;v.connect(vg).connect(o.frequency);
    o.connect(f);v.start(t);o.start(t);o.stop(t+dur+.1);v.stop(t+dur+.1);}
  f.connect(g);}
export function setGrowl(v){if(ac)growl.gain.setTargetAtTime(v,ac.currentTime,.15);}
export function setDeep(v){if(ac)deep.gain.setTargetAtTime(v,ac.currentTime,1);}

// ---------- campioni registrati ----------
// percorso nel repository, poi copia caricata come asset dell'artifact
const BLOB={ris_attack:'bdd09e5f75b35f40cef2a8a7a7c9f041',ris_defeated:'f8a615526965e5434ce0d0d23d05748d',ris_eating:'66777c84ab21552ba46d2580cf68a0bb',
  ris_idle:'7c81a76885659a3660d4e2e72a41c5fb',ris_sniffing:'0ce5e32c5e7877b7e034085bd5dbcfcf',door_slam:'2f1272b950771039e8de4550312f1cd1',ghost:'7ceb0e4d60587d3cec9b01a5145ec89d',
  main_theme:'aeb8d5c9e31ec55758e43819027df4bb'};
const BUF={};
async function loadOne(k){for(const u of['audio/'+k+'.mp3','/_blob/'+BLOB[k]]){try{const r=await fetch(u);if(!r.ok)continue;BUF[k]=await ac.decodeAudioData(await r.arrayBuffer());return;}catch(e){}}}
function loadSamples(){for(const k in BLOB)if(k!=='main_theme')loadOne(k);}
function play(k,vol=1,pan=0,rate=1,delay=0){if(!ac||!BUF[k])return false;const t=ac.currentTime+delay,s=ac.createBufferSource();s.buffer=BUF[k];s.playbackRate.value=rate;
  const g=ac.createGain();g.gain.value=vol;let n=s.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));n=n.connect(p);}n.connect(master);s.start(t);return true;}
// versi dei Risaliti: i campioni si alternano e a volte si sovrappongono, con intonazione variata
const IDLE=['ris_idle','ris_sniffing','ris_eating'];let lastV='';
const pickV=l=>{let k;do k=l[Math.floor(R()*l.length)];while(l.length>1&&k===lastV);return lastV=k;};
export function risVoice(kind,dist=3,pan=0){const vol=Math.max(.06,Math.min(1,1.4-dist/10))*(kind==='attack'?1:.8),r=()=>.78+R()*.3;
  if(kind==='attack'){play('ris_attack',vol,pan,r());if(R()<.5)play(pickV(IDLE),vol*.45,pan*.7,r()*.9,.15);return;}
  if(kind==='defeated'){play('ris_defeated',vol,pan,r());return;}
  play(pickV(IDLE),vol,pan,r());if(R()<.35)play(pickV([...IDLE,'ris_attack']),vol*.5,-pan*.4,r()*.85,.25+R()*.6);}
// presenza: un respiro lontano quando il protagonista è solo
export function ghost(){play('ghost',.55,(R()*2-1)*.5,.92+R()*.12);}
// porta pesante che si chiude e non si riapre
sfx.slam=()=>{if(!play('door_slam',1))boom(70,28,.9,1.6);};
// ---------- tema principale (menu e sigla), fuori dal contesto audio così suona anche col gioco sospeso ----------
let theme=null,themeFade=null;
export function themePlay(){if(!theme){theme=new Audio('audio/main_theme.mp3');theme.loop=true;theme.onerror=()=>{if(BLOB.main_theme&&!theme.src.includes('_blob')){theme.src='/_blob/'+BLOB.main_theme;theme.play().catch(()=>{});}};}
  clearInterval(themeFade);theme.volume=.75*VOL;const p=theme.play();return p?p.then(()=>true).catch(()=>false):Promise.resolve(true);}
export function themeStop(){if(!theme||theme.paused)return;clearInterval(themeFade);themeFade=setInterval(()=>{theme.volume=Math.max(0,theme.volume-.05);if(theme.volume<=0){clearInterval(themeFade);theme.pause();}},80);}
export function setVolume(v){VOL=v;if(ac)master.gain.setTargetAtTime(.6*v,ac.currentTime,.05);if(theme&&!theme.paused)theme.volume=.75*v;}
// uscita audio per la registrazione dei video
let recDest=null;export function audioStream(){if(!ac)return null;if(!recDest){recDest=ac.createMediaStreamDestination();master.connect(recDest);}return recDest.stream;}
// topi: zampette veloci sul pavimento e, ogni tanto, uno squittio
sfx.patter=(v=.05)=>{for(let i=0;i<6+(Math.random()*4|0);i++)setTimeout(()=>burst(3800+Math.random()*4200,5,v*(.5+Math.random()*.7),.016),i*38+Math.random()*18);};
sfx.squeak=(v=.035)=>{if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(3000+Math.random()*600,t);
  o.frequency.exponentialRampToValueAtTime(4700,t+.04);o.frequency.exponentialRampToValueAtTime(2500,t+.13);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.15);
  o.connect(g).connect(master);o.start(t);o.stop(t+.2);};
