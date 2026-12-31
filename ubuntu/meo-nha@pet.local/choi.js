// Bốn tính nết, mèo chơi với nhau, gõ phím cùng chủ, mèo phá. Bản Ubuntu và bản Windows dùng chung file này.
// Không biết gì về GNOME hay Windows, mọi thứ đi qua `nha.o` (xem đầu lớp Bay). Mỗi trò là một hàm `function*` kể từng bước, chạy từng khung hình bằng `yield`.
// Trò mượn mèo bằng trạng thái `dien` trong meo.js. Người dùng nhấc mèo, bấm vào mèo hay mở phim thì trò dừng ngay, đồ bày ra được dọn sạch.
import {tro as muc,boc,hop as hopTinh} from './danh-muc.js';
const {sin,cos,abs,min,max,PI,exp,sign,hypot,random,floor}=Math,TAU=2*PI;
const clamp=(x,a,b)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,em=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},rnd=(a,b)=>a+random()*(b-a),pick=a=>a[random()*a.length|0],chance=p=>random()<p;
const same=(a,b)=>!!a&&!!b&&a.kind==b.kind&&a.win==b.win&&a.id==b.id&&a.m==b.m;

/* ======================== bốn tính nết, mỗi con chọn một. Ý nghĩa từng số nằm ở THUONG trong meo.js ========================
   thêm cho mấy trò bên dưới: ngu ham ngủ tới đâu · nhat hay giật mình · chanh thích giữ mình, được liếm lâu thì gạt ra */
export const TINH={
  luoi:{ten:'Lười',ta:'Ngủ nhiều, đi chậm, ai rủ mới chơi.',toc:.74,ly:1.6,thuc:230,nhay:.5,doc:.006,ren:.22,lung:.2,so:6,xoa:1.15,goi:.6,cho:2,mi:.66,quan:.05,ngu:.22,nhat:0,chanh:0,hay:{walk:.4,lie:2.4,ngap:2.4,lick:.8,meow:.5,shake:.6,itch:.8}},
  nghich:{ten:'Nghịch ngợm',ta:'Chạy nhảy suốt, thích rình, lâu lâu lại phá.',toc:1.25,ly:.62,thuc:900,nhay:1.35,doc:.10,ren:1,lung:.05,so:4,xoa:.9,goi:1,cho:0,mi:1.06,quan:.1,ngu:0,nhat:0,chanh:0,hay:{walk:1.6,sit:.75,lie:.35,ngap:.3,lick:.55,knead:.5,shake:1.6,itch:1.3}},
  lon:{ten:'Trưởng thành',ta:'Điềm đạm, hay ngồi ngắm và rửa mặt.',toc:.92,ly:1.35,thuc:560,nhay:.8,doc:.008,ren:.3,lung:.3,so:8,xoa:1,goi:1,cho:3,mi:.88,quan:.1,ngu:.03,nhat:0,chanh:1,hay:{sit:1.4,lick:1.8,walk:.7,knead:.6,meow:.4,shake:.6}},
  quan:{ten:'Quấn người',ta:'Hay lại gần con trỏ, hay kêu, hay nhồi bột.',toc:1.05,ly:.9,thuc:600,nhay:.85,doc:.03,ren:.45,lung:0,so:5,xoa:1.5,goi:1,cho:1,mi:1.08,quan:.5,ngu:.03,nhat:1,chanh:0,hay:{knead:2.4,meow:2.2,walk:1.2,lick:.8}}};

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
  /* cỡ của trò: trung bình cỡ mấy con đang diễn, mỗi con một cỡ khác nhau vẫn khớp */
  get S(){const L=this.moi;return L?.length?L.reduce((a,q)=>a+(this.c(q).co||this.bay.S),0)/L.length:this.bay.S}get o(){return this.bay.o}
  c(con){return con.pet.cat}
  tinh(con){return this.c(con).tinh||TINH.lon}
  /* ---- mượn mèo, bảo nó làm dáng, trả mèo ---- */
  muon(con,k='ngoi',o){const c=this.c(con);c.cut=null;c.q=c.after=null;c.joy=0;c.set('dien',{dien:{k,bay:this,...o}});this.muonDs.add(con);this.cham.set(con,c.cham||0);return c}
  dang(con,k,o){const c=this.c(con);if(k=='xoai')this.am('choang',.7);if(c.dien?.k!=k)c.t=0;c.dien={k,bay:this,...o};return c}
  giu(con){const c=this.c(con);return c.s=='dien'&&c.dien.bay==this}
  tha(con,s,o){const c=this.c(con);this.muonDs.delete(con);c.mon=c.catY=null;if(!this.giu(con))return;if(!c.on)c.set('air',{vx:0,vy:0,...(s=='air'?o:{})});else if(s=='air'){c.on=null;c.set('air',o)}else c.set(s||'sit',o||{dur:rnd(1.5,3)})}
  vat(o){const v=this.o.vat({x:0,y:0,s:this.S,g:0,hz:0,t:0,...o});this.vatDs.add(v);return v}
  bo(...L){for(const v of L)if(this.vatDs.delete(v))v.bo()}
  noi(con,s,giay=1.1,lech=0){con.pet.say(s,giay,lech)}
  truoc(con){this.o.truoc(con)}   // cho con này đứng trước mấy con kia
  am(t,v){this.o.am?.(t,v)}   // tiếng động, xem tiếng nào có trong tao-tieng.py; máy không khai thì im
  mon(t){return this.o.mon?.(t)||null}   // đồ đang bày: cay, noi, neu, doi, bat, thung
  than(con,them){return them?this.o.themThan?.(con,them):this.o.than?.(con)??0}   // thân với chủ tới đâu, 0..1; có `them` thì cộng thêm
  /* cho nhiều kịch bản nhỏ chạy cùng lúc, chờ tất cả xong */
  *dua(...G){let R=G.map(g=>g.next());while(R.some(r=>!r.done)){const dt=yield;R=G.map((g,i)=>R[i].done?R[i]:g.next(dt))}}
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
    for(let t=0;t<giay;){const dt=yield;t+=dt;const u=min(1,t/giay);c.X=mix(x0,X(),u);c.Y=mix(y0,Y(),u)-4*u*(1-u)*cao*this.S;c.dien.a=u*2-1;c.dien.xoay=xoay*em(u)*TAU*c.dir;f?.(u,dt)}c.dien.xoay=0;if(on){c.on={...on,px:null};this.am('bich',min(1,.2+cao/160))}}
  /* gọi mọi con về cùng một chỗ đứng với `chu`; chỗ đó chật thì cả nhà xuống sàn. Con nào tới thì ngồi chờ. Trả về false nếu hẹn không thành */
  *hen(chu,L,rong=300,san=false){const S=this.S,h=this.c(chu),f=this.nen(chu),q=san||!f||f.x1-f.x0<rong*S||!['win','mat','floor','in'].includes(h.on.kind)?this.san(chu).on:{...h.on},goi=new Map,cho=new Set(L);
    for(let t=0;cho.size;t+=yield){if(t>16)return false;for(const con of cho){const c=this.c(con);if(!this.o.meo().includes(con)||c.s=='held'||c.hide)return false;
        if(same(c.on,q)&&!['air','land','aim','climb','fall'].includes(c.s)){this.muon(con);cho.delete(con);continue}
        if(c.on&&(goi.get(con)??-9)<t-5&&!['air','land','aim','climb','fall','scare'].includes(c.s)){goi.set(con,t);c.q=c.after=null;con.pet.go(q)}}}
    return true}
}

