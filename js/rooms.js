// Villafosca - le stanze, descritte come dati: costruzione, inquadrature, punti da esaminare, porte
import {THREE,V,R,S,G,M,Mt,T,box,limb,flat,cyl,light,candle,table,chair,door,rect,frame,pick,flask,drawClock} from './core.js';
import {Risalito} from './actors.js';
import {sfx} from './audio.js';
import {plant,grass,TREES} from './veg.js';
const r0=()=>ROOMS.est;
const PI=Math.PI;
const add=(r,o)=>{r.group.add(o);return o;};
// porta che porta in un'altra stanza: arrivo in (x,z) con direzione h (0 = verso -z, PI = verso +z, PI/2 = verso -x, -PI/2 = verso +x)
const D=(x,z,to,ax,az,ah,o={})=>Object.assign({x,z,r:1.2,door:{to,x:ax,z:az,h:ah,y:o.ay||0}},o);
const ORE=['','l\'una','le due','le tre','le quattro','le cinque','le sei','le sette','le otto','le nove','le dieci','le undici','le dodici'];
function shade(r,parent){const m=new THREE.MeshBasicMaterial({color:0,fog:false}),g=new THREE.Group();g.visible=false;(parent||r.group).add(g);
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.13,.28,1.9,10),m);b.position.y=.95;g.add(b);
  const h=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),m);h.scale.set(.85,1.3,.9);h.position.set(.05,2.02,0);h.rotation.z=.35;g.add(h);
  limb(V(-.16,1.75,0),V(-.3,.6,0),.035,m,g);limb(V(.16,1.75,0),V(.32,.55,.05),.035,m,g);return g;}
function window_(r,x,z,rot,w=1.4,h=2.2,y=2.2){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;add(r,g);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:0x4a5a66}));gl.position.z=.02;g.add(gl);
  for(const [bw,bh,bx,by] of[[.08,h,0,0],[w,.08,0,0],[w+.16,.12,0,h/2],[w+.16,.12,0,-h/2],[.12,h,w/2,0],[.12,h,-w/2,0]]){const b=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,.1),Mt.wood);b.position.set(bx,by,.05);g.add(b);}}

export const RIS={
  lib:new Risalito('lib',0,-4.4),
  cuc:new Risalito('cuc',2.2,-2.6),
  gal1:new Risalito('gal',0,9),
  gal2:new Risalito('gal',1,-6,{speed:1.3}),
  san1:new Risalito('san',-4.6,1.5,{noFollow:1}),
  san2:new Risalito('san',4.6,-3,{noFollow:1,speed:1.6}),
  lav:new Risalito('lav',1.6,-1.2,{speed:1.5})};

// documenti da leggere e rileggere nel taccuino: f = hand (a mano), type (dattiloscritto), print (stampa)
export const DOCS={
  incarico:{t:"Lettera d'incarico del Demanio",f:'type',x:"Regio Demanio, Intendenza di Sanguinera. 3 novembre 1924.\nIl perito Aurelio Danesi è incaricato di redigere l'inventario dei beni mobili di Villafosca, già proprietà dei conti Fosca, acquisita al Demanio nel 1923 per mancato pagamento dei tributi.\nLa villa è disabitata dal novembre 1897, data della scomparsa dei fratelli Ettore e Leopoldo Fosca.\nSi segnala in particolare un manoscritto rilegato in pelle, citato negli atti di famiglia e mai ritrovato."},
  diario3:{t:'Diario di Ettore, 3 novembre 1897',f:'hand',x:"Leopoldo sta meglio. Troppo in fretta: un anno fa non si reggeva in piedi, oggi è sceso a cavallo fino alla darsena.\nDice che è merito di un'acqua che ha trovato. Di notte lo sento scendere in cantina, e quando risale odora di sale."},
  adalgisa:{t:'Biglietto della cuoca',f:'hand',x:"Il signor Ettore ha fermato la pendola dell'atrio. Dice che il tempo deve restare fermo finché non avrà parlato col fratello.\nNoi della cucina ce ne andiamo domattina. Che Dio ci perdoni.\nRosa, 13 novembre 1897"},
  ultima:{t:'Diario di Ettore, 13 novembre 1897',f:'hand',x:"Domani è la notte della marea. Ho tracciato il segno sulla soglia dello studio e della cappella: Leopoldo stesso dice che quelle cose non lo varcano.\nStanotte lo seguirò giù. Se non torno, che nessuno apra la botola."},
  referto:{t:'Lettera del medico a Leopoldo',f:'type',x:"Egregio signor Leopoldo Fosca,\ngli esami confermano quanto temevo. La sua malattia è cronica e, allo stato della scienza, incurabile. Le restano pochi mesi, forse un anno.\nLe consiglio riposo e la vicinanza dei suoi cari.\nDott. Ugo Vescovi, Sanguinera, 2 marzo 1895"},
  confA:{t:'Foglio nel confessionale',f:'hand',x:"Padre, la notte del 14 novembre ho visto il signor Leopoldo scendere in cantina con Tonino. Tonino portava la lanterna.\nIl signor Leopoldo è risalito da solo, all'alba, coi vestiti bagnati fino al collo, e camminava dritto come non lo vedevo da anni.\nNon ho detto niente. Non so se Dio perdona chi tace.\nRosa, 1896"},
  reg1919:{t:'Registro delle Maree · 14 novembre 1896',f:'hand',x:"Ospite consegnato alla Fonte nella notte della grande marea:\nAntonio Bellini, detto Tonino, garzone, anni 16.\nLa Fonte ha accettato. Respiro di nuovo.\nL. F."},
  diario9:{t:'Diario di Ettore, 9 novembre 1897',f:'hand',x:"Ho fermato il tempo, perché Leopoldo non trovi la strada fino ai documenti di Ottavio. La chiave dello studio è nella pendola, e ne uscirà soltanto all'ora in cui mio fratello risalì dalla cantina, la prima volta: le sette del mattino."},
  tonino:{t:'Lettera mai spedita, al fratello',f:'hand',x:"Leopoldo,\nstanotte ho visto Tonino, il garzone sparito un anno fa. È risalito dalla vasca della peschiera. Mi guardava come si guarda un padrone.\nSo dove l'hai portato. Fermati, finché sei in tempo.\nEttore"}};

