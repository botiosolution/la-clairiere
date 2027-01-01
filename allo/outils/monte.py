# monte.py part sur [essai t1,t2] : images fixes -> film (caméra, lumière qui vacille, pluie, poussière, sous-titres, titre)
import json,sys,cv2,numpy as np,os
from PIL import Image,ImageDraw,ImageFont
W,H,FPS=720,1280,24;P=json.load(open('plan.json'));O='zi/o/';L=os.environ.get('POLICE','lilita.ttf')
CH=['shawn','baggi','mia','raul'];NO=['Shawn','Baggi','Mia','Raul']
def im(n):
    for s in('_ok','_2','_1'):
        if os.path.exists(O+n+s+'.png'):return cv2.imread(O+n+s+'.png').astype('f4')/255
C={}
def src(n):
    if n not in C:C[n]=im(n)
    return C[n]
yy,xx=np.mgrid[0:H,0:W].astype('f4');VI=1-.55*np.clip(np.hypot((xx-W/2)/W,(yy-H/2)/H)*1.25-.25,0,1)**1.5;VI=VI[...,None]
RG=np.random.default_rng(3);PO=RG.random((70,5));PL=RG.random((170,4));GR=[RG.normal(0,1,(H//2,W//2,1)).astype('f4') for _ in range(6)]
g=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
def cadre(a,z,cx,cy,t,tr=1.):
    """caméra : zoom z centré sur (cx,cy), légère main tenue ; une ondulation lente donne vie à l'image"""
    h,w=a.shape[:2];k=max(W/w,H/h)*z;cx+=(.0035*np.sin(t*1.3)+.002*np.sin(t*2.9+1))*tr;cy+=(.0028*np.sin(t*1.7+2)+.002*np.sin(t*3.3))*tr
    mx=W/2/k/w;my=H/2/k/h;cx=min(1-mx,max(mx,cx));cy=min(1-my,max(my,cy));M=np.array([[k,0,W/2-cx*w*k],[0,k,H/2-cy*h*k]],'f4');return cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def respire(f,t,cy,am=.006):
    """la poitrine se soulève : étirement très doux du bas de l'image"""
    s=am*np.sin(t*2.6);w=np.exp(-((yy/H-cy)/.22)**2)*np.exp(-((xx/W-.5)/.33)**2);return cv2.remap(f.astype('f4'),(xx-(xx-W/2)*w*s*2).astype('f4'),(yy-(yy-H*.95)*w*s).astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def poussiere(f,t,n=70,c=(.55,.75,1.)):
    o=np.zeros((H,W,3),'f4')
    for a,b,r,v,p in PO[:n]:
        x=(a*W+18*np.sin(t*.5+p*6)+t*6*(v-.5))%W;y=(b*H-t*(6+14*v))%H;cv2.circle(o,(int(x*8),int(y*8)),int((1+2.6*r)*8),tuple(q*(.16+.3*abs(np.sin(t*.9+p*9))) for q in c),-1,cv2.LINE_AA,3)
    return f+cv2.GaussianBlur(o,(0,0),1.5)
def pluie(f,t):
    o=np.zeros((H,W,3),'f4')
    for a,b,v,r in PL:
        s=1500+900*v;y=(b*H*1.2+t*s)%(H*1.2)-H*.1;x=(a*W*1.2-y*.1)%(W*1.1);l=26+34*r;cv2.line(o,(int(x),int(y)),(int(x-l*.1),int(y+l)),(.20+.16*r,)*3,1,cv2.LINE_AA)
    return f+cv2.GaussianBlur(o,(0,0),.7)
def texte(f,s,y,t,taille,coul=(255,255,255),z=1.,al=1.):
    i=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(i);fo=ImageFont.truetype(L,int(taille*z));mots=s.split(' ');li=[''];
    for m in mots:
        if d.textlength((li[-1]+' '+m).strip(),font=fo)>W*.86:li.append(m)
        else:li[-1]=(li[-1]+' '+m).strip()
    for k,q in enumerate(li):d.text((W/2,y+k*taille*1.15),q,font=fo,fill=(*coul,255),anchor='mm',stroke_width=max(3,int(taille*.1)),stroke_fill=(8,5,12,255))
    a=np.asarray(i).astype('f4')/255;q=a[...,3:]*al;return f*(1-q)+a[...,2::-1]*q
def image(t):
    f=np.zeros((H,W,3),'f4')
    for p in P['plans']:
        ty,a,b,i=p[:4]
        if not a<=t<b:continue
        u=(t-a)/(b-a);s=t-a;vac=1+.05*np.sin(t*9)+.04*np.sin(t*23+1)-(.35 if (t*1.37)%3.1<.07 else 0)
        if ty=='ext':
            f=cadre(src('f_ext'),1.02+.42*g(0,1,u)*u,.5,.5-.02*u,t,.6);e=sum(np.exp(-max(0,t-q)*7)*(t>=q) for q in(1.1,1.28,3.6,3.75));f=f*(1+1.3*e)+e*.05;f=pluie(f,t)
        elif i==-1:f=poussiere(cadre(src('f_cage'),1.75,.2+.6*g(0,1,u),.56,t),t)*vac
        elif i==-2:f=poussiere(cadre(src('f_cage'),1.5-.48*g(0,1,u),.5,.54-.04*u,t),t)*vac
        elif ty=='cave':
            f=cadre(src('f_'+CH[i]),1.10+.13*u+.16*np.exp(-s*9),.5,.46,t);f=respire(f,t,.72);f=poussiere(f,t,45)*vac;f=texte(f,NO[i],H*.80,t,118,(255,190,46),1+.5*np.exp(-s*11))
        else:
            n='f_omb%d'%(i+1);z=[1.02+.20*u,1.34-.30*g(0,1,u),1.02+.24*u*u][i];f=cadre(src(n),z,.5,[.42,.46,.5][i],t,1.4);f=respire(f,t,.6,.004);f=poussiere(f,t,60);f=f*(1+.10*np.sin(t*7)+.06*np.sin(t*17))
            if i==0:f*=.06+.94*g(.55,1.1,s)
            if i==2:f*=1-(.9 if .28<u<.32 or .36<u<.38 else 0)
        fo=min(1,(b-t)/.25) if i==-2 or ty=='ext' else 1;fi=min(1,s/.6) if ty=='ext' else 1;f=f*fo*fi
        if ty=='cave' and i>=0 or ty=='omb':f=f+np.exp(-s*16)*.35
    f=f*VI
    for a,b,x in P['st']:
        if a<=t<=b:f=texte(f,x,H*.865,t,41,al=min(1,(t-a)/.12,(b-t)/.12+.01))
    T=P['titre']
    if t>=T:
        s=t-T;f=cadre(src('f_omb1'),1.15+.03*s,.5,.42,t,.6)*.26*VI;v=np.exp(-max(0,s-.75)*2)*(s>.75)*.012*np.sin(s*75);f=texte(f,'Allô ?',H*.40+v*H,t,190,(255,190,46),1+.9*np.exp(-s*12));f=texte(f,'C’est qui le traître ?',H*.53,t,62,al=g(.35,.6,s));f=f+np.exp(-s*12)*.5
    G=cv2.resize(GR[int(t*FPS)%6],(W,H),interpolation=cv2.INTER_LINEAR)[...,None]*.016;return (np.clip(f+G,0,1)*255).astype('u1')
if __name__=='__main__':
    cv2.setNumThreads(1)
    if sys.argv[1]=='essai':
        for k,t in enumerate(sys.argv[2].split(',')):cv2.imwrite(f'film/e{k}.jpg',image(float(t)),[1,92])
    else:
        I,n=int(sys.argv[1]),int(sys.argv[2]);N=int(P['duree']*FPS)
        for k in range(I,N,n):cv2.imwrite('film/%04d.jpg'%k,image(k/FPS),[1,93])
