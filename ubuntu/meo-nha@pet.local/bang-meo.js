// Cửa sổ "bảng mèo" trên Ubuntu. Mở từ menu mèo, từ danh sách ứng dụng, hoặc: gjs -m bang-meo.js [tong|meo|nha|chinh]
// Mọi thứ trong bảng do bang.js tự vẽ, ở đây chỉ có cái khung: đưa bút, chuột, phím cho nó, và nói chuyện với tiện ích qua D-Bus (xem _dbus trong chinh.js):
// Lay() trả về tình hình, Lam(lệnh, tham số) làm một lệnh trong dieu-khien.js.
import System from 'system';
import Cairo from 'cairo';
import Adw from 'gi://Adw?version=1';
import Gdk from 'gi://Gdk?version=4.0';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';
import M from './meo2d.js';
import {kiem,lamDo as lamAo} from './tumay.js';
import {lamLong} from './long.js';
import {veMeoNho} from './ve-nho.js';
import {Bang,RONG,CAO,RONG_NHO,CAO_NHO} from './bang.js';
const {ceil,round,max}=Math;

const TU=GLib.build_filenamev([GLib.get_user_data_dir(),'meo-nha','do']),KHO=GLib.build_filenamev([GLib.get_user_cache_dir(),'meo-nha','bang']),DAY=GLib.path_get_dirname(import.meta.url.replace('file://','')).replace(/%20/g,' '),TEN_BUS='io.github.petinmonitor.Nha',DUONG='/io/github/petinmonitor/Nha';
const PHONG=['Be Vietnam Pro','Inter','Noto Sans','DejaVu Sans'];   // phông Ubuntu vẽ thẳng bằng Cairo thì thiếu chữ có dấu
const TRO={tay:'pointer',nam:'grab',keo:'ew-resize',cam:'grabbing',chu:'text','':null},TOI_DA=48e6;   // kho hình nhỏ giữ nhiều nhất chừng này byte
const luc=()=>GLib.get_monotonic_time()/1e6;

/* ======================== đường dây tới con mèo ======================== */
class Day{
  constructor(nhan){this.nhan=nhan}
  goi(ham,ts){Gio.DBus.session.call(TEN_BUS,DUONG,TEN_BUS,ham,ts,new GLib.VariantType('(s)'),Gio.DBusCallFlags.NO_AUTO_START,3000,null,(c,r)=>{let s=null;try{s=c.call_finish(r).deepUnpack()[0]}catch(e){if(!e.matches?.(Gio.DBusError,Gio.DBusError.SERVICE_UNKNOWN)&&!e.matches?.(Gio.DBusError,Gio.DBusError.NAME_HAS_NO_OWNER))console.warn(`Bảng mèo: ${e.message}`)}this.nhan(s)})}
  lay(){this.goi('Lay',null)}
  lam(ma,v){this.goi('Lam',new GLib.Variant('(ss)',[ma,JSON.stringify(v??null)]))}
}