export const ROOMS={
// ======================= PROLOGO: IL GIARDINO =======================
est:{name:'Parco',fog:.022,fogC:0x343c44,amb:{wolves:1},
  build(r){
    const gm=Mt.grass.clone();gm.map=Mt.grass.map.clone();gm.map.repeat.set(22,30);gm.map.needsUpdate=true;
    const gv=Mt.gravel.clone();gv.map=Mt.gravel.map.clone();gv.map.repeat.set(1.5,22);gv.map.needsUpdate=true;
    flat(70,96,gm,0,-1);flat(3.2,47.5,gv,0,13.9,.01);flat(40,6,gv,0,41,.01);
    const cour=flat(1,1,gv,0,-5.6,.012);cour.geometry=new THREE.CircleGeometry(1,40);cour.scale.set(7.5,4,1);
    const ring=flat(1,1,gv,0,2,.011);ring.geometry=new THREE.CircleGeometry(3.3,32);
    // ---------- la villa: corpo principale con tetto a padiglione, torretta a destra; tutte le finestre buie ----------
    const roofM=M({color:0x4e352a,roughness:.9});
    box(18,9,10,Mt.facade,-2,4.5,-15);box(18.6,.45,10.6,Mt.stone,-2,9.1,-15,1);box(18.2,.3,10.2,Mt.stone,-2,4.7,-15,1);
    const roof=add(r,new THREE.Mesh(new THREE.ConeGeometry(1,1,4),roofM));roof.rotation.y=Math.PI/4;roof.scale.set(18.6/Math.SQRT2*1.02,3,10.6/Math.SQRT2*1.02);roof.position.set(-2,10.8,-15);roof.castShadow=true;
    for(const [x,z] of[[-8,-13],[2.5,-17],[-4,-17.5]]){box(.8,2.6,.8,Mt.brick,x,11.4,z);box(1,.2,1,Mt.stone,x,12.75,z,1);}
    // finestra su una facciata qualunque: ry 0 = verso +z; alcune con le persiane chiuse o divelte
    const win=(x,y,z,ry=0,big=1)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;add(r,g);const k=(x*13+y*7+z*3)&7;
      const P=(w,h,d,m,px,py,pz,rz=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(px,py,pz);b.rotation.z=rz;b.castShadow=true;b.receiveShadow=true;g.add(b);};
      P(1.3*big,2.1,.1,Mt.black,0,0,0);P(1.6*big,.15,.3,Mt.stone,0,-1.12,.1);P(1.6*big,.2,.25,Mt.stone,0,1.15,.05);
      if(k<3){P(.65*big,2.1,.06,Mt.wood,-.33*big,0,.08);P(.65*big,2.1,.06,Mt.wood,.33*big,0,.08);}
      else if(k===3){P(.6,2.1,.06,Mt.wood,-.98,0,.06);P(.6,2.1,.06,Mt.wood,1.05,-.25,.2,.35);}
      else for(const sx of[-1,1])P(.6,2.1,.06,Mt.wood,sx*.98*big,0,.06);};
    for(const x of[-9.5,-6,3.8])for(const y of[2.4,6.4])win(x,y,-9.98);
    win(0,6.4,-9.98);box(3.4,.2,1.3,Mt.stone,0,5.25,-9.35,1);for(let x=-1.5;x<=1.51;x+=.3)cyl(.05,.06,.8,Mt.stone,x,5.75,-8.8,false,6);box(3.4,.12,.15,Mt.stone,0,6.2,-8.8,1);
    for(const z of[-12.5,-15.2,-17.9])for(const y of[2.4,6.4])win(-11.02,y,z,-PI/2);
    for(const z of[-16.4,-18.6])for(const y of[2.4,6.4])win(7.02,y,z,PI/2);
    for(const x of[-9,-5.5,1.5,5])for(const y of[2.4,6.4])win(x,y,-20.02,PI);win(-2,6.4,-20.02,PI);
    for(const [x,y,w,h] of[[-7.8,1.2,1.4,.9],[2.2,7.8,1.1,.7],[-11,7.5,.9,1.2],[5.6,3.4,.8,.6]]){const pt=add(r,new THREE.Mesh(new THREE.PlaneGeometry(w,h),Mt.brick));pt.position.set(x,y,-9.99);}
    // porte secondarie, sbarrate
    box(1.6,2.8,.2,Mt.dark,-2,1.4,-20.05,1);for(const y of[.8,1.6,2.3])box(2,.18,.08,Mt.wood,-2,y,-20.2,0);box(2.6,.25,.6,Mt.stone,-2,.12,-20.4,1);
    const sd=new THREE.Mesh(new THREE.BoxGeometry(.2,2.6,1.4),Mt.dark);sd.position.set(-11.05,1.3,-15.2);add(r,sd);for(const y of[.7,1.5,2.2])box(.08,.16,1.8,Mt.wood,-11.2,y,-15.2,0);
    box(1.4,.1,.9,Mt.iron,4.2,.06,-20.6,0);for(let x=3.6;x<4.85;x+=.2)box(.04,.06,.9,Mt.iron,x,.13,-20.6,0);
    // torretta: loggia buia in cima
    box(4.5,15,4.5,Mt.facade,9.25,7.5,-12.25);box(4.9,.35,4.9,Mt.stone,9.25,9.4,-12.25,1);box(4.9,.4,4.9,Mt.stone,9.25,15.1,-12.25,1);
    win(9.25,2.4,-9.98);win(9.25,6.4,-9.98);win(11.52,2.4,-12.25,PI/2);win(11.52,6.4,-12.25,PI/2);win(9.25,6.4,-14.52,PI);
    const ocu=add(r,new THREE.Mesh(new THREE.TorusGeometry(.45,.1,8,20),Mt.stone));ocu.position.set(9.25,10.6,-9.95);box(.75,.75,.05,Mt.black,9.25,10.6,-10.0,0);
    for(const [fx,fz,ry] of[[9.25,-9.98,0],[11.52,-12.25,PI/2],[9.25,-14.52,PI],[6.98,-12.25,-PI/2]]){const g=new THREE.Group();g.position.set(fx,13.2,fz);g.rotation.y=ry;add(r,g);
      for(const dx of[-1.2,0,1.2]){const m=new THREE.Mesh(new THREE.BoxGeometry(.75,1.5,.1),Mt.black);m.position.x=dx;g.add(m);const a=new THREE.Mesh(new THREE.CircleGeometry(.375,16,0,Math.PI),Mt.black);a.position.set(dx,.75,.01);g.add(a);
        const c=new THREE.Mesh(new THREE.BoxGeometry(.15,2,.2),Mt.stone);c.position.set(dx+.48,.1,.06);g.add(c);}}
    r.shade=shade(r);r.shade.position.set(9.6,12.4,-10.05);r.shade.scale.setScalar(1.1);
    const troof=add(r,new THREE.Mesh(new THREE.ConeGeometry(3.5,2.4,4),roofM));troof.rotation.y=Math.PI/4;troof.position.set(9.25,16.5,-12.25);troof.castShadow=true;
    cyl(.04,.04,1,Mt.iron,9.25,18.1,-12.25,false,6);
    for(let i=0;i<3;i++)box(4.4-i*.6,.2,1.6-i*.4,Mt.stone,0,.1+i*.2,-8.9-i*.2,1);
    for(const x of[-1.8,1.8])cyl(.25,.3,4.8,Mt.stone,x,2.9,-9.2);
    door(0,-9.98,0,1.8,3.1);light(0x8090a0,3,9,0,4,-7.5);
    // ---------- cinta: muro con il cancello monumentale, siepi alte e incolte sugli altri lati ----------
    for(const sx of[-1,1]){box(26.6,2.8,.7,Mt.stone,sx*16.7,1.4,38.2);box(26.6,.2,.9,Mt.stone,sx*16.7,2.9,38.2,1);
      box(1.4,5.6,1.4,Mt.stone,sx*3.4,2.8,38.2);box(1.8,.35,1.8,Mt.stone,sx*3.4,5.75,38.2,1);cyl(.35,.22,.5,Mt.stone,sx*3.4,6.2,38.2,false,10);
      const urn=add(r,new THREE.Mesh(new THREE.SphereGeometry(.55,14,10),Mt.stone));urn.scale.y=.8;urn.position.set(sx*3.4,6.8,38.2);urn.castShadow=true;cyl(.3,.45,.15,Mt.stone,sx*3.4,7.3,38.2,false,10);
      box(1.2,3.6,64,Mt.hedge,sx*29.6,1.8,-3);box(1.6,4.4,1.6,Mt.hedge,sx*29,2.2,-24+sx*9);}
    box(60,3.8,1.2,Mt.hedge,0,1.9,-41.5);
    // il cancello: due battenti di ferro battuto, chiusi, con la cimasa ad arco e le punte
    for(const sx of[-1,1]){for(let i=0;i<12;i++){const x=sx*(.2+i*.22),hh=4.1+Math.cos(x/2.7*Math.PI/2)*.9;limb(V(x,0,38.2),V(x,hh,38.2),.024,Mt.iron);
        const sp=add(r,new THREE.Mesh(new THREE.ConeGeometry(.05,.22,4),Mt.iron));sp.position.set(x,hh+.1,38.2);}
      for(const y of[.4,1.9,3.3])box(2.6,.07,.07,Mt.iron,sx*1.35,y,38.2,0);
      for(let i=0;i<6;i++){const a=i/5*Math.PI;limb(V(sx*1.35+Math.cos(a)*.5,2.6+Math.sin(a)*.5,38.2),V(sx*1.35+Math.cos(a+.6)*.5,2.6+Math.sin(a+.6)*.5,38.2),.02,Mt.iron);}}
    r.cols.push([-2.7,2.7,37.9,38.5]);
    const B=add(r,new THREE.Mesh(new THREE.TorusGeometry(.9,.03,6,24,Math.PI),Mt.iron));B.position.set(0,4.9,38.2);
    // ---------- parterre: siepi basse sfondate e fontana senza statua ----------
    for(const sx of[-1,1]){for(const [x,z,w,d] of[[4.2,8.5,1,5],[4.2,-.5,1,4.5],[8.4,4,7.5,1],[9.2,10.6,5.8,1],[12,2,1,5.5]])box(w,1+R()*.5,d,Mt.hedge,sx*x,.6,z);}
    cyl(1.5,1.6,.6,Mt.stone,0,.3,2);flat(2.6,2.6,new THREE.MeshBasicMaterial({color:0x050806}),0,2,.58).geometry=new THREE.CircleGeometry(1.35,24);
    cyl(.25,.35,1.1,Mt.stone,0,1.1,2,false);box(.9,.18,.9,Mt.stone,0,1.7,2,1);
    // ---------- alberi ----------
    const occ=(x,z,m)=>(x>-23&&x<23.5&&z>-31&&z<-5)||Math.abs(x)<m+1.8&&z>-9&&z<39||Math.hypot(x,z-2)<4.5||(Math.abs(x)<13&&z>-3&&z<12);
    const pts=[],okp=(x,z,d)=>pts.every(([a,b])=>Math.hypot(a-x,b-z)>d);
    r.trees={cypress:[],linden:[],poplar:[]};
    [31,26.6,22.2,17.8,13.4].forEach((z,i)=>{for(const sx of[-1,1]){if((i===1&&sx<0)||(i===3&&sx>0))continue;r.trees.cypress.push([sx*4.4,z,9+R()*3,R()*7]);pts.push([sx*4.4,z]);}});
    let g=0;const scatter=(k,n,x0,x1,z0,z1,h0,h1,d)=>{let c=0;while(c<n&&g++<4000){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0);if(occ(x,z,2)||!okp(x,z,d))continue;pts.push([x,z]);r.trees[k].push([x,z,h0+R()*(h1-h0),R()*7,(R()-.5)*.08]);c++;}};
    for(const [x,z] of[[-9,16],[10.5,23],[-17,-33],[19,-6]])pts.push([x,z]);
    scatter('poplar',10,-28,-26,-39,35,15,19,6);scatter('poplar',10,26,28,-39,35,15,19,6);
    scatter('linden',8,-23,-7,-2,34,9,13,7.5);scatter('linden',8,7,23,-2,34,9,13,7.5);scatter('linden',8,-24,24,-39,-31,10,14,8);
    for(const k in r.trees)for(const [x,z] of r.trees[k])r.cols.push({o:[x,z,k==='cypress'?.45:.4]});
    // alberi morti, piante ad arco tra l'erba
    for(const [x,z,s] of[[-9,16,1.3],[10.5,23,1],[-17,-33,1.5],[19,-6,1.2]]){cyl(.18*s,.3*s,4*s,Mt.bark,x,2*s,z,true,7);
      for(let k=0;k<6;k++){const a=k*1.3+x,y=(2+k*.45)*s;limb(V(x,y,z),V(x+Math.cos(a)*1.7*s,y+(k===0?-.4:.9)*s,z+Math.sin(a)*1.7*s),.06*s,Mt.bark);}}
    for(let i=0;i<5;i++){const x=-8-R()*2,y=4.5+i*.4;limb(V(-9+R()*.4,y,16),V(x,y-2.4,16+(R()-.5)*2),.012,M({color:0x6a6450,roughness:1}));}
    // ---------- erba alta incolta ----------
    r.grass=grass(matchMedia('(pointer:coarse)').matches?5200:8500,(x,z)=>{if(Math.abs(x)>29||z<-40.8||z>37.6)return 0;if(x>-11.6&&x<12&&z>-20.6&&z<-9.4)return 0;
      if(Math.abs(x)<1.7&&z>-9.5&&z<37.6)return .04;if((x/7.5)**2+((z+5.6)/4)**2<1)return .07;if(Math.hypot(x,z-2)<3.3)return .05;if(z<-9&&z>-10.5&&Math.abs(x)<2.5)return 0;
      return (x>-13&&x<14.5&&z>-22.5&&z<-7.5)?.55:1;},[-29,29,-40.8,37.6]);add(r,r.grass);
    const moon=add(r,new THREE.DirectionalLight(0x9fb3d0,2));moon.position.set(-16,30,22);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);
    Object.assign(moon.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:110});moon.shadow.bias=-.0012;moon.shadow.normalBias=.04;},
  plantTrees(r){if(r.planted||!Object.keys(TREES).length)return;r.planted=1;for(const k in r.trees)for(const im of plant(k,r.trees[k],k==='cypress'?.5:k==='poplar'?.4:1))add(r,im);},
  enter(r,first){ROOMS.est.plantTrees(r);if(first){G.card('Atto primo','Villafosca');setTimeout(sfx.howl,3500);}},
  update(r,dt,t){if(r.grass)r.grass.userData.wind.value=t;},
  shots:[{in:(x,z)=>z>31,p:P=>[P.x*.5+.6,2.8,37.9],t:[0,4.5,-12]},
    {in:(x,z)=>z<-20.6,p:P=>[P.x*.7,3.6,P.z-8.5],t:P=>[P.x*.5-1,3.5,-15]},
    {in:(x,z)=>x<-11.4&&z<-6,p:P=>[P.x-7,3.4,P.z+3],t:P=>[-7,3,P.z-1]},
    {in:(x,z)=>(x>11.8&&z<-6)||(x>7.2&&z<-14.6),p:P=>[P.x+7,3.4,P.z+3],t:P=>[8,3,P.z-1]},
    {in:(x,z)=>z<-1&&Math.abs(x)<12,p:[6.5,3,.5],t:[-.8,2.5,-9.5]},
    {in:()=>true,p:P=>[P.x*.85,2.7,P.z+6.5],t:P=>[P.x*.4,4,P.z-14]}],
  get hs(){return[
    {x:0,z:36.6,r:1.3,t:"Il cancello si è richiuso alle tue spalle. Il vetturino è già sparito nella nebbia, senza aspettare la mancia. In fondo al viale dei cipressi, la villa aspetta."},
    {x:0,z:4.6,r:1.2,t:"Una fontana senza acqua, piena di foglie marce. Al centro, un piedistallo vuoto: la statua che c'era non è caduta. Qualcuno l'ha tolta."},
    {x:4,z:-4.5,r:2.6,on:()=>!S.flags.litOff,fn:()=>{S.flags.litOff=1;r0().shade.visible=true;G.scare(1.4);sfx.thud();G.say("Lassù, nella loggia buia della torretta, qualcosa di pallido si sporge dalle arcate. Ti guarda. Quando alzi la lanterna, non c'è più niente.");setTimeout(()=>{r0().shade.visible=false;},1500);}},
    {x:-8,z:16,r:1.8,t:"Un salice morto. Sui rami pendono nastri sbiaditi, legati con cura, uno accanto all'altro."},
    {x:-11.8,z:-15.2,r:1.4,t:"Una porta laterale, inchiodata con assi dall'interno. Non si muove."},
    {x:-2,z:-21,r:1.4,t:"La porta di servizio sul retro è sbarrata. Sulle assi, all'altezza di un bambino, qualcuno ha inciso tacche: una per ogni anno, forse."},
    {x:4.2,z:-21.3,r:1.2,t:"Una grata a filo del terreno, sulla cantina. Da sotto sale un odore di sale e di alghe, e un rumore d'acqua che si muove piano. Il lucchetto è rugginoso ma tiene."},
    {x:12.4,z:-12.25,r:1.4,t:"La torretta non ha ingressi dal parco. Le finestre del piano terra sono murate."},
    D(0,-8.2,'atr',0,5,0,{r:1.4,label:'Entra',open:"Il portone è socchiuso. Dall'interno arriva odore di cera e di acqua stagnante."})];}},

