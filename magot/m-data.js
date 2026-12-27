'use strict';
/* MAGOT : tout le contenu et les réglages. C'est ici qu'on équilibre le jeu. */
// Cinq âges, douze étapes. M : échelle des prix de l'étape. K : durée de l'étape (plus c'est grand, plus c'est long).
const AGES=['Les Origines','Le Moyen Âge','Les Grandes Découvertes','L’âge moderne','Le Futur'];
const ST=[
 {n:'Préhistoire',a:0,sky:'#7a5a3c',gr:'#8a9a4a',cl:'#b59a62',mon:'Cercle de pierres',ev:'mam'},
 {n:'Premiers champs',a:0,sky:'#6f8a4a',gr:'#8fae4e',cl:'#c2a566',mon:'Grenier géant',ev:'saut'},
 {n:'Antiquité',a:0,sky:'#c98a55',gr:'#a9b25a',cl:'#dcc48c',mon:'Temple',ev:'char'},
 {n:'Village médiéval',a:1,sky:'#4a6a58',gr:'#6f9a45',cl:'#a8946a',mon:'Beffroi',ev:'drag'},
 {n:'Château fort',a:1,sky:'#3f5570',gr:'#658f48',cl:'#9c9484',mon:'Château',ev:'drag'},
 {n:'Le grand port',a:2,sky:'#2f7f9a',gr:'#7fae5a',cl:'#d8bc86',mon:'Grand navire',ev:'pir'},
 {n:'Le commerce',a:2,sky:'#3a78a8',gr:'#7aa85a',cl:'#d2b892',mon:'Palais du commerce',ev:'pir'},
 {n:'La révolution industrielle',a:3,sky:'#6a5a55',gr:'#7a8a5a',cl:'#93857a',mon:'Grande gare',ev:'pan'},
 {n:'L’ère du pétrole',a:3,sky:'#8a6a4a',gr:'#8a9460',cl:'#8f8c86',mon:'Tour de forage géante',ev:'pan'},
 {n:'La ville d’aujourd’hui',a:3,sky:'#4a7a9a',gr:'#74a066',cl:'#a5aab0',mon:'Fusée',ev:'pan'},
 {n:'L’ère des drones',a:4,sky:'#2f3a68',gr:'#4f9a8a',cl:'#c4d0dc',mon:'Tour d’énergie',ev:'rob'},
 {n:'La ville volante',a:4,sky:'#3a2a6a',gr:'#5a8aa8',cl:'#d6dcf0',mon:'Ascenseur spatial',ev:'rob'}];
const MOLD=[1,5,24,110,480,2100,9000,40000,1.8e5,8e5,3.6e6,1.6e7],M=[1,1.2,1.5,1.9,2.4,3,3.8,5.7,8.6,12.9,19,29];// MOLD : anciens tarifs, pour convertir les vieilles parties
let K=[.19,.7,2.2,4.6,10,23,54,310,1500,6500,33000,165000];// court jusqu'au C15, plus long ensuite
// Q : quantités de matières demandées, par étape
const Q=[1,.9,1.2,1.5,1.8,2.2,3,5,6,7,8,9];
const LASTST=ST.length-1;

// Matières premières : tool = outil utilisé, u = étape qui la débloque, b = prix de base, h = dureté, terrain (centre et demi-taille)
const RAW={
 bois:{n:'Bois',tool:'axe',u:0,b:2,h:1,x:0,z:-31,w:12,d:6},
 silex:{n:'Silex',tool:'pick',u:0,b:3,h:1.2,x:-27,z:-31,w:9,d:6},
 ble:{n:'Blé',tool:'scy',u:1,b:1.3,h:.6,x:27,z:-31,w:10,d:6},
 eau:{n:'Eau',tool:'buc',u:1,b:1,h:.6,x:38,z:-10,w:5,d:7},
 pierre:{n:'Pierre',tool:'pick',u:2,b:1.4,h:1.3,x:-38,z:-10,w:5,d:8},
 argile:{n:'Argile',tool:'pick',u:2,b:1.6,h:1,x:-46,z:-32,w:6,d:7},
 fer:{n:'Fer',tool:'pick',u:3,b:1.9,h:1.4,x:-23,z:-47,w:9,d:6},
 or:{n:'Or',tool:'pick',u:5,b:4,h:1.5,x:23,z:-47,w:8,d:6},
 gemme:{n:'Pierres précieuses',tool:'pick',u:5,b:5,h:1.6,x:45,z:-33,w:6,d:7},
 charbon:{n:'Charbon',tool:'pick',u:7,b:.9,h:1.3,x:0,z:-48,w:9,d:6},
 cuivre:{n:'Cuivre',tool:'pick',u:7,b:1.5,h:1.4,x:44,z:-50,w:8,d:6},
 petrole:{n:'Pétrole',tool:'buc',u:8,b:1.3,h:1.4,x:-44,z:-51,w:7,d:6},
 sable:{n:'Sable',tool:'pick',u:8,b:.6,h:1,x:-14,z:-63,w:10,d:5},
 lithium:{n:'Lithium',tool:'pick',u:10,b:1.4,h:1.6,x:16,z:-63,w:10,d:5}};
