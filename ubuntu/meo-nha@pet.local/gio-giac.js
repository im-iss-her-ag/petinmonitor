// Giờ giấc: đo bạn ngồi máy bao lâu, rủ nghỉ tay, đèn vàng buổi tối, phiên tập trung, nhắc việc. Dùng chung cho hai bản, không biết gì về GNOME hay Windows.
// Đo bằng một thứ duy nhất: đã bao lâu không ai đụng chuột hay phím. Không biết bạn đang làm gì, không gửi đi đâu; sổ nằm trong file lựa chọn trên máy.
import {bau,gap,hop,to,net,dan,em,mix,clamp,rnd,TRANG,nghieng,SUA,LIEM} from './choi.js';
import {bang,chu} from './do-vat.js';
const {min,max,round,floor,abs,sin,PI}=Math;

/* ======================== lựa chọn đã lưu ======================== */
export const ROI=300,NGHI_SAU=[30,45,50,60,90],PHIEN=[15,25,50],MUC_DEN=[['Nhẹ',4600],['Vừa',3700],['Đậm',2800]];   // rời máy chừng này giây là một lần nghỉ; ngồi liền bao phút thì rủ nghỉ; phiên tập trung mấy phút; đèn vàng tới đâu (độ K)
const TOI_DA=8,HAI=v=>String(v).padStart(2,'0'),gioLau=p=>`${Math.floor(p/60)}:${HAI(Math.floor(p%60))}`,ngayCua=d=>`${d.getFullYear()}-${HAI(d.getMonth()+1)}-${HAI(d.getDate())}`;
export const kiemLoi=v=>typeof v=='string'?[...v.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim()].slice(0,42).join(''):'';
export const kiemGio=v=>{const m=/^\s*(\d{1,2})\s*(?:[:hg.]\s*(\d{1,2})?)?\s*$/i.exec(v||'');return m&&+m[1]<24&&+(m[2]||0)<60?`${HAI(m[1])}:${HAI(m[2]||0)}`:''};   // 7:30, 7h30, 7h, 19
const so=(v,a,b,m)=>typeof v=='number'&&v>=a&&v<=b?v:m;
export function docGio(o){const h=o.dh&&typeof o.dh=='object'?o.dh:{},k={nghiSau:NGHI_SAU.includes(o.nghiSau)?o.nghiSau:50,denTu:so(o.denTu,0,23,19)|0,denDen:so(o.denDen,0,23,6)|0,denMuc:so(o.denMuc,0,2,1)|0};
  k.viec=(Array.isArray(o.viec)?o.viec:[]).map(q=>{const t=kiemLoi(q?.t),g=kiemGio(q?.g);return g?{t,g,...typeof q.xong=='string'?{xong:q.xong}:{}}:so(q?.luc,1,1e14,0)?{t,luc:q.luc}:null}).filter(q=>q).slice(0,TOI_DA);
  // lam: ngồi liền tới giờ (giây) · luc: lần cuối có ai đụng máy · hom, dai, lan, tt: cả hôm nay, một mạch dài nhất, mấy lần nghỉ, mấy phiên tập trung · cu: mấy ngày trước
  // nhac: đã rủ nghỉ mấy lần trong mạch này · ttDen, ttPhut: phiên đang chạy · den: đèn vàng tắt lúc nào, 0 là đang tắt · denBo: đêm nay bạn đã tự tắt · da: việc nào nhắc rồi
  k.dh={ngay:typeof h.ngay=='string'?h.ngay:'',cu:(Array.isArray(h.cu)?h.cu:[]).filter(q=>Array.isArray(q)&&/^\d{4}-\d\d-\d\d$/.test(q[0])&&so(q[1],0,86400,-1)>=0).slice(0,13),denBo:typeof h.denBo=='string'?h.denBo:'',da:h.da&&typeof h.da=='object'?h.da:{}};for(const t of['lam','luc','hom','dai','lan','tt','nhac','ttDen','ttPhut','den'])k.dh[t]=so(h[t],0,1e14,0);return k}

/* ======================== cách đọc thời gian ======================== */
export const dai=s=>{const p=floor(s/60),g=floor(p/60);return g?`${g} giờ${p%60?` ${p%60} phút`:''}`:`${p} phút`};
export const conLai=ms=>{const s=max(0,Math.ceil(ms/1e3));return s>=60?`${Math.ceil(s/60)} phút`:`${s} giây`};
export const dangTapTrung=(o,ms=Date.now())=>(o.dh?.ttDen||0)>ms;
export const tenViec=q=>q.t||'Tới giờ rồi';

