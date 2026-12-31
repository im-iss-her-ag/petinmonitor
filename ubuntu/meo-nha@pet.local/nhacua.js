// Đồ dùng trong nhà của mèo và mấy trò đi kèm: bát ăn với hộp hạt, thùng các-tông, cần câu lông vũ, ra đón chủ. Cùng khuôn với cay.js, tet.js (đồ bày) và choi.js (trò).
// Không biết gì về GNOME. Mèo không bao giờ đói, ốm hay buồn vì bị bỏ quên: bát cạn thì nó chỉ ngồi xin, vậy thôi.
import {Do,lac,CO} from './cay.js';
import {same,clamp,mix,em,rnd,pick,chance,TOI,TRANG,bau,gap,hop,to,net,LIEM,VO} from './choi.js';
import {toiMon} from './vui.js';
import {chuotCot} from './do-vat.js';
const {sin,cos,abs,min,max,PI,hypot,sign,random,sqrt}=Math,TAU=2*PI,{ghep,xucXac}=CO;
const D=L=>cr=>gap(cr,L),H=(...a)=>cr=>hop(cr,...a),B=(...a)=>cr=>bau(cr,...a);
const mat=o=>p=>({...p,mat:{...p.mat,...o}});

/* ======================== bát ăn ======================== */
const MHAT=['#8a5530','#a56a3c','#754626','#b87d49'];
const vienHat=(cr,x,y,r,k,g=0)=>{cr.save();cr.translate(x,y);cr.rotate(g);if(k%3==0){bau(cr,0,0,r*1.25,r*.8)}else if(k%3==1)bau(cr,0,0,r);else hop(cr,-r,-r*.75,r*2,r*1.5,r*.6);to(cr,MHAT[k%4]);bau(cr,-r*.25,-r*.3,r*.35,r*.25);to(cr,'#e2b27d',.7);cr.restore()};
export class Bat extends Do {
  constructor(x,y,s){super(x,y,s);Object.assign(this,{ten:'bat',rong:46,cao:44,khung:[[-42,-32,42,0]],day:1,hien:1,rungT:0});
    this.them({o:[-48,-36,48,-10],ve:cr=>{ghep(cr,[[B(0,-22,40,8.5),'#d9503f']]);bau(cr,0,-21.6,35,6.4);to(cr,'#8e2f25')}});
    this.iHat=this.them({o:[-36,-42,36,-10],goc:[0,-19],ve:cr=>{const R=xucXac(5);bau(cr,0,-20,31,5.4);to(cr,MHAT[2]);for(let i=0;i<46;i++){const u=R()*2-1,h=R(),x=u*29*(1-h*.42),y=-19-h*15*sqrt(max(0,1-u*u*.8))+R()*3;vienHat(cr,x,y,2.9+R()*.8,R()*12|0,R()*3)}}});
    this.them({o:[-50,-26,50,4],ve:cr=>{const T=D([[-40,-22],[-40,-14,-20,-11.5,0,-11.5],[20,-11.5,40,-14,40,-22],[39,-10,34,-2,27,0],[-27,0],[-34,-2,-39,-10,-40,-22]]);ghep(cr,[[T,'#ef6a57']]);cr.save();T(cr);cr.clip();hop(cr,-42,-5,84,8,2);to(cr,'#d9503f');bau(cr,-30,-12,3,9,.35);to(cr,'#ffffff',.35);cr.restore();
      // con cá trắng trước bát
      gap(cr,[[11,-5.6],[6,-10.4,-5,-10.4,-9,-5.6],[-15,-10],[-13.4,-5.6],[-15,-1.4],[-9,-5.6],[-5,-.8,6,-.8,11,-5.6]]);to(cr,TRANG);bau(cr,5.6,-6.6,1.1);to(cr,'#8e2f25')}});this.buoc(.01)}
  bam(){this.rungT=.5}
  get dong(){return this.rungT>0}get vua(){return abs(this.hien-this.day)>.01}
  buoc(dt){this.gio+=dt;this.rungT-=dt;this.hien+=clamp(this.day-this.hien,-dt*.9,dt*.9);const t=this.tt[this.iHat],h=em(this.hien*1.05);t.an=this.hien<.03;t.ky=max(.05,h);t.kx=mix(.72,1,h);t.y=mix(3,0,h);const g=this.rungT>0?sin(this.rungT*40)*.05*this.rungT*2:0;for(const q of this.tt)q.g=q==t?0:g}
}