const RK=Object.keys(RAW);

// Ateliers : un emplacement fixe, des recettes qui montent en gamme. [étape, produit, nom, ingrédients, secondes, nom du bâtiment]
const SHOPS={
 tail:{x:-9.5,z:1,t:[[0,'outils','Outils en silex',{bois:1,silex:1},2,'Tailleur de silex'],[2,'blocs','Blocs de pierre',{pierre:2},2,'Tailleur de pierre'],[3,'taille','Pierres de taille',{pierre:3},2.2,'Maçonnerie'],[5,'statues','Statues',{pierre:4},2.4,'Atelier de sculpture'],[8,'beton','Béton',{pierre:4,sable:2},2.4,'Cimenterie'],[10,'murs','Murs imprimés',{pierre:5,sable:3},2.4,'Imprimerie 3D']]},
 four:{x:9.5,z:1,t:[[1,'pain','Pain',{ble:2,eau:1},1.8,'Four à pain'],[3,'brioche','Brioches',{ble:3,eau:1},2,'Fournil'],[6,'biscuit','Biscuits de marin',{ble:4,eau:2},2,'Biscuiterie'],[8,'pizza','Pizzas',{ble:5,eau:2},2.2,'Usine à pizzas'],[10,'capsule','Repas en capsule',{ble:7,eau:3},2.2,'Labo à repas']]},
 scie:{x:-9.5,z:-5.5,t:[[1,'planche','Planches',{bois:2},1.6,'Scierie'],[3,'poutre','Poutres',{bois:4},2,'Charpenterie'],[5,'meuble','Meubles',{bois:5},2.2,'Menuiserie'],[7,'papier','Papier',{bois:7,eau:2},2.2,'Papeterie'],[10,'renfort','Bois renforcé',{bois:10},2.4,'Atelier nano-bois']]},
 pot:{x:9.5,z:-5.5,t:[[2,'poterie','Poteries',{argile:2,bois:1},2,'Potier'],[4,'tuile','Tuiles',{argile:3},2,'Tuilerie'],[6,'porcel','Porcelaine',{argile:4,eau:1},2.2,'Porcelainier'],[9,'carrel','Carrelage',{argile:6},2.2,'Usine à carrelage'],[11,'ceram','Céramique spatiale',{argile:8},2.4,'Céramiques du futur']]},
 forge:{x:-9.5,z:-12,t:[[3,'outilfer','Outils en fer',{fer:2,bois:1},2.2,'Forge'],[5,'ancre','Ancres',{fer:3},2.4,'Grande forge'],[7,'acier','Acier',{fer:3,charbon:2},2.4,'Aciérie'],[10,'alliage','Alliage',{fer:4,charbon:3},2.4,'Fonderie d’alliages']]},
 orf:{x:9.5,z:-12,t:[[5,'bijou','Bijoux',{or:2,gemme:1},2.6,'Orfèvre'],[9,'montre','Montres',{or:3,cuivre:2},2.6,'Horlogerie'],[11,'couronne','Couronnes laser',{or:4,gemme:2},2.6,'Joaillerie laser']]},
 usine:{x:16.5,z:-12,t:[[7,'machine','Machines',{fer:3,cuivre:3},2.8,'Usine'],[9,'voiture','Voitures',{fer:4,cuivre:3,petrole:2},3,'Usine automobile'],[11,'robot','Robots',{fer:3,cuivre:4,lithium:2},3,'Usine à robots']]},
 raff:{x:-16.5,z:-12,t:[[8,'essence','Essence',{petrole:3},2.2,'Raffinerie'],[9,'plast','Plastique',{petrole:4},2.2,'Usine de plastique'],[11,'propre','Carburant propre',{petrole:5,eau:3},2.2,'Raffinerie propre']]},
 labo:{x:-16.5,z:-5.5,t:[[10,'puce','Puces',{sable:3,lithium:2},2.6,'Labo de puces'],[11,'holo','Hologrammes',{sable:4,lithium:3},2.8,'Studio holographique']]}};
