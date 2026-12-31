// Bảng mèo: cửa sổ điều khiển của Mèo nhà trên Ubuntu. Mở từ menu mèo, từ danh sách ứng dụng, hoặc: gjs -m bang-meo.js [trang]
// Cửa sổ chạy ở tiến trình riêng. Mọi thứ hỏi và ra lệnh cho tiện ích qua D-Bus (xem _dbus trong chinh.js): Lay() trả về tình hình, Lam(lệnh, tham số) làm một lệnh trong dieu-khien.js.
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
import {TINH} from './choi.js';
import {them,hop,chu,doc_,Khung,macCss} from './cuaso.js';
import {veMeoNho,veMon,veTim,veTuan,bayNgay} from './ve-nho.js';
import {NHOM,NEP,NHIP,trongNhom,tro,tenTro,thieu,coNut,demNhom,nhipCua,duocLam,cachDay} from './danh-muc.js';
import {NGHI_SAU,PHIEN,MUC_DEN,dai,conLai,tenViec,kiemGio} from './gio-giac.js';
import {MAU,TEN,TEN_CAY,TEN_DO,TEN_CO,TEN_TIENG,TEN_MU,TINH_TA,BO,CO,timLe,tim,giong,goi} from './dieu-khien.js';

const TU=GLib.build_filenamev([GLib.get_user_data_dir(),'meo-nha','do']),KHO=GLib.build_filenamev([GLib.get_user_cache_dir(),'meo-nha','bang']),DAY=GLib.path_get_dirname(import.meta.url.replace('file://','')).replace(/%20/g,' '),TEN_BUS='io.github.petinmonitor.Nha',DUONG='/io/github/petinmonitor/Nha',GIUA=Gtk.Align.CENTER;
const dai_=(r,n)=>{r.get_delegate().max_length=n;return r};   // ô nhập nhiều nhất n chữ
const TRANG=[['tong','Tổng quan'],['meo','Mèo'],['do','Trang phục'],['tro','Trò của mèo'],['nha','Nhà cửa'],['gio','Giờ giấc'],['chinh','Cài đặt']];

/* ======================== biểu tượng của bảy trang: nét mảnh, ăn theo màu chữ ======================== */
const BIEU={
  tong:c=>{for(const[x,y]of[[2,2],[9.5,2],[2,9.5],[9.5,9.5]])c.rectangle(x,y,4.5,4.5)},
  meo:c=>{c.moveTo(2.5,9);c.lineTo(2.5,2.5);c.lineTo(5.8,5);c.curveTo(7.2,4.6,8.8,4.6,10.2,5);c.lineTo(13.5,2.5);c.lineTo(13.5,9);c.curveTo(13.5,12.4,11,13.8,8,13.8);c.curveTo(5,13.8,2.5,12.4,2.5,9);c.closePath();c.moveTo(6,8.6);c.lineTo(6,9.4);c.moveTo(10,8.6);c.lineTo(10,9.4)},
  do:c=>{c.moveTo(5.5,2.5);c.curveTo(6.2,4.4,9.8,4.4,10.5,2.5);c.lineTo(14.2,4.6);c.lineTo(12.8,7.6);c.lineTo(11.6,7.1);c.lineTo(11.6,13.6);c.lineTo(4.4,13.6);c.lineTo(4.4,7.1);c.lineTo(3.2,7.6);c.lineTo(1.8,4.6);c.closePath()},
  tro:c=>{c.arc(8,10.6,2.9,0,7);for(const[x,y]of[[3.2,7.2],[6.2,3.9],[9.8,3.9],[12.8,7.2]]){c.newSubPath();c.arc(x,y,1.25,0,7)}},
  nha:c=>{c.moveTo(1.8,8);c.lineTo(8,2.4);c.lineTo(14.2,8);c.moveTo(3.6,6.8);c.lineTo(3.6,13.6);c.lineTo(12.4,13.6);c.lineTo(12.4,6.8);c.moveTo(6.6,13.6);c.lineTo(6.6,9.8);c.lineTo(9.4,9.8);c.lineTo(9.4,13.6)},
  gio:c=>{c.arc(8,8,6,0,7);c.moveTo(8,4.6);c.lineTo(8,8);c.lineTo(10.6,9.6)},
  chinh:c=>{for(const[y,x]of[[4,10.5],[8,5.5],[12,9]]){c.moveTo(1.8,y);c.lineTo(14.2,y);c.newSubPath();c.arc(x,y,1.7,0,7)}}};
const bieu=k=>{const v=new Gtk.DrawingArea({content_width:18,content_height:18,valign:GIUA});v.set_draw_func((a,cr,W,H)=>{const m=a.get_color();cr.translate((W-16)/2,(H-16)/2);cr.setSourceRGBA(m.red,m.green,m.blue,.9);cr.setLineWidth(1.4);cr.setLineCap(Cairo.LineCap.ROUND);cr.setLineJoin(Cairo.LineJoin.ROUND);BIEU[k](cr);cr.stroke();cr.$dispose()});return v};

/* ======================== đường dây tới con mèo ======================== */
class Day{
  constructor(nhan){this.nhan=nhan;this.p=null}
  goi(ham,ts,xong){Gio.DBus.session.call(TEN_BUS,DUONG,TEN_BUS,ham,ts,new GLib.VariantType('(s)'),Gio.DBusCallFlags.NO_AUTO_START,3000,null,(c,r)=>{let s=null;try{s=JSON.parse(c.call_finish(r).deepUnpack()[0])}catch(e){if(!e.matches?.(Gio.DBusError,Gio.DBusError.SERVICE_UNKNOWN)&&!e.matches?.(Gio.DBusError,Gio.DBusError.NAME_HAS_NO_OWNER))console.warn(`Bảng mèo: ${e.message}`)}this.nhan(s);xong?.(s)})}
  lay(){this.goi('Lay',null)}
  lam(ma,v,xong){this.goi('Lam',new GLib.Variant('(ss)',[ma,JSON.stringify(v??null)]),xong)}
}