/* ======================== thùng các-tông ======================== */
const MEP=43;   // mép trước cao chừng này
export class Thung extends Do {
  constructor(x,y,s){super(x,y,s);Object.assign(this,{ten:'thung',rong:78,cao:66,khung:[[-56,-56,56,0]],lacT:{g:0,v:0},trong:null});
    this.them({o:[-84,-74,84,0],goc:[0,0],ve:cr=>{ghep(cr,[[D([[-50,-58],[50,-58],[54,0],[-54,0]]),'#a9773f'],[D([[-50,-57],[-80,-70],[-83,-52],[-56,-MEP]]),'#dcb07a'],[D([[50,-57],[80,-70],[83,-52],[56,-MEP]]),'#dcb07a']]);
      gap(cr,[[-49,-57],[49,-57],[54,-MEP+3],[-54,-MEP+3]]);to(cr,'#7d5327');gap(cr,[[-50,-57],[-56,-MEP]],false);net(cr,'#b98a50',2);gap(cr,[[50,-57],[56,-MEP]],false);net(cr,'#b98a50',2)}});
    this.them({o:[-62,-48,62,4],goc:[0,0],ve:cr=>{const T=D([[-56,-MEP],[56,-MEP],[54,0],[-54,0]]);ghep(cr,[[T,'#cf9d62']]);cr.save();T(cr);cr.clip();hop(cr,-60,-7,120,9,1);to(cr,'#b98549',.6);hop(cr,-11,-MEP-2,22,17,1);to(cr,'#ecd9ae');gap(cr,[[-56,-MEP+1.4],[56,-MEP+1.4]],false);net(cr,'#e8c391',2.8);cr.restore();
      // dấu chân mèo in trên thùng
      bau(cr,30,-13,7,5.6);to(cr,'#8c5f31');for(const[a,b]of[[-8,-20],[-2.8,-24],[2.8,-24],[8,-20]]){bau(cr,30+a,b,2.5,3.2);to(cr,'#8c5f31')}
      for(const x of[-42,-34]){gap(cr,[[x,-10],[x,-22]],false);net(cr,'#8c5f31',2);gap(cr,[[x-3.4,-18],[x,-23],[x+3.4,-18]],false);net(cr,'#8c5f31',2)}}});this.buoc(.01)}
  bam(h){this.lac(h*1.2);this.go=true}
  lac(k=1){this.lacT.v+=2.2*k}
  get dong(){return abs(this.lacT.v)>.02||abs(this.lacT.g)>.002}
  buoc(dt){this.gio+=dt;lac(this.lacT,dt,300,9);for(const q of this.tt)q.g=clamp(this.lacT.g,-.12,.12)}
}
export const DOI={bat:Bat,thung:Thung};

/* ======================== ăn ======================== */
/* đứng cúi đầu vào bát; nhai: 0..1 đang nhai tới đâu */
const CUI=(p,T)=>{const w=sin(T*13),n=.5+.5*sin(T*2.1);return{...p,than:[[128,-112+w*1.5,76],[50,-146,103],[-46,-164,113],[-106,-172,101]],dau:{...p.dau,x:206+n*4,y:-104+w*4-n*6,r:.13+w*.012},mat:{...p.mat,mo:n>.93?.7:0,vui:1,nx:.5,ny:.75,mieng:.10+.14*max(0,w)}}};
const CHO_AN=101;
/* con q ăn ở phía h của bát cho tới khi no hoặc bát cạn */
function*an1(d,q,k,h,lau){const c=d.c(q),S=d.S,X=k.x+h*(22*k.s+(CHO_AN-22)*S);yield*d.toi(q,X,120*d.tinh(q).toc);c.dir=-h;d.dang(q,'dung',{nhin:null,goc:1,sua:CUI});let n=0;for(let t=0;t<lau&&k.day>0;){const dt=yield;t+=dt;k.day=max(0,k.day-dt*.045);if((n-=dt)<0){n=rnd(.8,1.1);d.am('nhai',.7)}}
  d.than(q,1.5)}
function*xong(d,q){const c=d.c(q);d.dang(q,'ngoi',{nhin:null,goc:.3,sua:LIEM});yield*d.cho(rnd(1.4,2.2));d.tim(q,2);if(chance(.35)){d.noi(q,'MEO…');yield*d.cho(.5)}d.tha(q,d.tinh(q).ngu>.1&&chance(.7)?'sleep':'sit')}
/* cả bầy quanh cái bát: hai con ăn trước, con thứ ba đứng sau sốt ruột rồi tới lượt */
function*quanhBat(d,k,L){
  const S=d.S,X=[...L].sort((a,b)=>d.tinh(b).toc-d.tinh(a).toc),dau=X.slice(0,2).sort((a,b)=>d.c(a).X-d.c(b).X),ba=X[2],ben=new Map();if(dau.length>1){ben.set(dau[0],-1);ben.set(dau[1],1)}else ben.set(dau[0],d.c(dau[0]).X<k.x?-1:1);
  const f=d.nen(L[0]);if(f)for(const[q,h]of ben)if(dau.length<2&&(h<0?k.x-140*S<f.x0:k.x+140*S>f.x1))ben.set(q,-h);let trong=0;
  yield*d.dua(...dau.map(function*(q){yield*an1(d,q,k,ben.get(q),rnd(5,7.5));if(ba&&!trong)trong=ben.get(q);if(ba){const c=d.c(q),h=ben.get(q);yield*d.toi(q,k.x+h*205*S,90)}yield*xong(d,q)}),
    ...ba?[function*(){const c=d.c(ba),h=c.X<k.x?-1:1;yield*d.toi(ba,k.x+h*222*S,150);c.dir=-h;d.dang(ba,'ngoi',{nhin:[k.x,k.y-10]});let keu=.4;while(!trong&&k.day>0){const dt=yield;if((keu-=dt)<0){keu=rnd(1.7,2.6);d.noi(ba,pick(['MEO?','MEO!','MEO…']),.8);d.dang(ba,'ngoi',{nhin:[k.x,k.y-10],sua:VO(.3)});c.t=0}}
      if(trong){yield*d.cho(.7);k.day=max(k.day,.35);yield*an1(d,ba,k,trong,rnd(4,6))}yield*xong(d,ba)}()]:[])}
/* hộp hạt lắc trên cái bát: hạt rơi rào rào */
const HOPHAT=v=>(cr,t)=>{const l=v.lac;cr.save();cr.translate(0,-sin(l*3)*3);cr.rotate(mix(-.25,2.15,v.do)+sin(t*26)*.16*l);ghep(cr,[[H(-19,-30,38,60,4),'#f2b632'],[D([[-19,-28],[-13,-39],[13,-39],[19,-28]]),'#e09a1c']]);hop(cr,-19,-8,38,24,1);to(cr,TRANG);gap(cr,[[10,4],[5,-1,-5,-1,-8,4],[-13,0],[-12,4],[-13,8],[-8,4],[-5,9,5,9,10,4]]);to(cr,'#d9503f');bau(cr,5,3,1);to(cr,TRANG);hop(cr,-19,-27,38,5,1);to(cr,'#fff3cf',.8);cr.restore();
  for(const q of v.H){const u=t-q.t;if(u<0||u>q.lau)continue;vienHat(cr,q.x+q.vx*u,q.y+60*u+420*u*u,3.1,q.k,u*9)}};
