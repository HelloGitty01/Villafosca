// Villafosca - motore: renderer, post-processing, texture procedurali, materiali, costruzione stanze, collisioni
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
export {THREE};
export const R=Math.random,V=(x,y,z)=>new THREE.Vector3(x,y,z);

// stato condiviso: S = dati di partita, G = funzioni del gioco (riempite da main.js)
export const S={flags:{},items:{},docs:[],oil:70,hp:3,clockH:3};
export const G={};

// ---------- renderer e scena ----------
export const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=2.1;
document.body.prepend(renderer.domElement);
export const scene=new THREE.Scene();
const FOG=0x141a16;scene.background=new THREE.Color(FOG);scene.fog=new THREE.FogExp2(FOG,.026);
scene.add(new THREE.HemisphereLight(0x4a5668,0x1c1610,1.7));
export const cam=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,80);

export const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,cam));
export const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.55,.6,.9);composer.addPass(bloom);composer.addPass(new OutputPass());
export const film=new ShaderPass({uniforms:{tDiffuse:{value:null},uTime:{value:0},uRes:{value:new THREE.Vector2(innerWidth,innerHeight)},uScare:{value:0},uHurt:{value:0},uFade:{value:0}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform float uTime,uScare,uHurt,uFade;uniform vec2 uRes;varying vec2 vUv;
  void main(){vec2 uv=vUv;vec3 c=texture2D(tDiffuse,uv).rgb;float l=dot(c,vec3(.299,.587,.114));
  c=mix(c,vec3(l*1.06,l*.97,l*.76),.45);c*=vec3(.97,1.,.9);
  vec2 d=uv-.5;float vg=smoothstep(.85,.22,length(d*vec2(1.15,1.)));c*=mix(.5,1.,vg);
  c=mix(c,vec3(l*1.3+.08,l*.25,l*.2),uHurt*(1.-vg*.6));
  float n=fract(sin(dot(floor(uv*uRes)+fract(uTime)*97.,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*(.075+uScare*.08);
  c*=.97+.03*sin(uTime*23.)-uScare*.15;c*=1.-uFade;gl_FragColor=vec4(c,1.);}`});
composer.addPass(film);
// ---------- qualità grafica: 0 bassa, 1 media, 2 alta ----------
export const Q={level:2,grass:1,fx:1,hooks:[]};
export function setQuality(l){l=Math.max(0,Math.min(2,l));if(l===Q.level&&Q.set)return;Q.level=l;Q.set=1;
  renderer.setPixelRatio(Math.min(devicePixelRatio,[.75,1,1.5][l]));renderer.setSize(innerWidth,innerHeight);composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight);
  bloom.enabled=l>0;Q.grass=[.35,.7,1][l];Q.fx=[.45,.75,1][l];
  renderer.shadowMap.type=l===0?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;renderer.shadowMap.needsUpdate=true;
  scene.traverse(o=>{if(o.isMaterial)o.needsUpdate=true;if(o.material&&!Array.isArray(o.material))o.material.needsUpdate=true;});
  for(const f of Q.hooks)f(l);}
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);film.uniforms.uRes.value.set(innerWidth,innerHeight);});

// ---------- texture procedurali ----------
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function mk(c,rep){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=8;return t;}
function tex(w,h,draw,rep){const c=canvas(w,h);draw(c.getContext('2d'),w,h);return mk(c,rep);}
function dirt(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=`rgba(0,0,0,${R()*a})`;const s=R()*3+1;g.fillRect(R()*w,R()*h,s,s);}}
function stains(g,w,h,n,col){for(let i=0;i<n;i++){const x=R()*w,y=R()*h,r=20+R()*70,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}}
const woodDraw=(g,w,h)=>{g.fillStyle='#3a2416';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){g.strokeStyle=`rgba(${R()<.5?'0,0,0':'110,70,40'},${R()*.25})`;g.beginPath();const y=R()*h;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+R()*10-5,w*.6,y+R()*10-5,w,y+R()*6-3);g.stroke();}dirt(g,w,h,800,.2);};
const stoneDraw=(base,line)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);const rh=32;for(let y=0;y<h;y+=rh){const off=(y/rh)%2?32:0;for(let x=-64;x<w;x+=64){g.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,230'},${R()*.08})`;g.fillRect(x+off+2,y+2,60,rh-4);}
  g.fillStyle=line;g.fillRect(0,y,w,2);for(let x=-64;x<w;x+=64)g.fillRect(x+off,y,2,rh);}stains(g,w,h,8,'rgba(20,30,15,.45)');dirt(g,w,h,2500,.3);};
export const T={
  marble:tex(512,512,(g,w,h)=>{const s=w/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#2a2622':'#b3a68b';g.fillRect(i*s,j*s,s,s);}
    for(let k=0;k<40;k++){g.strokeStyle=`rgba(${R()<.5?'255,255,255':'60,50,40'},${R()*.15})`;g.beginPath();let x=R()*w,y=R()*h;g.moveTo(x,y);for(let q=0;q<5;q++){x+=R()*80-40;y+=R()*80-40;g.lineTo(x,y);}g.stroke();}
    g.strokeStyle='rgba(0,0,0,.35)';for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*s,0);g.lineTo(i*s,h);g.moveTo(0,i*s);g.lineTo(w,i*s);g.stroke();}
    stains(g,w,h,10,'rgba(40,35,20,.25)');dirt(g,w,h,3000,.25);},[4,4]),
  paper:tex(256,512,(g,w,h)=>{g.fillStyle='#39402f';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){const ox=(y/64)%2?32:0;g.fillStyle='rgba(120,130,90,.18)';g.beginPath();g.ellipse(x+ox+16,y+32,9,20,0,0,7);g.fill();g.beginPath();g.ellipse(x+ox+16,y+14,4,6,0,0,7);g.fill();}
    for(let x=0;x<w;x+=32){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x,0,2,h);}
    stains(g,w,h,8,'rgba(60,45,20,.35)');const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(0,0,0,.35)');gr.addColorStop(.6,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(20,15,5,.45)');g.fillStyle=gr;g.fillRect(0,0,w,h);dirt(g,w,h,2500,.2);},[6,1]),
  paperRed:tex(256,512,(g,w,h)=>{g.fillStyle='#4a2420';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=42){g.fillStyle='rgba(150,110,60,.18)';g.fillRect(x,0,6,h);g.fillRect(x+12,0,2,h);}
    stains(g,w,h,10,'rgba(30,20,10,.45)');dirt(g,w,h,2500,.25);},[5,1]),
  wood:tex(256,256,woodDraw),
  boards:tex(256,256,(g,w,h)=>{woodDraw(g,w,h);g.fillStyle='rgba(0,0,0,.5)';for(let y=0;y<h;y+=32)g.fillRect(0,y,w,2);stains(g,w,h,6,'rgba(0,0,0,.35)');},[5,5]),
  tiles:tex(256,256,(g,w,h)=>{for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){const v=110+R()*30|0;g.fillStyle=`rgb(${v},${v*.55|0},${v*.4|0})`;g.fillRect(x,y,31,31);}stains(g,w,h,8,'rgba(0,0,0,.4)');dirt(g,w,h,2000,.3);},[4,4]),
  stone:tex(256,256,stoneDraw('#4a4a3e','rgba(0,0,0,.55)'),[3,2]),
  brick:tex(256,256,stoneDraw('#5a3a2a','rgba(20,10,5,.6)'),[3,1.5]),
  rug:tex(256,320,(g,w,h)=>{g.fillStyle='#4a1214';g.fillRect(0,0,w,h);g.strokeStyle='#8a6a2a';g.lineWidth=6;g.strokeRect(14,14,w-28,h-28);g.lineWidth=2;g.strokeRect(26,26,w-52,h-52);
    for(let i=0;i<6;i++){g.fillStyle=i%2?'rgba(40,8,10,.6)':'rgba(140,100,40,.3)';g.beginPath();g.ellipse(w/2,h/2,90-i*14,120-i*18,0,0,7);g.fill();}stains(g,w,h,6,'rgba(0,0,0,.4)');dirt(g,w,h,2500,.3);}),
  portrait:tex(200,260,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h*.4,10,w/2,h*.45,w*.8);gr.addColorStop(0,'#3d3020');gr.addColorStop(1,'#0c0907');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.fillStyle='#1a120c';g.beginPath();g.ellipse(w/2,h*.88,80,70,0,0,7);g.fill();g.fillStyle='#8c7656';g.beginPath();g.ellipse(w/2,h*.4,34,46,0,0,7);g.fill();
    g.fillStyle='#120c08';g.beginPath();g.ellipse(w/2-13,h*.37,7,4,0,0,7);g.ellipse(w/2+13,h*.37,7,4,0,0,7);g.fill();g.fillRect(w/2-14,h*.5,28,3);dirt(g,w,h,1500,.35);}),
  books:tex(256,256,(g,w,h)=>{g.fillStyle='#140b06';g.fillRect(0,0,w,h);const rh=h/4,cs=['#5a1a14','#2a3a24','#4a3a1a','#1a2a3a','#6a5a3a','#3a1a2a'];
    for(let r=0;r<4;r++){let x=4;while(x<w-20){const bw=6+R()*12,bh=rh*(.6+R()*.3);g.fillStyle=cs[R()*cs.length|0];g.fillRect(x,r*rh+rh-bh-6,bw,bh);g.fillStyle='rgba(200,170,90,.3)';g.fillRect(x+1,r*rh+rh-bh+6,bw-2,2);x+=bw+1;}
    g.fillStyle='#2a1a0e';g.fillRect(0,r*rh+rh-6,w,6);}stains(g,w,h,5,'rgba(0,0,0,.4)');dirt(g,w,h,1200,.3);},[3,1]),
  // il segno del conte: tre onde chiuse da un argine, il simbolo della bonifica dei Fosca (nessun simbolo religioso)
  sigil:tex(256,256,(g)=>{g.strokeStyle='rgba(225,218,190,.85)';g.lineCap='round';g.lineWidth=3;g.beginPath();g.arc(128,128,108,0,7);g.stroke();
    g.lineWidth=5;for(let k=0;k<3;k++){const y=96+k*32;g.beginPath();for(let x=52;x<=204;x+=4){const yy=y+Math.sin((x-52)/152*Math.PI*3)*9;x===52?g.moveTo(x,yy):g.lineTo(x,yy);}g.stroke();}
    g.lineWidth=7;g.beginPath();g.moveTo(60,188);g.lineTo(196,188);g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(60,70);g.lineTo(196,70);g.stroke();}),

  carving:tex(256,512,(g,w,h)=>{stoneDraw('#3e3e34','rgba(0,0,0,.3)')(g,w,h);g.strokeStyle='rgba(10,10,6,.8)';g.lineWidth=4;
    for(let y=40;y<h-20;y+=46){let x=30;while(x<w-30){const k=R()*4|0;g.beginPath();if(k==0){g.moveTo(x,y);g.lineTo(x+10,y+28);g.lineTo(x+20,y);}else if(k==1){g.arc(x+10,y+14,10,0,7);}else if(k==2){g.moveTo(x,y);g.lineTo(x,y+28);g.moveTo(x,y+8);g.lineTo(x+16,y+2);}else{g.moveTo(x+16,y);g.lineTo(x,y+14);g.lineTo(x+16,y+28);}g.stroke();x+=30;}}}),
  grass:tex(256,256,(g,w,h)=>{g.fillStyle='#1e2416';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=R();g.fillStyle=v<.5?`rgba(60,70,35,${R()*.5})`:v<.8?`rgba(40,30,20,${R()*.5})`:`rgba(90,95,60,${R()*.3})`;g.fillRect(R()*w,R()*h,1+R()*2,2+R()*5);}stains(g,w,h,10,'rgba(10,8,5,.5)');},[10,12]),
  gravel:tex(256,256,(g,w,h)=>{g.fillStyle='#4a463c';g.fillRect(0,0,w,h);for(let i=0;i<4000;i++){const v=60+R()*80|0;g.fillStyle=`rgba(${v},${v-5},${v-15},.6)`;g.beginPath();g.arc(R()*w,R()*h,1+R()*2.5,0,7);g.fill();}stains(g,w,h,8,'rgba(20,25,10,.5)');},[1,8]),
  facade:tex(256,256,(g,w,h)=>{g.fillStyle='#6a6050';g.fillRect(0,0,w,h);stains(g,w,h,25,'rgba(30,35,20,.45)');for(let i=0;i<40;i++){g.strokeStyle=`rgba(0,0,0,${R()*.3})`;g.beginPath();let x=R()*w,y=R()*h;g.moveTo(x,y);for(let k=0;k<4;k++){x+=R()*20-10;y+=R()*25;g.lineTo(x,y);}g.stroke();}
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(20,30,10,.5)');g.fillStyle=gr;g.fillRect(0,0,w,h);dirt(g,w,h,3000,.3);},[5,2]),
  hedge:tex(128,128,(g,w,h)=>{g.fillStyle='#141c10';g.fillRect(0,0,w,h);for(let i=0;i<1500;i++){g.fillStyle=`rgba(${30+R()*40|0},${45+R()*45|0},${20+R()*25|0},${R()*.7})`;g.beginPath();g.ellipse(R()*w,R()*h,2+R()*3,1+R()*2,R()*3,0,7);g.fill();}},[3,1]),
  water:tex(256,256,(g,w,h)=>{g.fillStyle='#0a100c';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=`rgba(120,150,130,${R()*.08})`;g.beginPath();g.ellipse(R()*w,R()*h,10+R()*40,3+R()*8,0,0,7);g.stroke();}},[4,4])};
