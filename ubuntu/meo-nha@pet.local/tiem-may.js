// Cửa sổ Tiệm may: chọn màu, hoa văn, mũ, kính, đồ đeo cổ, thêm hình của người dùng. Menu mèo mở lên: gjs -m tiem-may.js <con số mấy> <màu lông> [bộ cần sửa]
// GNOME không cho tiện ích mở cửa sổ thường ngay trong nó, nên cửa sổ chạy ở tiến trình riêng và nói chuyện với chinh.js qua hai chỗ:
//   $XDG_RUNTIME_DIR/meo-nha/thu.json   bộ đang may dở, con mèo ngoài màn hình mặc theo ngay; đóng cửa sổ thì xoá đi
//   ~/.local/share/meo-nha/do/*.meodo   tủ đồ, mỗi bộ một file, tên file là dấu vân tay của nội dung
import System from 'system';
import Cairo from 'cairo';
import Adw from 'gi://Adw?version=1';
import Gdk from 'gi://Gdk?version=4.0';
import GdkPixbuf from 'gi://GdkPixbuf';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';
import M from './meo2d.js';
import {KIEU,CHO,HINH_TOI_DA,MUON,kiem,lamDo} from './tumay.js';

const {min,max,round,hypot,random,floor}=Math,MAU=['den','trang','tamthe','muop','xam'],TENMAU=['Đen','Trắng','Tam thể','Mướp','Xám tro'],MON=MUON(M),CK=k=>M.CHU_KY.beo[k]||3;
const DANG=[['ngoi','Ngồi'],['di','Đi'],['ngu','Ngủ'],['xach','Nhấc']],CHOTEN={dau:'Trên đầu',mat:'Trên mặt',nguc:'Trước ngực'},DAT={dau:{y:-118,w:150},mat:{y:-2,w:150},nguc:{y:6,w:96}};
const HOA={tron:'Chấm bi',sao:'Ngôi sao',tim:'Trái tim',hoa:'Bông hoa',ca:'Con cá',xuong:'Cục xương',ngang:'Sọc ngang',doc:'Sọc dọc',caro:'Ca rô',bung:'Bụng khác màu'};
const BANG=['#ffffff','#f4efe4','#ffd23f','#f6893d','#e23b3b','#ff8fa3','#8e6cc3','#2f6db3','#5aa9e6','#3fb8af','#4f9e5a','#7a4b2e','#30303c'];   // mấy màu bấm nhanh
const TU=GLib.build_filenamev([GLib.get_user_data_dir(),'meo-nha','do']),TAM=GLib.build_filenamev([GLib.get_user_runtime_dir(),'meo-nha']),THU=`${TAM}/thu.json`,KHO=GLib.build_filenamev([GLib.get_user_cache_dir(),'meo-nha','may']);
const MOI=()=>({meodo:1,ten:'',ao:{m:'#5aa9e6',v:'#ffffff',co:'#ffd23f',tay:.6,dai:.93},hoa:{k:'ca',m:'#ffffff',r:1},mu:'',mat:'',co:'',anh:[]});
const doc=f=>new TextDecoder().decode(GLib.file_get_contents(f)[1]),P=a=>a[random()*a.length|0];
for(const d of[TU,TAM,KHO])GLib.mkdir_with_parents(d,0o755);

/* ======================== hình người dùng đưa vào ======================== */
const napHinh=(k,d,ten)=>{const f=`${KHO}/${ten}.png`;GLib.file_set_contents(f,GLib.base64_decode(d));M.ANH[k]=Cairo.ImageSurface.createFromPNG(f)};
/* tẩy nền: hình không có nền trong mà bốn góc gần cùng một màu thì tẩy màu đó, loang từ mép vào */
function tay({p,W,H}){for(let i=3;i<p.length;i+=4)if(p[i]<250)return;const G=[0,W-1,(H-1)*W,H*W-1].map(i=>i*4),c=[0,1,2].map(k=>G.reduce((s,i)=>s+p[i+k],0)/4),xa=i=>hypot(p[i]-c[0],p[i+1]-c[1],p[i+2]-c[2]);if(G.some(i=>xa(i)>40))return;const q=[],da=new Uint8Array(W*H),them=i=>{if(!da[i]&&xa(i*4)<46){da[i]=1;q.push(i)}};
  for(let x=0;x<W;x++){them(x);them((H-1)*W+x)}for(let y=0;y<H;y++){them(y*W);them(y*W+W-1)}while(q.length){const i=q.pop(),x=i%W;p[i*4+3]=0;if(x)them(i-1);if(x<W-1)them(i+1);if(i>=W)them(i-W);if(i<W*(H-1))them(i+W)}}
