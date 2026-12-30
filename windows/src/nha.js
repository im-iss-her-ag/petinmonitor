// Nối mấy con mèo với màn hình Windows. Cùng việc với chinh.js của bản Ubuntu. Nha: phần dùng chung (cửa sổ, biểu tượng, chuột, nhịp vẽ, menu). Con: từng con mèo.
// Mọi thứ của Windows đi qua `may` (viết bằng Rust, src/may.rs). Ở đây toạ độ là điểm ảnh lô-gic: điểm ảnh thật chia cho may.k (150% thì k = 1,5).
import {makeCat} from 'meo';
import {tao} from 'hinh2d';
import {SuKien,Vat,SU,MUC,MU_TEN,SO_QUA,docKho} from 'sukien';
import {Bay,TINH,TRO,PHA} from 'choi';

const {min,max,abs,PI,sin,cos,floor,ceil,round}=Math,M2=globalThis.MEO2D;
const FXW=340,FXH=320;
const MAU=['den','trang','tamthe','muop','xam'],DAU=['den','trang','tamthe'],CO=[.55,.78,1.15];   // màu lông, màu lúc đầu của ba con, ba cỡ
const TEN={den:'Đen',trang:'Trắng',tamthe:'Tam thể',muop:'Mướp',xam:'Xám tro'};

/* ======================== một con mèo ======================== */
class Con {
  constructor(nha,i){
    const env={id:i,tinh:()=>TINH[nha._opt.mau[i]],idle:()=>may.nghi(),mats:w=>nha._matsOf(w),mouse:nha._mouse,surf:o=>nha._surf(o,this),plats:()=>nha._plats(this),floorAt:x=>({kind:'floor',m:nha._monAt(x,this.pet.cat.Y)}),bounds:()=>nha._bounds(),dropAt:(x,y)=>nha._dropAt(x,y,this),ban:()=>nha.meo.filter(m=>m!=this).map(m=>m.pet.cat)};
    this.nha=nha;this.i=i;this.nhip=0;this.no=1;this.gia=1;this._stripAt=1;this._miss=0;this.pet=makeCat(env,nha._opt);this.ve=tao(M2,'beo');
    // rơi từ trên xuống, chọn chỗ chưa có con nào
    const m=nha._mons[nha._prim],c=this.pet.cat,ban=nha.meo.map(q=>q.pet.cat.X);let x=0,xa=-1;for(let k=0;k<8;k++){const q=m.x+m.width*(.2+.6*Math.random()),d=min(1e4,...ban.map(b=>abs(b-q)));if(d>xa){xa=d;x=q}}c.X=x;c.Y=m.y+m.height*.45;
  }
  bo(){this._drag=null;may.bo(this.i)}

  /* nghĩ và di chuyển, chưa vẽ */
  buoc(dt){
    this.gia+=dt;this.pet.tick(dt);this._strip(dt);const c=this.pet.cat,full=this.nha._phu(this.nha._monAt(c.X,c.Y))&&c.s!='held';this.khuat=full||c.hide||c.s=='dien'&&!!c.dien.an;
    if(this.khuat){may.an(this.i);this.cho=false}else{this.cho=!this._k||this.gia>.0125;if(this._k){this._doi();may.hien(this.i)}this._xep()}
    this.nhip=full?2:this.pet.pace}
  _strip(dt){const c=this.pet.cat;this._stripAt-=dt;if(this._stripAt<=0&&!c.hide&&c.on&&c.on.kind=='mat'){this._stripAt=1;this._lookStrip(c.on)}}

