# faire.py <part> <sur> : enregistre les morceaux dans clips/, garde la meilleure prise sur 3
import sys,json,os,re,unicodedata,hashlib,difflib,subprocess,numpy as np
import sup,fx,ecoute,syn
os.makedirs('clips',exist_ok=True);I,N=int(sys.argv[1]),int(sys.argv[2]);L=json.load(open(sys.argv[3] if len(sys.argv)>3 else 'liste.json'));t=sup.mk(2)
def n(s):return re.sub('[^a-z]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
def coupe(x,sr):
    e=np.convolve(abs(x),np.ones(int(.01*sr))/int(.01*sr),'same');k=np.where(e>.012*max(1e-3,e.max())/.3)[0];return x[max(0,k[0]-int(.02*sr)):k[-1]+int(.09*sr)] if len(k) else x
for i,(c,s) in enumerate(L):
    f='clips/'+hashlib.md5((c+s).encode()).hexdigest()
    if i%N!=I or os.path.exists(f+'.mp3'):continue
    nom='|#' in c;cri=bool(re.match(r"(Hé hé|Ha ha|Ouaf|Wouf|Aou)[^a-zA-Z]*((hé|ha|ouaf|aou\w*)[^a-zA-Z]*)*$",s,re.I));b=(-1,None,'')
    for e in range(1 if cri else 4 if nom else 3):
        x,sr=sup.dis(t,s,6 if c[0]=='v' else 8,(.9 if nom else .97) if c[0]=='v' else 1.08,12);h=ecoute.ent(x,sr);q=difflib.SequenceMatcher(None,n(h),n(s)).ratio()
        if q>b[0]:b=(q,x,h)
        if q>.93:break
    q,x,h=b;x=coupe(x,sr);y=fx.mechant(x,sr,-3,.97,.25) if c[0]=='v' else fx.aigu(x,sr,5);y=y/np.sqrt((y[abs(y)>.02]**2).mean())*.16;y=np.tanh(y*1.1)
    k=int(.012*sr);y[:k]*=np.linspace(0,1,k);y[-k*3:]*=np.linspace(1,0,k*3);syn.save(f+'.wav',y,sr);subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f+'.wav','-ar','24000','-ac','1','-b:a','40k',f+'.mp3']);os.remove(f+'.wav')
    json.dump({'c':c,'s':s,'q':q,'h':h,'d':len(y)/sr},open(f+'.json','w'))
