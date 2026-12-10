// Villa Ossola - il perito (protagonista) e i Risaliti
import {THREE,V,R,M,Mt,scene,limb,move,G} from './core.js';
import {sfx} from './audio.js';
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
  H.poker=new THREE.Group();H.poker.position.set(-.05,-.6,.05);H.poker.visible=false;H.armL.add(H.poker);
  limb(V(0,0,0),V(0,-.8,-.12),.012,Mt.iron,H.poker);limb(V(0,-.8,-.12),V(0,-.78,-.24),.012,Mt.iron,H.poker);}

// ---------- i Risaliti ----------
export const CR=[];
const eyeM=new THREE.MeshBasicMaterial({color:0xa8c898,fog:false});
export class Risalito{
  constructor(room,x,z,opt={}){Object.assign(this,{room,hx:x,hz:z,state:'sleep',speed:opt.speed||1.45,riseT:0,stunEnd:0,burnT:0,follow:null,noFollow:opt.noFollow});
    this.mat=M({color:0x0b130f,roughness:.2,metalness:.15});const m=this.mat;
    const g=this.g=new THREE.Group();g.visible=false;g.scale.setScalar(opt.scale||1);scene.add(g);
    limb(V(-.12,0,0),V(-.1,1.0,.05),.05,m,g);limb(V(.12,0,0),V(.1,1.0,-.05),.05,m,g);
    const tor=this.tor=new THREE.Group();tor.position.y=1;tor.rotation.x=-.45;g.add(tor);
    mesh(new THREE.CylinderGeometry(.2,.12,1.05,10),m,tor,0,.52);
    const h=this.head=mesh(new THREE.SphereGeometry(.12,12,10),m,tor,.03,1.2,-.04);h.scale.set(.8,1.45,.9);
    for(const sx of[-.05,.05]){const e=new THREE.Mesh(new THREE.SphereGeometry(.014,6,6),eyeM);e.position.set(sx,.04,-.1);h.add(e);}
    this.arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.22,.95,0);tor.add(a);limb(V(0,0,0),V(s*.1,-1.3,-.12),.035,m,a);return a;});
    this.flame=mesh(new THREE.ConeGeometry(.4,1.6,10,1,true),new THREE.MeshBasicMaterial({color:0xff8a30,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),g,0,1);
    this.flame.castShadow=false;this.flame.visible=false;this.fl=new THREE.PointLight(0xff7a2a,0,7,2);this.fl.position.y=1.2;g.add(this.fl);
    CR.push(this);}
  get active(){return this.state==='hunt'||this.state==='stun';}
  wake(){if(this.state!=='sleep')return;this.state='rise';this.riseT=0;this.g.position.set(this.hx,-2.6,this.hz);sfx.splash();setTimeout(sfx.thud,600);}
  stun(t){this.state='stun';this.stunEnd=t+3;}
  ignite(){this.state='burn';this.burnT=0;this.follow=null;sfx.ignite();}
  save(){return{room:this.room,state:this.state==='rise'?'hunt':this.state==='burn'?'gone':this.state==='stun'?'hunt':this.state,x:this.g.position.x,z:this.g.position.z,ry:this.g.rotation.y};}
  load(s){Object.assign(this,{room:s.room,state:s.state,follow:null});this.g.position.set(s.x,0,s.z);this.g.rotation.y=s.ry;this.g.scale.y=this.g.scale.x;this.mat.emissiveIntensity=0;this.flame.visible=false;this.fl.intensity=0;}
  update(dt,t,c){const g=this.g;
    if(this.follow&&t>=this.follow.at&&this.state!=='burn'&&this.state!=='gone'){this.room=this.follow.room;g.position.set(this.follow.x,0,this.follow.z);this.follow=null;this.state='hunt';}
    g.visible=this.room===c.cur&&this.state!=='sleep'&&this.state!=='gone';if(!g.visible)return 99;
    const C=g.position,P=c.P,dist=Math.hypot(P.x-C.x,P.z-C.z);
    this.arms[0].rotation.x=Math.sin(t*2.7)*.4;this.arms[1].rotation.x=-Math.sin(t*2.7)*.4;this.head.rotation.z=Math.sin(t*1.3)*.3+(R()<.01?.6:0);
    this.tor.rotation.x=this.state==='stun'?-.95:-.45;
    if(c.paused)return dist;
    if(this.state==='rise'){this.riseT+=dt;C.y=Math.min(0,-2.6+this.riseT*1.05);if(C.y>=0)this.state='hunt';}
    else if(this.state==='stun'){if(t>this.stunEnd)this.state='hunt';}
    else if(this.state==='burn'){this.burnT+=dt;this.mat.emissive.setHex(0xff5010);this.mat.emissiveIntensity=1+Math.sin(t*30)*.5;
      C.y=-this.burnT*.5;g.scale.y=g.scale.x*Math.max(.2,1-this.burnT*.3);this.flame.visible=true;this.flame.scale.set(1,1+.2*Math.sin(t*17),1);this.fl.intensity=4+Math.sin(t*23)*1.5;
      if(this.burnT>2.6){this.state='gone';g.visible=false;this.fl.intensity=0;}}
    else if(this.state==='hunt'&&c.alive){const dx=P.x-C.x,dz=P.z-C.z,l=dist||1,v=this.speed*(.55+.45*Math.abs(Math.sin(t*2.7)))*dt;
      if(dist>.7)move(C,dx/l*v,dz/l*v,.35,c.cols);
      let da=Math.atan2(-dx,-dz)-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*5);
      if(dist<.85)G.hurt(this,dist);}
    return dist;}}
