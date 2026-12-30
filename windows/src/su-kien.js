// Chuyện vui của mèo: mỗi sự kiện là một kịch bản viết như kể chuyện, chạy từng khung hình bằng `yield`.
// Kịch bản mượn mèo (trạng thái `dien` trong meo.js), bày đồ vật ra (mỗi món là một lớp hình riêng), diễn xong thì trả mèo, dọn sạch.
// Người dùng nhấc mèo giữa chừng, mở phim toàn màn hình hay đổi cỡ thì buổi diễn dừng ngay và cũng dọn sạch.
import * as V from 'dovat';
import {clamp,mix,em,MU} from 'dovat';

const {sin,cos,abs,min,max,PI,floor,ceil,round,sign,hypot,sqrt,random}=Math,TAU=2*PI;
const rnd=(a,b)=>a+random()*(b-a),pick=a=>a[random()*a.length|0],chance=p=>random()<p;
const MAU_VUI=['#ef5b5b','#ff9f3f','#ffc83d','#5bd06b','#4aa8ff','#9a6bff','#ff6fa3'],LONG={den:'#1b1d22',trang:'#ffffff',tamthe:'#f2a154',muop:'#a98f74',xam:'#8d98a5'};
const HARD=['held','air','climb','land','fall','roll','flip','scare'];

/* ======================== một món đồ trên màn hình ======================== */
export class Vat {
  // x, y chỗ đặt (điểm ảnh lô-gic); o [trái, trên, phải, dưới] khung vẽ tính theo cỡ mèo; ve(cr, t); hz số lần vẽ lại mỗi giây, 0 là chỉ khi `ban`
  constructor(sk,o){Object.assign(this,{x:0,y:0,s:sk.S,g:0,o:[-20,-20,20,20],hz:0,xuyen:true,t:0,cu:0,ban:true},o);this.sk=sk;this.id=sk.so++}
  cap(dt,K){this.t+=dt;this.cu+=dt;const{s,o}=this;
    if(this.ban||this.hz&&this.cu>=1/this.hz){this.ban=false;this.cu=0;const X=this.x*K,Y=this.y*K,L=floor(X+o[0]*s*K)-1,T=floor(Y+o[1]*s*K)-1,W=ceil(X+o[2]*s*K)+1-L,H=ceil(Y+o[3]*s*K)+1-T;this.ox=L-X;this.oy=T-Y;
      may.vatVe(this.id,this.xuyen,[L,T,W,H],cr=>{cr.translate(X-L,Y-T);cr.scale(s*K,s*K);if(this.g)cr.rotate(this.g);this.ve(cr,this.t)});if(!this.co){this.co=true;this.keAt=0}}
    else may.vatDoi(this.id,round(this.x*K+this.ox),round(this.y*K+this.oy));
    if(this.ke&&(this.keAt=(this.keAt||0)-dt)<=0){this.keAt=.8;may.vatKe(this.id,this.ke[0].i,this.ke[1])}}
  /* đứng trước (true) hay sau (false) con mèo */
  dat(con,truoc){if(!this.ke||this.ke[0]!=con||this.ke[1]!=truoc){this.ke=[con,truoc];this.keAt=0}return this}
}

/* ======================== một buổi diễn ======================== */
class Dien {
  constructor(sk,su,con){this.sk=sk;this.su=su;this.con=con;this.muonDs=new Set;this.vatDs=new Set;this.t=0}
  get S(){return this.sk.S}get nha(){return this.sk.nha}
  c(con=this.con){return con.pet.cat}
  /* ---- mượn mèo, bảo nó làm dáng ---- */
  muon(con,k='ngoi',o){const c=con.pet.cat;c.cut=null;c.q=c.after=null;c.set('dien',{dien:{k,...o}});this.muonDs.add(con);return c}
  dang(con,k,o){const c=con.pet.cat;if(c.dien?.k!=k)c.t=0;c.dien={k,...o};return c}
  tha(con,s,o){this.muonDs.delete(con);const c=con.pet.cat;c.phu2=null;if(c.s=='dien'){if(s)c.set(s,o);else if(c.on)c.set('sit',{dur:rnd(1.5,3)});else{c.Y=min(c.Y,this.san(con).y-4);c.set('air',{vx:0,vy:0,...o})}}}   // đang rơi qua cổng mà bị cắt ngang thì đừng để kẹt dưới sàn
  vat(o){const v=new Vat(this.sk,o);this.vatDs.add(v);return v}
  bo(...L){for(const v of L)if(this.vatDs.delete(v)&&v.co)may.vatBo(v.id)}
  noi(con,s,giay=1.5){con.pet.say(s,giay)}
  phu(con,...L){this.c(con).phu2=L.length?L.map(k=>MU[k]):null}
  /* ---- mặt sàn dưới chân con mèo ---- */
  san(con=this.con){const c=this.c(con),i=this.nha._monAt(c.X,c.Y),a=this.nha._mons[i];return{m:i,y:a.wy+a.wh-3,x0:a.wx,x1:a.wx+a.ww,top:a.wy,cao:a.wh}}
  /* ---- thời gian ---- */
  *cho(giay,f){for(let t=0;t<giay;){const dt=yield;t+=dt;f?.(min(1,t/giay),dt,t)}}
  *cho_(giay,dk){for(let t=0;t<giay&&!dk();)t+=yield}
  /* đi bộ (hay chạy) trên mặt đang đứng tới x */
  *toi(con,x,v=78,o){const c=this.c(con),f=c.on?this.nha._surf(c.on,con):null;if(f)x=clamp(x,f.x0+36*this.S,f.x1-36*this.S);if(abs(x-c.X)<4)return;this.dang(con,'di',o);
    for(let n=0;abs(x-c.X)>2&&n<20;){const dt=yield;n+=dt;c.dir=sign(x-c.X);c.X+=c.dir*min(abs(x-c.X),v*this.S*dt)}}
  /* nhảy một vòng cung tới x, y (y là hàm hoặc số); xong thì nếu `san` là đứng lại trên sàn */
  *nhay(con,x,y,{cao=60,giay=.5,k='vot',xoay=0,san=false,f,co}={}){const c=this.c(con),x0=c.X,y0=c.Y,Y=typeof y=='function'?y:()=>y,X=typeof x=='function'?x:()=>x;c.on=null;if(abs(X()-x0)>3)c.dir=sign(X()-x0);this.dang(con,k,{a:-1,co});
    for(let t=0;t<giay;){const dt=yield;t+=dt;const u=min(1,t/giay);c.X=mix(x0,X(),u);c.Y=mix(y0,Y(),u)-4*u*(1-u)*cao*this.S;c.dien.a=u*2-1;c.dien.xoay=xoay*em(u)*TAU*c.dir;f?.(u,dt)}
    c.dien.xoay=0;if(san)this.dapSan(con)}
  dapSan(con){const c=this.c(con),f=this.san(con);c.on={kind:'floor',m:f.m};c.Y=f.y}
  /* bụi tung dưới chân, sao, tim */
  bui(con,n=5,x,y){const c=this.c(con),S=this.S;if(x!=null&&abs(x-c.X)>60*S){const L=[];for(let i=0;i<n;i++)L.push([rnd(-24,24),-rnd(0,6),rnd(-50,50),-rnd(10,45),rnd(3,6)]);const v=this.vat({x,y:y??c.Y,o:[-60,-40,60,8],hz:40,ve:(cr,t)=>{for(const[a,b,vx,vy,r]of L){V.bau(cr,a+vx*t,b+vy*t,r*max(.05,1-t/.55));V.to(cr,V.TRANG,.9*(1-t/.55))}}});v.het=.54;return}for(let i=0;i<n;i++)con.pet.fx().push({t:'p',x:(x??c.X)+rnd(-24,24)*S,y:(y??c.Y)-rnd(0,6)*S,vx:rnd(-50,50)*S,vy:-rnd(10,45)*S,life:0,max:rnd(.35,.6),s:rnd(3,6)*S})}
  sao(con,n=5){for(let i=0;i<n;i++)con.pet.star()}
  tim(con,n=3){for(let i=0;i<n;i++)con.pet.heart()}
  /* giấy vụn mừng */
  mung(x,y,n=46){const L=[];for(let i=0;i<n;i++){const a=rnd(-PI*.9,-PI*.1),v=rnd(70,250);L.push({x:rnd(-6,6),y:0,vx:cos(a)*v,vy:sin(a)*v,r:rnd(2.5,4.6),g:rnd(0,6),q:rnd(-9,9),s:rnd(1.3,2.3),m:pick(MAU_VUI)})}const v=this.vat({x,y,o:[-230,-190,230,90],hz:40,ve:(cr,t)=>V.manh(cr,L,t)});v.het=2.4;return v}
}

/* ======================== kịch bản ======================== */
function*len(d){
  const{con,S}=d,c=d.c(),f=d.san(),r=17*S,m=pick(MAU_VUI),dau=clamp(c.X+pick([-1,1])*rnd(150,300)*S,f.x0+70*S,f.x1-70*S);
  const b={x:dau,y:max(f.top,f.y-420*S),vx:0,vy:0,g:0};let xa=dau,xb=dau;
  const soi=d.vat({x:0,y:f.y,s:1,hz:18,o:[dau,-12,dau+1,4],ve:cr=>{const L=[];const n=ceil(abs(b.x-dau)/7);for(let i=0;i<=n;i++){const x=mix(dau,b.x,i/max(1,n));L.push([x,-3+sin(x*.055)*3*S])}if(L.length>1){V.gap(cr,L,false);V.net(cr,V.TRANG,4.6*S);V.gap(cr,L,false);V.net(cr,m,2.2*S)}}});
  const qua=d.vat({o:[-22,-22,22,22],hz:40,xuyen:false,ve:cr=>V.len(cr,m),bam(){b.vx+=(chance(.5)?1:-1)*rnd(260,480)*S;b.vy=-rnd(260,420)*S}});
  const ly=dt=>{b.vy+=1700*S*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>f.y-r){b.y=f.y-r;b.vy=abs(b.vy)>90*S?-b.vy*.48:0;b.vx*=Math.exp(-1.1*dt)}if(b.x<f.x0+r){b.x=f.x0+r;b.vx=abs(b.vx)*.6}if(b.x>f.x1-r){b.x=f.x1-r;b.vx=-abs(b.vx)*.6}b.g+=b.vx*dt/r;qua.x=b.x;qua.y=b.y;qua.g=b.g;xa=min(xa,b.x);xb=max(xb,b.x);soi.o=[xa-6,-12,xb+6,4]};
  ly(0);d.dang(con,'ngoi',{nhin:[b.x,b.y]});for(let t=0;t<1.3;){const dt=yield;t+=dt;ly(dt);c.dien.nhin=[b.x,b.y];c.dir=sign(b.x-c.X)||1}
  d.noi(con,pick(['MEO!','MÉO!','MEO MEO!']));
  for(let n=0,het=0;n<6&&het<15;n++){
    // đuổi tới gần, rình một chút rồi vồ
    d.dang(con,'di');while(abs(b.x-c.X)>74*S&&het<15){const dt=yield;het+=dt;ly(dt);c.dir=sign(b.x-c.X);c.X+=c.dir*min(215*S*dt,abs(b.x-c.X))}
    c.dir=sign(b.x-c.X)||1;d.dang(con,'rinh',{a:1});for(let t=0,k=rnd(.35,.8);t<k;){const dt=yield;t+=dt;het+=dt;ly(dt)}
    yield*d.nhay(con,()=>clamp(b.x-c.dir*20*S,f.x0+40*S,f.x1-40*S),f.y,{cao:44,giay:.34,san:true,f:(u,dt)=>ly(dt)});
    d.dang(con,'bep');d.bui(con,4);const xa=c.X<f.x0+190*S?1:c.X>f.x1-190*S?-1:c.dir;b.vx=xa*rnd(300,560)*S;b.vy=-rnd(170,420)*S;for(let t=0;t<.35;){const dt=yield;t+=dt;het+=dt;ly(dt)}
  }
  // ôm bóng nằm ngửa đạp
  d.dang(con,'di');for(let t=0;abs(b.x-c.X)>8*S&&t<4;){const dt=yield;t+=dt;b.vx*=Math.exp(-5*dt);ly(dt);c.dir=sign(b.x-c.X);c.X+=c.dir*min(230*S*dt,abs(b.x-c.X))}
  d.dang(con,'ngua');qua.dat(con,true);yield*d.cho(3,(u,dt,t)=>{const k=em(t/.25);qua.x=c.X+sin(t*7)*5*S;qua.y=mix(b.y,f.y-(72+abs(sin(t*6))*17)*S,k);qua.g+=dt*5;if(chance(dt*1.6))con.pet.heart()});
  b.x=qua.x;b.y=qua.y;b.vx=c.dir*170*S;b.vy=-200*S;d.dang(con,'ngoi',{});yield*d.cho(1.6,(u,dt)=>{ly(dt);qua.s=S*(1-em((u-.5)*2));c.dien.nhin=[b.x,b.y]});
}