/* ======================== người canh giờ ========================
   o: opt() lựa chọn; luu(); nghi() bao giây chưa ai đụng máy; ms() bây giờ, tính bằng phần nghìn giây; nay() bây giờ, kiểu Date; lam(ma) có được tự làm không;
   ranh() màn hình có chỗ cho mèo diễn không (không phim, không bảng chọn đang mở, mèo không tắt); bay() cả bầy, xem choi.js; pin() phần trăm pin, −1 là đang cắm điện hay không có pin; denMoi() lần đầu tiên mèo tự bật đèn vàng;
   bao(t) thông báo của máy; den: {co() máy này làm được không, dang() màn hình đang vàng không, bat(v,độ K), quen() bạn vừa tự tắt bên ngoài}; doi() bảng mèo cần vẽ lại */
export class GioGiac{
  constructor(o){this.o=o;this.cho=1;this.luuSau=0;this.hoan={}}
  get h(){return this.o.opt().dh}
  /* gọi lại phiên dở: máy vừa mở khoá, mèo vừa bật */
  vao(){const h=this.h,o=this.o;if(h.den){if(h.den>o.ms()&&o.lam('den')&&o.den.co())o.den.bat(true,this._K());else this.tatDen(false)}}
  _K(){return MUC_DEN[this.o.opt().denMuc][1]}
  khung(dt){if((this.cho-=dt)>0)return;const n=2-this.cho;this.cho=2;for(const k in this.hoan)if((this.hoan[k]-=n)<=0)delete this.hoan[k];this._dem();this._xem();if((this.luuSau+=n)>180){this.luuSau=0;this.o.luu()}}

  /* ---------- đo ---------- */
  _dem(){const o=this.o,h=this.h,ms=o.ms(),cuoi=ms-o.nghi()*1e3,d=ngayCua(o.nay());
    if(h.ngay!=d){if(h.ngay&&h.hom>=60)h.cu=[[h.ngay,round(h.hom)],...h.cu.filter(q=>q[0]!=h.ngay)].slice(0,13);h.ngay=d;h.hom=h.dai=h.lan=h.tt=0;h.da={}}
    const k=(cuoi-h.luc)/1e3;if(k>.5){if(h.luc&&k<ROI){h.lam+=k;h.hom+=k;h.dai=max(h.dai,h.lam)}else{if(h.lam>600)h.lan++;h.lam=h.nhac=0}h.luc=cuoi}
    else if(ms-h.luc>ROI*1e3&&h.lam){if(h.lam>600)h.lan++;h.lam=h.nhac=0}}
  /* số liệu cho bảng mèo */
  tom(){const h=this.h,ms=this.o.ms();return{denMay:!h.den&&this.o.den.dang(),lam:h.lam,hom:h.hom,dai:h.dai,lan:h.lan,tt:h.tt,cu:h.cu,ngay:h.ngay,con:max(0,h.ttDen-ms),phut:h.ttPhut,den:!!h.den,coDen:this.o.den.co()}}