// quadrante della pendola, ridisegnabile
const clockC=canvas(128,128);T.clock=mk(clockC);
export function drawClock(hr){const g=clockC.getContext('2d');g.clearRect(0,0,128,128);g.fillStyle='#c9b98f';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.strokeStyle='#1a1410';g.lineWidth=2;
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.beginPath();g.moveTo(64+Math.sin(a)*48,64-Math.cos(a)*48);g.lineTo(64+Math.sin(a)*56,64-Math.cos(a)*56);g.stroke();}
  const a=hr/12*Math.PI*2;g.lineWidth=4;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.sin(a)*30,64-Math.cos(a)*30);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(64,64);g.lineTo(64,20);g.stroke();T.clock.needsUpdate=true;}
drawClock(3);

// ---------- materiali ----------
export const M=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.85},o));
export const Mt={floor:M({map:T.marble,roughness:.28}),paper:M({map:T.paper,roughness:.95}),paperRed:M({map:T.paperRed,roughness:.95}),wood:M({map:T.wood,roughness:.6}),
  boards:M({map:T.boards,roughness:.7}),tiles:M({map:T.tiles,roughness:.5}),stone:M({map:T.stone,roughness:.9}),brick:M({map:T.brick,roughness:.95}),
  dark:M({color:0x15100c,roughness:.7}),brass:M({color:0x8a6a30,metalness:.8,roughness:.35}),iron:M({color:0x2a2826,metalness:.7,roughness:.45}),
  plaster:M({color:0x4a4a40,roughness:1}),books:M({map:T.books,roughness:.9}),cloth:M({color:0xb8b0a0,roughness:1}),wax:M({color:0xd8cfb8}),
  black:new THREE.MeshBasicMaterial({color:0x050605}),carving:M({map:T.carving,roughness:.95}),
  grass:M({map:T.grass,roughness:1}),gravel:M({map:T.gravel,roughness:1}),facade:M({map:T.facade,roughness:.95}),hedge:M({map:T.hedge,roughness:1}),bark:M({color:0x1e1812,roughness:1}),
  water:M({map:T.water,color:0x9ab0a0,roughness:.18,metalness:.3,transparent:true,opacity:.88})};