function*thung(d){
  const{con,S}=d,c=d.c(),f=d.san(),nhan=pick(['HÀNG DỄ CƯNG','XE CỦA MÈO','CẤM MỞ','MÈO TƯƠI']),b={x:clamp(c.X+pick([-1,1])*rnd(150,240)*S,f.x0+95*S,f.x1-95*S),y:f.y-480*S,g:0,vx:0};if(abs(b.x-c.X)<100*S)b.x=c.X<(f.x0+f.x1)/2?c.X+170*S:c.X-170*S;
  let bep=0,mo=1;const o=[-90,-92,90,14],sau=d.vat({o,ve:cr=>{cr.scale(1+bep*.1,1-bep*.2);V.thungSau(cr,mo)}}).dat(con,false),truoc=d.vat({o,xuyen:false,ve:cr=>{cr.scale(1+bep*.1,1-bep*.2);V.thungTruoc(cr,nhan)},bam(){rung=1}}).dat(con,true);let rung=0;
  const xep=()=>{for(const v of [sau,truoc]){v.x=b.x+(rung>0?sin(rung*60)*4*S:0);v.y=b.y;v.g=b.g;v.ban=true}};xep();
  let vy=0,nay=0;d.dang(con,'ngoi',{});while(nay<3){const dt=yield;vy+=1900*S*dt;b.y+=vy*dt;if(b.y>f.y){b.y=f.y;nay++;if(nay==1){d.noi(con,'!?',.9);d.bui(con,8,b.x)}bep=.9/nay;vy=-vy*.32}bep*=Math.exp(-9*dt);c.dien.nhin=[b.x,b.y-40*S];c.dir=sign(b.x-c.X);xep()}
  yield*d.cho(.7);const ben=sign(c.X-b.x)||1;yield*d.toi(con,b.x+ben*98*S);c.dir=-ben;d.dang(con,'rinh',{a:.5,w:0});yield*d.cho(.8);d.noi(con,'MEO…?',1);yield*d.cho(.7);
  // nhảy vào
  d.dang(con,'rinh',{a:1});yield*d.cho(.5);truoc.dat(con,false);yield*d.nhay(con,b.x,f.y+16*S,{cao:96,giay:.52,f:u=>{if(u>.55){truoc.dat(con,true);c.dien.cat=f.y-5*S}}});
  const trong=(y,k='ngoi',q)=>{d.dang(con,k,{cat:f.y-5*S,...q});c.Y=f.y+y*S;c.X=b.x};trong(16);bep=.7;d.sao(con,4);yield*d.cho(.6,(u,dt)=>{bep*=Math.exp(-9*dt);xep()});d.noi(con,'MEO!');yield*d.cho(1.5);
  // lái thùng đi chơi
  d.noi(con,'MEO MEO!',1.3);yield*d.cho(.9,()=>{b.g=sin(random()*6)*.02;xep()});let h=b.x<(f.x0+f.x1)/2?1:-1;
  for(let i=0;i<2;i++){const dich=clamp(b.x+h*rnd(380,620)*S,f.x0+100*S,f.x1-100*S);c.dir=h;let bui=0;for(let n=0;abs(dich-b.x)>5*S&&n<5;){const dt=yield;n+=dt;b.vx=mix(b.vx,h*clamp(abs(dich-b.x)*2.6,60*S,400*S),1-Math.exp(-4*dt));b.x+=b.vx*dt;if((dich-b.x)*h<0)b.x=dich;b.g=-b.vx/S*.00022+sin(n*34)*.012;c.X=b.x;c.Y=f.y+(16+sin(n*34)*1.6)*S;c.dien.xoay=b.g;c.dien.cat=f.y-5*S;if((bui-=dt)<0){bui=.08;d.bui(con,1,b.x-h*62*S,f.y)}xep()}
    b.vx=0;b.g=h*.10;xep();d.bui(con,6,b.x+h*50*S,f.y);yield*d.cho(.35,u=>{b.g=h*.10*(1-u);xep()});c.dien.xoay=0;h=-h;yield*d.cho(.3)}
  // chơi trốn tìm
  for(const x of [-22,20]){yield*d.cho(.35,u=>{c.Y=f.y+mix(16,118,em(u))*S;c.X=b.x+x*S*em(u)});yield*d.cho(rnd(.8,1.4),()=>{rung=chance(.03)?.3:max(0,rung-.02);xep()});rung=0;xep();yield*d.cho(.16,u=>{c.Y=f.y+mix(118,8,em(u))*S});d.noi(con,x<0?'MÉO!':'MEO!',.9);bep=.25;yield*d.cho(.9,(u,dt)=>{bep*=Math.exp(-9*dt);xep();c.Y=f.y+mix(8,16,em(u*3))*S})}
  c.X=b.x;const di=b.x<(f.x0+f.x1)/2?1:-1;c.dien.cat=null;truoc.dat(con,false);yield*d.nhay(con,clamp(b.x+di*135*S,f.x0+40*S,f.x1-40*S),f.y,{cao:92,giay:.5,san:true});d.bui(con);d.dang(con,'ngoi',{nhin:[b.x,b.y]});
  yield*d.cho(.6);yield*d.cho(.35,u=>{for(const v of [sau,truoc]){v.s=S*(1-em(u));v.ban=true}if(chance(.5))d.bui(con,1,b.x,f.y)});
}

function*caRoi(d){
  const S=d.S,f=d.san(),D=[...d.ds],L=[],m=['#5b9bd5','#f2994a','#6cc08b','#e57f9b'];
  for(let i=0;i<D.length*2;i++){const c=d.c(D[i%D.length]);let x=c.X+(i<D.length?1:-1)*rnd(60,260)*S;if(x<f.x0+60*S||x>f.x1-60*S)x=2*c.X-x;x=clamp(x,f.x0+50*S,f.x1-50*S);const q={x,y:max(f.top,f.y-520*S)-i*90*S,vy:0,g:rnd(-1,1),k:0,nay:0};q.v=d.vat({x:q.x,y:q.y,g:q.g,o:[-34,-34,34,34],xuyen:false,bam(){q.vy=-rnd(300,460)*S;q.nay=0},ve:cr=>q.k<1?(V.ca(cr,m[i%4])):V.xuongCa(cr)});L.push(q)}
  const roi=dt=>{for(const q of L){if(q.nay>=3&&q.vy==0)continue;q.vy+=1500*S*dt;q.y+=q.vy*dt;if(q.y>f.y-10*S){q.y=f.y-10*S;q.nay++;q.vy=q.nay<3?-q.vy*.38:0;q.g=q.nay<3?rnd(-.5,.5):rnd(-.12,.12)}else q.g+=dt*2.2*(q.nay?1:.7);q.v.x=q.x;q.v.y=q.y;q.v.g=q.g;q.v.ban=true}};
  // mỗi con một dòng việc riêng, cùng chạy
  const viec=function*(con){const c=d.c(con);d.dang(con,'ngoi',{nhin:[c.X,f.y-400*S]});yield*d.cho(rnd(.5,1));d.noi(con,pick(['MÉO!!!','MEO MEO!','MEO!']),1);
    for(;;){const con1=L.filter(q=>!q.cua&&q.k<1);if(!con1.length)break;const q=con1.sort((a,b)=>abs(a.x-c.X)-abs(b.x-c.X))[0];q.cua=con;d.dang(con,'di');for(let n=0;n<6;){const dx=q.x-sign(q.x-c.X)*30*S-c.X;if(abs(q.x-c.X)<34*S&&q.nay>=2)break;const dt=yield;n+=dt;if(abs(dx)>2){c.dir=sign(q.x-c.X);c.X+=sign(dx)*min(abs(dx),200*S*dt)}else d.dang(con,'dung',{nhin:[q.x,q.y]})}
      c.dir=sign(q.x-c.X)||1;d.dang(con,'bep',{nhin:null,sua:(p,T)=>{const w=sin(T*13);return{...p,dau:{...p.dau,x:p.dau.x+10,y:p.dau.y+14+w*7,r:.16+w*.05},mat:{...p.mat,mo:0,vui:1,mieng:max(0,w)*.8}}}});for(let i=0;i<3;i++){yield*d.cho(.55);if(i==1)d.noi(con,'MEO',.6)}q.k=1;q.v.ban=true;d.bui(con,3,q.x,q.y)}
    d.dang(con,'xoa',{a:0});yield*d.cho(.9);d.noi(con,pick(['MEO…','MEO?']),1.4);d.tim(con,3);d.dang(con,'ngoi',{sua:(p,T)=>{const w=sin(T*9);return{...p,tp:{n:[[24,-128,36],[62,-166,26],[34,-206+w*4,20]],s:1},dau:{...p.dau,x:p.dau.x+6,y:p.dau.y+6+w*5,r:.12},mat:{...p.mat,mo:0,vui:1}}}});yield*d.cho(1.8)};
  let G=D.map(viec);for(const g of G)g.next();while(G.length){const dt=yield;roi(dt);G=G.filter(g=>!g.next(dt).done)}yield*d.cho(.4,u=>{for(const q of L){q.v.s=S*(1-em(u));q.v.ban=true}})
}

function*laser(d){
  const S=d.S,f=d.san(),D=[...d.ds],m=d.nha._mouse,p={x:m.x,y:f.y-20*S},v=d.vat({x:p.x,y:p.y,o:[-15,-15,15,15],hz:24,ve:(cr,t)=>V.cham(cr,t)});let mx=m.x,my=m.y,im=9,wx=p.x,wy=p.y,wt=0,xong=false;
  const cham=dt=>{im+=dt;if(hypot(m.x-mx,m.y-my)>3){im=0;mx=m.x;my=m.y}if(im<1.6){wx=m.x;wy=m.y}else if((wt-=dt)<0){wt=rnd(.35,1.3);wx=rnd(f.x0+90*S,f.x1-90*S);wy=f.y-rnd(4,170)*S}
    const k=1-Math.exp(-(im<1.6?16:5.5)*dt);p.x=clamp(mix(p.x,wx,k),f.x0+12*S,f.x1-12*S);p.y=clamp(mix(p.y,wy,k),f.y-210*S,f.y-5*S);v.x=p.x+rnd(-1,1);v.y=p.y+rnd(-1,1)};
  const viec=function*(con,i){const c=d.c(con),le=(i-(D.length-1)/2)*62*S;d.dang(con,'dung',{nhin:[p.x,p.y]});c.dir=sign(p.x-c.X)||1;yield*d.cho(rnd(.3,.8));d.noi(con,pick(['MEO!','!!!','MÉO!']),.9);
    while(!xong){d.dang(con,'di');while(!xong&&abs(p.x+le-c.X)>70*S){const dt=yield;c.dir=sign(p.x+le-c.X);c.X+=c.dir*min((290-i*28)*S*dt,abs(p.x+le-c.X))}if(xong)break;c.dir=sign(p.x-c.X)||1;d.dang(con,'rinh',{a:1});yield*d.cho(rnd(.15,.5));
      const cao=clamp((f.y-p.y)/S-30,34,150);yield*d.nhay(con,()=>clamp(p.x+le*.6-c.dir*18*S,f.x0+38*S,f.x1-38*S),f.y,{cao,giay:.34+cao/420,san:true});d.bui(con,4);d.dang(con,'bep',{nhin:[p.x,p.y]});yield*d.cho(rnd(.12,.4))}
    d.dang(con,'dung',{nhin:null,sua:(q,T)=>({...q,dau:{...q.dau,x:q.dau.x+sin(T*3.4)*16},mat:{...q.mat,nx:sin(T*3.4)*1.2,ny:.3}})});yield*d.cho(.7);d.noi(con,pick(['MEO?','MEO…?','MEO…']),1.3);yield*d.cho(1.8)};
  let G=D.map(viec),t=0;for(const g of G)g.next();while(G.length){const dt=yield;t+=dt;if(t<16)cham(dt);else if(!xong){xong=true;d.bo(v)}G=G.filter(g=>!g.next(dt).done)}
}

