// Nối con mèo với màn hình GNOME: cửa sổ, biểu tượng desktop, chuột, thứ tự trước sau.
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

const {min,max,abs,PI,sin,cos,floor,ceil}=Math;
const BOX=[-150,-70,150,235];   // khung vẽ quanh chân mèo, đơn vị của mèo
const FXW=340,FXH=320;
const CELL={tiny:70,small:90,standard:120,large:130},ICON={tiny:36,small:48,standard:64,large:96};
// dời hình bằng phép tịnh tiến: không bắt cả màn hình tính lại bố cục mỗi khung
const at=(a,x,y)=>{if(a._x!=x){a._x=x;a.translation_x=x}if(a._y!=y){a._y=y;a.translation_y=y}};
const CON=[['3d','Mèo tròn'],['beo','Mèo béo'],['gay','Mèo gầy']],W2=880,H2=820,X2=440,Y2=660;   // khung vẽ mèo 2D, đơn vị của hình 2D
const KINDS=[Meta.WindowType.NORMAL,Meta.WindowType.DIALOG,Meta.WindowType.MODAL_DIALOG,Meta.WindowType.UTILITY];

export class Nha {
  constructor(ext,meo,hinh){this.uuid=ext.uuid;this.dir=ext.dir;this._make=meo.makeCat;this._Effect=hinh.CatEffect}
  enable() {
    this._mouse={x:0,y:0,on:true,rub:0};this._opt={size:.78,rim:true,collar:true,con:'3d',...this._read()};this._icons=[];this._winAt=0;this._wins=[];
    this._mats=[];this._matAt=0;this._stripAt=1;this._miss=0;this.pet=this._make({idle:()=>global.backend.get_core_idle_monitor().get_idletime()/1e3,mats:w=>this._matsOf(w),mouse:this._mouse,surf:o=>this._surf(o),plats:()=>this._plats(),floorAt:x=>this._floorAt(x),bounds:()=>this._bounds(),dropAt:(...a)=>this._dropAt(...a)},this._opt);
    // lớp của mèo nằm chung nhóm với cửa sổ, nhờ vậy cửa sổ khác che được mèo
    this._layer=new Clutter.Actor({name:'meo-nha',reactive:false});
    this._body=new Clutter.Actor({reactive:false,background_color:new Clutter.Color({red:0,green:0,blue:0,alpha:255})});
    this._effect=new this._Effect();this._body.add_effect(this._effect);
    this._fx=new St.DrawingArea({width:FXW,height:FXH,reactive:false});this._fx.connect('repaint',a=>this._paintFx(a));
    this._two=new St.DrawingArea({reactive:false,visible:false});this._two.connect('repaint',a=>this._paint2(a));
    this._hit=new Clutter.Actor({reactive:true});
    this._layer.add_child(this._body);this._layer.add_child(this._two);this._layer.add_child(this._fx);this._layer.add_child(this._hit);global.window_group.add_child(this._layer);
    this._hit.connect('button-press-event',(a,e)=>this._press(e));this._hit.connect('button-release-event',()=>this._up());
    this._hit.connect('motion-event',(a,e)=>this._motion(e));
    const m=Main.layoutManager.primaryMonitor,c=this.pet.cat;c.X=m.x+m.width*.5;c.Y=m.y+m.height*.45;
    this._buildMenu();this._watchIcons();this._load2().catch(e=>console.error(`Mèo nhà: ${e}\n${e.stack}`));
    this._line=new Clutter.Timeline({actor:this._layer,duration:1000,repeat_count:-1});this._line.connect('new-frame',()=>this._frame());this._last=GLib.get_monotonic_time();this._lv=-1;this._pace(0);
  }