/* ======================== cửa sổ ======================== */
class CuaSo{
  constructor(app){this.app=app;this.long=[0,1,2].map(()=>({k:null,so:0}));this.kho=new Map();this.nang=0;this.tu=[];this.day=new Day(s=>this._nhan(s));this.B=new Bang(this._may());this._dung();this.day.lay();
    this._id=GLib.timeout_add(GLib.PRIORITY_DEFAULT,1000,()=>{if(this.win.visible&&!this.win.suspended)this.day.lay();return GLib.SOURCE_CONTINUE})}
  _nhan(chuoi){if(this._xong||chuoi!=null&&chuoi===this._cu)return;this._cu=chuoi;const s=chuoi?JSON.parse(chuoi):null;if(s)s.opt.long.forEach((q,i)=>{const L=this.long[i],k=JSON.stringify(q);if(L.k==k)return;delete M.MAU[`rieng${i}-${L.so}`];L.k=k;L.so++;if(q)M.MAU[`rieng${i}-${L.so}`]=lamLong(q)});this._napTu();this.B.nhan(s)}
  /* những gì bang.js cần ở máy, xem đầu tệp đó */
  _may(){const co=new Set(new Gtk.Label().get_pango_context().list_families().map(f=>f.get_name())),mau=(i,rieng)=>{const o=this.B.o;return o.mau[i]=='rieng'||rieng?`rieng${i}-${this.long[i].so}`:o.mau[i]};
    return{M,mau,phong:PHONG.find(k=>co.has(k))||'Sans',lam:(ma,v)=>this.day.lam(ma,v),xa:()=>!this.win?.is_active,veLai:()=>this.giay?.queue_draw(),tro:k=>{if(k===this._tro)return;this._tro=k;this.giay.set_cursor_from_name(TRO[k]??null)},
      coAnh:(k,w,h)=>this.kho.has(this._khoa(k,w,h)),anh:(...L)=>this._anh(...L),nhap:q=>this._nhap(q),thoiNhap:()=>this._thoi(true),
      chonMau:(m,xong)=>{const c=new Gdk.RGBA();c.parse(m);new Gtk.ColorDialog({title:'Chọn màu',with_alpha:false}).choose_rgba(this.win,c,null,(d,r)=>{let c;try{c=d.choose_rgba_finish(r)}catch{return}if(c)xong('#'+[c.red,c.green,c.blue].map(v=>round(v*255).toString(16).padStart(2,'0')).join(''))})},
      veLong:(cr,w,h,q)=>{M.MAU.tam=lamLong(q);veMeoNho(M,cr,w,h,'tam','',{mat:true});delete M.MAU.tam},vang:'Tiện ích Mèo nhà chưa chạy. Vừa cài xong mà vẫn thấy dòng này thì đăng xuất rồi đăng nhập lại một lần.',
      rieng:{dsToi:()=>this.tu,tiem:id=>{const o=this.B.o,i=this.B.i;this._chay('gjs','-m',`${DAY}/tiem-may.js`,i,o.mau[i]=='rieng'?JSON.stringify(o.long[i]):o.mau[i],id)},goiRa:()=>{const c=GLib.find_program_in_path('meo-nha');this._chay(...c?[c,'ra']:['gnome-extensions','enable','meo-nha@pet.local'])},ban:GLib.path_get_basename(DAY).split('-')[0],lenh:'Thêm vào sau lệnh, ví dụ:  make; meo-nha nhac "Build xong"'}}}
  _chay(...L){try{new Gio.Subprocess({argv:L.map(String),flags:Gio.SubprocessFlags.NONE}).init(null)}catch(e){this.B.bao('Không mở được');console.error(`Bảng mèo: ${e.message}`)}}
  /* tủ đồ tự may, đọc lại khi thư mục đổi */
  _napTu(){let L=[],dau='';try{const en=Gio.File.new_for_path(TU).enumerate_children('standard::name,time::modified',0,null);for(let i;i=en.next_file(null);){const m=/^([0-9a-f]{12})\.meodo$/.exec(i.get_name());if(m)L.push([i.get_attribute_uint64('time::modified'),m[1]])}en.close(null)}catch{}L.sort((a,b)=>b[0]-a[0]);L=L.slice(0,19);dau=L.join();if(dau===this._dauTu)return;this._dauTu=dau;GLib.mkdir_with_parents(KHO,0o755);
    for(const k of Object.keys(M.DO))if(k.startsWith('toi:')&&!L.some(q=>'toi:'+q[1]==k))delete M.DO[k];
    for(const[,id]of L){const k='toi:'+id;if(M.DO[k])continue;try{const o=kiem(JSON.parse(new TextDecoder().decode(GLib.file_get_contents(`${TU}/${id}.meodo`)[1])),M);if(!o)continue;o.anh.forEach((q,i)=>{const f=`${KHO}/${id}-${i}.png`;GLib.file_set_contents(f,GLib.base64_decode(q.d));M.ANH[`${k}:${i}`]=Cairo.ImageSurface.createFromPNG(f)});M.DO[k]=lamAo(M,o,k)}catch(e){console.warn(`Bảng mèo: bộ ${id} hỏng: ${e.message}`)}}
    this.tu=L.map(q=>'toi:'+q[1]).filter(k=>M.DO[k])}