class Bang extends Khung{
  constructor(app){super();this.app=app;this.nghe=[];this.oNho=[];this.i=0;this.o=null;this.s=null;this.khoaVe='';this.day=new Day(s=>this._nhan(s));this._dung();this.day.lay();this._id=GLib.timeout_add(GLib.PRIORITY_DEFAULT,1000,()=>{if(this.win.visible&&!this.win.suspended)this.day.lay();return GLib.SOURCE_CONTINUE})}
  lam(ma,v,xong){this.day.lam(ma,v,xong)}
  /* tình hình mới về: null là không thấy tiện ích */
  _nhan(s){if(this._xong)return;this.s=s;this.tam.visible_child_name=s?'co':'khong';if(!s)return;const o=this.o=s.opt;this.i=Math.min(this.i,o.so-1);
    [0,1,2].forEach(i=>{const k=JSON.stringify(o.long[i]);if(this['_l'+i]!=k){this['_l'+i]=k;if(o.long[i])M.MAU['rieng'+i]=lamLong(o.long[i])}});this._napTu();
    this.bang.revealed=o.tat;this._khoa=true;for(const f of this.nghe)f();this._khoa=false;
    const k=[this._ma(this.i),this._l0,this._l1,this._l2].join();if(k!=this.khoaVe){this.khoaVe=k;for(const v of this.oNho)v.queue_draw()}}
  _ma(i){return this.o?.mau[i]=='rieng'?'rieng'+i:this.o?.mau[i]||'den'}
  /* tủ đồ tự may, đọc lại khi thư mục đổi */
  _napTu(){let L=[],dau='';try{const en=Gio.File.new_for_path(TU).enumerate_children('standard::name,time::modified',0,null);for(let i;i=en.next_file(null);){const m=/^([0-9a-f]{12})\.meodo$/.exec(i.get_name());if(m)L.push([i.get_attribute_uint64('time::modified'),m[1]])}en.close(null)}catch{}L.sort((a,b)=>b[0]-a[0]);L=L.slice(0,19);dau=L.join();if(dau===this._dauTu)return;this._dauTu=dau;GLib.mkdir_with_parents(KHO,0o755);
    for(const k of Object.keys(M.DO))if(k.startsWith('toi:')&&!L.some(q=>'toi:'+q[1]==k))delete M.DO[k];
    for(const[,id]of L){const k='toi:'+id;if(M.DO[k])continue;try{const o=kiem(JSON.parse(new TextDecoder().decode(GLib.file_get_contents(`${TU}/${id}.meodo`)[1])),M);if(!o)continue;o.anh.forEach((q,i)=>{const f=`${KHO}/${id}-${i}.png`;GLib.file_set_contents(f,GLib.base64_decode(q.d));M.ANH[`${k}:${i}`]=Cairo.ImageSurface.createFromPNG(f)});M.DO[k]=lamAo(M,o,k)}catch(e){console.warn(`Bảng mèo: bộ ${id} hỏng: ${e.message}`)}}
    this._dungTu?.(L.map(q=>'toi:'+q[1]).filter(k=>M.DO[k]))}

  /* ---------- mảnh ghép ---------- */
  _trang(...L){return new Gtk.ScrolledWindow({hscrollbar_policy:Gtk.PolicyType.NEVER,vexpand:true,child:new Adw.Clamp({maximum_size:760,tightening_threshold:560,child:hop({orientation:doc_,spacing:26,margin_top:22,margin_bottom:30,margin_start:18,margin_end:18},...L)})})}
  _nhom(title,description,...L){const g=new Adw.PreferencesGroup({title:title||'',description:description||''});for(const w of L)w&&g.add(w);return g}
  /* dòng có công tắc; nut: nút đứng trước công tắc */
  _dongBat(title,subtitle,lay,ma,co,nut){const r=new Adw.ActionRow({title,subtitle:subtitle||''}),s=new Gtk.Switch({valign:GIUA});if(nut)r.add_suffix(nut);r.add_suffix(s);r.activatable_widget=s;s.connect('notify::active',()=>{if(!this._khoa)this.lam(ma)});this.nghe.push(()=>{s.active=!!lay();r.sensitive=!co||!!co()});return r}
  _dongChon(title,subtitle,ds,lay,dat,co){const r=new Adw.ComboRow({title,subtitle:subtitle||'',model:Gtk.StringList.new(ds)});r.connect('notify::selected',()=>{if(!this._khoa)dat(r.selected)});this.nghe.push(()=>{const v=lay();if(v>=0&&r.selected!=v)r.selected=v;r.sensitive=!co||!!co()});return r}
  _nut(label,bam,o={}){const b=new Gtk.Button({label,valign:GIUA,...o});b.connect('clicked',()=>bam(b));return b}
  /* dãy nút dính liền, chọn một */
  _doan(L,lay,dat,nhieu){const h=new Gtk.Box({css_classes:['linked'],valign:GIUA});for(const[k,t,d]of L){const b=new Gtk.ToggleButton({label:t,tooltip_text:d||''});b.connect('clicked',()=>{if(!this._khoa)dat(k)});this.nghe.push(()=>{b.active=nhieu?lay().includes(k):lay()==k});h.append(b)}return h}
  _dongDoan(title,subtitle,L,lay,dat){const r=new Adw.ActionRow({title,subtitle:subtitle||''});r.add_suffix(this._doan(L,lay,dat));return r}
  /* ô có hình và tên bên dưới */
  _the(ve,ten,bam,dung,w=78,h=78){const v=new Gtk.DrawingArea({content_width:w,content_height:h,halign:GIUA});v.set_draw_func((a,cr,W,H)=>{ve(cr,W,H);cr.$dispose()});this.oNho.push(v);const b=this._o(hop({orientation:doc_,spacing:2},v,chu(ten,{xalign:.5,css_classes:['caption'],ellipsize:3,max_width_chars:11,margin_bottom:2})),ten,bam,dung);b._v=v;return b}
  _luoi(L,o={}){const f=new Gtk.FlowBox({selection_mode:Gtk.SelectionMode.NONE,column_spacing:8,row_spacing:8,min_children_per_line:3,max_children_per_line:7,homogeneous:true,valign:Gtk.Align.START,...o});for(const w of L){f.append(w);w.get_parent().focusable=false}return f}
  _meoNho(i,o){return(cr,W,H)=>{if(this.o)veMeoNho(M,cr,W,H,this._ma(i()),'',o)}}
  /* chọn con mèo đang chỉnh; chỉ hiện khi nuôi từ hai con */
  _chonCon(){const h=new Gtk.Box({css_classes:['linked'],halign:GIUA});for(const j of[0,1,2]){const b=new Gtk.ToggleButton({label:''});b.connect('clicked',()=>{if(this._khoa)return;this._sangCon(j)});this.nghe.push(()=>{b.visible=j<this.o.so;b.label=goi(this.o,j);b.active=j==this.i});h.append(b)}this.nghe.push(()=>{h.visible=this.o.so>1});return h}
  _sangCon(j){this.i=j;this.lam(`con ${j}`)}
  _ghi(title,subtitle){const r=new Adw.ActionRow({title,subtitle:subtitle||''});return r}
  _so(ten){const so=chu('',{css_classes:['title-3','numeric'],xalign:0,yalign:1,height_request:29}),h=hop({orientation:doc_,spacing:1,css_classes:['the'],hexpand:true},so,chu(ten,{css_classes:['dim-label','caption']}));h.so=so;return h}