  /* tính dáng rồi vẽ lại một khung vừa khít quanh mèo; giữa hai lần vẽ chỉ dời khung đi theo */
  hoa(){
    const c=this.pet.cat,S=this.pet.S,K=may.k,k=this._k=this.ve.khung(c,S,min(.1,this.gia),this.nha._mouse);this.gia=0;this.cho=false;
    const r=this.nha._opt.rim?2:1,L=floor((c.X+k.b[0]-r)*K),T=floor((c.Y+k.b[1]-r)*K),W=ceil((c.X+k.b[2]+r)*K)-L,H=ceil((c.Y+k.b[3]+r)*K)-T,z=k.z*K;this.ox=L-c.X*K;this.oy=T-c.Y*K;
    may.ve(this.i,L,T,W,H,cr=>{
      if(c.s=='nest'){cr.rectangle(0,0,W,max(0,-(c.cut||0)*S*K-this.oy));cr.clip()}
      // đang diễn mà có chỗ che (thùng, cổng): chỉ thấy phần từ độ cao này tới độ cao kia
      const cat=c.s=='dien'?c.dien.cat:null;if(cat!=null){const[a,b]=typeof cat=='number'?[-1e9,cat]:cat,y0=max(0,min(H,a*K-T)),y1=max(0,min(H,b*K-T));cr.rectangle(0,y0,W,y1-y0);cr.clip();cr.newPath()}
      cr.translate(-this.ox,-this.oy);cr.scale(z,z);if(k.rot){cr.translate(0,k.tam);cr.rotate(k.rot);cr.translate(0,-k.tam)}cr.scale(k.lat,1);
      const phu=c.phu||[],T1=this.nha._gio;for(const q of phu)if(q.sau){cr.save();q.ve(cr,k.p,T1);cr.restore()}
      M2.cairo(cr,'beo',k.p,{mau:this.nha._opt.mau[this.i],lat:k.lat,vien:this.nha._opt.rim?1/k.z:0,net:max(2.6,.85/z),h:max(8.5,min(11,2/z))});
      for(const q of phu)if(!q.sau){cr.newPath();q.ve(cr,k.p,T1)}for(const q of c.mon||[]){cr.newPath();q.ve(cr,k.p)}});
    this._doi()}
  _doi(){const c=this.pet.cat,K=may.k;may.doi(this.i,round(c.X*K+this.ox),round(c.Y*K+this.oy));
    const L=this.pet.fx();if(L.length){const x=floor((c.X-FXW/2)*K),y=floor((c.Y-FXH+60)*K);may.veFx(this.i,x,y,ceil(FXW*K),ceil(FXH*K),cr=>{cr.scale(K,K);this._paintFx(cr,L)})}else if(this._hadFx)may.tatFx(this.i);this._hadFx=L.length>0}

  /* trước hay sau cửa sổ nào: 'tren' ngay trên một cửa sổ, 'day' dưới mọi cửa sổ, 'dau' trên hết */
  _xep(){
    const c=this.pet.cat,o=c.on||c.inside||(c.s=='climb'?c.tgt:null)||(c.home?{kind:'in',win:c.home}:null);
    if(o&&o.win&&(o.kind=='in'||o.kind=='mat'||c.on)&&this.nha._cua(o.win))return may.xep(this.i,'tren',o.win);
    if(o&&o.kind=='icon'&&c.on)return may.xep(this.i,'day',0);
    may.xep(this.i,'dau',0)}

  /* đang đứng trên một mặt phẳng thì thỉnh thoảng nhìn lại dải nhỏ hai bên chân: nội dung cuộn đi thì mèo rơi */
  _lookStrip(on){const nha=this.nha,c=this.pet.cat,S=this.pet.S,K=may.k,f=nha._surf(on,this);if(!f||f.hidden||f.covered)return;const m=nha._mons[nha._monAt(c.X,c.Y)],y=floor(f.y-3),x0=floor(max(f.x0+4,c.X-150*S,m.x)),x1=floor(min(f.x1-4,c.X+150*S,m.x+m.width)),w=x1-x0;if(w<40||y<m.y+6||y>m.y+m.height-6)return;
    may.dai(this.i,round(x0*K),round((y-5)*K),round(w*K),ceil(10*K),(c.X-x0)*K,62*S*K);this._nhinDai=on}
  daiXong(phan){const on=this._nhinDai,nha=this.nha;this._nhinDai=null;if(!on||this.pet.cat.on!=on||phan<0)return;
    if(phan<.35){if(++this._miss>=2){this._miss=0;on.gone=true;nha._mats=nha._mats.filter(o=>o.id!=on.id||o.win!=on.win);nha.lookSoon()}else this._stripAt=.15}else this._miss=0}

