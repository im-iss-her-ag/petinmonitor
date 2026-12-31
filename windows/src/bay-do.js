// Một món đồ bày trên sàn: cây Tết, nồi bánh, cây nêu, câu đối, bát ăn, thùng. Cùng việc với lớp MonDo trong chinh.js của bản Ubuntu.
// Hình vẽ và cách động đậy nằm ở cay.js, tet.js, nhacua.js. Mỗi lớp vẽ một lần, giao cho Rust (src/ghep.rs) giữ; mỗi khung hình ở đây chỉ tính xem lớp nào xoay, dời, mờ tới đâu.
const {min,max,abs,cos,sin,floor,hypot}=Math;
export const MA_MON=1e6;   // mã cửa sổ của các món bày bắt đầu từ đây, khỏi lẫn với đồ vật của các trò
let so=0;
export class MonDo {
  constructor(nha,L){this.nha=nha;this.L=L;this.s=L.s;this.id=MA_MON+so++*2;this.ra=0;this.mo=this.den=255;this.nghi=this.dung=0;this.khuat=false;this.K=0;this.cu=0}
  bo(){this._keo=null;may.monBo(this.id);if(this.L.iBuom!=null)may.monBo(this.id+1)}
  /* chỉ chạy đủ khung hình khi vừa có ai đụng vào; đung đưa vì gió thì thưa hơn cũng đủ, đỡ tốn máy */
  get nhanh(){return!this.khuat&&(this.dung>0&&this.L.dong||!!this._keo||this.mo!=this.den)}
  get vua(){return!this.khuat&&(this.L.vua||this.L.dong)}
  /* con trỏ có nằm trên món này không */
  _tren(m){const d=this.L,s=this.s;return(d.o_re?[d.o_re]:d.khung).some(q=>m.x>d.x+q[0]*s&&m.x<d.x+q[2]*s&&m.y>d.y+q[1]*s&&m.y<d.y+4)}
  buoc(dt,yen){const n=this.nha,d=this.L,s=this.s,m=n._mouse,vx=(m.x-(this.mx??m.x))/max(dt,.004);this.mx=m.x;this.nghi-=dt;this.dung-=dt;
    if((this.ra-=dt)<0){this.ra=.4;if(!this._keo)n._choDo(this);this.khuat=n._phu(n._prim);const c=d.cao*s;this.che=[.25,.7].some(k=>d.khung.some(q=>n._topAt(d.x+(q[0]+q[2])/2*s,d.y-c*k)))}   // che: phía sau đang có cửa sổ
    if(this.khuat){if(!this.an){this.an=true;may.monAn(this.id);if(d.iBuom!=null)may.monAn(this.id+1)}return}this.an=false;this._cam(m);
    // có cửa sổ phía sau thì không bắt chuột: rê tới là mờ đi, bấm xuyên qua được. Trên nền trống thì bấm để nghịch, kéo để dời
    const o=this._tren(m);this.den=o&&this.che&&!this._keo?56:255;if(this.mo!=this.den)this.mo=this.mo<this.den?min(this.den,this.mo+dt*1100):max(this.den,this.mo-dt*1100);
    if(d.rung){if(o&&!this._keo&&abs(vx)>1500&&this.nghi<0){this.nghi=.7;this.dung=2.5;d.rung(.7,vx<0?-1:1,2);n.am('la',.5)}   // chuột lia nhanh qua thì lá rung
      for(const{pet:{cat:c}}of n.meo)if(this.nghi<0&&['air','held'].includes(c.s)&&abs(c.X-d.x)<(d.ten=='cay'?76:30)*s&&c.Y>d.y-(d.cao-46)*s&&c.Y-50*s<d.y-90*s&&hypot(c.vx||0,c.vy||0)>160){this.nghi=.6;this.dung=2.5;d.rung(1.4,(c.vx||0)<0?-1:1,6);n.am('la')}}   // mèo bay trúng
    d.buoc(dt,yen);
    // đang đụng vào thì vẽ theo màn hình; gió nhẹ thì khoảng 24 lần một giây
    this.cu+=dt;if(this.K==may.k&&!this.nhanh&&this.mo==this.den&&this.cu<.04)return;this.cu=0;this._ve()}
  _ve(){const d=this.L,K=may.k,k=this.s*K,moi=this.K!=K;this.K=K;const X=floor(d.x*K),Y=floor(d.y*K),A=[],B=[],W=[];
    for(let i=0;i<d.lop.length;i++){const q=d.lop[i],t=d.tt[i],bu=i===d.iBuom;
      if(q.ve&&(t.ban||moi)&&!t.an){t.ban=false;(this.co??=new Set).add(i);may.monLop(this.id+(bu?1:0),bu?0:i,q.o,k,cr=>q.ve(cr,t))}else if(moi)this.co?.delete(i);
      // phép dời hình của lớp này = của lớp mẹ nhân với của riêng nó (xoay, co quanh `goc` rồi dời)
      const P=q.cha<0?null:W[q.cha];if(t.an||q.cha>=0&&!P){W.push(null);continue}
      const[a,b]=q.goc,c=cos(t.g),s=sin(t.g),m0=c*t.kx,m1=s*t.kx,m2=-s*t.ky,m3=c*t.ky,m4=a+t.x-m0*a-m2*b,m5=b+t.y-m1*a-m3*b;
      const M=P?[P[0]*m0+P[2]*m1,P[1]*m0+P[3]*m1,P[0]*m2+P[2]*m3,P[1]*m2+P[3]*m3,P[0]*m4+P[2]*m5+P[4],P[1]*m4+P[3]*m5+P[5],P[6]*t.mo]:[m0,m1,m2,m3,m4,m5,t.mo];W.push(M);
      if(q.ve&&this.co?.has(i))(bu?B:A).push(bu?0:i,M[0]*k,M[1]*k,M[2]*k,M[3]*k,M[4]*k,M[5]*k,M[6])}
    const mo=floor(this.mo);may.monVe(this.id,X,Y,!!this.che,mo,A);if(d.iBuom!=null){if(B.length)may.monVe(this.id+1,X,Y,true,mo,B);else may.monAn(this.id+1)}}

  /* ---------- tay cầm: bấm xuống (nha.bam), kéo, thả ---------- */
  bam(m){this._keo={x:m.x,x0:this.L.x,cu:m.x};this.dung=2.5}
  _cam(m){const k=this._keo,n=this.nha,o=n._opt,ten=this.L.ten;if(!k)return;
    if(m.nut){if(!k.keo&&abs(m.x-k.x)<8)return;k.keo=true;const a=n._mons[n._prim];this.L.keo(m.x-k.cu);k.cu=m.x;o.doX[ten]=max(0,min(1,(k.x0+m.x-k.x-a.wx)/a.ww));n._choDo(this);if(ten=='cay')for(const q of n._do)if(q.L.ten=='doi'&&o.doX.doi==null)n._choDo(q);return}
    this._keo=null;this.dung=2.5;if(k.keo){n._save();n._veGoc();return}
    this.L.bam(k.x<this.L.x?1:-1);if(ten=='bat')n.hat();else n.am({cay:'la',noi:'xeo',neu:'chuong',doi:'giay',thung:'giay'}[ten])}
}