  /* ---------- tới giờ thì làm gì. Mỗi lần chỉ một việc; mèo đang bận diễn thì chờ ---------- */
  _xem(){const o=this.o,O=o.opt(),h=this.h,ms=o.ms(),n=o.nay(),g=n.getHours(),im=o.nghi(),gio=`${g}:${HAI(n.getMinutes())}`,B=o.bay();
    const viec=O.viec.find(q=>q.luc?q.luc<=ms:q.xong!=h.ngay&&this._toi(q.g,n));
    if(viec&&!this.hoan.viec){if(!viec.da){viec.da=1;o.bao(tenViec(viec))}   // thông báo của máy thì hiện ngay, dù mèo đang bận; mèo đang tắt thì chỉ có thông báo
      if(this._goi('nhacviec',{tranh:'chuong',chu:'MEO MEO!',lau:120},'viec')||!B){if(viec.luc)O.viec=O.viec.filter(q=>q!=viec);else{viec.xong=h.ngay;delete viec.da}o.luu();o.doi()}return}
    if(h.ttDen&&h.ttDen<=ms){if(ms-h.ttDen>6e5){h.ttDen=0;return}if(this._goi('taptrung',{tranh:'cup',chu:'MEO!',lau:25,mung:1},'tt')){h.ttDen=0;h.tt++;o.luu();o.doi()}return}
    if(!B){if(h.den&&ms>=h.den)this.tatDen(false);return}   // mèo đang tắt: chỉ còn việc trả lại màu màn hình lúc sáng
    if(B.ban||im>90)return;const mot=(k,v,dk,ts)=>dk&&h.da[k]!=v&&o.lam(k)&&!this.hoan[k]&&this._goi(k,ts,k)?(h.da[k]=v,o.luu(),true):false,pin=o.pin();
    if(pin<0||pin>35)delete h.da.pin;if(mot('pin',1,pin>=0&&pin<=20,{tranh:'pin',so:`${pin}%`,lau:12}))return;if(dangTapTrung(O,ms))return;
    if(this._xemDen(ms,n,g))return;
    if(mot('khuya',g,(g>=23||g<4)&&h.lam>600,{tranh:'trang',so:gio,lau:12,ngap:1}))return;
    if(h.lam>=(O.nghiSau+15*h.nhac)*60&&o.lam('nghi')&&!this.hoan.nghi){if(this._goi('nghi',{tranh:'nuoc',so:gioLau(h.lam/60),lau:14,ngap:1,vuon:1},'nghi')){h.nhac++;return}}
    if(mot('sang',h.ngay,g>=5&&g<10&&h.hom>=40,{tranh:'nang',so:gio,lau:7,vuon:1}))return;
    mot('cuoituan',h.ngay,n.getDay()==5&&g==17,{tranh:'bong',lau:8,mung:1})}
  /* giờ HH:MM hôm nay đã tới chưa; trễ quá nửa tiếng (máy vừa mở) thì bỏ qua lần này */
  _toi(g,n){const[a,b]=g.split(':').map(Number),p=n.getHours()*60+n.getMinutes()-a*60-b;return p>=0&&p<30}
  /* đang diễn trò khác thì chờ, quá 20 giây thì chen ngang. Gõ phím theo bạn chỉ là việc phụ, dừng ngay được: bạn gõ cả ngày mà */
  _goi(ma,ts,k){const B=this.o.bay();if(!B||!this.o.ranh()){this.hoan[k]=5;return false}if(B.L.some(d=>d.ma!='go')&&(this._kien=(this._kien||0)+2)<20)return false;this._kien=0;if(B.bat(ma,true,ts,false))return true;this.hoan[k]=8;return false}

  /* ---------- đèn vàng ---------- */
  _demNao(n){const d=new Date(n);if(d.getHours()<12)d.setDate(d.getDate()-1);return ngayCua(d)}   // đêm hôm nào: quá nửa đêm vẫn tính là tối hôm trước
  _trong(g){const{denTu:a,denDen:b}=this.o.opt();return a<b?g>=a&&g<b:g>=a||g<b}
  _xemDen(ms,n,g){const h=this.h,o=this.o;if(!o.den.co()||this.hoan.den)return false;
    if(h.den){if(!o.den.dang()){h.den=0;h.denBo=this._demNao(n);o.den.quen?.();o.luu();o.doi();return false}   // bạn vừa tự tắt trong cài đặt của máy: đêm nay thôi
      return ms>=h.den&&this._keo(false,()=>this.tatDen(false))}
    if(!this._trong(g)||!o.lam('den')||h.denBo==this._demNao(n)||o.den.dang())return false;return this._keo(true,()=>this.batDen(false))}
  /* mèo đi kéo dây đèn; ba lần liền đều bị phá ngang thì thôi khỏi diễn, bật tắt luôn */
  _keo(bat,f){if(!this._goi('den',{bat,f:()=>{this._lanKeo=0;f()}},'den'))return false;if((this._lanKeo=(this._lanKeo||0)+1)>3){this._lanKeo=0;f()}return true}
  batDen(tay=true){const O=this.o.opt();if(!tay&&!O.denBao){O.denBao=true;this.o.denMoi?.()}const n=this.o.nay(),h=this.h,p=((this.o.opt().denDen-n.getHours()+24)%24||24)*60-n.getMinutes();h.den=this.o.ms()+p*6e4;h.denBo='';this.o.den.bat(true,this._K());this.o.luu();this.o.doi()}
  tatDen(tay=true){const h=this.h;h.den=0;if(tay)h.denBo=this._demNao(this.o.nay());this.o.den.bat(false,this._K());this.o.luu();this.o.doi()}