  disable() {
    this._drop();this._line.stop();this._line=null;if(this._slow)GLib.source_remove(this._slow);this._slow=0;if(this._iconTimer)GLib.source_remove(this._iconTimer);this._iconTimer=0;
    this._mon?.cancel();this._mon=null;this._cancel?.cancel();this._cancel=null;this._ding=null;this._button.destroy();this._button=null;this._layer.destroy();this._layer=this._body=this._effect=this._fx=this._hit=this._two=this._ve=this._M=this.pet=null;this._wins=this._icons=this._mats=[];this._look?.force_exit();this._look=null;
  }

  /* ---------- con nào đang ở nhà; nhớ lựa chọn cho lần sau ---------- */
  _file(){return GLib.build_filenamev([GLib.get_user_config_dir(),'meo-nha.json'])}
  _read(){try{const o=JSON.parse(new TextDecoder().decode(GLib.file_get_contents(this._file())[1])),k={};if([.55,.78,1.15].includes(o.size))k.size=o.size;for(const q of ['rim','collar'])if(typeof o[q]=='boolean')k[q]=o[q];if(CON.some(c=>c[0]==o.con))k.con=o.con;return k}catch{return{}}}
  _save(){try{const{size,rim,collar,con}=this._opt;GLib.file_set_contents(this._file(),JSON.stringify({size,rim,collar,con}))}catch(e){console.error(`Mèo nhà: ${e}`)}}
  // hai file hình 2D nạp theo ngày sửa, giống extension.js, nên cập nhật không cần đăng xuất
  async _load2(){const F=['meo2d.js','hinh2d.js'].map(f=>this.dir.get_child(f)),v=F.map(f=>f.query_info('time::modified',0,null).get_attribute_uint64('time::modified')).join('-'),[m,h]=await Promise.all(F.map(f=>import(`${f.get_uri()}?v=${v}`)));if(!this.pet)return;this._M=m.default;this._tao=h.tao;this.chon(this._opt.con,true)}
  chon(k,im){const two=k!='3d';if(two&&!this._M)return;this._opt.con=k;this._ve=two?this._tao(this._M,k):null;this._opt.di=this._ve?.con.di??1;this._body.visible=!two;this._two.visible=two;this._cards?.forEach(c=>{c.style=this._cardStyle(c._k==k);c.checked=c._k==k});if(!im){this._save();if(this.pet.cat.on&&this.pet.cat.calm)this.pet.cat.set('meow')}this._wake()}

  /* ---------- mỗi khung hình ---------- */
  _frame() {
    const t=GLib.get_monotonic_time(),dt=min(.1,(t-this._last)/1e6);if(dt<=0)return;this._last=t;
    const [x,y]=global.get_pointer();this._mouse.x=x;this._mouse.y=y;
    this._winAt-=dt;if(this._winAt<=0||this.pet.cat.s=='air'){this._winAt=this._lv?.5:.25;this._scan()}
    this._eyes(dt);this.pet.tick(dt);
    const c=this.pet.cat,S=this.pet.S,full=!!Main.layoutManager.monitors[this._monAt(c.X,c.Y)]?.inFullscreen&&c.s!='held';
    if(full||c.hide)this._layer.hide();else{this._layer.show();this._order();this._place(c,S)}
    this._pace(full?2:this.pet.pace);
  }
  /* nhịp vẽ: 0 theo màn hình, 1 thưa (mèo ngồi yên), 2 rất thưa (mèo ngủ) */
  _pace(l){if(l==this._lv)return;this._lv=l;if(this._slow)GLib.source_remove(this._slow);this._slow=0;if(!l){this._line.start();return}this._line.stop();const id=this._slow=GLib.timeout_add(GLib.PRIORITY_DEFAULT,l==1?33:80,()=>{this._frame();return this._slow==id?GLib.SOURCE_CONTINUE:GLib.SOURCE_REMOVE})}

