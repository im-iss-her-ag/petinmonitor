// Cây Tết: đào, mai, quất. Hình vẽ (tính theo cỡ mèo, mèo cao khoảng 107, gốc toạ độ là chỗ chậu chạm đất) và cách cây đung đưa, rụng cánh, có bướm tới thăm.
// Không biết gì về GNOME. Mỗi món đồ gồm nhiều lớp (`lop`), mỗi lớp chỉ vẽ một lần; lúc động đậy thì xoay, dời, làm mờ từng lớp nên không phải vẽ lại.
import {lixi} from './choi.js';
export {lixi};
const {sin,cos,abs,min,max,PI,exp,hypot,floor}=Math,TAU=2*PI,rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,t)=>a+(b-a)*t;
const son=(cr,h,a=1)=>{const n=parseInt(h.slice(1),16);cr.setSourceRGBA((n>>16)/255,(n>>8&255)/255,(n&255)/255,a)};
const duong=(cr,L,kin=true)=>{cr.newPath();L.forEach((q,i)=>q.length>2?cr.curveTo(...q):i?cr.lineTo(...q):cr.moveTo(...q));if(kin)cr.closePath()};
const bau=(cr,x,y,rx,ry=rx,g=0)=>{cr.newPath();cr.save();cr.translate(x,y);if(g)cr.rotate(g);cr.scale(rx,ry);cr.arc(0,0,1,0,TAU);cr.closePath();cr.restore()};
const to=(cr,m,a)=>{son(cr,m,a);cr.fill()},net=(cr,m,d,a)=>{son(cr,m,a);cr.setLineWidth(d);cr.stroke()};
const VIEN='#ffffff',DAY=2.6;   // viền trắng quanh cả cây, giống viền quanh mèo
// số ngẫu nhiên cố định, để lần nào vẽ cây cũng y như nhau
const xucXac=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// các món trong L: mỗi món là [vẽ đường, màu]; vẽ viền trắng cho tất cả trước rồi mới tô, nên cả cây có chung một đường viền
const ghep=(cr,L)=>{cr.setLineJoin?.(1);for(const[d]of L){d(cr);net(cr,VIEN,DAY*2)}for(const[d,m]of L){d(cr);to(cr,m)}};

/* ======================== cành: đường cong thon dần ======================== */
const diem=(P,t)=>{const n=P.length-1,i=min(n-1,floor(t*n)),u=t*n-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)],f=(a,b,c,d)=>.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u);return[f(a[0],b[0],c[0],d[0]),f(a[1],b[1],c[1],d[1])]};
const canh=(P,w0,w1)=>{const A=[],B=[],n=16;for(let i=0;i<=n;i++){const t=i/n,p=diem(P,t),q=diem(P,min(1,t+.02)),r=diem(P,max(0,t-.02)),dx=q[0]-r[0],dy=q[1]-r[1],l=hypot(dx,dy)||1,w=mix(w0,w1,t)/2;A.push([p[0]-dy/l*w,p[1]+dx/l*w]);B.push([p[0]+dy/l*w,p[1]-dx/l*w])}return[...A,...B.reverse()]};

/* ======================== hoa, lá, quả ======================== */
const hoa=(x,y,r,g)=>cr=>{cr.newPath();for(let i=0;i<5;i++){const a=g+i*TAU/5;cr.arc(x+cos(a)*r*.56,y+sin(a)*r*.56,r*.5,a-1.75,a+1.75)}cr.closePath()};
const la=(x,y,d,r,g)=>cr=>{const c=cos(g),s=sin(g),p=(u,v)=>[x+u*c-v*s,y+u*s+v*c];duong(cr,[p(0,0),[...p(d*.3,-r),...p(d*.75,-r*.8),...p(d,0)],[...p(d*.75,r*.8),...p(d*.3,r),...p(0,0)]])};
const nhuy=(cr,x,y,r,g,m,tam)=>{for(let i=0;i<5;i++){const a=g+i*TAU/5+.63;duong(cr,[[x,y],[x+cos(a)*r*.42,y+sin(a)*r*.42]],false);net(cr,m,max(.8,r*.09))}bau(cr,x,y,r*.2);to(cr,tam)};
// rải hoa dọc theo các cành: chỗ nào gần đầu cành thì dày
const rai=(C,R,n,xa,le)=>{const K=[];for(let v=0;v<n*9&&K.length<n;v++){const c=C[R()*C.length|0],t=.22+.8*Math.sqrt(R()),p=diem(c[0],min(1,t)),x=p[0]+(R()-.5)*le,y=p[1]+(R()-.5)*le;if(K.every(k=>hypot(k[0]-x,k[1]-y)>xa))K.push([x,y,R(),R(),C.indexOf(c)])}return K};