const SK=Object.keys(SHOPS),PRODS={};
for(const k of SK)SHOPS[k].t.forEach((t,i)=>PRODS[t[1]]={n:t[2],shop:k,tier:i,need:t[3],st:t[0]});
const NAME=ty=>RAW[ty]?RAW[ty].n:PRODS[ty]?PRODS[ty].n:ty;

// Commerces (revenu fixe par seconde), logements, nouveautés de chaque étape
const COM=['Grillades','Boulangerie','Thermes','Taverne','Armurerie','Comptoir des épices','Bijouterie','Grand magasin','Garage','Cinéma','Boutique de robots','Parc holographique'],BMAX=50;
const HOUSE=['Hutte','Maison en terre','Villa','Maison à colombages','Maison de pierre','Maison de marchand','Hôtel particulier','Immeuble en brique','Résidence','Tour','Tour verte','Tour volante'];
const HPOS=[[9.5,7.5],[16.5,1],[-16.5,1],[-16.5,7.5],[16.5,7.5],[23,1],[-23,1],[23,7.5],[-23,7.5],[23,-5.5],[-23,-5.5],[23,-12]];
const NEWS=[{n:'Apprivoiser un loup',d:'Il ramasse à ta place',x:3,z:-5.2},{n:'Livraisons en charrette',d:'Des acheteurs en gros passent sur la route',x:16.5,z:-5.5},{n:'Routes',d:'Tout le monde va plus vite en ville',x:0,z:-8.5},{n:'Marché',d:'Deux fois plus de clients',x:4.6,z:4.2},{n:'Remparts',d:'On te vole deux fois moins',x:0,z:-19.5},{n:'Port de commerce',d:'Un navire achète en très gros',x:-30,z:9.5},{n:'Banque',d:'Commerces : gains +30 %',x:-23,z:-12},{n:'Chemin de fer',d:'Un train de marchandises achète tout',x:30,z:9.5},{n:'Station-service',d:'Ton véhicule roule 20 % plus vite',x:-23,z:-19},{n:'Centrale électrique',d:'Ateliers 50 % plus rapides',x:23,z:-19},{n:'Station de drones',d:'Ton équipe vole : 40 % plus rapide',x:-12,z:-19.5},{n:'Dôme d’énergie',d:'Tous les gains +50 %',x:12,z:-19.5}];

