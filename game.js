{
'use strict';
const $=i=>document.getElementById(i),T=THREE,R=Math.random,PI=Math.PI,KEY='clairiere1';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=n=>(n>=1e12?(Math.floor(n/1e10)/100).toLocaleString('fr-FR')+'\u00a0Bn':n>=1e9?(Math.floor(n/1e7)/100).toLocaleString('fr-FR')+'\u00a0Md':n>=1e6?(Math.floor(n/1e4)/100).toLocaleString('fr-FR')+'\u00a0M':Math.floor(n).toLocaleString('fr-FR'))+'\u00a0$';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Réglages : c'est ici qu'on équilibre le jeu ---------- */
// Chaque région reprend la même boucle ; m multiplie ses prix et ses coûts.
const RG=[
 {n:'La forêt',to:'la forêt',d:'Bois, planches et meubles',m:1,sky:'#24452f',gr:'#6f9a45',cl:'#82a84c',rd:'#c99f67',ln:'#e6c791',raw:['log'],mid:'plank',fin:'chair',rare:'rare',node:'un arbre',nodes:'arbre',mill:'Scierie',shop:'Menuiserie',nur:'Pépinière',jack:'bûcheron',van:'Camionnettes',proj:'Réparer le train',big:'Arbre légendaire',done:'Le train repart !',c:['#c98b4e','#d8432e','#e2b777','#2d7f8c'],tool:['Vieille hache','Hache en acier','Tronçonneuse','Grosse tronçonneuse']},
 {n:'La carrière',to:'la carrière',d:'Pierre, briques et maisons en kit',m:6,sky:'#a8693a',gr:'#cf9f5c',cl:'#dcb273',rd:'#a87848',ln:'#e8c999',raw:['stone'],mid:'brick',fin:'house',rare:'gem',node:'un rocher',nodes:'rocher',mill:'Briqueterie',shop:'Atelier de maisons',nur:'Filon de pierre',jack:'carrier',van:'Camions',proj:'Rouvrir le tunnel',big:'Rocher à diamants',done:'Le tunnel est ouvert !',c:['#d9b48a','#3d6fb0','#b9573a','#ffc531'],tool:['Pioche','Pioche en acier','Marteau-piqueur','Foreuse']},
 {n:'La mine',to:'la mine',d:'Minerai, charbon, acier et machines',m:35,sky:'#332f45',gr:'#6a657d',cl:'#7b768f',rd:'#4b475a',ln:'#a9a3bd',raw:['ore','coal'],mid:'steel',fin:'machine',rare:'gold',node:'un filon',nodes:'filon',mill:'Fonderie',shop:'Atelier de machines',nur:'Galerie sans fond',jack:'mineur',van:'Trains de fret',proj:'Reconstruire le pont',big:'Pépite géante',done:'Le pont tient bon !',c:['#5b566d','#ff7a2f','#7d8fa8','#9a5fb0'],tool:['Pic de mineur','Pic renforcé','Perforatrice','Foreuse à diamant']},
 {n:'L’usine',to:'l’usine',d:'Ferraille, moteurs et voitures',m:200,sky:'#3c5560',gr:'#8a9b93',cl:'#a3b0a8',rd:'#4a5156',ln:'#f2f2ea',raw:['scrap'],mid:'engine',fin:'car',sup:'steel',rare:'classic',node:'une épave',nodes:'épave',mill:'Atelier de moteurs',shop:'Chaîne automobile',nur:'Casse automobile',jack:'ferrailleur',van:'Porte-voitures',proj:'Remettre le cargo à flot',big:'Voiture de collection',done:'Le cargo prend la mer !',c:['#d5dce0','#2d7f8c','#fff3d9','#d8432e'],tool:['Pied-de-biche','Masse','Disqueuse','Chalumeau']},
 {n:'L’aéroport',to:'l’aéroport',d:'Bauxite, aluminium et avions',m:1200,sky:'#b4553c',gr:'#d58a5b',cl:'#e09d6c',rd:'#4a4650',ln:'#ffffff',raw:['baux'],mid:'alu',fin:'plane',sup:'engine',rare:'meteor',node:'un bloc de bauxite',nodes:'bloc',mill:'Usine d’aluminium',shop:'Hangar à avions',nur:'Gisement de bauxite',jack:'foreur',van:'Avions-cargos',proj:'Construire l’avion géant',big:'Météorite',done:'L’avion géant décolle !',c:['#fff3d9','#3d6fb0','#d5dce0','#58c764'],tool:['Burin','Marteau','Perforatrice','Laser']},
 {n:'Le port pétrolier',to:'le port pétrolier',d:'Pétrole, plastique et yachts',m:7000,sky:'#1f6a80',gr:'#e3c98d',cl:'#efd9a4',rd:'#5a6468',ln:'#ffffff',raw:['oil'],mid:'plastic',fin:'yacht',sup:'alu',rare:'pearl',node:'des barils',nodes:'tas',mill:'Raffinerie',shop:'Chantier naval',nur:'Champ de pétrole',jack:'pompiste',van:'Camions-citernes',proj:'Construire la plateforme',big:'Perle géante',done:'La plateforme est en marche !',c:['#d5dce0','#ffc531','#fff3d9','#2d7f8c'],tool:['Clé rouillée','Grande clé','Pompe à main','Pompe turbo']},
 {n:'La jungle',to:'la jungle',d:'Plants, beuh et valises',m:40000,sky:'#153d2c',gr:'#4f8a3f',cl:'#67a04a',rd:'#7a5a36',ln:'#c9a86a',raw:['weed'],mid:'bud',fin:'stash',sup:'plank',rare:'orchid',node:'un plant',nodes:'plant',mill:'Séchoir',shop:'Planque',nur:'Serre cachée',jack:'cultivateur',van:'Pick-up',proj:'Réparer l’hélicoptère',big:'Orchidée d’or',done:'L’hélicoptère redémarre !',c:['#a87848','#3f7a3a','#6d5a3a','#58a764'],tool:['Vieille machette','Machette affûtée','Taille-haie','Débroussailleuse']},
 {n:'Le labo clandestin',to:'le labo clandestin',d:'Feuilles, cocaïne et mallettes',m:230000,sky:'#2a2438',gr:'#8a7a5a',cl:'#9c8b68',rd:'#4f4436',ln:'#d0c090',raw:['coca'],mid:'coke',fin:'brief',sup:'steel',rare:'idol',node:'un arbuste',nodes:'arbuste',mill:'Labo secret',shop:'Atelier de mallettes',nur:'Plantation cachée',jack:'complice',van:'Camions discrets',proj:'Construire le sous-marin',big:'Idole en or',done:'Le sous-marin plonge !',c:['#b8c0c4','#4a5a48','#6d6a62','#33363d'],tool:['Sécateur','Grande cisaille','Taille-haie turbo','Moissonneuse à dos']},
 {n:'La ville des casinos',to:'la ville des casinos',d:'Machines à sous, jetons et coffres-forts',m:1.3e6,sky:'#2a1038',gr:'#8a4a78',cl:'#a05a8c',rd:'#33203f',ln:'#ffe45c',raw:['slot'],mid:'token',fin:'safe',sup:'steel',rare:'dice',node:'une vieille machine à sous',nodes:'machine',mill:'Fabrique de jetons',shop:'Atelier de coffres',nur:'Salle des machines',jack:'croupier',van:'Limousines',proj:'Bâtir la tour du casino',big:'Dé en or',done:'La tour du casino s’illumine !',c:['#e0267a','#ffe45c','#33203f','#7c5cff'],tool:['Marteau doré','Masse dorée','Perceuse à coffre','Chalumeau géant']},
 {n:'L’île privée',to:'l’île privée',d:'Palmiers, bois précieux et villas',m:7.5e6,sky:'#2a9ab8',gr:'#ecd79c',cl:'#f5e4b4',rd:'#d0b070',ln:'#ffffff',raw:['palm'],mid:'teak',fin:'villa',sup:'brick',rare:'crown',node:'un palmier',nodes:'palmier',mill:'Scierie de luxe',shop:'Atelier de villas',nur:'Palmeraie',jack:'majordome',van:'Jeeps de luxe',proj:'Bâtir le palais de l’empire',big:'Couronne géante',done:'Le palais est à toi, l’empire est complet !',c:['#fff3d9','#2d9fb8','#fff3d9','#e0267a'],tool:['Hache en or','Hache en diamant','Tronçonneuse en or','Tronçonneuse impériale']}];
// Durée de chaque région : plus le nombre est grand, plus elle est longue
const LONG=[1,3.8,7.8,11.8,15.5,21,27,33,40,48];
const BIZ=[['Friterie','Magasin de meubles'],['Restaurant','Agence immobilière'],['Bijouterie','Salle de sport'],['Concession auto','Circuit de course'],['Grand hôtel','Centre commercial'],['Club nautique','Parc aquatique'],['Coffee shop','Marché flottant'],['Pharmacie de façade','Boîte de nuit'],['Casino','Salle de spectacle'],['Bar de plage','Palace cinq étoiles']],BMAX=50;
const ITEMS={log:{n:'Bûches',p:2},plank:{n:'Planches',p:5},chair:{n:'Meubles',p:28},rare:{n:'Bois légendaire',p:60},
 stone:{n:'Pierre',p:12},brick:{n:'Briques',p:30},house:{n:'Maisons',p:170},gem:{n:'Diamants',p:360},
 ore:{n:'Minerai',p:75},coal:{n:'Charbon',p:55},steel:{n:'Acier',p:180},machine:{n:'Machines',p:1000},gold:{n:'Or',p:2100},
 scrap:{n:'Ferraille',p:400},engine:{n:'Moteurs',p:1000},car:{n:'Voitures',p:5800},classic:{n:'Collection',p:12000},
 baux:{n:'Bauxite',p:2400},alu:{n:'Aluminium',p:6000},plane:{n:'Avions',p:35000},meteor:{n:'Météorite',p:72000},
 oil:{n:'Pétrole',p:14000},plastic:{n:'Plastique',p:35000},yacht:{n:'Yachts',p:205000},pearl:{n:'Perles',p:420000},
 weed:{n:'Plants',p:80000},bud:{n:'Beuh',p:200000},stash:{n:'Valises',p:1200000},orchid:{n:'Orchidées d’or',p:2400000},
 coca:{n:'Feuilles de coca',p:460000},coke:{n:'Cocaïne',p:1.15e6},brief:{n:'Mallettes',p:6.6e6},idol:{n:'Idoles en or',p:1.38e7},
 slot:{n:'Pièces de machine',p:2.6e6},token:{n:'Jetons',p:6.5e6},safe:{n:'Coffres-forts',p:3.74e7},dice:{n:'Dés en or',p:7.8e7},
 palm:{n:'Bois de palmier',p:1.5e7},teak:{n:'Bois précieux',p:3.75e7},villa:{n:'Villas',p:2.16e8},crown:{n:'Couronnes',p:4.5e8}};
const UP={bag:{n:'Sac',l:['6 objets','10 objets','16 objets','24 objets','36 objets','50 objets','70 objets','100 objets','150 objets','200 objets','300 objets'],c:[0,30,140,600,2000,15000,90000,600000,2e7,6e8,4e10],v:[6,10,16,24,36,50,70,100,150,200,300]},
 boots:{n:'Bottes',l:['Vieilles bottes','Bottes de marche','Bottes de course','Bottes à ressorts','Quad','Buggy en or'],c:[0,50,300,1200,20000,8e6],v:[4.8,5.7,6.6,7.8,9,10.5]},
 team:{n:'Équipe',l:['Vitesse normale','Petit café','Bonne paie','Double salaire','Primes en or','Bras droit','Équipe d’élite'],c:[0,3000,40000,500000,3e7,2e9,9e10],v:[1,1.35,1.8,2.4,3.2,4,5]},
 dog:{n:'Chien',l:['Pas encore adopté','Chiot qui ramasse','Chien rapide','Super chien','Chien en or'],c:[0,800,30000,2500000,3e9],v:[0,5,7,10,14]}};
// Collection : trouvailles rares en coupant, de la plus courante à la plus rare. Une série complète = +10 % de gains
const COL=[['Gland doré','Plume de hibou','Fer à cheval','Lanterne ancienne','Montre à gousset','Couronne de mousse'],['Ammonite','Pointe de flèche','Os de dinosaure','Vase romain','Masque de pierre','Œuf fossile'],['Casque de mineur','Vieux wagonnet','Géode violette','Clé rouillée','Carte au trésor','Cœur de cristal'],['Plaque vintage','Volant en bois','Autoradio','Bouchon chromé','Trophée de course','Clé en or'],['Boussole','Casquette de pilote','Hélice miniature','Boîte noire','Carnet de vol','Aile d’argent'],['Coquillage géant','Ancre','Bouteille à la mer','Longue-vue','Carte marine','Trident'],['Plume de perroquet','Machette rouillée','Hamac','Totem en bois','Émeraude','Jaguar en jade'],['Fiole vide','Masque à gaz','Talkie-walkie','Fausse moustache','Carnet codé','Montre en or'],['Carte à jouer','Lunettes de star','Roulette miniature','Néon ancien','Diamant rose','Jackpot en or'],['Noix de coco peinte','Tiki','Masque de plongée','Planche de surf','Perle noire','Clé de l’empire']],RAR=[30,25,20,13,8,4];
const FIT=[['Bûcheron','#d8432e','#4a2817',0],['Marin','#3d6fb0','#fff3d9',4],['Mineur','#6a657d','#ffc531',8],['Mécano','#2d7f8c','#d8432e',13],['Pilote','#8b5a34','#33415c',19],['Parrain','#1f2430','#f7fbff',26],['Légende dorée','#ffc531','#ffe45c',33]];
const TK=r=>r?'t'+r:'axe',DMG=[1,2,1.6,4,5,10,20],SPD=[.45,.42,.16,.14,.12,.1,.08],
// Engins des mondes déjà dépassés (niveaux 4 à 6) : nombre d'arbres coupés d'un coup et portée. Il faut avoir ouvert 1, 2 puis 3 mondes de plus.
MANY=[1,1,1,1,3,8,20],REACH=[0,0,0,0,2.8,4.2,5.8];
const LAST0=RG.length-1;
RG.forEach((g,r)=>UP[TK(r)]={n:'Outil',l:[...g.tool,...r<LAST0?['Engin motorisé','Engin géant','Engin ultime'].slice(0,LAST0-r):[]],c:[0,60,450,2200,6000,20000,60000].slice(0,4+Math.max(0,Math.min(3,LAST0-r))).map(c=>c*g.m)});
const padsOf=r=>{const g=RG[r],f=r%2?-1:1,s=r?'_'+r:'',m=g.m;return[
 {id:'mill',n:g.mill,c:40,x:-9,z:2,r:3.3},{id:'port1',n:'Porteur',c:90,x:-4.5,z:-1,r:1.3,q:'mill',w:'porter'},
 {id:'nursery',n:g.nur,c:150,x:-10,z:-8,r:4.3,q:'mill'},{id:'jack1',n:g.jack[0].toUpperCase()+g.jack.slice(1),c:200,x:-4,z:-5,r:1.3,q:'nursery',w:'jack'},
 {id:'seller',n:'Vendeur',c:260,x:4.8,z:6.5,r:1.3,q:'port1'},{id:'shop',n:g.shop,c:500,x:9,z:1,r:3.3,q:'port1'},
 {id:'van',n:g.van,c:900,x:9,z:8,r:1.3,q:'shop'},{id:'jack2',n:'2e '+g.jack,c:1000,x:-1,z:-7,r:1.3,q:'jack1',w:'jack'},
 {id:'port2',n:'2e porteur',c:1200,x:3.5,z:-3,r:1.3,q:'shop',w:'porter'},{id:'mill2',n:'Agrandir : '+g.mill,c:1600,x:-13.6,z:1.5,r:1.3,q:'van'},{id:'jack3',n:'3e '+g.jack,c:1800,x:4.5,z:-8.5,r:1.3,q:'jack2',w:'jack'},
 {id:'shop2',n:'Agrandir : '+g.shop,c:2200,x:13.4,z:.5,r:1.3,q:'mill2'},{id:'port3',n:'3e porteur',c:2500,x:7.6,z:-6.5,r:1.3,q:'port2',w:'porter'},{id:'van2',n:'Deux fois plus d’acheteurs',c:3000,x:12.6,z:5,r:1.3,q:'shop2'},
 {id:'bizA',n:BIZ[r][0],c:1500,x:18,z:9.8,r:3,q:'seller',biz:0},{id:'bizB',n:BIZ[r][1],c:4000,x:-18,z:9.8,r:3,q:'van',biz:1},
 {id:'train',n:g.proj,c:r?8000:5000,x:0,z:-21,r:2.6,q:'van'}]
 .map(p=>({...p,k:p.id,id:p.id+s,q:p.q&&p.q+s,x:p.x*f,c:Math.round(p.c*m*LONG[r])}))};
const LAST=RG.length-1;

/* ---------- État ---------- */
const zero=(l,v)=>Object.fromEntries(l.map(k=>[k,typeof v==='function'?v():v]));
const fresh=()=>({v:2,at:0,r:0,money:0,up:zero(Object.keys(UP),0),built:{},paid:{},cut:[],chest:[],carry:[],x:0,z:5,cash:RG.map(()=>0),tro:[],due:null,split:{},test:false,tps:0,mi:null,pot:0,day:'',streak:0,col:{},pity:0,mus:true,fit:0,vip:0,biz:{},con:null,conN:0,stock:zero(Object.keys(ITEMS),0),st:zero(RG.flatMap((g,r)=>r?['mill_'+r,'shop_'+r]:['mill','shop']),()=>[0,0,0]),sold:0,felled:0,time:0,stars:0,mute:false});
let S=fresh();
const B=id=>!!S.built[id],BK=(k,r=CR)=>B(r?k+'_'+r:k),openR=r=>!r||BK('train',r-1);
// Un seul monde : les régions se suivent du sud au nord, tous les LEN mètres.
// Les coordonnées sont relatives à la région du joueur ; CR est la région en cours de traitement, OZ son décalage.
const LEN=52,ROAD=7.6;let CR=0,OZ=0,ground=[],fly=[],cust=[],vans=[],workers=[],custT=1,vanT=4;
let Z,PADS=[],ST={},trees=[],CHESTS=[],legend,NUR=0,N=0,TR=[],bld={},train,chests=[];
const P=k=>PADS.find(p=>p.k===k),inRoad=t=>(Math.abs(t.x-ROAD)<2.4&&t.z<-18.5)||(t.x>-1&&t.x<ROAD+2&&Math.abs(t.z+21)<2.3),BEST=()=>[RG[CR].rare,RG[CR].fin,RG[CR].mid,...RG[CR].raw];

/* ---------- Son ---------- */
let ac;const beep=(f,d=.07,ty='square',v=.04,to)=>{if(S.mute||CR!==S.r||!ac||ac.state!=='running')return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)};
const wake=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}};
// Petite musique douce, générée note par note
const TUNE=[0,4,7,9,7,4,2,-1,0,7,12,9,7,-1,4,2,0,4,9,12,9,7,4,-1,2,4,7,4,2,0,-5,-1],BASS=[0,-3,-7,-5];let mStep=0,mNext=0;
const music=()=>{if(!ac||ac.state!=='running'||!S.mus||S.mute||document.hidden){mNext=0;return}const t0=ac.currentTime;if(!mNext||mNext<t0)mNext=t0+.05;const root=261.6*2**([0,-2,-5,3,0,2,-4,-7,5,1][S.r]/12),n=(f,t,d,v,y)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=y;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)};
 while(mNext<t0+.6){const k=TUNE[mStep%32];if(k!==-1)n(root*2**(k/12),mNext,.55,.022,'triangle');if(mStep%8===0)n(root/2*2**(BASS[(mStep/8)%4]/12),mNext,1.6,.03,'sine');mStep++;mNext+=frenzy>0?.17:.29}};
