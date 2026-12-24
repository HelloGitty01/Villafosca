// Villafosca - atti dal secondo al sesto: piano nobile, ala chiusa, valli, sotterranei, grotta della Fonte.
// Le stanze nuove stanno sulla pianta della villa (js/mappa.js): ogni stanza ha un rettangolo [X0,Y0,larghezza,profondità]
// in metri, la sua scena è centrata su quel rettangolo e le porte si calcolano dal punto della parete in comune.
import {THREE,V,R,S,G,M,Mt,T,Q,box,limb,flat,cyl,light,table,chair,door,rect,frame,pick,flask,cobweb,rubble,prop,collect,wardrobe,leanMattress} from './core.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
const MIR={busy:0};
let saltT=null;const SALT=()=>{if(saltT)return saltT;const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');
  const gr=g.createRadialGradient(32,64,20,32,64,80);gr.addColorStop(0,'rgba(210,214,206,0)');gr.addColorStop(.6,'rgba(210,214,206,.08)');gr.addColorStop(1,'rgba(200,204,196,.55)');g.fillStyle=gr;g.fillRect(0,0,64,128);
  for(let i=0;i<260;i++){g.fillStyle='rgba(220,222,214,'+(Math.random()*.25)+')';g.fillRect(Math.random()*64,Math.random()*128,1,1);}
  return saltT=new THREE.CanvasTexture(c);};
import {Risalito} from './actors.js';
import {sfx,playS} from './audio.js';
import {ROOMS,DOCS,DEDUZ,RIS,D} from './rooms.js';

const PI=Math.PI,add=(r,o)=>{r.group.add(o);return o;};
const has=(...d)=>()=>d.every(x=>S.docs.includes(x));

// ---------- pianta: stanze nuove e stanze esistenti allineate alla pianta ----------
export const PL={
  // piano superiore
  bal:[-6.3,2,12.6,4.6],cam:[-7,-6,8,8],nin:[1,-6,8,8],spe:[-16,2,10,12],leo:[-16,-6,9,8],bag:[9,-6,5,8],gua:[6,2,8,7],tor:[-20.5,9.75,4.5,4.5],
  // ala ovest, chiusa da un secolo: piano superiore e piano terreno
  aut:[-22,3,6,6.75],spi:[-28,3,6,6.75],tea:[-28,-4,8,7],cmr:[-20,-4,4,7],ball:[-28,1,12,8.75],acq:[-28,-4,12,5],ser:[-28,-12,12,8],
  // sotterranei
  can:[7,3.3,10,12],ghi:[17,6,5,6]};
const frameOf=id=>{const p=PL[id];return{cx:p[0]+p[2]/2,cy:p[1]+p[3]/2,w:p[2],d:p[3]};};
// porta su una parete: posizione, rotazione, punto davanti alla porta e punto d'arrivo dentro la stanza
function wallSpot(id,X,Y){const f=frameOf(id),lx=X-f.cx,lz=Y-f.cy,e=[[Math.abs(lx+f.w/2),'W'],[Math.abs(lx-f.w/2),'E'],[Math.abs(lz+f.d/2),'N'],[Math.abs(lz-f.d/2),'S']].sort((a,b)=>a[0]-b[0])[0][1];
  const n={W:[1,0],E:[-1,0],N:[0,1],S:[0,-1]}[e],wx=e==='W'?-f.w/2:e==='E'?f.w/2:lx,wz=e==='N'?-f.d/2:e==='S'?f.d/2:lz;
  return{x:wx+n[0]*.02,z:wz+n[1]*.02,rot:{W:PI/2,E:-PI/2,N:0,S:PI}[e],hx:wx+n[0]*.6,hz:wz+n[1]*.6,ax:wx+n[0]*1.1,az:wz+n[1]*1.1,ah:Math.atan2(-n[0],-n[1])};}
// [stanza A, stanza B, X, Y, opzioni per chi va da A a B, opzioni per chi va da B ad A]
const LINKS=[
  ['bal','spe',-6.15,4.3,{noMeshA:0},{}],['bal','gua',6.15,4.3,{},{}],
  ['bal','nin',3,2,{noMeshA:1,need:'kNursery',lock:"Chiusa a chiave. Dall'altra parte qualcuno canticchia una ninna nanna. Poi smette."},{}],
  ['spe','leo',-11.5,2,{need:'grim',lock:"La porta della camera di Leopoldo è chiusa a chiave. La serratura è vecchia: un grimaldello basterebbe.",open:"Il grimaldello gira due volte, poi la serratura cede con uno schiocco."},{}],
  ['spe','tor',-16,12,{open:"Una porticina nel muro porta alla torretta. Una scala a chiocciola sale verso la loggia."},{}],
  ['gua','bag',11.5,2,{},{}],
  ['tor','aut',-19,9.75,{req:()=>S.flags.planetario,lock:"Il muro dietro il planetario è pieno, di mattoni. Eppure da qui sotto arriva aria fredda.",open:"Il pannello di legno dietro il planetario è scivolato di lato: una scala stretta scende nel buio, verso l'ala chiusa."},{}],
  ['aut','spi',-22,6.4,{},{}],['aut','tea',-21,3,{},{}],['tea','cmr',-20,-.5,{},{}],
  ['ball','acq',-22,1,{},{}],['acq','ser',-22,-4,{},{}],
  ['can','ghi',17,9,{},{}]];
const XD={},XH={};// porte aggiuntive per stanza: mesh e punti caldi
for(const [a,b,X,Y,oa={},ob={}] of LINKS){const A=wallSpot(a,X,Y),B=wallSpot(b,X,Y);
  (XD[a]=XD[a]||[]);(XD[b]=XD[b]||[]);if(!oa.noMeshA)XD[a].push(A);XD[b].push(B);
  (XH[a]=XH[a]||[]).push(D(A.hx,A.hz,b,B.ax,B.az,B.ah,Object.assign({r:1},oa)));(XH[b]=XH[b]||[]).push(D(B.hx,B.hz,a,A.ax,A.az,A.ah,Object.assign({r:1},ob)));}
const doorMeshes=id=>{for(const s of XD[id]||[])door(s.x,s.z,s.rot);};

// ---------- fabbrica di stanze ----------
function mk(id,o){const f=frameOf(id)||{w:o.w,d:o.d};const w=f.w,d=f.d,h=o.h||4.2;
  ROOMS[id]=Object.assign({name:o.name,safe:o.safe,fog:o.fog,fogC:o.fogC,water:o.water,amb:o.amb,slow:o.slow,
    build(r){if(!o.open)rect(-w/2,w/2,-d/2,d/2,h,o.floor||Mt.boards,o.wall||Mt.paper,o.ceil);doorMeshes(id);
      for(const L of o.lights||[[0,0,3]])light(L[3]||0x6a7890,L[2],Math.max(w,d)*1.2,L[0],h-.6,L[1]);if(o.props)o.props(r,w,d,h);},
    shots:o.shots||[{in:(x)=>x<0,p:[w/2-.5,Math.min(h-.4,3.8),d/2-.5],t:[-w/4,.8,-d/4]},{in:()=>true,p:[-w/2+.5,Math.min(h-.4,3.8),d/2-.5],t:[w/4,.8,-d/4]}],
    get hs(){return[...(XH[id]||[]),...(o.hs?o.hs(this):[])];}},o.extra||{});}
// stanze esistenti: aggiungo porte e punti caldi senza toccare il resto
function extend(id,{meshes=true,hs,drop,build}={}){const R0=ROOMS[id],ob=R0.build,og=Object.getOwnPropertyDescriptor(R0,'hs').get;
  R0.build=r=>{ob(r);if(meshes)doorMeshes(id);if(build)build(r);};
  Object.defineProperty(R0,'hs',{get(){let l=og.call(this);if(drop)l=l.filter(h=>!drop(h));return[...l,...(XH[id]||[]),...(hs?hs(this):[])];},configurable:true});}

