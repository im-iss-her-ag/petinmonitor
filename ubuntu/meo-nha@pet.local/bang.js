// Bảng mèo: cửa sổ điều khiển của Mèo nhà, tự vẽ hết, nên hai bản Ubuntu và Windows giống hệt nhau và cái gì cũng kéo thả được.
// Ở đây có mọi thứ: vẽ, chuột, phím. Máy (bang-meo.js bên Ubuntu, src/bang.rs với src/may-bang.js bên Windows) chỉ đưa bút, đưa chuột, và khai mấy việc sau trong H:
//   M hình vẽ mèo · phong tên phông · mau(i) mã màu lông của con i · lam(lệnh, tham số) xem chon trong dieu-khien.js · veLai() xin vẽ lại · tro('tay'|'nam'|'keo'|'') hình con trỏ
//   coAnh(khoá,w,h) đã cất hình này chưa · anh(cr,khoá,x,y,w,h,ve) dán hình đã cất, chưa có thì gọi ve(cr,w,h) vẽ một lần rồi cất
//   xa() người dùng đang ở cửa sổ khác · nhap({x,y,w,h,v,goi,dai,xong(chữ)}) mở ô gõ chữ đúng chỗ đó, đóng thì gọi hetNhap() · thoiNhap() đóng, nhận chữ · chonMau(màu,xong) hộp chọn màu
//   tu, moTep, luuTep, nenHinh: cho Tiệm may, xem đầu tệp may-do.js · tuChay() có tự chạy khi mở máy không, tuChay(true) đổi · moAnh() mở thư mục ảnh · thoat() · ban số bản · lenh cách gọi từ dòng lệnh · goiRa() gọi mèo ra khi nó không chạy
// Đóng cửa sổ thì qua muonDong(đóng thật), thả tệp vào cửa sổ thì gọi nhanTep([tệp…])
import {clamp,mix,bau,hop,gap,to,net,son,diaBay} from './do-vat.js';
import {MON,TEN_MON_CHOI,net_,chamKeo,matTroi,matTrang} from './bieu.js';
import {veMeoNho,veMon,veCaMon,lamDo,veTim,veTuan,bayNgay} from './ve-nho.js';
import {TINH} from './choi.js';
import {GIONG,KIEU,MAC,SAN,kiemLong} from './long.js';
import {NHOM,NHIP,trongNhom,tyLe,xepUu} from './danh-muc.js';
import {NGHI_SAU,PHIEN,MUC_DEN,dai,conLai,tenViec,kiemGio} from './gio-giac.js';
import {MayDo} from './may-do.js';
import {MAU,TEN,TEN_CAY,TEN_DO,TEN_MU,BO,CO_MIN,CO_MAX,LOAI_CAY,timLe,goi} from './dieu-khien.js';
const {min,max,abs,round,floor,hypot,exp,PI,sin}=Math;

export const RONG=920,CAO=690,RONG_NHO=800,CAO_NHO=480;   // cỡ lúc mở, cỡ nhỏ nhất
export const TRANG=[['tong','Tổng quan'],['meo','Mèo'],['nha','Nhà cửa'],['chinh','Cài đặt']];
const BEN=178,LE=24;   // bề ngang cột bên trái, lề của trang
const SANG={nen:'#e9f1f9',ben:'#dbe7f3',the:'#ffffff',lom:'#eef4fa',chu:'#1f2d47',mo:'#56647c',ke:'#d3dfeb',vang:'#ffc83d',nhat:'#fff3d1',do:'#d9503f',tuong:'#d3e8fb',san:'#aecbe6',num:'#ffffff',bong:'#1d3557',trenVang:'#2b2410'},
  TOI_={nen:'#151b26',ben:'#10151e',the:'#1f2836',lom:'#2a3546',chu:'#edf2fa',mo:'#a9b5c8',ke:'#38455b',vang:'#ffc83d',nhat:'#463c1f',do:'#ff8d7c',tuong:'#293b56',san:'#1a273b',num:'#f4f7fb',bong:'#000000',trenVang:'#2b2410'};
const SAU=[[5,'5 phút'],[15,'15 phút'],[30,'30 phút'],[60,'1 giờ'],[120,'2 giờ'],[0,'Mỗi ngày']];
const TA_NHOM={meo:'Ăn, ngủ, rình mò, chạy nhảy',nhau:'Liếm lông, vật nhau, giành chỗ',do:'Mặc đồ nào làm nghề đó',tet:'Quanh cây, nồi bánh, cây nêu đang bày',la:'Đĩa bay, cá mập, robot, nhảy dù'};

export class Bang{
  constructor(H){this.H=H;this.trang='tong';this.s=null;this.cho=true;this.bo='tet';this.A=new Map;this.R=new Map;this.D=new Map;this.tam=new Map;this.cuon={};this.ds=[];this.mx=this.my=-99;this.tren=this.tieu=this.giu=this.veCho=this.xep=null;this.T=this.dungLuc=0;this.loi='';this.khi=15;this.gio='';this.bao_=this.hoi_=null;this.td=new MayDo(this)}
  get o(){return this.s?.opt}
  get i(){return min(this.s?.con||0,(this.o?.so||1)-1)}
  /* tình hình mới từ con mèo, xem trangThai trong dieu-khien.js. null: không thấy mèo đâu */
  nhan(s){this.s=s;this.cho=false;this._vl()}
  _vl(){this.ban=true;this.H.veLai()}
  /* sang trang khác; đang may dở mà chưa lưu thì hỏi đã */
  mo(t){if(t=='may'&&this.trang!='may'&&this.s&&!this.hoi_)return this.td.mo('');if(!TRANG.some(q=>q[0]==t)||t==this.trang||this.hoi_)return;this.H.thoiNhap?.();if(this.trang=='may')this.td.hoiBo(()=>{this.td.roi();this._toi(t)});else this._toi(t)}
  /* người dùng muốn đóng cửa sổ */
  muonDong(f){if(this.hoi_)return;this.H.thoiNhap?.();if(this.trang=='may')this.td.hoiBo(()=>{this.td.roi();this._toi('meo');f()});else f()}
  /* tệp vừa được chọn hay thả vào */
  nhanTep(L){if(L?.length&&this.s&&!this.hoi_)this.td.nhanTep(L)}
  /* một câu hỏi giữa bảng, chưa trả lời thì chưa làm gì khác được. nut: [[mã, chữ, việc, 'chinh'|'nguy']…], nút đầu là thôi, nút cuối là nút Enter */
  hoi(q){this.hoi_=q;this.giu=null;this.tieu='hoi-'+q.nut.at(-1)[0];this.A.delete('hoi');this._vl()}
  _toi(t){this.trang=t;this.tieu=null;if(t=='may')this.cuon.may=null;this.A.set('vao',16);this.A.delete('cuon');this._vl()}
  bao(t){this.bao_={t,het:this.T+2.6};this._vl()}

  /* ======================== chuyển động: số nào cũng trôi êm tới đích ======================== */
  _a(id,dich,toc=16,sai=.004){let a=this.A.get(id);if(a==null||a==dich){this.A.set(id,dich);return dich}a+=(dich-a)*(1-exp(-toc*this.dt));if(abs(dich-a)<sai)a=dich;else this.chay=true;this.A.set(id,a);return a}
  /* giá trị người dùng đang kéo dở: tin tay người ta trước, chờ con mèo trả lời rồi mới theo số thật */
  _gt(k,that){const q=this.tam.get(k);if(!q)return that;if(q.het<this.T){this.tam.delete(k);return that}return q.v}
  _dat(k,v,xong){this.tam.set(k,{v,het:xong?this.T+.8:1e9})}
  _gui(ma,v,xong){if(!xong&&this.T-(this.guiLuc??-9)<.05)return;this.guiLuc=this.T;this.H.lam(ma,v)}

  /* ======================== chữ ======================== */
  _phong(cr,co,dam){cr.selectFontFace(this.H.phong,0,dam?1:0);cr.setFontSize(co)}
  _rong(cr,s,co,dam){const k=`${co}|${dam?1:0}|${s}`;let w=this.R.get(k);if(w==null){if(this.R.size>3000)this.R.clear();this._phong(cr,co,dam);const e=cr.textExtents(s);w=e.xAdvance??e.width;this.R.set(k,w)}return w}
  /* can: 0 dựa trái, .5 giữa, 1 dựa phải; rong: dài quá thì cắt, thêm dấu ba chấm. y là chân chữ */
  chu(cr,s,x,y,{co=13,dam=0,mau=this.C.chu,can=0,rong=0,a=1}={}){if(!s||y<this.d0-6||y>this.d1+40)return s?this._rong(cr,s,co,dam):0;let w=this._rong(cr,s,co,dam);if(rong&&w>rong){let n=s.length;while(n>1&&w>rong)w=this._rong(cr,s.slice(0,--n).trimEnd()+'…',co,dam);s=s.slice(0,n).trimEnd()+'…'}this._phong(cr,co,dam);cr.newPath();son(cr,mau,a);cr.moveTo(round(x-w*can),round(y));cr.showText(s);cr.newPath();return w}
  /* đoạn dài, tự xuống dòng; trả về y của dòng kế tiếp */
  doan(cr,s,x,y,rong,{co=12,gian=17,...o}={}){const k=`${co}|${rong}|${s}`;let L=this.D.get(k);if(!L){L=[''];for(const t of s.split(' ')){const m=(L.at(-1)+' '+t).trim();if(L.at(-1)&&this._rong(cr,m,co,o.dam)>rong)L.push(t);else L[L.length-1]=m}if(this.D.size>400)this.D.clear();this.D.set(k,L)}for(const q of L){this.chu(cr,q,x,y,{co,mau:this.C.mo,...o});y+=gian}return y}