/* ======================== ba cây ======================== */
const CH=-58,GOC=CH+4;   // miệng chậu; độ cao cái trục để tán xoay quanh
const DAO=[[[[0,CH+10],[-5,-84],[16,-108],[2,-138],[-14,-160],[-2,-190],[12,-214]],15,5],[[[12,-104],[40,-116],[62,-112],[84,-124]],8,2.6],[[[4,-134],[-34,-134],[-58,-148],[-88,-144]],8,2.6],[[[-12,-158],[-40,-172],[-52,-194],[-74,-204]],6.4,2.2],[[[-6,-150],[28,-162],[46,-154],[78,-168]],6.8,2.2],[[[0,-188],[30,-200],[44,-222],[62,-226]],5.4,2],[[[6,-200],[-16,-220],[-20,-240]],4.6,2],[[[-46,-140],[-62,-126],[-80,-122]],4,1.8],[[[42,-116],[56,-134],[70,-140]],4,1.8]];
const MAI=[[[[0,CH+10],[3,-90],[-8,-120],[4,-150],[0,-184],[6,-218]],13,4],[[[-4,-108],[-34,-124],[-56,-120],[-86,-134]],7,2.4],[[[-4,-116],[28,-130],[54,-128],[84,-142]],7,2.4],[[[2,-146],[-28,-166],[-46,-168],[-74,-186]],6,2.2],[[[2,-156],[32,-172],[48,-190],[72,-196]],6,2.2],[[[0,-184],[-18,-206],[-36,-216],[-44,-234]],4.6,2],[[[3,-196],[22,-218],[34,-238]],4.6,2]];
const chauVe=(cr,than,mieng,trang)=>{const B=c=>duong(c,[[-41,CH+8],[41,CH+8],[44,-34,34,-14,25,-6],[-25,-6],[-34,-14,-44,-34,-41,CH+8]]),M=c=>{c.newPath();c.arc(-42,CH+5,5.5,PI/2,PI*1.5);c.arc(42,CH+5,5.5,-PI/2,PI/2);c.closePath()},D=c=>{c.newPath();c.arc(-24,-4,4,PI/2,PI*1.5);c.arc(24,-4,4,-PI/2,PI/2);c.closePath()};
  ghep(cr,[[D,mieng],[B,than],[M,mieng]]);cr.save();B(cr);cr.clip();trang(cr);bau(cr,-27,-30,5,20,.12);to(cr,'#ffffff',.22);cr.restore();M(cr);to(cr,mieng)};
