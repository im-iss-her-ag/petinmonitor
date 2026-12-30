#!/usr/bin/env python3
# Tạo mọi tiếng của mèo bằng công thức (không thu, không lấy của ai): python3 tao-tieng.py  (cần numpy)
# GNOME phát file mà không chỉnh được âm lượng, nên lúc chạy chinh.js chép ra bản nhỏ tiếng hơn trong ~/.cache/meo-nha.
import os, wave, numpy as np
SR=22050; TAU=2*np.pi; ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'meo-nha@pet.local','tieng'); R=np.random.default_rng(7)
def T(d): return np.arange(int(SR*d))/SR
def duong(t,P):  # đường gãy qua các mốc (giây, giá trị), làm mềm bằng cosin
    x=np.array([p[0] for p in P]); y=np.array([p[1] for p in P],float); i=np.clip(np.searchsorted(x,t,'right')-1,0,len(x)-2); u=np.clip((t-x[i])/(x[i+1]-x[i]),0,1); u=u*u*(3-2*u); return y[i]+(y[i+1]-y[i])*u
def vao_ra(n,a=.005,b=.02): e=np.ones(n); A=max(1,int(a*SR)); B=max(1,int(b*SR)); e[:A]*=np.linspace(0,1,A); e[-B:]*=np.linspace(1,0,B); return e
def loc(x,lo,hi):  # lọc dải bằng phổ, bờ mềm
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); g=1/(1+(lo/np.maximum(f,1))**4)*1/(1+(f/hi)**4); return np.fft.irfft(F*g,len(x))
def on(d,lo,hi): return loc(R.standard_normal(int(SR*d)),lo,hi)
def tat(t,k): return np.exp(-t*k)
def ghep(*L):  # xếp các mẩu [lúc nào, tiếng, to cỡ nào]
    n=max(int(a*SR)+len(x) for a,x,_ in L); o=np.zeros(n)
    for a,x,v in L: i=int(a*SR); o[i:i+len(x)]+=x*v
    return o
def chuan(x): return x/max(1e-9,np.abs(x).max())

# ---------- giọng mèo: nhiều hoạ âm đi qua khoang miệng đang mở ra rồi khép lại (m - e - o) ----------
def giong(d,F0,mo,do=1.,rung=.012,hoi=.05,khan=0):
    t=T(d); f0=duong(t,F0)*(1+rung*np.sin(TAU*6.2*t+1)); m=duong(t,mo); f0=f0*(1+khan*.03*np.interp(t,np.linspace(0,d,int(d*90)+2),R.standard_normal(int(d*90)+2)))
    ph=TAU*np.cumsum(f0)/SR; u=t/d
    f1=(330+760*m)*do; f2=(850+1150*m*(1-.55*u)+250*(1-u))*do; f3=(2700+500*m)*do; o=np.zeros_like(t)
    for k in range(1,28):
        f=k*f0; live=f<SR*.45
        a=np.exp(-((f-f1)/(230*do))**2)*1.+np.exp(-((f-f2)/(300*do))**2)*.62*(.25+m)+np.exp(-((f-f3)/(480*do))**2)*.26*m+.05/k
        o+=np.where(live,a*np.sin(k*ph+k*k*.13),0)
    amp=duong(t,[(0,0),(d*.10,.55),(d*.32,1),(d*.70,.75),(d,0)]); br=on(d,1500,6000)*hoi*m
    if khan: o*=1+khan*.5*np.sin(TAU*54*t)
    return chuan((o/np.abs(o).max()+br)*amp)*.9
def meo(kieu,p):
    h=560*p; do=.92+.16*(p-1)
    if kieu=='thuong': return giong(.52,[(0,h*.86),(.12,h*1.24),(.30,h*1.12),(.52,h*.74)],[(0,.05),(.14,.95),(.32,.8),(.52,.12)],do)
    if kieu=='hoi': return giong(.40,[(0,h*.84),(.16,h*1.02),(.40,h*1.52)],[(0,.05),(.18,.75),(.40,.45)],do)
    if kieu=='nhe': return giong(.66,[(0,h*.92),(.18,h*1.04),(.66,h*.66)],[(0,0),(.22,.5),(.45,.4),(.66,.05)],do,hoi=.09)*.62
    if kieu=='gat': return giong(.30,[(0,h*1.1),(.08,h*1.55),(.30,h*1.0)],[(0,.2),(.09,1),(.30,.3)],do,khan=.35)
    if kieu=='thet': return giong(.98,[(0,h*1.0),(.16,h*1.9),(.55,h*1.75),(.98,h*1.05)],[(0,.2),(.16,1),(.62,1),(.98,.25)],do,rung=.03,khan=.6)
    if kieu=='doi': return np.concatenate([meo('gat',p)*.85,np.zeros(int(.05*SR)),meo('thuong',p*1.06)])   # MEO MEO!