// ---------- costruzione stanze ----------
let RM=null; // stanza in costruzione: {group, cols, flick}
export function begin(room){RM=room;}
const add=o=>{RM.group.add(o);return o;};
// ---------- arredi 3D: i pezzi disegnati qui restano come segnaposto; quando i modelli sono caricati (props.js) vengono nascosti e sostituiti ----------
export const PROPQ=[];
// kind: tipo di arredo; x,y,z e ry nella stanza; w,h,d ingombro da riempire; hide: oggetti da nascondere; o.parent: gruppo a cui agganciarlo (per gli arredi che si muovono)
export function prop(kind,x,y,z,ry,w,h,d,hide=[],o={}){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;(o.parent||RM.group).add(g);PROPQ.push({kind,g,w,h,d,hide,o});return g;}
// raccoglie gli oggetti aggiunti alla stanza mentre gira fn: servono per nasconderli quando arriva il modello
export function collect(fn){const n=RM.group.children.length;fn();return RM.group.children.slice(n);}
const HIDE=new THREE.MeshBasicMaterial({visible:false});export {HIDE};
// f: 1 = proietta ombre, 2 = ostacolo
export function box(w,h,d,m,x,y,z,f=3){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=!!(f&1);b.receiveShadow=true;add(b);
  if(m===Mt.books){const rc=RM.rects&&RM.rects[0],cx=rc?(rc[0]+rc[1])/2:0,cz=rc?(rc[2]+rc[3])/2:0,alongX=w>=d,len=alongX?w:d,dep=alongX?d:w;
    const ry=alongX?(cz>z?0:Math.PI):(cx>x?Math.PI/2:-Math.PI/2),n=Math.max(1,Math.round(len/.95));
    for(let i=0;i<n;i++){const off=-len/2+len/n*(i+.5);prop('books',alongX?off:0,-h/2,alongX?0:off,ry,len/n,h,dep,i?[]:[b],{parent:b,hideMat:1});}}
  if((f&2)&&y-h/2<1.8)RM.cols.push([x-w/2,x+w/2,z-d/2,z+d/2]);return b;}
