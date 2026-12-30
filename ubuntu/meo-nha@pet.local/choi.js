// Tính nết từng màu, mèo chơi với nhau, gõ phím cùng chủ, mèo phá. Bản Ubuntu và bản Windows dùng chung file này.
// Không biết gì về GNOME hay Windows, mọi thứ đi qua `nha.o` (xem đầu lớp Bay). Mỗi trò là một hàm `function*` kể từng bước, chạy từng khung hình bằng `yield`.
// Trò mượn mèo bằng trạng thái `dien` trong meo.js. Người dùng nhấc mèo, bấm vào mèo hay mở phim thì trò dừng ngay, đồ bày ra được dọn sạch.
const {sin,cos,abs,min,max,PI,exp,sign,hypot,random,floor}=Math,TAU=2*PI;
const clamp=(x,a,b)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,em=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},rnd=(a,b)=>a+random()*(b-a),pick=a=>a[random()*a.length|0],chance=p=>random()<p;
const same=(a,b)=>!!a&&!!b&&a.kind==b.kind&&a.win==b.win&&a.id==b.id&&a.m==b.m;

/* ======================== tính nết theo màu lông: ý nghĩa từng số nằm ở THUONG trong meo.js ======================== */
export const TINH={
  den:{ten:'lì',toc:.9,ly:1.6,ngu:.03,liem:0,nhay:.8,doc:.02,ren:.7,lung:.25,so:7,nhat:0,chanh:0,xoa:1,goi:1,cho:3,mi:.84},
  trang:{ten:'nhát',toc:1.05,ly:.9,ngu:.02,liem:0,nhay:1,doc:.05,ren:.25,lung:.1,so:2,nhat:1,chanh:0,xoa:1.3,goi:1,cho:0,mi:1.08},
  tamthe:{ten:'chảnh',toc:.95,ly:1.1,ngu:.03,liem:.28,nhay:.9,doc:.03,ren:.4,lung:.65,so:4,nhat:0,chanh:1,xoa:.6,goi:.4,cho:2,mi:.78},
  muop:{ten:'phá',toc:1.25,ly:.6,ngu:0,liem:0,nhay:1.35,doc:.13,ren:1,lung:.1,so:4,nhat:0,chanh:0,xoa:1,goi:1,cho:1,mi:1.05},
  xam:{ten:'ham ngủ',toc:.72,ly:1.5,ngu:.22,liem:0,nhay:.65,doc:.01,ren:.3,lung:.2,so:5,nhat:0,chanh:0,xoa:1.2,goi:.6,cho:1,mi:.64}};

/* ======================== hình vẽ: đồ vật tính theo cỡ mèo (mèo cao khoảng 107), đồ cầm tay tính theo toạ độ hình mẫu ======================== */
const TOI='#2a2c31',TRANG='#ffffff';
const son=(cr,h,a=1)=>{const n=parseInt(h.slice(1),16);cr.setSourceRGBA((n>>16)/255,(n>>8&255)/255,(n&255)/255,a)};
const bau=(cr,x,y,rx,ry=rx,g=0)=>{cr.newPath();cr.save();cr.translate(x,y);if(g)cr.rotate(g);cr.scale(max(.01,rx),max(.01,ry));cr.arc(0,0,1,0,TAU);cr.closePath();cr.restore()};
const gap=(cr,L,kin=true)=>{cr.newPath();L.forEach((q,i)=>q.length>2?cr.curveTo(...q):i?cr.lineTo(...q):cr.moveTo(...q));if(kin)cr.closePath()};
const hop=(cr,x,y,w,h,r)=>{cr.newPath();cr.arc(x+w-r,y+r,r,-PI/2,0);cr.arc(x+w-r,y+h-r,r,0,PI/2);cr.arc(x+r,y+h-r,r,PI/2,PI);cr.arc(x+r,y+r,r,PI,PI*1.5);cr.closePath()};
const to=(cr,m,a)=>{son(cr,m,a);cr.fill()},net=(cr,m,d,a)=>{son(cr,m,a);cr.setLineWidth(d);cr.stroke()};
const dan=(cr,L,v=2.4)=>{for(const[d]of L){d();net(cr,TRANG,v*2)}for(const[d,m]of L){d();to(cr,m)}};
const dauMeo=(cr,p,f)=>{cr.save();cr.translate(p.dau.x,p.dau.y+p.dy);cr.rotate(p.dau.r);cr.scale(p.dau.sx,p.dau.sy);f(cr,114*sin(p.mat.nx*.40),p.mat.ny*15);cr.restore()};

// cái cốc sứ, gốc là đáy cốc
const coc=cr=>{gap(cr,[[13,-25],[27,-27,27,-8,12,-8]],false);net(cr,TRANG,10);gap(cr,[[13,-25],[27,-27,27,-8,12,-8]],false);net(cr,'#e5604d',4.6);dan(cr,[[()=>gap(cr,[[-15,-33],[15,-33],[13,-4],[12,0,8,0,6,0],[-6,0],[-8,0,-12,0,-13,-4]]),'#ef7563']]);bau(cr,0,-32,14,3.6);to(cr,'#f7b3a7');bau(cr,0,-31.4,11.5,2.5);to(cr,'#6b4326');gap(cr,[[-9,-24],[-8,-9]],false);net(cr,TRANG,3,.55)};
const manh=(cr,L,t)=>{for(const q of L){const y=min(0,q.vy*t+520*t*t),x=q.vx*min(t,.55);cr.save();cr.translate(x,y-3);cr.rotate(q.g+min(t,.5)*q.q);gap(cr,q.h);net(cr,TRANG,3);gap(cr,q.h);to(cr,q.m);cr.restore()}};
// đám bụi đánh nhau: hai con mèo lộn nhào, mảng bụi phủ lên, thò ra tay, sao
const damBui=(cr,t,k,M,mau)=>{const R=60*k,q=floor(t*14);
  if(k>.35)mau.forEach((m,i)=>{const a=t*(i?-9.5:8.3)+i*2.4,r=R*(.42+.2*sin(t*13+i*3)),p=M.dang('beo','nem',t+i*.4);cr.save();cr.translate(cos(a)*r*1.15,-R*.98+sin(a)*r*.45);cr.rotate(t*(i?8:-10));cr.scale(.2,.2);cr.translate(0,190);M.cairo(cr,'beo',p,{mau:m,lat:1,vien:8,net:5,h:12});cr.restore()});
  const B=[];for(let i=0;i<9;i++){const a=i*TAU/9+t*(i%2?1.6:-1.3),r=R*(.74+.10*sin(t*11+i*2.1));B.push([cos(a)*r,-R*.78+sin(a)*r*.62,R*(.30+.07*sin(t*17+i))])}B.push([sin(t*9)*R*.12,-R*.80+cos(t*8)*R*.08,R*(.46+.05*sin(t*15))]);
  for(const[x,y,r]of B){bau(cr,x,y,r+3);to(cr,'#9aa3ad',.95)}for(const[x,y,r]of B){bau(cr,x,y,r);to(cr,'#eef0f3')}for(const[x,y,r]of B){bau(cr,x-r*.2,y-r*.22,r*.55);to(cr,TRANG)}
  for(let i=0;i<4;i++){const a=((q*2.4+i*1.7)%1)*TAU+i*1.57,u=(t*2.2+i*.25)%1,r=R*(.95+u*.55),x=cos(a)*r,y=-R*.72+sin(a)*r*.7,s=(i%2?5.5:7.5)*(1-u*.5);cr.newPath();for(let j=0;j<10;j++){const g=j*PI/5-PI/2+t*3,e=j%2?s*.45:s;cr[j?'lineTo':'moveTo'](x+cos(g)*e,y+sin(g)*e)}cr.closePath();to(cr,['#ffc83d','#ef5b5b','#ffc83d','#4aa8ff'][i],1-u*.6)}};