  _place(c,S) {
    if(this._ve)return this._place2(c,S);
    const u=this.pet.frame(),w=ceil((BOX[2]-BOX[0])*S),h=ceil((BOX[3]-BOX[1])*S),lx=floor(c.X+BOX[0]*S),ly=floor(c.Y-BOX[3]*S),rs=this._layer.get_resource_scale()||1;
    if(this._body.width!=w||this._body.height!=h)this._body.set_size(w,h);
    at(this._body,lx,ly);u.place[2]=S*rs;u.box=[(lx-c.X)/S,(c.Y-ly-h)/S,(lx+w-c.X)/S,(c.Y-ly)/S];this._effect.put(u);
    const nest=c.s=='nest',hh=nest?(c.top||60)-(c.cut||0)*S:(c.top||60)*.95;const hq=ceil(max(20,hh)/8)*8,hw=floor(64*S);if(this._hit.width!=hw||this._hit.height!=hq)this._hit.set_size(hw,hq);at(this._hit,floor(c.X-32*S),floor(c.Y-(nest?(c.cut||0)*S:0)-max(20,hh)));
    this._placeFx(c);
  }

  /* mèo 2D: tính dáng rồi vẽ lại một khung nhỏ quanh mèo. Màn hình trên 75 hình/giây thì vẽ lại cách khung, còn vị trí vẫn dời mỗi khung */
  _place2(c,S) {
    const t=GLib.get_monotonic_time(),d=(t-(this._t2||0))/1e6,moi=d>.0125||!this._k2;if(moi){this._t2=t;this._k2=this._ve.khung(c,S,min(.1,d),this._mouse)}const z=this._k2.z,w=ceil(W2*z),h=ceil(H2*z);
    if(this._two.width!=w||this._two.height!=h)this._two.set_size(w,h);at(this._two,c.X-w*X2/W2,c.Y-h*Y2/H2+this._k2.p.dy*z);if(moi)this._two.queue_repaint();
    const nest=c.s=='nest',hh=max(24,(c.top||60)-(nest?(c.cut||0)*S:0)),hq=ceil(hh/8)*8,k2=this._k2,hw=ceil((k2.x1-k2.x0)/8)*8;if(this._hit.width!=hw||this._hit.height!=hq)this._hit.set_size(hw,hq);at(this._hit,floor(c.X+(k2.x0+k2.x1-hw)/2),floor(c.Y-(nest?(c.cut||0)*S:0)-hh));this._placeFx(c);
  }
  _paint2(area) {
    const cr=area.get_context(),c=this.pet?.cat,k=this._k2;if(!c||!k||!this._ve){cr.$dispose();return}const S=this.pet.S,{p,z}=k,[w,h]=area.get_surface_size(),s=area.get_resource_scale?.()||1;
    if(c.s=='nest'){cr.rectangle(0,0,w,h*Y2/H2-(c.cut||0)*S-p.dy*z);cr.clip()}
    cr.translate(w/s*X2/W2,h/s*Y2/H2-p.dy*z);cr.scale(z,z);if(k.rot){cr.translate(0,k.tam);cr.rotate(k.rot);cr.translate(0,-k.tam)}cr.scale(k.lat,1);
    this._M.cairo(cr,this._opt.con,p,{vien:this._opt.rim?1/z:0,net:max(2.6,.85/z),h:max(8.5,min(11,2/z))});cr.$dispose();
  }
  _placeFx(c){const fx=this.pet.fx();if(fx.length||this._hadFx){at(this._fx,floor(c.X-FXW/2),floor(c.Y-FXH+60));this._fx.queue_repaint()}this._hadFx=fx.length>0}

