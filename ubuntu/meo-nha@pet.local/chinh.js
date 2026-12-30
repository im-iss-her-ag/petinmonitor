// Nối mấy con mèo với màn hình GNOME. Nha: phần dùng chung (cửa sổ, biểu tượng, chuột, nhịp vẽ, menu). Con: từng con mèo.
import System from 'system';
import GnomeDesktop from 'gi://GnomeDesktop';
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Meta from 'gi://Meta';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import Shell from 'gi://Shell';
import GdkPixbuf from 'gi://GdkPixbuf';

const RAC=globalThis.RAC_THU??300;   // bao nhiêu lần vẽ mèo thì dọn rác một lượt
const {min,max,abs,PI,sin,cos,floor,ceil}=Math;
const FXW=340,FXH=320;
const CELL={tiny:70,small:90,standard:120,large:130},ICON={tiny:36,small:48,standard:64,large:96};
// dời hình bằng phép tịnh tiến: không bắt cả màn hình tính lại bố cục mỗi khung
const at=(a,x,y)=>{if(a._x!=x){a._x=x;a.translation_x=x}if(a._y!=y){a._y=y;a.translation_y=y}};
const KINDS=[Meta.WindowType.NORMAL,Meta.WindowType.DIALOG,Meta.WindowType.MODAL_DIALOG,Meta.WindowType.UTILITY];
const MAU=['den','trang','tamthe','muop','xam'],DAU=['den','trang','tamthe'],CO=[.55,.78,1.15];   // màu lông, màu lúc đầu của ba con, ba cỡ

/* ======================== một món đồ bày trên màn hình (cho choi.js) ======================== */
class Vat {
  // x, y chỗ đặt; o [trái, trên, phải, dưới] khung vẽ nhân với cỡ s; ve(cr, t); hz số lần vẽ lại mỗi giây, 0 là chỉ khi `ban`
  constructor(o){Object.assign(this,{x:0,y:0,s:1,g:0,o:[-20,-20,20,20],hz:0,t:0,cu:0,ban:true},o);const a=this.a=new St.DrawingArea({reactive:false,visible:false});a._meo=true;a.connect('repaint',()=>{const cr=a.get_context();cr.translate(-this.L,-this.T);cr.scale(max(.01,this.s),max(.01,this.s));if(this.g)cr.rotate(this.g);try{this.ve(cr,this.t)}finally{cr.$dispose()}});global.window_group.add_child(a)}
  cap(dt){this.t+=dt;this.cu+=dt;const{a,s,o}=this;if(this.ban||this.hz&&this.cu>=1/this.hz){this.ban=false;this.cu=0;this.L=floor(o[0]*s)-1;this.T=floor(o[1]*s)-1;const w=ceil((ceil(o[2]*s)+1-this.L)/16)*16,h=ceil((ceil(o[3]*s)+1-this.T)/16)*16;if(a.width!=w||a.height!=h)a.set_size(w,h);a.queue_repaint();if(!a.visible)a.show()}
    at(a,floor(this.x)+this.L,floor(this.y)+this.T);let q=a.get_next_sibling();while(q&&q._meo)q=q.get_next_sibling();if(q)global.window_group.set_child_above_sibling(a,null)}
  bo(){this.a?.destroy();this.a=null}
}