  /* ---------- người dùng bấm ---------- */
  tapTrung(phut){const h=this.h,o=this.o;if(!(phut>0)){h.ttDen=0;o.luu();o.doi();return}h.ttPhut=min(180,phut);h.ttDen=o.ms()+h.ttPhut*6e4;o.luu();o.doi();this._goi('taptrung',{tranh:'dongHo',chu:`${h.ttPhut}`,lau:4},'tt0')}
  themViec(t,g,sau){const O=this.o.opt(),L=O.viec;if(L.length>=TOI_DA)return false;t=kiemLoi(t);if(sau>0)L.push({t,luc:this.o.ms()+sau*6e4});else{g=kiemGio(g);if(!g)return false;const n=this.o.nay();L.push({t,g,...this._toi(g,n)||g<`${HAI(n.getHours())}:${HAI(n.getMinutes())}`?{xong:this.h.ngay}:{}})}this.o.luu();this.o.doi();return true}
  boViec(i){const O=this.o.opt();O.viec=O.viec.filter((q,j)=>j!=i);this.o.luu();this.o.doi()}
}

/* ======================== mấy trò của giờ giấc: cùng cách viết với choi.js, tham số nằm trong d.ts ======================== */
/* bảng to cho lời nhắc. Mèo không biết viết: trên bảng chỉ có hình, số, và MEO. Lời nhắc thật của người dùng nằm ở thông báo của máy */
const chuong=(cr,t)=>{cr.save();cr.rotate(sin(t*14)*.22);gap(cr,[[-15,9],[-11,3,-12,-16,0,-17],[12,-16,11,3,15,9]]);to(cr,'#ffc83d');gap(cr,[[-15,9],[-11,3,-12,-16,0,-17],[12,-16,11,3,15,9]]);net(cr,'#4b3520',2.4);bau(cr,0,12,4);to(cr,'#4b3520');bau(cr,0,-19,2.6);to(cr,'#4b3520');cr.restore()};
const cup=(cr,t)=>{const T=()=>gap(cr,[[-13,-16],[13,-16],[12,0,6,6,0,6],[-6,6,-12,0,-13,-16]]);T();to(cr,'#ffc83d');hop(cr,-3,5,6,7,1);to(cr,'#e0a520');hop(cr,-10,11,20,5,2);to(cr,'#8a5a34');for(const d of[-1,1]){gap(cr,[[d*13,-13],[d*22,-13,d*20,-1,d*10,-1]],false);net(cr,'#ffc83d',3)}};
const dongHo=(cr,t)=>{const D=()=>bau(cr,0,-3,17,17);D();to(cr,'#fffdf6');D();net(cr,'#ef7563',4);gap(cr,[[0,-3],[0,-13]],false);net(cr,'#4b3520',2.6);cr.save();cr.translate(0,-3);cr.rotate(t*1.4);gap(cr,[[0,0],[0,-9]],false);net(cr,'#4b3520',2.2);cr.restore();bau(cr,0,-3,2);to(cr,'#4b3520');for(const d of[-1,1]){bau(cr,d*11,-20,5,4);to(cr,'#ef7563')}};
const RIENG={chuong,cup,dongHo};
function bangChu(cr,ts,t){const w=96,h=74,y=-32-h,K=()=>hop(cr,-w/2,y,w,h,8);gap(cr,[[0,0],[0,-34]],false);net(cr,TRANG,9);gap(cr,[[0,0],[0,-34]],false);net(cr,'#b07a44',5);dan(cr,[[K,'#fff6dc']]);K();net(cr,'#b07a44',2.4);cr.save();cr.translate(0,y+27);RIENG[ts.tranh]?.(cr,t);cr.restore();chu(cr,ts.chu,0,y+65,17,'#4b3520')}
const TAYBANG=p=>({...p,tp:{n:[[66,-186,34],[126,-206,24],[148,-240,19]],s:1}}),CANDAI=20;   // cán bảng dài thêm chừng này, để tấm bảng cao hơn đầu, không che mặt với mũ của mèo
/* một con giơ bảng, mấy con kia ngồi nhìn chủ. ts: tranh, so hay chu, lau giây, ngap: ngáp trước đã, vuon: vươn vai, mung: tung giấy vụn. Bấm vào bảng là cất */
function*gioBang(d,...L){const ts=d.ts||{tranh:'nuoc',so:'0:50',lau:9,ngap:1,vuon:1},a=L[0],c=d.c(a),S=d.S;for(const q of L)d.muon(q,'ngoi',{nhin:null,goc:.1});
  if(ts.ngap)yield*d.dua(...L.map(function*(q,i){yield*d.cho(.35*i);d.dang(q,'ngap',{a:0,goc:.2});if(!i)d.noi(q,'MEO…',1.2);yield*d.cho(1.5,u=>{d.c(q).dien.a=u});d.dang(q,'ngoi',{nhin:null,goc:.1})}));
  if(ts.vuon)yield*d.dua(...L.map(function*(q,i){yield*d.cho(.25*i);d.dang(q,'vuon',{a:0});yield*d.cho(1.7,u=>{d.c(q).dien.a=u});d.dang(q,'ngoi',{nhin:null,goc:.1})}));
  const f=d.nen(a),rong=ts.chu?88:62,h=f&&c.X>f.x1-(rong+40)*S?-1:1;c.dir=h;d.truoc(a);d.dang(a,'ngoi',{sua:TAYBANG});d.am(ts.chu?'chuong':'ting',.8);const lech=-h*36*S;d.noi(a,'MEO!',1.4,lech);let xong=false;const z=max(S,ts.chu?1:.85),o=ts.chu?[-110,-172,110,6]:[-70,-150,70,6];
  const v=d.vat({x:c.X+h*43*S,y:c.Y-50*S,s:.01,hz:12,o,xuyen:false,bam(){xong=true},ve:(cr,t)=>{for(const[m,r]of[[TRANG,9],['#b07a44',5]]){gap(cr,[[0,0],[0,-CANDAI-4]],false);net(cr,m,r)}cr.translate(0,-CANDAI);ts.chu?bangChu(cr,ts,t):bang(cr,ts.tranh,ts.so,t)}}),X=()=>{v.x=c.X+h*43*S;v.y=c.Y-50*S};v.g=h*.13;
  yield*d.cho(.35,u=>{X();v.s=z*(em(u)+sin(u*PI)*.12);v.ban=true});if(ts.mung)for(const q of L){d.sao(q,6);if(q!=a)d.dang(q,'xoa',{a:0,goc:.3})}
  let keu=15;for(let t=0;t<(ts.lau||9)&&!xong;){const dt=yield;t+=dt;X();v.g=h*.13+sin(t*2.2)*.035;if((keu-=dt)<0){keu=20;d.noi(a,'MEO MEO!',1.2,lech);if(ts.chu)d.am('chuong',.6)}}
  if(xong){d.noi(a,'MEO!',1.2);d.tim(a,4)}yield*d.cho(.3,u=>{v.s=max(.01,z*(1-em(u)));v.ban=true});d.bo(v);d.dang(a,'ngoi',{nhin:null,goc:.2,sua:SUA(1)});yield*d.cho(.8)}