  /* trước hay sau cửa sổ nào */
  _order() {
    const c=this.pet.cat,g=global.window_group,L=this._layer,o=c.on||c.inside||(c.s=='climb'?c.tgt:null)||(c.home?{kind:'in',win:c.home}:null);
    if(o&&o.win&&(o.kind=='in'||o.kind=='mat'||c.on)){const a=o.win.get_compositor_private();if(a&&a.get_parent()==g){if(L.get_previous_sibling()!=a)g.set_child_above_sibling(L,a);return}}
    if(o&&o.kind=='icon'&&c.on){const low=this._wins[0]?.actor;if(low&&low.get_parent()==g){if(L.get_next_sibling()!=low)g.set_child_below_sibling(L,low);return}}
    if(g.get_last_child()!=L)g.set_child_above_sibling(L,null);
  }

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
  _floorAt(x){return{kind:'floor',m:this._monAt(x,this.pet.cat.Y)}}
  _bounds(){const M=Main.layoutManager.monitors;return{x0:min(...M.map(m=>m.x)),x1:max(...M.map(m=>m.x+m.width)),y0:min(...M.map(m=>m.y))}}
  /* mép trên của một cửa sổ, trừ phần bị cửa sổ khác che */
  _open(e){let seg=[[e.r.x,e.r.x+e.r.width]];const y=e.r.y,i=this._wins.indexOf(e);for(let j=i+1;j<this._wins.length;j++){const q=this._wins[j].r;if(y<q.y-2||y>q.y+q.height)continue;seg=seg.flatMap(([a,b])=>[[a,min(b,q.x)],[max(a,q.x+q.width),b]].filter(([a,b])=>b-a>50))}return seg}
  _iconSeen(ic){const x=ic.x+ic.w/2,y=ic.top+ic.size/2;return!this._wins.some(({r})=>x>r.x&&x<r.x+r.width&&y>r.y&&y<r.y+r.height)}
  _surf(o) {
    const S=this.pet.S;
    if(o.kind=='floor'){if(!Main.layoutManager.monitors[o.m])return null;const a=this._work(o.m);return{y:a.y+a.height-3,x0:a.x,x1:a.x+a.width,ox:0,top:a.y}}
    if(o.kind=='icon'){const ic=this._icons.find(i=>i.id==o.id);if(!ic)return null;return{y:ic.top+4,x0:ic.x+ic.w/2-ic.size/2,x1:ic.x+ic.w/2+ic.size/2,ox:ic.x,rim:ic.top+ic.size*.30}}
    if(!o.win||!o.win.get_compositor_private())return null;if(o.win.minimized)return null;
    const e=this._alive(o.win),r=o.win.get_frame_rect();if(!e&&!o.win.located_on_workspace(global.workspace_manager.get_active_workspace()))return{hidden:true};
    const m=Main.layoutManager.monitors[o.win.get_monitor()];
    if(o.kind=='mat'){const on=this.pet.cat.on,x=r.x+(o.dx0+o.dx1)/2,y=r.y+o.dy;return{y:y+3,x0:r.x+o.dx0,x1:r.x+o.dx1,ox:r.x,gone:o.gone||o.w!=r.width||o.h!=r.height,covered:this._topAt(on&&on.win==o.win&&on.id==o.id?this.pet.cat.X:x,y+2)!=o.win}}
    if(o.kind=='in'){const fl=m?min(r.y+r.height,m.y+m.height):r.y+r.height;return{y:fl-7,x0:r.x+4,x1:r.x+r.width-4,ox:r.x,top:r.y}}
    if(m&&r.y<this._work(o.win.get_monitor()).y+70*S)return{hidden:true};   // sát thanh trên cùng thì không còn chỗ đứng
    if(e)e.r=r;const seg=e?this._open(e):[],x=this.pet.cat.X,mine=o==this.pet.cat.on||!!this.pet.cat.on&&this.pet.cat.on.win==o.win;
    if(mine)return{y:r.y+4,x0:r.x,x1:r.x+r.width,ox:r.x,covered:!seg.some(([a,b])=>x>=a-10&&x<=b+10)};
    if(!seg.length)return{hidden:true};const s=seg.find(([a,b])=>x>=a&&x<=b)||seg.sort((a,b)=>b[1]-b[0]-a[1]+a[0])[0];return{y:r.y+4,x0:s[0],x1:s[1],ox:r.x};
  }
  _plats(){const L=[];for(const e of this._wins){const o={kind:'win',win:e.win},f=this._surf(o);if(f&&!f.hidden)L.push(o)}for(const o of this._mats){const f=this._surf(o);if(f&&!f.hidden&&!f.covered&&!f.gone)L.push(o)}for(const i of this._icons)if(this._iconSeen(i))L.push({kind:'icon',id:i.id,dir:i.dir});return L}
  _topAt(x,y){for(let i=this._wins.length-1;i>=0;i--){const{win,r}=this._wins[i];if(x>=r.x&&x<r.x+r.width&&y>=r.y&&y<r.y+r.height)return win}return null}
  _matsOf(w){return this._mats.filter(o=>o.win==w)}
  /* ---------- mắt mèo: tìm mặt phẳng trong nội dung cửa sổ ---------- */
  _eyes(dt){const c=this.pet.cat;this._matAt-=dt;this._stripAt-=dt;if(c.hide||Main.overview.visible)return;
    // chụp màn hình làm khựng một nhịp, nên chỉ chụp khi mèo đang yên, hoặc đúng lúc cần (vừa nhấc mèo, tay sang cửa sổ khác)
    const held=c.s=='held';if(held){const w=this._topAt(this._mouse.x,this._mouse.y);if(w&&w!=this._heldWin){this._heldWin=w;if(this._matAge()>1.5)this._matAt=0}}else this._heldWin=null;
    const still=held||this._lv>0||this._matAge()>25,fresh=this._matAge()>6&&global.backend.get_core_idle_monitor().get_idletime()/1e3<this._matAge();   // không ai đụng máy từ lần chụp trước thì thôi
    if(this._matAt<=0&&!this.pet.quiet&&this._wins.length&&(this._need||still&&(held||fresh))){this._matAt=held?1e9:2;this._need=false;this._lookTime=GLib.get_monotonic_time();this._lookAll()}
    if(this._stripAt<=0&&c.on&&c.on.kind=='mat'){this._stripAt=1;this._lookStrip(c.on)}}
  _matAge(){return(GLib.get_monotonic_time()-(this._lookTime||0))/1e6}
  lookSoon(){this._matAt=min(this._matAt,.05);this._need=true}
  _lookAll(){if(this._look)return;const c=this.pet.cat,S=this.pet.S,m=Main.layoutManager.monitors[this._monAt(c.X,c.Y)];if(!m||m.inFullscreen)return;
    const mask=[c.X-75*S,c.Y-150*S,c.X+75*S,c.Y+60*S].map(v=>String(floor(v))),wins=this._wins.map(e=>({win:e.win,r:e.win.get_frame_rect()}));let p;
    try{p=Gio.Subprocess.new(['gjs','-m',this.dir.get_child('mat-phang.js').get_path(),String(m.x),String(m.y),...mask],Gio.SubprocessFlags.STDIN_PIPE|Gio.SubprocessFlags.STDOUT_PIPE|Gio.SubprocessFlags.STDERR_SILENCE)}catch(e){return}
    this._look=p;const shot=new Shell.Screenshot(),mem=Gio.MemoryOutputStream.new_resizable(),stop=()=>{if(this._look==p)this._look=null;p.force_exit()};
    shot.screenshot_area(m.x,m.y,m.width,m.height,mem,(o,q)=>{try{o.screenshot_area_finish(q);mem.close(null)}catch(e){return stop()}if(this._look!=p)return stop();
      p.communicate_async(mem.steal_as_bytes(),null,(p,q)=>{let L=[];try{const[,out]=p.communicate_finish(q);L=JSON.parse(new TextDecoder().decode(out.toArray()))}catch(e){return stop()}if(this._look!=p)return;this._look=null;this._keepMats(L,wins)})})}
  _keepMats(L,wins){const out=[],S=this.pet.S,top=(x,y)=>{for(let i=wins.length-1;i>=0;i--){const r=wins[i].r;if(x>=r.x&&x<r.x+r.width&&y>=r.y&&y<r.y+r.height)return wins[i]}return null};
    for(const[a,b,y]of L){const e=top((a+b)/2,y+2);if(!e)continue;const r=e.r,x0=max(a,r.x+2),x1=min(b,r.x+r.width-2);if(x1-x0<90*S||y<r.y+14||y>r.y+r.height-24)continue;const now=e.win.get_compositor_private()?e.win.get_frame_rect():null;if(!now||now.width!=r.width||now.height!=r.height)continue;
      out.push({kind:'mat',win:e.win,dx0:x0-r.x,dx1:x1-r.x,dy:y-r.y,w:r.width,h:r.height,id:`${y-r.y}:${(x0-r.x)>>4}`})}this._mats=out}
  /* đang đứng trên một mặt phẳng thì thỉnh thoảng nhìn lại dải nhỏ hai bên chân: nội dung cuộn đi thì mèo rơi */
  _lookStrip(on){const c=this.pet.cat,S=this.pet.S,f=this._surf(on);if(!f||f.hidden||f.covered)return;const m=Main.layoutManager.monitors[this._monAt(c.X,c.Y)],y=floor(f.y-3),x0=floor(max(f.x0+4,c.X-150*S,m.x)),x1=floor(min(f.x1-4,c.X+150*S,m.x+m.width)),w=x1-x0;if(w<40||y<m.y+6||y>m.y+m.height-6)return;
    const mem=Gio.MemoryOutputStream.new_resizable(),cx=c.X;new Shell.Screenshot().screenshot_area(x0,y-5,w,10,mem,(o,q)=>{let pb;try{o.screenshot_area_finish(q);mem.close(null);pb=GdkPixbuf.Pixbuf.new_from_stream(Gio.MemoryInputStream.new_from_bytes(mem.steal_as_bytes()),null)}catch(e){return}if(!this.pet||c.on!=on)return;
      const px=pb.get_pixels(),R=pb.get_rowstride(),C=pb.get_n_channels(),k=pb.get_width()/w;let all=0,ok=0;for(let x=0;x<w;x+=2){if(abs(x0+x-cx)<62*S)continue;all++;const i=floor(x*k)*C;for(let v=3;v<=7;v++){const l=floor(v*k)*R+i,u=l-R;if(max(abs(px[l]-px[u]),abs(px[l+1]-px[u+1]),abs(px[l+2]-px[u+2]))>=4){ok++;break}}}
      if(all<10)return;if(ok/all<.35){if(++this._miss>=2){this._miss=0;on.gone=true;this._mats=this._mats.filter(o=>o.id!=on.id||o.win!=on.win);this.lookSoon()}else this._stripAt=.15}else this._miss=0})}

