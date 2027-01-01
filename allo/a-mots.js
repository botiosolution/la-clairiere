'use strict';
/* Tous les textes dits par le téléphone. {A} et {B} : personnages. Les clés en r_ sont la voix de Raul, le reste celle de Monsieur Dominique Témort.
   Après un changement ici : outils/liste.js, puis faire2.py et emballe.py refabriquent sons.bin et sons.json. */
const NOMS={papa:'Papa',maman:'Maman',moto:'Tonton',tatie:'Tatie',petanque:'Papi Pétanque',menage:'Mamie Ménage',soudure:'Papi Soudure',gamer:'Le Gamer',videur:'Le Videur',jo:'Baby Jo'};
const MOTS={
essai:['Tu m’entends ? Parfait. Et les autres ? Non ? Alors on va bien s’amuser.'],
intro:['Bonsoir. Ici Monsieur Dominique Témort. Shawn, Baggi, Mia et Raul sont chez moi. Écoutez-les…','Ne raccrochez pas. Ici Monsieur Dominique Témort. Vous cherchez vos chiens ? Ils sont dans ma cave. Écoutez…','Enfin, vous décrochez ! Ici Monsieur Dominique Témort. Il y a quatre chiens dans ma cave. Je crois qu’ils sont à vous. Écoutez…'],
table:['Ce soir, à ma table, je vois…','Et voici mes invités…'],
table2:['Quelle belle brochette. Mais regardez-vous bien.'],
regle4:['Un cadenas de la cage est déjà cassé. Quelle misère. Trouvez les trois autres clés avant quarante-cinq minutes, ou je garde les quatre chiens.'],
regle5:['Quatre cadenas ferment leur cage. Trouvez les quatre clés avant une heure. Les chiens sortent tous ensemble, ou ils restent tous ici.'],
traitre1:['Ah, j’oubliais. L’un de vous travaille pour moi.','Un dernier détail. À cette table, quelqu’un ment.'],
traitren:['Ah, j’oubliais. Plusieurs d’entre vous travaillent pour moi.','Un dernier détail. À cette table, plusieurs personnes mentent.'],
roles:['Passez-vous le téléphone. J’ai un secret pour chacun.','Chacun son tour, à l’oreille. Et on ne répète rien.'],
gentil:['Tu es dans le camp des gentils. Alors pourquoi tu transpires ? Trouve les clés, libère les chiens, et ne crois personne.','Tu es dans le camp des gentils. Que c’est mignon. Trouve les clés avant la fin. Et méfie-toi, même de ceux que tu aimes.','Tu es dans le camp des gentils. Désolé, ça arrive aux meilleurs. Trouve les clés, et choisis bien tes amis.','Tu es dans le camp des gentils. Les chiens comptent sur toi. Les pauvres bêtes. Ne fais confiance à personne.'],
mechant1:['Tu es dans mon camp. Ce soir, tu travailles pour moi. Sabote, fais perdre du temps, et garde ton sourire.','Tu es dans mon camp. Respire. Ne regarde personne. Fais rater les fouilles, et mets ça sur le dos des autres.','Tu es dans mon camp. Je savais que je pouvais compter sur toi. Ces chiens ne doivent jamais sortir.'],
mechant2:['Tu es dans mon camp. Ce soir, tu travailles avec… {A}. Ne regarde pas. J’ai dit : ne regarde pas !','Tu es dans mon camp. Ton complice, c’est… {A}. Faites semblant de vous détester. Ça ira tout seul.','Tu es dans mon camp, avec… {A}. Sabotez, mentez, accusez. Et surtout, pas de clin d’œil.'],
mechant3:['Tu es dans mon camp, avec… {A}, et… {B}. Trois menteurs à la même table. Je suis ému.','Tu es dans mon camp. Tes complices sont… {A}, et… {B}. Pas un regard. Pas un sourire. Sabotez tout.'],
drama:['Tu es la Drama. Les chiens, tu t’en fiches. La star, c’est toi. Fais durer jusqu’aux dix dernières minutes, puis fais-toi élire pour ouvrir le portail.','Tu es la Drama. Aide-les à trouver les clés, mais lentement. Très lentement. Ouvre le portail dans les dix dernières minutes, et toute la gloire est pour toi.','Tu es la Drama. Ton camp, c’est toi. Fais traîner, fais-toi aimer, et fais-toi élire à la toute fin. Pas avant.'],
depart:['Le compte à rebours commence. Tic. Tac.','Tout le monde sait ce qu’il est. Dommage que personne ne le dise. Tic. Tac.'],
meneur:['{A}. C’est à toi. Choisis une salle, et choisis tes victimes.','{A}. Tu mènes la fouille. Ne me déçois pas.','Voyons… {A}. Montre-nous à qui tu fais confiance.','À toi… {A}. Et réfléchis bien. Tout le monde te regarde.','{A}. Prends les commandes. Enfin, essaie.'],
refus:['Refusé ? Cinq minutes de perdues. J’adore quand vous vous disputez.','Vous n’êtes pas d’accord. Moi, ça m’arrange. Cinq minutes de moins.','Cinq minutes envolées. Continuez, je vous en prie.','Encore à discuter ? Cinq minutes. Merci du cadeau.'],
fouille:['La porte grince. Passez-vous le téléphone. Et pas un mot.','Allez-y. Essayez de ne pas vous trahir. Ou si, trahissez-vous.','Entrez, entrez. Chacun son choix. Je ne dirai rien.'],
cle:['Une clé. Profitez-en, ça ne durera pas.','Vous avez trouvé une clé. C’est louche. C’était trop facile.','Une clé… Bon. Même une horloge cassée a raison deux fois par jour.','Une clé. Félicitations. Ne vous y habituez pas.'],
cadenas:['Un cadenas de moins. Mais la cage est toujours fermée.','Le cadenas tombe. Les chiens remuent la queue. Bande de naïfs.','Un cadenas est ouvert. Les quatre chiens restent là, pour l’instant.'],
dernier:['Le dernier cadenas vient de tomber. Mais ils ne sont pas encore dehors.'],
rate1:['Raté. Quelqu’un a jeté la clé dans les toilettes. Et cette personne vous sourit.','Pas de clé. Une seule personne a tout gâché. Regardez-vous bien.','Sabotage ! Oh, que c’est beau. Un menteur était dans la pièce.','Raté. L’un de vous a avalé la clé. Je plaisante. Ou pas.'],
raten:['Raté ! Ils s’y sont mis à plusieurs. Je suis si fier.','Pas de clé. Il y avait plus d’un traître dans cette pièce. Quelle belle équipe.'],
retard:['Et quelqu’un a pris tout son temps. Tic. Tac.','En plus, quelqu’un a traîné. Exprès, bien sûr.','Et il y en a un qui s’est arrêté pour faire une sieste. Le temps file.'],
memoire:['{A}. Deux fouilles, deux échecs. Étrange, non ?','C’est drôle. Quand ça rate, il y a toujours… {A}.'],
appel:['Passez-moi {A}. Tout de suite.','J’ai un mot à dire, en privé. C’est pour… {A}.','Dring, dring. C’est pour… {A}.','{A}. Téléphone. C’est urgent.','Cet appel est pour… {A}. Les autres, bouchez-vous les oreilles.'],
r_deux:['Ouaf ! C’est Raul ! Vite, il est aux toilettes. J’ai senti deux odeurs louches : {A}, et {B}. Y en a au moins un de pourri !','Ouaf ouaf ! Ici Raul. J’ai trente secondes. Méfie-toi de ces deux-là : {A}, et {B}. Au moins un des deux travaille pour lui !','Psst ! C’est Raul ! J’ai tout entendu depuis la cage. Il a dit deux noms : {A}, et {B}. Il y a au moins un traître là-dedans. Ouaf !'],
complice2:['Ouais, t’inquiète, on gère. Mais balance {A}, et {B}. On met les soupçons sur eux, et on les fait tuer.','Écoute-moi bien. Tu vas dire deux noms : {A}, et {B}. Dis que ça vient du chien. Ils y croiront.','Tu as été nul, ils commencent à comprendre. Accuse {A}, et {B}. Vite !'],
complice1:['Ne change rien. Accuse {A}, avec un air triste. Ça marche à tous les coups.'],
complice0:['Ils ne se doutent de rien. Continue. Et arrête de sourire comme ça.','Tu veux un conseil ? Accuse celui qui parle le moins. Ça marche toujours.'],
star:['Alors, la star ? Fais durer. Si tu ouvres ce portail trop tôt, c’est moi qui gagne.','Tout le monde te trouve très sympathique. Continue. Mais prends ton temps.'],
bazar:['Je n’ai rien à te dire. Raccroche, et fais comme si tu venais d’apprendre une horreur.','Regarde la personne à ta gauche. Maintenant, dis non de la tête. Lentement. Merci, c’est parfait.','Je m’ennuyais. Dis-leur que tu sais tout. Ils vont adorer.','Compte jusqu’à cinq dans ta tête. Ensuite, crie : je le savais !','Raconte ce que tu veux en raccrochant. De toute façon, personne ne te croira.'],
tuer:['Vous êtes trop longs ! Je veux du sang sur mes murs ! C’est l’heure du vote… pour tuer l’un de vous.','Ça suffit ! La moitié du temps est passée, et je m’ennuie. Votez. L’un de vous va mourir.'],
mort:['{A}… ne finira pas son assiette.','Adieu… {A}. Étiez-vous vraiment sûrs de vous ?','C’est décidé. {A}… nous quitte. Silence, les morts ne parlent pas.'],
pasmort:['Égalité. Même pour tuer, vous n’êtes pas d’accord. Pathétique.','Personne ? Vraiment ? Bande de poules mouillées.'],
zone:['Plus que dix minutes. C’est l’heure de la Drama. Méfiez-vous de ceux qui veulent trop vous aider.'],
derniere:['Dernière chance. Une minute de perdue en plus, et c’est fini.'],
final1:['Vous avez toutes les clés. Je suis impressionné. Mais une seule personne ouvrira le portail. À qui faites-vous confiance ? Votez.','Toutes les clés ! Impossible ! Bon. Choisissez qui ouvrira le portail. Choisissez mal, et tout est à moi.'],
egal:['Égalité. Cinq minutes de moins. On recommence.'],
elu:['Le portail s’ouvre. Et la personne qui tient la clé, c’est… {A}.','Vous avez choisi… {A}. Voyons voir ce que vous avez fait.'],
fin_gentil:['Non ! Non, non, non ! Les chiens sont dehors ! Vous avez gagné. Je vous déteste. Tous.'],
fin_mechant:['J’ai gagné ! Les chiens restent avec moi, et vous aussi. Merci à mes chers complices.','C’est terminé. Vous avez fait confiance à la mauvaise personne. Comme toujours.'],
fin_temps:['Le temps est écoulé. Les chiens sont à moi. Merci à mes chers complices.'],
fin_cles:['Il n’y a plus assez de salles. Plus assez de clés. Plus d’espoir. Mes complices ont gagné.'],
fin_drama:['La Drama a gagné ! Toute seule, à la dernière minute. Et elle vous a enfermés dehors. Magnifique !'],
fin_tot:['C’était la Drama ! Mais trop tôt. Beaucoup, beaucoup trop tôt. Tout le monde perd, sauf mes complices.'],
rire:['Hé hé hé hé hé !','Ha ha ha ha ha !'],
r_ouaf:['Ouaf ! Ouaf !','Ouaf ouaf ouaf !','Wouf !','Aou, aou, aouuu !']};
/* ce qui reste écrit en gros quand on lit son rôle en cachette */
const BUTS={g:{t:'Gentil',b:'Trouver toutes les clés, puis donner le portail à un gentil.'},m:{t:'Méchant',b:'Empêcher ça : saboter, faire perdre du temps, ou te faire élire au portail.'},d:{t:'Drama',b:'Te faire élire au portail quand il reste 10 minutes ou moins. Tu gagnes sans les autres.'}};
/* découpe une phrase : [{s:'texte'} ou {q:'A',f:1 si le nom finit la phrase}] */
const decoupe=p=>p.split(/(\{[AB]\})/).map((s,i,l)=>/^\{/.test(s)?{q:s[1],f:/^\s*[.!?]/.test(l[i+1]||'.')?1:0}:{s:s.replace(/^[\s.,!?…]+/,'').trim()}).filter(x=>x.q||/[\wÀ-ÿ]/.test(x.s));
if(typeof module!=='undefined')module.exports={NOMS,MOTS,BUTS,decoupe};
