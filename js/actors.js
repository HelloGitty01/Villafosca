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
  const l=H.lamp=new THREE.PointLight(0xffa860,14,16,2);l.position.set(0,-.1,-.12);l.castShadow=true;l.shadow.mapSize.set(512,512);l.shadow.bias=-.004;l.shadow.normalBias=.03;l.shadow.camera.near=.12;L.add(l);
  // la spada (l'oggetto si chiama ancora poker nel salvataggio, per compatibilità con le partite già iniziate)
  H.poker=new THREE.Group();H.poker.add(makeSword());H.poker.position.set(-.05,-.6,.05);H.poker.rotation.x=Math.PI;H.poker.visible=false;H.armL.add(H.poker);}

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
  get active(){return this.state==='hunt'||this.state==='stun';}
  // sostituisce il corpo procedurale con un modello animato
  setModel(obj,clip,set){for(const ch of[...this.g.children])if(ch!==this.flame&&ch!==this.fl)ch.visible=false;
    const w=this.model=new THREE.Group();w.add(obj);w.rotation.y=Math.PI;this.g.add(w);this.mats=[];
    obj.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;n.material=n.material.clone();n.material.color.multiply(new THREE.Color(.62,.78,.68));n.material.roughness=.35;this.mats.push(n.material);}});this.base=this.mats.map(m=>m.color.clone());
    this.mixer=new THREE.AnimationMixer(obj);
    if(set){this.A={};for(const k in set)this.A[k]=this.mixer.clipAction(set[k]);for(const k of['atk','hit','death'])if(this.A[k]){this.A[k].setLoop(THREE.LoopOnce);this.A[k].clampWhenFinished=true;}
      // attacco e colpo subito accelerati per stare nei tempi del gioco; la risalita è la caduta a terra vista al contrario: da sdraiato si rimette in piedi
      if(this.A.atk)this.A.atk.timeScale=set.atk.duration/1.5;if(this.A.hit)this.A.hit.timeScale=set.hit.duration/1.1;if(this.A.death)this.A.death.timeScale=1.4;
      if(this.A.rise){this.A.rise.setLoop(THREE.LoopOnce);this.A.rise.clampWhenFinished=true;this.A.rise.timeScale=-2.3;}this.curA=null;this.to('walk',0);if(this.A.walk)this.A.walk.time=Math.random()*this.A.walk.getClip().duration;}
    else{this.act=this.mixer.clipAction(clip);this.act.play();this.act.time=Math.random()*clip.duration;}}
  // animazioni registrate dei Risaliti (Universal Animation Library 2, CC0): passaggio morbido da una all'altra
  to(k,f=.3){if(!this.A||this.curA===k||!this.A[k])return;const n=this.A[k];n.reset().setEffectiveWeight(1).fadeIn(f).play();if(n.timeScale<0)n.time=Math.min(6,n.getClip().duration);if(this.curA)this.A[this.curA].fadeOut(f);this.curA=k;}
  // carbonizzazione: b da 0 (intatto) a 1 (carbone)
  char(b){(this.mats||[this.mat]).forEach((m,i)=>{m.color.copy(this.base[i]).lerp(CHAR,b);m.roughness=.35+.65*b;m.metalness=.15*(1-b);});}
  pose(f){const w=this.model||this.tor;w.rotation.x=(this.model?0:-.45)+f*1.5;w.position.y=(this.model?0:1)+f*.14;}
  glow(hex,i){for(const m of this.mats||[this.mat]){m.emissive.setHex(hex);m.emissiveIntensity=i;}}
  wake(){if(this.state!=='sleep')return;this.state='rise';this.riseT=0;this.g.position.set(this.hx,-2.6,this.hz);sfx.splash();setTimeout(sfx.thud,600);}
  stun(t,d=3){if(this.state!=='stun')risVoice('defeated',2,0);this.hitT=t+.9;this.state='stun';this.stunEnd=t+d;}
  // colpito di spada: perde forza secondo il colpo; a zero crolla e non si rialza più
  wound(t,dmg){if(this.noBurn||this.noKill){this.stun(t,2.5);return false;}this.hp-=dmg;if(this.hp>0){this.stun(t,dmg>=1.5?2.2:1.4);return false;}
    this.state='slain';this.slainT=0;this.follow=null;risVoice('defeated',2,0);return true;}
  ignite(){if(this.state==='ash'||this.state==='burn')return;if(this.noBurn){this.state='stun';this.stunEnd=(this.lastT||0)+6;this.hitT=(this.lastT||0)+1;return;}setTimeout(()=>risVoice('defeated',2,0),250);this.state='burn';this.burnT=0;this.follow=null;sfx.ignite();}
  save(){return{hp:this.hp,room:this.room,state:this.state==='rise'?'hunt':this.state==='burn'?'ash':this.state==='stun'?'hunt':this.state,x:this.g.position.x,z:this.g.position.z,ry:this.g.rotation.y};}
  load(s){Object.assign(this,{room:s.room,state:s.state,follow:null,hp:s.hp??3});this.g.position.set(s.x,0,s.z);this.g.rotation.y=s.ry;this.g.scale.y=this.g.scale.x;this.glow(0,0);this.flame.visible=false;this.fl.intensity=0;
    if(this.A){this.curA&&this.A[this.curA].stop();this.curA=null;if(s.state==='slain'&&this.A.death){this.to('death',0);this.A.death.time=this.A.death.getClip().duration;this.mixer.update(0);}else this.to(s.state==='ash'?'idle':'walk',0);}
    const a=s.state==='ash';this.char(a?1:0);this.pose(a||(s.state==='slain'&&!(this.A&&this.A.death))?1:0);this.slainT=9;this.sc.visible=a;this.sc.material.opacity=.95;this.ashT=a?14:0;if(this.mixer)this.mixer.timeScale=1;}
  update(dt,t,c){const g=this.g;this.lastT=t;
    if(this.follow&&t>=this.follow.at&&this.state!=='burn'&&this.state!=='gone'){this.room=this.follow.room;g.position.set(this.follow.x,0,this.follow.z);this.follow=null;this.state='hunt';}
    g.visible=this.room===c.cur&&this.state!=='sleep'&&this.state!=='gone';if(!g.visible)return 99;
    const C=g.position,P=c.P,dist=Math.hypot(P.x-C.x,P.z-C.z);
    this.arms[0].rotation.x=Math.sin(t*2.7)*.4;this.arms[1].rotation.x=-Math.sin(t*2.7)*.4;this.head.rotation.z=Math.sin(t*1.3)*.3+(R()<.01?.6:0);
    if(this.state!=='burn'&&this.state!=='ash'&&this.state!=='slain')this.tor.rotation.x=this.state==='stun'?-.95:-.45;
    if(this.A){const k=this.state==='rise'?'rise':this.state==='stun'?(this.hitT>t?'hit':'idle'):this.state==='hunt'?(this.atkT>t?'atk':this.speed>2.2&&this.A.run?'run':'walk'):this.state==='burn'?'walk':this.state==='slain'?(this.A.death?'death':'hit'):this.curA;this.to(k);}
    if(this.mixer){const ts={rise:this.A?.8:.5,stun:this.A?1:.12,hunt:this.A?1:.9+.5*Math.abs(Math.sin(t*2.7)),burn:.3,ash:0,slain:this.A&&this.A.death?(this.slainT<8?1:0):this.slainT<.6?.8:0}[this.state]??1;this.mixer.update(c.paused?0:dt*ts);
      if(this.state!=='burn'&&this.state!=='ash'&&this.state!=='slain')this.model.rotation.x+=((this.state==='stun'?.35:0)-this.model.rotation.x)*Math.min(1,dt*6);}
    if(c.paused)return dist;
    if(this.beh&&G.beh){const rb=G.beh(this,dt,t,c,dist);if(rb!==undefined)return rb;}
    if(this.state==='rise'){this.riseT+=dt;C.y=Math.min(0,-2.6+this.riseT*1.05);if(C.y>=0)this.state='hunt';}
    else if(this.state==='stun'){if(t>this.stunEnd)this.state='hunt';}
    else if(this.state==='burn'){this.burnT+=dt;const b=Math.min(1,this.burnT/3.6),f=b<.4?0:1-(1-(b-.4)/.6)**2;
      // brucia in piedi, barcolla, poi crolla a terra e le fiamme si allargano e si abbassano
      this.char(b);this.glow(0xff3a08,((1-b)*.7+.12)*(.65+.35*Math.sin(t*27+Math.sin(t*9))));this.pose(f);g.rotation.y+=Math.sin(t*5)*dt*(1-f);
      burn(C.x,C.y+.05,C.z,.3+.35*f,1.75*(1-f*.8),1-b*.35,dt);this.fl.intensity=(5.5-2*b)*(.8+.2*Math.sin(t*23)+.1*R());this.fl.position.y=1.2-.8*f;
      this.sc.visible=true;this.sc.material.opacity=.95*b;
      if(this.burnT>3.6){this.state='ash';this.ashT=0;}}
    else if(this.state==='slain'){this.slainT+=dt;const f=Math.min(1,Math.max(0,(this.slainT-.25)/.7));if(!(this.A&&this.A.death))this.pose(f*f*(3-2*f));if(this.slainT<.9)g.rotation.y+=Math.sin(t*7)*dt*.6;return 99;}
    else if(this.state==='ash'){this.ashT+=dt;const k=Math.max(0,1-this.ashT/28);this.glow(0x5a1000,.18*k*(.7+.3*Math.sin(t*2.3+this.hx)));
      if(k>0)smolder(C.x,C.y+.3,C.z,k,dt);this.fl.intensity=1.4*k*k;return 99;}
    else if(this.state==='hunt'&&c.alive){const rt=c.route&&c.route(C,P),tx=rt?rt[0]:P.x,tz=rt?rt[1]:P.z,dx=tx-C.x,dz=tz-C.z,l=Math.hypot(dx,dz)||1,v=this.speed*(.55+.45*Math.abs(Math.sin(t*2.7)))*dt;
      if(rt||dist>.7)move(C,dx/l*v,dz/l*v,.35,c.colsFor(C.y));if(c.ground)C.y=c.ground(C.x,C.z,C.y);
      let da=Math.atan2(-dx,-dz)-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*5);
      if(dist<1.6&&Math.abs(C.y-P.y)<1&&!(this.atkT>t-.6))this.atkT=t+1.3;
      if(dist<.85&&Math.abs(C.y-P.y)<1)G.hurt(this,dist);}
    return dist;}}