/* đèn thả từ trên trần xuống, có sợi dây kéo. k: 0..1 đã sáng tới đâu; keo: dây đang bị kéo xuống bao nhiêu */
const den=(cr,k,keo,cao)=>{gap(cr,[[0,-cao],[0,-52]],false);net(cr,TRANG,6);gap(cr,[[0,-cao],[0,-52]],false);net(cr,'#5d6470',2.6);
  if(k>.02){gap(cr,[[-34,-14],[34,-14],[92,150],[-92,150]]);to(cr,'#ffd54a',.10*k);for(const[r,a]of[[58,.10],[40,.16]]){bau(cr,0,-6,r);to(cr,'#ffd54a',a*k)}}
  gap(cr,[[22,-16],[22,44+keo]],false);net(cr,TRANG,5);gap(cr,[[22,-16],[22,44+keo]],false);net(cr,'#8a6a3a',2);dan(cr,[[()=>bau(cr,22,50+keo,6,7),'#ef7563']]);
  bau(cr,0,-12,13,12);to(cr,k>.5?'#fff3b8':'#e7ebf0');bau(cr,0,-12,13,12);net(cr,'#c9ced4',1.6);dan(cr,[[()=>gap(cr,[[-13,-54],[13,-54],[38,-14],[-38,-14]]),'#3fa08a'],[()=>hop(cr,-6,-62,12,10,3),'#2f7a69']])};
