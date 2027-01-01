'use strict';
/* COMBAT TEMPS : règles du combat. Aucun dessin ici, et aucun hasard caché : même graine + mêmes cartes jouées = même combat partout (utile pour les duels).
   Terrain : x de 0 à 18, y de 0 à 30. Camp 0 en bas (y petit), camp 1 en haut. Rivière au milieu, deux ponts. */
const DT=.05,FW=18,FH=30,RIV=15,PONT=[4,14],DUREE=180,PROLO=60,EMAX=10;
/* k : u troupe, b objet posé, s sort. t : ne vise que les tours et objets. air : vole. vair : peut toucher ce qui vole. Points et dégâts au niveau 1, +5 % par niveau */
const CARTES={
 canards:{n:'Armée de canards',r:0,c:3,role:'Coup tordu',d:'Douze canards. Tout seuls ils sont nuls, ensemble ils font peur.',say:'COIN COIN COIN',nb:12,hp:52,dmg:25,cd:1,rng:.7,sp:1.7,rad:.3},
 claquettes:{n:'Le mec en claquettes',r:0,c:2,role:'Dégâts',d:'Très rapide, puis il perd une claquette et finit à cloche-pied.',say:'J’arrive, j’arrive !',hp:340,dmg:80,cd:.9,rng:.9,sp:3,rad:.5},
 bbq:{n:'Barbecue',r:0,c:4,role:'Défense',d:'L’odeur attire les ennemis autour de lui, et la braise les brûle.',say:'C’est prêt !',k:'b',hp:850,life:24,dmg:30,rad:.8},
 voisin:{n:'Le voisin à la perceuse',r:0,c:5,role:'Tank',d:'Lent et costaud. Il ignore tout le monde et perce les tours.',say:'Il est 7 h, et alors ?',t:1,hp:1850,dmg:115,cd:.7,rng:.9,sp:.95,rad:.7},
 menage:{n:'Mamie Ménage',r:0,c:3,role:'Soutien',d:'Elle soigne les alliés autour d’elle et chasse les autres à coups de balai.',say:'Essuyez vos pieds !',hp:520,dmg:62,cd:1,rng:1.3,sp:1.25,rad:.5},
 pigeon:{n:'Pigeon kamikaze',r:0,c:3,role:'Dégâts',d:'Il vole, il vise, il s’écrase. Ça fait des dégâts tout autour.',say:'Rrrou rrrou…',air:1,vair:1,hp:230,dmg:390,ar:1.9,cd:.1,rng:.5,sp:2.5,rad:.4},
 nain:{n:'Nain de jardin',r:0,c:3,role:'Défense',d:'Il ne bouge pas, mais il lance des cailloux sur tout, même ce qui vole.',say:'Pas sur la pelouse !',k:'b',vair:1,hp:620,life:28,dmg:48,cd:.8,rng:5.8,rad:.5},
 mouette:{n:'Mouette voleuse',r:0,c:3,role:'Coup tordu',d:'Elle vole, et pique un peu d’énergie à chaque coup de bec.',say:'MES FRITES !',air:1,vair:1,hp:310,dmg:66,cd:1,rng:.8,sp:2,rad:.4},
 piscine:{n:'Piscine gonflable',r:0,c:3,role:'Défense',d:'Les ennemis qui marchent dedans glissent et n’avancent presque plus.',say:'PLOUF !',k:'b',hp:760,life:19,dmg:46,rad:.9},
 videur:{n:'Videur de boîte',r:0,c:4,role:'Tank',d:'Costaud. Un coup sur trois envoie l’ennemi voler en arrière.',say:'Pas de baskets.',hp:1250,dmg:105,cd:1.2,rng:1,sp:1.15,rad:.7},
 six:{n:'Le gars 6-7',r:1,c:3,role:'Défense',d:'Toutes les 5 secondes, les ennemis proches s’arrêtent pour le regarder.',say:'SIX-SEVEN !',hp:780,dmg:70,cd:1,rng:1,sp:1.3,rad:.5},
 petanque:{n:'Papi pétanque',r:1,c:4,role:'Soutien',d:'Il tire de très loin, et sa boule touche tout un groupe.',say:'Tu tires ou tu pointes ?',vair:1,hp:390,dmg:90,ar:1.3,cd:1.6,rng:6,sp:1.1,rad:.5},
 soudure:{n:'Papi Soudure',r:1,c:4,role:'Dégâts',d:'Il va droit à la tour avec son poste. Plus il soude, plus ça chauffe. Si on le dérange, il recommence.',say:'Regarde pas la lumière !',t:1,hp:1250,dmg:39,cd:.5,rng:1,sp:1.1,rad:.6},
 c15:{n:'C15 piégé',r:1,c:4,role:'Dégâts',d:'Il fonce dans la première tour et explose. Une chance sur dix de caler en route.',say:'VROUM… TEUF TEUF',t:1,hp:900,dmg:480,ar:2.2,cd:.1,rng:.6,sp:2.4,rad:.8},
 chevre:{n:'Chèvre hurlante',r:1,c:4,role:'Soutien',d:'Son cri repousse tout le monde, et fait changer Coup de Boule de camp.',say:'BÊÊÊÊÊÊÊÊ',hp:860,dmg:92,cd:1.1,rng:.9,sp:1.5,rad:.5},
 laver:{n:'Machine à laver',r:1,c:5,role:'Tank',d:'En plein essorage. Elle encaisse et tape tout ce qui est autour.',say:'1400 TOURS !',hp:1400,dmg:70,cd:1,rng:.9,ar:1.9,sp:.95,rad:.7},
 infiltre:{n:'L’Infiltré',r:1,c:4,role:'Coup tordu',d:'Avec sa fausse moustache, personne ne le remarque avant la tour.',say:'C’était moi !',t:1,hp:560,dmg:125,cd:1.2,rng:.9,sp:1.5,rad:.5},
 lag:{n:'Lag',r:1,c:3,role:'Coup tordu',d:'Tout le camp adverse se fige pendant 3 secondes. Connexion perdue…',say:'CONNEXION PERDUE…',k:'s'},
 gamer:{n:'Le Gamer',r:2,c:4,role:'Dégâts',d:'Tout petit, tout faible, avec son PC. Mais il clique vite et de loin, et s’il perd, il rage et tout explose.',say:'GG EZ',vair:1,hp:200,dmg:69,cd:.8,rng:6,sp:1.2,rad:.4},
 boule:{n:'Coup de Boule',r:2,c:4,role:'Dégâts',d:'Il tourne sur lui-même, puis fonce sur une tour. 7 fois sur 10, c’est la bonne…',say:'AAAAAAAAH !',t:1,hp:1400,dmg:350,cd:1.5,rng:.9,sp:1.8,rad:.6},
 shawn:{n:'Shawn',r:2,c:5,role:'Tank',dog:1,d:'Berger allemand noir, énorme et calme. Il grogne en arrivant, et les ennemis s’en prennent à lui.',say:'GRRRRRR',hp:1950,dmg:105,cd:1.1,rng:1,sp:1.25,rad:.8},
 baggi:{n:'Baggi',r:2,c:4,role:'Tank et dégâts',dog:1,d:'Malinois croisé berger. Il attrape un ennemi et ne le lâche plus.',say:'WOUF !',hp:1000,dmg:100,cd:1,rng:.9,sp:1.7,rad:.6},
 mia:{n:'Mia',r:2,c:3,role:'Soutien',dog:1,d:'Malinoise toute fine et très rapide. Elle mord aux mollets : l’ennemi marche et tape moins vite.',say:'Wif wif wif !',hp:470,dmg:66,cd:.7,rng:.9,sp:3,rad:.45},
 raul:{n:'Raul',r:2,c:3,role:'Dégâts',dog:1,d:'Petit beagle. Il flaire l’ennemi le plus faible, et tape plus fort à chaque coup.',say:'AOUUUUUUH',hp:480,dmg:72,cd:.8,rng:.8,sp:2.1,rad:.4},
 papa:{n:'Papa Bricoleur',r:3,c:5,role:'Tank',d:'Costaud. Marteau dans une main, pied de biche dans l’autre. Il répare aussi un peu tes tours en arrivant.',say:'Je vais t’arranger ça !',hp:1700,dmg:155,cd:1.3,rng:1.1,sp:1.1,rad:.8},
 moto:{n:'Tonton Moto-Cross',r:3,c:5,role:'Dégâts',d:'Une main sur le guidon, une bière dans l’autre. Il zigzague, prend de l’élan et percute tout le monde.',say:'TENEZ MA BIÈRE !',hp:1000,dmg:170,cd:1.2,rng:1,sp:2.5,rad:.7},
 tatie:{n:'Tatie Grincheuse',r:3,c:5,role:'Coup tordu',d:'En pyjama vert, elle vole l’énergie des autres. Elle n’aime personne.',say:'Je déteste ça !',hp:900,dmg:115,cd:1.1,rng:1.1,sp:1.35,rad:.55},
 maman:{n:'Maman Gâteau',r:3,c:5,role:'Soutien',d:'Elle lance des gâteaux qui éclatent, et ses alliés tapent plus fort et courent plus vite.',say:'Qui veut une part ?',vair:1,hp:700,dmg:90,ar:1.4,cd:1.4,rng:5,sp:1.1,rad:.6},
 jo:{n:'Baby Jo',r:4,c:6,role:'Imprévisible',d:'Une toute petite avec des feutres énormes. Elle court partout, et ses gribouillis font très mal.',say:'HIHIHIHIHI !',hp:1150,dmg:95,cd:.8,rng:.9,sp:2.1,rad:.45}};
