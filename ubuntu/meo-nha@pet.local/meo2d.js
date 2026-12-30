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
   lung: mảng trên thân [màu, chỗ dọc sống lưng 0..1, dài, rộng, bên hông nào khi ngồi] · van: vằn thân, đuôi · duoi: khúc đuôi [màu, từ] */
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
const D0={dau:{x:0,y:-200,r:0,sx:1,sy:1},mat:{mo:1,vui:0,nx:0,ny:0,mieng:0,gian:0,hoa:0,quay:0},tai:{l:0,r:0},xu:0,dy:0,dat:1,ria:0,duoiTruoc:0,huong:1};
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
C.beo.them={RINH,VOT,NEM,XOAI};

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
  if(p.duoiTruoc<=.5)hoaDuoi(A,T,them)}
const dau2=(m,T,them)=>{const q=T[T.length-1];them(m,ell(q[0],q[1],q[2]*1.12,q[2]*1.12,0,16))};
function hoaDuoi(A,T,them){for(const[m,a]of A.duoi||[]){them(m,khuc(T,a));if(a>.6)dau2(m,T,them)};if(A.van){for(const t of A.van.duoi)them(A.vanMau,bang(T,t-.032,t+.032));them(A.vanMau,khuc(T,A.van.ngon));dau2(A.vanMau,T,them)}}
// chân nằm trước thân: phủ lại màu lông cho khỏi dính mảng của thân
const hoaChan=(A,D,them)=>them(A.than,khuc(D,.45,1.02));

