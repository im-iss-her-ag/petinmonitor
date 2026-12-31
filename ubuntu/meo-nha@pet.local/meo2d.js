// TỰ SINH từ hai-meo/meo2d.js bằng xuat.py, đừng sửa ở đây
// Hai con mèo 2D: BÉO và GẦY. Vẽ bằng hình phẳng: khối đen, nét trắng mảnh chỗ các phần đè lên nhau.
// Mỗi động tác là một hàm theo thời gian trả về một dáng; mọi dáng cùng cấu trúc nên trộn được với nhau.
// Toạ độ: gốc ở chỗ chân chạm đất, x sang phải, y xuống dưới, đơn vị bằng điểm ảnh của hình mẫu (cao khoảng 480).
var MEO2D=(()=>{
const {sin,cos,abs,min,max,PI,hypot,sqrt,atan2,exp}=Math,TAU=2*PI;
const clamp=(x,a,b)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},tri=(t,a,b)=>ease((t-a)/(b-a));
/* ---------- hình cơ bản ---------- */
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
// ống mềm qua các nút [x,y,bán kính] -> tâm + bán kính dày, và đường viền
function tube(N,o={}){const P=[],k=o.k||9,n=N.length;for(let i=0;i<n-1;i++){const a=N[max(0,i-1)],b=N[i],c=N[i+1],d=N[min(n-1,i+2)];for(let j=0;j<k+(i==n-2);j++){const t=j/k;P.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t),max(1,cr(a[2],b[2],c[2],d[2],t)),(i+t)/(n-1)])}}
  const L=[],R=[],m=P.length;let ang=[];for(let i=0;i<m;i++){const a=P[max(0,i-1)],b=P[min(m-1,i+1)],ds=hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/ds,uy=(b[1]-a[1])/ds,q=clamp((b[2]-a[2])/ds,-.96,.96),s=sqrt(1-q*q),[x,y,r,t]=P[i],f=o.fur?o.fur*(i%2?1:-.35)*sin(PI*min(1,t*1.15+.1)):0,rr=r+f;
    L.push([x+rr*(-ux*q+uy*s),y+rr*(-uy*q-ux*s),t]);R.push([x+rr*(-ux*q-uy*s),y+rr*(-uy*q+ux*s),t]);if(i==0||i==m-1)ang.push([atan2(-uy*q-ux*s,-ux*q+uy*s),atan2(-uy*q+ux*s,-ux*q-uy*s)])}
  const cap=(p,a,b,t)=>{const O=[];while(b<a)b+=TAU;const c=max(2,Math.ceil((b-a)/.28));for(let i=1;i<c;i++){const w=a+(b-a)*i/c;O.push([p[0]+cos(w)*p[2],p[1]+sin(w)*p[2],t])}return O};
  return{pts:[...L,...cap(P[m-1],ang[1][0],ang[1][1],1),...R.reverse(),...cap(P[0],ang[0][1],ang[0][0],0)],disc:P}}
// đường kín trơn qua các điểm
function blob(Q,k=7){const O=[],n=Q.length;for(let i=0;i<n;i++){const a=Q[(i+n-1)%n],b=Q[i],c=Q[(i+1)%n],d=Q[(i+2)%n];for(let j=0;j<k;j++)O.push([cr(a[0],b[0],c[0],d[0],j/k),cr(a[1],b[1],c[1],d[1],j/k)])}return O}
// đa giác bo góc, bán kính riêng từng góc
function rpoly(Q,R){const O=[],n=Q.length;for(let i=0;i<n;i++){const a=Q[(i+n-1)%n],b=Q[i],c=Q[(i+1)%n],r=R[i]??R[0],la=hypot(a[0]-b[0],a[1]-b[1]),lc=hypot(c[0]-b[0],c[1]-b[1]),A=min(.48,r/la),C=min(.48,r/lc),p=[mix(b[0],a[0],A),mix(b[1],a[1],A)],q=[mix(b[0],c[0],C),mix(b[1],c[1],C)];for(let j=0;j<=6;j++){const t=j/6,u=1-t;O.push([u*u*p[0]+2*u*t*b[0]+t*t*q[0],u*u*p[1]+2*u*t*b[1]+t*t*q[1]])}}const Z=[];O.forEach((a,i)=>{const b=O[(i+1)%O.length],k=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/7)||1;for(let j=0;j<k;j++)Z.push([mix(a[0],b[0],j/k),mix(a[1],b[1],j/k)])});return Z}
const ell=(x,y,rx,ry,r=0,n=28)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,c=cos(a)*rx,s=sin(a)*ry;return[x+c*cos(r)-s*sin(r),y+c*sin(r)+s*cos(r)]});
const inside=(p,Q)=>{let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],b=Q[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const qc=(a,b,c,n=10)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]]});
// nét thon hai đầu
function brush(P,w0,w1,w2){const n=P.length;if(n<2)return[];const L=[],R=[];for(let i=0;i<n;i++){const a=P[max(0,i-1)],b=P[min(n-1,i+1)],d=hypot(b[0]-a[0],b[1]-a[1])||1,t=i/(n-1),w=(t<.5?mix(w0,w1,ease(t*2)):mix(w1,w2,ease(t*2-1)))/2*(P[i][2]??1),x=-(b[1]-a[1])/d*w,y=(b[0]-a[0])/d*w;L.push([P[i][0]+x,P[i][1]+y]);R.push([P[i][0]-x,P[i][1]-y])}return[...L,...R.reverse()]}

// gộp nhiều ống thành một đường viền liền, chỗ nối tự bo mềm; nen: ép phẳng xuống mặt đất
function skin(tubes,ground,Ks,h=7,lan=5){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const D of tubes)for(const[x,y,r]of D){x0=min(x0,x-r);y0=min(y0,y-r);x1=max(x1,x+r);y1=max(y1,y+r)}
  x0-=h*2.3;y0-=h*2.3;const w=Math.ceil((x1-x0)/h)+4,H=Math.ceil((y1-y0)/h)+4,F=new Float32Array(w*H).fill(60),Z=new Float32Array(w*H);
  tubes.forEach((D,n)=>{const K=Ks[n],m=max(K,h*2)+h;Z.fill(60);let bx0=w,bx1=0,by0=H,by1=0;   // trong một ống: lấy sát; giữa các ống: bo mềm
    for(let i=0;i+1<D.length;i++){const a=D[i],b=D[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1,X0=max(0,Math.floor((min(a[0]-a[2],b[0]-b[2])-m-x0)/h)),X1=min(w-1,Math.ceil((max(a[0]+a[2],b[0]+b[2])+m-x0)/h)),Y0=max(0,Math.floor((min(a[1]-a[2],b[1]-b[2])-m-y0)/h)),Y1=min(H-1,Math.ceil((max(a[1]+a[2],b[1]+b[2])+m-y0)/h));
      bx0=min(bx0,X0);bx1=max(bx1,X1);by0=min(by0,Y0);by1=max(by1,Y1);for(let j=Y0;j<=Y1;j++)for(let i=X0;i<=X1;i++){const x=x0+i*h-a[0],y=y0+j*h-a[1],t=clamp((x*dx+y*dy)/L,0,1),ex=x-dx*t,ey=y-dy*t,d=sqrt(ex*ex+ey*ey)-a[2]-(b[2]-a[2])*t,k=j*w+i;if(d<Z[k])Z[k]=d}}
    for(let j=by0;j<=by1;j++)for(let i=bx0;i<=bx1;i++){const k=j*w+i,o=F[k],d=Z[k],g=K-abs(o-d);F[k]=min(o,d)-(g>0?g*g/K*.25:0)}});
  if(ground)for(let j=0;j<H;j++){const y=y0+j*h;for(let i=0;i<w;i++){const k=j*w+i,g=max(16-abs(F[k]-y),0)/16;F[k]=max(F[k],y)+g*g*4}}
  const next=new Map(),pt=(i,j,e)=>{const k=j*w+i,a=F[k],b=e?F[k+w]:F[k+1],t=a/(a-b);return e?[x0+i*h,y0+(j+t)*h]:[x0+(i+t)*h,y0+j*h]},P=new Map(),key=(i,j,e)=>{const k=(j*w+i)*2+e;if(!P.has(k))P.set(k,pt(i,j,e));return k};
  for(let j=0;j<H-1;j++)for(let i=0;i<w-1;i++){const k=j*w+i,A=F[k]<0,B=F[k+1]<0,D=F[k+w+1]<0,G=F[k+w]<0,c=A|B<<1|D<<2|G<<3;if(!c||c==15)continue;const t=()=>key(i,j,0),r=()=>key(i+1,j,1),b=()=>key(i,j+1,0),l=()=>key(i,j,1),S=(u,v)=>next.set(u,v);
    if(c==1)S(l(),t());else if(c==2)S(t(),r());else if(c==3)S(l(),r());else if(c==4)S(r(),b());else if(c==5){S(l(),t());S(r(),b())}else if(c==6)S(t(),b());else if(c==7)S(l(),b());else if(c==8)S(b(),l());else if(c==9)S(b(),t());else if(c==10){S(t(),r());S(b(),l())}else if(c==11)S(b(),r());else if(c==12)S(r(),l());else if(c==13)S(r(),t());else S(t(),l())}
  const O=[];while(next.size){let k=next.keys().next().value,L=[];while(next.has(k)){L.push(P.get(k));const n=next.get(k);next.delete(k);k=n}if(L.length>5)O.push(L)}
  // làm mượt vài lượt rồi lấy bớt điểm cho đường cong đều
  return O.map(L=>{for(let k=0;k<lan;k++){const n=L.length;L=L.map((p,i)=>{const a=L[(i+n-1)%n],b=L[(i+1)%n];return[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]})}return L.length>24&&h<=8?L.filter((_,i)=>i%2==0):L})}

/* ---------- hai nhân vật ---------- */
const C={
 beo:{ten:'Mèo béo',den:'#000000',vang:'#f5d53b',hong:'#bf6f86',cao:480,
  dau:[[3,-107],[48,-100],[84,-86],[106,-52],[110,-13],[102,24],[83,66],[48,97],[8,110],[-42,105],[-82,82],[-104,42],[-111,-3],[-106,-50],[-88,-86],[-45,-102]],
  tai:{l:[[-14,-90],[-110,-104],[-97,-14]],r:[[30,-88],[131,-93],[101,-8]],bo:[20,13,20],trong:{l:[[-68,-92],[-102,-95],[-90,-64]],r:[[84,-83],[123,-86],[106,-54]]},goc:{l:[-84,-72],r:[86,-68]}}},
 gay:{ten:'Mèo gầy',den:'#1a1416',vang:'#fcd667',cao:480,
  dau:[[0,-71],[34,-72],[66,-68],[92,-46],[100,-10],[99,24],[84,49],[50,63],[8,69],[-34,66],[-74,51],[-95,25],[-98,-10],[-92,-46],[-66,-68],[-34,-72]],
  tai:{l:[[-90,2],[-99,-44],[-105,-78],[-92,-106],[-66,-131],[-50,-110],[-38,-84],[-32,-60],[-60,-30]],r:[[90,2],[99,-44],[105,-78],[92,-106],[66,-131],[50,-110],[38,-84],[32,-60],[60,-30]],goc:{l:[-70,-60],r:[70,-60]}}}};

/* ---------- bộ màu của mèo béo ----------
   than: lông · net: nét trong · vien: viền ngoài · mat: tròng mắt · nham: nét mắt nhắm · hong: tai trong, mũi
   dau: mảng trên đầu [màu, các điểm] · soc: vằn trên đầu [các điểm, bề dày] · tai2: màu hai tai
   lung: mảng trên thân [màu, chỗ dọc sống lưng 0..1, dài, rộng, bên hông nào khi ngồi] · van: vằn thân, đuôi · duoi: khúc đuôi [màu, từ]
   mat2: màu con mắt kia, nếu hai mắt hai màu · nguc: màu ngực và bụng · tat: màu bốn bàn chân. Có nguc hay tat thì phải có lung, để [] cũng được */
const W1='#ffffff',MAU={
 den:{ten:'Đen',than:'#000000',net:W1,vien:W1,mat:'#f5d53b',hong:'#bf6f86'},
 trang:{ten:'Trắng',than:'#fffefb',net:'#3b3a40',vien:'#3b3a40',mat:'#6fb4e4',nham:'#3b3a40',hong:'#eda0ae'},
 tamthe:{ten:'Tam thể',than:'#fffdf8',net:'#37302e',vien:'#37302e',mat:'#f2b632',nham:'#37302e',hong:'#e9949f',tai2:{l:'#ee9440',r:'#2b2728'},
  dau:[['#ee9440',[[-150,-140],[-30,-130],[-22,-92],[-34,-56],[-46,-22],[-74,-6],[-100,2],[-150,10]]],['#2b2728',[[28,-130],[150,-130],[150,6],[112,2],[84,-14],[62,-34],[46,-64],[34,-94]]]],
  lung:[['#ee9440',.20,.46,.62,-1],['#2b2728',.66,.60,.66,1]],duoi:[['#2b2728',.36],['#ee9440',.76]]},
 muop:{ten:'Mướp',than:'#b19878',net:'#2f2822',vien:W1,mat:'#d9e05a',nham:'#2f2822',hong:'#c9808a',sang:'#e6dac5',vanMau:'#4a3b2f',
  soc:[[[[0,-112],[2,-84],[1,-56]],15],[[[-30,-108],[-27,-84],[-30,-62]],13],[[[33,-108],[31,-84],[33,-62]],13],[[[-116,2],[-92,6],[-74,16]],11],[[[-112,32],[-90,32],[-72,38]],11],[[[116,2],[92,6],[76,16]],11],[[[108,34],[90,33],[74,39]],11]],
  van:{than:[.13,.27,.41,.55,.69,.83,.95],duoi:[.30,.44,.58,.72],ngon:.86}},
 xam:{ten:'Xám tro',than:'#868d97',net:'#f4f6f8',vien:W1,mat:'#f3b03c',hong:'#d99aa4'}};

/* dáng: than (4 nút), chân tt/tp/st/sp (3 nút, kèm độ rõ nét trắng), duoi (6 nút), dau, mat */
const D0={dau:{x:0,y:-200,r:0,sx:1,sy:1},mat:{mo:1,vui:0,nx:0,ny:0,mieng:0,luoi:0,gian:0,hoa:0,quay:0},tai:{l:0,r:0},xu:0,dy:0,dat:1,ria:0,duoiTruoc:0,huong:1,
 // vẽ đè lên trước mặt: tay đưa lên mặt, đuôi vòng ra trước. s dưới .35 thì chưa hiện
 tay:{n:[[40,-120,34],[44,-60,24],[38,-19,19]],s:0},vong:{n:[[150,-24,20],[128,-20,20],[96,-16,21],[70,-16,22]],s:0}};
const leg=(x0,y0,x1,y1,r0,r1,b=0,s=1)=>({n:[[x0,y0,r0],[mix(x0,x1,.55)+b,mix(y0,y1,.55),mix(r0,r1,.62)],[x1,y1-r1,r1]],s});
// bung: khối bụng mỡ (2 nút, lắc theo lò xo) · ngan: hai nếp ngấn mỡ · huong: 1 = dáng nhìn ngang, 0 = dáng nhìn thẳng
const KHONG=[0,1].map(()=>({n:[[0,-100],[0,-100],[0,-100]],s:0}));
const bungOf=T=>[1,2].map(i=>[T[i][0],T[i][1]+T[i][2]*.12,T[i][2]*.9]);
const mk=o=>({...D0,ngan:KHONG,bung:bungOf(o.than),...o,dau:{...D0.dau,q:0,...o.dau},mat:{...D0.mat,...o.mat},tai:{...D0.tai,...o.tai}});
const wave=(N,t,a,w=2,k=.9)=>N.map((p,i)=>[p[0]+sin(t*w-i*k)*a*i/5,p[1]+cos(t*w-i*k)*a*.6*i/5,p[2]]);
const blink=(t,T)=>{const u=t%T;return u<.16?abs(u/.08-1):1};