  /* ---------- 1. tổng quan ---------- */
  tong(){this.oCon=[0,1,2].map(i=>{const v=new Gtk.DrawingArea({content_width:150,content_height:132,halign:GIUA}),ten=chu('',{xalign:.5,css_classes:['heading'],ellipsize:3}),dang=chu('',{xalign:.5,css_classes:['dim-label','caption'],wrap:true,justify:Gtk.Justification.CENTER,lines:2,ellipsize:3,height_request:32,valign:Gtk.Align.START}),tim_=new Gtk.DrawingArea({content_width:90,content_height:16,halign:GIUA});
        v.set_draw_func((a,cr,W,H)=>{if(this.o&&i<this.o.so){const d=this.s.dang[i]||'',k=/ngủ/i.test(d)?'ngu':/Nằm dài/.test(d)?'bep':/Đi dạo|chạy/.test(d)?'di':/Vươn vai/.test(d)?'vuon':/Rình/.test(d)?'rinh':/Gừ|vuốt/.test(d)?'xoa':'ngoi';veMeoNho(M,cr,W,H,this._ma(i),this.s.muon?.[i]||this.o.do[i],{a:k,t:GLib.get_monotonic_time()/1e6%(M.CHU_KY.beo[k]||3)})}cr.$dispose()});tim_.set_draw_func((a,cr,W,H)=>{if(this.o)veTim(cr,W/2,H/2,12,timLe(this.o,i));cr.$dispose()});
        const co=hop({orientation:doc_,spacing:3,margin_top:8,margin_bottom:10,margin_start:6,margin_end:6},v,ten,dang,tim_),them_=chu('Nuôi thêm một con',{xalign:.5,yalign:.5,css_classes:['dim-label'],wrap:true,justify:Gtk.Justification.CENTER,vexpand:true}),b=new Gtk.Button({child:hop({orientation:doc_},co,them_),hexpand:true,css_classes:['card','o-con']});b.connect('clicked',()=>{if(i<this.o.so){this._sangCon(i);this.mo('meo')}else this.lam(`so ${i+1}`)});
        this.nghe.push(()=>{const c=i<this.o.so;co.visible=c;them_.visible=!c;b.visible=c||i==this.o.so;if(!c)return;ten.label=goi(this.o,i);dang.label=this.o.tat?'Đang tắt':this.s.dang[i]||'…';b.tooltip_text=`${goi(this.o,i)}: ${dang.label}. Thân ${tim(this.o,i)} trên 5 tim.`;if(this._dangXem=='tong'){v.queue_draw();tim_.queue_draw()}});return b});
    const lam=(t,ma,o)=>this._nut(t,()=>this.lam(ma),{css_classes:['pill'],...o}),can=lam('Cần câu lông vũ','can');this.nghe.push(()=>{can.label=this.s.can?'Cất cần câu':'Cần câu lông vũ'});
    const viec=this._luoi([lam('Bảo mèo làm trò','ngau',{css_classes:['pill','chinh']}),lam('Gọi ra đây','goi'),lam('Đi ngủ','ngu'),lam('Lắc hộp hạt','hat'),can,lam('Chụp ảnh cả nhà','chup')],{homogeneous:true,max_children_per_line:3});this.nghe.push(()=>{viec.sensitive=!this.o.tat});
    const A=this._so('Ngồi máy hôm nay'),B=this._so('Liền một mạch tới giờ'),C=this._so('Lần đứng dậy nghỉ');this.nghe.push(()=>{const g=this.s.gio;A.so.label=dai(g.hom);B.so.label=dai(g.lam);C.so.label=`${g.lan}`});
    const so=this._nhom('Vừa làm gì','Mấy trò gần đây, tự bày hay do bạn gọi'),R=Array.from({length:6},()=>{const r=new Adw.ActionRow({}),b=this._nut('Xem lại',()=>r._ma&&this.lam(`thu ${r._ma}`),{css_classes:['flat']});r.add_suffix(b);r._b=b;so.add(r);return r}),trong=this._ghi('Chưa có gì','Mèo vừa ra màn hình. Bấm "Bảo mèo làm trò" để xem thử.');so.add(trong);
    this.nghe.push(()=>{const L=this.s.so,o=this.o;trong.visible=!L.length;R.forEach((r,i)=>{const q=L[i];r.visible=!!q;if(!q)return;r._ma=q.ma;const t=tro(q.ma);r.title=tenTro(q.ma);r.subtitle=[q.con.filter(j=>j<o.so).map(j=>goi(o,j)).join(', '),q.goi?'bạn gọi':'tự bày',cachDay(q.luc)].filter(s=>s).join(' · ').replace(/&/g,'&amp;');r._b.visible=!!t&&!t.tu})});
    return this._trang(hop({spacing:10,homogeneous:true},...this.oCon),this._nep(),this._nhom('Làm ngay','',viec),this._nhom('Hôm nay','',hop({spacing:10,homogeneous:true},A,B,C)),so)}
  /* ba nếp sống */
  _nep(){let dau=null;return this._nhom('Nếp sống','Mèo được tự làm gì khi không ai gọi',...NEP.map(([k,t,d])=>{const c=new Gtk.CheckButton({valign:GIUA,group:dau});dau??=c;const r=new Adw.ActionRow({title:t,subtitle:d,activatable_widget:c});r.add_prefix(c);c.connect('toggled',()=>{if(!this._khoa&&c.active)this.lam(`nep ${k}`)});this.nghe.push(()=>{c.active=this.o.nep==k});return r}))}