const IDS=Object.keys(CARTES);for(const i of IDS){const c=CARTES[i];c.id=i;c.k=c.k||'u'}
const CHIENS=['shawn','baggi','mia','raul'];
/* duos : quand les deux sont en vie dans le même camp */
const DUOS=[{id:'d1',a:['shawn','papa'],n:'Le chien du chantier',d:'Shawn protège Papa Bricoleur et prend une partie des coups à sa place.'},
 {id:'d2',a:['baggi','moto'],n:'Side-car',d:'Baggi court aussi vite que la moto, et les deux tapent plus fort.'},
 {id:'d3',a:['mia','tatie'],n:'Pyjama assorti',d:'Chaque morsure de Mia vole de l’énergie pour Tatie.'},
 {id:'d4',a:['raul','maman'],n:'Les miettes',d:'Chaque gâteau lancé soigne Raul et le rend plus fort.'},
 {id:'d5',a:['soudure','c15'],n:'Contrôle technique',d:'Papi Soudure blinde le C15, qui encaisse bien mieux.'},
 {id:'d6',a:['gamer','six'],n:'Trop d’écran',d:'Les deux tapent plus vite.'},
 {id:'d7',a:['bbq','boule'],n:'Ça sent bon par ici',d:'Coup de Boule part toujours du bon côté.'},
 {id:'d8',a:['laver','menage'],n:'Lessive du dimanche',d:'Mamie Ménage répare la machine et la fait tourner plus vite.'},
 {id:'d9',a:['mouette','pigeon'],n:'Terreur du ciel',d:'Le pigeon et la mouette font plus mal.'},
 {id:'c1',a:['canards','piscine'],n:'Tous à l’eau !',d:'Les canards nagent : ils vont plus vite et pincent plus fort.'},
 {id:'c2',a:['petanque','claquettes'],n:'L’équipe du camping',d:'Papi pétanque et Le mec en claquettes tapent plus fort.'},
 {id:'c3',a:['gamer','lag'],n:'Ça lag !',d:'Joue Lag avec Le Gamer sur le terrain : il rage et tape deux fois plus vite pendant 7 secondes.'},
 {id:'c4',a:['videur','infiltre'],n:'Il est avec moi',d:'Le videur laisse passer L’Infiltré, qui reste caché pour ses deux premiers coups.'},
 {id:'j1',a:['jo','papa'],n:'Papa et sa fille',d:'Papa veille sur Baby Jo : elle prend moins de coups, et lui tape plus fort.'},
 {id:'j2',a:['jo','maman'],n:'L’heure du goûter',d:'Maman a toujours un gâteau pour Baby Jo, qui récupère de la vie sans arrêt.'},
 {id:'j3',a:['jo','moto'],n:'Un tour avec Tonton',d:'Baby Jo court plus vite, et Tonton fait le malin : il tape plus fort.'},
 {id:'j4',a:['jo','tatie'],n:'La préférée de Tatie',d:'Baby Jo pique de l’énergie à chaque coup, comme Tatie lui a appris.'},
 {id:'j5',a:['jo','petanque'],n:'La partie de billes',d:'Papi pétanque veut l’impressionner : ses boules font plus mal.'},
 {id:'j6',a:['jo','soudure'],n:'L’apprentie de Papi',d:'Papi Soudure reste concentré : même dérangé, il ne repart plus de zéro.'},
 {id:'j7',a:['jo','menage'],n:'Qui a dessiné par terre ?',d:'Mamie Ménage râle, mais elle soigne Baby Jo deux fois mieux.'},
 {id:'f1',a:['papa','maman'],n:'Les amoureux',d:'Papa et Maman tapent plus fort, et Papa récupère un peu de vie.'},
 {id:'f2',a:['tatie','moto'],n:'Tatie et Tonton',d:'Tonton pique de l’énergie en percutant, et Tatie avance plus vite.'},
 {id:'f3',a:['petanque','menage'],n:'Cinquante ans de mariage',d:'Papi pétanque et Mamie Ménage tapent plus fort et récupèrent de la vie.'},
 {id:'m2',a:['jo','chien'],n:'Chien colorié',d:'Baby Jo colorie le chien : il tape plus fort et laisse des gribouillis.'},
 {id:'meute',a:CHIENS,n:'La meute',d:'Les quatre chiens ensemble : ils tapent beaucoup plus fort.'},
 {id:'arc',a:['jo',...CHIENS],n:'LA MEUTE ARC-EN-CIEL',d:'Baby Jo et les quatre chiens. Le coup le plus fort du jeu.'}];