/* ---- BÉO ---- */
// bẹp xuống khi chạm đất: s độ bẹp, im độ nảy của đuôi
const BET=(s,im,t)=>mk({than:[[92,-46+s*30,74],[20,-52+s*36,98-s*8],[-70,-52+s*36,106-s*8],[-128,-42+s*26,84-s*4]],tt:{n:[[60,-30,30],[10-s*20,-18,20],[-14-s*34,-15,15]],s:.9},tp:{n:[[170,-30,30],[222+s*20,-18,20],[248+s*34,-15,15]],s:0},st:{n:[[-120,-40,40],[-180-s*20,-20,24],[-212-s*30,-15,15]],s:0},sp:{n:[[-110,-60,40],[-110,-60,40],[-110,-60,40]],s:0},duoi:wave([[-186,-30,20],[-226,-60,19],[-256,-100,21],[-262,-146,25],[-244,-180,28],[-238,-184,28]],t,22*abs(im)+6,9),dau:{x:112,y:-98+s*18,sx:1.06+s*.12,sy:.93-s*.13},mat:{mo:.9,nx:0,ny:.2,vui:0},tai:{l:-.2-s*.3,r:.2+s*.3}});
const B={
 // hình mẫu: chúi đầu, chổng mông, đuôi cuộn qua lưng
 vuon:t=>{const b=sin(t*TAU/3),e=sin(t*TAU/3-.8),w=sin(t*TAU/1.5-.4);return mk({than:[[-62,-118,62],[6+b*2,-206-b*3,101],[56+b*4,-316-b*6,132+b*2],[78+b*5,-330-e*7,128+e*2]],
  tt:{n:[[-168,-125,40],[-208-b*3,-76,21],[-226-b*5,-50,11]],s:0},tp:{n:[[12,-126,50],[-20-b*2,-52,27],[-40-b*6,-13,13]],s:1},st:{n:[[60,-300,40],[60,-270,36],[60,-240,30]],s:0},sp:{n:[[112+b*3,-304-b*3,104],[180+b*2,-240-b,51],[215,-181,13]],s:0},
  duoi:wave([[66,-436-b*6,22],[12,-463-b*8,18],[-50,-460-b*8,23],[-100,-432-b*8,29],[-124,-390-b*6,33],[-122,-378-b*6,33]],t,9,TAU/1.5),
  dau:{x:-98-b*3,y:-132+b*3,r:b*.02,sx:1+b*.012,sy:1-b*.012},mat:{nx:-1,ny:.1,mo:blink(t+.3,3)},tai:{l:e*.05,r:-e*.05+(t%3>2.2&&t%3<2.4?.18:0)}})},
 ngoi:t=>{const b=sin(t*TAU/3),l=sin(t*TAU/6);return mk({huong:0,bung:[[-46,-72-b*2,84+b*2],[46,-72-b*2,84+b*2]],ngan:[{n:[[-126,-116],[-104,-103],[-70,-110]],s:1},{n:[[126,-116],[104,-103],[70,-110]],s:1}],than:[[l*4,-226-b*3,62],[l*2,-168-b*2,98+b],[0,-108,128+b*3],[0,-92,132+b*3]],
  tt:leg(-36,-130,-38,0,36,19,-4),tp:leg(36,-130,38,0,36,19,4),st:leg(-92,-60,-104,0,46,20,0,.0),sp:leg(92,-60,104,0,46,20,0,.0),
  duoi:wave([[96,-34,22],[150,-24,19],[196,-30,22],[222,-62,27],[216,-100,31],[208,-112,31]],t,13,TAU/3),dau:{x:l*7,y:-262-b*4,r:l*.05},mat:{nx:l*.7,ny:0,mo:blink(t,3)},tai:{l:t%3>1.6&&t%3<1.8?-.2:0,r:0}})},
 di:t=>{const T=1.2,w=t*TAU/T,L=(o,x,y,r0)=>{const u=((t/T+o)%1+1)%1,D=.62,fx=u<D?mix(44,-44,u/D):mix(-44,44,ease((u-D)/(1-D))),fz=u<D?0:sin(PI*(u-D)/(1-D))*30;return leg(x,y,x+fx,-fz,r0,18,0)};
  return mk({bung:[[34,-116+sin(2*w-1.2)*10,81+sin(2*w-1.2)*2],[-46,-112+sin(2*w-1.8)*12,87+sin(2*w-1.8)*3]],ngan:[{n:[[-66,-150],[-34,-112],[-52,-66]],s:.9},{n:[[62,-140],[80,-110],[70,-76]],s:.7}],than:[[112,-166+sin(2*w)*4,80],[40,-160+sin(2*w-.6)*5,105],[-50,-162+sin(2*w-1.2)*6,113],[-108,-168+sin(2*w-1.8)*6,101]],
  tt:{...L(.5,92,-90,42),s:0},tp:L(0,104,-88,44),st:{...L(.75,-128,-90,50),s:0},sp:L(.25,-112,-88,52),
  duoi:wave([[-186,-206,24],[-222,-246,20],[-236,-292,22],[-226,-340,26],[-198,-366,30],[-190,-368,30]],t,14,TAU/T,.8),dau:{x:176+sin(w)*3,y:-218+sin(2*w-.9)*6,r:sin(w)*.05,sx:.95,sy:.95},mat:{nx:.75,ny:.1,mo:blink(t,2.4)}})},
 dung:t=>{const b=sin(t*TAU/3),l=sin(t*TAU/6),p=B.di(0);return{...p,bung:[[34,-116-b*2,82+b],[-46,-112-b*2,88+b]],than:[[112+l*3,-164-b*2,80],[40+l*2,-158-b*3,105+b*2],[-50,-160-b*3,113+b*2],[-108,-166-b*2,101]],tt:leg(80,-90,74,0,42,18,0,0),tp:leg(110,-88,116,0,44,18,0),st:leg(-128,-90,-136,0,50,18,0,0),sp:leg(-100,-88,-94,0,52,18,0),duoi:wave([[-186,-206,24],[-222,-246,20],[-236,-292,22],[-226,-340,26],[-198,-366,30],[-190,-368,30]],t,16,TAU/3),dau:{x:176+l*4,y:-218-b*3,r:l*.04,sx:.95,sy:.95},mat:{...p.mat,nx:.45,mo:blink(t+.7,3)}}},
 // nằm như ổ bánh mì: lưng gù tròn, đầu kê cao, không bẹp
 bep:t=>{const b=sin(t*TAU/3.6);return mk({bung:[[30,-68-b*2,88+b*2],[-70,-72-b*2,96+b*3]],ngan:[{n:[[-150,-92],[-122,-62],[-128,-24]],s:.9},{n:[[-20,-20],[-46,-34],[-84,-22]],s:.8}],than:[[86,-74-b*2,84],[16,-98-b*4,112+b*3],[-66,-104-b*4,122+b*3],[-122,-80-b*2,102+b*2]],
  tt:{n:[[60,-30,30],[24,-18,20],[2,-15,15]],s:.9},tp:{n:[[170,-30,30],[212,-18,20],[234,-15,15]],s:0},st:{n:[[-120,-40,40],[-150,-20,24],[-168,-15,15]],s:.0},sp:{n:[[-110,-60,40],[-110,-60,40],[-110,-60,40]],s:0},
  duoi:wave([[-186,-26,20],[-236,-22,19],[-284,-24,22],[-322,-36,26],[-340,-62,28],[-338,-70,28]],t,10,TAU/3.6),dau:{x:112,y:-130+b*2,sx:1,sy:.97-b*.008},mat:{mo:.55*blink(t,3.6),nx:0,ny:.35},tai:{l:-.12,r:.12}})},
 ngu:t=>{const b=sin(t*TAU/3.6);const p=B.bep(0);return mk({...p,bung:[[30,-56-b*3,80+b*3],[-70,-58-b*3,90+b*4]],than:[[90,-62-b*3,78],[18,-80-b*9,104+b*6],[-70,-82-b*10,113+b*7],[-126,-62-b*4,92+b*4]],duoi:wave(p.duoi,t,4,TAU/3.6),dau:{x:116,y:-110+b*2.5,sx:1.06,sy:.92-b*.015,r:.03},mat:{mo:0,vui:-1,ny:.45},tai:{l:-.2,r:.2}})},
 ngua:t=>{const w=t*TAU/1.8,b=sin(w),c=sin(w*2);return mk({than:[[78+b*6,-74,78],[0,-88-c*2,110],[-72-b*6,-90+c*2,114],[-126-b*12,-72,84]],
  tt:{n:[[28,-150,34],[14+b*9,-206,24],[34+b*18,-238-c*8,20]],s:.0},tp:{n:[[84,-130,32],[104+b*9,-190,23],[128-b*16,-222+c*8,20]],s:.0},st:{n:[[-66,-150,46],[-74+b*10,-222,29],[-50+b*20,-262-c*7,21]],s:.0},sp:{n:[[-134,-110,46],[-176+b*8,-184,29],[-166-b*16,-232+c*7,21]],s:.0},
  duoi:wave([[-190,-30,22],[-236,-20,19],[-280,-24,22],[-312,-44,26],[-322,-74,29],[-316,-82,29]],t,20,TAU/1.8),dau:{x:176+b*5,y:-100,r:2.75+b*.12,sx:.95,sy:.95},mat:{mo:0,vui:-1,nx:-b*.4,ny:0},tai:{l:b*.12,r:b*.12}})},
 ngap:t=>{const u=t%3,o=tri(u,.5,1)*(1-tri(u,1.9,2.4)),p=B.ngoi(t);return mk({...p,dau:{x:p.dau.x,y:-262-o*12,r:-o*.12,sx:1-o*.03,sy:1+o*.05},mat:{...p.mat,mo:1-o,vui:-1,mieng:o,ny:-o*.5},tai:{l:-o*.3,r:o*.3},than:p.than.map((q,i)=>[q[0],q[1]-o*(i?3:9),q[2]+o*3])})},
 xoa:(t,u)=>{const w=t*TAU/2,a=u?u[0]:sin(w),j=sin(t*TAU*8);return mk({...B.ngoi(0),bung:[[-46+a*3,-72,86+j],[46+a*3,-72,86+j]],than:[[a*12,-222,62],[a*7,-164,100+j*.7],[a*2,-106,130+j*1.3],[0,-90,135+j]],duoi:wave(B.ngoi(0).duoi,t,22,TAU/1),dau:{x:a*24+j*.6,y:-254+abs(a)*4,r:a*.17,sx:1.03,sy:.97},mat:{mo:0,vui:1,nx:a*.5,ny:-.1},tai:{l:-.22,r:.22}})},
 xach:(t,u)=>{const w=t*TAU/2.2,a=u?u[0]:sin(w),b=u?u[1]:sin(w-.7),c=u?u[2]:sin(w-1.3);return mk({huong:0,bung:[[c*30-24,-176,104],[c*34+24,-166,108]],ngan:[{n:[[-104+c*30,-128],[-70+c*32,-104],[-36+c*34,-104]],s:.9},{n:[[104+c*30,-128],[70+c*32,-104],[36+c*34,-104]],s:.9}],dat:0,than:[[a*4,-368,64],[b*16,-290,86],[c*30,-196,116],[c*36,-160,124]],
  tt:{n:[[-58+b*12,-330,34],[-92+b*18,-286,25],[-96+c*22,-252,18]],s:.2},tp:{n:[[58+b*12,-330,34],[92+b*18,-286,25],[96+c*22,-252,18]],s:.2},st:{n:[[-62+c*36,-110,50],[-74+c*44,-50,31],[-70+c*52,-20,19]],s:.0},sp:{n:[[62+c*36,-110,50],[74+c*44,-50,31],[70+c*52,-20,19]],s:.0},
  duoi:[[c*40,-60,22],[8+c*50,-14,18],[34+c*62,18,20],[72+c*70,28,24],[104+c*76,6,28],[108+c*76,0,28]],dau:{x:0,y:-440,r:a*.05,sx:.98,sy:1.03},mat:{mo:1,nx:-a*.6,ny:.35},tai:{l:-.25,r:.25}})},
 roi:t=>{const u=t%2.4,f=clamp(u/.55,0,1),h=(1-f*f)*330,im=u<.55?0:exp(-(u-.55)*4.2)*cos((u-.55)*13),q=u<.55?0:1,s=q*im,sit=tri(u,1.35,1.9),
  A=mk({dat:0,dy:-h,than:[[96,-170,72],[36,-206,96],[-46,-206,100],[-104,-172,88]],tt:leg(70,-120,46,0,38,17,-10,0),tp:leg(120,-120,150,0,38,17,10,.6),st:leg(-130,-120,-160,0,46,17,-10,0),sp:leg(-80,-120,-66,0,46,17,8,.6),duoi:[[-170,-226,22],[-198,-280,18],[-202,-332,20],[-190,-380,24],[-166,-410,28],[-160,-414,28]],dau:{x:158,y:-196,r:.12,sx:.95,sy:.95},mat:{mo:1.15,nx:.4,ny:.6},tai:{l:-.35,r:.35}});
  if(!q)return A;const F=BET(s,im,t);return blend(F,A,q?1-tri(u,.55,.64):0)}};

// rình: ngực hạ sát đất, mông chổng lên lắc qua lắc lại (w từ -1 đến 1), k: chổng bao nhiêu
const RINH=(k,w,t)=>{const c=mk({bung:[[26,-84,78],[-50+w*6,-116,92]],ngan:[{n:[[-66+w*8,-180],[-30+w*6,-138],[-54+w*4,-84]],s:1},{n:[[40,-66],[64,-52],[92,-58]],s:.8}],than:[[110,-88,74],[46,-108,92],[-44+w*8,-160,110],[-104+w*17,-194,103]],
  tt:leg(92,-60,132,0,40,18,0,.0),tp:leg(118,-58,166,0,42,18,0,1),st:leg(-126+w*12,-110,-132,0,52,19,0,0),sp:leg(-94+w*12,-108,-92,0,54,19,0,.6),
  duoi:wave([[-170+w*18,-262,24],[-192+w*8,-312,20],[-196-w*8,-360,22],[-180-w*20,-404,26],[-150-w*28,-428,30],[-142-w*28,-430,30]],t,8,TAU/.9),dau:{x:168,y:-116,sx:.97,sy:.95,r:.04},mat:{nx:.8,ny:.1,mo:1.12},tai:{l:-.1,r:.1}});return k<1?blend(B.dung(t),c,k):c};
// nhảy có chủ ý: q=-1 vừa bật (người kéo dài, chân sau duỗi), q=1 sắp đáp (chân trước với xuống)
const VOT=(q,t)=>{const u=(q+1)/2,e=ease(u),f=sin(t*16)*3;return mk({dat:0,bung:[[34,-128+e*6,80],[-48,-118-e*4,90]],ngan:[{n:[[-70,-150],[-36,-108],[-56,-62]],s:.9},{n:[[60,-140],[80,-108],[66,-72]],s:.7}],than:[[mix(138,112,e),mix(-196,-158,e),72],[mix(56,44,e),mix(-180,-172,e),95],[mix(-48,-44,e),mix(-168,-190,e),107],[mix(-124,-98,e),mix(-158,-192,e),95]],
  tt:{n:[[mix(118,92,e),mix(-160,-128,e),40],[mix(172,120,e),mix(-172,-76,e)+f,23],[mix(214,138,e),mix(-188,-34,e)+f,17]],s:0},tp:{n:[[mix(128,112,e),mix(-150,-122,e),42],[mix(188,156,e),mix(-148,-74,e)-f,24],[mix(234,188,e),mix(-152,-30,e)-f,18]],s:.8},
  st:{n:[[mix(-134,-108,e),mix(-128,-140,e),50],[mix(-190,-136,e),mix(-92,-88,e)-f,28],[mix(-232,-126,e),mix(-66,-50,e)-f,19]],s:0},sp:{n:[[mix(-116,-84,e),mix(-120,-132,e),52],[mix(-164,-94,e),mix(-74,-80,e)+f,29],[mix(-200,-78,e),mix(-42,-44,e)+f,20]],s:.7},
  duoi:wave([[-184,mix(-180,-226,e),22],[-232,mix(-186,-270,e),19],[-276,mix(-196,-316,e),21],[-314,mix(-214,-356,e),25],[-338,mix(-240,-384,e),29],[-340,mix(-248,-390,e),29]].map((n,i)=>[mix(n[0],[-168,-196,-206,-196,-172,-164][i],e),n[1],n[2]]),t,10,TAU/.5),dau:{x:mix(186,172,e),y:mix(-262,-196,e),r:mix(-.12,.14,e),sx:.95,sy:.95},mat:{nx:.8,ny:mix(-.5,.6,e),mo:1.1},tai:{l:-.35,r:-.1}})};
// bị ném văng: bốn chân quơ loạn, mắt tròn, miệng há
const NEM=t=>{const f=(o,a=26)=>sin(t*19+o)*a,g=(o,a=22)=>cos(t*19+o)*a;return mk({dat:0,bung:[[22,-172,92],[-30,-172,96]],than:[[74,-190,72],[28,-198,96],[-32,-198,100],[-84,-186,88]],
  tt:{n:[[44,-130,38],[60+f(0,12),-84,24],[70+f(0),-44+g(0),18]],s:0},tp:{n:[[100,-156,40],[154,-128+g(2,10),24],[192+f(2),-104+g(2),18]],s:.6},st:{n:[[-66,-130,46],[-80+f(4,12),-80,27],[-88+f(4),-40+g(4),19]],s:0},sp:{n:[[-112,-150,48],[-166,-120+g(1,10),28],[-200+f(1),-92+g(1),19]],s:.6},
  duoi:wave([[-156,-226,22],[-200,-258,19],[-244,-276,21],[-286,-282,25],[-318,-274,29],[-324,-270,29]],t,34,TAU/.35),dau:{x:128,y:-256,r:f(3,.10),sx:.96,sy:.96},mat:{nx:.4,ny:-.2,mo:1.18,mieng:.55},tai:{l:-.5,r:.5}})};
// ngã choáng váng: ngồi phịch xuống, người vẫn tròn vo, hai chân sau duỗi ra trước, đầu lảo đảo, mắt xoáy @@, sao bay vòng trên đầu; n: độ nảy lúc mới chạm đất
const XOAI=(n,t)=>{const w=t*TAU/1.5,l=sin(w),h=cos(w),d=sin(t*TAU/.5)*3;return mk({huong:0,bung:[[-48+l*5,-66+n*14,88+n*10],[48+l*5,-66+n*14,88+n*10]],ngan:[{n:[[-126,-106+n*16],[-104,-93+n*16],[-70,-100+n*16]],s:1},{n:[[126,-106+n*16],[104,-93+n*16],[70,-100+n*16]],s:1}],than:[[l*13,-206+n*34,64],[l*8,-152+n*26,102+n*8],[l*3,-100+n*12,134+n*10],[0,-86+n*6,138+n*14]],
  tt:{n:[[-66+l*6,-140+n*18,34],[-118+l*4,-122+n*10,25],[-150-n*16,-112-n*22+d*2,20]],s:.8},tp:{n:[[66+l*6,-140+n*18,34],[118+l*4,-122+n*10,25],[150+n*16,-112-n*22-d*2,20]],s:.8},st:{n:[[-62,-44,44],[-92-n*8,-30,33],[-116-n*14,-31,28]],s:0},sp:{n:[[62,-44,44],[92+n*8,-30,33],[116+n*14,-31,28]],s:0},
  duoi:wave([[104,-34,22],[160,-24,19],[206,-26,22],[238,-52,27],[238,-90,31],[232,-102,31]],t,16,TAU/.9),dau:{x:l*22,y:-240+n*36+h*5,r:l*.15,sx:1.02+n*.05,sy:.98-n*.07},mat:{mo:1,hoa:1,quay:t*7,nx:l*.18,ny:.05,mieng:.34},tai:{l:-.34+l*.12,r:.34+l*.12}})};
/* mấy dáng thường ngày của mèo thật, mỗi việc một dáng riêng để không việc nào trông giống việc nào */
// nhồi bột: ngồi chồm về trước, hai tay thay nhau nhấc lên ấn xuống; w từ -1 đến 1 là tay nào đang nhấc
const CO=(p,k)=>({...p,[k]:{n:p[k].n.map((q,i)=>[q[0]*.9,-130+i*22,q[2]]),s:0}});   // giấu một tay vào người
const NHOI=(w,t)=>{const p=B.ngoi(t),L=max(0,w),R=max(0,-w);return{...p,than:[[w*8,-196,66],[w*6,-146,104],[w*2,-104,130],[0,-92,134]],tt:leg(-42,-112,-50,-L*46,37,21,-6),tp:leg(42,-112,50,-R*46,37,21,6),dau:{...p.dau,x:w*13,y:-226+abs(w)*3,r:w*.09},mat:{...p.mat,mo:0,vui:1,nx:w*.2,ny:.5},tai:{l:-.08,r:.08}}};
// liếm tay: tay đưa lên sát miệng, đầu cúi xuống liếm; w từ -1 đến 1 là nhịp lưỡi
const LIEM_TAY=(w,t)=>{const p=B.ngoi(t);return{...CO(p,'tp'),tay:{n:[[58,-104,35],[74,-150,28],[30,-190+w*3,23]],s:1},dau:{...p.dau,x:p.dau.x+7,y:p.dau.y+16+w*5,r:.13+w*.03},mat:{...p.mat,mo:0,vui:1,ny:.25,nx:.12,luoi:max(0,w)}}};
// rửa mặt: tay vòng qua sau tai rồi vuốt xuống má. u từ 0 đến 1 là một vòng
const RUA=(u,t)=>{const p=B.ngoi(t),k=sin(u*PI),x=mix(34,86,k),y=mix(-196,-330,k);return{...CO(p,'tp'),tay:{n:[[60,-104,35],[108+k*14,-168-k*42,29],[x,y,24]],s:1},dau:{...p.dau,x:p.dau.x+8,y:p.dau.y+14-k*8,r:.06+.18*k},mat:{...p.mat,mo:0,vui:1,ny:.15},tai:{l:0,r:.75*k}}};
// cuộn tròn ngủ: lưng khum, đầu gối lên đuôi, đuôi vòng ra che cằm
const CUON=t=>{const b=sin(t*TAU/4),p=B.ngu(0);return{...p,bung:[[24,-70-b*2,88+b*3],[-44,-70-b*2,92+b*3]],ngan:[{n:[[-112,-110],[-90,-66],[-104,-28]],s:.8},{n:[[0,0],[0,0],[0,0]],s:0}],than:[[58,-82-b*2,88],[6,-102-b*6,108+b*4],[-52,-100-b*6,110+b*4],[-88,-76-b*3,96+b*2]],
  tt:{n:[[40,-60,30],[30,-40,24],[20,-24,18]],s:0},tp:{n:[[50,-60,30],[40,-40,24],[30,-24,18]],s:0},duoi:[[-60,-60,4],[-58,-60,4],[-56,-60,4],[-54,-60,4],[-52,-60,4],[-50,-60,4]],vong:{n:[[-128,-36,24],[-66,-20,22],[6,-19,23],[72,-24,26],[122,-40,29],[134,-52,28]],s:1},
  dau:{x:66,y:-106+b*2.5,sx:1.03,sy:.93-b*.012,r:.14},mat:{...p.mat,mo:0,vui:-1,nx:.15,ny:.35},tai:{l:-.12,r:.22}}};
// kêu: ngẩng đầu, miệng mở nhỏ, mắt vẫn nhìn; o: há tới đâu
const KEU=(o,t)=>{const p=B.ngoi(t);return{...p,dau:{...p.dau,y:p.dau.y-10*o,r:p.dau.r-.05*o},mat:{...p.mat,mo:1-.25*o,ny:-.3*o,mieng:.55*o},tai:{l:-.10*o,r:.10*o}}};
// ngồi gọn, đuôi quấn quanh hai chân trước
const GON=t=>{const p=B.ngoi(t),w=max(0,sin(t*TAU/3.4));return{...p,duoi:[[96,-34,22],[90,-30,20],[84,-28,20],[78,-28,20],[72,-28,20],[70,-28,20]],vong:{n:[[112,-34,24],[126,-22,21],[72,-15,21],[6,-15,23],[-46,-17-w*5,26],[-60,-20-w*16,26]],s:1}}};
C.beo.them={RINH,VOT,NEM,XOAI,NHOI,LIEM_TAY,RUA,CUON,KEU,GON};

