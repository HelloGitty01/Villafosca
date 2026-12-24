// Villafosca - il perito (protagonista) e i Risaliti
import {THREE,V,R,M,Mt,scene,limb,move,G,makeSword} from './core.js';
import {sfx,risVoice} from './audio.js';
import {burn,smolder,scorch} from './fx.js';
const CHAR=new THREE.Color(.035,.028,.022);
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as skClone} from 'three/addons/utils/SkeletonUtils.js';
const mesh=(geo,m,parent,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;};

// ---------- il perito ----------
export const H={};
{const g=H.g=new THREE.Group();scene.add(g);
  const coat=M({color:0x2b2218,roughness:.95}),skin=M({color:0x8c7660});
  H.legL=new THREE.Group();H.legR=new THREE.Group();H.legL.position.set(-.09,.85,0);H.legR.position.set(.09,.85,0);g.add(H.legL,H.legR);
  limb(V(0,0,0),V(0,-.85,0),.075,Mt.dark,H.legL);limb(V(0,0,0),V(0,-.85,0),.075,Mt.dark,H.legR);
  const b=H.body=new THREE.Group();g.add(b);
  mesh(new THREE.CylinderGeometry(.22,.3,.85,10),coat,b,0,1.12);mesh(new THREE.CylinderGeometry(.21,.22,.55,10),coat,b,0,1.55);
  mesh(new THREE.SphereGeometry(.12,14,10),skin,b,0,1.92);mesh(new THREE.CylinderGeometry(.21,.21,.02,16),Mt.dark,b,0,2.01);mesh(new THREE.CylinderGeometry(.12,.13,.13,16),Mt.dark,b,0,2.08);
  H.armL=new THREE.Group();H.armL.position.set(-.25,1.72,0);b.add(H.armL);limb(V(0,0,0),V(-.05,-.6,.05),.05,coat,H.armL);
  limb(V(.25,1.72,0),V(.34,1.2,-.22),.05,coat,b).castShadow=false;
  const L=H.lantern=new THREE.Group();L.position.set(.34,1.13,-.24);b.add(L);
  const lf=new THREE.Mesh(new THREE.BoxGeometry(.13,.02,.13),Mt.dark);L.add(lf);const lb=lf.clone();lb.position.y=-.2;L.add(lb);
  H.glass=new THREE.Mesh(new THREE.BoxGeometry(.1,.18,.1),new THREE.MeshStandardMaterial({color:0,emissive:0xffa64d,emissiveIntensity:4}));H.glass.position.y=-.1;L.add(H.glass);
  const l=H.lamp=new THREE.PointLight(0xffa860,14,16,2);l.position.set(0,-.1,-.12);l.castShadow=true;l.shadow.mapSize.set(512,512);l.shadow.bias=-.004;l.shadow.normalBias=.03;l.shadow.camera.near=.12;
  // la spada (l'oggetto si chiama ancora poker nel salvataggio, per compatibilità con le partite già iniziate)
  H.poker=new THREE.Group();H.poker.add(makeSword());H.poker.position.set(-.05,-.6,.05);H.poker.rotation.x=Math.PI;H.poker.visible=false;H.armL.add(H.poker);}