setInterval(music,250);
addEventListener('pointerup',wake);addEventListener('keydown',wake);

/* ---------- Scène ---------- */
let ren;
try{ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){$('bootp').textContent='Ton navigateur ne peut pas afficher la 3D (WebGL).';throw e}
let prMax=2,pr=2,slowN=0,slowT=0;ren.shadowMap.enabled=true;
const sc=new T.Scene();sc.background=new T.Color('#24452f');sc.fog=new T.Fog('#24452f',34,58);
const cam=new T.PerspectiveCamera(42,1,1,80);
const hemi=new T.HemisphereLight('#fff2d0','#4c6b3a',.6);sc.add(hemi);
const sun=new T.DirectionalLight('#ffe0a8',.62);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-17,right:17,top:20,bottom:-18,near:1,far:60});sun.shadow.bias=-.002;sc.add(sun,sun.target);
const mats={},M=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c}));
const mesh=(g,c,x=0,y=0,z=0,p=sc)=>{const m=new T.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
const GC={},geo=(k,f)=>GC[k]||(GC[k]=f()),box=(w,h,d,c,x,y,z,p)=>mesh(geo('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z,p),cyl=(a,b,h,n,c,x,y,z,p)=>mesh(geo('c'+[a,b,h,n],()=>new T.CylinderGeometry(a,b,h,n)),c,x,y,z,p);
const plane=(w,d,c,x,y,z,p)=>{const m=mesh(new T.PlaneGeometry(w,d),c,x,y,z,p);m.rotation.x=-PI/2;m.castShadow=false;return m};
const disc=(x,z,r,c,y=.025,p)=>{const m=mesh(new T.CircleGeometry(r,28),c,x,y,z,p);m.rotation.x=-PI/2;m.castShadow=false;return m};
const hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5;return s-Math.floor(s)};
const inst=(g,c,n,p=sc)=>{const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:c}),n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;p.add(m);return m};
const at=(g,x,y,z,rx=0,rz=0,sy=1)=>{g.scale(1,sy,1);g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);return g};
const rock=r=>new T.DodecahedronGeometry(r,0),spike=(r,h)=>new T.ConeGeometry(r,h,5),bx=(a,b,c)=>new T.BoxGeometry(a,b,c);
const GEO=[()=>[at(new T.CylinderGeometry(.17,.25,1.1,6),0,.55,0),at(new T.ConeGeometry(1.08,1.7,7),0,1.7,0),at(new T.ConeGeometry(.78,1.5,7),0,2.7,0)],
 ()=>[at(rock(1),0,.65,0,0,0,.95),at(rock(.62),.35,1.5,.1),at(rock(.42),-.75,.35,.6)],
 ()=>[at(rock(.98),0,.55,0,0,0,.8),at(spike(.34,1.6),.1,1.5,0,.15,-.2),at(spike(.26,1.2),-.5,1.15,.35,.35,.55)],
 ()=>[at(bx(1.5,.34,1.12),0,.2,0),at(bx(1.8,.46,1),0,.58,0,0,.05),at(bx(.95,.42,.88),-.12,1.0,0,0,.05)],
 ()=>[at(rock(.95),0,.6,0,0,0,.9),at(rock(.55),.45,1.35,.15),at(spike(.24,.95),-.42,1.35,.2,0,.35)],
 ()=>[at(new T.CylinderGeometry(.42,.42,1.05,10),-.5,.52,.1),at(new T.CylinderGeometry(.42,.42,1.05,10),.45,.52,.3),at(new T.CylinderGeometry(.42,.42,1.05,10),.05,1.02,-.45)],
 ()=>[at(new T.CylinderGeometry(.07,.12,1.7,6),0,.85,0),fan(8,1.15,.35,1.2),fan(7,.95,1.05,.85)],
 ()=>[at(new T.CylinderGeometry(.1,.16,.8,6),0,.4,0),at(rock(.82),0,.95,0,0,0,.85),at(rock(.55),.35,1.6,.15)],
 ()=>[at(bx(1.15,1.7,.85),0,.85,0),merge([at(bx(.85,.5,.1),0,1.15,.45),at(bx(1.3,.24,1),0,1.8,0)]),merge([at(bx(.08,.7,.08),.68,1.1,0),at(new T.SphereGeometry(.15,8,6),.68,1.5,0),at(bx(.6,.14,.2),0,.55,.48)])],
 ()=>[at(new T.CylinderGeometry(.13,.24,2.5,6),0,1.25,0),fan(8,1.35,2.4,1.75),fan(6,1,2.45,1.15)]];
// Couronne de feuilles pointues : n feuilles de longueur h, partant de la hauteur y
const fan=(n,h,y,tilt)=>merge([...Array(n).keys()].map(i=>new T.ConeGeometry(.2,h,4).translate(0,h/2,0).scale(1,1,.45).rotateZ(-tilt).rotateY(i/n*PI*2).translate(0,y,0)));
const TINT=[(k)=>['#6d4125',['#2f7a45','#3b8a49','#286b44','#e08a2c','#4a9448','#2f7a45','#cf5f2b'][Math.floor(k*7)%7]],
 k=>{const c=['#a9a095','#8f8a86','#b8a58a','#9a8f84'][Math.floor(k*4)%4];return[c,c]},(k,t)=>['#8a869c',t==='coal'?'#17151c':'#ff8a3c'],
 k=>['#2f2d2e',['#a34a35','#4f7486','#b08a3c','#6e7f5c','#8d8d88'][Math.floor(k*5)%5]],k=>[['#a8442c','#b9522f','#983a2a'][Math.floor(k*3)%3],'#e3d3cb'],
 k=>[['#33363d','#c4553a','#2d7f8c','#e0a52c'][Math.floor(k*4)%4],['#c4553a','#33363d','#e0a52c','#2d7f8c'][Math.floor(k*7)%4]],k=>['#6a7a3a',['#4fae4a','#3f9a45','#6cc04f','#58b04a','#8a6ab8'][Math.floor(k*5)%5]],
 k=>['#6b5a3a',['#3f8a4a','#5aa04a','#2f7a50'][Math.floor(k*3)%3]],
 k=>[['#c4263f','#4a3fa8','#1f8a78'][Math.floor(k*3)%3],['#ffe45c','#8fe9ff'][Math.floor(k*8)%2]],k=>['#a87848',['#3f9a55','#58b060','#2f8a5a'][Math.floor(k*3)%3]]];
const o3=new T.Object3D(),col=new T.Color();
const setTree=t=>{const f=t.fall||0,v=t.alive?t.s*(t.g===undefined?1:t.g):f>0?t.s*(CR?f:1):0;o3.position.set(t.x,0,t.z);o3.rotation.set(0,t.k*6,0);if(f>0&&!CR)o3.rotation.set(-(1-f)*1.5,0,0);else if(t.sh>0)o3.rotation.z=Math.sin(t.sh*40)*.09*t.sh*4;o3.scale.setScalar(Math.max(v,.0001));o3.updateMatrix();TR.forEach(m=>{m.setMatrixAt(t.i,o3.matrix);m.instanceMatrix.needsUpdate=true})};
// Construit le décor d'une région (une seule fois)
const makeZone=r=>{
 const g=RG[r],f=r%2?-1:1,G=new T.Group(),z={G,r,f,PADS:padsOf(r),trees:[],bld:{}};sc.add(G);
 plane(160,LEN,g.gr,0,0,-9,G);if(!r)plane(160,60,g.gr,0,0,47,G);if(r===LAST)plane(160,60,g.gr,0,0,-65,G);
 if(r<LAST){z.road=new T.Group();G.add(z.road);const c=RG[r+1].rd;plane(3.4,16.6,c,ROAD,.03,-27,z.road);plane(ROAD+.2,2.6,c,ROAD/2-.1,.028,-20.9,z.road);for(let i=0;i<4;i++)plane(.16,1.6,RG[r+1].ln,ROAD,.04,-22.5-i*3.6,z.road)}plane(160,4.6,g.rd,0,.02,14.6,G);for(let i=-11;i<12;i++)plane(1.6,.16,g.ln,i*4,.03,14.6,G);disc(0,4,7.5,g.cl,.012,G);
 z.CHESTS=[{x:-19*f,z:-4,v:150*g.m},{x:13*f,z:-20,v:400*g.m},{x:20*f,z:3,v:250*g.m}];const LG={x:16*f,z:-12},T0=z.trees,item=k=>g.raw[Math.floor(k*97)%g.raw.length];
 for(let j=0;j<21;j++)for(let i=0;i<26;i++){
  const h=hash(i+r*31,j),x=-26+i*2.1+(j%2)*1.05+(h-.5)*.7,zz=-33+j*2.1+(hash(j,i+50+r*31)-.5)*.7,t={i:T0.length,x,z:zz,s:.85+h*.4,k:h,it:item(h)},c=Math.hypot(x,zz-4);
  t.no=((x/8.2)**2+((zz-4)/6.4)**2<1)||(zz>7.5&&Math.abs(x)<12)||(Math.abs(x)<(r?5.6:3.6)&&Math.abs(zz+25)<(r?2.6:1.9))||z.CHESTS.some(c=>dist(c,t)<1.1)||dist(LG,t)<2.6;
  t.max=c<13?3:c<21?6:10;T0.push(t)}
 z.legend={i:T0.length,...LG,s:2.7,k:.5,max:90,big:1,it:g.rare};T0.push(z.legend);z.NUR=T0.length;
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)T0.push({i:T0.length,x:(-13+i*2)*f,z:-10+j*2,s:r?.75:.9,k:(i+j)%3/3,max:3,nur:1,it:g.raw[(i+j)%g.raw.length]});
 z.N=T0.length;const D=[];for(let k=0;k<330;k++){const a=k%4,u=R();if(a===2&&r<LAST||a===3&&r)continue;D.push(a===0?[-31-R()*14,-34+u*46]:a===1?[31+R()*14,-34+u*46]:a===2?[-44+u*88,-37-R()*9]:[-44+u*88,19.5+R()*9])}
 z.TR=GEO[r]().map(q=>inst(q,'#ffffff',z.N+D.length,G));
 const tint=(i,k,it,big)=>{const c=TINT[r](k,it);col.set(big&&!r?c[0]:c[0]);z.TR[0].setColorAt(i,col);col.set(big?['#ffc531','#8fe9ff','#ffc531','#e0267a','#7c5cff','#fff3f8','#ffe45c','#ffc531','#fff3d9','#ff8a2f'][r]:c[1]);z.TR[1].setColorAt(i,col);if(r!==2)col.offsetHSL(0,0,.05);z.TR[2].setColorAt(i,col)};
 T0.forEach(t=>tint(t.i,t.k,t.it,t.big));
 D.forEach((d,k)=>{const i=z.N+k;o3.position.set(d[0],0,d[1]);o3.rotation.set(0,R()*6,0);o3.scale.setScalar((.9+R()*.6)*(r===1||r===4?1.5:1));o3.updateMatrix();z.TR.forEach(m=>m.setMatrixAt(i,o3.matrix));tint(i,R(),item(R()))});
 {const fl=inst(new T.ConeGeometry(.13,.3,5),'#ffffff',190,G),P=[['#a9cf5e','#c4e07a','#fff3d9','#ffc531'],['#b98a4c','#8f8a5a','#e8c999'],['#8a86a0','#4f4b60','#ff8a3c'],['#6f8a72','#b7c4a8','#ffc531'],['#a85c3c','#f0c49a','#8f8a5a'],['#7fae6a','#fff3d9','#58c7a0'],['#8fd05a','#ff6fa0','#ffc531','#2f6a3a'],['#6f8a4a','#c9b88a','#4f6a3a'],['#ffe45c','#ff6fc4','#8fe9ff'],['#fff3d9','#ff9a8a','#7fcfd8','#c9a86a']][r];fl.castShadow=false;for(let i=0;i<190;i++){const h=R();o3.position.set(-27+R()*54,.1,-32+R()*44);o3.rotation.set(0,R()*6,0);o3.scale.setScalar(.6+h);o3.updateMatrix();fl.setMatrixAt(i,o3.matrix);fl.setColorAt(i,col.set(P[Math.floor(R()*P.length)]))}}
 const cg=new T.Group();cg.position.set(0,0,9.6);box(4.4,.9,.9,'#8b5a34',0,.45,0,cg);box(4.7,.14,1.15,'#eebd74',0,.95,0,cg);[-2.2,2.2].forEach(x=>box(.14,2.7,.14,'#6d4125',x,1.35,-.5,cg));for(let i=0;i<6;i++){const m=box(.79,.1,1.5,i%2?'#fff3d9':['#d8432e','#3d6fb0','#ff7a2f','#2d7f8c','#58a764','#e0a52c','#58a764','#6d5a8a','#e0267a','#2d9fb8'][r],-1.97+i*.79,2.7,-.3,cg);m.rotation.x=.25}G.add(cg);
 const pd=k=>z.PADS.find(p=>p.k===k),b=z.bld;
 b.mill=hut(pd('mill'),g.c[0],g.c[1],G);if(r){cyl(.3,.4,2,8,'#5a5560',.9,2.7,-.5,b.mill);b.blade=box(.7,.35,.6,g.c[1],0,1,0,b.mill)}else{b.blade=cyl(.55,.55,.06,14,'#d5dce0',0,.95,0,b.mill);b.blade.rotation.x=PI/2}
 b.shop=hut(pd('shop'),g.c[2],g.c[3],G);const sh=mesh(PROD[g.fin](),ICOL[g.fin],0,.85,0,b.shop);sh.scale.setScalar(1.5);
 b.nursery=new T.Group();G.add(b.nursery);for(let j=0;j<3;j++)box(7.8,.1,1,['#7a4c2b','#a87848','#47435a','#59605f','#a85c3c','#4b4640','#6a4a2b','#5a4a34','#5a2a55','#c9a86a'][r],-10*f,.05,-10+j*2,b.nursery);
 for(const p of z.PADS)if(p.biz!==undefined){const q=new T.Group(),c=[['#d8432e','#2d7f8c'],['#e08a2c','#3d6fb0'],['#9a5fb0','#58a764'],['#d8432e','#33415c'],['#ffc531','#e0267a'],['#2d7f8c','#58a764'],['#58a764','#e08a2c'],['#58c7a0','#7c5cff'],['#d8432e','#ffc531'],['#2d9fb8','#e0267a']][r][p.biz];q.position.set(p.x,0,p.z-.6);
  q.fl=[0,1,2,3].map(i=>{const h=new T.Group();box(3.8-i*.25,1.5,2.6-i*.2,i%2?'#fff3d9':'#f3dcb4',0,.8+i*1.5,-.3,h);for(const x of[-1.1,0,1.1])box(.62,.7,.08,i?'#7fc4dc':'#4a90a8',x,.85+i*1.5,1.02-i*.1,h);box(4-i*.25,.14,2.8-i*.2,c,0,1.6+i*1.5,-.3,h);q.add(h);return h});box(3.8,.1,.9,c,0,1.45,1.4,q).rotation.x=.3;q.sign=box(2.2,.6,.16,c,0,2,.95,q);mesh(PROD[g.fin](),'#ffc531',0,2.1,1.1,q);G.add(q);b[p.k]=q}
 b.seller=person('#2d7f8c','#ffc531',false,G).g;b.seller.position.set(1.4,0,8.7);
 z.train=project(r);z.train.position.set(0,0,-25);G.add(z.train);
 z.chests=z.CHESTS.map(c=>{const q=new T.Group();box(1,.55,.7,'#8b4a24',0,.3,0,q);box(1.06,.24,.76,'#ffc531',0,.68,0,q);q.position.set(c.x,0,c.z);G.add(q);return q});
 z.PADS.forEach(p=>{p.m=disc(p.x,p.z,1.15,'#fff3d9',.04,G);p.f=disc(p.x,p.z,1.15,'#ffc531',.05,G)});
 const sx=r?'_'+r:'';z.ST={['mill'+sx]:{k:'mill',inp:g.raw,need:g.raw.map(()=>1),out:g.mid,give:2,t:.8,i:{x:-9*f,z:4.4},o:{x:-6.1*f,z:2.2},c:0,p2:[1.3*f,0]},['shop'+sx]:{k:'shop',inp:g.sup?[g.mid,g.sup]:[g.mid],need:[3,1],sup:g.sup,out:g.fin,give:1,t:1.5,i:{x:6*f,z:1},o:{x:9*f,z:3.6},c:0,p2:[0,-1.4]}};
 for(const k in z.ST){const s=z.ST[k];s.zi=zone(s.i.x,s.i.z,G);s.zo=zone(s.o.x,s.o.z,G)}
 zone(CNT.x,CNT.z,G);zone(CASH.x,CASH.z,G);z.ground=[];z.fly=[];z.cust=[];z.vans=[];z.workers=[];z.custT=1;z.vanT=4;return z};