  /* ---------- vẽ: một tờ giấy giữ nguyên giữa các lần, bang.js chỉ vẽ lại chỗ nào đổi ---------- */
  _khoa(k,w,h){return`${k}#${w.toFixed(1)}x${h.toFixed(1)}`}
  _anh(cr,k,x,y,w,h,ve,a=1){const z=this.z,kk=this._khoa(k,w,h);let s=this.kho.get(kk);if(!s){s=new Cairo.ImageSurface(Cairo.Format.ARGB32,ceil(w*z),ceil(h*z));const c=new Cairo.Context(s);c.scale(z,z);ve(c,w,h);c.$dispose();s._nang=ceil(w*z)*ceil(h*z)*4;this.nang+=s._nang}else this.kho.delete(kk);this.kho.set(kk,s);   // hình vừa dùng dời xuống cuối, đầy kho thì bỏ hình lâu không dùng
    for(const[q,v]of this.kho){if(this.nang<TOI_DA||q==kk)break;this.kho.delete(q);this.nang-=v._nang;v.finish()}
    cr.save();cr.translate(round(x*z)/z,round(y*z)/z);cr.scale(1/z,1/z);cr.setSourceSurface(s,0,0);a<1?cr.paintWithAlpha(a):cr.paint();cr.restore()}
  _ve(cr,W,H){const z=max(1,ceil(this.win.get_surface()?.get_scale?.()??1));if(!this.to||this.W!=W||this.H!=H||this.z!=z){if(this.z!=z){this.kho.clear();this.nang=0}this.to?.finish();this.to=new Cairo.ImageSurface(Cairo.Format.ARGB32,W*z,H*z);this.W=W;this.H=H;this.z=z}
    const t=luc(),c=new Cairo.Context(this.to);c.scale(z,z);let r=null;try{r=this.B.ve(c,W,H,t-(this.t??t),Adw.StyleManager.get_default().dark)}catch(e){console.error(`Bảng mèo: ${e}\n${e.stack}`)}finally{c.$dispose()}this.t=t;
    cr.scale(1/z,1/z);cr.setSourceSurface(this.to,0,0);cr.paint();cr.$dispose();if(this._hen){GLib.source_remove(this._hen);this._hen=0}
    if(r===0){this._nhip??=this.giay.add_tick_callback(()=>{this.giay.queue_draw();return GLib.SOURCE_CONTINUE})}else{if(this._nhip!=null){this.giay.remove_tick_callback(this._nhip);this._nhip=null}if(r!=null)this._hen=GLib.timeout_add(GLib.PRIORITY_DEFAULT,ceil(r*1000),()=>{this._hen=0;this.giay.queue_draw();return GLib.SOURCE_REMOVE})}}

  /* ---------- ô gõ chữ: một ô thật của máy, đặt đè đúng chỗ, nên gõ tiếng Việt bình thường ---------- */
  _nhap({x,y,w,h,v,goi,dai,xong}){this._thoi(true);const o=this.o_;o.max_length=dai;o.text=v||'';o.placeholder_text=goi||'';o.margin_start=round(x);o.margin_top=round(y);o.set_size_request(round(w),round(h));o.visible=true;this._xongChu=xong;o.grab_focus();o.set_position(-1)}
  _thoi(nhan){const f=this._xongChu;if(!f)return;this._xongChu=null;const t=this.o_.text.trim();this.giay.grab_focus();this.o_.visible=false;this.B.hetNhap();if(nhan)f(t)}