// Achats posés sur la carte, étape par étape : [type, argument, poids du prix, matières]
// cnt/dep : comptoir, entrepôt. sh : atelier (recette). x2 : atelier doublé. ho : logement. re/po : récolteur, porteur. ve : vendeur. co : commerce. nw : nouveauté. mo : grand chantier.
const PLAN=[
 [['dep',0,5],['cnt',0,20],['ho',0,90,{bois:15}],['re',0,130],['sh','tail',220,{bois:20}],['ve',0,380],['po',0,400],['co',0,700,{bois:40}],['nw',0,900],['x2','tail',1250,{bois:50,silex:40}],['mo',0,2600,{silex:40,bois:40}]],
 [['sh','four',250],['ho',1,320,{bois:80}],['re',1,420],['sh','scie',520,{silex:60}],['po',1,600],['nw',1,760,{bois:120}],['co',1,900,{planche:20}],['x2','four',1200,{ble:80}],['x2','scie',1450,{bois:150}],['mo',1,3000,{planche:60,ble:120}]],
 [['sh','pot',300,{planche:20}],['nw',2,420,{pierre:80}],['ho',2,520,{pierre:60}],['sh','tail',650,{pierre:100}],['co',2,850,{blocs:25}],['x2','pot',1150,{argile:120}],['st',0,1400,{blocs:30}],['mo',2,3000,{blocs:80,poterie:40}]],
 [['sh','forge',300,{pierre:120}],['ho',3,400,{bois:250,pierre:100}],['re',2,480],['sh','scie',560,{fer:40}],['nw',3,680,{poutre:40}],['po',2,760],['sh','four',880,{pierre:150}],['co',3,1000,{poutre:25}],['sh','tail',1150,{fer:60}],['x2','forge',1400,{fer:120}],['mo',3,3200,{taille:60,poutre:60}]],
 [['re',3,350],['ho',4,480,{taille:40}],['sh','pot',600,{fer:120}],['po',3,700],['co',4,900,{outilfer:40}],['nw',4,1150,{taille:80}],['st',1,1500,{poutre:60}],['mo',4,3400,{taille:140,outilfer:80,tuile:60}]],
 [['sh','orf',300,{pierre:250}],['nw',5,450,{poutre:80}],['ho',5,520,{tuile:50}],['re',4,600],['sh','scie',720,{fer:200}],['sh','forge',820,{pierre:300}],['po',4,900],['co',5,1050,{meuble:30}],['sh','tail',1200,{fer:250}],['x2','orf',1500,{or:120}],['mo',5,3600,{meuble:100,ancre:60}]],
 [['re',5,380],['sh','four',500,{bois:500}],['ho',6,620,{meuble:60}],['po',5,720],['sh','pot',850,{or:150}],['nw',6,1000,{bijou:40}],['co',6,1200,{statues:40}],['st',2,1700,{meuble:100}],['mo',6,3800,{bijou:120,statues:100,porcel:80}]],
 [['sh','usine',300,{pierre:600}],['re',6,420],['nw',7,560,{fer:400}],['ho',7,680,{pierre:600}],['sh','forge',800,{cuivre:200}],['po',6,900],['co',7,1050,{machine:25}],['sh','scie',1250,{cuivre:250}],['x2','usine',1600,{acier:80}],['mo',7,4000,{acier:200,machine:100}]],
 [['sh','raff',320,{acier:60}],['re',7,440],['ho',8,560,{acier:80}],['sh','tail',700,{machine:40}],['nw',8,850,{essence:50}],['po',7,950],['sh','four',1100,{acier:120}],['co',8,1300,{beton:60}],['x2','raff',1650,{cuivre:400}],['mo',8,4200,{beton:200,essence:150}]],
 [['ho',9,420,{beton:100}],['sh','usine',600,{beton:120}],['sh','raff',760,{acier:200}],['nw',9,900,{voiture:15}],['sh','orf',1050,{acier:220}],['sh','pot',1200,{beton:180}],['co',9,1400,{plast:120}],['st',3,1900,{voiture:40}],['mo',9,4600,{voiture:120,montre:100,plast:200}]],
 [['sh','labo',320,{plast:120}],['re',8,440],['ho',10,560,{beton:300}],['nw',10,700,{puce:40}],['sh','scie',820,{puce:60}],['po',8,920],['sh','tail',1050,{puce:80}],['sh','forge',1200,{lithium:300}],['sh','four',1350,{puce:100}],['co',10,1500,{murs:100}],['x2','labo',1800,{alliage:120}],['mo',10,4600,{puce:240,murs:200,alliage:150}]],
 [['re',9,400],['sh','usine',560,{puce:200}],['ho',11,700,{murs:200}],['po',9,820],['sh','labo',950,{alliage:250}],['sh','orf',1100,{holo:60}],['sh','raff',1250,{alliage:300}],['sh','pot',1400,{holo:100}],['nw',11,1700,{holo:120}],['co',11,2000,{robot:80}],['mo',11,5200,{robot:250,holo:250,couronne:120}]]];
