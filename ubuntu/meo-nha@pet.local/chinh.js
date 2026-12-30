// Nối mấy con mèo với màn hình GNOME. Nha: phần dùng chung (cửa sổ, biểu tượng, chuột, nhịp vẽ, menu). Con: từng con mèo.
import System from 'system';
import Cairo from 'cairo';
import GnomeDesktop from 'gi://GnomeDesktop';
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Meta from 'gi://Meta';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import * as MessageTray from 'resource:///org/gnome/shell/ui/messageTray.js';
import Shell from 'gi://Shell';
import GdkPixbuf from 'gi://GdkPixbuf';
import {Loa} from './loa.js';
import {kiemLong,kiemTen,lamLong} from './long.js';

const RAC=globalThis.RAC_THU??300;   // bao nhiêu lần vẽ mèo thì dọn rác một lượt
const {min,max,abs,PI,sin,cos,floor,ceil}=Math;
const FXW=340,FXH=320;
const CELL={tiny:70,small:90,standard:120,large:130},ICON={tiny:36,small:48,standard:64,large:96};
// dời hình bằng phép tịnh tiến: không bắt cả màn hình tính lại bố cục mỗi khung
const at=(a,x,y)=>{if(a._x!=x){a._x=x;a.translation_x=x}if(a._y!=y){a._y=y;a.translation_y=y}};
const SO_DO=19,THU='toi:thu';   // menu bày được chừng này bộ tự may mới nhất; THU: tên của bộ đang may dở
const VANG=globalThis.VANG_THU??600;let roi=0;   // chủ rời máy quá chừng này giây thì lúc quay lại mèo ra đón; roi: lúc tiện ích bị tắt lần trước (khoá màn hình), giây
const BAY=['noi','neu','doi','bat','thung'],MOC=[6,22,42,66,100];   // đồ bày thêm được; độ thân (0..100) bao nhiêu thì thêm một trái tim
const KINDS=[Meta.WindowType.NORMAL,Meta.WindowType.DIALOG,Meta.WindowType.MODAL_DIALOG,Meta.WindowType.UTILITY];
const MAU=['den','trang','tamthe','muop','xam'],DAU=['den','trang','tamthe'],CO=[.55,.78,1.15],TEN={den:'Đen',trang:'Trắng',tamthe:'Tam thể',muop:'Mướp',xam:'Xám tro'};   // màu lông, màu lúc đầu của ba con, ba cỡ, tên màu

/* ======================== một món đồ bày trên màn hình (cho choi.js) ======================== */
class Vat {
  // x, y chỗ đặt; o [trái, trên, phải, dưới] khung vẽ nhân với cỡ s; ve(cr, t); hz số lần vẽ lại mỗi giây, 0 là chỉ khi `ban`
  constructor(o){Object.assign(this,{x:0,y:0,s:1,g:0,o:[-20,-20,20,20],hz:0,t:0,cu:0,ban:true},o);const a=this.a=new St.DrawingArea({reactive:false,visible:false});a._meo=true;a.connect('repaint',()=>{const cr=a.get_context();cr.translate(-this.L,-this.T);cr.scale(max(.01,this.s),max(.01,this.s));if(this.g)cr.rotate(this.g);try{this.ve(cr,this.t)}finally{cr.$dispose()}});global.window_group.add_child(a)}
  cap(dt){this.t+=dt;this.cu+=dt;const{a,s,o}=this;if(this.ban||this.hz&&this.cu>=1/this.hz){this.ban=false;this.cu=0;this.dem?.();this.L=floor(o[0]*s)-1;this.T=floor(o[1]*s)-1;const w=ceil((ceil(o[2]*s)+1-this.L)/16)*16,h=ceil((ceil(o[3]*s)+1-this.T)/16)*16;if(a.width!=w||a.height!=h)a.set_size(w,h);a.queue_repaint();if(!a.visible)a.show()}
    at(a,floor(this.x)+this.L,floor(this.y)+this.T);let q=a.get_next_sibling();while(q&&q._meo)q=q.get_next_sibling();if(q)global.window_group.set_child_above_sibling(a,null)}
  bo(){this.a?.destroy();this.a=null}
}

/* ======================== một món đồ Tết bày trên sàn: cây, nồi bánh, cây nêu, câu đối (hình vẽ và cách động đậy ở cay.js, tet.js) ======================== */
class MonDo {
  // L: món đồ thuộc lớp `Do`. Mỗi lớp hình là một actor, vẽ đúng một lần, sau đó chỉ xoay, dời, làm mờ
  constructor(nha,L){this.nha=nha;this.L=L;const s=this.s=L.s;this.ra=0;this.mo=this.den=255;this.nghi=this.dung=0;this.khuat=false;this.nha_=true;const G=this._layer=new Clutter.Actor({reactive:false,visible:false});
    const me=new Set(L.lop.map(q=>q.cha));this.a=L.lop.map((q,i)=>{const[gx,gy]=q.goc,[px,py]=q.cha<0?[0,0]:L.lop[q.cha].goc;let v=null,k=null;
      if(q.ve){const o=q.o;v=new St.DrawingArea({reactive:false,width:ceil((o[2]-o[0])*s)+2,height:ceil((o[3]-o[1])*s)+2});v.connect('repaint',()=>{const cr=v.get_context();try{cr.translate(1-o[0]*s,1-o[1]*s);cr.scale(s,s);q.ve(cr,L.tt[i])}finally{cr.$dispose()}})}
      // lớp có con thì bọc trong một hộp đặt gốc ngay trục xoay, vì St.DrawingArea không vẽ con của nó
      if(me.has(i)||!v){k=new Clutter.Actor({reactive:false});if(v){k.add_child(v);at(v,Math.round((q.o[0]-gx)*s)-1,Math.round((q.o[1]-gy)*s)-1)}k._gx=(gx-px)*s;k._gy=(gy-py)*s}else{k=v;v.set_pivot_point(((gx-q.o[0])*s+1)/v.width,((gy-q.o[1])*s+1)/v.height);k._gx=(q.o[0]-px)*s-1;k._gy=(q.o[1]-py)*s-1}
      k._v=v;L.tt[i].ban=false;return k});L.lop.forEach((q,i)=>(q.cha<0?G:this.a[q.cha]).add_child(this.a[i]));this._hit=[];this._bat();nha._san.add_child(G)}
  /* mấy ô bắt chuột */
  _bat(){this._kh=this.L.khung;while(this._hit.length<this._kh.length){const h=new Clutter.Actor({reactive:false});h.connect('button-press-event',(a,e)=>this._press(e,h));h.connect('motion-event',(a,e)=>this._motion(e));h.connect('button-release-event',()=>this._up());this._hit.push(h);this._layer.add_child(h)}this._kh.forEach((k,i)=>{const h=this._hit[i],s=this.s;h.set_size(ceil((k[2]-k[0])*s),ceil((k[3]-k[1])*s));at(h,k[0]*s,k[1]*s)})}
  bo(){this._grab?.dismiss();this._grab=null;this._layer.destroy();this._layer=this.a=this._hit=null}
  /* chỉ chạy đủ khung hình khi vừa có ai đụng vào (dung: còn bao nhiêu giây nữa); đung đưa vì gió thì 30 khung một giây là đủ, đỡ tốn máy */
  get nhanh(){return!this.khuat&&(this.dung>0&&this.L.dong||!!this._keo||this.mo!=this.den)}
  get vua(){return!this.khuat&&(this.L.vua||this.L.dong)}
  buoc(dt,yen){const n=this.nha,d=this.L,s=this.s,m=n._mouse,vx=(m.x-(this.mx??m.x))/max(dt,.004),vy=(m.y-(this.my??m.y))/max(dt,.004);this.mx=m.x;this.my=m.y;this.nghi-=dt;this.dung-=dt;
    if((this.ra-=dt)<0){this.ra=.4;if(!this._keo)n._choDo(this);this.khuat=!!Main.layoutManager.primaryMonitor?.inFullscreen;const c=d.cao*s;this.che=[.25,.7].some(k=>d.khung.some(q=>n._topAt(d.x+(q[0]+q[2])/2*s,d.y-c*k)))}   // che: phía sau đang có cửa sổ
    if(this.khuat){this._layer.hide();return}this._layer.show();if(this._kh!=d.khung)this._bat();
    // có cửa sổ phía sau thì không bắt chuột: rê tới là mờ đi, bấm xuyên qua được. Trên nền desktop thì bấm để nghịch, kéo để dời
    const V=d.o_re?[d.o_re]:d.khung,o=V.some(q=>m.x>d.x+q[0]*s&&m.x<d.x+q[2]*s&&m.y>d.y+q[1]*s&&m.y<d.y+4);if(!this._keo)for(const h of this._hit)h.reactive=!this.che;this.den=o&&this.che?56:255;if(this.mo!=this.den){this.mo=this.mo<this.den?min(this.den,this.mo+dt*1100):max(this.den,this.mo-dt*1100);this._layer.opacity=this.mo}
    const v=Math.hypot(vx,vy);if(d.rung){if(o&&!this._keo&&v>1500&&this.nghi<0){this.nghi=.7;this.dung=2.5;d.rung(.7,vx<0?-1:1,2);n.am('la',.5)}   // chuột lia nhanh qua thì lá rung
      for(const{pet:{cat:c}}of n.meo)if(this.nghi<0&&['air','held'].includes(c.s)&&abs(c.X-d.x)<(d.ten=='cay'?76:30)*s&&c.Y>d.y-(d.cao-46)*s&&c.Y-50*s<d.y-90*s&&Math.hypot(c.vx||0,c.vy||0)>160){this.nghi=.6;this.dung=2.5;d.rung(1.4,(c.vx||0)<0?-1:1,6);n.am('la')}}   // mèo bay trúng
    d.buoc(dt,yen);at(this._layer,floor(d.x),floor(d.y));const T=d.tt;for(let i=0;i<T.length;i++){const t=T[i],a=this.a[i];if(a._an!==t.an){a._an=t.an;a.visible=!t.an}if(t.an)continue;
      at(a,t.x?a._gx+t.x*s:Math.round(a._gx),t.y?a._gy+t.y*s:Math.round(a._gy));if(a._g!==t.g){a._g=t.g;a.rotation_angle_z=t.g*180/PI}if(a._kx!==t.kx){a._kx=t.kx;a.scale_x=t.kx}if(a._ky!==t.ky){a._ky=t.ky;a.scale_y=t.ky}const mo=Math.round(t.mo*255);if(a._mo!==mo){a._mo=mo;a.opacity=mo}if(t.ban){t.ban=false;a._v?.queue_repaint();n._ve=(n._ve||0)+.6}}}
  _press(e,h){if(e.get_button()!=1)return Clutter.EVENT_PROPAGATE;this.nha._cham();const[x,y]=e.get_coords();this._keo={x,y,x0:this.L.x,cu:x};this._grab=global.stage.grab(h);this.nha._pace(0);return Clutter.EVENT_STOP}
  _motion(e){const k=this._keo;if(!k)return Clutter.EVENT_PROPAGATE;const[x]=e.get_coords();if(!k.keo&&abs(x-k.x)<8)return Clutter.EVENT_STOP;k.keo=true;const a=this.nha._work(Main.layoutManager.primaryIndex);this.L.keo(x-k.cu);k.cu=x;const n=this.nha;n._opt.doX[this.L.ten]=max(0,min(1,(k.x0+x-k.x-a.x)/a.width));n._choDo(this);if(this.L.ten=='cay')for(const q of n._do)if(q.L.ten=='doi'&&n._opt.doX.doi==null)n._choDo(q);return Clutter.EVENT_STOP}
  _up(){const k=this._keo;if(!k)return Clutter.EVENT_PROPAGATE;this._keo=null;this._grab?.dismiss();this._grab=null;this.dung=2.5;if(k.keo){this.nha._save();this.nha._veGoc()}else{this.L.bam(k.x<this.L.x?1:-1);if(this.L.ten=='bat')this.nha.hat();else this.nha.am({cay:'la',noi:'xeo',neu:'chuong',doi:'giay',thung:'giay'}[this.L.ten])}return Clutter.EVENT_STOP}
}