/* đường bao quanh phần nhìn thấy, để viền trắng của mèo ôm theo hình */
function bao({p,W,H}){const N=72,k=max(W,H)/N,w=Math.ceil(W/k)+2,h=Math.ceil(H/k)+2,o=(x,y)=>{if(x<1||y<1||x>w-2||y>h-2)return 0;const i=min(W-1,(x-.5)*k|0),j=min(H-1,(y-.5)*k|0);return p[(j*W+i)*4+3]>90?1:0},E=new Map(),key=(x,y)=>y*(w+1)+x,them=(a,b,c,e)=>{const K=key(a,b);(E.get(K)||E.set(K,[]).get(K)).push([c,e])};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(o(x,y)){if(!o(x,y-1))them(x,y,x+1,y);if(!o(x+1,y))them(x+1,y,x+1,y+1);if(!o(x,y+1))them(x+1,y+1,x,y+1);if(!o(x-1,y))them(x,y+1,x,y)}
  const R=[];for(const L of E.values())while(L.length){const V=[];let q=L.pop();while(q){V.push(q);const n=E.get(key(...q));q=n&&n.length?n.pop():null}let S=0;for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length];S+=a[0]*b[1]-b[0]*a[1]}if(S>12)R.push([S,V])}   // S>0: đường ngoài; lỗ bên trong thì bỏ
  return R.sort((a,b)=>b[0]-a[0]).slice(0,6).map(([,V])=>{const n=V.length,tb=V.map((_,i)=>{let x=0,y=0;for(let j=-2;j<=2;j++){const q=V[(i+j+n)%n];x+=q[0];y+=q[1]}return[x/5,y/5]}),m=min(64,max(8,n>>1));return Array.from({length:m},(_,i)=>{const q=tb[i*n/m|0];return[+((q[0]-1)*k/W-.5).toFixed(3),+((q[1]-1)*k/H-.5).toFixed(3)]})})}
const diem=b=>{const W=b.get_width(),H=b.get_height(),R=b.get_rowstride(),g=b.get_pixels(),p=new Uint8Array(W*H*4);for(let y=0;y<H;y++)p.set(g.subarray(y*R,y*R+W*4),y*W*4);return{p,W,H}};
/* đọc một file hình: thu nhỏ, tẩy nền, cắt mép trống; trả về {d: PNG dạng base64, vien, ti: cao chia rộng} */
function docHinh(f){let b=GdkPixbuf.Pixbuf.new_from_file(f).apply_embedded_orientation();const z=min(1,480/max(b.get_width(),b.get_height()));if(z<1)b=b.scale_simple(max(1,b.get_width()*z|0),max(1,b.get_height()*z|0),GdkPixbuf.InterpType.HYPER);const a=diem(b.add_alpha(false,0,0,0));tay(a);const{p,W,H}=a;let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(p[(y*W+x)*4+3]>20){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}if(x1<0)throw new Error('trong suốt hết');
  const w=x1-x0+1,h=y1-y0+1,k=min(1,256/max(w,h));b=GdkPixbuf.Pixbuf.new_from_bytes(new GLib.Bytes(p),GdkPixbuf.Colorspace.RGB,true,8,W,H,W*4).new_subpixbuf(x0,y0,w,h);b=k<1?b.scale_simple(max(1,round(w*k)),max(1,round(h*k)),GdkPixbuf.InterpType.HYPER):b.copy();return{d:GLib.base64_encode(b.save_to_bufferv('png',[],[])[1]),vien:bao(diem(b)),ti:h/w}}

/* ======================== vẽ mèo ======================== */
// gan: [tâm, bề cao] của phần muốn nhìn gần, theo toạ độ hình mẫu
function veMeo(cr,W,H,bo,{a='ngoi',t=.3,gan=null,mau='den'}={}){const p=M.dang('beo',a,t);let z,x=W/2,y;
  if(gan){p.mat.nx=p.dau.x=p.dau.r=0;p.duoi=p.duoi.map(()=>[0,-90,10]);z=H/gan[1];y=H/2-gan[0]*z}else if(a=='xach'){let y0=1e9,y1=-1e9;for(const q of[...p.than,...p.st.n,...p.duoi,[0,p.dau.y-190,0],[0,p.dau.y+110,0]]){y0=min(y0,q[1]-(q[2]||0));y1=max(y1,q[1]+(q[2]||0))}z=H/(y1-y0+30);y=(15-y0)*z}else if(p.huong<.5){z=min(H/510,W/470);x=W/2-36*z;y=H-(H-452*z)/2}else{z=min(W/620,H/430);x=W/2-30*z;y=H*.5+190*z}
  cr.translate(x,y);cr.scale(z,z);M.cairo(cr,'beo',p,{mau,do:bo,lat:1,vien:max(2.4,1.5/z),net:max(2.6,.85/z),h:z>.5?6:9});return z}

