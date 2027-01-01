from PIL import Image,ImageOps,ImageDraw,ImageFont
import os
O='/tmp/claude-0/s/136684180965/scratchpad/zi/o/';D='/home/user/allo/img/'
def o(n):return Image.open(O+n+'_1.png').convert('RGB')
for k in 'papa maman moto tatie petanque menage soudure gamer videur jo'.split():
    if os.path.exists(O+k+'_1.png'):o(k).resize((520,650),Image.LANCZOS).save(D+k+'.jpg',quality=84)
    else:print('manque',k)
for k in 'shawn baggi mia raul'.split():
    if os.path.exists(O+k+'_1.png'):o(k).resize((400,500),Image.LANCZOS).save(D+k+'.jpg',quality=84)
    else:print('manque',k)
t=o('f_omb1');t.resize((720,1280),Image.LANCZOS).save(D+'temort.jpg',quality=82)
w,h=t.size;c=t.crop((20,20,20+w-40,20+w-40)).resize((1024,1024),Image.LANCZOS)
c.resize((512,512),Image.LANCZOS).save('/home/user/allo/icon-512.png');c.resize((180,180),Image.LANCZOS).save('/home/user/allo/icon-180.png')
# bandeau du menu : Témort à droite, fondu à gauche pour le texte
L=Image.new('RGB',(1560,720),(7,3,10));q=t.crop((0,40,w,40+int(w*720/900))).resize((900,720),Image.LANCZOS);m=Image.linear_gradient('L').rotate(90).resize((900,720)).point(lambda v:min(255,v*3));L.paste(q,(660,0),m);L=L.resize((1040,480),Image.LANCZOS);L.save('/home/user/la-clairiere/img/allo.jpg',quality=84)