function*hat(d,...L){
  const k=d.mon('bat');if(!k||!L.length)return;const S=d.S,s=k.s,v=d.vat({x:k.x,y:k.y-104*s,s,hz:40,o:[-60,-60,60,112],ve:(cr,t)=>HOPHAT(v)(cr,t)});Object.assign(v,{lac:0,do:0,H:[]});
  for(const q of L)if(d.c(q).calm)d.noi(q,'MEO?',.7);
  const lacHop=function*(){v.lac=1;for(let i=0;i<3;i++){d.am('xoc',1);yield*d.cho(.52)}yield*d.cho(.35,u=>{v.do=em(u)});for(let i=0;i<34;i++)v.H.push({t:v.t+i*.028,x:16+rnd(-7,7),y:20,vx:-22+rnd(-26,26),lau:.36+rnd(-.03,.03),k:random()*12|0});d.am('xoc',.9);yield*d.cho(1.1,u=>{k.day=max(k.day,u)});k.day=1;yield*d.cho(.3,u=>{v.do=1-em(u)});v.lac=0;yield*d.cho(.35);d.bo(v)};
  let ok=true;const ve=function*(){ok=yield*d.hen(L[0],L,400,true);if(ok)yield*d.dua(...L.map(function*(q){const c=d.c(q),h=c.X<k.x?-1:1;yield*d.toi(q,k.x+h*130*S,300*d.tinh(q).toc+40);c.dir=-h;d.dang(q,'ngoi',{nhin:[k.x,k.y-80*s]})}))};
  yield*d.dua(lacHop(),ve());if(!ok)return;for(const q of L)d.noi(q,pick(['MEO!','MEO MEO!']),.7);yield*quanhBat(d,k,L)
}
/* tự ra ăn lúc trong bát còn hạt */
function*an(d,a){const k=d.mon('bat');if(!k||k.day<.08||!(yield*toiMon(d,a,k,120)))return;d.dang(a,'ngoi',{nhin:[k.x,k.y-10]});yield*d.cho(.5);yield*quanhBat(d,k,[a])}
/* bát cạn: ngồi cạnh bát, khều khều, nhìn chủ. Có ai đổ hạt thì thôi */
function*xin(d,a){const k=d.mon('bat');if(!k||k.day>.08||!(yield*toiMon(d,a,k,92)))return;const c=d.c(a),m=()=>d.o.chuot;d.dang(a,'ngoi',{nhin:[k.x,k.y-10]});yield*d.cho(.9);d.dang(a,'ngoi',{nhin:null,sua:VO(.35)});c.t=0;yield*d.cho(.35);k.bam();d.am('coc',.6);yield*d.cho(.8);
  for(let i=0;i<2&&k.day<.08;i++){d.dang(a,'ngoi',{nhin:[m().x,m().y]});d.noi(a,i?'MEO…':'MEO?',1);yield*d.cho(1.9)}}

