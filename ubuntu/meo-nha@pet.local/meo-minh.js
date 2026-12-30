// Cửa sổ "Mèo của mình": đặt tên, pha bộ lông cho giống con mèo ở nhà. Menu mèo mở lên: gjs -m meo-minh.js <con số mấy> <JSON {ten, mau, long}>
// Chỉnh tới đâu con mèo ngoài màn hình đổi tới đó: mỗi lần đổi ghi $XDG_RUNTIME_DIR/meo-nha/long.json, chinh.js đọc rồi cất vào ~/.config/meo-nha.json.
import System from 'system';
import Adw from 'gi://Adw?version=1';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';
import M from './meo2d.js';
import {KIEU,GIONG,MAC,kiemLong,kiemTen,lamLong} from './long.js';
import {BANGLONG,BANGMAT,TAM,veMeo,hop,chu,doc_,Khung,macCss} from './cuaso.js';

const SAN={den:{...MAC,nen:'#1d1d21',kieu:'tron',mat:'#f5d53b',nguc:false,mom:false,tat:false,tinh:'den'},trang:{...MAC,nen:'#fffefb',kieu:'tron',mat:'#6fb4e4',nguc:false,mom:false,tat:false,tinh:'trang'},tamthe:{...MAC,nen:'#fffdf8',kieu:'khoang',m1:'#ee9440',m2:'#2b2728',mat:'#f2b632',nguc:false,mom:false,tat:false,tinh:'tamthe'},muop:{...MAC,nen:'#b19878',kieu:'van',m1:'#4a3b2f',mat:'#d9e05a',nguc:false,mom:true,tat:false,tinh:'muop'},xam:{...MAC,nen:'#868d97',kieu:'tron',mat:'#f3b03c',nguc:false,mom:false,tat:false,tinh:'xam'}};
const TINH=[['den','Lì','Thong thả, ít giật mình'],['trang','Nhát','Dễ hoảng, được vuốt thì mau ra tim'],['tamthe','Chảnh','Hay liếm lông, quay lưng'],['muop','Phá','Chạy nhanh, hay bày trò'],['xam','Ham ngủ','Ngủ nhiều, đi chậm']];
const DANG=[['ngoi','Ngồi'],['di','Đi'],['ngu','Ngủ'],['xach','Nhấc']],bang=(a,b)=>JSON.stringify(a)==JSON.stringify(b),PID=new Gio.Credentials().get_unix_pid();
GLib.mkdir_with_parents(TAM,0o755);GIONG.forEach(([,o],i)=>{M.MAU['g'+i]=lamLong(kiemLong(o))});

