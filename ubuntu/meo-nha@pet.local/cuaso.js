// Phần dùng chung của hai cửa sổ Tiệm may (tiem-may.js) và Mèo của mình (meo-minh.js): vẽ mèo, hàng màu, thanh kéo, ô bấm, kiểu dáng.
import Gdk from 'gi://Gdk?version=4.0';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';
import M from './meo2d.js';
const {min,max,round}=Math;
export const BANG=['#ffffff','#f4efe4','#ffd23f','#f6893d','#e23b3b','#ff8fa3','#8e6cc3','#2f6db3','#5aa9e6','#3fb8af','#4f9e5a','#7a4b2e','#30303c'];   // mấy màu bấm nhanh
export const BANGLONG=['#fffdf8','#f1d9b5','#eaa75c','#e59a4c','#b9652a','#8a5230','#5b4337','#c2b8ab','#9aa0a6','#7d8898','#4b5057','#2b2728','#1d1d21'],BANGMAT=['#f0c93a','#e8b92f','#ee9a2e','#b9cf56','#8dbb52','#4fae8b','#6fb4e4','#4a86d8','#b98a5a'];
const CHAM={den:'#1c1c20',trang:'#fbfaf6',tamthe:'#e8a25a',muop:'#b19878',xam:'#868d97'};
export const TAM=GLib.build_filenamev([GLib.get_user_runtime_dir(),'meo-nha']);

// gan: [tâm, bề cao] của phần muốn nhìn gần, theo toạ độ hình mẫu
export function veMeo(cr,W,H,bo,{a='ngoi',t=.3,gan=null,mau='den'}={}){const p=M.dang('beo',a,t);let z,x=W/2,y;
  if(gan){p.mat.nx=p.dau.x=p.dau.r=0;p.duoi=p.duoi.map(()=>[0,-90,10]);z=H/gan[1];y=H/2-gan[0]*z}else if(a=='xach'){let y0=1e9,y1=-1e9;for(const q of[...p.than,...p.st.n,...p.duoi,[0,p.dau.y-190,0],[0,p.dau.y+110,0]]){y0=min(y0,q[1]-(q[2]||0));y1=max(y1,q[1]+(q[2]||0))}z=H/(y1-y0+30);y=(15-y0)*z}else if(p.huong<.5){z=min(H/510,W/470);x=W/2-36*z;y=H-(H-452*z)/2}else{z=min(W/620,H/430);x=W/2-30*z;y=H*.5+190*z}
  cr.translate(x,y);cr.scale(z,z);M.cairo(cr,'beo',p,{mau,do:bo,lat:1,vien:max(2.4,1.5/z),net:max(2.6,.85/z),h:z>.5?6:9});return z}