/* ---- GẦY ---- */
const gait=(t,T,off,x,y,A,H,r0,r1,b=0,s=1,D=.6)=>{const u=((t/T+off)%1+1)%1,fx=u<D?mix(A,-A,u/D):mix(-A,A,ease((u-D)/(1-D))),q=u<D?0:sin(PI*(u-D)/(1-D));return leg(x,y,x+fx,-q*H,r0,r1,b-q*b*2,s)};
// nhún (cr) và khuỵu khi đáp (land)
const NHUN=(cr,land,w,t)=>mk({than:[[86,-190+cr*70+land*62,17],[62,-146+cr*76+land*74,30],[-4+w*3,-132+cr*48+land*50,25],[-66+w*5,-142+cr*52+land*30,32]],tt:leg(58,-116+cr*66+land*60,64,0,18,10,-3,0),tp:leg(68,-116+cr*66+land*60,80,0,19,10,-3),st:leg(-78,-118+cr*50+land*28,-72,0,24,10,8,0),sp:leg(-68,-118+cr*50+land*28,-58,0,25,10,8),duoi:wave([[-90,-150+cr*40,11],[-130,-160+cr*60,11],[-170,-190+cr*90,13],[-184,-236+cr*110,16],[-164,-270+cr*120,19],[-152,-274+cr*120,18]],t,14,TAU/.6),dau:{x:106,y:-248+cr*92+land*66,r:-cr*.12+land*.12,sx:.92+land*.04,sy:.92-land*.05},mat:{nx:.7,ny:-cr*.8+land*.4,mo:1},tai:{l:0,r:0}});
// đang bay: q=-1 vừa bật lên, q=1 sắp chạm
const BAY=(q,up)=>{const a=q*.55;return mk({dat:0,dy:-up,than:[[92,-190+q*58,17],[62,-156+q*44,28],[-6,-138-max(0,q)*24,23],[-74,-124-q*30,30]],tt:{n:[[60,-146+q*46,18],[118,-150+q*56,13],[176,-168+q*96,9.5]],s:0},tp:{n:[[72,-140+q*46,18],[128,-128+q*58,13],[190,-138+q*92,9.5]],s:.8},st:{n:[[-86,-112-q*22,24],[-118,-74-q*20,15],[-146+max(0,q)*70,-44+max(0,q)*8,9.5]],s:0},sp:{n:[[-76,-106-q*22,24],[-100,-62-q*20,15],[-120+max(0,q)*60,-28+max(0,q)*4,9.5]],s:.8},duoi:[[-98,-134-q*34,11],[-140,-134-q*70,11],[-184,-142-q*104,13],[-222,-162-q*124,16],[-244,-190-q*128,18],[-246,-198-q*128,17]],dau:{x:122,y:-236+q*52,r:a*.5,sx:.92,sy:.92},mat:{nx:.8,ny:q*.6,mo:1.08},tai:{l:-.25,r:-.2},ria:-q*2})};
const DAP=l=>{const s=G.di(0);return mk({...s,than:s.than.map((p,i)=>[p[0],p[1]+l*(i<2?74:44),p[2]]),tt:leg(58,-116+l*62,62,0,18,10,-3,0),tp:leg(68,-116+l*62,82,0,19,10,-3),st:leg(-78,-118+l*40,-76,0,24,10,7,0),sp:leg(-68,-118+l*40,-58,0,25,10,7),dau:{x:106,y:-246+l*78,r:l*.12,sx:.92+l*.05,sy:.92-l*.06},mat:{nx:.5,ny:l*.5},ria:l*4})};
const G={
 // hình mẫu: ngồi thẳng, cổ mảnh, mắt to lơ đãng
 ngoi:t=>{const b=sin(t*TAU/3),l=sin(t*TAU/6-.4);return mk({than:[[4+l*5,-198-b*1.5,18.5],[2+l*3,-146-b,29+b],[0,-88,56+b*1.5],[0,-50,77+b]],tt:leg(-14,-118,-15,0,20,12.5,0),tp:leg(20,-118,22,0,20,12.5,0),st:leg(-48,-40,-52,0,34,12,0,0),sp:leg(50,-40,54,0,34,12,0,0),
  duoi:wave([[-66,-30,10],[-108,-22,12],[-154,-34,16],[-180,-70,18.5],[-166,-102,20],[-154,-110,19]],t,12,TAU/3),dau:{x:-4+l*8,y:-262-b*2,r:-.07+l*.05},mat:{mo:blink(t+.4,3),nx:l,ny:0},tai:{l:t%3>.9&&t%3<1.1?-.16:0,r:t%3>2&&t%3<2.15?.16:0},ria:b})},
 di:t=>{const T=.96,w=t*TAU/T,s=(p,a=4)=>sin(2*w-p)*a;return mk({than:[[86,-190+s(0),17],[62,-146+s(.4),30],[-4,-132+s(1),25],[-66,-142+s(1.6),32]],
  tt:gait(t,T,.5,58,-120,44,24,18,10,-3,0),tp:gait(t,T,0,68,-120,44,24,19,10,-3),st:gait(t,T,.75,-78,-122,44,24,24,10,7,0),sp:gait(t,T,.25,-68,-122,44,24,25,10,7),
  duoi:wave([[-90,-158,11],[-126,-190,11],[-142,-238,13],[-134,-288,16],[-106,-316,19],[-94,-316,18]],t,17,TAU/T,.8),dau:{x:104+sin(w)*2,y:-248+s(.3,5),r:sin(w)*.04,sx:.92,sy:.92},mat:{nx:.8,ny:0,mo:blink(t,1.92)},ria:s(.5,1)})},
 dung:t=>{const b=sin(t*TAU/3),l=sin(t*TAU/6),p=G.di(0);return{...p,than:[[86+l*3,-190-b*1.5,17],[62,-146-b*1.5,30+b],[-4,-132-b,25+b],[-66,-142,32]],tt:leg(58,-120,54,0,18,10,-2,0),tp:leg(68,-120,76,0,19,10,-2),st:leg(-78,-122,-84,0,24,10,7,0),sp:leg(-68,-122,-62,0,25,10,7),duoi:wave([[-90,-158,11],[-126,-190,11],[-142,-238,13],[-134,-288,16],[-106,-316,19],[-94,-316,18]],t,18,TAU/3),dau:{x:104+l*5,y:-248-b*2.5,r:l*.05,sx:.92,sy:.92},mat:{...p.mat,nx:.4,mo:blink(t+.7,3)},ria:b}},
 chay:t=>{const T=.44,w=t*TAU/T,k=cos(w),y=-max(0,cos(w-2.9))*22;return mk({dat:0,dy:y,than:[[104-k*14,-172+sin(w)*5,17],[72-k*16,-132+k*5,29],[-4,-122-k*20,24],[-72+k*22,-126+k*8,31]],
  tt:gait(t,T,.45,66-k*16,-112,58,40,18,9.5,-6,0,.36),tp:gait(t,T,.54,76-k*16,-112,60,40,19,9.5,-6,1,.36),st:gait(t,T,.93,-82+k*20,-108,58,34,24,9.5,8,0,.36),sp:gait(t,T,0,-72+k*20,-108,60,34,25,9.5,8,1,.36),
  duoi:wave([[-98+k*20,-138,11],[-142+k*14,-158-k*10,11],[-190+k*8,-170-k*4,13],[-236,-166+k*10,15],[-270,-160+k*16,18],[-278,-158+k*17,17]],t,14,TAU/T,.9),dau:{x:140-k*12,y:-218+sin(w-.5)*6,r:.10+sin(w)*.04,sx:.92,sy:.92},mat:{nx:.9,ny:-.1},tai:{l:-.35,r:-.25},ria:-2})},
 nhay:t=>{const u=t%1.8,v=clamp((u-.55)/.62,0,1),up=4*v*(1-v)*230,cr=tri(u,0,.3)*(1-tri(u,.5,.58)),air=v>0&&v<1,q=(v-.5)*2,land=u>1.17?exp(-(u-1.17)*7):0,w=sin(t*30)*cr;
  const S=NHUN(cr,land,w,t);
  if(!air)return S;const A=BAY(q,up);return blend(A,S,1-min(tri(v,0,.12),1-tri(v,.9,1)))},
 vuon:t=>{const b=sin(t*TAU/2.6),e=sin(t*TAU/2.6-.7);return mk({than:[[74,-92+b*3,17],[50,-62+b*3,28],[-10,-104-b*4,25],[-64+b*2,-166-b*5,34]],tt:{n:[[44,-46,18],[96+b*4,-18,12],[138+b*8,-10,10]],s:0},tp:{n:[[56,-42,18],[112+b*4,-16,12],[158+b*8,-10,10]],s:.9},st:leg(-76,-146,-82,0,25,10,9,0),sp:leg(-64,-146,-64,0,26,10,9),
  duoi:wave([[-84,-190-b*5,11],[-112,-234-b*6,11],[-118,-284-b*7,13],[-94,-322-b*7,16],[-58,-330-b*5,19],[-48,-324-b*5,18]],t,12,TAU/1.3),dau:{x:102+b*3,y:-116+b*5,r:-.12-e*.03,sx:.92,sy:.92},mat:{mo:0,vui:1,nx:.6,ny:0},tai:{l:-.3,r:-.2},ria:b*2})},
 nam:t=>{const b=sin(t*TAU/3.4),l=sin(t*TAU/6.8);return mk({than:[[74,-112-b*2,18],[52,-58-b*2,42],[-14,-46-b*2,48+b*2],[-72,-44-b,48+b*2]],tt:{n:[[60,-30,20],[104,-14,12],[132,-10,10]],s:.6},tp:{n:[[46,-24,18],[84,-11,11],[112,-9.5,9.5]],s:.9},st:{n:[[-80,-40,32],[-60,-16,15],[-34,-10,10]],s:.9},sp:{n:[[-80,-40,30],[-80,-40,30],[-80,-40,30]],s:0},
  duoi:wave([[-108,-22,12],[-150,-14,12],[-192,-18,14],[-222,-40,17],[-220,-70,19],[-212,-78,18]],t,13,TAU/3.4),dau:{x:86+l*5,y:-166-b*3,r:l*.05,sx:.94,sy:.94},mat:{mo:.62*blink(t,3.4),nx:l,ny:.1},ria:b})},
 ngu:t=>{const b=sin(t*TAU/3.4);return mk({than:[[52,-44-b,34],[10,-62-b*4,52+b*4],[-44,-58-b*4,56+b*4],[-78,-38-b,42+b*2]],tt:{n:[[30,-20,14],[24,-12,11],[20,-10,10]],s:0},tp:{n:[[30,-20,14],[20,-12,11],[10,-10,10]],s:0},st:{n:[[-70,-36,32],[-50,-16,15],[-30,-10,10]],s:0},sp:{n:[[-80,-40,30],[-80,-40,30],[-80,-40,30]],s:0},
  duoi:[[-112,-26,13],[-104,-10,12],[-66,-12,13],[-26,-15,15],[8,-18,17+b*.4],[20,-19,17]],dau:{x:68,y:-66+b*2,r:.16,sx:.95,sy:.90},mat:{mo:0,vui:-1,nx:-.1,ny:.2},tai:{l:-.12,r:.2+(t%3.4>2.5&&t%3.4<2.65?.2:0)},ria:-1,duoiTruoc:1})},
 xu:t=>{const j=sin(t*TAU*11)*1.6,b=sin(t*TAU/1.6);return mk({xu:8,than:[[84,-166+j,18],[56,-168,31],[-8+j,-214-b*4,38],[-62,-160,34]],tt:leg(48,-150,56,0,20,10,-3,0),tp:leg(60,-150,78,0,20,10,3),st:leg(-74,-144,-84,0,26,10,2,0),sp:leg(-60,-144,-60,0,26,10,4),
  duoi:[[-84,-186,20],[-108+b*3,-236,30],[-114+b*6,-290,35],[-104+b*9,-342,32],[-86+b*12,-378,20],[-82+b*12,-386,12]],dau:{x:106+j,y:-186+b*2,r:.10,sx:.92,sy:.92},mat:{mo:1.12,nx:.5,ny:.1,mieng:.8,gian:1},tai:{l:-.75,r:.75},ria:4})},
 xach:(t,u)=>{const w=t*TAU/1.8,a=u?u[0]:sin(w),b=u?u[1]:sin(w-.7),c=u?u[2]:sin(w-1.4);return mk({dat:0,than:[[a*3,-292,18],[b*14,-236,29],[b*24,-160,29],[c*38,-92,40]],tt:{n:[[-18+b*14,-222,18],[-40+b*20,-176,12],[-36+c*26,-142,10]],s:.7},tp:{n:[[18+b*14,-222,18],[40+b*20,-176,12],[36+c*26,-142,10]],s:.7},st:{n:[[-20+c*40,-84,25],[-30+c*48,-34,14],[-26+c*56,4,10]],s:0},sp:{n:[[20+c*40,-84,25],[30+c*48,-34,14],[26+c*56,4,10]],s:0},
  duoi:[[c*42,-54,11],[4+c*54,-12,11],[10+c*68,34,13],[30+c*80,66,16],[62+c*86,72,18],[70+c*87,68,17]],dau:{x:0,y:-354,r:a*.05},mat:{mo:1.05,nx:-a*.8,ny:.4},tai:{l:-.3,r:.3},ria:-2})},
 roi:t=>{const u=t%1.9,f=clamp(u/.6,0,1),h=(1-f*f)*360,q=u>=.6,l=q?exp(-(u-.6)*6):0,k=q?1-tri(u,.6,.72):1,e=ease(f*2.2),A=mk({dat:0,dy:-h,than:[[86,-172,17],[60,-166,28],[-6,-190-e*24,25],[-68,-162,31]],tt:leg(52,-150,56,0,18,10,0,0),tp:leg(66,-150,90,0,18,10,0,.8),st:leg(-78,-146,-96,0,24,10,0,0),sp:leg(-64,-146,-62,0,24,10,0,.8),duoi:[[-88,-186,11],[-104,-236,11],[-106,-288,13],[-96,-336,16],[-80,-370,18],[-76,-378,17]],dau:{x:106,y:-206,r:.10,sx:.92,sy:.92},mat:{mo:1.1,nx:.6,ny:.6},tai:{l:-.4,r:.3},ria:5});
  if(!q)return A;const F=DAP(l);return blend(F,A,k)}};
Object.assign(B,{rinh:t=>RINH(1,sin(t*TAU/.42),t),vot:t=>VOT(sin(t*TAU/1.6-1.57),t),nem:t=>NEM(t),xoai:t=>XOAI(max(0,1-(t%3)*5),t)});
C.beo.dt=B;C.gay.dt=G;
const CHU_KY={beo:{vuon:3,ngoi:6,dung:6,di:1.2,bep:3.6,ngu:3.6,ngua:1.8,ngap:3,xoa:2,xach:2.2,roi:2.4,rinh:1.26,vot:1.6,nem:1.32,xoai:3},gay:{ngoi:6,dung:6,di:.96,chay:.44,nhay:1.8,vuon:2.6,nam:6.8,ngu:3.4,xu:1.6,xach:1.8,roi:1.9}};
const TEN={vuon:'Vươn vai',ngoi:'Ngồi',dung:'Đứng',di:'Đi',bep:'Nằm bẹp',ngu:'Ngủ',ngua:'Ngửa bụng',ngap:'Ngáp',xoa:'Được xoa',xach:'Bị xách',roi:'Rơi, chạm đất',chay:'Chạy',nhay:'Nhảy',nam:'Nằm',xu:'Xù lông',rinh:'Rình, lắc mông',vot:'Bật nhảy',nem:'Bị ném',xoai:'Ngã xõng xoài'};
function blend(a,b,k){if(typeof a=='number')return a+((b??a)-a)*k;if(Array.isArray(a))return a.map((v,i)=>blend(v,b?.[i]??v,k));if(a&&typeof a=='object'){const o={};for(const q in a)o[q]=blend(a[q],b?.[q]??a[q],k);return o}return a}

/* ---------- hoa văn bám theo ống thân, đuôi, chân; luôn cắt gọn trong viền thân ---------- */
// điểm trên ống: t dọc ống, e từ -1 (mép này) qua 0 (tâm) đến 1 (mép kia)
const tren=(P,t,e)=>{const n=P.length-1,f=clamp(t,0,1)*n,i=min(n-1,f|0),k=f-i,a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy)||1,r=mix(a[2],b[2],k),q=t<0?t:t>1?t-1:0;return[mix(a[0],b[0],k)+dy/d*r*e+dx/d*r*q*6,mix(a[1],b[1],k)-dx/d*r*e+dy/d*r*q*6,-dx/d*e]};
const bang=(P,a,b,e0=-1.1,e1=1.1)=>{const L=[],R=[],n=5;for(let i=0;i<=n;i++){const t=mix(a,b,i/n);L.push(tren(P,t,e1));R.push(tren(P,t,e0))}return[...L,...R.reverse()]};
// một khúc ống từ a tới hết, hai đầu tròn
const khuc=(P,a,k=1.12)=>{const m=P.length-1,N=[];for(let i=0;i<5;i++){const f=mix(a,1,i/4)*m,j=min(m-1,f|0),u=f-j;N.push([mix(P[j][0],P[j+1][0],u),mix(P[j][1],P[j+1][1],u),mix(P[j][2],P[j+1][2],u)*k])}return tube(N,{k:3}).pts.map(q=>[q[0],q[1]])};
// lưng là phía quay lên trên; thân dựng đứng thì vằn có ở cả hai bên hông
const lenTren=(P,t,e)=>ease((.55-tren(P,t,e)[2])/.75);
function hoaThan(A,W,T,p,them){
  for(const[m,t,dai,rong,f]of A.lung||[]){const n=tren(W,t,1)[2],e=clamp(f*(1-abs(n))-n,-1,1)*.86,c=tren(W,t,e),o=tren(W,t,0),a=tren(W,t+.02,0),g=atan2(a[1]-o[1],a[0]-o[0]),r=hypot(tren(W,t,1)[0]-o[0],tren(W,t,1)[1]-o[1]);
    them(m,ell(c[0],c[1],r*dai,r*rong,g,36).map((q,i)=>{const k=1+.09*sin(i*TAU/36*3+1)+.04*sin(i*TAU/36*5);return[c[0]+(q[0]-c[0])*k,c[1]+(q[1]-c[1])*k]}))}
  if(A.van)for(const[i,t]of A.van.than.entries())for(const e of [1,-1]){const w=lenTren(W,t,e);if(w<.35)continue;const d=mix(.95,(i%2?.40:.20),w);them(A.vanMau,brush([tren(W,t,e*1.2),tren(W,t+.008,e*.92),tren(W,t+.02,e*mix(.92,d,.55)),tren(W,t+.032,e*d)].map(q=>[q[0],q[1]]),19*w,17*w,5))}
  if(A.nguc)hoaNguc(A,W,p,them);if(p.duoiTruoc<=.5)hoaDuoi(A,T,them)}
// ngực và bụng khác màu: ngồi thì một mảng từ cằm xuống bụng, nhìn ngang thì nửa dưới của thân; quay lưng thì không thấy
function hoaNguc(A,W,p,them){if(cos(p.mat.nx*.40+(p.dau.q||0))<.12)return;const T=p.than;if(p.huong<.5){const a=T[0],b=T[2];them(A.nguc,blob([[a[0],a[1]-40],[a[0]+52,a[1]-6],[mix(a[0],b[0],.5)+58,mix(a[1],b[1],.5)],[b[0]+80,b[1]+20],[b[0]+66,b[1]+88],[b[0],b[1]+112],[b[0]-66,b[1]+88],[b[0]-80,b[1]+20],[mix(a[0],b[0],.5)-58,mix(a[1],b[1],.5)],[a[0]-52,a[1]-6]],4))}else{const N=[],h=T[3][0]<T[0][0]?1:-1;for(let i=0;i<=8;i++)N.push(tren(W,mix(-.1,.92,i/8),h*mix(.48,1.15,ease((i/8-.45)/.55))));for(let i=8;i>=0;i--)N.push(tren(W,mix(-.1,.92,i/8),h*2.2));them(A.nguc,N.map(q=>[q[0],q[1]]))}}
const dau2=(m,T,them)=>{const q=T[T.length-1];them(m,ell(q[0],q[1],q[2]*1.12,q[2]*1.12,0,16))};
function hoaDuoi(A,T,them){for(const[m,a]of A.duoi||[]){them(m,khuc(T,a));if(a>.6)dau2(m,T,them)};if(A.van){for(const t of A.van.duoi)them(A.vanMau,bang(T,t-.032,t+.032));them(A.vanMau,khuc(T,A.van.ngon));dau2(A.vanMau,T,them)}}
// chân nằm trước thân: phủ lại màu lông cho khỏi dính mảng của thân
const hoaChan=(A,D,them)=>{them(A.nguc&&A.tat?A.nguc:A.than,khuc(D,A.nguc&&!A.tat?.12:.45,1.02));if(A.tat)them(A.tat,khuc(D,.74,1.04))};

