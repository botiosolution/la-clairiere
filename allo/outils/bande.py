# plan du film + bande-son : plan.json, bande.wav
import json,glob,subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;rng=np.random.default_rng(5);V={}
for f in glob.glob('voix/clips/*.json'):
    d=json.load(open(f))
    k=d['c']
    if k.startswith('v|f') and k[3:].isdigit():
        r=subprocess.run(['ffmpeg','-loglevel','error','-i',f[:-5]+'.mp3','-af','anull','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout;V[int(k[3:])]=np.frombuffer(r,'f4').astype('f8')
assert len(V)==11,len(V)
D=lambda i:len(V[i])/SR
t=1.7;at={1:t};t+=D(1)+.55;at[2]=t;t+=D(2)+.45;c0=t;t+=2.3;cp=[]
for i in(3,4,5,6):cp.append(t);at[i]=t+.12;t+=max(1.25,D(i)+.55)
c1=t;at[7]=t+.25;t+=D(7)+.8;o0=t;at[8]=t+1.45;t=at[8]+D(8)+.5;o1=t;at[9]=t+.35;t=at[9]+D(9)+.45;at[10]=t;t+=D(10);t=max(t+.5,o1+5.3);o2=t;at[11]=t+.3;t+=max(2.3,D(11)+.7);tt=t+.35;fin=tt+2.9
pl=[["ext",0,c0,0,0,1,.15],["cave",c0,cp[0],-1,0,.25,0]]+[["cave",cp[i],(cp+[c1])[i+1],i] for i in range(4)]+[["cave",c1,o0-.25,-2,0,0,.35],["omb",o0,o1,0,0,.5,0],["omb",o1,o2,1],["omb",o2,tt-.35,2,0,0,0]]
TX={1:'Bonsoir. Ici Monsieur Dominique Témort.',2:'Vous avez perdu quelque chose ?',7:'Tous les quatre, dans la même cage.',8:'Vous les voulez ? Alors venez les chercher.',9:'Mais attention. Je ne travaille jamais seul.',10:'Mes complices sont déjà parmi vous.'}
json.dump({'duree':fin,'titre':tt,'plans':pl,'st':[[at[i],at[i]+D(i)+.3,TX[i]] for i in TX]},open('plan.json','w'));print(round(fin,1),[p[0]+' %.1f'%p[1] for p in pl])
N=int(fin*SR);m=np.zeros(N)
def pose(x,t,g=1.):
    i=int(t*SR);x=x[:max(0,N-i)];m[i:i+len(x)]+=x*g
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a,o=2):return sosfilt(butter(o,a,'low',fs=SR,output='sos'),x)
tv=np.arange(N)/SR;no=rng.standard_normal(N)
def enve(a,b,f=.4):return np.clip((tv-a)/f,0,1)*np.clip((b-tv)/f,0,1)
m+=bp(no,900,7000)*.035*enve(0,c0,.3);m+=bp(rng.standard_normal(N),180,520)*(.09+.06*np.sin(tv*1.7))*enve(0,c0,.5)
m+=lp(rng.standard_normal(N),90)*.10*enve(c0,tt-.35)
for f,g in((55,.055),(55.7,.05),(82.6,.03),(110.4,.018)):m+=np.sin(2*np.pi*f*tv+.6*np.sin(tv*.7))*g*enve(0,tt-.3,1.5)
def ton(t,g):
    n=int(3.4*SR);u=np.arange(n)/SR;x=lp(rng.standard_normal(n),170,2)*np.exp(-u*1.3)*(1+.8*np.sin(u*13)*np.exp(-u));x[:int(.12*SR)]+=bp(rng.standard_normal(int(.12*SR)),700,5000)*np.exp(-u[:int(.12*SR)]*26)*.5;pose(x/abs(x).max(),t,g)
ton(1.1,.5);ton(3.6,.75)
def coup(t,g=.8,f=70):
    n=int(1.3*SR);u=np.arange(n)/SR;pose(np.sin(2*np.pi*(f*.45*u+f*.55/7*(1-np.exp(-u*7))))*np.exp(-u*3.2)+lp(rng.standard_normal(n),260)*np.exp(-u*16)*1.2,t,g)
def abo(t,f,g=.5):
    n=int(.2*SR);u=np.arange(n)/SR;f0=f*(.75+.75*np.exp(-((u-.045)/.05)**2));ph=np.cumsum(f0)/SR;s=(ph%1)*2-1+rng.standard_normal(n)*.5;k=f/260;y=bp(s,450*k,800*k)+.7*bp(s,1000*k,1600*k)+.25*bp(s,2300*k,3600*k);y*=np.clip(u/.012,0,1)*np.exp(-np.clip(u-.05,0,1)*24);y=np.tanh(y/abs(y).max()*2);pose(y,t,g);pose(y,t+.09,g*.18)
for i in range(4):
    coup(cp[i],.55);f=[165,225,340,290][i];e=at[i+3]+D(i+3)+.03;abo(e,f,.42);abo(e+.23,f*1.05,.42)
for k in range(5):abo(c0+.3+k*.42,[165,340,225,290,170][k],.2)
for k in range(4):abo(c1+.2+k*.55,[290,165,340,225][k],.10)
coup(o0,.9,60);coup(o0+.72,.5,95)
def cor(t,d,f,g):
    n=int(d*SR);u=np.arange(n)/SR;x=sum(((u*f*a+.3*a)%1*2-1) for a in(1,1.06,1.5,.5));pose(lp(x,900)*np.clip(u/d,0,1)**1.6*np.clip((d-u)/.05,0,1),t,g)
cor(o1,o2-o1,58,.085)
for i in range(6):
    n=int(.9*SR);u=np.arange(n)/SR;pose(np.sin(2*np.pi*u*(620-i*38))*np.exp(-u*6)+np.sin(2*np.pi*u*(655-i*38))*np.exp(-u*6),o1+1.1+i*.62,.13);coup(o1+1.1+i*.62,.3,60)
t=o0+1.2
while t<tt-.5:
    n=int(.3*SR);u=np.arange(n)/SR
    for dt,g in((0,.42),(.2,.28)):pose(np.sin(2*np.pi*52*u)*np.exp(-u*15)*np.clip(u/.008,0,1),t+dt,g)
    t+=1.02 if t<o2 else .6
# titre : coup puis sonnerie
coup(tt,1.,80)
for r in range(2):
    for i in range(14):
        n=int(.17*SR);u=np.arange(n)/SR;f=1180 if i%2 else 1480;pose((np.sin(2*np.pi*f*u)+.35*np.sin(2*np.pi*2*f*u))*np.exp(-u*17),tt+.75+r*.95+i*.042,.16)
fo=m;env=np.zeros(N);vo=np.zeros(N)
for i,x in V.items():
    k=int(at[i]*SR);x=x[:N-k];vo[k:k+len(x)]+=x
env=np.clip(lp(abs(vo),5,1)*14,0,1);ir=rng.standard_normal(int(1.1*SR))*np.exp(-np.arange(int(1.1*SR))/SR*6);ir/=np.sqrt((ir**2).sum());vr=fftconvolve(vo,ir)[:N]
y=fo*(1-.5*env)+vo*2.5+vr*.08;y=np.tanh(y*1.05)*.93
import sys;sys.path.insert(0,'voix');import syn
syn.save('bande.wav',y,SR);print('crête',abs(y).max(),'rms',np.sqrt((y**2).mean()))