def hat(notes,p=1.,do=1.):  # mèo hát: mỗi nốt một tiếng meo
    L=[];a=0
    for n,d in notes:
        if n is not None: f=440*p*2**(n/12); L.append((a,giong(d*1.02,[(0,f*.93),(d*.16,f),(d*.75,f*1.005),(d*1.02,f*.97)],[(0,.1),(d*.2,.85),(d*.7,.6),(d*1.02,.12)],do,rung=.02),1))
        a+=d
    return ghep(*L)
# ---------- đồ vật ----------
def go(f,d=.16,k=34,n=.25): t=T(d); return chuan(np.sin(TAU*f*t)*tat(t,k)+.45*np.sin(TAU*f*2.42*t)*tat(t,k*1.7)+n*on(d,800,5000)*tat(t,160))*vao_ra(len(t),.001,.01)
def chuong(f,d=1.1,k=4.2): t=T(d); return chuan(sum(a*np.sin(TAU*f*r*t+i)*tat(t,k*(1+i*.6)) for i,(r,a) in enumerate([(1,1),(2.01,.55),(2.99,.32),(4.2,.2),(5.4,.12)])))*vao_ra(len(t),.002,.05)
def trong(f,d=.42,k=9): t=T(d); return chuan(np.sin(TAU*np.cumsum(f*(1+.9*tat(t,38)))/SR)*tat(t,k)+.35*on(d,200,2600)*tat(t,46))*vao_ra(len(t),.001,.03)
def bich(f=92,d=.20): t=T(d); return chuan(np.sin(TAU*np.cumsum(f*(1+.8*tat(t,50)))/SR)*tat(t,20)+.22*on(d,120,900)*tat(t,55))*vao_ra(len(t),.002,.02)
def nhip(L): return ghep(*L)
def no(): t=T(.9); return chuan(on(.9,60,2400)*tat(t,8)+.8*np.sin(TAU*np.cumsum(70+90*tat(t,22))/SR)*tat(t,9)+ghep(*[(float(a),on(.05,2500,8000)*tat(T(.05),90),float(v)) for a,v in zip(R.uniform(.12,.8,26),R.uniform(.05,.22,26))],(0,np.zeros(len(t)),0))[:len(t)])
def xe():
    t=T(1.9); f=duong(t,[(0,15),(.35,27),(.8,34),(1.4,36),(1.9,30)]); ph=np.cumsum(f)/SR%1; x=np.exp(-ph*7)*np.sin(TAU*ph*4.6)+.5*np.exp(-ph*11)*np.sin(TAU*ph*9.3); return loc(chuan(x+.12*on(1.9,300,1800)),60,2400)*vao_ra(len(t),.12,.3)
def ru():
    t=T(2.4); th=.5+.5*np.sin(TAU*t/1.2); f=24+3*th; ph=np.cumsum(f)/SR%1; x=np.exp(-ph*5)*(np.sin(TAU*ph*4)+.5*np.sin(TAU*ph*7.3))+.22*on(2.4,90,520); return loc(chuan(x)*(.55+.45*th),40,700)*vao_ra(len(t),.35,.45)
def gay():  # gà gáy: ò ó o o
    L=[(0,.17,520,600),(.20,.15,700,760),(.38,.20,860,930),(.61,.85,980,600)]; return ghep(*[(a,giong(d,[(0,f),(d*.35,g*1.04),(d,g*.9 if d<.5 else f*.62)],[(0,.5),(d*.3,1),(d,.45)],1.35,rung=.02,khan=.45),v) for (a,d,f,g),v in zip(L,[.6,.75,.9,1])])