// armadio: il modello 3D più due ante che, quando ne esce qualcosa, si spalancano su un interno buio
let WN=0;
export function wardrobe(x,z,ry,w=1.2,h=2.2,d=.7,kind){const sw=Math.abs(Math.sin(ry))>.5;
  prop(kind||(WN++%2?'wardrobe2':'cabinet'),x,0,z,ry,w,h,d,collect(()=>box(sw?d:w,h,sw?w:d,Mt.wood,x,h/2,z)));
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;add(g);
  const ins=new THREE.Mesh(new THREE.PlaneGeometry(w-.08,h-.14),new THREE.MeshBasicMaterial({color:0x030302}));ins.position.set(0,h/2+.04,d/2+.008);ins.visible=false;g.add(ins);
  const lv=[];for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*(w/2-.02),0,d/2+.02);g.add(p);
    const m=new THREE.Mesh(new THREE.BoxGeometry(w/2-.03,h-.12,.03),Mt.wood);m.position.set(-s*(w/4-.01),h/2+.04,0);m.castShadow=true;p.add(m);
    const k=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),Mt.brass);k.position.set(-s*(w/2-.1),h/2,.03);p.add(k);p.visible=false;lv.push(p);}
  const n=[Math.sin(ry),Math.cos(ry)],c={x:x+n[0]*d/2,z:z+n[1]*d/2,n,cab:1,ins,lv,opened:0};(RM.cabs=RM.cabs||[]).push(c);return c;}
// materasso ammuffito appoggiato in piedi contro un muro (il muro è dalla parte di +x locale)
export function leanMattress(x,z,ry){const P=new THREE.Group();P.position.set(x,0,z);P.rotation.y=ry;add(P);
  const g=prop('mattress',0,.95,0,0,1.9,.2,1.25,[],{parent:P});g.rotation.z=Math.PI/2-.2;
  const c=Math.cos(ry),s=Math.sin(ry),wx=Math.abs(c)*.6+Math.abs(s)*1.3,wz=Math.abs(s)*.6+Math.abs(c)*1.3;RM.cols.push([x-wx/2,x+wx/2,z-wz/2,z+wz/2]);return P;}
// apertura delle ante (k da 0 a 1)
export function cabOpen(c,k){c.ins.visible=k>0;c.lv[0].visible=c.lv[1].visible=k>0;const a=1.9*(1-Math.pow(1-k,3));c.lv[0].rotation.y=-a;c.lv[1].rotation.y=a;}
export function limb(a,b,r,m,parent){const d=b.clone().sub(a),c=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.9,d.length(),8),m);c.position.copy(a).add(b).multiplyScalar(.5);
  c.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());c.castShadow=true;(parent||RM.group).add(c);return c;}