/* objets portés / posés */
const merge=l=>{const p=l.map(a=>{const g=a.isBufferGeometry?a:at(bx(a[0],a[1],a[2]),a[3],a[4],a[5]);return g.index?g.toNonIndexed():g}),g=new T.BufferGeometry(),n=p.reduce((s,q)=>s+q.attributes.position.array.length,0);for(const k of['position','normal']){const f=new Float32Array(n);let o=0;for(const q of p){f.set(q.attributes[k].array,o);o+=q.attributes[k].array.length}g.setAttribute(k,new T.BufferAttribute(f,3))}return g};
const lg=()=>{const g=new T.CylinderGeometry(.15,.15,.85,7);g.rotateZ(PI/2);return g},ch=(r,h,n)=>{const g=new T.CylinderGeometry(r,r,h,n);g.rotateZ(PI/2);return g};
const PROD={log:lg,plank:()=>bx(.95,.1,.3),chair:()=>merge([[.46,.09,.46,0,.02,0],[.46,.42,.08,0,.24,-.19]]),rare:lg,
 stone:()=>at(rock(.27),0,.05,0),brick:()=>bx(.62,.2,.32),house:()=>merge([[.5,.32,.42,0,.05,0],at(new T.ConeGeometry(.44,.3,4).rotateY(PI/4),0,.36,0)]),gem:()=>new T.OctahedronGeometry(.27),
 ore:()=>at(rock(.27),0,.05,0),coal:()=>at(rock(.27),0,.05,0),steel:()=>merge([[.9,.06,.32,0,.1,0],[.9,.16,.08,0,0,0],[.9,.06,.32,0,-.1,0]]),machine:()=>merge([[.55,.26,.45,0,0,0],at(new T.CylinderGeometry(.13,.13,.24,8),.12,.24,0),[.16,.16,.16,-.16,.2,0]]),gold:()=>bx(.6,.22,.32),
 scrap:()=>merge([at(bx(.6,.08,.4),0,0,0,.3),at(bx(.14,.34,.3),.1,.03,0,0,.6)]),engine:()=>merge([[.5,.24,.34,0,0,0],[.14,.16,.3,-.14,.18,0],[.14,.16,.3,.12,.18,0]]),car:()=>merge([[.85,.2,.44,0,0,0],[.45,.18,.38,-.04,.19,0]]),classic:()=>merge([[.85,.18,.44,0,0,0],[.3,.16,.36,-.18,.16,0]]),
 baux:()=>at(rock(.27),0,.05,0),alu:()=>bx(.8,.14,.32),plane:()=>merge([ch(.12,.95,8),[.24,.04,1.05,.03,.02,0],[.14,.26,.05,-.4,.18,0],[.12,.04,.42,-.4,.1,0]]),meteor:()=>new T.IcosahedronGeometry(.27,0),
 oil:()=>new T.CylinderGeometry(.2,.2,.42,9),plastic:()=>bx(.5,.24,.36),yacht:()=>merge([[.8,.18,.34,0,0,0],[.4,.16,.26,-.08,.17,0],[.2,.1,.2,-.1,.3,0]]),pearl:()=>new T.SphereGeometry(.23,10,8),
 weed:()=>merge([fan(5,.5,-.1,1.1),at(new T.CylinderGeometry(.03,.04,.4,5),0,.05,0)]),bud:()=>merge([at(rock(.2),0,.02,0),[.3,.08,.3,0,-.12,0]]),stash:()=>merge([[.7,.4,.26,0,0,0],[.24,.05,.06,0,.24,0]]),orchid:()=>fan(6,.4,-.05,1),
 coca:()=>merge([at(rock(.2),-.1,0,0),at(rock(.17),.14,.02,.05)]),coke:()=>bx(.52,.18,.34),brief:()=>merge([[.66,.42,.2,0,0,0],[.2,.05,.06,0,.25,0],[.1,.1,.22,.2,.06,0]]),idol:()=>merge([[.26,.3,.22,0,0,0],[.34,.16,.26,0,.2,0]]),
 slot:()=>merge([[.34,.3,.3,0,0,0],[.12,.12,.34,0,.05,.04]]),token:()=>new T.CylinderGeometry(.26,.26,.12,14),safe:()=>merge([[.46,.46,.4,0,0,0],at(new T.CylinderGeometry(.1,.1,.08,10),0,.02,.22,PI/2)]),dice:()=>bx(.36,.36,.36),
 palm:lg,teak:()=>bx(.95,.1,.3),villa:()=>merge([[.7,.2,.44,0,-.08,0],[.42,.18,.36,-.1,.11,0],[.52,.04,.44,-.1,.22,0]]),crown:()=>merge([at(new T.CylinderGeometry(.24,.22,.16,10),0,0,0),...[0,1,2,3,4].map(i=>new T.ConeGeometry(.07,.2,4).translate(Math.cos(i*1.257)*.2,.17,Math.sin(i*1.257)*.2))]),
 bill:()=>bx(.5,.07,.28)};
const ICOL={log:'#8d552e',plank:'#eebd74',chair:'#c74f2d',rare:'#ffc531',stone:'#b5aca0',brick:'#c4553a',house:'#fff3d9',gem:'#8fe9ff',ore:'#ff8a3c',coal:'#24212b',steel:'#9fb4c7',machine:'#9a5fb0',gold:'#ffc531',scrap:'#8a5a48',engine:'#5d7f94',car:'#e8412c',classic:'#e0267a',baux:'#b9522f',alu:'#e3eaee',plane:'#f7fbff',meteor:'#7c5cff',oil:'#33363d',plastic:'#58c7a0',yacht:'#fff3d9',pearl:'#ffd9ec',weed:'#4fae4a',bud:'#7fc05a',stash:'#8a5a34',orchid:'#ffc531',coca:'#5aa04a',coke:'#f7fbff',brief:'#33363d',idol:'#ffc531',slot:'#c4263f',token:'#e0267a',safe:'#8fa3b0',dice:'#ffc531',palm:'#b98a5a',teak:'#8a4a2a',villa:'#fff8ea',crown:'#ffc531',bill:'#58c764'};
const IM={},IH={log:.27,rare:.27,plank:.12,chair:.3,stone:.34,brick:.21,house:.52,gem:.36,ore:.34,coal:.34,steel:.27,machine:.42,gold:.23,scrap:.24,engine:.36,car:.34,classic:.32,baux:.34,alu:.15,plane:.3,meteor:.36,oil:.43,plastic:.25,yacht:.34,pearl:.4,weed:.3,bud:.3,stash:.42,orchid:.3,coca:.32,coke:.19,brief:.44,idol:.44,slot:.31,token:.13,safe:.47,dice:.37,palm:.27,teak:.12,villa:.36,crown:.3};
for(const k in PROD)IM[k]=inst(PROD[k](),ICOL[k],k==='bill'?200:420);
const put=(ty,x,y,z,ry=0,s=1)=>{const m=IM[ty];if(m.count>=m.instanceMatrix.count)return;o3.position.set(x,y,z+OZ);o3.rotation.set(0,ry,0);o3.scale.setScalar(s);o3.updateMatrix();m.setMatrixAt(m.count++,o3.matrix)};
const pile=(ty,n,x,z,c=3)=>{for(let i=0;i<Math.min(n,45);i++){const r=i%c,l=Math.floor(i/c);put(ty,x,.16+l*IH[ty],z+(r-(c-1)/2)*(ty==='chair'?.55:.33))}};

/* personnages */
const AXE=r=>[0,6,7,9].includes(r);
const person=(shirt,hat,tool,par=sc)=>{const g=new T.Group();const l=[-.15,.15].map(x=>{const p=new T.Group();p.position.set(x,.48,0);box(.2,.48,.22,'#33415c',0,-.24,0,p);g.add(p);return p});
 box(.56,.6,.36,shirt,0,.78,0,g);const head=mesh(geo('h',()=>new T.SphereGeometry(.25,10,8)),'#f0b98d',0,1.32,0,g);cyl(.27,.29,.16,10,hat,0,1.5,0,g);box(.34,.05,.2,hat,0,1.44,.27,g);
 const arms=[-.37,.37].map(x=>{const p=new T.Group();p.position.set(x,1.02,0);box(.16,.5,.18,shirt,0,-.2,0,p);box(.15,.13,.16,'#f0b98d',0,-.5,0,p);g.add(p);return p});
 const u={g,l,arms,ph:R()*6};if(tool){u.axe=new T.Group();box(.07,.8,.07,'#a86f3d',0,0,0,u.axe);box(.09,.22,.34,'#d5dce0',0,.32,.12,u.axe);u.axe.position.set(0,-.5,.25);u.axe.rotation.x=PI/2.3;arms[1].add(u.axe);
  u.saw=new T.Group();box(.24,.26,.36,'#e8641e',0,0,0,u.saw);box(.05,.15,.8,'#d5dce0',0,0,.55,u.saw);u.saw.position.set(0,-.5,.2);u.saw.rotation.x=PI/2;arms[1].add(u.saw);u.saw.visible=false;
  u.pick=new T.Group();box(.07,.8,.07,'#a86f3d',0,0,0,u.pick);box(.09,.1,.75,'#d5dce0',0,.36,0,u.pick);u.pick.position.copy(u.axe.position);u.pick.rotation.copy(u.axe.rotation);u.drill=new T.Group();box(.28,.3,.42,'#ffc531',0,0,0,u.drill);const bt=mesh(new T.ConeGeometry(.12,.7,6),'#d5dce0',0,0,.55,u.drill);bt.rotation.x=PI/2;u.drill.position.copy(u.saw.position);u.drill.rotation.copy(u.saw.rotation);arms[1].add(u.pick,u.drill);u.drill.visible=false;u.axe.visible=AXE(CR);u.pick.visible=!AXE(CR)}par.add(g);return u};
const walk=(u,dt,mv,load,act)=>{u.ph+=dt*(mv?11:0);const s=mv?Math.sin(u.ph)*.7:0;u.l[0].rotation.x=s;u.l[1].rotation.x=-s;const h=load?-1.2:0;u.arms[0].rotation.x=load?h:-s;u.arms[1].rotation.x=act!==undefined?act:load?h:s;u.g.position.y=mv?Math.abs(Math.sin(u.ph))*.06:0};
const face=(g,dx,dz,dt)=>{let d=Math.atan2(dx,dz)-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,dt*14)};
const load=(u,list)=>{if(list.length>36)list=list.slice(-36);const a=u.g.rotation.y,n=list.length>24?3:list.length>12?2:1,sn=Math.sin(a),cs=Math.cos(a),Y=[.6,.6,.6];list.forEach((ty,i)=>{const c=i%n,b=.5+(n>1?c*.42:0);put(ty,u.g.position.x-sn*b,Y[c],u.g.position.z-cs*b,a);Y[c]+=IH[ty]})};
let me=person('#d8432e','#4a2817',true),fitOn=0;
// Véhicule : quad, puis moto volante
let rideOn=0,ride=null;
const mount=()=>{const l=Math.max(0,S.up.boots-3);if(l===rideOn&&(!l||ride.parent===me.g))return;if(ride&&ride.parent)ride.parent.remove(ride);rideOn=l;ride=null;if(!l)return;const g=ride=new T.Group(),c=l>1?'#ffc531':'#e8412c';
 box(.62,.26,1.25,c,0,.1,.12,g);box(.5,.12,.5,'#33363d',0,.27,-.1,g);box(.8,.07,.08,'#33363d',0,.62,.52,g);box(.08,.4,.08,'#33363d',0,.42,.56,g);box(.4,.16,.12,'#ffe45c',0,.18,.78,g);
 if(l>1)box(.9,.08,.3,'#e8412c',0,.62,-.55,g);for(const x of[-.42,.42])for(const z of[-.35,.6])cyl(.27,.27,.22,10,'#2b2522',x,-.05,z,g).rotation.z=PI/2;me.g.add(g)};
const dress=()=>{if(fitOn===S.fit)return;fitOn=S.fit;const p=me.g.position.clone(),r=me.g.rotation.y,f=FIT[S.fit]||FIT[0];sc.remove(me.g);me=person(f[1],f[2],true);me.g.position.copy(p);me.g.rotation.y=r};
const dog={x:1,z:5,ph:0,g:new T.Group()};{const g=dog.g,c='#c98b4e';box(.3,.3,.62,c,0,.42,0,g);box(.28,.28,.28,c,0,.68,.38,g);box(.14,.12,.16,'#fff3d9',0,.62,.57,g);for(const x of[-.12,.12])box(.08,.16,.08,'#6d4125',x,.86,.34,g);dog.tail=box(.07,.07,.32,'#6d4125',0,.62,-.4,g);dog.legs=[[-.1,.2],[.1,.2],[-.1,-.2],[.1,-.2]].map(a=>box(.09,.28,.09,'#6d4125',a[0],.14,a[1],g));box(.32,.07,.1,'#d8432e',0,.56,.26,g);sc.add(g);g.visible=false}
const gift={on:false,t:300,x:0,z:0,y:0,g:new T.Group()};{const g=gift.g;box(1,1,1,'#e0267a',0,.5,0,g);box(1.04,1.04,.22,'#ffc531',0,.5,0,g);box(.22,1.04,1.04,'#ffc531',0,.5,0,g);gift.p=new T.Group();const c=mesh(new T.SphereGeometry(1.3,10,5,0,PI*2,0,PI/2),'#fff3d9',0,2.6,0,gift.p);c.scale.y=.7;for(const a of[[-1,-1],[1,-1],[-1,1],[1,1]]){const m=box(.03,2,.03,'#fff3d9',a[0]*.65,1.8,a[1]*.65,gift.p);m.rotation.set(a[1]*.35,0,-a[0]*.35)}g.add(gift.p);sc.add(g);g.visible=false}
const ring=new T.Mesh(new T.RingGeometry(.55,.68,28),new T.MeshBasicMaterial({color:'#fff3d9',transparent:true,opacity:.65,depthTest:false}));ring.rotation.x=-PI/2;ring.renderOrder=5;sc.add(ring);

/* effets : éclats, fumée, confettis */
let boost=0,combo=0,frenzy=0,shake=0,bits=[],pops=[];
const BM=inst(new T.IcosahedronGeometry(.16,0),'#ffffff',240);BM.castShadow=false;BM.setColorAt(0,col.set('#ffffff'));BM.count=0;
const spark=(x,y,z,c,n,v=3,up=4,life=.7,s=1,g=12)=>{if(calm)n=Math.ceil(n/4);for(let i=0;i<n&&bits.length<235;i++){const a=R()*6.3,q=v*(.4+R()*.6);bits.push({x,y,z,vx:Math.cos(a)*q,vz:Math.sin(a)*q,vy:up*(.6+R()*.6),t:life*(.7+R()*.5),l:life,c:Array.isArray(c)?c[Math.floor(R()*c.length)]:c,s:s*(.6+R()*.7),g})}};
const FEST=['#ffc531','#d8432e','#58c764','#3d6fb0','#fff3d9','#e0267a'];
const drawBits=dt=>{bits=bits.filter(b=>(b.t-=dt)>0);BM.count=bits.length;bits.forEach((b,i)=>{b.vy-=b.g*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;if(b.y<.1&&b.g>0){b.y=.1;b.vy*=-.35;b.vx*=.6;b.vz*=.6}o3.position.set(b.x,b.y,b.z);o3.rotation.set(b.t*7,b.t*5,0);const k=b.g>0?Math.min(1,b.t*3):Math.min(1,(b.l-b.t)*2+.3)*Math.min(1,b.t*1.4);o3.scale.setScalar(b.s*k);o3.updateMatrix();BM.setMatrixAt(i,o3.matrix);BM.setColorAt(i,col.set(b.c))});BM.instanceMatrix.needsUpdate=true;BM.instanceColor.needsUpdate=true;
 pops=pops.filter(p=>{p.t+=dt*2.2;const t=Math.min(1,p.t);p.o.scale.setScalar(t>=1?1:1+Math.sin(t*PI*2.5)*.28*(1-t)-(1-t)*(1-t)*.7);return t<1})};