  /* ======================== mảnh ghép ======================== */
  /* một chỗ đụng vào được. bam: bấm · nam(x,y): nắm kéo ngay, trả về {di,tha} · keo(): nhấc lên được, trả về món đang cầm {loai,ma,ve(cr,x,y),ngoai?} · nhan(k), tha(k,x,y): thả món k vào đây được · phim(k) */
  _o(o){const v=this.vung;if(v){const x=max(o.x,v[0]),y=max(o.y,v[1]),r=min(o.x+o.w,v[0]+v[2]),d=min(o.y+o.h,v[1]+v[3]);o={...o,x0:o.x,y0:o.y,h0:o.h,x,y,w:r-x,h:d-y}}else o={...o,x0:o.x,y0:o.y,h0:o.h};this.ds.push(o);return this.tren==o.id&&!o.tat}
  _khuat(y,h){return y+h<this.d0||y>this.d1}
  the(cr,x,y,w,h,r=18){const C=this.C;if(this._khuat(y,h))return;hop(cr,x,y+2,w,h,r);to(cr,C.bong,.05);hop(cr,x-.5,y+.5,w+1,h+1.5,r);to(cr,C.bong,.05);hop(cr,x,y,w,h,r);to(cr,C.the)}
  tieuDe(cr,s,x,y,phu){const w=this.chu(cr,s,x,y,{co:15,dam:1});if(phu)this.chu(cr,phu,x+w+10,y,{co:12,mau:this.C.mo});return w}
  /* dán một hình đã cất; mỗi khung hình chỉ vẽ mới vài hình, để mở trang nhiều hình mà không khựng */
  anh(cr,khoa,x,y,w,h,ve,a){if(this._khuat(y,h)||w<1||h<1)return;if(!this.H.coAnh(khoa,w,h)){if(this.moi>=3){this.chay=true;bau(cr,x+w/2,y+h/2,min(w,h)*.3);to(cr,this.C.ke,.6);return}this.moi++}this.H.anh(cr,khoa,x,y,w,h,ve,a)}
  dauMeo(cr,mau,ao,x,y,w,h,a){this.anh(cr,`dau|${mau}|${ao}`,x,y,w,h,(c,w,h)=>veMeoNho(this.H.M,c,w,h,mau,ao,{mat:true}),a)}

  nut(cr,id,x,y,t,f,{w=0,h=32,chinh=false,nguy=false,tat=false,bieu=null,co=13}={}){const C=this.C;w=w||round(this._rong(cr,t,co,1)+(bieu?46:28));const u=this._a(id+'~',this.tren==id&&!tat?1:0),n=this.giu?.o.id==id&&!tat?1:0;hop(cr,x+n,y+n,w-n*2,h-n*2,h/2);to(cr,chinh?C.vang:C.lom,tat?.5:1);if(u>0){hop(cr,x+n,y+n,w-n*2,h-n*2,h/2);to(cr,chinh?'#ffffff':C.chu,u*(chinh?.25:.07))}
    const m=chinh?C.trenVang:nguy?C.do:C.chu,a=tat?.45:1;if(bieu)net_(cr,bieu,x+19,y+h/2,m,{s:.78,d:2,a});this.chu(cr,t,x+w/2+(bieu?9:0),y+h/2+co*.36,{co,dam:1,can:.5,mau:m,a});this._o({id,x,y,w,h,tat,bam:f});return w}
  bat(cr,id,x,y,v,f,{tat=false}={}){const C=this.C,g=this._gt(id,v),u=this._a(id+'~',g?1:0,20),W=44,Hh=25;hop(cr,x,y,W,Hh,Hh/2);to(cr,C.ke,tat?.6:1);if(u>0){hop(cr,x,y,W,Hh,Hh/2);to(cr,C.vang,u*(tat?.4:1))}const X=x+Hh/2+u*(W-Hh);bau(cr,X,y+Hh/2+1.2,9.6);to(cr,C.bong,.16);bau(cr,X,y+Hh/2,9.4);to(cr,C.num);if(g&&!tat)net_(cr,'xong',X,y+Hh/2,'#8a6a10',{s:.7,d:2.2,a:u});this._o({id,x:x-4,y:y-6,w:W+8,h:Hh+12,tat,bam:()=>{this._dat(id,!g,true);f(!g)}})}
  _rongDay(cr,L,pad,co){return L.map(([,t])=>round(this._rong(cr,t,co,1)+pad*2))}
  /* dãy ô chọn một, cái nền vàng trượt theo ô đang chọn; keo được: giữ chuột rê qua lại */
  day(cr,id,x,y,L,nay,f,{h=32,pad=13,co=12.5,tat=false,phai=false}={}){const C=this.C,R=this._rongDay(cr,L,pad,co),W=R.reduce((a,b)=>a+b,0)+6;if(phai)x-=W;const v=this._gt(id,nay),X=R.map((r,i)=>x+3+R.slice(0,i).reduce((a,b)=>a+b,0)),i=L.findIndex(q=>q[0]===v);hop(cr,x,y,W,h,h/2);to(cr,C.lom);
    if(i>=0){const a=this._a(id+'x',X[i]-x,18,.3),b=this._a(id+'w',R[i],18,.3);hop(cr,x+a,y+3,b,h-6,h/2-3);to(cr,C.vang,tat?.45:1)}
    const chon=k=>{if(k===this._gt(id,nay))return;this._dat(id,k,true);f(k)},o=px=>L[max(0,X.findLastIndex(q=>px>=q))][0];L.forEach(([k,t],j)=>this.chu(cr,t,X[j]+R[j]/2,y+h/2+co*.36,{co,dam:1,can:.5,mau:j==i?C.trenVang:C.chu,a:tat?.5:j==i?1:.82}));
    this._o({id,x,y,w:W,h,tat,nam:px=>{chon(o(px));return{di:q=>chon(o(q)),tha(){}}},phim:k=>{const d={Left:-1,Right:1}[k];if(!d)return false;chon(L[clamp(i+d,0,L.length-1)][0]);return true}});return W}
  truot(cr,id,x,y,w,that,f,{a=0,b=1,buoc=.04}={}){const C=this.C,v=this._gt(id,that),u=clamp((v-a)/(b-a),0,1),doi=(px,xong)=>{const v=mix(a,b,clamp((px-x)/w,0,1));this._dat(id,v,xong);f(v,xong)},g=this._a(id+'~',this.tren==id||this.giu?.o.id==id?1:0),X=x+u*w;hop(cr,x,y-3,w,6,3);to(cr,C.ke);hop(cr,x,y-3,max(6,u*w),6,3);to(cr,C.vang);bau(cr,X,y+1.5,10+g*1.6);to(cr,C.bong,.16);bau(cr,X,y,10+g*1.6);to(cr,C.num);bau(cr,X,y,4);to(cr,C.vang);
    this._o({id,x:x-12,y:y-16,w:w+24,h:32,tro:'keo',nam:px=>{doi(px,false);return{di:q=>doi(q,false),tha:q=>doi(q,true)}},phim:k=>{const d={Left:-1,Down:-1,Right:1,Up:1}[k];if(!d)return false;const v=clamp(this._gt(id,that)+d*buoc*(b-a),a,b);this._dat(id,v,true);f(v,true);return true}})}
  /* ô chữ: bấm vào thì máy mở ô gõ thật đúng chỗ này, gõ xong máy gọi hetNhap */
  oChu(cr,id,x,y,w,v,goi_,dai_,xong){const C=this.C,h=34,go=this.oGo===id;hop(cr,x,y,w,h,10);to(cr,C.lom);const u=this._a(id+'~',this.tren==id?1:0);hop(cr,x+.75,y+.75,w-1.5,h-1.5,9.5);go?net(cr,C.vang,2):net(cr,C.chu,1.5,.10+u*.18);if(!go)this.chu(cr,v||goi_,x+12,y+h/2+4.7,{co:13,mau:v?C.chu:C.mo,rong:w-24});this._o({id,x,y,w,h,tro:'chu',bam:()=>{this.oGo=id;this.H.nhap({x,y,w,h,v,goi:goi_,dai:dai_,xong})}})}
  hetNhap(){this.oGo=null;this._vl()}
  /* một dòng trong trang Cài đặt: tên, lời tả bên trái; phai(x mép phải, y giữa) vẽ nút bên phải. Trả về y của dòng sau */
  dong(cr,x,y,w,ten,ta,phai,{rong=.56,h=0,a=1}={}){const r=floor(w*rong),d=ta?this._cao(cr,ta,r,12):0;h=h||max(52,30+d*17+10);if(!this._khuat(y,h)){const y1=y+h/2-(d*17)/2;this.chu(cr,ten,x,y1+(d?-1:4.8),{co:13.5,dam:1,rong:r,a});if(d)this.doan(cr,ta,x,y1+16,r,{a})}phai?.(x+w,y+h/2);return y+h}
  _cao(cr,s,rong,co){const k=`${co}|${rong}|${s}`;if(!this.D.has(k)){cr.save();cr.rectangle(0,0,0,0);cr.clip();this.doan(cr,s,0,0,rong,{co});cr.restore()}return this.D.get(k).length}
  ke(cr,x,y,w){if(this._khuat(y,1))return;cr.newPath();cr.rectangle(x,round(y),w,1);to(cr,this.C.ke,.7)}