export const them=(h,...L)=>{for(const w of L)w&&h.append(w);return h},hop=(o,...L)=>them(new Gtk.Box({spacing:10,...o}),...L),doc_=Gtk.Orientation.VERTICAL,chu=(label,o)=>new Gtk.Label({label,xalign:0,...o});
/* lớp nền của một cửa sổ. Cửa sổ con cần có doi(het): sửa xong một thứ thì gọi; nghe: các hàm chạy lại mỗi lần đổi; oNho: hình nhỏ cần vẽ lại */
export class Khung {
  /* một ô bấm chọn được; dung() trả lời ô này có đang được chọn không */
  _o(child,ten,bam,dung,css_classes=['o']){const b=new Gtk.ToggleButton({child,tooltip_text:ten,css_classes,...css_classes[0]=='cham'?{valign:Gtk.Align.CENTER}:{}});b.update_property([Gtk.AccessibleProperty.LABEL],[ten]);b.connect('clicked',()=>{if(!this._khoa)bam()});this.nghe.push(()=>{b.active=dung()});return b}
  _nho(ve,ten,bam,dung){const v=new Gtk.DrawingArea({content_width:72,content_height:72});v.set_draw_func((a,cr,W,H)=>{ve(cr,W,H);cr.$dispose()});this.oNho.push(v);return this._o(v,ten,bam,dung)}
  _dan(L){const f=new Gtk.FlowBox({selection_mode:Gtk.SelectionMode.NONE,column_spacing:6,row_spacing:6,min_children_per_line:4,max_children_per_line:9,homogeneous:true,valign:Gtk.Align.START});for(const w of L){f.append(w);w.get_parent().focusable=false}return f}
  /* hàng màu: mấy màu bấm nhanh, thêm một ô chọn màu bất kỳ */
  _mauHang(ten,lay,dat,co,bang=BANG){const nut=new Gtk.ColorDialogButton({dialog:new Gtk.ColorDialog({title:ten,with_alpha:false}),valign:Gtk.Align.CENTER,tooltip_text:'Màu khác'});nut.connect('notify::rgba',()=>{if(this._khoa)return;const c=nut.rgba;dat('#'+[c.red,c.green,c.blue].map(v=>round(v*255).toString(16).padStart(2,'0')).join(''));this.doi()});
    const h=hop({orientation:doc_,spacing:7},chu(ten,{css_classes:['heading']}),hop({spacing:6},...bang.map(m=>this._o(new Gtk.Box(),m,()=>{dat(m);this.doi()},()=>lay()==m,['cham','mau-'+m.slice(1)])),nut));this.nghe.push(()=>{const m=lay();h.sensitive=!co||co();if(m){const c=new Gdk.RGBA();c.parse(m);nut.rgba=c}});return h}
  _keoHang(ten,a,b,lay,dat,co){const s=Gtk.Scale.new_with_range(Gtk.Orientation.HORIZONTAL,a,b,(b-a)/50);s.hexpand=true;s.draw_value=false;const h=hop({spacing:14},chu(ten,{width_chars:9}),s);s.connect('value-changed',()=>{if(!this._khoa){dat(s.get_value());this.doi(false)}});this.nghe.push(()=>{const v=lay();h.sensitive=!co||co();if(v!=null)s.set_value(v)});return h}
  _bat(ten,lay,dat,co){const s=new Gtk.Switch({valign:Gtk.Align.CENTER}),h=hop({spacing:12},s,chu(ten));s.connect('notify::active',()=>{if(!this._khoa){dat(s.active);this.doi()}});this.nghe.push(()=>{h.sensitive=!co||co();s.active=lay()});return h}
}
export const CSS=`@define-color accent_bg_color #f0b429;@define-color accent_fg_color #2a2c31;@define-color accent_color #b97f00;
.tiem .guong{background:#d9ece6;border-radius:18px;}
.tiem .o{padding:3px;border-radius:12px;background:alpha(currentColor,.06);}.tiem .o:hover{background:alpha(currentColor,.12);}.tiem .o:checked{background:alpha(#f0b429,.25);box-shadow:inset 0 0 0 2.5px #f0b429;}
.tiem .cham{min-width:28px;min-height:28px;padding:0;border-radius:99px;box-shadow:inset 0 0 0 1px alpha(currentColor,.25);outline-offset:2px;}.tiem .cham:checked{box-shadow:inset 0 0 0 1px alpha(currentColor,.25),0 0 0 2px @window_bg_color,0 0 0 5px #f0b429;}
.tiem .chinh{background:#f0b429;color:#2a2c31;font-weight:bold;padding-left:18px;padding-right:18px;}.tiem .chinh:hover{background:#f8c64f;}
.tiem .tu{padding:10px 18px;border-top:1px solid alpha(currentColor,.12);}.tiem .the{padding:12px;border-radius:14px;background:alpha(currentColor,.05);}.tiem .the.chon{box-shadow:inset 0 0 0 2px #f0b429;}
${Object.entries(CHAM).map(([k,m])=>`.tiem .long-${k}{background:${m};}`).join('')}${[...new Set([...BANG,...BANGLONG,...BANGMAT])].map(m=>`.tiem .mau-${m.slice(1)}{background:${m};}`).join('')}`;
export const macCss=()=>{const c=new Gtk.CssProvider();c.load_from_string(CSS);Gtk.StyleContext.add_provider_for_display(Gdk.Display.get_default(),c,Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION)};