// Embellissements (+2 % de gains chacun) et ateliers automatisés, ajoutés aux étapes longues
const DECO=[[3,'Vieux puits','Jardin de simples','Bannières'],[4,'Tonneaux','Écurie','Catapulte'],[5,'Palmiers','Canon','Petit phare','Filets de pêche'],[6,'Jardin à la française','Horloge','Volière','Mappemonde'],[7,'Réverbères','Kiosque à musique','Pompe à eau','Vieille locomotive','Cheminée géante'],[8,'Pneus géants','Motel','Enseigne lumineuse','Cabine téléphonique','Juke-box'],[9,'Skatepark','Abribus','Éoliennes','Terrain de foot','Food truck'],[10,'Arbre lumineux','Écran géant','Jardin suspendu','Borne à robots'],[11,'Arche d’énergie','Aquarium volant','Jet d’eau antigravité','Planétarium']];
const X3={tail:5,four:5,scie:6,pot:6,forge:7,orf:9,usine:9,raff:10,labo:11},DPOS=[];for(const x of[0,-9,9,-15,15,-21,21,-30,30])DPOS.push([x,21]);for(const z of[7.5,2.5,-2.5,-7.5,-12.5])DPOS.push([-28.2,z],[28.2,z]);for(const x of[4.5,-4.5,13.5,-13.5,22.5,-22.5,31.5,-31.5])DPOS.push([x,30.5]);for(const x of[6,-6,17.5,-17.5,28,-28])DPOS.push([x,-22.6]);for(const x of[17,-17,24,-24])DPOS.push([x,11.4]);
const DN=[];DECO.forEach(([st,...l])=>l.forEach((n,i)=>{const u=RK.filter(r=>RAW[r].u<=st),a=DN.length;DN.push([n,st]);PLAN[st].push(['dc',a,260+(i+.5)/l.length*1500,{[u[u.length-1-(i%Math.min(4,u.length))]]:70+i*25}])}));
for(const k in X3)PLAN[X3[k]].push(['x3',k,1500,{[PLAN[X3[k]].length%2?'fer':'pierre']:200}]);
PLAN.forEach(l=>l.sort((a,b)=>(a[0]==='mo')-(b[0]==='mo')||a[2]-b[2]));
// À partir du C15 : prix resserrés autour de la moyenne (même total), pour ne pas attendre très longtemps devant les gros achats
PLAN.forEach((l,s)=>{if(s<7)return;const t=l.reduce((a,e)=>a+e[2],0),m=t/l.length,n=l.map(e=>m*(e[2]/m)**.8),k=t/n.reduce((a,b)=>a+b,0);l.forEach((e,i)=>e[2]=Math.round(n[i]*k))});
const STAND=['Étal en bois','Halle de pierre','Galerie marchande','Centre commercial'];
const REN=[['Cueilleur','Bûcheron','Carrier','Mineur','Foreur'],['Porteur','Porteur','Porteur','Porteur','Porteur']];
const WPOS={re:[[-3,-4.8],[-3,-9.6],[3,-11.6],[-3,-14],[3.4,-15],[-14,-16.6],[14,-16.6],[-19.8,-9],[19.8,-9],[0,-17]],po:[[-4.6,4.2],[13,4.4],[-13,4.4],[13,1.2],[-13,1.2],[13,-1.6],[-13,-1.6],[19.8,4.2],[-19.8,4.2],[19.8,-2.2]]};
/* Ville aérée : le plan d'origine est écarté autour de l'entrepôt (qui ne bouge pas), les champs reculent d'autant */
const CX=x=>Math.abs(x)<=5.2?x:Math.abs(x)===13?x*1.2:Math.abs(x)===12?x*.95:Math.abs(x)===14?x*1.5:x*1.35,CZ=z=>z>3.6?z:3.6+(z-3.6)*1.4;
for(const o of[...Object.values(SHOPS),...NEWS]){o.x=CX(o.x);if(o.z<9)o.z=CZ(o.z)}for(const l of[HPOS,WPOS.re,WPOS.po,DPOS])for(const p of l)if(p[1]<9){p[0]=CX(p[0]);p[1]=CZ(p[1])}
for(const t in RAW){const r=RAW[t];if(r.z<-20)r.z-=12;else{r.x+=r.x<0?-10:10;r.z=-15}}
const MONX=[0,-9,9,-18,18,-27,27,-36,36,-45,45,54];
const COMX=[-6,6,-12,12,-18,18,-24,24,-36,36,-42,42];