// ---------- modelli 3D (Sketchfab): il perito e i Risaliti ----------
let ANIM=null;
export function loadModels(onProgress){const L=new GLTFLoader(),done=[0,0],tot=[3214024,3443228];
  const prog=i=>e=>{done[i]=e.loaded;onProgress&&onProgress((done[0]+done[1])/(tot[0]+tot[1]));};
  // nel repository i modelli stanno in models/; nell'artifact di Claude sono serviti come asset
  const get=(urls,pr)=>L.loadAsync(urls[0],pr).catch(e=>urls.length>1?get(urls.slice(1),pr):Promise.reject(e));
  const anim=(async()=>{for(const u of['models/perito_anim.json','/_blob/3f5dc912dd8243a1713205054a49c232']){try{const r=await fetch(u);if(r.ok)return ANIM=await r.json();}catch(e){}}})();
  const man=Promise.all([get(['models/perito.glb','/_blob/7e8b504a1333adf64f8435436a6eb1c5'],prog(0)),anim]).then(([g])=>{
    const m=g.scene;m.rotation.y=Math.PI;m.scale.setScalar(.97);
    // abiti in toni d'epoca: niente occhiali, completo marrone scuro, scarpe nere
    m.traverse(n=>{if(!n.isMesh)return;n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false;const nm=n.material.name||'';
      if(/glasses/i.test(nm))n.visible=false;
      if(/look/i.test(nm)){n.material=n.material.clone();n.material.color.setRGB(.5,.42,.34);n.material.roughness=.95;}
      if(/shoes/i.test(nm)){n.material=n.material.clone();n.material.color.setRGB(.2,.16,.13);}});
    for(const ch of H.body.children)if(ch.isMesh)ch.visible=false;H.legL.visible=H.legR.visible=false;H.armL.children[0].visible=false;
    H.body.add(m);H.model=m;m.updateMatrixWorld(true);
    const B={};m.traverse(n=>{if(n.isBone)B[n.name.replace(/_\d+$/,'')]=n;});
    const mixer=new THREE.AnimationMixer(m);if(g.animations[0])mixer.clipAction(g.animations[0]).play();
    // la spada nella destra, come nelle mosse registrate; la lanterna passa nella sinistra
    // la lanterna non è incollata alla mano: pende sotto il pugno, sempre dritta, e oscilla un poco quando si cammina
    H.g.add(H.lantern);H.lantern.scale.setScalar(1);
    {// impugnatura nel pugno: la lama esce dal lato del pollice, lungo la linea delle nocche (dal mignolo all'indice)
      const hand=B.RightHand,ip=new THREE.Vector3(),pp=new THREE.Vector3(),mp=new THREE.Vector3();hand.add(H.poker);H.poker.position.set(0,0,0);H.poker.rotation.set(0,0,0);
      const loc=b=>{const w=b.getWorldPosition(new THREE.Vector3());return hand.worldToLocal(w);};
      if(B.RightHandIndex1&&B.RightHandPinky1&&B.RightHandMiddle1){ip.copy(loc(B.RightHandIndex1));pp.copy(loc(B.RightHandPinky1));mp.copy(loc(B.RightHandMiddle1));
        const dir=ip.clone().sub(pp).normalize(),fing=mp.clone().normalize();const ws=hand.getWorldScale(new THREE.Vector3()).x||1;
        H.poker.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);H.poker.position.copy(mp).multiplyScalar(.62).addScaledVector(dir,-.02/ws).addScaledVector(fing.clone().cross(dir).normalize(),.025/ws);H.poker.scale.setScalar(1/ws);}}
    const hw=new THREE.Vector3();let swing=0,swingV=0,lastX=0;
    const q=new THREE.Quaternion(),q2=new THREE.Quaternion(),v=new THREE.Vector3(),ax=new THREE.Vector3(),hq=new THREE.Quaternion();
    const AX=new THREE.Vector3(1,0,0),AY=new THREE.Vector3(0,1,0),AZ=new THREE.Vector3(0,0,1);
    function rot(b,a,A=AX){if(!b||!a)return;b.parent.getWorldQuaternion(q);ax.copy(A).applyQuaternion(H.g.quaternion).applyQuaternion(q.invert());b.quaternion.premultiply(q2.setFromAxisAngle(ax,a));}
    function hang(o,hand,off,extra){hand.getWorldQuaternion(q);hand.getWorldScale(v);H.g.getWorldQuaternion(hq);if(extra)hq.multiply(q2.setFromAxisAngle(ax.set(1,0,0),extra));
      o.quaternion.copy(q).invert().multiply(hq);o.position.copy(off).applyQuaternion(q.clone().invert()).divide(v);}
    const offL=new THREE.Vector3(0,-.1,-.02),offP=new THREE.Vector3(0,-.02,0);
    // animazioni registrate (Universal Animation Library di Quaternius, CC0), adattate allo scheletro del perito:
    // attesa, camminata, corsa leggera e corsa si mescolano secondo la velocità; la camminata va a ritroso quando arretra
    const A={};if(ANIM)for(const k in ANIM){const c=THREE.AnimationClip.parse(ANIM[k]);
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
    let sw=null;for(const k of['swA','swB','swC'])if(A[k]){A[k].setLoop(THREE.LoopOnce);A[k].clampWhenFinished=true;}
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
      if(!sw){rot(B.LeftArm,.22);rot(B.LeftForeArm,.25);if(H.poker.visible)rot(B.RightHand,.9,AZ);}
      {B.LeftHand.getWorldPosition(hw);H.g.worldToLocal(hw);const L=H.lantern;const acc=(hw.z-lastX)/Math.max(dt,.001);lastX=hw.z;
        swingV+=(-swing*30-swingV*3-acc*.6)*dt;swing+=swingV*dt;swing=Math.max(-.5,Math.min(.5,swing));
        L.position.set(hw.x,hw.y-.04,hw.z);L.rotation.set(swing,0,0);}};});
  // i Risaliti: un solo modello animato (camminata, attese, tre attacchi, colpito, due morti, ruggito, corsa), con piccole differenze di statura
  const zom=get(['models/risalito.glb','/_blob/2b7bda2ffc479466b8f2e724a6dd97fd'],prog(1)).then(g=>{const by=n=>g.animations.find(a=>a.name===n);
    CR.forEach((c,i)=>{const k=skClone(g.scene);
      const set={idle:by(i%2?'idle1':'idle2'),walk:by('walk'),atk:by(['atk1','atk2','atk3'][i%3]),rise:by('death1'),hit:by('hit'),death:by(i%2?'death2':'death1'),run:by('run'),roar:by('roar')};
      for(const n in set)if(!set[n])delete set[n];
      const holder=new THREE.Group();holder.add(k);holder.scale.setScalar(.93+(i*37%13)/100);c.setModel(holder,null,set);});});
  return Promise.all([man,zom]);}