const thoi=(cr,x,y,r,m,m2)=>{duong(cr,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]]);to(cr,m);if(m2){duong(cr,[[x,y-r*.62],[x+r*.62,y],[x,y+r*.62],[x-r*.62,y]]);net(cr,m2,1.4);bau(cr,x,y,r*.2);to(cr,m2)}};
const dat=cr=>{bau(cr,0,CH+1,35,4.6);to(cr,'#5b4032')};
/* chia cây thành từng cành: [trục xoay, viền trắng, phần tô]. Viền của mọi cành nằm dưới, phần tô nằm trên, nên cành lay riêng mà cả cây vẫn chung một đường viền */
const cayHoa=(C,hat,go,n,xa,le,mau,nhuyMau,tam,laMau,laN)=>{const R=xucXac(hat),H=rai(C,R,n,xa,le),nhom=C.map((c,i)=>{if(!i)return 0;let m=0,d=7;C.forEach((k,j)=>{if(j&&j<i)for(let t=.2;t<=1;t+=.05){const p=diem(k[0],t),q=hypot(p[0]-c[0][0][0],p[1]-c[0][0][1]);if(q<d){d=q;m=j}}});return m||i}),N=new Map();
  const cua=i=>{const k=nhom[i];if(!N.has(k))N.set(k,{C:[],L:[],B:[],nu:[],goc:C[k][0][0]});return N.get(k)};C.forEach((c,i)=>cua(i).C.push(c));
  for(let i=0;i<laN;i++){const j=1+(R()*(C.length-1)|0),p=diem(C[j][0],.35+.65*R());cua(j).L.push([la(p[0],p[1],11+R()*6,3.4,R()*TAU),laMau[R()*laMau.length|0]])}
  for(const[x,y,a,b,j]of H)cua(j).B.push({x,y,r:mix(6.6,10.4,a),g:b*TAU,m:mau[b*mau.length|0]});C.forEach((c,i)=>{const p=diem(c[0],1);cua(i).nu.push([k=>bau(k,p[0],p[1],3.6),mau.at(-1)])});
  return[...N.values()].map((q,i)=>{const X=[],Y=[];for(const[P]of q.C)for(const[x,y]of P){X.push(x);Y.push(y)}for(const b of q.B){X.push(b.x);Y.push(b.y)}const o=[min(...X)-20,min(...Y)-20,max(...X)+20,max(...Y)+20];
    return{goc:i?q.goc:[0,GOC],o,hoa:q.B.map(b=>[b.x,b.y]),dai:hypot(max(...X)-min(...X),max(...Y)-min(...Y)),
      vien:cr=>{cr.setLineJoin?.(1);for(const[P,a,b]of q.C){duong(cr,canh(P,a,b));net(cr,VIEN,DAY*2)}for(const[d]of[...q.L,...q.nu,...q.B.map(b=>[hoa(b.x,b.y,b.r,b.g)])]){d(cr);net(cr,VIEN,DAY*2)}},
      ve:cr=>{thanMo(cr,q.C,go[0]);if(!i){const[P,a]=q.C[0];duong(cr,canh(P.map(([x,y])=>[x-a*.16,y]),a*.22,1));to(cr,go[1])}for(const l of q.L){l[0](cr);to(cr,l[1])}for(const b of q.B){hoa(b.x,b.y,b.r,b.g)(cr);to(cr,b.m);nhuy(cr,b.x,b.y,b.r,b.g,nhuyMau,tam)}for(const l of q.nu){l[0](cr);to(cr,l[1])}}}})};
const thanMo=(cr,C,m)=>{for(const[P,a,b]of C){duong(cr,canh(P,a,b));to(cr,m)}};   // viền trắng của hoa đè lên cành thì tô lại cành
const nap=(cr,x,y,s=1)=>{const N=(u,v)=>[x+u*s,y+v*s],T=k=>c=>duong(c,[N(0,0),[...N(k*8,-13),...N(k*22,-12),...N(k*20,0)],[...N(k*22,9),...N(k*8,8),...N(0,0)]]),D=k=>c=>duong(c,[N(0,0),N(k*5,24),N(k*10,20),N(k*15,23),N(k*3,-1)]);ghep(cr,[[D(1),'#c62433'],[D(-1),'#c62433'],[T(1),'#e5394a'],[T(-1),'#e5394a'],[c=>bau(c,x,y,4.6*s,4.2*s),'#ffc83d']])};
const quatTan=()=>{const R=xucXac(31),L=[],Q=[],be=y=>{const u=(y+252)/166;return u<0?0:12+62*Math.pow(min(1,u),.72)*(u>.9?1-(u-.9)*2.2:1)};   // bề ngang của tán theo độ cao
  for(let v=0;v<230;v++){const y=mix(-250,-88,Math.pow(R(),.72)),w=be(y),x=(R()*2-1)*w;L.push([la(x,y,14+R()*7,5.2,Math.atan2(-60-R()*60,x*1.7+(R()-.5)*60)),['#2f7d3c','#3d9549','#256a35','#54a957'][R()*4|0],y])}
  for(let v=0;v<900&&Q.length<34;v++){const y=mix(-232,-92,R()),w=be(y)*.94,x=(R()*2-1)*w;if(Q.every(q=>hypot(q[0]-x,q[1]-y)>17.5))Q.push([x,y,6.6+R()*1.9])}return{L,Q,be}};