const cap1=s=>s[0].toUpperCase()+s.slice(1);
const PADS=[];
PLAN.forEach((l,s)=>l.forEach((e,i)=>{const[k,a,w,m0]=e,mat={};/* tout s'achète en argent ; seul le monument de fin d'étape demande des matières */if(k==='mo')for(const m in m0)mat[m]=s?Math.round(m0[m]*Q[s]/5)*5:m0[m];const p={s,i,k,a,w,mat:mat||{},r:2.6};
 if(k==='cnt')Object.assign(p,{id:'cnt',n:'Comptoir de vente',x:0,z:7.6,r:1.6});
 if(k==='dep')Object.assign(p,{id:'dep',n:'Entrepôt',x:0,z:6.4});
 if(k==='sh'){const t=SHOPS[a].t.findIndex(q=>q[0]===s);Object.assign(p,{id:a+t,t,n:SHOPS[a].t[t][5],x:SHOPS[a].x+(t?(SHOPS[a].x<0?1:-1)*2.9:0),z:SHOPS[a].z+(t?-1.7:0),r:t?1.2:2.8})}
 if(k==='x2')Object.assign(p,{id:a+'x',n:'Doubler : '+SHOPS[a].t.filter(q=>q[0]<=s).pop()[5],x:SHOPS[a].x+(SHOPS[a].x<0?1:-1)*2.9,z:SHOPS[a].z+1.3,r:1.2});
 if(k==='x3')Object.assign(p,{id:a+'y',n:'Automatiser : '+SHOPS[a].t.filter(q=>q[0]<=s).pop()[5],x:SHOPS[a].x+(SHOPS[a].x<0?1:-1)*2.9,z:SHOPS[a].z+1.3,r:1.2});
 if(k==='dc')Object.assign(p,{id:'dc'+a,n:DN[a][0],x:DPOS[a][0],z:DPOS[a][1],r:1.6});
 if(k==='ho')Object.assign(p,{id:'ho'+a,n:HOUSE[s],x:HPOS[a][0],z:HPOS[a][1]});
 if(k==='re'||k==='po')Object.assign(p,{id:k+a,n:k==='re'?REN[0][ST[s].a]:(a?(a+1)+'e porteur':'Porteur'),x:WPOS[k][a][0],z:WPOS[k][a][1],r:1.3});
 if(k==='ve')Object.assign(p,{id:'ve',n:'Vendeur',x:4.6,z:6.6,r:1.3});
 if(k==='co')Object.assign(p,{id:'co'+a,n:COM[a],x:COMX[a],z:21});
 if(k==='nw')Object.assign(p,{id:'nw'+a,n:NEWS[a].n,x:NEWS[a].x,z:NEWS[a].z,r:s===5||s===7?1.4:a?2.4:1.3});
 if(k==='st')Object.assign(p,{id:'st'+a,n:STAND[a],x:-4.6,z:9.2,r:1.2});
 if(k==='mo')Object.assign(p,{id:'mo'+a,n:ST[s].mon,x:MONX[a],z:31,r:3});
 PADS.push(p)}));
const PAD=id=>PADS.find(p=>p.id===id);

// Outils : un niveau ou deux par étape, bloqués par l'étape. Le bon outil sort tout seul.
const REQ=[0,0,0,1,2,3,4,5,6,7,8,9,10,11];
const TOOLS={
 axe:{n:'Hache',l:['Pierre taillée','Hache en silex','Hache polie','Hache emmanchée','Hache en bronze','Hache en fer','Hache trempée','Hache en acier','Double hache en acier','Tronçonneuse','Grosse tronçonneuse','Abatteuse','Hache laser','Laser géant']},
 pick:{n:'Pioche',l:['Caillou pointu','Pioche en silex','Pioche polie','Pioche emmanchée','Pioche en bronze','Pioche en fer','Pioche trempée','Pioche en acier','Grande pioche en acier','Marteau-piqueur','Gros marteau-piqueur','Foreuse','Foreuse laser','Foreuse à plasma']},
 scy:{n:'Faux',from:1,l:['À mains nues','','','Faucille en silex','Faux en bronze','Faux en fer','Grande faux','Faux en acier','Faux double','Moissonneuse','Grosse moissonneuse','Moissonneuse-batteuse','Drone faucheur','Essaim de drones']},
 buc:{n:'Seau',from:1,few:[0,3,5,7,9,11],l:['Dans les mains','','','Seau en bois','Seau en bois','Seau cerclé de fer','Seau cerclé de fer','Pompe à main','Pompe à main','Pompe à moteur','Pompe à moteur','Capteur','Capteur','Capteur']}};