  /* ---------- 2. mèo ---------- */
  meo(){const i=()=>this.i,to=new Gtk.DrawingArea({content_width:220,content_height:200,halign:GIUA});to.set_draw_func((a,cr,W,H)=>{if(this.o)veMeoNho(M,cr,W,H,this._ma(this.i),this.o.do[this.i]);cr.$dispose()});this.oNho.push(to);let cu='';this.nghe.push(()=>{const k=this.i+this.o.do[this.i]+this._ma(this.i);if(k!=cu){cu=k;to.queue_draw()}});
    const ten=dai_(new Adw.EntryRow({title:'Tên',show_apply_button:true}),14);ten.connect('apply',()=>this.lam('ten',ten.text));let con=-1;this.nghe.push(()=>{const t=this.o.ten[this.i];if(con!=this.i||!ten.has_focus&&!ten.get_focus_child()&&ten.text!=t){con=this.i;ten.text=t}});
    const long=this._luoi([...MAU.map(k=>this._the((cr,W,H)=>veMeoNho(M,cr,W,H,k,'',{mat:true}),TEN[k],()=>this.lam(`mau ${this.i} ${k}`),()=>this.o.mau[this.i]==k,64,58)),this._the((cr,W,H)=>{if(this.o?.long[this.i])return veMeoNho(M,cr,W,H,'rieng'+this.i,'',{mat:true});cr.setSourceRGBA(.5,.5,.5,.6);cr.setLineWidth(4);cr.setLineCap(Cairo.LineCap.ROUND);cr.moveTo(W/2-11,H/2);cr.lineTo(W/2+11,H/2);cr.moveTo(W/2,H/2-11);cr.lineTo(W/2,H/2+11);cr.stroke()},'Của mình',()=>this.o.long[this.i]?this.lam(`mau ${this.i} rieng`):this._moMinh(),()=>this.o.mau[this.i]=='rieng',64,58)],{max_children_per_line:6});
    const pha=new Adw.ActionRow({title:'Pha màu lông giống mèo nhà bạn',subtitle:'Chọn giống, hoa văn, màu mắt, tính nết. Con mèo ngoài màn hình đổi theo ngay.',activatable:true});pha.add_suffix(new Gtk.Image({icon_name:'go-next-symbolic'}));pha.connect('activated',()=>this._moMinh());
    const tinh=this._ghi('Tính'),than=this._ghi('Độ thân','Vuốt ve, cho ăn, chơi cùng thì tăng dần. Khoảng một tuần là đủ năm tim, và không bao giờ giảm.'),t5=new Gtk.DrawingArea({content_width:100,content_height:20,valign:GIUA});t5.set_draw_func((a,cr,W,H)=>{if(this.o)veTim(cr,W/2,H/2,15,timLe(this.o,this.i));cr.$dispose()});than.add_suffix(t5);
    this.nghe.push(()=>{const g=giong(this.o,this.i),T=TINH[g].ten;tinh.title=`Tính ${T}`;tinh.subtitle=TINH_TA[g];t5.queue_draw()});
    return this._trang(this._nhom('','',this._dongDoan('Nuôi mấy con','Nhiều nhất ba con. Từ hai con thì mèo chơi với nhau.',[1,2,3].map(n=>[n,`${n}`,`${n} con`]),()=>this.o.so,n=>{if(n>this.o.so)this.i=n-1;this.lam(`so ${n}`)})),hop({orientation:doc_,spacing:12},this._chonCon(),to),this._nhom('','',ten),this._nhom('Màu lông','Mỗi màu một tính nết, một giọng kêu',long),this._nhom('','',pha,tinh,than))}
  _mo(file,...L){try{new Gio.Subprocess({argv:['gjs','-m',`${DAY}/${file}`,...L.map(String)],flags:Gio.SubprocessFlags.NONE}).init(null)}catch(e){this.noi.add_toast(new Adw.Toast({title:'Không mở được cửa sổ đó'}));console.error(e)}}
  _moMinh(){const o=this.o,i=this.i;this._mo('meo-minh.js',i,JSON.stringify({ten:o.ten[i],mau:o.mau[i],long:o.long[i]}))}
  _tiem(id=''){const o=this.o,i=this.i;this._mo('tiem-may.js',i,o.mau[i]=='rieng'?JSON.stringify(o.long[i]):o.mau[i],id)}