/* ======================== một con mèo ======================== */
class Con {
  constructor(nha,i){const env={id:i,tinh:()=>nha._tinh?.[nha._opt.mau[i]],idle:()=>nha._idle(),mats:w=>nha._matsOf(w),mouse:nha._mouse,surf:o=>nha._surf(o,this),plats:()=>nha._plats(this),floorAt:x=>({kind:'floor',m:nha._monAt(x,this.pet.cat.Y)}),bounds:()=>nha._bounds(),dropAt:(x,y)=>nha._dropAt(x,y,this),ban:()=>nha.meo.filter(m=>m!=this).map(m=>m.pet.cat)};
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
  _doi(){const c=this.pet.cat,S=this.pet.S,k=this._k,cut=c.s=='nest'?(c.cut||0)*S:0;at(this._two,c.X+this.ox,c.Y+this.oy);
    const hh=max(24,(c.top||60)-cut),hq=ceil(hh/8)*8,hw=ceil((k.x1-k.x0)/8)*8;if(this._hit.width!=hw||this._hit.height!=hq)this._hit.set_size(hw,hq);at(this._hit,floor(c.X+(k.x0+k.x1-hw)/2),floor(c.Y-cut-hh));
    const fx=this.pet.fx();if(fx.length||this._hadFx){at(this._fx,floor(c.X-FXW/2),floor(c.Y-FXH+60));this._fx.queue_repaint()}this._hadFx=fx.length>0}
  _paint2(area) {
    const cr=area.get_context(),c=this.pet.cat,k=this._k;if(!k||!this.ve){cr.$dispose();return}const S=this.pet.S,{p,z}=k,[w]=area.get_surface_size();
    if(c.s=='nest'){cr.rectangle(0,0,w,max(0,-(c.cut||0)*S-this.oy));cr.clip()}
    cr.translate(-this.ox,-this.oy);cr.scale(z,z);if(k.rot){cr.translate(0,k.tam);cr.rotate(k.rot);cr.translate(0,-k.tam)}cr.scale(k.lat,1);
    this.nha._M.cairo(cr,'beo',p,{mau:this.nha._opt.mau[this.i],lat:k.lat,vien:this.nha._opt.rim?1/z:0,net:max(2.6,.85/z),h:max(8.5,min(11,2/z))});for(const q of c.mon||[]){cr.newPath();q.ve(cr,p)}cr.$dispose();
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
    if(e.get_button()!=1)return Clutter.EVENT_PROPAGATE;const[x,y]=e.get_coords();this._drag={x,y,moved:false};this._grab=global.stage.grab(this._hit);global.display.set_cursor(Meta.Cursor.DND_IN_DRAG);return Clutter.EVENT_STOP;
  }
  _motion(e) {
    const[x,y]=e.get_coords(),m=this.nha._mouse;if(!this._drag){this.pet.rub(min(40,Math.hypot(x-(this._mx??x),y-(this._my??y))));if(this.nhip>1){this.nhip=1;this.nha._nhanh()}this._mx=x;this._my=y;return Clutter.EVENT_STOP}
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
    this._mouse={x:0,y:0,on:true,rub:0};this._opt={size:.78,rim:true,so:1,mau:[...DAU],pha:true,...this._read(),di:.62};this.meo=[];this._icons=[];this._winAt=0;this._gian=.015;this._wins=[];this._mats=[];this._matAt=0;
    this._buildMenu();this._watchIcons();
    this._line=new Clutter.Timeline({actor:global.window_group,duration:1000,repeat_count:-1});this._line.connect('new-frame',()=>this._frame());this._last=GLib.get_monotonic_time();this._lv=-1;
    // canh chừng: lỡ có lần GNOME nuốt mất nhịp hẹn giờ (xem _donRac) thì mèo đứng hình mãi, nên mỗi phút, và mỗi lần con trỏ đổi hình hay đổi cửa sổ, ngó một lần, đứng thì cho chạy lại
    this._dongHo=new GnomeDesktop.WallClock();const ngo=()=>{if(GLib.get_monotonic_time()-this._last>2e6){this._slow=0;this._lv=-1;this._wake()}};this._ngo=[[this._dongHo,'notify::clock'],[global.backend.get_cursor_tracker?.()??Meta.CursorTracker.get_for_display(global.display),'cursor-changed'],[global.display,'notify::focus-window']].map(([o,k])=>[o,o.connect(k,ngo)]);
    this._load2().catch(e=>console.error(`Mèo nhà: ${e}\n${e.stack}`));
  }
  disable() {
    for(const[o,i]of this._ngo)o.disconnect(i);this._ngo=[];this._dongHo=null;
    this._bay?.dung();this._bay=null;
    for(const m of this.meo)m.bo();this.meo=[];this._line.stop();this._line=null;if(this._slow)GLib.source_remove(this._slow);this._slow=0;if(this._sau)GLib.source_remove(this._sau);this._sau=0;if(this._iconTimer)GLib.source_remove(this._iconTimer);this._iconTimer=0;
    this._cancel?.cancel();this._cancel=null;this._ding=null;this._button.destroy();this._button=null;this._M=null;this._wins=this._icons=this._mats=[];this._look?.force_exit();this._look=null;
  }
  async _load2(){const[m,h,b]=await Promise.all(['meo2d.js','hinh2d.js','choi.js'].map(f=>import(this.dir.get_child(f).get_uri())));if(!this._line)return;this._M=m.default;this._tao=h.tao;this._tinh=b.TINH;this._bay=this._lapBay(b.Bay);this._choi(b);this._toMenu();this._du();System.gc()}

  /* cho choi.js mượn tay chân: nhìn cửa sổ, dời con trỏ, bày đồ */
  _lapBay(Bay){const m=this._mouse,mo=()=>Main.overview.visible||Main.panel.menuManager?.activeMenu||Main.modalCount>0||!!Main.sessionMode.isLocked;
    return new Bay({meo:()=>this.meo,co:()=>this._opt.size,surf:(o,q)=>this._surf(o,q),san:(x,y)=>({kind:'floor',m:this._monAt(x,y)}),bien:(x,y)=>{const q=Main.layoutManager.monitors[this._monAt(x,y)];return{x0:q.x,x1:q.x+q.width}},chuot:m,nut:()=>!!m.nut,nghi:()=>this._idle(),
      dat:(x,y)=>{x=Math.round(x);y=Math.round(y);Clutter.get_default_backend().get_default_seat().warp_pointer(x,y);m.x=x;m.y=y;return[x,y]},khuat:q=>!!Main.layoutManager.monitors[this._monAt(q.pet.cat.X,q.pet.cat.Y)]?.inFullscreen,
      cuaSo:(x,y)=>x==null?this._wins.at(-1)?.win:this._topAt(x,y),cua:w=>{if(!w.get_compositor_private()||w.minimized||!this._alive(w))return null;return w.get_frame_rect()},noc:q=>this._plats(q).filter(o=>o.kind=='win').sort(()=>Math.random()-.5)[0],
      ban:()=>false,mau:q=>this._opt.mau[q.i],M:()=>this._M,vat:o=>new Vat(o),truoc:q=>{const g=global.window_group;let a=null;for(let n=q._layer.get_next_sibling();n&&n._meo;n=n.get_next_sibling())if(n.name=='meo-nha')a=n;if(a)g.set_child_above_sibling(q._layer,a)},choi:()=>!mo(),pha:()=>this._opt.pha&&!mo()})}

  /* ---------- nuôi mấy con, con nào màu gì; nhớ cho lần sau ---------- */
  _file(){return GLib.build_filenamev([GLib.get_user_config_dir(),'meo-nha.json'])}
  _read(){try{const o=JSON.parse(new TextDecoder().decode(GLib.file_get_contents(this._file())[1])),k={};if(CO.includes(o.size))k.size=o.size;if(typeof o.rim=='boolean')k.rim=o.rim;if(typeof o.pha=='boolean')k.pha=o.pha;if([1,2,3].includes(o.so))k.so=o.so;if(Array.isArray(o.mau))k.mau=DAU.map((d,i)=>MAU.includes(o.mau[i])?o.mau[i]:d);return k}catch{return{}}}
  _save(){try{const{size,rim,so,mau,pha}=this._opt;GLib.file_set_contents(this._file(),JSON.stringify({size,rim,so,mau,pha}))}catch(e){console.error(`Mèo nhà: ${e}`)}}
  _du(){if(!this._M)return;while(this.meo.length>this._opt.so)this.meo.pop().bo();while(this.meo.length<this._opt.so)this.meo.push(new Con(this,this.meo.length));this._wake()}
  so(n){this._opt.so=n;this._save();this._du();this._toMenu()}
  mau(i,k){this._opt.mau[i]=k;this._save();this._toMenu();const c=this.meo[i]?.pet.cat;if(c?.on&&c.calm)c.set('meow');this._wake()}

  /* ---------- mỗi khung hình ---------- */
  _frame() {
    const t=GLib.get_monotonic_time(),dt=min(.1,(t-this._last)/1e6);if(dt<.004)return;this._last=t;   // không chạy dày hơn 250 lần/giây dù màn hình có gọi
    const [x,y,nut]=global.get_pointer();this._mouse.x=x;this._mouse.y=y;this._mouse.nut=!!(nut&(Clutter.ModifierType.BUTTON1_MASK|Clutter.ModifierType.BUTTON3_MASK));this._keoIcon(x,y,!!(nut&Clutter.ModifierType.BUTTON1_MASK));
    this._winAt-=dt;if(this._winAt<=0||this.meo.some(m=>m.pet.cat.s=='air')){this._winAt=this._lv?.5:.25;this._scan()}
    this._eyes(dt);this._bay?.khung(dt);
    // con đang động thì theo màn hình, con ngồi yên khoảng 30 lần/giây, con ngủ khoảng 12 lần/giây
    this._gian=[.015,.015,.021,.027][this.meo.filter(m=>!m.nhip).length];   // càng nhiều con cùng động thì mỗi con vẽ lại thưa đi một chút (65, 47, 37 lần/giây), vị trí thì vẫn dời theo từng khung hình
    for(const m of this.meo){m.no+=dt;if(m.no<[0,.030,.075][m.nhip])continue;const d=min(.1,m.no);m.no=0;m.buoc(d)}
    // nhiều con cùng động thì chia lượt vẽ cho đều, con nào chờ lâu nhất vẽ trước, để không khung hình nào bị nặng
    const L=this.meo.filter(m=>m.cho).sort((a,b)=>b.gia-a.gia);for(const m of L.slice(0,max(1,ceil(L.length*dt/.02)))){m.hoa();this._ve=(this._ve||0)+1}
    this._nhanh();this._donRac()}
  /* Bộ dọn rác của GNOME 46 có lỗi: tự nó dọn thì chia làm nhiều đợt, lỡ dừng giữa chừng là mọi lệnh JavaScript bị chặn, cả màn hình đơ tới cả chục giây.
     Vẽ mèo sinh nhiều rác nên cứ RAC lần vẽ thì tự dọn trọn một lượt, tốn khoảng 10 đến 20 phần nghìn giây, không để rác đầy tới mức nó phải tự dọn. Ưu tiên lúc mèo đang yên */
  _donRac(){if(this._ve>RAC*2||this._ve>RAC&&this._lv>0){this._ve=0;System.gc()}}
  /* tay đang kéo biểu tượng mà mèo ở trên đó: mèo nhảy ra, chờ đọc lại chỗ mới của biểu tượng */
  _keoIcon(x,y,an){
    if(!an){if(this._keo)this._readIcons();this._keo=null;return}
    if(!this._keo){const ic=this._icons.find(i=>x>=i.x&&x<=i.x+i.w&&y>=i.top-4&&y<=i.top+i.size+34);this._keo={x,y,ic:ic&&this._iconSeen(ic)?ic:null};return}
    const k=this._keo;if(k.ic&&!k.xong&&abs(x-k.x)+abs(y-k.y)>14){k.xong=true;for(const m of this.meo){const c=m.pet.cat;if(c.on?.kind=='icon'&&c.on.id==k.ic.id)m.pet.popOut('MÉO!')}this._icons=this._icons.filter(i=>i.id!=k.ic.id)}}
  _nhanh(){this._pace(this.meo.length?min(...this.meo.map(m=>m.nhip)):2)}
  /* nhịp chung: 0 theo màn hình, 1 thưa, 2 rất thưa (mọi con đều ngủ) */
  _pace(l){if(l==this._lv)return;this._lv=l;if(this._slow)GLib.source_remove(this._slow);this._slow=0;if(!l){this._line.start();return}this._line.stop();const id=this._slow=GLib.timeout_add(GLib.PRIORITY_DEFAULT,l==1?33:80,()=>{try{this._frame()}catch(e){if((this._hong=(this._hong||0)+1)<6)console.error(`Mèo nhà: ${e}\n${e.stack}`)}return this._slow==id?GLib.SOURCE_CONTINUE:GLib.SOURCE_REMOVE})}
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
    const mask=this.meo.flatMap(({pet:{cat:c}})=>[c.X-80*S,c.Y-150*S,c.X+80*S,c.Y+60*S]).map(v=>String(floor(v))),wins=this._wins.map(e=>({win:e.win,r:e.win.get_frame_rect()}));let p;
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

  /* ---------- nút trên thanh trên cùng ---------- */
  _buildMenu() {
    const b=this._button=new PanelMenu.Button(.5,'Mèo nhà');b.add_child(new St.Label({text:'🐈‍⬛',y_align:Clutter.ActorAlign.CENTER}));const M=b.menu,act=(t,f)=>{const i=new PopupMenu.PopupMenuItem(t);i.connect('activate',()=>{f();this._wake()});M.addMenuItem(i)},vach=()=>M.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
    // một hàng: chữ bên trái, dãy nút bên phải; bấm nút thì menu vẫn mở
    const hang=(t,L)=>{const r=new PopupMenu.PopupBaseMenuItem({activate:false,hover:false,can_focus:false});r.add_child(new St.Label({text:t,y_align:Clutter.ActorAlign.CENTER,x_expand:true,style:'padding-right:16px'}));const h=new St.BoxLayout({style:'spacing:6px'});for(const n of L)h.add_child(n);r.add_child(h);M.addMenuItem(r);r._chu=r.get_children().find(q=>q instanceof St.Label&&q.text==t);return r};
    const nut=(k,ten,child,f)=>{const n=new St.Button({child,can_focus:true,accessible_name:ten});n._k=k;n.connect('clicked',f);return n};
    this._nSo=[1,2,3].map(n=>nut(n,`${n} con`,new St.Label({text:`${n}`,style:'min-width:32px;text-align:center',y_align:Clutter.ActorAlign.CENTER}),()=>this.so(n)));hang('Số mèo',this._nSo);
    const TEN={den:'Đen',trang:'Trắng',tamthe:'Tam thể',muop:'Mướp',xam:'Xám tro'};this._nMau=[0,1,2].map(i=>MAU.map(k=>nut(k,TEN[k],new St.Icon({gicon:new Gio.FileIcon({file:this.dir.get_child(`mau-${k}.png`)}),icon_size:36}),()=>this.mau(i,k))));this._hMau=this._nMau.map((L,i)=>hang(`Con ${i+1}`,L));vach();
    act('Gọi mèo ra đây',()=>(this._bay?.dung(),this.meo).forEach(m=>m.pet.call()));act('Đi ngủ',()=>(this._bay?.dung(),this.meo).forEach(m=>{if(m.pet.cat.on)m.pet.cat.set('sleep')}));this._mTro=new PopupMenu.PopupSubMenuMenuItem('Bảo mèo làm');M.addMenuItem(this._mTro);
    const p=new PopupMenu.PopupSwitchMenuItem('Cho mèo phá',this._opt.pha);p.connect('toggled',(o,v)=>{this._opt.pha=v;this._save();if(!v)this._bay?.dung()});M.addMenuItem(p);vach();
    const sz=(t,v)=>act(t,()=>this.co(v));sz('Cỡ nhỏ',CO[0]);sz('Cỡ vừa',CO[1]);sz('Cỡ to',CO[2]);vach();
    const i=new PopupMenu.PopupSwitchMenuItem('Viền quanh mèo',this._opt.rim);i.connect('toggled',(o,v)=>{this._opt.rim=v;this._save();this._wake()});M.addMenuItem(i);this._toMenu();Main.panel.addToStatusArea(this.uuid,b);
  }
  /* mục "Bảo mèo làm": xem ngay một trò, khỏi chờ nó tự bày */
  _choi({TRO,PHA}){const M=this._mTro.menu;for(const q of [...TRO,...PHA]){const i=new PopupMenu.PopupMenuItem(q.t);i._it=q.it;i.connect('activate',()=>{this._sau=GLib.timeout_add(GLib.PRIORITY_DEFAULT,400,()=>{this._sau=0;this._bay?.bat(q.ma,true);this._wake();return GLib.SOURCE_REMOVE})});M.addMenuItem(i)}}
  co(v){this._bay?.dung();this._opt.size=v;for(const m of this.meo)m.pet.setSize(v);this._save();this._wake()}
  _toMenu(){const kieu=(n,on,so)=>{n.style=`padding:${so?'7px 4px':'3px'};border-radius:10px;border:2px solid ${on?'#f0b429':'transparent'};background-color:${on?'rgba(240,180,41,.18)':'rgba(128,128,128,.22)'};`;n.checked=on};for(const n of this._nSo)kieu(n,n._k==this._opt.so,true);this._nMau.forEach((L,i)=>{this._hMau[i].visible=i<this._opt.so;const ten=this._tinh?.[this._opt.mau[i]]?.ten;if(this._hMau[i]._chu)this._hMau[i]._chu.text=ten?`Con ${i+1}: ${ten}`:`Con ${i+1}`;for(const n of L)kieu(n,n._k==this._opt.mau[i])});for(const q of this._mTro?.menu._getMenuItems()||[])q.visible=q._it<=this._opt.so}
}