export function flat(w,d,m,x,z,y=.005){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);p.rotation.x=-Math.PI/2;p.position.set(x,y,z);p.receiveShadow=true;return add(p);}
export function cyl(r1,r2,h,m,x,y,z,col=true,seg=12){const c=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);c.position.set(x,y,z);c.castShadow=true;c.receiveShadow=true;add(c);if(col&&y-h/2<1.8)RM.cols.push({o:[x,z,Math.max(r1,r2)]});return c;}
export function light(color,int,dist,x,y,z){const l=new THREE.PointLight(color,int,dist,2);l.position.set(x,y,z);return add(l);}
// candela spenta da anni: un mozzicone colato; la luce fioca che resta è quella fredda della notte che entra dalle finestre
export function candle(x,y,z,big=1){const h=.06+((x*31+z*17)&3)*.03;cyl(.025,.03,h,Mt.wax,x,y+h/2,z,false,8);cyl(.002,.002,.03,Mt.black,x,y+h+.015,z,false,4);
  light(0x6a7890,1.3*big,6,x+.05,y+1.2,z);}
export function table(x,z,w,d,h=.8,m=Mt.wood,kind){const parts=collect(()=>{box(w,.06,d,m,x,h,z,1);for(const sx of[-1,1])for(const sz of[-1,1])box(.06,h,.06,m,x+sx*(w/2-.08),h/2,z+sz*(d/2-.08),1);});RM.cols.push([x-w/2,x+w/2,z-d/2,z+d/2]);
  const k=kind||(h<.6?'coffee':Math.min(w,d)<.65?'serving':'table');const long=w>=d;prop(k,x,0,z,long?0:Math.PI/2,long?w:d,h+.03,long?d:w,parts);}
export function chair(x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;add(g);
  const s=new THREE.Mesh(new THREE.BoxGeometry(.45,.05,.45),Mt.wood);s.position.y=.48;const b=new THREE.Mesh(new THREE.BoxGeometry(.45,.6,.05),Mt.wood);b.position.set(0,.8,.2);
  for(const m of[s,b]){m.castShadow=true;g.add(m);}for(const sx of[-1,1])for(const sz of[-1,1]){const l=new THREE.Mesh(new THREE.BoxGeometry(.04,.48,.04),Mt.wood);l.position.set(sx*.19,.24,sz*.19);g.add(l);}
  const col=[x-.25,x+.25,z-.25,z+.25];RM.cols.push(col);movable(g,col,.26,1);PROPQ.push({kind:'chair',g,w:.48,h:1,d:.52,hide:[...g.children],o:{}});return g;}
// mobili leggeri che il perito sposta urtandoli: il gruppo, il suo ingombro (aggiornato mentre si muove), il raggio, il peso
export function movable(g,col,rad,m=1,o={}){(RM.movs||(RM.movs=[])).push(Object.assign({g,col,rad,m,vx:0,vz:0,w:0,fall:0},o));}
// porta disegnata sulla parete: rot 0 = parete lungo x (faccia verso +z), PI = faccia verso -z, PI/2 = parete lungo z (faccia verso +x), -PI/2 verso -x
// porta: o.dbl = a due battenti; o.dir = verso di apertura (-1, il normale: lontano da chi guarda la porta; 1 verso chi guarda)
export function door(x,z,rot,w=1.3,h=2.5,y=0,o={}){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;add(g);
  const fr=new THREE.Mesh(new THREE.BoxGeometry(w+.3,h+.18,.1),Mt.dark);fr.position.y=(h+.18)/2;fr.receiveShadow=true;g.add(fr);
  const hole=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:0x020302}));hole.position.set(0,h/2,.052);g.add(hole);
  const dir=o.dir||-1;
  // le porte si aprono verso l'interno, lontano da chi le apre: il battente ruota dentro il vano buio. Il muro è pieno, quindi
  // lo spessore del movimento viene schiacciato sul piano della porta: si vede il battente stringersi e scurirsi, come se ruotasse dietro
  const sq=new THREE.Group();sq.position.z=.06;if(dir<0)sq.scale.z=.005;g.add(sq);
  const leaf=(lw,side)=>{const pv=new THREE.Group();pv.position.set(side*w/2,0,0);sq.add(pv);
    const p=new THREE.Mesh(new THREE.BoxGeometry(lw,h,.08),Mt.wood);p.position.set(-side*lw/2,h/2,0);p.castShadow=p.receiveShadow=true;pv.add(p);
    for(const yy of[.6,1.7,h>2.8?2.6:null]){if(yy===null)continue;const i=new THREE.Mesh(new THREE.BoxGeometry(lw*.7,.7,.03),Mt.dark);i.position.set(-side*lw/2,yy,.05);pv.add(i);}
    const k=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),Mt.brass);k.position.set(-side*(lw-.15),1.15,.08);pv.add(k);return pv;};
  const pv=leaf(o.dbl?w/2:w,-1),pv2=o.dbl?leaf(w/2,1):null;
  RM.doors.push({x,z,y,pivot:pv,pivot2:pv2,dir,anim:null,n:[Math.sin(rot),Math.cos(rot)]});return g;}