  /* ---------- 3. trang phục ---------- */
  do(){const to=new Gtk.DrawingArea({content_width:210,content_height:220,halign:GIUA}),ten=chu('',{xalign:.5,css_classes:['title-3']}),nghe_=chu('',{xalign:.5,wrap:true,justify:Gtk.Justification.CENTER,css_classes:['dim-label']}),xem=this._nut('Xem mèo làm nghề này',()=>xem._ma&&this.lam(`thu ${xem._ma}`),{halign:GIUA,css_classes:['pill','chinh']});to.set_draw_func((a,cr,W,H)=>{if(this.o)veMeoNho(M,cr,W,H,this._ma(this.i),this.o.do[this.i]);cr.$dispose()});this.oNho.push(to);let cu='';
    this.nghe.push(()=>{const d=this.o.do[this.i],k=this.i+d+this._ma(this.i);if(k!=cu){cu=k;to.queue_draw()}ten.label=M.DO[d]?.ten||'Không mặc gì';const q=trongNhom('nghe').find(q=>q.do.some(L=>L.includes(d))&&q.it<=this.o.so);nghe_.label=q?`${q.t}: ${q.mt}`:d?'Bộ này không có nghề riêng. Đứng gần con khác thì có khi có chuyện.':'Chọn một bộ bên dưới. Mặc đồ nào, làm nghề đó.';xem.visible=!!q;xem._ma=q?.ma});
    const the=k=>this._the((cr,W,H)=>{if(this.o)veMeoNho(M,cr,W,H,this._ma(this.i),k,{mat:true})},k?M.DO[k].ten:'Không mặc',()=>this.lam(k?`mac ${k}`:'mac'),()=>this.o.do[this.i]==k),G=BO.map(([b,t])=>this._nhom(t,'',this._luoi([...b=='tet'?[the('')]:[],...Object.keys(M.DO).filter(k=>M.DO[k].bo==b).map(the)])));
    const toi=this._nhom('Của tôi','Bộ bạn tự may. Đang mặc bộ nào thì bấm Sửa để chỉnh bộ đó.'),nut=hop({spacing:6},this._nut('May đồ mới',()=>this._tiem()),this._nut('Sửa',()=>this._tiem(this.o.do[this.i].slice(4))));toi.header_suffix=nut;this.nghe.push(()=>{nut.get_last_child().visible=this.o.do[this.i].startsWith('toi:')});let L=null;
    this._dungTu=T=>{const n0=this.nghe.length;if(L){toi.remove(L);this.nghe=this.nghe.filter(f=>!f._tu)}L=T.length?this._luoi(T.map(the)):this._ghi('Chưa có bộ nào','Bấm "May đồ mới" để mở Tiệm may: chọn màu áo, hoa văn, mượn mũ kính, thêm hình của bạn.');for(const f of this.nghe.slice(L instanceof Gtk.FlowBox?this.nghe.length-T.length:this.nghe.length))f._tu=true;toi.add(L)};
    return this._trang(hop({orientation:doc_,spacing:10},this._chonCon(),to,ten,nghe_,xem),toi,...G,this._nhom('','',this._dongChon('Mũ khi không mặc đồ','Theo mùa lễ: Noel đội mũ đỏ, Tết đội nón lá.',Object.values(TEN_MU),()=>Object.keys(TEN_MU).indexOf(this.o.mu),v=>this.lam(`mu ${Object.keys(TEN_MU)[v]}`))))}

  /* ---------- 4. trò của mèo ---------- */
  tro(){const tenDo=k=>M.DO[k]?.ten||k,tk=new Gtk.SearchEntry({placeholder_text:'Tìm trò, ví dụ: bướm, ngủ, con trỏ',hexpand:true}),bo=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase(),H=[];
    const g=this._nhom('Từng trò','Tắt công tắc nào thì mèo thôi tự làm trò đó. Nút Thử thì lúc nào cũng được, thiếu đồ thì mèo mượn tạm rồi trả.');
    for(const[n,t,d]of NHOM){const e=new Adw.ExpanderRow({title:t,subtitle:d}),dem=chu('',{css_classes:['dim-label','numeric']}),sw=new Gtk.Switch({valign:GIUA,tooltip_text:`Bật tắt cả nhóm ${t}`}),L=trongNhom(n);e.add_suffix(sw);e.add_suffix(dem);sw.connect('notify::active',()=>{if(!this._khoa)this.lam(`btnhom ${n}`)});this.nghe.push(()=>{const[a,b]=demNhom(this.o,n);dem.label=a==b?`${b} trò`:`bật ${a} trên ${b}`;sw.active=a>0});
      const con=L.map(q=>{const r=new Adw.ActionRow({title:q.t,title_lines:1}),b=q.tu?null:this._nut('Thử',()=>this.lam(`thu ${q.ma}`),{css_classes:['flat'],tooltip_text:`Bảo mèo làm ngay: ${q.t}`}),s=coNut(q)?new Gtk.Switch({valign:GIUA}):null;if(b)r.add_suffix(b);if(s){r.add_suffix(s);r.activatable_widget=s;s.connect('notify::active',()=>{if(!this._khoa)this.lam(`bt ${q.ma}`)})}else r.add_suffix(chu('Chỉ khi gọi',{css_classes:['dim-label','caption'],width_request:48}));
        this.nghe.push(()=>{const c=thieu(q,this.o,tenDo);r.subtitle=q.mt.replace(/&/g,'&amp;')+(c?`\n<span alpha="70%"><i>${c.t}</i></span>`:'');if(b)b.sensitive=!this.o.tat&&c?.k!='con';if(s)s.active=duocLam({...this.o,goc:false},q.ma)});e.add_row(r);r._tim=bo(`${q.t} ${q.mt} ${t}`);return r});H.push([e,con]);g.add(e)}
    const khong=chu('Không có trò nào như vậy',{xalign:.5,css_classes:['dim-label'],visible:false});tk.connect('search-changed',()=>{const w=bo(tk.text).split(/\s+/).filter(s=>s);let co=false;for(const[e,L]of H){let n=0;for(const r of L){r.visible=w.every(s=>r._tim.includes(s));n+=r.visible}e.visible=n>0;e.expanded=w.length>0;co||=n>0}khong.visible=!co});
    return this._trang(this._nep(),this._nhom('','',this._dongChon('Bao lâu thì tự bày trò','Chọn khác đi là chuyển sang nếp Theo ý bạn.',NHIP.map(q=>q[1]),()=>NHIP.findIndex(q=>q[0]==nhipCua(this.o)),v=>this.lam(`nhip ${NHIP[v][0]}`))),hop({orientation:doc_,spacing:12},tk,khong),g)}