/* ======================== mèo chơi với nhau ======================== */
const nghieng=(p,x,y,r,o)=>({...p,than:p.than.map((n,i)=>[n[0]+x*[.7,.42,.12,0][i],n[1]+y*[.4,.2,0,0][i],n[2]]),dau:{...p.dau,x:p.dau.x+x,y:p.dau.y+y,r:p.dau.r+r},mat:{...p.mat,...o}});
const LIEM=(p,T)=>{const w=sin(T*9);return{...p,tp:{n:[[34,-130,36],[34,-108,30],[34,-86,22]],s:0},tay:{n:[[58,-104,35],[74,-150,28],[30,-190+w*3,23]],s:1},dau:{...p.dau,x:p.dau.x+7,y:p.dau.y+16+w*5,r:.13+w*.03},mat:{...p.mat,mo:0,vui:1,ny:.25,nx:.12,luoi:max(0,w)}}};
/* con a tới liếm lông cho con b, b phản ứng theo tính của nó */
function*liem(d,a,b){
  if(!(yield*d.hen(b,[a,b])))return;const A=d.c(a),B=d.c(b),S=d.S,f=d.nen(b);let h=A.X<B.X?-1:1;if(h<0?B.X-110*S<f.x0:B.X+110*S>f.x1)h=-h;
  d.dang(b,'ngoi',{nhin:[B.X+h*200*S,B.Y-60*S]});yield*d.toi(a,B.X+h*80*S,58*d.tinh(a).toc);A.dir=-h;B.dir=h;d.dang(a,'ngoi',{nhin:[B.X,B.Y-70*S]});yield*d.cho(.6);d.noi(a,'MEO…');yield*d.cho(.7);
  d.truoc(a);let w=0;const T0=d.bay;A.mon=[LUOI(()=>max(0,sin(T0.gio*8.5)))];d.dang(a,'ngoi',{nhin:null,sua:(p,T)=>{w=sin(T0.gio*8.5);return nghieng(p,58,8-w*13,.10-w*.09,{mo:0,vui:1,nx:.5,ny:.1})}});
  const n=d.tinh(b),chan=n.chanh?rnd(2.2,3.4):rnd(4,6.5);let ho=1.2;d.dang(b,'xoa',{a:.4});yield*d.cho(chan,(u,dt,t)=>{B.dien.a=.35+sin(t*2.1)*.35;if(n.toc>.9||t<2.5)B.dien.a+=0;if((ho-=dt)<0){ho=rnd(.9,1.5);b.pet.heart()}});
  A.mon=null;
  if(n.chanh){d.dang(b,'ngoi',{nhin:[A.X,A.Y-70*S],sua:(p,T,t)=>t<.35?{...p,tp:{n:[[62,-196,34],[128,-230-sin(t*9)*40,24],[178,-236,20]],s:1}}:p});B.t=0;d.noi(b,'MÉO!',.8);d.dang(a,'rinh',{a:.5,w:0,nhin:null});d.sao(a,3);yield*d.cho(.7);A.dir=-h;d.tha(b,'sit',{dur:6,sau:1});d.dang(a,'ngoi',{});yield*d.cho(1.2)}   // con điềm đạm: đủ rồi đấy, gạt nhẹ một cái rồi quay lưng
  else if(n.ngu>.1){d.tha(b,'sleep',{dur:rnd(30,60)});d.dang(a,'ngoi',{nhin:[B.X,B.Y-40*S]});yield*d.cho(1.4)}   // con lười: đang được liếm thì ngủ luôn
  else{d.dang(a,'ngoi',{});d.dang(b,'ngoi',{nhin:null,sua:(p,T)=>nghieng(p,42,4+sin(T*3)*5,.12+sin(T*3)*.05,{mo:0,vui:1})});d.tim(b,2);d.tim(a,2);yield*d.cho(1.8)}
}

/* cả nhà ngủ chồng đống: con lười nằm dưới, mấy con kia leo lên */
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
  const on={...B.on};f=d.nen(b);let x=clamp(B.X,f.x0+110*S,f.x1-110*S),k=.2,huong=chance(.5)?1:-1,lau=rnd(3.2,4.6),mau=[d.o.mau(a),d.o.mau(b)];A.dien.an=B.dien.an=true;d.am('danh');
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
/* đứng ở `on` thì gạt cốc được không: đủ rộng, đủ cao, có một mép cho cốc rơi */
const gatDuoc=(o,q,on=q.pet.cat.on)=>{const c=q.pet.cat,S=c.co||o.co(),f=['win','mat'].includes(on?.kind)&&o.surf(on,q),s=f&&o.surf(o.san(c.X,c.Y),q);if(!f||!s||f.x1-f.x0<230*S||s.y-f.y<130*S)return false;const b=o.bien(clamp(c.X,f.x0,f.x1),f.y);return f.x1+30*S<b.x1||f.x0-30*S>b.x0};
const timNoc=(o,q)=>{for(let i=0;i<6;i++){const w=o.noc(q);if(!w)return null;if(gatDuoc(o,q,w))return w}return null};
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

/* ======================== mèo nghịch cây Tết: chỉ có khi `o.cay()` trả về cái cây (lớp Dua trong cay.js) ======================== */
/* bao lì xì treo bằng sợi chỉ dài `day`, gốc là chỗ buộc */
export const lixi=(cr,day=12)=>{if(day){gap(cr,[[0,0],[0,day]],false);net(cr,TRANG,3.4);gap(cr,[[0,0],[0,day]],false);net(cr,'#b88a2a',1.3)}const B=()=>gap(cr,[[-9,day],[9,day],[9,day+27],[-9,day+27]]);B();net(cr,TRANG,4);B();to(cr,'#e02b3c');gap(cr,[[-9,day],[9,day],[0,day+9]]);to(cr,'#b91c2e');bau(cr,0,day+15,4.6);to(cr,'#ffc83d');gap(cr,[[-2,day+15],[2,day+15]],false);net(cr,'#b91c2e',1.2);gap(cr,[[0,day+13],[0,day+17]],false);net(cr,'#b91c2e',1.2)};
const SUA=(vui,them)=>p=>({...p,mat:{...p.mat,mo:0,vui},...them?.(p)});
const VO=(cao=1)=>(p,T,t)=>{const k=sin(clamp(t/.42,0,1)*PI);return{...p,tp:{n:[[62,-196,34],[118+k*22,-232-k*34*cao,24],[150+k*44,-236-k*66*cao,20]],s:1}}};   // giơ tay vỗ lên cao
// cánh hoa dính trên đầu
const DINH=(k,L)=>({om:()=>{},ve:(cr,p)=>dauMeo(cr,p,cr=>{for(const[x,y,g,i]of L){cr.save();cr.translate(x,y);cr.rotate(g);cr.scale(3.4,3.4);k.veCanh(cr,i);cr.restore()}})});
/* mèo a đi tới đứng cạnh cây, quay mặt vào cây; trả về cây và bên nó đứng (-1 trái, 1 phải) */
function*toiCay(d,a,xa=84){const k=d.o.cay?.();if(!k||!(yield*d.hen(a,[a],300,true)))return null;const f=d.nen(a),c=d.c(a),S=d.S;if(!f||k.x<f.x0||k.x>f.x1||abs(k.y-f.y)>30)return null;
  let h=c.X<k.x?-1:1;const r=xa*k.s;if(h<0?k.x-r<f.x0+40*S:k.x+r>f.x1-40*S)h=-h;yield*d.toi(a,k.x+h*r,70*d.tinh(a).toc);if(d.o.cay()!=k)return null;c.dir=-h;d.truoc(a);return{k,h,on:{...c.on}}}