// lưỡi hồng thè ra khi liếm
const LUOI=k=>({om:()=>{},ve:(cr,p)=>dauMeo(cr,p,(cr,x,y)=>{const d=k();if(d<.05)return;const L=()=>gap(cr,[[x-11,y+50],[x-13,y+50+d*30,x-8,y+54+d*40,x,y+54+d*40],[x+8,y+54+d*40,x+13,y+50+d*30,x+11,y+50]]);L();net(cr,TOI,5);L();to(cr,'#ff8fa3')})});
// bàn phím nhỏ trước bụng mèo. tay: hai tay {x phím đang nhắm, a mức nhấn 0..1}; long: màu lông hai cái tay đè lên phím
const PHIM=(q,long,vien)=>({om:(p,om)=>{om(-150,-10-p.dy,30);om(150,-10-p.dy,30);om(0,20-p.dy,30)},ve:(cr)=>{const n=q.nay||0;cr.save();cr.translate(0,-n*7);cr.scale(q.k,q.k);
  hop(cr,-140,-50,280,66,14);net(cr,TRANG,10);hop(cr,-140,-50,280,66,14);to(cr,'#56606e');hop(cr,-140,-50,280,56,14);to(cr,'#aab4c1');
  for(let h=0;h<3;h++)for(let i=0;i<8;i++){const x=-128+i*32.4,y=-44+h*16,nhan=q.tay.some(t=>t.a>.35&&abs(t.x-(x+14))<17&&h==1);hop(cr,x,y+(nhan?2.5:0),28,12.5,4);to(cr,nhan?'#ffc83d':h==0&&i==7?'#ef7563':'#f7f9fb')}
  cr.restore();for(const t of q.tay){const y=-34-(1-t.a)*t.cao-n*7;bau(cr,t.x,y,25,20);net(cr,vien,6);bau(cr,t.x,y,25,20);to(cr,long);for(const d of [-8,8]){gap(cr,[[t.x+d,y+17],[t.x+d,y+8]],false);net(cr,vien,3)}}}});

/* ======================== một trò ======================== */
class Buoi {
  constructor(bay,ma){this.bay=bay;this.ma=ma;this.muonDs=new Set;this.vatDs=new Set;this.t=0;this.cham=new Map}
  get S(){return this.bay.S}get o(){return this.bay.o}
  c(con){return con.pet.cat}
  tinh(con){return this.c(con).tinh||TINH.den}
  /* ---- mượn mèo, bảo nó làm dáng, trả mèo ---- */
  muon(con,k='ngoi',o){const c=this.c(con);c.cut=null;c.q=c.after=null;c.joy=0;c.set('dien',{dien:{k,bay:this,...o}});this.muonDs.add(con);this.cham.set(con,c.cham||0);return c}
  dang(con,k,o){const c=this.c(con);if(c.dien?.k!=k)c.t=0;c.dien={k,bay:this,...o};return c}
  giu(con){const c=this.c(con);return c.s=='dien'&&c.dien.bay==this}
  tha(con,s,o){const c=this.c(con);this.muonDs.delete(con);c.mon=null;if(!this.giu(con))return;if(!c.on)c.set('air',{vx:0,vy:0,...(s=='air'?o:{})});else if(s=='air'){c.on=null;c.set('air',o)}else c.set(s||'sit',o||{dur:rnd(1.5,3)})}
  vat(o){const v=this.o.vat({x:0,y:0,s:this.S,g:0,hz:0,t:0,...o});this.vatDs.add(v);return v}
  bo(...L){for(const v of L)if(this.vatDs.delete(v))v.bo()}
  noi(con,s,giay=1.1){con.pet.say(s,giay)}
  truoc(con){this.o.truoc(con)}   // cho con này đứng trước mấy con kia
  tim(con,n=3){for(let i=0;i<n;i++)con.pet.heart()}
  sao(con,n=4){for(let i=0;i<n;i++)con.pet.star()}
  bui(con,n=5){const c=this.c(con),S=this.S;for(let i=0;i<n;i++)con.pet.fx().push({t:'p',x:c.X+rnd(-26,26)*S,y:c.Y-rnd(0,6)*S,vx:rnd(-50,50)*S,vy:-rnd(10,45)*S,life:0,max:rnd(.35,.6),s:rnd(3,6)*S})}
  /* ---- chỗ đứng ---- */
  nen(con){const c=this.c(con);return c.on&&this.o.surf(c.on,con)}
  san(con){const c=this.c(con),on=this.o.san(c.X,c.Y);return{on,...this.o.surf(on,con)}}
  /* ---- thời gian, đi, nhảy ---- */
  *cho(giay,f){for(let t=0;t<giay;){const dt=yield;t+=dt;f?.(min(1,t/giay),dt,t)}}
  *toi(con,x,v=70,o){const c=this.c(con),f=this.nen(con);if(f)x=clamp(x,f.x0+36*this.S,f.x1-36*this.S);if(abs(x-c.X)<4)return;this.dang(con,'di',o);
    for(let n=0;abs(x-c.X)>2&&n<14;){const dt=yield;n+=dt;const f=this.nen(con);if(f)x=clamp(x,f.x0+36*this.S,f.x1-36*this.S);c.dir=sign(x-c.X)||c.dir;c.X+=c.dir*min(abs(x-c.X),v*this.S*dt)}}
  /* nhảy vòng cung tới (x, y), mỗi cái là số hoặc hàm; on: chỗ đứng khi chạm, bỏ trống thì vẫn lơ lửng ở đó */
  *nhay(con,x,y,{cao=60,giay=.5,k='vot',xoay=0,on=null,f}={}){const c=this.c(con),X=typeof x=='function'?x:()=>x,Y=typeof y=='function'?y:()=>y,x0=c.X,y0=c.Y;c.on=null;if(abs(X()-x0)>3)c.dir=sign(X()-x0);this.dang(con,k,{a:-1});
    for(let t=0;t<giay;){const dt=yield;t+=dt;const u=min(1,t/giay);c.X=mix(x0,X(),u);c.Y=mix(y0,Y(),u)-4*u*(1-u)*cao*this.S;c.dien.a=u*2-1;c.dien.xoay=xoay*em(u)*TAU*c.dir;f?.(u,dt)}c.dien.xoay=0;if(on)c.on={...on,px:null}}
  /* gọi mọi con về cùng một chỗ đứng với `chu`; chỗ đó chật thì cả nhà xuống sàn. Con nào tới thì ngồi chờ. Trả về false nếu hẹn không thành */
  *hen(chu,L,rong=300,san=false){const S=this.S,h=this.c(chu),f=this.nen(chu),q=san||!f||f.x1-f.x0<rong*S||!['win','mat','floor','in'].includes(h.on.kind)?this.san(chu).on:{...h.on},goi=new Map,cho=new Set(L);
    for(let t=0;cho.size;t+=yield){if(t>16)return false;for(const con of cho){const c=this.c(con);if(!this.o.meo().includes(con)||c.s=='held'||c.hide)return false;
        if(same(c.on,q)&&!['air','land','aim','climb','fall'].includes(c.s)){this.muon(con);cho.delete(con);continue}
        if(c.on&&(goi.get(con)??-9)<t-5&&!['air','land','aim','climb','fall','scare'].includes(c.s)){goi.set(con,t);c.q=c.after=null;con.pet.go(q)}}}
    return true}
}