// ---------- documenti nuovi ----------
Object.assign(DOCS,{
  catino:{t:'Il catino di Leopoldo',f:'hand',x:"Sul bordo del catino, incise col temperino, una data sola:\n«14 nov. 1896 — primo bagno. Respiro.»\nSotto, a matita, più tremante:\n«Un bagno all'anno. Un nome all'anno. Altrimenti torno com'ero, e poi peggio.»"},
  manoscritto:{t:'Manoscritto di Ottavio Fosca, 1790',f:'print',x:"Sotto la casa, quaranta braccia nella terra, giace un'acqua salsa in una terra d'acque dolci. I Salmastri la chiamavano Madre Salsa, e la temevano.\nChi vi si bagna guarisce di ogni male. Ma l'acqua tiene il conto: un bagno ogni anno, e ogni anno, nella notte della gran marea di novembre, un annegato. Chi manca al patto muore, e non resta morto.\nPer cinquant'anni le Terme hanno pagato con i loro ospiti. Io non pagherò più. Muro il passaggio e lascio scritto il modo di chiuderla per sempre: sulla stele, i nomi di tutti quelli che le abbiamo dato.\nChe nessuno dei miei la riapra.\nOttavio Fosca, 1790"},
  reg1766:{t:'Registro delle Maree, 1766',f:'type',x:"14 novembre 1766. Ballo della Marea. Ospiti partiti nella notte:\nconte Alvise Moro e signora; il cavaliere Prandi; le sorelle Zanardi; il maestro di cembalo Domenico Arrighi.\nLa musica non si è fermata fino all'alba."},
  reg1773:{t:'Canovaccio, 1773',f:'hand',x:"«La notte della marea» — commedia in un atto.\nPersonaggi: Arlecchino (Tonio Bassi), Colombina (Rina Foà), il Dottore (Gaspare Lenti), Pantalone (Berto Mazzon).\nNota del capocomico: dopo la recita il conte ci offre un bagno alle Terme. Dice che fa bene alla voce."},
  reg1781:{t:'Registro delle Maree, 1781',f:'type',x:"14 novembre 1781. Salinaie impiegate alle vasche nuove, non rientrate:\nAssunta Bellan, Maria Bellan, Gemma Toso, Teresa Vio, Nina Carli.\nIl sale di quell'anno fu il più bianco che si fosse mai visto."},
  reg1750:{t:'Registro delle Maree, 1750',f:'type',x:"14 novembre 1750. Sterratori del pozzo nuovo, rimasti sotto per il crollo:\nPietro Zane, Bortolo Zane, Gigi Morato, Angelo Fusar.\nI corpi non si recuperano. Il conte ordina di non scavare oltre."},
  ospiti:{t:'Libro degli ospiti delle Terme Fosca',f:'hand',x:"Pagine e pagine di firme, dal 1742 al 1790. Ogni 14 novembre, accanto a un nome, la stessa parola a inchiostro rosso: «partito».\nNessuno di loro ha firmato l'uscita."},
  giornale:{t:'«La Gazzetta delle Valli», 20 novembre 1897',f:'print',x:"SCOMPARSI I FRATELLI FOSCA\nDa sei giorni non si hanno notizie dei signori Leopoldo ed Ettore Fosca, ultimi della nota famiglia. La servitù aveva lasciato la villa il 13. Si teme una disgrazia in palude, dove la notte del 14 la marea fu la più alta che si ricordi."},
  rosa2:{t:'Biglietto di Rosa nella bara',f:'hand',x:"Il signor Ettore mi ha dato questa chiave la sera del 13. Ha detto: se non torno, la botola dello studio deve restare chiusa per sempre.\nNon è tornato. La metto qui, nella sua bara vuota, dove nessuno verrà a cercarla.\nRosa"},
  lapide:{t:'La lapide della Sposa',f:'print',x:"«Qui riposa ………, sposa di Ottavio Fosca, 1719–1742. La prima a guarire.»\nIl nome è stato cancellato a colpi di scalpello. Si leggono ancora un'iniziale, una I, e la coda di una S."},
  stele2:{t:'Incisioni della casa grande',f:'print',x:"Le incisioni dei Salmastri raccontano la stessa cosa della stele, in figure: uomini e donne in fila davanti all'acqua, e sopra di loro segni, uno per ciascuno.\nIl modo di chiudere la Madre Salsa è dirle chi le si è dato: tutti i nomi, nessuno escluso. L'ultimo nome dev'essere di qualcuno che si consegna da sé."}});
DEDUZ.push(
  {id:'d11',when:has('catino'),t:"Leopoldo si bagnava nella Fonte una volta all'anno, il 14 novembre. Il primo bagno coincide con la notte in cui Tonino scomparve. Il patto è semplice e orribile: un bagno e un annegato all'anno."},
  {id:'d12',when:has('manoscritto'),t:"Ottavio Fosca chiuse le Terme nel 1790 perché aveva capito il prezzo. Lasciò scritto come chiudere la Fonte per sempre: dirle i nomi di tutti quelli che le sono stati dati. Devo ritrovarli, tutti."},
  {id:'d13',when:()=>!!S.flags.leoAwake,t:"Leopoldo non è un Risalito come gli altri. Cammina dritto, apre le porte, mi cerca di stanza in stanza. È passato un anno anche per lui: vuole il suo annegato del 1924, e sono io."},
  {id:'d14',when:()=>S.docs.filter(d=>/^reg/.test(d)).length>=3,t:"Le pagine strappate del Registro sono sparse per la casa, una per ogni gran marea. Ogni gruppo di Risaliti è un anno: gli invitati del Ballo, i comici, le salinaie, gli sterratori, Tonino. Gli annegati non sono mostri: sono gente rimasta incastrata nella propria ultima notte."},
  {id:'d15',when:()=>!!S.flags.nomeInes,t:"La Sposa, la prima guarita e la prima annegata, si chiamava Ines. Qualcuno le ha tolto il nome dalla lapide, ma la spinetta l'ha conservato in quattro note."},
  {id:'d16',when:has('rosa2'),t:"Ettore diede a Rosa la chiave della botola dello studio prima di scendere. Ora ce l'ho io. La strada per la Fonte passa da lì, sotto lo studio."},
  {id:'d17',when:has('giornale'),t:"Nel 1897 nessuno cercò i fratelli sotto la villa: si pensò alla palude. La notte del 14 la marea fu la più alta che si ricordasse."},
  {id:'d18',when:()=>!!S.flags.ettoreAlly,t:"Ettore è risalito, ma non come gli altri: non è stato guarito né offerto, è stato ucciso. Conserva una volontà, e vuole quello che voleva nel 1897: chiudere la Fonte."},
  {id:'d19',when:()=>!!S.flags.ettoreNome,t:"L'ultimo nome deve essere di qualcuno che si consegna da sé. Ettore ha deciso: sarà lui. E chiede che accanto al suo ci sia anche quello del fratello."});

// ---------- creature nuove ----------
// Leopoldo: il persecutore. Non si distrugge: il fuoco e la spada lo fermano per qualche secondo.
export const LEO=new Risalito('',0,0,{speed:1.55,noFollow:0});LEO.leo=1;LEO.noBurn=1;
const mkR=(room,x,z,o={})=>{const c=new Risalito(room,x,z,o);Object.assign(c,o);if(['still','ally','ines','dance','statue'].includes(o.beh)){c.state=o.beh;c.g.position.set(x,0,z);}return c;};
const DANCE=[[-2,1],[2,1],[-2,-1.6],[2,-1.6]].map(([x,z],i)=>mkR('ball',x,z,{beh:'dance',ph:i*1.6,speed:1.5}));
const COMICI=[[-1.5,-1.6],[1.2,-2.6],[0,-3]].map(([x,z])=>mkR('tea',x,z,{beh:'statue'}));
const SALIN=[[-3,1],[2.5,-1],[0,2.5]].map(([x,z])=>mkR('ser',x,z,{beh:'blind',speed:1.4}));
const OTHERS={aut:mkR('aut',1.2,-2,{beh:'still'}),acq:mkR('acq',3.5,-.8,{beh:'still'}),bag:mkR('bag',0,-2.6,{speed:1.4}),
  ter:mkR('ter',3,2,{speed:1.3}),pom1:mkR('pom',-3,-2,{speed:1}),pom2:mkR('pom',3,-3,{speed:1}),pom3:mkR('pom',0,3,{speed:1}),
  cas1:mkR('cas',-2,-2,{speed:1.6}),cas2:mkR('cas',2.5,1,{speed:1.6}),sln1:mkR('sln',-6,-3,{beh:'blind',speed:1.4}),sln2:mkR('sln',5,4,{beh:'blind',speed:1.4}),
  ghi:mkR('ghi',0,-1.5,{speed:1.2}),vil1:mkR('vil',-4,2,{beh:'still'}),vil2:mkR('vil',3,-3,{beh:'still'}),vil3:mkR('vil',5,4,{beh:'still'}),
  ettCan:mkR('can',-1.5,1.5,{beh:'ally'}),ettPal:mkR('pal',2.5,-2,{beh:'ally'}),ettSan:mkR('san',2.6,5.6,{beh:'ally'}),ines:mkR('san',0,6,{beh:'ines'})};
Object.assign(RIS,OTHERS,{leo:LEO});

// comportamenti speciali dei gruppi di Risaliti (chiamati dall'aggiornamento delle creature)
G.beh=(c,dt,t,ctx,dist)=>{const C=c.g.position,P=ctx.P;
  const face=()=>{let da=Math.atan2(-(P.x-C.x),-(P.z-C.z))-c.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));c.g.rotation.y+=da*Math.min(1,dt*4);};
  if(c.beh==='ally'){if(!S.flags.ettoreAlly){c.g.visible=false;return 99;}c.to&&c.to('idle');face();return 99;}
  if(c.beh==='ines'){if(S.flags.inesFree){c.g.visible=false;return 99;}face();return 99;}
  if(c.beh==='still'){c.to&&c.to('idle');if(dist<3.2)face();return 99;}
  if(c.beh==='dance'&&c.state!=='hunt'){c.state='dance';const a=t*.7+c.ph,cx=c.hx*.6,cz=c.hz;C.x=cx+Math.cos(a)*1.4;C.z=cz+Math.sin(a)*1.4;c.g.rotation.y=-a;c.to&&c.to('walk');
    const quiet=!G.music&&!S.items.carillon&&!S.items.marsina;if(quiet&&dist<4.5&&ctx.moving){c.state='hunt';sfx.thud();}return dist;}
  if(c.beh==='statue'){c.state='statue';c.to&&c.to('idle');if(c.cut!==G.cuts){c.cut=G.cuts;if(dist<9){const l=dist||1;C.x+=(P.x-C.x)/l*Math.min(1.3,dist-.6);C.z+=(P.z-C.z)/l*Math.min(1.3,dist-.6);face();c.g.rotation.y=Math.atan2(-(P.x-C.x),-(P.z-C.z));}}
    if(dist<.95)G.hurt(c,dist);return dist;}
  if(c.beh==='blind'&&c.state==='hunt'&&!(ctx.running&&dist<8)&&!(dist<1.1)){c.wt=(c.wt||0)-dt;if(c.wt<=0){c.wt=2+R()*2;c.wd=R()*6.28;}
    C.x+=Math.sin(c.wd)*dt*.35;C.z+=Math.cos(c.wd)*dt*.35;c.g.rotation.y=c.wd+PI;return 99;}};