/* vỗ cành cho hoa rụng, một cánh đậu lên mũi, hắt hơi */
function*vocanh(d,a){
  const g=yield*toiCay(d,a);if(!g)return;const{k,h}=g,c=d.c(a),S=d.S,len=[k.x+h*40*k.s,k.y-190*k.s];d.dang(a,'ngoi',{nhin:len});yield*d.cho(1);d.noi(a,'MEO?');yield*d.cho(.7);
  for(let i=0;i<3;i++){d.dang(a,'ngoi',{nhin:len,sua:VO(.7+i*.2)});c.t=0;yield*d.cho(.2);d.am('la',.5);k.rung(.5+i*.35,-h,2+i);yield*d.cho(.5)}
  d.dang(a,'rinh',{a:1});yield*d.cho(.8);const x0=c.X;yield*d.nhay(a,k.x+h*52*k.s,g.on&&d.nen(a)?.y||k.y,{cao:74,giay:.55,on:g.on,f:u=>{if(u>.45&&!c.dien.cham){c.dien.cham=1;d.am('la');k.rung(1.9,-h,9);d.sao(a,2)}}});
  d.dang(a,'ngoi',{nhin:len,goc:.5});yield*d.cho(1.4);d.dang(a,'xoa',{a:0,goc:.3});d.tim(a,2);yield*d.cho(1.3);
  c.mon=[DINH(k,[[4,16,.5,1]])];d.dang(a,'ngoi',{nhin:null,goc:.2,sua:p=>({...p,mat:{...p.mat,ny:.55,mo:1.1}})});yield*d.cho(1.1);   // ngó cánh hoa trên mũi
  d.dang(a,'ngap',{a:0,goc:.2});yield*d.cho(.55,u=>{c.dien.a=u*.4});c.mon=null;d.noi(a,'MÉO!',.8);k.rung1(-h*40,-90);const xl=c.X;d.dang(a,'rinh',{a:.4,w:0,sua:SUA(1)});yield*d.cho(.35,u=>{c.X=xl+h*em(u)*15*S});d.dang(a,'ngoi',{nhin:null,goc:.3});yield*d.cho(1)
}
/* trèo lên ngọn ngồi, cây oằn qua oằn lại rồi hất mèo xuống */
function*leocay(d,a){
  const g=yield*toiCay(d,a,104);if(!g)return;const{k,h}=g,c=d.c(a),S=d.S;d.dang(a,'rinh',{a:1,nhin:null});yield*d.cho(1.2);const ngon=()=>k.diem(0,-198);
  try{yield*d.nhay(a,()=>ngon()[0],()=>ngon()[1],{cao:44,giay:.62});k.rung(1.5,-h,6);d.am('la');d.dang(a,'ngoi',{nhin:null,goc:.35,sua:(p,T)=>({...p,mat:{...p.mat,mo:1.1,ny:.5}})});
    const dau=rnd(0,6);let keu=1.2,rot=.9,gx=c.X;yield*d.cho(rnd(3.4,4.6),(u,dt,t)=>{k.de=sin(t*3.1+dau)*(.05+.20*u*u);[c.X,c.Y]=ngon();c.dien.xoay=k.g*1.1;if((keu-=dt)<0){keu=1.5;d.noi(a,pick(['MEO?','MÉO!','MEO…']),.8)}if((rot-=dt)<0){rot=.5;k.rung1()}});
  }finally{k.de=0}
  const f=d.o.surf(g.on,a);if(!f)return;d.noi(a,'MÉOOO!');const ra=clamp(k.x+h*120*S,f.x0+50*S,f.x1-50*S);k.rung(2.2,-h,8);yield*d.nhay(a,ra,f.y,{cao:26,giay:.62,k:'nem',xoay:-1,on:g.on});d.bui(a,8);d.dang(a,'xoai');c.mon=[DINH(k,[[-52,-78,.4,0],[8,-104,-.3,1],[60,-70,.8,2]])];d.sao(a,5);yield*d.cho(2.2);
  c.mon=null;for(let i=0;i<3;i++)k.rung1((c.X-k.x)/k.s+rnd(-20,20),-100);d.tha(a,'shake');yield*d.cho(.9)
}
/* cây quất: khều một quả, ăn thử, chua nhăn mặt */
function*anquat(d,a){
  const g=yield*toiCay(d,a);if(!g)return;const{k,h}=g,c=d.c(a),S=d.S,fy=d.nen(a).y;d.dang(a,'ngoi',{nhin:[k.x+h*46*k.s,k.y-120*k.s]});yield*d.cho(.9);d.dang(a,'ngoi',{nhin:null,sua:VO(.5)});c.t=0;yield*d.cho(.22);k.rung(.9,-h,3);
  const q=d.vat({x:k.x+h*48*k.s,y:k.y-108*k.s,o:[-11,-11,11,11],ve:cr=>k.veQua(cr,8)});let vy=-60*S,x1=c.X-h*46*S,x0=q.x,nay=0;for(let t=0;t<3&&nay<3;){const dt=yield;t+=dt;vy+=1300*S*dt;q.y+=vy*dt;q.x+=(x1-q.x)*min(1,dt*3);q.g+=-h*5*dt;q.ban=true;c.dien={k:'ngoi',bay:d,nhin:[q.x,q.y]};if(q.y>fy-8*S){q.y=fy-8*S;vy=-vy*.45;nay++}}
  yield*d.toi(a,q.x+h*34*S,50);c.dir=-h;d.dang(a,'rinh',{a:.5,w:0,nhin:null,sua:p=>nghieng(p,14,30,.12,{ny:.9})});d.noi(a,'MEO?',.7);yield*d.cho(1);d.bo(q);
  const nhai=k0=>(p,T,t)=>({...p,mat:{...p.mat,mo:.4,mieng:.12+.22*abs(sin(t*9))},dau:{...p.dau,y:p.dau.y+abs(sin(t*9))*5}});d.dang(a,'ngoi',{nhin:null,goc:.3,sua:nhai()});d.am('nhai');c.t=0;yield*d.cho(1.4);
  d.dang(a,'ngoi',{nhin:null,goc:.15,sua:p=>({...p,mat:{...p.mat,mo:1.25,mieng:.1}})});yield*d.cho(.55);   // khựng lại
  d.noi(a,'MÉOOO!',1.3);d.dang(a,'xoa',{goc:.15,a:0,sua:(p,T)=>({...p,dau:{...p.dau,x:sin(T*52)*5,sy:.92,sx:1.06,r:sin(T*31)*.06},tai:{l:-.6,r:.6},mat:{...p.mat,mo:0,vui:1,mieng:.5}})});yield*d.cho(1.5);
  d.dang(a,'ngoi',{nhin:null,goc:.3,sua:LIEM});yield*d.cho(1.5);d.dang(a,'ngoi',{nhin:[k.x,k.y-120*k.s]});d.noi(a,'MEO…');yield*d.cho(1.2)
}
/* rút trộm một bao lì xì trên cây rồi tha ra chỗ khác ngồi cười */
function*rutlixi(d,a){
  const g=yield*toiCay(d,a);if(!g)return;const{k,h}=g,c=d.c(a),S=d.S,L=k.treo.map((q,i)=>[abs(k.cho[i][0]-h*56),q]).sort((a,b)=>a[0]-b[0]),bao=L[0][1],P=()=>k.diem(...k.cho[k.treo.indexOf(bao)]);if(bao.an)return;
  d.dang(a,'ngoi',{nhin:P()});yield*d.cho(.9);d.dang(a,'ngoi',{nhin:null,goc:.2});yield*d.cho(.8);d.dang(a,'rinh',{a:1});yield*d.cho(.9);   // ngó trước ngó sau
  try{const x0=c.X;yield*d.nhay(a,P()[0]+h*16*S,d.nen(a).y,{cao:max(30,(k.y-P()[1])/S-86),giay:.5,on:g.on,f:u=>{if(u>.5&&!bao.an){bao.an=true;bao.v=0;d.am('giay');k.rung(1.2,-h,5);c.mon=[NGAM]}}});
    d.dang(a,'rinh',{a:.2,w:0});yield*d.cho(.3);const f=d.nen(a);if(!f)return;const ben=h<0?c.X-f.x0>260*S?-1:1:f.x1-c.X>260*S?1:-1;yield*d.toi(a,c.X+ben*230*S,190,{sua:p=>({...p,mat:{...p.mat,vui:1}})});d.bui(a,3);c.dir=-ben;
    d.dang(a,'ngoi',{nhin:null,goc:.2,sua:SUA(1)});d.tim(a,3);d.sao(a,3);yield*d.cho(2.2)
  }finally{bao.an=false;bao.g=.9}
}
const NGAM={om:(p,om)=>om(p.dau.x+40,p.dau.y+140,70),ve:(cr,p)=>dauMeo(cr,p,(cr,x,y)=>{cr.save();cr.translate(x+4,y+44);cr.rotate(1.25);cr.scale(3.3,3.3);cr.translate(0,-10);lixi(cr,0);cr.restore()})};
/* ngủ trưa dưới gốc cây, hoa rụng lên người */
function*ngugoc(d,a){
  const g=yield*toiCay(d,a,66);if(!g)return;const{k,h}=g,c=d.c(a);c.dir=h;d.dang(a,'ngap',{a:0});yield*d.cho(1.3,u=>{c.dien.a=u});d.dang(a,'bep',{goc:.7,nhin:null});yield*d.cho(.8);d.dang(a,'ngu',{goc:.86,nhin:null});yield*d.cho(.5);
  const dau=d.cham.get(a),L=[],lau=rnd(24,40);let z=1,roi=2;for(let t=0;t<lau&&(c.cham||0)==dau;){const dt=yield;t+=dt;if((z-=dt)<0){z=rnd(1.8,2.8);a.pet.fx().push({t:'z',x:c.X+c.dir*24*d.S,y:c.Y-52*d.S,vx:9,vy:-20,life:0,max:2,s:rnd(10,14)*max(.8,d.S)})}
    if((roi-=dt)<0){roi=rnd(3,6);k.rung(.12,1,1);if(L.length<3&&t>5){L.push([[-46,-84,.4,0],[14,-104,-.4,1],[58,-74,.9,2]][L.length]);c.mon=[DINH(k,L)]}}}
  c.mon=null;d.tha(a,'wake')
}
const coCay=(D,o)=>!!o.cay?.();
export const VOICAY=[{ma:'vocanh',t:'Vỗ cành hoa',f:vocanh,it:1,nang:2.2,duoc:coCay},{ma:'leocay',t:'Trèo lên ngọn cây',f:leocay,it:1,nang:1.8,duoc:coCay},{ma:'anquat',t:'Ăn vụng quất',f:anquat,it:1,nang:2.4,duoc:(D,o)=>o.cay?.()?.loai=='quat'},{ma:'rutlixi',t:'Rút trộm lì xì',f:rutlixi,it:1,nang:2,duoc:coCay},{ma:'ngugoc',t:'Ngủ dưới gốc cây',f:ngugoc,it:1,nang:1.4,duoc:coCay}];