  /* thả mèo xuống đây thì vào đâu: sát mép trên = đậu trên nóc, bên trong = ở luôn trong cửa sổ, trên thư mục = chui vào */
  _dropAt(px,py){this._scan();for(let i=this._wins.length-1;i>=0;i--){const{win,r}=this._wins[i];if(px<r.x||px>r.x+r.width||py<r.y-40||py>r.y+r.height)continue;const f=this._surf({kind:'win',win});if(py<r.y+14&&f&&!f.hidden)return null;if(py>=r.y&&r.width>120*this.pet.S&&r.height>120*this.pet.S)return{kind:'in',win}}
    const ic=this._icons.find(i=>px>i.x&&px<i.x+i.w&&py>i.top-24&&py<i.top+i.size+20&&i.dir);return ic?{kind:'icon',id:ic.id,dir:true}:null}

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
      en.next_files_async(300,GLib.PRIORITY_LOW,c,(e,res)=>{let L;try{L=e.next_files_finish(res)}catch{return done()}done();if(!this._layer)return;e.close_async(GLib.PRIORITY_LOW,null,null);const out=[];
        for(const i of L){if(i.get_is_hidden())continue;const p=(i.get_attribute_as_string('metadata::nautilus-icon-position')||'').split(',').map(Number);if(p.length<2||p.some(isNaN))continue;out.push({id:i.get_name(),dir:i.get_file_type()==Gio.FileType.DIRECTORY,x:p[0],w:w-4,top:p[1]+4,size:sz})}this._icons=out})});
  }

  /* ---------- chuột ---------- */
  _press(e) {
    if(e.get_button()!=1)return Clutter.EVENT_PROPAGATE;const[x,y]=e.get_coords();this._drag={x,y,moved:false};this._grab=global.stage.grab(this._hit);global.display.set_cursor(Meta.Cursor.DND_IN_DRAG);return Clutter.EVENT_STOP;
  }
  _motion(e) {
    const[x,y]=e.get_coords();if(!this._drag){this.pet.rub(min(40,Math.hypot(x-(this._mx??x),y-(this._my??y))));if(this._lv>1)this._pace(1);this._mx=x;this._my=y;return Clutter.EVENT_STOP}
    if(!this._drag.moved&&abs(x-this._drag.x)+abs(y-this._drag.y)>6){this._drag.moved=true;this._mouse.x=x;this._mouse.y=y;this.pet.grab();this.lookSoon();this._wake()}return Clutter.EVENT_STOP;
  }
  _up() {const d=this._drag;if(!d)return Clutter.EVENT_PROPAGATE;this._drop();if(d.moved){const[x,y]=global.get_pointer();this._mouse.x=x;this._mouse.y=y;this.pet.release()}else this.pet.poke();this._wake();return Clutter.EVENT_STOP}
  _drop(){this._drag=null;this._grab?.dismiss();this._grab=null;global.display.set_cursor(Meta.Cursor.DEFAULT)}
  _wake(){if(this._line){this._last=GLib.get_monotonic_time();this._pace(0)}}

  /* ---------- nút trên thanh trên cùng ---------- */
  _buildMenu() {
    const b=this._button=new PanelMenu.Button(.5,'Mèo nhà');b.add_child(new St.Label({text:'🐈‍⬛',y_align:Clutter.ActorAlign.CENTER}));const M=b.menu,act=(t,f)=>{const i=new PopupMenu.PopupMenuItem(t);i.connect('activate',()=>{f();this._wake()});M.addMenuItem(i)};
    // bảng chọn mèo: ba thẻ có hình, bấm là đổi ngay
    const row=new PopupMenu.PopupBaseMenuItem({activate:false,hover:false,can_focus:false}),box=new St.BoxLayout({style:'spacing:8px'});this._cards=CON.map(([k,t])=>{const v=new St.BoxLayout({vertical:true,style:'spacing:4px'}),f=this.dir.get_child(`con-${k}.png`);v.add_child(new St.Icon({gicon:new Gio.FileIcon({file:f}),icon_size:72}));v.add_child(new St.Label({text:t,x_align:Clutter.ActorAlign.CENTER}));const c=new St.Button({child:v,can_focus:true,toggle_mode:false,accessible_name:t,style:this._cardStyle(k==this._opt.con)});c._k=k;c.connect('clicked',()=>this.chon(k));box.add_child(c);return c});row.add_child(box);M.addMenuItem(row);M.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
    act('Gọi mèo ra đây',()=>this.pet.call());act('Đi ngủ',()=>{if(this.pet.cat.on)this.pet.cat.set('sleep')});M.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
    const sz=(t,v)=>act(t,()=>{this._opt.size=v;this.pet.setSize(v);this._save()});sz('Cỡ nhỏ',.55);sz('Cỡ vừa',.78);sz('Cỡ to',1.15);M.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
    const sw=(t,k)=>{const i=new PopupMenu.PopupSwitchMenuItem(t,this._opt[k]);i.connect('toggled',(o,v)=>{this._opt[k]=v;this._save();this._wake()});M.addMenuItem(i)};sw('Viền trắng','rim');sw('Vòng cổ (mèo tròn)','collar');Main.panel.addToStatusArea(this.uuid,b);
  }

  _cardStyle(on){return`padding:8px 6px 6px;border-radius:12px;border:2px solid ${on?'#f0b429':'transparent'};background-color:${on?'rgba(240,180,41,.16)':'rgba(128,128,128,.16)'};`}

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
