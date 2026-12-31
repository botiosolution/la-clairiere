'use strict';
/* LA GROSSE DALLE : tous les réglages sont ici. Chaque zone est une chaîne : lame, tapis, machine, tapis, serveurs, clients. */
// Débit (portions par seconde) de chaque maillon selon son niveau. Le plus lent décide de tout.
const RATE=[0,.9,1.5,2.6,4.3,7,11,17,26,40];
const PRICE=[.5,1,1.5,2,3];
const PILE=[30,50,80,120,170,240,320,420,540,680],SLAB=[10,16,24,36,54,78,108,140,180,230],QMAX=[26,40,56,76,98,122,150,180,210,240];
const TIER=[0,10,27,70,165,370,820,1900,4300,9500];// prix moyen d'un maillon, par niveau
const CASHT=480,CASHG=1200;// secondes de ventes gardées pendant une absence : sans gérant, avec gérant
const ABSV=.25,ABSM=[120,300];// absence : vitesse, et secondes de ventes au maximum sans gérant, avec gérant
const F=[1,3,6,12,30];// prix de vente de chaque zone, par rapport aux frites
// Coûts réalistes : on part des prix de la zone 1, puis on tient compte de ce que le joueur gagne vraiment par seconde à ce moment-là
const INC=[.25,.25,.45,1.2,3.1,7.3,16.8,26.4,45,75],PREV=a=>a?RATE[4+a]*1.8*F.slice(0,a).reduce((x,y)=>x+y):0,DUR=[1.1,1.75,1.7,1.6,1.6],atTier=(c,a,t)=>c*DUR[a]*(F[a]*INC[t]+PREV(a))/INC[t];// DUR : les zones suivantes demandent plus de temps
const BL=['Levier à la main','Moteur','Lame affûtée','Double lame','Lame hydraulique','Lame de chantier','Lame laser','Lame à plasma','Lame cosmique','Lame légendaire'],TL=['Pas de tapis','Tapis','Tapis motorisé','Tapis large','Tapis rapide','Tapis turbo','Tapis en or','Tapis supersonique','Tapis fusée','Tapis légendaire'],SL=['Deux mains','Plateau','Grand plateau','Hotte','Hotte géante','Dos en béton'];
const ZN=[
 {n:'Frites',big:'Patate',raw:'frites',one:'cornets',the:'les frites',t1:'Tapis cru',t2:'Tapis cuit',m:'Friteuse',ml:['Petite friteuse','Friteuse de snack','Deux friteuses','Grandes friteuses','Trois friteuses','Friteuses industrielles','Friteuses en or','Friteuses volcan','Friteuses du futur','Friteuses légendaires'],s:'Sauce',sl:['Sans sauce','Ketchup','Mayo','Sauce samouraï','Cheddar fondu'],fire:'La friteuse brûle ! Va l’éteindre !',ok:'Feu éteint !',put:'Mets les frites dans la friteuse',cook:'Ça cuit…'},
 {n:'Burgers',big:'Vache',raw:'steaks',one:'burgers',the:'les burgers',t1:'Tapis steaks',t2:'Tapis burgers',m:'Grill',ml:['Petit grill','Grill de snack','Deux grills','Grands grills','Trois grills','Grills industriels','Grills en or','Grills volcan','Grills du futur','Grills légendaires'],s:'Garniture',sl:['Pain et steak','Salade','Fromage','Bacon','Truffe'],fire:'Le grill est en feu ! Va l’éteindre !',ok:'Feu éteint !',put:'Mets les steaks sur le grill',cook:'Ça grille…'},
 {n:'Citronnade',big:'Citron',raw:'quartiers',one:'gobelets',the:'la citronnade',t1:'Tapis citrons',t2:'Tapis gobelets',m:'Presse',ml:['Petite presse','Presse de snack','Deux presses','Grandes presses','Trois presses','Presses industrielles','Presses en or','Presses géantes','Presses du futur','Presses légendaires'],s:'Parfum',sl:['Nature','Menthe','Fraise','Pêche','Paillettes'],fire:'La presse fuit partout ! Va la réparer !',ok:'Fuite réparée !',put:'Mets les citrons dans la presse',cook:'Ça presse…'},
 {n:'Sorbets',big:'Pastèque',raw:'morceaux',one:'sorbets',the:'les sorbets',t1:'Tapis pastèque',t2:'Tapis sorbets',m:'Sorbetière',ml:['Petite sorbetière','Sorbetière de snack','Deux sorbetières','Grandes sorbetières','Trois sorbetières','Sorbetières industrielles','Sorbetières en or','Sorbetières polaires','Sorbetières du futur','Sorbetières légendaires'],s:'Coulis',sl:['Sans coulis','Fraise','Mangue','Pistache','Chocolat noir'],fire:'La sorbetière s’emballe ! Va la calmer !',ok:'Sorbetière calmée !',put:'Mets la pastèque dans la sorbetière',cook:'Ça gèle…'},
 {n:'Drive',big:'Meule',raw:'fromage',one:'pizzas',the:'le drive',t1:'Tapis fromage',t2:'Tapis pizzas',m:'Four',ml:['Petit four','Four de snack','Deux fours','Grands fours','Trois fours','Fours industriels','Fours en or','Fours volcan','Fours du futur','Fours légendaires'],s:'Supplément',sl:['Fromage seul','Champignons','Chorizo','Œuf','Feuille d’or'],fire:'Le four brûle ! Va l’éteindre !',ok:'Feu éteint !',put:'Mets le fromage dans le four',cook:'Ça dore…'}];