/* ======================== thùng các-tông ======================== */
/* chui vào thùng: chỉ thấy phần nhô lên khỏi mép trước. Thò ra thụp xuống, chuột tới gần thì vồ, chán thì ngủ luôn trong đó */
function*chuithung(d,a,...K){
  const k=d.mon('thung');if(!k||k.trong||!(yield*toiMon(d,a,k,104)))return;const c=d.c(a),S=d.S,s=k.s,on={...c.on},m=d.o.chuot,h=c.X<k.x?-1:1,day=()=>k.y-3*s;k.go=false;
  d.dang(a,'ngoi',{nhin:[k.x,k.y-30*s]});yield*d.cho(.8);d.dang(a,'rinh',{a:1,nhin:null});yield*d.cho(rnd(.7,1.2));
  let xuong=0;   // xuong: đang thụp xuống bao nhiêu
  try{k.trong=a;yield*d.nhay(a,()=>k.x,()=>day(),{cao:78,giay:.55,f:u=>{if(u>.55)c.catY=k.y-MEP*s}});d.am('giay',.8);k.lac(-h);d.bui(a,3);
    const ngoi=(o={})=>d.dang(a,'ngoi',{goc:.25,...o}),dat=()=>{c.X=k.x;c.Y=day()+xuong*S;c.catY=k.y-MEP*s},cho=function*(giay,f){yield*d.cho(giay,(u,dt,t)=>{f?.(u,dt,t);dat()})},gan=()=>abs(m.x-c.X)<150*S&&m.y<k.y+30&&m.y>k.y-210*S;
    ngoi();yield*cho(.7);const het=d.t+rnd(18,32);let ngu=d.tinh(a).ngu*2+.12;
    const ke=K.length&&chance(.5)?K[0]:null;let len=null;if(ke)len=function*(){yield*d.cho(rnd(2,5));if(!(yield*toiMon(d,ke,k,112)))return;const q=d.c(ke);for(let i=0;i<3;i++){d.dang(ke,'ngoi',{nhin:[c.X,c.Y-50*S],sua:i==1?VO(.3):null});q.t=0;d.noi(ke,pick(['MEO?','MEO…']),.8);yield*d.cho(rnd(1.4,2.2))}d.tha(ke,'sit',{dur:rnd(3,6),sau:chance(.5)?1:0})}();   // con khác cũng muốn vào
    let r=len?.next();const chay=function*(g){let q=g.next();while(!q.done){const dt=yield;q=g.next(dt);if(r&&!r.done)r=len.next(dt)}};
    while(d.t<het&&!k.go){
      if(chance(ngu)){ngoi({nhin:null,sua:(p,T)=>({...p,dau:{...p.dau,y:p.dau.y+46+sin(T*1.6)*3,r:.13},mat:{...p.mat,mo:0,vui:-1}})});let z=1;yield*chay(cho(rnd(9,16),(u,dt)=>{if((z-=dt)<0){z=rnd(1.3,1.9);a.pet.fx().push({t:'z',x:c.X+18*S,y:c.Y-66*S,vx:9,vy:-20,life:0,max:2,s:rnd(10,14)*max(.8,S)})}}));break}
      // thụp xuống, chỉ còn hai cái tai và đôi mắt
      ngoi();yield*chay(cho(.22,u=>{xuong=em(u)*40}));const nap=rnd(2.2,5);let vo=false;yield*chay(function*(){for(let t=0;t<nap&&!vo&&!k.go;){const dt=yield;t+=dt;dat();if(t>.5&&gan())vo=true}}());
      if(vo){c.dir=sign(m.x-c.X)||1;ngoi({nhin:null,goc:.6,sua:VO(.32)});c.t=0;d.am('giay',.7);k.lac(c.dir*.7);d.noi(a,'MEO!',.7);yield*chay(cho(.14,u=>{xuong=40*(1-em(u))}));yield*chay(cho(.5));if(chance(.6))d.tim(a,1)}else yield*chay(cho(.25,u=>{xuong=40*(1-em(u))}));
      ngoi();yield*chay(cho(rnd(1.2,3)));ngu+=.07}
    const F=d.o.surf(on,a);if(!F)return;const di=c.X+170*S>F.x1?-1:c.X-170*S<F.x0?1:pick([-1,1]);if(k.go)d.noi(a,'MÉO!',.8);xuong=0;d.am('giay',.8);k.lac(di);yield*d.nhay(a,k.x+di*132*S,()=>F.y,{cao:92,giay:.55,on,f:u=>{if(u>.4)c.catY=null}});c.catY=null;d.dang(a,'ngoi',{});yield*d.cho(.8)
  }finally{k.trong=null;k.go=false;c.catY=null}
}