// ======================= ATTO 1 =======================
atr:{name:'Atrio',amb:{tick:1},
  build(r){
    box(12.6,.2,12.6,Mt.floor,0,-.1,0,0);box(12.6,.3,12.6,Mt.plaster,0,8.15,0,1);
    box(.3,8,12,Mt.paper,-6.15,4,0);box(12.6,8,.3,Mt.paper,0,4,-6.15);box(12.6,8,.3,Mt.paper,0,4,6.15);
    [[-4.4,3.2],[0,2.4],[4.4,3.2]].forEach(([z,l])=>box(.3,8,l,Mt.paper,6.15,4,z));
    [-2,2].forEach(z=>{box(.3,1.2,1.6,Mt.paper,6.15,.6,z);box(.3,3.2,1.6,Mt.paper,6.15,6.4,z);
      box(.12,3.6,.08,Mt.wood,6.0,3,z,1);box(.12,.08,1.6,Mt.wood,6.0,2.4,z,1);box(.12,.08,1.6,Mt.wood,6.0,3.6,z,1);
      const gl=add(r,new THREE.Mesh(new THREE.PlaneGeometry(1.6,3.6),new THREE.MeshBasicMaterial({color:0x26303a,transparent:true,opacity:.55})));gl.position.set(6.08,3,z);gl.rotation.y=-PI/2;});
    box(.06,1.2,12,Mt.wood,-5.97,.6,0,1);box(12,1.2,.06,Mt.wood,0,.6,-5.97,1);
    door(-5.98,3,PI/2);door(4.5,-5.98,0);door(5.98,-4.8,-PI/2);door(0,5.98,PI,2,3);door(-4,5.98,PI);door(4,5.98,PI);
    // scalone e ballatoio
    for(let i=0;i<12;i++){const h=(i+1)*.25,z=-1-i*.25-.125;box(3.6,h,.25,Mt.wood,0,h/2,z,1);box(1.9,.02,.25,M({color:0x4a1012}),0,h+.01,z,0);}
    box(12,.3,2,Mt.wood,0,2.85,-5,1);
    door(0,-5.98,0,1.3,2.4,3);
    for(let x=-5.8;x<=5.8;x+=.3){if(Math.abs(x)<1.85)continue;limb(V(x,3,-4.05),V(x,3.9,-4.05),.025,Mt.wood);}
    box(4.2,.08,.1,Mt.wood,-3.9,3.95,-4.05,1);box(4.2,.08,.1,Mt.wood,3.9,3.95,-4.05,1);
    [-1.85,1.85].forEach(x=>{limb(V(x,1.1,-.9),V(x,3.95,-4.05),.04,Mt.wood);for(let i=0;i<12;i+=2){const z=-1.1-i*.25,y=(i+1)*.25;limb(V(x,y,z),V(x,y+.95,z),.02,Mt.wood);}
      limb(V(x,0,-.9),V(x,1.2,-.9),.07,Mt.wood);const k=add(r,new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),Mt.wood));k.position.set(x,1.25,-.9);k.castShadow=true;});
    // arredi
    flat(3.4,4.4,M({map:T.rug,roughness:1}),0,2);
    table(-5.55,-1,.6,1.6,.9);frame(-5.92,2.6,-1,PI/2,T.portrait);candle(-5.5,.93,-1.5);
    box(.62,2.4,.4,Mt.wood,-4.3,1.2,-3.75);
    const face=add(r,new THREE.Mesh(new THREE.CircleGeometry(.22,24),M({map:T.clock,roughness:.6})));face.position.set(-4.3,2.0,-3.54);
    box(.4,.9,.02,new THREE.MeshBasicMaterial({color:0x050403}),-4.3,1.15,-3.545,0);
    const pend=r.pend=add(r,new THREE.Group());pend.position.set(-4.3,1.6,-3.52);
    limb(V(0,0,0),V(0,-.55,0),.008,Mt.brass,pend);const disc=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.015,16),Mt.brass);disc.rotation.x=PI/2;disc.position.y=-.58;pend.add(disc);
    const ch=add(r,new THREE.Group());ch.position.set(0,5.4,1.5);limb(V(0,0,0),V(0,2.6,0),.015,Mt.dark,ch);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.6,.03,8,32),Mt.brass);ring.rotation.x=PI/2;ring.castShadow=true;ch.add(ring);
    for(let i=0;i<6;i++){const a=i/6*PI*2;limb(V(0,-.05,0),V(Math.cos(a)*.6,0,Math.sin(a)*.6),.01,Mt.brass,ch);const c=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.15,6),Mt.wax);c.position.set(Math.cos(a)*.6,.09,Math.sin(a)*.6);c.castShadow=true;ch.add(c);}
    const pw=pick('poker',add(r,new THREE.Group()));pw.position.set(-5.8,0,4.8);pw.rotation.z=-.18;limb(V(0,0,0),V(0,.95,0),.012,Mt.iron,pw);limb(V(0,0,0),V(0,.04,.12),.012,Mt.iron,pw);
    r.oil=flask('oilA',5.3,4.8);
    // luna e raggi dalle finestre
    const moon=add(r,new THREE.DirectionalLight(0x7f93b0,.42));moon.position.set(14,10,3);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);
    Object.assign(moon.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:40});moon.shadow.bias=-.0015;
    light(0x5a6a88,1.2,9,5,3.2,-2);light(0x5a6a88,1.2,9,5,3.2,2);
    r.fig=shade(r);r.fig.position.set(.15,3,-5.75);r.next=25;
    // scalone: rampa percorribile, ringhiere laterali, ballatoio a quota 3
    const rails=[[-2.05,-1.85,-4.05,-.85],[1.85,2.05,-4.05,-.85]];
    r.low=r.cols.concat(rails,[[-1.95,1.95,-4.2,-3.95]]);
    r.up=rails.concat([[-6.4,6.4,-6.4,-6],[-6.4,-6,-6.4,-3],[6,6.4,-6.4,-3],[-6.1,-1.85,-4.2,-3.95],[1.85,6.1,-4.2,-3.95]]);},
  colsFor(y){return y>1.5?this.up:this.low;},
  ground(x,z,y){if(Math.abs(x)<1.85&&z<-.9&&z>-4)return Math.min(3,-(z+.9)*.97);return y>1.5&&z<=-3.9?3:0;},
  route(C,P){const up=P.y>1.5;if((C.y>1.5)===up)return null;const onRamp=Math.abs(C.x)<1.85&&C.z<-.6&&C.z>-4.2;
    return up?(onRamp?[0,-4.8]:[0,-.7]):(onRamp?[0,-.3]:[0,-4.4]);},
  enter(r,first){if(first)setTimeout(()=>{sfx.slam();G.say("Alle tue spalle il portone si chiude con un colpo sordo. Quando provi a riaprirlo, non si muove.");},600);},
  update(r,dt,t,c){r.pend.rotation.z=Math.sin(t*PI)*.22;
    if(t>r.next&&!c.paused&&!c.threat&&!S.flags.kStudio){r.fig.visible=true;r.figEnd=t+1.6;r.next=t+35+R()*25;G.scare(1.6);sfx.thud();}
    if(r.fig.visible&&t>r.figEnd)r.fig.visible=false;},
  shots:[{in:(x,z)=>z<-1,p:[-5.4,4.8,5.4],t:[1.5,1,-4]},{in:()=>true,p:[5.3,5.3,5.6],t:[-.6,1.4,-1.2]}],
  get hs(){return[
    {x:0,z:5.3,r:1.5,t:"Il portone non si apre. Eppure non l'ho chiuso io."},
    {x:-5.3,z:-1,r:1.2,t:'Il conte Ettore Fosca. Il pittore gli ha dato occhi troppo scuri.'},
    {x:-4.3,z:-3.2,r:1.1,fn:clock},
    {x:5.4,z:-2,r:1.2,t:'Fuori, solo nebbia. Non si vede nemmeno il cancello.'},
    {x:5.4,z:2,r:1.3,t:"Il vetro è appannato. Dall'esterno, qualcuno ci ha passato sopra una mano."},
    D(0,-5.45,'bal',0,1,0,{lvl:1,r:1}),
    D(-5.4,3,'lib',4.2,3,PI/2),D(-4,5.4,'cap',0,-5.2,PI),D(4,5.4,'bil',0,-2.3,PI),
    D(5.4,-4.8,'sal',-4.2,0,-PI/2),
    D(4.5,-5.4,'stu',-2,3.1,0,{need:'kStudio',lock:'Chiusa a chiave. Sulla targhetta di ottone: «Studio».',open:"La chiave gira a fatica: la serratura è piena d'acqua."}),
    {x:-5.4,z:4.8,r:1.1,on:()=>!S.items.poker,fn:()=>{G.give('poker');G.say(G.touch?'Un attizzatoio di ferro, pesante abbastanza. Col pulsante «Colpisci» lo usi.':'Un attizzatoio di ferro, pesante abbastanza. Con F lo usi.');}},
    this.oil];}},