// x,z : place de la case. w : poids du prix. see : quand la case apparaît. n et l : textes, selon la zone A.
const UP={
 lame:{n:()=>'Lame',max:9,w:.9,x:7.4,z:-10.2,c1:4,l:()=>BL,see:()=>Z.sold>=8},
 t1:{n:()=>ZN[A].t1,max:9,w:.8,x:2.6,z:-2.6,c1:9,l:()=>TL,see:()=>Z.up.lame>0},
 fri:{n:()=>ZN[A].m,max:9,w:1.2,x:11.6,z:.9,c1:11,l:()=>ZN[A].ml,see:()=>Z.up.lame>0},
 t2:{n:()=>ZN[A].t2,max:9,w:.9,x:1.2,z:3.9,c1:20,l:()=>TL,see:()=>Z.up.caisse>0},
 caisse:{n:()=>'Serveurs',max:9,w:1.1,x:-8.2,z:6.4,c1:14,l:()=>['Toi','Un serveur','Deux serveurs','Trois serveurs','Quatre serveurs','Cinq serveurs','Six champions','Champions à roulettes','Champions à réaction','Champions légendaires'],see:()=>Z.up.t1>0},
 foule:{n:()=>'Enseigne',max:9,w:1.1,x:-11.3,z:6.4,c1:8,l:()=>['Aucune','Pancarte','Enseigne','Grande enseigne','Néons','Néons géants','Visible de l’espace','Visible de Mars','Visible de partout','Légende vivante'],see:()=>Z.up.fri>0},
 sauce:{n:()=>ZN[A].s,max:4,x:4.8,z:5.2,c:[0,25,100,300,850],l:()=>ZN[A].sl,see:()=>Z.up.caisse>0},
 ger:{n:()=>'Gérant',max:1,x:4.8,z:8.5,c:[0,180],l:()=>['Personne','Ramasse l’argent'],see:()=>Z.up.t2>0},
 burg:{n:()=>A<4?ZN[A+1].n:'Le trône',max:1,x:9.6,z:9,c:[0,4500],l:()=>['Fermé',A<4?CHAN[0][Z.trav||0]:CHAN[1][Z.trav||0]],see:()=>Z.up.t2>0}};