/* ======================== cần câu lông vũ ======================== */
/* cần câu cầm ở con trỏ: cán, sợi dây, chùm lông. x, y: chỗ chùm lông. giu: con mèo đang ngoạm, neo(): chỗ nó giữ */
export class Can {
  constructor(m,s){this.m=m;this.s=s;this.giu=null;this.neo=null;this.vx=this.vy=0;this.dai=112*s;const[a,b]=this.dau();this.N=Array.from({length:9},(_,i)=>({x:a,y:b+i*this.dai/8,px:a,py:b+i*this.dai/8}));this.nghieng=0}
  dau(){return[this.m.x+(46+(this.nghieng||0)*20)*this.s,this.m.y-52*this.s]}
  get x(){return this.N[8].x}get y(){return this.N[8].y}
  buoc(dt){const[a,b]=this.dau(),N=this.N,n=max(1,Math.ceil(dt*120)),h=dt/n,l=this.dai/8,x0=this.x,y0=this.y,vm=(this.m.x-(this.mx??this.m.x))/max(dt,.004);this.mx=this.m.x;this.nghieng+=(clamp(-vm/900,-1,1)-this.nghieng)*(1-Math.exp(-9*dt));
    for(let k=0;k<n;k++){for(const q of N){const vx=(q.x-q.px)*.984,vy=(q.y-q.py)*.984;q.px=q.x;q.py=q.y;q.x+=clamp(vx,-40,40);q.y+=clamp(vy,-40,40)+1500*this.s*h*h}
      for(let v=0;v<7;v++){N[0].x=a;N[0].y=b;if(this.giu&&this.neo){const[u,w]=this.neo();N[8].x=u;N[8].y=w}for(let i=0;i<8;i++){const p=N[i],q=N[i+1],dx=q.x-p.x,dy=q.y-p.y,d=hypot(dx,dy)||1,e=(d-l)/d/2;if(this.giu&&d<l)continue;if(i){p.x+=dx*e;p.y+=dy*e}q.x-=dx*e;q.y-=dy*e}}N[0].x=a;N[0].y=b}
    this.vx=(this.x-x0)/max(dt,.004);this.vy=(this.y-y0)/max(dt,.004);if(this.giu&&hypot(this.x-a,this.y-b)>this.dai*1.35)this.tuot=true}
  /* khung vẽ quanh cần câu, tính từ con trỏ */
  get o(){const X=[0,...this.N.map(q=>q.x-this.m.x)],Y=[0,...this.N.map(q=>q.y-this.m.y)],r=46*this.s;return[min(...X)-r,min(...Y)-r,max(...X)+r,max(...Y)+r]}
  ve(cr){const s=this.s,X=this.m.x,Y=this.m.y,[a,b]=this.dau().map((v,i)=>v-(i?Y:X)),L=()=>{cr.newPath();this.N.forEach((q,i)=>cr[i?'lineTo':'moveTo'](q.x-X,q.y-Y))},K=()=>gap(cr,[[-10*s,12*s],[a*.4,b*.35,a*.8,b*.7,a,b]],false);cr.setLineCap?.(1);cr.setLineJoin?.(1);L();net(cr,TRANG,4*s,.8);K();net(cr,TRANG,10*s);L();net(cr,'#5a5f68',1.6*s);K();net(cr,'#e2574c',5*s);gap(cr,[[-10*s,12*s],[2*s,-3*s]],false);net(cr,'#3b3f47',7*s);
    const q=this.N[8],p=this.N[7],g=Math.atan2(q.y-p.y,q.x-p.x)-PI/2+clamp(-this.vx/1400,-.7,.7);cr.save();cr.translate(q.x-X,q.y-Y);cr.rotate(g);cr.scale(s,s);
    const F=(g,l,w)=>cr=>{cr.save();cr.rotate(g);gap(cr,[[0,0],[-w,l*.25,-w,l*.8,0,l],[w,l*.8,w,l*.25,0,0]]);cr.restore()},P=[[F(.62,30,7),'#4aa8d8'],[F(-.62,30,7),'#f2b632'],[F(.24,37,7.5),'#e2574c'],[F(-.24,36,7.5),'#7cc06b']];ghep(cr,P);for(const[g,l]of[[.62,24],[-.62,24],[.24,31],[-.24,30]]){cr.save();cr.rotate(g);gap(cr,[[0,3],[0,l]],false);net(cr,TRANG,1.3,.75);cr.restore()}
    ghep(cr,[[B(0,0,5.6),'#ffd257']]);bau(cr,-1.5,-1.5,1.6);to(cr,TRANG,.8);cr.restore();cr.setLineCap?.(0)}
}
const OM=(p,T)=>{const w=sin(T*21);return{...p,tt:{n:[[58,-60,30],[108,-34,22],[150,-22+w*3,18]],s:.9},tp:{n:[[96,-60,30],[140,-44,22],[172,-34-w*3,18]],s:.9},dau:{...p.dau,x:p.dau.x+18,y:p.dau.y+16+w*3,r:.10+w*.02},mat:{...p.mat,mo:.9,vui:0,mieng:.25+.12*w}}};   // ôm chặt chùm lông, vừa giữ vừa gặm
function*mot(d,q,i,n){
  const c=d.c(q),S=d.S,T=d.tinh(q),lech=(i-(n-1)/2)*64*S;let nhay=0;yield*d.cho(.12*i+.05);
  for(let w;w=d.o.can?.();){const f=d.nen(q);if(!f){yield;continue}const dx=w.x+lech-c.X,cao=(f.y-w.y)/S;
    if(w.giu){d.dang(q,'ngoi',{nhin:[w.x,w.y]});yield*d.cho(.25);continue}
    if(nhay>(T.ngu>.1?3:7)){nhay=0;d.dang(q,'bep',{nhin:[w.x,w.y]});yield*d.cho(rnd(1.6,3.2),()=>{const w=d.o.can?.();if(w)c.dien.nhin=[w.x,w.y]});continue}   // mệt, nằm nghỉ mà mắt vẫn dõi theo
    if(abs(dx)>(cao<130?84:46)*S){const v=(abs(dx)>260*S?270:170)*T.toc;d.dang(q,'di',{});for(let t=0;t<.3;){const dt=yield;t+=dt;const w=d.o.can?.(),F=d.nen(q);if(!w||!F)break;const e=w.x+lech-c.X;if(abs(e)<34*S)break;c.dir=sign(e);c.X=clamp(c.X+c.dir*min(abs(e),v*S*dt),F.x0+36*S,F.x1-36*S)}if(abs(w.x+lech-c.X)<abs(dx)-2)continue}
    c.dir=sign(w.x-c.X)||c.dir;
    if(cao>262&&chance(.8)){d.dang(q,'ngoi',{nhin:[w.x,w.y],sua:chance(.5)?VO(.4):null});c.t=0;if(chance(.18))d.noi(q,pick(['MEO!','MEO MEO!','MEO?']),.8);yield*d.cho(rnd(.4,.9),()=>{const w=d.o.can?.();if(w&&c.dien)c.dien.nhin=[w.x,w.y]});continue}   // cao quá: ngồi dòm, khua tay
    d.dang(q,'rinh',{a:1,nhin:null});yield*d.cho(rnd(.28,.85)/T.toc);if(!(w=d.o.can?.())||w.giu)continue;
    const on={...c.on},F=d.nen(q);if(!F)continue;c.dir=sign(w.x-c.X)||c.dir;const H=clamp((F.y-w.y)/S-72,16,186),x=clamp(w.x-c.dir*20*S,F.x0+36*S,F.x1-36*S);let bat=false;nhay++;d.am('nhun',.4);
    yield*d.nhay(q,x,()=>d.o.surf(on,q)?.y??F.y,{cao:H,giay:mix(.42,.74,H/186),on,f:u=>{const w=d.o.can?.();if(bat||!w||w.giu||u<.12)return;if(hypot(c.X+c.dir*24*S-w.x,c.Y-76*S-w.y)<50*S){bat=true;w.giu=q;w.tuot=false;w.neo=()=>[c.X+c.dir*30*S,c.Y-(c.on?14:84)*S];d.am('la',.7)}}});
    if(bat){d.dang(q,'bep',{nhin:null,goc:1,sua:OM});d.sao(q,3);d.than(q,.5);const g=rnd(1.2,2.4);let tim=.5;for(let t=0;t<g;){const dt=yield;t+=dt;const w=d.o.can?.();if(!w||w.tuot||w.giu!=q)break;if((tim-=dt)<0){tim=rnd(.6,1);d.tim(q,1)}}const w=d.o.can?.();if(w&&w.giu==q){const giat=w.tuot;w.giu=w.neo=null;w.tuot=false;if(giat){d.noi(q,'MEO!',.7);d.dang(q,'rinh',{a:.4,w:0,nhin:null});yield*d.cho(.3)}}yield*d.cho(.35)}
    else if(H>120&&chance(.22)){d.dang(q,'xoai',{});d.sao(q,3);yield*d.cho(1.15)}else yield*d.cho(rnd(.08,.3))}
  d.dang(q,'ngoi',{nhin:null,goc:.4,sua:(p,T)=>({...p,mat:{...p.mat,nx:sin(T*3.4),mo:1.15}})});yield*d.cho(rnd(.9,1.6));if(chance(.6))d.noi(q,'MEO?',.8);yield*d.cho(.6)   // ơ, đâu mất rồi
}
function*cancau(d,...L){if(!(yield*d.hen(L[0],L,400,true)))return;try{yield*d.dua(...L.map((q,i)=>mot(d,q,i,L.length)))}finally{const w=d.o.can?.();if(w)w.giu=w.neo=null}}