/* ======================== mặc đồ nào làm nghề đó ======================== */
const mac=(d,L,...k)=>L.find(q=>k.includes(d.c(q).do));
const MAUTAY=(d,con)=>{const A=d.o.M().MAU?.[d.o.mau(con)]||{};return[A.than||'#1b1d22',A.net||TRANG]};
const banTay=(cr,x,y,[long,vien])=>{bau(cr,x,y,25,20);net(cr,vien,6);bau(cr,x,y,25,20);to(cr,long);for(const e of[-8,8]){gap(cr,[[x+e,y+17],[x+e,y+8]],false);net(cr,vien,3)}};
const omTay=(xt,yt,xp,yp)=>p=>({...p,duoi:p.duoi.map(()=>[0,-70,9]),tt:{n:[[-54,-150,34],[-76,-112,26],[xt,yt,20]],s:.6},tp:{n:[[54,-150,34],[76,-112,26],[xp,yp,20]],s:.6}});
const banThap=(cr,vai,vienVai)=>{const B=()=>gap(cr,[[-146,-52],[146,-52],[152,4],[-152,4]]);B();net(cr,TRANG,12);B();to(cr,vai);gap(cr,[[-151,-6],[151,-6],[152,4],[-152,4]]);to(cr,vienVai);hop(cr,-154,-62,308,16,7);net(cr,TRANG,10);hop(cr,-154,-62,308,16,7);to(cr,'#8a5a3a');hop(cr,-154,-62,308,7,3);to(cr,'#a8744d')};
const OMBAN=(p,om)=>{om(-150,-30-p.dy,30);om(150,-30-p.dy,30)};
// hình trên lá quẻ, không có chữ
const traiTim=(cr,x,y,s)=>gap(cr,[[x,y+s*.9],[x-s*1.7,y-s*.3,x-s*.7,y-s*1.35,x,y-s*.45],[x+s*.7,y-s*1.35,x+s*1.7,y-s*.3,x,y+s*.9]]);
const thoiVang=(cr,x,y,s)=>{const B=()=>gap(cr,[[x-s*1.5,y-s*.55],[x-s*1.1,y+s*.1,x-s*.9,y+s*.75,x-s*.6,y+s*.75],[x+s*.6,y+s*.75],[x+s*.9,y+s*.75,x+s*1.1,y+s*.1,x+s*1.5,y-s*.55],[x+s*.7,y-s*.1,x-s*.7,y-s*.1,x-s*1.5,y-s*.55]]);B();net(cr,TRANG,s*.36);bau(cr,x,y-s*.25,s*.62,s*.55);to(cr,'#ffdd6b');B();to(cr,'#ffb91f');bau(cr,x-s*.35,y+s*.3,s*.12,s*.26,.5);to(cr,'#fff0b8')};
const QUE={
  troi:cr=>{for(let i=0;i<8;i++){const a=i*PI/4;gap(cr,[[cos(a)*13,sin(a)*13],[cos(a)*18,sin(a)*18]],false);net(cr,'#f59a1c',3)}bau(cr,0,0,10);to(cr,'#ffc42e')},
  tim:cr=>{traiTim(cr,0,1,13);to(cr,'#e8394f');bau(cr,-6,-5,2.6,3.6,.6);to(cr,'#ffb3bd')},
  mua:cr=>{for(const[x,y]of[[-9,12],[0,15],[9,12]]){gap(cr,[[x+1.5,y-5],[x-1.5,y+3]],false);net(cr,'#3f9be0',2.6)}for(const[x,y,r]of[[-9,-2,7],[0,-7,9.5],[9,-2,7.5],[0,0,7]]){bau(cr,x,y,r);to(cr,'#8794a5')}},
  vang:cr=>thoiVang(cr,0,1,12),
  ca:cr=>{gap(cr,[[-11,0],[-19,-8],[-17,0],[-19,8]]);to(cr,'#f08a2e');bau(cr,2,0,14,8.4);to(cr,'#ff9f45');bau(cr,9,-2,1.8);to(cr,TOI);gap(cr,[[3,-6],[0,0,3,6]].slice(0,1).concat([[0,-2,0,2,3,6]]),false);net(cr,'#d9701c',1.6)}};
const laQue=(cr,k)=>{hop(cr,-23,-30,46,60,6);net(cr,TRANG,5);hop(cr,-23,-30,46,60,6);to(cr,'#fff6e0');hop(cr,-19,-26,38,52,4);net(cr,'#d4342f',2);QUE[k](cr)};
export const nen=(cr,x,y,t)=>{const B=()=>hop(cr,x-8,y-44,16,44,4),L=()=>gap(cr,[[x,y-78],[x+10,y-62,x+7,y-48,x,y-48],[x-7,y-48,x-10,y-62,x+sin(t)*3,y-78]]);bau(cr,x,y-60,26);to(cr,'#ffc46b',.28);B();net(cr,TRANG,8);B();to(cr,'#e8394f');L();to(cr,'#ffb02e');bau(cr,x,y-55,3,5);to(cr,'#fff3b0')};
export const dongXu=(cr,x,y,r)=>{bau(cr,x,y,r,r*.62);net(cr,TRANG,5);bau(cr,x,y,r,r*.62);to(cr,'#d99a2b');bau(cr,x,y-1,r*.78,r*.46);net(cr,'#f5cf73',1.8);gap(cr,[[x-r*.24,y-r*.16],[x+r*.24,y-r*.16],[x+r*.24,y+r*.16],[x-r*.24,y+r*.16]]);to(cr,'#7a5212')};
const ONGQUE=(q,tay)=>({om:(p,om)=>{OMBAN(p,om);om(0,-230-p.dy,40)},ve:(cr,p)=>{banThap(cr,'#c62433','#ffc83d');nen(cr,-116,-62,q.nen=(q.nen||0)+.35);for(const[X,Y]of[[92,-68],[118,-66],[105,-76]])dongXu(cr,X,Y,13);const x=q.x,y=-74+q.y;cr.save();cr.translate(x,y);cr.rotate(q.g);
  for(let i=0;i<7;i++){if(i==3&&q.bay)continue;const X=-21+i*7,H=104+(i*37%23)+q.nay*(12+14*sin(q.t*41+i*2.2))+(i==3?q.len*40:0),V=()=>hop(cr,X-3,-H,6,H-10,3);V();net(cr,TRANG,5);V();to(cr,i==3?'#e8394f':'#e9c37a');hop(cr,X-3,-H,6,12,3);to(cr,'#d4342f')}
  const B=()=>hop(cr,-31,-74,62,78,9);B();net(cr,TRANG,10);B();to(cr,'#b5713a');hop(cr,-31,-74,62,13,6);to(cr,'#d4342f');hop(cr,-31,-14,62,13,6);to(cr,'#d4342f');for(const e of[-14,2,18]){gap(cr,[[e,-58],[e,-18]],false);net(cr,'#96582a',2.4)}cr.restore();banTay(cr,x-40,y-34,tay);banTay(cr,x+40,y-34,tay)}});
/* thầy bói xóc ống que, một que nhảy ra, lật lá quẻ; các con khác ngồi nghe */
function*boi(d,...L){
  const a=mac(d,L,'thayboi'),K=L.filter(q=>q!=a).slice(0,2);if(!a||!(yield*d.hen(a,[a,...K],420)))return;const c=d.c(a),S=d.S,f=d.nen(a),x=clamp(c.X,f.x0+(K.length?160:60)*S,f.x1-(K.length>1?160:60)*S);yield*d.toi(a,x,70);
  const cho=K.map((q,i)=>{const h=K.length>1?(d.c(K[0]).X<d.c(K[1]).X?i?1:-1:i?-1:1):-1;return[q,h]}),di=cho.map(([q,h])=>d.toi(q,x+h*112*S,80*d.tinh(q).toc));let R=di.map(g=>g.next());while(R.some(r=>!r.done)){const dt=yield;R=di.map((g,i)=>R[i].done?R[i]:g.next(dt))}
  for(const[q,h]of cho){d.c(q).dir=-h;d.dang(q,'ngoi',{nhin:[c.X,c.Y-60*S]})}
  const q={x:0,y:0,g:0,nay:0,len:0,t:0},om=p=>omTay(q.x-40,-108+q.y,q.x+40,-108+q.y)(p),ngoi=(m={})=>d.dang(a,'ngoi',{nhin:null,goc:0,sua:p=>{const r=om(p);return{...r,mat:{...r.mat,...m}}}});ngoi();c.mon=[ONGQUE(q,MAUTAY(d,a))];d.truoc(a);d.noi(a,'MEO…');yield*d.cho(1.2);
  let keu=0;ngoi({mo:0,vui:-1});yield*d.cho(2.6,(u,dt)=>{if((keu-=dt)<0){keu=.5;d.am('xoc')}q.t+=dt;q.nay=min(1,u*3);q.x=sin(q.t*27)*9*q.nay;q.y=-14*q.nay+cos(q.t*31)*7*q.nay;q.g=sin(q.t*24)*.13*q.nay;q.len=max(0,u-.6)*2});q.x=q.y=q.g=q.nay=0;
  // que nhảy ra
  const que=d.vat({x:c.X,y:c.Y-60*S,o:[-24,-24,24,24],ve:cr=>{hop(cr,-2,-18,4,36,2);net(cr,TRANG,3.4);hop(cr,-2,-18,4,36,2);to(cr,'#e8394f')}});q.bay=1;ngoi({mo:1.2,ny:-.7});yield*d.cho(.55,u=>{que.y=c.Y-(60+70*sin(u*PI*.62))*S;que.g=u*TAU*1.5;que.ban=true});d.bo(que);
  const ten=pick(Object.keys(QUE)),la=d.vat({x:c.X,y:c.Y-150*S,s:.01,o:[-30,-36,30,36],ve:cr=>{const w=cos(la.lat||0);cr.scale(max(.03,abs(w)),1);if(w<0){hop(cr,-23,-30,46,60,6);net(cr,TRANG,5);hop(cr,-23,-30,46,60,6);to(cr,'#d4342f');traiTim(cr,0,0,9);to(cr,'#ffc83d')}else laQue(cr,ten)}});la.lat=PI;
  d.am('ting');yield*d.cho(.35,u=>{la.s=S*em(u);la.ban=true});yield*d.cho(.7,u=>{la.lat=PI*(1-em(u));la.ban=true});d.sao(a,4);const xau=ten=='mua';ngoi(xau?{mo:.5}:{mo:0,vui:1});if(!K.length)ngoi({mo:.9});   // ngồi một mình thì phán cho người đang nhìn màn hình
  yield*d.cho(.5);
  for(const[b,h]of cho){const B=d.c(b);if(ten=='tim'){d.dang(b,'xoa',{a:0,goc:.4});d.tim(b,4)}else if(xau){d.dang(b,'ngoi',{nhin:null,goc:.4,sua:(p,T)=>({...p,tai:{l:-.6,r:.6},dau:{...p.dau,y:p.dau.y+16,x:sin(T*30)*2},mat:{...p.mat,mo:1.15,ny:.4}})});d.noi(b,'MÉO!',1)}else if(ten=='ca'){d.dang(b,'rinh',{a:1});d.noi(b,'MEO MEO!',1)}else{d.dang(b,'ngoi',{nhin:null,goc:.5,sua:SUA(1)});d.sao(b,4);d.noi(b,'MEO!',1)}}
  yield*d.cho(3,(u,dt,t)=>{la.y=c.Y-(150+3*sin(t*3))*S;for(const[b]of cho)if(ten=='tim'&&d.c(b).dien.k=='xoa')d.c(b).dien.a=sin(t*3)*.5});yield*d.cho(.3,u=>{la.s=S*(1-em(u));la.ban=true});d.bo(la);c.mon=null;
  d.dang(a,'ngoi',{nhin:null});for(const[b]of cho)if(xau)d.tha(b,'shake');d.tim(a,1);yield*d.cho(.9)
}

