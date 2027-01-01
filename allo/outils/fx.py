# méchant : voix abaissée (hauteur et timbre), grain grave, saturation, petit écho
import numpy as np
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
def lit(x,sr,lo,hi):
    return sosfilt(butter(2,[lo,hi],'band',fs=sr,output='sos'),x)
def etire(x,r,sr):
    # change la durée sans changer la hauteur (WSOLA)
    n=int(.04*sr);h=n//2;win=np.hanning(n);out=np.zeros(int(len(x)/r)+2*n);k=0;pos=0.;prev=None;t=int(.012*sr);x=np.pad(x,(0,2*n+2*t))
    while int(pos)+n+t<len(x) and k+n<len(out):
        p=int(pos)
        if prev is not None:
            ref=x[prev+h:prev+h+h];b=-1e18;bp=p
            for d in range(-t,t,4):
                q=p+d
                if q<0:continue
                c=np.dot(ref,x[q:q+h])
                if c>b:b=c;bp=q
            p=bp
        out[k:k+n]+=x[p:p+n]*win;prev=p;k+=h;pos+=h*r
    return out[:int((len(x)-2*n-2*t)/r)]
def mechant(x,sr,demi=-3.6,debit=.97,grain=.34):
    f=2**(demi/12);y=resample_poly(x,1000,int(1000*f));y=etire(y,f**-1*debit,sr)
    t=np.arange(len(y))/sr;env=np.abs(y);env=sosfilt(butter(1,18,'low',fs=sr,output='sos'),env)
    rng=np.random.default_rng(3);j=sosfilt(butter(1,9,'low',fs=sr,output='sos'),rng.standard_normal(len(y)));j/=abs(j).max()+1e-9
    ph=2*np.pi*np.cumsum(44+12*j)/sr;y=y*(1-grain+grain*np.sign(np.sin(ph))*.5+grain*.5*np.sin(ph))
    b=rng.standard_normal(len(y))*env*.16;y=y+lit(b,sr,1400,5200)
    y=np.tanh(y/ (abs(y).max()+1e-9)*2.6);y=sosfilt(butter(2,110,'high',fs=sr,output='sos'),y)
    ir=rng.standard_normal(int(.16*sr))*np.exp(-np.arange(int(.16*sr))/sr*34);y=y+.10*fftconvolve(y,ir)[:len(y)]/np.sqrt((ir**2).sum())
    return y/abs(y).max()*.92
def aigu(x,sr,demi=5,debit=1.05):
    f=2**(demi/12);y=resample_poly(x,1000,int(1000*f));y=etire(y,f**-1*debit,sr);return y/abs(y).max()*.9