const dst=(a,b)=>Math.sqrt((a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y)),cl=(v,a,b)=>v<a?a:v>b?b:v,NIV=l=>1+.05*(l-1);
const alea=G=>{G.r=(G.r*48271)%2147483647;return G.r/2147483647};
const TOURS=[[4,6,0],[14,6,0],[9,2.6,1]];
/* d : deux équipes de 8 cartes, n : leurs niveaux {id:niveau}, nt : niveau des tours */
const nouveau=(graine,d,n,nt=[1,1])=>{const G={r:(graine%2147483646)+1,t:0,u:[],z:[],fx:[],e:[5,5],gel:[0,0],rage:[0,0],id:1,n,m:[[],[]],q:[[],[]],duo:[{},{}],fin:0,gagne:-1,tours:[0,0],stat:{}};
 for(const s of[0,1]){const l=[...d[s]];for(let i=l.length-1;i>0;i--){const j=Math.floor(alea(G)*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.m[s]=l.slice(0,4);G.q[s]=l.slice(4);
  for(const[x,y,g]of TOURS){const v=NIV(nt[s]);G.u.push({id:G.id++,s,k:g?'chateau':'tour',tw:1,x,y:s?FH-y:y,hp:(g?2700:1550)*v,mx:(g?2700:1550)*v,dmg:(g?66:58)*v,cd:g?1:.8,at:0,rng:g?6.6:7,rad:g?1.5:1.1,vair:1,dort:g?1:0})}}return G};
const fx=(G,t,o)=>{G.fx.push({t,...o})};
const defC=u=>CARTES[u.k]||u,vivant=u=>u.hp>0;
const tourDe=(G,s,i)=>G.u.find(u=>u.tw&&u.s===s&&(i===2?u.k==='chateau':u.k==='tour'&&(u.x<9)===(i===0)));
/* où peut-on poser ? dans son camp, et plus loin du côté où une tour adverse est tombée */
const posable=(G,s,k,x,y)=>{if(CARTES[k].k==='s')return true;const Y=s?FH-y:y;if(x<.6||x>FW-.6||Y<.6)return false;if(Y<=13.4)return!G.u.some(u=>u.tw&&u.s===s&&dst(u,{x,y})<u.rad+.3);return Y>=16.6&&Y<=21.5&&!tourDe(G,1-s,x<9?0:1)};
const pose=(G,s,k,x,y,niv)=>{const c=CARTES[k],v=NIV(niv),nb=c.nb||1;for(let i=0;i<nb;i++){const a=nb>1?[((i%4)-1.5)*.75,((i/4|0)-1)*.75]:[0,0];const cf=G.chef&&G.chef[s]===k?1.1:1;G.u.push({id:G.id++,s,k,cf:cf>1?1:0,n:niv,x:cl(x+a[0],.5,FW-.5),y:y+a[1],hp:c.hp*v*cf,mx:c.hp*v*cf,dmg:(c.dmg||0)*v,cd:c.cd||1,at:0,rng:c.rng||0,rad:c.rad,sp:c.sp||0,air:c.air||0,vair:c.vair||0,age:0,wait:k==='boule'?2:1,stun:0,lent:0,buf:0,p:0,ch:1,pv:c.life||0,inv:k==='infiltre'?1:0,dx:0,dy:s?-1:1})}
 fx(G,'pose',{k,s,x,y});if(k==='papa')for(const t of G.u)if(t.tw&&t.s===s)t.hp=Math.min(t.mx,t.hp+t.mx*.04)};
const jouer=(G,s,k,x,y)=>{const i=G.m[s].indexOf(k),c=CARTES[k];if(G.fin||i<0||G.e[s]<c.c||G.gel[s]>0||!posable(G,s,k,x,y))return false;G.e[s]-=c.c;G.q[s].push(k);G.m[s][i]=G.q[s].shift();const st=G.stat[k]||(G.stat[k]=[0,0]);st[s]++;
 if(k==='lag'){G.gel[1-s]=2.6+.08*((G.n[s][k]||1)-1);G.rage[s]=7;fx(G,'lag',{s});return true}pose(G,s,k,x,y,G.n[s][k]||1);return true};
const DEB={};
const blesse=(G,v,d,src)=>{if(v.hp<=0)return;const D=G.duo[v.s];if(v.k==='papa'&&D.d1){const w=G.u.find(u=>u.k==='shawn'&&u.s===v.s&&u.hp>0);if(w){w.hp-=d*.3;d*=.6}}if(v.k==='c15'&&D.d5)d*=.6;if(D.arc&&(v.k==='jo'||CARTES[v.k]&&CARTES[v.k].dog))d*=.75;if(v.k==='jo'&&D.j1)d*=.8;
 if(src&&src.k)DEB[src.k]=(DEB[src.k]||0)+Math.min(d,v.hp);v.hp-=d;v.dort=0;if(v.inv&&src&&src.at)v.vu=1;if(v.k==='jo'){v.p+=d;if(v.p>v.mx*.3&&v.hp>0){v.p=0;v.stun=Math.max(v.stun,1.6);v.sp=Math.min(3.4,v.sp*1.25);fx(G,'dit',{id:v.id,m:'Boude…'})}}
 if(v.hp<=0)mort(G,v)};
const zone=(G,s,x,y,r,d,src,vol=1)=>{for(const v of G.u)if(v.s!==s&&v.hp>0&&(vol||!v.air)&&dst(v,{x,y})<=r+v.rad*.6)blesse(G,v,v.tw?d*.8:d,src)};
const mort=(G,v)=>{fx(G,'mort',{k:v.k,s:v.s,x:v.x,y:v.y});if(v.k==='gamer'){fx(G,'boum',{x:v.x,y:v.y,r:2.6});fx(G,'dit',{x:v.x,y:v.y,m:'C’EST LE LAG !'});zone(G,v.s,v.x,v.y,2.6,240*NIV(v.n),v)}if(v.k==='c15'&&!v.boum){v.boum=1;fx(G,'boum',{x:v.x,y:v.y,r:1.8});zone(G,v.s,v.x,v.y,1.8,v.dmg*.35,v)}
 if(v.tw){G.tours[1-v.s]+=v.k==='chateau'?3:1;const c=G.u.find(u=>u.k==='chateau'&&u.s===v.s);if(c)c.dort=0;if(v.k==='chateau')finir(G,1-v.s);else if(G.t>=DUREE)finir(G,1-v.s)}};
const finir=(G,g)=>{if(!G.fin){G.fin=1;G.gagne=g;fx(G,'fin',{g})}};
const pousse=(G,v,x,y,f)=>{if(v.tw||defC(v).k==='b')return;const d=dst(v,{x,y})||1,g=f/(v.k==='voisin'||v.k==='shawn'||v.k==='papa'||v.k==='laver'?1.8:1);v.x=cl(v.x+(v.x-x)/d*g,.5,FW-.5);v.y=cl(v.y+(v.y-y)/d*g,.6,FH-.6);if(!v.air&&Math.abs(v.y-RIV)<1.2&&Math.min(Math.abs(v.x-4),Math.abs(v.x-14))>1.3)v.y=v.y<RIV?13.7:16.3;v.ch=1;v.p=v.k==='soudure'&&!G.duo[v.s].j6?0:v.p};
const batim=v=>v.tw||defC(v).k==='b';
/* qui vise-t-on ? */
const cible=(G,u)=>{const c=CARTES[u.k];let m=null,md=1e9;
 if(!u.air&&!u.tw&&u.k!=='jo')for(const v of G.u)if(v.k==='bbq'&&v.s!==u.s&&v.hp>0&&v.wait<=0){const d=dst(u,v);if(d<(c.dog?8.5:6.5)&&d<md){md=d;m=v}}if(m)return m;
 if(u.nargue>0){const w=G.u.find(v=>v.id===u.nid&&v.hp>0);if(w&&(!w.air||u.vair))return w}
 if(!(c&&c.t)){let best=1e9;const vue=u.tw?u.rng:Math.max(5.5,u.rng+.5);for(const v of G.u){if(v.s===u.s||v.hp<=0||v.tw||v.inv&&!v.vu||v.air&&!u.vair)continue;const d=dst(u,v)-v.rad;if(d>vue)continue;const p=u.k==='raul'?v.hp*.01+d*.3:d;if(p<best){best=p;m=v}}if(m||u.tw)return m}
 for(const v of G.u)if(v.s!==u.s&&v.hp>0&&batim(v)&&(v.tw||c.t&&dst(u,v)<6)){const d=dst(u,v)*(v.k==='chateau'?1.08:1);if(d<md){md=d;m=v}}return m};
const avance=(G,u,tx,ty,sp)=>{if(!u.air){const la=u.y<RIV,lb=ty<RIV,b=Math.abs(u.x-4)+Math.abs(tx-4)*.4<Math.abs(u.x-14)+Math.abs(tx-14)*.4?4:14,dans=Math.abs(u.y-RIV)<1.35;if(la!==lb||dans){const dir=ty>u.y?1:-1;if(Math.abs(u.x-b)>.85&&!dans){tx=b;ty=la?13.5:16.5}else{tx=cl(u.x,b-.8,b+.8);ty=la!==lb||dans?RIV+dir*1.8:ty}}}
 let dx=tx-u.x,dy=ty-u.y,d=Math.sqrt(dx*dx+dy*dy)||1;dx/=d;dy/=d;if(u.k==='moto'){const w=u.age*1.1%2,z=(w<1?w:2-w)*2-1;if(Math.abs(u.y-RIV)>2.2){const a=dx;dx+=-dy*z*.8;dy+=a*z*.8}}const v=Math.min(sp*DT,d);u.x+=dx*v;u.y+=dy*v;u.dx=dx;u.dy=dy;u.mv=1};
const frappe=(G,u,v)=>{const c=CARTES[u.k],D=G.duo[u.s];let d=u.dmg*u.mul;
 if(u.tw){fx(G,'tir',{k:u.k,x:u.x,y:u.y,a:v.x,b:v.y,h:1});blesse(G,v,d,u);return}
 u.hit=(u.hit||0)+1;
 if(u.k==='raul'){d*=Math.min(2.2,1+.12*(u.p++))}
 if(u.k==='soudure'){u.p=Math.min(14,u.p+1);d*=1+u.p*.22;fx(G,'etin',{x:v.x,y:v.y})}
 if(u.k==='papa'&&batim(v))d*=1.15;
 if(u.k==='moto'){if(u.elan>2.2){d*=1.8;pousse(G,v,u.x,u.y,2);fx(G,'dit',{id:u.id,m:'BAM !'})}u.elan=0}
 if(u.k==='infiltre'){if(u.inv&&D.c4&&u.hit<3)d*=1.5;else if(u.inv){u.inv=0;d*=1.6;fx(G,'dit',{id:u.id,m:c.say})}}
 if(u.k==='videur'&&u.hit%3===0){pousse(G,v,u.x,u.y,2.6);fx(G,'dit',{id:u.id,m:'DEHORS !'})}
 if(u.k==='mia'){v.lent=1.6;if(D.d3){vole(G,u,.1)}}
 if(u.k==='baggi'&&!v.tw)v.tenu=1.15;
 if(u.k==='mouette')vole(G,u,.18);if(u.k==='jo'&&D.j4)vole(G,u,.1);if(u.k==='moto'&&D.f2)vole(G,u,.15);if(u.k==='tatie')vole(G,u,.35);
 if(u.k==='maman'&&D.d4)for(const w of G.u)if(w.k==='raul'&&w.s===u.s&&w.hp>0){w.hp=Math.min(w.mx,w.hp+w.mx*.1);w.p+=1}
 if(u.k==='c15'||u.k==='pigeon'){u.boum=1;fx(G,'boum',{x:v.x,y:v.y,r:c.ar});zone(G,u.s,u.x,u.y,c.ar,d,u);u.hp=0;fx(G,'mort',{k:u.k,s:u.s,x:u.x,y:u.y});return}
 if(u.rng>2)fx(G,'tir',{k:u.k,x:u.x,y:u.y,a:v.x,b:v.y,h:1});else fx(G,'coup',{id:u.id,x:v.x,y:v.y,d});
 if(c.ar)zone(G,u.s,u.k==='laver'?u.x:v.x,u.k==='laver'?u.y:v.y,c.ar,d,u,u.vair);else blesse(G,v,d,u);
 if(u.k==='boule'&&alea(G)<.1&&!D.d7&&u.hp>0){retourne(G,u)}};
const retourne=(G,u)=>{u.s=1-u.s;u.at=1;u.hit=0;fx(G,'dit',{id:u.id,m:'Euh… c’est par où ?'});fx(G,'camp',{id:u.id})};
const vole=(G,u,q)=>{const a=1-u.s,n=Math.min(q,G.e[a]);G.e[a]-=n;G.e[u.s]=Math.min(EMAX,G.e[u.s]+n);if(n>0)fx(G,'vol',{id:u.id})};
const majDuos=G=>{for(const s of[0,1]){const vu={};let nc=0;for(const u of G.u)if(u.s===s&&u.hp>0&&!u.tw&&u.wait<=0)vu[u.k]=1;if(G.rage[s]>0)vu.lag=1;for(const k of CHIENS)if(vu[k])nc++;const o=G.duo[s],n={};for(const d of DUOS)if(d.id==='m2'?vu.jo&&nc:d.a.every(k=>vu[k])){n[d.id]=1;if(!o[d.id])fx(G,'duo',{s,d:d.id})}n.nc=nc;G.duo[s]=n}};
const pas=G=>{if(G.fx.length>600)G.fx.length=0;if(G.fin)return;G.t+=DT;const vite=G.t>=DUREE-60?2:1;for(const s of[0,1]){G.e[s]=Math.min(EMAX,G.e[s]+DT/2.8*vite);if(G.gel[s]>0)G.gel[s]-=DT;if(G.rage[s]>0)G.rage[s]-=DT}
 majDuos(G);
 for(const z of G.z){z.t-=DT;z.c-=DT;if(z.c<=0){z.c=.25;for(const v of G.u)if(v.s!==z.s&&v.hp>0&&!v.air&&!v.tw&&dst(v,z)<z.r+v.rad*.5)blesse(G,v,z.d*.25,z)}}G.z=G.z.filter(z=>z.t>0);
 for(let i=0,L=G.u.length;i<L;i++){const u=G.u[i];if(u.hp<=0)continue;const c=CARTES[u.k],D=G.duo[u.s];u.mv=0;if(!u.tw)u.age+=DT;
  if(u.pv){u.pv-=DT;u.hp-=u.mx/c.life*DT*.6;if(u.pv<=0||u.hp<=0){u.hp=0;fx(G,'mort',{k:u.k,s:u.s,x:u.x,y:u.y});continue}}
  if(u.nargue>0)u.nargue-=DT;if(u.lent>0)u.lent-=DT;if(u.buf>0)u.buf-=DT;if(u.tenu>0)u.tenu-=DT;
  if(u.wait>0){u.wait-=DT;if(u.wait<=0){fx(G,'dit',{id:u.id,m:c.nb&&i%12?'':c.say});if(u.k==='boule'&&!G.u.some(v=>v.k==='bbq'&&v.s===u.s&&v.hp>0)&&alea(G)<.3)retourne(G,u);if(u.k==='shawn')for(const v of G.u)if(v.s!==u.s&&!v.tw&&v.hp>0&&dst(u,v)<6){v.nargue=4;v.nid=u.id}}continue}
  if(G.gel[u.s]>0)continue;if(u.stun>0){u.stun-=DT;if(u.k==='soudure'&&!D.j6)u.p=0;continue}
  if(u.at>0)u.at-=DT*(u.lent>0?.65:1)*(D.d6&&(u.k==='gamer'||u.k==='six')?1.25:1)*(D.d8&&u.k==='laver'?1.25:1)*(D.c3&&u.k==='gamer'?2:1);
  // bonus de dégâts et de vitesse
  let m=1,sp=u.sp;if(u.buf>0){m*=1.2;sp*=1.12}if(c&&c.dog){m*=1+.07*(D.nc-1);if(D.meute)m*=1.1;if(D.m2)m*=1.12}if(D.arc&&(u.k==='jo'||c&&c.dog)){m*=1.25;sp*=1.2}if(D.d2){if(u.k==='baggi')sp=Math.max(sp,2.5);if(u.k==='baggi'||u.k==='moto')m*=1.2}if(D.d9&&(u.k==='pigeon'||u.k==='mouette'))m*=1.2;if(D.c1&&u.k==='canards'){m*=1.35;sp*=1.4}if(D.j1&&u.k==='papa')m*=1.12;if(D.j3){if(u.k==='jo')sp*=1.2;if(u.k==='moto')m*=1.15}if(D.j5&&u.k==='petanque')m*=1.15;if(D.f1&&(u.k==='papa'||u.k==='maman'))m*=1.07;if(D.f2&&u.k==='tatie')sp*=1.3;if(D.f3&&(u.k==='petanque'||u.k==='menage'))m*=1.1;if(D.j2&&u.k==='jo'||D.f1&&u.k==='papa'||D.f3&&(u.k==='petanque'||u.k==='menage'))u.hp=Math.min(u.mx,u.hp+u.mx*(u.k==='papa'?.006:u.k==='jo'?.015:.01)*DT);if(D.c2&&(u.k==='petanque'||u.k==='claquettes'))m*=1.25;u.mul=m;
  if(u.lent>0)sp*=.6;if(u.eau>0){u.eau-=DT;sp*=.3}
  // pouvoirs réguliers
  if(u.k==='bbq'){u.p-=DT;if(u.p<=0){u.p=.5;zone(G,u.s,u.x,u.y,2.3,u.dmg,u,0)}continue}
  if(u.k==='piscine'){u.p-=DT;for(const v of G.u)if(v.s!==u.s&&!v.air&&!v.tw&&v.hp>0&&dst(u,v)<2.7+v.rad*.4)v.eau=.1;if(u.p<=0){u.p=.5;zone(G,u.s,u.x,u.y,2.7,u.dmg,u,0)}continue}
  if(u.k==='claquettes'&&u.age>5&&!u.p){u.p=1;u.sp=1.4;fx(G,'dit',{id:u.id,m:'Ma claquette !'})}
  if(u.k==='menage'){u.p-=DT;if(u.p<=0){u.p=1;let n=0;for(const v of G.u)if(v.s===u.s&&v!==u&&!v.tw&&v.hp>0&&v.hp<v.mx&&dst(u,v)<4&&defC(v).k!=='b'){v.hp=Math.min(v.mx,v.hp+(48+(D.d8&&v.k==='laver'?35:0)+(D.j7&&v.k==='jo'?48:0))*NIV(u.n));n=1;fx(G,'soin',{x:v.x,y:v.y})}}}
  if(u.k==='maman')for(const v of G.u)if(v.s===u.s&&v!==u&&!v.tw&&dst(u,v)<4)v.buf=.3;
  if(u.k==='six'){u.p-=DT;if(u.p<=0){let n=0;for(const v of G.u)if(v.s!==u.s&&!v.tw&&v.hp>0&&dst(u,v)<3.8){v.stun=Math.max(v.stun||0,1.8);n++}if(n){u.p=5;fx(G,'dit',{id:u.id,m:'SIX-SEVEN !'});fx(G,'onde',{x:u.x,y:u.y,r:3.8})}else u.p=.3}}
  if(u.k==='chevre'){u.p-=DT;if(u.p<=0){let n=0;for(const v of G.u)if(v.s!==u.s&&!batim(v)&&v.hp>0&&dst(u,v)<3.8){n++;pousse(G,v,u.x,u.y,2.8);v.stun=Math.max(v.stun||0,.5);blesse(G,v,55*NIV(u.n),u);if(v.k==='boule'&&v.hp>0)retourne(G,v)}if(n){u.p=4.5;fx(G,'dit',{id:u.id,m:c.say});fx(G,'onde',{x:u.x,y:u.y,r:3.8})}else u.p=.3}}
  if(u.k==='c15'&&!u.cal&&Math.abs(u.y-RIV)<.6){u.cal=1;if(alea(G)<.1){u.stun=3.5;fx(G,'dit',{id:u.id,m:'Il a calé !'});continue}}
  if((u.k==='jo'||D.m2&&c&&c.dog)){u.gr=(u.gr||0)-DT;if(u.gr<=0&&!u.air){u.gr=u.k==='jo'?.38:.8;G.z.push({s:u.s,x:u.x,y:u.y,r:u.k==='jo'?1:.75,t:u.k==='jo'?4:2.5,c:0,d:(u.k==='jo'?52:34)*NIV(u.n)*(D.arc?1.3:1),k:'jo',h:Math.floor(alea(G)*8)})}}
  if(u.tw&&u.dort)continue;
  const v=cible(G,u);if(!v)continue;const d=dst(u,v)-v.rad-u.rad*(u.tw?0:.5);
  if(d<=u.rng){u.dx=(v.x-u.x)/(d+v.rad+.01);u.dy=(v.y-u.y)/(d+v.rad+.01);if(u.k==='moto'&&u.elan===undefined)u.elan=0;if(u.at<=0){u.at=u.cd;frappe(G,u,v)}}
  else if(sp>0&&!(u.tenu>0)){if(u.k==='moto')u.elan=(u.elan||0)+DT;let tx=v.x,ty=v.y;if(u.k==='jo'){u.w=(u.w||0)-DT;if(u.w<=0){u.w=.55;u.ax=(alea(G)-.5)*9;u.ay=(alea(G)-.5)*5}if(Math.abs(u.y-RIV)>2.4){tx+=u.ax*Math.min(1,d/4);ty+=u.ay*Math.min(1,d/4)}}avance(G,u,tx,ty,sp);if(u.k==='jo'&&!u.air&&Math.abs(u.y-RIV)<1.3&&Math.min(Math.abs(u.x-4),Math.abs(u.x-14))>1.2)u.y=u.y<RIV?13.6:16.4}}
 // on ne se marche pas dessus
 const l=G.u;for(let i=0;i<l.length;i++){const a=l[i];if(a.hp<=0||a.k==='piscine')continue;for(let j=i+1;j<l.length;j++){const b=l[j];if(b.hp<=0||b.k==='piscine'||(a.air||0)!==(b.air||0))continue;const fa=batim(a),fb=batim(b);if(fa&&fb)continue;const dx=b.x-a.x,dy=b.y-a.y,r=(a.rad+b.rad)*.82,q=dx*dx+dy*dy;if(q>=r*r)continue;const d=Math.sqrt(q)||.01,k=(r-d)*.5,nx=q?dx/d:1,ny=q?dy/d:0,pa=fa?0:fb?1:b.rad/(a.rad+b.rad),pb=fb?0:fa?1:a.rad/(a.rad+b.rad);a.x-=nx*k*pa;a.y-=ny*k*pa;b.x+=nx*k*pb;b.y+=ny*k*pb;for(const u of[a,b])if(!batim(u)){u.x=cl(u.x,.4,FW-.4);if(!u.air&&Math.abs(u.y-RIV)<1.2){const p=Math.abs(u.x-4)<Math.abs(u.x-14)?4:14;if(Math.abs(u.x-p)<2)u.x=cl(u.x,p-1.1,p+1.1);else u.y=u.y<RIV?13.8:16.2}}}}
 G.u=G.u.filter(u=>u.hp>0);
 if(G.t>=DUREE&&!G.fin){if(G.tours[0]!==G.tours[1])finir(G,G.tours[0]>G.tours[1]?0:1);else if(G.t>=DUREE+PROLO){const p=s=>Math.min(...G.u.filter(u=>u.tw&&u.s===s).map(u=>u.hp/u.mx)),a=p(0),b=p(1);finir(G,Math.abs(a-b)<.005?2:a>b?0:1)}}};
/* ---------- Robot débutant ---------- f : force de 0 à 1 */
const robotV=(G,s,B,f)=>{B.t=(B.t??2)-DT;if(B.t>0||G.fin)return;B.t=1.9-1.3*f+Math.random()*(1.4-f);const Y=y=>s?FH-y:y,e=G.e[s],main=G.m[s].filter(k=>CARTES[k].c<=e);if(!main.length)return;
 const men=G.u.filter(u=>u.s!==s&&!u.tw&&(s?FH-u.y:u.y)<15.5&&!(u.inv&&!u.vu)).sort((a,b)=>(s?b.y-a.y:a.y-b.y)),pick=l=>l[Math.floor(Math.random()*l.length)];
 const J=(k,x,y)=>jouer(G,s,k,cl(x,1,FW-1),Y(cl(y,1,13)));
 if(men.length){const v=men[0],vol=v.air,foule=men.length>4,note=k=>{const c=CARTES[k];let n=Math.random()*2*(1.3-f);if(k==='lag')return n+(men.length>1&&e>7?1:-3);if(c.t)n-=4;if(vol&&!c.vair)n-=5;if(foule&&(c.ar||k==='bbq'||k==='piscine'||k==='jo'))n+=3;if(c.k==='b')n+=vol?k==='nain'?2:-3:1.8;if(!foule&&(c.dmg/c.cd>70))n+=1;if(v.hp>1200&&(k==='bbq'||k==='baggi'||k==='six'||k==='raul'||k==='gamer'))n+=1.5;n-=c.c*.15;return n};
  const l=main.map(k=>[note(k),k]).sort((a,b)=>b[0]-a[0])[0];if(l[0]>-1.5||e>9){const c=CARTES[l[1]],vy=s?FH-v.y:v.y;if(c.k==='b')return void J(l[1],v.x<9?6.3:11.7,Math.min(9.5,Math.max(5.5,vy-2)));if(c.t)return void J(l[1],v.x<9?14:4,12.5);return void J(l[1],v.x+(Math.random()-.5)*1.5,c.rng>3?Math.max(2,vy-5):Math.max(3,vy-1.6))}}
 const amis=G.u.filter(u=>u.s===s&&!u.tw&&defC(u).k!=='b'&&(s?FH-u.y:u.y)>9),faible=[0,1].map(i=>tourDe(G,1-s,i)).map((t,i)=>[t?t.hp:9e3,i]).sort((a,b)=>a[0]-b[0])[0][1];if(e<(amis.length?5:9.2-2*f)&&G.t<DUREE-60)return;
 const l=main.filter(k=>CARTES[k].k==='u'||k==='lag'&&amis.length>1);if(!l.length)return void(e>9.5&&J(pick(main),9,8));
 const voie=amis.length?amis[0].x<9?4:14:faible?14:4,duo=l.filter(k=>DUOS.some(d=>d.a.includes(k)&&d.a.some(q=>q!==k&&amis.some(u=>u.k===q)))),tank=l.filter(k=>CARTES[k].hp>1200),loin=l.filter(k=>CARTES[k].rng>3||k==='menage');
 let k=Math.random()<f&&duo.length?pick(duo):!amis.length&&tank.length&&Math.random()<.4+f*.4?pick(tank):amis.length&&loin.length&&Math.random()<f?pick(loin):pick(l);if(k==='lag')return void jouer(G,s,'lag',9,15);J(k,voie+(Math.random()-.5)*2,CARTES[k].rng>3||k==='menage'?9.5:CARTES[k].hp>1200&&!amis.length?8:12.5)};
/* ---------- Robot qui réfléchit ----------
   Il imagine plusieurs coups (carte et endroit), fait tourner chaque fois le vrai moteur quelques secondes en avance sur une copie, et garde le meilleur.
   Un coup imaginé par pas de calcul, pour ne pas ralentir le téléphone. st : son caractère. Jamais utilisé en duel : il a le droit au hasard. */
const noteG=(G,s,st)=>{let n=0;for(const u of G.u){if(u.hp<=0)continue;const m=u.s===s,q=u.hp/u.mx;if(u.tw){const v=(u.k==='chateau'?14:9)*q+(u.k==='chateau'?18:4);n+=m?v*st.de:-v*st.at}else{const c=CARTES[u.k],v=c.c/(c.nb||1)*(.25+.75*q)*(c.life?cl(u.pv/c.life,0,1):1);n+=m?v:-v}}return n+Math.min(G.e[s],9.3)*.97-G.e[1-s]*.6};
const coups=(G,s,f)=>{const Y=y=>s?FH-y:y,e=G.e[s],L=[],men=G.u.filter(u=>u.s!==s&&!u.tw&&u.hp>0&&!(u.inv&&!u.vu)&&Y(u.y)<17).sort((a,b)=>Y(a.y)-Y(b.y)),amis=G.u.filter(u=>u.s===s&&!u.tw&&u.hp>0&&defC(u).k!=='b'),av=amis.sort((a,b)=>Y(b.y)-Y(a.y))[0],ouv=[0,1].map(i=>!tourDe(G,1-s,i));
 for(const k of G.m[s]){const c=CARTES[k];if(c.c>e)continue;const a=(x,y,t)=>{x=cl(x,1,FW-1);y=cl(y,1,y>14?21:13.2);if(y<=13.2||ouv[x<9?0:1])L.push({k,x,y:Y(y),t})};if(c.k==='s'){if(G.u.some(u=>u.s!==s&&!u.tw))L.push({k,x:9,y:15,t:'s'});continue}
  const v=men[0];if(c.k==='b'){if(v){a(v.x<9?6.3:11.7,cl(Y(v.y)-3,5,9.5),'d');a(9,6.5,'d')}else if(e>8.5)a(9,7,'r');continue}
  if(v&&!c.t){a(v.x+(Math.random()-.5),Y(v.y)-(c.rng>3?5:1.7),'d');a(v.x<9?v.x+2.5:v.x-2.5,Y(v.y)-(c.rng>3?4:2.2),'d')}
  for(const x of PONT){a(x+(Math.random()-.5)*1.6,12.8,'a');if(e>6)a(x+(Math.random()-.5)*2,c.hp>1200?5:3,'r')}if(av)a(av.x+(Math.random()-.5),Math.min(13,Y(av.y)-(c.rng>3?3.2:1.4)),'s');for(const i of[0,1])if(ouv[i])a(i?13:5,19,'a')}return{L,men}};
const imagine=(txt,s,k,st,n)=>{const G=JSON.parse(txt);G.r=1+Math.floor(Math.random()*2e9);G.fx=[];if(k&&!jouer(G,s,k.k,k.x,k.y))return-1e9;for(let i=0;i<n&&!G.fin;i++)pas(G);return G.fin&&G.gagne<2?(G.gagne===s?200:-200):noteG(G,s,st)};
const ST0={at:1,de:1};
const robot=(G,s,B,f,sty)=>{const st=sty||ST0;if(f<.3)return robotV(G,s,B,f);/* au-delà, le cerveau neuf, de plus en plus attentif */f=(f-.22)/.78;if(G.fin)return;
 if(B.l){if(G.gel[s]>0)return;const o=B.l[B.i++];const t0=performance.now(),v=imagine(B.txt,s,o.k?o:null,B.st,B.h);B.ms=(B.ms||3)*.9+(performance.now()-t0)*.1;const n=v+(Math.random()-.5)*(1-f)*7+(o.b||0);if(n>B.bn){B.bn=n;B.bo=o}if(B.i<B.l.length)return;B.l=null;B.t=.3+(1-f)*1.7+Math.random()*(.9-.5*f);if(B.bo&&B.bo.k){const o=B.bo;if(jouer(G,s,o.k,o.x,o.y)){B.voie=o.x<9?0:1;B.t+=.25}}return}
 B.t=(B.t??1.5)-DT;if(B.t>0)return;const{L,men}=coups(G,s,f),e=G.e[s],eh=G.e[1-s],fin_=G.t>=DUREE-60;if(!L.length){B.t=.3;return}
 /* l'autre est à sec : on appuie. Il est plein : on se méfie. */B.st={de:st.de,at:st.at*(1+f*cl((5-eh)*.07,-.25,.35))};
 const Y=y=>s?FH-y:y,ici=G.u.filter(u=>u.s===s&&!u.tw&&u.hp>0);for(const o of L){const c=CARTES[o.k];let b=0;if(o.t==='r'&&c.hp>1200)b+=.7*f;if(o.t==='s'&&(c.rng>3||o.k==='menage'))b+=.8*f;if(o.t==='a'&&c.c>3&&!ici.length&&e<8&&!fin_)b-=1;if(DUOS.some(d=>d.a.includes(o.k)&&d.a.some(q=>q!==o.k&&ici.some(u=>u.k===q))))b+=1.1*f;if(st.fan&&st.fan.includes(o.k))b+=.8;if(st.zig&&B.voie!==undefined&&o.t!=='d'&&(o.x<9?0:1)!==B.voie)b+=.7;if(st.mur&&c.k==='b')b+=1;if(st.att&&!men.length&&e<st.att&&!fin_)b-=5;o.b=b}
 /* téléphone lent : il réfléchit un peu moins */const len=cl(8/(B.ms||3),.7,1),max=Math.round((5+9*f)*len);while(L.length>max)L.splice(Math.floor(Math.random()*L.length),1);B.l=[{b:.25},...L];B.i=0;B.bn=-1e9;B.bo=null;B.h=Math.round(100*len);
 /* ce qu'il n'est pas censé voir reste caché */const t=JSON.parse(JSON.stringify(G));t.fx=[];t.u=t.u.filter(u=>u.s===s||!u.inv||u.vu);B.txt=JSON.stringify(t)};
if(typeof module!=='undefined')module.exports={CARTES,IDS,DUOS,CHIENS,nouveau,pas,jouer,robot,robotV,DEB,DT};