// ---------- ATTO SECONDO: il piano nobile ----------
const grimDoorOpen=()=>S.items.grim;
mk('spe',{name:'Sala degli specchi',h:5,floor:Mt.floor,wall:Mt.damask,
  props(r,w,d,h){const mm=M({color:0x9aa6a8,roughness:.05,metalness:.95});
    // specchi veri: riflettono il perito, i Risaliti e la stanza. Risoluzione bassa e un solo livello di riflesso, per i telefoni
    const res=Q.level>=2?320:200;
    // quattro specchi veri e due velati di sale (opachi). Per non far scattare il gioco: al massimo uno o due specchi aggiornati per fotogramma,
    // a turno, e mai lo stesso due fotogrammi di fila; quelli lontani dalla camera restano fermi sull'ultima immagine
    [[-4.97,-2,PI/2,1],[-4.97,2.1,PI/2,1],[4.97,1,-PI/2,1],[0,5.97,PI,1],[-2.5,-5.97,0,0],[2.5,-5.97,0,0]].forEach(([x,z,ry,real],mi)=>{const g=new THREE.Group();g.position.set(x,2,z);g.rotation.y=ry;add(r,g);
      const fr=new THREE.Mesh(new THREE.BoxGeometry(1.5,2.6,.08),Mt.brass);g.add(fr);
      if(!real){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.3,2.4),M({color:0x5a6462,roughness:.35,metalness:.9}));p.position.z=.05;g.add(p);}
      else{const m=new Reflector(new THREE.PlaneGeometry(1.3,2.4),{textureWidth:res/2,textureHeight:res,color:0x9aa2a2,clipBias:.003});m.position.z=.05;g.add(m);m.userData.last=-9;
      const ob=m.onBeforeRender;m.onBeforeRender=function(...a){if(MIR.busy||MIR.budget<=0||MIR.tick-m.userData.last<2)return;const cp=a[2]&&a[2].position;if(cp&&cp.distanceTo(g.position)>11)return;
        MIR.budget--;m.userData.last=MIR.tick;MIR.busy=1;try{ob.apply(this,a);}finally{MIR.busy=0;}};
      // velo di sale sul bordo
}
      const v=new THREE.Mesh(new THREE.PlaneGeometry(1.3,2.4),new THREE.MeshBasicMaterial({map:SALT(),transparent:true,depthWrite:false,opacity:real?1:.0}));v.position.z=.052;g.add(v);});
    r.ghost=add(r,new THREE.Group());r.ghost.position.set(-4.2,.2,2.1);r.ghost.rotation.y=PI/2;const gm=new THREE.MeshBasicMaterial({color:0x9ab0a0,transparent:true,opacity:.0});
    const b=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,1.5,8),gm);b.position.y=.9;r.ghost.add(b);const hd=new THREE.Mesh(new THREE.SphereGeometry(.15,8,6),gm);hd.position.y=1.8;r.ghost.add(hd);r.gm=gm;
    for(let i=0;i<5;i++)cyl(.04,.04,.25,Mt.brass,-3+i*1.5,4.6,0,false,6);rubble(3,3,6,.5);},
  update(r,dt){r.gm.opacity=Math.max(0,r.gm.opacity-dt*.5);MIR.tick=(MIR.tick||0)+1;MIR.budget=Q.level>=2?2:Q.level===1?1:(MIR.tick%3?0:1);},
  lights:[[0,0,3.4]],
  hs:r=>[{x:-3.9,z:2.1,r:1,on:()=>!S.flags.specchio,fn:()=>{S.flags.specchio=1;r.gm.opacity=.75;G.scare(1.2);sfx.thud();G.say("Nello specchio, dietro la tua spalla, c'è una figura bagnata che ti guarda. Ti giri: la stanza è vuota. Nello specchio, la figura è ancora lì, e ora è più vicina.");}},
    {x:0,z:4.8,r:1,t:"Tutti gli specchi sono velati di sale, tranne uno, pulito di recente, a altezza d'uomo. Come se qualcuno ci si guardasse ogni notte."}]});
mk('leo',{name:'Camera di Leopoldo',h:4.6,floor:Mt.boards,wall:Mt.stripe,
  props(r){prop('bedPlain',-2.5,0,-2.3,0,2.1,1.2,2.4,collect(()=>{box(2,.5,2.3,Mt.wood,-2.5,.25,-2.3);box(1.9,.25,2.2,M({color:0x5a5a50,roughness:1}),-2.5,.62,-2.3,1);}));
    table(2.4,-2.6,1.2,.7);for(let i=0;i<6;i++)cyl(.04,.05,.16,M({color:0x3a5a4a,roughness:.1,transparent:true,opacity:.7}),2+i*.15,.88,-2.6,false,8);
    cyl(.45,.35,.25,M({color:0xb8b2a0,roughness:.6}),.6,.45,1.4,true,16);flat(.7,.7,M({color:0xe0ddd0,roughness:1}),.6,1.4,.58).geometry=new THREE.CircleGeometry(.38,16);
    wardrobe(4.08,1.5,-PI/2,1.2,2.1,.8);r.key=pick('kNursery',add(r,new THREE.Group()));r.key.position.set(2.8,.86,-2.4);limb(V(0,0,0),V(.12,0,0),.012,Mt.brass,r.key);
    prop('mattress',-2.5,.42,-2.3,PI/2,2.15,.2,1.75,[]);prop('armchair',-3.9,0,2.4,PI/2,.62,.86,.66,collect(()=>box(.66,.86,.62,Mt.wood,-3.9,.43,2.4)));
    frame(-4.46,2.6,1.2,PI/2,T.portrait,.8,1);},
  hs:()=>[{x:.6,z:1.4,r:1.1,fn:()=>G.read('catino')},
    {x:2.4,z:-1.9,r:1,fn:()=>{if(!S.items.kNursery){G.give('kNursery');G.say("Ricette, flaconi vuoti di laudano e, sotto un fazzoletto, una chiave piccola con un nastro azzurro sbiadito: «nursery».");}else G.say("Flaconi vuoti. Il medico gli dava pochi mesi; lui ne ha vissuti ventisette, in un certo senso.");}},
    {x:-2.5,z:-1,r:1.1,t:"Il letto è fatto. Sul cuscino, un alone di sale a forma di testa."}]});
mk('nin',{name:'Nursery',h:4.4,floor:Mt.boards,wall:M({color:0x8a9a90,roughness:.95}),
  props(r){r.cradle=add(r,new THREE.Group());r.cradle.position.set(0,0,-1.5);const cw=Mt.wood;
    const cb=new THREE.Mesh(new THREE.BoxGeometry(.6,.35,1),cw);cb.position.y=.55;r.cradle.add(cb);for(const s of[-1,1]){const a=new THREE.Mesh(new THREE.TorusGeometry(.4,.03,6,16,PI),cw);a.position.set(0,.4,s*.45);a.rotation.z=PI;r.cradle.add(a);}
    box(.5,.35,.4,M({color:0x6a4a3a,roughness:.4}),2.8,.9,-3.4);cyl(.08,.08,.06,Mt.brass,2.8,1.1,-3.4,false,8);box(.7,.8,.5,Mt.wood,2.8,.4,-3.4);
    for(let i=0;i<5;i++){const t=add(r,new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.16),M({color:[0x8a3a2a,0x3a5a8a,0x8a7a2a][i%3]})));t.position.set(-3+i*.3,.08,2.5+R()*.4);t.rotation.y=R()*3;}
    cobweb(-3.6,3.9,-3.6,PI/4,1.2);
    // il lettino di ferro della bambinaia, contro la parete
    prop('bedIron',-2.9,0,-2.4,0,.95,1.2,2,[]);r.cols.push([-3.4,-2.4,-3.4,-1.4]);prop('mattress',-2.9,.42,-2.4,PI/2,1.85,.18,.85,[]);
    prop('dresser2',3.68,0,1.2,-PI/2,1.45,.64,.6,collect(()=>box(.6,.64,1.45,Mt.wood,3.68,.32,1.2)));},
  update(r,dt,t){r.cradle.rotation.z=Math.sin(t*1.6)*.12;},
  enter(r,first){if(first)setTimeout(()=>sfx.piano(),600);},
  hs:()=>[{x:0,z:-.7,r:1.1,fn:()=>{if(!S.items.kBaule){G.give('kBaule');G.say("La culla dondola da sola. Dentro, sul cuscino umido, c'è una chiave di ferro con un cartellino: «baule di O.».");}else G.say("La culla continua a dondolare. Nessuno la tocca.");}},
    {x:2.8,z:-2.7,r:1,fn:()=>{if(!S.items.carillon){G.give('carillon');sfx.piano();G.say("Un carillon. Giri la chiavetta e suona un minuetto: la stessa musica del «Ballo della Marea» sullo spartito della sala della musica. Lo prendi.");}else G.say("Il carillon è con te.");}}]});