function*bongBay(d){
  const{con,S}=d,c=d.c(),f=d.san(),mau=[...MAU_VUI].sort(()=>random()-.5),B=[];d.noi(con,'MEO!',1.2);
  const tay=()=>[c.X+4*S,c.Y-152*S+(c.dien.k=='xach'?0:92*S)];let bo=false;
  for(let i=0;i<4;i++){const b={i,dx:(i-1.5)*34,dy:-96-(i%2)*26,x:c.X+(i-1.5)*120*S,y:f.y-30*S,song:true};b.v=d.vat({x:b.x,y:b.y,hz:26,xuyen:false,o:[-70,-32,70,150],bam:()=>noBong(b),ve:(cr,t)=>{if(b.no!=null)return V.no(cr,mau[i],b.no);const[hx,hy]=bo?[b.x,b.y+70*S]:tay();V.bong(cr,mau[i],(hx-b.x)/S,(hy-b.y)/S,t+i)}});B.push(b)}
  const noBong=b=>{if(!b.song)return;b.song=false;b.no=0;b.v.xuyen=true;d.sao(con,3)};
  const bay=(dt,t)=>{const[hx,hy]=tay();for(const b of B){if(b.no!=null){b.no+=dt*2.6;if(b.no>=1)d.bo(b.v);b.v.hz=60;continue}const tx=hx+b.dx*S+sin(t*1.7+b.i)*5*S,ty=hy+b.dy*S+sin(t*2.1+b.i*2)*4*S;const k=1-Math.exp(-7*dt);b.x=mix(b.x,tx,k);b.y=mix(b.y,ty,k);b.v.x=b.x;b.v.y=b.y}};
  let T=0;d.dang(con,'ngoi',{nhin:[c.X,c.Y-200*S]});yield*d.cho(1.4,(u,dt)=>bay(dt,T+=dt));
  const len=(p)=>({...p,tt:{n:[[-52,-352,34],[-86,-450,25],[-26,-512,19]],s:.2},tp:{n:[[52,-352,34],[86,-450,25],[26,-512,19]],s:.2},dau:{...p.dau,y:p.dau.y+18},mat:{...p.mat,ny:.2+sin(T*.9)*.5,mo:1.1}});
  c.on=null;d.dang(con,'xach',{nhin:null,sua:len});d.noi(con,'MÉOOO…!',1.4);const cao=min(f.cao*.52,520*S),h=c.X<(f.x0+f.x1)/2?1:-1,y0=c.Y;let vx=0,vy=0,rot=0;
  for(let t=0;;){const dt=yield;t+=dt;T+=dt;const n=B.filter(b=>b.song).length;if(!n)break;const len=n/4;vy=mix(vy,(c.Y>y0-cao*len?-1:c.Y<y0-cao*len-14*S?1:0)*58*S,1-Math.exp(-1.6*dt));vx=mix(vx,h*46*S+sin(t*.8)*34*S,1-Math.exp(-1.2*dt));c.Y=min(f.y,c.Y+vy*dt);c.X=clamp(c.X+vx*dt,f.x0+80*S,f.x1-80*S);c.dien.xoay=sin(t*1.5)*.07;bay(dt,T);
    if(t>10&&(rot-=dt)<0){rot=rnd(.5,1.1);noBong(B.filter(b=>b.song)[0])}}
  d.noi(con,'MÉOOO!',1.2);bo=true;d.dang(con,'nem');yield*d.cho(.16,(u,dt)=>bay(dt,T));d.tha(con,'air',{vx:vx*.5,vy:0});yield*d.cho(.6,(u,dt)=>{for(const b of B)if(b.no!=null){b.no+=dt*2.6;if(b.no>=1)d.bo(b.v)}});
}

function*robot(d){
  const{con,S}=d,c=d.c(),f=d.san(),h=c.X<(f.x0+f.x1)/2?-1:1,r={x:h>0?f.x1+30*S:f.x0-30*S,dir:-h,v:0},mat={k:1};
  const B=[];for(let i=0;i<6;i++){const x=clamp(f.x0+(f.x1-f.x0)*(.1+.8*(i+random()*.6)/6),f.x0+70*S,f.x1-70*S);const q={x,k:0};q.v=d.vat({x,y:f.y,o:[-14,-18,16,3],ve:cr=>V.bui(cr,max(.01,q.k))});B.push(q)}
  yield*d.cho(.5,u=>{for(const q of B){q.k=em(u);q.v.ban=true}});
  const v=d.vat({x:r.x,y:f.y,hz:24,o:[-56,-30,56,5],xuyen:false,bam(){r.bip=1.2;d.noi(con,'MÉO!',.8)},ve:(cr,t)=>V.robot(cr,t,r.dir,sin(t*1.7)>.95?.1:1)}).dat(con,false);let cuoi=false;
  const chay=(dt,dich,toc=150)=>{const a=sign(dich-r.x);r.v=mix(r.v,a*min(toc*S,abs(dich-r.x)*4+14*S),1-Math.exp(-5*dt));if(abs(r.v)>8*S)r.dir=sign(r.v);r.x+=r.v*dt;v.x=r.x;if(cuoi){c.X=r.x;c.Y=f.y-22*S;c.dir=r.dir}
    for(const q of B){if(q.k<=0)continue;const dx=abs(q.x-r.x);if(dx<48*S){q.k=max(0,q.k-dt*4);q.x=mix(q.x,r.x,1-Math.exp(-9*dt));q.v.x=q.x;q.v.ban=true;if(q.k==0)d.bo(q.v)}}return abs(dich-r.x)<4*S};
  d.dang(con,'ngoi',{});for(let n=0;n<14;){const dt=yield;n+=dt;c.dien.nhin=[r.x,f.y-14*S];c.dir=sign(r.x-c.X)||1;if(chay(dt,c.X+h*66*S))break;if(n>1&&n-dt<=1)d.noi(con,'MEO?',1.2)}
  // húc nhẹ một cái, mèo giật mình rồi trèo lên
  yield*d.cho(.35,(u,dt)=>{r.x-=h*40*S*dt;v.x=r.x});d.noi(con,'MÉO!',.7);yield*d.nhay(con,c.X-h*44*S,f.y,{cao:58,giay:.42,san:true});c.dir=h;d.dang(con,'rinh',{a:.7,w:.4});yield*d.cho(1.1);
  yield*d.nhay(con,()=>r.x,f.y-22*S,{cao:70,giay:.45});cuoi=true;d.dang(con,'ngoi',{goc:1});r.v=0;yield*d.cho(.8,(u,dt)=>chay(dt,r.x));d.phu(con,'kinh');d.noi(con,'MEO…',1.4);yield*d.cho(.8);
  const bo=[-h>0?f.x1-70*S:f.x0+70*S,-h>0?f.x0+70*S:f.x1-70*S];for(const x of bo){let not=0;for(let n=0;n<16;){const dt=yield;n+=dt;if(chay(dt,x,190))break;if((not-=dt)<0){not=rnd(.7,1.2);con.pet.fx().push({t:'p',x:r.x-r.dir*48*S,y:f.y-4*S,vx:-r.dir*40*S,vy:-14*S,life:0,max:.5,s:4*S})}}
    d.noi(con,pick(['MEO!','MEO MEO!','MEO…']),1.1);yield*d.cho(.4,(u,dt)=>{c.dien.xoay=sin(u*PI)*.12*r.dir});c.dien.xoay=0}
  const ra=r.x<(f.x0+f.x1)/2?-1:1;cuoi=false;c.dir=-ra;yield*d.nhay(con,clamp(r.x-ra*110*S,f.x0+40*S,f.x1-40*S),f.y,{cao:54,giay:.45,san:true});d.dang(con,'ngoi',{sua:p=>({...p,tp:{n:[[62,-196,34],[128,-250,24],[112,-318,19]],s:1}})});d.noi(con,'MEO!',1.6);
  yield*d.cho(2.6,(u,dt)=>{const x=ra<0?f.x0-20*S:f.x1+20*S;chay(dt,x,130);v.s=S*(1-em((u-.75)*4));v.y=f.y});d.phu(con)
}

function*diaBay(d){
  const{con,S}=d,c=d.c(),f=d.san(),h=min(f.cao-120*S,360*S),b={x:c.X+pick([-1,1])*500*S,y:f.top-60*S},tren=f.y-h,mau=LONG[d.nha._opt.mau[con.i]]||LONG.den;let khach=null,k=0;b.x=clamp(b.x,f.x0+60*S,f.x1-60*S);
  const tau=d.vat({x:b.x,y:b.y,hz:24,o:[-88,-52,88,24],xuyen:false,bam(){lac=1},ve:(cr,t)=>{cr.rotate(b.g||0);V.diaBay(cr,t,khach)}});let lac=0,T=0;const chum=d.vat({x:b.x,y:b.y,hz:24,o:[-78,0,78,h/S-6],ve:(cr,t)=>{if(k>0.01)V.tia(cr,t,h/S-14,k)}}).dat(con,true);
  const bay=(dt,x,y,m=3)=>{T+=dt;lac=max(0,lac-dt);const q=1-Math.exp(-m*dt),vx=(x-b.x)*q;b.x+=vx;b.y+=(y-b.y)*q;b.g=clamp(vx/max(dt,.004)/S*.0006,-.35,.35)+sin(T*3)*.03+sin(lac*40)*lac*.2;tau.x=b.x+sin(T*2.1)*5*S;tau.y=b.y+sin(T*2.7)*5*S;chum.x=tau.x;chum.y=tau.y+14*S};
  d.dang(con,'ngoi',{});let noi=0;yield*d.cho(2.4,(u,dt)=>{bay(dt,c.X,tren);c.dien.nhin=[b.x,b.y];if(u>.35&&!noi){noi=1;d.noi(con,'?!',1.2)}});
  d.dang(con,'rinh',{a:.3,w:1.2,nhin:null});yield*d.cho(.7,(u,dt)=>{bay(dt,c.X,tren);k=em(u)});d.noi(con,'MÉOOOO!!!',1.6);
  // bị hút lên
  c.on=null;d.dang(con,'nem');yield*d.cho(2.6,(u,dt)=>{bay(dt,b.x,tren);c.X=mix(c.X,tau.x,1-Math.exp(-5*dt));c.Y=mix(f.y,tren+44*S,em(u));c.dien.xoay=em(u)*TAU*1.5;c.dien.co=mix(1,.16,em((u-.35)/.65))});
  c.dien.an=true;khach=mau;yield*d.cho(.5,(u,dt)=>{bay(dt,b.x,tren);k=1-em(u)});for(const s of ['BÍP BÚP','ZZZT!']){lac=.6;const v=d.vat({x:b.x,y:b.y-66*S,o:[-60,-16,60,8],ve:cr=>V.chu(cr,s,0,0,14,'#3aa657',V.TRANG)});yield*d.cho(.9,(u,dt)=>{bay(dt,b.x,tren);v.x=tau.x;v.y=tau.y-(62+u*10)*S});d.bo(v)}
  // vọt sang chỗ khác rồi thả xuống
  const x2=clamp(b.x<(f.x0+f.x1)/2?f.x1-rnd(140,320)*S:f.x0+rnd(140,320)*S,f.x0+90*S,f.x1-90*S);yield*d.cho(1.5,(u,dt)=>bay(dt,x2,tren-sin(u*PI)*40*S,4));yield*d.cho(.5,(u,dt)=>{bay(dt,x2,tren);k=em(u)});
  c.X=tau.x;khach=null;d.phu(con,'angTen');d.dang(con,'xach',{co:.16,nhin:null});yield*d.cho(2.2,(u,dt)=>{bay(dt,x2,tren);c.X=tau.x;c.Y=mix(tren+44*S,f.y,em(u));c.dien.co=mix(.16,1,em(u*1.8));c.dien.xoay=sin(u*9)*.12});
  d.dapSan(con);d.dang(con,'ngoi',{});d.bui(con);yield*d.cho(.4,(u,dt)=>{bay(dt,x2,tren);k=1-em(u)});c.dien.nhin=[b.x,b.y];d.noi(con,'MEO…?',1.6);yield*d.cho(1.1,(u,dt)=>{bay(dt,x2,tren)});yield*d.cho(1.1,(u,dt)=>{bay(dt,x2+(x2<(f.x0+f.x1)/2?1:-1)*700*S*u,mix(tren,f.top-160*S,em(u)),5);tau.s=S*mix(1,.3,em(u))});d.bo(tau,chum);
  d.dang(con,'dung',{nhin:null,sua:(p,T)=>({...p,mat:{...p.mat,nx:cos(T*6),ny:sin(T*6)*.6,mo:1.15}})});yield*d.cho(1.4);d.dang(con,'ngoi',{});d.noi(con,'MEO?!',1.5);yield*d.cho(2.5);d.phu(con);d.sk.deo(con,'angTen',25)
}

function*congThan(d){
  const{con,S}=d,c=d.c(),f=d.san(),y1=f.y-1,y2=f.top+58*S,A='#ff8a1f',B='#2f9bff';let k1=0,k2=0;c.dir=c.X<(f.x0+f.x1)/2?1:-1;const x=clamp(c.X+c.dir*150*S,f.x0+90*S,f.x1-90*S);
  const o=[-84,-22,84,22],duoi=d.vat({x,y:y1,hz:26,o,ve:(cr,t)=>k1>.01&&V.cong(cr,t,A,k1)}).dat(con,false),tren=d.vat({x,y:y2,hz:26,o,ve:(cr,t)=>k2>.01&&V.cong(cr,t,B,k2)}).dat(con,false);
  d.dang(con,'dung',{nhin:[x,y1]});yield*d.cho(.7,u=>{k1=em(u);k2=em(u*1.4-.4)});d.noi(con,'MEO…?',1.2);yield*d.cho(.8);yield*d.toi(con,x-c.dir*72*S,60);d.dang(con,'rinh',{a:.6,w:0});yield*d.cho(.9);
  const cat=[-1e9,y1];yield*d.nhay(con,x,y1-6*S,{cao:46,giay:.42});d.dang(con,'nem',{cat});let vy=260*S,g=0;const w=c.dir;
  for(let i=0;i<6;i++){while(c.Y<y1+135*S){const dt=yield;vy=min(vy+1500*S*dt,2300*S);c.Y+=vy*dt;g+=dt*w*(1.5+i*.9);c.dien.xoay=g;c.dien.cat=i?[y2,y1]:cat;c.X=x}if(i<5){c.Y=y2-8*S;if(i%2==0)d.noi(con,['MÉOOO!','MÉOOOO!','MÉOOOOO!!!'][i/2|0],.8)}}
  // cổng dưới đóng lại: rơi bịch xuống sàn
  c.dien.an=true;yield*d.cho(.35,u=>{k1=1-em(u)});c.dien.an=false;c.Y=y2;vy=500*S;while(c.Y<f.y){const dt=yield;vy=min(vy+1500*S*dt,2300*S);c.Y+=vy*dt;g+=dt*w*3;c.dien.xoay=g;c.dien.cat=[y2,f.y+30*S]}
  d.dapSan(con);d.dang(con,'xoai',{});d.bui(con,12);d.sao(con,8);let q=0;yield*d.cho(2.6,(u,dt)=>{k2=1-em(u*4);if((q-=dt)<0){q=.22;con.pet.star()}});d.noi(con,'MEO…',1.8);d.dang(con,'ngoi',{});yield*d.cho(1.6)
}