const DMG=l=>1.42**l,TSPD=l=>l<5?.44:l<9?.36:l<12?.2:.15,MANY=l=>l<4?1:l<6?2:l<8?3:l<10?4:l<12?6:9,REACH=l=>l<4?0:2+(l-4)*.32;
// Niveau d'outil attendu quand la matière se débloque, et ce qu'elle rapporte
const LVU=u=>u<1?0:u+1,YIELD=(ty,l)=>Math.max(2,Math.round(3*1.27**Math.max(0,l-LVU(RAW[ty].u))));
const TOOLW=[0,.05,.16,.22,.24,.26,.26,.28,.28,.3,.3,.3,.32,.34];// prix, en part du grand chantier de l'étape
const UP={
 dep:{n:'Entrepôt',l:['Tas par terre','Planches','Étagères','Petite réserve','Cave','Grande réserve','Grenier','Halle','Grand magasin','Hangar','Grand hangar','Silo géant','Silo robotisé','Stockage du futur'],v:[80,130,210,330,530,850,1350,2200,3500,5600,9000,14000,22000,36000],q:[0,0,1,2,3,4,5,6,7,8,9,10,11,11],w:[0,.18,.3,.3,.32,.34,.35,.35,.35,.35,.35,.35,.35,.45]},
 bag:{n:'Sac',l:['Dans les bras','Panier','Hotte','Grande hotte','Sac de cuir','Grand sac','Sac de voyage','Malle','Remorque légère','Grand coffre','Conteneur','Drone porteur','Soute volante'],q:[0,0,0,1,2,3,4,5,6,7,8,10,11],v:[8,14,22,34,50,70,100,140,190,260,350,480,650],w:[0,.03,.12,.16,.18,.2,.2,.22,.22,.24,.24,.26,.28]},
 move:{n:'Déplacement',l:['À pied','Bœuf et charrette','Char','Cheval','Grand cheval et chariot','C15 du Seigneur : l’épave','C15 du Seigneur : le retapé','C15 du Seigneur : le costaud','C15 du Seigneur : le gros moteur','C15 du Seigneur volant'],q:[0,1,2,3,5,7,7,8,9,10],v:[5.2,6,7,8.2,9,10.5,11.8,13,15,18],c:[1,1.3,1.5,1.7,2,2.6,3.4,4.5,6,9],w:[0,.3,.34,.34,.36,.12,.42,.44,.46,.46]},
 fast:{n:'Vitesse de l’équipe',l:['Tranquille','Motivée','Bien nourrie','Bien chaussée','Bien payée','Primes','Vélos','Formation','Robots assistants','Équipe d’élite'],q:[0,0,1,2,3,4,6,7,9,10],v:[1,1.15,1.3,1.45,1.65,1.85,2.1,2.35,2.65,3],w:[0,.16,.2,.22,.24,.24,.26,.28,.28,.3]},
 load:{n:'Charge de l’équipe',l:['À la main','Paniers','Hottes','Brouettes','Chariots','Tonneaux','Diables','Wagonnets','Chariots élévateurs','Remorques','Drones de charge'],q:[0,0,1,2,3,4,5,7,8,9,11],v:[1,1.5,2.2,3.1,4.4,6.2,8.6,12,17,24,34],w:[0,.18,.2,.22,.24,.24,.26,.28,.28,.3,.32]},
 dog:{n:'Loup',l:['Jeune loup','Loup rapide','Chien fidèle','Grand chien','Chien de course','Chien robot'],q:[0,1,3,5,7,10],v:[5.4,7,8.8,11,14,19],w:[0,.12,.14,.16,.18,.2]}};