/* tấm vải của con lân, phủ lên mấy con đi sau. L: chỗ từng con so với đầu lân */
const vaiLan=(cr,q)=>{const n=q.L.length,h=q.h,W=q.L[n-1].x+16,tren=[],duoi=[],N=9+n*8;for(let i=0;i<=N;i++){const x=mix(-8,W,i/N),u=i/N;let y=-70-4*sin(u*9-q.t*8);for(const c of q.L)y=min(y,-(70+42*exp(-Math.pow((x-c.x+50)/29,2)))+c.y);tren.push([-h*x,y*q.k]);duoi.push([-h*x,(-19-4*sin(u*13-q.t*9)+(q.L.reduce((a,c)=>a+c.y*exp(-Math.pow((x-c.x)/40,2)),0))*.6)*q.k])}
  const V=()=>gap(cr,[...tren,...[...duoi].reverse()]);V();net(cr,TRANG,5);V();to(cr,'#e8372c');cr.save();V();cr.clip();
  for(let i=0;i<=N;i++)for(let j=0;j<4;j++){const[x,y]=tren[i],Y=mix(y+13,duoi[i][1]-9,(j+(i%2)*.5)/3.6);cr.newPath();cr.arc(x,Y,5.4,0,PI);net(cr,'#ffb52e',1.7)}
  cr.restore();gap(cr,[duoi[0],...tren,duoi[N]],false);net(cr,'#ffc83d',5);gap(cr,duoi,false);net(cr,'#ffc83d',5.5);for(let i=0;i<=N*2;i++){const u=i/2,a=duoi[floor(u)],b=duoi[min(N,floor(u)+1)],x=mix(a[0],b[0],u%1),y=mix(a[1],b[1],u%1);gap(cr,[[x,y+2],[x-h*1.5*sin(q.t*9+i),y+9]],false);net(cr,TRANG,2.6)}};
const GIAY=(n,m,rong,cao)=>Array.from({length:n},()=>({x:rnd(-rong,rong),y:rnd(-cao,-cao*.4),v:rnd(34,66),p:rnd(0,6),g:rnd(0,6),q:rnd(-5,5),m:pick(m),r:rnd(2.4,4.6)}));
const veGiay=(cr,L,t,het)=>{for(const q of L){const y=min(-2,q.y+q.v*t),x=q.x+sin(t*2.6+q.p)*9,a=min(1,(het-t)*2);if(a<=0)continue;cr.save();cr.translate(x,y);cr.rotate(q.g+(y<-2?q.q*t:0));hop(cr,-q.r,-q.r*.6,q.r*2,q.r*1.2,1);to(cr,q.m,a);cr.restore()}};
/* múa lân: con mặc đồ lân đi đầu, mấy con khác chui dưới tấm vải nối đuôi; cuối bài nhảy lên đớp lì xì */
function*mualan(d,...L){
  const a=mac(d,L,'lan'),K=L.filter(q=>q!=a).slice(0,2),n=K.length;if(!a||!(yield*d.hen(a,[a,...K],560)))return;const c=d.c(a),S=d.S,f=d.nen(a),dai=(n*84+60)*S,h=f.x1-c.X>c.X-f.x0?1:-1,rong=f.x1-f.x0,den0=h>0?f.x1-90*S:f.x0+90*S,bd=clamp(c.X,...(h>0?[f.x0+dai,max(f.x0+dai,den0-200*S)]:[min(f.x1-dai,den0+200*S),f.x1-dai]));
  const G=[d.toi(a,bd,95),...K.map((q,i)=>d.toi(q,bd-h*(i+1)*84*S,105))];let R=G.map(g=>g.next());while(R.some(r=>!r.done)){const dt=yield;R=G.map((g,i)=>R[i].done?R[i]:g.next(dt))}
  for(const q of[a,...K]){d.c(q).dir=h;d.dang(q,'dung',{nhin:null})}yield*d.cho(.3);d.truoc(a);const fy=c.Y,q={h,t:0,k:.05,L:K.map((b,i)=>({x:(i+1)*84,y:0}))};let vai=null;
  if(n){d.noi(a,'MEO!',.8);vai=d.vat({x:c.X,y:fy,hz:34,o:[-dai/S-40,-124,dai/S+40,14],ve:cr=>vaiLan(cr,q)});yield*d.cho(.5,(u,dt)=>{q.t+=dt;q.k=max(.05,em(u)+.12*sin(u*PI))})}
  // vừa đi vừa nhún, đầu gật gù, con sau nhún trễ hơn con trước
  const den=h>0?min(den0,c.X+430*S):max(den0,c.X-430*S),nhun=t=>abs(sin(t*6.2))*15,gat=(i)=>(p,T,t)=>({...p,dy:-q.nhun[i],dau:{...p.dau,y:p.dau.y+sin(q.t*12.4-i)*13,r:p.dau.r+sin(q.t*6.2-i)*.16},mat:{...p.mat,mo:1.05}});q.nhun=[0,0,0];for(const[i,b]of[a,...K].entries())d.dang(b,'di',{sua:gat(i)});let bui=0;
  const nhip=(dt,di)=>{q.t+=dt;if(di)c.X+=h*min(abs(den-c.X),(70+55*abs(sin(q.t*6.2)))*S*dt);[a,...K].forEach((b,i)=>{const B=d.c(b),y=nhun(max(0,q.t-i*.17))*q.lay;q.nhun[i]=y/.29;if(i){B.X=c.X-h*i*84*S;q.L[i-1].y=-y}});if(vai){vai.x=c.X}if((bui-=dt)<0){bui=.5;d.bui(a,2)}if((q.tr=(q.tr||0)-dt)<0&&q.lay){q.tr=1;d.am('lan')}};q.lay=1;
  for(let t=0;t<9&&abs(den-c.X)>2;){const dt=yield;t+=dt;if(!d.nen(a))return;nhip(dt,true)}
  // tại chỗ: lắc mạnh, rồi bao lì xì thả xuống trước mặt
  for(const[i,b]of[a,...K].entries())d.dang(b,'dung',{nhin:null,sua:gat(i)});const lx=d.vat({x:c.X+h*46*S,y:fy-290*S,hz:20,o:[-22,-190,22,56],ve:(cr,t)=>{gap(cr,[[0,-190],[0,2]],false);net(cr,'#b88a2a',1.3);cr.rotate(sin(t*3)*.16);cr.scale(1.25,1.25);lixi(cr,6)}});
  yield*d.cho(1.2,(u,dt)=>{nhip(dt);lx.y=fy-mix(330,170,em(u))*S});for(const b of K)d.dang(b,'dung',{nhin:null});q.lay=0;for(const o of q.L)o.y=0;d.dang(a,'rinh',{a:1,sua:p=>({...p,mat:{...p.mat,ny:-.9}})});yield*d.cho(.9,(u,dt)=>{q.t+=dt});
  const x1=c.X+h*20*S,on={...c.on};yield*d.nhay(a,x1,fy,{cao:92,giay:.62,on,f:(u,dt)=>{q.t+=dt;if(u>.48&&!lx.xong){lx.xong=1;d.bo(lx);c.mon=[NGAM];d.sao(a,5);const g=GIAY(34,['#ffc83d','#e8394f','#ff8fa3','#ffffff','#4fb37a'],92,190),v=d.vat({x:c.X+h*20*S,y:fy,hz:30,o:[-112,-200,112,6],ve:(cr,t)=>veGiay(cr,g,t,4.4)})}}});d.bui(a,6);d.noi(a,'MEO MEO!',1.2);
  d.dang(a,'ngoi',{nhin:null,goc:.25,sua:SUA(1)});if(vai){yield*d.cho(.5,(u,dt)=>{q.t+=dt;q.k=max(.05,1-em(u));vai.x=mix(c.X,c.X-h*20*S,1)});d.bo(vai);K.forEach((b,i)=>{if(i==n-1&&chance(.6)){d.dang(b,'xoai');d.sao(b,4)}else{d.dang(b,'ngoi',{nhin:null,goc:.4,sua:SUA(1)});d.tim(b,2)}})}d.tim(a,2);yield*d.cho(3.2);c.mon=null
}