  /* ---------- chuột ---------- */
  nhan(x,y){this._drag={x,y,moved:false}}
  luot(x,y){const m=this.nha._mouse;if(!this._drag){this.pet.rub(min(40,Math.hypot(x-(this._mx??x),y-(this._my??y))));if(this.nhip>1){this.nhip=1;this.nha._nhanh()}this._mx=x;this._my=y;return}
    if(!this._drag.moved&&abs(x-this._drag.x)+abs(y-this._drag.y)>6){this._drag.moved=true;m.x=x;m.y=y;this.pet.grab();this.nha.lookSoon();this.nha._wake()}}
  tha(x,y){const d=this._drag;if(!d)return;this._drag=null;if(d.moved){const m=this.nha._mouse;m.x=x;m.y=y;this.pet.release()}else this.pet.poke();this.nha._wake()}

  /* ---------- tim, sao, chữ, chữ z ---------- */
  _paintFx(cr,L){
    const c=this.pet.cat,S=this.pet.S,ox=c.X-FXW/2,oy=c.Y-FXH+60,rgb=(h,a=1)=>cr.setSourceRGBA((h>>16)/255,(h>>8&255)/255,(h&255)/255,a);
    for(const f of L){const u=f.life/f.max,al=max(0,min(1,(1-u)*2.4));cr.save();
      if(f.t=='b'){const k=min(1,u*12),z=max(.8,min(1.3,S));cr.translate(FXW/2+(c.mid?.[0]||0),FXH-60-(c.top||60)-14*z);cr.scale(k*z,k*z);cr.setFontSize(13);const w=cr.textExtents(f.s).width+20;if(w<=20){cr.restore();continue}cr.newPath();const r=12;cr.arc(w/2-r,0,r,-PI/2,PI/2);cr.arc(-w/2+r,0,r,PI/2,PI*1.5);cr.closePath();rgb(0xffffff,al);cr.fillPreserve();rgb(0x2a2c31,al);cr.setLineWidth(2);cr.stroke();cr.moveTo(-w/2+10,4.6);cr.showText(f.s);cr.restore();continue}
      cr.newPath();cr.translate(f.x-ox,f.y-oy);
      if(f.t=='h'){cr.rotate(f.a);const s=f.s*min(1,u*8);cr.moveTo(0,s*.9);cr.curveTo(-s*1.7,-s*.3,-s*.7,-s*1.35,0,-s*.45);cr.curveTo(s*.7,-s*1.35,s*1.7,-s*.3,0,s*.9);rgb(0xffffff,al);cr.setLineWidth(3);cr.strokePreserve();rgb(0xe8a92c,al);cr.fill()}
      else if(f.t=='s'){cr.rotate(f.a);for(let i=0;i<8;i++){const r=i%2?f.s*.38:f.s,a=i*PI/4;cr.lineTo(cos(a)*r,sin(a)*r)}cr.closePath();rgb(0xffffff,al);cr.setLineWidth(2.5);cr.strokePreserve();rgb(0xedb02e,al);cr.fill()}
      else if(f.t=='p'){rgb(0xffffff,al);cr.arc(0,0,f.s*(1-u*.6),0,7);cr.fill()}
      else if(f.t=='d'){cr.rotate(f.a);cr.moveTo(0,-7-u*8);cr.lineTo(0,-12-u*11);rgb(0x2a2c31,al);cr.setLineWidth(1.8);cr.stroke()}
      else if(f.t=='z'){cr.setFontSize(f.s*(1+u*.35));const zx=sin(f.life*3)*5;rgb(0xffffff,al);for(let i=0;i<8;i++){cr.moveTo(zx+cos(i*PI/4)*1.8,sin(i*PI/4)*1.8);cr.showText('z')}rgb(0x33383d,al);cr.moveTo(zx,0);cr.showText('z')}
      cr.restore()}}
}

/* ======================== ngôi nhà chung ======================== */
class Nha {
  constructor(){
    this._mouse={x:0,y:0,on:true,rub:0};this._opt={size:.78,rim:true,so:1,mau:[...DAU],pha:true,chuyen:'vua',nhac:true,mu:'mua',kho:{},...this._read(),di:.62};this.meo=[];this._icons=[];this._winAt=0;this._wins=[];this._mats=[];this._matAt=0;this._iconAt=0;this._lookTime=0;this._gio=0;this.nhip=0;this._nho=new Map();
    this._scan();may.docBieu();this._du();this.sk=new SuKien(this);this.bay=this._lapBay();if(MUC[this._opt.chuyen])this.sk.bat('du',true)}   // mở máy thì cả nhà nhảy dù xuống