/* ======================== một con mèo ======================== */
class Con {
  constructor(nha,i){const env={id:i,tinh:()=>nha._tinh?.[nha._giong(i)],than:()=>nha._opt.than[i]/100,duoc:dt=>nha._congThan(i,dt*.14),idle:()=>nha._idle(),mats:w=>nha._matsOf(w),mouse:nha._mouse,surf:o=>nha._surf(o,this),plats:()=>nha._plats(this),floorAt:x=>({kind:'floor',m:nha._monAt(x,this.pet.cat.Y)}),bounds:()=>nha._bounds(),dropAt:(x,y)=>nha._dropAt(x,y,this),ban:()=>nha.meo.filter(m=>m!=this).map(m=>m.pet.cat),goc:()=>nha._goc(i),tieng:(t,v)=>nha.am(t,v),keu:s=>nha._loa.keu(s,nha._giong(i),nha._gan())};
    this.nha=nha;this.i=i;this.nhip=0;this.no=1;this.gia=1;this._stripAt=1;this._miss=0;this.pet=nha._make(env,nha._opt);this.ve=nha._tao(nha._M,'beo');
    // lớp của mèo nằm chung nhóm với cửa sổ, nhờ vậy cửa sổ khác che được mèo
    this._layer=new Clutter.Actor({name:'meo-nha',reactive:false});this._layer._meo=true;
    this._two=new St.DrawingArea({reactive:false});this._two.connect('repaint',a=>this._paint2(a));
    this._fx=new St.DrawingArea({width:FXW,height:FXH,reactive:false});this._fx.connect('repaint',a=>this._paintFx(a));
    this._hit=new Clutter.Actor({reactive:true});for(const a of [this._two,this._fx,this._hit])this._layer.add_child(a);this._layer.hide();global.window_group.add_child(this._layer);
    this._hit.connect('button-press-event',(a,e)=>this._press(e));this._hit.connect('button-release-event',()=>this._up());this._hit.connect('motion-event',(a,e)=>this._motion(e));
    // rơi từ trên xuống, chọn chỗ chưa có con nào
    const m=Main.layoutManager.primaryMonitor,c=this.pet.cat,ban=nha.meo.map(q=>q.pet.cat.X);let x=0,xa=-1;for(let k=0;k<8;k++){const q=m.x+m.width*(.2+.6*Math.random()),d=min(1e4,...ban.map(b=>abs(b-q)));if(d>xa){xa=d;x=q}}c.X=x;c.Y=m.y+m.height*.45;
  }
  bo(){this._drop();this._layer.destroy();this._layer=this._two=this._fx=this._hit=this.ve=this._k=null}

  /* nghĩ và di chuyển, chưa vẽ */
  buoc(dt){
    this.gia+=dt;this.pet.tick(dt);this._strip(dt);const c=this.pet.cat,full=!!Main.layoutManager.monitors[this.nha._monAt(c.X,c.Y)]?.inFullscreen&&c.s!='held';this.khuat=full||c.hide||c.s=='dien'&&!!c.dien.an;
    if(this.khuat){this._layer.hide();this.cho=false}else{this._layer.show();this._order();this.cho=!this._k||this.gia>this.nha._gian;if(this._k)this._doi()}
    this.nhip=full?2:this.pet.pace}
  _strip(dt){const c=this.pet.cat;this._stripAt-=dt;if(this._stripAt<=0&&!c.hide&&c.on&&c.on.kind=='mat'&&!Main.overview.visible){this._stripAt=1;this._lookStrip(c.on)}}

  /* tính dáng rồi vẽ lại một khung vừa khít quanh mèo; giữa hai lần vẽ chỉ dời khung đi theo */
  hoa(){
    const c=this.pet.cat,S=this.pet.S,k=this._k=this.ve.khung(c,S,min(.1,this.gia),this.nha._mouse);this.gia=0;this.cho=false;
    const r=this.nha._opt.rim?2:1;this.ox=floor(c.X+k.b[0]-r)-c.X;this.oy=floor(c.Y+k.b[1]-r)-c.Y;const w=ceil((k.b[2]+r-this.ox)/32)*32,h=ceil((k.b[3]+r-this.oy)/32)*32,a=this._two;
    if(a.width<w||a.height<h||a.width>w+96||a.height>h+96)a.set_size(w,h);a.queue_repaint();this._doi()}
  _doi(){const c=this.pet.cat,S=this.pet.S,k=this._k,cut=this._cat();at(this._two,c.X+this.ox,c.Y+this.oy);
    const hh=max(24,(c.top||60)-cut),hq=ceil(hh/8)*8,hw=ceil((k.x1-k.x0)/8)*8;if(this._hit.width!=hw||this._hit.height!=hq)this._hit.set_size(hw,hq);at(this._hit,floor(c.X+(k.x0+k.x1-hw)/2),floor(c.Y-cut-hh));
    const fx=this.pet.fx();if(fx.length||this._hadFx){at(this._fx,floor(c.X-FXW/2),floor(c.Y-FXH+60));this._fx.queue_repaint()}this._hadFx=fx.length>0}
  /* phần chân bị che (đang ngồi trong thư mục, trong thùng các-tông): cắt từ chỗ này trở xuống, tính từ chân lên */
  _cat(){const c=this.pet.cat;return c.s=='nest'?(c.cut||0)*this.pet.S:c.s=='dien'&&c.catY!=null?max(0,c.Y-c.catY):0}
  _paint2(area) {
    const cr=area.get_context(),c=this.pet.cat,k=this._k;if(!k||!this.ve){cr.$dispose();return}const S=this.pet.S,{p,z}=k,[w]=area.get_surface_size();
    const cat=this._cat();if(cat||c.s=='nest'){cr.rectangle(0,0,w,max(0,-cat-this.oy));cr.clip()}
    cr.translate(-this.ox,-this.oy);cr.scale(z,z);if(k.rot){cr.translate(0,k.tam);cr.rotate(k.rot);cr.translate(0,-k.tam)}cr.scale(k.lat,1);
    this.nha._M.cairo(cr,'beo',p,{mau:this.nha._ma(this.i),do:c.do,lat:k.lat,vien:this.nha._opt.rim?1/z:0,net:max(2.6,.85/z),h:max(8.5,min(11,2/z))});for(const q of c.mon||[]){cr.newPath();q.ve(cr,p)}cr.$dispose();
  }

  /* trước hay sau cửa sổ nào */
  _order() {
    // các lớp mèo khác nằm xen giữa thì bỏ qua, không thì hai con cứ tranh nhau chỗ
    const c=this.pet.cat,g=global.window_group,L=this._layer,ke=f=>{let a=L[f]();while(a&&a._meo)a=a[f]();return a},o=c.on||c.inside||(c.s=='climb'?c.tgt:null)||(c.home?{kind:'in',win:c.home}:null);
    if(o&&o.win&&(o.kind=='in'||o.kind=='mat'||c.on)){const a=o.win.get_compositor_private();if(a&&a.get_parent()==g){if(ke('get_previous_sibling')!=a)g.set_child_above_sibling(L,a);return}}
    if(o&&o.kind=='icon'&&c.on){const low=this.nha._wins[0]?.actor;if(low&&low.get_parent()==g){if(ke('get_next_sibling')!=low)g.set_child_below_sibling(L,low);return}}
    if(ke('get_next_sibling'))g.set_child_above_sibling(L,null);
  }

  /* đang đứng trên một mặt phẳng thì thỉnh thoảng nhìn lại dải nhỏ hai bên chân: nội dung cuộn đi thì mèo rơi */
  _lookStrip(on){const nha=this.nha,c=this.pet.cat,S=this.pet.S,f=nha._surf(on,this);if(!f||f.hidden||f.covered)return;const m=Main.layoutManager.monitors[nha._monAt(c.X,c.Y)],y=floor(f.y-3),x0=floor(max(f.x0+4,c.X-150*S,m.x)),x1=floor(min(f.x1-4,c.X+150*S,m.x+m.width)),w=x1-x0;if(w<40||y<m.y+6||y>m.y+m.height-6)return;
    const mem=Gio.MemoryOutputStream.new_resizable(),cx=c.X;new Shell.Screenshot().screenshot_area(x0,y-5,w,10,mem,(o,q)=>{let pb;try{o.screenshot_area_finish(q);mem.close(null);pb=GdkPixbuf.Pixbuf.new_from_stream(Gio.MemoryInputStream.new_from_bytes(mem.steal_as_bytes()),null)}catch(e){return}if(!this.pet||c.on!=on)return;
      const px=pb.get_pixels(),R=pb.get_rowstride(),C=pb.get_n_channels(),k=pb.get_width()/w;let all=0,ok=0;for(let x=0;x<w;x+=2){if(abs(x0+x-cx)<62*S)continue;all++;const i=floor(x*k)*C;for(let v=3;v<=7;v++){const l=floor(v*k)*R+i,u=l-R;if(max(abs(px[l]-px[u]),abs(px[l+1]-px[u+1]),abs(px[l+2]-px[u+2]))>=4){ok++;break}}}
      if(all<10)return;if(ok/all<.35){if(++this._miss>=2){this._miss=0;on.gone=true;nha._mats=nha._mats.filter(o=>o.id!=on.id||o.win!=on.win);nha.lookSoon()}else this._stripAt=.15}else this._miss=0})}

  /* ---------- chuột ---------- */
  _press(e) {
    if(e.get_button()!=1)return Clutter.EVENT_PROPAGATE;this.nha._cham();const[x,y]=e.get_coords();this._drag={x,y,moved:false};this._grab=global.stage.grab(this._hit);global.display.set_cursor(Meta.Cursor.DND_IN_DRAG);return Clutter.EVENT_STOP;
  }
  _motion(e) {
    const[x,y]=e.get_coords(),m=this.nha._mouse;if(!this._drag){this.nha._cham();this.pet.rub(min(40,Math.hypot(x-(this._mx??x),y-(this._my??y))));if(this.nhip>1){this.nhip=1;this.nha._nhanh()}this._mx=x;this._my=y;return Clutter.EVENT_STOP}
    if(!this._drag.moved&&abs(x-this._drag.x)+abs(y-this._drag.y)>6){this._drag.moved=true;m.x=x;m.y=y;this.pet.grab();this.nha.lookSoon();this.nha._wake()}return Clutter.EVENT_STOP;
  }
  _up() {const d=this._drag;if(!d)return Clutter.EVENT_PROPAGATE;this._drop();if(d.moved){const[x,y]=global.get_pointer(),m=this.nha._mouse;m.x=x;m.y=y;this.pet.release()}else this.pet.poke();this.nha._wake();return Clutter.EVENT_STOP}
  _drop(){if(!this._drag&&!this._grab)return;this._drag=null;this._grab?.dismiss();this._grab=null;global.display.set_cursor(Meta.Cursor.DEFAULT)}