/* ---------- trang phục (mèo béo) ----------
   ao: áo trên thân {m màu, v màu viền, t: áo dài tới đâu dọc thân khi nhìn ngang, tay: tay áo dài tới đâu, co: màu cổ áo}
   than(g): hoa văn trên áo · mu(g): mũ, vẽ sau cùng · mat(g): kính, râu · trum(g): mũ trùm, vẽ dưới mắt mũi
   g.than vẽ lên áo, luôn gọn trong viền thân; g.dau vẽ theo đầu (gốc ở giữa đầu), có thêm viền ngoài; g.net nét mảnh; g.x: mũ lệch theo hướng nhìn; g.sau: đang quay lưng */
const vung=(P,a,b,e0,e1)=>{const L=[],n=6;for(let i=0;i<=n;i++)L.push(tren(P,mix(a,b,i/n),e0));for(let i=1;i<n;i++)L.push(tren(P,b,mix(e0,e1,i/n)));for(let i=n;i>=0;i--)L.push(tren(P,mix(a,b,i/n),e1));return L};
const khuc2=(P,a,b,k=1.04)=>{const m=P.length-1,N=[];for(let i=0;i<4;i++){const f=mix(a,b,i/3)*m,j=min(m-1,f|0),u=f-j;N.push([mix(P[j][0],P[j+1][0],u),mix(P[j][1],P[j+1][1],u),mix(P[j][2],P[j+1][2],u)*k])}return tube(N,{k:3}).pts.map(q=>[q[0],q[1]])};
const canh=(x,y,r,n,k=.62,g0=0,z=1)=>Array.from({length:n*8},(_,i)=>{const a=i/(n*8)*TAU+g0,q=r*(k+(1-k)*abs(cos(a*n/2-g0*n/2)));return[x+cos(a)*q*z,y+sin(a)*q]});   // bông hoa n cánh
const VANG='#f6c445',THO=(g,x,y,r,z=1)=>{g(VANG,ell(x,y,r*z,r,0,20));g(null,ell(x,y,r*.74*z,r*.74,0,18));for(const[a,b,w,h]of[[0,0,.13,1.1],[0,-.30,.8,.12],[0,.02,1.0,.12],[0,.33,.8,.12]])g(VANG,[[x+(a-w/2)*r*z,y+(b-h/2)*r],[x+(a+w/2)*r*z,y+(b-h/2)*r],[x+(a+w/2)*r*z,y+(b+h/2)*r],[x+(a-w/2)*r*z,y+(b+h/2)*r]])};
const HOA5=(g,x,y,r,m,n='#ffd84d',z=1)=>{g(m,canh(x,y,r,5,.55,-PI/2,z));g(n,ell(x,y,r*.27*z,r*.27,0,10))};
const rau=(g,m)=>{if(g.sau)return;m=g.A.sang?'#ffffff':['#000000','#868d97'].includes(g.A.than)?'#f1ece0':m;const F=(x,y)=>{const e=g.cau(x,y);return[e[0],e[1]]},c=g.cau(0,66),k=max(.45,c[2]);for(const d of [-1,1])if(g.cau(d*26,48)[2]>.12)g.mat(m,brush(qc(F(d*5,41),F(d*26,40),F(d*44,58),8),7,8,2));g.mat(m,blob([[-15,74],[0,70],[15,74],[12,96],[3,122],[-3,122],[-12,96]].map(q=>[c[0]*(1-max(0,q[1]-74)*.0035)+q[0]*k,c[1]+q[1]-66]),3))};
const kheMu=(g,m,m2)=>{const x=g.x;for(let i=0;i<3;i++)g.dau(i%2?m2:m,blob([[x-72+i*5,-78-i*13],[x-40,-94-i*14],[x,-99-i*14],[x+40,-94-i*14],[x+72-i*5,-78-i*13],[x+66-i*5,-100-i*13],[x+36,-118-i*13],[x,-123-i*13],[x-36,-118-i*13],[x-66+i*5,-100-i*13]],3))};
const DO={
 thayboi:{bo:'tet',ten:'Thầy bói',ao:{m:'#cf2432',v:VANG,t:.94,tay:.62,co:VANG},
  than:g=>{for(const[t,e,r]of g.h<.5?[[.40,-.82,16],[.40,.82,16],[1.0,-.83,19],[1.0,.83,19]]:[[.20,-.50,17],[.46,-.62,18],[.70,-.42,18],[.56,.10,18]]){const q=tren(g.W,t,e);THO((m,p)=>g.than(m||'#cf2432',p),q[0],q[1],r)}},
  mu:g=>{kheMu(g,'#a3121f','#c92536');if(!g.sau){g.dau(VANG,ell(g.x*1.5,-108,13,15,0,18));g.dau('#2fa36b',ell(g.x*1.5,-108,7,9,0,14))}},
  mat:g=>{if(g.sau)return;const tuot=clamp((g.p.mat.mo-1.02)*150,0,17),y=-4+tuot;for(const d of [-1,1]){const e=g.cau(d*34,y),h=min(1.05,e[2]/.95);if(h<.2)continue;const a=g.cau(d*62,y-3),b=g.cau(d*98,y-12);if(b[2]>.02)g.mat(VANG,brush([[a[0],a[1]],[b[0],b[1]]],5,5,4));g.mat(VANG,ell(e[0],e[1],32*h,32,0,28));g.mat('#16171b',ell(e[0],e[1],27.5*h,27.5,0,28));g.mat('#5b606b',brush(qc([e[0]-17*h,e[1]-1],[e[0]-15*h,e[1]-14],[e[0]-3*h,e[1]-18],8),3,6,3));g.mat('#ffffff',ell(e[0]+11*h,e[1]+12,3.4*h,2.4,-.6,10))}
   const a=g.cau(-5,y-5),b=g.cau(5,y-5);g.mat(VANG,brush(qc([a[0],a[1]],[(a[0]+b[0])/2,a[1]-7],[b[0],b[1]],6),5,5,5));rau(g,'#8d8882')}},
 aodai:{bo:'tet',ten:'Áo dài',ao:{m:'#f58ba6',v:'#fff3d6',t:.97,tay:.64,co:'#fff3d6'},
  than:g=>{for(const[t,e,r,m]of g.h<.5?[[.36,-.82,16,1],[.42,.84,13,0],[.98,-.86,13,0],[1.0,.82,17,1]]:[[.16,-.45,14,1],[.36,-.66,17,0],[.58,-.44,15,1],[.78,-.64,18,1],[.44,.10,13,0],[.68,.20,14,1]]){const q=tren(g.W,t,e);HOA5(g.than,q[0],q[1],r*1.25,m?'#ffffff':'#ffd23e',m?'#ffc22e':'#f08a2c')}},
  mu:g=>{const x=g.x,V=(r0,r1,m)=>{const L=[];for(let i=0;i<=14;i++){const a=PI*1.10+i/14*PI*.80;L.push([x+cos(a)*r1*.98,-52+sin(a)*r1*.92])}for(let i=14;i>=0;i--){const a=PI*1.10+i/14*PI*.80;L.push([x+cos(a)*r0*.86,-52+sin(a)*r0*.62])}g.dau(m,L)};V(78,112,'#e4567c');V(84,104,'#f58ba6');V(92,97,'#fff3d6');if(!g.sau)for(const[a,r]of[[-.42,13],[0,17],[.42,13]])HOA5(g.dau,x*1.2+sin(a)*92,-52-cos(a)*88,r*1.2,'#ffd23e','#f08a2c')},
  mat:g=>{if(!g.sau)for(const d of [-1,1]){const e=g.cau(d*62,32);if(e[2]>.2)g.mat('#ff9db0',ell(e[0],e[1],14*e[2],8,0,16))}}},
 thantai:{bo:'tet',ten:'Thần tài',ao:{m:'#e0342f',v:VANG,t:.95,tay:.60,co:VANG},
  than:g=>{for(const[t,e,r]of g.h<.5?[[.44,-.74,15],[.44,.74,15]]:[[.22,-.55,16],[.66,-.55,18],[.60,.12,15]]){const q=tren(g.W,t,e);HOA5(g.than,q[0],q[1],r*1.2,VANG,'#e0342f')}},
  mu:g=>{const x=g.x;for(const d of [-1,1])g.dau('#2a2430',blob([[x+d*50,-112],[x+d*92,-134],[x+d*140,-128],[x+d*152,-114],[x+d*138,-102],[x+d*92,-104],[x+d*52,-98]],3)),g.dau(VANG,blob([[x+d*96,-124],[x+d*136,-120],[x+d*140,-114],[x+d*132,-109],[x+d*96,-112]],3));
   g.dau('#e0342f',blob([[x-60,-80],[x-62,-120],[x-46,-150],[x,-168],[x+46,-150],[x+62,-120],[x+60,-80],[x,-92]],4));g.dau('#2a2430',blob([[x-68,-76],[x-66,-104],[x,-116],[x+66,-104],[x+68,-76],[x,-90]],4));g.net(VANG,qc([x-64,-106],[x,-124],[x+64,-106],10),6);
   if(!g.sau){g.dau(VANG,ell(x*1.5,-136,15,17,0,18));g.dau('#fff3c4',ell(x*1.5-3,-140,6,7,0,12));g.dau('#4fc3a1',ell(x*1.5,-98,8,8,0,12))}},
  mat:g=>{rau(g,'#2b2728');if(!g.sau)for(const d of [-1,1]){const e=g.cau(d*64,34);if(e[2]>.2)g.mat('#ff7f8e',ell(e[0],e[1],14*e[2],9,0,16))}}},
 lan:{bo:'tet',ten:'Múa lân',ao:{m:'#e8372c',v:'#fff6e0',t:.97,tay:.56},
  than:g=>{for(const[t,e]of g.h<.5?[[.36,-.78],[.36,.78],[1.02,-.80],[1.02,.80]]:[[.14,-.50],[.34,-.62],[.54,-.44],[.74,-.62],[.40,-.10],[.62,.06]]){const q=tren(g.W,t,e);g.than(VANG,ell(q[0],q[1],19,19,0,18));g.than('#e8372c',ell(q[0],q[1]-7,14,14,0,16))}},
  trum:g=>{const x=g.x,R=(k,y=0)=>C.beo.dau.map(q=>[q[0]*k+x*.2,q[1]*k+y]);for(const d of [-1,1]){g.dau('#e8372c',blob([[x*.2+d*70,-82],[x*.2+d*118,-122],[x*.2+d*142,-98],[x*.2+d*128,-56],[x*.2+d*98,-34]],4));g.dau('#ffd0c2',blob([[x*.2+d*92,-82],[x*.2+d*118,-102],[x*.2+d*128,-88],[x*.2+d*118,-64]],4))}
   g.dau('#e8372c',blob(R(1.13,-4),5));if(g.sau){g.dau(VANG,blob([[x-14,-108],[x+14,-108],[x+18,0],[x,70],[x-18,0]],4));return}
   const f=g.x*2.6,L=(k)=>{const O=[];for(let i=0;i<44;i++){const a=i/44*TAU,q=k*(1+.055*cos(a*11));O.push([f+cos(a)*88*q*g.cq**.4,18+sin(a)*76*q])}return O};g.dau('#fff6e0',L(1.12),0);g.dau(g.A.than,ell(f,18,85*g.cq**.4,73,0,36),0);if(g.A.sang)g.dau(g.A.sang,ell(...g.cau(-2,58).slice(0,2),42,30,0,20),0)},
  mu:g=>{const x=g.x*1.4;if(!g.sau){for(const d of [-1,1]){const u=x+d*50;g.dau(VANG,blob([[u-d*30,-94],[u-d*22,-126],[u+d*8,-140],[u+d*34,-120],[u+d*34,-90],[u,-74]],4));g.dau('#ffffff',ell(u+d*2,-102,22,23,0,22));g.dau('#17181c',ell(u-d*2+g.x*.3,-98,11,13,0,18));g.dau('#ffffff',ell(u-d*2+3+g.x*.3,-103,4,5,0,10));g.net('#2f9e63',qc([u-d*26,-126],[u+d*4,-152],[u+d*40,-128],8),9)}}
   g.dau('#2f9e63',blob([[x-15,-108],[x-9,-150],[x,-172],[x+9,-150],[x+15,-108]],4));g.dau('#fff6e0',canh(x,-172,20,8,.78));g.dau(VANG,ell(x,-106,15,13,0,16))}},
 banhchung:{bo:'tet',ten:'Bánh chưng',ao:{m:'#4f8f43',v:'#3b7434',t:.94,tay:.58},
  than:g=>{const P=g.W,h=g.h>=.5,T2=(...a)=>tren(P,...a).slice(0,2),o=(a,b)=>g.than('#6aa857',brush([T2(...a),T2((a[0]+b[0])/2,(a[1]+b[1])/2),T2(...b)],4,5,3));if(h){for(let i=0;i<7;i++)o([.04+i*.14,-1],[.10+i*.14,1.2])}else for(let i=-4;i<=4;i++)o([.1,i*.25],[1.08,i*.25]);
   const L=(a)=>g.than('#f4e3a8',brush(a.map(q=>T2(...q)),9,9,9));if(h){for(const t of [.30,.66])L([-1.1,-.5,0,.6,1.4].map(e=>[t,e]));for(const e of [-.45,.35])L([-.05,.2,.45,.7,.96].map(t=>[t,e]))}else{for(const e of [-.52,.52])L([0,.3,.6,.9,1.1].map(t=>[t,e]));for(const t of [.42,1.0])L([-1.2,-.6,0,.6,1.2].map(e=>[t,e]))}},
  mu:g=>{const x=g.x,K=(m,a)=>g.dau(m,a);K('#3b7434',blob([[x-84,-92],[x-30,-126],[x+2,-104],[x-36,-84]],4));K('#3b7434',blob([[x+84,-92],[x+30,-126],[x-2,-104],[x+36,-84]],4));K('#4f8f43',rpoly([[x-50,-84],[x-54,-164],[x+54,-164],[x+50,-84]],[11]));K('#62a553',rpoly([[x-50,-146],[x-54,-168],[x+54,-168],[x+50,-146]],[8]));for(const d of [-19,19])g.net('#f4e3a8',[[x+d,-166],[x+d,-125],[x+d,-86]],8);for(const y of [-138,-108])g.net('#f4e3a8',[[x-51,y],[x,y],[x+51,y]],8);
   for(const d of [-1,1])g.dau('#e23b3b',blob([[x,-170],[x+d*20,-190],[x+d*36,-180],[x+d*26,-164]],4));g.dau('#c42a2a',ell(x,-171,8,8,0,12))}},
 de:{bo:'giap',ten:'Mùi',ao:{m:'#fff4df',v:'#fff4df',t:.94,tay:.56,co:'#d9363e'},
  sauThan:g=>{const h=g.h>=.5;for(const e of [-1,1])for(let i=0;i<=8;i++){const t=h?-.02+i*.115:.16+i*.104;if(h&&e>0)continue;const q=tren(g.W,t,e*.93);if(q[1]>-24)continue;g.ngoai('#fff4df',ell(q[0],q[1],25+3*(i%2),25+3*(i%2),0,18))}},
  than:g=>{for(const[t,e]of g.h<.5?[[.34,-.72],[.40,.62],[.60,-.60],[.66,.80],[.98,-.82],[1.02,.60],[1.05,-.50]]:[[.10,-.50],[.26,-.72],[.40,-.34],[.54,-.70],[.68,-.36],[.84,-.62],[.30,.12],[.58,.10]]){const q=tren(g.W,t,e),L=[];for(let i=0;i<=14;i++){const a=i/14*TAU*1.05-2.4,r=4+i*.75;L.push([q[0]+cos(a)*r,q[1]+sin(a)*r])}g.than('#d8bf94',brush(L,3,5,3))}},
  sauDau:g=>{if(!g.sau){const q=g.C;g.than(VANG,ell(q[0],q[1],17,17,0,20));g.than('#a87a1c',ell(q[0],q[1]+5,4.5,4.5,0,10));g.than('#fff3c4',ell(q[0]-6,q[1]-6,4,5,.5,10))}},
  mu:g=>{const x=g.x;for(const d of [-1,1]){const L=[];for(let i=0;i<=40;i++){const u=i/40,a=(-PI/2-.25)+u*4.7,r=42*(1-u*.62);L.push([x+d*(70+cos(a)*r+u*4),-112+sin(a)*r+u*2])}g.dau('#b98a57',brush([[x+d*36,-104],[x+d*44,-134],...L.slice(1)],34,26,7));for(const i of [6,12,18,24]){const q=L[i],s=L[i+1],k=hypot(s[0]-q[0],s[1]-q[1])||1,w=13*(1-i/48);g.net('#8a6238',[[q[0]-(s[1]-q[1])/k*w,q[1]+(s[0]-q[0])/k*w],[q[0],q[1]],[q[0]+(s[1]-q[1])/k*w,q[1]-(s[0]-q[0])/k*w]],4)}}
   for(const[a,b,r]of[[-34,-92,21],[34,-92,21],[-14,-104,24],[16,-106,24],[0,-88,22]])g.dau('#fff4df',ell(x+a,b,r,r*.92,0,18));for(const[a,b]of[[-20,-98],[18,-100]])g.net('#d8bf94',qc([x+a-9,b+3],[x+a,b-11],[x+a+9,b+3],7),4.5)}},
 bamien:{bo:'tet',ten:'Miền Tây',ao:{m:'#6b4a8c',v:'#573a75',t:.84,tay:.64},
  than:g=>{if(g.h<.5&&!g.sau){for(const y of [.46,.72,1.02]){const q=tren(g.W,y,0);g.than('#e9dff2',ell(q[0],q[1],6,6,0,12))}for(const e of [-.62,.62]){const q=tren(g.W,1.0,e);g.than('#573a75',rpoly([[q[0]-24,q[1]-18],[q[0]+24,q[1]-18],[q[0]+22,q[1]+20],[q[0]-22,q[1]+20]],[7]))}}},
  sauDau:g=>{const[u,v]=g.D,H=g.p.dau,c=[H.x+u*30,H.y+v*30],n=22;for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU,r0=92+j*13,r1=105+j*13;g.than((i+j)%2?'#26262c':'#f7f5ef',[[c[0]+cos(a0)*r0,c[1]+sin(a0)*r0],[c[0]+cos(a1)*r0,c[1]+sin(a1)*r0],[c[0]+cos(a1)*r1,c[1]+sin(a1)*r1],[c[0]+cos(a0)*r1,c[1]+sin(a0)*r1]])}},
  mu:g=>{const x=g.x*.7,V=(u,w)=>qc([x-150*u,-196+134*u],[x,-196+158*u],[x+150*u,-196+134*u],12).map(q=>q);g.dau('#f1dfae',[[x,-198],...V(1).slice().reverse()]);for(let i=1;i<8;i++)g.net('#cfae68',V(i/8),3.4);for(const e of [-.55,-.18,.18,.55])g.net('#dcc07e',[[x,-196],[x+e*75,-196+72],[x+e*150,-196+146]],2.4);if(!g.sau)for(const d of [-1,1]){const a=[x+d*92,-60];g.net('#e55b7a',qc(a,[d*112,20],[d*58,92],12),6)}}}};
