// Vỏ mỏng. GNOME giữ mã đã nạp theo đường dẫn file, nên mỗi bản cài nằm trong một thư mục riêng (ma/<số bản>):
// đường dẫn mới thì mã mới được nạp, cập nhật chỉ cần tắt rồi bật, không phải đăng xuất.
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
const doc=f=>{try{return new TextDecoder().decode(GLib.file_get_contents(f.get_path())[1]).trim()}catch{return''}};
// Để ngoài lớp chứ không để trong this: khi danh sách tiện ích đổi dồn dập lúc nạp lần đầu, GNOME có thể gọi enable() hai lần liền
// và còn tạo ra hai đối tượng MeoNha. Dùng chung thì lúc nào cũng chỉ có một nhà mèo.
let luot=0,nha=null;
const dep=()=>{const n=nha;nha=null;n?.disable()};
export default class MeoNha extends Extension {
  enable(){this._load(++luot).catch(e=>console.error(`Mèo nhà: ${e}\n${e.stack}`))}
  async _load(toi){const v=doc(this.dir.get_child('ban')),dir=v?this.dir.get_child('ma').get_child(v):this.dir;
    const [chinh,meo,hinh]=await Promise.all(['chinh.js','meo.js','hinh.js'].map(f=>import(dir.get_child(f).get_uri())));if(toi!=luot)return;
    dep();nha=new chinh.Nha({uuid:this.uuid,dir},meo,hinh);nha.enable();
    try{GLib.file_set_contents(GLib.build_filenamev([GLib.get_user_runtime_dir(),'meo-nha-dang-chay']),v||'goc')}catch{}}   // để cai-dat.sh biết bản nào đang chạy thật
  disable(){luot++;dep()}
  get nha(){return nha}
}