function*caMap(d){
  const{con,S}=d,c=d.c(),f=d.san(),h=c.X<(f.x0+f.x1)/2?-1:1,s={x:h>0?f.x1-30*S:f.x0+30*S,len:0,dir:-h},v=d.vat({x:s.x,y:f.y+2*S,hz:26,o:[-56,-48,56,4],ve:(cr,t)=>{cr.scale(s.dir,1);V.vay(cr,t,s.len)}}).dat(con,true);let nhip=0,i=0;
  const troi=(dt,x,toc)=>{const a=x-s.x;if(abs(a)>2)s.dir=sign(a);s.x+=sign(a)*min(abs(a),toc*S*dt);v.x=s.x;if((nhip-=dt)<0){nhip=clamp(abs(s.x-c.X)/S/520,.28,.8);const q=d.vat({x:s.x,y:f.y-54*S,o:[-36,-16,36,8],ve:cr=>V.chu(cr,i++%2?'TÙNG':'tùng',0,0,12+min(6,i*.6),'#3b4a5c',V.TRANG)});q.het=.4}return abs(x-s.x)<3};
  d.dang(con,'ngoi',{nhin:null});c.dir=-h;yield*d.cho(.8,(u,dt)=>{s.len=em(u);troi(dt,s.x-h*20*S,40)});
  while(!troi(yield,c.X+h*210*S,190));c.dir=h;d.dang(con,'dung',{nhin:[s.x,f.y]});d.noi(con,'?',.8);yield*d.cho(.7,(u,dt)=>troi(dt,s.x-h*9*S,30));d.dang(con,'rinh',{a:.2,w:1.6,sua:p=>({...p,mat:{...p.mat,mo:1.2},tai:{l:-.7,r:.7}})});d.noi(con,'MÉOOO!!!',1.3);yield*d.cho(1,(u,dt)=>troi(dt,c.X+h*90*S,90));
  yield*d.nhay(con,clamp(c.X+h*250*S,f.x0+50*S,f.x1-50*S),f.y,{cao:170,giay:.85,san:true,f:(u,dt)=>troi(dt,c.X,170)});d.bui(con);c.dir=sign(s.x-c.X)||1;const luon=function*(){d.dang(con,'rinh',{a:.2,w:1.6});for(let n=0;n<6;n+=.016){const dt=yield;if(troi(dt,c.X-c.dir*-86*S,210))break}};yield*luon();yield*d.cho(.5);
  // hoá ra…
  yield*d.cho(.35,u=>{s.len=1-em(u)});d.bo(v);const ca=d.vat({x:s.x,y:f.y+40*S,hz:26,o:[-36,-50,30,12],xuyen:false,bam(){d.noi(con,'MEO!',1)},ve:(cr,t)=>V.caVang(cr,t)}).dat(con,true);const ho=d.vat({x:s.x,y:f.y,hz:20,o:[-50,-12,50,12],ve:(cr,t)=>V.hoNuoc(cr,t,.72)}).dat(con,false);
  yield*d.cho(.5,u=>{ca.y=f.y+mix(40,-3,em(u))*S;ca.s=S*em(u*1.6);ho.ban=true});const n=d.vat({x:s.x,y:f.y-62*S,o:[-40,-16,40,8],ve:cr=>V.chu(cr,'Blúp.',0,0,14,'#e07a1c',V.TRANG)});d.dang(con,'ngoi',{nhin:[s.x,f.y-10*S],sua:p=>({...p,mat:{...p.mat,mo:1.2}})});yield*d.cho(1.6);d.bo(n);d.noi(con,'…',1);yield*d.cho(.9);
  yield*d.cho(.8,u=>{ca.x=s.x;ca.y=f.y-3*S-4*u*(1-u)*90*S;ca.g=mix(-.7,.9,u);ca.s=S*(1-em((u-.8)*5));ca.ban=true});yield*d.cho(.3,u=>{ho.s=S*(1-em(u));ho.ban=true});d.bo(ca,ho);d.dang(con,'xoai',{});d.noi(con,'MEO…',1.4);yield*d.cho(2.2)
}

function*duaChuot(d){
  const{con,S}=d,c=d.c(),f=d.san(),h=c.X<(f.x0+f.x1)/2?1:-1,q={x:clamp(c.X-h*330*S,f.x0+50*S,f.x1-50*S),mat:0},v=d.vat({x:q.x,y:f.y,hz:20,o:[-52,-28,52,5],xuyen:false,bam(){q.mat=1},ve:(cr,t)=>V.dua(cr,q.di?t:0,q.mat)}).dat(con,true);
  c.dir=h;d.dang(con,'ngoi',{nhin:null,sua:(p,T)=>{const w=sin(T*9);return{...p,tp:{n:[[24,-128,36],[62,-166,26],[34,-206+w*4,20]],s:1},dau:{...p.dau,x:p.dau.x+6,y:p.dau.y+6+w*5,r:.12},mat:{...p.mat,mo:0,vui:1}}}});
  // nhích từng chút một ra sau lưng mèo
  const dich=c.X-h*84*S;for(let n=0;abs(dich-q.x)>2&&n<8;){q.di=true;for(let t=0;t<.55&&abs(dich-q.x)>2;){const dt=yield;t+=dt;n+=dt;q.x+=sign(dich-q.x)*min(abs(dich-q.x),sin(t/.55*PI)*190*S*dt);v.x=q.x}q.di=false;yield*d.cho(.28)}
  yield*d.cho(.9);d.dang(con,'ngoi',{nhin:null});yield*d.cho(.5);c.dir=-h;d.dang(con,'dung',{nhin:[q.x,f.y]});yield*d.cho(.55);d.dang(con,'dung',{nhin:null,sua:p=>({...p,mat:{...p.mat,mo:1.25,nx:.9,ny:.5},tai:{l:-.6,r:.6}})});yield*d.cho(.45);
  d.noi(con,'MÉOOOOO!!!',1.5);d.sao(con,6);yield*d.nhay(con,clamp(c.X+h*170*S,f.x0+50*S,f.x1-50*S),f.y,{cao:250,giay:1.05,k:'nem',xoay:-2,san:true});d.bui(con,8);yield*d.toi(con,c.X+h*300*S,300);c.dir=-h;d.dang(con,'rinh',{a:.1,w:1.5});
  yield*d.cho(.8);yield*d.cho(.25,u=>{q.mat=em(u)});yield*d.cho(1.3);const n=d.vat({x:q.x,y:f.y-44*S,o:[-70,-16,70,8],ve:cr=>V.chu(cr,'!',0,0,13,'#2f7a2b',V.TRANG)});n.ban=true;yield*d.cho(1.3);d.bo(n);d.dang(con,'ngoi',{nhin:[q.x,f.y]});d.noi(con,'MEO!',1.5);
  q.di=true;yield*d.cho(1.8,(u,dt)=>{q.x-=h*150*S*dt;v.x=clamp(q.x,f.x0+20*S,f.x1-20*S);v.s=S*(1-em((u-.6)*2.5))})
}

function*sieuMeo(d){
  const{con,S}=d,c=d.c(),f=d.san();d.dang(con,'ngoi',{nhin:null});d.noi(con,'MEO?!',1.5);yield*d.cho(1.3);d.dang(con,'dung',{nhin:null});yield*d.cho(.55,u=>{c.dien.co=1-sin(u*PI)*.12;c.dir=floor(u*8)%2?1:-1;if(chance(.4))con.pet.star()});c.dien.co=1;d.phu(con,'aoChoang','matNa');d.sao(con,8);d.noi(con,'MEOOO!!!',1.5);yield*d.cho(1.2);
  c.dir=c.X<(f.x0+f.x1)/2?1:-1;d.dang(con,'rinh',{a:1});yield*d.cho(.6);d.bui(con,10);c.on=null;d.dang(con,'vot',{a:-1});
  // bay lượn: đi theo một đường cong khép kín quanh màn hình
  const x0=c.X,y0=f.y,cx=(f.x0+f.x1)/2,rx=(f.x1-f.x0)/2-120*S,cy=f.top+f.cao*.45,ry=min(f.cao*.30,240*S),h=c.dir;let a=Math.acos(clamp((x0-cx)/rx,-1,1))*1,vet=0,px=c.X,py=c.Y;a=h>0?-a:a;const huong=h>0?1:-1;
  yield*d.cho(8.5,(u,dt)=>{a+=huong*dt*mix(.7,1.15,em(u*2));const k=em(u*5)*(1-em((u-.86)/.14)),X=cx+cos(a)*rx,Y=cy+sin(a*2)*ry;const nx=mix(c.X,X,1-Math.exp(-3.2*dt)),ny=mix(c.Y,mix(y0-120*S,Y,k)-60*S*k,1-Math.exp(-3.2*dt));const vx=(nx-px)/max(dt,.004),vy=(ny-py)/max(dt,.004);c.X=nx;c.Y=ny;px=nx;py=ny;if(abs(vx)>30*S)c.dir=sign(vx);c.dien.a=clamp(vy/500/S,-1,.2);c.dien.xoay=clamp(vy/max(120*S,hypot(vx,vy)),-1,1)*.55*c.dir;
    if((vet-=dt)<0){vet=.09;con.pet.fx().push({t:'s',x:c.X-c.dir*60*S,y:c.Y-50*S+rnd(-14,14)*S,vx:-c.dir*30*S,vy:rnd(-12,20)*S,life:0,max:.7,s:rnd(4,8)*S,a:rnd(0,2)})}});
  yield*d.nhay(con,clamp(c.X+c.dir*70*S,f.x0+60*S,f.x1-60*S),f.y,{cao:10,giay:.35,san:true});d.bui(con,14);d.sao(con,6);d.dang(con,'rinh',{a:.55,w:0});yield*d.cho(.8);d.dang(con,'ngoi',{nhin:null});d.noi(con,pick(['MEO!','MEO MEO!']),2);d.tim(con,3);yield*d.cho(2.4);d.phu(con)
}

function*mayMua(d){
  const{con,S}=d,c=d.c(),f0=c.Y,D=[];for(let i=0;i<26;i++)D.push({x:rnd(-46,46),o:random(),v:rnd(.8,1.25)});const H=182,b={x:c.X-c.dir*260*S,mua:0,gian:false};let T=0;
  const y=()=>c.Y-H*S,m=d.vat({x:b.x,y:y(),hz:24,o:[-68,-46,68,H+4],ve:(cr,t)=>{if(b.mua>0){cr.save();cr.translate(0,24);V.mua(cr,t,H,D.slice(0,ceil(D.length*b.mua)),x=>{const k=abs(x-(c.X-b.x)/S);return H-24-(du?k<60?118-k*k*.008:0:k<34?84-k*.5:0)});cr.restore()}V.may(cr,t,b.gian)}});let du=null;
  const theo=(dt,x,toc=2.2)=>{T+=dt;b.x=mix(b.x,x,1-Math.exp(-toc*dt));m.x=b.x;m.y=y()+sin(T*1.6)*4*S};
  d.dang(con,'ngoi',{});yield*d.cho(1.8,(u,dt)=>{theo(dt,c.X);c.dien.nhin=[b.x,m.y]});d.noi(con,'MEO…',1.3);yield*d.cho(.8,(u,dt)=>theo(dt,c.X));
  const uot=p=>({...p,tai:{l:-.6,r:.6},mat:{...p.mat,mo:.55,ny:.5},dau:{...p.dau,y:p.dau.y+10}});yield*d.cho(2.4,(u,dt)=>{theo(dt,c.X);b.mua=em(u*2);if(u>.1&&!c.dien.sua)d.dang(con,'ngoi',{nhin:null,sua:uot})});
  // chạy trốn, mây đuổi theo
  if(c.on){const s=d.nha._surf(c.on,con);if(s&&s.x1-s.x0>420*S){const x=c.X<(s.x0+s.x1)/2?min(s.x1-60*S,c.X+260*S):max(s.x0+60*S,c.X-260*S);d.noi(con,'MÉOOO!',1.2);const g=d.toi(con,x,210);g.next();for(let r;;){const dt=yield;theo(dt,c.X+c.dir*30*S,3.4);r=g.next(dt);if(r.done)break}}}
  d.dang(con,'ngoi',{nhin:null,sua:uot});yield*d.cho(1,(u,dt)=>theo(dt,c.X));d.noi(con,'MEO!',1);const o=d.vat({x:c.X+30*S,y:c.Y-70*S,o:[-70,-102,70,20],ve:cr=>V.o(cr)}).dat(con,true);du=o;const cam=p=>({...p,tp:{n:[[62,-190,34],[112,-218,24],[116,-262,19]],s:1},mat:{...p.mat,vui:1}});d.dang(con,'ngoi',{sua:cam});const dat=k=>{o.x=c.X+(c.dir>0?1:-1)*33*S;o.y=c.Y-68*S;o.s=S*k;o.ban=true};
  yield*d.cho(.4,(u,dt)=>{theo(dt,c.X);dat(em(u)+sin(u*PI)*.15)});yield*d.cho(2.4,(u,dt)=>{theo(dt,c.X);dat(1)});
  // mây tức quá đánh sét, rồi tan
  b.gian=true;yield*d.cho(.7,(u,dt)=>{theo(dt,c.X);m.x+=sin(T*60)*3*S});const s=d.vat({x:b.x-46*c.dir*S,y:m.y+18*S,o:[-16,-4,18,54],ve:cr=>V.set(cr)}).dat(con,true);d.noi(con,'!!!',.8);yield*d.cho(.28,(u,dt)=>theo(dt,c.X));d.bo(s);yield*d.cho(.6,(u,dt)=>theo(dt,c.X));b.gian=false;yield*d.cho(1.4,(u,dt)=>{theo(dt,c.X);b.mua=1-em(u);m.s=S*(1-em((u-.5)*2)*.98)});d.bo(m);yield*d.cho(.3,u=>dat(1-em(u)));d.bo(o);du=null;
  const cv=d.vat({x:c.X,y:c.Y,o:[-136,-136,136,4],hz:30,ve:(cr,t)=>V.cauVong(cr,em(t/1.1))}).dat(con,false);d.dang(con,'ngoi',{nhin:[c.X,c.Y-220*S]});yield*d.cho(1.5);d.noi(con,'MEO…',1.5);d.tim(con,3);yield*d.cho(2.4);yield*d.cho(.5,u=>{cv.s=S*(1-em(u));cv.ban=true});d.bo(cv);d.tha(con,'shake')
}