  /* ======================== vẽ một khung hình ======================== */
  /* Tờ giấy phải giữ nguyên giữa hai lần vẽ: khi không ai đụng gì thì chỉ vẽ lại chỗ mấy con mèo đang cử động (vungSong), phần kia để yên.
     dt: mấy giây từ lần vẽ trước; toi: máy đang dùng nền tối. Trả về bao nhiêu giây nữa cần vẽ lại, null là đứng yên */
  /* lần vẽ tới chỉ đụng tới ô này [x,y,w,h], null là vẽ lại hết: máy nào vẽ chậm thì hỏi trước để khỏi chuẩn bị cả tờ giấy */
  canVe(W,H,toi=false){if(this.bao_||this.hoi_||this.giu||this.veCho||W!=this.W_||H!=this.H_||toi!=this.toi_)this.ban=true;return this.ban?null:this.vungSong||null}
  ve(cr,W,H,dt,toi=false){const v=this.canVe(W,H,toi);if(!v){this.ban=false;this.d0=0;this.d1=H;this.vungSong=null;return this._ve(cr,W,H,dt,toi)}
    const L=this.ds;this.d0=v[1];this.d1=v[1]+v[3];cr.save();cr.newPath();cr.rectangle(...v);cr.clip();const r=this._ve(cr,W,H,dt,toi,true);cr.restore();this.ds=L;return r}
  _ve(cr,W,H,dt,toi,it=false){const C=this.C=toi?TOI_:SANG;this.toi_=toi;this.dt=clamp(dt,0,.1);this.T+=this.dt;this.W_=W;this.H_=H;this.chay=this.song=this.thuc=this.nhanh=false;this.moi=0;this.ds=[];cr.newPath();cr.rectangle(0,0,W,H);to(cr,C.nen);
    if(!this.s){this.vung=null;if(this.cho)return null;this.chu(cr,'Chưa thấy mèo đâu',W/2,H/2-40,{co:20,dam:1,can:.5});const y=this.doan(cr,this.H.vang||'',W/2,H/2-10,min(440,W-60),{co:13,gian:19,can:.5});if(this.H.goiRa)this.nut(cr,'goira',W/2-65,y+4,'Gọi mèo ra',()=>this.H.goiRa(),{w:130,h:38,chinh:true});this._vong(cr);if(this.chay)this.ban=true;return this.chay?0:null}
    const w=min(W-BEN-LE*2,780),x=round(BEN+(W-BEN-w)/2),q=this.cuon[this.trang]??={d:0,h:0};q.d=clamp(q.d,0,max(0,q.h-H));const y0=-round(this._a('cuon',q.d,18,.4)),vao=this._a('vao',0,13,.3);
    cr.save();cr.newPath();cr.rectangle(BEN,0,W-BEN,H);cr.clip();this.vung=[BEN,0,W-BEN,H];q.h=this[this.trang](cr,x,LE+y0+vao,w)-y0-vao+LE;this._vong(cr);cr.restore();this.vung=null;
    if(it){if(this.chay)this.ban=true;return this.chay||this.nhanh?0:this.song?this._nhip():null}
    if(q.h>H+2){const l=max(36,H*H/q.h),y=(H-l-8)*(-y0)/(q.h-H)+4,u=this._a('thanh~',this.tren=='thanh'||this.giu?.o.id=='thanh'?1:0);hop(cr,W-9-u*2,y,5+u*2,l,3);to(cr,C.mo,.35+u*.3);this._o({id:'thanh',x:W-14,y,w:14,h:l,ngoaiTab:1,nam:(px,py)=>{const d0=q.d;return{di:(a,b)=>{q.d=clamp(d0+(b-py)*(q.h-H)/(H-l-8),0,q.h-H);this.A.set('cuon',q.d)},tha(){}}}})}
    this._cotBen(cr,H);this._dangCam(cr);
    if(this.bao_){const b=this.bao_,u=this._a('bao',this.T<b.het?1:0,14);if(u<.01&&this.T>=b.het)this.bao_=null;else{const l=this._rong(cr,b.t,13,1)+40;hop(cr,BEN+(W-BEN-l)/2,H-24-u*36,l,36,18);to(cr,C.chu,u*.95);this.chu(cr,b.t,BEN+(W-BEN)/2,H-1-u*36,{can:.5,dam:1,mau:C.the,a:u});this.song=this.thuc=true}}
    if(this.hoi_)this._veHoi(cr,W,H);
    if(!this.ds.some(o=>o.id==this.tren)&&this.mx>=0)this._re();if(this.chay)this.ban=true;return this.chay||this.nhanh?0:this.song||this.giu?.k?this._nhip():null}
  _veHoi(cr,W,H){const C=this.C,q=this.hoi_,u=this._a('hoi',1,16),w=min(400,W-60),h=162,x=round((W-w)/2),y=round((H-h)*.42);cr.newPath();cr.rectangle(0,0,W,H);to(cr,'#000000',.38*u);this.ds=[];hop(cr,x,y+3,w,h,20);to(cr,'#000000',.18);hop(cr,x,y,w,h,20);to(cr,C.the);this.chu(cr,q.dau,x+26,y+42,{co:17,dam:1,rong:w-52});this.doan(cr,q.than,x+26,y+68,w-52,{co:13,gian:18});
    let X=x+w-22;for(const[k,t,f,kieu]of[...q.nut].reverse()){const r=max(82,round(this._rong(cr,t,13,1)+34));X-=r;this.nut(cr,'hoi-'+k,X,y+h-54,t,()=>{this.hoi_=null;this.tieu=null;f()},{w:r,h:34,chinh:kieu=='chinh',nguy:kieu=='nguy'});X-=8}this._vong(cr)}
  /* mèo trong bảng cử động 15 khung một giây; không ai đụng vào bảng một lúc thì 10; người dùng đang ở cửa sổ khác, hay cả nhà đang ngủ, thì 5 là đủ */
  _nhip(){return this.H.xa?.()||!this.thuc&&!this.giu?.2:this.T-this.dungLuc>4?.1:.066}
  /* khung quanh ô đang chọn bằng phím Tab */
  _vong(cr){if(!this.bangPhim||!this.tieu)return;const o=this.ds.find(o=>o.id==this.tieu);if(!o)return;hop(cr,o.x0-3,o.y0-3,o.w+6,o.h0+6,min(14,o.h0/2+3));net(cr,this.C.chu,2.4,.85)}

  _cotBen(cr,H){const C=this.C,o=this.o;cr.newPath();cr.rectangle(0,0,BEN,H);to(cr,C.ben);this.dauMeo(cr,this.H.mau(0),o.do[0],16,18,46,46);this.chu(cr,'Mèo nhà',70,48,{co:17,dam:1});
    const nay=this.trang=='may'?'meo':this.trang,i=TRANG.findIndex(q=>q[0]==nay),Y=j=>88+j*48;hop(cr,12,this._a('muc',Y(i),18,.3),BEN-24,42,14);to(cr,C.vang);TRANG.forEach(([k,t],j)=>{const y=Y(j),c=k==nay,u=this._a('muc'+k,this.tren=='muc-'+k&&!c?1:0);if(u>0){hop(cr,12,y,BEN-24,42,14);to(cr,C.chu,u*.07)}const m=c?C.trenVang:C.chu;net_(cr,k,36,y+21,m,{s:.92,d:1.9});this.chu(cr,t,58,y+26,{co:14,dam:1,mau:m});this._o({id:'muc-'+k,x:12,y,w:BEN-24,h:42,bam:()=>this.mo(k)})});
    const tt=o.tat?'tắt':'bật',dai_=this._rong(cr,'Mèo đang bật',12.5,1)<BEN-86;this.chu(cr,(dai_?'Mèo đang ':'Đang ')+tt,18,H-29,{co:12.5,dam:1,rong:BEN-86});this.bat(cr,'tat',BEN-62,H-46,!o.tat,v=>this.H.lam(`tat ${v?0:1}`));this._vong(cr)}

  /* ---------- con mèo sống trong bảng: thở, chớp mắt, mắt dõi theo con trỏ ---------- */
  meoSong(cr,i,x,y,z,{a='ngoi',mau=this.H.mau(i),ao=this.o.do[i],lat=1,nhin=true}={}){const ch=this.chay;const M=this.H.M,T=this.T+i*1.7,ck=M.CHU_KY?.beo?.[a]||3,p=M.dang('beo',a,T%ck),nx=this._a('nx'+i,clamp((this.mx-x)*lat/200,-1,1),9),ny=this._a('ny'+i,clamp((this.my-(y-330*z))/150,-1,1),9);if(nhin&&p.mat.mo>.3&&!['ngu','xoa','ngap'].includes(a)){p.mat={...p.mat,nx,ny,mo:T%4.3<.14?.05:p.mat.mo};p.dau={...p.dau,x:p.dau.x+nx*7,y:p.dau.y+ny*4,r:p.dau.r+nx*.03}}if(this.chay&&!ch){this.chay=false;this.nhanh=true}
    cr.save();cr.translate(x,y);cr.scale(z*lat,z);M.cairo(cr,'beo',p,{mau,do:ao||'',lat,vien:max(3,1.6/z),net:max(2.6,.85/z),h:z>.35?6.5:9});cr.restore();this.song=true;if(a!='ngu')this.thuc=true}
  _dangDung(t=''){return/ngủ/i.test(t)?'ngu':/Nằm dài/.test(t)?'bep':/Đi dạo|chạy/.test(t)?'di':/Vươn vai/.test(t)?'vuon':/Rình/.test(t)?'rinh':/Gừ|vuốt/.test(t)?'xoa':'ngoi'}