lib:{name:'Biblioteca',
  build(r){rect(-5,5,-6,6,6.5,Mt.boards,Mt.paper);door(4.98,3,-PI/2);
    box(.45,3.2,10,Mt.books,-4.75,1.6,-.5);box(8.5,3.2,.45,Mt.books,-.3,1.6,-5.75);box(5,3.2,.45,Mt.books,-1.8,1.6,5.75);
    table(0,0,2.2,1.2);const di=flat(.4,.28,M({color:0xc8b88f,roughness:1}),-.3,.1,.835);di.rotation.z=.3;candle(.6,.83,.3);
    table(-3,4,1.4,.8);box(.32,.08,.24,M({color:0x1a0a08,roughness:.6}),-3,.87,4,1);
    const pool=add(r,new THREE.Mesh(new THREE.CircleGeometry(1.1,32),M({color:0x050807,roughness:.05,metalness:.6})));pool.rotation.x=-PI/2;pool.position.set(0,.008,-4.4);
    r.pl=light(0x3a6a50,.6,4,0,.6,-4.4);r.oil=flask('oilL',2.5,-5.1);},
  update(r,dt,t){r.pl.intensity=RIS.lib.state==='rise'?.6+Math.sin(t*9)*.3:.6;},
  shots:[{in:(x)=>x<0,p:[4.1,4.2,5.4],t:[-2,1,-1.5]},{in:()=>true,p:[-4.5,4.2,-5.3],t:[2.5,.8,2.5]}],
  get hs(){return[
    D(4.4,3,'atr',-5,3,-PI/2),
    {x:0,z:0,r:1.6,fn:()=>G.read('diario3')},
    {x:-3,z:4,r:1.3,fn:()=>{if(S.flags.book)return G.say('Non lo riaprirò.');
      G.ask("Sul tavolino, un volume rilegato in tela nera, senza titolo. Qualcosa ti dice di non aprirlo.",[{l:'Aprilo',f:()=>{S.flags.book=1;G.say("Un volume in pelle scura, senza titolo. Leggi la prima riga: «Colui che giace nel salmastro non muore: aspetta che l'acqua torni a chiamarlo». Qualcosa ti si aggrappa dietro gli occhi.",()=>G.damage(1));}},{l:'Lascialo stare'}]);}},
    {x:-4.2,z:0,r:1.3,t:"Trattati di idraulica, di agraria, di lingue morte. Alcuni dorsi sono gonfi d'acqua."},
    {x:0,z:-4.4,r:1.8,on:()=>RIS.lib.state==='sleep',t:"Una pozza d'acqua nera. Dal soffitto non gocciola niente."},
    Object.assign({},this.oil,{fn:()=>G.takeOil('oilL',()=>setTimeout(()=>RIS.lib.wake(),1200))})];}},