  /* ---------- tim, sao, chữ, chữ z ---------- */
  _paintFx(area) {
    const cr=area.get_context(),c=this.pet?.cat;if(!c){cr.$dispose();return}const S=this.pet.S,ox=c.X-FXW/2,oy=c.Y-FXH+60,rgb=(h,a=1)=>cr.setSourceRGBA((h>>16)/255,(h>>8&255)/255,(h&255)/255,a);
    for(const f of this.pet.fx()){const u=f.life/f.max,al=max(0,min(1,(1-u)*2.4));cr.save();
      if(f.t=='b'){const k=min(1,u*12),z=max(.8,min(1.3,S));cr.translate(FXW/2+(c.mid?.[0]||0),FXH-60-(c.top||60)-14*z);cr.scale(k*z,k*z);cr.selectFontFace('Ubuntu',0,1);cr.setFontSize(13);const w=cr.textExtents(f.s).width+20;cr.newPath();const r=12;cr.arc(w/2-r,0,r,-PI/2,PI/2);cr.arc(-w/2+r,0,r,PI/2,PI*1.5);cr.closePath();rgb(0xffffff,al);cr.fillPreserve();rgb(0x2a2c31,al);cr.setLineWidth(2);cr.stroke();cr.moveTo(-w/2+10,4.6);cr.showText(f.s);cr.restore();continue}
      cr.translate(f.x-ox,f.y-oy);
      if(f.t=='h'){cr.rotate(f.a);const s=f.s*min(1,u*8);cr.moveTo(0,s*.9);cr.curveTo(-s*1.7,-s*.3,-s*.7,-s*1.35,0,-s*.45);cr.curveTo(s*.7,-s*1.35,s*1.7,-s*.3,0,s*.9);rgb(0xffffff,al);cr.setLineWidth(3);cr.strokePreserve();rgb(0xe8a92c,al);cr.fill()}
      else if(f.t=='s'){cr.rotate(f.a);for(let i=0;i<8;i++){const r=i%2?f.s*.38:f.s,a=i*PI/4;cr.lineTo(cos(a)*r,sin(a)*r)}cr.closePath();rgb(0xffffff,al);cr.setLineWidth(2.5);cr.strokePreserve();rgb(0xedb02e,al);cr.fill()}
      else if(f.t=='p'){rgb(0xffffff,al);cr.arc(0,0,f.s*(1-u*.6),0,7);cr.fill()}
      else if(f.t=='d'){cr.rotate(f.a);cr.moveTo(0,-7-u*8);cr.lineTo(0,-12-u*11);rgb(0x2a2c31,al);cr.setLineWidth(1.8);cr.stroke()}
      else if(f.t=='z'){cr.selectFontFace('Ubuntu',0,1);cr.setFontSize(f.s*(1+u*.35));const zx=sin(f.life*3)*5;rgb(0xffffff,al);for(let i=0;i<8;i++){cr.moveTo(zx+cos(i*PI/4)*1.8,sin(i*PI/4)*1.8);cr.showText('z')}rgb(0x33383d,al);cr.moveTo(zx,0);cr.showText('z')}
      cr.restore()}cr.$dispose();
  }
}

/* ======================== ngôi nhà chung ======================== */
export class Nha {
  constructor(ext,meo){this.uuid=ext.uuid;this.dir=ext.dir;this._make=meo.makeCat}
  enable() {
    this._loa=new Loa(this.dir,()=>{this._ve=(this._ve||0)+8});this._opt={size:.78,rim:true,tieng:1,so:1,mau:[...DAU],do:['','',''],ten:['','',''],long:[null,null,null],than:[0,0,0],ngay:{d:'',c:[0,0,0]},cay:'',bay:[],doX:{},pha:true,goc:false,tat:false,...this._read(),di:.62};this.meo=[];this._do=[];this._icons=this._wins=this._mats=[];this._buildMenu();this._loa.muc=this._opt.tieng;if(!this._opt.tat)this._mo();
  }
  disable(){if(this._thanDoi)this._save();roi=GLib.get_real_time()/1e6;this._dong();this._kho=this._loa=null;this._button.destroy();this._button=this._nTat=this._hinh=this._o=this._nSo=this._nCo=this._nCay=this._nBay=this._nTieng=this._nMau=this._nDo=this._nBo=this._hDo=this._nTrang=this._trang=this._nDung=this._nCan=null;this._kieu(false)}
  /* mục "Tắt mèo", "Bật mèo": tắt thì dừng hẳn mọi việc, chỉ còn biểu tượng trên thanh trên cùng */
  tat(v){if(v==this._opt.tat)return;this._opt.tat=v;this._save();if(v){this._dong();System.gc()}else this._mo();this._toMenu()}
  _mo() {
    this._mouse={x:0,y:0,on:true,rub:0};this.meo=[];this._icons=[];this._winAt=0;this._gian=.015;this._wins=[];this._mats=[];this._matAt=0;this._key=null;this._san=new Clutter.Actor({name:'meo-cay',reactive:false});this._san._meo=true;global.window_group.add_child(this._san);this._sanT=0;this._watchIcons();
    this._line=new Clutter.Timeline({actor:global.window_group,duration:1000,repeat_count:-1});this._line.connect('new-frame',()=>this._frame());this._last=GLib.get_monotonic_time();this._lv=-1;
    // canh chừng: lỡ có lần GNOME nuốt mất nhịp hẹn giờ (xem _donRac) thì mèo đứng hình mãi, nên mỗi phút, và mỗi lần con trỏ đổi hình hay đổi cửa sổ, ngó một lần, đứng thì cho chạy lại
    this._dongHo=new GnomeDesktop.WallClock();const ngo=()=>{if(GLib.get_monotonic_time()-this._last>2e6){this._slow=0;this._lv=-1;this._wake()}};this._ngo=[[this._dongHo,'notify::clock'],[global.backend.get_cursor_tracker?.()??Meta.CursorTracker.get_for_display(global.display),'cursor-changed'],[global.display,'notify::focus-window']].map(([o,k])=>[o,o.connect(k,ngo)]);
    this._load2().catch(e=>console.error(`Mèo nhà: ${e}\n${e.stack}`));
  }
  _dong() {
    if(!this._line)return;for(const[o,i]of this._ngo)o.disconnect(i);this._ngo=[];this._dongHo=null;
    this._cat_can();this._bay?.dung();this._bay=null;for(const q of this._do)q.bo();this._do=[];this._san.destroy();this._san=null;this._K=this._T=this._N=null;
    for(const m of this.meo)m.bo();this.meo=[];this._line.stop();this._line=null;if(this._slow)GLib.source_remove(this._slow);this._slow=0;if(this._sau)GLib.source_remove(this._sau);this._sau=0;if(this._idGom)GLib.source_remove(this._idGom);this._idGom=0;if(this._iconTimer)GLib.source_remove(this._iconTimer);this._iconTimer=0;
    this._cancel?.cancel();this._cancel=null;for(const m of this._ngoDo||[]){m.cancel();if(m._id)GLib.source_remove(m._id)}this._ngoDo=this._U=this._thu=this._dHinh=null;this._ding=null;this._M=null;this._wins=this._icons=this._mats=[];this._look?.force_exit();this._look=null;
  }
  async _load2(){const line=this._line,[m,h,b,k,t,v,u,c,e]=await Promise.all(['meo2d.js','hinh2d.js','choi.js','cay.js','tet.js','vui.js','tumay.js','nhacua.js','anime.js'].map(f=>import(this.dir.get_child(f).get_uri())));if(!line||this._line!=line)return;this._M=m.default;this._tao=h.tao;this._tinh=b.TINH;this._U=u;this._N=c;[0,1,2].forEach(i=>this._napLong(i));this._canhDo();this._napDo();this._oDo(this._M.DO);this._bay=this._lapBay(b.Bay,{TRO:[...v.VUI.TRO,...c.TRO,...e.TRO],xet:v.VUI.xet});this._K=k;this._T=t.BAY;this._toMenu();this._du();this._docThu(true);this._trong();if(!roi||GLib.get_real_time()/1e6-roi>VANG)this._donHen=6.5;roi=GLib.get_real_time()/1e6;System.gc()}

  /* cho choi.js mượn tay chân: nhìn cửa sổ, dời con trỏ, bày đồ */
  _lapBay(Bay,them){const m=this._mouse,mo=()=>Main.overview.visible||Main.panel.menuManager?.activeMenu||Main.modalCount>0||!!Main.sessionMode.isLocked;
    const mon=t=>{const q=this._do.find(q=>q.L.ten==t);return q&&!q.khuat?q.L:null};return new Bay({them,cay:()=>mon('cay'),mon,am:(t,v)=>this.am(t,v),meo:()=>this.meo,co:()=>this._opt.size,surf:(o,q)=>this._sanChoi(o,q),san:(x,y)=>({kind:'floor',m:this._goc(0)?.m??this._monAt(x,y)}),bien:(x,y)=>{const q=Main.layoutManager.monitors[this._monAt(x,y)];return{x0:q.x,x1:q.x+q.width}},chuot:m,nut:()=>!!m.nut,nghi:()=>this._idle(),
      dat:(x,y)=>{x=Math.round(x);y=Math.round(y);Clutter.get_default_backend().get_default_seat().warp_pointer(x,y);m.x=x;m.y=y;return[x,y]},khuat:q=>!!Main.layoutManager.monitors[this._monAt(q.pet.cat.X,q.pet.cat.Y)]?.inFullscreen,
      cuaSo:(x,y)=>x==null?this._wins.at(-1)?.win:this._topAt(x,y),cua:w=>{if(!w.get_compositor_private()||w.minimized||!this._alive(w))return null;return w.get_frame_rect()},noc:q=>this._opt.goc?null:this._plats(q).filter(o=>o.kind=='win').sort(()=>Math.random()-.5)[0],
      ban:()=>false,can:()=>this._can,than:q=>this._opt.than[q.i]/100,themThan:(q,v)=>this._congThan(q.i,v),mau:q=>this._ma(q.i),M:()=>this._M,vat:o=>new Vat({...o,dem:()=>{this._ve=(this._ve||0)+.6}}),truoc:q=>{const g=global.window_group;let a=null;for(let n=q._layer.get_next_sibling();n&&n._meo;n=n.get_next_sibling())if(n.name=='meo-nha')a=n;if(a)g.set_child_above_sibling(q._layer,a)},choi:()=>!mo(),pha:()=>this._opt.pha&&!this._opt.goc&&!mo()})}