class Minh extends Khung {
  constructor(app){super();this.app=app;this.nghe=[];this.oNho=[];this.con=0;this.ten='';this.mau='den';this.o=kiemLong(SAN.den);this.dang='ngoi';this._dung()}
  /* đổi lông: từ lúc này con mèo dùng bộ lông tự pha */
  doi(het=true){this.mau='rieng';this._ve(het);this._bao()}
  _ve(het=true){M.MAU.minh=lamLong(this.o);this.to.queue_draw();for(const q of[...this.oDang,...this.oKieu])q.queue_draw();if(het){this._khoa=true;for(const f of this.nghe)f();this._khoa=false}}
  _bao(){if(!this._id)this._id=GLib.timeout_add(GLib.PRIORITY_DEFAULT,110,()=>{this._id=0;this._ghi();return GLib.SOURCE_REMOVE})}
  _ghi(){GLib.file_set_contents(`${TAM}/long.json`,JSON.stringify({con:this.con,pid:PID,luc:GLib.get_real_time(),ten:this.ten,mau:this.mau,long:this.mau=='rieng'?this.o:null}))}
  _dung(){const win=this.win=new Adw.ApplicationWindow({application:this.app,title:'Mèo của mình',default_width:1000,default_height:720,width_request:760,height_request:560}),dau=new Adw.HeaderBar();win.add_css_class('tiem');
    this.nLai=new Gtk.Button({label:'Trả lại như lúc mở',tooltip_text:'Bỏ hết các thay đổi từ lúc mở cửa sổ này'});this.nLai.connect('clicked',()=>{const g=this.goc;this.ten=g.ten;this.mau=g.mau;this.o={...g.o};this._khoa=true;this.oTen.text=this.ten;this._khoa=false;this._ve();this._bao()});dau.pack_start(this.nLai);this.nghe.push(()=>{this.nLai.sensitive=!!this.goc&&!bang([this.ten,this.mau,this.o],[this.goc.ten,this.goc.mau,this.goc.o])});
    this.to=new Gtk.DrawingArea({content_height:330,content_width:320,vexpand:true,hexpand:true});this.to.set_draw_func((a,cr,W,H)=>{veMeo(cr,W,H,'',{a:this.dang,t:GLib.get_monotonic_time()/1e6%(M.CHU_KY.beo[this.dang]||3),mau:'minh'});cr.$dispose()});let cu=0;this.to.add_tick_callback((w,c)=>{const t=c.get_frame_time();if(t-cu>32e3&&win.is_visible()){cu=t;w.queue_draw()}return true});
    this.oDang=[];const dang=hop({spacing:6,homogeneous:true},...DANG.map(([k,t])=>{const v=new Gtk.DrawingArea({content_width:70,content_height:64});v.set_draw_func((a,cr,W,H)=>{veMeo(cr,W,H,'',{a:k,mau:'minh'});cr.$dispose()});this.oDang.push(v);return this._o(v,t,()=>{this.dang=k;this._ve()},()=>this.dang==k)}));
    this.oTen=new Gtk.Entry({placeholder_text:'Tên mèo, ví dụ: Mướp',max_length:14,hexpand:true});this.oTen.connect('changed',()=>{if(this._khoa)return;this.ten=kiemTen(this.oTen.text);this._bao();this._ve()});
    const trai=hop({orientation:doc_,width_request:340,hexpand:false},hop({css_classes:['guong']},this.to),dang,this.oTen);
    const thu=(m,gan)=>(cr,W,H)=>veMeo(cr,W,H,'',{...gan?{gan}:{},mau:m});
    const giong=this._dan(GIONG.map(([t,o],i)=>this._nho(thu('g'+i,[-262,330]),t,()=>{this.o=kiemLong(o);this.doi()},()=>bang(this.o,kiemLong(o)))));
    this.oKieu=[];const kieu=this._dan(Object.entries(KIEU).map(([k,t])=>{const w=this._nho((cr,W,H)=>{M.MAU['k'+k]=lamLong({...this.o,kieu:k});veMeo(cr,W,H,'',{mau:'k'+k})},t,()=>{this.o.kieu=k;this.doi()},()=>this.o.kieu==k);this.oKieu.push(this.oNho.at(-1));return w}));
    const tieu=t=>chu(t,{css_classes:['heading']}),nhom=(t,...w)=>hop({orientation:doc_,spacing:7},tieu(t),...w),co=(...k)=>()=>k.includes(this.o.kieu),hien=(w,f)=>{this.nghe.push(()=>{w.visible=f()});return w};
    const m1=this._mauHang('Màu vằn, màu mảng',()=>this.o.m1,m=>{this.o.m1=m},null,BANGLONG),m2=this._mauHang('Màu mảng thứ hai',()=>this.o.m2,m=>{this.o.m2=m},null,BANGLONG);
    const tinh=hop({spacing:6},...TINH.map(([k,t,d])=>this._o(new Gtk.Label({label:t,margin_start:8,margin_end:8,margin_top:4,margin_bottom:4}),d,()=>{this.o.tinh=k;this.doi()},()=>this.o.tinh==k))),noi=chu('',{css_classes:['dim-label']});this.nghe.push(()=>{noi.label=TINH.find(q=>q[0]==this.o.tinh)[2]+'.'});
    const L=[nhom('Giống con nào nhất',giong),this._mauHang('Màu lông',()=>this.o.nen,m=>{this.o.nen=m},null,BANGLONG),nhom('Hoa văn',kieu),hien(m1,co('van','khoang','xiem')),hien(m2,co('khoang')),
      nhom('Chỗ lông trắng',hop({spacing:26},this._bat('Ngực và bụng',()=>this.o.nguc,v=>{this.o.nguc=v}),this._bat('Mõm',()=>this.o.mom,v=>{this.o.mom=v}),this._bat('Bốn chân',()=>this.o.tat,v=>{this.o.tat=v}))),
      this._mauHang('Màu mắt',()=>this.o.mat,m=>{this.o.mat=m},null,BANGMAT),this._bat('Hai mắt hai màu',()=>!!this.o.mat2,v=>{this.o.mat2=v?this._mat2||'#6fb4e4':''}),hien(this._mauHang('Mắt còn lại',()=>this.o.mat2,m=>{this.o.mat2=this._mat2=m},null,BANGMAT),()=>!!this.o.mat2),nhom('Tính nết',tinh,noi)];
    const phai=new Gtk.ScrolledWindow({child:hop({orientation:doc_,spacing:18,margin_top:4,margin_bottom:16,margin_end:14,margin_start:6},...L),hscrollbar_policy:Gtk.PolicyType.NEVER,hexpand:true,vexpand:true});
    const T=new Adw.ToolbarView({content:hop({spacing:22,margin_start:18,margin_end:8,margin_top:14,margin_bottom:14},trai,phai)});T.add_top_bar(dau);win.content=T;win.connect('close-request',()=>{if(this._id){GLib.source_remove(this._id);this._id=0;this._ghi()}this._xong=true;return false})}
  /* menu mèo gọi: chỉnh con số mấy */
  goi(con,j){let q={};try{q=JSON.parse(j)}catch{}this.con=con;this.ten=kiemTen(q.ten);this.mau=q.mau=='rieng'||SAN[q.mau]?q.mau:'den';this.o=kiemLong(q.mau=='rieng'&&q.long||SAN[q.mau]||SAN.den);this.goc={ten:this.ten,mau:this.mau,o:{...this.o}};this.win.title=`Mèo của mình: con số ${con+1}`;this._khoa=true;this.oTen.text=this.ten;this._khoa=false;this._ve();this.win.present()}
}
const app=new Adw.Application({application_id:'io.github.petinmonitor.MeoMinh',flags:Gio.ApplicationFlags.HANDLES_COMMAND_LINE});let minh=null;
app.connect('startup',macCss);
app.connect('command-line',(a,l)=>{const[con,j]=l.get_arguments().slice(1);if(!minh||minh._xong)minh=new Minh(app);minh.goi(Math.max(0,Math.min(2,+con||0)),j||'{}');globalThis.minh=minh;return 0});
app.run([System.programInvocationName,...ARGV]);