/* ---- đồ dùng chung cho mấy bộ dưới ---- */
// mũ trùm đầu thú: hai tai mèo giấu vào trong, mặt mèo ló ra giữa vòng lông
const TRUM=(g,m,vong,tua=0)=>{const x=g.x*.67;g.dau(m,blob(C.beo.dau.map(q=>[q[0]*1.13+x,q[1]*1.13-4]),5));if(g.sau)return false;const f=g.x*2.6,k=g.cq**.4,O=[];for(let i=0;i<44;i++){const a=i/44*TAU,q=1.10*(1+tua*cos(a*11));O.push([f+cos(a)*88*q*k,18+sin(a)*76*q])}
  g.dau(vong,O,0);g.dau(g.A.than,ell(f,18,85*k,73,0,36),0);if(g.A.sang)g.dau(g.A.sang,ell(...g.cau(-2,58).slice(0,2),42,30,0,20),0);return true};
const doi=(g,f)=>{for(const d of [-1,1])f(d,(m,L,v)=>g.dau(m,blob(L.map(q=>[g.x*.8+d*q[0],q[1]]),4),v))};   // vẽ hai bên đối xứng
const tron=(x,y,r,r2=r)=>ell(x,y,r,r2,0,20);
const chuong=g=>{if(g.sau)return;const q=g.C;g.than(VANG,tron(q[0],q[1],17));g.than('#a87a1c',tron(q[0],q[1]+5,4.5));g.than('#fff3c4',ell(q[0]-6,q[1]-6,4,5,.5,10))};
const bungSang=(g,m)=>{if(g.h<.5){if(!g.sau)g.than(m,ell(0,g.p.than[2][1]+30,92,98,0,30))}else g.than(m,vung(g.W,-.1,g.ao.t-.07,.62,2.3))};
const rai=(g,ngoi,ngang,f)=>{for(const[t,e,...o]of g.h<.5?ngoi:ngang){const q=tren(g.W,t,e);f(q[0],q[1],...o)}};
const F0=g=>{const H=g.p.dau;return g.h<.5?[H.x*.6,H.y+94,1]:[H.x-24,H.y+88,.8]};   // chỗ yết hầu, nơi thắt cà vạt
const vest=(g,m,ve,so='#ffffff')=>{if(g.sau)return;const[x,y,k]=F0(g),q=L=>L.map(v=>[x+v[0]*k,y+v[1]*k]);g.than(so,q([[-52,-30],[52,-30],[6,92],[-6,92]]));for(const d of [-1,1]){g.than(m,q([[d*40,-34],[d*74,-24],[d*60,60],[d*3,98]]));g.than(ve,q([[d*36,-34],[d*64,-20],[d*56,18],[d*42,22],[d*46,34],[d*3,98]]))}return q};
const no=(g,q,m,y=14)=>{for(const d of [-1,1])g.than(m,blob(q([[d*2,y],[d*28,y-17],[d*34,y],[d*28,y+17]]),4));g.than(m,q(tron(0,y,8,9)))};
const MAN=(g,c1,c2,c3,hoa,nhi)=>{const x=g.x,V=(r0,r1,m)=>{const L=[];for(let i=0;i<=14;i++){const a=PI*1.10+i/14*PI*.80;L.push([x+cos(a)*r1*.98,-52+sin(a)*r1*.92])}for(let i=14;i>=0;i--){const a=PI*1.10+i/14*PI*.80;L.push([x+cos(a)*r0*.86,-52+sin(a)*r0*.62])}g.dau(m,L)};V(78,118,c1);V(84,109,c2);V(92,100,c3);if(!g.sau)for(const[a,r]of[[-.46,14],[0,18],[.46,14]])HOA5(g.dau,x*1.2+sin(a)*95,-52-cos(a)*92,r*1.2,hoa,nhi)};
const longMay=(g,L)=>{if(g.sau)return;for(const d of [-1,1]){const a=g.cau(d*14,L[0]),b=g.cau(d*30,L[1]),c=g.cau(d*48,L[2]);if(c[2]>.05)g.mat(L[3],brush(qc([a[0],a[1]],[b[0],b[1]],[c[0],c[1]],8),7,8,3))}};
/* ---- mười hai con giáp (dê ở trên) ---- */
Object.assign(DO,{
 chuot:{bo:'giap',ten:'Tý',ao:{m:'#98a3b8',v:'#e6ebf3',t:.95,tay:.62,co:'#d9363e'},than:g=>bungSang(g,'#dfe5ee'),
  sauDau:g=>{if(g.sau)return;const[a,b]=g.C;g.than('#ffc93c',[[a-22,b-8],[a+20,b-14],[a+20,b+14],[a-22,b+14]]);for(const[u,v,r]of[[-8,5,4],[8,-2,5],[10,9,3]])g.than('#d99a1c',tron(a+u,b+v,r))},
  trum:g=>{doi(g,(d,f)=>{f('#98a3b8',tron(94,-108,52));f('#f6b7c3',tron(96,-106,34),0)});if(TRUM(g,'#98a3b8','#eef2f8'))for(const d of [-1,1])g.dau('#ffffff',rpoly([[g.x*2+d*1,-70],[g.x*2+d*13,-70],[g.x*2+d*12,-48],[g.x*2+d*2,-48]],[3]),0)}},
 trau:{bo:'giap',ten:'Sửu',ao:{m:'#6d6675',v:'#8d8596',t:.95,tay:.62,co:'#d9363e'},than:g=>bungSang(g,'#8d8596'),sauDau:chuong,
  trum:g=>{doi(g,(d,f)=>f('#565060',[[84,-74],[120,-84],[150,-60],[138,-38],[100,-40]]));TRUM(g,'#6d6675','#d8d0da');doi(g,(d,f)=>{g.dau('#f0e6cf',brush(qc([g.x*.8+d*48,-112],[g.x*.8+d*158,-98],[g.x*.8+d*132,-160],14),40,30,6));g.dau('#c9b88f',brush(qc([g.x*.8+d*44,-112],[g.x*.8+d*60,-112],[g.x*.8+d*76,-108],4),36,38,34),0)});g.dau('#3f3a47',blob([[g.x-34,-118],[g.x-16,-140],[g.x+2,-124],[g.x+20,-140],[g.x+34,-118],[g.x+14,-84],[g.x-2,-98],[g.x-18,-82]],4))}},
 ho:{bo:'giap',ten:'Dần',ao:{m:'#f49a2e',v:'#fff1d8',t:.95,tay:.62,co:'#d9363e'},sauDau:chuong,
  than:g=>{bungSang(g,'#fff1d8');const V=(t,e0,e1)=>g.than('#33251f',brush([tren(g.W,t,e0),tren(g.W,t+.015,(e0+e1)/2),tren(g.W,t+.05,e1)].map(q=>[q[0],q[1]]),20,16,3));if(g.h<.5)for(const t of [.34,.62,.98])for(const d of [-1,1])V(t,d*1.15,d*.66);else for(const t of [.10,.26,.42,.58,.74])V(t,-1.15,-.15)},
  trum:g=>{doi(g,(d,f)=>{f('#f49a2e',tron(88,-104,36));f('#fff1d8',tron(90,-102,20),0)});const ok=TRUM(g,'#f49a2e','#fff1d8',.04),x=ok?g.x*1.6:0,N=(L,w)=>g.dau('#33251f',brush(L,w,w,w*.6),0);if(ok){for(const[y,w]of[[-116,20],[-101,15],[-86,22]])N([[x-w,y],[x,y+1],[x+w,y]],7);N([[x,-120],[x,-100],[x,-82]],7)}else for(const y of [-80,-40,0,40])N([[-40,y],[0,y+8],[40,y]],12);
   for(const d of [-1,1])for(const y of [-14,14,42])g.dau('#33251f',brush([[g.x*.67+d*122,y],[g.x*.67+d*110,y+2],[g.x*.67+d*102,y+4]],11,9,2),0)}},
 mao:{bo:'giap',ten:'Mão',ao:{m:'#fff8ec',v:'#f1b04c',t:.95,tay:.62,co:'#d9363e'},than:g=>rai(g,[[.40,-.82,26],[1.0,.84,24]],[[.30,-.62,30],[.72,-.5,26]],(x,y,r)=>g.than(r>25?'#f1a13c':'#4a4048',ell(x,y,r,r*.8,.4,20))),
  sauDau:g=>{chuong(g);if(g.sau)return;const[a,b]=g.C,y=b+44,k=ell(a,y,20,27,0,24);g.than('#c98f1d',ell(a,y,23,30,0,24));g.than('#ffd34d',k);for(const v of [-10,0,10])g.than('#c98f1d',brush([[a-9,y+v],[a,y+v],[a+9,y+v]],4,4,4))},
  trum:g=>{doi(g,(d,f)=>{g.dau(d<0?'#f1a13c':'#fff8ec',rpoly([[g.x*.8+d*38,-104],[g.x*.8+d*112,-150],[g.x*.8+d*122,-52]],[12]));g.dau('#e5484d',rpoly([[g.x*.8+d*66,-104],[g.x*.8+d*103,-130],[g.x*.8+d*108,-78]],[8]),0)});TRUM(g,'#fff8ec','#ffe3c4')}},
 thin:{bo:'giap',ten:'Thìn',ao:{m:'#23a07a',v:VANG,t:.95,tay:.62,co:VANG},
  sauThan:g=>{if(g.h>=.5)for(let i=0;i<6;i++){const t=.02+i*.15,a=tren(g.W,t,-.92),b=tren(g.W,t+.14,-.92),c=tren(g.W,t+.12,-1.30);g.ngoai('#ff9a3c',[[a[0],a[1]],[c[0],c[1]],[b[0],b[1]]])}},
  than:g=>{rai(g,[[.36,-.80],[.36,.80],[.70,-.88],[.70,.88],[1.02,-.80],[1.02,.80]],[[.10,-.55],[.26,-.72],[.40,-.40],[.55,-.70],[.70,-.40],[.20,-.10],[.56,-.02]],(x,y)=>{g.than('#7fe0b8',tron(x,y,17));g.than('#23a07a',tron(x,y-6,14))});if(g.h>=.5)bungSang(g,'#ffeab0')},
  sauDau:g=>{if(g.sau)return;const[a,b]=g.C;g.than('#ff7a5c',tron(a,b,18));g.than('#ffd9c9',ell(a-6,b-6,5,6,.5,12))},
  trum:g=>{doi(g,(d,f)=>f('#ff9a3c',[[86,-90],[128,-104],[122,-64],[152,-58],[134,-24],[158,-4],[132,16],[142,44],[104,56]]));const ok=TRUM(g,'#23a07a','#ffeab0',.05);doi(g,(d,f)=>{const X=u=>g.x*.8+d*u;g.dau(VANG,brush(qc([X(34),-112],[X(50),-150],[X(82),-180],10),17,14,7));g.dau(VANG,brush(qc([X(50),-142],[X(76),-146],[X(98),-132],8),12,10,6));if(ok)g.dau(VANG,brush(qc([g.x*2+d*10,-84],[g.x*2+d*52,-112],[g.x*2+d*74,-76],12),9,8,3),0)});for(const[a,r]of[[-14,13],[14,13]])if(ok)g.dau('#1b8263',tron(g.x*2+a,-90,r*.42),0)}},
 ty:{bo:'giap',ten:'Tỵ',ao:{m:'#8fc93f',v:'#f7e27a',t:.95,tay:.62},
  than:g=>{bungSang(g,'#f7ef9e');rai(g,[[.36,-.84],[.36,.84],[.98,-.86],[.98,.86]],[[.12,-.55],[.33,-.60],[.54,-.55],[.75,-.60]],(x,y)=>{g.than('#4f8f2a',[[x-24,y],[x,y-19],[x+24,y],[x,y+19]]);g.than('#f7e27a',[[x-11,y],[x,y-9],[x+11,y],[x,y+9]])})},
  trum:g=>{doi(g,(d,f)=>{f('#5f9c28',[[52,-112],[112,-104],[164,-52],[170,16],[142,70],[96,104],[60,70]]);f('#f7e27a',[[120,-66],[146,-22],[142,30],[116,62],[126,0]],0)});const ok=TRUM(g,'#8fc93f','#f7ef9e');if(!ok)return;const x=g.x*1.6;for(const y of [-116,-104])g.dau('#5f9c28',brush([[x-13,y-6],[x,y],[x+13,y-6]],6,6,6),0);
   for(const d of [-1,1]){g.dau('#ffe45c',blob([[x+d*24,-76],[x+d*40,-96],[x+d*70,-100],[x+d*62,-80],[x+d*42,-70]],4),0);g.dau('#1d1f1a',ell(x+d*47+g.x*.2,-85,3.8,11,d*.25,14),0);g.dau('#35611a',brush([[x+d*20,-84],[x+d*42,-104],[x+d*74,-107]],5,8,4),0);g.dau('#35611a',tron(x+d*7,-80,2.8),0)}
   const u=g.x*2;g.dau('#e5383b',[[u-4,-68],[u+4,-68],[u+4,-48],[u+14,-34],[u+8,-31],[u,-41],[u-8,-31],[u-14,-34],[u-4,-48]],0)}},
 ngo:{bo:'giap',ten:'Ngọ',ao:{m:'#b26b3c',v:'#8a4d28',t:.95,tay:.62,co:'#d9363e'},sauDau:chuong,
  sauThan:g=>{if(g.h>=.5)for(let i=0;i<5;i++){const q=tren(g.W,-.02+i*.075,-.98);g.ngoai('#4b2c1d',ell(q[0],q[1],20,25,-.5,14))}},
  than:g=>{if(g.h<.5)return bungSang(g,'#d79a68');g.than(VANG,vung(g.W,.36,.72,-1.4,.42));g.than('#d9363e',vung(g.W,.39,.69,-1.4,.33));const q=tren(g.W,.54,-.42);HOA5(g.than,q[0],q[1],19,VANG,'#d9363e')},
  trum:g=>{doi(g,(d,f)=>{f('#b26b3c',[[38,-104],[50,-152],[78,-182],[96,-140],[92,-92]]);f('#eab98f',[[60,-112],[66,-142],[78,-160],[84,-134],[80,-106]],0)});const ok=TRUM(g,'#b26b3c','#f3d9bd'),x=g.x*1.4;if(ok){g.dau('#ffffff',blob([[x-9,-122],[x+9,-122],[x+14,-84],[x,-68],[x-14,-84]],4),0);for(const d of [-1,1])g.dau('#d9363e',brush(qc([x+d*14,-90],[x+d*70,-88],[x+d*104,-36],10),9,9,9),0)}
   g.dau('#4b2c1d',blob([[x-34,-116],[x-26,-158],[x-4,-140],[x+12,-168],[x+34,-128],[x+26,-104],[x+8,-82],[x+2,-106],[x-14,-88],[x-16,-108]],4))}},
 than:{bo:'giap',ten:'Thân',ao:{m:'#8d5b3d',v:VANG,t:.95,tay:.62,co:'#d9363e'},
  than:g=>{if(g.h<.5)return bungSang(g,'#f0c9a0');bungSang(g,'#f0c9a0');g.than('#f2a33a',vung(g.W,.60,.90,-1.45,2.3));for(const t of [.66,.76,.86])g.than('#4a3123',brush([tren(g.W,t,-1.2),tren(g.W,t+.02,-.6),tren(g.W,t,-.1)].map(q=>[q[0],q[1]]),13,11,3))},
  sauDau:g=>{const[a,b]=g.C;for(const d of [-1,1])g.than('#d9363e',blob([[a,b-8],[a+d*30,b-4],[a+d*24,b+34],[a+d*8,b+14]],4));g.than('#a8202c',tron(a,b,10))},
  trum:g=>{doi(g,(d,f)=>{f('#8d5b3d',tron(126,2,38));f('#f0c9a0',tron(128,2,24),0)});const ok=TRUM(g,'#8d5b3d','#f0c9a0'),x=g.x*1.2;g.dau('#6f4429',blob([[x-26,-118],[x-18,-150],[x-2,-132],[x+14,-156],[x+28,-116],[x,-104]],4));
   if(ok){g.dau(VANG,brush(qc([x-104,-54],[x-60,-104],[x-8,-94],12),12,13,11),0);g.dau(VANG,brush(qc([x+8,-94],[x+60,-104],[x+104,-54],12),11,13,12),0);for(const d of [-1,1]){const L=[];for(let i=0;i<=12;i++){const a=i/12*4.6,r=15-i*.75;L.push([x+d*(15-cos(a)*r),-92-sin(a)*r*1.1])}g.dau(VANG,brush(L,8,8,5),0)}}}},
 dau:{bo:'giap',ten:'Dậu',ao:{m:'#ef8a2c',v:'#ffd257',t:.95,tay:.62},
  sauThan:g=>{const n=g.p.than[3],k=g.h>=.5,a=k?[n[0]-40,n[1]-50]:[-96,-60];[['#2f7fb5',-1.05],['#2f9e63',-.6],['#d9363e',-.15]].forEach(([m,u],i)=>g.ngoai(m,brush(qc(a,[a[0]-70,a[1]-60+u*46],[a[0]-86+i*2,a[1]+18+u*66],12),20,30,8)))},
  than:g=>{if(g.h<.5)return rai(g,[[.36,-.8],[.36,.8],[.72,-.9],[.72,.9],[1.02,-.8],[1.02,.8]],[],(x,y)=>g.than('#ffd257',blob([[x-14,y-10],[x+14,y-10],[x,y+16]],4)));const q=tren(g.W,.42,-.1);g.than('#c8611a',blob([[q[0]+62,q[1]-20],[q[0]+20,q[1]-44],[q[0]-50,q[1]-34],[q[0]-84,q[1]+2],[q[0]-58,q[1]+10],[q[0]-66,q[1]+30],[q[0]-34,q[1]+28],[q[0]-30,q[1]+48],[q[0]+24,q[1]+36]],4));g.than('#ffd257',brush(qc([q[0]+40,q[1]],[q[0],q[1]+14],[q[0]-40,q[1]],8),4,7,3))},
  trum:g=>{const x=g.x;g.dau('#e0322f',blob([[x-46,-104],[x-58,-146],[x-30,-150],[x-22,-168],[x+4,-178],[x+18,-156],[x+44,-162],[x+56,-134],[x+44,-104]],5));const ok=TRUM(g,'#ef8a2c','#ffe7b0',.06);if(!ok)return;const u=g.x*2;for(const d of [-1,1]){g.dau('#ffffff',tron(u+d*42,-94,14),0);g.dau('#1d1a17',tron(u+d*41,-93,8),0);g.dau('#ffffff',tron(u+d*41-2,-96,2.6),0)}g.dau('#ffc22e',blob([[u-24,-84],[u,-98],[u+24,-84],[u+8,-60],[u,-50],[u-8,-60]],4),0);g.dau('#d9901a',brush([[u-20,-80],[u,-76],[u+20,-80]],3,5,3),0)},
  mat:g=>{if(g.sau)return;const e=g.cau(0,72);g.mat('#e0322f',blob([[-16,14],[0,8],[16,14],[15,40],[5,50],[0,34],[-5,50],[-15,40]].map(q=>[e[0]+q[0],e[1]+q[1]]),4))}},
 tuat:{bo:'giap',ten:'Tuất',ao:{m:'#e2ab6c',v:'#fff3df',t:.95,tay:.62,co:'#3f7fc1'},than:g=>{rai(g,[[.98,-.84,30]],[[.30,-.66,36],[.74,-.52,30]],(x,y,r)=>g.than('#9a6236',ell(x,y,r,r*.8,.3,22)));bungSang(g,'#fff3df')},
  sauDau:g=>{if(g.sau)return;const[a,b]=g.C;g.than('#fffdf6',[[a-17,b-6],[a+17,b-6],[a+17,b+6],[a-17,b+6]]);for(const u of [-1,1])for(const v of [-1,1])g.than('#fffdf6',tron(a+u*18,b+v*6,8))},
  trum:g=>{const ok=TRUM(g,'#e2ab6c','#fff3df');doi(g,(d,f)=>f('#9a6236',[[56,-116],[98,-124],[140,-84],[150,-22],[126,8],[104,-22],[86,-72]]));if(ok){const x=g.x*2;g.dau('#2a211c',blob([[x-15,-90],[x,-96],[x+15,-90],[x+9,-78],[x,-73],[x-9,-78]],4),0);for(const d of [-1,1])g.dau('#7d4c28',ell(x+d*36,-100,9,6,d*.3,14),0)}}},
 hoi:{bo:'giap',ten:'Hợi',ao:{m:'#f9afc0',v:'#ffdce4',t:.95,tay:.62,co:'#d9363e'},than:g=>bungSang(g,'#ffdce4'),sauDau:chuong,
  trum:g=>{const ok=TRUM(g,'#f9afc0','#ffe4ea');doi(g,(d,f)=>{f('#f9afc0',[[42,-110],[78,-148],[132,-138],[128,-92],[96,-74]]);f('#ee819b',[[78,-116],[100,-130],[118,-122],[114,-94],[98,-86]],0)});if(ok){const x=g.x*2;g.dau('#ee819b',ell(x,-90,29,19,0,24),0);for(const d of [-1,1])g.dau('#b14e69',ell(x+d*10,-90,4.6,7.5,0,12),0)}}},
/* ---- đồ đẹp ---- */
 tongtai:{bo:'dep',ten:'Tổng tài',ao:{m:'#2f4170',v:'#22305a',t:.93,tay:.66},
  than:g=>{if(g.h<.5&&!g.sau){const q=tren(g.W,.42,.74);g.than('#ffffff',[[q[0]-15,q[1]],[q[0]-8,q[1]-13],[q[0],q[1]-4],[q[0]+8,q[1]-14],[q[0]+15,q[1]]]);g.than('#22305a',[[q[0]-18,q[1]],[q[0]+18,q[1]],[q[0]+18,q[1]+5],[q[0]-18,q[1]+5]])}else if(g.h>=.5){const q=tren(g.W,.62,.15);g.than('#22305a',rpoly([[q[0]-26,q[1]-6],[q[0]+26,q[1]-6],[q[0]+24,q[1]+20],[q[0]-24,q[1]+20]],[5]))}},
  sauDau:g=>{const q=vest(g,'#2f4170','#22305a');if(!q)return;g.than('#c92536',q([[-11,8],[11,8],[7,26],[-7,26]]));g.than('#d9363e',q([[-7,25],[7,25],[15,76],[0,94],[-15,76]]));for(const y of [40,58])g.than('#f3b3b8',q([[-12,y+9],[12,y-3],[13,y+3],[-12,y+15]]))},
  mat:g=>longMay(g,[-30,-37,-40,g.A.than=='#000000'||g.A.than=='#868d97'?'#f1ece0':'#2b2024']),
  mu:g=>{const x=g.x;g.dau('#4a2f25',blob([[x-84,-74],[x-80,-116],[x-44,-146],[x+14,-152],[x+66,-134],[x+88,-98],[x+82,-70],[x+62,-92],[x+30,-104],[x-6,-96],[x-40,-78],[x-62,-86]],5));if(!g.sau)for(const[a,b,c]of[[[x-56,-96],[x-30,-128],[x+30,-132]],[[x-20,-94],[x+10,-118],[x+56,-112]]])g.net('#7a5140',qc(a,b,c,8),6)}},
 dautrang:{bo:'dep',ten:'Cô dâu',ao:{m:'#ffffff',v:'#dfe8f6',t:.97,tay:.58},
  sauThan:g=>{if(g.h<.5)for(let i=0;i<=8;i++){const a=(i/8-.5)*2;g.ngoai(i%2?'#ffffff':'#f0f5fc',ell(a*138,g.p.dat>.5?-24-abs(a)*2:g.p.than[3][1]+62,32,24,0,18))}else for(const e of [-1,-.5]){const q=tren(g.W,.97,e);g.ngoai('#ffffff',ell(q[0],q[1],28,28,0,18))}},
  than:g=>{if(g.h<.5){for(let i=0;i<9;i++)g.than(i%2?'#ffffff':'#e9f0fa',ell(-136+i*34,g.p.dat>.5?-22:g.p.than[3][1]+64,24,22,0,16))}else for(let i=0;i<8;i++){const q=tren(g.W,.92,-1.05+i*.34);g.than(i%2?'#ffffff':'#e9f0fa',ell(q[0],q[1],23,23,0,16))}rai(g,[[.42,-.8],[.42,.8],[.8,-.84],[.8,.84]],[[.18,-.5],[.36,-.66],[.52,-.3],[.68,-.62],[.34,.0]],(x,y)=>HOA5(g.than,x,y,14,'#dbe5f4','#f7d98a'))},
  sauDau:g=>{const V=(k,y)=>[[-64,-112],[0,-126],[64,-112],[118*k,-60],[132*k,10],[146*k,70],[156*k,y],[120*k,y-12],[92*k,y+4],[50,y-10],[0,y+2],[-50,y-10],[-92*k,y+4],[-120*k,y-12],[-156*k,y],[-146*k,70],[-132*k,10],[-118*k,-60]].map(g.Y);if(!g.sau){g.ngoai('#eaf1fb',blob(V(1,112),4));for(const d of [-1,1])for(const u of [112,134])g.than0('#c7d6ec',brush([[d*u*.9,-30],[d*u,30],[d*(u+6),98]].map(g.Y),3,5,3))}
   const n=11,H=g.p.dau;for(let i=0;i<n;i++){const a=PI*(.14+.72*i/(n-1));g.than0('#fffaf0',tron(...g.Y([cos(a)*100,8+sin(a)*112]),8));g.than0('#d9c9a4',tron(...g.Y([cos(a)*100+2,10+sin(a)*112]),2.2))}},
  mu:g=>{const x=g.x;if(g.sau)g.dau('#eaf1fb',blob([[-92,-100],[0,-128],[92,-100],[124,0],[120,110],[60,124],[0,112],[-60,124],[-120,110],[-124,0]],4));g.net('#7fb069',qc([x-80,-84],[x,-128],[x+80,-84],12),8);for(const[a,b,r,m]of[[-74,-86,15,'#ffc4d2'],[-46,-102,18,'#ffffff'],[-16,-112,15,'#ffc4d2'],[14,-113,18,'#ffffff'],[44,-103,15,'#ffc4d2'],[72,-88,17,'#ffffff']])HOA5(g.dau,x+a,b,r*1.15,m,'#ffc93c')},
  mat:g=>{if(!g.sau)for(const d of [-1,1]){const e=g.cau(d*62,32);if(e[2]>.2)g.mat('#ffa3b6',ell(e[0],e[1],14*e[2],8,0,16))}}},
 retrang:{bo:'dep',ten:'Chú rể',ao:{m:'#f3efe6',v:'#d8cfbd',t:.93,tay:.66},
  sauDau:g=>{const q=vest(g,'#f3efe6','#ded5c3');if(!q)return;no(g,q,'#26262d');for(const y of [44,64])g.than('#26262d',q(tron(0,y,3.6)));g.than('#5fa45a',q([[-50,6],[-38,30],[-34,12]]));HOA5(g.than,...q([[-46,2]])[0],14*(g.h<.5?1:.8),'#ff9db0','#ffd84d')},
  mu:g=>{const x=g.x;g.dau('#34343d',blob([[x-88,-92],[x-60,-106],[x,-112],[x+60,-106],[x+88,-92],[x+60,-80],[x,-84],[x-60,-80]],4));g.dau('#34343d',rpoly([[x-50,-96],[x-54,-172],[x+54,-172],[x+50,-96]],[9]));g.dau('#e9e2d2',[[x-50,-102],[x-51,-122],[x+51,-122],[x+50,-102]],0);g.net('#5b5b68',[[x-38,-132],[x-40,-148],[x-39,-162]],5)}},
 daudo:{bo:'dep',ten:'Cô dâu đỏ',ao:{m:'#c81e2e',v:VANG,t:.97,tay:.58,co:VANG},
  than:g=>{rai(g,[[.38,-.84,15],[.38,.84,15],[1.0,-.84,17],[1.0,.84,17]],[[.14,-.5,15],[.34,-.66,17],[.72,-.6,18],[.34,.05,14],[.66,.12,15]],(x,y,r)=>HOA5(g.than,x,y,r*1.2,VANG,'#c81e2e'));if(g.h>=.5){const q=tren(g.W,.54,-.28);THO((m,p)=>g.than(m||'#c81e2e',p),q[0],q[1],24)}},
  sauDau:g=>{if(g.sau)return;const[x,y,k]=F0(g);THO((m,p)=>g.than(m||'#c81e2e',p),x,y+58*k,27*k)},
  mu:g=>{MAN(g,'#e0a92a','#c81e2e','#f6c445','#ffe27a','#c81e2e');if(!g.sau)for(const d of [-1,1])for(let i=0;i<3;i++)g.dau(i<2?VANG:'#e5484d',tron(g.x*.6+d*(96+i),-22+i*15,i<2?5:7),.6)},
  mat:g=>{if(!g.sau)for(const d of [-1,1]){const e=g.cau(d*62,32);if(e[2]>.2)g.mat('#ff8fa3',ell(e[0],e[1],14*e[2],8,0,16))}}},
 redo:{bo:'dep',ten:'Chú rể đỏ',ao:{m:'#b3182a',v:VANG,t:.94,tay:.62,co:VANG},
  than:g=>rai(g,[[.38,-.84,16],[.38,.84,16],[1.0,-.84,18],[1.0,.84,18]],[[.18,-.52,17],[.44,-.62,19],[.70,-.42,18],[.52,.10,17]],(x,y,r)=>THO((m,p)=>g.than(m||'#b3182a',p),x,y,r)),
  sauDau:g=>{if(g.sau)return;const[x,y,k]=F0(g),v=y+42*k;for(const d of [-1,1])g.than('#e23a3f',[[x+d*4*k,v],[x+d*22*k,v+8*k],[x+d*30*k,v+60*k],[x+d*18*k,v+50*k],[x+d*8*k,v+62*k]]);g.than(VANG,canh(x,v,32*k,10,.84));g.than('#e23a3f',canh(x,v,28*k,10,.80));g.than('#ff7b74',canh(x,v,17*k,8,.78));g.than(VANG,tron(x,v,7*k))},
  mu:g=>{kheMu(g,'#8f1120','#d9a52c');if(!g.sau){g.dau(VANG,tron(g.x*1.5,-108,14));g.dau('#fff3c4',tron(g.x*1.5-3,-111,5),0)}}}});