  /* ---------- 5. nhà cửa ---------- */
  nha(){const mon=(k,t,ma,dung)=>this._the((cr,W,H)=>{if(k)veMon(cr,W,H,k);else{cr.setSourceRGBA(.5,.5,.5,.6);cr.setLineWidth(4);cr.arc(W/2,H/2,H*.2,0,7);cr.stroke();cr.moveTo(W/2-H*.14,H/2+H*.14);cr.lineTo(W/2+H*.14,H/2-H*.14);cr.stroke()}},t,()=>this.lam(ma),dung,96,104),bay=L=>this._luoi(L.map(k=>mon(k,TEN_DO[k],`bay ${k}`,()=>this.o.bay.includes(k))),{max_children_per_line:4});
    const cho=new Adw.ActionRow({title:'Chỗ đứng của đồ',subtitle:'Kéo ngang món đồ trên màn hình để dời chỗ. Bấm vào cây thì lá rung, bấm vào bát là đổ thêm hạt.'}),b=this._nut('Về chỗ cũ',()=>this.lam('choDo'));cho.add_suffix(b);this.nghe.push(()=>{b.sensitive=Object.keys(this.o.doX).length>0});
    return this._trang(this._nhom('Đồ của mèo','Có bát thì mèo ra ăn, xin ăn. Có thùng thì mèo chui vào',bay(['bat','thung'])),this._nhom('Cây Tết','Mèo vỗ cành, trèo ngọn, rút trộm lì xì',this._luoi([['','Không bày'],...Object.entries(TEN_CAY)].map(([k,t])=>mon(k,t,`cay ${k}`,()=>this.o.cay==k)),{max_children_per_line:4})),this._nhom('Đồ Tết','',bay(['noi','neu','doi'])),this._nhom('Cách ở','',this._dongBat('Quây quần ở góc cây','Cả nhà xếp hàng cạnh cây rồi chơi quanh đó, không đi lung tung. Lúc này mèo cũng không phá.',()=>this.o.goc,'goc'),cho))}