stu:{name:'Studio',safe:1,
  build(r){rect(-3.5,3.5,-4,4,5.5,Mt.boards,Mt.paperRed);door(-2,3.98,PI);
    flat(1.7,1.7,new THREE.MeshBasicMaterial({map:T.sigil,transparent:true,opacity:.8,depthWrite:false}),-2,3.0,.012);
    table(1.5,-2,1.6,.8);flat(.3,.4,M({color:0xd8cfb0,roughness:1}),1.1,-1.9,.835);candle(2,.83,-2.1);
    r.shelf=box(.45,3,2.2,Mt.books,3.25,1.5,1.1);box(.45,3,1.8,Mt.books,3.25,1.5,-1.1);box(.05,2.4,1.2,Mt.black,3.47,1.2,.6,0);frame(0,2.2,-3.96,0,T.portrait,.7,.9);
    box(.3,.12,.22,M({color:0xe8e0c8,roughness:1}),2.05,.87,-1.75,1);
    box(1.2,.06,1.2,Mt.wood,-1.5,.03,-2,0);const hr=add(r,new THREE.Mesh(new THREE.TorusGeometry(.08,.012,6,16),Mt.dark));hr.rotation.x=PI/2;hr.position.set(-1.5,.07,-1.55);
    r.oil=flask('oilS',3,-3.5);},
  enter(r){if(S.flags.plastico)r.shelf.position.z=2.6;},
  shots:[{in:()=>true,p:[3,3.4,3.5],t:[-1.5,.6,-1.5]}],
  get hs(){return[
    D(-2,3.4,'atr',4.5,-5,PI),
    {x:-2,z:2.9,r:.8,t:'Un cerchio di segni tracciati col gesso. E con qualcosa di più scuro.'},
    {x:1.1,z:-1.3,r:1,fn:()=>G.read('ultima')},
    {x:2.4,z:-1.3,r:.9,fn:()=>G.read('referto',()=>{if(!S.flags.atto2){S.flags.atto2=1;setTimeout(()=>G.card('Atto secondo','Il piano nobile'),800);}})},
    D(2.7,.6,'bil',2.6,1,PI/2,{r:.9,req:()=>S.flags.plastico,lock:'Una libreria piena di annuari della bonifica. Da dietro, piano, si sente scorrere acqua.'}),
    D(-1.5,-2,'can',0,-4.6,PI,{r:1.1,label:'Scendi',ask:1,need:'kBotola',lock:'La botola è chiusa da un lucchetto arrugginito, nuovo rispetto al legno. Qualcuno non voleva che venisse aperta.',open:"Sollevi la botola. Sale odore di palude e un suono lento, come di qualcuno che respira sott'acqua. Una scala di legno scende nel buio."}),
    this.oil];}},

sal:{name:'Sala da pranzo',
  build(r){rect(-5,5,-4,4,6,Mt.boards,Mt.paperRed);door(-4.98,0,PI/2);door(4.98,2,-PI/2);
    table(0,0,6,1.2);box(6.1,.01,1.3,Mt.cloth,0,.835,0,0);
    r.chairs=[];[-2.2,-.7,.8,2.3].forEach(x=>{r.chairs.push(chair(x,-1,PI),chair(x,1,0));cyl(.15,.15,.02,Mt.cloth,x,.85,-.35,false);cyl(.15,.15,.02,Mt.cloth,x,.85,.35,false);});
    candle(-1.5,.83,0);candle(1.5,.83,0);
    box(2.4,1,.5,Mt.wood,-2,.5,-3.75);flat(.25,.32,M({color:0xd8cfb0,roughness:1}),-2,-3.7,1.01);
    frame(1.6,2.4,-3.96,0,T.portrait);frame(-4.96,2.4,-2.5,PI/2,T.portrait,.6,.8);window_(r,2,3.98,PI);},
  enter(r,first){if(!first)r.chairs.forEach(c=>{c.rotation.y+=(R()-.5)*1.4;});},
  shots:[{in:(x)=>x<0,p:[4.5,3.8,3.5],t:[-2.5,.8,-1]},{in:()=>true,p:[-4.5,3.8,-3.5],t:[2.5,.8,1]}],
  get hs(){return[
    D(-4.4,0,'atr',4.9,-4.8,PI/2),D(4.4,2,'cuc',-3.2,2,-PI/2),
    {x:-2,z:-3.2,r:1.3,fn:()=>G.read('adalgisa')},
    {x:0,z:0,r:1.6,t:"La tavola è apparecchiata per due. I piatti sono pieni d'acqua salmastra."},
    {x:2,z:3.4,r:1.1,t:'Nella nebbia, oltre il vetro, una sagoma ferma. Quando avvicini la lanterna non c\'è più.'}];}},

cuc:{name:'Cucina',
  build(r){rect(-4,4,-4,4,5.2,Mt.tiles,Mt.brick);door(-3.98,2,PI/2);door(1.5,3.98,PI);door(3.98,2.6,-PI/2);
    box(2.4,1.6,.8,Mt.stone,0,.8,-3.6);box(1.6,1,.05,Mt.black,0,.6,-3.19,0);box(2.8,.6,1,Mt.stone,0,2.4,-3.5,1);
    for(let i=0;i<7;i++)box(.12,.06,.12,M({color:0x2a2622,roughness:1}),-.5+R(),.15,-3.3+R()*.15,0);
    light(0x6a7890,1.6,7,0,2.6,-1);
    table(0,.5,2.4,1);cyl(.18,.15,.2,M({color:0x8a4a2a,metalness:.7,roughness:.4}),-.6,.93,.4,false);cyl(.12,.1,.15,M({color:0x8a4a2a,metalness:.7,roughness:.4}),-.2,.9,.7,false);
    box(.7,.9,1.6,Mt.stone,3.65,.45,-1.5);flat(.5,1.3,Mt.black,3.6,-1.5,.91);
    box(.8,.4,.05,Mt.wood,-2.8,1.6,-3.97,0);
    const k=pick('kCamera',add(r,new THREE.Group()));k.position.set(-2.8,1.45,-3.9);
    const kr=new THREE.Mesh(new THREE.TorusGeometry(.03,.008,6,12),Mt.brass);k.add(kr);const ks=new THREE.Mesh(new THREE.BoxGeometry(.012,.11,.012),Mt.brass);ks.position.y=-.08;k.add(ks);
    const gr=pick('grappa',add(r,new THREE.Group()));gr.position.set(.6,.83,.7);
    const gb=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.26,10),new THREE.MeshStandardMaterial({color:0x2a4a2a,roughness:.1,transparent:true,opacity:.8}));gb.position.y=.13;gr.add(gb);
    r.oil=flask('oilC',2.6,-3.4);},
  shots:[{in:()=>true,p:[3.4,3.3,3.4],t:[-1,.6,-1.5]}],
  get hs(){return[
    D(-3.4,2,'sal',4.2,2,PI/2),D(1.5,3.4,'dis',0,-1.8,PI),D(3.4,2.6,'lav',-2.5,0,-PI/2),
    {x:-1.7,z:.5,r:.9,on:()=>!S.items.grim,fn:()=>{G.give('grim');G.say('Nel cassetto del tavolo, tra spaghi e coltelli, un grimaldello da fabbro. Qualcuno in questa casa apriva porte che non doveva.');}},
    {x:0,z:-2.8,r:1.3,t:'Le braci sono ancora calde. Qualcuno ha acceso il fuoco, stanotte.'},
    {x:-2.8,z:-3.3,r:1.2,on:()=>!S.items.kCamera,fn:()=>{G.give('kCamera');G.say('Tra i ganci arrugginiti, una sola chiave ha l\'etichetta: «Camera padronale».',()=>setTimeout(()=>RIS.cuc.wake(),1500));}},
    {x:3,z:-1.5,r:1.2,t:"Il lavello è pieno d'acqua nera. Lo scarico gorgoglia, come se qualcosa respirasse."},
    {x:.6,z:1.3,r:1.1,on:()=>!S.flags.grappa,fn:()=>{if(S.hp>=3)return G.say('Una bottiglia di grappa. Meglio tenerla per quando servirà.');S.flags.grappa=1;G.heal();G.say('Un lungo sorso di grappa. Brucia, ma ti rimette in piedi.');}},
    this.oil];}},

dis:{name:'Dispensa',
  build(r){rect(-2,2,-2.5,2.5,4,Mt.tiles,Mt.brick);door(0,-2.48,0);
    for(const sx of[-1,1]){box(.45,2.2,4,Mt.wood,sx*1.75,1.1,.3);for(const y of[.5,1.1,1.7])for(let z=-1.4;z<=2;z+=.42)cyl(.1,.09,.28,M({color:[0x5a6a4a,0x6a5a3a,0x4a5a5a][(z*7|0)%3&3]||0x5a6a4a,roughness:.2,transparent:true,opacity:.85}),sx*1.6,y+.14,z,false,8);}
    for(const x of[-.6,.4])limb(V(x,3,-.6),V(x,2.1,-.6),.01,Mt.dark),cyl(.12,.16,.45,M({color:0x6a3a2a}),x,1.9,-.6,false,8);
    r.jar=add(r,new THREE.Group());r.jar.position.set(1.55,1.24,1.85);const j=new THREE.Mesh(new THREE.CylinderGeometry(.13,.12,.34,10),M({color:0x3a4a3a,roughness:.2}));j.position.y=.17;r.jar.add(j);
    cyl(.35,.32,.8,Mt.wood,-.9,.4,2,true,10);light(0x9a8a6a,1.2,5,0,2.6,0);},
  update(r,dt,t){if(!S.flags.reg1919){r.jar.rotation.z=Math.sin(t*40)*.05*(Math.sin(t*1.3)>.6?1:0);}},
  shots:[{in:()=>true,p:[-1.5,2.6,-2.1],t:[.6,.6,1.4]}],
  get hs(){return[
    D(0,-1.9,'cuc',1.5,3.2,0),
    {x:1.1,z:1.8,r:1,fn:()=>{if(S.flags.reg1919)return G.say("Il vaso è vuoto. L'odore di salamoia non se ne va.");
      G.ask("Tra i vasi di anguille sotto sale, uno batte. Piano, a intervalli, come un dito contro il vetro.",[{l:'Aprilo',f:()=>{S.flags.reg1919=1;G.scare(1);sfx.splash();sfx.thud();
        G.say("Sviti il tappo. Un'anguilla nera schizza fuori e sparisce sotto gli scaffali. In fondo al vaso, arrotolato in una tela cerata, c'è un foglio.",()=>G.read('reg1919'));}},{l:'Lascia stare'}]);}},
    {x:-.9,z:1.4,r:.9,t:"Una botte di sale grosso. Qualcuno ci ha scritto sopra col dito: «non tutto quello che c'è nelle valli è pesce»."},
    {x:-1.1,z:-.2,r:.9,t:"Prosciutti e anguille affumicate. Uno dei ganci è vuoto e ancora oscilla."}];}},