/* ======================== ra đón chủ ======================== */
/* mấy món mèo nhặt về tặng; gốc là tâm món đồ, bề ngang khoảng 26 */
const QUA=[
  cr=>ghep(cr,[[D([[13,0],[7,-7,-5,-7,-9,0],[-16,-6],[-14,0],[-16,6],[-9,0],[-5,7,7,7,13,0]]),'#6fb0d8'],[B(7,-1.5,1.4),TOI]]),
  cr=>{ghep(cr,[[D([[-13,4],[-8,-10,6,-11,14,-4],[8,8,-5,9,-13,4]]),'#8cbf4d']]);gap(cr,[[-15,5],[-4,1,4,-2,11,-4]],false);net(cr,'#5d8a2c',1.6)},
  cr=>{ghep(cr,[[B(0,0,11),'#8e6cc3']]);bau(cr,0,0,8);net(cr,'#6d4ea3',1.4);for(const[x,y]of[[-3,-3],[3,-3],[-3,3],[3,3]]){bau(cr,x,y,1.6);to(cr,'#4d3478')}},
  cr=>{ghep(cr,[[B(0,0,12),'#ef7da0']]);for(const a of[-.7,0,.7]){gap(cr,[[-9,a*9-3],[-3,a*14+4,4,a*14+4,9,a*9-2]],false);net(cr,'#c9507a',1.6)}},
  cr=>{ghep(cr,[[D([[-12,8],[-8,-6,4,-14,14,-11],[13,0,2,9,-8,7]]),'#f4f1ea']]);gap(cr,[[-15,11],[-4,2,4,-4,11,-9]],false);net(cr,'#9aa0a8',1.4)},
  cr=>{ghep(cr,[0,1,2,3,4].map(i=>[B(cos(i*TAU/5-1.57)*7,sin(i*TAU/5-1.57)*7,5.4),'#ff9fb8']));bau(cr,0,0,4);to(cr,'#ffd257')},
  cr=>chuotCot(cr,.5)];   // chuột đồ chơi, có dây cót
const NGAM=ve=>({om:(p,om)=>om(p.dau.x,p.dau.y+p.dy+80,70),ve:(cr,p)=>{cr.save();cr.translate(p.dau.x+114*sin(p.mat.nx*.40)*.9,p.dau.y+p.dy+68);cr.rotate(p.dau.r);cr.scale(3,3);ve(cr);cr.restore()}});
/* chủ vừa quay lại máy: cả nhà chạy tới chỗ con trỏ mừng. Con thân nhất tha về một món quà nhỏ, đặt xuống khoe */
function*don(d,...L){
  const S=d.S,m=d.o.chuot,x=m.x;L=[...L].sort((a,b)=>d.than(b)-d.than(a));for(const q of L)if(!d.c(q).home)d.noi(q,pick(['MEO!','MEO MEO!','MEO?']),.8);if(!(yield*d.hen(L[0],L,420,true)))return;
  const n=L.length,X=[0,-1,1].slice(0,n),f=d.nen(L[0]);if(!f)return;const giua=clamp(x,f.x0+(n>1?150:50)*S,f.x1-(n>2?150:50)*S),cho=[...X].sort((a,b)=>a-b).map(v=>giua+v*112*S),thu=[...L].sort((a,b)=>d.c(a).X-d.c(b).X),a=L[0],tang=d.than(a)>.15,ve=pick(QUA);if(tang)d.c(a).mon=[NGAM(ve)];
  yield*d.dua(...thu.map(function*(q,i){const c=d.c(q),lanh=d.tinh(q).chanh&&d.than(q)<.35;yield*d.toi(q,cho[i],(lanh?80:250)*d.tinh(q).toc);if(lanh){c.dir=-(sign(x-c.X)||1);d.dang(q,'ngoi',{nhin:null,goc:1});yield*d.cho(1.4);d.dang(q,'ngoi',{nhin:[m.x,m.y]});d.noi(q,'MEO…');yield*d.cho(1.2);return}   // con chảnh: làm bộ không quan tâm, rồi vẫn liếc
    c.dir=sign(x-c.X)||c.dir;if(q==a&&tang)return;d.dang(q,'xoa',{a:0,goc:.3});d.noi(q,'MEO MEO!',1);for(let v=0;v<3;v++){d.tim(q,1);yield*d.cho(.6,(u,dt,t)=>{if(c.dien)c.dien.a=sin(d.t*3+i)*.8})}d.dang(q,'ngoi',{nhin:[m.x,m.y]});yield*d.cho(.6)}));
  if(tang){const c=d.c(a),h=c.dir;d.dang(a,'rinh',{a:.5,w:0,nhin:null});yield*d.cho(.45);c.mon=null;const v=d.vat({x:c.X+h*56*S,y:c.Y-11*S,s:S*1.2,o:[-26,-20,26,20],hz:20,ve:(cr,t)=>{const u=min(1,t*3);cr.scale(u,u);if(v.het)cr.scale(v.het,v.het);ve(cr)}});v.het=1;d.am('ting',.6);d.sao(a,3);d.dang(a,'ngoi',{nhin:null,goc:.3,sua:mat({mo:1.15})});d.noi(a,'MEO!',1);yield*d.cho(1);d.dang(a,'xoa',{a:0,goc:.3});d.tim(a,3);yield*d.cho(1.6);d.dang(a,'ngoi',{nhin:[v.x,v.y]});for(const q of L)if(q!=a)d.tha(q,'sit');d.than(a,.5);d.tha(a,'sit',{dur:5});yield*d.cho(9);yield*d.cho(.4,u=>{v.het=max(.01,1-em(u))})}
  for(const q of L)d.than(q,1)
}