  /* ---------- nuôi mấy con, con nào màu gì; nhớ cho lần sau ---------- */
  _read(){try{const o=JSON.parse(may.doc()),k={};if(CO.includes(o.size))k.size=o.size;if(typeof o.rim=='boolean')k.rim=o.rim;if([1,2,3].includes(o.so))k.so=o.so;if(Array.isArray(o.mau))k.mau=DAU.map((d,i)=>MAU.includes(o.mau[i])?o.mau[i]:d);if(o.chuyen in MUC)k.chuyen=o.chuyen;if(typeof o.nhac=='boolean')k.nhac=o.nhac;if(typeof o.pha=='boolean')k.pha=o.pha;if(o.mu in MU_TEN)k.mu=o.mu;k.kho=docKho(o.kho);return k}catch{return{}}}
  _save(){const{size,rim,so,mau,pha,chuyen,nhac,mu,kho}=this._opt;may.luu(JSON.stringify({size,rim,so,mau,pha,chuyen,nhac,mu,...(Object.keys(kho).length?{kho}:{})}))}
  /* cho choi.js mượn tay chân: nhìn cửa sổ, dời con trỏ, bày đồ */
  _lapBay(){const m=this._mouse,o=this._opt,ro=q=>{const c=q.pet.cat;return this._monAt(c.X,c.Y)};
    return new Bay({meo:()=>this.meo,co:()=>o.size,surf:(s,q)=>this._surf(s,q),san:(x,y)=>({kind:'floor',m:this._monAt(x,y)}),bien:(x,y)=>{const q=this._mons[this._monAt(x,y)];return{x0:q.x,x1:q.x+q.width}},chuot:m,nut:()=>!!m.nut,nghi:()=>may.nghi(),lan:b=>may.lan(b),
      dat:(x,y)=>{const[a,b]=may.datChuot(x,y);m.x=a;m.y=b;return[a,b]},khuat:q=>this._phu(ro(q)),cuaSo:(x,y)=>x==null?this._wins.at(-1)?.win:this._topAt(x,y),cua:w=>{const r=this._alive(w)&&this._cua(w);return r&&!r.an?r:null},noc:q=>this._plats(q).filter(p=>p.kind=='win').sort(()=>Math.random()-.5)[0],
      ban:()=>!!this.sk.dien,mau:q=>o.mau[q.i],M:()=>M2,vat:q=>{const v=new Vat(this.sk,q),cap=v.cap.bind(v);v.cap=dt=>cap(dt,may.k);v.bo=()=>{if(v.co)may.vatBo(v.id)};return v},truoc:q=>may.noi(q.i),choi:()=>o.chuyen!='tat',pha:()=>o.pha&&o.chuyen!='tat',thua:()=>({nhieu:.7,it:5})[o.chuyen]||1})}
  _du(){while(this.meo.length>this._opt.so)this.meo.pop().bo();while(this.meo.length<this._opt.so)this.meo.push(new Con(this,this.meo.length));this._wake()}