export const quaQuat=(cr,x,y,r)=>{bau(cr,x,y,r,r*.95);to(cr,'#f58a1f');bau(cr,x-r*.32,y-r*.34,r*.3,r*.22,-.6);to(cr,'#ffd08a');bau(cr,x+r*.05,y-r*.86,r*.2,r*.14);to(cr,'#2f7d3c')};
const ruyBang=(cr,be,D=[[-196,1],[-138,-1]])=>{for(const[y,k]of D){const w=be(y)+3,a=[-w*k,y-10*1],b=[w*k,y+13];duong(cr,[a,[a[0]*.4,a[1]+17,b[0]*.4,b[1]+9,...b],[b[0],b[1]-7],[b[0]*.4,b[1]+1,a[0]*.4,a[1]+9,a[0],a[1]-7]]);to(cr,'#e5394a')}};

const quatCanh=()=>{const{L,Q,be}=quatTan(),C=[[[[0,CH+10],[0,-80],[0,-104]],11,9]],TANG=[[-134,1e3,[]],[-186,-134,[[-138,-1]]],[-1e3,-186,[[-196,1]]]],cua=y=>TANG.findIndex(([a,b])=>y>=a&&y<b),nhom=TANG.map(()=>({L:[],Q:[]}));
  for(const q of L)nhom[cua(q[2])].L.push(q);for(const q of Q)nhom[cua(q[1])].Q.push(q);const NEN=[[-90,-170,90,-44],[-88,-224,88,-104],[-70,-272,70,-154]];
  return nhom.map((q,i)=>({hoa:q.Q.map(b=>[b[0],b[1]]),goc:[0,[GOC,-120,-172][i]],o:NEN[i],dai:0,vien:cr=>{cr.setLineJoin?.(1);if(!i){duong(cr,canh(...C[0]));net(cr,VIEN,DAY*2)}for(const[d]of[...q.L,...q.Q.map(([x,y,r])=>[c=>bau(c,x,y,r)])]){d(cr);net(cr,VIEN,DAY*2)}},
    ve:cr=>{if(!i)thanMo(cr,C,'#6a4a33');for(const l of q.L){l[0](cr);to(cr,l[1])}ruyBang(cr,be,TANG[i][2]);for(const[x,y,r]of q.Q){bau(cr,x,y+1.2,r+1.1);to(cr,'#1f5a2c',.55);quaQuat(cr,x,y,r)}if(i==2)nap(cr,0,-246,.92)}}))};