/* bâtiments */
const hut=(p,wall,roof,G)=>{const g=new T.Group();g.position.set(p.x,0,p.z);box(3,.12,2.6,'#a1754a',0,.06,0,g);[[-1.35,-1.1],[1.35,-1.1],[-1.35,1.1],[1.35,1.1]].forEach(a=>box(.18,2.3,.18,'#6d4125',a[0],1.15,a[1],g));box(2.7,1.1,.14,wall,0,.6,-1.1,g);[-1,1].forEach(s=>{const m=box(3.4,.14,1.75,roof,0,2.6,s*.76,g);m.rotation.x=s*.45});box(1.7,.7,.9,'#8b5a34',0,.45,0,g);G.add(g);return g};
// Grand projet de chaque région : gris-rouille, puis coloré une fois payé
const RUST='#8b4a32',PCOL=['#d8432e','#e2b777','#ff7a2f','#d8432e','#f7fbff','#ffc531','#4f8a4a','#ffc531','#e0267a','#fff8ea'];
const project=r=>{const g=new T.Group(),k='#3a3330';
 if(r===0){box(5.4,.35,1.4,k,0,.6,0,g);cyl(.72,.72,3.2,12,RUST,.8,1.5,0,g).rotation.z=PI/2;box(1.7,1.9,1.6,RUST,-1.75,1.65,0,g);box(2,.16,1.9,k,-1.75,2.65,0,g);cyl(.24,.18,.9,8,k,1.9,2.5,0,g);cyl(.25,.25,.4,8,'#ffc531',.7,2.3,0,g);for(const z of[-.72,.72])for(const x of[-2,-.7,.6,1.9])cyl(.45,.45,.16,12,'#6b5a50',x,.45,z,g).rotation.x=PI/2;[-.5,.5].forEach(z=>box(9,.1,.12,'#777777',0,.06,z,g))}
 if(r===1){[[-3.2,0,2.4],[3.2,0,2.3],[0,-1.4,3]].forEach(a=>{const m=mesh(rock(a[2]),'#9a7a58',a[0],1,a[1],g);m.scale.y=1.15});box(3.4,2.8,.6,'#15110f',0,1.4,.9,g);for(const x of[-1.8,1.8])box(.5,3,.9,RUST,x,1.5,1,g);box(4.4,.6,1,RUST,0,3.1,1,g)}
 if(r===2){box(9.4,.3,1.9,'#5b566d',0,.9,0,g);for(const z of[-.95,.95]){for(let i=-2;i<=2;i++){box(.2,2.2,.18,RUST,i*2.2,2,z,g);if(i<2)box(2.9,.16,.14,RUST,i*2.2+1.1,2,z,g).rotation.z=.75}box(9.2,.2,.22,RUST,0,3.1,z,g)}for(const x of[-3,3])box(.8,.9,1.7,'#47435a',x,.4,0,g)}
 if(r===3){disc(0,0,5.4,'#3f8fa8',.03,g).scale.y=.5;box(7,1.2,2,RUST,0,.8,0,g);mesh(new T.CylinderGeometry(1.41,1.1,1.2,4),RUST,3.5,.8,0,g);box(1.4,1.9,1.6,'#fff3d9',-2.6,2.3,0,g);cyl(.3,.3,.9,8,'#ffc531',-2.6,3.6,0,g);for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(1.2,.6,1.5,['#3d6fb0','#58a764','#ffc531','#2d7f8c','#e08a2c','#9a5fb0'][i+j*3],-.8+i*1.3,1.75+j*.62,0,g)}
 if(r===4){cyl(.85,.85,7.5,14,RUST,0,1.7,0,g).rotation.z=PI/2;const n=mesh(new T.SphereGeometry(.85,12,8),RUST,3.75,1.7,0,g);n.scale.x=1.4;box(1.8,.16,9,RUST,.2,1.5,0,g);box(1.2,2.1,.18,'#d8432e',-3.4,3,0,g);box(.9,.14,3.2,RUST,-3.4,2.1,0,g);for(const z of[-3,-1.8,1.8,3])cyl(.3,.3,1,10,'#3d6fb0',.7,1.1,z,g).rotation.z=PI/2;for(let i=0;i<8;i++)box(.3,.24,1.72,'#33415c',-2.4+i*.7,2,0,g);for(const x of[-2,2.8])cyl(.35,.35,.5,10,k,x,.35,0,g).rotation.x=PI/2}
 if(r===5){disc(0,0,5.5,'#2f8fb0',.03,g).scale.y=.5;for(const x of[-2.2,2.2])for(const z of[-1.2,1.2])cyl(.2,.2,2,8,k,x,1,z,g);box(5.6,.35,3.4,RUST,0,2,0,g);for(const x of[-.7,.7])for(const z of[-.7,.7]){const m=box(.14,3.6,.14,RUST,x*.75,3.9,z*.75,g);m.rotation.set(-z*.12,0,x*.12)}for(let i=0;i<3;i++)box(1.3-i*.25,.1,1.3-i*.25,'#d8432e',0,2.9+i,0,g);box(1.4,1.1,1.6,'#fff3d9',-1.9,2.7,0,g);cyl(.14,.14,1.8,8,'#d8432e',2.2,3,0,g)}
 if(r===6){disc(0,0,4.6,'#c9a86a',.03,g).scale.y=.6;const b=mesh(new T.SphereGeometry(1.35,12,9),RUST,.9,1.9,0,g);b.scale.set(1.35,1,.95);box(1.3,1,1.9,'#8fd4e8',2,2.05,0,g);box(4.2,.42,.42,RUST,-2.6,2.2,0,g);box(.5,1.3,.14,'#ffc531',-4.5,2.7,0,g);for(const z of[-.95,.95]){box(3.6,.14,.16,k,.8,.35,z,g);for(const x of[0,1.7])box(.12,.7,.12,k,x,.7,z*.9,g)}cyl(.14,.14,.6,8,k,.7,3.4,0,g);const p=new T.Group();p.position.set(.7,3.72,0);box(7.4,.07,.34,'#33363d',0,0,0,p);box(.34,.07,7.4,'#33363d',0,0,0,p);g.add(p);g.spin=p;g.sv=9}
 if(r===7){disc(0,0,5.6,'#2f6f80',.03,g).scale.y=.55;cyl(1.15,1.15,6,14,RUST,0,1,0,g).rotation.z=PI/2;for(const x of[-3,3]){const n=mesh(new T.SphereGeometry(1.15,12,8),RUST,x,1,0,g);n.scale.x=1.2}box(1.7,1.3,1.1,RUST,.3,2.4,0,g);box(1.9,.18,1.3,k,.3,3.1,0,g);cyl(.08,.08,1.4,6,k,.6,3.8,0,g);box(.5,.16,.16,k,.8,4.45,0,g);for(const x of[-1.7,0,1.7]){cyl(.36,.36,.1,12,k,x,1.15,1.14,g).rotation.x=PI/2;cyl(.27,.27,.14,12,'#8fe9ff',x,1.15,1.15,g).rotation.x=PI/2}box(.2,1.8,1.8,k,-4.2,1,0,g)}
 if(r===8){cyl(3.2,3.4,.4,20,'#33203f',0,.2,0,g);box(2.6,6.2,2.2,RUST,0,3.4,0,g);for(const x of[-2.1,2.1])box(1.6,3.8,1.8,RUST,x,2.2,0,g);for(let i=0;i<6;i++)box(2.2,.3,.1,i%2?'#ffe45c':'#8fe9ff',0,1.6+i*.85,1.13,g);for(const x of[-2.1,2.1])for(let i=0;i<3;i++)box(1.2,.3,.1,'#ffe45c',x,1.5+i*.9,.93,g);box(3.6,.9,.3,'#ffe45c',0,5.6,1.2,g);const p=new T.Group();p.position.set(0,7.4,0);const q=mesh(new T.OctahedronGeometry(.85),'#ffc531',0,0,0,p);q.scale.y=1.3;g.add(p);g.spin=p;g.sv=1.4}
 if(r===9){box(10,.4,4,'#f0dfb8',0,.2,0,g);box(7,2.4,2.6,RUST,0,1.6,-.4,g);for(let i=0;i<6;i++)cyl(.2,.24,2.4,10,'#ffffff',-3.2+i*1.28,1.6,1.3,g);box(7.6,.35,3.7,'#ffc531',0,2.95,.05,g);box(3.4,1.5,2,RUST,0,3.8,-.2,g);const d=mesh(new T.SphereGeometry(1.35,14,8,0,PI*2,0,PI/2),'#ffc531',0,4.5,-.2,g);d.scale.y=1.05;cyl(.06,.06,1.1,6,k,0,6.3,-.2,g);box(.8,.45,.06,'#e0267a',.42,6.6,-.2,g);for(const x of[-4.2,4.2]){cyl(.75,.8,3.2,12,RUST,x,1.8,0,g);mesh(new T.ConeGeometry(.95,1.4,12),'#ffc531',x,4.1,0,g)}box(1.2,1.7,.12,k,0,1.25,.95,g)}
 return g};
const vehicle=r=>{const g=new T.Group(),w=(xs,s=.36)=>{for(const x of xs)for(const z of[-.75,.75])cyl(s,s,.2,10,'#2b2522',x,s,z,g).rotation.x=PI/2};
 if(r===4){cyl(.7,.7,4.4,12,'#f7fbff',0,1.3,0,g).rotation.z=PI/2;mesh(new T.SphereGeometry(.7,10,8),'#d8432e',2.2,1.3,0,g);box(1.1,.12,4.2,'#d5dce0',.1,1.3,0,g);box(.7,1.3,.12,'#d8432e',-1.9,2.3,0,g);w([-.8,1.4],.3)}
 else if(r===2){for(const x of[-2.6,0]){box(2.4,.9,1.5,'#7d8fa8',x,1,0,g);w([x-.7,x+.7])}box(2,1.7,1.5,'#ff7a2f',2.5,1.3,0,g);cyl(.2,.2,.6,8,'#2b2522',3,2.4,0,g);w([1.9,3.1])}
 else{const c=['#fff3d9','#ffc531','','#d5dce0','','#c4553a','#6d8a4a','#6a7076','#1f1a28','#fff3d9'][r],L=r?1:0;box(2.5+L,r?1.1:1.5,1.5,c,-.5-L/2,r?1:1.15,0,g);box(1.2,r?1.6:1,1.5,['#2d7f8c','#3d6fb0','','#d8432e','','#33363d','#3f6a3a','#33363d','#1f1a28','#2d9fb8'][r],1.3,r?1.2:.9,0,g);box(.5,.5,1.3,'#bfe3ee',1.55,r?1.6:1.35,0,g);w(r?[-2,-1,1.2]:[-1.1,1.2])}return g};
const zone=(x,z,G)=>{const m=new T.Mesh(new T.RingGeometry(.85,1,28),new T.MeshBasicMaterial({color:'#fff3d9'}));m.rotation.x=-PI/2;m.position.set(x,.045,z);G.add(m);return m};
const CNT={x:-.6,z:7.9},CASH={x:3.6,z:9.4};
const arrow=mesh(new T.ConeGeometry(.42,.8,4),'#ffc531');arrow.rotation.x=PI;arrow.receiveShadow=false;
const comp=mesh(new T.ConeGeometry(.2,.55,3),'#ffc531');comp.castShadow=false;

/* ---------- Mécanique ---------- */
let time=0,won=false,dirty=false;
const cap=()=>UP.bag.v[S.up.bag];
const flyTo=(ty,a,b,ay=1.2,by=.8)=>{if(fly.length<60)fly.push({ty,a:{x:a.x,z:a.z},b,ay,by,t:0})};
const toast=s=>{const e=$('toast');e.textContent=s;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2200)};
const count=(l,ty)=>l.reduce((n,x)=>n+(x===ty),0);
const takeFrom=(l,ty)=>{const i=l.lastIndexOf(ty);if(i<0)return false;l.splice(i,1);return true};
const open=p=>!B(p.id)&&(!p.q||B(p.q));
const recount=()=>PADS.forEach(p=>p.left=trees.filter(t=>t.alive&&!t.nur&&dist(t,p)<p.r).length);
const saw2=()=>S.up[TK(S.r)]>1;
let multi=false;// coups en plus d'un engin : ni son ni frénésie
const hit=(t,d,by)=>{t.hp-=d;t.sh=.25;if(by===me&&!multi){beep(150+R()*60,.06,'triangle',.12,80);spark(t.x+(S.x-t.x)*.4,.9,t.z+(S.z-t.z)*.4,ICOL[t.it],saw2()?2:4,2.4,3,.5,.7)}if(t.hp>0)return false;
 t.alive=false;t.fall=1;t.sh=0;if(by===me){did('cut');if(!multi)beep(110,.25,'sawtooth',.05,45);spark(t.x,1.3,t.z,S.r?ICOL[t.it]:['#3b8a49','#e08a2c','#8d552e'],t.big?60:9,t.big?7:3.4,t.big?8:4,.8,t.big?1.6:1);if(t.big)shake=.5;finds(t);if(frenzy<=0&&!multi){combo+=.085;if(combo>=1){combo=0;frenzy=10;did('frz');toast('Frénésie !');beep(500,.5,'square',.06,1600)}}}
 if(t.nur){t.re=9+R()*3}else{S.cut.push(CR*1000+t.i);S.felled++;recount()}
 if(by===me){const n=t.big?14:3;for(let k=0;k<n;k++){const a=R()*6.3,r=.4+R()*(t.big?2:.7);ground.push({ty:t.it,x:t.x+Math.cos(a)*r,z:t.z+Math.sin(a)*r,a:R()*3,t:0})}if(ground.length>170)ground.splice(0,ground.length-170);if(t.big)toast(RG[CR].big+' : jackpot !')}
 dirty=true;return true};
const applyBuilt=()=>{for(const k of['mill','shop','nursery','seller'])bld[k].visible=BK(k);for(const k in ST)ST[k].zi.visible=ST[k].zo.visible=B(k);
 trees.forEach(t=>{if(t.nur&&BK('nursery')&&!t.alive&&!t.fall&&!t.re){t.alive=true;t.g=.05;t.hp=3;setTree(t)}});
 for(const p of PADS)if(p.w&&B(p.id)&&!workers.some(w=>w.id===p.id)){const u=person(p.w==='jack'?'#e08a2c':'#3d6fb0',p.w==='jack'?'#ffc531':'#fff3d9',p.w==='jack',Z.G);u.g.position.set(p.x,0,p.z);workers.push({id:p.id,k:p.w,u,x:p.x,z:p.z,l:[],c:0})}
 const on=BK('train');for(const p of PADS)if(p.biz!==undefined){const q=bld[p.k],l=S.biz[p.id]||0;q.visible=B(p.id);q.fl.forEach((h,i)=>h.visible=l>=[0,10,25,50][i]);}train.traverse(m=>{if(m.isMesh&&(m.rust||m.material===M(RUST))){m.rust=true;m.material=M(on?PCOL[CR]:RUST)}});
 PADS.forEach(p=>p.m.visible=p.f.visible=openR(CR)&&open(p));
 if(Z.road){Z.road.visible=on;if(on){let ch=0;for(const t of trees)if(t.alive&&!t.nur&&!t.big&&inRoad(t)){t.alive=false;setTree(t);ch=1}if(ch)recount()}}};
const MSG=k=>{const g=RG[CR],f=ITEMS[g.fin].n.toLowerCase();return{mill:g.mill+' : apporte '+g.raw.map(x=>ITEMS[x].n.toLowerCase()).join(' et ')+'.',port1:'Le porteur livre à ta place.',nursery:'Ici, ça repousse tout seul.',jack1:'Le '+g.jack+' travaille pour toi.',seller:'Le vendeur encaisse pour toi.',shop:'Tu peux fabriquer : '+f+' !'+(g.sup?' '+ITEMS[g.sup].n+' livrés par train.':''),van:g.van+' : ils achètent en gros !',jack2:'Un '+g.jack+' de plus !',port2:'Un porteur de plus !',mill2:'Atelier agrandi : production doublée !',shop2:'Atelier agrandi : production doublée !',jack3:'Un '+g.jack+' de plus !',port3:'Un porteur de plus !',van2:'Deux fois plus d’acheteurs !',bizA:BIZ[CR][0]+' : ton commerce est ouvert !',bizB:BIZ[CR][1]+' : ton commerce est ouvert !',train:g.done+(CR<LAST?' La route vers '+RG[CR+1].to+' est ouverte.':'')}[k]};
let jet=0;
const endJet=()=>{if(jet){jet=0;const o=train.rk||train;o.position.set(0,0,train.rk?0:-25);o.rotation.z=0}};
const build=p=>{S.built[p.id]=1;if(p.biz!==undefined)S.biz[p.id]=1;if(p.k==='mill')newCon();shake=.25;spark(p.x,1.2,p.z,FEST,p.k==='train'?90:45,6,8,1.2,1.1);{const o=bld[p.k]||bld[p.k.replace('2','')];if(o&&!calm)pops.push({o,t:0})}if(p.k==='train')S.split[CR]=Math.round(S.time);applyBuilt();toast(MSG(p.k));[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.14,'square',.05),i*80));if(p.k==='train'&&(CR===4||CR===LAST)){if(CR!==LAST)jet=.01;else setTimeout(finale,4000)}save(true)};
const go=(o,b,sp,dt)=>{const dx=b.x-o.x,dz=b.z-o.z,d=Math.hypot(dx,dz);if(d<.15)return true;const s=Math.min(d,sp*dt);o.x+=dx/d*s;o.z+=dz/d*s;face(o.u.g,dx,dz,dt);return false};
const stockMax=60,sets=()=>COL.filter((l,r)=>l.every((_,i)=>S.col[r+'_'+i])).length,base=()=>1+S.stars+S.tro.length*.02+sets()*.1,mult=()=>base()*(boost>0?2:1),front=()=>{let f=0;RG.forEach((_,r)=>{if(openR(r))f=r});return f},EXPORT=3,
// Ce que l'équipe d'une région produit sans toi (mesuré en jeu), × EXPORT pour chaque région ouverte après elle
auto=r=>{const b=k=>BK(k,r)?1:0;if(!(b('mill')&&b('jack1')&&b('port1')&&b('seller')))return 0;return(6.5+4*b('shop')+2.5*(b('jack2')+b('port2'))+1.2*(b('mill2')+b('jack3')+b('shop2')+b('port3')+b('van2')))*UP.team.v[S.up.team]**.7*RG[r].m},
rate=r=>auto(r)*EXPORT**Math.max(0,front()-r)*mult();
// Commerces : revenu fixe, doublé aux niveaux 10, 25 et 50
const bInfo=(r,i)=>{const id='biz'+'AB'[i]+(r?'_'+r:''),l=S.biz[id]||0,m=RG[r].m*(i?2.2:1),inc=q=>1.6*m*q*2**((q>=10)+(q>=25)+(q>=50));return{id,l,n:BIZ[r][i],inc:inc(l),next:inc(l+1),cost:900*m*LONG[r]*1.14**l}};
const bizAll=()=>{let s=0;for(const id in S.biz){const[k,r]=id.split('_');s+=bInfo(+r||0,k==='bizB'?1:0).inc}return s*mult()};
let netSec=0,bizSec=0,bizT=0;
// Montant affiché : il ne dépend que de l'empire. Là où est le joueur, l'équipe vend au comptoir (here) et le reste de l'apport de ce monde est versé comme ailleurs.
const here=()=>auto(S.r)*mult(),perSec=()=>netSec+bizSec+here()+(S.test?S.tps:0);
// Contrats : livrer un nombre d'objets contre une prime
// Trophées : +2 % de gains chacun
const bSum=()=>Object.values(S.biz).reduce((a,b)=>a+b,0),bMax=()=>Object.values(S.biz).filter(l=>l>=BMAX).length,big=()=>S.cut.filter(i=>i%1000===546).length;
const mark=(n,d,v,g)=>g.map((q,i)=>({id:n+i,n:n+' '+'I'.repeat(i+1).replace('IIII','IV').replace('IVI','V'),d:d.replace('#',q.toLocaleString('fr-FR')),v,q}));
const TRO=[...mark('Vendeur','Vendre # objets',()=>S.sold,[100,1000,5000,20000,60000]),...mark('Défricheur','Dégager # arbres, rochers ou épaves',()=>S.felled,[50,250,700,1500,2500]),
 ...mark('Chasseur de trésors','Ouvrir # coffres cachés',()=>S.chest.length,[1,7,14,21,30]),...mark('Légende','Abattre # géants légendaires',big,[1,3,7,10]),
 ...mark('Homme de parole','Remplir # contrats',()=>S.conN,[1,10,40,100]),...mark('Patron','Cumuler # niveaux de commerces',bSum,[5,50,200,450,700]),
 ...mark('Collectionneur','Trouver # objets rares différents',()=>Object.keys(S.col).length,[1,6,18,42,60]),...mark('Ami des VIP','Servir # clients VIP',()=>S.vip,[1,15,60]),...mark('Explorateur','Ouvrir # régions',()=>RG.filter((_,r)=>openR(r)).length,[2,4,7,10]),...mark('Bâtisseur','Construire # bâtiments et emplois',()=>Object.keys(S.built).length,[10,40,80,119,170])];