lav:{name:'Lavanderia',
  build(r){rect(-3.2,3.2,-3,3,4.6,Mt.tiles,Mt.plaster);door(-3.18,0,PI/2);
    for(const x of[-1,.6,2])limb(V(x,2.3,-2.9),V(x,2.3,2.9),.01,Mt.dark);
    r.sheets=[];const sm=new THREE.MeshStandardMaterial({color:0xcfc8b8,roughness:1,side:THREE.DoubleSide,transparent:true,opacity:.92});
    for(const x of[-1,.6,2])for(const z of[-1.9,0,1.9]){const sh=add(r,new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.5,6,6),sm));sh.position.set(x,1.55,z);sh.rotation.y=PI/2;sh.castShadow=true;r.sheets.push(sh);}
    for(const [x,z] of[[1.6,-2.4],[-.3,-2.4]]){cyl(.5,.4,.7,Mt.wood,x,.35,z);for(const y of[.15,.55])cyl(.52,.52,.05,Mt.iron,x,y,z,false);}
    box(.9,1.6,.9,Mt.iron,2.6,.8,2.3);light(0x9aa0a0,1.4,6,0,3,0);
    const br=pick('brocca',add(r,new THREE.Group()));br.position.set(2.7,1.62,2.3);const bj=new THREE.Mesh(new THREE.CylinderGeometry(.08,.11,.24,10),M({color:0xd8d8d0,roughness:.4}));bj.position.y=.12;br.add(bj);},
  update(r,dt,t,c){r.sheets.forEach((s,i)=>{s.rotation.x=Math.sin(t*.7+i)*.05;});
    const P=c.P;if(P&&!S.flags.lenzuolo&&P.x>-.2&&!c.paused){S.flags.lenzuolo=1;const s=r.sheets[4];s.scale.set(1,1.15,1);s.position.x=.9;G.scare(1.4);sfx.thud();setTimeout(()=>{s.scale.set(1,1,1);s.position.x=.6;RIS.lav.wake();},700);}},
  shots:[{in:()=>true,p:[-2.8,2.9,-2.6],t:[1.4,.8,1.4]}],
  get hs(){return[
    D(-2.6,0,'cuc',3.2,2.6,PI/2),
    {x:2.3,z:1.8,r:1,on:()=>!S.items.brocca&&!S.flags.plastico,fn:()=>{G.give('brocca');G.say("Una brocca di smalto, piena d'acqua di pozzo. Sul fondo, un sedimento verde che non si deposita mai.");}},
    {x:1.6,z:-1.7,r:.9,t:"Nel mastello l'acqua è rossa. Non è ruggine."},
    {x:2.6,z:1.4,r:.8,t:"La caldaia è fredda. Dentro, qualcuno ha bruciato delle lettere: si legge solo «...Leopoldo...» su un angolo annerito."}];}},

cap:{name:'Cappella',safe:1,
  build(r){rect(-4,4,-6,6,8.5,Mt.stone,Mt.plaster,Mt.dark);door(0,-5.98,0);
    flat(1.7,1.7,new THREE.MeshBasicMaterial({map:T.sigil,transparent:true,opacity:.8,depthWrite:false}),0,-5,.012);
    for(let z=-3.2;z<=2.2;z+=1.35)for(const sx of[-1,1]){box(2.4,.08,.5,Mt.wood,sx*2.3,.5,z);box(2.4,.8,.08,Mt.wood,sx*2.3,.8,z+.24,1);r.cols.push([sx*2.3-1.2,sx*2.3+1.2,z-.25,z+.3]);}
    box(2.6,1,1.1,Mt.stone,0,.5,4.8);box(2.8,.06,1.2,Mt.cloth,0,1.03,4.8,0);box(.12,1.4,.12,Mt.brass,0,1.76,5.1,1);box(.7,.12,.12,Mt.brass,0,2.1,5.1,1);
    for(const x of[-1,-.5,.5,1])candle(x,1.06,4.6,.8);
    box(1.4,1.6,.8,Mt.wood,-3.5,.8,3);for(let i=0;i<9;i++)cyl(.05,.05,1.2+((i*37)%5)*.25,Mt.brass,-3.7,1.6+(1.2+((i*37)%5)*.25)/2,2.5+i*.12,false,8);
    box(1.2,2.4,1.4,Mt.wood,3.4,1.2,-1);box(.02,1.8,.9,M({color:0x4a1012,roughness:1}),2.79,1.1,-1,0);
    for(const [x,z,c] of[[-3.99,-2,0x6a2a2a],[-3.99,1.5,0x2a3a6a],[3.99,2.5,0x6a5a2a]]){const g=add(r,new THREE.Mesh(new THREE.PlaneGeometry(.9,2.2),new THREE.MeshBasicMaterial({color:c})));g.position.set(x,3.4,z);g.rotation.y=x<0?PI/2:-PI/2;}
    light(0x8a6a8a,2,9,0,4,0);},
  enter(r,first){if(first)setTimeout(sfx.organ,700);},
  shots:[{in:(x,z)=>z<0,p:[3.2,4,5.2],t:[-1,1,-3]},{in:()=>true,p:[-3.2,4.2,-5.2],t:[1,1,3]}],
  get hs(){return[
    D(0,-5.4,'atr',-4,5,0),
    {x:0,z:-4.5,r:.7,t:"Il segno del conte, tracciato anche qui. La cappella è un luogo sicuro."},
    {x:0,z:3.9,r:1.1,t:"Sull'altare le candele sono accese. Qualcuno le ha cambiate da poco: la cera è ancora morbida."},
    {x:-2.6,z:3,r:1,fn:()=>{sfx.organ();G.say("Sfiori un tasto e l'organo risponde con tre note, da solo. Sul leggio, uno spartito con un solo titolo: «Ballo della Marea, 1866».");}},
    {x:2.4,z:-1,r:1,fn:()=>G.read('confA')}];}},

bil:{name:'Sala del biliardo',
  build(r){rect(-3.5,3.5,-3,3,5.5,Mt.boards,Mt.paper);door(0,-2.98,0);
    table(0,.3,3.2,1.8,.8);box(3,.1,1.6,M({color:0x3a4a2a,roughness:1}),0,.88,.3,1);
    for(const [x,z,w,d] of[[-1,0,.6,.5],[.7,.7,.5,.4],[-.2,.9,.4,.3]])box(w,.08,d,M({color:0x5a4a30,roughness:1}),x,.96,z,1);
    box(.22,.14,.18,M({color:0xb8ae94}),.9,.98,-.1,1);box(.07,.35,.07,M({color:0xb8ae94}),.98,1.15,-.1,1);
    r.chan=[];for(const [x,z,w,d] of[[0,.3,2.8,.08],[-.4,.3,.08,1.4],[1.1,.4,.08,1.2]]){const c=box(w,.02,d,M({color:0x2a5a7a,roughness:.1,metalness:.4,emissive:0x0a2a3a}),x,.935,z,0);c.visible=!!S.flags.plastico;r.chan.push(c);}
    box(.12,1.6,1.4,Mt.wood,-3.42,1.4,0);for(let i=0;i<5;i++)limb(V(-3.32,.4,-.5+i*.25),V(-3.32,2,-.5+i*.25),.012,Mt.wood);
    r.case=box(.4,2.6,1.4,Mt.books,3.28,1.3,1);box(.05,2.3,1.1,Mt.black,3.48,1.15,1,0);
    limb(V(0,4,.3),V(0,2.4,.3),.01,Mt.dark);cyl(.5,.2,.25,Mt.brass,0,2.3,.3,false,12);light(0x9a8a6a,1.6,7,0,2.6,0);},
  enter(r){if(S.flags.plastico){r.case.position.z=2.3;r.chan.forEach(c=>c.visible=true);}},
  shots:[{in:()=>true,p:[-3.2,3.4,2.7],t:[1,.6,-.4]}],
  get hs(){return[
    D(0,-2.4,'atr',4,5,0),
    {x:0,z:1.6,r:1.3,on:()=>!S.flags.plastico,fn:()=>{const R0=ROOMS.bil;
      if(!S.items.brocca)return G.say("Al posto del panno verde, un plastico delle valli: argini, canali, la villa in miniatura con la sua torretta. I canali sono asciutti. Sulla cornice, una targhetta: «Quando le acque torneranno, la via si aprirà».");
      G.ask("Il plastico delle valli, con i canali asciutti. «Quando le acque torneranno, la via si aprirà».",[{l:"Versa l'acqua della brocca",f:()=>{S.flags.plastico=1;delete S.items.brocca;G.hud();R0.chan.forEach(c=>c.visible=true);sfx.rumble();
        let k=0;const iv=setInterval(()=>{k+=.05;R0.case.position.z=1+1.3*Math.min(1,k);if(k>=1)clearInterval(iv);},40);
        G.say("L'acqua corre nei canali in miniatura e si raccoglie attorno alla villa. Un clic, poi un rumore di catene: la libreria sulla parete scorre di lato e apre un passaggio buio.");}},{l:'Lascia stare'}]);}},
    {x:-2.9,z:0,r:.9,t:"Le stecche sono sette. Su sei c'è inciso un anno: 1824, 1848, 1866, 1883, 1902, 1919. La settima è liscia."},
    D(2.9,1,'stu',2.6,.6,PI/2,{r:.9,req:()=>S.flags.plastico,lock:"Una libreria di annuari della bonifica, troppo pesante per spostarla a mano."})];}},

