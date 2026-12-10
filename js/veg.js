// Villafosca - vegetazione del parco: alberi 3D (gli stessi di Guido) ed erba alta incolta
import {THREE,R} from './core.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// percorso nel repository, poi copia caricata come asset dell'artifact
const SRC={linden:'bc4346b72632d1891fe54bafb3779d4b',cypress:'0b4ed3976c4e461327c24b27be4038d3',poplar:'f4930b9c4967e96cf56360e1eb66161b'};
export const TREES={};

// ogni modello diventa poche geometrie unite (una per materiale), alte 1 e con la base del tronco nell'origine
function prep(gl,tint){const sc=gl.scene;sc.updateMatrixWorld(true);const by=new Map();
  sc.traverse(m=>{if(!m.isMesh)return;const g=new THREE.BufferGeometry(),s=m.geometry;
    for(const a of['position','normal','uv'])if(s.attributes[a])g.setAttribute(a,s.attributes[a].clone());
    if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    if(s.index)g.setIndex(s.index.clone());g.applyMatrix4(m.matrixWorld);
    for(const a of['position','normal','uv']){const at=g.attributes[a];if(at.normalized||!(at.array instanceof Float32Array)){const f=new Float32Array(at.count*at.itemSize);
      for(let i=0;i<at.count;i++)for(let k=0;k<at.itemSize;k++)f[i*at.itemSize+k]=at.getComponent(i,k);g.setAttribute(a,new THREE.BufferAttribute(f,at.itemSize));}}
    const key=m.material;if(!by.has(key))by.set(key,[]);by.get(key).push(g);});
  const all=[...by.values()].flat(),bb=new THREE.Box3();all.forEach(g=>{g.computeBoundingBox();bb.union(g.boundingBox);});
  const h=bb.max.y-bb.min.y,base=new THREE.Box3(),v=new THREE.Vector3();
  all.forEach(g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<bb.min.y+.04*h)base.expandByPoint(v.set(p.getX(i),0,p.getZ(i)));});
  const c=base.isEmpty()?bb.getCenter(v):base.getCenter(new THREE.Vector3());
  return[...by.entries()].map(([mat,list])=>{const geo=mergeGeometries(list,false);geo.translate(-c.x,-bb.min.y,-c.z);geo.scale(1/h,1/h,1/h);geo.computeBoundingSphere();
    const m=new THREE.MeshStandardMaterial({map:mat.map||null,color:mat.color?mat.color.clone():new THREE.Color(1,1,1),roughness:1,metalness:0,side:THREE.DoubleSide});
    const leaf=mat.transparent||mat.alphaTest>0||/sided|branch|001/i.test(mat.name);
    if(leaf){m.alphaTest=.5;m.color.multiply(tint);}else m.color.multiplyScalar(.55);
    return{geo,mat:m};});}

export function loadVeg(){const L=new GLTFLoader();
  const one=k=>new Promise((ok,ko)=>L.load('models/'+k+'.glb',ok,undefined,()=>L.load('/_blob/'+SRC[k],ok,undefined,ko)));
  return Promise.all(Object.keys(SRC).map(k=>one(k).then(g=>{TREES[k]=prep(g,new THREE.Color(k==='cypress'?.42:.5,k==='cypress'?.5:.52,.4));}).catch(e=>console.warn('albero',k,e))));}

// piantare: list di [x,z,altezza,rotazione]; restituisce le InstancedMesh da aggiungere alla stanza
export function plant(key,list,slim=1){const P=TREES[key];if(!P||!list.length)return[];const m=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new THREE.Vector3(),p=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0);
  return P.map(({geo,mat})=>{const im=new THREE.InstancedMesh(geo,mat,list.length);
    list.forEach(([x,z,h,ry,lean=0],i)=>{q.setFromAxisAngle(Y,ry);if(lean)q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),lean));
      const w=h*(.85+((i*7919)%13)/40);s.set(w*slim,h,w*slim);im.setMatrixAt(i,m.compose(p.set(x,0,z),q,s));});
    im.castShadow=true;im.receiveShadow=true;im.computeBoundingSphere();return im;});}

// erba alta incolta: ciuffi di fili disegnati, tre piani incrociati, che ondeggiano nel vento
function grassTex(){const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');
  for(let i=0;i<70;i++){const x0=20+R()*216,h=120+R()*136,bend=(R()-.5)*90,w=2+R()*3.5,dry=R();
    const col=dry<.35?`rgb(${118+R()*40|0},${108+R()*30|0},${62+R()*20|0})`:dry<.6?`rgb(${70+R()*30|0},${80+R()*25|0},${40+R()*15|0})`:`rgb(${45+R()*20|0},${62+R()*25|0},${30+R()*12|0})`;
    g.fillStyle=col;g.beginPath();g.moveTo(x0-w,256);g.quadraticCurveTo(x0+bend*.3,256-h*.55,x0+bend,256-h);g.quadraticCurveTo(x0+bend*.3+w*.4,256-h*.55,x0+w,256);g.fill();
    if(R()<.25){g.fillStyle=`rgba(${150+R()*40|0},${135+R()*30|0},90,1)`;for(let k=0;k<9;k++){g.beginPath();g.ellipse(x0+bend+(R()-.5)*8,256-h+k*5,1.6,4,(R()-.5),0,7);g.fill();}}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
export function grass(n,ok,area){const parts=[];for(let k=0;k<3;k++){const p=new THREE.PlaneGeometry(1,1);p.translate(0,.5,0);p.rotateY(k*Math.PI/3);parts.push(p);}
  const geo=mergeGeometries(parts);
  const mat=new THREE.MeshStandardMaterial({map:grassTex(),alphaTest:.45,side:THREE.DoubleSide,roughness:1,color:0x8a8a78});
  const U={value:0};mat.onBeforeCompile=sh=>{sh.uniforms.uWind=U;sh.vertexShader='uniform float uWind;\n'+sh.vertexShader.replace('#include <begin_vertex>',
    `#include <begin_vertex>
    vec3 ip=vec3(instanceMatrix[3][0],0.,instanceMatrix[3][2]);float sw=sin(uWind*1.3+ip.x*.35+ip.z*.22)*.6+sin(uWind*2.7+ip.z*.9)*.25;
    transformed.x+=sw*.22*uv.y*uv.y;transformed.z+=sw*.12*uv.y*uv.y;`);};
  const im=new THREE.InstancedMesh(geo,mat,n),m=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new THREE.Vector3(),p=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),c=new THREE.Color();
  let i=0,guard=0;while(i<n&&guard++<n*20){const x=area[0]+R()*(area[1]-area[0]),z=area[2]+R()*(area[3]-area[2]),f=ok(x,z);if(f<=0||R()>f)continue;
    const h=(.45+R()*.9)*Math.min(1.2,.5+f*.7);q.setFromAxisAngle(Y,R()*7);s.set(.8+R()*.8,h,.8+R()*.8);im.setMatrixAt(i,m.compose(p.set(x,0,z),q,s));
    c.setHSL(.15+R()*.08,.25+R()*.2,.35+R()*.25);im.setColorAt(i,c);i++;}
  im.count=i;im.receiveShadow=true;im.frustumCulled=false;im.userData.wind=U;return im;}
