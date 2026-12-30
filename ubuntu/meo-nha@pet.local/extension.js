// Vỏ mỏng. GNOME giữ mã đã nạp theo đường dẫn file, nên mỗi bản cài nằm trong một thư mục riêng (ma/<số bản>):
// đường dẫn mới thì mã mới được nạp, cập nhật chỉ cần tắt rồi bật, không phải đăng xuất.
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
const doc=f=>{try{return new TextDecoder().decode(GLib.file_get_contents(f.get_path())[1]).trim()}catch{return''}};
export default class MeoNha extends Extension {
  enable(){const turn=this._turn=(this._turn||0)+1;this._load(turn).catch(e=>console.error(`Mèo nhà: ${e}\n${e.stack}`))}
  async _load(turn){const v=doc(this.dir.get_child('ban')),dir=v?this.dir.get_child('ma').get_child(v):this.dir;
    const [chinh,meo,hinh]=await Promise.all(['chinh.js','meo.js','hinh.js'].map(f=>import(dir.get_child(f).get_uri())));if(turn!=this._turn)return;
    this.nha?.disable();   // đổi danh sách tiện ích thì GNOME có lúc gọi enable() hai lần liền, không có disable() ở giữa
    this.nha=new chinh.Nha({uuid:this.uuid,dir},meo,hinh);this.nha.enable();
    try{GLib.file_set_contents(GLib.build_filenamev([GLib.get_user_runtime_dir(),'meo-nha-dang-chay']),v||'goc')}catch{}}   // để cai-dat.sh biết bản nào đang chạy thật
  disable(){this._turn++;this.nha?.disable();this.nha=null}
}