bal:{name:'Ballatoio',
  build(r){box(12.6,.2,4.6,Mt.boards,0,-.1,0,0);box(12.6,.3,4.6,Mt.plaster,0,5.15,0,1);
    box(12.6,5,.3,Mt.paper,0,2.5,-2.15);box(.3,5,4.3,Mt.paper,-6.15,2.5,0);box(.3,5,4.3,Mt.paper,6.15,2.5,0);
    for(let x=-5.8;x<=5.8;x+=.3){if(Math.abs(x)<1.1)continue;limb(V(x,0,2.05),V(x,.9,2.05),.025,Mt.wood);}
    box(4.9,.08,.1,Mt.wood,-3.55,.95,2.05);box(4.9,.08,.1,Mt.wood,3.55,.95,2.05);r.cols.push([-1.1,1.1,2,2.4]);
    for(let i=0;i<5;i++)box(2,.25,.3,Mt.wood,0,-.15-i*.25,2.3+i*.3,1);
    box(12.6,4,.3,Mt.black,0,0,7,0);
    door(-3,-1.98,0);door(3,-1.98,0);
    frame(0,1.9,-1.96,0,T.portrait,.6,.8);frame(-5,1.9,-1.96,0,T.portrait,.6,.8);frame(5.96,1.9,0,-PI/2,T.portrait,.6,.8);
    table(5.3,1,.6,1.2);candle(5.3,.83,1);
    r.fig=shade(r);r.fig.position.set(-5.4,0,.2);},
  enter(r,first,t){if(first){r.fig.visible=true;r.figEnd=t+1.4;G.scare(1.4);setTimeout(sfx.thud,100);}},
  update(r,dt,t){if(r.fig.visible&&t>r.figEnd)r.fig.visible=false;},
  shots:[{in:(x)=>x<0,p:[5.6,3,1.7],t:[-2.5,1,-1]},{in:()=>true,p:[-5.6,3,1.7],t:[2.5,1,-1]}],
  get hs(){return[
    D(0,1.4,'atr',0,-4.6,PI,{r:1,ay:3}),
    D(-3,-1.4,'cam',0,3.2,0,{r:1.1,need:'kCamera',lock:'Chiusa a chiave.'}),
    {x:3,z:-1.4,r:1.1,t:"Chiusa. Dall'altra parte qualcuno canticchia una ninna nanna. Poi smette."},
    {x:0,z:-1.4,r:.9,t:'Una fila di antenati Fosca. Tutti con la stessa espressione: come chi trattiene il fiato.'}];}},

cam:{name:'Camera del conte',
  build(r){rect(-4,4,-4,4,5.5,Mt.boards,Mt.paperRed);door(0,3.98,PI);
    box(2,.5,2.4,Mt.wood,0,.25,-2.6);box(1.9,.25,2.3,M({color:0x6a6a5e,roughness:1}),0,.62,-2.6,1);box(1.4,.15,.4,Mt.cloth,0,.82,-3.5,1);
    for(const [x,z] of[[-.95,-1.45],[.95,-1.45],[-.95,-3.75],[.95,-3.75]])limb(V(x,0,z),V(x,2.3,z),.05,Mt.wood);
    flat(.3,.4,M({color:0xd8cfb0,roughness:1}),.4,-1.9,.76).rotation.z=-.4;
    table(3.2,0,.8,1.4);flat(.4,.28,M({color:0xc8b88f,roughness:1}),3.2,-.2,.835);candle(3.2,.83,.5);
    box(.7,2.4,1.6,Mt.wood,-3.6,1.2,.5);
    cyl(.05,.05,.8,Mt.iron,-3.2,.4,-3.2);cyl(.3,.2,.12,Mt.brass,-3.2,.86,-3.2,false);flat(.5,.5,Mt.black,-3.2,-3.2,.9);
    window_(r,3.98,-2,-PI/2);light(0x8fa6c8,.9,6,3.3,2.2,-2);},
  shots:[{in:()=>true,p:[-3.4,3.3,3.4],t:[1,.6,-1.5]}],
  get hs(){return[
    D(0,3.4,'bal',-3,-1.2,PI),
    {x:3.2,z:0,r:1.4,fn:()=>G.read('diario9')},
    {x:0,z:-1.1,r:1.2,fn:()=>G.read('tonino')},
    {x:-3.2,z:-3,r:1.1,t:"Nella bacinella l'acqua è nera e perfettamente immobile. Non riflette la lanterna."},
    {x:-3,z:.5,r:1.1,t:"L'armadio è vuoto. Solo un odore di alghe."}];}},

// ======================= ATTO 2 =======================
can:{name:'Cantine',water:.12,amb:{drip:1},
  build(r){rect(-5,5,-6,6,3,Mt.stone,Mt.stone,Mt.stone);flat(10,12,Mt.water,0,0,.12);
    for(const x of[-.3,.3])limb(V(x,0,-5.9),V(x,3,-5.9),.03,Mt.wood);for(let y=.3;y<3;y+=.35)limb(V(-.3,y,-5.9),V(.3,y,-5.9),.02,Mt.wood);
    for(const [x,z] of[[-4.3,-3],[-4.3,-1.8],[-4.3,1],[4.3,-2.5],[4.3,0],[4.3,3.5],[-4.3,4.5]]){cyl(.45,.4,1.1,Mt.wood,x,.55,z);for(const y of[.25,.85])cyl(.47,.47,.06,Mt.iron,x,y,z,false);}
    box(.5,2,2.6,Mt.wood,4.7,1,-4.8);
    const k=pick('crank',add(r,new THREE.Group()));k.position.set(4.3,1.12,0);limb(V(-.2,0,0),V(.15,0,0),.02,Mt.iron,k);limb(V(.15,0,0),V(.15,0,.18),.02,Mt.iron,k);
    const body=add(r,new THREE.Group());body.position.set(-1.5,.16,1.5);body.rotation.y=.6;
    const tor=new THREE.Mesh(new THREE.CylinderGeometry(.22,.2,1.1,10),M({color:0x2a2018,roughness:.9}));tor.rotation.x=PI/2;body.add(tor);
    const hd=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),M({color:0x5a5a48}));hd.position.z=-.7;body.add(hd);
    for(const s of[-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.05,.9,8),M({color:0x1a1410}));l.rotation.x=PI/2;l.position.set(s*.1,-.02,.95);body.add(l);}
    r.cols.push({o:[-1.5,1.5,.6]});
    for(let x=-.7;x<=.71;x+=.2)limb(V(x,0,5.95),V(x,2.4,5.95),.025,Mt.iron);box(1.6,.08,.08,Mt.iron,0,2.4,5.95,1);
    light(0x6a8a70,4,9,0,2.6,-5.5);light(0x6a8a70,4,9,0,2.6,3);},
  enter(r,first){if(first)G.card('Atto secondo','Le cantine');},
  shots:[{in:(x,z)=>z<0,p:[-4.4,2.6,5.4],t:[1,.3,-3]},{in:()=>true,p:[4.4,2.6,-5.4],t:[-1,.3,3]}],
  get hs(){return[
    D(0,-5.3,'stu',-1.5,-.9,PI,{r:1.1,label:'Sali'}),
    {x:3.8,z:0,r:1.1,on:()=>!S.items.crank,fn:()=>{G.give('crank');G.say("Una manovella di ferro, posata sulla botte come se qualcuno l'avesse lasciata apposta.");}},
    {x:-1.5,z:1.5,r:1.4,t:"Un corpo a faccia in giù nell'acqua. Indossa la vestaglia del conte Fosca. Ma il conte è stato sepolto il 12 novembre, e questo corpo è fresco."},
    {x:-3.6,z:-2.4,r:1.1,t:"Botti di fortanella. Una ha il fondo sfondato: dentro, solo acqua di palude."},
    D(0,5.4,'gal',0,-14,PI,{open:"Il cancello non è chiuso. Oltre, una galleria scende verso il buio e l'acqua si fa più alta."})];}},