// Choix à la fin de chaque âge : il change tes bonus et les couleurs de la ville
const PICK=[
 [{k:'marchand',n:'Marchand',d:'Tu vends tout 15 % plus cher',c:'#d8432e'},{k:'batisseur',n:'Bâtisseur',d:'Tout coûte 12 % de moins',c:'#3d6fb0'}],
 [{k:'chevalier',n:'Chevalier',d:'Tu voles moitié plus en duel',c:'#7a2f8a'},{k:'artisan',n:'Artisan',d:'Ateliers 25 % plus rapides',c:'#2d8a5a'}],
 [{k:'explorateur',n:'Explorateur',d:'Tu te déplaces 15 % plus vite et tu trouves plus d’objets rares',c:'#e08a2c'},{k:'banquier',n:'Banquier',d:'Commerces : gains +30 %',c:'#1f7a80'}],
 [{k:'industriel',n:'Industriel',d:'Tu récoltes 25 % de plus',c:'#4a4650'},{k:'ecolo',n:'Écolo',d:'Tout repousse deux fois plus vite',c:'#4f9a3a'}],
 [{k:'cyber',n:'Cité des robots',d:'Équipe 25 % plus rapide',c:'#7c5cff'},{k:'jardin',n:'Cité-jardin',d:'Tous les gains +15 %',c:'#2fae8a'}]];
// Objets rares : une série de six par âge
const COL=[['Dent de mammouth','Plume géante','Pointe de lance','Collier d’os','Lampe à huile','Ambre avec moustique'],['Dé à jouer','Blason ancien','Gant de fer','Grimoire','Coupe du roi','Écaille de dragon'],['Coquillage géant','Boussole','Carte au trésor','Perroquet empaillé','Longue-vue','Couronne engloutie'],['Bouchon de radiateur','Vieux ticket','Autoradio','Disque d’or','Klaxon italien','Clé du C15'],['Vis magnétique','Puce brûlée','Casque virtuel','Cœur de robot','Éclat de météorite','Cristal du futur']],RAR=[30,25,20,13,8,4];
// Tenues du personnage et de la statue : [nom, haut, chapeau]
const FITS=[['Cro-Magnon','#a8733f','#5a3218'],['Paysan','#c2a566','#8a6a34'],['Romain','#f4ecd8','#c4302b'],['Villageois','#6f8a4a','#4a3a2a'],['Chevalier','#aeb8c2','#7d8792'],['Capitaine','#2f4a86','#1c2230'],['Marchand','#7a2f4a','#2a1c2e'],['Mécano','#3f6f9a','#2b2f38'],['Pétrolier','#e0a52c','#d8432e'],['Citadin','#3a3f4c','#d8432e'],['Pilote de drone','#e8eef6','#2fb8c8'],['Voyageur du futur','#7c5cff','#8fe9ff']];
const LONG12=[60,60,60,75,75,90,90,150,150,150,120,120];// minutes visées par étape

/* ---------- Routes à wagon : du bord de chaque champ jusqu'à l'entrepôt ---------- */
const TW=[[-14.8,-36.1],[-17.5,-31],[-17.5,3.9],[-4.9,5.4]],TE=TW.map(([x,z])=>[-x,z]);
const LINE={bois:[[10.6,-36.1],...TE],silex:[[-20.5,-36.1],...TW],ble:[[20.5,-36.1],...TE],eau:[[41.4,-14.5],[17.5,-14.5],...TE.slice(2)],pierre:[[-41.4,-14.5],[-17.5,-14.5],...TW.slice(2)],argile:[[-42,-36.1],...TW],
 fer:[[-19,-51.2],[-15,-51.2],...TW],or:[[19,-51.2],[14.7,-51.2],...TE],charbon:[[7,-51.8],[14.6,-51.2],...TE],gemme:[[41,-36.1],...TE],cuivre:[[38,-54.4],[38,-36.1],...TE],petrole:[[-38.6,-55.2],[-38,-53],[-38,-36.1],...TW],
 sable:[[-8,-68.4],[-11.5,-67.5],[-11.5,-51.2],[-15,-51.2],...TW],lithium:[[9,-68.4],[12,-67.5],[12,-51.2],[14.7,-51.2],...TE]};
const WAG=['','Brouettes','Char à bœuf','Wagonnet en bois','Wagonnet en fer','Double wagonnet','Train à vapeur','Train diesel','Train électrique','Navette magnétique'],WCAP=[0,30,60,110,200,380,700,1300,2400,4500],WSPD=[0,4,5,6,7,8.5,10,12,15,20];
