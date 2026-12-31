// Phần máy cho chuyện vui (su-kien.js): cùng những việc bản Windows làm ở may.rs.
// Mỗi món đồ là một St.DrawingArea trong window_group. Món bấm được có thêm một ô trong suốt bắt chuột ngay trên nó.
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import St from 'gi://St';

const at=(a,x,y)=>{if(a._x!=x){a._x=x;a.translation_x=x}if(a._y!=y){a._y=y;a.translation_y=y}};

export function taoMay(nha){
  const V=new Map(),g=()=>global.window_group,huy=new Gio.Cancellable();let pin=-1,pinLuc=0,hat=false,hatLuc=0;
  // pin hỏi UPower qua D-Bus hệ thống, không chờ: mỗi phút hỏi một lần, trả số của lần hỏi trước; máy không có UPower hay không có pin thì -1
  const docPin=()=>{const t=GLib.get_monotonic_time();if(pinLuc&&t-pinLuc<6e7)return;pinLuc=t;try{Gio.DBus.system.call('org.freedesktop.UPower','/org/freedesktop/UPower/devices/DisplayDevice','org.freedesktop.DBus.Properties','GetAll',new GLib.Variant('(s)',['org.freedesktop.UPower.Device']),null,Gio.DBusCallFlags.NONE,2000,huy,(c,r)=>{
    try{const[p]=c.call_finish(r).recursiveUnpack();pin=p.IsPresent&&p.Type==2&&(p.State==2||p.State==6)?Math.round(p.Percentage):-1}catch{pin=-1}})}catch{pin=-1}};
  docPin();
  // có đang mở nhạc hay phim không: hỏi các trình phát (trình duyệt, Spotify, VLC…) theo chuẩn MPRIS, không chờ, bốn giây hỏi một lần
  const goi=(ten,duong,giao,ham,ts,f)=>Gio.DBus.session.call(ten,duong,giao,ham,ts,null,Gio.DBusCallFlags.NO_AUTO_START,1500,huy,(c,r)=>{let v=null;try{v=c.call_finish(r).recursiveUnpack()}catch{}if(!huy.is_cancelled())f(v)});
  const docHat=()=>{const t=GLib.get_monotonic_time();if(hatLuc&&t-hatLuc<4e6)return;hatLuc=t;goi('org.freedesktop.DBus','/org/freedesktop/DBus','org.freedesktop.DBus','ListNames',null,v=>{const L=(v?.[0]||[]).filter(k=>k.startsWith('org.mpris.MediaPlayer2.')).slice(0,8);if(!L.length){hat=false;return}let cho=L.length,co=false;
    for(const k of L)goi(k,'/org/mpris/MediaPlayer2','org.freedesktop.DBus.Properties','Get',new GLib.Variant('(ss)',['org.mpris.MediaPlayer2.Player','PlaybackStatus']),v=>{co||=v?.[0]=='Playing';if(!--cho)hat=co})})};
  // ô bắt chuột đi theo món đồ
  const oBam=a=>{const h=a._h;if(!h)return;const[x,y,w,c]=a._o||[0,0,a.width,a.height];if(h.width!=w||h.height!=c)h.set_size(w,c);at(h,a._x+x,a._y+y);if(a.get_next_sibling()!=h)g().set_child_above_sibling(h,a)};
  // ngay trước hoặc ngay sau con mèo đi kèm
  const ke=a=>{const L=nha.meo[a._ke[0]]?._layer;if(!L){oBam(a);return}let q=a.get_next_sibling();if(q&&q==a._h)q=q.get_next_sibling();
    if(a._ke[1]){if(a.get_previous_sibling()!=L)g().set_child_above_sibling(a,L)}else if(q!=L)g().set_child_below_sibling(a,L);oBam(a)};
  // có cửa sổ mới chen lên trên thì ngoi lên lại
  const noiLen=a=>{let q=a.get_next_sibling();while(q&&q._meo)q=q.get_next_sibling();if(!q)return;if(a._ke)ke(a);else{g().set_child_above_sibling(a,null);oBam(a)}};
  const bo=id=>{const a=V.get(id);if(!a)return;V.delete(id);a._h?.destroy();a.destroy()};
  return{
    k:1,
    gio(){const t=GLib.DateTime.new_now_local();return[t.get_year(),t.get_month(),t.get_day_of_month(),t.get_hour(),t.get_minute(),t.get_day_of_week()%7]},
    nghi:()=>nha._idle(),
    noi(i){const q=nha.meo[i];if(q)nha.bay?.o.truoc(q)},
    pin(){docPin();return pin},
    /* loa đang to cỡ nào, 0 tới 1. GNOME không cho hỏi mức tiếng một cách rẻ tiền, nên biết là đang có nhạc thì gõ nhịp 118 phách một phút */
    tieng(){docHat();return hat?.12+.24*Math.max(0,Math.sin(GLib.get_monotonic_time()/1e6*118/60*2*Math.PI))**4:0},
    vatVe(id,xuyen,[x,y,w,h],f){
      let a=V.get(id);
      if(!a){a=new St.DrawingArea({reactive:false});a._meo=true;V.set(id,a);
        // chữ đậm, góc nét bo tròn như bút vẽ của bản Windows. Noto Sans vì phông Ubuntu thiếu chữ có dấu kiểu Ấ, Ở
        a.connect('repaint',()=>{const cr=a.get_context();try{cr.selectFontFace('Noto Sans',0,1);cr.setLineJoin(1);a._f(cr)}finally{cr.$dispose()}});g().add_child(a)}
      a._f=f;const W=Math.ceil(w/16)*16,H=Math.ceil(h/16)*16;if(a.width!=W||a.height!=H)a.set_size(W,H);a.queue_repaint();nha._ve=(nha._ve||0)+.6;at(a,x,y);
      if(!xuyen&&!a._h){const o=a._h=new Clutter.Actor({reactive:true});o._meo=true;g().add_child(o);o.connect('button-press-event',(q,e)=>{if(e.get_button()!=1)return Clutter.EVENT_PROPAGATE;nha._cham();nha.sk?.bam(id);nha._wake();return Clutter.EVENT_STOP})}
      if(a._h)a._h.reactive=!xuyen;oBam(a);noiLen(a)},
    vatCham(id,o){const a=V.get(id);if(a){a._o=o.map(Math.round);oBam(a)}},
    vatDoi(id,x,y){const a=V.get(id);if(a){at(a,x,y);oBam(a);noiLen(a)}},
    vatKe(id,i,truoc){const a=V.get(id);if(a){a._ke=[i,truoc];ke(a)}},
    vatBo:bo,
    dep(){huy.cancel();for(const id of[...V.keys()])bo(id)},
  };
}