  /* ---------- nuôi mấy con, con nào màu gì; nhớ cho lần sau ---------- */
  _file(){return GLib.build_filenamev([GLib.get_user_config_dir(),'meo-nha.json'])}
  _read(){try{const o=JSON.parse(new TextDecoder().decode(GLib.file_get_contents(this._file())[1])),k={};if(CO.includes(o.size))k.size=o.size;if(typeof o.rim=='boolean')k.rim=o.rim;if([0,1,2].includes(o.tieng))k.tieng=o.tieng;if(Array.isArray(o.ten))k.ten=DAU.map((d,i)=>kiemTen(o.ten[i]));k.long=DAU.map((d,i)=>kiemLong(o.long?.[i]));const so_=v=>typeof v=='number'&&v>=0&&v<=100?v:0;k.than=DAU.map((d,i)=>so_(o.than?.[i]));if(typeof o.ngay?.d=='string')k.ngay={d:o.ngay.d,c:DAU.map((d,i)=>so_(o.ngay.c?.[i]))};if(Array.isArray(o.do))k.do=DAU.map((d,i)=>typeof o.do[i]=='string'?o.do[i]:'');if(['dao','mai','quat'].includes(o.cay))k.cay=o.cay;k.doX={};const X=o.doX||{cay:o.cayX};for(const t of['cay',...BAY])if(typeof X[t]=='number'&&X[t]>=0&&X[t]<=1)k.doX[t]=X[t];if(Array.isArray(o.bay))k.bay=BAY.filter(t=>o.bay.includes(t));if(typeof o.pha=='boolean')k.pha=o.pha;if(typeof o.goc=='boolean')k.goc=o.goc;if(typeof o.tat=='boolean')k.tat=o.tat;if([1,2,3].includes(o.so))k.so=o.so;if(Array.isArray(o.mau))k.mau=DAU.map((d,i)=>MAU.includes(o.mau[i])||o.mau[i]=='rieng'&&k.long[i]?o.mau[i]:d);return k}catch{return{}}}
  _save(){this._thanDoi=0;try{const{size,rim,so,mau,do:mac,ten,long,than,ngay,cay,bay,doX,pha,goc,tat,tieng}=this._opt;GLib.file_set_contents(this._file(),JSON.stringify({size,rim,so,mau,do:mac,ten,long,than:than.map(v=>+v.toFixed(2)),ngay:{d:ngay.d,c:ngay.c.map(v=>+v.toFixed(2))},cay,bay,doX,pha,goc,tat,tieng}))}catch(e){console.error(`Mèo nhà: ${e}`)}}
  /* ---------- mèo của mình: tên, bộ lông tự pha. Mỗi lần đổi lông là một tên màu mới, để hình đã cất trong _kho không bị dùng nhầm ---------- */
  _ma(i){return this._opt.mau[i]=='rieng'&&this._tenLong?.[i]||this._opt.mau[i]}
  _giong(i){const k=this._opt.mau[i];return k=='rieng'?this._opt.long[i]?.tinh||'den':k}
  _goi(i){return this._opt.ten[i]||TEN[this._opt.mau[i]]||'Của mình'}
  _napLong(i){const o=this._opt.long[i];this._tenLong??=[];const cu=this._tenLong[i];if(cu)delete this._M.MAU[cu];this._tenLong[i]=null;if(o&&this._M){const k=this._tenLong[i]=`rieng${i}-${this._soLong=(this._soLong||0)+1}`;this._M.MAU[k]=lamLong(o)}}
  /* cửa sổ "Mèo của mình" (meo-minh.js) ghi long.json mỗi lần chỉnh: đổi tên, đổi lông ngay */
  _docLong(){let t=null;try{t=JSON.parse(new TextDecoder().decode(GLib.file_get_contents(`${this._cho()}/long.json`)[1]))}catch{}if(!t||![0,1,2].includes(t.con)||!t.luc||t.luc===this._lucLong)return;const dau=this._lucLong===undefined;this._lucLong=t.luc;if(dau&&!GLib.file_test(`/proc/${t.pid|0}`,GLib.FileTest.EXISTS))return;
    const i=t.con;this._opt.ten[i]=kiemTen(t.ten);const o=kiemLong(t.long);if(o){this._opt.long[i]=o;this._napLong(i)}if(MAU.includes(t.mau)||t.mau=='rieng'&&this._opt.long[i])this._opt.mau[i]=t.mau;this._chon=min(i,this._opt.so-1);this._save();this._toMenu();const c=this.meo[i]?.pet.cat;if(c?.on&&c.calm&&c.s!='meow')c.set('meow');this._wake()}
  /* ---------- độ thân: 0..100, chỉ tăng chứ không bao giờ giảm. Một ngày được nhiều nhất 14 điểm, nên khoảng một tuần thì thân hết mức ---------- */
  _tim(i){return MOC.filter(m=>this._opt.than[i]>=m).length}
  _congThan(i,v){const n=this._opt.ngay,d=GLib.DateTime.new_now_local().format('%F');if(n.d!=d){n.d=d;n.c=[0,0,0]}v=min(v,14-n.c[i],100-this._opt.than[i]);if(!(v>0))return;const cu=this._tim(i);n.c[i]+=v;this._opt.than[i]+=v;this._thanDoi=1;if(this._tim(i)>cu){const p=this.meo[i]?.pet;if(p)for(let k=0;k<7;k++)p.heart();this._save();if(this._button.menu.isOpen)this._toMenu()}}
  _du(){if(!this._M)return;while(this.meo.length>this._opt.so)this.meo.pop().bo();while(this.meo.length<this._opt.so)this.meo.push(new Con(this,this.meo.length));this._mac();this._wake()}
  /* khoác trang phục đã chọn lên từng con; tên lạ (bản sau bỏ đi chẳng hạn) thì coi như không mặc */
  _mac(){this.meo.forEach((m,i)=>{const k=this._thu?.con==i?THU:this._opt.do[i];m.pet.cat.do=this._M?.DO[k]?k:''})}
  /* bày lại cây và các món đồ Tết đã chọn; món nào vẫn như cũ thì để yên */
  _trong(het){if(!this._K)return;const{cay,bay,size}=this._opt,muon=[...bay.includes('doi')?['doi']:[],...cay?[cay]:[],...['neu','noi','thung','bat'].filter(t=>bay.includes(t))],ten=q=>q.L.loai||q.L.ten;for(const q of this._do)if(het||!muon.includes(ten(q)))q.bo();const cu=het?[]:this._do.filter(q=>muon.includes(ten(q))),s=size*1.05;
    this._do=muon.map(t=>cu.find(q=>ten(q)==t)||new MonDo(this,t==cay?new this._K.Dua(t,0,0,s):this._N.DOI[t]?new this._N.DOI[t](0,0,s):new this._T[t].L(0,0,s)));this._do.forEach((q,i)=>{this._san.set_child_at_index(q._layer,i);if(this._opt.doX[q.L.ten]==null)q.L.x=0;q.ra=0});for(const t of['cay','neu','doi','noi','thung','bat']){const q=this._do.find(q=>q.L.ten==t);if(q)this._choDo(q)}}
  trong(v){this._opt.cay=v;this._save();this._bay?.dung();this._trong();if(v)this._do.find(q=>q.L.ten=='cay')?.L.rung(1.2);this._bay?.thay();this._veGoc();this._toMenu();this._wake()}
  bay(t){const L=this._opt.bay;this._opt.bay=L.includes(t)?L.filter(q=>q!=t):[...L,t];this._save();this._bay?.dung();this._trong();this._veGoc();this._bay?.thay();this._toMenu();this._wake()}
  /* mỗi món đứng trên sàn của màn hình chính. Chưa ai kéo thì cây ở góc phải, câu đối hai bên cây, nồi bánh bên trái cây, cây nêu ở góc trái; có biểu tượng desktop ở đó thì nhích ra cho khỏi che.
     doX là chỗ người dùng đã kéo tới, tính theo bề ngang màn hình */
  _choDo(q){const a=this._work(Main.layoutManager.primaryIndex),d=q.L,s=q.s,y=a.y+a.height-3,ten=d.ten,X=this._opt.doX[ten],tim=t=>this._do.find(q=>q.L.ten==t)?.L,cay=tim('cay'),doi=tim('doi'),ben=doi&&this._opt.doX.doi==null?172:116;let x=X!=null?a.x+a.width*X:0;
    if(X==null){if(ten=='doi'&&cay)x=cay.x;else if(ten=='bat'||ten=='thung'){const g=this._opt.goc&&this._mepGoc(),S=this._opt.size;x=g?g.mep+g.h*(56+124*this._opt.so+(ten=='bat'?70:this._opt.bay.includes('bat')?290:90))*S:a.x+a.width*(ten=='bat'?.42:.24)}else{const[trai,phai]=ten=='noi'?[118,80]:ten=='neu'?[36,120]:ten=='doi'?[98,98]:[ben-28,ben-28],vuong=x=>this._icons.some(i=>i.x<x+phai*s&&i.x+i.w>x-trai*s&&i.top<y&&i.top+i.size+30>y-d.cao*s),x0=ten=='neu'?a.x+62*s:ten=='noi'&&cay?cay.x-(ben+92)*s:a.x+a.width-(ten=='cay'?ben:ten=='doi'?104:96)*s,h=ten=='neu'?1:-1,moc=ten=='noi'&&cay?cay.x:0;if(q.moc!=moc&&!this._do.some(p=>p._keo)){q.moc=moc;d.x=0}x=d.x||x0;if(!d.x||vuong(x)){x=x0;while((h<0?x>a.x+a.width*.3:x<a.x+a.width*.6)&&vuong(x))x+=12*h;if(vuong(x))x=x0}}}
    d.x=floor(max(a.x+50*s,min(a.x+a.width-50*s,x)));d.y=y;if(ten=='doi'){const c=cay&&abs(cay.x-d.x)<70*s?138:62;if(c!=d.cach){d.cach=c;d.dat()}}}
  /* "Quây quần ở góc cây": cả nhà xếp hàng cạnh đám đồ Tết (chưa bày gì thì ở góc phải), về phía còn rộng chỗ. Trả về chỗ trong hàng của con i và khoảng sàn được chơi; không bật thì null */
  _mepGoc(){const a=this._work(Main.layoutManager.primaryIndex),S=this._opt.size,A=a.x,B=a.x+a.width,D=this._do.filter(q=>!this._N?.DOI[q.L.ten]).map(({L:d,s})=>({ten:d.ten,l:d.x-d.rong*s,r:d.x+d.rong*s})),neo=['cay','noi','doi','neu'].map(t=>D.find(q=>q.ten==t)).find(q=>q);
    let l=neo?.l??B,r=neo?.r??B;for(let n=0;n<D.length;n++)for(const q of D)if(q.l<r+80*S&&q.r>l-80*S){l=min(l,q.l);r=max(r,q.r)}   // món nào đứng sát nhau thì tính chung một đám
    const h=l-A>=B-r?-1:1;return{l,r,h,mep:h<0?l:r,A,B}}
  _goc(i){if(!this._opt.goc)return null;const m=Main.layoutManager.primaryIndex,S=this._opt.size,{l,r,h,mep,A,B}=this._mepGoc(),ra=k=>mep+h*(56+124*k)*S,thu=this.meo.filter((q,j)=>{const d=h*(q.pet.cat.X-this.meo[i]?.pet.cat.X);return d<0||d==0&&j<i}).length,   // ai đang đứng gần cây hơn thì đứng trước, khỏi chen qua nhau
      ngoai=h<0?min(ra(this._opt.so),r-720*S):max(ra(this._opt.so),l+720*S),X=this._do.filter(q=>this._N?.DOI[q.L.ten]).map(q=>q.L.x);   // bát ăn, thùng để ở đâu thì khoảng chơi nới tới đó
    return{m,huong:h,cho:max(A+50*S,min(B-50*S,ra(thu))),x0:max(A,min(h<0?ngoai:l-150*S,...X.map(x=>x-190*S))),x1:min(B,max(h<0?r+150*S:ngoai,...X.map(x=>x+190*S)))}}
  /* sàn cho mấy trò chơi: đang quây quần thì chỉ còn khoảng quanh góc cây, trò nào cũng gọn trong đó */
  _sanChoi(o,q){const f=this._surf(o,q),g=f&&o.kind=='floor'&&this._goc(0);return g&&g.m==o.m?{...f,x0:max(f.x0,g.x0),x1:min(f.x1,g.x1)}:f}
  _veGoc(){if(this._opt.goc)for(const m of this.meo)m.pet.ve()}
  /* cả đám nằm ngay trên cửa sổ trên cùng, dưới mấy con mèo */
  _thuTu(){const g=global.window_group;let a=g.get_last_child();while(a&&a._meo)a=a.get_previous_sibling();if(a&&this._san.get_previous_sibling()!=a)g.set_child_above_sibling(this._san,a)}
  /* tiếng động; _gan: chủ vừa đụng tới mèo trong 20 giây qua */
  _gan(){return GLib.get_monotonic_time()-(this._dung||-1e9)<2e7}
  am(t,v){this._loa.phat(t,v,this._gan())}
  _cham(){this._dung=GLib.get_monotonic_time()}

