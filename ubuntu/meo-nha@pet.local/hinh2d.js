// Khoác hình 2D (mèo béo, mèo gầy) lên cùng một bộ não: đổi trạng thái của mèo thành dáng vẽ.
// Không biết gì về GNOME, thử được ngoài trình duyệt.
const {sin,cos,abs,min,max,PI,exp,hypot}=Math,TAU=2*PI;
const clamp=(x,a,b)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// ti: đơn vị hình -> đơn vị mèo; gay: chỗ bị xách; di: nhân tốc độ; buoc, chay: quãng đi một vòng chân
export const CON={beo:{ti:.29,gay:500,tay:450,di:.62,buoc:142,chay:142},gay:{ti:.235,gay:405,tay:372,di:1.08,buoc:147,chay:322}};
export function tao(M,ch){
  const K=CON[ch],beo=ch=='beo',D=(a,t,u)=>M.C[ch].dt[a](t,u),B=M.blend;let cu=null,tu=null,luc=0,dai=.2,s0='',k0=0,mat=1,ph=0,X0=null,lac=[0,0],vl=[0,0],T=0,moi=null,lat=1,lung=0,bu=null;const Q=beo?M.C.beo.them:null;
  const nhin=(p,c,z,m,k=1)=>{if(!m.on)return p;const dx=(m.x-c.X)*(mat<0?-1:1)/z,dy=(m.y-c.Y)/z-p.dau.y,x=(dx-p.dau.x)/420,d=hypot(x,dy/420)||1,q=min(1,d*1.6)/d;return{...p,mat:{...p.mat,nx:mix(p.mat.nx,x*q*(1-lung),k),ny:mix(p.mat.ny,dy/420*q*.8,k)},dau:{...p.dau,x:p.dau.x+x*q*7*k,r:p.dau.r+x*q*.05*k}}};
  const lacDau=(p,x,r,y=0)=>({...p,dau:{...p.dau,x:p.dau.x+x,y:p.dau.y+y,r:p.dau.r+r}});
  function dang(c,S,z,m){if(c.s=='dien')return dien(c.dien,c,z,m);const s=c.s,t=c.t,u=clamp(t/(c.dur||1),0,1),up=max(0,c.p.up||0)*S/z;
    if(s=='walk')return D('di',ph*M.CHU_KY[ch].di);
    if(s=='run')return D(beo?'di':'chay',ph*M.CHU_KY[ch][beo?'di':'chay']);
    if(s=='sit'||s=='box'||s=='both'||s=='hop'||s=='eat'){const p=nhin(beo&&s=='sit'&&c.gon&&!c.sau?Q.GON(T):D('ngoi',T),c,z,m);p.dy=-up;return p}
    if(s=='lie')return nhin(D(beo?'bep':'nam',T),c,z,m,.8);
    if(s=='sleep')return beo&&c.cuon?Q.CUON(T):D('ngu',T);
    if(s=='knead'&&beo)return Q.NHOI(sin(T*5.4),T);
    if(s=='stretch'||s=='knead')return beo?M.guong(D('vuon',T)):D('vuon',T);
    if(s=='ngap')return D(beo?'ngap':'ngoi',.5+u*1.9);
    if(s=='wake')return beo?D('ngap',.5+u*1.9):D('vuon',T);
    if(s=='meow'){if(beo)return nhin(Q.KEU(ease((u-.04)/.16)*(1-ease((u-.62)/.25)),T),c,z,m,.7);const p=D('dung',T),o=ease((u-.08)/.12)*(1-ease((u-.7)/.12));return{...lacDau(p,4*o,-.14*o,-10*o),mat:{...p.mat,mieng:o,vui:-1,mo:1-o}}}
    // liếm tay cho ướt, vuốt mặt mấy vòng qua tai, rồi liếm lại
    if(s=='lick'&&beo){const a=.34,b=.86,v=(b-a)*c.dur/1.15;return u<a||u>b?Q.LIEM_TAY(sin(T*9),T):Q.RUA((u-a)/(b-a)*max(1,Math.round(v))%1,T)}
    if(s=='lick'){const w=sin(T*9),p=D('ngoi',T);return{...p,tp:{n:[[24,-128,beo?36:20],[beo?62:44,-166,beo?26:15],[beo?34:22,(beo?-206:-206)+w*4,beo?20:13]],s:1},dau:{...p.dau,x:p.dau.x+6,y:p.dau.y+6+w*5,r:p.dau.r+.12},mat:{...p.mat,mo:0,vui:1}}}
    if(s=='itch'){const w=sin(t*34),p=D('ngoi',T);return{...p,sp:{n:[[beo?92:50,-70,beo?52:30],[beo?142:86,-150,beo?30:16],[(beo?112:78)+w*4,(beo?-226:-214)+w*7,beo?20:12]],s:0},dau:{...p.dau,x:p.dau.x+12,r:p.dau.r+.24+w*.02},mat:{...p.mat,mo:0,vui:1}}}
    if(s=='shake'){const a=1-u,w=sin(t*46);const p=D('dung',T);return{...lacDau(p,w*9*a,w*.26*a),than:p.than.map((q,i)=>[q[0],q[1]+sin(t*46-i*.9)*5*a,q[2]]),mat:{...p.mat,mo:0,vui:1},tai:{l:-w*.5*a,r:-w*.5*a},ria:w*6*a}}
    if(s=='aim'||s=='stalk'||s=='peek'||s=='pounce'&&t<.12){const w=s=='peek'?0:sin(T*14)*min(1,t*3),ny=s=='peek'?.95:c.up?-.9:.1;
      if(beo){const p=Q.RINH(ease(t/.22),w,T);return{...p,dau:{...p.dau,x:p.dau.x+(s=='peek'?16:0),y:p.dau.y+(s=='peek'?30:c.up?-34:0)},mat:{...p.mat,ny}}}
      const p=M.NHUN(s=='peek'?.7:1,0,w,T);return{...p,dau:{...p.dau,y:p.dau.y+(s=='peek'?34:c.up?-14:0)},mat:{...p.mat,nx:.6,ny}}}
    if(s=='pounce'){if(up>.5){const p=beo?Q.VOT(clamp((t-.3)/.18,-1,1),T):M.BAY(clamp((t-.3)/.18,-1,1),0);return{...p,dy:-up}}return beo?M.BET(.5*exp(-(t-.48)*9),.3,T):M.DAP(exp(-(t-.48)*9))}
    if(s=='scare'){const p=beo?{...bay(1),xu:7,dat:1}:D('xu',T);return{...p,dy:-up}}
    if(s=='fall'&&beo)return Q.XOAI(max(0,1-t*3.5)*cos(min(1,t)*14),T);
    if(s=='roll'||s=='flip'||s=='fall'){const p=beo?D('ngua',T):{...D('ngu',T),mat:{...D('ngu',T).mat,vui:1}};return{...p,dy:-up}}
    if(s=='pet'||s=='purr'){const e=s=='purr'?1:ease((c.joy-.2)/.5),low=s=='pet'&&c.base!='sit',ln=s=='purr'?sin(T*7)*.6:(c.lean||0)*(mat<0?-1:1)+sin(T*1.9)*.25,rung=(c.joy>.6||s=='purr')?sin(T*50)*1.1:0;
      if(low){const p=D(c.base=='sleep'?'ngu':beo?'bep':'nam',T);return{...lacDau(p,ln*9*e+rung,ln*.10*e),mat:{...p.mat,mo:c.base=='sleep'?0:mix(p.mat.mo,0,ease(e*1.6-.4)),vui:1}}}
      const p=D('ngoi',T);if(beo){const q=D('xoa',T,[ln]);return B(p,q,e)}
      return{...lacDau(p,(ln*20+rung)*e,ln*.17*e,abs(ln)*4*e),than:p.than.map((n,i)=>[n[0]+ln*[14,8,3,0][i]*e+rung*.5,n[1],n[2]]),mat:{...p.mat,mo:mix(p.mat.mo,0,ease(e*1.6-.4)),vui:1},tai:{l:-.25*e,r:.25*e}}}
    if(s=='held'){const l=ease(c.hold?.l??1),w=l>.95?sin(T*2.4)*.22:0,a=[lac[0]*.5+w*.4,lac[0]+w*.7,lac[1]+w];const p={...D('xach',T,a),dy:K.gay-47*S/z},H=c.hold,q=l>=.999?p:B(D('ngoi',T),p,l);if(H?.on)q.dy=clamp((H.y-c.Y)/z,0,q.dy);return q}   // chưa nhấc đủ cao thì chân còn chạm đất, không lún xuống
    if(s=='climb'){const k=t<1.32?ease((t-.15)/.3):1-ease((t-1.32)/.28),w=sin(t*20),p=D('xach',T,[0,w*.08,w*.16]),x=beo?66:42,q={...p,dy:K.tay-54*S/z,tt:{n:[[-x*.8,-K.tay*.72,beo?34:18],[-x*1.25,-K.tay*.86,beo?25:12],[-x,-K.tay-4,beo?19:10]],s:.3},tp:{n:[[x*.8,-K.tay*.72,beo?34:18],[x*1.25,-K.tay*.86,beo?25:12],[x,-K.tay-4,beo?19:10]],s:.3},mat:{...p.mat,ny:-.7}};return B(D('ngoi',T),q,k)}
    if(s=='nest'){const p=D('ngoi',T),n=ease((t-3)/.8),ch0=beo?118:112;return{...p,dy:mix(ch0*.55,ch0,ease(t/.4))+sin(T*1.5)*2*n,dau:{...p.dau,x:mix(p.dau.x,0,n),r:mix(p.dau.r,.10,n)},mat:{...p.mat,mo:n>.5?0:p.mat.mo*(1-n),vui:-1}}}
    if(s=='air'){const g=D('dung',T);if(c.leap){const a=c.amp??1,q=-clamp(c.vy/620,-1,1);return B(g,beo?Q.VOT(q,T):M.BAY(q,0),a)}
      if(beo&&(abs(c.av||0)>1.5||c.hard>900))return Q.NEM(T);const k=clamp(c.fk||0,0,1),p={...(beo?bay(1):{...D('roi',0),dy:0})};return B({...g,dat:0},p,abs(c.av||0)>1.5||abs(c.ang)>.5?1:k)}
    if(s=='land'){const d=ease(((c.pw||0)-140)/760),k=d*cos(clamp(u,0,1)*PI*.5);return beo?B(D('dung',T),M.BET(k*1.1,k,T),min(1,d*1.5)):B(D('dung',T),M.DAP(k),1)}
    return nhin(D('dung',T),c,z,m)}
  const bay=()=>({...D('roi',0),dy:0});
  // mèo đang diễn một sự kiện: d.k tên dáng, thêm vài con số tuỳ dáng; d.nhin chỗ cần nhìn, d.sua chỉnh dáng lần cuối, d.doi giơ hai tay
  function dien(d,c,z,m){const t=c.t,k=d.k,N=d.nhin===null?{on:false}:d.nhin?{x:d.nhin[0],y:d.nhin[1],on:true}:m;
    let p=k=='di'?D('di',ph*M.CHU_KY[ch].di):k=='xach'?{...D('xach',T,d.a||[lac[0]*.5+sin(T*2.4)*.1,lac[0]+sin(T*2.4)*.16,lac[1]+sin(T*2.4-.6)*.22]),dy:0}:k=='rinh'&&beo?Q.RINH(d.a??1,sin(T*14)*(d.w??1),T):k=='vot'?beo?Q.VOT(d.a??0,T):M.BAY(d.a??0,0):k=='nem'&&beo?Q.NEM(T):k=='xoai'&&beo?Q.XOAI(max(0,1-t*3.5)*cos(min(1,t)*14),T):k=='bay'?bay():k=='xoa'&&beo?D('xoa',T,[d.a??0]):k=='ngap'&&beo?D('ngap',.5+clamp(d.a??0,0,1)*1.9):k=='bep'?D(beo?'bep':'nam',T):D(C0.has(k)?k:'ngoi',T);
    if(['ngoi','dung','bep'].includes(k))p=nhin(p,c,z,N);if(d.sua)p=d.sua(p,T,t)||p;return p}
  const C0=new Set(Object.keys(M.C[ch].dt));
  return{con:K,
    // tính dáng của khung này: p dáng, z tỉ lệ, rot góc nghiêng, lat mặt quay trái hay phải
    khung(c,S,dt,m){const z=S*K.ti*(c.s=='dien'?c.dien.co??1:1),ten=c.s=='dien'?'dien '+c.dien.k:c.s;T+=dt;const dx=X0==null?0:c.X-X0;X0=c.X;
      if(c.s=='walk'||c.s=='run'||ten=='dien di'){const b=(c.s=='run'?K.chay:K.buoc)*z,v=abs(dx)/b;ph=(ph+(c.shift?min(v,.06):min(v,3.6*dt)))%2}   // chân bước đúng quãng đường đi được, ph chạy 2 vòng để chớp mắt đủ nhịp
      const th=c.s=='held'?-c.ang:0;const g=c.s=='held'?clamp(-(c.vx||0)/520,-1.6,1.6)*(mat<0?-1:1):0,n=max(1,Math.ceil(dt*200)),h=dt/n;   // người đu trễ theo tay kéo, nửa dưới trễ hơn nữa
      for(let k=0;k<n;k++)[14,8].forEach((w,i)=>{vl[i]=(vl[i]+w*w*h*((i?lac[0]:g)-lac[i]))/(1+2*.32*w*h);lac[i]+=vl[i]*h});
      const kieu=c.s=='sit'&&c.gon?1:c.s=='sleep'&&c.cuon?2:0;if(ten!=s0||kieu!=k0){k0=kieu;tu=cu;luc=T;const nhanh=['air','land','held','pounce','scare','dien vot','dien nem','dien xoai'];dai=nhanh.includes(ten)||nhanh.includes(s0)?.11:.24;s0=ten}
      // góc quay người: đứng thì đứng chéo, đi thì nhìn ngang; đổi hướng thì quay qua mặt chính diện chứ không lật như tờ giấy
      const goc=!beo?1:s0=='idle'?.62:s0=='lie'||s0=='sleep'?.86:c.s=='dien'?c.dien.goc??1:1,dich=(c.dir>0?1:-1)*goc;mat+=clamp(dich-mat,-dt*(beo?8:11),dt*(beo?8:11));if(beo&&abs(mat)>.02)lat=mat<0?-1:1;lung+=clamp((c.sau&&s0=='sit'?1:0)-lung,-dt*3.2,dt*3.2);
      let p=dang(c,S,z,m);const mi=c.tinh?.mi??1;if(mi!=1&&p.mat.mo>.3)p={...p,mat:{...p.mat,mo:p.mat.mo*mi}};if(c.chop>0&&p.mat.mo>.2)p={...p,mat:{...p.mat,mo:p.mat.mo*(1-c.chop),vui:-1}};const k=tu?(T-luc)/dai:1;if(k<1)p=B(tu,p,ease(k));else tu=null;cu=p;
      if(beo){ // bụng mỡ: một cục nặng treo bằng lò xo vào người, người dừng thì bụng còn lắc
        const tx=c.X/z,ty=c.Y/z+p.dy+(p.than[1][1]+p.than[2][1])/2;bu??={x:tx,y:ty,vx:0,vy:0,tx,ty};const ux=(tx-bu.tx)/max(dt,.001),uy=(ty-bu.ty)/max(dt,.001),w=21,n=max(1,Math.ceil(dt*240)),h=dt/n,x0=bu.tx,y0=bu.ty;
        for(let i=1;i<=n;i++){const X=mix(x0,tx,i/n),Y=mix(y0,ty,i/n);bu.vx+=(w*w*(X-bu.x)-2*.15*w*(bu.vx-ux))*h;bu.vy+=(w*w*(Y-bu.y)-2*.15*w*(bu.vy-uy))*h;bu.x+=bu.vx*h;bu.y+=bu.vy*h}bu.tx=tx;bu.ty=ty;
        const ex=bu.x-tx,ey=bu.y-ty,gx=clamp(ex,-34,34),gy=clamp(ey,-30,36);if(ex!=gx){bu.x=tx+gx;bu.vx=ux}if(ey!=gy){bu.y=ty+gy;bu.vy=uy}const bx=gx*lat,phong=hypot(gx,gy)*.10;
        p={...p,bung:p.bung.map(q=>[q[0]+bx,q[1]+gy,q[2]+phong]),than:p.than.map((q,i)=>i==1||i==2?[q[0]+bx*.25,q[1]+gy*.25,q[2]+gy*.10]:q),ngan:p.ngan.map(g=>({n:g.n.map(q=>[q[0]+bx*.7,q[1]+gy*.7]),s:g.s})),dau:{...p.dau,sx:p.dau.sx*(1+gy*.0016),sy:p.dau.sy*(1-gy*.0016)}};
        if(lung>.01){const e=ease(lung),U=[[0,-44,26],[44,-24,22],[100,-20,22],[150,-32,25],[176,-66,29],[172,-78,29]],hien=l=>({n:l.n,s:l.s*max(0,1-lung*2)});p={...p,tt:hien(p.tt),tp:hien(p.tp),duoi:p.duoi.map((q,i)=>q.map((v,j)=>mix(v,U[i][j],e))),duoiTruoc:lung>.5?1:p.duoiTruoc,dau:{...p.dau,q:PI*e}}}
        p=M.xoayNguoi(p,abs(mat))}
      const xoay=c.s=='roll'||c.s=='flip'?(c.p.ry||0)*(c.dir>0?1:-1):c.s=='held'?th*.45*ease(c.hold?.l??1):c.s=='air'?-(c.ang||0)*(c.leap?(beo?.35:.45):1):c.s=='dien'?c.dien.xoay||0:0,tam=c.s=='held'?-K.gay+p.dy:-120+p.dy;
      const f=beo?lat:abs(mat)<.14?.14*(mat<0?-1:1):mat;c.top=max(26,(-(p.dau.y+p.dy)+(beo?c.do?150:96:112))*z);c.mid=[p.dau.x*f*z,-(p.dau.y+p.dy)*z];const N=[...p.than.map(n=>[n[0]-n[2]*.8,n[0]+n[2]*.8]),[p.dau.x-90,p.dau.x+90]],a=min(...N.map(n=>n[0])),b=max(...N.map(n=>n[1]));   // bề ngang để bấm chuột
      // khung vẽ ôm hết người kể cả khi văng ngang, tính theo mọi khúc thân, chân, đuôi và cái đầu
      const cr=cos(xoay),sr=sin(xoay),bx=[1e9,1e9,-1e9,-1e9],om=(x,y,r)=>{x*=f;y+=p.dy-tam;const X=x*cr-y*sr,Y=tam+x*sr+y*cr;if(X-r<bx[0])bx[0]=X-r;if(Y-r<bx[1])bx[1]=Y-r;if(X+r>bx[2])bx[2]=X+r;if(Y+r>bx[3])bx[3]=Y+r},du=p.xu>.5?26:14;
      for(const n of p.than)om(n[0],n[1],n[2]+(c.do?64:du));for(const n of p.bung||[])om(n[0],n[1],n[2]+du);for(const n of p.duoi)om(n[0],n[1],n[2]+du);for(const k of['tay','vong'])if(p[k].s>.35)for(const n of p[k].n)om(n[0],n[1],n[2]+du);for(const k of ['tt','tp','st','sp'])for(const n of p[k].n)om(n[0],n[1],n[2]+du);om(p.dau.x,p.dau.y,c.do?224:178);for(const q of[...c.phu||[],...c.mon||[]])q.om(p,om);   // mũ áo, đồ cầm tay
      moi={p,z,b:bx.map(q=>q*z),rot:xoay,tam,lat:f,x0:(f>0?a:-b)*z,x1:(f>0?b:-a)*z};return moi},
    get cuoi(){return moi}}}