/* ======================== mèo chơi với nhau ======================== */
const nghieng=(p,x,y,r,o)=>({...p,than:p.than.map((n,i)=>[n[0]+x*[.7,.42,.12,0][i],n[1]+y*[.4,.2,0,0][i],n[2]]),dau:{...p.dau,x:p.dau.x+x,y:p.dau.y+y,r:p.dau.r+r},mat:{...p.mat,...o}});
const LIEM=(p,T)=>{const w=sin(T*9);return{...p,tp:{n:[[24,-128,36],[62,-166,26],[34,-206+w*4,20]],s:1},dau:{...p.dau,x:p.dau.x+6,y:p.dau.y+6+w*5,r:.12},mat:{...p.mat,mo:0,vui:1}}};
/* con a tới liếm lông cho con b, b phản ứng theo tính của nó */
function*liem(d,a,b){
  if(!(yield*d.hen(b,[a,b])))return;const A=d.c(a),B=d.c(b),S=d.S,f=d.nen(b);let h=A.X<B.X?-1:1;if(h<0?B.X-110*S<f.x0:B.X+110*S>f.x1)h=-h;
  d.dang(b,'ngoi',{nhin:[B.X+h*200*S,B.Y-60*S]});yield*d.toi(a,B.X+h*80*S,58*d.tinh(a).toc);A.dir=-h;B.dir=h;d.dang(a,'ngoi',{nhin:[B.X,B.Y-70*S]});yield*d.cho(.6);d.noi(a,'MEO…');yield*d.cho(.7);
  d.truoc(a);let w=0;const T0=d.bay;A.mon=[LUOI(()=>max(0,sin(T0.gio*8.5)))];d.dang(a,'ngoi',{nhin:null,sua:(p,T)=>{w=sin(T0.gio*8.5);return nghieng(p,58,8-w*13,.10-w*.09,{mo:0,vui:1,nx:.5,ny:.1})}});
  const n=d.tinh(b),chan=n.chanh?rnd(2.2,3.4):rnd(4,6.5);let ho=1.2;d.dang(b,'xoa',{a:.4});yield*d.cho(chan,(u,dt,t)=>{B.dien.a=.35+sin(t*2.1)*.35;if(n.toc>.9||t<2.5)B.dien.a+=0;if((ho-=dt)<0){ho=rnd(.9,1.5);b.pet.heart()}});
  A.mon=null;
  if(n.chanh){d.dang(b,'ngoi',{nhin:[A.X,A.Y-70*S],sua:(p,T,t)=>t<.35?{...p,tp:{n:[[62,-196,34],[128,-230-sin(t*9)*40,24],[178,-236,20]],s:1}}:p});B.t=0;d.noi(b,'MÉO!',.8);d.dang(a,'rinh',{a:.5,w:0,nhin:null});d.sao(a,3);yield*d.cho(.7);A.dir=-h;d.tha(b,'sit',{dur:6,sau:1});d.dang(a,'ngoi',{});yield*d.cho(1.2)}   // con chảnh: đủ rồi đấy, tát nhẹ một cái rồi quay lưng
  else if(n.ngu>.1){d.tha(b,'sleep',{dur:rnd(30,60)});d.dang(a,'ngoi',{nhin:[B.X,B.Y-40*S]});yield*d.cho(1.4)}   // con ham ngủ: đang được liếm thì ngủ luôn
  else{d.dang(a,'ngoi',{});d.dang(b,'ngoi',{nhin:null,sua:(p,T)=>nghieng(p,42,4+sin(T*3)*5,.12+sin(T*3)*.05,{mo:0,vui:1})});d.tim(b,2);d.tim(a,2);yield*d.cho(1.8)}
}