/* ---- Tết và quê mình ---- */
const SAO=(x,y,r,z=1,g=-PI/2)=>Array.from({length:10},(_,i)=>{const a=g+i*PI/5,q=i%2?r*.40:r;return[x+cos(a)*q*z,y+sin(a)*q]});
const DO_CO='#da251d',VANG_CO='#ffde00';
const vomMu=(g,m,cao=160,rong=72,y=-80)=>g.dau(m,blob([[g.x-rong,y],[g.x-rong*.92,y-cao*.34],[g.x-rong*.52,y-cao*.50],[g.x,y-cao*.55],[g.x+rong*.52,y-cao*.50],[g.x+rong*.92,y-cao*.34],[g.x+rong,y],[g.x,y+6]],4));
const kinhTron=(g,vien,trong)=>{if(g.sau)return;for(const d of [-1,1]){const e=g.cau(d*32,-2),h=min(1.05,e[2]/.95);if(h<.2)continue;const L=ell(e[0],e[1],27*h,27,0,26);g.mat(vien,brush([...L,L[0],L[1]],4.4,4.4,4.4));if(trong)g.mat('#ffffff',brush(qc([e[0]-14*h,e[1]-8],[e[0]-8*h,e[1]-18],[e[0]+2*h,e[1]-19],6),2,4,2))}const a=g.cau(-6,-6),b=g.cau(6,-6);g.mat(vien,brush(qc([a[0],a[1]],[(a[0]+b[0])/2,a[1]-6],[b[0],b[1]],6),4,4,4))};
const maHong=(g,m='#ff9db0')=>{if(!g.sau)for(const d of [-1,1]){const e=g.cau(d*62,32);if(e[2]>.2)g.mat(m,ell(e[0],e[1],14*e[2],8,0,16))}};
Object.assign(DO,{
 thaycung:{bo:'tet',ten:'Thầy cúng',ao:{m:'#eeb52d',v:'#b3251f',t:.96,tay:.60,co:'#b3251f'},
  than:g=>{if(g.h<.5){if(!g.sau)for(const d of [-1,1]){const a=tren(g.W,.30,d*.95),b=tren(g.W,1.1,d*.18);g.than('#b3251f',brush([[a[0],a[1]],[(a[0]+b[0])/2,(a[1]+b[1])/2],[b[0],b[1]]],26,24,22))}rai(g,[[.74,-.84],[.74,.84]],[],(x,y)=>THO((m,p)=>g.than(m||'#eeb52d',p),x,y,16))}else{g.than('#b3251f',vung(g.W,.44,.52,-1.4,2.3));rai(g,[],[[.18,-.5],[.68,-.55],[.80,-.05]],(x,y)=>THO((m,p)=>g.than(m==='#f6c445'?'#b3251f':'#eeb52d',p),x,y,17))}},
  mu:g=>{const x=g.x;for(const[a,r]of[[-56,30],[56,30],[-30,38],[30,38],[0,46]])g.dau(Math.abs(a)==30?'#b3251f':'#eeb52d',blob([[x+a-20,-88],[x+a-22,-104-r*.4],[x+a,-112-r],[x+a+22,-104-r*.4],[x+a+20,-88]],4));g.dau('#b3251f',brush(qc([x-92,-62],[x,-116],[x+92,-62],14),18,20,18));if(!g.sau){g.dau(VANG,ell(x*1.5,-91,10,10,0,16));for(const a of[-40,40])g.dau(VANG,ell(x*1.3+a,-84,6,6,0,12),0)}},
  mat:g=>rau(g,'#e9e4da')},
 ongdo:{bo:'tet',ten:'Ông đồ',ao:{m:'#30303c',v:'#1f1f28',t:.96,tay:.64,co:'#f4efe4'},
  than:g=>rai(g,[[.40,-.82,16],[.40,.82,16],[1.0,-.83,18],[1.0,.83,18]],[[.20,-.5,17],[.46,-.62,18],[.70,-.42,18],[.56,.1,17]],(x,y,r)=>{g.than('#4b4b5c',tron(x,y,r));g.than('#30303c',tron(x,y,r*.74));g.than('#4b4b5c',canh(x,y,r*.6,4,.4))}),
  sauDau:g=>{if(g.sau)return;const[x,y,k]=F0(g);for(let i=0;i<4;i++)g.than('#d8c48a',tron(x+(18+i*13)*k,y+(18+i*26)*k,5.5*k))},
  mu:g=>kheMu(g,'#1f1f28','#3a3a49'),
  mat:g=>{kinhTron(g,'#c9a24a',1);rau(g,'#f3efe6')}},
 taoquan:{bo:'tet',ten:'Táo quân',ao:{m:'#2261a5',v:VANG,t:.95,tay:.62,co:VANG},
  than:g=>{rai(g,[[.40,-.82,17],[.40,.82,17],[1.0,-.84,18],[1.0,.84,18]],[[.20,-.5,17],[.44,-.64,18],[.68,-.42,18],[.56,.08,17]],(x,y,r)=>{g.than('#6fb1ea',canh(x,y,r*1.1,6,.7));g.than(VANG,tron(x,y,r*.42))});if(g.h<.5){if(!g.sau)g.than('#d9363e',vung(g.W,.80,.94,-1.4,1.4))}else g.than('#d9363e',vung(g.W,.50,.60,-1.4,2.3))},
  mu:g=>{const x=g.x;for(const d of [-1,1]){g.dau('#23222c',blob([[x+d*46,-118],[x+d*88,-168],[x+d*122,-176],[x+d*132,-156],[x+d*108,-128],[x+d*56,-102]],4));g.dau(VANG,blob([[x+d*74,-130],[x+d*102,-162],[x+d*120,-162],[x+d*104,-140],[x+d*78,-122]],4),0)}
   g.dau('#23222c',rpoly([[x-58,-78],[x-62,-150],[x+62,-150],[x+58,-78]],[16]));g.dau('#23222c',rpoly([[x-34,-140],[x-38,-184],[x+38,-184],[x+34,-140]],[12]));g.net(VANG,[[x-58,-96],[x,-100],[x+58,-96]],7);if(!g.sau){g.dau('#d9363e',tron(x*1.4,-126,16),0);g.dau(VANG,canh(x*1.4,-126,13,8,.7),0);g.dau(VANG,tron(x*1.4,-166,8),0)}},
  mat:g=>{rau(g,'#2b2728');maHong(g,'#ff8b7a')}},
 duahau:{bo:'tet',ten:'Dưa hấu',ao:{m:'#4aa651',v:'#2d7a3a',t:.95,tay:.56},
  than:g=>{const T2=(...a)=>tren(g.W,...a).slice(0,2),L=a=>g.than('#2d7a3a',brush(a.map(q=>T2(...q)),12,17,12));if(g.h>=.5)for(const t of[.10,.28,.46,.64,.82])L([-1.1,-.6,-.1,.5,1.3].map((e,i)=>[t+(i%2?.02:-.01),e]));else{for(const e of[-.92,.92,-.62,.62])L([.1,.4,.7,1.05].map((t,i)=>[t,e+(i%2?.05:-.04)]));if(!g.sau){const y=g.p.than[2][1]+26;g.than('#d7f0c0',ell(0,y,92,92,0,30));g.than('#ee4b55',ell(0,y,80,80,0,30));for(const[a,b]of[[-34,-20],[0,-38],[34,-20],[-44,18],[-14,6],[16,8],[44,20],[-24,42],[8,44],[32,46]])g.than('#2a1c1c',ell(a,y+b,5,8,a*.012,12))}}},
  mu:g=>{const x=g.x;vomMu(g,'#4aa651',150,78);for(const e of[-.66,-.24,.24,.66])g.net('#2d7a3a',qc([x+e*20,-160],[x+e*96,-140],[x+e*86,-86],8),12);g.dau('#ee4b55',brush(qc([x-82,-78],[x,-96],[x+82,-78],10),13,14,13));g.dau('#6b8f3a',brush(qc([x,-158],[x+4,-184],[x+24,-188],8),9,8,6));g.dau('#3f9a45',blob([[x+4,-168],[x-26,-196],[x-52,-184],[x-36,-164]],4))}},
 cosao:{bo:'que',ten:'Cờ đỏ sao vàng',ao:{m:DO_CO,v:DO_CO,t:.90,tay:.36,co:DO_CO},
  than:g=>{if(g.h>=.5){const q=tren(g.W,.40,-.12);g.than(VANG_CO,SAO(q[0],q[1],56))}},
  sauDau:g=>{if(g.h>=.5)return;if(g.sau)return g.than(VANG_CO,SAO(0,g.p.than[2][1]+4,60));const[x,y]=F0(g);g.than(VANG_CO,SAO(x,y+62,46))},
  mu:g=>{const x=g.x;g.dau(DO_CO,brush(qc([x-108,-44],[x*1.4,-108],[x+108,-44],16),22,25,22));if(!g.sau)g.dau(VANG_CO,SAO(x*1.6,-77,14),0);else for(const d of [-1,1])g.dau(DO_CO,brush(qc([0,-70],[d*24,-50],[d*30,-10],6),16,14,12))},
  mat:g=>{if(g.sau)return;const e=g.cau(66,34);if(e[2]>.25){const w=16*e[2];g.mat(DO_CO,[[e[0]-w,e[1]-11],[e[0]+w,e[1]-11],[e[0]+w,e[1]+11],[e[0]-w,e[1]+11]]);g.mat(VANG_CO,SAO(e[0],e[1]+.5,8,e[2]))}}},
 quanho:{bo:'que',ten:'Quan họ',ao:{m:'#7b3328',v:'#5c231b',t:.97,tay:.62,co:'#f6efe0'},
  than:g=>{if(g.h<.5){if(!g.sau){const q=g.p.than[2];for(const d of [-1,1])g.than(d<0?'#3f9a6b':'#f0a63c',brush([[d*6,q[1]-24],[d*18,q[1]+26],[d*26,q[1]+84]],20,24,30))}g.than('#e76a92',vung(g.W,.76,.88,-1.4,1.4))}else{g.than('#e76a92',vung(g.W,.44,.52,-1.4,2.3));g.than('#3f9a6b',vung(g.W,.52,.58,-1.4,2.3))}},
  sauDau:g=>{if(g.sau)return;const[x,y,k]=F0(g);g.than('#f08a9b',[[x-50*k,y-26*k],[x+50*k,y-26*k],[x,y+66*k]]);g.than('#f6efe0',tron(x,y-6*k,8*k));for(let i=0;i<3;i++)g.than('#e3dfd2',brush(qc([x-(56-i*6)*k,y-(20-i*12)*k],[x,y+(34+i*16)*k],[x+(56-i*6)*k,y-(20-i*12)*k],8),3,4,3))},
  mu:g=>{const x=g.x,Y=-128;if(!g.sau)g.dau('#26212a',blob([[x-88,-60],[x-70,-104],[x,-122],[x+70,-104],[x+88,-60],[x+40,-86],[x*1.4,-62],[x-40,-86]],4));g.dau('#b98d4c',ell(x,Y+9,156,30,0,40));g.dau('#ecd6a0',ell(x,Y,156,30,0,40));for(const r of[.80,.58,.34])g.net('#d2b271',ell(x,Y,156*r,30*r,0,30).slice(0,30),3);g.dau('#b98d4c',ell(x,Y-4,32,9,0,20),0);for(const d of [-1,1]){const a=[x+d*126,Y+16];g.net('#e76a92',qc(a,[x+d*140,-60],[x+d*122,-4],10),6);g.dau('#e76a92',blob([[x+d*122-9,-8],[x+d*122+9,-8],[x+d*122+13,40],[x+d*122,46],[x+d*122-13,40]],3));g.dau('#f7c6d4',ell(x+d*122,-8,10,7,0,14),0)}},
  mat:g=>maHong(g)},
 cungdinh:{bo:'que',ten:'Cung đình Huế',ao:{m:'#1f8a86',v:VANG,t:.97,tay:.60},
  than:g=>{rai(g,[[.40,-.84,20],[.40,.84,20],[.98,-.84,21],[.98,.84,21]],[[.16,-.5,20],[.40,-.66,22],[.66,-.5,22],[.52,.06,20],[.28,.02,17]],(x,y,r)=>{g.than(VANG,tron(x,y,r));g.than('#d9483b',canh(x,y,r*.82,8,.72));g.than('#ffe9a8',canh(x,y,r*.45,5,.6))})},
  sauDau:g=>{if(g.sau)return;const[x,y,k]=F0(g),q=(a,b)=>[x+a*k,y+b*k];g.than(VANG,[q(-52,-40),q(52,-40),q(52,54),q(-52,54)]);g.than('#d9483b',[q(-46,-40),q(46,-40),q(46,48),q(-46,48)]);g.than('#f7f2e4',[q(-26,-40),q(26,-40),q(26,34),q(-26,34)]);g.than(VANG,[q(-3,34),q(3,34),q(3,120),q(-3,120)]);for(const d of [-1,1])for(const v of[-4,26])g.than(VANG,canh(...q(d*36,v),8*k,6,.6))},
  mu:g=>{const x=g.x,V=(r0,r1,m,v=1)=>{const L=[];for(let i=0;i<=16;i++){const a=PI*1.06+i/16*PI*.88;L.push([x+cos(a)*r1*1.02,-46+sin(a)*r1*.94])}for(let i=16;i>=0;i--){const a=PI*1.06+i/16*PI*.88;L.push([x+cos(a)*r0*.9,-46+sin(a)*r0*.66])}g.dau(m,L,v)};V(78,136,'#173f73');for(const r of[124,112,100,90])V(r-3,r+1,'#3d74b8',0);if(!g.sau){g.dau(VANG,canh(x*1.3,-158,17,8,.7));g.dau('#d9483b',tron(x*1.3,-158,6),0);for(const d of [-1,1])g.dau(VANG,canh(x*1.2+d*52,-140,11,6,.65),0)}},
  mat:g=>maHong(g)},
 bodoi:{bo:'que',ten:'Bộ đội',ao:{m:'#66804a',v:'#54693c',t:.92,tay:.64,co:'#54693c'},
  than:g=>{if(g.h<.5){g.than('#6b4526',vung(g.W,.74,.86,-1.4,1.4));if(!g.sau){const q=tren(g.W,.80,0);g.than(VANG,rpoly([[q[0]-14,q[1]-13],[q[0]+14,q[1]-13],[q[0]+14,q[1]+13],[q[0]-14,q[1]+13]],[4]));for(const d of [-1,1]){const p=tren(g.W,.42,d*.60);g.than('#54693c',rpoly([[p[0]-20,p[1]-12],[p[0]+20,p[1]-12],[p[0]+18,p[1]+18],[p[0]-18,p[1]+18]],[5]))}}}else{g.than('#6b4526',vung(g.W,.50,.58,-1.4,2.3));const p=tren(g.W,.24,-.1);g.than('#54693c',rpoly([[p[0]-22,p[1]-14],[p[0]+22,p[1]-14],[p[0]+20,p[1]+20],[p[0]-20,p[1]+20]],[5]))}},
  sauDau:g=>{if(g.sau)return;const[x,y,k]=F0(g);for(const d of [-1,1]){g.than('#d9363e',[[x+d*16*k,y-4*k],[x+d*44*k,y-16*k],[x+d*48*k,y+4*k],[x+d*22*k,y+18*k]]);g.than(VANG_CO,SAO(x+d*33*k,y+1*k,6*k))}},
  mu:g=>{const x=g.x;g.dau('#54693c',ell(x,-86,122,25,0,36));vomMu(g,'#66804a',150,80,-88);g.net('#54693c',qc([x-80,-96],[x,-82],[x+80,-96],10),9);if(!g.sau){g.dau(DO_CO,tron(x*1.5,-124,17),0);g.dau(VANG_CO,SAO(x*1.5,-123,13),0)}}},
 hocsinh:{bo:'que',ten:'Học sinh',ao:{m:'#ffffff',v:'#dfe6f0',t:.88,tay:.40,co:'#ffffff'},
  sauThan:g=>{if(g.h>=.5){const q=tren(g.W,.34,-1.02);g.ngoai('#2f6db3',rpoly([[q[0]-58,q[1]+34],[q[0]-54,q[1]-46],[q[0]+38,q[1]-50],[q[0]+46,q[1]+34]],[18]));g.ngoai('#ffc93c',rpoly([[q[0]-34,q[1]-12],[q[0]-32,q[1]-36],[q[0]+16,q[1]-38],[q[0]+18,q[1]-12]],[7]))}},
  than:g=>{if(g.h<.5){if(!g.sau)for(const d of [-1,1]){const a=tren(g.W,.28,d*.86),b=tren(g.W,.86,d*.94);g.than('#2f6db3',brush([[a[0],a[1]],[(a[0]+b[0])/2-d*4,(a[1]+b[1])/2],[b[0],b[1]]],17,17,17))}}else g.than('#2f6db3',vung(g.W,.13,.20,-1.4,.7))},
  sauDau:g=>{const[x,y,k]=F0(g);if(g.sau){if(g.h<.5){const y=g.p.than[2][1]-14;g.than('#2f6db3',rpoly([[-64,y-54],[64,y-54],[70,y+74],[-70,y+74]],[24]));g.than('#ffc93c',rpoly([[-40,y+12],[40,y+12],[40,y+56],[-40,y+56]],[9]))}return}for(const d of [-1,1]){g.than('#e02b3c',blob([[x+d*4*k,y+6*k],[x+d*52*k,y-24*k],[x+d*64*k,y-10*k],[x+d*30*k,y+22*k]],3));g.than('#e02b3c',[[x+d*2*k,y+10*k],[x+d*16*k,y+10*k],[x+d*36*k,y+66*k],[x+d*14*k,y+72*k]])}g.than('#b91c2e',tron(x,y+12*k,11*k))},
  mat:g=>kinhTron(g,'#3b3f4a',1)},
 xeom:{bo:'que',ten:'Xe ôm',ao:{m:'#2f9e63',v:'#1f7a4a',t:.93,tay:.66,co:'#1f7a4a'},
  than:g=>{if(g.h<.5){g.than('#e9f4ec',vung(g.W,.52,.62,-1.4,1.4));if(!g.sau)g.than('#1f7a4a',[[-3,-400],[3,-400],[3,0],[-3,0]])}else for(const t of[.20,.62])g.than('#e9f4ec',vung(g.W,t,t+.07,-1.4,2.3))},
  mu:g=>{const x=g.x;for(const d of [-1,1])if(!g.sau)g.net('#26262d',qc([x+d*96,-54],[d*108,20],[d*50,98],10),6);g.dau('#2f9e63',blob([[x-108,-50],[x-106,-100],[x-66,-146],[x,-160],[x+66,-146],[x+106,-100],[x+108,-50],[x+60,-70],[x,-78],[x-60,-70]],5));g.dau('#ffffff',brush(qc([x-100,-92],[x,-134],[x+100,-92],12),11,13,11),0);if(!g.sau)g.dau('#26262d',blob([[x*1.3-78,-68],[x*1.3,-92],[x*1.3+78,-68],[x*1.3+62,-52],[x*1.3,-68],[x*1.3-62,-52]],4))}},
 banpho:{bo:'que',ten:'Bán phở',ao:{m:'#fbfaf6',v:'#d7dde6',t:.92,tay:.50,co:'#d9363e'},
  than:g=>{if(g.h<.5){if(!g.sau){const y=g.p.than[2][1];g.than('#3c6ea5',rpoly([[-74,y-6],[74,y-6],[84,y+110],[-84,y+110]],[12]));for(const a of[-48,-24,0,24,48])g.than('#6f9bcb',[[a-3,y-2],[a+3,y-2],[a*1.1+3,y+110],[a*1.1-3,y+110]])}else g.than('#3c6ea5',vung(g.W,.72,.80,-1.4,1.4))}else{g.than('#3c6ea5',vung(g.W,.06,.62,.36,2.3));g.than('#3c6ea5',vung(g.W,.48,.54,-1.4,.5))}},
  sauDau:g=>{if(g.sau)return;const[x,y,k]=F0(g);for(const d of [-1,1])g.than('#d9363e',blob([[x,y+8*k],[x+d*30*k,y+14*k],[x+d*26*k,y+44*k],[x+d*8*k,y+26*k]],3));g.than('#a8202c',tron(x,y+10*k,9*k))},
  mu:g=>{const x=g.x;for(const[a,b,r]of[[-44,-140,34],[44,-140,34],[0,-158,42],[-20,-128,30],[22,-128,30]])g.dau('#e9edf3',tron(x+a,b,r));g.dau('#e9edf3',rpoly([[x-56,-78],[x-60,-126],[x+60,-126],[x+56,-78]],[8]));for(const a of[-32,-10,12,34])g.net('#c9d1dd',[[x+a,-88],[x+a*1.05,-104],[x+a*1.05,-118]],4)}}});