/* ---------- dựng thành danh sách hình: [{m:màu, p:điểm}], vẽ từ dưới lên ---------- */
// o.vien: bề dày viền trắng, o.net: bề dày nét trắng bên trong (đơn vị hình mẫu)
function build(ch,p,o={}){
  const beo=ch=='beo',A=beo?MAU[o.mau]||MAU.den:0,K=beo?{...C[ch],den:A.than,vang:A.mat,hong:A.hong}:C[ch],NET=beo?A.net:W1,NGUOI=beo?'#000000':K.den,nho=o.h>8,kk=nho?4:6,vien=o.vien??5,net=o.net??2.6,parts=[],done=[],flat=Q=>p.dat>.5?Q.map(q=>[q[0],min(q[1],0),q[2]]):Q;
  const under=q=>done.some(d=>d.disc?d.disc.some(c=>{const x=q[0]-c[0],y=q[1]-c[1],r=c[2]-1.2;return r>0&&x*x+y*y<r*r}):inside(q,d.pts));
  // nét trắng: đoạn viền của phần này nằm đè lên phần đã vẽ
  const seps=(pts,wt)=>{const n=pts.length,on=pts.map(q=>wt(q)>0&&under(q)),L=[];if(on.every(x=>!x))return L;let s=on.findIndex((x,i)=>x&&!on[(i+n-1)%n]);if(s<0)s=0;let run=[];for(let i=0;i<=n;i++){const j=(s+i)%n;if(i<n&&on[j])run.push([pts[j][0],pts[j][1],wt(pts[j])]);else{if(run.length>3)L.push(brush(run,net*.4,net,net*.4));run=[]}}return L};
  // thân, chân, đuôi hoà thành một khối; nét trắng của chân và đuôi vẽ lên trên
  const legs=['st','sp','tt','tp'].map(k=>({s:p[k].s,T:tube(p[k].n,{k:kk})})),T=tube(p.duoi,{k:kk}),W=tube(p.than,{k:kk+1});
  const BU=beo&&tube(p.bung,{k:4}),THAN=skin([W.disc,...(beo?[BU.disc]:[]),...legs.map(l=>l.T.disc),T.disc],p.dat>.5,beo?[1,22,30,30,30,30,10]:[1,14,14,14,14,14],o.h,o.h>8?2:5);for(const Q of THAN)parts.push({m:K.den,p:Q,v:1,c:1});
  const hoa=beo&&(A.lung||A.van),them=(m,q)=>parts.push({m,p:q,k:THAN});if(hoa)hoaThan(A,W.disc,T.disc,p,them);
  if(p.xu>.5)for(const[N,k]of[[p.duoi,5],[p.than,5]])parts.push({m:K.den,p:flat(tube(N,{fur:p.xu,k}).pts),v:1});
  if(beo)for(const g of p.ngan)if(g.s>.1)parts.push({m:NET,p:brush(qc(...g.n,8),net*.3,net*g.s,net*.3),k:THAN});done.push({disc:W.disc});if(beo)done.push({disc:BU.disc});const line=(T,s,a,b)=>{for(const q of seps(T.pts,q=>(q[2]??1)>a?s*ease(((q[2]??1)-a)/b)*(p.dat>.5?ease((-q[1]-7)/9):1):0))parts.push({m:NET,p:q})};
  for(const l of legs){if(hoa&&l.s>.05)hoaChan(A,l.T.disc,them);if(l.s>.05)line(l.T,l.s,.30,.3);done.push({disc:l.T.disc})}if(hoa&&p.duoiTruoc>.5)hoaDuoi(A,T.disc,them);if(p.duoiTruoc>.5)line(T,1,.12,.2);done.push({disc:T.disc});
  // đầu
  const H=p.dau,c=cos(H.r),s=sin(H.r),X=q=>{const x=q[0]*H.sx,y=q[1]*H.sy;return[H.x+x*c-y*s,H.y+x*s+y*c]},ear0=(Q,k)=>{const g=K.tai.goc[k],a=p.tai[k],ca=cos(a),sa=sin(a);return Q.map(q=>{const x=q[0]-g[0],y=q[1]-g[1];return[g[0]+x*ca-y*sa,g[1]+x*sa+y*ca]})};
  // mèo béo: đầu coi như quả cầu, mắt mũi và mảng màu trượt trên mặt cầu, hai tai trượt ngược lại
  const quay=beo?p.mat.nx*.40+(H.q||0):0,cq=cos(quay),sq=sin(quay),lm=o.lat<0?-1:1,cau=(x,y,th=quay)=>{const R=114*sqrt(max(.2,1-(y/132)*(y/132)));if(abs(x)>=R)return[x,y,0];const a=clamp(Math.asin(x/R)+th,-3.1,3.1);return[R*(abs(a)>PI/2?(a>0?1:-1):sin(a)),y,cos(a)]};
  const ear=!beo?ear0:(Q,k)=>ear0(Q,k).map(q=>[q[0]*(abs(cq)<.25?(cq<0?-.25:.25):cq)-24*sq,q[1]]);
  const sk=blob(K.dau,nho?4:7),eL=beo?rpoly(ear(K.tai.l,'l'),K.tai.bo):blob(ear(K.tai.l,'l'),nho?3:6),eR=beo?rpoly(ear(K.tai.r,'r'),K.tai.bo):blob(ear(K.tai.r,'r'),nho?3:6);
  const hs=[],hp=[[eL,[sk]],[eR,[sk]],[sk,[eL,eR]]];
  // ria mèo gầy: nét đen vươn ra ngoài
  if(!beo){const R=[[[-84,42],[-108,52],[-132,64]],[[-74,50],[-96,70],[-114,92]],[[-60,55],[-74,78],[-86,98]],[[84,28],[112,26],[142,30]],[[84,38],[110,42],[138,54]],[[80,46],[100,56],[122,76]]];R.forEach((q,i)=>{const e=[q[2][0],q[2][1]+(p.ria||0)*2.5];parts.push({m:K.den,p:brush(qc(q[0],q[1],e).map(X),6.5,i==3?3.4:5,2),v:.55})})}
  for(const[ii,[P,O]]of hp.entries()){const w=P.map(X);for(const q of seps(w.map((v,i)=>[v[0],v[1],O.some(z=>inside(P[i],z))?0:1]),q=>q[2]))hs.push(q);parts.push({m:ii<2&&beo&&A.tai2?A.tai2[(ii==1)==(lm>0)?'r':'l']:K.den,p:w,v:1});
    if(ii==2&&beo){const k=[w],sau=cq<0,tq=sau?quay-PI*(quay>0?1:-1):quay,C3=q=>X(cau(q[0]*lm*(sau?-1:1),q[1],tq));for(const[m,q]of A.dau||[])parts.push({m,p:blob(q,4).map(C3),k});if(A.sang&&cq>.1)parts.push({m:A.sang,p:ell(-2,58,46,36,0,20).map(q=>X(cau(...q))),k});for(const[q,b]of A.soc||[])parts.push({m:A.vanMau,p:brush(qc(...q,6),b,b*.9,b*.15).map(C3),k})}}
  for(const q of hs)parts.push({m:NET,p:q});
  const put=(m,Q)=>parts.push({m,p:Q.map(X)}),M=p.mat,vang=K.vang;
  if(beo){if(cq>.12){put(K.hong,rpoly(ear(K.tai.trong.l,'l'),[6]));put(K.hong,rpoly(ear(K.tai.trong.r,'r'),[6]))}
    const fy=M.ny*15,tilt=M.nx*-.10;
    const choang=M.hoa>.5;
    for(const d of [-1,1]){const e0=cau(d*(choang?33:29),-3+M.nx*d*-5),hep=min(1.06,e0[2]/.966);if(hep<.16)continue;
      if(choang){const R=26;if(A.nham)put(A.nham,ell(e0[0],e0[1]+fy,R*hep+2.6,R+2.6));put(vang,ell(e0[0],e0[1]+fy,R*hep,R));const L=[];for(let i=0;i<=30;i++){const u=i/30,a=u*TAU*1.75+M.quay*d,q=2+u*19;L.push([e0[0]+cos(a)*q*hep,e0[1]+fy+sin(a)*q])}put(NGUOI,brush(L,4.6,6,4.6));continue}
      const e=[e0[0],e0[1]+fy],F=(x,y)=>[e[0]+(x-d*29)*hep,e[1]+y];if(M.mo<.18){const u=M.vui>=0?-1:1;put(A.nham||vang,brush(qc(F(d*29-17,-u*5),F(d*29,u*21),F(d*29+17,-u*5),12),3,7,3))}
      else{const ry=20.5*min(1.12,M.mo),rx=17*(M.mo>1?1.05:1)*hep;if(A.nham)put(A.nham,ell(...e,rx+2.4,ry+2.4,tilt+.12));put(vang,ell(...e,rx,ry,tilt+.12));put(NGUOI,ell(e[0]+sq*2,e[1],max(2,rx-5.6),max(2,ry-5.6),tilt+.12));if(M.mo>.4)put('#ffffff',ell(e[0]+5+M.nx*1.5,e[1]-6.5*min(1,M.mo),3.3,4.6,.3,16))}}
    const n=cau(-1,27),m=cau(-1,58),k=.95;n[1]+=fy;m[1]+=fy*1.1;n[0]*=1.06;if(cq>.2){put(K.hong,blob([[0,-3],[6,-6],[11,-3],[8,3],[2,8],[-2,8],[-8,3],[-11,-3],[-6,-6]].map(q=>[n[0]+q[0]*k*cq,n[1]+q[1]*k]),4));
    if(M.mieng>.05){put('#8d3d52',ell(m[0],m[1],17,24*M.mieng));put('#e08a9d',ell(m[0],m[1]+9*M.mieng,11,12*M.mieng));put('#ffffff',[[m[0]-10,m[1]-17*M.mieng],[m[0]-4,m[1]-20*M.mieng],[m[0]-6,m[1]-8*M.mieng]]);put('#ffffff',[[m[0]+10,m[1]-17*M.mieng],[m[0]+4,m[1]-20*M.mieng],[m[0]+6,m[1]-8*M.mieng]])}}
    // hai bàn chân sau chìa ra trước, thấy đệm thịt hồng
    if(choang)for(const k of ['st','sp']){const q=p[k].n[2],d=k=='st'?-1:1,g=d*.22,F=(x,y)=>[q[0]+x*cos(g)-y*sin(g),q[1]+x*sin(g)+y*cos(g)],vong=(x,y,a,b)=>ell(0,0,a,b,0,18).map(e=>F(x+e[0],y+e[1]));parts.push({m:NET,p:vong(0,0,29+net*.8,31+net*.8)},{m:K.den,p:vong(0,0,29,31)},{m:K.hong,p:vong(0,8,13,10)});for(const e of [-1,0,1])parts.push({m:K.hong,p:vong(e*13,e?-8:-14,5.4,6.4)})}
    if(choang)for(let i=0;i<4;i++){const a=M.quay*.55+i*TAU/4,sau=sin(a),x=cos(a)*112,y=-138+sau*22,q=15+sau*4,Q=[];for(let j=0;j<10;j++){const g=j*PI/5-PI/2+a*.6,e=j%2?q*.48:q;Q.push([x+cos(g)*e,y+sin(g)*e])}parts.push({m:i%2?'#ffe08a':'#ffc22e',p:Q.map(X),v:.8})}
  }else{const w=net*1.15;put('#ffffff',brush(qc([-83,-12],[-76,-42],[-46,-63]),w*.3,w,w*.3));put('#ffffff',brush(qc([46,-68],[74,-52],[83,-20]),w*.3,w,w*.3));
    const fx=M.nx*5,fy=M.ny*6;for(const d of [-1,1]){const o=M.mo,E=[[-3,16],[-5,-8],[-16,-34],[-31,-44],[-48,-36],[-61,-12],[-68,16],[-66,23],[-46,22],[-24,18],[-10,20]].map(q=>[-d*q[0]*(d<0?1:1)*1,q[1]]).map(q=>[q[0]+fx,20-(20-q[1])*min(1.08,max(o,.001))+fy]);
      if(o<.15){const u=M.vui>=0?-1:1;put(vang,brush(qc([d*62+fx,4-u*2+fy],[d*35+fx,4+u*24+fy],[d*9+fx,4-u*2+fy],12),2.5,6.5,2.5))}
      else{put(vang,blob(E,5));if(M.gian>.5)put(K.den,[[d*-2+fx,-60],[d*76+fx,-62],[d*74+fx,-34],[d*6+fx,0+fy-8]]);const px=d*29+M.nx*13+fx*.5,py=-2+M.ny*11+fy;put(K.den,ell(px,py,M.gian>.5?4.2:6,min(8.4,8.4*o*1.2),.05,18));put('#ffffff',ell(px+.8,py-3,1.9,2.6,0,12))}}
    if(M.mieng>.05){put('#8d3d52',blob([[-15+fx,34],[0+fx,31],[15+fx,34],[11+fx,34+20*M.mieng],[0+fx,34+25*M.mieng],[-11+fx,34+20*M.mieng]],5));put('#ffffff',[[-11+fx,34],[-5+fx,33],[-8+fx,44]]);put('#ffffff',[[11+fx,34],[5+fx,33],[8+fx,44]])}
    put(vang,rpoly([[-8+fx,14+fy],[8+fx,14+fy],[0+fx,24+fy]],[4]))}
  if(p.dy){const D=q=>q.map(a=>[a[0],a[1]+p.dy]),Z=new Map();for(const q of parts){q.p=D(q.p);if(q.k){if(!Z.has(q.k))Z.set(q.k,q.k.map(D));q.k=Z.get(q.k)}}}return{parts,vien,mv:beo?A.vien:W1}}