  /* ======================== 1. Tổng quan ======================== */
  tong(cr,x,y,w){const C=this.C,o=this.o,s=this.s,H=this.H,g=s.gio,h=clamp(this.H_-LE*2-112-178-32,236,360),n=o.so,vat=this.giu?.k?.loai=='vat';
    this.vungSong=[x,y,w,h];
    // căn phòng nhỏ: mấy con mèo đang làm gì ngoài màn hình thì ở đây làm nấy
    const den=this._a('den',new Date().getHours()>=18||new Date().getHours()<6?1:0,5);cr.save();hop(cr,x,y,w,h,20);cr.clip();cr.newPath();cr.rectangle(x,y,w,h);to(cr,C.tuong);
    hop(cr,x+34,y+30,104,92,12);to(cr,C.the);hop(cr,x+41,y+37,90,78,7);to(cr,den>.5?'#33406b':'#9fd4f8');den>.5?matTrang(cr,x+92,y+70,15,'#ffe08a'):matTroi(cr,x+92,y+70,11,'#ffc83d');cr.newPath();cr.rectangle(x+84,y+37,4,78);to(cr,C.the);cr.newPath();cr.rectangle(x+41,y+74,90,4);to(cr,C.the);
    cr.newPath();cr.rectangle(x,y+h-62,w,62);to(cr,C.san);cr.newPath();cr.rectangle(x,y+h-62,w,3);to(cr,'#ffffff',.35);cr.restore();
    if(vat){const u=this._a('nhan',this.dich=='san'?1:.45);hop(cr,x+2,y+2,w-4,h-4,18);net(cr,C.vang,4,u)}else this.A.set('nhan',0);
    this._o({id:'san',x,y,w,h,ngoaiTab:1,tro:'',nhan:k=>k.loai=='vat'&&!o.tat,tha:k=>H.lam(k.ma)});
    if(o.tat){this.chu(cr,'Mèo đang tắt',x+w/2,y+h/2-26,{co:20,dam:1,can:.5});this.nut(cr,'batlai',x+w/2-60,y+h/2-6,'Bật mèo',()=>H.lam('tat 0'),{w:120,chinh:true,h:36})}
    else for(let i=0;i<n;i++){const cx=x+w*(i+.5)/n+(n==1?20:n==2&&!i?30:0),z=clamp(.27+.12*(o.co[i]-.78),.2,.34),y1=y+h-54;this.meoSong(cr,i,cx,y1,z,{a:this._dangDung(s.dang[i]),ao:s.muon?.[i]||o.do[i]});
      const rong=min(210,w/n-16);this.chu(cr,goi(o,i),cx,y+h-29,{co:14,dam:1,can:.5,rong});this.chu(cr,s.dang[i]||'…',cx,y+h-12,{co:12,can:.5,rong,mau:C.chu,a:.78});this._o({id:'xem'+i,x:cx-80,y:y+h-215,w:160,h:210,bam:()=>{H.lam(`con ${i}`);this.mo('meo')}})}
    // bốn món đồ để chơi với mèo: bấm, hoặc kéo thả vào phòng
    y+=h+16;const G=12,b=(w-G*3)/4,hb=112;['hat','chuot','ngu','can'].forEach((k,j)=>{const X=x+j*(b+G),id='mon-'+k,dang=k=='can'&&s.can,cam=this.giu?.k?.ma==k,u=this._a(id+'~',this.tren==id&&!o.tat?1:0),t=dang?'Cất cần câu':TEN_MON_CHOI[k];this.the(cr,X,y,b,hb);if(dang){hop(cr,X+1.5,y+1.5,b-3,hb-3,17);net(cr,C.vang,3)}bau(cr,X+b/2,y+45,31+u*2);to(cr,dang?C.vang:C.nhat);
      if(!cam){cr.save();cr.translate(X+b/2,y+45-u*3);const z=1+u*.08+(u>0?sin(this.T*9)*.02*u:0);cr.scale(z,z);MON[k](cr,k=='chuot'?this.T*(u>0?6:0)+.4:0);cr.restore()}if(u>0)this.song=this.thuc=true;this.chu(cr,t,X+b/2,y+98,{co:13.5,dam:1,can:.5,a:o.tat?.45:1});
      this._o({id,x:X,y,w:b,h:hb,tat:o.tat,tro:'nam',bam:()=>H.lam(k),keo:()=>({loai:'vat',ma:k,ve:(cr,x,y)=>{cr.translate(x,y);cr.scale(1.25,1.25);MON[k](cr,this.T*7)}})})});
    // hôm nay ngồi máy bao lâu
    y+=hb+16;const hh=178;this.the(cr,x,y,w,hh);this.chu(cr,'Thời gian hoạt động hôm nay',x+22,y+34,{co:13,mau:C.mo});this.chu(cr,dai(g.hom),x+22,y+70,{co:27,dam:1,rong:w*.46});[['Liền một mạch',dai(g.lam)],['Đứng dậy nghỉ',`${g.lan} lần`],['Phiên tập trung',`${g.tt} phiên`]].forEach(([a,b],j)=>{const Y=y+102+j*24;this.chu(cr,a,x+22,Y,{co:12.5,mau:C.mo});this.chu(cr,b,x+w*.42,Y,{co:12.5,dam:1,can:1})});
    const bw=w*.5,bx=x+w-bw-14;cr.save();cr.translate(bx,y+14);veTuan(cr,bw,hh-24,bayNgay(g),C.mo,(cr,s,x,y,co,mo)=>this.chu(cr,s,x,y,{co:11.5,dam:!mo,can:.5,mau:mo?C.mo:C.chu}));cr.restore();return y+hh}