DO.bamien.bo='que';

/* ---------- dựng thành danh sách hình: [{m:màu, p:điểm}], vẽ từ dưới lên ---------- */
// o.vien: bề dày viền trắng, o.net: bề dày nét trắng bên trong (đơn vị hình mẫu)
const ANH={};   // hình của bộ đồ tự may: tên → Cairo.ImageSurface (GNOME) hoặc ảnh (trình duyệt)
function build(ch,p,o={}){
  const beo=ch=='beo',A=beo?MAU[o.mau]||MAU.den:0,K=beo?{...C[ch],den:A.than,vang:A.mat,hong:A.hong}:C[ch],NET=beo?A.net:W1,NGUOI=beo?'#000000':K.den,nho=o.h>8,kk=nho?4:6,vien=o.vien??5,net=o.net??2.6,parts=[],done=[],flat=Q=>p.dat>.5?Q.map(q=>[q[0],min(q[1],0),q[2]]):Q;
  const under=q=>done.some(d=>d.disc?d.disc.some(c=>{const x=q[0]-c[0],y=q[1]-c[1],r=c[2]-1.2;return r>0&&x*x+y*y<r*r}):inside(q,d.pts));
  // nét trắng: đoạn viền của phần này nằm đè lên phần đã vẽ
  const seps=(pts,wt)=>{const n=pts.length,on=pts.map(q=>wt(q)>0&&under(q)),L=[];if(on.every(x=>!x))return L;let s=on.findIndex((x,i)=>x&&!on[(i+n-1)%n]);if(s<0)s=0;let run=[];for(let i=0;i<=n;i++){const j=(s+i)%n;if(i<n&&on[j])run.push([pts[j][0],pts[j][1],wt(pts[j])]);else{if(run.length>3)L.push(brush(run,net*.4,net,net*.4));run=[]}}return L};
  // thân, chân, đuôi hoà thành một khối; nét trắng của chân và đuôi vẽ lên trên
  const legs=['st','sp','tt','tp'].map(k=>({s:p[k].s,T:tube(p[k].n,{k:kk})})),T=tube(p.duoi,{k:kk}),W=tube(p.than,{k:kk+1});
  const BU=beo&&tube(p.bung,{k:4}),THAN=skin([W.disc,...(beo?[BU.disc]:[]),...legs.map(l=>l.T.disc),T.disc],p.dat>.5,beo?[1,22,30,30,30,30,10]:[1,14,14,14,14,14],o.h,o.h>8?2:5);for(const Q of THAN)parts.push({m:K.den,p:Q,v:1,c:1});
  const hoa=beo&&(A.lung||A.van),them=(m,q)=>parts.push({m,p:q,k:THAN});if(hoa&&A.tat){let co=0;for(const l of legs)if(l.s<=.05){co=1;them(A.tat,khuc(l.T.disc,.74,1.04))}if(co){them(A.than,W.pts);them(A.than,BU.pts)}}if(hoa)hoaThan(A,W.disc,T.disc,p,them);
  const mac=beo&&DO[o.do]||null,ao=mac&&mac.ao,h=p.huong,g=mac&&{p,A,h,ao,lat:o.lat<0?-1:1,THAN,W:W.disc,sau:cos(p.mat.nx*.40+(p.dau.q||0))<.12,Y:q=>{const H=p.dau,x=q[0]*H.sx,y=q[1]*H.sy;return[H.x+x*cos(H.r)-y*sin(H.r),H.y+x*sin(H.r)+y*cos(H.r)]},than0:(m,q)=>parts.push({m,p:q}),than:(m,q)=>parts.push({m,p:q,k:THAN}),ngoai:(m,q)=>parts.push({m,p:q,v:1}),
    // hình người dùng đưa vào: a={kho tên hình trong ANH, w,h cỡ, x,y chỗ đặt, g góc, vien đường viền}; T các phép dời, xoay, co giãn; k khung cắt
    hinh:(a,T,k)=>{const V=[...T,['t',a.x,a.y],['r',a.g||0],['s',a.w,a.h]],F=q=>V.reduceRight((q,[t,x,y])=>t=='t'?[q[0]+x,q[1]+y]:t=='s'?[q[0]*x,q[1]*y]:[q[0]*cos(x)-q[1]*sin(x),q[0]*sin(x)+q[1]*cos(x)],q),khung=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];if(!k)for(const q of a.vien||[khung])parts.push({m:null,p:q.map(F),v:1});parts.push({m:null,p:khung.map(F),k,anh:a.kho,T:V})}};
  if(mac){const a=p.than[0],b=p.than[3],Y=p.dat>.5?-13:b[1]+72,ngang=(y0,y1)=>[[-500,y0-20],[0,y0],[500,y0-20],[500,y1-20],[0,y1],[-500,y1-20]],ngan=h>.5&&hypot(a[0]-b[0],a[1]-b[1])<95,t1=ngan?1.4:ao.t,w=.065,e0=ngan?-3:-1.45,e1=ngan?3:2.3;const dx=p.than[1][0]-p.dau.x,dy=p.than[1][1]-p.dau.y,d=hypot(dx,dy)||1;g.D=[dx/d,dy/d];
    if(mac.sauThan&&!ngan)mac.sauThan(g);if(ao.m)g.than(ao.m,h<.5?ngang(-900,Y):vung(W.disc,-.15,t1,e0,e1));if(!ngan){if(ao.m)g.than(ao.v,h<.5?ngang(Y-15,Y):vung(W.disc,t1-w,t1,e0,e1));mac.than&&mac.than(g)}
    if(p.duoiTruoc<=.5){them(A.than,khuc(T.disc,.10,1.03));hoaDuoi(A,T.disc,them)}}
  if(p.xu>.5)for(const[N,k]of[[p.duoi,5],[p.than,5]])parts.push({m:K.den,p:flat(tube(N,{fur:p.xu,k}).pts),v:1});
  if(beo)for(const g of p.ngan)if(g.s>.1)parts.push({m:NET,p:brush(qc(...g.n,8),net*.3,net*g.s,net*.3),k:THAN});done.push({disc:W.disc});if(beo)done.push({disc:BU.disc});const line=(T,s,a,b)=>{for(const q of seps(T.pts,q=>(q[2]??1)>a?s*ease(((q[2]??1)-a)/b)*(p.dat>.5?ease((-q[1]-7)/9):1):0))parts.push({m:NET,p:q})};
  for(const[i,l]of legs.entries()){if(ao&&ao.m){const L=l.T.disc,u=i<2?.62:h>.5&&l.s<.05?max(ao.tay,.62):ao.tay,a=L[0],b=L[L.length-1];if(hypot(a[0]-b[0],a[1]-b[1])>24&&(i>1||p.dat<.5||b[1]>-90)){g.than(A.than,khuc(L,u,1.05));if(i>1){g.than(ao.m,khuc2(L,.04,max(.2,u-.12),1.06));g.than(ao.v,bang(L,u-.05,u+.10,-1.12,1.12))}}}else if(hoa&&l.s>.05)hoaChan(A,l.T.disc,them);if(l.s>.05)line(l.T,l.s,.30,.3);done.push({disc:l.T.disc})}if(hoa&&p.duoiTruoc>.5)hoaDuoi(A,T.disc,them);if(p.duoiTruoc>.5)line(T,1,.12,.2);done.push({disc:T.disc});
  if(mac){const r=98,q=[p.dau.x+g.D[0]*34,p.dau.y+g.D[1]*34];g.C=[p.dau.x+g.D[0]*128,p.dau.y+g.D[1]*128];if(ao.co)g.than(ao.co,ell(q[0],q[1],r,r,0,36));mac.sauDau&&mac.sauDau(g)}
  // đầu
  const H=p.dau,c=cos(H.r),s=sin(H.r),X=q=>{const x=q[0]*H.sx,y=q[1]*H.sy;return[H.x+x*c-y*s,H.y+x*s+y*c]},ear0=(Q,k)=>{const g=K.tai.goc[k],a=p.tai[k],ca=cos(a),sa=sin(a);return Q.map(q=>{const x=q[0]-g[0],y=q[1]-g[1];return[g[0]+x*ca-y*sa,g[1]+x*sa+y*ca]})};
  // mèo béo: đầu coi như quả cầu, mắt mũi và mảng màu trượt trên mặt cầu, hai tai trượt ngược lại
  const quay=beo?p.mat.nx*.40+(H.q||0):0,cq=cos(quay),sq=sin(quay),lm=o.lat<0?-1:1,cau=(x,y,th=quay)=>{const R=114*sqrt(max(.2,1-(y/132)*(y/132)));if(abs(x)>=R)return[x,y,0];const a=clamp(Math.asin(x/R)+th,-3.1,3.1);return[R*(abs(a)>PI/2?(a>0?1:-1):sin(a)),y,cos(a)]};
  const ear=!beo?ear0:(Q,k)=>ear0(Q,k).map(q=>[q[0]*(abs(cq)<.25?(cq<0?-.25:.25):cq)-24*sq,q[1]]);
  const sk=blob(K.dau,nho?4:7),eL=beo?rpoly(ear(K.tai.l,'l'),K.tai.bo):blob(ear(K.tai.l,'l'),nho?3:6),eR=beo?rpoly(ear(K.tai.r,'r'),K.tai.bo):blob(ear(K.tai.r,'r'),nho?3:6);
  const hs=[],hp=[[eL,[sk]],[eR,[sk]],[sk,[eL,eR]]];
  // ria mèo gầy: nét đen vươn ra ngoài
  if(!beo){const R=[[[-84,42],[-108,52],[-132,64]],[[-74,50],[-96,70],[-114,92]],[[-60,55],[-74,78],[-86,98]],[[84,28],[112,26],[142,30]],[[84,38],[110,42],[138,54]],[[80,46],[100,56],[122,76]]];R.forEach((q,i)=>{const dx=p.mat.nx*5,dy=p.mat.ny*6,e=[q[2][0]+dx*.6,q[2][1]+dy*.6+(p.ria||0)*2.5];parts.push({m:K.den,p:brush(qc([q[0][0]+dx,q[0][1]+dy],[q[1][0]+dx*.8,q[1][1]+dy*.8],e).map(X),6.5,i==3?3.4:5,2),v:.55})})}
  for(const[ii,[P,O]]of hp.entries()){if(ii<2&&mac&&mac.trum)continue;const w=P.map(X);for(const q of seps(w.map((v,i)=>[v[0],v[1],O.some(z=>inside(P[i],z))?0:1]),q=>q[2]))hs.push(q);parts.push({m:ii<2&&beo&&A.tai2?A.tai2[(ii==1)==(lm>0)?'r':'l']:K.den,p:w,v:1});
    if(ii==2&&beo){const k=[w],sau=cq<0,tq=sau?quay-PI*(quay>0?1:-1):quay,ly=p.mat.ny*15*(sau?0:1),C3=q=>{const e=cau(q[0]*lm*(sau?-1:1),q[1],tq);return X([e[0],e[1]+ly*.6])};for(const[m,q]of A.dau||[])parts.push({m,p:blob(q,4).map(C3),k});if(A.sang&&cq>.1)parts.push({m:A.sang,p:ell(-2,58,46,36,0,20).map(q=>{const e=cau(...q);return X([e[0],e[1]+ly])}),k});for(const[q,b]of A.soc||[])parts.push({m:A.vanMau,p:brush(qc(...q,6),b,b*.9,b*.15).map(C3),k})}}
  for(const q of hs)parts.push({m:NET,p:q});
  const put=(m,Q)=>parts.push({m,p:Q.map(X)}),M=p.mat,vang1=K.vang;
  if(mac){Object.assign(g,{x:114*sq*.3,cq:max(.05,cq),sau:cq<.12,cau,X,dau:(m,q,v=1)=>parts.push({m,p:q.map(X),v}),mat:put,net:(m,q,w)=>put(m,brush(q,w*.7,w,w*.7))});if(mac.trum)mac.trum(g)}
  if(beo){if(cq>.12&&!(mac&&mac.trum)){put(K.hong,rpoly(ear(K.tai.trong.l,'l'),[6]));put(K.hong,rpoly(ear(K.tai.trong.r,'r'),[6]))}
    const fy=M.ny*15,tilt=M.nx*-.10;
    const choang=M.hoa>.5;
    for(const d of [-1,1]){const e0=cau(d*(choang?33:29),-3+M.nx*d*-5),hep=min(1.06,e0[2]/.966),vang=A.mat2&&d*lm>0?A.mat2:vang1;if(hep<.16)continue;
      if(choang){const R=26;if(A.nham)put(A.nham,ell(e0[0],e0[1]+fy,R*hep+2.6,R+2.6));put(vang,ell(e0[0],e0[1]+fy,R*hep,R));const L=[];for(let i=0;i<=30;i++){const u=i/30,a=u*TAU*1.75+M.quay*d,q=2+u*19;L.push([e0[0]+cos(a)*q*hep,e0[1]+fy+sin(a)*q])}put(NGUOI,brush(L,4.6,6,4.6));continue}
      const e=[e0[0],e0[1]+fy],F=(x,y)=>[e[0]+(x-d*29)*hep,e[1]+y];if(M.mo<.18){const u=M.vui>=0?-1:1;put(A.nham||vang,brush(qc(F(d*29-17,-u*5),F(d*29,u*21),F(d*29+17,-u*5),12),3,7,3))}
      else{const ry=20.5*min(1.12,M.mo),rx=17*(M.mo>1?1.05:1)*hep;if(A.nham)put(A.nham,ell(...e,rx+2.4,ry+2.4,tilt+.12));put(vang,ell(...e,rx,ry,tilt+.12));put(NGUOI,ell(e[0]+sq*2,e[1],max(2,rx-5.6),max(2,ry-5.6),tilt+.12));if(M.mo>.4)put('#ffffff',ell(e[0]+5+M.nx*1.5,e[1]-6.5*min(1,M.mo),3.3,4.6,.3,16))}}
    const n=cau(-1,27),m=cau(-1,58),k=.95;n[1]+=fy;m[1]+=fy*1.1;n[0]*=1.06;if(cq>.2){put(K.hong,blob([[0,-3],[6,-6],[11,-3],[8,3],[2,8],[-2,8],[-8,3],[-11,-3],[-6,-6]].map(q=>[n[0]+q[0]*k*cq,n[1]+q[1]*k]),4));
    if(M.mieng>.05){put('#8d3d52',ell(m[0],m[1],17,24*M.mieng));put('#e08a9d',ell(m[0],m[1]+9*M.mieng,11,12*M.mieng));put('#ffffff',[[m[0]-10,m[1]-17*M.mieng],[m[0]-4,m[1]-20*M.mieng],[m[0]-6,m[1]-8*M.mieng]]);put('#ffffff',[[m[0]+10,m[1]-17*M.mieng],[m[0]+4,m[1]-20*M.mieng],[m[0]+6,m[1]-8*M.mieng]])}}
    if(M.luoi>.1&&cq>.2){const d=M.luoi,x=m[0],y=m[1]-9;put(NET,blob([[x-12,y],[x+12,y],[x+13,y+17*d],[x,y+31*d],[x-13,y+17*d]],4));put('#ff8fa3',blob([[x-9,y+1],[x+9,y+1],[x+10,y+15*d],[x,y+27*d],[x-10,y+15*d]],4))}
    if(mac){if(mac.mat){g.cau=(x,y)=>{const e=cau(x,y);return[e[0],e[1]+fy,e[2]]};mac.mat(g);g.cau=cau}mac.mu&&mac.mu(g)}
    // tay đưa lên mặt, đuôi vòng ra trước: vẽ sau cùng, có nét viền riêng cho tách khỏi mặt
    if(cq>0)for(const kk_ of ['vong','tay']){const l=p[kk_];if(!(l.s>.35))continue;const T=tube(l.n,{k:kk}),k=[T.pts],m=(m,q)=>parts.push({m,p:q,k}),D=T.disc,e=l.n.at(-1),b=l.n.at(-2),h=hypot(e[0]-b[0],e[1]-b[1])||1,ux=(e[0]-b[0])/h,uy=(e[1]-b[1])/h;parts.push({m:A.than,p:T.pts,v:1});
      if(kk_=='vong'){if(hoa)hoaDuoi(A,D,m)}else{if(hoa)hoaChan(A,D,m);if(ao&&ao.m){m(ao.m,khuc2(D,-.02,.40,1.08));m(ao.v,bang(D,.34,.44,-1.15,1.15))}}{const n=T.pts.length,i0=T.pts.findIndex((q,i)=>(q[2]??1)>.2&&!((T.pts[(i+n-1)%n][2]??1)>.2)),L=[];for(let i=0;i<n;i++){const q=T.pts[(i0+i)%n];if(!((q[2]??1)>.2))break;L.push([q[0],q[1],ease(((q[2]??1)-.2)/.25)])}if(L.length>3)parts.push({m:NET,p:brush(L,net*.4,net*1.15,net*.4)})}
      if(kk_=='tay'){for(const d of[-1,1]){const x=e[0]-uy*d*8,y=e[1]+ux*d*8;parts.push({m:NET,p:brush([[x+ux*e[2]*.9,y+uy*e[2]*.9],[x+ux*e[2]*.35,y+uy*e[2]*.35]],net*.9,net*.9,net*.4)})}}}
    // hai bàn chân sau chìa ra trước, thấy đệm thịt hồng
    if(choang)for(const k of ['st','sp']){const q=p[k].n[2],d=k=='st'?-1:1,g=d*.22,F=(x,y)=>[q[0]+x*cos(g)-y*sin(g),q[1]+x*sin(g)+y*cos(g)],vong=(x,y,a,b)=>ell(0,0,a,b,0,18).map(e=>F(x+e[0],y+e[1]));parts.push({m:NET,p:vong(0,0,29+net*.8,31+net*.8)},{m:K.den,p:vong(0,0,29,31)},{m:K.hong,p:vong(0,8,13,10)});for(const e of [-1,0,1])parts.push({m:K.hong,p:vong(e*13,e?-8:-14,5.4,6.4)})}
    if(choang)for(let i=0;i<4;i++){const a=M.quay*.55+i*TAU/4,sau=sin(a),x=cos(a)*112,y=-138+sau*22,q=15+sau*4,Q=[];for(let j=0;j<10;j++){const g=j*PI/5-PI/2+a*.6,e=j%2?q*.48:q;Q.push([x+cos(g)*e,y+sin(g)*e])}parts.push({m:i%2?'#ffe08a':'#ffc22e',p:Q.map(X),v:.8})}
  }else{const w=net*1.15,vang=vang1;put('#ffffff',brush(qc([-83,-12],[-76,-42],[-46,-63]),w*.3,w,w*.3));put('#ffffff',brush(qc([46,-68],[74,-52],[83,-20]),w*.3,w,w*.3));
    const fx=M.nx*5,fy=M.ny*6;for(const d of [-1,1]){const o=M.mo,E=[[-3,16],[-5,-8],[-16,-34],[-31,-44],[-48,-36],[-61,-12],[-68,16],[-66,23],[-46,22],[-24,18],[-10,20]].map(q=>[-d*q[0]*(d<0?1:1)*1,q[1]]).map(q=>[q[0]+fx,20-(20-q[1])*min(1.08,max(o,.001))+fy]);
      if(o<.15){const u=M.vui>=0?-1:1;put(vang,brush(qc([d*62+fx,4-u*2+fy],[d*35+fx,4+u*24+fy],[d*9+fx,4-u*2+fy],12),2.5,6.5,2.5))}
      else{put(vang,blob(E,5));if(M.gian>.5)put(K.den,[[d*-2+fx,-60],[d*76+fx,-62],[d*74+fx,-34],[d*6+fx,0+fy-8]]);const px=d*29+M.nx*13+fx*.5,py=-2+M.ny*11+fy;put(K.den,ell(px,py,M.gian>.5?4.2:6,min(8.4,8.4*o*1.2),.05,18));put('#ffffff',ell(px+.8,py-3,1.9,2.6,0,12))}}
    if(M.mieng>.05){put('#8d3d52',blob([[-15+fx,34],[0+fx,31],[15+fx,34],[11+fx,34+20*M.mieng],[0+fx,34+25*M.mieng],[-11+fx,34+20*M.mieng]],5));put('#ffffff',[[-11+fx,34],[-5+fx,33],[-8+fx,44]]);put('#ffffff',[[11+fx,34],[5+fx,33],[8+fx,44]])}
    put(vang,rpoly([[-8+fx,14+fy],[8+fx,14+fy],[0+fx,24+fy]],[4]))}
  if(p.dy){const D=q=>q.map(a=>[a[0],a[1]+p.dy]),Z=new Map();for(const q of parts){q.p=D(q.p);if(q.T)q.T=[['t',0,p.dy],...q.T];if(q.k){if(!Z.has(q.k))Z.set(q.k,q.k.map(D));q.k=Z.get(q.k)}}}return{parts,vien,mv:beo?A.vien:W1}}