  /* ---------- mỗi khung hình ---------- */
  khung(dt){
    dt=min(.1,dt);if(!(dt>0))return;this._gio+=dt;this._nho.clear();
    const[x,y,an,phai]=may.chuot();this._mouse.x=x;this._mouse.y=y;this._mouse.nut=!!(an||phai);this._keoIcon(x,y,!!an);
    this._winAt-=dt;if(this._winAt<=0||this.meo.some(m=>m.pet.cat.s=='air')){this._winAt=this.nhip?.5:.25;this._scan()}
    this._iconAt-=dt;if(this._iconAt<=0){this._iconAt=3;may.docBieu()}
    this._eyes(dt);this.sk.khung(dt);this.bay.khung(dt);
    // con đang động thì theo màn hình, con ngồi yên khoảng 30 lần/giây, con ngủ khoảng 12 lần/giây
    for(const m of this.meo){m.no+=dt;if(m.no<[0,.030,.075][m.nhip])continue;const d=min(.1,m.no);m.no=0;m.buoc(d)}
    // nhiều con cùng động thì chia lượt vẽ cho đều, con nào chờ lâu nhất vẽ trước, để không khung hình nào bị nặng
    const L=this.meo.filter(m=>m.cho).sort((a,b)=>b.gia-a.gia);for(const m of L.slice(0,max(1,ceil(L.length*dt/.025))))m.hoa();
    this._nhanh()}
  /* tay đang kéo biểu tượng mà mèo ở trên đó: mèo nhảy ra, chờ đọc lại chỗ mới của biểu tượng */
  _keoIcon(x,y,an){
    if(!an){if(this._keo)may.docBieu();this._keo=null;return}
    if(!this._keo){const ic=this._icons.find(i=>x>=i.x&&x<=i.x+i.w&&y>=i.top-4&&y<=i.top+i.size+34);this._keo={x,y,ic:ic&&this._iconSeen(ic)&&!this.meo.some(m=>m._drag)?ic:null};return}
    const k=this._keo;if(k.ic&&!k.xong&&abs(x-k.x)+abs(y-k.y)>14){k.xong=true;for(const m of this.meo){const c=m.pet.cat;if(c.on?.kind=='icon'&&c.on.id==k.ic.id)m.pet.popOut('MÉO!')}this._icons=this._icons.filter(i=>i.id!=k.ic.id)}}
  /* nhịp chung: 0 theo màn hình, 1 thưa, 2 rất thưa (mọi con đều ngủ); vòng lặp bên Rust đọc số này */
  _nhanh(){this.nhip=this.meo.length?min(...this.meo.map(m=>m.nhip)):2}
  _wake(){for(const m of this.meo){m.nhip=0;m.no=1}this.nhip=0}