/* ======================== chuột đồ chơi dây cót ======================== */
/* rơi xuống sàn chỗ con trỏ, chạy từng quãng, thấy mèo tới gần là vọt. Cót hết dần thì chậm lại, con nào vồ được sau cùng thì tha đi khoe.
   m: x, y chỗ nó đang ở, h hướng, v tốc độ, cot 1 là vừa lên dây xong, giu con mèo đang ôm nó */
const veChuot=m=>(cr,t)=>{cr.scale(m.h,1);cr.translate(0,-8);const w=m.giu?sin(t*34)*.10:min(1,abs(m.v)/200);cr.rotate(m.giu?w:sin(t*26)*.05*w);cr.translate(0,-abs(sin(t*21))*1.6*(m.giu?0:w));
  chuotCot(cr,m.q)};
function*chuotdc(d,...L){
  const S=d.S,san=d.san(L[0]),on=san.on,F=()=>d.o.surf(on,L[0]),con=d.o.chuot,m={x:clamp(con.x,san.x0+70*S,san.x1-70*S),y:min(con.y,san.y-90*S),h:1,v:0,cot:1,q:0,giu:null,nghi:0,lach:0,mien:0,xong:null};m.h=m.x>(san.x0+san.x1)/2?-1:1;
  const v=d.vat({x:m.x,y:m.y,s:S*1.4,hz:40,o:[-34,-32,30,8],ve:(cr,t)=>veChuot(m)(cr,t)}),dat=()=>{v.x=m.x;v.y=m.y};
  // rơi xuống, nảy hai cái
  const roi=function*(){let vy=0,nay=0;for(let t=0;t<4&&nay<3;){const dt=yield,f=F();t+=dt;if(!f)return;vy+=1500*S*dt;m.y+=vy*dt;if(m.y>=f.y){m.y=f.y;if(!nay++)d.am('coc',.8);vy=nay<3?-vy*.38:0}dat()}for(let i=0;i<3;i++){d.am('xeo',.35);yield*d.cho(.24,(u,dt)=>{m.q+=dt*9})}};
  for(const q of L)if(d.c(q).calm)d.noi(q,'MEO?',.7);let du=false;yield*d.dua(roi(),function*(){du=yield*d.hen(L[0],L,420,true)}());if(!du)return;
  const chay=function*(){const dai=rnd(16,22);let bon=rnd(.5,1.1),keu=0;while(m.cot>0||m.giu){const dt=yield,f=F();if(!f)return;m.y=f.y;m.mien-=dt;if(m.giu){m.v=0;dat();continue}
      m.cot=max(0,m.cot-dt/dai);m.q+=dt*(2+abs(m.v)/40)*sqrt(m.cot);m.lach-=dt;let gan=null,xa=1e9;for(const q of L){const e=m.x-d.c(q).X;if(abs(e)<abs(xa)){xa=e;gan=q}}
      const so=gan&&abs(xa)<150*S,mep=70*S;if(so&&m.lach<0&&m.nghi<=0)m.h=sign(xa)||1;   // thấy mèo thì quay đầu chạy, bí đường thì luồn qua chân mèo
      if(m.x<f.x0+mep&&m.h<0||m.x>f.x1-mep&&m.h>0){m.h=-m.h;m.lach=.9;m.nghi=0}
      if((m.nghi-=dt)>0){m.v+=(0-m.v)*min(1,dt*9)}else{if((bon-=dt)<0&&!so){bon=rnd(.5,1.4);m.nghi=rnd(.35,1);if(chance(.4))m.h=-m.h}else if(bon<0){bon=rnd(.7,1.6);m.nghi=rnd(.16,.4)}const V=(so||m.lach>0?340:170)*S*mix(.35,1,m.cot);m.v+=(V-m.v)*min(1,dt*8)}
      m.x=clamp(m.x+m.h*m.v*dt,f.x0+24*S,f.x1-24*S);if((keu-=dt*abs(m.v)/200)<0){keu=.45;d.am('coc',.12)}dat()}};
  const duoi=function*(q,i){const c=d.c(q),T=d.tinh(q);yield*d.cho(.14*i);let truot=0;
    while(m.cot>0||m.giu){const f=d.nen(q);if(!f)return;const e=m.x-c.X;
      if(m.giu){if(abs(e)<100*S)yield*d.toi(q,c.X-sign(e||1)*40*S,90);c.dir=sign(m.x-c.X)||c.dir;d.dang(q,'ngoi',{nhin:[m.x,m.y-8]});if(chance(.25))d.noi(q,'MEO!',.6);yield*d.cho(.35);continue}
      if(truot>(T.ngu>.1?2:5)){truot=0;d.dang(q,'bep',{nhin:null});yield*d.cho(rnd(1,2),()=>{if(c.dien)c.dien.nhin=[m.x,m.y-8]});continue}   // mệt, nằm nghỉ một chút mà mắt vẫn dõi theo
      if(abs(e)>104*S){d.dang(q,'di',{});for(let t=0;t<.24;){const dt=yield,F=d.nen(q);t+=dt;if(!F)return;const e=m.x-c.X;if(abs(e)<70*S)break;c.dir=sign(e);c.X=clamp(c.X+c.dir*min(abs(e),285*T.toc*S*dt),F.x0+36*S,F.x1-36*S)}continue}
      c.dir=sign(e)||c.dir;d.dang(q,'rinh',{a:1,nhin:null});yield*d.cho(rnd(.16,.5)/T.toc);if(m.giu)continue;const g=d.nen(q);if(!g)return;const x=clamp(m.x+m.h*m.v*.2-c.dir*26*S,g.x0+36*S,g.x1-36*S);d.am('nhun',.4);yield*d.nhay(q,x,()=>d.o.surf(on,q)?.y??g.y,{cao:rnd(26,48),giay:.32,on});c.dir=sign(m.x-c.X)||c.dir;
      if(!m.giu&&m.mien<0&&abs(m.x-c.X)<62*S&&chance(.72)){m.giu=q;m.nghi=0;truot=0;d.truoc(q);d.bui(q,3);d.sao(q,2);d.am('la',.5);d.dang(q,'bep',{nhin:null,goc:1,sua:OM});let tim=.4;const x0=m.x;yield*d.cho(rnd(1.1,1.9),(u,dt)=>{m.x=mix(x0,c.X+c.dir*44*S,min(1,u*6));m.h=c.dir;if((tim-=dt)<0){tim=.7;d.tim(q,1)}});if(m.cot<.12){m.cot=0;m.xong=q;m.giu=null;return}
        // tuột mất: con chuột vọt ra trước mũi
        m.giu=null;m.mien=.8;m.lach=.7;m.v=430*S;m.h=c.dir;d.am('xeo',.4);d.dang(q,'ngoi',{nhin:null,goc:0,sua:mat({mo:1.3})});d.noi(q,'MEO?',.7);yield*d.cho(.4)}
      else{truot++;if(chance(.2)){d.dang(q,'xoai',{});d.sao(q,3);yield*d.cho(.9)}else yield*d.cho(rnd(.08,.3))}}};
  yield*d.dua(chay(),...L.map(duoi));if(!F())return;
  // hết cót: con giữ được nó, không thì con gần nhất, tha đi một vòng cho cả nhà xem
  const a=m.xong||[...L].sort((p,q)=>abs(d.c(p).X-m.x)-abs(d.c(q).X-m.x))[0],c=d.c(a),K=L.filter(q=>q!=a);for(const q of K)d.dang(q,'ngoi',{nhin:[m.x,m.y-8]});if(!m.xong){yield*d.toi(a,m.x-(sign(m.x-c.X)||1)*34*S,120);c.dir=sign(m.x-c.X)||c.dir;d.dang(a,'ngoi',{nhin:null,sua:VO(.3)});c.t=0;yield*d.cho(.7)}
  d.dang(a,'rinh',{a:.5,w:0,nhin:null});yield*d.cho(.35);d.bo(v);c.mon=[NGAM(cr=>QUA.at(-1)(cr))];const f=F(),h=c.X-f.x0>f.x1-c.X?-1:1,x=c.X+h*rnd(150,260)*S;d.dang(a,'di',{});yield*d.dua(d.toi(a,x,95,{sua:p=>({...p,dau:{...p.dau,y:p.dau.y-10,r:-.08},mat:{...p.mat,mo:0,vui:1}})}),...K.map(function*(q){yield*d.cho(2,()=>{const k=d.c(q);if(k.dien&&d.giu(q))k.dien.nhin=[c.X,c.Y-60*S]})}));
  d.dang(a,'ngoi',{nhin:null,goc:.3,sua:mat({mo:0,vui:1})});d.tim(a,3);d.sao(a,3);d.am('ting',.6);for(const q of K)if(chance(.6))d.noi(q,'MEO!',.9);yield*d.cho(1.8);c.mon=null;const w=d.vat({x:c.X+c.dir*52*S,y:c.Y,s:S*1.4,o:[-34,-32,30,8],hz:20,ve:(cr,t)=>{const z=w.z??1;cr.scale(z,z);veChuot(m)(cr,t)}});m.h=c.dir;m.v=0;d.am('coc',.5);d.than(a,1);for(const q of L)d.tha(q,'sit',{dur:rnd(2,5)});yield*d.cho(5);yield*d.cho(.35,u=>{w.z=max(.01,1-em(u))})
}
const co=t=>(D,o)=>!!o.mon?.(t);
export const TRO=[{ma:'chuotdc',t:'Chuột đồ chơi',f:chuotdc,it:1,het:1,tay:1,nang:0},{ma:'hat',t:'Lắc hộp hạt',f:hat,it:1,het:1,tay:1,nang:0,duoc:co('bat')},{ma:'cancau',t:'Cần câu lông vũ',f:cancau,it:1,het:1,tay:1,nang:0,duoc:(D,o)=>!!o.can?.()},{ma:'don',t:'Ra đón chủ',f:don,it:1,het:1,tay:1,nang:0},
  {ma:'an',t:'Ăn hạt',f:an,it:1,vat:1,nang:1.8,duoc:(D,o)=>o.mon?.('bat')?.day>.08},{ma:'xin',t:'Xin ăn',f:xin,it:1,vat:1,nang:.8,duoc:(D,o)=>o.mon?.('bat')?.day<=.08},
  {ma:'chuithung',t:'Chui vào thùng',f:chuithung,it:1,het:1,vat:1,nang:3,duoc:(D,o)=>{const k=o.mon?.('thung');return!!k&&!k.trong}}];