  _dung(){const win=this.win=new Adw.ApplicationWindow({application:this.app,title:'Mèo nhà',default_width:RONG,default_height:CAO+46});win.add_css_class('bang-meo');const B=this.B,giay=this.giay=new Gtk.DrawingArea({hexpand:true,vexpand:true,focusable:true,content_width:RONG_NHO,content_height:CAO_NHO});giay.update_property([Gtk.AccessibleProperty.LABEL],['Bảng mèo']);giay.set_draw_func((a,cr,W,H)=>this._ve(cr,W,H));
    const an=f=>(...L)=>{try{return f(...L)}catch(e){console.error(`Bảng mèo: ${e}\n${e.stack}`)}},keo=new Gtk.GestureDrag({button:1}),re=new Gtk.EventControllerMotion(),lan=new Gtk.EventControllerScroll({flags:Gtk.EventControllerScrollFlags.VERTICAL|Gtk.EventControllerScrollFlags.KINETIC}),phim=new Gtk.EventControllerKey();let x0=0,y0=0,dang=false;
    keo.connect('drag-begin',an((g,x,y)=>{x0=x;y0=y;dang=true;giay.grab_focus();B.xuong(x,y)}));keo.connect('drag-update',an((g,x,y)=>B.di(x0+x,y0+y)));keo.connect('drag-end',an((g,x,y)=>{if(!dang)return;dang=false;B.len(x0+x,y0+y)}));keo.connect('cancel',an(()=>{if(dang){dang=false;B.huy()}}));
    re.connect('motion',an((g,x,y)=>{if(!dang)B.di(x,y)}));re.connect('leave',an(()=>B.ra()));lan.connect('scroll',an((g,x,y)=>{this._thoi(true);B.lan(g.get_unit()==Gdk.ScrollUnit.WHEEL?y*70:y);return true}));lan.connect('decelerate',an((g,x,y)=>B.lan(y*.18)));
    const K=Object.fromEntries(['Tab','Left','Right','Up','Down','Home','End','Escape','Delete'].map(k=>[Gdk[`KEY_${k}`],k]));Object.assign(K,{[Gdk.KEY_ISO_Left_Tab]:'STab',[Gdk.KEY_Return]:'Enter',[Gdk.KEY_KP_Enter]:'Enter',[Gdk.KEY_space]:'Enter',[Gdk.KEY_Page_Up]:'PageUp',[Gdk.KEY_Page_Down]:'PageDown'});
    phim.connect('key-pressed',an((g,k,c,m)=>{const t=K[k];if(!t||m&(Gdk.ModifierType.CONTROL_MASK|Gdk.ModifierType.ALT_MASK))return false;return B.phim(t=='Tab'&&m&Gdk.ModifierType.SHIFT_MASK?'STab':t)}));for(const q of[keo,re,lan,phim])giay.add_controller(q);
    const o=this.o_=new Gtk.Entry({visible:false,halign:Gtk.Align.START,valign:Gtk.Align.START,css_classes:['o-chu']}),thoat=new Gtk.EventControllerKey(),roi=new Gtk.EventControllerFocus();o.connect('activate',()=>this._thoi(true));thoat.connect('key-pressed',(g,k)=>{if(k==Gdk.KEY_Escape){this._thoi(false);return true}if(k==Gdk.KEY_Tab){this._thoi(true);return true}return false});thoat.propagation_phase=Gtk.PropagationPhase.CAPTURE;roi.connect('leave',()=>{if(win.is_active)this._thoi(true)});o.add_controller(thoat);o.add_controller(roi);
    const chong=new Gtk.Overlay({child:giay});chong.add_overlay(o);const khung=new Adw.ToolbarView({content:chong}),dau=new Adw.HeaderBar({title_widget:new Gtk.Box()});khung.add_top_bar(dau);win.content=khung;
    const S=Adw.StyleManager.get_default(),mau=()=>{S.dark?win.add_css_class('toi'):win.remove_css_class('toi');B._vl()};this._sang=S.connect('notify::dark',mau);mau();win.connect('notify::is-active',()=>{if(!win.is_active&&dang){dang=false;B.huy()}});
    win.connect('close-request',()=>{this._thoi(true);this._xong=true;S.disconnect(this._sang);GLib.source_remove(this._id);if(this._hen)GLib.source_remove(this._hen);this._hen=0;return false})}
}
const CSS=`.bang-meo{background:#dbe7f3;color:#1f2d47;}.bang-meo.toi{background:#10151e;color:#edf2fa;}.bang-meo headerbar{background:transparent;box-shadow:none;}
.bang-meo entry.o-chu{min-height:0;padding:0 11px;border-radius:10px;background:#ffffff;color:#1f2d47;outline:2px solid #ffc83d;outline-offset:-2px;box-shadow:none;}.bang-meo.toi entry.o-chu{background:#1f2836;color:#edf2fa;}`;
const app=new Adw.Application({application_id:'io.github.petinmonitor.MeoNha',flags:Gio.ApplicationFlags.HANDLES_COMMAND_LINE});let bang=null;
app.connect('startup',()=>{const c=new Gtk.CssProvider();c.load_from_string(CSS);Gtk.StyleContext.add_provider_for_display(Gdk.Display.get_default(),c,Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION)});
app.connect('command-line',(a,l)=>{const[k]=l.get_arguments().slice(1);if(!bang||bang._xong)bang=new CuaSo(app);if(k)bang.B.mo(k);bang.win.present();globalThis.bang=bang;return 0});
app.run([System.programInvocationName,...ARGV]);