  /* ======================== 2. Mèo ======================== */
  meo(cr,x,y,w){const C=this.C,o=this.o,H=this.H,i=this.i,M=H.M,cam=this.giu?.k,mau=H.mau(i);
    // ba chỗ: con nào đang chọn thì sáng, chỗ trống bấm vào là nuôi thêm
    const G=10,b=(w-G*2)/3;for(let j=0;j<3;j++){const X=x+j*(b+G),id='con'+j,co=j<o.so,c=co&&j==i;if(j>o.so)break;const u=this._a(id+'~',this.tren==id?1:0);
      if(co){hop(cr,X,y,b,58,16);to(cr,c?C.the:C.lom);if(!c&&u>0){hop(cr,X,y,b,58,16);to(cr,C.the,u*.7)}if(c){hop(cr,X+1.25,y+1.25,b-2.5,55.5,15);net(cr,C.vang,2.5)}this.dauMeo(cr,H.mau(j),o.do[j],X+10,y+7,44,44);this.chu(cr,goi(o,j),X+62,y+27,{co:14,dam:1,rong:b-(c&&o.so>1?96:72)});this.chu(cr,TINH[o.tinh[j]].ten,X+62,y+44,{co:12,mau:C.mo,rong:b-72});this._o({id,x:X,y,w:b,h:58,bam:()=>H.lam(`con ${j}`)});
        if(c&&o.so>1){const v=this._a('bocon~',this.tren=='bocon'?1:0);bau(cr,X+b-20,y+20,11);to(cr,C.lom,.4+v*.6);net_(cr,'bo',X+b-20,y+20,v?C.do:C.mo,{s:.72,d:2.2});this._o({id:'bocon',x:X+b-33,y:y+7,w:26,h:26,bam:()=>{H.lam(`bocon ${j}`);this.bao(`${goi(o,j)} đi nghỉ rồi. Nuôi thêm là gặp lại.`)}})}}
      else{hop(cr,X+1,y+1,b-2,56,15);net(cr,C.mo,1.6,.35+u*.4);net_(cr,'them',X+b/2-46,y+29,C.chu,{s:.9,d:2.1,a:.75+u*.25});this.chu(cr,'Nuôi thêm',X+b/2+10,y+34,{co:13.5,dam:1,can:.5,a:.75+u*.25});this._o({id,x:X,y,w:b,h:58,bam:()=>H.lam(`so ${o.so+1}`)})}}
    y+=58+14;
    // con mèo to bên trái, thả đồ hay màu lông vào người nó
    const h=352,pw=min(300,w*.42);this.the(cr,x,y,w,h);const px=x+12,py=y+12,ph=h-24,trong=this.dich=='guong',mac=trong&&cam?.loai=='ao'?cam.ma:cam?.loai=='coi'?'':o.do[i],long=trong&&cam?.loai=='long'?cam.mau:mau;
    this.vungSong=[px,py,pw,ph];cr.save();hop(cr,px,py,pw,ph,14);cr.clip();cr.newPath();cr.rectangle(px,py,pw,ph);to(cr,C.tuong);cr.newPath();cr.rectangle(px,py+ph-76,pw,76);to(cr,C.san);cr.restore();if(['ao','long'].includes(cam?.loai)){hop(cr,px+2,py+2,pw-4,ph-4,12);net(cr,C.vang,4,this._a('nhan2',trong?1:.45))}
    this._o({id:'guong',x:px,y:py,w:pw,h:ph,ngoaiTab:1,tro:o.do[i]?'nam':'',nhan:k=>['ao','long'].includes(k.loai),tha:k=>k.loai=='ao'?H.lam(`mac ${k.ma} ${i}`):k.lam(),keo:o.do[i]?()=>({loai:'coi',ma:o.do[i],ve:(cr,x,y)=>this.dauMeo(cr,mau,o.do[i],x-44,y-44,88,88),ngoai:()=>H.lam(`mac - ${i}`)}):null});
    const cc=this._gt('co',o.co[i]);this.meoSong(cr,i,px+pw/2-12,py+ph-58,this._a('coz',mix(.25,.49,(cc-CO_MIN)/(CO_MAX-CO_MIN))*min(1,pw/290),14),{mau:long,ao:mac});
    this.meoNho(cr,px+24,py+ph-24,.5);this.meoNho(cr,px+pw-27,py+ph-24,.86);this.truot(cr,'co',px+48,py+ph-24,pw-104,o.co[i],(v,xong)=>this._gui(`co ${i}`,v,xong),{a:CO_MIN,b:CO_MAX});
    if(mac&&M.DO[mac]){const t=M.DO[mac].ten,r=this._rong(cr,t,12.5,1)+42,v=this._a('coiao~',this.tren=='coiao'?1:0);hop(cr,px+10,py+10,r,28,14);to(cr,C.the,.94);this.chu(cr,t,px+22,py+28.5,{co:12.5,dam:1});net_(cr,'bo',px+r-5,py+24,v?C.do:C.mo,{s:.66,d:2.3});this._o({id:'coiao',x:px+10,y:py+10,w:r,h:28,bam:()=>H.lam(`mac - ${i}`)})}
    // bên phải: tên, tính, màu lông
    const X=px+pw+22,W=x+w-20-X;let Y=y+20;this.chu(cr,'Tên',X,Y+22,{dam:1});this.oChu(cr,'ten',X+48,Y,W-48,o.ten[i],TEN[o.mau[i]]||'Đặt tên cho mèo',14,t=>H.lam(`ten ${i}`,t));Y+=58;this.chu(cr,'Tính cách',X,Y,{dam:1});Y+=11;
    const L=Object.entries(TINH).filter(([k])=>['luoi','nghich','lon','quan'].includes(k)),tb=(W-8)/2,tinh=this._gt('tinh',o.tinh[i]);L.forEach(([k,t],j)=>{const a=X+(j%2)*(tb+8),b=Y+(j>>1)*42,id='tinh-'+k,c=k==tinh,u=this._a(id+'~',this.tren==id?1:0),v=this._a(id+'c',c?1:0,18);hop(cr,a,b,tb,36,12);to(cr,C.lom);if(v>0){hop(cr,a,b,tb,36,12);to(cr,C.vang,v)}if(u>0&&!c){hop(cr,a,b,tb,36,12);to(cr,C.chu,u*.07)}this.chu(cr,t.ten,a+tb/2,b+23,{co:13,dam:1,can:.5,mau:c?C.trenVang:C.chu,rong:tb-12});this._o({id,x:a,y:b,w:tb,h:36,bam:()=>{this._dat('tinh',k,true);H.lam(`tinh ${k} ${i}`)}})});Y+=98;this.doan(cr,TINH[tinh].ta,X,Y,W,{gian:16});Y+=42;
    const lg=this.chu(cr,'Màu lông',X,Y,{dam:1});if(o.mau[i]!='rieng')this.chu(cr,'kéo thả vào mèo cũng được',X+lg+9,Y,{co:12,mau:C.mo});Y+=9;const so=6,lb=(W-(so-1)*7)/so;[...MAU,'rieng'].forEach((k,j)=>{const a=X+j*(lb+7),id='long-'+k,c=o.mau[i]==k,m=k=='rieng'?o.long[i]?H.mau(i,true):null:k;this._oHinh(cr,id,a,Y,lb,lb,c,()=>m?this.dauMeo(cr,m,'',a+4,Y+4,lb-8,lb-8):net_(cr,'them',a+lb/2,Y+lb/2,C.mo,{s:1.1,d:2.1}),{bam:()=>H.lam(`mau ${i} ${k}`),keo:m?()=>({loai:'long',mau:m,lam:()=>H.lam(`mau ${i} ${k}`),ve:(cr,x,y)=>this.dich!='guong'&&this.dauMeo(cr,m,'',x-40,y-40,80,80)}):null})});Y+=lb+17;this.chu(cr,o.mau[i]=='rieng'?'Của mình: pha ở ngay bên dưới':TEN[o.mau[i]],X,Y,{co:12,mau:C.mo});
    const dt=this.chu(cr,'Độ thân',X,y+h-19,{co:12,mau:C.mo});cr.save();veTim(cr,X+dt+60,y+h-23,16,timLe(o,i));cr.restore();y+=h+14;if(o.mau[i]=='rieng')y=this._phaLong(cr,x,y,w)+14;return this._tuDo(cr,x,y,w)}
  /* cái đầu mèo bằng nét, ở hai đầu thanh kéo cỡ */
  meoNho(cr,x,y,s){net_(cr,'meo',x,y,this.C.chu,{s:s*1.25,d:1.7/s*.8,a:.75})}
  /* ô vuông có hình, chọn được, nhấc lên được */
  _oHinh(cr,id,x,y,w,h,chon,ve,o={}){if(this._khuat(y,h))return void this._o({id,x,y,w,h,...o});const C=this.C,u=this._a(id+'~',this.tren==id?1:0),v=this._a(id+'c',chon?1:0,18);hop(cr,x,y,w,h,12);to(cr,C.lom);if(u>0){hop(cr,x,y,w,h,12);to(cr,C.chu,u*.06)}if(v>0){hop(cr,x,y,w,h,12);to(cr,C.nhat,v);hop(cr,x+1.25,y+1.25,w-2.5,h-2.5,11);net(cr,C.vang,2.5,v)}if(this.giu?.o.id!=id||!this.giu.k)ve();this._o({id,x,y,w,h,tro:o.keo?'nam':'tay',...o})}
  /* pha màu lông cho giống mèo nhà mình */
  _phaLong(cr,x,y,w){const C=this.C,o=this.o,H=this.H,i=this.i,r=o.long[i]||kiemLong(MAC),X=x+20,W=w-40,mang=r.kieu=='khoang',van=r.kieu!='tron',hai=!!r.mat2,
      L=[['nen','Lông',r.nen,1],['m1',mang?'Mảng một':van&&r.kieu=='xiem'?'Mặt, tai':'Vằn',r.m1,van],['m2','Mảng hai',r.m2,mang],['mat','Mắt',r.mat,1],['mat2','Mắt kia',r.mat2,hai]].filter(q=>q[3]),dayKieu=this._rongDay(cr,Object.entries(KIEU),13,12.5).reduce((a,b)=>a+b,6),
      xuong=dayKieu+20+L.reduce((a,q)=>a+this._rong(cr,q[1],12.5)+46,-10)>W,h=xuong?268:226;this.the(cr,x,y,w,h);this.tieuDe(cr,'Pha màu lông',X,y+31,'cho giống con mèo nhà bạn');
    const n=GIONG.length,g=7,b=min(52,(W-(n-1)*g)/n),tenG=GIONG.find(([,q])=>JSON.stringify(kiemLong(q))==JSON.stringify(r))?.[0];let re=null;GIONG.forEach(([t,q],j)=>{const a=X+j*(b+g),id='giong'+j;if(this.tren==id)re=t;this._oHinh(cr,id,a,y+46,b,b,t==tenG,()=>this.anh(cr,'giong|'+j,a+3,y+49,b-6,b-6,(c,w,h)=>H.veLong(c,w,h,q)),{bam:()=>H.lam('long giong',t)})});this.chu(cr,re||tenG||'Tự pha',X,y+46+b+18,{co:12,mau:C.mo});
    let Y=y+46+b+32;const rk=this.day(cr,'kieu',X,Y,Object.entries(KIEU),r.kieu,k=>H.lam('long kieu',k));let a=X+rk+20;if(xuong){a=X;Y+=42}   // cửa sổ hẹp thì mấy chấm màu xuống dòng riêng
    for(const[k,t,m]of L){const id='mau-'+k,u=this._a(id+'~',this.tren==id?1:0);bau(cr,a+13,Y+16,13+u*1.5);to(cr,m);bau(cr,a+13,Y+16,13+u*1.5);net(cr,C.chu,1.4,.35);const r=this.chu(cr,t,a+33,Y+20.6,{co:12.5});this._o({id,x:a,y:Y,w:36+r,h:32,bam:()=>H.chonMau(m,v=>H.lam(`long ${k}`,v))});a+=r+46}
    Y+=46;a=X;for(const[k,t,c]of[['nguc','Ngực trắng',r.nguc],['mom','Mõm trắng',r.mom],['tat','Chân trắng',r.tat],['mat2','Hai mắt hai màu',hai]])a+=this._the2(cr,'co-'+k,a,Y,t,c,()=>H.lam(`long ${k}`))+8;return y+h}
  /* thẻ bật tắt nhỏ */
  _the2(cr,id,x,y,t,c,f,h=30){const C=this.C,w=round(this._rong(cr,t,12.5,1)+26),u=this._a(id+'~',this.tren==id?1:0),v=this._a(id+'c',c?1:0,18);hop(cr,x,y,w,h,h/2);to(cr,C.lom);if(v>0){hop(cr,x,y,w,h,h/2);to(cr,C.vang,v)}if(u>0&&!c){hop(cr,x,y,w,h,h/2);to(cr,C.chu,u*.07)}this.chu(cr,t,x+w/2,y+h/2+4.5,{co:12.5,dam:1,can:.5,mau:c?C.trenVang:C.chu});this._o({id,x,y,w,h,bam:f});return w}
  /* tủ đồ: nhấc bộ nào thả vào mèo là mặc */
  _tuDo(cr,x,y,w){const C=this.C,o=this.o,H=this.H,i=this.i,M=H.M,d=o.do[i],B=[...BO,['toi','Của tôi'],['mu','Mũ']],toi=this.bo=='toi',X=x+20,W=w-40,ds=toi?H.tu.ds:this.bo=='mu'?[]:Object.keys(M.DO).filter(k=>M.DO[k].bo==this.bo),cot=max(5,floor((W+8)/92)),b=(W-(cot-1)*8)/cot,hb=b+20,nghe=trongNhom('do').find(q=>q.do.some(L=>L.includes(d))&&q.it<=o.so);
    const L=[...ds,...toi?['+']:[]],hang=max(1,Math.ceil(L.length/cot)),h=94+(this.bo=='mu'?46:hang*(hb+8))+8;this.the(cr,x,y,w,h);const td=this.tieuDe(cr,'Tủ đồ',X,y+31)+12;
    if(nghe){const r=this._rong(cr,'Diễn thử',12.5,1)+28;this.nut(cr,'nghe',x+w-20-r,y+13,'Diễn thử',()=>H.lam(`thu ${nghe.ma}`),{w:r,h:28,co:12.5,tat:o.tat});this.chu(cr,`${nghe.t}: ${nghe.mt}`,x+w-30-r,y+31,{co:12,mau:C.mo,can:1,rong:W-r-td-18})}else this.chu(cr,'Kéo một bộ thả vào mèo. Muốn cởi thì kéo ra ngoài.',X+td,y+31,{co:12,mau:C.mo});
    let a=X;for(const[k,t]of B)a+=this._the2(cr,'bo-'+k,a,y+46,t,this.bo==k,()=>{this.bo=k;this._vl()})+7;if(toi&&d.startsWith('toi:'))this.nut(cr,'suado',a+4,y+46,'Sửa bộ đang mặc',()=>this.td.mo(d.slice(4)),{h:30,co:12.5});
    if(this.bo=='mu'){a=X;for(const[k,t]of Object.entries(TEN_MU))a+=this._the2(cr,'mu-'+k,a,y+92,t,o.mu==k,()=>H.lam(`mu ${k}`))+7;return y+h}
    const mau=H.mau(i);L.forEach((k,j)=>{const a=X+(j%cot)*(b+8),Y=y+90+floor(j/cot)*(hb+8),id='ao-'+k;if(k=='+')return this._oHinh(cr,id,a,Y,b,hb,false,()=>{net_(cr,'them',a+b/2,Y+b/2,C.mo,{s:1.2,d:2});this.chu(cr,'May đồ mới',a+b/2,Y+hb-9,{co:11.5,can:.5,rong:b-8})},{bam:()=>this.td.mo('')});const c=d==k;
      this._oHinh(cr,id,a,Y,b,hb,c,()=>{this.dauMeo(cr,mau,k,a+5,Y+4,b-10,b-10);this.chu(cr,M.DO[k].ten,a+b/2,Y+hb-9,{co:11.5,can:.5,rong:b-8,dam:c})},{bam:()=>H.lam(c?`mac - ${i}`:`mac ${k} ${i}`),keo:()=>({loai:'ao',ma:k,ve:(cr,x,y)=>this.dich!='guong'&&this.dauMeo(cr,mau,k,x-46,y-46,92,92)})})});return y+h}