function*buom(d){
  const{con,S}=d,c=d.c(),[,,,gio]=may.gio(),dem=gio>=18||gio<5,m=pick(['#ff9f3f','#4aa8ff','#ff6fa3','#9a6bff']);
  const B=[];for(let i=0;i<(dem?6:1);i++){const b={x:c.X+pick([-1,1])*rnd(200,380)*S,y:c.Y-rnd(150,300)*S,o:i*1.7,dau:0};b.v=d.vat({x:b.x,y:b.y,hz:dem?16:30,o:dem?[-18,-18,18,20]:[-26,-24,26,20],ve:(cr,t)=>dem?V.domDom(cr,t,b.o):V.buom(cr,t,m,b.dau)});B.push(b)}
  let T=0;const luon=(dt,b,x,y,k=1.3)=>{const q=1-Math.exp(-k*dt);b.x=mix(b.x,x+sin(T*1.3+b.o*2)*52*S,q);b.y=mix(b.y,y+sin(T*2.3+b.o)*26*S,q);b.v.x=b.x+(b.dau||dem?0:sin(T*9)*3*S);b.v.y=b.y+(b.dau?0:sin(T*(dem?3:13))*4*S)};
  const ca=(dt,x,y,k)=>{T+=dt;B.forEach((b,i)=>luon(dt,b,x+(i?cos(i*1.3)*110*S:0),y+(i?sin(i*2.1)*50*S:0),k));c.dien.nhin=[B[0].x,B[0].y];if(abs(B[0].x-c.X)>24*S)c.dir=sign(B[0].x-c.X)};
  d.dang(con,'ngoi',{});yield*d.cho(3.2,(u,dt)=>ca(dt,c.X+70*S*c.dir,c.Y-150*S));d.noi(con,dem?'MEO?':'MEO!',1.3);yield*d.cho(1.5,(u,dt)=>ca(dt,c.X+80*S,c.Y-140*S));
  // với bắt hai lần, trượt cả hai
  for(let i=0;i<2;i++){d.dang(con,'ngoi',{sua:(p,T)=>{const w=max(0,sin(T*7));return{...p,tp:{n:[[58,-196,34],[104,-262-w*26,24],[112,-318-w*46,19]],s:1},mat:{...p.mat,ny:-.9,mo:1.1}}}});yield*d.cho(1.1,(u,dt)=>ca(dt,c.X+54*S*c.dir,c.Y-150*S,2.4));const y=c.Y,on=c.on;yield*d.nhay(con,c.X,()=>y,{cao:86,giay:.6,f:(u,dt)=>ca(dt,c.X+sin(u*3)*110*S,y-210*S,3)});if(on)c.on=on;c.Y=y;d.bui(con,4);d.dang(con,'ngoi',{});yield*d.cho(1,(u,dt)=>ca(dt,c.X-90*S,c.Y-190*S))}
  // đậu ngay trên mũi
  const b=B[0];d.dang(con,'ngoi',{nhin:null,sua:p=>({...p,mat:{...p.mat,nx:0,ny:.6,mo:1.15}})});yield*d.cho(2,(u,dt)=>{T+=dt;const q=1-Math.exp(-(1+u*9)*dt);b.x=mix(b.x,c.X+(c.mid?.[0]||0),q);b.y=mix(b.y,c.Y-(c.mid?.[1]||72*S)+(dem?-30:2)*S,q);b.v.x=b.x;b.v.y=b.y;B.slice(1).forEach((b,i)=>luon(dt,b,c.X+cos(i*1.3)*130*S,c.Y-160*S))});b.dau=1;
  yield*d.cho(2,(u,dt)=>{T+=dt;b.v.x=c.X+(c.mid?.[0]||0);b.v.y=c.Y-(c.mid?.[1]||72*S)+(dem?-30:2)*S;B.slice(1).forEach((b,i)=>luon(dt,b,c.X+cos(i*1.3)*130*S,c.Y-160*S))});d.dang(con,'ngap',{a:0});d.noi(con,'ME… ME…',1);yield*d.cho(.9,u=>{c.dien.a=u*.45});b.dau=0;d.noi(con,'MÉOO!!!',.9);d.dang(con,'rinh',{a:.8,w:0});d.sao(con,4);
  yield*d.cho(2.4,(u,dt)=>{T+=dt;for(const[i,q]of B.entries()){luon(dt,q,c.X+(i%2?1:-1)*620*S,c.Y-420*S,1.4);q.v.s=S*(1-em((u-.6)*2.5));q.v.ban=true}if(u>.3&&c.dien.k!='ngoi')d.dang(con,'ngoi',{});if(c.dien.k=='ngoi')c.dien.nhin=[b.x,b.y]});d.noi(con,'MEO…',1.2);yield*d.cho(1.2)
}

function*nhac(d){
  const D=[...d.ds],S=d.S,con=d.con,c=d.c(),f=d.nha._surf(c.on,con)||d.san(),may_=()=>may.tieng(),tuNhac=d.su.nghe||may_()>.02;let muc=0,k=0,T=0,im=0,not=0,i=0;
  const h=c.X+100*S<f.x1-46*S?1:-1,L=!tuNhac&&d.vat({x:c.X+h*100*S,y:c.Y-420*S,hz:24,o:[-50,-72,50,4],xuyen:false,ve:cr=>V.loa(cr,k)});if(L){d.dang(con,'ngoi',{nhin:[L.x,c.Y]});const y=c.Y;yield*d.cho(.7,u=>{const n=u<.7?1-(u/.7)**2:sin((u-.7)/.3*PI)*.06;L.y=y-n*420*S});d.bui(con,5,L.x,y);yield*d.cho(.6)}
  for(const q of D){d.phu(q,'taiNghe');const kieu=(q.i+(random()*3|0))%3;d.dang(q,'ngoi',{nhin:null,sua:(p,T,t)=>{const w=sin(pha*PI),n=abs(cos(pha*PI)),A=.55+muc*.75;if(kieu==1){return{...p,dy:-n*16*A,dau:{...p.dau,x:p.dau.x+w*26*A,y:p.dau.y+n*10,r:w*.2*A},than:p.than.map((q,i)=>[q[0]+w*[20,12,5,0][i]*A,q[1],q[2]]),tt:{n:[[-60,-190,34],[-118,-230-w*40*A,24],[-126,-290-w*60*A,19]],s:1},tp:{n:[[60,-190,34],[118,-230+w*40*A,24],[126,-290+w*60*A,19]],s:1},mat:{...p.mat,mo:0,vui:1}}}
      return{...p,dy:-n*7*A,dau:{...p.dau,x:p.dau.x+(kieu?w*18*A:0),y:p.dau.y+n*22*A,r:kieu?w*.16*A:n*.10},than:p.than.map((q,i)=>[q[0]+(kieu?w*[12,8,3,0][i]*A:0),q[1]+n*[9,5,0,0][i]*A,q[2]]),mat:{...p.mat,mo:kieu==2?1:0,vui:1}}}})}
  // phách: nghe được nhạc thật thì đập theo chỗ tiếng vọt lên, không thì tự đếm 118 nhịp mỗi phút
  let pha=0,tb=0,cuoi=0,buoc=.51,nghe=0;const dai=tuNhac?26:15;
  yield*d.cho(dai,(u,dt,t)=>{T+=dt;if(tuNhac&&(nghe-=dt)<0){nghe=.03;const v=max(0,may_());if(v<.008)im+=.03;else im=0;const vot=v>tb*1.22+.015&&T-cuoi>.27;tb=mix(tb,v,.12);muc=mix(muc,clamp(tb*2.4,0,1),.1);if(vot){const g=T-cuoi;if(g<1.1)buoc=mix(buoc,g>.62?g/2:g,.25);cuoi=T;pha=mix(pha,round(pha),.5)}}else if(!tuNhac)muc=.6;pha+=dt/buoc;k=abs(cos(pha*PI));
    if((not-=dt)<0){not=rnd(.35,.8);const q=pick(D),a=d.c(q),n=i++,m=pick(MAU_VUI),v=d.vat({x:a.X+rnd(-40,40)*S,y:a.Y-110*S,o:[-16,-20,16,16],ve:cr=>V.notNhac(cr,n,m)});v.het=1.7;v.troi=[rnd(-24,24)*S,-46*S]}
    return im});
  for(const q of D){d.dang(q,'ngoi',{});d.phu(q)}d.noi(con,pick(['MEO!','MEO MEO!']),1.5);d.tim(con,3);yield*d.cho(1.4,u=>{if(L){L.s=S*(1-em(u*2-1));L.ban=true}})
}

function*cauCa(d){
  const{con,S}=d,c=d.c(),f=d.san(),h=c.X<(f.x0+f.x1)/2?1:-1,xh=c.X+h*108*S,ho={k:0},v=d.vat({x:xh,y:f.y-3*S,hz:20,o:[-52,-13,52,13],ve:(cr,t)=>V.hoNuoc(cr,t,max(.01,ho.k))}).dat(con,false);let keo=0,T=0,rung=0;c.dir=h;d.phu(con,'muLen');d.dang(con,'ngoi',{nhin:[xh,f.y]});yield*d.cho(.6,u=>{ho.k=em(u)});
  const cam=p=>({...p,tp:{n:[[62,-178,34],[108,-176,24],[132,-196-keo*30,19]],s:1}}),can=d.vat({x:c.X+h*38*S,y:c.Y-56*S,hz:30,o:[-14,-90,96,70],ve:(cr,t)=>{cr.scale(h,1);cr.save();cr.rotate(-keo*.35);V.canCau(cr,70+sin(t*1.4)*2,53+sin(t*2.2)*1.6+rung-keo*46,keo<.1);cr.restore()}}).dat(con,true);can.o=h>0?[-14,-96,96,72]:[-96,-96,14,72];d.dang(con,'ngoi',{nhin:[xh,f.y],sua:cam});
  yield*d.cho(rnd(3,5));d.dang(con,'ngoi',{nhin:null,sua:(p,T)=>({...cam(p),mat:{...p.mat,mo:.3+.1*sin(T*2)}})});yield*d.cho(1.6);
  for(let i=0;i<2;i++){yield*d.cho(.35,(u,dt,t)=>{rung=abs(sin(t*30))*5});rung=0;d.dang(con,'ngoi',{nhin:[xh,f.y],sua:p=>({...cam(p),mat:{...p.mat,mo:1.15}})});yield*d.cho(rnd(.5,1.1))}d.noi(con,'MÉO!',1);yield*d.cho(.9,(u,dt,t)=>{rung=6+sin(t*40)*4;keo=.25+sin(t*24)*.08});
  const k=pick(Object.keys(V.chienLoi)),loi=k=='ca'?'MEOOO!!!':'MEO?';keo=1;rung=0;d.sao(con,6);d.bui(con,5,xh,f.y);const o=d.vat({x:xh,y:f.y,o:[-34,-34,34,34],ve:cr=>V.chienLoi[k](cr)}).dat(con,true);
  yield*d.cho(.75,u=>{o.x=mix(xh,c.X+h*96*S,u);o.y=f.y-4*u*(1-u)*170*S-15*S*u;o.g=u*TAU*h;o.ban=true;c.dien.nhin=[o.x,o.y]});o.g=0;o.ban=true;d.bo(can);d.dang(con,'ngoi',{nhin:[o.x,o.y]});d.noi(con,loi,2);if(k=='ca'){d.tim(con,5);d.mung(o.x,f.y-60*S)}yield*d.cho(2.2);yield*d.cho(.5,u=>{ho.k=1-em(u);o.s=S*(1-em(u));o.ban=true});d.phu(con)
}

