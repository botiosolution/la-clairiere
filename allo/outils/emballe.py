# met tous les clips dans sons.bin + sons.json ; le méchant est un peu ralenti
import json,hashlib,subprocess,os
L=json.load(open('liste.json'));b=b'';o={};man=[]
os.makedirs('pret',exist_ok=True)
for c,s in L:
    h=hashlib.md5((c+s).encode()).hexdigest();f='clips/'+h+'.mp3'
    if not os.path.exists(f):man.append(c);continue
    g='pret/'+h+'.mp3'
    if not os.path.exists(g):subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,'-af','bass=g=2.5:f=140,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=1.4' if c[0]=='v' else 'anull','-ar','24000','-b:a','48k','-write_xing','0','-id3v2_version','0',g])
    x=open(g,'rb').read();o[c]=[len(b),len(x)];b+=x
x=open('sonnerie.mp3','rb').read();o['sonnerie']=[len(b),len(x)];b+=x
open('/home/user/allo/sons.bin','wb').write(b);json.dump(o,open('/home/user/allo/sons.json','w'),ensure_ascii=False,separators=(',',':'));print(len(o),'morceaux',len(b)//1024,'Ko ; manquent',len(man),man[:4])