mk('bag',{name:'Bagno padronale',h:4.2,floor:Mt.tiles,wall:Mt.tiles,
  props(r){prop('tub',0,0,-2.4,PI/2,2.2,.68,1.1,collect(()=>{box(1.1,.6,2.2,M({color:0xdcd8cc,roughness:.3}),0,.3,-2.4);for(const [x,z] of[[-.45,-1.4],[.45,-1.4],[-.45,-3.4],[.45,-3.4]])cyl(.05,.07,.1,Mt.brass,x,.05,z,false,6);}));
    r.tub=flat(.86,1.9,Mt.water,0,-2.4,S.flags.vasca?.08:.58);
    prop('sinkB',1.7,0,3.72,PI,.62,1.07,.45,collect(()=>box(.6,.9,.4,M({color:0xdcd8cc,roughness:.3}),1.7,.45,3.72)));wardrobe(-2.17,1.2,PI/2,1,2,.6);},
  update(r,dt){const w=S.flags.vasca?.08:.58;r.tub.position.y+=(w-r.tub.position.y)*Math.min(1,dt*.6);},
  hs:()=>[{x:0,z:-1,r:1.1,fn:()=>{if(S.flags.vasca)return G.say("La vasca è vuota. Sul fondo, un alone di sale a forma di corpo.");
    G.ask("La vasca è piena fino all'orlo di acqua torbida. In superficie salgono bolle, piano. Qualcosa respira, là sotto.",[{l:'Togli il tappo',f:()=>{S.flags.vasca=1;sfx.splash();G.scare(1);
      G.say("Tiri la catenella. L'acqua scende gorgogliando e con lei scende qualcosa di scuro, che si stringe nello scarico come un'anguilla. Sul fondo resta un foglio arrotolato in tela cerata.",()=>{G.read('reg1766');setTimeout(()=>RIS.bag.wake(),2500);});}},{l:'Lascia stare'}]);}}]});
mk('gua',{name:'Guardaroba',h:4.2,floor:Mt.boards,wall:Mt.carved,
  props(r){for(const z of[-2.78,.45,1.92])wardrobe(-3.66,z,PI/2,1.4,2.4,.6);for(let i=0;i<5;i++){const m=add(r,new THREE.Group());m.position.set(3.2,0,-2.6+i*1.1);
      const b=new THREE.Mesh(new THREE.CylinderGeometry(.18,.24,1,8),M({color:[0x3a2a4a,0x5a1a1a,0x2a3a2a,0x6a5a3a,0x1a1a2a][i],roughness:.8}));b.position.y=1.2;m.add(b);
      const p=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.2,6),Mt.wood);p.position.y=.6;m.add(p);}
    box(.9,.08,.9,Mt.wood,0,3.9,-1.8,0);limb(V(-.3,0,-1.8),V(-.3,3.9,-1.8),.03,Mt.wood);limb(V(.3,0,-1.8),V(.3,3.9,-1.8),.03,Mt.wood);for(let y=.3;y<3.9;y+=.4)limb(V(-.3,y,-1.8),V(.3,y,-1.8),.02,Mt.wood);},
  hs:()=>[{x:3,z:.6,r:1,fn:()=>{if(!S.items.marsina){G.give('marsina');G.say("Abiti da sera del Settecento, mangiati dalle tarme. Una marsina di velluto è intatta, profumata di cipria. La indossi sopra la giacca: ti sta a pennello, come se ti aspettasse.");}else G.say("Manichini senza testa, in fila, come ospiti in attesa di entrare.");}},
    D(0,-1.3,'sof',3,.5,PI,{r:.9,label:'Sali',open:"Una scala a pioli porta a una botola nel soffitto: la soffitta."})]});
ROOMS.sof={name:'Soffitta',
  build(r){const w=14,d=8;rect(-w/2,w/2,-d/2,d/2,3.2,Mt.boards,Mt.boards,Mt.wood);
    for(let x=-6;x<=6;x+=2)box(.2,.2,8,Mt.wood,x,3,0,0);
    for(const [x,z] of[[-4,-2.5],[-1.5,2.6],[2.5,-2.8],[5,2]])box(1,.7,.6,Mt.wood,x,.35,z);
    for(const [x,z] of[[-5.5,1.5],[1,-1.5],[5.2,-1.2]]){const m=add(r,new THREE.Group());m.position.set(x,0,z);const b=new THREE.Mesh(new THREE.CylinderGeometry(.2,.26,.9,8),M({color:0xb8ac90,roughness:1}));b.position.y=1.1;m.add(b);const p=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.1,6),Mt.wood);p.position.y=.55;m.add(p);}
    box(1.4,.8,.8,M({color:0x3a2416,roughness:.7}),0,.4,-3.2);box(1.46,.08,.86,Mt.brass,0,.8,-3.2,0);
    prop('dresser',-3.2,0,3.6,PI,1,.66,.5,collect(()=>box(1,.66,.5,Mt.wood,-3.2,.33,3.6)));leanMattress(-6.65,-1.2,PI);
    cobweb(-6.6,2.8,-3.6,PI/4,1.3);cobweb(6.6,2.8,3.6,-3*PI/4,1.3);light(0x6a7890,2,12,0,2.6,0);r.oil=flask('oilSof',5,2,.7);
    // la botola sopra la scala a pioli del guardaroba
    box(1,.04,1,Mt.black,3,.02,-.3,0);for(const s of[-1,1])box(.06,.06,1.1,Mt.wood,3+s*.53,.03,-.3,0);},
  shots:[{in:(x)=>x<0,p:[5.5,2.7,3.4],t:[-2,.5,-2]},{in:()=>true,p:[-5.5,2.7,3.4],t:[2,.5,-2]}],
  get hs(){return[D(3,-.3,'gua',.3,-1,0,{r:.9,label:'Scendi'}),
    {x:0,z:-2.4,r:1.1,fn:()=>{if(S.flags.leoAwake)return G.say("Il baule di Ottavio è aperto. Il doppiofondo è vuoto.");if(!S.items.kBaule)return G.say("Un baule col monogramma O.F. È chiuso a chiave.");
      G.say("La chiave della culla entra nel baule di Ottavio. Sotto vestiti di un altro secolo, un doppiofondo; dentro, un volume rilegato in pelle.",()=>G.read('manoscritto',()=>{S.flags.leoAwake=1;S.flags.atto2end=1;G.scare(2);sfx.rumble();
        setTimeout(()=>G.film('c2',()=>G.say("Da qualche parte sotto di te una porta sbatte. Poi dei passi: non trascinati, come quelli degli altri. Passi decisi, che salgono le scale.")),600);}));}},
    this.oil];}};
mk('tor',{name:'Torretta',h:5.5,floor:Mt.boards,wall:Mt.brick,
  props(r){const pl=r.plan=add(r,new THREE.Group());pl.position.set(0,1,-.3);cyl(.08,.1,1,Mt.brass,0,.5,-.3,true,8);
    for(let i=0;i<5;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.25+i*.13,.012,6,32),Mt.brass);ring.rotation.x=PI/2+i*.1;pl.add(ring);}
    const moon=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),M({color:0xd8d8c8,emissive:0x303028}));moon.position.x=.5;pl.add(moon);
    limb(V(1.4,0,1),V(1.4,1.4,1.4),.03,Mt.brass);cyl(.05,.07,.9,Mt.brass,1.4,1.5,1.2,false,8).rotation.x=-.9;
    for(const z of[-1.6,0,1.6])box(.1,1.6,.9,Mt.black,-2.2,3.6,z,0);},
  update(r,dt,t){r.plan.rotation.y+=dt*(S.flags.planetario?.05:.25);},
  lights:[[0,0,2.2,0x8a98b8]],
  hs:()=>[{x:0,z:.6,r:1.1,fn:()=>{if(S.flags.planetario)return G.say("Il planetario è fermo sul 14 novembre. Dietro, il pannello aperto lascia passare aria fredda.");
    G.puzzle('planetario').then(ok=>{if(!ok)return;S.flags.planetario=1;sfx.clank();sfx.rumble();G.say("Fissi il 14 novembre. La luna di ottone si allinea con la marea più alta, e dietro il planetario un pannello di legno scivola di lato.");});}},
    {x:-1.6,z:0,r:1,t:"Dalla loggia si vedono il parco e, oltre il muro, le valli sommerse nella nebbia. Laggiù brilla qualcosa: il faro."}]});
// ballatoio: la porta della nursery diventa vera; camera di Ettore
extend('bal',{meshes:true,drop:h=>!h.door&&h.x===3&&h.z===-1.4,hs:()=>[{x:-5,z:.8,r:1,t:"I ritratti degli antenati sono in fila sul ballatoio. Uno manca: resta solo il chiodo e un rettangolo più chiaro sulla carta da parati. Sulla targhetta: «Ines, la Sposa»."}]});
ROOMS.cam.name='Camera di Ettore';