  /* ---------- 6. giờ giấc ---------- */
  gio(){const A=this._so('Hôm nay'),B=this._so('Liền một mạch tới giờ'),C=this._so('Mạch dài nhất'),D=this._so('Phiên tập trung');const bd=new Gtk.DrawingArea({content_height:150,hexpand:true,margin_top:12});bd.set_draw_func((a,cr,W,H)=>{if(this.s){const m=a.get_color();veTuan(cr,W,H,bayNgay(this.s.gio),'#9aa0a8',(cr,s,x,y,co,mo)=>{cr.selectFontFace('sans-serif',0,mo?0:1);cr.setFontSize(co);cr.setSourceRGBA(m.red,m.green,m.blue,mo?.72:1);cr.moveTo(x-cr.textExtents(s).width/2,y);cr.showText(s)})}cr.$dispose()});let cu='';
    this.nghe.push(()=>{const g=this.s.gio,k=Math.floor(g.hom/60)+g.ngay;A.so.label=dai(g.hom);B.so.label=dai(g.lam);C.so.label=dai(g.dai);D.so.label=`${g.tt}`;if(k!=cu){cu=k;bd.queue_draw()}});
    const bt=ma=>()=>duocLam({...this.o,goc:false},ma),t=ma=>tro(ma),bat=(ma,co)=>{const b=this._nut('Thử',()=>this.lam(`thu ${ma}`),{css_classes:['flat'],tooltip_text:`Bảo mèo làm ngay: ${t(ma).t}`});this.nghe.push(()=>{b.sensitive=!this.o.tat});return this._dongBat(t(ma).t,t(ma).mt,bt(ma),`bt ${ma}`,co,b)},gioDs=Array.from({length:24},(_,i)=>`${i} giờ`),coDen=()=>this.s.gio.coDen&&bt('den')();
    // tập trung
    const phien=hop({spacing:6,valign:GIUA},...PHIEN.map(p=>this._nut(`${p} phút`,()=>this.lam(`tt ${p}`)))),thoi=this._nut('Thôi',()=>this.lam('tt 0'),{css_classes:['destructive-action']}),tt=new Adw.ActionRow({title:'Phiên tập trung'}),thanh=new Gtk.ProgressBar({css_classes:['osd'],valign:Gtk.Align.END,visible:false});tt.add_suffix(phien);tt.add_suffix(thoi);this.nghe.push(()=>{const g=this.s.gio,c=g.con>0;phien.visible=!c;phien.sensitive=!this.o.tat;thoi.visible=c;tt.title=c?`Đang tập trung, còn ${conLai(g.con)}`:'Phiên tập trung';tt.subtitle=c?'Mèo nằm yên ở góc. Hết giờ mèo giơ bảng báo.':'Cả nhà về góc nằm yên, không nhắc gì. Hết giờ mèo báo.'});
    // nhắc việc
    const viec=this._nhom('Nhắc việc','Tới giờ mèo giơ bảng có lời nhắc, máy cũng hiện thông báo'),R=Array.from({length:8},(_,i)=>{const r=new Adw.ActionRow({}),b=new Gtk.Button({icon_name:'user-trash-symbolic',valign:GIUA,css_classes:['flat'],tooltip_text:'Bỏ lời nhắc này'});b.connect('clicked',()=>this.lam(`boviec ${i}`));r.add_suffix(b);viec.add(r);return r});this.nghe.push(()=>R.forEach((r,i)=>{const q=this.o.viec[i];r.visible=!!q;if(q){r.title=tenViec(q).replace(/&/g,'&amp;');r.subtitle=q.g?`Mỗi ngày lúc ${q.g}`:`Còn ${conLai(q.luc-Date.now())}`}}));
    const loi=dai_(new Adw.EntryRow({title:'Nhắc gì, ví dụ: uống thuốc'}),42),SAU=[5,10,15,30,60,120],khi=new Adw.ComboRow({title:'Lúc nào',model:Gtk.StringList.new([...SAU.map(p=>p<60?`${p} phút nữa`:`${p/60} giờ nữa`),'Mỗi ngày vào giờ…'])}),luc=new Adw.EntryRow({title:'Giờ, ví dụ: 8:30',visible:false}),them_=new Adw.ActionRow({title:''}),nThem=this._nut('Thêm lời nhắc',()=>{const n=khi.selected,ngay=n>=SAU.length;if(ngay&&!kiemGio(luc.text)){luc.add_css_class('error');this.noi.add_toast(new Adw.Toast({title:'Giờ viết kiểu 8:30 nhé'}));return}luc.remove_css_class('error');ngay?this.lam('viec',{t:loi.text,g:luc.text}):this.lam(`hen ${SAU[n]}`,loi.text);loi.text='';luc.text=''},{css_classes:['chinh']});
    khi.connect('notify::selected',()=>{luc.visible=khi.selected>=SAU.length});them_.add_suffix(nThem);for(const r of[loi,khi,luc,them_])viec.add(r);this.nghe.push(()=>{const day=this.o.viec.length>=8;nThem.sensitive=!day;them_.title=day?'Nhiều nhất 8 lời nhắc':''});
    const nhomDen=this._nhom('Đèn vàng buổi tối',' '),ngay=this._nut('Bật ngay',()=>this.lam('den'));this.nghe.push(()=>{ngay.label=this.s.gio.den?'Tắt ngay':'Bật ngay';ngay.sensitive=this.s.gio.coDen&&!this.s.gio.denMay;nhomDen.description=!this.s.gio.coDen?'Máy này không có Ánh sáng đêm nên mèo không bật được.':this.s.gio.denMay?'Ánh sáng đêm của máy đang bật sẵn, mèo không đụng tới.':'Dùng Ánh sáng đêm có sẵn của GNOME, sáng ra trả lại như cũ.'});const dBat=bat('den',()=>this.s.gio.coDen&&!this.s.gio.denMay),dMuc=this._dongDoan('Vàng tới đâu','',MUC_DEN.map((q,i)=>[i,q[0]]),()=>this.o.denMuc,v=>this.lam(`denMuc ${v}`));dMuc.add_suffix(ngay);for(const r of[dBat,this._dongChon('Kéo đèn lúc','',gioDs,()=>this.o.denTu,v=>this.lam(`denTu ${v}`),coDen),this._dongChon('Tắt lúc','',gioDs,()=>this.o.denDen,v=>this.lam(`denDen ${v}`),coDen),dMuc])nhomDen.add(r);
    return this._trang(this._nhom('Bạn ngồi máy bao lâu','Đo theo lúc có động chuột hay phím. Rời máy 5 phút là tính lại từ đầu. Số liệu nằm trên máy bạn.',hop({spacing:10,homogeneous:true},A,B,C,D),bd),this._nhom('','',tt),viec,this._nhom('Rủ nghỉ tay','',bat('nghi'),this._dongChon('Ngồi liền bao lâu thì rủ','Vẫn ngồi tiếp thì cách 15 phút rủ lại một lần.',NGHI_SAU.map(p=>`${p} phút`),()=>NGHI_SAU.indexOf(this.o.nghiSau),v=>this.lam(`nghiSau ${NGHI_SAU[v]}`),bt('nghi'))),
      nhomDen,this._nhom('Nhắc khác','',...['sang','doian','khuya','pin','cuoituan'].map(k=>bat(k))))}