/* cả nhà ngủ chồng đống: con ham ngủ nằm dưới, mấy con kia leo lên */
function*chong(d,...L){
  L.sort((a,b)=>d.tinh(b).ngu-d.tinh(a).ngu);const goc=L[0];if(!(yield*d.hen(goc,L)))return;const G=d.c(goc),S=d.S,f=d.nen(goc),x=clamp(G.X,f.x0+110*S,f.x1-110*S);
  yield*d.toi(goc,x,50);G.dir=1;d.dang(goc,'ngap',{a:0});yield*d.cho(1,u=>{G.dien.a=u});d.dang(goc,'ngu',{goc:.86,nhin:null});yield*d.cho(.9);const nam=[[0,0]],CHO=[null,[14,-35,-1],[-12,-66,1]];
  const bam=()=>{L.forEach((q,i)=>{if(!i||!nam[i])return;const c=d.c(q);c.X=G.X+CHO[i][0]*S;c.Y=G.Y+(CHO[i][1]+sin(d.t*1.75+i)*.7)*S})};
  for(let i=1;i<L.length;i++){const q=L[i],c=d.c(q),ben=sign(c.X-G.X)||1,g=d.toi(q,G.X+ben*112*S,70*d.tinh(q).toc);for(let r=g.next();!r.done;){const dt=yield;bam();r=g.next(dt)}c.dir=-ben;
    d.dang(q,'rinh',{a:1});yield*d.cho(rnd(.6,1),bam);yield*d.nhay(q,()=>(d.truoc(q),G.X+CHO[i][0]*S),()=>G.Y+CHO[i][1]*S,{cao:46+i*16,giay:.55,f:bam});nam[i]=1;c.dir=CHO[i][2];d.dang(q,'bep',{goc:.86});
    d.noi(goc,'MEO…',.9);G.dien.sua=(p,T,t)=>({...p,dau:{...p.dau,y:p.dau.y+max(0,1-t*2)*14}});G.t=0;yield*d.cho(1.1,bam);d.dang(q,'ngu',{goc:.86,nhin:null});yield*d.cho(.6,bam)}
  for(const q of L)d.c(q).dien.nhip=1;const z=L.map(()=>rnd(0,2)),dau=L.map(q=>d.cham.get(q)),dai=rnd(35,70);
  for(let t=0;t<dai;){const dt=yield;t+=dt;bam();L.forEach((q,i)=>{if((z[i]-=dt)<0){z[i]=rnd(1.8,2.8);const c=d.c(q);q.pet.fx().push({t:'z',x:c.X+c.dir*24*S,y:c.Y-52*S,vx:9,vy:-20,life:0,max:2,s:rnd(10,14)*max(.8,S)})}});if(L.some((q,i)=>(d.c(q).cham||0)!=dau[i]))break}
  // con dưới cựa mình, cả đống đổ xuống
  G.dien.nhip=0;d.noi(goc,'MEO?',.9);yield*d.cho(.8,(u,dt,t)=>{bam();G.dien.xoay=sin(t*26)*.03});L.forEach((q,i)=>{if(i)d.tha(q,'air',{vx:(i%2?1:-1)*rnd(150,220)*S,vy:190*max(.7,S),tgt:null})});G.dien.xoay=0;yield*d.cho(.5);d.tha(goc,'wake')
}

/* con a đòi đúng chỗ con b đang ngồi */
function*gianh(d,a,b){
  if(!(yield*d.hen(b,[a,b],240)))return;const A=d.c(a),B=d.c(b),S=d.S,cho=B.X,f=d.nen(b);let h=A.X<B.X?-1:1;if(h<0?B.X-110*S<f.x0:B.X+110*S>f.x1)h=-h;
  d.dang(b,'ngoi',{nhin:null});yield*d.toi(a,B.X+h*88*S,66*d.tinh(a).toc);A.dir=-h;d.truoc(a);d.dang(a,'dung',{nhin:[B.X,B.Y-70*S]});yield*d.cho(.7);d.noi(a,'MEO!');yield*d.cho(.8);B.dir=h;d.dang(b,'ngoi',{nhin:[A.X,A.Y-70*S]});yield*d.cho(.8);
  if(chance(.6)){d.dang(b,'ngoi',{nhin:null,sua:p=>({...p,mat:{...p.mat,mo:0,vui:-1}})});yield*d.cho(.7)}   // làm như không nghe thấy
  // ủn bằng đầu ba lần. Con lì hơn thì không nhúc nhích
  const li=d.tinh(b).cho>=d.tinh(a).cho+1||d.tinh(b).cho==3,ve=-h;
  for(let i=0;i<3;i++){d.dang(a,'rinh',{a:.45,w:0,nhin:null,sua:(p,T,t)=>nghieng(p,26*em(t*4),0,0,{mo:.25})});A.t=0;d.noi(a,['MEO!','MEO MEO!','MÉOOO!'][i],.7);const x0=B.X,xa=A.X,buoc=li?(i<2?2:0):[16,22,34][i];
    yield*d.cho(.6,u=>{const k=em(u*1.4)*buoc*S;B.X=x0+ve*k;A.X=xa+ve*(k+(1-abs(u*2-1))*9*S);B.dien.xoay=ve*(li?.02:.09)*sin(u*PI)});B.dien.xoay=0;yield*d.cho(.35);const g=d.nen(b);if(!g)return;if(!li&&g.x1-g.x0<9000&&(B.X<g.x0+42*S||B.X>g.x1-42*S))break}
  if(li){d.noi(b,'MEO…',.9);yield*d.nhay(a,A.X+h*46*S,A.Y,{cao:14,giay:.26,k:'nem',on:B.on});d.dang(a,'xoai');d.sao(a,5);yield*d.cho(1.5);d.dang(b,'ngoi',{nhin:null,sua:LIEM});d.tha(a,'sit',{dur:6,sau:1});yield*d.cho(2)}   // ủn hụt, tự ngã, dỗi quay lưng
  else{const g=d.nen(b),mep=g&&d.c(b).on.kind!='floor'&&(ve>0?g.x1-B.X:B.X-g.x0)<60*S;d.noi(b,mep?'MÉOOO!':'MÉO!',.9);
    if(mep)d.tha(b,'air',{vx:ve*190*S,vy:160});else{yield*d.nhay(b,B.X+ve*54*S,B.Y,{cao:16,giay:.3,k:'nem',on:B.on});d.dang(b,'xoai');d.sao(b,4)}
    yield*d.toi(a,cho,60);d.dang(a,'ngoi',{nhin:null,sua:p=>({...p,mat:{...p.mat,mo:0,vui:1},dau:{...p.dau,y:p.dau.y-8}})});d.tim(a,2);yield*d.cho(2);if(d.muonDs.has(b))d.tha(b,d.tinh(b).chanh?'lick':'shake');yield*d.cho(.8)}
}