function paint(ctx,ch,p,o={}){const{parts,vien,mv}=build(ch,p,o),path=(q,c,noi)=>{if(!noi)ctx.beginPath();if(c){const n=q.length,m=i=>[(q[i%n][0]+q[(i+1)%n][0])/2,(q[i%n][1]+q[(i+1)%n][1])/2];ctx.moveTo(...m(n-1));for(let i=0;i<n;i++){const b=m(i);ctx.quadraticCurveTo(q[i][0],q[i][1],b[0],b[1])}}else q.forEach((a,i)=>i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1]));ctx.closePath()};ctx.lineJoin='round';
  if(vien>0){ctx.strokeStyle=ctx.fillStyle=mv;for(const q of parts)if(q.v){ctx.lineWidth=vien*2*q.v;path(q.p,q.c);ctx.stroke()}}
  let g=null;for(const q of parts){if(q.k!=g){if(g)ctx.restore();g=q.k;if(g){ctx.save();ctx.beginPath();for(const w of g)path(w,1,1);ctx.clip()}}ctx.fillStyle=q.m;path(q.p,q.c);ctx.fill()}if(g)ctx.restore()}
// xoay cả người quanh trục đứng: m=1 nhìn ngang, 0 quay mặt thẳng ra ngoài. Mỗi khúc có chiều sâu riêng nên quay như vật có khối
function xoayNguoi(p,m){const k=min(1,abs(m));if(k>.995)return p;const n=sqrt(1-k*k),h=p.huong,X=(q,d)=>{const x=q[0],y=q[1],a=h*n;return[mix(x,x*k+d*n,h),min(y,y+a*(x-110)*.12),q[2]*(1+a*x*.0005)]},L=(l,d)=>({n:l.n.map(q=>X(q,d)),s:max(l.s,d&&abs(d)<55?h*n:0)}),D=q=>[q[0]*mix(k*.9+.1,k,h),q[1]-h*n*14,q[2]];
  return{...p,than:p.than.map(q=>X(q,0)),bung:p.bung.map(q=>X(q,0)),tt:L(p.tt,-52),tp:L(p.tp,52),st:L(p.st,-72),sp:L(p.sp,72),duoi:p.duoi.map(D),ngan:p.ngan.map(g=>({n:g.n,s:g.s*(h?ease((k-.6)/.4):1)})),dau:{...p.dau,x:mix(p.dau.x,p.dau.x*k,h),y:p.dau.y+h*n*20,r:p.dau.r*mix(1,k,h)},mat:{...p.mat,nx:p.mat.nx*mix(1,k,h)}}}