  may(...L){return this.td.ve(...L)}

  /* ======================== 3. Nhà cửa ======================== */
  nha(cr,x,y,w){const C=this.C,o=this.o,s=this.s,H=this.H,h=280,san=y+h-34,cam=this.giu?.k?.loai=='mon'?this.giu.k:null,cl=this._gt('coDo',o.size),CAO_={bat:44,thung:66},Lo=this.lo??=Object.fromEntries([...LOAI_CAY,'bat','thung','noi','neu','doi'].map(k=>[k,lamDo(k,1)]));
    const cao=max(150,...s.do.map(q=>Lo[q.ten].cao*cl*1.05)),r=this._a('tyle',min(.62,(h-62)/cao),10),zd=cl*1.05*r;
    // màn hình thu nhỏ: nền, thanh tác vụ, đồ đang bày, mèo đang đứng đâu
    cr.save();hop(cr,x,y,w,h,20);cr.clip();cr.newPath();cr.rectangle(x,y,w,h);to(cr,C.tuong);bau(cr,x+w*.22,y+h+10,w*.42,120);to(cr,'#ffffff',.16);bau(cr,x+w*.78,y+h+20,w*.46,150);to(cr,'#ffffff',.13);for(let j=0;j<3;j++){hop(cr,x+22,y+22+j*50,30,26,6);to(cr,'#ffffff',.4);hop(cr,x+20,y+53+j*50,34,4,2);to(cr,'#ffffff',.4)}cr.newPath();cr.rectangle(x,san,w,34);to(cr,C.san);for(let j=0;j<5;j++){hop(cr,x+w/2-70+j*30,san+8,18,18,5);to(cr,'#ffffff',j?.45:.8)}cr.restore();
    if(cam){hop(cr,x+2,y+2,w-4,h-4,18);net(cr,C.vang,4,this._a('nhan3',this.dich=='manhinh'?1:.45))}else this.A.set('nhan3',0);
    this._o({id:'manhinh',x,y,w,h,ngoaiTab:1,tro:'',nhan:k=>k.loai=='mon',tha:(k,px)=>{this.A.set('mx-'+k.ma,px);H.lam(`dat ${k.ma}`,clamp(px/w,.03,.97))}});
    const mon=k=>this._monNho(cr,k,zd),ghost=k=>(cr,px,py)=>{const tr=this.dich=='manhinh';cr.translate(px,tr?san:py+Lo[k].cao*zd*.5);this._monNho(cr,k,zd)};
    cr.save();hop(cr,x,y,w,h,20);cr.clip();cr.newPath();for(const q of s.do){if(cam?.ma==q.ten)continue;const X=x+this._a('mx-'+q.ten,q.x*w,14,.3),id='do-'+q.ten,L=Lo[q.ten],R=max(16,min(L.rong,q.ten=='doi'?80:70)*zd),u=this._a(id+'~',this.tren==id?1:0);cr.save();cr.translate(X,san-u*4);mon(q.ten);cr.restore();
      this._o({id,x:X-R,y:san-max(30,L.cao*zd),w:R*2,h:max(30,L.cao*zd)+4,tro:'nam',keo:()=>({loai:'mon',ma:q.ten,ve:ghost(q.ten),ngoai:()=>{H.lam(`bo ${q.ten}`);this.bao(`Đã cất ${(TEN_CAY[q.ten]?'cây '+TEN_CAY[q.ten]:TEN_DO[q.ten]).toLowerCase()}`)}}),phim:k=>{const d={Left:-.02,Right:.02}[k];if(d){H.lam(`dat ${q.ten}`,clamp(q.x+d,.03,.97));return true}if(k=='Delete'){H.lam(`bo ${q.ten}`);return true}return false}})}
    if(!o.tat)s.meo.forEach((q,i)=>{const z=.29*o.co[i]*r,ao=o.do[i],H1=z*(ao?540:500),W1=z*480,X=x+clamp(this._a('meox'+i,q*w,5,.4),16,w-16);if(q>-.05&&q<1.05)this.anh(cr,`ngoi|${H.mau(i)}|${ao}`,round(X-W1/2),round(san-H1+2),round(W1),round(H1),(c,w,h)=>veMeoNho(H.M,c,w,h,H.mau(i),ao))});cr.restore();
    if(!s.do.length&&!cam)this.chu(cr,'Kéo một món ở dưới thả lên đây',x+w/2,y+66,{co:15,dam:1,can:.5});y+=h+14;
    // kệ đồ
    const N=[['Đồ của mèo',['bat','thung']],['Cây Tết',LOAI_CAY],['Đồ Tết',['noi','neu','doi']]],hk=168;this.the(cr,x,y,w,hk);const g=8,nn=20,W=w-40,b=(W-g*7-nn*2)/8;let a=x+20;for(const[t,D]of N){this.chu(cr,t,a,y+30,{dam:1,co:13.5});for(const k of D){const id='ke-'+k,co=o.cay==k||o.bay.includes(k),hb=108,X=a;this._oHinh(cr,id,X,y+44,b,hb,co,()=>{this.anh(cr,'mon|'+k,X+6,y+50,b-12,hb-34,(c,w,h)=>veMon(c,w,h,k));this.chu(cr,TEN_CAY[k]||{bat:'Bát ăn',thung:'Thùng',noi:'Nồi bánh',neu:'Cây nêu',doi:'Câu đối'}[k],X+b/2,y+44+hb-10,{co:11.5,can:.5,rong:b-1,dam:co})},
        {bam:()=>LOAI_CAY.includes(k)?H.lam(co?'cay':`cay ${k}`):H.lam(`bay ${k}`),keo:()=>({loai:'mon',ma:k,ve:ghost(k)})});a+=b+g}a+=nn}
    y+=hk+14;const X=x+20,h3=164;this.the(cr,x,y,w,h3);let Y=y+6;Y=this.dong(cr,X,Y,W,'Cỡ của đồ','',(x,y)=>this.truot(cr,'coDo',x-212,y,200,o.size,(v,xong)=>this._gui('coDo',v,xong),{a:CO_MIN,b:CO_MAX}),{h:46});this.ke(cr,X,Y,W);
    Y=this.dong(cr,X,Y,W,'Quây quần ở góc','Cả nhà xếp hàng cạnh cây rồi chơi quanh đó, không đi lung tung.',(x,y)=>this.bat(cr,'goc',x-46,y-12,o.goc,()=>H.lam('goc')),{rong:.8,h:58});this.ke(cr,X,Y,W);this.dong(cr,X,Y,W,'Kéo món trên màn hình thật để dời chỗ cũng được','',(x,y)=>{const t='Xếp lại như cũ',r=this._rong(cr,t,13,1)+28;this.nut(cr,'choDo',x-r,y-16,t,()=>H.lam('choDo'),{w:r,tat:!Object.keys(o.doX).length})},{h:50,rong:.7});return y+h3}
  _monNho(cr,k,z){const L=this.lo[k],rong=max(L.rong,k=='neu'?130:0)+14,W=round(rong*2*z),H=round((L.cao+30)*z);this.anh(cr,'do|'+k,-round(W/2),-H+round(8*z),W,H,(c,w,h)=>{const z=h/(L.cao+30);c.translate(w/2,h-8*z);c.scale(z,z);veCaMon(c,L)})}