function*chupAnh(d){
  const{con,S}=d,c=d.c(),f=d.nha._surf(c.on,con)||d.san(),h=c.X+130*S<f.x1-20*S?1:-1,y=c.Y,x=c.X+h*122*S;c.dir=h;let sang=0;const m=d.vat({x,y,o:[-22,-64,22,3],ve:cr=>V.mayAnh(cr,sang)});d.dang(con,'ngoi',{nhin:[x,y-44*S]});yield*d.cho(.35,u=>{m.s=S*em(u);m.ban=true});
  yield*d.cho(.6);d.noi(con,'MEO?',1);const kieu=pick([p=>({...p,tp:{n:[[62,-196,34],[120,-236,24],[116,-300,19]],s:1},mat:{...p.mat,mo:0,vui:1},dau:{...p.dau,r:.12}}),p=>({...p,dau:{...p.dau,r:-.16,x:p.dau.x-8},mat:{...p.mat,mo:1.1,mieng:.35}}),p=>({...p,tt:{n:[[-62,-196,34],[-122,-240,24],[-108,-306,19]],s:1},tp:{n:[[62,-196,34],[122,-240,24],[108,-306,19]],s:1},mat:{...p.mat,mo:0,vui:1}})]);
  yield*d.cho(.8);const dang={k:'ngoi',nhin:null,sua:kieu};d.dang(con,'ngoi',dang);const n=d.vat({x,y:y-76*S,o:[-20,-22,20,6],ve:cr=>V.chu(cr,String(so),0,0,20,'#e5484d',V.TRANG)});let so=3;for(;so>0;so--){n.ban=true;yield*d.cho(.6)}d.bo(n);
  sang=1;m.ban=true;const l=d.vat({x,y:y-44*S,hz:60,o:[-200,-200,200,200],ve:(cr,t)=>V.loe(cr,min(1,t/.35))});d.noi(con,'MEO!',.7);yield*d.cho(.36);d.bo(l);sang=0;m.ban=true;const[nam,th,ng]=may.gio(),hai=v=>String(v).padStart(2,'0'),o=d.nha._opt,p0=kieu(V2.dang('beo','ngoi',.6)),xoay=rnd(-.10,.10);
  // tấm ảnh lấy liền, trong ảnh đúng là con mèo này
  const X=c.X+h*20*S,a=d.vat({x,y:y-80*S,s:S*.2,o:[-66,-76,66,76],xuyen:false,bam(){xong=true;d.noi(con,'MEO!',1.2)},ve:cr=>V.khungAnh(cr,`${hai(ng)}.${hai(th)}.${nam}`,cr=>{cr.translate(0,34);cr.scale(.235,.235);V2.cairo(cr,'beo',p0,{mau:o.mau[con.i],lat:h,vien:o.rim?5:0,net:4,h:9})})});let xong=false;a.dat(con,true);
  yield*d.cho(.6,u=>{a.s=S*mix(.2,1.05,em(u));a.x=mix(x,X+h*30*S,em(u));a.y=y-mix(60,212,em(u))*S;a.g=(1-u)*2*h+xoay;a.ban=true});d.dang(con,'ngoi',{nhin:[a.x,a.y]});yield*d.cho(.7);d.noi(con,pick(['MEO!','MEO MEO!']),1.8);for(let t=0;t<6&&!xong;t+=yield){a.y=y-212*S+sin(t*1.6)*5*S}
  yield*d.cho(.6,u=>{a.y=y-212*S-em(u)*260*S;a.s=S*1.05*(1-em(u)*.7);a.g=xoay+u*u*h*1.5;a.ban=true;m.s=S*(1-em(u));m.ban=true})
}

function*giacMo(d){
  const{con,S}=d,c=d.c(),o=d.nha._opt,ca=['#5b9bd5','#f2994a','#6cc08b'];d.dang(con,'ngu',{goc:.86});let T=0,z=.5;const y=()=>c.Y-88*S,b=d.vat({x:c.X,y:y(),hz:14,o:[-12,-98,108,14],ve:(cr,t)=>V.nghi(cr,t/1.2-max(0,(t-tat)*2),cr=>{const i=floor((t-1)/3.4)%3;cr.save();cr.scale(.9,.9);
    if(i==0)for(let j=0;j<3;j++){const u=((t*.35+j/3)%1);cr.save();cr.translate((u-.5)*74,sin(u*7+j)*9+(j-1)*9);cr.scale(-.62,.62);V.ca(cr,ca[j]);cr.restore()}
    else if(i==1){cr.save();cr.translate(0,26);cr.scale(.125,.125);const p=V2.dang('beo','ngoi',t);V2.cairo(cr,'beo',p,{mau:o.mau[con.i],lat:1,vien:0,net:5,h:12});MU.vuongMien.ve(cr,p,t);cr.restore();}
    else{cr.save();cr.translate(sin(t*3)*12,22);cr.scale(.12,.12);const p=V2.dang('beo','di',t);V2.cairo(cr,'beo',p,{mau:o.mau[con.i],lat:1,vien:0,net:5,h:12});cr.restore();cr.save();cr.translate(30+sin(t*3)*6,14);cr.scale(.5,.5);V.len(cr,'#ff6fa3');cr.restore()}cr.restore()})});let tat=1e9;
  const h=c.dir,mep=d.nha._mons[d.san().m];if(c.X+130*S>mep.x+mep.width)b.o=[-108,-98,12,14],b.lat=1;yield*d.cho(12,(u,dt)=>{b.x=c.X+(b.lat?-96:14)*S;b.y=y();if((z-=dt)<0){z=rnd(1.4,2);con.pet.fx().push({t:'z',x:c.X-20*S*h,y:c.Y-60*S,vx:-9,vy:-20,life:0,max:2,s:12*max(.8,S)})}if(u>.9&&tat>1e8)tat=b.t});
  d.tha(con,'sleep',{dur:rnd(6,16)})
}

/* rơi bằng dù từ mép trên màn hình; dùng lúc mới mở máy và khi được gọi trong menu */
function*nhayDu(d){
  const D=[...d.ds],S=d.S,V0=D.map((con,i)=>{const c=d.c(con),f=d.san(con);c.on=null;c.X=clamp(c.X,f.x0+90*S,f.x1-90*S);d.dang(con,'xach',{nhin:null,sua:p=>({...p,tt:{n:[[-52,-352,34],[-90,-440,25],[-64,-500,19]],s:.2},tp:{n:[[52,-352,34],[90,-440,25],[64,-500,19]],s:.2},mat:{...p.mat,mo:1.1}})});c.Y=f.top-20*S-i*150*S;c.dien.an=true;
    const v=d.vat({x:c.X,y:c.Y,hz:20,o:[-72,-160,72,4],xuyen:false,bam(){q.dut=true},ve:(cr,t)=>{cr.rotate(q.g);V.du(cr,t)}}).dat(con,false),q={con,c,f,v,g:0,o:i*2,x:c.X,t:0,dut:false,xong:false};return q});
  while(V0.some(q=>!q.xong)){const dt=yield;for(const q of V0){if(q.xong)continue;const{c,f,v}=q;q.t+=dt;c.dien.an=c.Y<f.top-6*S;c.Y+=(q.dut?520*S:max(118*S,f.cao/6.5))*dt;q.g=sin(q.t*1.7+q.o)*.13;c.X=q.x+sin(q.t*1.7+q.o)*22*S;c.dien.xoay=q.g;v.x=c.X;v.y=c.Y-138*S;if(c.Y>=f.y){c.X=clamp(c.X,f.x0+40*S,f.x1-40*S);d.dapSan(q.con);d.dang(q.con,'ngoi',{});c.dien.xoay=0;d.bui(q.con,6);d.noi(q.con,pick(['MEO!','MÉO!','MEO MEO!']),1.6);q.xong=true;v.dat(q.con,false)}}}
  yield*d.cho(.9,u=>{for(const q of V0){q.v.y=q.f.y-138*S*(1-em(u));q.v.s=S*(1-em(u)*.7);q.v.ban=true}});for(const q of V0)d.bo(q.v);yield*d.cho(.6)
}

/* giơ một tấm bảng vẽ tranh để nhắc chủ, mèo không biết chữ. su.tranh: tên tranh, su.so: con số thật của máy (pin, giờ) */
function*bang(d){
  const{con,S}=d,c=d.c(),h=c.X<d.san().x0+130*S?1:-1;let xong=false;c.dir=h;const cam=p=>({...p,tp:{n:[[62,-190,34],[112,-216,24],[118,-250,19]],s:1}});d.dang(con,'ngoi',{sua:cam});
  const v=d.vat({x:c.X+h*34*S,y:c.Y-52*S,s:0.01,hz:12,o:[-56,-124,56,6],xuyen:false,bam(){xong=true},ve:(cr,t)=>V.bang(cr,d.su.tranh,d.su.so,t)}).dat(con,true);d.noi(con,'MEO!',1.4);
  yield*d.cho(.35,u=>{v.s=max(S,.85)*(em(u)+sin(u*PI)*.12);v.ban=true});for(let t=0;t<(d.su.lau||9)&&!xong;){const dt=yield;t+=dt;v.x=c.X+h*34*S;v.y=c.Y-52*S;v.g=sin(t*2.2)*.035}if(xong){d.noi(con,'MEO!',1.2);d.tim(con,4)}yield*d.cho(.3,u=>{v.s=max(S,.85)*(1-em(u));v.ban=true});d.bo(v);d.dang(con,'ngoi',{});if(xong)yield*d.cho(.8)
}

/* chủ đi vắng về: mèo ngậm một món nhặt được chạy ra đón, thả ngay chỗ con trỏ. Bấm vào món quà để nhận; không bấm thì nó cũng tự lên kệ, không mất */
function*tangQua(d){
  const{con,S}=d,c=d.c(),f=d.san(),m=d.nha._mouse,n=c.tinh,k=d.su.qua,moi=!d.nha._opt.kho[k];let nhan=false,cuon=false;
  const dich=clamp(clamp(m.x,f.x0,f.x1)+(c.X<m.x?-1:1)*64*S,f.x0+70*S,f.x1-70*S),mieng=()=>[c.X+(c.mid?.[0]||0)+c.dir*21*S,c.Y-(c.mid?.[1]||70*S)+17*S],v=d.vat({x:c.X,y:c.Y,s:S*.8,o:[-24,-24,24,24],xuyen:false,bam(){nhan=true},ve:cr=>V.QUA[k](cr)}).dat(con,true),ngam=()=>{[v.x,v.y]=mieng()};
  c.dir=sign(dich-c.X)||1;d.dang(con,'dung',{nhin:null});yield*d.cho(.35,ngam);const di=d.toi(con,dich,190*clamp(n.toc,.8,1.2));for(let r=di.next();!r.done;){const dt=yield;ngam();if(chance(dt*5))d.bui(con,1);r=di.next(dt)}
  c.dir=m.x<c.X?-1:1;if(c.dir>0?c.X+60*S>f.x1:c.X-60*S<f.x0)c.dir=-c.dir;d.dang(con,'ngoi',{nhin:null});yield*d.cho(.5,ngam);
  // thả xuống, nảy hai cái
  const r=17*S;let x=v.x,y=v.y,vx=c.dir*135*S,vy=-90*S,nay=0;for(let t=0;t<1.4&&nay<3;){const dt=yield;t+=dt;vy+=1500*S*dt;x=clamp(x+vx*dt,f.x0+r,f.x1-r);y+=vy*dt;v.g+=vx*dt/r*.5;if(y>f.y-r){y=f.y-r;vy=-abs(vy)*.42;vx*=.5;nay++}v.x=x;v.y=y;v.s=S*mix(.8,1,min(1,t*3));v.ban=true}v.y=f.y-r;
  d.noi(con,pick(['MEO!','MEO MEO!']),1.6);d.tim(con,moi?4:2);d.sk.catQua(k);if(moi)d.sao(con,5);
  if(n.nhat){yield*d.toi(con,c.X-c.dir*46*S,70);c.dir=sign(v.x-c.X)||1}   // con nhát: thả xong lùi ra xa nhìn
  const g0=v.g,vui=p=>({...p,mat:{...p.mat,mo:0,vui:1}});d.dang(con,'ngoi',n.chanh?{nhin:null,sua:vui}:{});
  for(let t=0,keu=rnd(3.5,5);t<14&&!nhan;){const dt=yield;t+=dt;if(!n.chanh)c.dien.nhin=t%4<2.6?[m.x,m.y]:[v.x,v.y];const q=t%3.4;v.y=f.y-r-(q<.4?sin(q/.4*PI)*9*S:0);v.g=mix(v.g,g0-round(g0/TAU)*TAU,1-Math.exp(-5*dt));v.ban=q<.45||t<1;
    if((keu-=dt)<0){keu=rnd(4,6);d.noi(con,n.chanh?'MEO…':'MEO?',1.2);if(!cuon&&!n.nhat&&!n.chanh){cuon=true;c.t=0;d.dang(con,'rinh',{a:.4,w:0});yield*d.cho(.45,u=>{v.x=clamp(x+c.dir*sin(u*PI/2)*16*S,f.x0+r,f.x1-r)});d.dang(con,'ngoi',{})}}}   // lấy mũi đẩy về phía chủ
  if(nhan){d.noi(con,'MEOOO!',1.3);d.tim(con,4);d.mung(v.x,v.y,22);d.dang(con,'xoa',{a:.3})}
  const y1=v.y;yield*d.cho(.7,u=>{v.y=y1-em(u)*120*S;v.s=S*(1+sin(u*PI)*.35)*(1-em(u*2-1)*.98);v.ban=true});d.bo(v);yield*d.cho(nhan?1.3:.3);d.tha(con,'sit',n.chanh?{dur:6,sau:1}:{dur:3})
}
/* khoe cái kệ: món nào có rồi thì bày lên, món chưa có là dấu hỏi. Bấm vào kệ thì cất */
function*xemKho(d){
  const{con,S}=d,c=d.c(),f=d.san(),s=max(S,.85),x=clamp(c.X,f.x0+136*s,f.x1-136*s),kho=d.nha._opt.kho,co=Object.keys(kho).length;let xong=false;yield*d.toi(con,x,150);
  const v=d.vat({x,y:f.y-122*S,s:.01,hz:10,o:[-128,-212,128,8],xuyen:false,bam(){xong=true},ve:(cr,t)=>V.ke(cr,kho,t)}).dat(con,true);d.noi(con,co?'MEO!':'MEO?',1);d.dang(con,'ngoi',{nhin:[x,f.y-300*S],sua:co?p=>({...p,mat:{...p.mat,mo:0,vui:1}}):undefined});
  yield*d.cho(.4,u=>{v.s=s*(em(u)+sin(u*PI)*.08);v.ban=true});for(let t=0;t<25&&!xong;)t+=yield;if(co>=Object.keys(V.QUA).length)d.mung(x,f.y-240*S,60);yield*d.cho(.3,u=>{v.s=s*(1-em(u)*.98);v.ban=true});d.bo(v)
}

