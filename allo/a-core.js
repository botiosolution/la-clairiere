'use strict';
/* Les règles, sans écran ni son. G : toute la partie (sauvegardable). Rôles : g gentil, m méchant, d Drama. */
const ROLES={4:[2,1],5:[3,1],6:[3,2],7:[4,2],8:[5,2],9:[5,3],10:[6,3]};
const SALLES=['Garage','Buanderie','Cellier','Véranda','Grenier','Cave'];
const PLAN={4:[[5,2],[5,2],[5,3],[5,3],[5,3]],5:[[10,2],[10,3],[10,3],[5,3],[5,3],[5,4]],7:[[10,3],[10,3],[10,4],[5,4],[5,4],[5,5]],9:[[10,3],[10,4],[10,4],[5,4],[5,4],[5,5]]};
const hz=n=>Math.floor(Math.random()*n),pioche=l=>l[hz(l.length)],melange=l=>{l=[...l];for(let i=l.length;i>1;){const j=hz(i--);[l[i],l[j]]=[l[j],l[i]]}return l};
const nouvelle=j=>{const n=j.length,[g,m]=ROLES[n],r=melange([...Array(g).fill('g'),...Array(m).fill('m'),'d']),role={};j.forEach((k,i)=>role[k]=r[i]);
 return{v:1,j:[...j],role,mort:null,t:n===4?45:60,t0:n===4?45:60,cles:0,besoin:n===4?3:4,salles:PLAN[n===4?4:n<7?5:n<9?7:9].map(([c,p])=>({c,p,e:0})),meneur:null,menes:[],hist:[],refus:0,tue:0,zone:0,der:0,raul:n<6?1:n<9?2:3,coup:n<6?2:3,appels:0,vus:[],fin:null}};
const vivants=G=>G.j.filter(k=>k!==G.mort),camp=(G,r)=>G.j.filter(k=>G.role[k]===r);
const taille=(G,i)=>Math.min(G.salles[i].p,vivants(G).length-1);
/* le meneur part toujours ; celui de la dernière fouille faite se repose à la suivante (ni meneur, ni dans l'équipe) */
const repos=G=>{const h=G.hist[G.hist.length-1];return h&&h.men!==G.mort?h.men:null},dispo=G=>vivants(G).filter(k=>k!==repos(G));
const suivant=G=>{let l=dispo(G).filter(k=>!G.menes.includes(k));if(!l.length){G.menes=[];l=dispo(G).filter(k=>k!==G.meneur);if(!l.length)l=dispo(G)}G.meneur=pioche(l);G.menes.push(G.meneur);return G.meneur};
/* fin possible après une perte de temps ou une fouille */
const verifie=G=>{if(G.fin)return G.fin;if(G.t<0)return G.fin={q:'m',p:'temps'};if(G.cles>=G.besoin)return null;const l=G.salles.filter(s=>!s.e);if(l.length<G.besoin-G.cles)return G.fin={q:'m',p:'cles'};if(!l.some(s=>s.c<=G.t))return G.fin={q:'m',p:'temps'};return null};
const perd=(G,n)=>{G.t-=n;return verifie(G)};
const refuse=G=>{G.refus++;return perd(G,5)};
/* choix : {perso:'ok'|'sab'|'ret'} */
const fouille=(G,i,eq,choix)=>{const s=G.salles[i],sab=eq.filter(k=>choix[k]==='sab').length,ret=eq.filter(k=>choix[k]==='ret').length,h={i,eq:[...eq],choix:{...choix},sab,ret,cle:!sab,perdu:s.c+5*ret,men:G.meneur};s.e=sab?2:1;if(!sab)G.cles++;G.hist.push(h);perd(G,h.perdu);return h};
/* le plus de voix gagne ; égalité : liste des ex æquo */
const compte=v=>{const c={};Object.values(v).forEach(k=>c[k]=(c[k]||0)+1);const m=Math.max(0,...Object.values(c));return Object.keys(c).filter(k=>c[k]===m)};
const heureDeTuer=G=>!G.tue&&!G.fin&&G.cles<G.besoin&&G.t<=(G.t0===45?20:30);
const execute=(G,v)=>{G.tue=1;const l=compte(v);if(l.length===1&&l[0]!=='personne')G.mort=l[0];return G.mort};
const elit=(G,v)=>{const l=compte(v);if(l.length>1){perd(G,5);return{egal:l}}const k=l[0],r=G.role[k];G.elu=k;G.fin=r==='g'?{q:'g',p:'elu'}:r==='m'?{q:'m',p:'elu'}:G.t<=10?{q:'d',p:'elu'}:{q:'m',p:'tot'};return{elu:k}};
/* un appel privé, ou rien. Raul est toujours fiable : au moins un méchant dans ses deux noms, jamais celui qui écoute, et il n'appelle jamais un méchant. */
const appel=G=>{const v=vivants(G),n=G.hist.length;if(G.fin||G.cles>=G.besoin||!n)return null;const mv=v.filter(k=>G.role[k]==='m'),raulDu=G.raul>0&&mv.length&&(n>=2&&!G.appels||n>=3&&G.raul>=(G.j.length<6?1:2));
 const l=[];if(G.raul>0&&mv.length)l.push('raul','raul');if(G.coup>0&&mv.length)l.push('complice','complice');if(!G.star&&v.some(k=>G.role[k]==='d'))l.push('star');l.push('bazar');
 if(!raulDu&&Math.random()<.2)return null;const t=raulDu?'raul':pioche(l),non=l=>{const o=l.filter(k=>k!==G.dernier);return pioche(o.length?o:l)};let a,q,c;
 if(t==='raul'){a=non(v.filter(k=>G.role[k]!=='m'));const m=pioche(mv),o=pioche(v.filter(k=>k!==a&&k!==m));[q,c]=melange([m,o]);G.raul--}
 else if(t==='complice'){a=non(mv);const o=melange(v.filter(k=>G.role[k]!=='m'));G.coup--;q=o[0];c=o[1]}
 else if(t==='star'){a=v.find(k=>G.role[k]==='d');G.star=1}else a=non(v);
 G.appels++;G.dernier=a;G.vus.push({t,a,A:q,B:c,n});return{t,a,A:q,B:c}};
if(typeof module!=='undefined')module.exports={ROLES,SALLES,PLAN,nouvelle,vivants,camp,repos,dispo,taille,suivant,verifie,refuse,fouille,compte,heureDeTuer,execute,elit,appel,pioche,melange};