  /* ======================== 4. Cài đặt ======================== */
  chinh(cr,x,y,w){const C=this.C,o=this.o,g=this.s.gio,H=this.H,X=x+20,W=w-40,P=(id,L,nay,f,q)=>(x,y)=>this.day(cr,id,x,y-16,L,nay,f,{phai:true,...q}),B=(id,v,f,q)=>(x,y)=>this.bat(cr,id,x-46,y-12,v,f,q);
    /* một thẻ gồm nhiều dòng; chưa biết cao bao nhiêu thì lấy số của lần vẽ trước */
    const the=(id,ten,phu,F)=>{const k='cao-'+id,h=this.R.get(k)||120;this.the(cr,x,y,w,h);this.tieuDe(cr,ten,X,y+31,phu);let Y=F(y+44)+6;if(abs(Y-y-h)>.5){this.R.set(k,Y-y);this.chay=true}y=Y+14},ke=Y=>{this.ke(cr,X,Y,W);return Y};
    the('uu','Mèo hay làm gì','kéo lên là hay gặp, kéo xuống là hiếm',Y=>{Y=this._uuTien(cr,X,Y,W);ke(Y);Y=this.dong(cr,X,Y,W,'Bao lâu bày trò một lần','',P('nhip',NHIP,o.nhip,k=>H.lam(`nhip ${k}`)));ke(Y);return this.dong(cr,X,Y,W,'Cho mèo phá một chút','Thỉnh thoảng cắp con trỏ, nằm chắn chỗ làm, gạt cái cốc vẽ.',B('pha',o.pha,()=>H.lam('pha')))});
    the('mat','Đỡ mỏi mắt','',Y=>{Y=this.dong(cr,X,Y,W,'Rủ bạn nghỉ tay',o.nhac.nghi?'Ngồi liền chừng này phút thì mèo giơ bảng.':'Mèo sẽ không nhắc.',(x,y)=>{this.bat(cr,'nghi',x-46,y-12,o.nhac.nghi,()=>H.lam('nhac nghi'));this.day(cr,'nghiSau',x-60,y-16,NGHI_SAU.map(p=>[p,`${p}`]),o.nghiSau,p=>H.lam('nghiSau',p),{phai:true,tat:!o.nhac.nghi,pad:11})},{rong:.44});ke(Y);
      const coDen=g.coDen&&!g.denMay,D=o.nhac.den&&coDen;Y=this.dong(cr,X,Y,W,'Đèn vàng buổi tối',!g.coDen?'Máy này không cho đổi màu màn hình.':g.denMay?'Máy đang tự bật chế độ màu đêm, mèo để yên.':'Tới giờ mèo kéo dây đèn, màn hình ngả vàng, sáng ra trả lại.',(x,y)=>{this.bat(cr,'den',x-46,y-12,o.nhac.den,()=>H.lam('nhac den'),{tat:!coDen});const t=g.den?'Tắt đèn':'Bật ngay',r=this._rong(cr,t,13,1)+28;this.nut(cr,'denngay',x-60-r,y-16,t,()=>H.lam('den'),{w:r,tat:!coDen})},{rong:.56});
      if(D){Y=this._thanhGio(cr,X,Y,W);Y=this.dong(cr,X,Y,W,'Vàng tới đâu','',P('denMuc',MUC_DEN.map((q,i)=>[i,q[0]]),o.denMuc,i=>H.lam('denMuc',i)),{h:46})}ke(Y);return this.dong(cr,X,Y,W,'Nhắc đi ngủ khi quá 11 giờ đêm','',B('khuya',o.nhac.khuya,()=>H.lam('nhac khuya')))});
    the('nhac','Nhắc việc','mèo giơ bảng, máy hiện thông báo có lời nhắc',Y=>{o.viec.forEach((q,j)=>{Y=this.dong(cr,X,Y,W,tenViec(q),q.g?`Mỗi ngày lúc ${q.g}`:`Còn ${conLai(q.luc-Date.now())}`,(x,y)=>{const id='boviec'+j,u=this._a(id+'~',this.tren==id?1:0);bau(cr,x-16,y,14);to(cr,C.lom,.3+u*.7);net_(cr,'bo',x-16,y,u?C.do:C.mo,{s:.8,d:2.1});this._o({id,x:x-32,y:y-16,w:32,h:32,bam:()=>H.lam(`boviec ${j}`)})},{rong:.8,h:50});ke(Y)});
      if(o.viec.length>=8){this.chu(cr,'Nhiều nhất 8 lời nhắc.',X,Y+26,{co:12.5,mau:C.mo});return Y+40}Y+=12;const ngay=!this.khi;this.oChu(cr,'loi',X,Y,W-(ngay?92:0),this.loi,'Nhắc gì, ví dụ: uống thuốc',42,t=>{this.loi=t;this._vl()});if(ngay)this.oChu(cr,'gio',X+W-82,Y,82,this.gio,'8:30',5,t=>{this.gio=t;this._vl()});Y+=44;this.day(cr,'khi',X,Y,SAU,this.khi,k=>{this.khi=k;this._vl()},{pad:10});
      this.nut(cr,'themviec',X+W-104,Y,'Thêm',()=>{if(ngay&&!kiemGio(this.gio))return this.bao('Giờ viết kiểu 8:30 nhé');ngay?H.lam('viec',{t:this.loi,g:this.gio}):H.lam(`hen ${this.khi}`,this.loi);this.loi=this.gio='';this._vl()},{w:104,chinh:true,bieu:'them'});return Y+42});
    the('tt','Phiên tập trung','',Y=>{const c=g.con>0;return this.dong(cr,X,Y,W,c?`Còn ${conLai(g.con)}`:'Mèo về góc nằm yên cho bạn làm việc','Không bày trò, không nhắc gì. Hết giờ mèo giơ bảng báo.',(x,y)=>{if(c)return this.nut(cr,'thoitt',x-90,y-16,'Thôi',()=>H.lam('tt 0'),{w:90});let a=x;for(const p of[...PHIEN].reverse()){const t=`${p} phút`,r=this._rong(cr,t,13,1)+28;a-=r;this.nut(cr,'tt'+p,a,y-16,t,()=>H.lam(`tt ${p}`),{w:r,tat:o.tat});a-=8}},{rong:.5})});
    the('may','Máy và âm thanh','',Y=>{Y=this.dong(cr,X,Y,W,'Tiếng mèo','Mèo tự im khi bạn họp hay xem phim toàn màn hình.',P('tieng',[[0,'Tắt'],[1,'Nhỏ'],[2,'To']],o.tieng,k=>H.lam('tieng',k)));ke(Y);Y=this.dong(cr,X,Y,W,'Viền trắng quanh mèo','Dễ thấy mèo trên nền tối.',B('vien',o.rim,()=>H.lam('vien')));ke(Y);Y=this.dong(cr,X,Y,W,'Báo pin yếu','Máy chạy pin mà còn 20% thì mèo giơ bảng.',B('pin',o.nhac.pin,()=>H.lam('nhac pin')));ke(Y);
      Y=this.dong(cr,X,Y,W,'Tự chạy khi mở máy','',B('tuchay',H.tuChay(),()=>H.tuChay(true)));ke(Y);Y=this.dong(cr,X,Y,W,'Hiện bảng này mỗi khi mở Mèo nhà','',B('hoi',o.hoi,()=>H.lam('hoi')));ke(Y);
      Y=this.dong(cr,X,Y,W,'Ảnh cả nhà','Lưu vào thư mục Ảnh và chép sẵn để dán vào chat.',(x,y)=>{this.nut(cr,'chup',x-104,y-16,'Chụp',()=>{H.lam('chup');this.bao('Đã chụp, dán vào chat được luôn')},{w:104,bieu:'chup',tat:o.tat});const t='Mở thư mục',r=this._rong(cr,t,13,1)+28;this.nut(cr,'moanh',x-112-r,y-16,t,()=>H.moAnh(),{w:r})});ke(Y);Y=this.dong(cr,X,Y,W,'Báo khi chạy xong một lệnh lâu',H.lenh||'',null,{rong:1});ke(Y);return this.dong(cr,X,Y,W,'Thoát hẳn','Tắt chương trình, mở lại từ danh sách ứng dụng.',(x,y)=>this.nut(cr,'thoat',x-90,y-16,'Thoát',()=>H.thoat(),{w:90,nguy:true}))});
    this.chu(cr,`Mèo nhà ${H.ban}`,x+w/2,y+12,{co:12,can:.5,mau:C.mo});return y+16}
  /* năm nhóm trò, kéo lên kéo xuống. Dưới vạch thì mèo không tự làm */
  _uuTien(cr,x,y,w){const C=this.C,o=this.o,H=this.H,cu=this._gt('uu',{uu:o.uu,vach:o.vach}),k0=this.xep,HANG=58,VACH=34,L=[...cu.uu.slice(0,cu.vach),'|',...cu.uu.slice(cu.vach)],cao=L.map(n=>n=='|'?VACH:HANG),Y=L.map((n,i)=>y+cao.slice(0,i).reduce((a,b)=>a+b,0)),P=tyLe({uu:cu.uu,vach:cu.vach}),dat=(uu,vach,xong)=>{const q={};xepUu(q,uu,vach);if(xong||q.uu.join()!=cu.uu.join()||q.vach!=cu.vach){this._dat('uu',q,xong);if(xong)H.lam('uu',q)}};
    /* đưa nhóm n tới dòng thứ j của danh sách có cả cái vạch */
    const toi=(n,j,xong)=>{const q=this._gt('uu',{uu:o.uu,vach:o.vach}),M=[...q.uu.slice(0,q.vach),'|',...q.uu.slice(q.vach)].filter(v=>v!=n);M.splice(j,0,n);const v=M.indexOf('|');dat(M.filter(v=>v!='|'),v,xong)};
    const ve=(n,j,Y,nhac)=>{const tat=j>L.indexOf('|'),id='nhom-'+n,u=this._a(id+'~',this.tren==id||nhac?1:0),a=tat?.5:1;if(nhac){hop(cr,x-6,Y+6,w+12,HANG-4,14);to(cr,C.bong,.14)}hop(cr,x-6,Y+2,w+12,HANG-4,14);to(cr,nhac?C.the:C.lom,nhac?1:u);if(nhac){hop(cr,x-5,Y+3,w+10,HANG-6,13);net(cr,C.vang,2.5)}chamKeo(cr,x+9,Y+HANG/2,C.mo,.45+u*.5);
      const X=x+26,Yi=Y+8,z=42;hop(cr,X,Yi,z,z,12);to(cr,C.tuong,a);if(n=='tet')this.anh(cr,'nh-tet',X+3,Yi+3,z-6,z-6,(c,w,h)=>veMon(c,w,h,'dao'),a);else if(n=='la'){cr.save();hop(cr,X,Yi,z,z,12);cr.clip();cr.translate(X+21,Yi+25);cr.scale(.3,.3);diaBay(cr,0);cr.restore()}else if(n=='nhau'){this.dauMeo(cr,'trang','',X+1,Yi+6,27,27,a);this.dauMeo(cr,'muop','',X+16,Yi+13,27,27,a)}else this.dauMeo(cr,H.mau(0),n=='do'?'banpho' in H.M.DO?'banpho':Object.keys(H.M.DO)[0]:'',X+3,Yi+3,z-6,z-6,a);
      this.chu(cr,NHOM.find(q=>q[0]==n)[1],X+z+14,Y+26,{co:13.5,dam:1,a});this.chu(cr,TA_NHOM[n],X+z+14,Y+43,{co:12,mau:C.mo,a,rong:w-z-170});const i=cu.uu.indexOf(n),p=this._a(id+'p',P[i],9,.3),R=x+w-8;if(tat)this.chu(cr,'nghỉ',R,Y+34,{co:12.5,can:1,mau:C.mo});else{hop(cr,R-112,Y+26,66,6,3);to(cr,C.ke);hop(cr,R-112,Y+26,max(6,66*p/60),6,3);to(cr,C.vang);this.chu(cr,`${round(p)}%`,R,Y+34,{co:13,dam:1,can:1})}};
    L.forEach((n,j)=>{const Yj=this._a('hang-'+n,Y[j]-y,16,.3)+y;if(n=='|'){const t='dưới vạch này mèo không tự làm',r=this._rong(cr,t,12,0)/2+14,m=x+w/2,l=Yj+VACH/2;for(const[a,b]of[[x,m-r],[m+r,x+w]])for(let v=a;v<b-3;v+=11){hop(cr,v,l-1,6,2,1);to(cr,C.mo,.5)}this.chu(cr,t,m,l+4,{co:12,can:.5,mau:C.mo});return}
      if(k0?.n==n)return;ve(n,j,Yj);this._o({id:'nhom-'+n,x:x-6,y:Yj+2,w:w+12,h:HANG-4,tro:'nam',nam:(px,py)=>{const d=py-Yj;this.xep={n,y:Yj-y};return{di:(a,b)=>{const t=clamp(b-d-y,-10,cao.reduce((a,b)=>a+b,0)-HANG+10);this.xep={n,y:t};const M=L.filter(v=>v!=n);let j=0,c=0;for(const v of M){const h=v=='|'?VACH:HANG;if(t+HANG/2>c+h/2+(HANG-h)/4)j++;c+=h}toi(n,j,false)},tha:()=>{this.A.set('hang-'+n,this.xep.y);this.xep=null;const q=this._gt('uu',cu);dat(q.uu,q.vach,true)}}},phim:k=>{const d={Up:-1,Down:1}[k];if(!d)return false;toi(n,clamp(j+d,0,L.length-1),true);return true}})});
    if(k0){const j=L.indexOf(k0.n);this.A.set('hang-'+k0.n,k0.y);ve(k0.n,j,y+k0.y,true);this.chay=true}return y+cao.reduce((a,b)=>a+b,0)}
  /* từ mấy giờ tới mấy giờ: kéo mặt trăng, mặt trời trên thanh một ngày, từ trưa hôm nay tới trưa mai */
  _thanhGio(cr,x,y,w){const C=this.C,o=this.o,H=this.H,a=x+16,W=w-32,Y=y+34,cho=g=>a+((g+12)%24)/24*W,gio=px=>(round(clamp((px-a)/W,0,23/24)*24)+12)%24,tu=this._gt('denTu',o.denTu),den=this._gt('denDen',o.denDen);hop(cr,a,Y-4,W,8,4);to(cr,C.ke);const A=this._a('dt',cho(tu),20,.3),B=this._a('dd',cho(den),20,.3);if(B>A){hop(cr,A,Y-4,B-A,8,4);to(cr,C.vang)}else{hop(cr,A,Y-4,a+W-A,8,4);to(cr,C.vang);hop(cr,a,Y-4,B-a,8,4);to(cr,C.vang)}
    for(const g of[12,18,0,6]){const X=cho(g);this.chu(cr,`${g}`,X,Y+31,{co:11,can:.5,mau:C.mo})}
    for(const[k,g,X,ten]of[['denTu',tu,A,'bật'],['denDen',den,B,'tắt']]){const u=this._a(k+'~',this.tren==k||this.giu?.o.id==k?1:0);bau(cr,X,Y+1.5,14+u*1.5);to(cr,C.bong,.16);bau(cr,X,Y,14+u*1.5);to(cr,C.num);k=='denTu'?matTrang(cr,X+1,Y,7,'#6c7fd8'):matTroi(cr,X,Y,4.6,'#f0a020');this.chu(cr,`${ten} ${g} giờ`,X,Y-21,{co:12,dam:1,can:.5});
      const doi=(v,xong)=>{if(v==(k=='denTu'?this._gt('denDen',o.denDen):this._gt('denTu',o.denTu)))return;this._dat(k,v,xong);if(xong)H.lam(k,v)};this._o({id:k,x:X-18,y:Y-18,w:36,h:36,tro:'keo',nam:()=>({di:px=>doi(gio(px),false),tha:()=>doi(this._gt(k,g),true)}),phim:q=>{const d={Left:-1,Right:1,Down:-1,Up:1}[q];if(!d)return false;doi((g+d+24)%24,true);return true}})}return y+78}