gal:{name:'Galleria allagata',water:.55,amb:{drip:1},slow:()=>S.flags.drained?1:.62,
  build(r){rect(-2.5,2.5,-15,15,3.5,Mt.stone,Mt.brick,Mt.stone);
    for(let z=-12;z<=12;z+=3){box(5.6,.4,.5,Mt.stone,0,3.3,z,1);box(.4,3.5,.5,Mt.stone,-2.3,1.75,z);box(.4,3.5,.5,Mt.stone,2.3,1.75,z);}
    r.wat=flat(5,30,Mt.water,0,0,S.flags.drained?.05:.55);
    for(let x=-.7;x<=.71;x+=.2)limb(V(x,0,-14.95),V(x,2.4,-14.95),.025,Mt.iron);
    box(.25,2.2,1.4,Mt.iron,2.4,1.1,0);const wh=add(r,new THREE.Mesh(new THREE.TorusGeometry(.35,.04,6,16),Mt.iron));wh.position.set(2.2,1.3,0);wh.rotation.y=PI/2;r.wheel=wh;
    box(2.4,3,.3,Mt.carving,0,1.5,14.85);
    box(.5,.1,.8,Mt.stone,-2.25,1.1,7,1);r.oil=flask('oilG',-2.25,7,1.15);
    light(0x3a6a50,1.2,8,0,1,13.5);for(const z of[-11,-3.5,4])light(0x5a7a68,4,9,0,2.8,z);},
  enter(r,first){if(first)setTimeout(()=>RIS.gal1.wake(),4000);},
  update(r,dt,t){const want=S.flags.drained?.05:.55;r.wat.position.y+=(want-r.wat.position.y)*Math.min(1,dt*.4);r.water=r.wat.position.y;if(S.flags.drained)r.wheel.rotation.x+=dt*(r.wat.position.y-.05)*8;},
  shots:[{in:(x,z)=>z<-5,p:[1.8,3,-4.2],t:[0,.5,-13]},{in:(x,z)=>z<5,p:[-2,3,-5.5],t:[0,.5,5]},{in:()=>true,p:[2,3,5],t:[0,.5,14]}],
  get hs(){return[
    D(0,-14.5,'can',0,5.0,0,{label:'Torna indietro'}),
    {x:1.8,z:0,r:1.3,on:()=>!S.flags.drained,fn:()=>{if(!S.items.crank)return G.say('Una paratoia di ferro, con un perno quadrato. Manca la manovella.');
      S.flags.drained=1;sfx.rumble();G.say("Infili la manovella nel perno e giri. La paratoia si alza con un lamento di ferro, e l'acqua comincia a defluire verso il basso.",()=>setTimeout(()=>RIS.gal2.wake(),1500));}},
    {x:-1.8,z:7,r:1.1,on:()=>!S.flags.oilG,fn:()=>G.takeOil('oilG')},
    D(0,14.3,'san',0,8,0,{r:1.4,ask:1,label:'Entra',req:()=>S.flags.drained,lock:"Una porta di pietra coperta di segni etruschi, sommersa per metà. L'acqua la tiene chiusa.",open:"Ora che l'acqua è scesa, la porta di pietra cede a una spinta. Dall'altra parte, il buio respira."})];}},

// ======================= ATTO 3 =======================
san:{name:'Santuario sommerso',amb:{drip:1,deep:1},
  build(r){const fl=add(r,new THREE.Mesh(new THREE.CircleGeometry(9.4,48),Mt.stone));fl.rotation.x=-PI/2;fl.receiveShadow=true;
    for(let i=0;i<24;i++){const a=i/24*PI*2,w=add(r,new THREE.Mesh(new THREE.BoxGeometry(2.6,8,.4),Mt.stone));w.position.set(Math.sin(a)*9.3,4,Math.cos(a)*9.3);w.rotation.y=a;w.receiveShadow=true;}
    const ce=add(r,new THREE.Mesh(new THREE.CircleGeometry(9.6,32),Mt.black));ce.rotation.x=PI/2;ce.position.y=8;
    r.cols.push({i:[0,0,8.8]});
    for(let i=0;i<8;i++){const a=(i+.5)/8*PI*2;cyl(.45,.5,8,Mt.stone,Math.sin(a)*7.6,4,Math.cos(a)*7.6);}
    const wat=add(r,new THREE.Mesh(new THREE.CircleGeometry(4.5,48),M({map:T.water,color:0x6a8a78,roughness:.05,metalness:.6,transparent:true,opacity:.82})));wat.rotation.x=-PI/2;wat.position.set(0,.03,-1);
    const rim=add(r,new THREE.Mesh(new THREE.RingGeometry(4.5,5,48),Mt.stone));rim.rotation.x=-PI/2;rim.position.set(0,.05,-1);r.cols.push({o:[0,-1,4.6]});
    r.pg=light(0x3a7a5a,12,16,0,.8,-1);light(0x7a8a90,25,20,0,6,3);
    box(2.2,1,1.2,Mt.stone,0,.5,-7.4);box(1,1.8,.25,Mt.carving,0,1.9,-7.4);
    light(0xbcd0e0,14,10,0,6,-7);
    const bm=add(r,new THREE.Mesh(new THREE.CylinderGeometry(.4,1.3,8,16,1,true),new THREE.MeshBasicMaterial({color:0xbcd0e0,transparent:true,opacity:.06,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})));bm.position.set(0,4,-7.4);
    box(2.4,3,.3,Mt.carving,0,1.5,9.05,0);
    r.oil=flask('oilT',-1.5,7.6);
    // Colui che giace nel salmastro
    const E=r.ent=add(r,new THREE.Group());E.position.set(0,-5,-1);const em=M({color:0x0a120e,roughness:.15,metalness:.2});
    const bd=new THREE.Mesh(new THREE.SphereGeometry(2.2,24,16),em);bd.scale.set(1,1.3,1);E.add(bd);
    const eyeM=new THREE.MeshBasicMaterial({color:0xb8d8a8,fog:false});r.eyes=[];
    for(let i=0;i<9;i++){const a=(i/9-.5)*1.8,b=.3+R()*.9,e=new THREE.Mesh(new THREE.SphereGeometry(.07+R()*.08,8,6),eyeM);e.position.set(Math.sin(a)*2.1*Math.cos(b-.6),1.2+Math.sin(b)*1.4,Math.cos(a)*2.1);E.add(e);r.eyes.push(e);}
    r.tent=[];for(let i=0;i<6;i++){const a=i/6*PI*2;let p=new THREE.Group();p.position.set(Math.sin(a)*1.8,.5,Math.cos(a)*1.8);p.rotation.y=a;E.add(p);const chain=[];
      for(let s=0;s<6;s++){const rad=.28-s*.04;const c=new THREE.Mesh(new THREE.CylinderGeometry(rad*.8,rad,.9,8),em);c.position.y=.45;p.add(c);chain.push(p);const n=new THREE.Group();n.position.y=.9;p.add(n);p=n;}
      r.tent.push(chain);}},
  enter(r,first){if(first){G.card('Atto terzo','Il santuario sommerso');setTimeout(()=>RIS.san1.wake(),6000);setTimeout(()=>RIS.san2.wake(),11000);}},
  update(r,dt,t){const E=r.ent;E.position.y+=(-1.6-E.position.y)*dt*.15;E.rotation.y=Math.sin(t*.1)*.4;
    r.tent.forEach((ch,i)=>ch.forEach((s,k)=>{s.rotation.x=Math.sin(t*.8+i+k*.6)*.35+.25;s.rotation.z=Math.cos(t*.6+i*2+k*.5)*.2;}));
    r.eyes.forEach((e,i)=>e.scale.setScalar(.7+.3*Math.sin(t*2+i)));r.pg.intensity=11+Math.sin(t*.7)*3;},
  shots:[{in:(x,z)=>z>3,p:[4.5,5.5,-4.5],t:[0,0,6]},{in:(x,z)=>z>-3&&x<0,p:[6.5,5.5,2],t:[-4,0,-1]},{in:(x,z)=>z>-3,p:[-6.5,5.5,2],t:[4,0,-1]},{in:()=>true,p:[0,4.8,-.5],t:[0,1,-8]}],
  get hs(){return[
    D(0,8.5,'gal',0,13.8,PI,{r:1,label:'Torna indietro'}),
    {x:0,z:4,r:1.2,t:"Sotto la superficie qualcosa di enorme si gira lentamente verso di te. Gli occhi sono troppi per contarli."},
    {x:0,z:-6.4,r:1.4,label:'La stele',fn:()=>G.ask("Sull'altare c'è la stele del diario. L'ultima riga, ricordi, va bruciata, non letta.",[{l:"Versa l'olio e brucia la stele",f:()=>{if(S.oil>=30)G.say("Svuoti la lanterna sulla pietra e la incendi. La scritta brucia riga per riga, all'indietro. Sotto di te qualcosa di immenso si ritira nel buio, e l'acqua con lui.",()=>G.ending('good'));
      else G.say("La stele va bruciata, ma nella lanterna resta appena un velo d'olio. Lo versi sulla pietra: una fiammella azzurra, poi niente. Alle tue spalle l'acqua comincia a salire.",()=>G.ending('bad'));}},{l:'Non ancora'}])},
    this.oil];}}};

function clock(){if(S.flags.clock)return G.say("Lo sportello del pendolo è aperto. Dentro non c'è più niente.");
  G.ask(`La pendola è ferma: segna ${ORE[S.clockH]}. La lancetta delle ore si può spostare a mano.`,[{l:'Sposta la lancetta avanti',f:()=>{S.clockH=S.clockH%12+1;drawClock(S.clockH);sfx.clank();
    if(S.clockH===7){S.flags.clock=1;G.give('kStudio');G.say("Sposti la lancetta sulle sette. Un clic secco: lo sportello del pendolo si apre. Dentro, appesa a un chiodo, c'è una chiave con l'etichetta «Studio».");}else clock();}},{l:'Lascia stare'}]);}