// stanza rettangolare: pavimento, soffitto, quattro pareti con collisioni
export function rect(x0,x1,z0,z1,h,floor,wall,ceil=Mt.plaster){(RM.rects||(RM.rects=[])).push([x0,x1,z0,z1,h]);if(!RM.stepK)RM.stepK=floor===Mt.boards||floor===Mt.wood?'wood':floor===Mt.floor?'marble':floor===Mt.tiles?'tile':'stone';const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,t=.3;
  box(w+.6,.2,d+.6,floor,cx,-.1,cz,0);box(w+.6,.3,d+.6,ceil,cx,h+.15,cz,1);
  const ws=[box(w+.6,h,t,wall,cx,h/2,z0-t/2),box(w+.6,h,t,wall,cx,h/2,z1+t/2),box(t,h,d,wall,x0-t/2,h/2,cz),box(t,h,d,wall,x1+t/2,h/2,cz)];
  if(wall.userData.panel){const [pw,ph]=wall.userData.panel,vr=Math.max(1,Math.round(h/(ph*(ph<3?2:1.35))));
    // UV in metri: il pannello si ripete lungo il muro e, in altezza, si allunga quanto basta
    ws.forEach((b,i)=>{const len=i<2?w+.6:d,uv=b.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*len/pw,uv.getY(k)*vr);uv.needsUpdate=true;});}
  dress(x0,x1,z0,z1,h);}
// ---------- abbandono: ragnatele negli angoli, crepe e colature sui muri, macchie d'acqua e calcinacci per terra ----------
function canvasT(sz,draw){const c=document.createElement('canvas');c.width=c.height=sz;draw(c.getContext('2d'),sz);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const WEB=canvasT(256,(g,S)=>{g.strokeStyle='rgba(235,235,225,.75)';g.lineWidth=1;const cx=S/2,cy=0,n=13;
  for(let i=0;i<n;i++){const a=i/(n-1)*Math.PI;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*S*.6,cy+Math.sin(a)*S*.6);g.stroke();}
  for(let r=10;r<S*.55;r*=1.17){g.beginPath();for(let i=0;i<n;i++){const a=i/(n-1)*Math.PI,rr=r*(1+(Math.random()-.5)*.14),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;if(i)g.quadraticCurveTo(cx+Math.cos(a-.12)*rr*.9,cy+Math.sin(a-.12)*rr*.9,x,y);else g.moveTo(x,y);}g.stroke();}
  g.strokeStyle='rgba(235,235,225,.3)';for(let i=0;i<5;i++){g.beginPath();g.moveTo(Math.random()*S,Math.random()*S*.3);g.lineTo(Math.random()*S,S*(.3+Math.random()*.7));g.stroke();}});
// ---------- pareti modulari: pannelli 3D "cotti" in texture (colore + rilievo), un pannello ogni pw metri ----------
const WTL=new THREE.TextureLoader();
function wallMat(n,pw,ph,tint){const c=WTL.load('tex/wall_'+n+'_c.jpg'),nm=WTL.load('tex/wall_'+n+'_n.jpg');c.colorSpace=THREE.SRGBColorSpace;
  for(const t of[c,nm]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;}
  const m=M({map:c,normalMap:nm,normalScale:new THREE.Vector2(1.1,1.1),color:tint,roughness:.82});m.userData.panel=[pw,ph];return m;}
Mt.damask=wallMat('damask',4,4,0xa89c90);Mt.stripe=wallMat('stripe',2,2.25,0xa89a8a);Mt.carved=wallMat('carved',4,4,0xb0a090);
const CRACK=canvasT(256,(g,S)=>{g.strokeStyle='rgba(20,14,10,.8)';const br=(x,y,a,l,w)=>{if(l<6||w<.3)return;g.lineWidth=w;g.beginPath();g.moveTo(x,y);let px=x,py=y;
    for(let k=0;k<5;k++){px+=Math.cos(a)*l/5+(Math.random()-.5)*5;py+=Math.sin(a)*l/5+(Math.random()-.5)*5;g.lineTo(px,py);}g.stroke();
    br(px,py,a+(Math.random()-.5)*.9,l*.7,w*.75);if(Math.random()<.6)br(x+(px-x)*.5,y+(py-y)*.5,a+(Math.random()<.5?-1:1)*(.5+Math.random()*.6),l*.5,w*.6);};
  br(S*.5,0,Math.PI/2+(Math.random()-.5)*.4,S*.45,2.6);
  const gr=g.createRadialGradient(S*.5,S*.35,0,S*.5,S*.35,S*.45);gr.addColorStop(0,'rgba(60,45,30,.18)');gr.addColorStop(1,'rgba(60,45,30,0)');g.fillStyle=gr;g.fillRect(0,0,S,S);});
const DRIP=canvasT(128,(g,S)=>{for(let i=0;i<14;i++){const x=Math.random()*S,w=2+Math.random()*7,l=S*(.3+Math.random()*.7),gr=g.createLinearGradient(0,0,0,l);
    gr.addColorStop(0,'rgba(40,32,18,.55)');gr.addColorStop(1,'rgba(40,32,18,0)');g.fillStyle=gr;g.fillRect(x,0,w,l);}
  const gr=g.createLinearGradient(0,0,0,S*.25);gr.addColorStop(0,'rgba(40,32,18,.5)');gr.addColorStop(1,'rgba(40,32,18,0)');g.fillStyle=gr;g.fillRect(0,0,S,S*.25);});
