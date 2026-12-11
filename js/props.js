// Villafosca - arredi 3D: sostituiscono i pezzi disegnati a mano (sedie, tavoli, librerie, quadri, applique, letti, botti...).
// Si caricano dopo i personaggi, uno alla volta e senza fermare il gioco; se un modello non arriva, resta il segnaposto disegnato.
// I file sono alleggeriti (geometria semplificata, texture WebP 512 px, compressione meshopt): circa 4 MB in tutto.
import {THREE,PROPQ,HIDE,T} from './core.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const PI=Math.PI;
// file, blob dell'artifact, rotazione per portare il fronte verso +z, modo di adattamento (xyz: riempie l'ingombro; fit: in scala, dentro l'ingombro)
const F={
  chair:['chair','3b1feae130304d691ed736036100cdd3',PI,'fit'],
  table:['old_table','6b753485cc1318fa77b9de1b37dceb8a',0,'xyz'],
  coffee:['coffee_table','f9cb58bee4951c9dbdd6e0e2c02ad280',0,'xyz'],
  serving:['serving_table','7c7d3a2d03aa7e600feb9b8fee61957a',0,'xyz'],
  desk:['victorian_style_tabledesk','c35855cbcc00561b3b607b7a90c44fa0',-PI/2,'xyz',{min:[-150,-275.7,-300],max:[150,18.7,300]}],
  credenza:['post_apocalyptic_old_desk','5564c37b0dd2986d756394e320ffb656',0,'xyz'],
  books:['dusty_old_bookshelf','9e60de3e3c74c932ec0525ddb4ea1f81',PI,'xyz'],
  shelf:['scaffale','1a0bfde7fffb9cb61d123d875ce60584',-PI/2,'xyz'],
  cabinet:['cabinet','b5df323d753bf3dd284f58b6068fd5df',-PI/2,'xyz'],
  piano:['dusty_piano','1416bb204bbf86581396a7f03eedaae2',0,'fit'],
  gramophone:['old_gramophone','9125cb2f0f7f77fed9ff9797af248fbc',0,'fit'],
  clock:['vintage_grandfather_clock','cf2dcaf3c4b2b96fd5d599230a9194c1',0,'fit'],
  bed:['gothic_bed','1d30d05308aa325ce0f05d5a85dbd282',0,'xyz'],
  bedPlain:['bed_frame_model','88151ea5c0cb358d313d89b405418445',-PI/2,'xyz'],
  bedIron:['old_bed_frame','dd6ad35d563d8a445fc8a6174d87e5d6',0,'xyz'],
  lamp:['antique_victorian_wall_lamp','17862fa6d6ab23118a51a18a02ef980f',-PI/2,'fit'],
  pot:['clay_pot','759b8c68c64f689477419b492c338463',0,'fit'],
  barrel:['old_wooden_barrel','eb1b3a384ccde4a4a3bb68504256a469',0,'fit'],
  barrelS:['small_wooden_barrel','edf28c641e9f1a0acb6c7e421d7b64d6',0,'fit'],
  painting:['dipinti','0cff98ea282a04b99f707966b19c4f49',0,'fit']};

const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
const cache={};
function load(name,blob){if(cache[name])return cache[name];
  return cache[name]=L.loadAsync('models/arredi/'+name+'.glb').catch(()=>L.loadAsync('/_blob/'+blob));}

// modello pronto all'uso: girato col fronte verso +z, appoggiato a terra e centrato; per i dipinti, un quadro alla volta
function template(scene,yaw,box,sub){const root=new THREE.Group(),inner=new THREE.Group();root.add(inner);
  const src=sub||scene;inner.add(sub?sub.clone():src.clone());inner.rotation.y=yaw;
  inner.traverse(n=>{if(n.isMesh){n.castShadow=false;n.receiveShadow=true;}});
  root.updateMatrixWorld(true);let b;
  if(box){b=new THREE.Box3();const m=new THREE.Matrix4().makeRotationY(yaw);
    for(const x of[box.min[0],box.max[0]])for(const y of[box.min[1],box.max[1]])for(const z of[box.min[2],box.max[2]])b.expandByPoint(new THREE.Vector3(x,y,z).applyMatrix4(m));}
  else b=new THREE.Box3().setFromObject(inner);
  const c=b.getCenter(new THREE.Vector3()),sz=b.getSize(new THREE.Vector3());
  inner.position.set(-c.x,-b.min.y,-c.z);return {root,sz};}

function place(q,tp,mode){const {w,h,d,o}=q;let g=q.g;
  if(q.hide===null)q.hide=[...g.children];
  const n=(q.kind==='table'&&w/d>1.9)?Math.max(2,Math.round(w/(d*1.35))):1;
  for(let i=0;i<n;i++){const m=tp.root.clone(true),sz=tp.sz,ww=w/n;
    if(mode==='xyz')m.scale.set(ww/sz.x,h/sz.y,d/sz.z);
    else{const s=Math.min(ww/sz.x,h/sz.y,d/sz.z);m.scale.setScalar(s);}
    const sy=m.scale.y*sz.y,sz2=m.scale.z*sz.z;
    m.position.x=n>1?-w/2+ww*(i+.5):0;
    if(o.back){m.position.z=sz2/2;m.position.y=-sy/2;}  // appesi al muro: il retro sulla parete, centrati in altezza
    g.add(m);
    if(q.kind==='pot')m.traverse(x=>{if(x.isMesh&&!x.material.userData.dk){x.material=x.material.clone();x.material.color.setRGB(.42,.36,.3);x.material.userData.dk=1;}});
    if(o.lamp){m.traverse(x=>{if(x.isMesh&&/Vidro|Emiss/i.test(x.material.name||'')){x.material=x.material.clone();x.material.emissive=new THREE.Color(0xffc27a);x.material.emissiveIntensity=.9;o.lamp.m=x;}});}}
  for(const x of q.hide||[]){if(o.hideMat&&x.isMesh)x.material=HIDE;else x.visible=false;}
  // la pendola: quadrante, finestrella e pendolo disegnati lasciano il posto a quelli del modello
  if(o.clockFace&&g.parent)g.parent.children.forEach(x=>{if(x.name==='pendolaQ')x.visible=false;});
  q.done=1;}

export async function loadProps(){
  const kinds=[...new Set(PROPQ.map(q=>q.kind))];
  for(const k of kinds){const f=F[k];if(!f)continue;
    let g;try{g=await load(f[0],f[1]);}catch(e){continue;}
    const qs=PROPQ.filter(q=>q.kind===k&&!q.done);
    if(k==='painting'){const subs=[];g.scene.traverse(n=>{if(n.isMesh)subs.push(n);});if(!subs.length)continue;
      const tps=subs.map(s=>{s.updateMatrixWorld(true);const c=s.clone();c.applyMatrix4(s.parent.matrixWorld);return template(g.scene,0,null,c);});
      qs.forEach((q,i)=>place(q,tps[(q.o.pi*7+i)%tps.length],'fit'));}
    else{const tp=template(g.scene,f[2],f[4]);qs.forEach(q=>place(q,tp,f[3]));}
    await new Promise(r=>setTimeout(r,30));}}
