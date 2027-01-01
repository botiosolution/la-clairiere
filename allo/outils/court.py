# reprend les mots courts : plusieurs façons de les écrire, et découpés au milieu d'une vraie phrase
import json,hashlib,glob,os,re,subprocess,unicodedata,difflib,numpy as np,franc,ecoute,syn
V=franc.mk('upmc',.5,.6);n=lambda s:re.sub('[^a-z]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
E_={'Baby Jo':(['Bébi Djo','Bébé Jo','Bébi Jo'],['baby jo','baby joe','bebe jo','bebi jo']),'Le Gamer':(['Le Gaimeur','Le Guémeur','Le gué meur'],['le gamer','le gameur','le gaimeur','le gemeur']),'Tonton':(['Tonton','Ton ton','Tonton'],['tonton','ton ton']),'Tatie':(['Tatie','Tati','Tatti'],['tatie','tati']),'Papi Pétanque':(['Papi Pétanque','Papy, pétanque'],['papi petanque','papy petanque']),'Mamie Ménage':(['Mamie Ménage','Mamy Ménage'],['mamie menage','mamy menage']),'et':(['et','hé','et'],['et','he','est','eh']),'Vite':(['Vite','Allez, vite','Vite, vite'],['vite','allez vite','vite vite'])}
def silence(x,sr):
    e=np.convolve(abs(x),np.ones(int(.012*sr))/int(.012*sr),'same');return e>.02*e.max()
for f in glob.glob('clips/*.json'):
    d=json.load(open(f))
    if d['c'][0]!='v' or d['q']>.9:continue
    b=d['s'].strip(' .,!');
    if b not in E_:continue
    fin='.' if d['s'].rstrip()[-1] in '.!' else ',';best=(-1,)
    for v in E_[b][0]:
        for deb in(.84,.76,.7):
            # phrase porteuse : pause nette, mot, pause
            x,sr=franc.dit(V,f'Passez-moi. {v}{"." if fin=="." else ","} Maintenant.' if fin=='.' else f'Alors. {v}, maintenant.',1,-2,deb);a=silence(x,sr);k=np.flatnonzero(np.diff(np.r_[0,a.astype(int),0]));s=[(k[i],k[i+1]) for i in range(0,len(k),2)];g=[]
            for p in s:
                if g and p[0]-g[-1][1]<.13*sr:g[-1]=(g[-1][0],p[1])
                else:g.append(p)
            C=[x]if 0 else []
            if len(g)==3:C.append(x[max(0,g[1][0]-int(.03*sr)):g[1][1]+int(.06*sr)])
            y,_=franc.dit(V,v+fin,1,-2,deb);z=np.flatnonzero(silence(y,sr));C.append(y[max(0,z[0]-int(.03*sr)):z[-1]+int(.06*sr)])
            for y in C:
                h=ecoute.ent(y,sr);q=max(difflib.SequenceMatcher(None,n(h),n(w)).ratio() for w in E_[b][1])
                if q>best[0]:best=(q,y,h,v)
            if best[0]>.96:break
        if best[0]>.96:break
    print(d['c'],round(d['q'],2),'->',round(best[0],2),best[3],'|',best[2],flush=True)
    if best[0]>=d['q']:
        y=best[1];y=y/abs(y).max();y=y/np.sqrt((y[abs(y)>.02]**2).mean())*.16;y=np.tanh(y*1.1);k=int(.012*sr);y[:k]*=np.linspace(0,1,k);y[-3*k:]*=np.linspace(1,0,3*k);syn.save('cc.wav',y,sr);subprocess.run(['ffmpeg','-loglevel','error','-y','-i','cc.wav','-ar','24000','-ac','1','-b:a','40k',f[:-5]+'.mp3']);d.update(q=best[0],h=best[2],d=len(y)/sr);json.dump(d,open(f,'w'))
