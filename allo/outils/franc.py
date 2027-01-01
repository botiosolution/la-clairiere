import sherpa_onnx as so,numpy as np,glob,subprocess,sys,sup,ecoute,syn
from scipy.signal import resample_poly,butter,sosfilt
def mk(m,ns=.667,nw=.8):
    d=glob.glob('fr/x_*'+m+'*/*')[0]+'/';o=glob.glob(d+'*.onnx')[0];return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=so.OfflineTtsVitsModelConfig(model=o,tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data',noise_scale=ns,noise_scale_w=nw),num_threads=2)))
def dit(t,s,sid,demi,deb):
    f=2**(demi/12);a=t.generate(s,sid=sid,speed=deb/f);x=np.array(a.samples);x=x-sosfilt(butter(1,40,'low',fs=a.sample_rate,output='sos'),x);return resample_poly(x,1000,int(1000*f)),a.sample_rate
S=["Bonsoir.","Ici, Monsieur Vinaigre.","Vous cherchez vos chiens ?","Ils sont chez moi. Et ils ont très peur.","Passez-moi Tonton. Tout de suite. Ou je me fâche."]
if __name__=='__main__':
    V={'1':('tom',0,-1.5,.86),'2':('tom',0,-3.5,.84),'3':('miro',0,-2,.86),'4':('upmc',1,-2,.84)}
    for k in sys.argv[1]:
        m,sid,d,v=V[k];t=mk(m);o=[]
        for s in S:x,sr=dit(t,s,sid,d,v);o+=[x/abs(x).max(),np.zeros(int(.42*sr))]
        x=np.concatenate(o)*.9;syn.save('f'+k+'.wav',x,sr);subprocess.run(['ffmpeg','-loglevel','error','-y','-i','f'+k+'.wav','-af','bass=g=3:f=140,acompressor=threshold=-20dB:ratio=3:attack=8:release=160,loudnorm=I=-16:TP=-1.5','-ar','44100','-b:a','128k','../voix_francaise_'+k+'.mp3'])
        y=resample_poly(x,1,2) if sr>40000 else x;q=sr//2 if sr>40000 else sr;print(k,m,sr,int(sup.f0(y,q)),round(len(x)/sr,1),ecoute.ent(y,q),flush=True)