function*phaoHoa(d){
  const S=d.S,f=d.san(),D=[...d.ds],ph=[];for(const con of D){d.phu(con,d.su.mu||'muTiec');d.dang(con,'ngoi',{nhin:[d.c(con).X,f.top]})}
  d.noi(d.con,'MEO!',1.3);yield*d.cho(.8);
  for(let i=0;i<7;i++)ph.push(function*(){yield*d.cho(i*1.05+rnd(0,.4));const x=clamp((D.length?d.c(pick(D)).X:f.x0)+rnd(-420,420)*S,f.x0+170*S,f.x1-170*S),y=f.top+rnd(.16,.42)*f.cao,m=pick(MAU_VUI),m2=pick(MAU_VUI),r=d.vat({x,y:f.y,o:[-16,-38,16,30],hz:30,ve:(cr,t)=>V.phao(cr,t)});yield*d.cho(.8,u=>{r.y=mix(f.y,y,1-(1-u)**2);r.x=x+sin(u*20)*2*S});d.bo(r);
    const L=[],kieu=i%3,n=kieu==1?34:28;if(kieu!=1)for(let j=0;j<14;j++)L.push({a:j*TAU/14+.1,v:rnd(56,70),m:pick(MAU_VUI)});for(let j=0;j<n;j++){const a=j*TAU/n+rnd(-.05,.05);if(kieu==1){const t=j*TAU/n,hx=16*sin(t)**3,hy=-(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t));L.push({a:Math.atan2(hy,hx),v:hypot(hx,hy)*9.6,m:'#ff5f8f'})}else L.push({a,v:(kieu==2&&j%2?112:168)*rnd(.93,1.05),m:j%2?m:m2})}const no=d.vat({x,y,o:[-186,-186,186,300],hz:32,ve:(cr,t)=>V.chum(cr,t,L)});no.het=2;for(const con of D){const c=d.c(con);c.dien.nhin=[x,y];c.dir=sign(x-c.X)||1}if(chance(.5))d.noi(pick(D),pick(['MEOOO!','!!!','MEO!','MÉO!']),.9);yield*d.cho(1.4)}());
  let G=ph;for(const g of G)g.next();while(G.length){const dt=yield;G=G.filter(g=>!g.next(dt).done)}
  for(const con of D){d.dang(con,'xoa',{a:0});d.tim(con,3)}d.noi(d.con,'MEO MEO!!!',2.6);d.mung(d.c().X,f.y-80*S,60);yield*d.cho(2.8);for(const con of D)d.phu(con)
}

function*duaMeo(d){
  const D=[...d.ds],S=d.S,f=d.san(),h=d.c().X<(f.x0+f.x1)/2?1:-1,xp=h>0?f.x0+70*S:f.x1-70*S,dich=h>0?f.x1-160*S:f.x0+160*S,n=D.length;d.noi(d.con,'MEO?',1.2);
  const co=d.vat({x:dich+h*88*S,y:f.y,hz:16,o:[-6,-112,54,4],ve:(cr,t)=>V.co(cr,t)}).dat(D[0],false);const ve=con=>function*(){yield*d.toi(con,xp+h*D.indexOf(con)*46*S,170);d.c(con).dir=h;d.dang(con,'rinh',{a:.8,w:.5})}();
  let G=D.map(ve);for(const g of G)g.next();while(G.length){const dt=yield;G=G.filter(g=>!g.next(dt).done)}
  const so=d.vat({x:(f.x0+f.x1)/2,y:f.y-190*S,s:S*2.2,o:[-60,-24,60,10],ve:cr=>V.chu(cr,k,0,0,26,'#e5484d',V.TRANG)});let k='3';for(k of ['3','2','1','MEO!']){so.ban=true;yield*d.cho(k=='MEO!'?.35:.7)}d.bo(so);
  const Q=D.map(con=>({con,c:d.c(con),v:0,muc:rnd(210,270),doi:0,te:chance(.4)?rnd(.3,.75):9,ngu:0}));for(const q of Q)d.dang(q.con,'di');let nhat=null,dai=abs(dich-xp);
  for(let t=0;t<16&&Q.some(q=>!q.xong);){const dt=yield;t+=dt;for(const q of Q){const{c,con}=q;if(q.xong)continue;if(q.ngu>0){q.ngu-=dt;if(q.ngu<=0)d.dang(con,'di');continue}if((q.doi-=dt)<0){q.doi=rnd(.4,.9);q.muc=rnd(190,330)}q.v=mix(q.v,q.muc*S,1-Math.exp(-4*dt));c.X+=h*q.v*dt;if(chance(dt*7))d.bui(con,1,c.X-h*40*S);
      if(abs(c.X-xp)/dai>q.te){q.te=9;q.ngu=1.1;q.v=0;d.dang(con,'xoai',{});d.sao(con,4);d.noi(con,'MÉO!',.8);continue}if((dich-c.X)*h<=0){q.xong=true;if(!nhat){nhat=q;d.mung(dich,f.y-90*S,60);d.noi(con,'MEOOO!!!',1.6);const x=dich-h*0;c.X=x;d.phu(con,'vuongMien');d.dang(con,'xoa',{a:0});q.cup=d.vat({x:x+h*52*S,y:f.y,o:[-26,-38,26,4],ve:cr=>V.cup(cr)}).dat(con,true)}else{c.X=dich-h*(100+60*Q.filter(p=>p.xong&&p!=nhat).length)*S;d.dang(con,'ngoi',{nhin:[dich,f.y-70*S]});d.noi(con,pick(['MEO…','MEO!']),1.4)}}}}
  nhat??=Q[0];yield*d.cho(3.4,(u,dt)=>{if(chance(dt*3))nhat.con.pet.heart()});for(const con of D)d.phu(con)
}

function*thapMeo(d){
  const D=[...d.ds],S=d.S,f=d.san(),goc=D[0],g=d.c(goc),x=clamp(g.X,f.x0+190*S,f.x1-190*S),CAO=84;d.noi(goc,'MEO!',1.1);yield*d.toi(goc,x,120);d.dang(goc,'ngoi',{nhin:null});let T=0,lac=0;const tang=[goc];
  const xep=()=>{tang.forEach((q,i)=>{if(!i)return;const c=d.c(q);c.X=x+sin(T*2.1)*lac*i*i*7*S;c.Y=f.y-CAO*i*S;c.dien.xoay=sin(T*2.1)*lac*i*.09});};
  for(let i=1;i<D.length;i++){const con=D[i],c=d.c(con),ben=sign(c.X-x)||1;const w=d.toi(con,x+ben*120*S,170);w.next();for(;;){const dt=yield;T+=dt;xep();if(w.next(dt).done)break}c.dir=-ben;d.dang(con,'rinh',{a:1});yield*d.cho(.6,(u,dt)=>{T+=dt;xep()});yield*d.nhay(con,x,f.y-CAO*i*S,{cao:60+i*20,giay:.62,f:(u,dt)=>{T+=dt;xep()}});d.dang(con,'ngoi',{nhin:null});tang.push(con);d.noi(con,i==D.length-1?'MÉO!':'MEO!',1.1);yield*d.cho(.7,(u,dt)=>{T+=dt;lac=.25*i;xep()})}
  const tren=tang.at(-1);d.phu(tren,'vuongMien');d.mung(x,f.y-CAO*D.length*S-30*S,40);d.noi(tren,'MEOOO!!!',1.6);yield*d.cho(2.4,(u,dt)=>{T+=dt;xep()});d.noi(goc,'MEO… MEO…',1.3);yield*d.cho(2.2,(u,dt)=>{T+=dt;lac=mix(.3,2.1,em(u));xep();d.c(goc).dien.xoay=sin(T*9)*.03*u});
  // đổ
  for(const con of tang.slice(1)){const c=d.c(con);d.phu(con);d.noi(con,'MÉOOO!',1);const i=tang.indexOf(con);d.tha(con,'air',{vx:sign(sin(T*2.1)||1)*(i%2?1:-1)*rnd(150,260)*S,vy:rnd(160,300)*S,tgt:{kind:'floor',m:f.m}});c.av=rnd(-6,6)}d.dang(goc,'xoai',{});d.sao(goc,6);yield*d.cho(2.2);d.noi(goc,'MEO…',1.4);yield*d.cho(.8)
}

/* ======================== danh sách ========================
   ma, t tên trong menu, f kịch bản; san: phải ở dưới sàn; het: cả nhà cùng chơi; it: ít nhất mấy con; cao: cần chừng này chỗ trống trên đầu, không đủ thì xuống sàn; nang: hay gặp cỡ nào khi tự xảy ra (0 là không) */
export const SU=[
  {ma:'len',t:'Cuộn len',f:len,san:1,nang:3},{ma:'thung',t:'Thùng các-tông',f:thung,san:1,nang:3},{ma:'caroi',t:'Mưa cá',f:caRoi,san:1,het:1,nang:2},{ma:'laser',t:'Chấm laser (rê chuột)',f:laser,san:1,het:1,nang:0},{ma:'bong',t:'Chùm bóng bay (bấm cho nổ)',f:bongBay,san:1,nang:2},{ma:'robot',t:'Robot hút bụi',f:robot,san:1,nang:2.5},{ma:'cauca',t:'Câu cá',f:cauCa,san:1,nang:2},{ma:'anh',t:'Chụp ảnh lấy liền',f:chupAnh,cao:290,nang:2},null,
  {ma:'diabay',t:'Đĩa bay',f:diaBay,san:1,nang:1.6},{ma:'cong',t:'Cổng thần kỳ',f:congThan,san:1,nang:1.6},{ma:'sieu',t:'Siêu mèo',f:sieuMeo,san:1,nang:1.6},{ma:'camap',t:'Cá mập?!',f:caMap,san:1,nang:2},{ma:'dua',t:'Quả dưa chuột',f:duaChuot,san:1,nang:2},null,
  {ma:'mua',t:'Đám mây khó tính',f:mayMua,cao:250,nang:2.5},{ma:'buom',t:'Bướm, tối thì đom đóm',f:buom,cao:250,nang:3},{ma:'nhac',t:'Nhảy theo nhạc',f:nhac,het:1,nang:1.5},{ma:'mo',t:'Nằm mơ',f:giacMo,cao:210,nang:0},{ma:'du',t:'Nhảy dù',f:nhayDu,het:1,nang:0},{ma:'phao',t:'Pháo hoa',f:phaoHoa,san:1,het:1,nang:.5},null,
  {ma:'dualon',t:'Đua mèo (từ 2 con)',f:duaMeo,san:1,het:1,it:2,nang:3},{ma:'thap',t:'Tháp mèo (từ 2 con)',f:thapMeo,san:1,het:1,it:2,nang:3}];