  /* ---------- màn hình có những chỗ đứng nào ---------- */
  /* _wins: từ dưới lên trên, r là phần nhìn thấy của cửa sổ */
  _scan(){
    const{mons,prim,wins}=may.quet();this._mons=mons;this._prim=prim;this._wins=wins;for(const m of this.meo)if(m.pet.cat.on?.kind=='floor'&&!mons[m.pet.cat.on.m])m.pet.cat.on=null;   // rút bớt màn hình thì rơi xuống màn hình còn lại
    // cửa sổ đổi cỡ, mở thêm hay đóng bớt: chờ yên rồi nhìn lại đúng một lần
    const key=wins.map(e=>`${e.win}:${e.r.width}:${e.r.height}`).sort().join();if(key!=this._key){this._key=key;this._stale=true}else if(this._stale){this._stale=false;this.lookSoon()}
  }
  _alive(w){return this._wins.find(o=>o.win==w)}
  /* cửa sổ đang ở đâu ngay lúc này: null là đã đóng hoặc thu nhỏ; an: đang ở màn hình ảo khác */
  _cua(w){let q=this._nho.get(w);if(q===undefined)this._nho.set(w,q=may.cua(w));return q}
  _monAt(x,y){const M=this._mons;let i=M.findIndex(m=>x>=m.x&&x<m.x+m.width&&y>=m.y-400&&y<=m.y+m.height+4);if(i<0)i=M.findIndex(m=>x>=m.x&&x<m.x+m.width);return i<0?this._prim:i}
  _monOf(r){const x=r.x+r.width/2,y=r.y+r.height/2,M=this._mons,i=M.findIndex(m=>x>=m.x&&x<m.x+m.width&&y>=m.y&&y<m.y+m.height);return i<0?this._monAt(x,y):i}
  _phu(i){const m=this._mons[i];if(!m)return false;const w=this._topAt(m.x+m.width/2,m.y+m.height/2);return!!w&&!!this._alive(w)?.phu}   // trò chơi, phim toàn màn hình
  _bounds(){const M=this._mons;return{x0:min(...M.map(m=>m.x)),x1:max(...M.map(m=>m.x+m.width)),y0:min(...M.map(m=>m.y))}}
  /* mép trên của một cửa sổ, trừ phần bị cửa sổ khác che */
  _open(e){let seg=[[e.r.x,e.r.x+e.r.width]];const y=e.r.y,i=this._wins.indexOf(e);for(let j=i+1;j<this._wins.length;j++){const q=this._wins[j].r;if(y<q.y-2||y>q.y+q.height)continue;seg=seg.flatMap(([a,b])=>[[a,min(b,q.x)],[max(a,q.x+q.width),b]].filter(([a,b])=>b-a>50))}return seg}
  _iconSeen(ic){const x=ic.x+ic.w/2,y=ic.top+ic.size/2;return!this._wins.some(({r})=>x>r.x&&x<r.x+r.width&&y>r.y&&y<r.y+r.height)}
  _surf(o,m0){
    const S=this._opt.size;
    if(o.kind=='floor'){const a=this._mons[o.m];return a?{y:a.wy+a.wh-3,x0:a.wx,x1:a.wx+a.ww,ox:0,top:a.wy}:null}
    if(o.kind=='icon'){const ic=this._icons.find(i=>i.id==o.id);if(!ic)return null;if(ic.top<this._mons[this._monAt(ic.x+ic.w/2,ic.top)].wy+60*S)return{hidden:true};   // hàng trên cùng sát mép màn hình: đứng đó thì mất đầu
      return{y:ic.top+4,x0:ic.x+ic.w/2-ic.size/2,x1:ic.x+ic.w/2+ic.size/2,ox:ic.x,rim:ic.top+ic.size*.30}}
    const r=o.win&&this._cua(o.win);if(!r)return null;if(r.an)return{hidden:true};
    const e=this._alive(o.win),mi=this._monOf(r),m=this._mons[mi];
    if(o.kind=='mat'){const on=m0.pet.cat.on,x=r.x+(o.dx0+o.dx1)/2,y=r.y+o.dy;return{y:y+3,x0:r.x+o.dx0,x1:r.x+o.dx1,ox:r.x,gone:o.gone||abs(o.w-r.width)>1||abs(o.h-r.height)>1,covered:this._topAt(on&&on.win==o.win&&on.id==o.id?m0.pet.cat.X:x,y+2)!=o.win}}
    if(o.kind=='in'){const fl=m?min(r.y+r.height,m.y+m.height):r.y+r.height;return{y:fl-7,x0:r.x+4,x1:r.x+r.width-4,ox:r.x,top:r.y}}
    if(m&&r.y<m.wy+70*S)return{hidden:true};   // sát mép trên màn hình thì không còn chỗ đứng
    if(e)e.r=r;const seg=e?this._open(e):[],x=m0.pet.cat.X,mine=o==m0.pet.cat.on||!!m0.pet.cat.on&&m0.pet.cat.on.win==o.win;
    if(mine)return{y:r.y+4,x0:r.x,x1:r.x+r.width,ox:r.x,covered:!seg.some(([a,b])=>x>=a-10&&x<=b+10)};
    if(!seg.length)return{hidden:true};const s=seg.find(([a,b])=>x>=a&&x<=b)||seg.sort((a,b)=>b[1]-b[0]-a[1]+a[0])[0];return{y:r.y+4,x0:s[0],x1:s[1],ox:r.x};
  }
  _plats(m){const L=[];for(const e of this._wins){const o={kind:'win',win:e.win},f=this._surf(o,m);if(f&&!f.hidden)L.push(o)}for(const o of this._mats){const f=this._surf(o,m);if(f&&!f.hidden&&!f.covered&&!f.gone)L.push(o)}for(const i of this._icons)if(this._iconSeen(i))L.push({kind:'icon',id:i.id,dir:i.dir});return L}
  _topAt(x,y){for(let i=this._wins.length-1;i>=0;i--){const{win,r}=this._wins[i];if(x>=r.x&&x<r.x+r.width&&y>=r.y&&y<r.y+r.height)return win}return null}
  _matsOf(w){return this._mats.filter(o=>o.win==w)}