  /* ======================== chuột, phím ======================== */
  _tim(x,y,f=()=>true){for(let i=this.ds.length-1;i>=0;i--){const o=this.ds[i];if(o.w>0&&o.h>0&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h&&f(o))return o}return null}
  _re(){const o=this.giu?this.giu.o:this._tim(this.mx,this.my),id=o?.id??null;if(id!=this.tren){this.tren=id;this._vl()}this.H.tro(this.giu?.k||this.xep?'cam':!o||o.tat?'':o.tro??'tay')}
  /* đang cầm một món: nó đi theo tay, hơi nghiêng theo đà. Buông ra chỗ không nhận thì bay về chỗ cũ */
  _dangCam(cr){const g=this.giu,b=this.veCho;if(g?.k){const n=this._a('nghieng',clamp((this.mx-(this.cu_??this.mx))/18,-.25,.25),10);this.cu_=this.mx;cr.save();cr.save();cr.translate(this.mx,this.my);cr.rotate(n);cr.translate(-this.mx,-this.my);g.k.ve(cr,this.mx,this.my);cr.restore();cr.restore();this.chay=true}
    else if(b){b.t+=this.dt/.2;const u=min(1,b.t),e=1-(1-u)**3;cr.save();b.k.ve(cr,mix(b.x,b.x0,e),mix(b.y,b.y0,e));cr.restore();this.chay=true;if(u>=1)this.veCho=null}}
  xuong(x,y){this.mx=x;this.my=y;this.dungLuc=this.T;this.bangPhim=false;this.H.thoiNhap?.();const o=this._tim(x,y);if(!o||o.tat){this.tieu=null;return}this.tieu=o.id;this.giu=o.nam?{o,...o.nam(x,y)}:{o,x0:x,y0:y,k:null};this._vl()}
  di(x,y){this.mx=x;this.my=y;this.dungLuc=this.T;const g=this.giu;if(g){if(g.di)g.di(x,y);else if(!g.k&&g.o.keo&&hypot(x-g.x0,y-g.y0)>6){g.k=g.o.keo();this.cu_=x}if(g.k)this.dich=this._tim(x,y,o=>!!o.nhan?.(g.k))?.id??null;this._vl()}this._re();if(this.vungSong)this.H.veLai()}   // chỉ có mắt mèo nhìn theo
  len(x,y){this.di(x,y);const g=this.giu;this.giu=null;this.dich=null;if(!g)return;if(g.di)g.tha?.(x,y);else if(g.k){const d=this._tim(x,y,o=>!!o.nhan?.(g.k));if(d)d.tha(g.k,x-d.x0,y-d.y0);else if(g.k.ngoai)g.k.ngoai(x,y);else this.veCho={k:g.k,x,y,x0:g.x0,y0:g.y0,t:0}}else if(this._tim(x,y)?.id==g.o.id&&!g.o.tat)g.o.bam?.();this._re();this._vl()}
  /* mất chuột giữa chừng (cửa sổ khác nhảy ra): coi như chưa cầm gì */
  huy(){const g=this.giu;this.giu=null;this.dich=null;this.xep=null;if(g?.di)g.tha?.(this.mx,this.my);this._vl()}
  ra(){if(this.giu)return;this.mx=this.my=-99;this.tren=null;this._vl()}
  lan(d){const q=this.cuon[this.trang];if(!q||this.hoi_)return;q.d=clamp(q.d+d,0,max(0,q.h-this.H_));this._vl()}
  /* k: Tab, STab, Enter, Left, Right, Up, Down, PageUp, PageDown, Home, End, Escape, Delete. Trả về true là đã dùng phím này */
  phim(k){this.dungLuc=this.T;if(k=='Escape'){if(this.hoi_){const f=this.hoi_.nut[0][2];this.hoi_=null;this.tieu=null;f();this._vl();return true}if(this.trang=='may'){this.td.thoat();return true}}
    const L=this.ds.filter(o=>!o.tat&&!o.ngoaiTab&&(o.bam||o.phim||o.nam));this._vl();
    if(k=='Tab'||k=='STab'){const V=[...L.filter(o=>o.id.startsWith?.('muc-')),...L.filter(o=>o.id=='tat'),...L.filter(o=>!o.id.startsWith?.('muc-')&&o.id!='tat')],i=V.findIndex(o=>o.id==this.tieu),n=V[(i+(k=='Tab'?1:-1)+V.length+(i<0&&k=='STab'?1:0))%V.length];this.bangPhim=true;this.tieu=n?.id??null;if(n&&n.x0>BEN&&!this.hoi_){const q=this.cuon[this.trang];if(n.y0<20)q.d+=n.y0-20;else if(n.y0+n.h0>this.H_-20)q.d+=min(n.y0-20,n.y0+n.h0-this.H_+20);q.d=clamp(q.d,0,max(0,q.h-this.H_))}return true}
    const o=L.find(o=>o.id==this.tieu);if(o){if(k=='Enter'&&o.bam){this.bangPhim=true;o.bam();return true}if(o.phim?.(k)){this.bangPhim=true;return true}}
    const d={PageUp:-this.H_*.8,PageDown:this.H_*.8,Up:-60,Down:60,Home:-1e6,End:1e6}[k];if(d){this.lan(d);return true}return false}
}