/* ======================== cửa sổ ======================== */
const them=(h,...L)=>{for(const w of L)w&&h.append(w);return h},hop=(o,...L)=>them(new Gtk.Box({spacing:10,...o}),...L),doc_=Gtk.Orientation.VERTICAL,chu=(label,o)=>new Gtk.Label({label,xalign:0,...o});
class Tiem {
  constructor(app){this.app=app;this.con=0;this.mau='den';this.o=MOI();this.dang='ngoi';this.chon=-1;this.sua=null;this.goc=JSON.stringify(this.o);this.nghe=[];this._dung();this._bo(MOI(),null)}
  /* sửa xong một thứ gì đó: may lại bộ đồ, vẽ lại, báo cho con mèo ngoài màn hình */
  doi(het=true){M.DO.toi=lamDo(M,this.o,'toi');this.to.queue_draw();for(const q of this.oDang)q.queue_draw();if(het){this._khoa=true;for(const f of this.nghe)f();this._khoa=false}
    if(!this._idBao)this._idBao=GLib.timeout_add(GLib.PRIORITY_DEFAULT,90,()=>{this._idBao=0;this._bao();return GLib.SOURCE_REMOVE})}
  get khac(){return JSON.stringify(this.o)!=this.goc}
  _bao(q){if(!q&&!this.khac&&!this.sua){this._thoiThu();return}GLib.file_set_contents(THU,JSON.stringify({con:this.con,pid:PID,...q||{o:this.o}}))}
  _thoiThu(){if(this._idBao)GLib.source_remove(this._idBao);this._idBao=0;GLib.unlink(THU)}
  /* mở một bộ ra để sửa; id null là bộ mới */
  _bo(o,id){this.o=o;this.sua=id;this.chon=o.anh.length-1;this._napAnh();this.goc=JSON.stringify(o);this.oTen.text=o.ten;this.doi();this._tu()}
  _napAnh(){for(const k of Object.keys(M.ANH))if(k.startsWith('toi:'))delete M.ANH[k];this.o.anh.forEach((a,i)=>{try{napHinh('toi:'+i,a.d,'dang-may-'+i)}catch{}})}