/* ten: tên trong bảng chọn; canhs: chia tán thành từng cành; chau: vẽ chậu; treo: chỗ treo lì xì; roi: màu cánh hoa hay lá rụng */
export const CAY={
  dao:{ten:'Đào',canhs:()=>cayHoa(DAO,7,['#5f4034','#8a6352'],78,10.5,24,['#ff9dbb','#ff86aa','#ffb8cd','#f56a95'],'#d8386d','#ffe08a',['#7dbb57','#97cd6c'],16),
    chau:cr=>{dat(cr);chauVe(cr,'#f7fafd','#2f6db3',c=>{for(const y of[-46,-10]){duong(c,[[-46,y],[46,y]],false);net(c,'#2f6db3',1.8)}thoi(c,0,-28,13,'#2f6db3','#f7fafd');for(const x of[-28,28]){hoa(x,-28,7,.3)(c);to(c,'#5b93d1');bau(c,x,-28,1.8);to(c,'#f7fafd')}})},treo:[[-62,-138],[58,-108],[34,-152]],roi:['#ff9dbb','#ffb8cd','#ff86aa'],canh:1,buom:['#ffd24a','#fff3c4']},
  mai:{ten:'Mai',canhs:()=>cayHoa(MAI,19,['#6a4a33','#97714f'],62,12,26,['#ffd23f','#ffc61a','#ffdf6b','#ffb800'],'#e07b00','#c2410c',['#6fae45','#8cc65a','#b06a3c'],26),
    chau:cr=>{dat(cr);chauVe(cr,'#c8553d','#a63f2c',c=>{duong(c,[[-46,-45],[46,-45]],false);net(c,'#f0a37f',1.6);for(let i=-3;i<4;i++){c.newPath();c.arc(i*13,-8,8,PI,TAU);net(c,'#f0a37f',1.6)}thoi(c,0,-29,11,'#ffd257','#a63f2c')})},treo:[[-58,-118],[56,-126],[-44,-166]],roi:['#ffd23f','#ffdf6b','#ffc61a'],canh:1,buom:['#5aa9e6','#cfe8fb']},
  quat:{ten:'Quất',canhs:quatCanh,
    chau:cr=>{dat(cr);chauVe(cr,'#d3283a','#ffc83d',c=>{thoi(c,0,-28,15,'#ffc83d','#d3283a');for(const x of[-33,33])thoi(c,x,-28,7,'#ffc83d')})},treo:[[-52,-112],[50,-118],[-26,-170]],roi:['#54a957','#3d9549','#7dbb57'],canh:0,buom:['#ff8a3d','#ffd9a8']}};

/* một cánh hoa (hoặc chiếc lá, k=0) đang rụng, vẽ trong khung 14 x 14 */
export const canhRoi=(cr,m,k)=>{const D=k?c=>duong(c,[[0,5],[-6.5,1,-4.6,-5.6,-.4,-3.4],[4,-6,6.6,.6,0,5]]):la(-6,0,12,3.6,0);D(cr);net(cr,VIEN,1.8);D(cr);to(cr,m)};

/* ======================== khuôn chung cho mọi món đồ bày ========================
   lop: danh sách lớp, vẽ từ dưới lên. {o khung vẽ [trái, trên, phải, dưới], ve(cr, tt) vẽ gì, goc trục xoay, cha lớp mẹ (con đi theo mẹ)}; lớp không có `ve` chỉ để gom con
   tt: trạng thái từng lớp: x, y dời đi; g góc; kx, ky co giãn; mo độ rõ 0..1; an đang giấu; ban cần vẽ lại
   khung: mấy hình chữ nhật bấm được; dong: đang động mạnh, cần chạy đủ khung hình; vua: động nhẹ, chừng 30 khung một giây là đủ
   bam(h): người dùng bấm vào, h là bấm từ bên nào; keo(dx): đang bị kéo đi */
export class Do {
  constructor(x,y,s){Object.assign(this,{x,y,s,lop:[],tt:[],khung:[],gio:0,em:1})}
  them(o){this.lop.push({cha:-1,goc:[0,0],...o});this.tt.push({x:0,y:0,g:0,kx:1,ky:1,mo:1,an:false,ban:true});return this.lop.length-1}
  get dong(){return false}get vua(){return false}
  bam(){}keo(){}buoc(dt){this.gio+=dt}
  /* một điểm trên lớp i, đổi ra toạ độ màn hình */
  o(i,x,y){for(;i>=0;i=this.lop[i].cha){const L=this.lop[i],t=this.tt[i],[a,b]=L.goc,c=cos(t.g),s=sin(t.g),u=(x-a)*t.kx,v=(y-b)*t.ky;x=a+u*c-v*s+t.x;y=b+u*s+v*c+t.y}return[this.x+x*this.s,this.y+y*this.s]}
}
/* con lắc: cho góc g, vận tốc v quay về `ve`; w: cứng cỡ nào, c: tắt nhanh cỡ nào */
export const lac=(q,dt,w,c,ve=0,day=0)=>{const n=max(1,Math.ceil(dt*120)),h=dt/n;for(let k=0;k<n;k++){q.v+=(-w*(q.g-ve)-c*q.v+day)*h;q.g+=q.v*h}};
export const CO={son,duong,bau,to,net,ghep,xucXac,diem,canh,la,hoa,rnd,mix,VIEN,DAY};