// ---------- ATTO TERZO: l'ala chiusa ----------
mk('aut',{name:'Sala degli automi',h:4.4,floor:Mt.floor,wall:Mt.paperRed,
  props(r){for(const [x,z] of[[1.8,1.8],[-2,1.2],[-2.3,-.5]]){const g=add(r,new THREE.Group());g.position.set(x,0,z);const b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,1,8),M({color:0x7a6a4a,roughness:.5,metalness:.5}));b.position.y=1.1;g.add(b);const p=new THREE.Mesh(new THREE.BoxGeometry(.5,.6,.5),Mt.wood);p.position.y=.3;g.add(p);}
    box(1.2,.8,.6,Mt.wood,1.2,.4,-2.8);},
  enter(r,first){if(first)G.card('Atto terzo',"L'ala chiusa");},
  hs:()=>[{x:1.2,z:-1.4,r:1.1,fn:()=>{if(S.docs.includes('reg1781'))return G.say("L'automa è fermo, la mano aperta e vuota.");
    G.ask("Un automa in livrea, alto quanto un uomo, gira la testa verso di te con uno scatto. In mano stringe un foglio. Il meccanismo ticchetta.",[{l:"Blocca il meccanismo con la spada",f:()=>{if(!S.items.poker){G.damage(1);return G.say("Ci provi a mani nude: le ruote dentate ti mordono le dita.");}
      sfx.clank();G.say("Infili la lama tra le ruote dentate. Il ticchettio si strozza; la mano si apre e il foglio cade.",()=>G.read('reg1781'));}},{l:'Lascia stare'}]);}}]});
mk('spi',{name:'Stanza della spinetta',h:4.4,floor:Mt.boards,wall:Mt.stripe,
  props(r){box(1.4,.25,.6,M({color:0x5a3a22,roughness:.35}),0,.85,-2.4);for(const x of[-.6,.6])cyl(.04,.05,.7,Mt.wood,x,.35,-2.4,false,6);box(1.2,.03,.18,M({color:0xd8d0bc}),0,.99,-2.2,0);
    chair(0,-1.4,PI);rubble(2,2,5,.4);prop('cupboard',-2.6,0,-1.8,PI/2,.98,1.7,.75,collect(()=>box(.75,1.7,.98,Mt.wood,-2.6,.85,-1.8)));},
  hs:()=>[{x:0,z:-1.5,r:1,fn:()=>{if(S.flags.spinetta)return G.say("La spinetta tace. Sul rullo, sotto i quattro buchi: I — N — E — S.");G.puzzle('spinetta').then(ok=>{if(!ok)return;S.flags.spinetta=1;
    G.say("Le quattro note suonano da sole, ancora e ancora. Sotto ogni buco del rullo, scritta a mano, compare una lettera: I — N — E — S.",()=>{if(S.docs.includes('lapide')&&!S.flags.nomeInes){S.flags.nomeInes=1;G.say("Ines. La Sposa della lapide cancellata.");}});});}}]});
mk('tea',{name:'Teatrino',h:5.5,floor:Mt.boards,wall:M({color:0x4a1a1a,roughness:.9}),
  props(r){box(8,.5,2,Mt.wood,0,.25,-2.5);box(8,.1,.1,Mt.brass,0,.52,-1.5,0);
    for(const s of[-1,1])box(1.6,4.6,.2,M({color:0x6a1010,roughness:.9}),s*3.2,3,-1.6,0);box(8,1,.2,M({color:0x6a1010,roughness:.9}),0,4.9,-1.6,0);
    for(let z=.6;z<=2.4;z+=1.2)for(let x=-2.5;x<=2.5;x+=1.25)if(Math.abs(x+1.25)>.3)chair(x,z,PI);},
  shots:[{in:(x,z)=>z>2,p:[-3.6,3.8,-1],t:[1,.6,3]},{in:(x,z)=>z>0,p:[3.6,3.8,3.2],t:[-1,.6,-1.5]},{in:(x)=>x<0,p:[3.6,4.5,-3.2],t:[-1.5,.6,1]},{in:()=>true,p:[-3.6,4.5,-3.2],t:[1.5,.6,1]}],
  enter(r,first){if(first)G.say("Sul palco, attori in maschera immobili, come in attesa di una battuta. Quando non li guardi, si muovono.");},
  hs:()=>[{x:2.5,z:-1,r:1,t:"Le maschere sono di cuoio vero. Sotto, la pelle è bianca di sale."}]});
mk('cmr',{name:'Camerini',h:4,floor:Mt.boards,wall:Mt.paper,
  props(r){for(const z of[-1.8,1])box(.6,.8,1.4,Mt.wood,1.6,.4,z);for(const z of[-1.8,1]){const m=add(r,new THREE.Mesh(new THREE.PlaneGeometry(.6,.8),M({color:0x9aa6a8,roughness:.05,metalness:.9})));m.position.set(1.97,1.4,z);m.rotation.y=-PI/2;}
    box(1,.04,1.3,Mt.black,-1.2,.02,2.7,0);for(const s of[-1,1])limb(V(-1.2+s*.55,0,2.05),V(-1.2+s*.55,1,2.05),.025,Mt.wood);box(1.2,.06,.06,Mt.wood,-1.2,1,2.05,0);},
  hs:()=>[{x:1.1,z:-1.8,r:1,fn:()=>G.read('reg1773')},
    D(-1.2,2.2,'ball',2.8,-2.6,PI,{r:.9,label:'Scendi',open:"Una scala di servizio scende al piano di sotto. Da laggiù arriva musica: un clavicembalo."})]});
mk('ball',{name:'Sala da ballo',h:7,floor:Mt.floor,wall:Mt.damask,water:.1,amb:{drip:1},
  props(r){flat(12,8.75,Mt.water,0,0,.1);for(const x of[-3,3]){const ch=add(r,new THREE.Group());ch.position.set(x,5.6,0);for(let i=0;i<8;i++){const a=i/8*PI*2;const c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.25,6),Mt.brass);c.position.set(Math.cos(a)*.6,0,Math.sin(a)*.6);ch.add(c);}
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.6,.03,6,24),Mt.brass);ring.rotation.x=PI/2;ch.add(ring);}
    box(1.6,1,.8,M({color:0x2a1a10,roughness:.3}),4.6,.5,3.4);r.lid=box(1.5,.04,.7,M({color:0x2a1a10}),4.6,1.2,3.3,0);r.lid.rotation.x=-.6;},
  update(r,dt,t){const was=G.music;G.music=(t%12)<8;if(was&&!G.music)sfx.clank();if(!was&&G.music)sfx.piano();},
  enter(r,first){if(first)G.say("Il pavimento è sommerso di un palmo d'acqua. Al centro, coppie di invitati in parrucca danzano senza musica, o meglio: finché il clavicembalo suona. Quando si ferma, si fermano anche loro, e si voltano.");},
  shots:[{in:(x,z)=>z>0,p:[-5.4,4.5,-3.8],t:[2,.5,3]},{in:()=>true,p:[5.4,4.5,3.9],t:[-2,.5,-3]}],
  hs:()=>[D(2.8,-3.6,'cmr',-1.2,1.4,0,{r:.9,label:'Sali'}),{x:4.6,z:2.6,r:1,t:"Un clavicembalo meccanico. Il rullo si carica da solo, suona e si ferma, suona e si ferma, da centosessant'anni."},
    {x:-4,z:-3,r:1.1,on:()=>S.items.carillon&&!S.flags.carBall,fn:()=>{S.flags.carBall=1;sfx.piano();G.say("Carichi il carillon e lo tieni alto. Il minuetto si mescola al clavicembalo: ora, anche quando il cembalo tace, gli invitati continuano a danzare.");}}]});
mk('acq',{name:'Galleria degli acquari',h:4.4,floor:Mt.stone,wall:Mt.stone,
  props(r){const gm=new THREE.MeshStandardMaterial({color:0x1a3a32,roughness:.05,metalness:.2,transparent:true,opacity:.55});
    for(const x of[-3.8,3.8]){box(3.2,2.4,.9,gm,x,1.6,-2.05,0);box(3.4,.4,1.1,Mt.iron,x,.2,-2.05);box(3.4,.12,1.1,Mt.iron,x,2.86,-2.05,0);}
    r.cols.push([-5.5,-2.1,-2.5,-1.5],[2.1,5.5,-2.5,-1.5]);light(0x3a7a6a,3,6,3.5,1.4,-1.6);},
  enter(r,first){if(first)setTimeout(()=>{G.scare(1.6);sfx.thud();playS('ev_moan',.6,.3,.85);G.say("Nella vasca grande, immobile tra le anguille, c'è una donna in abito da sposa. Ha gli occhi chiusi. Poi li apre.");},2500);},
  hs:()=>[{x:-4,z:-1,r:1,t:"Anguille, centinaia, nella vasca. Si muovono tutte insieme, come un'unica cosa."}]});