// soi gương một dáng
function guong(p){const N=L=>L.map(q=>[-q[0],q[1],q[2]]),g=k=>({n:N(p[k].n),s:p[k].s});return{...p,than:N(p.than),duoi:N(p.duoi),bung:N(p.bung),ngan:p.ngan.map(g=>({n:g.n.map(q=>[-q[0],q[1]]),s:g.s})),tt:g('tt'),tp:g('tp'),st:g('st'),sp:g('sp'),dau:{...p.dau,x:-p.dau.x,r:-p.dau.r},mat:{...p.mat,nx:-p.mat.nx},tai:{l:-p.tai.r,r:-p.tai.l}}}
const RGB={};function cairo(cr,ch,p,o={}){const{parts,vien,mv}=build(ch,p,o),mau=m=>{const c=RGB[m]??=[1,3,5].map(i=>parseInt(m.slice(i,i+2),16)/255);cr.setSourceRGB(...c)},path=(q,c,noi)=>{const n=q.length;if(!noi)cr.newPath();if(c){let ax=(q[n-1][0]+q[0][0])/2,ay=(q[n-1][1]+q[0][1])/2;cr.moveTo(ax,ay);for(let i=0;i<n;i++){const a=q[i],d=q[(i+1)%n],bx=(a[0]+d[0])/2,by=(a[1]+d[1])/2;cr.curveTo(ax+(a[0]-ax)*.6667,ay+(a[1]-ay)*.6667,bx+(a[0]-bx)*.6667,by+(a[1]-by)*.6667,bx,by);ax=bx;ay=by}}else{cr.moveTo(q[0][0],q[0][1]);for(let i=1;i<n;i++)cr.lineTo(q[i][0],q[i][1])}cr.closePath()};
  cr.setLineJoin(1);if(vien>0){mau(mv);for(const q of parts)if(q.v){cr.setLineWidth(vien*2*q.v);path(q.p,q.c);cr.stroke()}}
  let l='',g=null;for(const q of parts){if(q.p.length<3)continue;if(q.k!=g){if(g){cr.restore();l=''}g=q.k;if(g){cr.save();cr.newPath();for(const w of g)path(w,1,1);cr.clip()}}if(q.m!=l)mau(l=q.m);path(q.p,q.c);cr.fill()}if(g)cr.restore()}