const BOHOA=m=>({om:()=>{},ve:cr=>{cr.save();cr.translate(6,-118);gap(cr,[[-13,8],[13,8],[5,54],[-5,54]]);net(cr,TRANG,8);gap(cr,[[-13,8],[13,8],[5,54],[-5,54]]);to(cr,'#5fae5a');const H=[[-20,2],[18,4],[0,-14],[-14,-20],[16,-18],[0,8]];for(const[x,y]of H){bau(cr,x,y,17);to(cr,TRANG)}H.forEach(([x,y],i)=>{bau(cr,x,y,13.5);to(cr,m[i%m.length]);bau(cr,x,y,5);to(cr,'#ffe08a')});cr.restore()}});
/* lễ cưới: cô dâu chú rể đi lại gần nhau, chạm mũi, tim to và giấy màu; con còn lại ngồi vỗ tay */
function*cuoi(d,...L){
  const a=mac(d,L,'dautrang','daudo'),b=mac(d,L,'retrang','redo'),k=L.find(q=>q!=a&&q!=b);if(!a||!b||!(yield*d.hen(a,L.filter(q=>q==a||q==b||q==k),460)))return;const A=d.c(a),B=d.c(b),S=d.S,f=d.nen(a),do_=A.do=='daudo',h=A.X<B.X?1:-1,x=clamp((A.X+B.X)/2,f.x0+150*S,f.x1-150*S);
  const dua=function*(...G){let R=G.map(g=>g.next());while(R.some(r=>!r.done)){const dt=yield;R=G.map((g,i)=>R[i].done?R[i]:g.next(dt))}};A.mon=[BOHOA(do_?['#e8394f','#ffc83d']:['#ffb8cd','#ff8fb0','#ffffff'])];
  yield*dua(d.toi(a,x-h*150*S,80),d.toi(b,x+h*150*S,80),...k?[d.toi(k,x+(d.c(k).X<x?-1:1)*min(250*S,d.c(k).X<x?x-f.x0:f.x1-x),90)]:[]);A.dir=h;B.dir=-h;if(k){d.c(k).dir=sign(x-d.c(k).X)||1;d.dang(k,'ngoi',{nhin:[x,A.Y-70*S]})}
  d.dang(a,'ngoi',{nhin:null});d.dang(b,'ngoi',{nhin:null});yield*d.cho(.6);d.noi(b,'MEO!');yield*d.cho(.8);d.dang(a,'xoa',{a:0,goc:.7});d.tim(a,1);yield*d.cho(1);   // cô dâu thẹn
  d.am('cuoi');yield*dua(d.toi(a,x-h*46*S,38),d.toi(b,x+h*46*S,38));A.dir=h;B.dir=-h;const nhau=(q,k0)=>d.dang(q,'ngoi',{nhin:null,sua:(p,T,t)=>nghieng(p,k0*em(t*1.6),4,.05*em(t*1.6),t>.7?{mo:0,vui:1}:{nx:.8,ny:0})});nhau(a,34);nhau(b,38);A.t=B.t=0;yield*d.cho(.9);
  const tim=d.vat({x,y:A.Y-138*S,s:.01,o:[-46,-42,46,40],ve:cr=>{traiTim(cr,0,0,24);net(cr,TRANG,7);traiTim(cr,0,0,24);to(cr,do_?'#e02b3c':'#ff6f91');bau(cr,-13,-11,4.4,6.4,.6);to(cr,TRANG,.75)}}),g=GIAY(44,do_?['#e8394f','#ffc83d','#ff8fa3','#ffe08a']:['#ffb8cd','#ffffff','#ffd9e4','#ffe08a','#bfe3ff'],130,210);d.vat({x,y:A.Y,hz:30,o:[-150,-222,150,6],ve:(cr,t)=>veGiay(cr,g,t,6)});
  if(k){d.dang(k,'ngoi',{nhin:null,goc:.6,sua:(p,T)=>{const w=abs(sin(T*8))*26;return{...omTay(-14-w,-150,14+w,-150)(p),duoi:p.duoi,mat:{...p.mat,mo:0,vui:1}}}});d.sao(k,4);d.noi(k,'MEO MEO!',1.4)}
  let nh=.9;yield*d.cho(4.4,(u,dt,t)=>{tim.s=S*(em(t*2.4)*(1+.10*max(0,sin(t*7))));tim.y=A.Y-(138+4*sin(t*2))*S;tim.ban=true;if((nh-=dt)<0){nh=.8;d.tim(pick([a,b]),2)}});yield*d.cho(.3,u=>{tim.s=S*(1-em(u));tim.ban=true});d.bo(tim);d.dang(a,'ngoi',{nhin:null,goc:.35});d.dang(b,'ngoi',{nhin:null,goc:.35});yield*d.cho(1.1);A.mon=null
}

const BANGIAM=(q,tay)=>({om:(p,om)=>{OMBAN(p,om);om(60,-250-p.dy,40)},ve:cr=>{banThap(cr,'#4a3527','#c9a24a');
  const giay=(x,y,dau,a=1)=>{hop(cr,x-34,y-6,68,9,2);net(cr,TRANG,5);hop(cr,x-34,y-6,68,9,2);to(cr,a?'#f4f6fa':'#dfe4ec')};for(let i=0;i<4-q.xong;i++)giay(-100,-60-i*8);for(let i=0;i<q.xong;i++)giay(100,-60-i*8);
  if(q.x!=null){const x=q.x,y=-104-14*sin((x+100)/200*PI),T=()=>hop(cr,x-30,y,60,46,4);T();net(cr,TRANG,7);T();to(cr,'#fdfdff');for(let i=0;i<3;i++){gap(cr,[[x-20,y+9+i*8],[x+(i==2?2:20),y+9+i*8]],false);net(cr,'#b9c2d0',2.6)}if(q.dau){bau(cr,x+13,y+33,6.4,5);to(cr,'#e02b3c');for(const[u,v]of[[-7,-6],[-2.5,-9],[2.5,-9],[7,-6]]){bau(cr,x+13+u,y+33+v,2.2,2.8);to(cr,'#e02b3c')}}}
  const y=-122-q.a*86,X=16;hop(cr,X-9,y-4,18,34,5);net(cr,TRANG,7);hop(cr,X-9,y-4,18,34,5);to(cr,'#7b3f24');hop(cr,X-17,y+24,34,13,3);net(cr,TRANG,6);hop(cr,X-17,y+24,34,13,3);to(cr,'#e02b3c');banTay(cr,X,y+2,tay);banTay(cr,-46,-74,tay)}});
/* tổng tài ngồi bàn giấy, đóng dấu chân mèo lên từng tờ, càng lúc càng nhanh */
function*kygiay(d,...L){
  const a=mac(d,L,'tongtai');if(!a||!(yield*d.hen(a,[a],240)))return;const c=d.c(a),q={a:.25,x:null,xong:0,dau:0};d.muon(a,'ngoi',{});const lam=(m={})=>d.dang(a,'ngoi',{nhin:null,goc:0,sua:p=>{const r=omTay(-46,-74,16,-122-q.a*86)(p);return{...r,dau:{...r.dau,y:r.dau.y+(1-q.a)*8},mat:{...r.mat,ny:.6,mo:.62,...m}}}});lam();c.mon=[BANGIAM(q,MAUTAY(d,a))];yield*d.cho(.9);
  for(let i=0;i<4;i++){const v=[1,.8,.6,.45][i];q.dau=0;yield*d.cho(.5*v,u=>{q.x=mix(-100,0,em(u));q.a=mix(.25,1,em(u))});yield*d.cho(.22*v+.08,()=>{});yield*d.cho(.09,u=>{q.a=1-u});q.dau=1;d.am('dau');d.bui(a,2);yield*d.cho(.16);yield*d.cho(.24*v,u=>{q.a=u*.6});yield*d.cho(.45*v,u=>{q.x=mix(0,100,em(u))});q.x=null;q.xong++}
  d.noi(a,'MEO.'.replace('.','!'),1.2);lam({mo:.5,ny:-.2,vui:0});yield*d.cho(.7);c.mon=null;d.dang(a,'ngoi',{nhin:null,goc:.3,sua:p=>({...p,dau:{...p.dau,y:p.dau.y-10,r:-.05},mat:{...p.mat,mo:.42,vui:0}})});d.sao(a,5);yield*d.cho(1.9)
}
/* thần tài tung vàng, mấy con kia ùa ra nhặt */
function*racvang(d,...L){
  const a=mac(d,L,'thantai'),K=L.filter(q=>q!=a).slice(0,2);if(!a||!(yield*d.hen(a,[a,...K],420)))return;const c=d.c(a),S=d.S;d.dang(a,'ngoi',{nhin:null,goc:.2});for(const q of K){d.c(q).dir=sign(c.X-d.c(q).X)||1;d.dang(q,'ngoi',{nhin:[c.X,c.Y-90*S]})}yield*d.cho(.6);
  const V=Array.from({length:13},(_,i)=>({vx:rnd(-1,1)*155,vy:-rnd(230,380),t0:.12*i,r:rnd(5.4,8)})),TT=2600/4,v=d.vat({x:c.X,y:c.Y,hz:34,o:[-190,-170,190,6],ve:(cr,t)=>{for(const q of V){const u=t-q.t0;if(u<=0)continue;const T=2*-q.vy/TT,x=q.vx*min(u,T*1.35)*.86,y=u<T?q.vy*u+TT/2*u*u:u<T*1.35?-30*sin((u-T)/(T*.35)*PI):0;cr.save();cr.translate(clamp(x,-178,178),-100*max(0,1-u/T)+y-q.r*.8);if(u<T)cr.rotate(u*7*sign(q.vx));cr.scale(max(.01,v.het??1),max(.01,v.het??1));thoiVang(cr,0,0,q.r);cr.restore()}}});
  d.am('xu');d.noi(a,'MEO MEO!',1.4);d.dang(a,'xoa',{a:0,goc:.1,sua:(p,T)=>{const w=abs(sin(T*9));return{...p,tt:{n:[[-62,-190,34],[-116,-214-w*20,24],[-140,-236-w*50,20]],s:1},tp:{n:[[62,-190,34],[116,-214-w*20,24],[140,-236-w*50,20]],s:1}}}});yield*d.cho(1.1);
  const G=K.map(function*(q,i){const Q=d.c(q);d.noi(q,'MEO!',.8);for(let n=0;n<2;n++){yield*d.toi(q,c.X+(n^i?1:-1)*rnd(60,130)*S,190*d.tinh(q).toc);d.dang(q,'rinh',{a:.6,w:0,nhin:null,sua:p=>nghieng(p,20,30,.12,{ny:.9})});d.sao(q,2);yield*d.cho(.6)}d.dang(q,'ngoi',{nhin:null,goc:.4,sua:SUA(1)});d.tim(q,3)});let R=G.map(g=>g.next());
  for(let t=0;t<5||R.some(r=>!r.done)&&t<11;){const dt=yield;t+=dt;R=G.map((g,i)=>R[i].done?R[i]:g.next(dt));if(t>1.4&&c.dien.sua&&!c.dien.nghi){d.dang(a,'ngoi',{nhin:null,goc:.2,nghi:1,sua:SUA(1)});d.tim(a,2)}}yield*d.cho(.4,u=>{v.het=1-em(u)});d.bo(v)
}
const coDo=(...k)=>D=>k.every(L=>D.some(q=>L.includes(q.pet.cat.do)));
export const NGHE=[{ma:'boi',t:'Gieo quẻ',f:boi,it:1,het:1,nang:3,duoc:coDo(['thayboi'])},{ma:'mualan',t:'Múa lân',f:mualan,it:1,het:1,nang:3,duoc:coDo(['lan'])},{ma:'cuoi',t:'Đám cưới',f:cuoi,it:2,het:1,nang:3,duoc:coDo(['dautrang','daudo'],['retrang','redo'])},{ma:'kygiay',t:'Đóng dấu giấy tờ',f:kygiay,it:1,het:1,nang:2.4,duoc:coDo(['tongtai'])},{ma:'racvang',t:'Rắc vàng',f:racvang,it:1,het:1,nang:2.4,duoc:coDo(['thantai'])}];