mk('ser',{name:'Serra palustre',h:6,floor:Mt.stone,wall:M({color:0x2a3a32,roughness:.2,metalness:.3,transparent:true,opacity:.35}),ceil:M({color:0x2a3a32,transparent:true,opacity:.3}),fog:.05,fogC:0x26302c,
  props(r){for(let i=0;i<40;i++){const x=-5.5+R()*11,z=-3.5+R()*7;if(Math.abs(x)<1&&z>2)continue;const h=1+R()*1.6;limb(V(x,0,z),V(x+(R()-.5)*.3,h,z+(R()-.5)*.3),.02,M({color:0x4a5a2a,roughness:1}));}
    for(const [x,z] of[[-3,-2],[3,2],[2,-2.6]])cyl(.5,.4,.6,Mt.brick,x,.3,z);},
  enter(r,first){playS('ev_sing',first?.5:.3,-.4,.95);if(first)G.say("Una serra di vetri rotti, invasa dalle canne. Da qualche parte, voci di donna cantano piano. Cammina piano: chi corre, qui, viene sentito.");},
  hs:()=>[D(0,-3.4,'val',0,13.4,0,{r:1,label:'Esci',open:"Una porta di vetro dà sull'esterno: argini, acqua bassa, nebbia. Le valli.",ask:1})]});

// ---------- ATTO QUARTO: le valli (esterni nella nebbia) ----------
const OUT={fog:.05,fogC:0x343c44,amb:{wolves:1}};
function outdoor(id,o){ROOMS[id]=Object.assign({name:o.name,fog:o.fog||OUT.fog,fogC:OUT.fogC,amb:o.amb||OUT.amb,water:o.water,slow:o.slow,safe:o.safe,
  build(r){const s=o.size||16;flat(s*2.4,s*2.4,Mt.grass,0,0,0);if(o.water!==undefined)flat(s*2.4,s*2.4,Mt.water,0,0,o.water);
    r.cols.push([-s-2,-s,-s,s],[s,s+2,-s,s],[-s,s,-s-2,-s],[-s,s,s,s+2]);
    const moon=add(r,new THREE.DirectionalLight(0x9fb3d0,1.6));moon.position.set(-8,14,10);moon.castShadow=true;Object.assign(moon.shadow.camera,{left:-s,right:s,top:s,bottom:-s});
    for(let i=0;i<(o.reeds??60);i++){const x=(R()-.5)*2*s,z=(R()-.5)*2*s;if(Math.hypot(x,z)<3)continue;limb(V(x,0,z),V(x+(R()-.5)*.3,.8+R()*1.2,z),.015,M({color:0x5a5a38,roughness:1}));}
    if(o.props)o.props(r);},
  shots:o.shots||[{in:()=>true,p:P=>[P.x*.7+2,3.4,P.z+7],t:P=>[P.x*.5,1,P.z-6]}],
  get hs(){return o.hs(this);}},o.extra||{});}
outdoor('val',{name:'Le valli',size:16,water:.04,
  props(r){flat(30,1.6,Mt.gravel,0,0,.06);flat(1.6,30,Mt.gravel,0,0,.061);
    const sign=(x,z,txt)=>{limb(V(x,0,z),V(x,1.6,z),.05,Mt.wood);box(.8,.3,.05,Mt.wood,x,1.5,z,0);};
    sign(1.2,-1.2);sign(-1.2,1.2);box(2,3,.4,Mt.stone,0,1.5,15.5,0);},
  extra:{enter(r,first){if(first){G.card('Atto quarto','Le valli');G.say("Argini di terra tra specchi d'acqua bassa, nella nebbia. Un cartello di legno: a nord le Terme e la casa delle pompe, a est il cimitero dei Fosca, a ovest la darsena. Alle tue spalle, il muro del parco e la serra.");}}},
  hs:()=>[D(0,14.5,'ser',0,-2.8,0,{r:1.2,label:'Torna alla serra'}),D(-1.5,14.5,'est',0,-39,PI,{r:1.2,label:'Rientra nel parco',open:"Un cancello di ferro nel muro di cinta: dall'altra parte, il parco della villa."}),
    D(0,-14.5,'ter',0,4.4,0,{r:1.2,label:'Alle Terme'}),D(-5,-14.5,'pom',0,3.4,0,{r:1.2,label:'Casa delle pompe'}),D(14.5,0,'cim',-5.4,0,-PI/2,{r:1.2,label:'Al cimitero'}),D(-14.5,0,'dar',4.4,0,PI/2,{r:1.2,label:'Alla darsena'})]});
mk2('ter',{name:'Terme Fosca',w:14,d:12,h:6,floor:Mt.tiles,wall:Mt.tiles,water:.08,
  props(r){for(const x of[-3.5,3.5]){box(4,.6,5,Mt.floor,x,.3,-1.5);flat(3.6,4.6,Mt.water,x,-1.5,.55);}
    for(let x=-6;x<=6;x+=2)box(.1,2.2,1.4,M({color:0x8a7a6a,roughness:1}),x,1.1,-5.2,0);
    box(1.2,.9,.6,Mt.wood,5,.45,4.5);box(.9,1.6,.7,Mt.iron,-5.2,.8,4.4);flat(14,12,Mt.water,0,0,.08);},
  hs:()=>[D(0,5.4,'val',0,-13.5,PI,{r:1,label:'Esci'}),{x:5,z:3.8,r:1,fn:()=>G.read('ospiti')},
    {x:-5.2,z:3.6,r:1,fn:()=>{if(S.items.scafandro)return G.say("Il gancio dello scafandro è vuoto.");G.give('scafandro');G.say("Uno scafandro da palombaro delle Terme, con l'elmo di rame e la pompa a mano. Pesa, ma lo carichi in spalla. Un giorno, forse, servirà a camminare dove non si respira.");}},
    {x:0,z:-1.5,r:1.2,t:"Il vapore esce ancora dalle bocchette sul fondo delle vasche. L'acqua è tiepida e sa di sale."}]});
function mk2(id,o){const w=o.w,d=o.d;PL[id]=[-w/2,-d/2,w,d];mk(id,o);delete PL[id];}
mk2('pom',{name:'Casa delle pompe',w:12,d:10,h:6,floor:Mt.stone,wall:Mt.brick,water:.15,
  props(r){flat(12,10,Mt.water,0,0,.15);for(const x of[-3,3]){const wh=add(r,new THREE.Mesh(new THREE.TorusGeometry(1.4,.12,8,24),Mt.iron));wh.position.set(x,2,-3.8);r.wheels=(r.wheels||[]).concat(wh);}
    for(let i=0;i<3;i++){limb(V(-1+i,0,3.4),V(-1+i,1.2,3.4),.05,Mt.iron);cyl(.08,.08,.12,M({color:[0x8a2a1a,0x2a5a8a,0x8a7a1a][i]}),-1+i,1.25,3.4,false,8);}},
  update(r,dt){if(S.flags.pompe&&r.wheels)r.wheels.forEach(w=>w.rotation.z+=dt*.8);},
  enter(r,first){if(first)setTimeout(()=>{RIS.pom1.wake();RIS.pom2.wake();RIS.pom3.wake();},3500);},
  hs:()=>[D(0,4.4,'val',-5,-13.5,PI,{r:1,label:'Esci'}),
    {x:-2,z:-3,r:1.2,t:"Sulla parete, a vernice: «PRIMA L'ACQUA — POI IL VAPORE — ULTIMA LA RUOTA». Sotto, segni di unghie nel mattone."},
    {x:0,z:2.6,r:1.1,fn:()=>{if(S.flags.pompe)return G.say("Le pompe girano. Sotto la villa, l'acqua sta scendendo.");
      G.puzzle('leve').then(r=>{if(r==='ok'){S.flags.pompe=1;S.flags.drained=1;sfx.rumble();
        G.say("Le ruote tossiscono, poi girano. Un tonfo profondo corre nelle condotte verso la villa: sotto la casa, l'acqua comincia a scendere. Dietro una ruota, un foglio incastrato nel ferro.",()=>G.read('reg1750'));}
        else if(r==='bad'){sfx.clank();G.damage(1);G.say("La ruota parte a secco e scaraventa un getto di vapore. Le leve tornano a posto da sole.");}});}}]});
mk2('cim',{name:'Cimitero dei Fosca',w:14,d:12,h:8,open:1,floor:Mt.grass,
  props(r){flat(14,12,Mt.grass,0,0,0);r.cols.push([-8,-7,-6,6],[7,8,-6,6],[-7,7,-7,-6],[-7,7,6,7]);for(let i=0;i<9;i++){const x=-5+(i%3)*2.4,z=-3+Math.floor(i/3)*2;box(.7,1,.18,Mt.stone,x,.5,z);}
    box(4,3.6,3.4,Mt.stone,4.5,1.8,-3.5);box(1.2,2.2,.1,Mt.black,4.5,1.1,-1.78,0);for(const x of[3,4.5,6])box(.6,.4,2,Mt.stone,x,3.8,-3.5,0);
    const moon=add(r,new THREE.DirectionalLight(0x9fb3d0,1.4));moon.position.set(-6,12,8);},
  hs:()=>[D(-6.4,0,'val',13.5,0,PI/2,{r:1.2,label:'Torna alle valli'}),
    {x:-2.6,z:-.4,r:1,fn:()=>G.read('lapide',()=>{if(S.flags.spinetta&&!S.flags.nomeInes){S.flags.nomeInes=1;G.say("I, ... S. Le quattro note della spinetta: I, N, E, S. Ines.");}})},
    {x:4.5,z:-1,r:1.1,fn:()=>{if(S.items.kBotola)return G.say("Le bare di Ettore e Leopoldo sono vuote. Nessuno trovò mai i corpi.");
      G.say("Nel mausoleo, due bare di legno chiaro, più nuove delle altre: Ettore e Leopoldo, 1897. Sollevi il coperchio di quella di Ettore: è vuota. Dentro, una chiave legata a un biglietto.",()=>{G.give('kBotola');G.read('rosa2');});}}]});