  /* ---------- đồ tự may. Cửa sổ Tiệm may (tiem-may.js) ghi file, ở đây chỉ việc đọc:
     ~/.local/share/meo-nha/do/<dấu vân tay>.meodo là tủ đồ; $XDG_RUNTIME_DIR/meo-nha/thu.json là bộ đang may dở, mèo mặc thử ngay ---------- */
  _tuDo(){return GLib.build_filenamev([GLib.get_user_data_dir(),'meo-nha','do'])}
  _cho(){return GLib.build_filenamev([GLib.get_user_runtime_dir(),'meo-nha'])}
  /* biến bản đã kiểm thành một bộ đồ tên k. Hình thứ i giống lần trước (nhớ trong _dHinh) thì khỏi giải lại */
  _lapDo(o,k){const kho=GLib.build_filenamev([GLib.get_user_cache_dir(),'meo-nha','do']);GLib.mkdir_with_parents(kho,0o755);o.anh.forEach((q,i)=>{const t=`${k}:${i}`;if(this._dHinh.get(t)==q.d&&this._M.ANH[t])return;const f=`${kho}/${t.replace(/:/g,'-')}.png`;GLib.file_set_contents(f,GLib.base64_decode(q.d));const h=Cairo.ImageSurface.createFromPNG(f);if(!(h.getWidth()>0&&h.getWidth()<=512&&h.getHeight()>0&&h.getHeight()<=512))throw new Error('hình quá to');this._M.ANH[t]=h;this._dHinh.set(t,q.d);this._ve=(this._ve||0)+5});this._M.DO[k]=this._U.lamDo(this._M,o,k)}
  _quenDo(k){delete this._M.DO[k];for(const t of Object.keys(this._M.ANH))if(t.startsWith(k+':')){delete this._M.ANH[t];this._dHinh.delete(t)}}
  /* cho danh sách bộ tự may khớp với tủ; trả về true nếu có gì đổi */
  _napDo(){const d=this._tuDo(),L=[],doc=f=>new TextDecoder().decode(GLib.file_get_contents(f)[1]);let doi=false;try{const en=Gio.File.new_for_path(d).enumerate_children('standard::name,standard::size,time::modified',0,null);for(let i;i=en.next_file(null);){const m=/^([0-9a-f]{12})\.meodo$/.exec(i.get_name());if(m&&i.get_size()<25e5)L.push([i.get_attribute_uint64('time::modified'),m[1]])}en.close(null)}catch{}
    const co=L.sort((a,b)=>b[0]-a[0]).slice(0,SO_DO).map(q=>'toi:'+q[1]);for(const k of Object.keys(this._M.DO))if(k.startsWith('toi:')&&k!=THU&&!co.includes(k)){this._quenDo(k);doi=true}
    for(const k of co.reverse())if(!this._M.DO[k])try{const o=this._U.kiem(JSON.parse(doc(`${d}/${k.slice(4)}.meodo`)),this._M);if(o){this._lapDo(o,k);doi=true}}catch(e){console.warn(`Mèo nhà: bộ đồ ${k} hỏng: ${e.message}`)}return doi}
  /* cửa sổ Tiệm may vừa ghi gì đó. {o}: mặc thử; {luu}: đã cất vào tủ, mặc thật; không có file: thôi mặc thử */
  _docThu(dau){let t=null;try{t=JSON.parse(new TextDecoder().decode(GLib.file_get_contents(`${this._cho()}/thu.json`)[1]))}catch{}if(!t||![0,1,2].includes(t.con)||!GLib.file_test(`/proc/${t.pid|0}`,GLib.FileTest.EXISTS))t=null;
    if(t?.luu){if(t.luu==this._luuCu)return;this._luuCu=t.luu;if(dau)return;this._boThu();if(this._napDo()){this._oDo(this._M.DO)}const k='toi:'+t.luu,cu='toi:'+t.thay;if(this._M.DO[k]){this._opt.do=this._opt.do.map(q=>q==cu?k:q);this._cham();this.mac(t.con,k)}return}
    this._luuCu=null;const o=t&&this._U.kiem(t.o,this._M);if(!o){this._boThu();return}try{this._lapDo(o,THU)}catch{return}this._M.DO[THU].bo='thu';this._thu={con:t.con};this._mac();this._wake()}
  _boThu(){if(!this._thu)return;this._thu=null;this._mac();this._quenDo(THU);this._wake()}
  /* canh hai thư mục đó; file ghi liên tục thì gom lại 60 phần nghìn giây đọc một lần */
  _canhDo(){this._dHinh=new Map();this._docLong();this._lucLong??=null;this._ngoDo=[[this._tuDo(),()=>{if(this._napDo()){this._mac();this._oDo(this._M.DO);this._toMenu()}}],[this._cho(),()=>{this._docThu();this._docLong()}]].map(([d,f])=>{GLib.mkdir_with_parents(d,0o755);const m=Gio.File.new_for_path(d).monitor_directory(Gio.FileMonitorFlags.WATCH_MOVES,null);m.set_rate_limit(100);m._id=0;m.connect('changed',()=>{if(!m._id)m._id=GLib.timeout_add(GLib.PRIORITY_DEFAULT,60,()=>{m._id=0;try{f()}catch(e){console.error(`Mèo nhà: ${e}\n${e.stack}`)}return GLib.SOURCE_REMOVE})});return m})}
  /* mở một cửa sổ chạy ở tiến trình riêng */
  _moCua(file,ten,...L){try{const l=['gjs','-m',this.dir.get_child(file).get_path(),...L.map(String)].map(q=>GLib.shell_quote(q).replace(/%/g,'%%')).join(' ');Gio.AppInfo.create_from_commandline(l,ten,Gio.AppInfoCreateFlags.SUPPORTS_STARTUP_NOTIFICATION).launch([],global.create_app_launch_context(0,-1))}catch(e){console.error(`Mèo nhà: ${e}`);Main.notify('Mèo nhà',`Không mở được cửa sổ ${ten}.`)}}
  /* Tiệm may cho con đang chọn; id: bộ muốn sửa */
  _tiem(id=''){const i=this._chon,o=this._opt;this._moCua('tiem-may.js','Tiệm may cho mèo',i,o.mau[i]=='rieng'?JSON.stringify(o.long[i]):o.mau[i],id)}
  _cuaMinh(){const i=this._chon,o=this._opt;this._save();this._moCua('meo-minh.js','Mèo của mình',i,JSON.stringify({ten:o.ten[i],mau:o.mau[i],long:o.long[i]}))}

  mac(i,k){this._opt.do[i]=k;this._save();this._mac();this._bay?.thay();this._toMenu();const c=this.meo[i]?.pet.cat;if(c?.on&&c.calm)c.set('meow');this._wake()}
  so(n){if(n>this._opt.so)this._chon=n-1;this._opt.so=n;this._save();this._du();this._toMenu()}
  mau(i,k){if(k=='rieng'&&!this._opt.long[i])return;this._opt.mau[i]=k;this._save();this._toMenu();const c=this.meo[i]?.pet.cat;if(c?.on&&c.calm)c.set('meow');this._wake()}

  /* ---------- mỗi khung hình ---------- */
  _frame() {
    const t=GLib.get_monotonic_time(),dt=min(.1,(t-this._last)/1e6);if(dt<.004)return;this._last=t;   // không chạy dày hơn 250 lần/giây dù màn hình có gọi
    const [x,y,nut]=global.get_pointer();this._mouse.x=x;this._mouse.y=y;this._mouse.nut=!!(nut&(Clutter.ModifierType.BUTTON1_MASK|Clutter.ModifierType.BUTTON3_MASK));this._keoIcon(x,y,!!(nut&Clutter.ModifierType.BUTTON1_MASK));
    this._winAt-=dt;if(this._winAt<=0||this.meo.some(m=>m.pet.cat.s=='air')){this._winAt=this._lv?.5:.25;this._scan()}
    this._eyes(dt);this._bay?.khung(dt);const yen=this.meo.every(m=>m.nhip>1);for(const q of this._do)q.buoc(dt,yen);if((this._sanT-=dt)<0){this._sanT=.4;this._thuTu();this._ngoChu()}this._buocCan(dt);if(this._donHen>0&&(this._donHen-=dt)<=0)this._don();
    // con đang động thì theo màn hình, con ngồi yên khoảng 30 lần/giây, con ngủ khoảng 12 lần/giây
    this._gian=[.015,.015,.021,.027][this.meo.filter(m=>!m.nhip).length];   // càng nhiều con cùng động thì mỗi con vẽ lại thưa đi một chút (65, 47, 37 lần/giây), vị trí thì vẫn dời theo từng khung hình
    for(const m of this.meo){m.no+=dt;if(m.no<[0,.030,.075][m.nhip])continue;const d=min(.1,m.no);m.no=0;m.buoc(d)}
    // nhiều con cùng động thì chia lượt vẽ cho đều, con nào chờ lâu nhất vẽ trước, để không khung hình nào bị nặng
    const L=this.meo.filter(m=>m.cho).sort((a,b)=>b.gia-a.gia);for(const m of L.slice(0,max(1,ceil(L.length*dt/.02)))){m.hoa();this._ve=(this._ve||0)+(m.pet.cat.do?1.7:1)}
    this._ve=(this._ve||0)+.05+this._do.length*.09;this._nhanh();this._donRac()}
  /* Bộ dọn rác của GNOME 46 có lỗi: tự nó dọn thì chia làm nhiều đợt, lỡ dừng giữa chừng là mọi lệnh JavaScript bị chặn, cả màn hình đơ tới cả chục giây.
     Vẽ mèo sinh nhiều rác (`_ve` đếm số lần vẽ, đồ vật và mỗi khung hình cũng tính một phần) nên cứ RAC lần vẽ thì tự dọn trọn một lượt, tốn khoảng 10 đến 20 phần nghìn giây, không để rác đầy tới mức nó phải tự dọn. Ưu tiên lúc mèo đang yên */
  _donRac(){if(this._ve>RAC*2||this._ve>RAC&&this._lv>0){this._ve=0;System.gc()}}
  /* tay đang kéo biểu tượng mà mèo ở trên đó: mèo nhảy ra, chờ đọc lại chỗ mới của biểu tượng */
  _keoIcon(x,y,an){
    if(!an){if(this._keo)this._readIcons();this._keo=null;return}
    if(!this._keo){const ic=this._icons.find(i=>x>=i.x&&x<=i.x+i.w&&y>=i.top-4&&y<=i.top+i.size+34);this._keo={x,y,ic:ic&&this._iconSeen(ic)?ic:null};return}
    const k=this._keo;if(k.ic&&!k.xong&&abs(x-k.x)+abs(y-k.y)>14){k.xong=true;for(const m of this.meo){const c=m.pet.cat;if(c.on?.kind=='icon'&&c.on.id==k.ic.id)m.pet.popOut('MÉO!')}this._icons=this._icons.filter(i=>i.id!=k.ic.id)}}
  _nhanh(){this._pace(this._can?0:this._do.some(q=>q.nhanh)?0:min(this._do.some(q=>q.vua)?1:2,...this.meo.map(m=>m.nhip)))}
  /* nhịp chung: 0 theo màn hình, 1 thưa, 2 rất thưa (mọi con đều ngủ) */
  _pace(l){if(l==this._lv)return;this._lv=l;if(this._slow)GLib.source_remove(this._slow);this._slow=0;if(!l){this._line.start();return}this._line.stop();const id=this._slow=GLib.timeout_add(GLib.PRIORITY_DEFAULT,l==1?33:80,()=>{try{this._frame()}catch(e){if((this._hong=(this._hong||0)+1)<6)console.error(`Mèo nhà: ${e}\n${e.stack}`)}return this._slow==id?GLib.SOURCE_CONTINUE:GLib.SOURCE_REMOVE})}
  /* ---------- chủ đi rồi về ---------- */
  _ngoChu(){const n=this._idle();if(n>VANG)this._vang=n;else if(this._vang&&n<4){this._vang=0;this._donHen=.8}
    if(n<60&&(this._quanh=(this._quanh||0)+.4)>1200){this._quanh=0;this.meo.forEach((m,i)=>this._congThan(i,.8));if(this._thanDoi)this._save()}}   // ở bên nhau cũng thân dần: 20 phút một lần
  _don(){if(!this._bay||this._can||Main.overview.visible||Main.modalCount>0||Main.layoutManager.primaryMonitor?.inFullscreen)return;this._cham();this._bay.bat('don',true)}
  /* ---------- hộp hạt, cần câu lông vũ ---------- */
  hat(){if(!this._bay)return;if(!this._opt.bay.includes('bat'))this.bay('bat');this._cham();this._bay.bat('hat',true);this._wake()}
  /* cần câu nằm ở con trỏ cho tới khi bấm chuột, mở menu, hay bỏ máy đó một lúc */
  can(){if(this._can){this._cat_can();return}if(!this._N)return;const C=this._can=new this._N.Can(this._mouse,max(.8,this._opt.size)),v=this._vCan=new Vat({x:0,y:0,s:1,hz:1e3,ve:cr=>C.ve(cr),dem:()=>{this._ve=(this._ve||0)+.5}});v.x=this._mouse.x;v.y=this._mouse.y;this._canSan=false;this._canHen=0;this._cham();this._wake();this._toMenu()}
  _cat_can(){if(!this._can)return;this._can=null;this._vCan.bo();this._vCan=null;if(this._button)this._toMenu()}
  _buocCan(dt){const C=this._can;if(!C)return;const m=this._mouse;if(!m.nut)this._canSan=true;if(m.nut&&this._canSan||this._idle()>75||Main.overview.visible||Main.modalCount>0||Main.panel.menuManager?.activeMenu){this._cat_can();return}
    C.buoc(dt);const v=this._vCan;v.x=m.x;v.y=m.y;v.o=C.o.map((q,i)=>(i<2?floor(q/48):ceil(q/48))*48);v.cap(dt);if(!this._bay.L.length&&(this._canHen-=dt)<0){this._canHen=1;this._cham();this._bay.bat('cancau',true)}}
  /* xén bớt mép trong suốt của một file PNG */
  _xen(f){const b=GdkPixbuf.Pixbuf.new_from_file(f),p=b.get_pixels(),R=b.get_rowstride(),W=b.get_width(),H=b.get_height();let x0=W,x1=0,y0=H,y1=0;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(p[y*R+x*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}x0=max(0,x0-14);y0=max(0,y0-14);x1=min(W,x1+16);y1=min(H,y1+16);if(x1>x0&&y1>y0)b.new_subpixbuf(x0,y0,x1-x0,y1-y0).savev(f,'png',[],[])}
  /* ---------- chụp ảnh khoe: cả nhà ngồi cạnh nhau, nền trong suốt, viền dày như nhãn dán. Lưu vào thư mục Ảnh và chép sẵn để dán vào chat ---------- */
  _chup(){const M=this._M;if(!M)return;try{const n=this._opt.so,z=.9,RO=430,CAO=640,D=['ngoi','xoa','bep','ngoi','xoa','ngap'].sort(()=>Math.random()-.5),coTen=this._opt.ten.slice(0,n).some(t=>t),be=D.slice(0,n).map(k=>k=='bep'?610:RO),tam=be.map((b,i)=>200+be.slice(0,i).reduce((a,b)=>a+b,0)+b/2),W=ceil((be.reduce((a,b)=>a+b,0)+400)*z),H=ceil((CAO+(coTen?64:0))*z),s=new Cairo.ImageSurface(Cairo.Format.ARGB32,W,H),c=new Cairo.Context(s);
      for(let i=0;i<n;i++){const k=D[i],p=M.dang('beo',k,k=='ngap'?1.1:.35),x=(tam[i]-(k=='bep'?-60:20))*z,lat=k!='ngap'&&i==n-1&&n>1?-1:1;p.dau.r+=(Math.random()-.5)*.14;if(k!='xoa')p.mat={...p.mat,mo:max(p.mat.mo,k=='ngap'?0:.95),nx:.12,ny:.05};c.save();c.translate(k=='bep'&&lat<0?x-120*z:x,(CAO-26)*z);c.scale(z*lat,z);M.cairo(c,'beo',p,{mau:this._ma(i),do:this._opt.do[i],lat,vien:9,net:3.2,h:6});c.restore();
        const t=this._opt.ten[i];if(t){c.selectFontFace('Noto Sans',0,1);c.setFontSize(32*z);const w=c.textExtents(t).width+44*z,cx=tam[i]*z,y=(CAO+28)*z,r=27*z;c.newPath();c.arc(cx+w/2-r,y,r,-PI/2,PI/2);c.arc(cx-w/2+r,y,r,PI/2,PI*1.5);c.closePath();c.setSourceRGB(1,1,1);c.fill();c.setSourceRGB(.16,.17,.19);c.moveTo(cx-w/2+22*z,y+12*z);c.showText(t)}}
      c.$dispose();const g=GLib.build_filenamev([GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_PICTURES)||GLib.get_home_dir(),'Mèo nhà']);GLib.mkdir_with_parents(g,0o755);const f=`${g}/meo-${GLib.DateTime.new_now_local().format('%Y%m%d-%H%M%S')}.png`;s.writeToPNG(f);s.finish();this._xen(f);St.Clipboard.get_default().set_content(St.ClipboardType.CLIPBOARD,'image/png',new GLib.Bytes(GLib.file_get_contents(f)[1]));
      this._cham();this.am('ting',.8);for(const m of this.meo){for(let k=0;k<4;k++)m.pet.star();if(m.pet.cat.calm)m.pet.cat.set('meow')}this._wake();this._donSau();
      const nguon=new MessageTray.Source({title:'Mèo nhà',icon:this._hinh.gicon});Main.messageTray.add(nguon);const b=new MessageTray.Notification({source:nguon,title:'Đã chụp ảnh mèo',body:'Dán vào chat được luôn. Ảnh nằm trong thư mục Ảnh.',isTransient:true}),mo=u=>{try{Gio.AppInfo.launch_default_for_uri(u,global.create_app_launch_context(0,-1))}catch(e){console.error(`Mèo nhà: ${e}`)}};b.addAction('Xem ảnh',()=>mo(Gio.File.new_for_path(f).get_uri()));b.addAction('Mở thư mục',()=>mo(Gio.File.new_for_path(g).get_uri()));nguon.addNotification(b);return f
    }catch(e){console.error(`Mèo nhà: ${e}\n${e.stack}`);Main.notify('Mèo nhà','Không lưu được ảnh.')}}
  _wake(){if(this._line){this._last=GLib.get_monotonic_time();for(const m of this.meo){m.nhip=0;m.no=1}this._pace(0)}}
  _idle(){return global.backend.get_core_idle_monitor().get_idletime()/1e3}