const STAIN=canvasT(128,(g,S)=>{for(let i=0;i<10;i++){const x=S/2+(Math.random()-.5)*S*.4,y=S/2+(Math.random()-.5)*S*.4,r=S*(.12+Math.random()*.25),gr=g.createRadialGradient(x,y,r*.6,x,y,r);
    gr.addColorStop(0,'rgba(30,24,14,.22)');gr.addColorStop(.85,'rgba(30,24,14,.4)');gr.addColorStop(1,'rgba(30,24,14,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();}});
const decal=(tex,op)=>new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide});
const webM=decal(WEB,.55),crackM=decal(CRACK,.9),dripM=decal(DRIP,.85),stainM=decal(STAIN,.9),rubM=M({color:0x5a5448,roughness:1});
export function cobweb(x,y,z,ry,s=1){const p=new THREE.Mesh(new THREE.PlaneGeometry(s,s),webM);p.position.set(x,y,z);p.rotation.set(0,ry,0);p.renderOrder=2;(RM.cobs||(RM.cobs=[])).push(p);return add(p);}
export function wallMark(m,x,y,z,ry,w,h){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.y=ry;return add(p);}
export function rubble(x,z,n=6,r=.5){for(let i=0;i<n;i++){const s=.04+Math.random()*.12,b=new THREE.Mesh(new THREE.BoxGeometry(s*(1+Math.random()),s*.6,s),rubM);
  b.position.set(x+(Math.random()-.5)*r*2,s*.3,z+(Math.random()-.5)*r*2);b.rotation.set(Math.random(),Math.random()*6,Math.random());b.receiveShadow=true;add(b);}}
// mobile coperto da un lenzuolo impolverato
export function shroud(x,z,w,d,h,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;add(g);const cm=M({color:0xa8a090,roughness:1});
  const top=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),cm);top.position.y=h/2;top.castShadow=top.receiveShadow=true;g.add(top);
  const sk=new THREE.Mesh(new THREE.CylinderGeometry(Math.hypot(w,d)/2*1.02,Math.hypot(w,d)/2*1.12,.35,10,1,true),cm);sk.scale.set(w/Math.hypot(w,d)*1.05,1,d/Math.hypot(w,d)*1.05);sk.position.y=.17;sk.material.side=THREE.DoubleSide;g.add(sk);
  RM.cols.push(ry?{o:[x,z,Math.max(w,d)/2]}:[x-w/2,x+w/2,z-d/2,z+d/2]);return g;}
function dress(x0,x1,z0,z1,h){const t=.01,cs=[[x0,z0,Math.PI/4],[x1,z0,-Math.PI/4],[x1,z1,-3*Math.PI/4],[x0,z1,3*Math.PI/4]];
  // ragnatele: tese di traverso negli angoli alti, e qualcuna in basso
  cs.forEach(([x,z,a],i)=>{if(Math.random()<.85){const s=.7+Math.random()*.9;cobweb(x+Math.sign(cx0(x,x0,x1))*s*.35,h-s*.4,z+Math.sign(cz0(z,z0,z1))*s*.35,a,s);}
    if(Math.random()<.3){const s=.4+Math.random()*.4;cobweb(x+Math.sign(cx0(x,x0,x1))*s*.3,s*.35,z+Math.sign(cz0(z,z0,z1))*s*.3,a,s);}});
  // crepe e colature d'umidità sulle pareti
  const walls=[[0,z0+t,0,x0,x1],[0,z1-t,Math.PI,x0,x1],[1,x0+t,Math.PI/2,z0,z1],[1,x1-t,-Math.PI/2,z0,z1]];
  for(const [vert,c,ry,a,b] of walls){const L=b-a;if(Math.random()<.75){const u=a+.6+Math.random()*(L-1.2),sz=1.2+Math.random()*1.4;vert?wallMark(crackM,c,h-sz*.5-.1,u,ry,sz,sz):wallMark(crackM,u,h-sz*.5-.1,c,ry,sz,sz);}
    if(Math.random()<.7){const u=a+.6+Math.random()*(L-1.2),w=.8+Math.random()*1.6,hh=Math.min(h*.7,1.5+Math.random()*2);vert?wallMark(dripM,c,h-hh/2,u,ry,w,hh):wallMark(dripM,u,h-hh/2,c,ry,w,hh);}}
  // macchie d'acqua e calcinacci caduti dal soffitto
  for(let i=0;i<2;i++){const sz=1+Math.random()*1.8,p=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),stainM);p.rotation.x=-Math.PI/2;p.rotation.z=Math.random()*6;p.position.set(x0+.8+Math.random()*(x1-x0-1.6),.012,z0+.8+Math.random()*(z1-z0-1.6));add(p);}
  const k=Math.random()<.5?0:1;rubble(k?x0+.5:x1-.5,z0+.8+Math.random()*(z1-z0-1.6),7,.4);}