N=lambda s,d=.2:[(n,d*k) for n,k in s]
TIENG={
 'bich':lambda:bich(),'nhun':lambda:chuan(np.sin(TAU*np.cumsum(duong(T(.32),[(0,170),(.08,420),(.32,250)]))/SR)*tat(T(.32),7)),
 'la':lambda:chuan(ghep(*[(float(a),on(.09,2200,8000)*tat(T(.09),40),float(v)) for a,v in zip(np.sort(R.uniform(0,.34,15)),R.uniform(.3,1,15))]))*.6,
 'xeo':lambda:chuan(on(.9,2600,9500)*duong(T(.9),[(0,0),(.04,1),(.25,.55),(.9,0)]))*.55,
 'chuong':lambda:chuan(ghep(*[(a,chuong(f,.9,5),v) for a,f,v in[(0,1870,.8),(.11,2350,.6),(.19,2090,.7),(.34,2790,.45),(.46,2350,.35)]]))*.6,
 'giay':lambda:chuan(on(.42,1400,7000)*duong(T(.42),[(0,0),(.05,.9),(.16,.25),(.27,.8),(.42,0)]))*.5,
 'coc':lambda:chuan(ghep((0,chuong(2650,.42,13),1),(.012,chuong(3340,.36,15),.7)))*.75,
 'nac':lambda:giong(.17,[(0,520),(.05,980),(.17,760)],[(0,.1),(.05,.6),(.17,.0)],1.05,rung=0)*.8,
 'uc':lambda:ghep(*[(i*.17,chuan(np.sin(TAU*np.cumsum(duong(T(.11),[(0,190),(.05,430),(.11,250)]))/SR)*tat(T(.11),16)),.8) for i in range(3)]),
 'mo':lambda:go(620,.22,24),'moca':lambda:ghep(*[(i*.30,go(620 if i%4 else 700,.22,24),1 if i%4==0 else .7) for i in range(8)]),
 'trong':lambda:trong(96),'lan':lambda:ghep(*[(a,trong(92 if v>.8 else 128,.34,11),v) for a,v in[(0,1),(.25,.6),(.375,.6),(.5,1),(.75,.7),(.875,.55)]],(.5,on(.22,3000,9500)*tat(T(.22),16)*.35,1)),
 'tung':lambda:ghep(*[(a,trong(118,.5,7),v) for a,v in[(0,1),(.42,1),(.84,1)]]),
 'xu':lambda:chuan(ghep(*[(float(a),chuong(float(f),.34,14),float(v)) for a,f,v in zip(np.sort(R.uniform(0,.62,11)),R.uniform(2900,5200,11),R.uniform(.35,1,11))]))*.6,
 'dau':lambda:ghep((0,bich(120,.12),1),(0,go(310,.10,60),.6)),'xoc':lambda:chuan(ghep(*[(float(a),go(float(f),.05,110,.5),float(v)) for a,f,v in zip(np.sort(R.uniform(0,.5,20)),R.uniform(900,1900,20),R.uniform(.3,1,20))]))*.6,
 'ting':lambda:chuan(ghep((0,chuong(1568,.8,6),.8),(.09,chuong(2093,.8,6),.8),(.18,chuong(2637,.9,5),.8)))*.6,
 'vo':lambda:chuan(ghep((0,on(.10,1500,9000)*tat(T(.10),36),.8),*[(float(a),chuong(float(f),.26,20),float(v)) for a,f,v in zip(np.sort(R.uniform(.01,.42,13)),R.uniform(2500,6800,13),R.uniform(.2,.8,13))]))*.75,
 'chay':lambda:chuan(ghep((0,on(.55,2600,9000)*tat(T(.55),6),.7),(0,np.sin(TAU*np.cumsum(duong(T(.2),[(0,700),(.2,200)]))/SR)*tat(T(.2),20),.3)))*.7,
 'xe':xe,'coi':lambda:ghep(*[(a,chuan(np.sign(np.sin(TAU*430*T(d)))*.4+np.sin(TAU*538*T(d)))*vao_ra(int(SR*d),.01,.03),.55) for a,d in[(0,.12),(.19,.24)]]),
 'noi':lambda:chuan(ghep(*[(a,chuong(f,.30,16)+.3*on(.30,1500,7000)*tat(T(.30),40),v) for a,f,v in[(0,740,1),(.18,910,.8),(.36,740,1),(.45,910,.7),(.54,740,.9)]]))*.7,
 'gay':gay,'sup':lambda:chuan(on(.52,700,3600)*(1+.8*np.sin(TAU*31*T(.52)))*duong(T(.52),[(0,0),(.1,.5),(.4,1),(.52,0)]))*.55,
 'nhai':lambda:ghep(*[(i*.22,chuan(on(.09,900,5200)*tat(T(.09),34)),.6+.2*(i%2)) for i in range(4)]),
 'cuoi':lambda:chuan(ghep(*[(a,chuong(440*2**(n/12),1.0,4.5),.8) for a,n in[(0,3),(.16,7),(.32,10),(.48,15),(.80,14),(.96,10),(1.12,15)]]))*.6,
 'phao':no,'vut':lambda:chuan(np.sin(TAU*np.cumsum(duong(T(.8),[(0,420),(.8,1900)]))/SR)*duong(T(.8),[(0,0),(.1,.5),(.6,.35),(.8,0)])+.4*on(.8,2500,7000)*duong(T(.8),[(0,0),(.1,.5),(.8,0)]))*.42,
 'choang':lambda:chuan(np.sin(TAU*np.cumsum(620+190*np.sin(TAU*5.2*T(1.0))-120*T(1.0))/SR)*duong(T(1.0),[(0,0),(.06,.9),(.7,.6),(1.0,0)]))*.42,
 'chem':lambda:ghep((0,go(240,.2,26,.7),1),(.02,on(.13,1200,6000)*tat(T(.13),30)*.4,1)),'danh':lambda:chuan(ghep(*[(float(a),bich(float(f),.12),float(v)) for a,f,v in zip(np.sort(R.uniform(0,.9,12)),R.uniform(80,190,12),R.uniform(.5,1,12))],(0,on(1.0,900,4500)*.10*vao_ra(int(SR*1.0),.1,.2),1)))*.75,
 'bup':lambda:chuan(np.sin(TAU*np.cumsum(duong(T(.09),[(0,340),(.09,980)]))/SR)*tat(T(.09),22)),'nuoc':lambda:chuan(ghep(*[(float(a),np.sin(TAU*np.cumsum(duong(T(.1),[(0,float(f)),(.1,float(f)*2.1)]))/SR)*tat(T(.1),26),float(v)) for a,f,v in zip(np.sort(R.uniform(0,.45,12)),R.uniform(300,900,12),R.uniform(.3,1,12))],(0,on(.5,700,4500)*tat(T(.5),9)*.22,1)))*.65,
 'buoc':lambda:ghep((0,bich(140,.10),1),(.0,on(.07,700,3000)*tat(T(.07),50)*.35,1)),'but':lambda:chuan(on(.34,900,3800)*duong(T(.34),[(0,0),(.08,.8),(.34,0)]))*.32,
 'lua':lambda:chuan(ghep((0,on(1.6,120,700)*.18*vao_ra(int(SR*1.6),.3,.5),1),*[(float(a),go(float(f),.03,190,.9),float(v)) for a,f,v in zip(np.sort(R.uniform(0,1.5,16)),R.uniform(900,2600,16),R.uniform(.15,.9,16))]))*.55,
 'cungdinh':lambda:chuan(ghep(*[(a,chuong(440*2**(n/12),1.0,5),.8) for a,n in[(0,0),(.22,2),(.44,5),(.66,7),(.99,5),(1.21,7)]],(0,trong(100),.7),(.66,trong(100),.7)))*.6,
 # điệu năm cung kiểu dân ca, tự đặt
 'hat1':lambda:hat([(3,.42),(5,.42),(8,.63),(5,.21),(3,.42),(0,.84)],1.0),'hat2':lambda:hat([(8,.42),(10,.42),(12,.63),(10,.21),(8,.42),(5,.84)],1.0,.98),'hat3':lambda:hat([(0,.30),(None,.06),(0,.24),(5,.55),(3,.30),(None,.1),(-4,.80)],.80,.9)}
GIONG={'den':.80,'trang':1.22,'tamthe':1.08,'muop':1.0,'xam':.88}
for m,p in GIONG.items():
    for k in ['thuong','hoi','nhe','gat','thet','doi']: TIENG[f'{k}-{m}']=(lambda k=k,p=p:meo(k,p))
TIENG['ru']=ru
def main():
    os.makedirs(ROOT,exist_ok=True); tong=0
    for ten,f in TIENG.items():
        x=np.asarray(f()); assert np.isfinite(x).all(),ten; x=x/max(1,np.abs(x).max()); x=x*vao_ra(len(x),.001,.012)
        p=os.path.join(ROOT,f'{ten}.wav')
        with wave.open(p,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*.9*32767).astype('<i2').tobytes())
        tong+=os.path.getsize(p)
    print(len(TIENG),'tiếng',round(tong/1e6,2),'MB')
if __name__=='__main__': main()