  /* ---------- 7. cài đặt ---------- */
  chinh(){const tat=new Adw.ActionRow({title:'Tắt mèo',subtitle:'Dừng hẳn, không tốn máy. Hình mèo trên thanh trên cùng vẫn còn để bật lại.'}),b=this._nut('Tắt mèo',()=>this.lam('tat'));tat.add_suffix(b);this.nghe.push(()=>{tat.title=b.label=this.o.tat?'Bật mèo':'Tắt mèo'});
    const lenh=new Adw.ActionRow({title:'Mèo báo khi xong việc trong Terminal',subtitle:'Thêm vào sau lệnh chạy lâu, ví dụ:  make; meo-nha nhac "Build xong"',subtitle_selectable:true});
    return this._trang(this._nhom('Con mèo','',this._dongDoan('Cỡ mèo','',TEN_CO.map((t,i)=>[i,t]),()=>CO.indexOf(this.o.size),i=>this.lam(`co ${i}`)),this._dongBat('Viền quanh mèo','Dễ thấy mèo trên nền tối.',()=>this.o.rim,'vien'),this._dongDoan('Tiếng mèo','Mèo tự im khi bạn họp, xem toàn màn hình hoặc bật Không làm phiền.',TEN_TIENG.map((t,i)=>[i,t]),()=>this.o.tieng,i=>this.lam(`tieng ${i}`))),this._nhom('Chương trình','',tat,lenh,this._ghi('Phiên bản',GLib.path_get_basename(DAY))))}

  /* ---------- khung cửa sổ ---------- */
  _dung(){const win=this.win=new Adw.ApplicationWindow({application:this.app,title:'Mèo nhà',default_width:980,default_height:760,width_request:380,height_request:480});win.add_css_class('tiem');
    const ds=new Gtk.ListBox({css_classes:['navigation-sidebar']}),chong=new Gtk.Stack({transition_type:Gtk.StackTransitionType.CROSSFADE,transition_duration:120});this.ds=ds;
    for(const[k,t]of TRANG){chong.add_named(this[k](),k);const r=new Gtk.ListBoxRow({child:hop({spacing:12,margin_top:8,margin_bottom:8,margin_start:4},bieu(k),chu(t))});r._k=k;ds.append(r)}
    const ben=new Adw.ToolbarView({content:new Gtk.ScrolledWindow({child:ds,hscrollbar_policy:Gtk.PolicyType.NEVER})}),phai=new Adw.ToolbarView();ben.add_top_bar(new Adw.HeaderBar());this.bang=new Adw.Banner({title:'Mèo đang tắt',button_label:'Bật mèo'});this.bang.connect('button-clicked',()=>this.lam('tat 0'));phai.add_top_bar(new Adw.HeaderBar());phai.add_top_bar(this.bang);phai.content=chong;
    const tPhai=new Adw.NavigationPage({title:TRANG[0][1],child:phai,tag:'trang'}),nv=this.nv=new Adw.NavigationSplitView({sidebar:new Adw.NavigationPage({title:'Mèo nhà',child:ben}),content:tPhai,min_sidebar_width:200,max_sidebar_width:240});
    ds.connect('row-selected',(l,r)=>{if(!r)return;this._dangXem=r._k;chong.visible_child_name=r._k;tPhai.title=TRANG.find(q=>q[0]==r._k)[1]});ds.connect('row-activated',()=>{nv.show_content=true});ds.select_row(ds.get_row_at_index(0));
    const hep=new Adw.Breakpoint({condition:Adw.BreakpointCondition.parse('max-width: 640sp')});hep.add_setter(nv,'collapsed',true);win.add_breakpoint(hep);
    const goi_=this._nut('Gọi mèo ra',()=>{goi_.sensitive=false;try{const c=GLib.find_program_in_path('meo-nha');new Gio.Subprocess({argv:c?[c,'ra']:['gnome-extensions','enable','meo-nha@pet.local'],flags:Gio.SubprocessFlags.NONE}).init(null)}catch(e){console.error(e)}GLib.timeout_add(GLib.PRIORITY_DEFAULT,4000,()=>{goi_.sensitive=true;return GLib.SOURCE_REMOVE})},{halign:GIUA,css_classes:['pill','chinh']}),khong=new Adw.ToolbarView({content:new Adw.StatusPage({title:'Chưa thấy mèo đâu',description:'Tiện ích Mèo nhà chưa chạy. Vừa cài xong mà vẫn thấy dòng này thì đăng xuất rồi đăng nhập lại một lần.',child:goi_})});khong.add_top_bar(new Adw.HeaderBar());
    this.tam=new Gtk.Stack();const cho=new Adw.ToolbarView({content:new Gtk.Spinner({spinning:true,halign:GIUA,valign:GIUA,width_request:32,height_request:32})});cho.add_top_bar(new Adw.HeaderBar());this.tam.add_named(cho,'cho');this.tam.add_named(nv,'co');this.tam.add_named(khong,'khong');this.noi=new Adw.ToastOverlay({child:this.tam});win.content=this.noi;
    win.connect('close-request',()=>{this._xong=true;GLib.source_remove(this._id);return false})}
  mo(k){const i=TRANG.findIndex(q=>q[0]==k);if(i>=0){this.ds.select_row(this.ds.get_row_at_index(i));this.nv.show_content=true}}
}
const CSS2=`.tiem .o-con{padding:0;}.tiem .the{padding:12px 14px;border-radius:12px;background:alpha(currentColor,.06);}.tiem .o{padding:4px;}.tiem .linked>button.toggle:checked{background:#f0b429;color:#2a2c31;}`;
const app=new Adw.Application({application_id:'io.github.petinmonitor.MeoNha',flags:Gio.ApplicationFlags.HANDLES_COMMAND_LINE});let bang=null;
app.connect('startup',()=>{macCss();const c=new Gtk.CssProvider();c.load_from_string(CSS2);Gtk.StyleContext.add_provider_for_display(Gdk.Display.get_default(),c,Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION+1)});
app.connect('command-line',(a,l)=>{const[k]=l.get_arguments().slice(1);if(!bang||bang._xong)bang=new Bang(app);if(k)bang.mo(k);bang.win.present();globalThis.bang=bang;return 0});
app.run([System.programInvocationName,...ARGV]);