const pct=()=>{let n=0;RG.forEach((_,r)=>padsOfN[r].forEach(p=>{if(p.biz===undefined&&B(p.id))n++}));return Math.floor(n/(RG.length*15)*70+bSum()/(BIZ.length*2*BMAX)*30)},padsOfN=RG.map((_,r)=>padsOf(r));
const hm=t=>{const h=Math.floor(t/3600),m=Math.floor(t/60)%60;return(h?h+' h ':'')+(h?String(m).padStart(2,'0'):m)+' min'};
// Prime d'un trophée : fixée le jour où il est gagné (attendre ne la fait pas grossir), à récupérer dans le menu
const prime=t=>{const f=front();let a=14*RG[f].m*base()+bizAll()/(boost>0?2:1);for(let r=0;r<f;r++)a+=rate(r)/(boost>0?2:1);const v=a*[30,45,75,120,180][+t.id.slice(-1)],p=10**Math.max(0,Math.floor(Math.log10(v))-1);return Math.round(v/p)*p};
const claim=l=>{let v=0;for(const i of l){v+=S.due[i]||0;delete S.due[i]}if(!v)return;S.money+=v;toast('+'+fmt(v));[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.14,'square',.05),i*80));save(true)};
const checkT=()=>{for(const t of TRO)if(!S.tro.includes(t.id)&&t.v()>=t.q){S.due[t.id]=prime(t);S.tro.push(t.id);toast('Trophée : '+t.n+', '+fmt(S.due[t.id])+' à récupérer');beep(900,.3,'square',.05,1800);dirty=true;break}};
// Missions du jour : trois petits objectifs, puis un objet rare garanti
const MIS={cut:['Abattre # arbres ou rochers',40,90],sell:['Vendre # objets',150,400],con:['Remplir # contrats',2,4],gift:['Ouvrir # colis ou cadeaux',2,3],frz:['Déclencher # frénésies',3,6]};
const today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const newMis=()=>{const k=Object.keys(MIS).sort(()=>R()-.5).slice(0,3);S.mi={day:today(),l:k.map(t=>{const[,a,b]=MIS[t],s=t==='cut'||t==='sell'?10:1;return{t,n:Math.round((a+R()*(b-a))/s)*s,got:0}})};dirty=true};
const did=(t,n=1)=>{if(!S.mi)return;for(const m of S.mi.l)if(m.t===t&&m.got<m.n){m.got=Math.min(m.n,m.got+n);if(m.got>=m.n){const v=Math.round(income()*120);S.money+=v;toast('Mission réussie : +'+fmt(v));beep(784,.35,'square',.05,1568);if(S.mi.l.every(q=>q.got>=q.n))setTimeout(()=>{S.pity=999;finds({x:S.x,z:S.z-1})},2400)}}};
const newCon=()=>{let top=0;RG.forEach((_,r)=>{if(openR(r)&&BK('mill',r))top=r});if(!BK('port1',0))return;const r=Math.max(0,top-(R()<.35?1:0)),g=RG[r],f=BK('shop',r)&&R()<.7,ty=f?g.fin:g.mid,n=(f?15:50)+Math.min(S.conN,20)*(f?2:5);S.con={ty,n,got:0,v:Math.round(n*ITEMS[ty].p*.7*base())}};
const conAdd=l=>{const c=S.con;if(!c)return;c.got+=count(l,c.ty);if(c.got>=c.n){S.money+=c.v;S.conN++;did('con');toast('Contrat rempli : +'+fmt(c.v));newCon()}};
const target=()=>{ // prochain objectif, montré par la flèche
 const g=RG[CR],p=PADS.find(p=>open(p)&&p.biz!==undefined&&S.money>=p.c*1.5)||PADS.find(p=>open(p)&&p.k!=='train'&&p.biz===undefined)||PADS.find(p=>open(p)&&p.k==='train'),ca=S.cash[CR];
 if(!p)return CR<LAST?{s:'La route vers '+RG[CR+1].to+' est ouverte, suis la flèche',o:S.z>-18.5||S.x<ROAD-2.2?{x:ROAD,z:-20.9}:{x:ROAD,z:-36}}:{s:(n=>n<BIZ.length*2?'Dernier défi : tous tes commerces au niveau '+BMAX+' ('+n+' sur '+BIZ.length*2+')':'Empire terminé à 100 % ! Tu peux recommencer avec des gains plus gros')(Object.values(S.biz).filter(l=>l>=BMAX).length)};
 const mk=Object.keys(ST)[0],q=S.st[mk],raw=g.raw,low=raw.length>1&&BK('mill')?(q[0]<=q[2]?raw[0]:raw[1]):null;
 const need=p.c-(S.paid[p.id]||0),near=()=>{let b,d=1e9;for(const t of trees)if(t.alive&&!t.big&&(!low||t.it===low)&&(t.g===undefined||t.g>.9)){const e=dist(t,S);if(e<d){d=e;b=t}}return b};
 if(p.left&&ca+S.money>=need){let b,d=1e9;for(const t of trees)if(t.alive&&!t.nur&&dist(t,p)<p.r&&dist(t,S)<d){d=dist(t,S);b=t}return{s:(p.k==='train'?'Quelque chose t’attend au nord. Dégage le passage':'Fais de la place : '+p.n),o:b}}
 if(S.money>=need)return{s:'Reste sur le cercle : '+p.n,o:p};
 if(ca>0&&!BK('seller')&&(ca>=8*g.m||ca+S.money>=need||!S.carry.length))return{s:'Ramasse ton argent',o:CASH};
 if(S.carry.length>=Math.min(cap(),6+CR*6)||(S.carry.length&&S.carry.some(t=>!raw.includes(t))))return BK('mill')&&raw.some((x,j)=>S.carry.includes(x)&&q[j*2]<20)?{s:'Va à l’atelier : '+g.mill,o:ST[mk].i}:{s:'Dépose tout au comptoir pour vendre',o:CNT};
 if(BK('mill')&&!BK('port1')&&q[1]>=6)return{s:'Prends la marchandise et vends-la',o:ST[mk].o};
 return{s:S.felled<2?'Glisse ton doigt et approche-toi d’un arbre':'Prochain achat : '+p.n+', encore '+fmt(need),o:near()}};

let chopT=0,swing=0,xferT=0,stick={x:0,z:0};
// Repousse : une ressource coupée revient en 8 min en moyenne (75 s s'il n'en reste presque plus).
// Jamais sur un bâtiment, un cercle d'achat, un chemin, ni les géants légendaires.
const REGROW=480,FAST=75;
const canGrow=t=>!t.no&&!t.nur&&!t.big&&!inRoad(t)&&!(Math.abs(t.x)<2.8&&t.z>-23)&&!PADS.some(p=>dist(t,p)<p.r+.9);
const regrow=dt=>{const k=CR*1000,cut=new Set(S.cut);let left=0;const l=[];for(const t of trees){if(t.nur||t.no||t.big)continue;if(t.alive)left++;else if(!t.fall&&cut.has(k+t.i)&&canGrow(t)&&(CR!==S.r||dist(t,S)>4))l.push(t)}
 const p=dt/(left<25?FAST:REGROW),back=new Set();for(const t of l)if(R()<p){t.alive=true;t.hp=t.max;t.g=.05;setTree(t);back.add(k+t.i)}if(back.size){S.cut=S.cut.filter(i=>!back.has(i));dirty=true}};
let growT=0,awayS=0;
let seen=[0];const zones=[];
const zoneOf=r=>{if(zones[r])return zones[r];const k=CR;CR=r;TR=[];const z=zones[r]=makeZone(r);CR=k;use(r);init();use(k);return z};
const use=r=>{if(Z)Object.assign(Z,{ground,fly,cust,vans,workers,custT,vanT});const z=zones[r];Z=z;({PADS,ST,trees,CHESTS,legend,NUR,N,TR,bld,train,chests,ground,fly,cust,vans,workers,custT,vanT}=z);CR=r;OZ=(S.r-r)*LEN};
// Régions à l'écran : celle du joueur, plus la voisine quand il s'approche du bord
const look=()=>{seen=[S.r];if(S.r<LAST&&S.z<-9)seen.push(S.r+1);if(S.r&&S.z>4)seen.push(S.r-1);for(const r of seen)zoneOf(r);zones.forEach((z,r)=>{z.G.visible=seen.includes(r);z.G.position.z=(S.r-r)*LEN});use(S.r)};
const cross=d=>{endJet();convEnd();bizT=0;S.r+=d;S.z+=d*LEN;cp.z+=d*LEN;dog.z+=d*LEN;bits=[];if(gift.on)giftEnd();look();toast(RG[S.r].n);dirty=true};
/* chien, colis surprise, bonus */
let got=0,gotT=0;
const pet=dt=>{const l=S.up.dog;dog.g.visible=l>0;if(!l)return;let tx=S.x-Math.sin(me.g.rotation.y+.7)*1.5,tz=S.z-Math.cos(me.g.rotation.y+.7)*1.5,g=null;
 if(S.carry.length<cap()){let d=1e9;for(const q of ground)if(q.t>.4&&dist(q,S)<8+l*2){const e=dist(q,dog);if(e<d){d=e;g=q}}if(g){tx=g.x;tz=g.z}}
 if(dist(dog,S)>16){dog.x=S.x;dog.z=S.z}const dx=tx-dog.x,dz=tz-dog.z,d=Math.hypot(dx,dz),v=UP.dog.v[l]*(g?1.25:1),mv=d>.35;if(mv){const q=Math.min(d,Math.max(v,g?0:UP.boots.v[S.up.boots])*dt);dog.x+=dx/d*q;dog.z+=dz/d*q;face(dog.g,dx,dz,dt);dog.ph+=dt*16}
 if(g&&d<.6){ground.splice(ground.indexOf(g),1);S.carry.push(g.ty);flyTo(g.ty,dog,S,.6,1);beep(640,.05,'sine',.05,800);dirty=true}
 dog.g.position.set(dog.x,mv?Math.abs(Math.sin(dog.ph))*.12:0,dog.z);dog.legs.forEach((m,i)=>m.rotation.x=mv?Math.sin(dog.ph+(i%3?PI:0))*.7:0);dog.tail.rotation.y=Math.sin(time*14)*.6};
const finds=t=>{S.pity++;if(!t.big&&R()>.012&&S.pity<95)return;S.pity=0;let w=R()*100,i=0;while(i<5&&(w-=RAR[i])>0)i++;const k=CR+'_'+i,had=S.col[k]||0,before=sets();S.col[k]=had+1;spark(t.x,1.6,t.z,['#ffe45c','#fff3d9','#e0267a'],30,3,7,1.1,.9);beep(660,.4,'triangle',.12,1320);
 if(had){const v=Math.round(income()*15);S.money+=v;toast(COL[CR][i]+' en double : +'+fmt(v))}else toast(sets()>before?'Série complète ! Gains +10 %':'Trouvaille : '+COL[CR][i]+' !');dirty=true};
// Convois : ils montrent les livraisons des autres régions ; leur argent, lui, est versé en continu
let conv=null,convT=6;
const convoy=dt=>{if(!conv){convT-=dt;if(convT<=0&&netSec>=1){const l=RG.map((_,r)=>r).filter(r=>r!==S.r&&rate(r)>0),r=l[Math.floor(R()*l.length)];if(r===undefined){convT=5;return}const g=vehicle(r===4?0:r);g.rotation.y=PI;g.scale.setScalar(.85);sc.add(g);conv={g,r,x:27,t:0}}return}
 const c=conv;if(c.x>6.5||c.done)c.x-=dt*10;else{c.x=6.5;c.t+=dt;if(c.t>.5){c.done=true;floatT('Convoi : '+RG[c.r].n.toLowerCase(),c.x,14);spark(c.x,1.8,14,['#58c764','#ffc531'],16,3,5,.9,.9);if(dist(S,{x:c.x,z:14})<14)beep(784,.2,'square',.035,1175);}}
 c.g.position.set(c.x,0,13.95);if(c.x<-30)convEnd()};
const convEnd=()=>{if(conv){sc.remove(conv.g);conv=null}convT=9};
const income=()=>14*RG[S.r].m*base()+(bizSec+netSec)/(boost>0?2:1);
const surprise=(dt)=>{if(boost>0){boost-=dt;if(boost<=0){boost=0;bizT=0}}if(frenzy>0)frenzy-=dt;else combo=Math.max(0,combo-dt*.022);
 if(gotT>0){gotT-=dt;if(gotT<=0){floatT('+'+fmt(got));got=0}}
 const g=gift;if(!g.on){if(BK('port1',0)&&(g.t-=dt)<=0){g.on=true;g.life=45;g.x=-5+R()*10;g.z=R()*6.5;g.y=16;toast('Un colis tombe du ciel !')}}else{g.y=Math.max(0,g.y-dt*4.5);g.life-=dt;if(g.y<.6&&dist(g,S)<1.5&&!$('sGift').classList.contains('on')){giftEnd();offer()}else if(g.life<0)giftEnd()}
 g.g.visible=g.on;if(g.on){g.g.position.set(g.x,g.y,g.z);g.p.visible=g.y>0;g.g.rotation.y=g.y*.3}};
const giftEnd=()=>{gift.on=false;gift.g.visible=false;gift.t=300+R()*180};
const offer=daily=>{const k=daily?1+Math.min(S.streak,7)*.5:1,v=Math.round(income()*50*k);stop();sheet('sGift');$('giT').textContent=daily?'Cadeau du jour':'Colis surprise';$('giP').textContent=daily?'Jour '+S.streak+'. Le cadeau grossit chaque jour où tu reviens, et rater un jour ne te fait rien perdre.':'Choisis ta récompense.';$('giA').textContent='+'+fmt(v);const m=daily?180:75;$('giB').textContent='Gains doublés pendant '+(daily?'3 min':'75 s');
 const end=f=>()=>{f();sheet();did('gift');spark(S.x,1.5,S.z,FEST,40,5,7,1.1,1);beep(700,.35,'square',.05,1500);save(true)};$('giA').onclick=end(()=>{S.money+=v;floatT('+'+fmt(v))});$('giB').onclick=end(()=>{boost+=m;bizT=0;toast('Gains doublés !')})};