/* con bướm nhìn từ trên xuống, đầu hướng lên */
export const veBuom=(cr,[m,m2])=>{const C=k=>c=>duong(c,[[0,-1],[k*3,-9,k*12,-12,k*12,-5],[k*12,0,k*5,1.5,0,1]]),D=k=>c=>duong(c,[[0,0],[k*5,0,k*10,3,k*8.5,8],[k*7,11.5,k*2,8,0,2]]);ghep(cr,[[C(1),m],[C(-1),m],[D(1),m],[D(-1),m]]);for(const k of[1,-1]){bau(cr,k*7.6,-6.4,2.4,1.8,k*-.5);to(cr,m2);bau(cr,k*5.4,5.4,1.7);to(cr,m2);duong(cr,[[0,-6],[k*1,-9,k*2.4,-11,k*3.4,-11.6]],false);net(cr,'#3a3033',.9)}bau(cr,0,0,1.5,6.4);to(cr,'#3a3033')};
const bong=(cr,x,y,m)=>{for(const[r,a]of[[9,.10],[6.2,.17],[4,.34]]){bau(cr,x,y,r);to(cr,m,a)}bau(cr,x,y,2.5);to(cr,'#fff6d6')};

/* ======================== đung đưa, rụng cánh, bướm ======================== */
export const SO_CANH=18;
export class Dua extends Do {
  constructor(loai,x,y,s){super(x,y,s);const Q=CAY[loai];Object.assign(this,{loai,ten:'cay',g:0,v:0,de:0,treo:Q.treo.map(()=>({g:0,v:0,an:false})),roi:[],khung:[[-68,-238,68,0]],o_re:[-84,-262,84,4],rong:116,cao:286,giat:0,henGiat:rnd(4,10),henBuom:rnd(12,30),buom:null});
    // tán (lớp 0) xoay quanh gốc; trong tán mỗi cành lay riêng quanh chỗ nó mọc ra
    this.canhs=Q.canhs().map((c,i)=>({...c,g:0,v:0,p:i*1.9,manh:i?.055:.0}));this.them({goc:[0,GOC]});
    for(const c of this.canhs)c.i1=this.them({o:c.o,ve:c.vien,goc:c.goc,cha:0});for(const c of this.canhs)c.i2=this.them({o:c.o,ve:c.ve,goc:c.goc,cha:0});
    const R=xucXac(5),B=[],H=this.hoa=this.canhs.flatMap(c=>c.hoa);for(let v=0;v<400&&B.length<16;v++){const[x0,y0]=H[R()*H.length|0],x=x0+(R()-.5)*12,y=y0+7;if(B.every(q=>hypot(q[0]-x,q[1]-y)>30))B.push([x,y])}
    this.den=[0,1].map(k=>this.them({o:[-112,-270,112,-44],cha:0,ve:cr=>B.forEach(([x,y],i)=>{if(i%2==k)bong(cr,x,y,'#ffb43a')})}));
    this.iTreo=Q.treo.map(([x,y])=>this.them({o:[x-14,y-3,x+14,y+48],goc:[x,y],cha:0,ve:cr=>{cr.translate(x,y);lixi(cr)}}));
    this.them({o:[-54,-66,54,4],ve:Q.chau});this.iCanh=Array.from({length:SO_CANH},()=>this.them({o:[-8,-8,8,8],ve:(cr,t)=>canhRoi(cr,Q.roi[t.k||0],Q.canh)}));this.iBuom=this.them({o:[-16,-16,16,14],ve:cr=>veBuom(cr,Q.buom)});for(const i of[...this.iCanh,this.iBuom])this.tt[i].an=true}
  get cho(){return CAY[this.loai].treo}
  veCanh(cr,i){const q=CAY[this.loai];canhRoi(cr,q.roi[i%3],q.canh)}
  veQua(cr,r){bau(cr,0,0,r+2);to(cr,VIEN);quaQuat(cr,0,0,r)}
  bam(h){this.rung(1.5,h,7)}keo(dx){this.v-=dx*.03}
  /* lắc cây: f mạnh cỡ nào (1 là một cái vỗ), h về phía nào; n số cánh rụng */
  rung(f=1,h=Math.random()<.5?-1:1,n=f*5){this.v+=h*f*.95;for(const c of this.canhs)c.v+=(c.manh?rnd(-.5,1.2):0)*h*f;for(let i=0;i<n;i++)this.rung1();if(f>.8)this.duoiBuom()}
  rung1(x=rnd(-78,78),y=rnd(-225,-120)){if(this.roi.length>=SO_CANH){const i=this.roi.findIndex(q=>q.nam>0);if(i<0)return;this.roi.splice(i,1)}const R=CAY[this.loai].roi;this.roi.push({x:this.x+x*this.s,y:this.y+y*this.s,vx:rnd(-20,20)+this.giat*30,vy:rnd(0,20),g:rnd(0,TAU),q:rnd(-3,3),p:rnd(0,TAU),t:0,nam:0,m:Math.random()*R.length|0,mo:1})}
  /* de: có con mèo đang ngồi trên ngọn, cây nghiêng theo góc này */
  get dong(){return abs(this.g-this.de)>.03||abs(this.v)>.1||this.treo.some(q=>abs(q.g)>.12||abs(q.v)>.5)||this.canhs.some(q=>abs(q.v)>.5)||this.roi.some(q=>!q.nam)}
  get vua(){return this.em>.05||this.giat>.02||!!this.buom||this.roi.length>0}
  /* gió: lúc nào cũng hiu hiu (em: mèo ngủ cả thì lặng dần), lâu lâu một cơn mạnh hơn làm rụng vài cánh */
  buoc(dt,nghi){this.gio+=dt;const T=this.gio;this.em=min(1,max(0,this.em+(nghi?-dt*.5:dt)));if((this.henGiat-=dt)<0&&!nghi){this.dotGio={t:0,lau:rnd(3,5.5)};this.henGiat=rnd(9,22)}
    const G=this.dotGio;if(G){G.t+=dt;this.giat=sin(min(1,G.t/G.lau)*PI);if(Math.random()<dt*this.giat*1.3)this.rung1();if(G.t>=G.lau){this.dotGio=null;this.giat=0}}
    const luc=p=>this.em*(.45*sin(T*1.1+p)+.25*sin(T*1.9+p*2.3))+this.giat*(.75+.6*sin(T*3.4+p)+.3*sin(T*5.3+p*1.7)),than=this.de+.012*luc(0)+.02*this.giat;
    const v0=this.v;lac(this,dt,58,2.2,than);const a=(this.v-v0)/max(dt,.001);if(this.g>.34||this.g<-.34){this.g=max(-.34,min(.34,this.g));this.v*=-.3}
    this.treo.forEach((q,i)=>{lac(q,dt,70+i*14,1.7,.13*luc(i*2+1),-a*.9);q.g=max(-1.1,min(1.1,q.g))});for(const c of this.canhs){lac(c,dt,90,3.2,c.manh*luc(c.p),-a*.35);c.g=max(-.2,min(.2,c.g))}
    for(const q of this.roi){if(q.nam){q.nam+=dt;q.mo=max(0,min(1,11-q.nam));continue}q.t+=dt;q.vy+=(46*max(.8,this.s)-q.vy)*min(1,dt*2);q.vx+=this.giat*40*dt;q.vx*=exp(-dt*.8);q.x+=(q.vx+sin(q.t*3.1+q.p)*26*this.s)*dt;q.y+=q.vy*dt;q.g+=q.q*cos(q.t*2.3+q.p)*dt*2;if(q.y>=this.y-1){q.y=this.y-rnd(0,3);q.nam=.01}}
    this.roi=this.roi.filter(q=>q.nam<11);this._buom(dt,nghi);
    const t=this.tt;t[0].g=this.g;for(const c of this.canhs)t[c.i1].g=t[c.i2].g=c.manh?c.g:0;this.den.forEach((i,k)=>{t[i].mo=.30+.70*max(0,min(1,.5+1.4*sin(T*1.5+k*PI)))});this.iTreo.forEach((i,k)=>{t[i].g=this.treo[k].g;t[i].an=this.treo[k].an});
    const con=new Set(this.roi.map(q=>q.i));for(const i of this.iCanh)if(!con.has(i))t[i].an=true;for(const q of this.roi){if(q.i==null){q.i=this.iCanh.find(i=>t[i].an&&!con.has(i));if(q.i==null)continue;con.add(q.i);if(t[q.i].k!=q.m){t[q.i].k=q.m;t[q.i].ban=true}}Object.assign(t[q.i],{an:false,x:(q.x-this.x)/this.s,y:(q.y-this.y)/this.s,g:q.g,mo:q.mo})}
    const b=this.buom,B=t[this.iBuom];B.an=!b;if(b)Object.assign(B,{x:(b.x-this.x)/this.s,y:(b.y-this.y)/this.s,g:b.g,kx:b.canh})}
  /* bướm: từ ngoài bay vào, đậu vài bông rồi bay đi. dau: đang đậu; ghim(): trò của mèo tự cầm bướm */
  _buom(dt,nghi){let b=this.buom;const s=this.s;if(!b){if(nghi||(this.henBuom-=dt)>0)return;this.goiBuom();b=this.buom}b.t+=dt;const T=b.t;b.canh=b.dau?.45+.5*abs(sin(T*2.3)):.3+.7*abs(sin(T*17));if(b.ghim)return;
    if(b.dau){[b.x,b.y]=this.diem(b.cho[0],b.cho[1]);b.g=b.cho[2]+this.g;if((b.lau-=dt)<0){b.dau=false;b.con--;this._den()}return}
    const dx=b.toi[0]-b.x,dy=b.toi[1]-b.y,l=hypot(dx,dy)||1,v=(b.so?170:78)*s;b.vx+=((dx/l*v+cos(T*3.7)*70*s)-b.vx)*min(1,dt*3);b.vy+=((dy/l*v+sin(T*5.1)*80*s)-b.vy)*min(1,dt*3);b.x+=b.vx*dt;b.y+=b.vy*dt;b.g+=((abs(b.vx)>4?max(-1.1,min(1.1,b.vx/(60*s))):0)-b.g)*min(1,dt*5);
    if(b.di){if(l<20*s||T>60){this.buom=null;this.henBuom=rnd(45,110)}}else if(l<9*s){b.dau=true;b.so=0;b.lau=rnd(2.5,6)}}
  _den(){const b=this.buom,s=this.s;if(b.con<=0){b.di=true;b.toi=[this.x+(Math.random()<.5?-1:1)*rnd(260,420)*s,this.y-rnd(380,520)*s];return}const q=[...this.hoa[Math.random()*this.hoa.length|0],rnd(-.6,.6)];b.cho=q;b.toi=this.diem(q[0],q[1])}
  goiBuom(){const s=this.s,k=this.x>400*s?-1:1;this.buom={x:this.x+k*rnd(240,380)*s,y:this.y-rnd(280,420)*s,vx:0,vy:0,g:0,t:0,canh:1,con:3+(Math.random()*3|0),dau:false,so:0};this._den()}
  /* cây rung hay mèo vồ: bướm giật mình bay chỗ khác */
  duoiBuom(){const b=this.buom;if(!b||b.ghim)return;b.dau=false;b.so=1;b.vy-=120*this.s;this._den()}
  /* một điểm trên tán, tính cả lúc đang nghiêng */
  diem(x,y){return this.o(0,x,y)}
}
