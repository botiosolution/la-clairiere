# Les anciennes icônes MAGOT ne restent en plein écran que sous /magot/ : on y met le menu et les autres jeux.
# À relancer après chaque changement de index.html, dalle/index.html, combat/index.html ou clairiere/index.html.
import os
R='/la-clairiere/'
def copie(src,dst,base,rempl):
    s=open(src).read();a='<meta charset="utf-8">';assert s.count(a)==1
    for x,y in rempl:
        assert s.count(x)==1,(src,x);s=s.replace(x,y)
    os.makedirs(os.path.dirname(dst),exist_ok=True)
    open(dst,'w').write(s.replace(a,a+'<base href="'+base+'">'))
copie('index.html','magot/menu/index.html',R,[('href="allo/"','href="magot/allo/"'),('href="combat/"','href="magot/combat/"'),('href="dalle/"','href="magot/dalle/"'),('href="clairiere/"','href="magot/clairiere/"')])
for g in('allo','combat','dalle','clairiere'):copie(g+'/index.html','magot/'+g+'/index.html',R+g+'/',[("location.replace('../')","location.replace('"+R+"magot/menu/')")])