function paint(ctx,ch,p,o={}){const{parts,vien,mv}=build(ch,p,o),path=(q,c,noi)=>{if(!noi)ctx.beginPath();if(c){const n=q.length,m=i=>[(q[i%n][0]+q[(i+1)%n][0])/2,(q[i%n][1]+q[(i+1)%n][1])/2];ctx.moveTo(...m(n-1));for(let i=0;i<n;i++){const b=m(i);ctx.quadraticCurveTo(q[i][0],q[i][1],b[0],b[1])}}else q.forEach((a,i)=>i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1]));ctx.closePath()};ctx.lineJoin='round';
  if(vien>0){ctx.strokeStyle=ctx.fillStyle=mv;for(const q of parts)if(q.v){ctx.lineWidth=vien*2*q.v;path(q.p,q.c);ctx.stroke()}}
  let g=null;for(const q of parts){if(q.k!=g){if(g)ctx.restore();g=q.k;if(g){ctx.save();ctx.beginPath();for(const w of g)path(w,1,1);ctx.clip()}}if(!q.m){if(q.anh&&ANH[q.anh]){ctx.save();for(const[t,x,y]of q.T)t=='t'?ctx.translate(x,y):t=='s'?ctx.scale(x,y):ctx.rotate(x);ctx.drawImage(ANH[q.anh],-.5,-.5,1,1);ctx.restore()}continue}ctx.fillStyle=q.m;path(q.p,q.c);ctx.fill()}if(g)ctx.restore()}
// xoay cả người quanh trục đứng: m=1 nhìn ngang, 0 quay mặt thẳng ra ngoài. Mỗi khúc có chiều sâu riêng nên quay như vật có khối
function xoayNguoi(p,m){const k=min(1,abs(m));if(k>.995)return p;const n=sqrt(1-k*k),h=p.huong,X=(q,d)=>{const x=q[0],y=q[1],a=h*n;return[mix(x,x*k+d*n,h),min(y,y+a*(x-110)*.12),q[2]*(1+a*x*.0005)]},L=(l,d)=>({n:l.n.map(q=>X(q,d)),s:max(l.s,d&&abs(d)<55?h*n:0)}),D=q=>[q[0]*mix(k*.9+.1,k,h),q[1]-h*n*14,q[2]];
  return{...p,than:p.than.map(q=>X(q,0)),bung:p.bung.map(q=>X(q,0)),tt:L(p.tt,-52),tp:L(p.tp,52),tay:{n:p.tay.n.map(q=>X(q,40)),s:p.tay.s},vong:{n:p.vong.n.map(q=>X(q,40)),s:p.vong.s},st:L(p.st,-72),sp:L(p.sp,72),duoi:p.duoi.map(D),ngan:p.ngan.map(g=>({n:g.n,s:g.s*(h?ease((k-.6)/.4):1)})),dau:{...p.dau,x:mix(p.dau.x,p.dau.x*k,h),y:p.dau.y+h*n*20,r:p.dau.r*mix(1,k,h)},mat:{...p.mat,nx:p.mat.nx*mix(1,k,h)}}}
// soi gương một dáng
function guong(p){const N=L=>L.map(q=>[-q[0],q[1],q[2]]),g=k=>({n:N(p[k].n),s:p[k].s});return{...p,than:N(p.than),duoi:N(p.duoi),bung:N(p.bung),ngan:p.ngan.map(g=>({n:g.n.map(q=>[-q[0],q[1]]),s:g.s})),tt:g('tt'),tp:g('tp'),st:g('st'),sp:g('sp'),tay:g('tay'),vong:g('vong'),dau:{...p.dau,x:-p.dau.x,r:-p.dau.r},mat:{...p.mat,nx:-p.mat.nx},tai:{l:-p.tai.r,r:-p.tai.l}}}
const RGB={};function cairo(cr,ch,p,o={}){const{parts,vien,mv}=build(ch,p,o),mau=m=>{const c=RGB[m]??=[1,3,5].map(i=>parseInt(m.slice(i,i+2),16)/255);cr.setSourceRGB(...c)},path=(q,c,noi)=>{const n=q.length;if(!noi)cr.newPath();if(c){let ax=(q[n-1][0]+q[0][0])/2,ay=(q[n-1][1]+q[0][1])/2;cr.moveTo(ax,ay);for(let i=0;i<n;i++){const a=q[i],d=q[(i+1)%n],bx=(a[0]+d[0])/2,by=(a[1]+d[1])/2;cr.curveTo(ax+(a[0]-ax)*.6667,ay+(a[1]-ay)*.6667,bx+(a[0]-bx)*.6667,by+(a[1]-by)*.6667,bx,by);ax=bx;ay=by}}else{cr.moveTo(q[0][0],q[0][1]);for(let i=1;i<n;i++)cr.lineTo(q[i][0],q[i][1])}cr.closePath()};
  cr.setLineJoin(1);if(vien>0){mau(mv);for(const q of parts)if(q.v){cr.setLineWidth(vien*2*q.v);path(q.p,q.c);cr.stroke()}}
  let l='',g=null;for(const q of parts){if(q.p.length<3)continue;if(q.k!=g){if(g){cr.restore();l=''}g=q.k;if(g){cr.save();cr.newPath();for(const w of g)path(w,1,1);cr.clip()}}if(!q.m){const s=q.anh&&ANH[q.anh];if(s){cr.save();for(const[t,x,y]of q.T)t=='t'?cr.translate(x,y):t=='s'?cr.scale(x,y):cr.rotate(x);cr.scale(1/s.getWidth(),1/s.getHeight());cr.setSourceSurface(s,-s.getWidth()/2,-s.getHeight()/2);cr.paint();cr.restore();l=''}continue}if(q.m!=l)mau(l=q.m);path(q.p,q.c);cr.fill()}if(g)cr.restore()}
function svg(ch,p,box,o={}){const{parts,vien,mv}=build(ch,p,o),f=(x,y)=>x.toFixed(1)+' '+y.toFixed(1),d=({p:q,c})=>{const n=q.length,m=i=>f((q[i%n][0]+q[(i+1)%n][0])/2,(q[i%n][1]+q[(i+1)%n][1])/2);return(c?'M'+m(n-1)+q.map((a,i)=>'Q'+f(...a)+' '+m(i)).join(''):'M'+q.map(a=>f(a[0],a[1])).join('L'))+'Z'};return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}">`+(vien>0?`<g fill="${mv}" stroke="${mv}" stroke-linejoin="round">`+parts.filter(q=>q.v).map(q=>`<path stroke-width="${(vien*2*q.v).toFixed(1)}" d="${d(q)}"/>`).join('')+'</g>':'')+(()=>{const G=[];let t='';for(const q of parts){let c='';if(q.k){let i=G.indexOf(q.k);if(i<0){i=G.push(q.k)-1;t+=`<clipPath id="k${i}"><path d="${q.k.map(w=>d({p:w,c:1})).join('')}"/></clipPath>`}c=` clip-path="url(#k${i})"`}if(q.m)t+=`<path fill="${q.m}"${c} d="${d(q)}"/>`}return t})()+'</svg>'}
for(const k of['de','than','dau','tuat','hoi']){const v=DO[k];delete DO[k];DO[k]=v}   // xếp con giáp đúng thứ tự Tý, Sửu, Dần...
return{ANH,H:{tren,vung,ell,blob,rpoly,brush,qc,tron,canh,HOA5,SAO,traiTim:(x,y,r)=>blob([[x,y+r],[x-r*.95,y+r*.05],[x-r*.9,y-r*.7],[x-r*.3,y-r*.8],[x,y-r*.35],[x+r*.3,y-r*.8],[x+r*.9,y-r*.7],[x+r*.95,y+r*.05]],4),xuong:(x,y,r)=>[ell(x-r*.7,y-r*.3,r*.38,r*.38,0,12),ell(x-r*.7,y+r*.3,r*.38,r*.38,0,12),ell(x+r*.7,y-r*.3,r*.38,r*.38,0,12),ell(x+r*.7,y+r*.3,r*.38,r*.38,0,12),[[x-r*.75,y-r*.27],[x+r*.75,y-r*.27],[x+r*.75,y+r*.27],[x-r*.75,y+r*.27]]]},C,MAU,DO,xoayNguoi,TEN,CHU_KY,blend,build,paint,cairo,svg,guong,BET,NHUN,BAY,DAP,wave,dang:(ch,a,t)=>C[ch].dt[a](t)}})();

export default MEO2D;
