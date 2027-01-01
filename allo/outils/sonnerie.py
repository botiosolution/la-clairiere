# vieille sonnerie : un marteau frappe deux cloches 22 fois par seconde, puis silence. Boucle de 3 s.
import numpy as np,wave
SR=44100;N=int(3*SR);m=np.zeros(N+SR);rng=np.random.default_rng(2)
P=[(1,1,7),(2.01,.55,9),(2.76,.5,11),(4.1,.3,15),(5.43,.28,19),(7.2,.14,26)]
def cloche(f,g):
    n=int(.9*SR);u=np.arange(n)/SR;x=sum(a*np.sin(2*np.pi*f*r*u+i)*np.exp(-u*d) for i,(r,a,d) in enumerate(P));k=int(.004*SR);x[:k]+=rng.standard_normal(k)*np.linspace(1.2,0,k);return x*g
for d,l in((0,.95),(1.15,.95)):
    for i in range(int(l*22)):
        k=int((d+i/22)*SR);x=cloche(880 if i%2 else 1108,.9+.2*rng.random());m[k:k+len(x)]+=x
m[:SR]+=m[N:N+SR]*0;m=m[:N];m[-2000:]*=np.linspace(1,0,2000);m/=abs(m).max();m=np.tanh(m*2.6);m=m/abs(m).max()*.93
w=wave.open('sonnerie.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes());w.close();print('rms',np.sqrt((m[:int(2*SR)]**2).mean()))