function svg(ch,p,box,o={}){const{parts,vien,mv}=build(ch,p,o),f=(x,y)=>x.toFixed(1)+' '+y.toFixed(1),d=({p:q,c})=>{const n=q.length,m=i=>f((q[i%n][0]+q[(i+1)%n][0])/2,(q[i%n][1]+q[(i+1)%n][1])/2);return(c?'M'+m(n-1)+q.map((a,i)=>'Q'+f(...a)+' '+m(i)).join(''):'M'+q.map(a=>f(a[0],a[1])).join('L'))+'Z'};return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}">`+(vien>0?`<g fill="${mv}" stroke="${mv}" stroke-linejoin="round">`+parts.filter(q=>q.v).map(q=>`<path stroke-width="${(vien*2*q.v).toFixed(1)}" d="${d(q)}"/>`).join('')+'</g>':'')+(()=>{const G=[];let t='';for(const q of parts){let c='';if(q.k){let i=G.indexOf(q.k);if(i<0){i=G.push(q.k)-1;t+=`<clipPath id="k${i}"><path d="${q.k.map(w=>d({p:w,c:1})).join('')}"/></clipPath>`}c=` clip-path="url(#k${i})"`}t+=`<path fill="${q.m}"${c} d="${d(q)}"/>`}return t})()+'</svg>'}
return{C,MAU,xoayNguoi,TEN,CHU_KY,blend,build,paint,cairo,svg,guong,BET,NHUN,BAY,DAP,wave,dang:(ch,a,t)=>C[ch].dt[a](t)}})();

export default MEO2D;