  /* ---------- dựng khung ---------- */
  _dung(){const win=this.win=new Adw.ApplicationWindow({application:this.app,title:'Tiệm may cho mèo',default_width:1000,default_height:720,width_request:760,height_request:560}),dau=new Adw.HeaderBar();win.add_css_class('tiem');
    const ngau=new Gtk.Button({label:'May ngẫu nhiên'});ngau.connect('clicked',()=>this._ngau());dau.pack_start(ngau);const nhan=new Gtk.Button({label:'Nhận bộ đồ…',tooltip_text:'Mở file .meodo người khác gửi'});nhan.connect('clicked',()=>this._moFile());dau.pack_end(nhan);
    this.to=new Gtk.DrawingArea({content_height:300,content_width:320,vexpand:true,hexpand:true});this.to.set_draw_func((a,cr,W,H)=>{this.z=veMeo(cr,W,H,'toi',{a:this.dang,t:GLib.get_monotonic_time()/1e6/CK(this.dang)%1,mau:this.mau});cr.$dispose()});let cu=0;this.to.add_tick_callback((w,c)=>{const t=c.get_frame_time();if(t-cu>32e3&&win.is_visible()){cu=t;w.queue_draw()}return true});this._keo();
    const khung=hop({css_classes:['guong']},this.to);
    this.oDang=[];const dang=hop({spacing:6,homogeneous:true},...DANG.map(([k,t])=>{const v=new Gtk.DrawingArea({content_width:70,content_height:64});v.set_draw_func((a,cr,W,H)=>{veMeo(cr,W,H,'toi',{a:k,mau:this.mau});cr.$dispose()});this.oDang.push(v);return this._o(v,t,()=>{this.dang=k;this.doi()},()=>this.dang==k)}));
    const long=hop({halign:Gtk.Align.CENTER,spacing:8},...MAU.map((k,i)=>this._o(new Gtk.Box(),`Thử trên mèo ${TENMAU[i].toLowerCase()}`,()=>{this.mau=k;for(const q of this.oNho)q.queue_draw();this.doi()},()=>this.mau==k,['cham','long-'+k])));
    this.oTen=new Gtk.Entry({placeholder_text:'Đặt tên cho bộ đồ',max_length:24,hexpand:true});this.oTen.connect('changed',()=>{if(this._khoa)return;this.o.ten=this.oTen.text;this.nLuu.sensitive=this.khac||!this.sua});this.oTen.connect('activate',()=>this._luu());
    this.nLuu=new Gtk.Button({label:'Lưu vào tủ',css_classes:['chinh']});this.nLuu.connect('clicked',()=>this._luu());this.nghe.push(()=>{this.nLuu.sensitive=this.khac||!this.sua});
    const trai=hop({orientation:doc_,width_request:340,hexpand:false},khung,dang,long,hop({},this.oTen,this.nLuu));
    this.oNho=[];const S=this.S=new Gtk.Stack({vexpand:true,hexpand:true,transition_type:Gtk.StackTransitionType.CROSSFADE}),trang=(k,t,w)=>S.add_titled(new Gtk.ScrolledWindow({child:hop({orientation:doc_,spacing:16,margin_top:4,margin_bottom:12,margin_end:12,margin_start:6},...w),hscrollbar_policy:Gtk.PolicyType.NEVER}),k,t);
    trang('ao','Áo',this._trangAo());trang('hoa','Hoa văn',this._trangHoa());trang('mu','Mũ',[this._luoi('mu',[-285,350])]);trang('mat','Kính, râu',[this._luoi('mat',[-240,262])]);trang('co','Đeo cổ',[this._luoi('co',[-165,270])]);trang('hinh','Hình riêng',this._trangHinh());
    const phai=hop({orientation:doc_,spacing:14,hexpand:true},new Gtk.StackSwitcher({stack:S,halign:Gtk.Align.START}),S);
    this.hTu=hop({spacing:6});const cuon=new Gtk.ScrolledWindow({child:this.hTu,vscrollbar_policy:Gtk.PolicyType.NEVER,hexpand:true});
    this.nGui=new Gtk.Button({label:'Gửi cho bạn…',valign:Gtk.Align.CENTER,tooltip_text:'Lưu bộ này ra một file để gửi cho người khác'});this.nGui.connect('clicked',()=>this._gui());this.nBo=new Gtk.Button({label:'Bỏ bộ này',valign:Gtk.Align.CENTER,tooltip_text:'Cho bộ này vào thùng rác'});this.nBo.connect('clicked',()=>this._xoa());
    const tu=hop({css_classes:['tu'],spacing:12},chu('Tủ đồ',{css_classes:['heading']}),cuon,this.nGui,this.nBo);
    this.loi=new Adw.ToastOverlay({child:hop({orientation:doc_,spacing:0},hop({spacing:22,margin_start:18,margin_end:8,margin_top:14,margin_bottom:14,vexpand:true},trai,phai),tu)});
    const T=new Adw.ToolbarView({content:this.loi});T.add_top_bar(dau);win.content=T;win.connect('close-request',()=>this._dong());
    const tha=Gtk.DropTarget.new(Gdk.FileList.$gtype,Gdk.DragAction.COPY);tha.connect('drop',(t,v)=>{this._nhan(v.get_files());return true});win.add_controller(tha)}
  /* một ô bấm chọn được; dung() trả lời ô này có đang được chọn không */
  _o(child,ten,bam,dung,css_classes=['o']){const b=new Gtk.ToggleButton({child,tooltip_text:ten,css_classes,...css_classes[0]=='cham'?{valign:Gtk.Align.CENTER}:{}});b.update_property([Gtk.AccessibleProperty.LABEL],[ten]);b.connect('clicked',()=>{if(!this._khoa)bam()});this.nghe.push(()=>{b.active=dung()});return b}
  _nho(ve,ten,bam,dung){const v=new Gtk.DrawingArea({content_width:72,content_height:72});v.set_draw_func((a,cr,W,H)=>{ve(cr,W,H);cr.$dispose()});this.oNho.push(v);return this._o(v,ten,bam,dung)}
  _dan(L){const f=new Gtk.FlowBox({selection_mode:Gtk.SelectionMode.NONE,column_spacing:6,row_spacing:6,min_children_per_line:4,max_children_per_line:9,homogeneous:true,valign:Gtk.Align.START});for(const w of L){f.append(w);w.get_parent().focusable=false}return f}
  /* hàng màu: mấy màu bấm nhanh, thêm một ô chọn màu bất kỳ */
  _mauHang(ten,lay,dat,co){const nut=new Gtk.ColorDialogButton({dialog:new Gtk.ColorDialog({title:ten,with_alpha:false}),valign:Gtk.Align.CENTER,tooltip_text:'Màu khác'});nut.connect('notify::rgba',()=>{if(this._khoa)return;const c=nut.rgba;dat('#'+[c.red,c.green,c.blue].map(v=>round(v*255).toString(16).padStart(2,'0')).join(''));this.doi()});
    const h=hop({orientation:doc_,spacing:7},chu(ten,{css_classes:['heading']}),hop({spacing:6},...BANG.map(m=>this._o(new Gtk.Box(),m,()=>{dat(m);this.doi()},()=>lay()==m,['cham','mau-'+m.slice(1)])),nut));this.nghe.push(()=>{const m=lay();h.sensitive=!co||co();if(m){const c=new Gdk.RGBA();c.parse(m);nut.rgba=c}});return h}
  _keoHang(ten,a,b,lay,dat,co){const s=Gtk.Scale.new_with_range(Gtk.Orientation.HORIZONTAL,a,b,(b-a)/50);s.hexpand=true;s.draw_value=false;const h=hop({spacing:14},chu(ten,{width_chars:9}),s);s.connect('value-changed',()=>{if(!this._khoa){dat(s.get_value());this.doi(false);this.nLuu.sensitive=true}});this.nghe.push(()=>{const v=lay();h.sensitive=!co||co();if(v!=null)s.set_value(v)});return h}
  _bat(ten,lay,dat,co){const s=new Gtk.Switch({valign:Gtk.Align.CENTER}),h=hop({spacing:12},s,chu(ten));s.connect('notify::active',()=>{if(!this._khoa){dat(s.active);this.doi()}});this.nghe.push(()=>{h.sensitive=!co||co();s.active=lay()});return h}
  _trangAo(){let cu=MOI().ao,mauCo='#ffd23f';const co=()=>!!this.o.ao;return[hop({spacing:30},this._bat('Mặc áo',co,v=>{if(v)this.o.ao=cu;else{cu=this.o.ao||cu;this.o.ao=null}}),this._bat('Có cổ áo',()=>!!this.o.ao?.co,v=>{if(!v)mauCo=this.o.ao.co||mauCo;this.o.ao.co=v?mauCo:''},co)),
    this._mauHang('Màu áo',()=>this.o.ao?.m,m=>{this.o.ao.m=m},co),this._mauHang('Màu viền',()=>this.o.ao?.v,m=>{this.o.ao.v=m},co),this._mauHang('Màu cổ áo',()=>this.o.ao?.co,m=>{this.o.ao.co=m},()=>!!this.o.ao?.co),
    this._keoHang('Tay áo',.3,.7,()=>this.o.ao?.tay,v=>{this.o.ao.tay=v},co),this._keoHang('Thân áo',.7,.97,()=>this.o.ao?.dai,v=>{this.o.ao.dai=v},co)]}
  _khong(bam,dung){return this._o(new Gtk.Label({label:'Không',width_request:72,height_request:72}),'Không dùng',bam,dung)}
  _trangHoa(){let m='#ffffff',r=1;const co=()=>!!this.o.hoa,dat=k=>{if(this.o.hoa){m=this.o.hoa.m;r=this.o.hoa.r}this.o.hoa=k?{k,m,r}:null;this.doi()};
    const L=KIEU.map(k=>this._nho((cr,W,H)=>{M.DO.thu=lamDo(M,{...this.o,mu:'',mat:'',co:'',anh:[],hoa:{k,m:this.o.hoa?.m||m,r:1}},'thu');veMeo(cr,W,H,'thu',{gan:[-112,250],mau:this.mau})},HOA[k],()=>dat(k),()=>this.o.hoa?.k==k)),O=this.oNho.slice(-L.length);this.nghe.push(()=>{const s=JSON.stringify([this.o.ao,this.o.hoa?.m]);if(s!=this._sHoa){this._sHoa=s;for(const q of O)q.queue_draw()}});
    return[this._dan([this._khong(()=>dat(null),()=>!this.o.hoa),...L]),this._mauHang('Màu hoa văn',()=>this.o.hoa?.m,v=>{this.o.hoa.m=v},co),this._keoHang('To nhỏ',.5,1.8,()=>this.o.hoa?.r,v=>{this.o.hoa.r=v},co)]}
  /* mũ, kính, đồ đeo cổ: mượn của các bộ có sẵn */
  _luoi(m,gan){return this._dan([this._khong(()=>{this.o[m]='';this.doi()},()=>!this.o[m]),...MON[m].map(k=>this._nho((cr,W,H)=>{M.DO.thu=lamDo(M,{ten:'',ao:null,hoa:null,mu:'',mat:'',co:'',anh:[],[m]:k},'thu');veMeo(cr,W,H,'thu',{gan,mau:this.mau})},`Của bộ ${M.DO[k].ten}`,()=>{this.o[m]=this.o[m]==k?'':k;this.doi()},()=>this.o[m]==k))])}