const SU_BANG={ma:'bang',f:bang},SU_QUA={ma:'qua',f:tangQua,san:1,nghe:1},SU_KHO={ma:'kho',f:xemKho,san:1,cao:0};
// quà: món thường 10, món lạ 4, món quý 1.2; lì xì và quả châu thì phải đúng mùa mới dễ gặp. Mỗi màu mèo khoái nhặt vài món riêng
const NANG={la:10,soi:10,long:10,nut:10,nap:10,que:10,xuong:10,tat:10,hat:10,giay:10,oc:4,bi:4,chia:4,chuong:4,hoa:4,thuyen:4,xu:1.2,sao:1.2,lixi:.4,chau:.4},KHOAI={den:['soi','xuong','xu'],trang:['long','hoa','oc'],tamthe:['chuong','nut','bi'],muop:['tat','chia','nap'],xam:['la','giay','thuyen']},VANG=600,VANG_DAU=120;
export const SO_QUA=Object.keys(V.QUA).length,docKho=o=>{const k={};if(o&&typeof o=='object')for(const q in V.QUA){const n=floor(o[q]);if(n>0)k[q]=min(n,9999)}return k};
export const MUC={nhieu:[45,110],vua:[150,360],it:[900,1700],tat:null},MU_TEN={mua:'Theo mùa lễ',khong:'Không đội',nonLa:'Nón lá',muLen:'Mũ len',vuongMien:'Vương miện',kinh:'Kính râm',taiNghe:'Tai nghe'};
// mùng một Tết theo lịch Việt Nam
const TET={2027:[2,6],2028:[1,26],2029:[2,13],2030:[2,2],2031:[1,23],2032:[2,11],2033:[1,31],2034:[2,19],2035:[2,8]};
export function muaLe([nam,th,ng]){const n=(t,g)=>t*31+g,h=n(th,ng),T=TET[nam];if(T&&h>=n(...T)-3&&h<=n(...T)+5)return'nonLa';if(th==12&&ng>=30||th==1&&ng<=2)return'muTiec';if(th==12&&ng>=18&&ng<=26)return'muNoel';if(th==10&&ng>=28)return'muPhuThuy';return null}

let V2=null;
/* ======================== người bày trò ======================== */
export class SuKien {
  constructor(nha){this.nha=nha;V2=globalThis.MEO2D;this.so=1;this.dien=null;this.hen=rnd(50,100);this.gan=[];this.deoDs=[];this.lam=0;this.nhacAt=0;this.nhacLau=0;this.phutAt=0;this.daNhac={};this.vang=-1;this.choQua=0}
  get S(){return this.nha._opt.size}
  /* mèo đang đội gì: mũ theo mùa hoặc mũ tự chọn, cộng đồ của sự kiện, cộng đồ đeo tạm */
  doi(con){const c=con.pet.cat,m=this.nha._opt.mu,k=m=='mua'?this._mua:m,L=[],them=c.phu2||[];if(k&&MU[k]&&!them.some(q=>q!=MU.aoChoang&&q!=MU.matNa))L.push(MU[k]);L.push(...them);for(const q of this.deoDs)if(q.con==con&&!L.includes(MU[q.k]))L.push(MU[q.k]);c.phu=L.length?L:null}
  deo(con,k,giay){this.deoDs.push({con,k,het:giay})}

  khung(dt){
    const nha=this.nha;for(const q of this.deoDs)q.het-=dt;this.deoDs=this.deoDs.filter(q=>q.het>0&&nha.meo.includes(q.con));
    if((this.phutAt-=dt)<=0){this.phutAt=20;this._moiPhut()}
    this._donChu(dt);const d=this.dien;
    if(d){let song=!nha._phu(nha._monAt(d.c().X,d.c().Y));for(const con of d.muonDs)if(!nha.meo.includes(con)||con.pet.cat.s!='dien')song=false;
      if(!song)this.dung();else{d.t+=dt;let r;try{r=d.gen.next(dt)}catch(e){this.dung();throw e}if(r.done||d.t>75)this.dung();else{const K=may.k;for(const v of d.vatDs){if(v.troi){v.x+=v.troi[0]*dt;v.y+=v.troi[1]*dt}if(v.het!=null&&v.t>v.het){d.bo(v);continue}v.cap(dt,K)}}}}
    else this._tuBay(dt);
    for(const con of nha.meo)this.doi(con)}
  /* kết thúc, dọn sạch, trả mèo về đời thường */
  dung(){const d=this.dien;if(!d)return;this.dien=null;try{d.gen.return()}catch{}for(const v of d.vatDs)if(v.co)may.vatBo(v.id);d.vatDs.clear();for(const con of[...d.muonDs])d.tha(con);for(const con of this.nha.meo)con.pet.cat.phu2=null}
  /* trên đầu mèo có đủ chỗ cho trò này không */
  _thoang(su,con){const c=con.pet.cat,m=this.nha._mons[this.nha._monAt(c.X,c.Y)];return!su.cao||c.on?.kind=='floor'||c.Y-m.wy>su.cao*this.S}
  bam(id){for(const v of this.dien?.vatDs||[])if(v.id==id)v.bam?.()}

  /* bắt đầu: `tay` là người dùng tự chọn trong menu */
  bat(su,tay){   // su.nghe: nhạc nổi lên thì con đang ngủ cũng dậy nhảy, con nào bận thì thôi
    if(typeof su=='string')su=SU.find(q=>q&&q.ma==su);if(!su)return false;const nha=this.nha,san=q=>q.pet.cat.on?.kind=='floor'&&!q.pet.cat.home;
    const ranh=nha.meo.filter(q=>{const c=q.pet.cat;return tay?c.s!='held':su.nghe?!HARD.includes(c.s)&&!nha._phu(nha._monAt(c.X,c.Y)):!c.hide&&!HARD.includes(c.s)&&!['nest','pet','dien'].includes(c.s)&&(su.ma=='mo'?c.s=='sleep':c.s!='sleep')&&(!!c.on)&&(su.san?san(q):this._thoang(su,q))&&!nha._phu(nha._monAt(c.X,c.Y))});
    if(ranh.length<(su.it||1)||!tay&&su.het&&!su.nghe&&ranh.length<nha.meo.length)return false;this.dung();if(this.dien)return false;nha.bay?.dung();
    const con=ranh.includes(su.con)?su.con:pick(ranh),d=new Dien(this,su,con);d.ds=su.het?[con,...ranh.filter(q=>q!=con)]:[con];d.gen=this._chay(d);this.dien=d;d.gen.next();nha._wake();return true}
  *_chay(d){const su=d.su,nha=this.nha;
    // về đúng chỗ diễn trước đã: con nào đang ở trên cao hay trong cửa sổ thì nhảy thẳng xuống sàn
    if(su.san||su.f!=nhayDu){const can=new Set(d.ds);for(let t=0;can.size&&t<9;t+=yield){for(const con of can){const c=con.pet.cat;if(!nha.meo.includes(con)||c.s=='held'){can.delete(con);d.ds=d.ds.filter(q=>q!=con);continue}
          const dat=su.san?c.on?.kind=='floor'&&!c.home:!!c.on&&this._thoang(su,con)&&c.s!='nest'&&!c.hide;if(dat&&!HARD.includes(c.s)){d.muon(con,'ngoi',{});can.delete(con)}else if(!dat&&(c.on||c.hide)){c.cut=c.home=c.inside=c.on=null;c.set('air',{vx:0,vy:430,leap:1,tgt:{kind:'floor',m:nha._monAt(c.X,c.Y)}})}}}
      d.ds=d.ds.filter(q=>d.muonDs.has(q));if(!d.ds.length||d.ds.length<(su.it||1))return;if(!d.ds.includes(d.con))d.con=d.ds[0];if(su.san){const m=d.san().m;for(const q of[...d.ds])if(q!=d.con&&d.san(q).m!=m){d.tha(q);d.ds=d.ds.filter(p=>p!=q)}if(d.ds.length<(su.it||1))return}}
    else for(const con of d.ds)d.muon(con,'xach',{});
    may.noi(d.con.i);   // con đang diễn thì đứng trước, mấy con khác khỏi che
    yield*su.f(d)}

  /* chủ rời máy một lúc rồi quay lại thì mèo tha quà ra đón: vắng từ 10 phút, riêng món đầu tiên chỉ cần 2 phút. Đang bận (mở phim chẳng hạn) thì đợi, quá 10 phút thì thôi */
  _donChu(dt){const o=this.nha._opt,ng=may.nghi();if(this.vang<0){if(ng<2)this.vang=ng}   // máy để không từ trước khi mèo ra đời thì không tính
    else if(ng>=this.vang)this.vang=ng;else if(ng<2){if(this.vang>=(Object.keys(o.kho).length?VANG:VANG_DAU)&&MUC[o.chuyen])this.choQua=VANG,this.quaAt=1.5;this.vang=ng}
    if(this.choQua>0){this.choQua-=dt;if((this.quaAt-=dt)<0&&!this.dien&&MUC[o.chuyen]){this.quaAt=3;const con=pick(this.nha.meo);if(this.bat({...SU_QUA,qua:this.chonQua(con),con}))this.choQua=0}}}
  chonQua(con){const o=this.nha._opt,L=Object.keys(V.QUA).map(k=>[k,NANG[k]*(o.kho[k]?.35:1)*(KHOAI[o.mau[con.i]]?.includes(k)?3:1)*(k=='lixi'&&this._mua=='nonLa'||k=='chau'&&this._mua=='muNoel'?40:1)]);let t=random()*L.reduce((a,q)=>a+q[1],0);for(const[k,n]of L)if((t-=n)<0)return k;return L[0][0]}
  catQua(k){const o=this.nha._opt;o.kho[k]=(o.kho[k]||0)+1;this.nha._save()}
  xemKho(){return this.bat(SU_KHO,true)}

  /* thỉnh thoảng tự có chuyện; chủ đi vắng thì để dành */
  _tuBay(dt){
    const M=MUC[this.nha._opt.chuyen];if(!M||this.nha.bay?.ban)return;
    // đang mở nhạc một lúc thì nhảy theo
    if((this.nhacAt-=dt)<=0){this.nhacAt=.5;this.nhacLau=may.tieng()>.03?this.nhacLau+.5:max(0,this.nhacLau-1);if(this.nhacNghi>0)this.nhacNghi-=.5;else if(this.nhacLau>14&&this.bat({...SU.find(q=>q?.ma=='nhac'),nghe:1})){this.nhacLau=0;this.nhacNghi=rnd(240,480);return}}
    // con nào ngủ say thì có lúc mơ
    if((this.moAt=(this.moAt??25)-dt)<=0){this.moAt=rnd(40,110);if(this.nha.meo.some(q=>q.pet.cat.s=='sleep'&&q.pet.cat.t>6)&&this.bat('mo'))return}
    if((this.hen-=dt)>0)return;if(may.nghi()>240){this.hen=20;return}
    const L=SU.filter(q=>q&&q.nang>0&&!this.gan.includes(q.ma)&&(q.it||1)<=this.nha.meo.length);let t=random()*L.reduce((a,q)=>a+q.nang,0),su=L.at(-1);for(const q of L)if((t-=q.nang)<0){su=q;break}
    if(this.bat(su)){this.gan=[su.ma,...this.gan].slice(0,9);this.hen=rnd(...M)}else this.hen=rnd(6,14)}

  /* nhìn đồng hồ: mùa lễ, nhắc nghỉ, nhắc ngủ, pin yếu. Mỗi chuyện chỉ nhắc một lần trong một quãng */
  _moiPhut(){const T=may.gio(),[nam,th,ng,g,p,thu]=T,ngay=`${nam}-${th}-${ng}`,co=(k,v)=>this.daNhac[k]==v;this._mua=muaLe(T);
    if(may.nghi()<60)this.lam+=20;else if(may.nghi()>240)this.lam=0;if(!this.nha._opt.nhac||this.dien||this.nha.bay?.L.some(d=>d.ma!='go')||may.nghi()>90)return;   // đang gõ phím cùng chủ thì vẫn nhắc: gõ miết không nghỉ chính là lúc cần nhắc
   
    const gio=`${g}:${String(p).padStart(2,'0')}`,nhac=(k,v,tranh,so,lau)=>{if(co(k,v))return false;if(this.bat({...SU_BANG,nghe:this.nha.bay?.L.some(d=>d.ma=='go'),tranh,so,lau})){this.daNhac[k]=v;return true}this.phutAt=5;return false},pin=may.pin();
    // giao thừa: gọi cả nhà dậy xem pháo hoa, mỗi năm mới một lần
    const L=muaLe(T),tet=TET[nam]&&th==TET[nam][0]&&ng==TET[nam][1];if((tet||th==1&&ng==1||th==12&&ng==31&&g>=18)&&!co('phao',ngay)&&!this.nha._mons.some((m,i)=>this.nha._phu(i))&&!this.nha.meo.some(q=>q.pet.cat.s=='held')){if(this.bat({...SU.find(q=>q?.ma=='phao'),mu:L},true)){this.daNhac.phao=ngay;return}}
    if(pin>=0&&pin<=20){if(nhac('pin',1,'pin',`${pin}%`,12))return}else if(pin<0||pin>35)this.daNhac.pin=0;
    if((g>=23||g<4)&&this.lam>600){if(nhac('khuya',ngay+g,'trang',gio,12))return}
    if(this.lam>=3000){if(nhac('nghi',floor(this.lam/3000),'nuoc','',12)){this.lam=0;this.daNhac.nghi=0;return}}
    if(g>=5&&g<10&&this.lam>=40){if(nhac('sang',ngay,'nang',gio,7))return}
    if(thu==5&&g==17){nhac('cuoituan',ngay,'bong','',8)}}
}