/* vật nhau thành cục bông */
function*vat(d,a,b){
  if(!(yield*d.hen(b,[a,b],420)))return;const A=d.c(a),B=d.c(b),S=d.S;let f=d.nen(b);const h=A.X<B.X?-1:1;d.dang(b,'ngoi',{nhin:null,sua:LIEM});
  yield*d.toi(a,B.X+h*150*S,90*d.tinh(a).toc);A.dir=-h;d.dang(a,'rinh',{a:1});yield*d.cho(rnd(.9,1.5));B.dir=h;d.dang(b,'dung',{nhin:[A.X,A.Y-60*S]});d.noi(b,'?!',.6);yield*d.cho(.28);yield*d.nhay(a,()=>B.X,()=>B.Y-10*S,{cao:52,giay:.36});
  const on={...B.on};f=d.nen(b);let x=clamp(B.X,f.x0+110*S,f.x1-110*S),k=.2,huong=chance(.5)?1:-1,lau=rnd(3.2,4.6),mau=[d.o.mau(a),d.o.mau(b)];A.dien.an=B.dien.an=true;
  const v=d.vat({x,y:B.Y,hz:26,o:[-116,-136,116,20],ve:(cr,t)=>damBui(cr,t,k,d.o.M(),mau)});let bong=.5;
  yield*d.cho(lau,(u,dt,t)=>{k=mix(.2,1,em(t*4))+.05*sin(t*19);const g=d.nen(b);if(g){if(x>g.x1-105*S)huong=-1;if(x<g.x0+105*S)huong=1;v.y=g.y}x+=huong*(46+30*sin(t*3))*S*dt;v.x=x+sin(t*31)*2.5*S;B.X=A.X=x;if(g)A.Y=g.y;if((bong-=dt)<0){bong=rnd(.5,1.1);if(chance(.4))huong=-huong}});
  // văng ra hai bên, một con thắng một con quay mòng
  const g=d.nen(b);d.bo(v);A.dien.an=B.dien.an=false;if(!g)return;B.on=null;const thang=chance(.5)?a:b,thua=thang==a?b:a,di=[max(g.x0+45*S,x-104*S),min(g.x1-45*S,x+104*S)];d.bui(a,8);d.bui(b,8);
  const G=[d.nhay(thang,di[0],g.y,{cao:70,giay:.5,k:'nem',xoay:-1,on}),d.nhay(thua,di[1],g.y,{cao:86,giay:.58,k:'nem',xoay:1,on})];let R=G.map(q=>q.next());while(R.some(r=>!r.done)){const dt=yield;R=G.map((q,i)=>R[i].done?R[i]:q.next(dt))}
  d.c(thang).dir=1;d.c(thua).dir=-1;d.dang(thang,'ngoi',{nhin:null,sua:LIEM});d.dang(thua,'xoai');d.sao(thua,6);yield*d.cho(1.9);
  if(chance(.45)){d.dang(thua,'ngoi',{nhin:[d.c(thang).X,g.y-60*S]});yield*d.toi(thua,d.c(thang).X+78*S,80);d.c(thua).dir=-1;d.dang(thang,'ngoi',{});d.dang(thua,'ngoi',{nhin:null,sua:(p,T)=>nghieng(p,46,6+sin(T*3)*6,.12,{mo:0,vui:1})});d.noi(thua,'MEO…');d.tim(thua,2);d.tim(thang,2);yield*d.cho(2)}   // làm hoà
  else{d.tha(thua,'shake');yield*d.cho(.9)}
}

/* rượt nhau quanh sàn, bắt được thì đổi vai */
function*duoi(d,a,b){
  if(!(yield*d.hen(b,[a,b],620)))return;let A=a,B=b;const S=d.S,X=q=>d.c(q);let h=X(a).X<X(b).X?-1:1;d.dang(b,'ngoi',{});yield*d.toi(a,X(b).X+h*84*S,110);X(a).dir=-h;
  d.dang(a,'ngoi',{nhin:[X(b).X,X(b).Y-70*S],sua:(p,T,t)=>({...p,tp:{n:[[62,-196,34],[128,-236-sin(t*14)*30,24],[176,-240-sin(t*14)*40,20]],s:1}})});X(a).t=0;d.noi(a,'MEO!',.7);X(b).dir=h;yield*d.cho(.5);d.dang(b,'dung',{nhin:null,sua:p=>({...p,mat:{...p.mat,mo:1.1}})});yield*d.cho(.35);
  [A,B]=[b,a];d.truoc(B);d.truoc(A);   // A đuổi, B chạy
  for(let lan=0;lan<2+(chance(.5)?1:0);lan++){const f=d.nen(A);if(!f)return;let huong=sign(X(B).X-X(A).X)||1;if(huong>0?f.x1-X(B).X<200*S:X(B).X-f.x0<200*S)huong=-huong;const va=rnd(235,265)*mix(1,d.tinh(A).toc,.35),vb=rnd(215,240)*mix(1,d.tinh(B).toc,.35);d.dang(A,'di');d.dang(B,'di');let bui=0;
    for(let t=0,cho=.3;t<6;){const dt=yield;t+=dt;cho-=dt;const g=d.nen(A);if(!g)return;const cb=X(B),ca=X(A);cb.dir=huong;cb.X+=huong*vb*S*dt;if(huong>0?cb.X>g.x1-60*S:cb.X<g.x0+60*S){huong=-huong;d.bui(B,5);cb.X=clamp(cb.X,g.x0+60*S,g.x1-60*S)}
      if(cho<0){ca.dir=sign(cb.X-ca.X)||1;ca.X+=ca.dir*min(va*S*dt,abs(cb.X-ca.X))}if((bui-=dt)<0){bui=.16;d.bui(pick([A,B]),1)}if(t>1&&abs(ca.X-cb.X)<62*S)break}
    const g=d.nen(A);if(!g)return;const ca=X(A),cb=X(B),on={...ca.on};ca.dir=sign(cb.X-ca.X)||1;yield*d.nhay(A,()=>cb.X-ca.dir*92*S,()=>g.y,{cao:40,giay:.3,on});d.truoc(B);d.dang(B,'xoai');d.sao(B,4);d.bui(B,6);d.noi(B,'MÉO!',.8);d.dang(A,'ngoi',{nhin:[cb.X,cb.Y-20*S]});yield*d.cho(.9);
    d.dang(B,'rinh',{a:.6,w:1});yield*d.cho(.4);[A,B]=[B,A]}
  for(const q of [A,B]){d.dang(q,'ngoi',{sua:(p,T)=>({...p,mat:{...p.mat,mo:0,vui:1,mieng:.35+.2*sin(T*11)}})})}d.tim(A,2);d.tim(B,2);yield*d.cho(1.8)
}