/* ======================== danh sách trò ======================== */
// f kịch bản, it cần ít nhất mấy con, het cả nhà cùng chơi, nang hay gặp cỡ nào, tay chỉ diễn khi người dùng gọi, duoc điều kiện thêm (có cây, có con mặc đúng đồ). VOICAY và NGHE nằm ở trên
export const TRO=[
  {ma:'liem',t:'Liếm lông cho nhau',f:liem,it:2,nang:3},{ma:'chong',t:'Ngủ chồng đống',f:chong,it:2,het:1,nang:1.6},{ma:'gianh',t:'Giành chỗ',f:gianh,it:2,nang:2.4},{ma:'vat',t:'Vật nhau',f:vat,it:2,nang:2.4},{ma:'duoi',t:'Rượt nhau',f:duoi,it:2,nang:2}];
export const PHA=[{ma:'trom',t:'Cắp chuột',f:trom,it:1,nang:1.2},{ma:'chan',t:'Nằm chắn chỗ làm',f:chan,it:1,nang:1},{ma:'gat',t:'Gạt cốc xuống sàn',f:gat,it:1,nang:2}];

const GOC=[...TRO,...PHA,...VOICAY,...NGHE],tatCa=o=>o.them?[...GOC,...o.them.TRO]:GOC;   // o.them: bộ trò thêm, xem vui.js
const duoc=(o,ma)=>o.lam?.(ma)!==false;   // o.lam: có được tự làm trò này không, xem duocLam trong danh-muc.js

/* ======================== cả bầy ======================== */
/* o: meo() danh sách mèo; co() cỡ; surf(on, con); san(x, y) mặt sàn chỗ đó; bien(x, y) mép màn hình {x0, x1}; chuot {x, y}; nut() có đang bấm chuột; dat(x, y) đặt con trỏ, trả về chỗ thật;
   nghi() bao giây chưa ai đụng máy; khuat(con) đang có phim toàn màn hình; cuaSo(x, y) cửa sổ ở chỗ đó, bỏ trống là cửa sổ trên cùng; cua(w) khung cửa sổ; ban() máy đang bận diễn chuyện khác; mau(con); M() hình vẽ; vat(o) bày một món đồ; truoc(con) đưa con này lên trước mấy con kia; choi() lúc này có bày trò được không (đang mở bảng chọn thì thôi); lam(ma) có được tự làm trò này không; tuBay() có tự bày trò không; tinh(con) mã tính nết; opt() lựa chọn của người dùng; ghi(ma, mấy con, gọi hay tự) vào sổ; cay() cây Tết đang bày (lớp Dua trong cay.js), có thể không khai; thua() nhân thêm vào quãng nghỉ giữa hai trò, có thể không khai; am(tên, to), mon(tên), them: tiếng động, đồ Tết đang bày, bộ trò thêm, có thể không khai */
/* trò lẻ, một con cũng làm được, không đụng tới chuột hay cửa sổ. D: mấy con đang rảnh; tu: mèo tự làm thì chỉ một con, hợp tính nhất; trả về false là không làm được */
const motCon=(ma,D,o)=>[D.map(q=>[random()*hopTinh(ma,o.tinh?.(q)),q]).sort((a,b)=>b[0]-a[0])[0][1]];
const LE=[
  {ma:'chayloan',it:1,l:(D,o,tu)=>{if(tu)D=motCon('chayloan',D,o);for(const q of D){const c=q.pet.cat;c.zoom=5;c.bored=0;c.set('sit',{dur:rnd(.05,.6)})}}},                                       // cả nhà chạy loạn
  {ma:'leocua',it:1,l:(D,o,tu)=>(tu?motCon('leocua',D,o):D).map(q=>{const w=o.noc(q);if(w)q.pet.go(w);return w}).some(w=>w)},                                                       // đua nhau leo lên cửa sổ
  {ma:'nung',it:1,l:(D,o,tu)=>{if(tu)D=motCon('nung',D,o);const L=['stretch','knead','shake'].sort(()=>random()-.5);D.forEach((q,i)=>{q.pet.cat.set(L[i%3]);for(let n=0;n<3;n++)q.pet.heart()})}}];   // làm nũng, mỗi con một kiểu