  /* ---------- mắt mèo: tìm mặt phẳng trong nội dung cửa sổ; cả nhà nhìn chung một lần ---------- */
  _eyes(dt){this._matAt-=dt;if(this.sk?.dien||this.bay?.L.some(d=>d.vatDs.size))return;   // đang diễn thì đồ vật bày ra sẽ lẫn vào ảnh
    const L=this.meo.filter(m=>!m.pet.cat.hide);if(!L.length)return;
    const held=L.find(m=>m.pet.cat.s=='held');if(held){const w=this._topAt(this._mouse.x,this._mouse.y);if(w&&w!=this._heldWin){this._heldWin=w;if(this._matAge()>1.5)this._matAt=0}}else this._heldWin=null;
    const day=L.filter(m=>!m.pet.quiet),still=held||this.nhip>0||this._matAge()>25,fresh=this._matAge()>6&&may.nghi()<this._matAge();   // không ai đụng máy từ lần chụp trước thì thôi
    if(this._matAt<=0&&day.length&&this._wins.length&&(this._need||still&&(held||fresh))){this._matAt=held?1e9:2;this._need=false;this._lookTime=this._gio;this._lookAll(held||day[Math.random()*day.length|0])}}
  _matAge(){return this._gio-this._lookTime}
  lookSoon(){this._matAt=min(this._matAt,.05);this._need=true}
  _lookAll(ai){if(this._look)return;const S=this._opt.size,K=may.k,man=this._monAt(ai.pet.cat.X,ai.pet.cat.Y),m=this._mons[man];if(!m||this._phu(man))return;
    const che=this.meo.flatMap(({pet:{cat:c}})=>[c.X-80*S,c.Y-150*S,c.X+80*S,c.Y+60*S]).map(v=>round(v*K));this._look={wins:this._wins.map(e=>({win:e.win,r:this._cua(e.win)||e.r})),man};
    may.nhin(round(m.x*K),round(m.y*K),round(m.width*K),round(m.height*K),che)}
  /* L: các cạnh [x0, x1, y] theo điểm ảnh thật */
  nhinXong(L){const l=this._look,K=may.k;this._look=null;if(!l)return;this._nho.clear();const{wins,man}=l,out=[],S=this._opt.size,top=(x,y)=>{for(let i=wins.length-1;i>=0;i--){const r=wins[i].r;if(x>=r.x&&x<r.x+r.width&&y>=r.y&&y<r.y+r.height)return wins[i]}return null};
    for(const q of L){const[a,b,y]=q.map(v=>v/K),e=top((a+b)/2,y+2);if(!e)continue;const r=e.r,x0=max(a,r.x+2),x1=min(b,r.x+r.width-2);if(x1-x0<90*S||y<r.y+14||y>r.y+r.height-24)continue;const now=this._cua(e.win);if(!now||now.width!=r.width||now.height!=r.height)continue;
      out.push({kind:'mat',win:e.win,dx0:x0-r.x,dx1:x1-r.x,dy:y-r.y,w:r.width,h:r.height,id:`${round(y-r.y)}:${(x0-r.x)>>4}`})}this._mats=[...this._mats.filter(o=>{const r=this._cua(o.win);return r&&this._monOf(r)!=man}),...out]}
  /* thả mèo xuống đây thì vào đâu: sát mép trên = đậu trên nóc, bên trong = ở luôn trong cửa sổ, trên thư mục = chui vào */
  _dropAt(px,py,m){this._scan();for(let i=this._wins.length-1;i>=0;i--){const{win,r}=this._wins[i];if(px<r.x||px>r.x+r.width||py<r.y-40||py>r.y+r.height)continue;const f=this._surf({kind:'win',win},m);if(py<r.y+14&&f&&!f.hidden)return null;if(py>=r.y&&r.width>120*this._opt.size&&r.height>120*this._opt.size)return{kind:'in',win}}
    const ic=this._icons.find(i=>px>i.x&&px<i.x+i.w&&py>i.top-24&&py<i.top+i.size+20&&i.dir&&!this._surf({kind:'icon',id:i.id},m).hidden&&!this.meo.some(q=>q!=m&&q.pet.cat.on?.id==i.id));return ic?{kind:'icon',id:ic.id,dir:true}:null}
  /* biểu tượng trên màn hình nền: x mép trái ô, w bề ngang ô, top mép trên hình, size cỡ hình, dir có phải thư mục */
  bieuXong(L){this._icons=L}

  /* ---------- chuột trên người mèo ---------- */
  nhan(i,x,y){this.meo[i]?.nhan(x,y)}
  luot(i,x,y){this.meo[i]?.luot(x,y)}
  tha(i,x,y){this.meo[i]?.tha(x,y)}
  bam(id){this.sk.bam(id)}
  daiXong(i,phan){this.meo[i]?.daiXong(phan)}