/* ======================== mèo phá ======================== */
/* cắp con trỏ chuột chạy. Giật chuột mạnh, hoặc bấm nút, là nó nhả ngay; lâu nhất năm giây */
function*trom(d,a){
  const c=d.c(a),S=d.S,o=d.o,m=o.chuot;d.muon(a,'ngoi',{});c.dir=sign(m.x-c.X)||1;yield*d.cho(.7);d.dang(a,'rinh',{a:1});yield*d.cho(rnd(.9,1.4),()=>{c.dir=sign(m.x-c.X)||1});if(o.nut()||d.bay.mvx>500)return d.noi(a,'MEO?');
  const mieng=()=>[c.X+(c.mid?.[0]||0)+c.dir*20*S,c.Y-(c.mid?.[1]||70*S)+15*S],xa=hypot(m.x-c.X,m.y-c.Y);yield*d.nhay(a,()=>(d.truoc(a),m.x-c.dir*30*S),()=>min(m.y+58*S,d.san(a).y),{cao:min(120,30+xa/S/8),giay:clamp(xa/900,.4,.75)});if(hypot(m.x-c.X,m.y-c.Y)>170*S||o.nut())return d.noi(a,'MÉO!');
  let keo=0,sai=null,thoat=false,tong=0;const giu=dt=>{if(thoat)return;tong+=dt;if(sai){const e=hypot(m.x-sai[0],m.y-sai[1]);keo=max(0,keo-dt*70)+(e>1.6?e:0)}const[x,y]=mieng();if(o.nut()||keo>150||tong>5||o.khuat(a)){thoat=true;return}sai=o.dat(x,y)||[x,y]};
  const s=d.san(a);yield*d.nhay(a,()=>clamp(c.X,s.x0+50*S,s.x1-50*S),()=>s.y,{cao:8,giay:clamp((s.y-c.Y)/1500,.25,.6),k:'vot',on:s.on,f:(u,dt)=>giu(dt)});let h=c.X<(s.x0+s.x1)/2?1:-1;d.dang(a,'di');
  for(let t=0;t<3.2&&!thoat;){const dt=yield;t+=dt;const f=d.nen(a);if(!f)break;if(h>0?c.X>f.x1-80*S:c.X<f.x0+80*S)h=-h;c.dir=h;c.X+=h*250*S*dt;giu(dt);if(chance(dt*7))d.bui(a,1)}
  if(thoat&&tong<5&&!o.nut()){d.noi(a,'MÉO!',.9);if(c.on)d.dang(a,'xoai');d.sao(a,4);yield*d.cho(1.6);d.dang(a,'ngoi',{nhin:null});yield*d.cho(.6)}   // bị giật lại
  else{d.dang(a,'ngoi',{});d.noi(a,'MEO!');d.tim(a,2);yield*d.cho(1.6)}
}
/* nhảy lên nằm chình ình ngay chỗ chủ đang làm; bấm vào nó thì nó mới chịu đi */
function*chan(d,a){
  const c=d.c(a),S=d.S,o=d.o,m=o.chuot,w0=o.cuaSo(m.x,m.y),w=w0||d.tay&&o.cuaSo();if(!w)return;const r0=o.cua(w);if(!r0)return;const mx=w0?m.x:r0.x+r0.width/2,my=w0?m.y:r0.y+r0.height*.55;d.muon(a,'ngoi',{});c.dir=sign(mx-c.X)||1;yield*d.cho(.6);d.dang(a,'rinh',{a:.9});yield*d.cho(.8);const r=o.cua(w);if(!r)return;
  const dx=clamp(mx-r.x,90*S,max(90*S,r.width-90*S)),dy=clamp(my-r.y+34*S,120*S,max(120*S,r.height-14*S)),xa=hypot(r.x+dx-c.X,r.y+dy-c.Y);yield*d.nhay(a,()=>(d.truoc(a),r.x+dx),r.y+dy,{cao:min(140,40+xa/S/7),giay:clamp(xa/900,.45,.8)});
  d.dang(a,'bep',{goc:.45});d.noi(a,'MEO!');const dau=d.cham.get(a),lau=rnd(14,24);let keu=rnd(4,7),ngu=0;c.dien.nhip=1;
  for(let t=0;t<lau;){const dt=yield;t+=dt;const q=o.cua(w);if(!q||abs(q.x-r.x)+abs(q.y-r.y)+abs(q.width-r.width)>3||o.khuat(a)){d.noi(a,'MÉO!');return}if((c.cham||0)!=dau){d.noi(a,'MEO…');break}
    if((keu-=dt)<0){keu=rnd(5,9);d.noi(a,pick(['MEO…','MEO?']))}if(!ngu&&t>lau*.6&&d.tinh(a).ngu>.02){ngu=1;d.dang(a,'ngu',{goc:.6,nhin:null,nhip:1})}}
  c.dien.nhip=0;d.dang(a,'ngoi',{nhin:null});yield*d.cho(.5);d.tha(a,'air',{vx:pick([-1,1])*rnd(120,220),vy:330,leap:1})
}
/* gạt cái cốc từ nóc cửa sổ xuống, vừa gạt vừa nhìn chủ */
function*gat(d,a){
  const c=d.c(a),S=d.S,on={...c.on};let f=d.nen(a);const s=d.san(a);if(!f||on.kind=='floor'||f.x1-f.x0<230*S||s.y-f.y<130*S)return;d.muon(a,'ngoi',{});const b=d.o.bien(c.X,c.Y),duoc=h=>h>0?f.x1+30*S<b.x1:f.x0-30*S>b.x0;let h=f.x1-c.X<c.X-f.x0?1:-1;if(!duoc(h))h=-h;if(!duoc(h))return;
  const mep=()=>{f=d.nen(a)||f;return h>0?f.x1:f.x0};let lui=74;const v=d.vat({x:0,y:0,o:[-24,-40,32,6],ve:coc}),dat=()=>{v.x=mep()-h*lui*S;v.y=f.y};dat();yield*d.cho(.3,u=>{v.s=S*(em(u)+sin(u*PI)*.2);v.ban=true;dat()});
  const di=d.toi(a,mep()-h*(lui+54)*S,70*d.tinh(a).toc);for(let r=di.next();!r.done;){const dt=yield;dat();r=di.next(dt)}c.dir=h;d.dang(a,'ngoi',{nhin:[v.x,v.y-10*S]});yield*d.cho(.9,dat);
  for(let i=0;i<4;i++){d.dang(a,'ngoi',{nhin:null,goc:.35,sua:p=>({...p,mat:{...p.mat,mo:.75,nx:0}})});yield*d.cho(i?.75:1.1,dat);if(i==1)d.noi(a,'MEO…',.8);   // nhìn chủ
    d.dang(a,'ngoi',{nhin:[v.x,v.y],sua:(p,T,t)=>{const k=sin(clamp(t/.5,0,1)*PI);return{...p,tp:{n:[[62,-150,34],[122+k*18,-126,24],[150+k*52,-92,20]],s:1}}}});c.t=0;const l0=lui;yield*d.cho(.5,u=>{lui=l0-em((u-.25)*2.4)*20;dat();c.X=mep()-h*(lui+54+6*sin(u*PI))*S});if(!d.nen(a))return}
  // rơi, vỡ
  v.o=[-46,-46,46,46];let y=v.y,vy=0,x=v.x;const day=d.san(a).y;d.dang(a,'rinh',{a:.8,w:0,nhin:null,sua:p=>nghieng(p,30,34,.12,{ny:.95,mo:1.1})});while(y<day){const dt=yield;vy+=1900*S*dt;y+=vy*dt;x+=h*46*S*dt;v.x=x;v.y=y;v.g+=h*7*dt;v.ban=true}
  d.bo(v);const L=[];for(let i=0;i<9;i++){const r=rnd(4,9);L.push({vx:rnd(-90,90),vy:-rnd(60,190),g:rnd(0,6),q:rnd(-9,9),m:pick(['#ef7563','#ef7563','#e5604d','#f7b3a7']),h:[[-r,-r*.5],[r*.7,-r*.7],[r*.5,r*.6],[-r*.6,r*.5]]})}
  const m=d.vat({x,y:day,hz:34,o:[-70,-64,70,8],ve:(cr,t)=>manh(cr,L,t)});yield*d.cho(1.1);d.dang(a,'ngoi',{nhin:null,goc:.35});yield*d.cho(.8);d.noi(a,'MEO?');d.dang(a,'ngoi',{nhin:null,sua:LIEM});yield*d.cho(2);yield*d.cho(.4,u=>{m.s=S*(1-em(u));m.ban=true});d.bo(m)
}