export class Bay {
  constructor(o){this.o=o;this.L=[];this.gio=0;this.hen=rnd(35,70);this.gan=[];this.mvx=0;this.go={dem:0,im:9,L:[],cu:null}}
  get S(){return this.o.co()}
  get ban(){return this.L.length>0}
  /* con này đang rảnh, rủ được */
  ranh(con,ngu){const c=con.pet.cat;return!!c.on&&!c.hide&&!c.home&&(c.calm||['lick','itch','knead','stretch','purr','ngap'].includes(c.s)||ngu&&c.s=='sleep')&&c.joy<.1&&!this.o.khuat(con)}
  get maCo(){return[...tatCa(this.o),...LE].map(q=>q.ma)}
  bat(ma,tay,ts,goi=!!tay){const o=this.o,tro=tatCa(o).find(q=>q.ma==ma)||LE.find(q=>q.ma==ma);if(!tro||o.ban())return false;if(tro.l){const con=this.doi?.con??4,r=this._le(tro);if(r==null&&tay){this.doi={ma,ts,goi,con};return true}return!!r}const thieu=D=>D.length<tro.it||tro.duoc&&!tro.duoc(D,o);const con=this.doi?.con??4;if(tay)this.dung();
    // người dùng tự chọn trong menu thì con đang ngủ hay ở trong cửa sổ cũng phải ra
    let D=o.meo().filter(q=>{const c=q.pet.cat;return this.ranh(q,ma=='chong')||tay&&c.s!='held'&&!o.khuat(q)&&!['air','climb','land','fall','roll','flip'].includes(c.s)});if(thieu(D)){if(!tay||thieu(o.meo()))return false;this.doi={ma,ts,goi,con};return true}   // có con đang nhảy dở: chờ nó đáp xuống, xem khung()
    if(tay){let ra=false;for(const q of D){const c=q.pet.cat;if(c.home||c.hide||c.s=='nest'){q.pet.popOut();ra=true}else if(c.s=='sleep'&&ma!='chong')c.set('sit',{dur:9})}if(ra){this.doi={ma,ts,goi,con};return true}}   // vừa chui ra còn đang rơi: chờ nó đáp xuống đã
    const can=q=>tro.uu?tro.uu(q):.05+hopTinh(ma,o.tinh?.(q));   // con nào hợp tính với trò này thì hay được chọn hơn
    if(ma=='gat'){const M=D;D=D.filter(q=>gatDuoc(o,q));if(!D.length){if(!tay)return false;const L=M.map(q=>({q,w:timNoc(o,q)})).filter(k=>k.w);if(!L.length)return false;this.doi={ma,ts,goi,con:18,leo:{...pick(L),cho:0}};return true}}   // chưa con nào ở trên cao: cử một con leo lên, xem _leo()
    if(!D.length)return false;D.sort((a,b)=>random()*can(b)-random()*can(a));const d=new Buoi(this,ma);d.tay=tay;d.goi=goi;d.ts=ts;const L=tro.het?D:D.slice(0,tro.it);d.moi=L;d.gen=tro.f(d,...L);this._buoc(d,0,true);return true}
  /* con được cử đang leo lên cửa sổ: tới nơi thì gạt cốc, giữa đường mà lơ đãng ngồi lại thì nhắc nó đi tiếp */
  _leo(d,dt){const o=this.o,k=d.leo,c=k.q.pet.cat;if(!o.meo().includes(k.q)||c.s=='held'||o.khuat(k.q)){this.doi=null;return}if(gatDuoc(o,k.q)&&this.ranh(k.q)){this.doi=null;this.bat('gat',false,d.ts,d.goi);return}
    if((k.cho-=dt)>0||!this.ranh(k.q,true)||['walk','run'].includes(c.s))return;if(!gatDuoc(o,k.q,k.w)&&!(k.w=timNoc(o,k.q))){this.doi=null;return}k.cho=1;c.q=c.after=null;k.q.pet.go(k.w,()=>c.set('sit',{dur:3}))}
  /* diễn thẳng một kịch bản với mấy con đã chọn (chuyện tình cờ gặp nhau, chuyện theo giờ: xem vui.js) */
  dien(ma,f,L){const d=new Buoi(this,ma);d.moi=L;d.gen=f(d,...L);this._buoc(d,0,true);return d}
  /* vừa thay đồ hay vừa bày món mới: lát nữa diễn một trò của nhóm đó cho người ta xem */
  thay(n){if(n){this.sap=n;this.hen=min(this.hen,rnd(9,18))}}
  /* những trò lúc này tự làm được. Bốc theo tỷ lệ trong danh-muc.js: việc thường ngày nhiều, việc hiếm ít; mấy trò vừa diễn thì chưa diễn lại */
  _hop(D){const o=this.o,n=o.meo().length,tinh=D.map(q=>o.tinh?.(q)),im=o.nghi();return[...tatCa(o),...LE,...o.them?.NGOAI||[]].filter(q=>{const m=muc(q.ma);return m&&!m.tay&&duoc(o,q.ma)&&q.it<=n&&(!q.duoc||q.duoc(D,o))&&(!m.pha||!o.nut()&&(q.ma=='gat'||im>1.5&&im<40&&this.go.im>8))&&(!m.tc||tinh.some(t=>hopTinh(q.ma,t)>0))})}   // cắp chuột, nằm chắn thì chờ lúc tay vừa rời chuột, không phải lúc đang gõ
  _nho(ma){this.gan=[ma,...this.gan].slice(0,8)}
  /* bốc một trò trong L rồi diễn bằng lam(q). Trò nào lúc này chưa làm được thì thử trò khác cùng nhóm trước, để tỷ lệ giữa các nhóm không lệch */
  _lay(L,tinh,lam){const o=this.o.opt();let K=[];for(let v=0;v<10&&L.length;v++){const q=boc(o,K,tinh,this.gan)||boc(o,L,tinh,this.gan);if(!q)return null;if(lam(q)){this._nho(q.ma);return q.ma}L=L.filter(p=>p!=q);K=L.filter(p=>muc(p.ma).n==muc(q.ma).n)}return null}
  /* bày một trò ngay bây giờ */
  ngau(con=4){const o=this.o;if(o.ban())return false;const D=o.meo(),tinh=D.map(q=>o.tinh?.(q));const ma=this._lay(this._hop(D),tinh,q=>q.l?this._le(q):this.bat(q.ma,true));if(ma)return ma;
    this.doi={con};return true}   // con nào cũng đang nhảy dở: chờ một chút, xem khung()
  _le(q,tu){this.dung();if(q.ngoai)return q.l(true);const D=(tu||this.o.meo()).filter(p=>{const c=p.pet.cat;return c.on&&!c.home&&!c.hide&&!this.o.khuat(p)&&!['held','air','aim','climb','land','fall','scare','nest'].includes(c.s)});if(!D.length)return null;for(const p of D){const c=p.pet.cat;c.q=c.after=c.cut=null;c.joy=0}if(q.l(D,this.o,!!tu)===false)return false;this.o.ghi?.(q.ma,D,!tu);return true}
  _buoc(d,dt,dau){if(dau){this.L.push(d);this.o.ghi?.(d.ma,d.moi||[],!!d.goi)}d.t+=dt;let r;try{r=dau?d.gen.next():d.gen.next(dt)}catch(e){this.thoi(d);throw e}if(r.done||d.t>150)this.thoi(d)}
  /* dừng một trò: dọn đồ, trả mèo */
  thoi(d){const i=this.L.indexOf(d);if(i<0)return;this.L.splice(i,1);try{d.gen.return()}catch{}for(const v of d.vatDs)v.bo();d.vatDs.clear();for(const con of[...d.muonDs])d.tha(con)}
  dung(){this.doi=null;for(const d of[...this.L])this.thoi(d)}

  khung(dt){this.gio+=dt;const o=this.o;this._go(dt);
    const c=this.doi;if(c){if((c.con-=dt)<0||o.ban())this.doi=null;else if(c.leo)this._leo(c,dt);else if(c.ma)this.bat(c.ma,true,c.ts,c.goi);else this.ngau(c.con)}
    for(const d of[...this.L]){let song=!o.ban(),lai=false;const M=o.meo();for(const con of d.muonDs){const c=con.pet.cat;if(!M.includes(con)||!d.giu(con)||o.khuat(con)){song=false;lai||=d.tay&&d.t<3&&c.s=='air'&&!(this.laiAt>this.gio)}else if((c.cham||0)!=d.cham.get(con)&&!['chong','chan'].includes(d.ma)){song=false;this.thoi(d);if(c.on)c.set('meow')}}   // bấm vào mèo: thôi chơi, quay ra kêu với chủ
      if(!song){this.thoi(d);if(lai&&!o.ban()){this.laiAt=this.gio+20;this.doi={ma:d.ma,ts:d.ts,goi:d.goi,con:4}}continue}   // vừa bắt đầu mà hụt chân (dòng chữ dưới chân trôi mất): đứng dậy diễn lại một lần
      this._buoc(d,dt);for(const v of d.vatDs)v.cap(dt)}
    if(this.L.length||this.doi||o.ban()||o.nghi()>150)return;if(!o.choi())return;if(o.them?.xet(this,dt))return;if(o.tuBay?.()===false)return;
    if((this.hen-=dt)>0)return;this.hen=rnd(5,12);const D=o.meo().filter(q=>this.ranh(q));let L=this._hop(D);if(this.sap){const K=L.filter(q=>muc(q.ma).n==this.sap);if(K.length)L=K;this.sap=null}
    if(D.length&&this._lay(L,D.map(q=>o.tinh?.(q)),q=>q.l?q.ngoai?q.l(false):this._le(q,D):this.bat(q.ma)))this.hen=rnd(120,260)*(o.thua?.()||1)}

  /* nghe nhịp gõ: máy vừa có động mà chuột không nhúc nhích, không bấm nút thì là phím. Gõ phím thì lúc nhanh lúc chậm, còn cuộn trang hay giữ một phím thì đều đặn không hở, bỏ qua.
     Chỉ biết có phím vừa gõ, không biết phím nào */
  _go(dt){const g=this.go,o=this.o,m=o.chuot,im=o.nghi(),luc=this.gio-im,nut=!!o.nut(),di=hypot(m.x-(g.mx??m.x),m.y-(g.my??m.y)),dong=g.cu!=null&&luc>g.cu+.02,L=g.L;g.im+=dt;this.mvx=mix(this.mvx,di/max(dt,.004),1-exp(-10*dt));
    if(di>.5||nut!=!!g.nut)g.chuot=.2;g.mx=m.x;g.my=m.y;g.nut=nut;g.chuot=(g.chuot||0)-dt;if(dong||g.cu==null)g.cu=luc;g.lien=im>.055?0:(g.lien||0)+dt;
    if(im>.8||g.lien>.7||g.chuot>0)L.length=0;while(L.length&&L[0]<this.gio-3)L.shift();if(!dong||g.chuot>0||g.lien>.7||dt>.06)return;L.push(this.gio);g.dem++;g.im=0;
    if(L.length>=9&&this.gio-L[0]>1.6&&!o.ban()&&!this.L.length&&duoc(o,'go')){const D=o.meo().filter(q=>this.ranh(q));if(D.length){const d=new Buoi(this,'go');d.moi=D;d.gen=go(d,...D);this._buoc(d,0,true)}}}
}
export{same,clamp,mix,em,rnd,pick,chance,TOI,TRANG,son,bau,gap,hop,to,net,dan,dauMeo,nghieng,LIEM,SUA,VO,toiCay,NGAM,mac,MAUTAY,banTay,omTay,banThap,OMBAN,traiTim,thoiVang,GIAY,veGiay,coDo};
