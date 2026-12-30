// Tiếng của mèo. Mỗi tiếng là một file nhỏ trong thư mục tieng/ (tạo bằng tao-tieng.py). GNOME không cho chỉnh to nhỏ lúc phát,
// nên lần đầu cần tới thì ghi thêm một bản nhỏ tiếng hơn vào ~/.cache/meo-nha rồi phát bản đó.
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {getMixerControl} from 'resource:///org/gnome/shell/ui/status/volume.js';

const BAC=[.05,.10,.20,.40,.80],MUC=[0,.22,.62];   // các bậc to nhỏ có sẵn; mức người dùng chọn: tắt, nhỏ, vừa
const NGHI={bich:.25,la:.3,ru:1.8,nhun:.12,ting:.15};   // cùng một tiếng thì cách nhau ít nhất chừng này giây
const GIONG=s=>s.includes('?')?'hoi':/…/.test(s)?'nhe':/MÉO{2,}/.test(s)?'thet':/MÉO/.test(s)?'gat':/M[EÉ]O M[EÉ]O/.test(s)?'doi':/M[EÉ]O/.test(s)?'thuong':null;
export class Loa {
  constructor(dir,dem){this.dir=dir.get_child('tieng');this.dem=dem;this.muc=1;this.luc=new Map();this.da=new Set();this.kho=GLib.build_filenamev([GLib.get_user_cache_dir(),'meo-nha']);this.tb=new Gio.Settings({schema_id:'org.gnome.desktop.notifications'})}
  /* đang họp, đang gọi (micro có ai dùng), đang xem toàn màn hình, đang bật Không làm phiền, đang khoá máy: im */
  get im(){try{return!this.muc||!this.tb.get_boolean('show-banners')||!!Main.layoutManager.primaryMonitor?.inFullscreen||!!Main.sessionMode.isLocked||getMixerControl().get_source_outputs().some(q=>!['org.gnome.VolumeControl','org.PulseAudio.pavucontrol'].includes(q.get_application_id()))}catch{return!this.muc}}
  /* gan: chủ vừa đụng tới mèo. Không ai đụng thì tiếng nhỏ đi một nửa, và lâu lâu mới kêu một tiếng */
  phat(ten,v=1,gan=true){if(!ten)return false;const t=GLib.get_monotonic_time()/1e6;if(t-(this.luc.get(ten)??-9)<(NGHI[ten]??.06)||t-(this.cu??-9)<.03||this.im)return false;this.luc.set(ten,t);this.cu=t;
    const w=MUC[this.muc]*v*(gan?1:.5),k=BAC.reduce((a,b)=>Math.abs(Math.log(b/w))<Math.abs(Math.log(a/w))?b:a);try{const f=this._ban(ten,k);if(f)global.display.get_sound_player().play_from_file(f,'Mèo nhà',null);return!!f}catch(e){if((this.hong=(this.hong||0)+1)<4)console.error(`Mèo nhà: ${e}`);return false}}
  keu(s,mau,gan){const g=GIONG(s),t=GLib.get_monotonic_time()/1e6;if(!g||!gan&&t-(this.keuAt??-99)<45)return false;const ok=this.phat(`${g}-${mau}`,.8,gan);if(ok)this.keuAt=t;return ok}
  _ban(ten,k){const p=`${this.kho}/${ten}-${Math.round(k*100)}.wav`;if(!this.da.has(p)){const goc=this.dir.get_child(ten+'.wav');if(!goc.query_exists(null))return null;GLib.mkdir_with_parents(this.kho,0o755);const b=new Uint8Array(GLib.file_get_contents(goc.get_path())[1]),a=new Int16Array(b.buffer,44,(b.length-44)>>1);for(let i=0;i<a.length;i++)a[i]=a[i]*k;GLib.file_set_contents(p,b);this.da.add(p);this.dem?.()}return Gio.File.new_for_path(p)}
}