  /* ---------- màn hình có những chỗ đứng nào ---------- */
  _scan() {
    const ws=global.workspace_manager.get_active_workspace(),out=[];
    for(const a of global.get_window_actors()){const w=a.meta_window;if(!w||w.minimized||!KINDS.includes(w.window_type)||w.skip_taskbar&&w.window_type==Meta.WindowType.NORMAL&&!w.get_wm_class()||!w.located_on_workspace(ws)||a.is_destroyed?.())continue;out.push({win:w,actor:a,r:w.get_frame_rect()})}
    this._wins=out;
    // cửa sổ đổi cỡ, mở thêm hay đóng bớt: chờ yên rồi nhìn lại đúng một lần
    const key=out.map(e=>`${e.win.get_id()}:${e.r.width}:${e.r.height}`).sort().join();if(key!=this._key){this._key=key;this._stale=true}else if(this._stale){this._stale=false;this.lookSoon()}
  }
  _alive(w){return this._wins.find(o=>o.win==w)}
  _monAt(x,y){const M=Main.layoutManager.monitors;let i=M.findIndex(m=>x>=m.x&&x<m.x+m.width&&y>=m.y-400&&y<=m.y+m.height+4);if(i<0)i=M.findIndex(m=>x>=m.x&&x<m.x+m.width);return i<0?Main.layoutManager.primaryIndex:i}
  _work(i){return Main.layoutManager.getWorkAreaForMonitor(i)}
  _bounds(){const M=Main.layoutManager.monitors;return{x0:min(...M.map(m=>m.x)),x1:max(...M.map(m=>m.x+m.width)),y0:min(...M.map(m=>m.y))}}
  /* mép trên của một cửa sổ, trừ phần bị cửa sổ khác che */
  _open(e){let seg=[[e.r.x,e.r.x+e.r.width]];const y=e.r.y,i=this._wins.indexOf(e);for(let j=i+1;j<this._wins.length;j++){const q=this._wins[j].r;if(y<q.y-2||y>q.y+q.height)continue;seg=seg.flatMap(([a,b])=>[[a,min(b,q.x)],[max(a,q.x+q.width),b]].filter(([a,b])=>b-a>50))}return seg}
  _iconSeen(ic){const x=ic.x+ic.w/2,y=ic.top+ic.size/2;return!this._wins.some(({r})=>x>r.x&&x<r.x+r.width&&y>r.y&&y<r.y+r.height)}
  _surf(o,m0) {
    const S=this._opt.size;
    if(o.kind=='floor'){if(!Main.layoutManager.monitors[o.m])return null;const a=this._work(o.m);return{y:a.y+a.height-3,x0:a.x,x1:a.x+a.width,ox:0,top:a.y}}
    if(o.kind=='icon'){const ic=this._icons.find(i=>i.id==o.id);if(!ic)return null;return{y:ic.top+4,x0:ic.x+ic.w/2-ic.size/2,x1:ic.x+ic.w/2+ic.size/2,ox:ic.x,rim:ic.top+ic.size*.30}}
    if(!o.win||!o.win.get_compositor_private())return null;if(o.win.minimized)return null;
    const e=this._alive(o.win),r=o.win.get_frame_rect();if(!e&&!o.win.located_on_workspace(global.workspace_manager.get_active_workspace()))return{hidden:true};
    const m=Main.layoutManager.monitors[o.win.get_monitor()];
    if(o.kind=='mat'){const on=m0.pet.cat.on,x=r.x+(o.dx0+o.dx1)/2,y=r.y+o.dy;return{y:y+3,x0:r.x+o.dx0,x1:r.x+o.dx1,ox:r.x,gone:o.gone||o.w!=r.width||o.h!=r.height,covered:this._topAt(on&&on.win==o.win&&on.id==o.id?m0.pet.cat.X:x,y+2)!=o.win}}
    if(o.kind=='in'){const fl=m?min(r.y+r.height,m.y+m.height):r.y+r.height;return{y:fl-7,x0:r.x+4,x1:r.x+r.width-4,ox:r.x,top:r.y}}
    if(m&&r.y<this._work(o.win.get_monitor()).y+70*S)return{hidden:true};   // sát thanh trên cùng thì không còn chỗ đứng
    if(e)e.r=r;const seg=e?this._open(e):[],x=m0.pet.cat.X,mine=o==m0.pet.cat.on||!!m0.pet.cat.on&&m0.pet.cat.on.win==o.win;
    if(mine)return{y:r.y+4,x0:r.x,x1:r.x+r.width,ox:r.x,covered:!seg.some(([a,b])=>x>=a-10&&x<=b+10)};
    if(!seg.length)return{hidden:true};const s=seg.find(([a,b])=>x>=a&&x<=b)||seg.sort((a,b)=>b[1]-b[0]-a[1]+a[0])[0];return{y:r.y+4,x0:s[0],x1:s[1],ox:r.x};
  }
  _plats(m){const L=[];for(const e of this._wins){const o={kind:'win',win:e.win},f=this._surf(o,m);if(f&&!f.hidden)L.push(o)}for(const o of this._mats){const f=this._surf(o,m);if(f&&!f.hidden&&!f.covered&&!f.gone)L.push(o)}for(const i of this._icons)if(this._iconSeen(i))L.push({kind:'icon',id:i.id,dir:i.dir});return L}
  _topAt(x,y){for(let i=this._wins.length-1;i>=0;i--){const{win,r}=this._wins[i];if(x>=r.x&&x<r.x+r.width&&y>=r.y&&y<r.y+r.height)return win}return null}
  _matsOf(w){return this._mats.filter(o=>o.win==w)}
  /* ---------- mắt mèo: tìm mặt phẳng trong nội dung cửa sổ; cả nhà nhìn chung một lần ---------- */
  _eyes(dt){this._matAt-=dt;const L=this.meo.filter(m=>!m.pet.cat.hide);if(!L.length||Main.overview.visible||this._bay?.L.some(d=>d.vatDs.size))return;   // đồ đang bày ra thì đừng chụp, lẫn vào hình

    // chụp màn hình làm khựng một nhịp, nên chỉ chụp khi mèo đang yên, hoặc đúng lúc cần (vừa nhấc mèo, tay sang cửa sổ khác)
    const held=L.find(m=>m.pet.cat.s=='held');if(held){const w=this._topAt(this._mouse.x,this._mouse.y);if(w&&w!=this._heldWin){this._heldWin=w;if(this._matAge()>1.5)this._matAt=0}}else this._heldWin=null;
    const day=L.filter(m=>!m.pet.quiet),still=held||this._lv>0||this._matAge()>25,fresh=this._matAge()>6&&this._idle()<this._matAge();   // không ai đụng máy từ lần chụp trước thì thôi
    if(this._matAt<=0&&day.length&&this._wins.length&&(this._need||still&&(held||fresh))){this._matAt=held?1e9:2;this._need=false;this._lookTime=GLib.get_monotonic_time();this._lookAll(held||day[Math.random()*day.length|0])}}
  _matAge(){return(GLib.get_monotonic_time()-(this._lookTime||0))/1e6}
  lookSoon(){this._matAt=min(this._matAt,.05);this._need=true}
  _lookAll(ai){if(this._look)return;const S=this._opt.size,man=this._monAt(ai.pet.cat.X,ai.pet.cat.Y),m=Main.layoutManager.monitors[man];if(!m||m.inFullscreen)return;
    const mask=this.meo.flatMap(({pet:{cat:c}})=>[c.X-80*S,c.Y-150*S,c.X+80*S,c.Y+60*S]).concat(this._do.filter(q=>!q.khuat).flatMap(({L:d,s})=>[d.x-d.rong*s,d.y-d.cao*s,d.x+max(d.rong,d.ten=='neu'?130:0)*s,d.y+6])).map(v=>String(floor(v))),wins=this._wins.map(e=>({win:e.win,r:e.win.get_frame_rect()}));let p;
    try{p=Gio.Subprocess.new(['gjs','-m',this.dir.get_child('mat-phang.js').get_path(),String(m.x),String(m.y),...mask],Gio.SubprocessFlags.STDIN_PIPE|Gio.SubprocessFlags.STDOUT_PIPE|Gio.SubprocessFlags.STDERR_SILENCE)}catch(e){return}
    this._look=p;const shot=new Shell.Screenshot(),mem=Gio.MemoryOutputStream.new_resizable(),stop=()=>{if(this._look==p)this._look=null;p.force_exit()};
    shot.screenshot_area(m.x,m.y,m.width,m.height,mem,(o,q)=>{try{o.screenshot_area_finish(q);mem.close(null)}catch(e){return stop()}if(this._look!=p)return stop();
      p.communicate_async(mem.steal_as_bytes(),null,(p,q)=>{let L=[];try{const[,out]=p.communicate_finish(q);L=JSON.parse(new TextDecoder().decode(out.toArray()))}catch(e){return stop()}if(this._look!=p)return;this._look=null;this._keepMats(L,wins,man)})})}
  _keepMats(L,wins,man){const out=[],S=this._opt.size,top=(x,y)=>{for(let i=wins.length-1;i>=0;i--){const r=wins[i].r;if(x>=r.x&&x<r.x+r.width&&y>=r.y&&y<r.y+r.height)return wins[i]}return null};
    for(const[a,b,y]of L){const e=top((a+b)/2,y+2);if(!e)continue;const r=e.r,x0=max(a,r.x+2),x1=min(b,r.x+r.width-2);if(x1-x0<90*S||y<r.y+14||y>r.y+r.height-24)continue;const now=e.win.get_compositor_private()?e.win.get_frame_rect():null;if(!now||now.width!=r.width||now.height!=r.height)continue;
      out.push({kind:'mat',win:e.win,dx0:x0-r.x,dx1:x1-r.x,dy:y-r.y,w:r.width,h:r.height,id:`${y-r.y}:${(x0-r.x)>>4}`})}this._mats=[...this._mats.filter(o=>o.win.get_compositor_private()&&o.win.get_monitor()!=man),...out]}
  /* thả mèo xuống đây thì vào đâu: sát mép trên = đậu trên nóc, bên trong = ở luôn trong cửa sổ, trên thư mục = chui vào */
  _dropAt(px,py,m){this._scan();for(let i=this._wins.length-1;i>=0;i--){const{win,r}=this._wins[i];if(px<r.x||px>r.x+r.width||py<r.y-40||py>r.y+r.height)continue;const f=this._surf({kind:'win',win},m);if(py<r.y+14&&f&&!f.hidden)return null;if(py>=r.y&&r.width>120*this._opt.size&&r.height>120*this._opt.size)return{kind:'in',win}}
    const ic=this._icons.find(i=>px>i.x&&px<i.x+i.w&&py>i.top-24&&py<i.top+i.size+20&&i.dir&&!this.meo.some(q=>q!=m&&q.pet.cat.on?.id==i.id));return ic?{kind:'icon',id:ic.id,dir:true}:null}

