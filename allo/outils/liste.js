// liste de tous les morceaux à enregistrer : [clé, texte à dire, voix]
const{NOMS,MOTS,decoupe}=require('../a-mots.js');const o={},dit=s=>s.replace(/Raul/g,'Raoul').replace(/Baggi/g,'Bagui').replace(/Shawn/g,'Chaune').replace(/…/g,'...').replace(/’/g,"'");
for(const k in MOTS)for(const p of MOTS[k]){const v=k.startsWith('r_')?'r':'v';for(const d of decoupe(p)){if(d.s)o[v+'|'+d.s]=dit(d.s);else for(const n in NOMS)o[v+'|#'+n+d.f]=dit(NOMS[n])+(d.f?'.':',')}}
console.log(JSON.stringify(Object.entries(o)));