/* la carte : le nom du plat selon l'amélioration (sauce, garniture, parfum…), et son prix de vente */
const PLAT=[['Frites simples','Frites ketchup','Frites mayo','Frites samouraï','Frites cheddar'],['Burger simple','Burger salade','Burger fromage','Burger bacon','Burger truffe'],['Citronnade nature','Citronnade menthe','Citronnade fraise','Citronnade pêche','Citronnade à paillettes'],['Sorbet nature','Sorbet fraise','Sorbet mangue','Sorbet pistache','Sorbet chocolat'],['Pizza fromage','Pizza champignons','Pizza chorizo','Pizza à l’œuf','Pizza feuille d’or']],prixV=(a,l)=>Math.round(PRICE[l]*F[a]*100)/100;
const UK=Object.keys(UP),LINES=['lame','t1','fri','t2','caisse','foule'];
const r2=v=>{const p=10**Math.max(1,Math.floor(Math.log10(v))-1);return v<100?Math.round(v):Math.round(v/p)*p};
/* Ouvrir une zone est un chantier en 4 étapes. À la 2e étape, toutes les machines gagnent un niveau de plus : il y a toujours quelque chose à viser
   en attendant la suite. Un client passe par toutes les zones dans l'ordre, donc il faut aussi revenir monter les anciennes machines.
   Ces niveaux-là sont payés au prix de la zone qui les débloque. */
const BURG=[4500,38000,165000,580000,2800000],ETAPE=[.16,.24,.26,.34],CHAN=[['Acheter le terrain','Monter les murs','Installer la cuisine','Couper le ruban'],['Poser le socle','Sculpter le siège','Ajouter les dorures','Devenir Roi']],BACK=.4,capL=()=>3+S.z.length+(S.z[S.z.length-1].trav>1?1:0),lockd=(k,z=Z)=>LINES.includes(k)&&z.up[k]<UP[k].max&&z.up[k]+1>capL();
const upCost=(k,a=A,z=Z)=>{const u=UP[k],l=z.up[k]+1;if(l>u.max||lockd(k,z))return null;if(k==='burg')return r2(BURG[a]*ETAPE[z.trav||0]);if(l>5&&LINES.includes(k)&&l-5>a)return r2(atTier(TIER[l]*u.w,l-5,l)*BACK);const t=k==='ger'?3:k==='sauce'?l+1:l;return r2(atTier(u.c?u.c[l]:l===1?u.c1:TIER[l]*u.w,a,t))};
const rateL=(k,l)=>k==='fri'?[.5,...RATE.slice(1)][l]:k==='foule'?[.6,1.05,1.75,3,4.9,7.8,12,18.5,28,43][l]:RATE[l],rate=k=>rateL(k,Z.up[k]);

/* Le personnage : ces améliorations te suivent dans toutes les zones. e : effet à chaque niveau, c : prix en euros */
const ME={
 v:{n:'Jambes',d:'Tu cours plus vite',e:[6.8,7.6,8.4,9.3,10.2,11.2,12.4,13.8,15.5],c:[8,40,160,700,3000,12000,45000,150000],f:e=>Math.round(e/6.8*100)+' %'},
 b:{n:'Bras',d:'Tu portes une plus grande pile',e:[8,12,18,26,36,48,64,84,110],c:[4,18,70,280,1200,5000,20000,80000],f:e=>e+' plats'},
 m:{n:'Mains',d:'Tu ramasses et tu poses plus vite',e:[1,1.4,1.9,2.6,3.5,5,7],c:[12,70,320,1600,8000,40000],f:e=>'×'+String(e).replace('.',',')},
 f:{n:'Muscles',d:'Tes coups de levier coupent plus',e:[1,1.6,2.5,4,6,9,14],c:[6,35,180,900,5000,25000],f:e=>'×'+String(e).replace('.',',')},
 h:{n:'Chef',d:'Tes employés attendent plus avant une pause',e:[1,1.3,1.7,2.2,3,4],c:[25,150,900,6000,35000],f:e=>'×'+String(e).replace('.',',')},
 a:{n:'Aimant',d:'Les billets viennent de plus loin',e:[0,2,4,7,18],c:[15,120,1000,9000],f:e=>['À tes pieds','2 m','4 m','7 m','Toute la zone'][[0,2,4,7,18].indexOf(e)]},
 p:{n:'Charme',d:'Pourboires quand tu sers toi-même',e:[1,1.25,1.5,1.75,2,2.5],c:[20,140,1000,8000,50000],f:e=>e>1?'+'+Math.round((e-1)*100)+' %':'Aucun'}},MK=Object.keys(ME);