  /* ---------- menu ở khay đồng hồ: t chữ, ma mã gửi lại khi bấm, chon có dấu, anh màu mèo, con menu con; null là vạch ngang ---------- */
  menu(){const o=this._opt;return[
    {t:'Số mèo',con:[1,2,3].map(n=>({t:`${n} con`,ma:`so ${n}`,chon:o.so==n}))},
    ...o.mau.slice(0,o.so).map((k,i)=>({t:(o.so>1?`Màu con ${i+1}`:'Màu lông')+` (${TINH[k].ten})`,anh:k,con:MAU.map(k=>({t:TEN[k],anh:k,ma:`mau ${i} ${k}`,chon:o.mau[i]==k}))})),
    {t:'Cỡ',con:['Nhỏ','Vừa','To'].map((t,i)=>({t,ma:`co ${i}`,chon:o.size==CO[i]}))},
    {t:'Mũ',con:Object.entries(MU_TEN).map(([k,t])=>({t,ma:`mu ${k}`,chon:o.mu==k}))},
    {t:'Viền quanh mèo',ma:'vien',chon:o.rim},null,
    {t:'Chuyện vui',con:SU.map(q=>q&&{t:q.t,ma:`su ${q.ma}`})},
    {t:`Kệ quà của mèo (${Object.keys(o.kho).length}/${SO_QUA})`,ma:'kho'},
    ...(o.so>1?[{t:'Chơi với nhau',con:TRO.map(q=>({t:q.t,ma:`choi ${q.ma}`}))}]:[]),
    {t:'Bảo mèo phá',con:PHA.map(q=>({t:q.t,ma:`choi ${q.ma}`}))},
    {t:'Tự có chuyện vui',con:[['nhieu','Thường xuyên'],['vua','Thỉnh thoảng'],['it','Ít thôi'],['tat','Tắt']].map(([k,t])=>({t,ma:`chuyen ${k}`,chon:o.chuyen==k}))},
    {t:'Cho mèo tự đi phá',ma:'pha',chon:o.pha},
    {t:'Nhắc nghỉ, nhắc ngủ, pin yếu',ma:'nhac',chon:o.nhac},null,
    {t:'Gọi mèo ra đây',ma:'goi'},{t:'Đi ngủ',ma:'ngu'},null,
    {t:'Tự chạy khi mở máy',ma:'tuchay',chon:may.tuChay()},{t:'Thoát',ma:'thoat'}]}
  chon(ma){const[k,a,b]=ma.split(' '),o=this._opt;if(['so','co','goi','ngu'].includes(k)){this.sk.dung();this.bay.dung()}   // đang diễn dở thì thôi
    if(k=='so'){o.so=+a;this._save();this._du()}
    else if(k=='mau'){o.mau[+a]=b;this._save();const c=this.meo[+a]?.pet.cat;if(c?.on&&c.calm)c.set('meow')}
    else if(k=='co'){o.size=CO[+a];for(const m of this.meo)m.pet.setSize(o.size);this._save()}
    else if(k=='vien'){o.rim=!o.rim;this._save()}
    else if(k=='mu'){o.mu=a;this._save()}
    else if(k=='su'){if(!this.sk.bat(a,true))this.meo[0].pet.say('MEO?',1.8)}
    else if(k=='kho'){if(!this.sk.xemKho())this.meo[0].pet.say('MEO?',1.8)}
    else if(k=='choi'){this.sk.dung();if(!this.bay.bat(a,true))this.meo[0].pet.say('MEO?',1.8)}
    else if(k=='pha'){o.pha=!o.pha;this._save();if(!o.pha&&this.bay.L.some(d=>PHA.some(q=>q.ma==d.ma)))this.bay.dung()}
    else if(k=='chuyen'){o.chuyen=a;this._save();if(a=='tat')this.bay.dung()}
    else if(k=='nhac'){o.nhac=!o.nhac;this._save()}
    else if(k=='goi')for(const m of this.meo)m.pet.call();
    else if(k=='ngu')for(const m of this.meo){if(m.pet.cat.on)m.pet.cat.set('sleep')}
    else if(k=='tuchay')may.datTuChay(!may.tuChay());
    else if(k=='thoat')return may.thoat();
    this._wake()}
}
globalThis.nha=new Nha();