const daily=()=>{const d=new Date(),k=[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');if(S.day===k||!BK('port1',0))return;S.day=k;S.streak++;dirty=true;offer(true)};
const floatT=(t,x=S.x,z=S.z)=>{const e=document.createElement('div');e.className='fl';e.textContent=t;v3.set(x,2.4,z).project(cam);e.style.left=clamp((v3.x+1)/2*W,90,W-90)+'px';e.style.top=clamp((1-v3.y)/2*H,230,H-110)+'px';document.body.append(e);setTimeout(()=>e.remove(),1000);const m=$('money');m.classList.remove('bump');void m.offsetWidth;m.classList.add('bump')};
const step=dt=>{look();
 time+=dt;S.time+=dt;S.money+=netSec*dt;if(S.pot){S.money+=S.pot;S.pot=0}if(S.test)S.money+=S.tps*dt;bizT-=dt;if(bizT<=0){bizT=1;netSec=0;RG.forEach((_,r)=>netSec+=rate(r));netSec-=here();bizSec=bizAll();if(netSec)dirty=true;checkT();if(!S.con)newCon();if(BK('port1',0)&&(!S.mi||S.mi.day!==today()))newMis();if(bizSec)dirty=true}S.money+=bizSec*dt;
 /* joueur */
 const sp=UP.boots.v[S.up.boots]*(frenzy>0?1.3:1),mg=Math.min(1,Math.hypot(stick.x,stick.z)),mv=mg>.12;
 if(mv){S.x+=stick.x*sp*dt;S.z+=stick.z*sp*dt}
 S.x=clamp(S.x,-26,26);S.z=clamp(S.z,openR(S.r+1)&&S.r<LAST?-40:-32,S.r?20:16.5);
 if(S.z<-35.2)cross(1);else if(S.z>17.2)cross(-1);
 let best,bd=1.75;
 const push=(x,z,r)=>{const dx=S.x-x,dz=S.z-z,d=Math.hypot(dx,dz);if(d<r&&d>.001){S.x=x+dx/d*r;S.z=z+dz/d*r}};
 for(const t of trees){
  if(!t.alive||(t.g!==undefined&&t.g<.9))continue;
  push(t.x,t.z,t.big?1.35:.72);const d=dist(t,S)-(t.big?.7:0);if(d<bd){bd=d;best=t}}
 if(BK('mill'))push(-9*Z.f,1.8,1.75);if(BK('shop'))push(9*Z.f,.8,1.75);for(const p of PADS)if(p.biz!==undefined&&B(p.id))push(p.x,p.z-.9,2.2);
 if(Math.abs(S.x)<2.5&&S.z>8.75&&S.z<10.5)S.z=S.z<9.6?8.75:10.5;
 if(!(jet>0)&&Math.abs(S.x)<(CR?4.8:3.2)&&Math.abs(S.z+25)<1.3)S.z=S.z>-25?-23.7:-26.3;
 const lv=S.up[TK(CR)],saw=lv>1;const ax=AXE(CR);me.axe.visible=!saw&&ax;me.saw.visible=saw&&ax;me.pick.visible=!saw&&!ax;me.drill.visible=saw&&!ax;
 let act;if(best){chopT-=dt;swing+=dt;if(chopT<=0){chopT=SPD[lv]*(frenzy>0?.6:1);swing=0;const dm=DMG[lv]*(frenzy>0?2:1);hit(best,dm,me);if(MANY[lv]>1){multi=true;let n=MANY[lv]-1;for(const t of trees){if(!n)break;if(t!==best&&t.alive&&!(t.g!==undefined&&t.g<.9)&&dist(t,S)<REACH[lv]){hit(t,dm,me);n--}}multi=false}}act=saw?-1.4+Math.sin(time*60)*.05:-2.3+Math.min(1,swing/SPD[lv]*2.5)*1.5;if(!mv)face(me.g,best.x-S.x,best.z-S.z,dt)}else chopT=Math.min(chopT,.12);
 if(mv)face(me.g,stick.x,stick.z,dt);
 me.g.position.x=S.x;me.g.position.z=S.z;mount();walk(me,dt,mv,S.carry.length>0,act);if(rideOn){me.g.position.y=.33;me.l[0].rotation.x=me.l[1].rotation.x=-1.2;if(mv&&R()<dt*14)spark(S.x-Math.sin(me.g.rotation.y)*.7,.25,S.z-Math.cos(me.g.rotation.y)*.7,'#d9c9a8',1,.5,.8,.5,.8,1)}
 /* ramassage */
 for(let i=ground.length-1;i>=0;i--){const g=ground[i];g.t+=dt;if(g.t>.35&&S.carry.length<cap()&&dist(g,S)<(frenzy>0?4.5:1.9)){ground.splice(i,1);S.carry.push(g.ty);flyTo(g.ty,g,S,.2,1);beep(420+S.carry.length*18,.05,'sine',.06);dirty=true}}
 CHESTS.forEach((c,i)=>{const id=CR*10+i;if(!S.chest.includes(id)&&dist(c,S)<1.6){S.chest.push(id);S.money+=c.v;toast('Coffre caché : +'+fmt(c.v));beep(700,.3,'square',.05,1400);dirty=true}chests[i].visible=!S.chest.includes(id)});
 pet(dt);surprise(dt,mv);convoy(dt);
 /* zones */
 xferT-=dt;if(xferT<=0){xferT=.065;
  // Dépôt : DEP objets à la fois. Le comptoir prend le premier objet qui passe en partant du dessus, pour ne jamais bloquer sur l'ordre du sac.
  const DEP=2;if(dist(S,CNT)<1.35){const best=BEST();for(let n=0;n<DEP;n++){let i=S.carry.length-1;while(i>=0&&best.includes(S.carry[i])&&S.stock[S.carry[i]]>=stockMax)i--;if(i<0)break;const ty=S.carry.splice(i,1)[0];if(!best.includes(ty)){S.cash[CR]+=ITEMS[ty].p*mult();S.sold++;flyTo(ty,S,CASH)}else{S.stock[ty]++;flyTo(ty,S,{x:0,z:9.5},1.2,1);beep(300,.04,'sine',.05)}dirty=true}}
  for(const k in ST)if(B(k)){const s=ST[k],q=S.st[k];
   if(dist(S,s.i)<1.3)s.inp.forEach((ty,j)=>{let n=0;while(n<DEP&&(s.k==='mill'||q[j*2]<40)&&takeFrom(S.carry,ty)){q[j*2]++;n++;flyTo(ty,S,s.i)}if(n){beep(300,.04,'sine',.05);dirty=true}});
   if(dist(S,s.o)<1.3&&q[1]>0&&S.carry.length<cap()){q[1]--;S.carry.push(s.out);flyTo(s.out,s.o,S);beep(420,.04,'sine',.05);dirty=true}}
  if(S.cash[CR]>0&&dist(S,CASH)<1.5){const n=Math.min(S.cash[CR],Math.max(2*RG[CR].m,Math.ceil(S.cash[CR]/12)));S.cash[CR]-=n;S.money+=n;got+=n;gotT=.35;flyTo('bill',CASH,S);beep(880,.04,'square',.025);dirty=true}}
  if(jet>0)jet+=dt;
 for(const p of PADS)if(open(p)&&!p.left&&!mv&&dist(S,p)<1.25&&S.money>0){const pd=S.paid[p.id]||0,n=Math.min(S.money,p.c-pd,Math.max(1,p.c*dt/1.3));S.money-=n;S.paid[p.id]=pd+n;if(R()<.3){flyTo('bill',S,p,1,0);beep(500+pd/p.c*500,.04,'square',.025)}dirty=true;if(p.c-S.paid[p.id]<.01){S.money=Math.round(S.money);build(p);break}}
 for(const r of seen){use(r);work(dt)}use(S.r);growT+=dt;if(growT>=2){zones.forEach((_,r)=>{use(r);regrow(growT)});use(S.r);growT=0}};
/* Ce qui tourne tout seul dans une région visible */
const work=dt=>{
 for(const t of trees){
  if(t.sh>0){t.sh-=dt;if(t.sh<0)t.sh=0;setTree(t)}
  if(t.fall>0){t.fall-=dt*2.2;if(t.fall<=0)t.fall=0;setTree(t)}
  if(!t.nur&&t.alive&&t.g!==undefined){t.g+=dt/10;if(t.g>=1)t.g=undefined;setTree(t)}
  if(t.nur&&BK('nursery')){if(!t.alive&&t.re>0){t.re-=dt;if(t.re<=0){t.re=0;t.alive=true;t.hp=3;t.g=.05}}else if(t.alive&&t.g<1){t.g=Math.min(1,t.g+dt/7);setTree(t)}}
 }
 if(!openR(CR))return;
 if(BK('seller')&&S.cash[CR]>0){S.money+=S.cash[CR];S.cash[CR]=0;dirty=true}
 /* machines */
 for(const k in ST)if(B(k)){const s=ST[k],q=S.st[k];if(s.sup){s.sT=(s.sT||0)+dt*(BK('shop2')?2:1);if(s.sT>1){s.sT=0;if(q[2]<40){q[2]++;flyTo(s.sup,{x:s.i.x*2.4,z:-6},{x:s.i.x+s.p2[0],z:s.i.z+s.p2[1]},6,.4)}}}if(s.inp.every((_,j)=>q[j*2]>=s.need[j])&&q[1]<40){s.c+=dt*(BK(s.k+'2')?2:1);if(s.c>=s.t){s.c=0;s.inp.forEach((_,j)=>q[j*2]-=s.need[j]);q[1]+=s.give}}}
 const mk=Object.keys(ST)[0],sk2=Object.keys(ST)[1],MQ=S.st[mk],SQ=S.st[sk2],tv=UP.team.v[S.up.team];if(MQ[0]&&BK('mill'))bld.blade.rotation.y+=dt*(CR?5:18);
 if(CR===S.r&&S.r&&BK('mill')&&MQ[0]&&R()<dt*7){const m=P('mill');spark(m.x+.9,3.8,m.z-.5,['#f4eee6','#d9d3cf'],1,.3,1.3,2.2,2.1,-.3)}
 /* employés */
 for(const w of workers){let mvw=true,a;w.c-=dt*(tv-1);
  if(w.k==='jack'){
   if(w.l.length>=6||(w.drop&&w.l.length)){w.drop=1;if(go(w,{x:-9.8*Z.f,z:4.6},3.6*tv,dt)){mvw=false;w.c-=dt;const j=Math.max(0,ST[mk].inp.indexOf(w.l[w.l.length-1]))*2;if(w.c<=0&&(MQ[j]<60||ST[mk].inp.length>1)){w.c=.1;MQ[j]++;flyTo(w.l.pop(),w,ST[mk].i)}}}
   else{w.drop=0;if(!w.t||!w.t.alive||w.t.g<1){w.t=null;let d=1e9;const rw=RG[CR].raw,lo=rw.length>1?(MQ[0]<=MQ[2]?rw[0]:rw[1]):rw[0];for(let i=NUR;i<N;i++){const t=trees[i];if(t.alive&&t.it===lo&&t.g>=1&&!workers.some(o=>o!==w&&o.t===t)&&dist(t,w)<d){d=dist(t,w);w.t=t}}}
    if(!w.t)mvw=false;else if(go(w,{x:w.t.x+.75,z:w.t.z+.5},3.6*tv,dt)){mvw=false;face(w.u.g,w.t.x-w.x,w.t.z-w.z,dt);w.c-=dt;a=-2.3+(1-clamp(w.c/.55,0,1))*1.5;if(w.c<=0){w.c=.55;if(hit(w.t,1,w)){w.l.push(w.t.it,w.t.it,w.t.it);w.t=null}}}}
  }else{
   if(!w.job&&!w.l.length){const o=[];if(BK('shop')&&SQ[1]>0)o.push([sk2,SQ[1]*3]);if(MQ[1]>0)o.push([mk,MQ[1]]);o.sort((x,y)=>y[1]-x[1]);const other=workers.find(q=>q!==w&&q.k==='porter'&&q.job);const j=o.find(x=>!other||other.job!==x[0])||o[0];if(j)w.job=j[0]}
   if(w.job){const s=ST[w.job],q=S.st[w.job];if(go(w,{x:s.o.x,z:s.o.z+.7},4*tv,dt)){mvw=false;w.c-=dt;if(w.c<=0){w.c=.1;if(q[1]>0&&w.l.length<8){q[1]--;w.l.push(s.out);flyTo(s.out,s.o,w)}else{w.to=w.job===mk&&BK('shop')&&SQ[0]<14?'shop':'cnt';w.job=null}}}}
   else if(w.l.length){const ty=w.l[0];if(w.to==='shop'&&SQ[0]>=40)w.to='cnt';const d=w.to==='shop'?ST[sk2].i:{x:CNT.x-.9,z:CNT.z};if(go(w,d,4*tv,dt)){mvw=false;w.c-=dt;if(w.c<=0){w.c=.09;if(w.to==='shop'){SQ[0]++;w.l.pop();flyTo(ty,w,ST[sk2].i)}else if(S.stock[ty]<stockMax){S.stock[ty]++;w.l.pop();flyTo(ty,w,{x:0,z:9.5})}}}}
   else mvw=false}
  w.u.g.position.x=w.x;w.u.g.position.z=w.z;walk(w.u,dt,mvw,w.l.length>0,a)}
 /* clients */
 const best2=BEST(),pick=()=>best2.find(t=>S.stock[t]>0);
 custT-=dt;const wait=cust.filter(c=>!c.out);if(custT<=0&&wait.length<5){custT=(1.6+R()*1.2)/(BK('van2')?1.6:1);const u=person(['#6b8fd6','#e6a13a','#9a5fb0','#4aa38a','#e87b8a'][Math.floor(R()*5)],['#4a2817','#fff3d9','#33415c'][Math.floor(R()*3)],false,Z.G);const vip=R()<.045&&BK('seller');if(vip){Z.G.remove(u.g);const w=person('#ffc531','#ffe45c',false,Z.G);u.g=w.g;u.l=w.l;u.arms=w.arms}cust.push({vip,u,x:-24,z:13.2,l:[],w:2+Math.floor(R()*4),c:.2})}
 cust.forEach(c=>{let m=true;if(c.out){if(go(c,{x:26,z:12.7},3.4,dt))c.dead=1}else{const i=wait.indexOf(c);if(go(c,{x:-i*1.1,z:11.3+(i?.4:0)},3.4,dt)){m=false;face(c.u.g,0,-1,dt);if(i===0){c.c-=dt;if(c.c<=0){c.c=.16;const ty=c.l[0]||pick();if(ty&&S.stock[ty]>0&&c.l.length<c.w){S.stock[ty]--;c.l.push(ty);flyTo(ty,{x:0,z:9.6},c)}else if(c.l.length){pay(c.l,c.vip?6:1);if(c.vip&&CR===S.r){S.vip++;spark(c.x,1.6,c.z,'#ffc531',26,4,6,1,.9);toast('Client VIP : payé 6 fois plus !')}c.out=1}}}}}
  c.u.g.position.x=c.x;c.u.g.position.z=c.z;walk(c.u,dt,m,c.l.length>0)});
 cust=cust.filter(c=>{if(c.dead){c.u.g.parent.remove(c.u.g);}return !c.dead});
 /* camionnettes */
 if(BK('van')){vanT-=dt;if(vanT<=0&&!vans.length){vanT=BK('van2')?5:11;const g=vehicle(CR);g.position.set(-28,0,15.3);Z.G.add(g);vans.push({g,x:-28,l:[],t:0,c:0})}}
 for(const v of vans){if(!v.out&&v.x<2)v.x=Math.min(2,v.x+dt*9);else if(!v.out){v.t+=dt;v.c-=dt;if(v.c<=0){v.c=.09;const ty=pick();if(ty&&v.l.length<(BK('van2')?28:16)){S.stock[ty]--;v.l.push(ty);flyTo(ty,{x:0,z:9.6},{x:1,z:15.3})}}if(v.l.length>=(BK('van2')?28:16)||(v.t>5&&v.l.length)){pay(v.l);v.out=1}}else v.x+=dt*10;v.g.position.x=v.x;if(CR===4){const h=Math.max(0,v.x-8);v.g.position.y=h*.35;v.g.rotation.z=h?.25:0}}
 vans=vans.filter(v=>{if(v.x>30){v.g.parent.remove(v.g);}return v.x<=30});
};
const pay=(l,k=1)=>{const v=l.reduce((n,t)=>n+ITEMS[t].p,0)*mult()*k;if(CR===S.r||!auto(CR))S.cash[CR]+=v;S.sold+=l.length;did('sell',l.length);if(CR===S.r&&dist(S,CNT)<6)floatT('+'+fmt(v),CASH.x,CASH.z);conAdd(l);beep(988,.08,'square',.03);if(CR===S.r)setTimeout(()=>beep(1319,.12,'square',.03),70);dirty=true};

/* ---------- Affichage ---------- */
const lab={},v3=new T.Vector3();let W=1,H=1;const hbox={l:0,lb:0,r:1e4,rb:0,b:0};
const label=(id,x,y,z,a,b)=>{let e=lab[id];if(!e){const d=document.createElement('div'),n=document.createElement('b'),s=document.createElement('span');d.append(n,s);$('labels').append(d);e=lab[id]={d,n,s}}e.on=true;v3.set(x,y,z).project(cam);const X=(v3.x+1)/2*W,Y=(1-v3.y)/2*H,vis=v3.z<1&&X>-60&&X<W+60&&Y>70&&Y<H+30&&!(X<hbox.l+50&&Y<hbox.lb+16)&&!(X>hbox.r-40&&Y<hbox.rb+16)&&Y<H-hbox.b;e.d.style.display=vis?'':'none';if(vis)e.d.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`;if(e.a!==a)e.n.textContent=e.a=a;if(e.b!==b)e.s.textContent=e.b=b};
const cp={x:0,z:5};let pxT='',hudT=0,tg0={s:''};
const skyC=new T.Color();
const draw=dt=>{
 const k=calm?1:Math.min(1,dt*7);cp.x+=(S.x-cp.x)*k;cp.z+=(S.z-cp.z)*k;/* plus l'écran est large, plus la caméra se rapproche */const f=clamp(1.5-(W/H-.5)*.75,H<460?.85:1.08,1.5);cam.position.set(cp.x,14.5*f,cp.z+10.5*f);cam.lookAt(cp.x,0,cp.z-.6);if(shake>0){shake-=dt;if(!calm){cam.position.x+=(R()-.5)*shake*.7;cam.position.y+=(R()-.5)*shake*.5}}cam.updateMatrixWorld();
 sun.position.set(cp.x-9,20,cp.z+7);sun.target.position.set(cp.x,0,cp.z);
 for(const k in IM)IM[k].count=0;
 for(const r of seen){use(r);
  for(const g of ground)put(g.ty,g.x,.16+Math.max(0,Math.sin(Math.min(1,g.t*2.6)*PI))*.8,g.z,g.a);
  workers.forEach(w=>load(w.u,w.l));cust.forEach(c=>load(c.u,c.l));
  for(const k in ST)if(B(k)){ST[k].inp.forEach((ty,j)=>pile(ty,S.st[k][j*2],ST[k].i.x+j*ST[k].p2[0],ST[k].i.z+j*ST[k].p2[1]));pile(ST[k].out,S.st[k][1],ST[k].o.x,ST[k].o.z)}
  let sx=-1.6;for(const t of BEST()){for(let i=0;i<Math.min(S.stock[t],12);i++)put(t,sx,1.1+Math.floor(i/2)*IH[t],9.45+(i%2)*.4);sx+=CR===2?.85:1.05}
  for(let i=0;i<Math.min(120,Math.ceil(S.cash[CR]/3/RG[CR].m));i++)put('bill',CASH.x+(i%2-.5)*.56,.06+Math.floor(i/6)*.08,CASH.z+(Math.floor(i/2)%3-1)*.33);
  fly=fly.filter(f=>{f.t+=dt*4;const t=Math.min(1,f.t);put(f.ty,f.a.x+(f.b.x-f.a.x)*t,f.ay+(f.by-f.ay)*t+Math.sin(t*PI)*1.1,f.a.z+(f.b.z-f.a.z)*t,t*5);return f.t<1})}
 use(S.r);load(me,S.carry);drawBits(dt);dress();{const d=(Math.cos(S.time/420*PI*2)+1)/2,n=1-d;sun.color.setRGB(1,.6+.28*d,.36+.3*d);sun.intensity=.4+.24*d;hemi.intensity=.52+.09*d;hemi.color.setRGB(1-.22*n,.95-.13*n,.82+.18*n);skyC.set(RG[S.r].sky).multiplyScalar(.72+.28*d)}sc.background.lerp(skyC,k*.35);sc.fog.color.copy(sc.background);
 for(const k in IM)IM[k].instanceMatrix.needsUpdate=true;
 ring.position.set(S.x,.06,S.z);
 for(const p of PADS)if(p.f.visible)p.f.scale.setScalar(Math.max(.001,Math.sqrt((S.paid[p.id]||0)/p.c)));
 if(!CR&&BK('train'))train.position.x=calm?0:Math.sin(time*.8)*.35;if((CR===3||CR===7)&&BK('train'))train.rotation.z=calm?0:Math.sin(time)*.03;if(train.spin&&BK('train')&&!calm)train.spin.rotation.y=time*train.sv;if(jet>0&&train.rk){const j=Math.max(0,jet-1.2);train.rk.position.y=j*j*1.6;if(jet>9)endJet()}else if(jet>0){const j=Math.max(0,jet-1.2);train.position.set(j*j*2.2,Math.max(0,j*j*1.1-1),-25);train.rotation.z=Math.min(.35,j*.15);if(jet>9)endJet()}
 const o=tg0.o;arrow.visible=!!o;comp.visible=!!o&&dist(o,S)>4;
 if(o){arrow.position.set(o.x,(o.hp?4.3*o.s:2.3)+(calm?0:Math.sin(time*5)*.2),o.z);arrow.rotation.y=time*2;const a=Math.atan2(o.x-S.x,o.z-S.z);comp.position.set(S.x+Math.sin(a)*1.3,.15,S.z+Math.cos(a)*1.3);comp.rotation.set(PI/2,0,-a,'YXZ');comp.rotation.set(PI/2,a,0,'YXZ')}
 for(const k in lab)lab[k].on=false;
 for(const p of PADS)if(open(p)&&dist(p,S)<(p.k==='train'?8:17))label(p.id,p.x,.1,p.z+(dist(p,S)<1.7?2:0),p.n,p.left?'Encore '+p.left+' '+RG[CR].nodes+(p.left>1&&!/s$|x$/.test(RG[CR].nodes)?'s':''):fmt(Math.ceil(p.c-(S.paid[p.id]||0))));
 for(const k in ST)if(B(k)){const s=ST[k],q=S.st[k];label(k+'i',s.i.x,.1,s.i.z+1.5,ITEMS[s.inp[0]].n,s.inp[1]?q[0]+' + '+q[2]+' '+ITEMS[s.inp[1]].n.toLowerCase():q[0]+'');if(q[1])label(k+'o',s.o.x,.1,s.o.z+1.5,ITEMS[s.out].n,q[1]+'')}

 for(const p of PADS)if(p.biz!==undefined&&B(p.id)&&dist(p,S)<14)label('b'+p.k,p.x,.1,p.z+2.6,p.n,'Niveau '+S.biz[p.id]);
 for(const c of cust)if(c.vip&&!c.out)label('vip',c.x,2.1,c.z,'VIP','');if(conv&&!conv.done)label('conv',conv.x,2.9,13.95,'Convoi',RG[conv.r].n);if(gift.on)label('gift',gift.x,gift.y+(gift.y>0?3.8:1.7),gift.z,'Colis','');
 label('cnt',CNT.x,.1,CNT.z-1.4,'Vente','');if(S.cash[CR])label('cash',CASH.x+.2,.1,CASH.z+1.3,fmt(S.cash[CR]),'');
 if(legend.alive&&dist(legend,S)<9)label('leg',legend.x,.2,legend.z+2,RG[CR].big,Math.ceil(legend.hp/legend.max*100)+' %');
 for(const k in lab)if(!lab[k].on)lab[k].d.style.display='none';
 hudT-=dt;if(hudT<=0){hudT=.12;tg0=target();{const a=$('hl').getBoundingClientRect(),g=$('goal').getBoundingClientRect();hbox.l=a.right;hbox.lb=a.bottom;hbox.r=g.left;hbox.rb=g.bottom;hbox.b=H-$('bTool').getBoundingClientRect().top+4}$('money').textContent=fmt(S.money);$('goal').textContent=tg0.s;{{const near=dist(S,CNT)<3.6;$('px').hidden=!near;if(near){const g=RG[S.r],k=mult(),t='<b>Prix de vente</b>'+[...g.raw,g.mid,g.fin,g.rare].map(i=>`<span><i style="background:${ICOL[i]}"></i>${ITEMS[i].n} <em>${fmt(ITEMS[i].p*k)}</em></span>`).join('');if(pxT!==t)$('px').innerHTML=pxT=t}}const a=perSec();$('sec').hidden=a<1;$('sec').textContent='+'+fmt(a)+' par seconde'}$('cbB').style.width=(frenzy>0?frenzy/10:combo)*100+'%';$('cb').classList.toggle('hot',frenzy>0);$('cbT').textContent=frenzy>0?'Frénésie !':'Frénésie';$('bo').hidden=boost<=0;{const q=Object.keys(S.due).length>0;$('bEmp').classList.toggle('dot',q);$('jTro').classList.toggle('dot',q)}$('bTool').classList.toggle('dot',(TL().some(k=>{const c=nx(k);return c&&S.money>=c})));$('bBiz').classList.toggle('dot',Object.keys(S.biz).some(id=>{const[k,r]=id.split('_'),b=bInfo(+r||0,k==='bizB'?1:0);return b.l<BMAX&&S.money>=b.cost}));if(boost>0)$('bo').textContent='Gains ×2 : '+Math.ceil(boost)+' s';const n=S.carry.length;$('bag').textContent=(n>=cap()?'Sac plein ':'Sac ')+n+'/'+cap();$('bag').classList.toggle('full',n>=cap());if($('sTool').classList.contains('on'))tools(true);if($('sBiz').classList.contains('on'))shops(true)}
 ren.render(sc,cam)};

/* ---------- Menus ---------- */
const TL=()=>[TK(S.r),'bag','boots','team','dog'];
// Prix du prochain niveau, ou 0 s'il n'y en a plus ou s'il faut d'abord ouvrir un autre monde (need)
const need=k=>{const r=k==='axe'?0:/^t\d+$/.test(k)?+k.slice(1):-1,l=S.up[k]+1;return r>=0&&l>3&&l<UP[k].l.length&&!openR(r+l-3)?r+l-3:0},nx=k=>need(k)?0:UP[k].c[S.up[k]+1]||0;
// Meilleur engin accessible dans un monde déjà dépassé : achat direct, au prix de tous les niveaux qui manquent
const top0=()=>{const k=TK(S.r),u=UP[k],l0=S.up[k];let l=u.l.length-1;while(l>3&&!openR(S.r+l-3))l--;if(l<4||l<l0+2)return null;let c=0;for(let i=l0+1;i<=l;i++)c+=u.c[i];return{k,l,c}};
const VER='27 décembre, n° 9';$('ver').textContent='Version du '+VER;
const tools=upd=>{const M=top0();if(!upd)$('tools').innerHTML=(M?`<div class="row"><span><b>${UP[M.k].l[M.l]}</b><small>Le meilleur engin pour ce monde : coupe ${MANY[M.l]} à la fois</small></span><button class="btn" id="u-max">${fmt(M.c)}</button></div>`:'')+TL().map(k=>{const u=UP[k],l=S.up[k],n=l+1<u.l.length,w=need(k);return`<div class="row"><span><b>${u.n}</b><small>${u.l[l]}${n?' → '+u.l[l+1]+(l>2&&k===TK(S.r)?' : coupe '+MANY[l+1]+' à la fois':''):''}${w?'<br>Se débloque en ouvrant '+RG[w].to:''}</small></span><button class="btn" id="u-${k}">${w?'Bloqué':n?fmt(u.c[l+1]):'Au max'}</button></div>`}).join('');
 if(M&&$('u-max'))$('u-max').disabled=S.money<M.c;for(const k of TL()){const c=nx(k);$('u-'+k).disabled=!c||S.money<c}};
$('tools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='u-max'){const M=top0();if(!M||S.money<M.c)return;S.money-=M.c;S.up[M.k]=M.l;beep(600,.3,'square',.05,1600);toast(UP[M.k].l[M.l]+' !');tools();save(true);return}const k=b.id.slice(2),c=nx(k);if(!c||S.money<c)return;S.money-=c;S.up[k]++;beep(600,.2,'square',.05,1200);tools();save(true)});
const emp=()=>{testUI();$('emp').innerHTML=`<div class="row"><span><b>${pct()} % en ${hm(S.time)}</b><small>Ton score, à comparer avec tes amis</small></span><button class="btn" id="cp">Copier</button></div>`+RG.map((g,r)=>{const o=openR(r),n=padsOf(r).filter(p=>p.biz===undefined&&B(p.id)).length;return`<div class="row ${n===15?'done':''}"><span><b>${g.n}</b><small>${g.d}</small><em>${o?(n===15?'Terminé':n+' sur 15')+(S.split[r]!==undefined?', route ouverte à '+hm(S.split[r]):'')+(rate(r)&&r!==S.r?', envoie '+fmt(rate(r))+' par seconde':''):'Termine '+RG[r-1].to+' d’abord'}</em></span>${o?`<button class="btn" data-go="${r}" ${r===CR?'disabled':''}>${r===CR?'Tu y es':'Y aller'}</button>`:''}</div>`}).join('')+(netSec>=1?`<div class="row"><span><b>Tes équipes</b><small>Les régions où tu n’es pas travaillent seules et financent la suite. Leurs envois triplent à chaque nouvelle région ouverte.</small></span><b>+${fmt(netSec)}/s</b></div>`:'')+`<div class="row"><span><b>Objets vendus</b></span><b>${S.sold.toLocaleString('fr-FR')}</b></div>`+(BK('train',LAST)?`<div class="row"><span><b>Nouvel empire</b><small>Tu repars de la forêt, tous tes gains sont multipliés par ${S.stars+2}</small></span><button class="btn" id="neo">Recommencer</button></div>`:'');{const n=Object.keys(S.due);$('troA').hidden=n.length<2;$('troA').textContent='Tout récupérer : '+fmt(n.reduce((a,i)=>a+S.due[i],0))}$('tro').innerHTML=[...TRO].sort((a,b)=>(b.id in S.due)-(a.id in S.due)).map(t=>{const d=S.tro.includes(t.id),w=S.due[t.id];return`<div class="row ${d?'done':''}"><span><b>${t.n}</b><small>${t.d}${d?'':'. Prime : '+fmt(prime(t))}</small><i class="bar"><u style="width:${d?100:Math.min(100,t.v()/t.q*100)}%"></u></i></span>${w?`<button class="btn" data-t="${t.id}">+${fmt(w)}</button>`:`<em>${d?'Gagné':Math.min(t.v(),t.q).toLocaleString('fr-FR')+' sur '+t.q.toLocaleString('fr-FR')}</em>`}</div>`}).join('');$('mu').textContent=S.mus?'Oui':'Non';{const got=Object.keys(S.col).length;$('colP').textContent=got+' sur '+COL.length*6+'. Tu peux trouver un objet rare à chaque arbre ou rocher abattu. Une série complète augmente tes gains de 10 %.';$('col').innerHTML=COL.map((l,r)=>openR(r)?`<h3>${RG[r].n}</h3><div class="grid">`+l.map((n,i)=>{const c=S.col[r+'_'+i];return`<div class="it ${c?'ok':''}"><i style="background:${c?ICOL[[RG[r].raw[0],RG[r].mid,RG[r].fin,RG[r].van&&RG[r].rare,'classic','gem'][i]]:'#dfcda9'}"></i>${c?n:'?'}${c>1?' ×'+c:''}</div>`}).join('')+'</div>':'').join('')}$('fits').innerHTML=FIT.map((f,i)=>{const o=S.tro.length>=f[3];return`<button class="fit" data-f="${i}" ${o?'':'disabled'} aria-pressed="${S.fit===i}"><i style="background:linear-gradient(${f[2]} 34%,${f[1]} 34%)"></i><b>${f[0]}</b><small>${S.fit===i?'Portée':o?'Mettre':f[3]+' trophées'}</small></button>`}).join('');$('trn').textContent=S.tro.length+' sur '+TRO.length+'. Chaque trophée te donne une prime et augmente tes gains de 2 %.';$('snd').textContent=S.mute?'Non':'Oui';$('rst').textContent='Effacer'};
const neo=()=>{const s=S.stars+1,m=S.mute;start({...fresh(),stars:s,mute:m,test:S.test,tps:S.tps});save(true);sheet();$('fin').classList.remove('on');toast('Nouvel empire : gains multipliés par '+(s+1)+' !')};
$('emp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='cp'){const t='La Clairière : '+pct()+' % en '+hm(S.time)+', '+S.tro.length+' trophées'+(S.stars?', empire n° '+(S.stars+1):'')+(S.test?' (partie de test)':'')+'. Tu fais mieux ?';navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(()=>b.textContent='Copié',()=>toast(t)):toast(t);return}if(b.id==='neo'){if(b.textContent==='Recommencer')b.textContent='Sûr ?';else neo();return}const r=+b.dataset.go;if(openR(r)){sheet();enter(r)}});
const finale=()=>{if(!BK('train',LAST))return;const h=Math.floor(S.time/3600),m=Math.floor(S.time/60)%60;$('fint').textContent='D’une vieille hache à un palais sur ton île privée, en '+(h?h+' h ':'')+m+' min de jeu et '+S.sold.toLocaleString('fr-FR')+' objets vendus.';$('fin').classList.add('on')};
$('fits').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;S.fit=+b.dataset.f;emp();save(true)});
$('finc').onclick=()=>$('fin').classList.remove('on');$('finn').onclick=neo;
const sheet=id=>{for(const s of['sTool','sEmp','sBiz','sGift'])$(s).classList.toggle('on',s===id&&!$(s).classList.contains('on'));if(id)$(id).scrollTop=0;if(id==='sTool')tools();if(id==='sEmp')emp();if(id==='sBiz')shops()};
$('bTool').onclick=()=>sheet('sTool');const shops=upd=>{const L=[];RG.forEach((g,r)=>{if(openR(r))for(const i of[0,1])L.push({...bInfo(r,i),r})});const c=S.con;
 if(!upd||shops.n!==L.length){shops.n=L.length;$('biz').innerHTML='<div class="row"><span><b>Contrat</b><small id="conT"></small><i class="bar"><u id="conB"></u></i></span><button class="btn alt" data-c="1">Changer</button></div>'+L.map(b=>`<div class="row"><span><b>${b.n}</b><small id="t-${b.id}"></small></span><button class="btn" id="b-${b.id}" data-b="${b.r},${b.id.startsWith('bizB')?1:0}"></button></div>`).join('')}
 $('conT').textContent=c?`Vendre ${c.n} × ${ITEMS[c.ty].n} : ${Math.min(c.got,c.n)} sur ${c.n}. Prime : ${fmt(c.v)}`:'Embauche un porteur pour recevoir des contrats.';$('conB').style.width=c?c.got/c.n*100+'%':'0';$('bizR').textContent=bizSec?'Ils te rapportent '+fmt(bizSec)+' par seconde.':'Achète un commerce au bord du chemin, puis améliore-le ici.';
 $('mis').innerHTML=S.mi?S.mi.l.map(m=>{const d=m.got>=m.n;return`<div class="row ${d?'done':''}"><span><b>${MIS[m.t][0].replace('#',m.n)}</b><i class="bar"><u style="width:${m.got/m.n*100}%"></u></i></span><em>${d?'Réussie':m.got+' sur '+m.n}</em></div>`}).join(''):'<div class="row">Embauche un porteur pour recevoir des missions.</div>';$('misP').textContent='Prime par mission : '+fmt(income()*120)+'. Les trois réussies : un objet rare garanti. Nouvelles missions demain.';
 for(const b of L){const e=$('b-'+b.id);$('t-'+b.id).textContent=b.l?`Niveau ${b.l} : ${fmt(b.inc*mult())} par seconde`+(b.l<BMAX?` → ${fmt(b.next*mult())}`:''):'À acheter sur la map : '+RG[b.r].n;e.textContent=!b.l?'À ouvrir':b.l>=BMAX?'Au max':fmt(b.cost);e.disabled=!b.l||b.l>=BMAX||S.money<b.cost}};
const lvl=(r,i)=>{const b=bInfo(r,i);if(!b.l||b.l>=BMAX||S.money<b.cost)return false;S.money-=b.cost;S.biz[b.id]++;bizT=0;if(r===S.r&&!calm)pops.push({o:bld['biz'+'AB'[i]],t:0});dirty=true;if(zones[r]&&[10,25,50].includes(b.l+1)){use(r);applyBuilt();use(S.r);toast(b.n+' : revenus doublés !')}beep(700,.12,'square',.05,1300);return true};
$('biz').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){newCon();shops(true);return}const[r,i]=b.dataset.b.split(',').map(Number);if(lvl(r,i))shops(true)});$('bBiz').onclick=()=>sheet('sBiz');
$('bEmp').onclick=()=>sheet('sEmp');document.querySelectorAll('.x').forEach(b=>b.onclick=()=>sheet());
if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){$('fsrow').hidden=false;$('fs').onclick=()=>{const q=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();q&&q.catch(()=>{})}}
$('mu').onclick=()=>{S.mus=!S.mus;emp();save(true)};$('tro').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;claim([b.dataset.t]);emp()});$('troA').onclick=()=>{claim(Object.keys(S.due));emp()};
$('jump').addEventListener('click',e=>{const b=e.target.closest('button');if(b)$('sEmp').scrollTop=$(b.dataset.j).offsetTop-14});
$('snd').onclick=()=>{S.mute=!S.mute;emp();save(true)};
(async()=>{const c=window.claude;if(!c||!c.use)return;try{const ui=await c.use('ui');if(!ui)return;let s=null;const h=await ui.share({at:$('shr'),change(x){s=x;$('shrow').hidden=!x}});$('shr').onclick=()=>s&&h.set({open:!s.open})}catch(e){}})();
$('rst').onclick=e=>{if(e.target.textContent==='Effacer'){e.target.textContent='Sûr ?';return}start({...fresh(),test:S.test,tps:S.tps});save(true);sheet()};

/* ---------- Transfert de partie ---------- */
// Ne garde que des valeurs du bon type : un code peut venir de n'importe où
const clean=d=>{if(!d||typeof d!=='object'||d.test||!d.built||typeof d.built!=='object')throw 0;const f=fresh(),num=(v,m=1e18)=>Number.isFinite(+v)?clamp(+v,0,m):0,ids=new Set(RG.flatMap((_,r)=>padsOf(r).map(p=>p.id))),o={...f,v:3,at:Date.now()};
 for(const k of['money','pot','sold','time','conN','streak','vip'])o[k]=num(d[k]);o.r=Math.floor(num(d.r,LAST));o.stars=Math.floor(num(d.stars,99));o.x=clamp(+d.x||0,-26,26);o.z=clamp(+d.z||0,-32,16);o.mute=!!d.mute;o.mus=d.mus!==false;o.pity=num(d.pity,95);COL.forEach((l,r)=>l.forEach((_,i)=>{const k=r+'_'+i,c=Math.floor(num(d.col&&d.col[k],9999));if(c)o.col[k]=c}));o.fit=Math.floor(num(d.fit,FIT.length-1));o.day=typeof d.day==='string'?d.day.slice(0,12):'';
 for(const k in f.up)o.up[k]=Math.floor(num(d.up&&d.up[k],UP[k].l.length-1));for(const k in f.stock)o.stock[k]=Math.floor(num(d.stock&&d.stock[k],60));for(const k in f.st)o.st[k]=[0,1,2].map(i=>Math.floor(num(d.st&&d.st[k]&&d.st[k][i],k.startsWith('mill')&&i!==1?1e6:60)));
 for(const k of ids){if(d.built[k])o.built[k]=1;const p=num(d.paid&&d.paid[k]);if(p)o.paid[k]=p;const b=Math.floor(num(d.biz&&d.biz[k],BMAX));if(b&&k.startsWith('biz'))o.biz[k]=b}
 o.cash=RG.map((_,r)=>num(Array.isArray(d.cash)?d.cash[r]:r?0:d.cash));const arr=v=>Array.isArray(v)?v:[];o.cut=[...new Set(arr(d.cut).filter(Number.isInteger))].slice(0,5000);o.chest=[...new Set(arr(d.chest).filter(Number.isInteger))].slice(0,60);o.carry=arr(d.carry).filter(t=>Object.prototype.hasOwnProperty.call(ITEMS,t)).slice(0,150);
 if(d.mi&&Array.isArray(d.mi.l)&&d.mi.day===today())o.mi={day:today(),l:d.mi.l.filter(m=>m&&Object.prototype.hasOwnProperty.call(MIS,m.t)).slice(0,3).map(m=>({t:m.t,n:Math.max(1,Math.floor(num(m.n,1000))),got:Math.floor(num(m.got,1000))}))};o.felled=d.felled===undefined?o.cut.length:num(d.felled);o.tro=TRO.map(t=>t.id).filter(i=>arr(d.tro).includes(i));if(d.due&&typeof d.due==='object'){o.due={};for(const i of o.tro){const v=num(d.due[i]);if(v)o.due[i]=v}}RG.forEach((_,r)=>{if(d.split&&Number.isFinite(d.split[r]))o.split[r]=num(d.split[r])});return o};
const say=t=>{$('trT').textContent=t};
// Partie de test : séparée de la vraie, jamais envoyée au compte, transférable seulement comme partie de test
let real=null;
const TPS=[0,5000,1e5,5e6,5e8,1e9,5e9];
const testOn=d=>{if(!S.test){save(true);real=pack()}if(!d)try{d=JSON.parse(localStorage.getItem(KEY+'-test'))}catch(e){}if(!d)d={...JSON.parse(JSON.stringify(real)),tps:5000};start({...d,test:true,tps:TPS.includes(d.tps)?d.tps:5000});try{localStorage.setItem(KEY+'-mode','test')}catch(e){}save();sheet();toast('Partie de test')};
const testOff=()=>{save();let d=real;try{d=JSON.parse(localStorage.getItem(KEY))||real;localStorage.removeItem(KEY+'-mode')}catch(e){}start({...(d||fresh()),test:false,tps:0});real=null;save(true);sheet();toast('Ta vraie partie')};
const testUI=()=>{$('tst').hidden=!S.test;if(S.test)$('tst').innerHTML='<h2 class="sub">Partie de test</h2><p>Ta vraie partie est en pause, elle ne bouge pas. Argent offert par seconde :</p><div class="tps">'+TPS.map(v=>`<button class="btn alt" data-v="${v}" aria-pressed="${S.tps===v}">${v?fmt(v):'Rien'}</button>`).join('')+'</div><div class="ends"><button class="btn alt" data-w="1">Finir ce monde et passer au suivant</button><button class="btn" data-x="1">Revenir à ma vraie partie</button></div>'};
$('tst').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!S.test)return;if(b.dataset.x)return testOff();if(b.dataset.w){const f=front();for(const p of padsOf(f))if(p.biz===undefined)S.built[p.id]=1;S.split[f]=S.split[f]||Math.round(S.time);use(S.r);applyBuilt();sheet();if(f<LAST)enter(f+1);else finale();return}S.tps=+b.dataset.v;save();testUI()});
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
$('trOut').onclick=()=>{const c=(S.test?'CLAIRTEST1.':'CLAIRIERE1.')+btoa(JSON.stringify(pack())),f=$('trIn'),bad=()=>{f.value=c;f.focus();f.select();say('Copie ce code à la main, il est sélectionné.')};try{navigator.clipboard.writeText(c).then(()=>say('Code copié. Colle-le dans le jeu à la nouvelle adresse.'),bad)}catch(e){bad()}};
$('trGo').onclick=async()=>{const b=$('trGo'),t=$('trIn').value.replace(/\s/g,'');let d;if(t.length<30){let h='';try{h=await sha('clairiere:'+t.toUpperCase())}catch(e){}if(h==='beb52e9d87cc699f12ea88f9b42b4760e5514f1393f963f9641c1ce93bc9506d'&&!S.test){$('trIn').value='';say('');testOn();return}}if(t.startsWith('CLAIRTEST1.')){try{const q=JSON.parse(atob(t.slice(11))),tps=q.tps;delete q.test;d={...clean(q),tps}}catch(e){say('Ce code n’est pas valide. Copie-le en entier.');return}$('trIn').value='';say('');testOn(d);return}if(S.test){say('Reviens d’abord à ta vraie partie.');return}try{if(!t.startsWith('CLAIRIERE1.'))throw 0;d=clean(JSON.parse(atob(t.slice(11))))}catch(e){say('Ce code n’est pas valide. Copie-le en entier.');return}
 if(b.textContent!=='Remplacer ?'){b.textContent='Remplacer ?';say('Ta partie actuelle ici sera remplacée. Appuie encore pour confirmer.');return}b.textContent='Charger';$('trIn').value='';say('');start(d);save(true);sheet();toast('Partie transférée !')};

/* ---------- Commandes ---------- */
const cv=$('c'),sk=$('stick');let pid=null,ox=0,oy=0;
cv.addEventListener('pointerdown',e=>{if($('sGift').classList.contains('on'))return;sheet();if(pid!==null)return;pid=e.pointerId;try{cv.setPointerCapture(pid)}catch(_){}ox=e.clientX;oy=e.clientY;sk.style.cssText=`display:block;left:${ox}px;top:${oy}px`;sk.firstChild.style.transform=''});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;let x=e.clientX-ox,y=e.clientY-oy;const d=Math.hypot(x,y),m=(sk.offsetWidth||112)*.41;if(d>m){ox+=x*(1-m/d)*.35;oy+=y*(1-m/d)*.35;x*=m/d;y*=m/d}sk.style.left=ox+'px';sk.style.top=oy+'px';sk.firstChild.style.transform=`translate(${x}px,${y}px)`;stick.x=x/m;stick.z=y/m});
const drop=()=>{pid=null;stick.x=stick.z=0;sk.style.display='none'},up=e=>{if(e.pointerId===pid)drop()};for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,up);
const keys={},kd=()=>{const g=(...a)=>a.some(k=>keys[k])?1:0,x=g('ArrowRight','KeyD')-g('ArrowLeft','KeyA'),z=g('ArrowDown','KeyS')-g('ArrowUp','KeyW'),d=Math.hypot(x,z)||1;stick.x=x/d;stick.z=z/d};
addEventListener('keydown',e=>{if(e.target.id==='trIn')return;if(/^(Arrow|Key[WASD])/.test(e.code)){keys[e.code]=1;kd();e.preventDefault()}});addEventListener('keyup',e=>{if(keys[e.code]){keys[e.code]=0;kd()}});
const stop=()=>{for(const k in keys)keys[k]=0;stick.x=stick.z=0};addEventListener('blur',stop);
for(const n of['touchmove','gesturestart','dblclick'])document.addEventListener(n,e=>{if(!e.target.closest('.sheet'))e.preventDefault()},{passive:false});

/* ---------- Sauvegarde : appareil + compte Claude si disponible ---------- */
let doc=null,busy=false,lastCloud=0,lastSaved=0;
const pack=()=>({...S,money:Math.round(S.money),at:lastSaved});
const cloud=async()=>{if(!doc||busy||S.test)return;busy=true;lastCloud=Date.now();try{await doc.set({json:JSON.stringify(pack()),at:lastSaved})}catch(e){}busy=false};
// Sur Android, l'appli et l'onglet du navigateur partagent la même sauvegarde : seule la dernière page utilisée a le droit d'écrire.
// Une page qui a perdu la main relit la sauvegarde avant de reprendre. hold : page d'installation affichée, elle n'écrit jamais.
const ME=Math.random().toString(36).slice(2),OWN=KEY+'-own';let hold=false;
const mine=()=>{try{return localStorage.getItem(OWN)===ME}catch(e){return true}},own=()=>{try{localStorage.setItem(OWN,ME)}catch(e){}};
const read=()=>{try{const g=k=>JSON.parse(localStorage.getItem(k));return(localStorage.getItem(KEY+'-mode')==='test'&&g(KEY+'-test'))||g(KEY)}catch(e){return null}};
const retake=()=>{if(!booted||hold||document.hidden||mine())return;const d=read();own();if(d)start(d)};
document.addEventListener('visibilitychange',retake);addEventListener('pageshow',retake);addEventListener('focus',retake);addEventListener('pointerdown',retake,true);
const save=(now)=>{if(hold||!mine())return;lastSaved=Date.now();dirty=false;try{localStorage.setItem(S.test?KEY+'-test':KEY,JSON.stringify(pack()))}catch(e){}if(doc&&(now||Date.now()-lastCloud>20000))cloud()};
setInterval(()=>{if(dirty)save()},2000);
const leave=()=>{if(ac&&document.hidden)ac.suspend().catch(()=>{});if(document.hidden){stop();if(booted){save(true)}}};document.addEventListener('visibilitychange',leave);addEventListener('pagehide',()=>booted&&save());
const connect=async()=>{const c=window.claude;if(!c||!c.use)return;try{const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const d=db.doc('data/users/'+id+'/save'),s=await d.get();if(s.metadata&&s.metadata.fromCache)return;
  if(s.exists){const r=s.data();if(!S.test&&r.at>startedAt&&r.json){start(JSON.parse(r.json));toast('Partie récupérée')}}doc=d;if(dirty||lastSaved)cloud()}catch(e){}};

/* ---------- Démarrage ---------- */
let booted=false,startedAt=0;
const init=()=>{ // remet la région courante dans l'état sauvegardé
 for(const w of workers)w.u.g.parent.remove(w.u.g);for(const c of cust)c.u.g.parent.remove(c.u.g);for(const v of vans)v.g.parent.remove(v.g);workers=[];cust=[];vans=[];ground=[];fly=[];custT=1;vanT=4;
 if(awayS>30){const p=1-Math.exp(-awayS/REGROW),back=new Set(trees.filter(t=>canGrow(t)&&R()<p).map(t=>CR*1000+t.i));S.cut=S.cut.filter(i=>!back.has(i))}
 const cut=new Set(S.cut);trees.forEach(t=>{if(!t.nur)t.g=undefined;t.alive=!t.no&&!t.nur&&!cut.has(CR*1000+t.i);t.hp=t.max;t.fall=t.sh=t.re=0;if(t.nur)t.g=0;setTree(t)});chests.forEach((c,i)=>c.visible=!S.chest.includes(CR*10+i));recount();applyBuilt()};
const enter=r=>{endJet();convEnd();bizT=0;bits=[];if(gift.on)giftEnd();dog.x=1;dog.z=5;S.r=r;S.x=0;S.z=5;stop();look();cp.x=S.x;cp.z=S.z;sc.background.set(RG[r].sky);hudT=0;toast(RG[r].n);save(true)};
const start=d=>{const f=fresh();if(typeof d.cash==='number')d={...d,cash:[d.cash]};S={...f,...d,v:3,cash:RG.map((_,r)=>(d.cash&&d.cash[r])||0),up:{...f.up,...d.up},stock:Object.fromEntries(Object.keys(f.stock).map(k=>[k,(d.stock&&d.stock[k])||0])),carry:(d.carry||[]).filter(t=>ITEMS[t]),con:d.con&&ITEMS[d.con.ty]?d.con:null,st:{...f.st,...d.st}};for(const k in S.st)S.st[k]=[S.st[k][0]||0,S.st[k][1]||0,S.st[k][2]||0];if(d.felled===undefined)S.felled=S.cut.length;/* trophées gagnés avant les primes : payés une fois */if(!S.due){S.due={};for(const t of TRO)if(S.tro.includes(t.id))S.due[t.id]=prime(t)}startedAt=S.at||0;stop();awayS=S.at?Math.max(0,(Date.now()-S.at)/1000):0;
 // Jeu fermé : 10 % des gains, pendant 20 min au plus (soit 2 min de gains au maximum)
 const OFF=.1,away=Math.min(1200,(Date.now()-(S.at||Date.now()))/1000);let gain=0;RG.forEach((g,r)=>gain+=rate(r)*OFF*Math.max(0,away));gain+=bizAll()*OFF*Math.max(0,away);
 S.r=clamp(S.r|0,0,LAST);jet=0;CR=S.r;for(let r=0;r<=LAST;r++)if(zones[r]){use(r);init()}look();use(S.r);cp.x=S.x;cp.z=S.z;sc.background.set(RG[S.r].sky);hudT=0;if(away>120&&gain>1){S.money+=gain;dirty=true;toast('Pendant ton absence : +'+fmt(gain))}};
const vw=()=>$('c').clientWidth||innerWidth||1,vh=()=>$('c').clientHeight||innerHeight||1;const size=()=>{W=vw();H=vh();prMax=Math.min(prMax,devicePixelRatio||1,Math.max(1,Math.sqrt(3.4e6/(W*H))));pr=prMax;ren.setPixelRatio(pr);ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()};{let q=0;const again=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(()=>{if(vw()===W&&vh()===H)return;prMax=Math.max(prMax,1.5);drop();size()})};for(const n of['resize','orientationchange'])addEventListener(n,again);if(window.visualViewport)visualViewport.addEventListener('resize',again);const ro=new ResizeObserver(again);ro.observe(document.documentElement)}size();
let last=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.4,(t-last)/1000||.016),k=Math.ceil(dt/.05);last=t;for(let i=0;i<k;i++)step(dt/k);draw(Math.min(.05,dt));/* baisse la finesse si le téléphone peine */slowN++;slowT+=dt;if(slowN>=90){if(slowT/slowN>1/43){if(pr>1){prMax=Math.max(1,pr-.3);size()}else if(sun.shadow.mapSize.x>512&&sun.castShadow)sun.castShadow=false}slowN=slowT=0}};
// Site hors claude.ai : dans le navigateur, propose l'installation ; dans l'app neuve, propose de reprendre une partie
const APP=navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
// iOS peut laisser la page décalée après un champ de texte ou une rotation : on la recale
const recale=()=>{if(scrollY||scrollX)scrollTo(0,0);for(const e of[document.documentElement,document.body,$('hud')])if(e.scrollTop||e.scrollLeft)e.scrollTop=e.scrollLeft=0};
addEventListener('scroll',recale,true);addEventListener('pointerdown',recale,true);addEventListener('focusout',()=>{recale();setTimeout(recale,350)});document.addEventListener('visibilitychange',recale);addEventListener('resize',()=>setTimeout(recale,300));
$('trPa').onclick=async()=>{const no=()=>say('Appuie longtemps dans la case, puis touche Coller.');try{const t=(await navigator.clipboard.readText()).trim();if(!t)return no();$('trIn').value=t;$('trGo').click()}catch(e){no()}};
const welcome=had=>{if(window.claude||window.top!==window||/claude/.test(location.hostname))return;const w=$('wel'),off=()=>{w.hidden=true};
 if(APP){if(had)return;$('welA').hidden=false;$('welNew').onclick=off;$('welOld').onclick=()=>{off();$('bEmp').click();setTimeout(()=>{$('trPa').scrollIntoView({block:'center'});recale()},350)}}
 else{if(!matchMedia('(pointer:coarse)').matches)return;$('welI').hidden=false;const ios=/iPhone|iPad|Macintosh/.test(navigator.userAgent);$('welS').innerHTML=(ios?['Ouvre cette page dans <b>Safari</b>.','Touche <b>Partager</b>, le carré avec une flèche. S’il est caché, touche d’abord <b>•••</b>.','Choisis <b>Sur l’écran d’accueil</b>, puis <b>Ajouter</b>.','Lance le jeu avec sa <b>nouvelle icône</b>.']:['Ouvre le menu <b>⋮</b> du navigateur.','Choisis <b>Ajouter à l’écran d’accueil</b> ou <b>Installer</b>.','Lance le jeu avec sa <b>nouvelle icône</b>.']).map(x=>'<li>'+x+'</li>').join('');hold=true;$('welGo').onclick=()=>{off();hold=false;retake();own()}}
 w.hidden=false};
const boot=d=>{const s=(d&&d.game)||read();start(s||fresh());booted=true;welcome(!!s);if(!hold)own();if(APP&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});$('boot').remove();requestAnimationFrame(loop);connect();setTimeout(daily,1800)};
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({game:pack()}));
if(hot&&hot.ready)hot.ready(boot);else boot((hot&&hot.data)||{});
if(MAGOT_AT>0&&!window.claude){if(Date.now()>=MAGOT_AT)$('mgRow').hidden=false;$('mgB').onclick=()=>{save(true);try{localStorage.removeItem('jeu-clairiere')}catch(e){}location.href='magot/'};setInterval(()=>{if(versMagot()&&!document.hidden){save(true);location.replace('magot/')}},3000)}
window.clairiere={nx,step,stick,target,get S(){return S},get seen(){return seen},zones,get trees(){return trees},UP,TL,TRO,pct,legendI:()=>legend.i,offer,daily,gift,finds,COL,auto,rate,did,canGrow,get net(){return netSec},get shown(){return perSec()},get riding(){return rideOn},get tune(){return mStep},dog,get fx(){return{boost,combo,frenzy,bits:bits.length,pr}},frz(){combo=.99},bInfo,lvl,RG,enter,finale};
if('serviceWorker'in navigator&&!window.claude&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