/* kéo dây đèn: tối thì bật cho màn hình vàng, sáng thì tắt. ts.f: việc phải làm đúng lúc dây được kéo; ts.thu: thử xem rồi trả lại như cũ */
function*keoDen(d,a){const ts=d.ts||{bat:true},c=d.c(a),S=d.S;if(!(yield*d.hen(a,[a],240,true)))return;const f=d.nen(a);if(!f)return;const h=c.X<(f.x0+f.x1)/2?1:-1,x=clamp(c.X+h*70*S,f.x0+90*S,f.x1-90*S),cao=min(900*S,f.y-(f.top??f.y-700*S))/S,y1=f.y-214*S,y0=f.y-cao*S-60*S;let k=ts.bat?0:1,keo=0,no=false;try{   // no: đang diễn thử, còn phải trả màn hình về như cũ
  const v=d.vat({x,y:y0,hz:0,o:[-98,-min(620,cao-150),98,156],ve:cr=>den(cr,k,keo,min(620,cao-150))}),giat=()=>{v.ban=true};c.dir=h;d.dang(a,'ngoi',{nhin:[x,y1]});d.am('la',.5);
  yield*d.cho(.9,u=>{v.y=mix(y0,y1,em(u))+sin(u*PI*3)*(1-u)*10*S;d.c(a).dien.nhin=[v.x,v.y]});d.noi(a,'MEO?',.9);
  const mot=function*(sang,f1){yield*d.toi(a,x+(22*S)-c.dir*26*S,80*d.tinh(a).toc);d.dang(a,'rinh',{a:1,sua:p=>({...p,mat:{...p.mat,ny:-.9}})});yield*d.cho(.6);const on={...c.on};let da=false;
    yield*d.nhay(a,c.X,()=>d.nen(a)?.y??f.y,{cao:78,giay:.62,on,f:u=>{keo=u>.35&&u<.8?26*sin((u-.35)/.45*PI):0;if(u>.5&&!da){da=true;d.am('dau',.6);f1?.()}giat()}});keo=0;d.dang(a,'ngoi',{nhin:[x,y1-20*S]});yield*d.cho(.5,u=>{k=sang?em(u):1-em(u);giat()})};
  yield*mot(ts.bat?1:0,()=>{ts.f?.();no=!!ts.thu});d.noi(a,'MEO!',1.1);d.tim(a,2);yield*d.cho(1.6);if(ts.thu){yield*d.cho(3.4);yield*mot(ts.bat?0:1,()=>{ts.g?.();no=false});yield*d.cho(.7)}
  yield*d.cho(.8,u=>{v.y=mix(y1,y0,em(u))});d.bo(v);d.dang(a,'ngoi',{nhin:null,goc:.3,sua:LIEM});yield*d.cho(1.4)}finally{if(no)ts.g?.()}}
const g=(ma,t,f,o)=>({ma,t,f,it:1,het:1,tay:1,nang:0,...o});
export const TRO=[g('nghi','Rủ nghỉ tay',gioBang),g('khuya','Nhắc đi ngủ',gioBang),g('pin','Báo pin yếu',gioBang),g('sang','Chào buổi sáng',gioBang),g('cuoituan','Hết tuần',gioBang),g('nhacviec','Nhắc việc',gioBang),g('taptrung','Phiên tập trung',gioBang),g('den','Bật đèn vàng',keoDen,{het:0})];
/* tham số để thử từng trò trên bảng mèo */
export const thuGio=(ma,n=new Date())=>({nghi:{tranh:'nuoc',so:'0:50',lau:6,ngap:1,vuon:1},khuya:{tranh:'trang',so:`${n.getHours()}:${HAI(n.getMinutes())}`,lau:6,ngap:1},pin:{tranh:'pin',so:'20%',lau:6},sang:{tranh:'nang',so:`${n.getHours()}:${HAI(n.getMinutes())}`,lau:6,vuon:1},cuoituan:{tranh:'bong',lau:6,mung:1}})[ma];