/* ======================== gõ phím cùng chủ ======================== */
/* chỉ biết là có phím vừa được gõ, không biết phím nào */
function*go(d,...L){
  const S=d.S,M=d.o.M(),bay=d.bay,Q=L.map(con=>{const n=d.tinh(con),A=M.MAU?.[d.o.mau(con)]||{};return{con,n,k:0,tay:[{x:-60,a:0,cao:46},{x:60,a:0,cao:46}],tre:n.nhat?rnd(.6,1.2):rnd(.05,.5)+(n.ngu>.1?1.2:0),so:bay.go.dem,ben:0,nay:0,long:A.than||'#1b1d22',vien:A.net||'#ffffff',tong:0}});
  const nhoi=q=>(p,T)=>{const w=q.tay[1].a-q.tay[0].a,H=(q.tay[0].a+q.tay[1].a)*.5;return{...p,dy:-(q.nay||0)*7,duoi:p.duoi.map(()=>[0,-70,9]),tt:{n:[[-54,-150,34],[-72,-92,26],[q.tay[0].x,-34-(1-q.tay[0].a)*46,20]],s:.6},tp:{n:[[54,-150,34],[72,-92,26],[q.tay[1].x,-34-(1-q.tay[1].a)*46,20]],s:.6},dau:{...p.dau,x:w*7,y:p.dau.y+H*7,r:w*.045},mat:{...p.mat,nx:w*.12,ny:.75,mo:q.n.ngu>.1?.42:q.n.chanh?.5:p.mat.mo,vui:q.vui?1:p.mat.vui}}};
  for(let het=0;het<2.4;){const dt=yield;het=bay.go.im;for(const q of Q){const{con,n}=q,c=d.c(con);if((q.tre-=dt)>0)continue;
      if(!d.muonDs.has(con)){if(!bay.ranh(con)){q.tre=1;continue}d.muon(con,'ngoi',{});q.so=bay.go.dem;c.dien={k:'ngoi',bay:d,nhin:null,goc:0,sua:nhoi(q)};c.mon=[PHIM(q,q.long,q.vien)]}
      q.k=min(1,q.k+dt*5);for(const t of q.tay)t.a=max(0,t.a-dt*(n.toc>1.2?9:6.5));q.nay=max(0,q.nay-dt*6);
      if(bay.go.dem!=q.so){q.so=bay.go.dem;q.tong++;if(n.ngu>.1&&q.tong%3)continue;q.ben^=1;if(n.chanh)q.ben=1;const t=q.tay[q.ben];t.x=(q.ben?1:-1)*rnd(26,104);t.a=1;if(n.cho>2||n.toc>1.2)q.nay=1;if(n.toc>1.2&&chance(.35)){q.tay[1-q.ben].a=1}   // con phá đập cả hai tay, con chảnh chỉ dùng một tay
        if(q.tong%90==0){con.pet.heart();con.pet.heart()}}}}
  for(const q of Q)if(d.muonDs.has(q.con)){d.dang(q.con,'xoa',{a:0,goc:0});if(q.tong>25)d.tim(q.con,2)}yield*d.cho(.35,u=>{for(const q of Q){q.k=1-u;for(const t of q.tay)t.a=0}});for(const q of Q)if(d.muonDs.has(q.con))d.c(q.con).mon=null;yield*d.cho(1.1);
  for(const q of Q)if(d.muonDs.has(q.con))d.tha(q.con,q.n.ngu>.1?'sleep':q.tong>60?'stretch':'sit')
}

/* ======================== danh sách trò ======================== */
// f kịch bản, it cần ít nhất mấy con, het cả nhà cùng chơi, nang hay gặp cỡ nào
export const TRO=[
  {ma:'liem',t:'Liếm lông cho nhau',f:liem,it:2,nang:3},{ma:'chong',t:'Ngủ chồng đống',f:chong,it:2,het:1,nang:1.6},{ma:'gianh',t:'Giành chỗ',f:gianh,it:2,nang:2.4},{ma:'vat',t:'Vật nhau',f:vat,it:2,nang:2.4},{ma:'duoi',t:'Rượt nhau',f:duoi,it:2,nang:2}];
export const PHA=[{ma:'trom',t:'Cắp chuột',f:trom,it:1,nang:1.2},{ma:'chan',t:'Nằm chắn chỗ làm',f:chan,it:1,nang:1},{ma:'gat',t:'Gạt cốc xuống sàn',f:gat,it:1,nang:2}];

/* ======================== cả bầy ======================== */
/* o: meo() danh sách mèo; co() cỡ; surf(on, con); san(x, y) mặt sàn chỗ đó; bien(x, y) mép màn hình {x0, x1}; chuot {x, y}; nut() có đang bấm chuột; dat(x, y) đặt con trỏ, trả về chỗ thật;
   nghi() bao giây chưa ai đụng máy; lan(bat) bánh xe chuột lăn cách đây mấy giây, chỉ phải nghe lúc `bat`, có thể không khai; khuat(con) đang có phim toàn màn hình; cuaSo(x, y) cửa sổ ở chỗ đó, bỏ trống là cửa sổ trên cùng; cua(w) khung cửa sổ; ban() máy đang bận diễn chuyện khác; mau(con); M() hình vẽ; vat(o) bày một món đồ; truoc(con) đưa con này lên trước mấy con kia; choi(), pha() có được phép không; thua() nhân thêm vào quãng nghỉ giữa hai trò, có thể không khai */