  /* ---------- biểu tượng desktop: tiện ích DING ghi toạ độ vào từng file ---------- */
  _watchIcons() {
    const path=GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_DESKTOP);if(!path||path==GLib.get_home_dir())return;
    this._desk=Gio.File.new_for_path(path);this._cancel=new Gio.Cancellable();
    try{const src=Gio.SettingsSchemaSource.new_from_directory('/usr/share/gnome-shell/extensions/ding@rastersoft.com/schemas',Gio.SettingsSchemaSource.get_default(),false).lookup('org.gnome.shell.extensions.ding',true);if(src)this._ding=new Gio.Settings({settings_schema:src})}catch{try{const s=Gio.SettingsSchemaSource.get_default().lookup('org.gnome.shell.extensions.ding',true);if(s)this._ding=new Gio.Settings({settings_schema:s})}catch{}}
    this._readIcons();this._iconTimer=GLib.timeout_add_seconds(GLib.PRIORITY_LOW,3,()=>{this._readIcons();return GLib.SOURCE_CONTINUE});
  }
  _readIcons() {
    if(this._reading)return;this._reading=true;const c=this._cancel,size=this._ding?.get_string('icon-size')||'standard',w=CELL[size]||120,sz=ICON[size]||64;
    const done=()=>{this._reading=false};
    this._desk.enumerate_children_async('standard::name,standard::type,standard::is-hidden,metadata::nautilus-icon-position',0,GLib.PRIORITY_LOW,c,(d,res)=>{let en;try{en=d.enumerate_children_finish(res)}catch{return done()}
      en.next_files_async(300,GLib.PRIORITY_LOW,c,(e,res)=>{let L;try{L=e.next_files_finish(res)}catch{return done()}done();if(!this._line)return;e.close_async(GLib.PRIORITY_LOW,null,null);const out=[];
        for(const i of L){if(i.get_is_hidden())continue;const p=(i.get_attribute_as_string('metadata::nautilus-icon-position')||'').split(',').map(Number);if(p.length<2||p.some(isNaN))continue;out.push({id:i.get_name(),dir:i.get_file_type()==Gio.FileType.DIRECTORY,x:p[0],w:w-4,top:p[1]+4,size:sz})}this._icons=out})});
  }

  /* ---------- nút và bảng chọn trên thanh trên cùng; kiểu dáng nằm ở kieu.css ---------- */
  _kieu(v){try{const t=St.ThemeContext.get_for_stage(global.stage).get_theme(),f=this.dir.get_child('kieu.css');v?t.load_stylesheet(f):t.unload_stylesheet(f)}catch(e){console.error(`Mèo nhà: ${e}`)}}
  _buildMenu() {
    this._kieu(true);this._kho=new Map();const b=this._button=new PanelMenu.Button(.5,'Mèo nhà'),M=b.menu,GIUA=Clutter.ActorAlign.CENTER;this._mat=Object.fromEntries(MAU.map(k=>[k,new Gio.FileIcon({file:this.dir.get_child(`mau-${k}.png`)})]));b.add_child(this._hinh=new St.Icon({icon_size:24,y_align:GIUA}));M.box.add_style_class_name('meo-menu');
    const chu=(text,style_class='',o)=>new St.Label({text,style_class,y_align:GIUA,...o}),hop=(L,style_class='',o)=>{const h=new St.BoxLayout({style_class,x_expand:true,...o});h.layout_manager.homogeneous=style_class=='meo-hang'&&!o;for(const n of L)h.add_child(n);return h};   // meo-hang: các ô rộng bằng nhau
    const nut=(k,ten,child,style_class,f,o)=>{const n=new St.Button({child,style_class,can_focus:true,track_hover:true,accessible_name:ten,...o});n._k=k;n.connect('clicked',f);return n};
    // bảng chọn chia trang: món nào thêm vào lúc `tr` đang là trang nào thì thuộc trang đó; tr rỗng là trang nào cũng thấy
    this._trang=new Map();this._tr='meo';let tr='';const them=r=>{M.addMenuItem(r);if(tr)this._trang.set(r,tr);return r},hang=n=>{const r=new PopupMenu.PopupBaseMenuItem({activate:false,hover:false,can_focus:false,style_class:'meo-dong'});r.add_child(n);return them(r)},vach=()=>them(new PopupMenu.PopupSeparatorMenuItem());
    // một dòng: chữ bên trái, dãy nút liền nhau bên phải
    const doan=(t,L,f,lop='')=>{const N=L.map(([k,ten,doc])=>nut(k,doc||ten,chu(ten),'meo-doan-nut',()=>f(k)));return[hop([chu(t,lop,{x_expand:true}),hop(N,'meo-doan',{x_expand:false})]),N]};
    const bat=(t,k,f)=>{const i=new PopupMenu.PopupSwitchMenuItem(t,this._opt[k]);i.connect('toggled',(o,v)=>{this._opt[k]=v;this._save();f(v)});them(i)},nho=t=>{const l=chu(t,'meo-tinh',{opacity:190,x_expand:true});l.clutter_text.line_wrap=true;return l};
    const lam=(t,lop,f)=>nut(t,t,chu(t,'',{x_align:GIUA}),lop,()=>{M.close();f();this._wake()},{x_expand:true}),nha=f=>()=>{this._cham();this._bay?.dung();this.meo.forEach(f)};
    this._nTrang=[['meo','Mèo'],['nha','Nhà cửa'],['choi','Chơi'],['chinh','Cài đặt']].map(([k,t])=>nut(k,`Trang ${t}`,chu(t,'',{x_align:GIUA}),'meo-doan-nut meo-tab',()=>{this._tr=k;this._toMenu()},{x_expand:true}));hang(hop(this._nTrang,'meo-doan'));

    // trang Mèo. Ba ô, mỗi ô một con: bấm vào con nào thì mọi thứ bên dưới là của con đó; ô trống bấm vào là nuôi thêm
    tr='meo';const[so,nSo]=doan('Nuôi mấy con',[1,2,3].map(n=>[n,`${n}`,`${n} con`]),n=>this.so(n));this._nSo=nSo;this._chon=0;
    this._o=[0,1,2].map(i=>{const mat=this._anh(84,70,()=>({mau:this._ma(i),do:this._opt.do[i]})),ten=chu('','meo-ten',{x_align:GIUA}),tinh=chu('','meo-tinh',{x_align:GIUA,opacity:170}),tim=this._hangTim(i),cong=chu('+','meo-cong',{x_align:GIUA,y_expand:true,opacity:140}),n=nut(i,'',hop([mat,ten,tinh,tim,cong],'',{vertical:true}),'meo-o',()=>{if(i<this._opt.so){this._chon=i;this._toMenu()}else this.so(i+1);const b=this._M?.DO[this._opt.do[this._chon]]?.bo;if(b&&b!=this._bo){this._bo=b;this._oDo(this._M.DO);this._toMenu()}},{x_expand:true});return Object.assign(n,{mat,ten,tinh,tim,cong})});
    this._nMau=MAU.map(k=>nut(k,TEN[k],new St.Icon({gicon:this._mat[k],icon_size:34}),'meo-mau',()=>this.mau(this._chon,k),{x_expand:true}));
    this._nMau.push(nut('rieng','Bộ lông tự pha',this._anh(34,34,()=>({mau:this._tenLong?.[this._chon]||'den',do:''}),true),'meo-mau',()=>this.mau(this._chon,'rieng'),{x_expand:true}));
    this._hDo=hop([],'meo-luoi',{vertical:true});this._bo='tet';this._nut=nut;this._hop=hop;this._nDo=[];
    hang(hop([so,hop(this._o,'meo-hang'),hop(this._nMau,'meo-hang'),lam('Đặt tên, pha màu lông giống mèo nhà bạn','meo-nut',()=>this._cuaMinh()),this._hDo],'meo-nhom',{vertical:true}));

    tr='nha';const[cay,nCay]=doan('Cây Tết',[['','Không'],['dao','Đào'],['mai','Mai'],['quat','Quất']],v=>this.trong(v));this._nCay=nCay;const[bay,nBay]=doan('Đồ Tết',[['noi','Nồi bánh'],['neu','Cây nêu'],['doi','Câu đối']],t=>this.bay(t)),[dung,nDung]=doan('Đồ của mèo',[['bat','Bát ăn'],['thung','Thùng các-tông']],t=>this.bay(t));this._nBay=[...nBay,...nDung];
    hang(hop([dung,cay,bay,nho('Kéo ngang để dời chỗ. Bấm vào bát là đổ thêm hạt.')],'meo-nhom',{vertical:true}));bat('Quây quần ở góc cây','goc',v=>{this._cham();if(v){this._bay?.dung();this._veGoc()}this._wake()});

    tr='choi';const can=lam('Cần câu lông vũ','meo-nut',()=>this._hen350(()=>this.can()));
    hang(hop([hop([lam('Lắc hộp hạt','meo-nut',()=>this._hen350(()=>this.hat())),can],'meo-hang',{}),nho('Cần câu nằm ở con trỏ: rê chuột cho mèo nhảy bắt, bấm chuột để cất.'),lam('Chụp ảnh cả nhà','meo-nut',()=>this._chup()),nho('Ảnh nền trong suốt, dán thẳng vào chat được.')],'meo-nhom',{vertical:true}));bat('Cho mèo phá','pha',v=>{if(!v)this._bay?.dung()});

    tr='chinh';const[co,nCo]=doan('Cỡ mèo',[['Nhỏ'],['Vừa'],['To']].map(([t],i)=>[CO[i],t]),v=>this.co(v));this._nCo=nCo;const[tieng,nTieng]=doan('Tiếng mèo',[[0,'Tắt'],[1,'Nhỏ'],[2,'Vừa']],v=>this.tieng(v));this._nTieng=nTieng;hang(hop([co,tieng],'meo-nhom',{vertical:true}));bat('Viền quanh mèo','rim',()=>this._wake());

    tr='';vach();hang(hop([lam('Bảo mèo làm trò','meo-nut meo-chinh',()=>this._ngau()),lam('Gọi ra đây','meo-nut',nha(m=>m.pet.call())),lam('Đi ngủ','meo-nut',nha(m=>{if(m.pet.cat.on)m.pet.cat.set('sleep')}))],'meo-hang',{}));
    this._nTat=new PopupMenu.PopupMenuItem('Tắt mèo');this._nTat.connect('activate',()=>this.tat(!this._opt.tat));M.addMenuItem(this._nTat);this._toMenu();Main.panel.addToStatusArea(this.uuid,b);
  }
  /* năm trái tim nhỏ dưới tên mèo: thân tới đâu tô tới đó */
  _hangTim(i){const a=new St.DrawingArea({width:62,height:12,x_align:Clutter.ActorAlign.CENTER});a.connect('repaint',()=>{const cr=a.get_context(),n=this._tim(i),t=this._opt.than[i];for(let k=0;k<5;k++){const x=7+k*12,y=6,s=4.6,T=()=>{cr.newPath();cr.moveTo(x,y+s);cr.curveTo(x-s*1.9,y-s*.3,x-s*.8,y-s*1.4,x,y-s*.4);cr.curveTo(x+s*.8,y-s*1.4,x+s*1.9,y-s*.3,x,y+s)};T();cr.setSourceRGBA(.5,.5,.5,.38);cr.fill();const u=k<n?1:k==n?(t-(MOC[k-1]||0))/(MOC[k]-(MOC[k-1]||0)):0;if(u>.02){cr.save();cr.rectangle(x-5.5,0,11*u,12);cr.clip();T();cr.setSourceRGBA(.94,.42,.55,1);cr.fill();cr.restore()}}cr.$dispose()});return a}
  /* hình con mèo đang ngồi, vẽ thẳng bằng mã nên thấy đúng màu và đồ đang mặc; mat: chỉ lấy cái đầu */
  _anh(w,h,f,mat){const a=new St.DrawingArea({width:w,height:h,x_align:Clutter.ActorAlign.CENTER});a.connect('repaint',()=>{const cr=a.get_context(),M=this._M;if(M)try{const[W,H]=a.get_surface_size(),o=f(),k=[o.mau,o.do,!!mat,W,H].join();let s=this._kho.get(k);
      if(!s){s=new Cairo.ImageSurface(Cairo.Format.ARGB32,W,H);const c=new Cairo.Context(s),p=M.dang('beo','ngoi',.6),z=H/(mat?372:512);if(mat){p.mat.nx=p.dau.x=p.dau.r=0;p.duoi=p.duoi.map(()=>[0,-90,10])}c.translate(W/2-(mat?0:40*z),mat?H+110*z:H-8*z);c.scale(z,z);M.cairo(c,'beo',p,{...o,vien:1.2/z,net:max(2.6,.85/z),h:9});c.$dispose();this._kho.set(k,s);this._donSau()}   // vẽ một lần rồi cất, lần sau dán lại
      cr.setSourceSurface(s,0,0);cr.paint()}catch(e){console.error(`Mèo nhà: ${e}`)}cr.$dispose()});return a}
  /* cái đầu mèo trên thanh trên cùng; lông tự pha thì vẽ ra một file nhỏ */
  _hinhDau(){const k=this._ma(0);if(this._mat[k])return this._mat[k];if(this._opt.mau[0]!='rieng'||!this._M)return this._mat[this._giong(0)];if(this._dauRieng?.k!=k)try{const s=new Cairo.ImageSurface(Cairo.Format.ARGB32,96,96),c=new Cairo.Context(s),p=this._M.dang('beo','ngoi',.6),g=GLib.build_filenamev([GLib.get_user_cache_dir(),'meo-nha']),f=`${g}/dau-${this._opt.long[0]&&GLib.compute_checksum_for_string(GLib.ChecksumType.MD5,JSON.stringify(this._opt.long[0]),-1)}.png`;p.mat.nx=p.dau.x=p.dau.r=0;for(const k of['tt','tp','st','sp'])p[k]={n:p[k].n.map(()=>[0,-262,4]),s:0};p.than=p.than.map(()=>[0,-262,10]);p.bung=p.bung.map(()=>[0,-262,10]);p.duoi=p.duoi.map(()=>[0,-262,4]);p.ngan=p.ngan.map(q=>({...q,s:0}));c.translate(48,132);c.scale(.33,.33);this._M.cairo(c,'beo',p,{mau:k,lat:1,vien:7,net:5,h:6});c.$dispose();GLib.mkdir_with_parents(g,0o755);s.writeToPNG(f);s.finish();this._dauRieng={k,i:new Gio.FileIcon({file:Gio.File.new_for_path(f)})}}catch(e){console.error(`Mèo nhà: ${e}`);return this._mat.den}return this._dauRieng.i}
  /* vẽ hình mới cho bảng chọn cũng sinh rác: vẽ xong cả loạt thì dọn luôn, xem _donRac */
  _donSau(){if(!this._idGom)this._idGom=GLib.timeout_add(GLib.PRIORITY_DEFAULT_IDLE,120,()=>{this._idGom=0;this._ve=0;System.gc();return GLib.SOURCE_REMOVE})}
  /* mấy hàng trang phục, ô đầu là không mặc gì; vẽ trên chính con mèo đang chọn */
  _oDo(DO){this._hDo.destroy_all_children();const chu=t=>new St.Label({text:t}),bo={tet:'Tết',que:'Quê mình',giap:'Con giáp',dep:'Đồ đẹp',anime:'Anime',toi:'Của tôi'},COT=7;this._nBo=Object.entries(bo).map(([k,t])=>this._nut(k,`Trang phục ${t}`,chu(t),'meo-doan-nut',()=>{this._bo=k;this._oDo(DO);this._toMenu()},{x_expand:true}));this._hDo.add_child(this._hop(this._nBo,'meo-doan'));
    // bấm lại bộ đang mặc thì cũng là cởi ra
    const toi=this._bo=='toi',L=['',...Object.keys(DO).filter(k=>DO[k].bo==this._bo)];this._nDo=L.map(k=>this._nut(k,k?DO[k].ten:'Không mặc gì',this._anh(42,42,()=>({mau:this._ma(this._chon),do:k}),true),'meo-mau meo-ao',(n,b)=>toi&&k&&b==3?(this._button.menu.close(),this._tiem(k.slice(4))):this.mac(this._chon,this._opt.do[this._chon]==k?'':k),{x_expand:true,...toi&&k?{button_mask:St.ButtonMask.ONE|St.ButtonMask.THREE}:{}}));
    const O=[...this._nDo];if(toi)O.splice(1,0,this._nut('+','May đồ mới',new St.Label({text:'+',style_class:'meo-cong',width:42,height:42,x_align:Clutter.ActorAlign.CENTER,style:'text-align:center'}),'meo-mau meo-ao',()=>{this._button.menu.close();this._tiem()},{x_expand:true}));
    for(let i=0;i<Math.max(toi?7:14,O.length);i+=COT){const o=O.slice(i,i+COT);while(o.length<COT)o.push(new St.Widget({x_expand:true,height:48}));this._hDo.add_child(this._hop(o,'meo-hang'))}
    if(toi)this._hDo.add_child(new St.Label({text:O.length>2?'Bấm dấu + để may bộ mới. Bấm chuột phải vào một bộ để sửa.':'Bấm dấu + để tự may cho mèo một bộ.',style_class:'meo-tinh',opacity:190,height:48}))}
  /* bấm "Bảo mèo làm trò": chờ bảng chọn đóng lại rồi mèo tự bày một trò ngẫu nhiên */
  _ngau(){this._hen350(()=>{if(!this._bay.ngau(this._opt.pha&&!this._opt.goc))this.meo[0]?.pet.say('MEO?',1.8)})}
  _hen350(f){this._cham();if(this._sau)GLib.source_remove(this._sau);this._sau=GLib.timeout_add(GLib.PRIORITY_DEFAULT,350,()=>{this._sau=0;if(this._bay)f();this._wake();return GLib.SOURCE_REMOVE})}
  tieng(v){this._opt.tieng=this._loa.muc=v;this._save();this._toMenu();this._loa.phat(`thuong-${this._giong(0)}`)}   // kêu một tiếng cho nghe thử
  co(v){this._bay?.dung();this._opt.size=v;for(const m of this.meo)m.pet.setSize(v);this._trong(true);this._save();this._toMenu();this._wake()}
  /* cho bảng chọn khớp với lựa chọn đang có */
  _toMenu(){
    const{so,mau,do:mac,size,tat}=this._opt,i=this._chon=min(this._chon,so-1);for(const q of this._button.menu._getMenuItems())q.visible=q==this._nTat||!tat&&(!this._trang.has(q)||this._trang.get(q)==this._tr);for(const n of this._nTrang)n.checked=n._k==this._tr;
    this._nTat.label.text=tat?'Bật mèo':'Tắt mèo';this._hinh.gicon=this._hinhDau();this._hinh.opacity=tat?90:255;for(const n of this._nSo)n.checked=n._k==so;for(const n of this._nCo)n.checked=n._k==size;for(const n of this._nTieng)n.checked=n._k==this._opt.tieng;for(const n of this._nCay)n.checked=n._k==this._opt.cay;for(const n of this._nBay)n.checked=this._opt.bay.includes(n._k);for(const n of this._nMau){n.checked=n._k==mau[i];if(n._k=='rieng'){n.visible=!!this._opt.long[i];n.child.queue_repaint()}}if(this._M){for(const n of this._nDo){n.checked=n._k==mac[i];n.child.queue_repaint()}for(const n of this._nBo)n.checked=n._k==this._bo}
    this._o.forEach((n,j)=>{const co=j<so,t=this._tinh?.[this._giong(j)]?.ten||'',ten=this._goi(j);n.checked=co&&j==i&&so>1;n.mat.visible=n.ten.visible=n.tinh.visible=n.tim.visible=co;n.cong.visible=!co;n.accessible_name=co?`Con ${j+1}: ${ten}, ${t}, thân ${this._tim(j)} trên 5 tim`:'Nuôi thêm một con';if(co){n.mat.queue_repaint();n.tim.queue_repaint();n.ten.text=ten;n.tinh.text=this._M?.DO[mac[j]]?.ten.toLowerCase()||t}})}
}