// ---------- sangue dei Risaliti: verde nerastro, denso, lucido come l'acqua della Fonte ----------
const BLOOD=new THREE.Color(0x13210e);
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,256,256);
  const rg=(x,y,r,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(.7,`rgba(255,255,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
  rg(128,128,70,1);for(let i=0;i<14;i++){const a=i/14*6.283+Math.sin(i*7)*.4,d=40+((i*53)%40);rg(128+Math.cos(a)*d,128+Math.sin(a)*d,18+((i*31)%26),1);}
  for(let i=0;i<10;i++){const a=i*1.9,d=95+((i*17)%25);rg(128+Math.cos(a)*d,128+Math.sin(a)*d,5+((i*13)%7),1);}
  const t=new THREE.CanvasTexture(c);return t;})();
const poolGeo=new THREE.PlaneGeometry(1,1);poolGeo.rotateX(-Math.PI/2);
const bloodMat=()=>new THREE.MeshStandardMaterial({color:BLOOD,roughness:.12,metalness:.15,alphaMap:blobTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const DROPS=[],SPLATS=[],dropGeo=new THREE.SphereGeometry(.025,6,4),dropMat=new THREE.MeshStandardMaterial({color:BLOOD,roughness:.2});
function spray(room,x,y,z,n){for(let i=0;i<n;i++){const m=new THREE.Mesh(dropGeo,dropMat);m.position.set(x,y,z);scene.add(m);
  DROPS.push({m,room,vx:(R()-.5)*2.2,vy:R()*1.6+.3,vz:(R()-.5)*2.2,y0:0});}}
// la buca da cui è uscito: assi spezzate attorno a un buio senza fondo (o terra smossa, all'aperto)
const holeMat=new THREE.MeshBasicMaterial({color:0x020201,alphaMap:blobTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
const plankMat=new THREE.MeshStandardMaterial({color:0x3a2a1c,roughness:.9}),dirtMat=new THREE.MeshStandardMaterial({color:0x2a241c,roughness:1});
function hole(room,x,z,out){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const h=new THREE.Mesh(poolGeo,holeMat);h.scale.setScalar(1.3);h.position.y=.016;h.renderOrder=2;g.add(h);
  for(let i=0;i<7;i++){const a=i/7*6.283+R()*.5,m=new THREE.Mesh(new THREE.BoxGeometry(out?.22:.5+R()*.3,out?.12:.04,out?.18:.12),out?dirtMat:plankMat);m.position.set(Math.cos(a)*.62,out?.04:.05,Math.sin(a)*.62);m.rotation.set((R()-.5)*.8,a+(out?0:1.57),(R()-.5)*.6);g.add(m);}
  SPLATS.push({m:g,room,keep:1});}
export function bloodTick(dt,cur){
  for(let i=DROPS.length-1;i>=0;i--){const d=DROPS[i],p=d.m.position;d.vy-=9.8*dt;p.x+=d.vx*dt;p.y+=d.vy*dt;p.z+=d.vz*dt;d.m.visible=d.room===cur;
    if(p.y<=.02){scene.remove(d.m);DROPS.splice(i,1);
      const sp=new THREE.Mesh(poolGeo,bloodMat());sp.position.set(p.x,.012+SPLATS.length%7*.0007,p.z);sp.rotation.y=R()*6.3;sp.scale.setScalar(.12+R()*.22);sp.renderOrder=1;scene.add(sp);SPLATS.push({m:sp,room:d.room});
      if(SPLATS.length>120){const i=SPLATS.findIndex(o=>!o.keep);if(i>=0){scene.remove(SPLATS[i].m);SPLATS.splice(i,1);}}}}
  for(const s of SPLATS)s.m.visible=s.room===cur;}

// ---------- i Risaliti ----------
export const CR=[];
const eyeM=new THREE.MeshBasicMaterial({color:0xa8c898,fog:false});
export class Risalito{
  constructor(room,x,z,opt={}){Object.assign(this,{room,hx:x,hz:z,state:'sleep',speed:opt.speed||1.45,riseT:0,stunEnd:0,burnT:0,follow:null,noFollow:opt.noFollow,hp:3});
    this.mat=M({color:0x0b130f,roughness:.2,metalness:.15});const m=this.mat;
    const g=this.g=new THREE.Group();g.visible=false;g.scale.setScalar(opt.scale||1);scene.add(g);
    limb(V(-.12,0,0),V(-.1,1.0,.05),.05,m,g);limb(V(.12,0,0),V(.1,1.0,-.05),.05,m,g);
    const tor=this.tor=new THREE.Group();tor.position.y=1;tor.rotation.x=-.45;g.add(tor);
    mesh(new THREE.CylinderGeometry(.2,.12,1.05,10),m,tor,0,.52);
    const h=this.head=mesh(new THREE.SphereGeometry(.12,12,10),m,tor,.03,1.2,-.04);h.scale.set(.8,1.45,.9);
    for(const sx of[-.05,.05]){const e=new THREE.Mesh(new THREE.SphereGeometry(.014,6,6),eyeM);e.position.set(sx,.04,-.1);h.add(e);}
    this.arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.22,.95,0);tor.add(a);limb(V(0,0,0),V(s*.1,-1.3,-.12),.035,m,a);return a;});
    this.flame=mesh(new THREE.ConeGeometry(.4,1.6,10,1,true),new THREE.MeshBasicMaterial({color:0xff8a30,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),g,0,1);
    this.flame.castShadow=false;this.flame.visible=false;this.sc=scorch(1.9);this.sc.position.y=.03;this.sc.visible=false;g.add(this.sc);this.base=[this.mat.color.clone()];this.fl=new THREE.PointLight(0xff7a2a,0,7,2);this.fl.position.y=1.2;g.add(this.fl);
    CR.push(this);}
  get active(){return /^(hunt|stun|down|getup|grab|pounce)$/.test(this.state);}
  // sostituisce il corpo procedurale con un modello animato
  setModel(obj,clip,set){for(const ch of[...this.g.children])if(ch!==this.flame&&ch!==this.fl)ch.visible=false;
    const w=this.model=new THREE.Group();w.add(obj);w.rotation.y=Math.PI;this.g.add(w);this.mats=[];
    obj.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;n.material=n.material.clone();n.material.color.multiply(new THREE.Color(.62,.78,.68));n.material.roughness=.35;this.mats.push(n.material);}});this.base=this.mats.map(m=>m.color.clone());
    this.mixer=new THREE.AnimationMixer(obj);
    if(set){this.A={};for(const k in set)this.A[k]=this.mixer.clipAction(set[k]);for(const k of['atk','hit','death1','death2','fall','getup'])if(this.A[k]){this.A[k].setLoop(THREE.LoopOnce);this.A[k].clampWhenFinished=true;}
      // attacco e colpo subito accelerati per stare nei tempi del gioco; la risalita è la caduta a terra vista al contrario: da sdraiato si rimette in piedi
      if(this.A.atk)this.A.atk.timeScale=set.atk.duration/1.5;if(this.A.hit)this.A.hit.timeScale=set.hit.duration/1.1;
      if(this.A.rise){this.A.rise.setLoop(THREE.LoopOnce);this.A.rise.clampWhenFinished=true;this.A.rise.timeScale=-2.3;}if(this.A.getup)this.A.getup.timeScale=-2.1;if(this.A.fall)this.A.fall.timeScale=1.3;this.curA=null;this.to('walk',0);if(this.A.walk)this.A.walk.time=Math.random()*this.A.walk.getClip().duration;}
    else{this.act=this.mixer.clipAction(clip);this.act.play();this.act.time=Math.random()*clip.duration;}}
  // animazioni registrate dei Risaliti (Universal Animation Library 2, CC0): passaggio morbido da una all'altra
  to(k,f=.3){if(!this.A||this.curA===k||!this.A[k])return;const n=this.A[k];n.reset().setEffectiveWeight(1).fadeIn(f).play();if(n.timeScale<0)n.time=k==='getup'?n.getClip().duration:Math.min(this.riseT0||6,n.getClip().duration);if(this.curA)this.A[this.curA].fadeOut(f);this.curA=k;}
  // carbonizzazione: b da 0 (intatto) a 1 (carbone)
  char(b){(this.mats||[this.mat]).forEach((m,i)=>{m.color.copy(this.base[i]).lerp(CHAR,b);m.roughness=.35+.65*b;m.metalness=.15*(1-b);});}
  pose(f){const w=this.model||this.tor;w.rotation.x=(this.model?0:-.45)+f*1.5;w.position.y=(this.model?0:1)+f*.14;}
  glow(hex,i){for(const m of this.mats||[this.mat]){m.emissive.setHex(hex);m.emissiveIntensity=i;}}
  // risveglio: non compare dal nulla. Dall'acqua o da una pozza risale; altrimenti esce dalla porta più vicina, che si apre;
  // se non ci sono porte vicine, sfonda il pavimento (o la terra) e lascia una buca
  wake(){if(this.state!=='sleep')return;const info=G.roomInfo?G.roomInfo(this.room):{};
    if(!this.fromPool&&!(info.water>.05)){let best=null,bd=7.5;for(const d of info.doors||[]){const dd=Math.hypot(d.x-this.hx,d.z-this.hz);if(dd<bd){bd=dd;best=d;}}
      // un armadio vicino ha la precedenza su una porta: le ante si spalancano e ne esce
      for(const c of info.cabs||[]){if(c.opened)continue;const dd=Math.hypot(c.x-this.hx,c.z-this.hz)*.6;if(dd<bd){bd=dd;best=c;}}
      if(best&&best.n){const n=best.n,i0=best.cab?-.3:.25,i1=best.cab?1.2:1.6;this.state='emerge';this.emT=0;this.emFrom=[best.x+n[0]*i0,best.z+n[1]*i0];this.emTo=[best.x+n[0]*i1,best.z+n[1]*i1];
        this.g.position.set(this.emFrom[0],0,this.emFrom[1]);this.g.rotation.y=Math.atan2(-n[0],-n[1]);G.openDoor&&G.openDoor(best);sfx.creak();setTimeout(sfx.thud,400);return;}
      hole(this.room,this.hx,this.hz,info.out);}
    this.state='rise';this.riseT=0;this.g.position.set(this.hx,-2.6,this.hz);sfx.splash();setTimeout(sfx.thud,600);}
  // a terra: crolla, resta giù un po', poi si rimette in piedi
  knock(t,d){this.state='down';this.downEnd=t+d;this.downT=0;risVoice('defeated',2,0);setTimeout(()=>sfx.thud(),380);}
  stun(t,d=3){if(this.state!=='stun')risVoice('defeated',2,0);this.hitT=t+.9;this.state='stun';this.stunEnd=t+d;}
  // sangue: schizzi a ogni colpo; quando muore, una pozza che si allarga piano sotto il corpo
  bleed(dead,instant){const C=this.g.position;if(!instant)spray(this.room,C.x,C.y+1.1,C.z,dead?14:7);
    if(!dead)return;if(!this.pool){this.pool=new THREE.Mesh(poolGeo,bloodMat());this.pool.renderOrder=1;this.g.add(this.pool);}
    this.pool.visible=true;this.pool.position.set(0,.014,(R()-.5)*.4);this.pool.rotation.y=R()*6.3;this.poolMax=1.6+R()*.9;this.poolS=instant?this.poolMax:.15;this.pool.scale.setScalar(this.poolS/this.g.scale.x);}
  // colpito di spada: perde forza secondo il colpo; a zero crolla e non si rialza più
  // Leopoldo non sanguina: incassa e barcolla, e solo dopo parecchi colpi crolla, stordito, per poi rialzarsi
  wound(t,dmg,heavy){if(this.leo){if(this.state==='down'||this.state==='getup')return false;this.leoHits=(this.leoHits||0)+(heavy?2:1);
      if(this.leoHits>=5){this.leoHits=0;this.knock(t,6.5);if(G.leoHit)G.leoHit();}else{this.stun(t,.5);this.hitT=t+.5;}return false;}
    if(this.noBurn||this.noKill){this.stun(t,2.5);this.bleed(0);return false;}
    if(this.state==='down')dmg+=1;this.hp-=dmg;
    if(this.hp>0){if(heavy&&!this.beast&&this.state!=='down'&&R()<.55)this.knock(t,2+R()*1.2);else this.stun(t,dmg>=1.5?2.2:1.4);this.bleed(0);return false;}
    this.state='slain';this.slainT=0;this.follow=null;risVoice('defeated',2,0);
    if(this.A){const ks=['death1','death2'].filter(k=>this.A[k]);this.deathK=ks[(R()*ks.length)|0];if(this.deathK)this.A[this.deathK].timeScale=1.1+R()*.6;}
    this.g.rotation.y+=(R()-.5)*1.4;this.bleed(1);return true;}
  ignite(){if(this.state==='ash'||this.state==='burn')return;if(this.noBurn){this.state='stun';this.stunEnd=(this.lastT||0)+6;this.hitT=(this.lastT||0)+1;return;}setTimeout(()=>risVoice('defeated',2,0),250);this.state='burn';this.burnT=0;this.follow=null;sfx.ignite();}
  save(){return{hp:this.hp,dk:this.deathK,room:this.room,state:/^(rise|stun|down|getup|grab|pounce|emerge)$/.test(this.state)?'hunt':this.state==='burn'?'ash':this.state,x:this.g.position.x,z:this.g.position.z,ry:this.g.rotation.y};}
  load(s){Object.assign(this,{room:s.room,state:s.state,follow:null,hp:s.hp??3});if(this.pool)this.pool.visible=false;this.g.position.set(s.x,0,s.z);this.g.rotation.y=s.ry;this.g.scale.y=this.g.scale.x;this.glow(0,0);this.flame.visible=false;this.fl.intensity=0;
    if(this.A){this.curA&&this.A[this.curA].stop();this.curA=null;if(s.state==='slain'&&(this.A.death1||this.A.death2)){this.deathK=s.dk||(this.A.death1?'death1':'death2');this.to(this.deathK,0);this.A[this.deathK].time=this.A[this.deathK].getClip().duration;this.mixer.update(0);this.bleed(1,true);}else this.to(s.state==='ash'?'idle':'walk',0);}
    const a=s.state==='ash';this.char(a?1:0);this.pose(a||(s.state==='slain'&&!this.A)?1:0);this.slainT=9;this.sc.visible=a;this.sc.material.opacity=.95;this.ashT=a?14:0;if(this.mixer)this.mixer.timeScale=1;}
  update(dt,t,c){const g=this.g;this.lastT=t;
    if(this.follow&&t>=this.follow.at&&this.state!=='burn'&&this.state!=='gone'){this.room=this.follow.room;g.position.set(this.follow.x,0,this.follow.z);this.follow=null;this.state='hunt';}
    g.visible=this.room===c.cur&&this.state!=='sleep'&&this.state!=='gone';if(!g.visible)return 99;
    const C=g.position,P=c.P,dist=Math.hypot(P.x-C.x,P.z-C.z);
    this.arms[0].rotation.x=Math.sin(t*2.7)*.4;this.arms[1].rotation.x=-Math.sin(t*2.7)*.4;this.head.rotation.z=Math.sin(t*1.3)*.3+(R()<.01?.6:0);
    if(this.state!=='burn'&&this.state!=='ash'&&this.state!=='slain')this.tor.rotation.x=this.state==='stun'?-.95:-.45;
    if(this.A){const k=this.state==='emerge'?(this.emT<.5?'idle':'walk'):this.state==='rise'?'rise':this.state==='down'?'fall':this.state==='getup'?'getup':this.state==='grab'||this.state==='pounce'?'atk':this.state==='stun'?(this.hitT>t?'hit':'idle'):this.state==='hunt'?(this.atkT>t?'atk':this.speed>2.2&&this.A.run?'run':'walk'):this.state==='burn'?'walk':this.state==='slain'?(this.deathK||'hit'):this.curA;this.to(k);}
    if(this.mixer){const ts={down:1,getup:1,grab:.25,pounce:1.4,rise:this.A?.8:.5,stun:this.A?1:.12,hunt:this.A?1:.9+.5*Math.abs(Math.sin(t*2.7)),burn:.3,ash:0,slain:this.deathK?(this.slainT<9?1:0):this.slainT<.6?.8:0}[this.state]??1;this.mixer.update(c.paused?0:dt*ts);
      if(this.state!=='burn'&&this.state!=='ash'&&this.state!=='slain')this.model.rotation.x+=((this.state==='stun'?.35:0)-this.model.rotation.x)*Math.min(1,dt*6);}
    if(this.acc&&g.visible){const q=this.acc,v=q.v;q.sm.getVertexPosition(q.vi,v);q.sm.localToWorld(v);g.worldToLocal(v);q.A.position.copy(v);
      if(q.skirt){const hip=Math.max(.3,v.y*.56);q.skirt.scale.set(q.u,hip,q.u);q.skirt.position.set(0,-v.y+hip/2,0);}}
    if(c.paused)return dist;
    // i comportamenti di gruppo (danza, statue, cieche...) valgono solo da vivi e in piedi: un Risalito abbattuto resta a terra
    if(this.beh&&G.beh&&!/^(slain|ash|burn|down|getup|stun|grab|pounce|emerge|rise)$/.test(this.state)){const rb=G.beh(this,dt,t,c,dist);if(rb!==undefined)return rb;}
    if(this.state==='rise'){this.riseT+=dt;C.y=Math.min(0,-2.6+this.riseT*1.05);if(C.y>=0)this.state='hunt';}
    else if(this.state==='emerge'){this.emT+=dt;const k=Math.min(1,Math.max(0,(this.emT-.5)/1.4));C.x=this.emFrom[0]+(this.emTo[0]-this.emFrom[0])*k;C.z=this.emFrom[1]+(this.emTo[1]-this.emFrom[1])*k;if(this.emT>1.9)this.state='hunt';}
    else if(this.state==='stun'){if(t>this.stunEnd)this.state='hunt';}
    else if(this.state==='down'){this.downT+=dt;if(!this.A)this.pose(Math.min(1,this.downT*2));if(t>this.downEnd){this.state='getup';this.getT=0;}}
    else if(this.state==='getup'){this.getT+=dt;const du=this.A&&this.A.getup?this.A.getup.getClip().duration/2.1:1.2;if(!this.A)this.pose(Math.max(0,1-this.getT/du));if(this.getT>du){this.state='hunt';this.atkT=t+.5;}}
    else if(this.state==='grab'){let da=Math.atan2(-(P.x-C.x),-(P.z-C.z))-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*8);
      if(dist>.75){const l=dist||1;C.x=P.x-(P.x-C.x)/l*.7;C.z=P.z-(P.z-C.z)/l*.7;}}
    else if(this.state==='pounce'){// il balzo della bestia: un arco basso verso dove eri un attimo fa
      this.pT+=dt;const k=Math.min(1,this.pT/.5),nx=this.pF[0]+(this.pTo[0]-this.pF[0])*k,nz=this.pF[1]+(this.pTo[1]-this.pF[1])*k;move(C,nx-C.x,nz-C.z,.35,c.colsFor(0));C.y=Math.sin(k*Math.PI)*.6;
      if(!this.pHit&&dist<1.05&&Math.abs(C.y-P.y)<1.2){this.pHit=1;G.hurt(this,dist);}
      if(k>=1){C.y=0;this.state='stun';this.stunEnd=t+.9;this.hitT=0;this.pCool=t+4+R()*2;}}
    else if(this.state==='burn'){this.burnT+=dt;const b=Math.min(1,this.burnT/3.6),f=b<.4?0:1-(1-(b-.4)/.6)**2;
      // brucia in piedi, barcolla, poi crolla a terra e le fiamme si allargano e si abbassano
      this.char(b);this.glow(0xff3a08,((1-b)*.7+.12)*(.65+.35*Math.sin(t*27+Math.sin(t*9))));this.pose(f);g.rotation.y+=Math.sin(t*5)*dt*(1-f);
      burn(C.x,C.y+.05,C.z,.3+.35*f,1.75*(1-f*.8),1-b*.35,dt);this.fl.intensity=(5.5-2*b)*(.8+.2*Math.sin(t*23)+.1*R());this.fl.position.y=1.2-.8*f;
      this.sc.visible=true;this.sc.material.opacity=.95*b;
      if(this.burnT>3.6){this.state='ash';this.ashT=0;}}
    else if(this.state==='slain'){this.slainT+=dt;if(this.pool&&this.poolS<this.poolMax){this.poolS=Math.min(this.poolMax,this.poolS+dt*(.5-.04*this.slainT>0?.5-.04*this.slainT:.08));this.pool.scale.setScalar(this.poolS/this.g.scale.x);}if(this.slainT<4&&R()<dt*3){const C=this.g.position;spray(this.room,C.x+(R()-.5)*.6,.5,C.z+(R()-.5)*.6,1);}const f=Math.min(1,Math.max(0,(this.slainT-.25)/.7));if(!this.deathK)this.pose(f*f*(3-2*f));if(this.slainT<.9)g.rotation.y+=Math.sin(t*7)*dt*.6;return 99;}
    else if(this.state==='ash'){this.ashT+=dt;const k=Math.max(0,1-this.ashT/28);this.glow(0x5a1000,.18*k*(.7+.3*Math.sin(t*2.3+this.hx)));
      if(k>0)smolder(C.x,C.y+.3,C.z,k,dt);this.fl.intensity=1.4*k*k;return 99;}
    else if(this.state==='hunt'&&c.alive){const rt=c.route&&c.route(C,P),tx=rt?rt[0]:P.x,tz=rt?rt[1]:P.z,dx=tx-C.x,dz=tz-C.z,l=Math.hypot(dx,dz)||1,v=this.speed*(.55+.45*Math.abs(Math.sin(t*2.7)))*dt;
      if(rt||dist>.7)move(C,dx/l*v,dz/l*v,.35,c.colsFor(C.y));if(c.ground)C.y=c.ground(C.x,C.z,C.y);
      let da=Math.atan2(-dx,-dz)-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*5);
      if(this.beast&&dist>2.4&&dist<4.6&&t>(this.pCool||0)&&Math.abs(da)<.5&&Math.abs(C.y-P.y)<.5){this.state='pounce';this.pT=0;this.pHit=0;this.pF=[C.x,C.z];const k=Math.min(1,(dist+.4)/dist);this.pTo=[C.x+(P.x-C.x)*k,C.z+(P.z-C.z)*k];risVoice('attack',0,0);return dist;}
      if(dist<1.6&&Math.abs(C.y-P.y)<1&&!(this.atkT>t-.6)){this.atkT=t+1.3;this.grabTry=!this.beast&&R()<(this.leo?.45:.3);}
      if(dist<.85&&Math.abs(C.y-P.y)<1){if(this.grabTry&&G.grab&&G.grab(this)){this.grabTry=false;return dist;}G.hurt(this,dist);}}
    return dist;}}


// ogni gruppo di annegati porta i segni della sua notte: parrucche incipriate per gli invitati del Ballo, maschere per i comici,
// croste di sale per le salinaie, terra per gli sterratori, cappelli da pescatore; Ettore nella sua vestaglia, Ines vestita da sposa
function dress(c,k){let sm=null,best=0;k.traverse(n=>{if(n.isSkinnedMesh&&n.skeleton.bones.length>best){best=n.skeleton.bones.length;sm=n;}});if(!sm)return;
  // il punto più alto della testa, seguito vertice per vertice mentre il corpo si muove: gli accessori stanno sempre lì sopra
  const pa=sm.geometry.attributes.position;let vi=0,my=-1e9;for(let i=0;i<pa.count;i++){const y=pa.getY(i);if(y>my){my=y;vi=i;}}
  c.g.updateMatrixWorld(true);const top=new THREE.Vector3();sm.getVertexPosition(vi,top);sm.localToWorld(top);const box=new THREE.Box3().setFromObject(c.model);
  const H0=Math.max(.5,top.y-box.min.y),u=H0/1.75; // proporzioni del corpo: 1 = un uomo di 1,75 m
  const A=new THREE.Group();c.g.add(A);c.acc={sm,vi,A,u,v:new THREE.Vector3()};
  const tint=(hex,k2,rough)=>{for(const m of c.mats){m.color.lerp(new THREE.Color(hex),k2);if(rough!==undefined)m.roughness=rough;}c.base=c.mats.map(m=>m.color.clone());};
  // coordinate degli accessori: origine sulla sommità del capo, -z davanti al viso, y in alto
  const put=(geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x*u,y*u,z*u);m.scale.set(sx*u,sy*u,sz*u);m.castShadow=true;A.add(m);return m;};
  if(c.beh==='dance'){tint(0xe6e0d4,.35);const wm=new THREE.MeshStandardMaterial({color:0xe8e4da,roughness:.95}),S=new THREE.SphereGeometry(1,12,10);
    put(S,wm,0,-.06,.02,.135,.1,.14);for(const s of[-1,1])for(const y of[-.12,-.2])put(S,wm,s*.12,y,.04,.055,.055,.055);put(S,wm,0,-.2,.15,.05,.05,.05);}
  else if(c.beh==='statue'){tint(0x4a3a3a,.3);const mk=put(new THREE.SphereGeometry(1,16,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xf2eee4,roughness:.35}),0,-.14,-.075,.085,.11,.05);mk.rotation.x=-Math.PI/2;
    for(const s of[-1,1]){const e=put(new THREE.CircleGeometry(1,10),new THREE.MeshBasicMaterial({color:0x050505}),s*.035,-.11,-.128,.016,.012,1);e.rotation.y=Math.PI;}}
  else if(c.room==='ser'||c.room==='sln'){tint(0xd8d8cc,.55,1);put(new THREE.SphereGeometry(1,12,8,0,Math.PI*2,0,Math.PI*.55),new THREE.MeshStandardMaterial({color:0xcfc8b4,roughness:1}),0,-.05,.01,.125,.11,.13);}
  else if(c.room==='pom'||c.room==='gal'){tint(0x5a4a32,.45,1);put(new THREE.CylinderGeometry(1,1.04,1,14),new THREE.MeshStandardMaterial({color:0x3a3028,roughness:1}),0,-.01,.01,.12,.07,.125);}
  else if(c.room==='cas'){tint(0x3a4a44,.3);const hm=new THREE.MeshStandardMaterial({color:0x2a2620,roughness:.9});put(new THREE.CylinderGeometry(1,1,1,20),hm,0,-.03,0,.27,.015,.27);put(new THREE.CylinderGeometry(1,1.08,1,14),hm,0,.02,0,.11,.1,.11);}
  else if(c.beh==='ally'){tint(0x6a2e2a,.5);for(const m of c.mats){m.emissive.setHex(0x0a1a2a);m.emissiveIntensity=.6;}c.base=c.mats.map(m=>m.color.clone());c.acc=null;A.removeFromParent();}
  else if(c.beh==='ines'){tint(0xf0ece2,.7);const dm=new THREE.MeshStandardMaterial({color:0xeee8dc,roughness:.8,emissive:0x1a2622,emissiveIntensity:.6,side:THREE.DoubleSide});
    // l'abito segue il corpo da sotto il capo fino a terra; il velo scende dalla testa sulle spalle
    c.acc.skirt=put(new THREE.CylinderGeometry(.2,.62,1,18,1,true),dm,0,0,0,1,1,1);
    put(new THREE.ConeGeometry(.24,.75,16,1,true),new THREE.MeshStandardMaterial({color:0xf4f2ea,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}),0,-.33,.05,1,1,1);}
  else{c.acc=null;A.removeFromParent();}}
// ---------- modelli 3D (Sketchfab): il perito e i Risaliti ----------
let ANIM=null;
export function loadModels(onProgress){const L=new GLTFLoader(),done=[0,0,0],tot=[5059132,3443228,6384292];
  const prog=i=>e=>{done[i]=e.loaded;onProgress&&onProgress((done[0]+done[1]+done[2])/(tot[0]+tot[1]+tot[2]));};
  // nel repository i modelli stanno in models/; nell'artifact di Claude sono serviti come asset
  const get=(urls,pr)=>L.loadAsync(urls[0],pr).catch(e=>urls.length>1?get(urls.slice(1),pr):Promise.reject(e));
  const anim=(async()=>{for(const u of['models/perito_anim.json','/_blob/86dcf6f44320e30aba31f86231743b3f']){try{const r=await fetch(u);if(r.ok)return ANIM=await r.json();}catch(e){}}})();
  const man=Promise.all([get(['models/perito.glb','/_blob/1ac9e43e0144ba9e8c858d0cd762b098'],prog(0)),anim]).then(([g])=>{
    const m=g.scene;m.rotation.y=Math.PI;m.scale.setScalar(.97);
    // il perito: completo nero, barba e baffi; i colori sono già nel modello
    m.traverse(n=>{if(!n.isMesh)return;n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false;});
    for(const ch of H.body.children)if(ch.isMesh)ch.visible=false;H.legL.visible=H.legR.visible=false;H.armL.children[0].visible=false;
    H.body.add(m);H.model=m;m.updateMatrixWorld(true);
    const B={};m.traverse(n=>{if(n.isBone)B[n.name.replace(/_\d+$/,'')]=n;});
    const mixer=new THREE.AnimationMixer(m);if(g.animations[0])mixer.clipAction(g.animations[0]).play();
    // la spada nella destra, come nelle mosse registrate; la lanterna passa nella sinistra
    // la lanterna non è incollata alla mano: pende sotto il pugno, sempre dritta, e oscilla un poco quando si cammina
    H.lantern.visible=false; // niente lanterna: il perito ha le mani libere
    {// impugnatura nel pugno: la lama esce dal lato del pollice, lungo la linea delle nocche (dal mignolo all'indice)
      const hand=B.RightHand,ip=new THREE.Vector3(),pp=new THREE.Vector3(),mp=new THREE.Vector3();hand.add(H.poker);H.poker.position.set(0,0,0);H.poker.rotation.set(0,0,0);
      const loc=b=>{const w=b.getWorldPosition(new THREE.Vector3());return hand.worldToLocal(w);};
      if(B.RightHandIndex1&&B.RightHandPinky1&&B.RightHandMiddle1){ip.copy(loc(B.RightHandIndex1));pp.copy(loc(B.RightHandPinky1));mp.copy(loc(B.RightHandMiddle1));
        const dir=ip.clone().sub(pp).normalize(),fing=mp.clone().normalize();const ws=hand.getWorldScale(new THREE.Vector3()).x||1;
        H.poker.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);H.poker.position.copy(mp).multiplyScalar(.62).addScaledVector(dir,-.02/ws).addScaledVector(fing.clone().cross(dir).normalize(),.025/ws);H.poker.scale.setScalar(1/ws);}}
    const hw=new THREE.Vector3();let swing=0,swingV=0,lastX=0;const lk=new THREE.Vector3();let lookY=0,lookP=0;
    // sangue dei Risaliti sulla giacca: macchie verde scuro che restano addosso
    const stainM=new THREE.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='rgba(18,34,16,.85)';
      for(let i=0;i<9;i++){g.beginPath();g.arc(32+(Math.random()-.5)*30,32+(Math.random()-.5)*30,3+Math.random()*9,0,7);g.fill();}return new THREE.CanvasTexture(c);})(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
    let stains=0;H.stain=()=>{const bone=B.Spine2||B.Spine1;if(!bone||stains>=7)return;stains++;H.g.updateMatrixWorld(true);
      const p=H.g.localToWorld(new THREE.Vector3((Math.random()-.5)*.24,1.12+Math.random()*.32,-.15)),f=H.g.localToWorld(new THREE.Vector3(0,0,-1)).sub(H.g.getWorldPosition(new THREE.Vector3()));
      const s=new THREE.Mesh(new THREE.PlaneGeometry(.09+Math.random()*.08,.09+Math.random()*.08),stainM);s.position.copy(p);scene.add(s);s.lookAt(p.clone().add(f));s.rotateZ(Math.random()*6);bone.attach(s);};
    const q=new THREE.Quaternion(),q2=new THREE.Quaternion(),v=new THREE.Vector3(),ax=new THREE.Vector3(),hq=new THREE.Quaternion();
    const AX=new THREE.Vector3(1,0,0),AY=new THREE.Vector3(0,1,0),AZ=new THREE.Vector3(0,0,1);
    function rot(b,a,A=AX){if(!b||!a)return;b.parent.getWorldQuaternion(q);ax.copy(A).applyQuaternion(H.g.quaternion).applyQuaternion(q.invert());b.quaternion.premultiply(q2.setFromAxisAngle(ax,a));}
    function hang(o,hand,off,extra){hand.getWorldQuaternion(q);hand.getWorldScale(v);H.g.getWorldQuaternion(hq);if(extra)hq.multiply(q2.setFromAxisAngle(ax.set(1,0,0),extra));
      o.quaternion.copy(q).invert().multiply(hq);o.position.copy(off).applyQuaternion(q.clone().invert()).divide(v);}
    const offL=new THREE.Vector3(0,-.1,-.02),offP=new THREE.Vector3(0,-.02,0);
    // animazioni registrate (Universal Animation Library di Quaternius, CC0), adattate allo scheletro del perito:
    // attesa, camminata, corsa leggera e corsa si mescolano secondo la velocità; la camminata va a ritroso quando arretra
    const A={};if(ANIM)for(const k in ANIM){const c=THREE.AnimationClip.parse(ANIM[k]);
      // le spalle restano in posa di riposo: lo scheletro di questo modello le porterebbe indietro, come una gobba
      c.tracks=c.tracks.filter(tr=>!/Shoulder/.test(tr.name));
      // la corsa della libreria è uno scatto da atleta: per un perito del 1924 si smorza il saltello del bacino
      if(k==='jog')for(const tr of c.tracks)if(/Hips.*position/.test(tr.name)){const v=tr.values;let m=0;for(let i=1;i<v.length;i+=3)m+=v[i];m/=v.length/3;for(let i=1;i<v.length;i+=3)v[i]=m+(v[i]-m)*.35;}
      A[k]=mixer.clipAction(c);}
    // camminata formale, composta, da perito del 1924
    if(A.walkF)A.walk=A.walkF;if(A.throw){A.throw.setLoop(THREE.LoopOnce);}
    const loco=A.idle&&A.walk&&A.jog;mixer.stopAllAction();
    if(loco){for(const k of['idle','walk','jog'])A[k].play();A.idle.setEffectiveWeight(1);A.walk.setEffectiveWeight(0);A.jog.setEffectiveWeight(0);}
    else if(g.animations[0])mixer.clipAction(g.animations[0]).play();
    for(const k of['hit','pick'])if(A[k]){A[k].setLoop(THREE.LoopOnce);A[k].clampWhenFinished=false;}
    if(A.death){A.death.setLoop(THREE.LoopOnce);A.death.clampWhenFinished=true;}
    let W=[1,0,0];
    H.play=(k,w=1)=>{const a=A[k];if(!a)return;a.reset();a.setEffectiveWeight(w);a.play();};
    H.die=()=>{if(!A.death)return;for(const k of['idle','walk','jog'])A[k]&&A[k].fadeOut(.3);A.death.reset().fadeIn(.2).play();};
    H.revive=()=>{if(!loco)return;A.death&&A.death.stop();for(const k of['idle','walk','jog']){A[k].stop();A[k].play();}W=[1,0,0];};
    // mosse di spada: fendente, rovescio, colpo pesante. Prendono il corpo intero; camminata e attesa tornano piano alla fine
    let sw=null;for(const k of['swA','swB','swC','swD','hook','roll'])if(A[k]){A[k].setLoop(THREE.LoopOnce);A[k].clampWhenFinished=true;}
    H.attack=(k,ts=1)=>{const a=A[k];if(!a)return 0;if(sw&&sw!==a)sw.stop();sw=a;a.reset();a.setEffectiveTimeScale(ts);a.setEffectiveWeight(0);a.play();return a.getClip().duration/ts;};
    H.rig=(dt,ph,amp,atk)=>{
      let aw=0;if(sw){const d=sw.getClip().duration,p=sw.time/d;aw=p<.1?p/.1:p>.82?Math.max(0,(1-p)/.18):1;if(p>=.999||!sw.isRunning()&&p>.5){sw.stop();sw=null;aw=0;}else sw.setEffectiveWeight(aw);}
      if(loco&&!(A.death&&A.death.isRunning())){const v=Math.abs(amp)*1.6,dir=amp<0?-1:1;
        // pesi: fermo → attesa; fino a 1.6 m/s camminata; oltre, verso la corsa leggera
        const j=Math.min(1,Math.max(0,(v-1.7)/1));const tw=v<.05?[1,0,0]:v<=1.7?[Math.max(0,1-v/.6),Math.min(1,v/.6),0]:[.3*j,1-j,.7*j]; // in corsa un terzo di posa ferma: passi più corti, braccia più composte
        for(let i=0;i<3;i++)W[i]+=(tw[i]-W[i])*Math.min(1,dt*8);
        const lk=1-aw;A.idle.setEffectiveWeight(W[0]*lk);A.walk.setEffectiveWeight(W[1]*lk);A.jog.setEffectiveWeight(W[2]*lk);
        A.walk.timeScale=dir*Math.max(.55,Math.min(1.5,v/1.35));A.jog.timeScale=Math.max(.7,Math.min(1.3,v/2.9));}
      mixer.update(dt);
      // la sinistra regge la lanterna un po' avanti, senza farla dondolare troppo; la destra tiene la spada bassa, la punta verso terra
      if(!sw&&H.poker.visible)rot(B.RightHand,.9,AZ);
      // lo sguardo: testa e collo si girano piano verso l'oggetto o la minaccia più vicina (H.look, un punto nel mondo)
      {let ty=0,tp=0;if(H.look&&!sw){lk.copy(H.look);H.g.worldToLocal(lk);const yaw=Math.atan2(-lk.x,-lk.z),dist=Math.hypot(lk.x,lk.z);
          if(Math.abs(yaw)<1.9){ty=Math.max(-1.05,Math.min(1.05,yaw));tp=Math.max(-.45,Math.min(.35,Math.atan2(lk.y-1.62,Math.max(.4,dist))));}}
        lookY+=(ty-lookY)*Math.min(1,dt*3.5);lookP+=(tp-lookP)*Math.min(1,dt*3.5);
        if(B.Neck){rot(B.Neck,lookY*.45,AY);rot(B.Neck,lookP*.4,AX);}if(B.Head){rot(B.Head,lookY*.55,AY);rot(B.Head,lookP*.6,AX);}}
      {B.LeftHand.getWorldPosition(hw);H.g.worldToLocal(hw);const L=H.lantern;const acc=(hw.z-lastX)/Math.max(dt,.001);lastX=hw.z;
        swingV+=(-swing*30-swingV*3-acc*.6)*dt;swing+=swingV*dt;swing=Math.max(-.5,Math.min(.5,swing));
        L.position.set(hw.x,hw.y-.04,hw.z);L.rotation.set(swing,0,0);}};});
  // i Risaliti: un solo modello animato (camminata, attese, tre attacchi, colpito, due morti, ruggito, corsa), con piccole differenze di statura
  // i Risaliti: due corpi animati. Quasi tutti uomini annegati; alcuni sono diventati altro, a quattro zampe, con il collo lungo e una faccia d'uomo
  const zom=Promise.all([get(['models/risalito.glb','/_blob/2b7bda2ffc479466b8f2e724a6dd97fd'],prog(1)),get(['models/lupo.glb','/_blob/7ebb3b67e32faa9a7f248071ad221539'],prog(2)).catch(()=>null)]).then(([g,w])=>{
    const by=(G0,n)=>G0.animations.find(a=>a.name===n);let plain=0;
    CR.forEach((c,i)=>{const beast=w&&!c.beh&&!c.noBurn&&!c.noKill&&(plain++%3===2);let set,k,sc;
      if(beast){k=skClone(w.scene);const d=by(w,'death');
        set={idle:by(w,i%2?'idle':'idle2'),walk:by(w,'walk'),atk:by(w,i%2?'atk1':'atk2'),rise:d&&d.clone(),hit:by(w,'hit2'),death1:d,fall:d&&d.clone(),getup:d&&d.clone()};sc=1.12+(i*37%9)/100;c.riseT0=2.6;c.beast=1;}
      else{k=skClone(g.scene);
        // la risalita usa una copia della caduta: la stessa clip darebbe la stessa azione, e la morte verrebbe riprodotta al contrario
        set={idle:by(g,i%2?'idle1':'idle2'),walk:by(g,'walk'),atk:by(g,['atk1','atk2','atk3'][i%3]),rise:by(g,'death1')&&by(g,'death1').clone(),hit:by(g,'hit'),death1:by(g,'death1'),death2:by(g,'death2'),fall:by(g,'death2')&&by(g,'death2').clone(),getup:by(g,'death2')&&by(g,'death2').clone(),run:by(g,'run'),roar:by(g,'roar')};sc=.93+(i*37%13)/100;}
      for(const n in set)if(!set[n])delete set[n];
      if(c.leo)sc=1.1;
      const holder=new THREE.Group();holder.add(k);holder.scale.setScalar(sc);
      // Leopoldo si riconosce: più alto degli altri e più scuro, quasi nero, come chi è stato nell'acqua più a lungo
      if(c.leo)k.traverse(n=>{if(n.isMesh){n.material=n.material.clone();n.material.color.multiplyScalar(.45);n.material.color.b*=1.25;}});
      c.setModel(holder,null,set);if(!c.beast)dress(c,k);});});
  return Promise.all([man,zom]);}
