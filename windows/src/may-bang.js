// Bảng mèo trên Windows: nối bang.js (dùng chung với bản Ubuntu, tự vẽ hết) với cái khung cửa sổ trong src/bang.rs.
import {Bang,RONG,CAO,RONG_NHO,CAO_NHO} from './bang.js';
import {trangThai} from './dieu-khien.js';
import {lamLong} from './long.js';
import {veMeoNho} from './ve-nho.js';

/* một tệp người dùng đưa vào Tiệm may, xem đầu tệp may-do.js */
const tep=f=>({ten:f.split(/[\\/]/).at(-1),hinh:()=>may.tepHinh(f),chu:()=>may.tepChu(f)});

export class MayBang{
  constructor(nha){this.nha=nha;this.cu='';this.t=1;this.k=0;this.xong=null;const M=nha.M,khoa=(k,w,h)=>`${k}#${w.toFixed(1)}x${h.toFixed(1)}`;
    this.B=new Bang({M,phong:'UI',mau:(i,rieng)=>rieng?nha._tenLong[i]:nha._ma(i),lam:(ma,v)=>nha.chon(ma,v),veLai:()=>may.bangVeLai(),tro:k=>{if(k!==this.tro){this.tro=k;may.bangTro(k)}},xa:()=>!may.bangDangDung(),
      coAnh:(k,w,h)=>may.hinhCo(khoa(k,w,h)),anh:(cr,k,x,y,w,h,ve,a=1)=>{const q=khoa(k,w,h);if(!cr.hinh(q,x,y,w,h,a)){may.hinhCat(q,w,h,this.k,cr=>ve(cr,w,h));cr.hinh(q,x,y,w,h,a)}},
      veLong:(cr,w,h,q)=>{M.MAU.tam=lamLong(q);veMeoNho(M,cr,w,h,'tam','',{mat:true});delete M.MAU.tam},
      nhap:q=>{this.xong=q.xong;may.bangNhap(q.x,q.y,q.w,q.h,q.v||'',q.goi||'',q.dai)},thoiNhap:()=>this.goXong(true),chonMau:(m,xong)=>{this.mauXong_=xong;may.bangMau(m)},
      tu:nha._tu,moTep:(loai,xong)=>{this.tepXong=xong;may.tepMo(loai=='hinh')},luuTep:(ten,chu,xong)=>{this.luuXong=xong;may.tepLuu(ten,chu)},nenHinh:(...L)=>may.nenHinh(...L),
      tuChay:doi=>doi?may.datTuChay(!may.tuChay()):may.tuChay(),moAnh:()=>may.moAnh(),thoat:()=>may.thoat(),ban:may.ban,lenh:'Thêm vào sau lệnh, ví dụ:  npm run build & meo-nha.exe nhac "Build xong"'})}
  mo(trang){if(trang)this.B.mo(trang);this.t=1;may.bangMo(RONG,CAO,RONG_NHO,CAO_NHO)}
  /* sắp vẽ một khung: lần này chỉ cần vẽ lại ô nào, null là cả bảng; moi: tờ giấy còn trắng. Mỗi giây hỏi thăm mấy con mèo một lần */
  vung(W,H,k,dt,toi,moi){if((this.t+=dt)>=1){this.t=0;const s=trangThai(this.nha),c=JSON.stringify(s);if(c!==this.cu){this.cu=c;this.B.nhan(s)}}if(moi||k!=this.k){this.k=k;this.B._vl()}return this.B.canVe(W,H,toi)}
  /* vẽ khung đó lên tờ giấy; trả về bao nhiêu giây nữa vẽ tiếp */
  ve(cr,W,H,dt,toi){const r=this.B.ve(cr,W,H,dt,toi);return r==null?1-this.t:Math.min(r,1)}
  /* vừa có lệnh: xem lại ngay */
  moi(){this.t=1;may.bangVeLai()}
  chuot(v,x,y){const B=this.B;[()=>B.di(x,y),()=>B.xuong(x,y),()=>B.len(x,y),()=>B.ra(),()=>B.huy(),()=>{this.goXong(true);B.lan(y)}][v]()}
  phim(k){if(!this.B.phim(k)&&k=='Escape')this.dong()}
  /* người dùng muốn đóng bảng: đang may dở thì bang.js hỏi đã */
  dong(){this.goXong(true);this.B.muonDong(()=>may.bangDong())}
  /* mấy tệp vừa chọn trong hộp của Windows (không chọn gì thì trống), hay vừa thả vào bảng */
  tep(L,tha){const f=this.tepXong;if(!tha)this.tepXong=null;if(L.length)tha?this.B.nhanTep(L.map(tep)):f?.(L.map(tep))}
  /* ok: lưu được hay không, null là người dùng thôi */
  luu(ok){const f=this.luuXong;this.luuXong=null;if(ok!=null)f?.(ok)}
  /* ô gõ đóng lại; nhan: nhận chữ hay thôi */
  goXong(nhan){const f=this.xong;if(!f)return;this.xong=null;const t=may.bangLayChu();this.B.hetNhap();if(nhan&&t!=null){f(t);this.moi()}}
  mauXong(v){const f=this.mauXong_;this.mauXong_=null;f?.(v)}
}