mk2('dar',{name:'Darsena',w:12,d:10,h:5,floor:Mt.boards,wall:Mt.wood,water:.05,
  props(r){flat(12,4,Mt.water,0,-3,.2);const b=r.boat=add(r,new THREE.Group());b.position.set(0,.25,-3);const bm=M({color:0x3a2a1a,roughness:.8});
    const hull=new THREE.Mesh(new THREE.BoxGeometry(1.2,.4,3.6),bm);b.add(hull);for(const s of[-1,1]){const sd=new THREE.Mesh(new THREE.BoxGeometry(.08,.4,3.6),bm);sd.position.set(s*.6,.2,0);b.add(sd);}},
  update(r,dt,t){r.boat.position.y=.25+Math.sin(t*1.2)*.04;},
  hs:()=>[D(5.4,0,'val',-13.5,0,-PI/2,{r:1,label:'Torna alle valli'}),
    {x:0,z:-1,r:1.2,fn:()=>{if(!S.flags.barca){S.flags.barca=1;G.say("Una barca da valle, col fondo piatto e il remo dentro. Regge. Con questa puoi raggiungere le saline, il casone da pesca e il faro.");}
      else G.ask("Dove vuoi andare con la barca?",[{l:'Alle saline',f:()=>G.go({to:'sln',x:0,z:7,h:0})},{l:'Al casone da pesca',f:()=>G.go({to:'cas',x:0,z:3.5,h:0})},{l:'Al faro',f:()=>G.go({to:'far',x:0,z:2.4,h:0})},{l:'Resta qui'}]);}}]});
outdoor('sln',{name:'Saline abbandonate',size:14,water:.02,reeds:20,
  props(r){for(let i=0;i<6;i++){const x=-8+(i%3)*8,z=-6+Math.floor(i/3)*8;flat(6,6,M({color:0xe8e4da,roughness:.6}),x,z,.03);}
    for(let i=0;i<14;i++)cyl(.08,.1,1.6,Mt.bark,-10+R()*20,.6,-12+R()*4,false,6);},
  extra:{enter(r,first){if(first)setTimeout(()=>{RIS.sln1.wake();RIS.sln2.wake();},1500);}},
  hs:()=>[D(0,8,'dar',0,-1.2,0,{r:1.2,label:'Torna alla barca'}),{x:0,z:-9,r:1.6,t:"Con la bassa marea affiorano i pali neri delle palafitte: un villaggio intero, sotto il sale. I Salmastri."}]});
mk2('cas',{name:'Casone da pesca',w:8,d:8,h:4,floor:Mt.boards,wall:Mt.wood,
  props(r){for(let i=0;i<4;i++)limb(V(-3.5,2.5-i*.3,-3.8),V(3.5,2.5-i*.3,-3.8),.01,M({color:0x5a5a48}));box(.8,1,.8,Mt.iron,2.8,.5,-2.8);
    limb(V(-3.6,1.6,-2),V(-3.6,.2,0),.025,Mt.wood);r.oil=flask('oilCas',-2.5,2.5,0);},
  enter(r,first){if(first)setTimeout(()=>{RIS.cas1.wake();RIS.cas2.wake();},2500);},
  hs:r=>[D(0,3.4,'dar',0,-1.2,0,{r:1,label:'Torna alla barca'}),{x:-3,z:-1,r:1,fn:()=>{if(S.items.fiocina)return G.say("Reti marce e ami arrugginiti.");G.give('fiocina');G.say("Una fiocina da pesca, con le punte affilate. Con questa i colpi tengono a terra i Risaliti più a lungo.");}},r.oil]});
mk2('far',{name:'Faro della valle',w:5,d:5,h:8,floor:Mt.stone,wall:Mt.stone,safe:1,
  props(r){for(let i=0;i<12;i++){const a=i/12*PI*2;box(1.2,.08,.5,Mt.iron,Math.cos(a)*1.4,.4+i*.5,Math.sin(a)*1.4,0).rotation.y=-a;}cyl(.12,.12,7,Mt.iron,0,3.5,0,true,8);
    box(1,.8,.6,Mt.wood,-1.6,.4,1.4);flat(4,4,M({map:T.sigil,transparent:true,opacity:.7,depthWrite:false}),0,2,.01);r.oil=flask('oilFar',1.6,1.6,0);},
  lights:[[0,0,3,0xbcb090]],
  enter(r,first){if(first)G.say("Il segno delle onde è inciso anche sulla soglia del faro. Qui i Risaliti non entrano.");},
  hs:r=>[D(0,1.9,'dar',0,-1.2,0,{r:.9,label:'Torna alla barca'}),{x:-1.6,z:.9,r:1,fn:()=>G.read('giornale')},{x:0,z:-1.6,r:1,fn:()=>{G.heal();G.say("Una branda, una coperta asciutta. Ti siedi un minuto e il fiato torna regolare.");}},r.oil]});

// ---------- ATTO QUINTO: sotto l'acqua ----------
mk('ghi',{name:'Ghiacciaia',h:3.6,floor:Mt.stone,wall:Mt.stone,
  props(r){const im=M({color:0xb8d0d8,roughness:.1,metalness:.1,transparent:true,opacity:.7});for(const [x,z] of[[-1.2,-1.8],[1,-1.6],[1.4,1.2],[-1.3,1.6]])box(.9,1.2+R()*.6,.9,im,x,.7,z);},
  lights:[[0,0,2,0x8ab0c8]],
  enter(r,first){if(first)setTimeout(()=>RIS.ghi.wake(),3000);},
  hs:()=>[{x:1,z:-.7,r:1,t:"Nei blocchi di ghiaccio della valle, tagliati un secolo fa, ci sono volti. Occhi aperti, bocche aperte. Il freddo qui ti entra nelle ossa."}],
  extra:{update(r,dt){}}});
const UND={amb:{drip:1,deep:1},fog:.06};
ROOMS.poz={name:"Pozzo di Ottavio",amb:UND.amb,
  build(r){rect(-2,2,-2,2,12,Mt.stone,Mt.brick,Mt.stone);for(let y=.5;y<12;y+=.45)limb(V(-.3,y,-1.85),V(.3,y,-1.85),.02,Mt.iron);for(const x of[-.3,.3])limb(V(x,0,-1.85),V(x,12,-1.85),.03,Mt.iron);light(0x5a7a68,3,14,0,3,0);},
  shots:[{in:()=>true,p:[1.6,6,1.6],t:[0,0,-1]}],
  enter(r,first){if(first)G.say("Un pozzo di mattoni scende dritto nel buio. Una scala di ferro, viscida. Scendi a lungo, e l'unico suono è l'acqua che scorre sulle pareti.");},
  get hs(){return[D(0,1.4,'gal',0,13,0,{r:1,label:'Risali'}),D(0,-1.3,'vil',0,9,0,{r:.9,label:'Scendi',req:()=>S.items.scafandro,lock:"Sotto, il pozzo finisce nell'acqua. Senza qualcosa per respirare, non si va oltre.",open:"Indossi lo scafandro delle Terme e scendi nell'acqua. Il mondo diventa lento, verde, muto."})];}};
ROOMS.vil={name:'Villaggio dei Salmastri',fog:.11,fogC:0x10241e,amb:UND.amb,slow:()=>.6,
  build(r){flat(40,40,M({color:0x2a3a30,roughness:1}),0,0,0);r.cols.push([-12,-11,-12,12],[11,12,-12,12],[-12,12,-12,-11],[-12,12,11,12]);
    for(let i=0;i<40;i++){const x=-10+R()*20,z=-10+R()*20;if(Math.abs(x)<1.5)continue;cyl(.1,.14,3+R()*2,Mt.bark,x,1.8,z,true,6);}
    for(const [x,z] of[[-6,-4],[5,-6],[6,3]]){box(3,.2,3,Mt.bark,x,3.2,z,0);for(const sx of[-1,1])for(const sz of[-1,1])cyl(.12,.14,3.2,Mt.bark,x+sx*1.3,1.6,z+sz*1.3,true,6);}
    light(0x3a8a6a,3,16,0,4,0);light(0x3a8a6a,3,16,0,4,-8);},
  shots:[{in:()=>true,p:P=>[P.x+2,3,P.z+6],t:P=>[P.x,1,P.z-5]}],
  enter(r,first){if(first)G.say("Il villaggio dei Salmastri, sommerso dal mare antico dentro la roccia. Tra i pali, figure immobili in piedi, rivolte tutte verso lo stesso punto. Quando passi, girano la testa insieme.");},
  update(r,dt){},
  get hs(){return[D(0,10.5,'poz',0,-.6,PI,{r:1,label:'Risali'}),D(0,-10.5,'pal',0,4.6,0,{r:1.2,label:'Entra nella casa grande'})];}};
