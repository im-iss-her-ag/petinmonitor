// Cái kho của tủ đồ tự may trên Ubuntu, xem lớp Tu trong tumay.js. Con mèo ngoài màn hình (chinh.js) và bảng mèo (bang-meo.js) cùng dùng.
// Mỗi bộ là một file trong ~/.local/share/meo-nha/do/, tên file là dấu vân tay của nội dung. M: hình vẽ mèo; ten: thư mục nháp để giải hình, mỗi bên một cái.
import Cairo from 'cairo';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
export const TU=GLib.build_filenamev([GLib.get_user_data_dir(),'meo-nha','do']);
export function khoDo(M,ten){const nhap=GLib.build_filenamev([GLib.get_user_cache_dir(),'meo-nha',ten]),file=id=>`${TU}/${id}.meodo`;return{
  ds(){const L=[],en=Gio.File.new_for_path(TU).enumerate_children('standard::name,standard::size,time::modified',0,null);for(let i;i=en.next_file(null);){const m=/^([0-9a-f]{12})\.meodo$/.exec(i.get_name());if(m&&i.get_size()<25e5)L.push([m[1],i.get_attribute_uint64('time::modified')])}en.close(null);return L},
  doc:id=>new TextDecoder().decode(GLib.file_get_contents(file(id))[1]),
  hinh(k,d){GLib.mkdir_with_parents(nhap,0o755);const f=`${nhap}/${k.replace(/:/g,'-')}.png`;GLib.file_set_contents(f,GLib.base64_decode(d));const h=Cairo.ImageSurface.createFromPNG(f);if(!(h.getWidth()>0&&h.getWidth()<=512&&h.getHeight()>0&&h.getHeight()<=512))throw new Error('hình quá to');M.ANH[k]=h},
  ghi(id,s){GLib.mkdir_with_parents(TU,0o755);GLib.file_set_contents(file(id),s)},
  xoa(id,rac){const f=Gio.File.new_for_path(file(id));rac?f.trash(null):f.delete(null)},
  vanTay:s=>GLib.compute_checksum_for_string(GLib.ChecksumType.SHA256,s,-1).slice(0,12)}}