const cx0=(x,x0,x1)=>x===x0?1:-1,cz0=(z,z0,z1)=>z===z0?1:-1;
// quadri dipinti (ritratti di famiglia e la villa), assegnati a turno alle cornici che usano il ritratto generico
const TL=new THREE.TextureLoader(),QUADRI=['ottavio','villa','leopoldo','ettore'].map(n=>{const t=TL.load('img/quadri/'+n+'.webp');t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;});let qn=0;
const gilt=M({color:0x6a5428,metalness:.75,roughness:.45});
let pn=0;export function frame(x,y,z,rot,tex,w=.95,h=1.25){(RM.wallObjs||(RM.wallObjs=[])).push([x,z]);const gen=tex===T.portrait;if(gen)tex=QUADRI[qn++%QUADRI.length];const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;add(g);
  if(gen&&(pn++%3)){qn--;PROPQ.push({kind:'painting',g,w:w*1.15,h:h*1.1,d:.1,hide:null,o:{pi:pn}});}
  const f=new THREE.Mesh(new THREE.BoxGeometry(w+.22,h+.22,.06),gilt);g.add(f);
  for(const [bw,bh,bx,by] of[[w+.22,.05,0,(h+.17)/2],[w+.22,.05,0,-(h+.17)/2],[.05,h+.22,(w+.17)/2,0],[.05,h+.22,-(w+.17)/2,0]]){const b=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,.1),gilt);b.position.set(bx,by,.02);g.add(b);}
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),M({map:tex,roughness:.55}));p.position.z=.04;g.add(p);return g;}
// oggetti raccoglibili: visibili finché la flag non è impostata
export const PICKS={};
export function pick(id,obj){PICKS[id]=obj;return obj;}
// applique art déco: piastra d'ottone a gradini, ventaglio di vetro smerigliato aperto verso l'alto, luce gialla e fioca
const decoBrass=M({color:0x8a6a2e,metalness:.85,roughness:.35}),decoGlass=new THREE.MeshStandardMaterial({color:0x2a2010,emissive:0xffd27a,emissiveIntensity:1.6,roughness:.6,side:THREE.DoubleSide});
export function sconce(x,y,z,rot,int=3.2){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;add(g);
  for(const [w,h,d] of[[.17,.34,.02],[.12,.42,.035],[.06,.5,.05]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),decoBrass);b.position.z=d/2;g.add(b);}
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.16),decoBrass);arm.position.set(0,-.06,.1);g.add(arm);
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(.15,.05,.16,8,1,true,-Math.PI/2,Math.PI),decoGlass.clone());sh.position.set(0,.02,.13);sh.rotation.y=Math.PI;g.add(sh);
  for(const dx of[-.07,0,.07]){const r=new THREE.Mesh(new THREE.BoxGeometry(.008,.17,.008),decoBrass);r.position.set(dx*.9,.02,.13+.13-Math.abs(dx)*.5);g.add(r);}
  const hid=[...g.children];const l=new THREE.PointLight(0xffc072,int,12,1.4);l.position.set(0,.12,.32);g.add(l);
  const ref={l,b:int,m:sh};PROPQ.push({kind:'lamp',g,w:.5,h:.85,d:.45,hide:hid,o:{back:1,lamp:ref}});return ref;}
// la spada della biblioteca: lama dritta a doppio filo, guardia a croce, impugnatura fasciata di cuoio, pomolo. Lungo +Y, l'impugnatura centrata sull'origine
const steel=M({color:0xc4c8cc,metalness:.95,roughness:.22}),leather=M({color:0x2a1a10,roughness:.85});
export function makeSword(){const g=new THREE.Group();
  const bl=new THREE.Shape();bl.moveTo(-.018,0);bl.lineTo(.018,0);bl.lineTo(.014,.74);bl.lineTo(0,.8);bl.lineTo(-.014,.74);bl.closePath();
  const bg=new THREE.ExtrudeGeometry(bl,{depth:.006,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:1});bg.translate(0,0,-.003);
  const blade=new THREE.Mesh(bg,steel);blade.position.y=.11;blade.castShadow=true;g.add(blade);
  const fuller=new THREE.Mesh(new THREE.BoxGeometry(.006,.5,.011),M({color:0x7c8086,metalness:.9,roughness:.3}));fuller.position.y=.38;g.add(fuller);
  const guard=new THREE.Mesh(new THREE.BoxGeometry(.2,.018,.03),Mt.brass);guard.position.y=.1;g.add(guard);
  for(const sx of[-1,1]){const k=new THREE.Mesh(new THREE.SphereGeometry(.016,8,6),Mt.brass);k.position.set(sx*.1,.1,0);g.add(k);}
  const grip=new THREE.Mesh(new THREE.CylinderGeometry(.016,.018,.17,8),leather);g.add(grip);
  const pom=new THREE.Mesh(new THREE.SphereGeometry(.028,10,8),Mt.brass);pom.position.y=-.1;g.add(pom);
  return g;}
// le fiasche d'olio non ci sono più (niente lanterna): resta un punto inerte, così le stanze che lo citano non cambiano
export function flask(id,x,z,y=0){return{x,z,r:0,on:()=>false,fn:()=>{}};}

// ---------- collisioni ----------
// ostacoli: [x0,x1,z0,z1] rettangolo, {o:[x,z,r]} cerchio, {i:[x,z,R]} confine circolare interno
export function blocked(x,z,r,list){for(const c of list){if(c.length===4){if(x>c[0]-r&&x<c[1]+r&&z>c[2]-r&&z<c[3]+r)return true;}
  else if(c.o){if(Math.hypot(x-c.o[0],z-c.o[1])<c.o[2]+r)return true;}else if(c.i){if(Math.hypot(x-c.i[0],z-c.i[1])>c.i[2]-r)return true;}}return false;}
// a piccoli passi: una spinta lunga (un colpo ricevuto) non deve poter scavalcare un muro sottile
export function move(p,dx,dz,r,list){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));dx/=n;dz/=n;for(let i=0;i<n;i++){if(!blocked(p.x+dx,p.z,r,list))p.x+=dx;if(!blocked(p.x,p.z+dz,r,list))p.z+=dz;}}