  /* ---------- hình của người dùng ---------- */
  _trangHinh(){const n=new Gtk.Button({label:'Chọn hình…',halign:Gtk.Align.START});n.connect('clicked',()=>{const l=new Gtk.FileFilter({name:'Hình'});l.add_pixbuf_formats();const L=new Gio.ListStore({item_type:Gtk.FileFilter});L.append(l);new Gtk.FileDialog({title:'Chọn hình',filters:L}).open_multiple(this.win,null,(d,r)=>{try{const q=d.open_multiple_finish(r);this._nhan(Array.from({length:q.get_n_items()},(_,i)=>q.get_item(i)))}catch{}})});
    const H=hop({orientation:doc_,spacing:12});this.nghe.push(()=>{n.sensitive=this.o.anh.length<HINH_TOI_DA;const s=this.o.anh.map(a=>a.cho+a.d.length+a.d.slice(60,90)).join()+this.chon;if(s==this._sHinh)return;this._sHinh=s;for(let c;c=H.get_first_child();)H.remove(c);this.nghe=this.nghe.filter(f=>!f.hinh);this.o.anh.forEach((a,i)=>H.append(this._theHinh(a,i)))});
    return[chu('Thêm mũ, kính, logo, chữ của riêng bạn, tối đa 4 hình. Kéo thả hình vào cửa sổ cũng được. Hình PNG nền trong là đẹp nhất, nền một màu thì được tẩy giúp.',{wrap:true}),n,H]}
  _theHinh(a,i){const dau=this.nghe.length,v=new Gtk.DrawingArea({content_width:72,content_height:72,valign:Gtk.Align.START});v.set_draw_func((w,cr,W,H)=>{const s=M.ANH['toi:'+i];if(s){const z=min(W/s.getWidth(),H/s.getHeight());cr.translate((W-s.getWidth()*z)/2,(H-s.getHeight()*z)/2);cr.scale(z,z);cr.setSourceSurface(s,0,0);cr.paint()}cr.$dispose()});
    const cho=hop({css_classes:['linked'],spacing:0},...CHO.map(k=>this._o(new Gtk.Label({label:CHOTEN[k]}),CHOTEN[k],()=>{const ti=a.h/a.w;this.chon=i;Object.assign(a,{cho:k,x:0,y:DAT[k].y,w:DAT[k].w,h:DAT[k].w*ti});this.doi()},()=>a.cho==k,[]))),bo=new Gtk.Button({label:'Bỏ hình này'});bo.connect('clicked',()=>{this.o.anh.splice(i,1);this.chon=this.o.anh.length-1;this._napAnh();this.doi()});
    const t=hop({spacing:14,css_classes:i==this.chon?['the','chon']:['the']},v,hop({orientation:doc_,hexpand:true},hop({},cho,new Gtk.Box({hexpand:true}),bo),this._keoHang('Cỡ',20,400,()=>a.w,w=>{a.h=a.h/a.w*w;a.w=w}),this._keoHang('Nghiêng',-3.14,3.14,()=>a.g,g=>{a.g=g}),i==this.chon?chu('Kéo thẳng trên con mèo để dời hình này.',{css_classes:['dim-label']}):null));
    for(const f of this.nghe.slice(dau)){f.hinh=true;f()}const g=new Gtk.GestureClick({propagation_phase:Gtk.PropagationPhase.CAPTURE});g.connect('pressed',()=>{if(this.chon!=i)GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE,()=>{if(this.o.anh[i]==a){this.chon=i;this.doi()}return GLib.SOURCE_REMOVE})});t.add_controller(g);return t}
  _nhan(L){const D=L.filter(f=>/\.(meodo|json)$/i.test(f.get_basename()));if(D.length){this._docBo(D[0]);return}
    for(const f of L){if(this.o.anh.length>=HINH_TOI_DA)break;try{const{d,vien,ti}=docHinh(f.get_path()),cho=this.o.anh.length?'nguc':'dau',w=min(DAT[cho].w,ti>1.4?DAT[cho].w/ti*1.4:1e9);this.o.anh.push({cho,x:0,y:cho=='dau'?-52-w*ti/2:DAT[cho].y,w,h:w*ti,g:0,d,vien});this.chon=this.o.anh.length-1}catch(e){this._noi(`Không dùng được hình ${f.get_basename()}`)}}this._napAnh();this.S.visible_child_name='hinh';this.doi()}
  _keo(){const g=new Gtk.GestureDrag();let k=null;const G=(v,a,b)=>max(a,min(b,v));g.connect('drag-begin',()=>{const a=this.o.anh[this.chon];k=a?{a,x:a.x,y:a.y}:null});g.connect('drag-update',(g,dx,dy)=>{if(!k)return;k.a.x=G(k.x+dx/this.z,-260,260);k.a.y=G(k.y+dy/this.z,-300,260);this.doi(false)});g.connect('drag-end',()=>{if(k){k=null;this.doi()}});this.to.add_controller(g)}

  /* ---------- may ngẫu nhiên ---------- */
  _ngau(){const[m,v,h]=P([['#ff8fa3','#fff1e0','#d9363e'],['#5aa9e6','#ffffff','#ffd23f'],['#7cc68d','#fff6d8','#e4567c'],['#f6b93b','#7a3b1d','#ffffff'],['#8e7cc3','#fbe7ff','#ffd23f'],['#e2574c','#ffe08a','#ffffff'],['#2f4858','#f6ae2d','#f26419'],['#f4efe4','#c0392b','#2f6db3'],['#3fb8af','#fff3c4','#ff6f61']]);
    this.o={...this.o,ao:{m,v,co:random()<.6?h:'',tay:.4+random()*.28,dai:.86+random()*.1},hoa:random()<.88?{k:P(KIEU),m:random()<.5?v:h,r:.8+random()*.6}:null,mu:random()<.75?P(MON.mu):'',mat:random()<.4?P(MON.mat):'',co:random()<.5?P(MON.co):''};this.doi()}

  /* ---------- tủ đồ ---------- */
  _tu(){const L=[];try{const en=Gio.File.new_for_path(TU).enumerate_children('standard::name,time::modified',0,null);for(let i;i=en.next_file(null);){const m=/^([0-9a-f]{12})\.meodo$/.exec(i.get_name());if(m)L.push([i.get_attribute_uint64('time::modified'),m[1]])}}catch{}
    for(let c;c=this.hTu.get_first_child();)this.hTu.remove(c);const moi=new Gtk.ToggleButton({child:new Gtk.Label({label:'Bộ\nmới',justify:Gtk.Justification.CENTER,width_request:56,height_request:56}),css_classes:['o'],active:!this.sua,tooltip_text:'May một bộ mới'});moi.connect('clicked',()=>{moi.active=!this.sua;this._hoi(()=>this._bo(MOI(),null))});this.hTu.append(moi);
    for(const[,id]of L.sort((a,b)=>b[0]-a[0]).slice(0,60)){let o;try{o=kiem(JSON.parse(doc(`${TU}/${id}.meodo`)),M)}catch{}if(!o)continue;const k='tu:'+id;if(!M.DO[k]){try{o.anh.forEach((a,i)=>napHinh(`${k}:${i}`,a.d,`${id}-${i}`))}catch{}M.DO[k]={...lamDo(M,o,k),bo:'toi'}}
      const v=new Gtk.DrawingArea({content_width:56,content_height:56});v.set_draw_func((a,cr,W,H)=>{veMeo(cr,W,H,k,{gan:[-215,430],mau:this.mau});cr.$dispose()});const b=new Gtk.ToggleButton({child:v,css_classes:['o'],active:this.sua==id,tooltip_text:o.ten});b.update_property([Gtk.AccessibleProperty.LABEL],[o.ten]);b.connect('clicked',()=>{b.active=this.sua==id;if(this.sua!=id)this._hoi(()=>this._bo(o,id))});this.hTu.append(b)}
    this.nGui.visible=this.nBo.visible=!!this.sua;this.nLuu.label=this.sua?'Lưu':'Lưu vào tủ'}
  _luu(){this.o.ten=this.oTen.text;const o=kiem(this.o,M),s=JSON.stringify(o);if(s.length>2e6){this._noi('Bộ đồ nặng quá, bỏ bớt một hình nhé');return false}const id=GLib.compute_checksum_for_string(GLib.ChecksumType.SHA256,s,-1).slice(0,12),cu=this.sua;GLib.file_set_contents(`${TU}/${id}.meodo`,s);if(cu&&cu!=id)GLib.unlink(`${TU}/${cu}.meodo`);
    this._thoiThu();this._bao({luu:id,thay:cu});this._bo(o,id);if(this._idBao)GLib.source_remove(this._idBao);this._idBao=0;this._noi(`Đã cất "${o.ten}" vào tủ, mèo mặc luôn rồi`);return true}
  _xoa(){const id=this.sua;if(!id)return;try{Gio.File.new_for_path(`${TU}/${id}.meodo`).trash(null)}catch(e){this._noi('Không bỏ được bộ này');return}delete M.DO['tu:'+id];this._thoiThu();this._bo(MOI(),null);this._noi('Đã cho vào thùng rác')}
  _gui(){const o=kiem({...this.o,ten:this.oTen.text},M),ten=o.ten.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'do-tu-may';new Gtk.FileDialog({title:'Lưu ra file để gửi',initial_name:ten+'.meodo'}).save(this.win,null,(d,r)=>{let f;try{f=d.save_finish(r)}catch{return}try{GLib.file_set_contents(f.get_path(),JSON.stringify(o));this._noi('Đã lưu file. Người nhận mở Tiệm may, bấm "Nhận bộ đồ"')}catch{this._noi('Không lưu được vào chỗ đó')}})}
  _moFile(){const l=new Gtk.FileFilter({name:'Bộ đồ của mèo'});l.add_pattern('*.meodo');const L=new Gio.ListStore({item_type:Gtk.FileFilter});L.append(l);new Gtk.FileDialog({title:'Nhận bộ đồ',filters:L}).open(this.win,null,(d,r)=>{try{this._docBo(d.open_finish(r))}catch{}})}
  _docBo(f){let o=null;try{if(f.query_info('standard::size',0,null).get_size()<25e5)o=kiem(JSON.parse(doc(f.get_path())),M)}catch{}if(!o){this._noi('File này không phải bộ đồ của mèo');return}this._hoi(()=>{this._bo(o,null);this.goc='';this.doi();this._noi('Ưng thì bấm "Lưu vào tủ"')})}

  /* ---------- đóng, hỏi trước khi bỏ bộ đang may dở ---------- */
  _hoi(tiep){if(!this.khac||this.goc==JSON.stringify(MOI())&&!this.o.anh.length&&JSON.stringify({...this.o,ten:''})==this.goc){tiep();return}const d=new Adw.AlertDialog({heading:'Bộ đang may chưa lưu',body:'Lưu lại không?'});d.add_response('o','Ở lại');d.add_response('bo','Bỏ');d.add_response('luu','Lưu');d.set_response_appearance('bo',Adw.ResponseAppearance.DESTRUCTIVE);d.set_response_appearance('luu',Adw.ResponseAppearance.SUGGESTED);d.default_response='luu';d.close_response='o';d.choose(this.win,null,(d,r)=>{const k=d.choose_finish(r);if(k=='bo'||k=='luu'&&this._luu())tiep()})}
  _dong(){if(this._xong)return false;this._hoi(()=>{this._xong=true;if(!this._vuaLuu())this._thoiThu();this.win.close()});return true}
  _vuaLuu(){try{return!!JSON.parse(doc(THU)).luu}catch{return false}}
  _noi(title){this.loi.add_toast(new Adw.Toast({title,timeout:4}))}
  /* menu mèo gọi: may cho con số mấy, màu gì, sửa bộ nào */
  goi(con,mau,id){this.con=con;if(MAU.includes(mau))this.mau=mau;for(const q of this.oNho)q.queue_draw();if(id&&id!=this.sua)try{const o=kiem(JSON.parse(doc(`${TU}/${id}.meodo`)),M);if(o)this._hoi(()=>this._bo(o,id))}catch{}this.doi();this.win.present()}
}
const PID=new Gio.Credentials().get_unix_pid(),CHAM={den:'#1c1c20',trang:'#fbfaf6',tamthe:'#e8a25a',muop:'#b19878',xam:'#868d97'};
const CSS=`@define-color accent_bg_color #f0b429;@define-color accent_fg_color #2a2c31;@define-color accent_color #b97f00;
.tiem .guong{background:#d9ece6;border-radius:18px;}
.tiem .o{padding:3px;border-radius:12px;background:alpha(currentColor,.06);}.tiem .o:hover{background:alpha(currentColor,.12);}.tiem .o:checked{background:alpha(#f0b429,.25);box-shadow:inset 0 0 0 2.5px #f0b429;}
.tiem .cham{min-width:28px;min-height:28px;padding:0;border-radius:99px;box-shadow:inset 0 0 0 1px alpha(currentColor,.25);outline-offset:2px;}.tiem .cham:checked{box-shadow:inset 0 0 0 1px alpha(currentColor,.25),0 0 0 2px @window_bg_color,0 0 0 5px #f0b429;}
.tiem .chinh{background:#f0b429;color:#2a2c31;font-weight:bold;padding-left:18px;padding-right:18px;}.tiem .chinh:hover{background:#f8c64f;}
.tiem .tu{padding:10px 18px;border-top:1px solid alpha(currentColor,.12);}.tiem .the{padding:12px;border-radius:14px;background:alpha(currentColor,.05);}.tiem .the.chon{box-shadow:inset 0 0 0 2px #f0b429;}
${Object.entries(CHAM).map(([k,m])=>`.tiem .long-${k}{background:${m};}`).join('')}${BANG.map(m=>`.tiem .mau-${m.slice(1)}{background:${m};}`).join('')}`;
const app=new Adw.Application({application_id:'io.github.petinmonitor.TiemMay',flags:Gio.ApplicationFlags.HANDLES_COMMAND_LINE});let tiem=null;
app.connect('startup',()=>{const c=new Gtk.CssProvider();c.load_from_string(CSS);Gtk.StyleContext.add_provider_for_display(Gdk.Display.get_default(),c,Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION)});
app.connect('command-line',(a,l)=>{const[con,mau,id]=l.get_arguments().slice(1);if(!tiem||tiem._xong)tiem=new Tiem(app);tiem.goi(max(0,min(2,+con||0)),mau,id);globalThis.tiem=tiem;return 0});
app.connect('shutdown',()=>{if(tiem&&!tiem._vuaLuu())GLib.unlink(THU)});
app.run([System.programInvocationName,...ARGV]);