ROOMS.pal={name:'Casa grande delle palafitte',amb:UND.amb,fog:.06,fogC:0x10241e,
  build(r){rect(-5,5,-5.5,5.5,5,Mt.boards,Mt.wood,Mt.wood);for(let x=-4;x<=4;x+=2)box(.2,4.5,.1,M({color:0xd8d4c8,roughness:.8}),x,2.3,-5.4,0);
    box(3,3,.3,Mt.carving,0,1.6,-5.3,0);for(const [x,z] of[[-3,-2],[3,-3],[-3,2]]){const s=add(r,new THREE.Mesh(new THREE.CylinderGeometry(.25,.3,1.6,8),M({color:0xe8e4da,roughness:.6})));s.position.set(x,.8,z);}
    box(1.8,2.6,.2,Mt.stone,0,1.3,5.4,0);light(0x4a8a70,3,12,0,4,0);},
  shots:[{in:(x)=>x<0,p:[4.2,4,4.6],t:[-1.5,.8,-3]},{in:()=>true,p:[-4.2,4,4.6],t:[1.5,.8,-3]}],
  get hs(){return[D(0,5.0,'vil',0,-9.6,PI,{r:1,label:'Esci'}),{x:0,z:-4.3,r:1.2,fn:()=>G.read('stele2',()=>{if(S.flags.ettoreAlly&&!S.flags.ettoreNome){S.flags.ettoreNome=1;
      G.say("Ettore si avvicina alle incisioni. Non parla: con il dito bagnato scrive sulla parete il proprio nome, Ettore Fosca. Poi, sotto, quello del fratello. Ti guarda, e annuisce.");}})},
    {x:0,z:4.2,r:1,label:'Porta della Sposa',fn:()=>G.ask("Una porta di pietra, con la figura di una donna in abito da sposa scolpita a grandezza naturale. Oltre, si sente il respiro della Fonte.",[{l:'Apri',f:()=>G.go({to:'san',x:0,z:7.6,h:0})},{l:'Non ancora'}])}];}};
// cantine: il corpo è quello di Ettore; quando la casa ha raccontato abbastanza, Ettore si alza e aiuta
extend('can',{hs:()=>[{x:-1.5,z:1.5,r:1.4,on:()=>!S.flags.ettoreAlly,fn:()=>{if(!S.docs.includes('manoscritto'))return G.say("Un corpo a faccia in giù nell'acqua, in giacca da camera. Ventisette anni sott'acqua, e la pelle è intatta. Ha il viso del ritratto di Ettore.");
    S.flags.ettoreAlly=1;G.scare(1.4);sfx.splash();G.say("Il corpo si muove. Si alza lentamente, l'acqua che gli cola dalla giacca. È Ettore. Non ti attacca: ti guarda, poi alza un braccio e indica la galleria. Da qui in poi, ti segue a distanza.");}}],
  drop:h=>!h.door&&h.x===-1.5&&h.z===1.5});
ROOMS.can.enter=function(r,first){if(first)G.card('Atto quinto',"Sotto l'acqua");};
extend('gal',{meshes:false,drop:h=>h.door&&h.door.to==='san',hs:()=>[D(0,14.3,'poz',0,1,PI,{r:1.4,label:'Entra',req:()=>S.flags.drained,lock:"Una porta di pietra coperta di segni dei Salmastri, sommersa per metà. L'acqua la tiene chiusa.",open:"Ora che l'acqua è scesa, la porta di pietra cede a una spinta. Dietro, un pozzo di mattoni scende ancora più giù."})]});
// grotta: Ines, Leopoldo, la stele e i tre finali
const goodReady=()=>['reg1919','reg1766','reg1773','reg1781','reg1750','manoscritto'].every(d=>S.docs.includes(d))&&S.flags.nomeInes&&S.flags.ettoreNome&&S.flags.ettoreAlly;
extend('san',{meshes:false,drop:h=>(h.door&&h.door.to==='gal')||h.label==='La stele',hs:()=>[
  D(0,8.5,'pal',0,3.6,PI,{r:1,label:'Torna indietro'}),
  {x:0,z:5.6,r:1.6,on:()=>!S.flags.inesFree,fn:()=>{if(S.flags.nomeInes){S.flags.inesFree=1;sfx.piano();G.say("La Sposa ti sbarra la strada, a un palmo dal tuo viso. Dici il suo nome: «Ines». Si ferma. Per un momento sembra solo una ragazza stanca; poi si scioglie nell'acqua come sale.");}
    else{G.damage(1);G.scare(1.2);G.say("La Sposa ti sbarra la strada. Al suo tocco il gelo ti entra nelle ossa. Non c'è modo di superarla: non ascolta niente, tranne forse un nome.");}}},
  {x:0,z:2,r:1.6,on:()=>S.flags.inesFree&&S.flags.leoAwake&&!S.flags.leoFinal,fn:()=>{S.flags.leoFinal=1;G.scare(1.5);sfx.boom&&sfx.boom();
    if(S.flags.ettoreAlly)G.say("Leopoldo esce dall'acqua alle tue spalle e ti afferra per il bavero, verso la Fonte. Una mano bagnata lo ferma: Ettore. I due fratelli si guardano, ventisette anni dopo, nello stesso punto. Leopoldo ti lascia andare.");
    else{G.damage(1);G.say("Leopoldo esce dall'acqua alle tue spalle e ti trascina verso la Fonte. Riesci a liberarti all'ultimo, ferito. Lui resta lì, a guardarti, ad aspettare.");}}},
  {x:0,z:-6.4,r:1.4,label:'La stele',on:()=>S.flags.inesFree,fn:()=>{const ch=[];
    if(goodReady())ch.push({l:'Leggi i nomi',f:()=>G.say("Leggi i nomi, uno per uno: Tonino; gli invitati del Ballo; i comici; le salinaie; gli sterratori; Ines, per ultima tra loro. Poi Ettore scrive il suo con il dito sull'acqua, e accanto quello del fratello, e si lascia andare nella Fonte prendendo Leopoldo per mano.",()=>G.film('c3',()=>G.ending('nomi')))});
    ch.push({l:"Cancella l'ultima riga con la spada",f:()=>{if(S.items.poker)G.say("Appoggi la punta della spada sull'ultima riga e la incidi, lettera per lettera, finché la pietra non dice più niente. Sotto di te qualcosa di immenso si ritira nel buio, e l'acqua con lui.",()=>G.ending('alba'));
      else G.say("Graffi la pietra con le unghie, ma la scritta resta. Alle tue spalle l'acqua comincia a salire.",()=>G.ending('ospite'));}});
    ch.push({l:"Leggi l'ultima riga ad alta voce",f:()=>G.say("Leggi l'ultima riga. È un invito. La superficie della Fonte si apre come una porta, e una voce che è tutte le voci ti dice: benvenuto.",()=>G.ending('ospite'))});
    ch.push({l:'Non ancora'});
    G.ask(goodReady()?"La stele. Ora sai leggerla: in fondo c'è il modo di chiudere la Fonte, dire i nomi. Li hai tutti.":"La stele. Il manoscritto diceva come chiuderla: dire tutti i nomi. Te ne mancano.",ch);}}]});
ROOMS.san.enter=function(r,first){playS('ev_sing',.4,0,.8);if(first){G.card('Atto sesto','La grotta della Fonte');setTimeout(()=>RIS.san1.wake(),9000);setTimeout(()=>RIS.san2.wake(),14000);}};

// ---------- il parco: cancello verso le valli; la villa ha l'ala ovest ----------
extend('est',{meshes:false,hs:()=>[D(0,-40.2,'val',-1.5,13.4,0,{r:1.3,label:'Esci nelle valli',req:()=>S.flags.atto2end,lock:"Un cancello di ferro nel muro di cinta, chiuso da una catena. Oltre, le valli nella nebbia.",open:"La catena del cancello è stata strappata. Da qualcuno di molto forte."})],
  build:r=>{const B=(w,h,d,m,x,y,z,f)=>box(w,h,d,m,x,y,z,f);B(12,8.6,13.75,Mt.facade,-22,4.3,-21.125);B(12.3,.3,14,Mt.stone,-22,8.7,-21.125,1);
    for(const z of[-16,-19.5,-23,-26.5])for(const y of[2.5,6.4]){box(1.1,1.8,.1,Mt.black,-28.02,y,z,0);}
    box(12.2,4.8,8,M({color:0x2a3a32,roughness:.2,metalness:.3,transparent:true,opacity:.5}),-22,2.4,-32,1);
    for(let x=-1.4;x<=1.41;x+=.2)limb(V(x,0,-41.2),V(x,2.6,-41.2),.025,Mt.iron);}});

// ---------- per ogni fotogramma: Leopoldo ti cerca ----------
let leoNext=0,leoRoom='';
export function actsTick(t,cur,room,P){
  if(ROOMS.can.body)ROOMS.can.body.visible=!S.flags.ettoreAlly;
  if(!S.flags.leoAwake||!LEO.g)return;
  if(cur!==leoRoom){leoRoom=cur;leoNext=t+22+R()*14;}
  const out=['est','val','sln','vil','san','far','sof'].includes(cur);
  if(room.safe||out)return;
  if(LEO.room!==cur&&t>leoNext&&LEO.state!=='stun'){const ds=(room.H||[]).filter(h=>h.door);if(!ds.length)return;const d=ds[Math.floor(R()*ds.length)];
    LEO.room=cur;LEO.state='hunt';LEO.g.position.set(d.x,0,d.z);sfx.creak();leoNext=t+40;}}