export class Bay {
  constructor(o){this.o=o;this.L=[];this.gio=0;this.hen=rnd(20,45);this.henPha=rnd(150,300);this.gan=[];this.mvx=0;this.go={dem:0,im:9,L:[],cu:null}}
  get S(){return this.o.co()}
  get ban(){return this.L.length>0}
  /* con này đang rảnh, rủ được */
  ranh(con,ngu){const c=con.pet.cat;return!!c.on&&!c.hide&&!c.home&&(c.calm||['lick','itch','knead','stretch','purr'].includes(c.s)||ngu&&c.s=='sleep')&&c.joy<.1&&!this.o.khuat(con)}
  bat(ma,tay){const tro=[...TRO,...PHA].find(q=>q.ma==ma),o=this.o;if(!tro||o.ban())return false;const con=this.doi?.con??4;if(tay)this.dung();
    // người dùng tự chọn trong menu thì con đang ngủ hay ở trong cửa sổ cũng phải ra
    let D=o.meo().filter(q=>{const c=q.pet.cat;return this.ranh(q,ma=='chong')||tay&&c.s!='held'&&!o.khuat(q)&&!['air','climb','land','fall','roll','flip'].includes(c.s)});if(D.length<tro.it){if(!tay||o.meo().length<tro.it)return false;this.doi={ma,con};return true}   // có con đang nhảy dở: chờ nó đáp xuống, xem khung()
    if(tay)for(const q of D){const c=q.pet.cat;if(c.home||c.hide||c.s=='nest'){q.pet.popOut();if(tro.it==1)D=D.filter(p=>p!=q)}else if(c.s=='sleep'&&ma!='chong')c.set('sit',{dur:9})}
    const can=q=>{const n=q.pet.cat.tinh;return tro.it==1?.15+n.ren*n.doc*20+(ma=='gat'?n.chanh:0):.4+n.toc-n.ngu*2};
    if(ma=='gat'){D=D.filter(q=>['win','mat'].includes(q.pet.cat.on?.kind));if(!D.length){if(tay){const q=pick(o.meo()),w=o.noc(q);if(w&&q.pet.cat.on){q.pet.cat.after=null;q.pet.go(w,()=>{q.pet.cat.set('sit',{dur:3});this.bat('gat')});return true}}return false}}
    if(!D.length)return false;D.sort((a,b)=>random()*can(b)-random()*can(a));const d=new Buoi(this,ma);d.tay=tay;const L=tro.het?D:D.slice(0,tro.it);d.moi=L;d.gen=tro.f(d,...L);this._buoc(d,0,true);return true}
  _buoc(d,dt,dau){if(dau)this.L.push(d);d.t+=dt;let r;try{r=dau?d.gen.next():d.gen.next(dt)}catch(e){this.thoi(d);throw e}if(r.done||d.t>150)this.thoi(d)}
  /* dừng một trò: dọn đồ, trả mèo */
  thoi(d){const i=this.L.indexOf(d);if(i<0)return;this.L.splice(i,1);try{d.gen.return()}catch{}for(const v of d.vatDs)v.bo();d.vatDs.clear();for(const con of[...d.muonDs])d.tha(con)}
  dung(){this.doi=null;for(const d of[...this.L])this.thoi(d)}

  khung(dt){this.gio+=dt;const o=this.o;this._go(dt);
    if(this.doi){if((this.doi.con-=dt)<0||o.ban())this.doi=null;else this.bat(this.doi.ma,true)}
    for(const d of[...this.L]){let song=!o.ban();const M=o.meo();for(const con of d.muonDs){const c=con.pet.cat;if(!M.includes(con)||!d.giu(con)||o.khuat(con))song=false;else if((c.cham||0)!=d.cham.get(con)&&!['chong','chan'].includes(d.ma)){song=false;this.thoi(d);if(c.on)c.set('meow')}}   // bấm vào mèo: thôi chơi, quay ra kêu với chủ
      if(!song){this.thoi(d);continue}this._buoc(d,dt);for(const v of d.vatDs)v.cap(dt)}
    if(this.L.length||o.ban()||o.nghi()>150)return;
    if((this.hen-=dt)<0){this.hen=rnd(5,12);if(o.choi()){let L=TRO.filter(q=>!this.gan.includes(q.ma)&&q.it<=o.meo().length),t=random()*L.reduce((a,q)=>a+q.nang,0);for(const q of L)if((t-=q.nang)<0){if(this.bat(q.ma)){this.gan=[q.ma,...this.gan].slice(0,2);this.hen=rnd(45,110)*(o.thua?.()||1)}break}}}
    if((this.henPha-=dt)<0){this.henPha=rnd(8,20);if(o.pha()&&!o.nut()){const im=o.nghi(),q=pick(PHA);   // cắp chuột thì chờ lúc tay vừa rời chuột, không phải lúc đang gõ
        if(q.ma!='trom'&&q.ma!='chan'||im>1.5&&im<40&&this.go.im>8)if(this.bat(q.ma))this.henPha=rnd(240,540)*(o.thua?.()||1)}}}

  /* nghe nhịp gõ: máy vừa có động mà chuột không nhúc nhích, không bấm nút thì là phím. Gõ phím thì lúc nhanh lúc chậm, còn cuộn trang hay giữ một phím thì đều đặn không hở, bỏ qua.
     Chỉ biết có phím vừa gõ, không biết phím nào */
  _go(dt){const g=this.go,o=this.o,m=o.chuot,im=o.nghi(),luc=this.gio-im,nut=!!o.nut(),di=hypot(m.x-(g.mx??m.x),m.y-(g.my??m.y)),dong=g.cu!=null&&luc>g.cu+.02,L=g.L;g.im+=dt;this.mvx=mix(this.mvx,di/max(dt,.004),1-exp(-10*dt));
    // lăn chuột ngắt quãng trông y như gõ phím: máy nào nghe được bánh xe thì hỏi, nhưng chỉ lúc đang nghi là gõ
    if(o.lan){const nghe=L.length>1||g.nghe>this.gio||this.L.some(d=>d.ma=='go');if(o.lan(nghe)<.3){g.chuot=.3;g.nghe=this.gio+5}}
    if(di>.5||nut!=!!g.nut)g.chuot=max(g.chuot||0,.2);g.mx=m.x;g.my=m.y;g.nut=nut;g.chuot=(g.chuot||0)-dt;if(dong||g.cu==null)g.cu=luc;g.lien=im>.055?0:(g.lien||0)+dt;
    if(im>.8||g.lien>.7||g.chuot>0)L.length=0;while(L.length&&L[0]<this.gio-3)L.shift();if(!dong||g.chuot>0||g.lien>.7||dt>.06)return;L.push(this.gio);g.dem++;g.im=0;
    if(L.length>=9&&this.gio-L[0]>1.6&&!o.ban()&&!this.L.length){const D=o.meo().filter(q=>this.ranh(q));if(D.length){const d=new Buoi(this,'go');d.gen=go(d,...D);this._buoc(d,0,true)}}}
}
