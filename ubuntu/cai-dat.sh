#!/bin/bash
# Cài hoặc cập nhật con mèo (không cần sudo). Tự tắt bật lại và báo có cần đăng xuất hay không.
set -e
ID=meo-nha@pet.local; HERE=$(cd "$(dirname "$0")" && pwd); DEST="${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/$ID"
[ -L "$DEST" ] && rm "$DEST"   # đường nối sang bản deb (do lệnh meo-nha tạo); bỏ nối để cài bản riêng
V=$(date +%Y%m%d-%H%M%S); MA="$DEST/ma/$V"; mkdir -p "$MA"
cp "$HERE/$ID"/{chinh,loa,long,meo,choi,cay,tet,vui,nhacua,do-vat,su-kien,may,danh-muc,gio-giac,dieu-khien,ve-nho,tumay,cuaso,tiem-may,bieu,bang,bang-meo,hinh,hinh2d,meo2d,mat-phang}.js "$HERE/$ID"/*.png "$HERE/$ID/kieu.css" "$MA/"; cp -r "$HERE/$ID/tieng" "$MA/"
cp "$HERE/$ID/extension.js" "$HERE/$ID/metadata.json" "$DEST/"; echo "$V" > "$DEST/ban"
C="${XDG_CONFIG_HOME:-$HOME/.config}/meo-nha.json"
# lỡ đang "Tắt mèo" thì bật lại. Phải đọc đúng kiểu JSON: trong bộ lông tự pha cũng có một mục tên "tat" (đôi tất)
batlai(){ [ ! -f "$C" ] || gjs -c 'const{GLib}=imports.gi;try{const f=ARGV[0],o=JSON.parse(new TextDecoder().decode(GLib.file_get_contents(f)[1]));if(o.tat){o.tat=false;GLib.file_set_contents(f,JSON.stringify(o))}}catch(e){}' "$C"; }
batlai
# để ba cửa sổ có tên và biểu tượng mèo trên thanh dưới; trong danh sách ứng dụng chỉ hiện bảng mèo, hai cửa sổ kia mở từ đó
APP="${XDG_DATA_HOME:-$HOME/.local/share}/applications"; mkdir -p "$APP"; cua(){ printf '%s\n' '[Desktop Entry]' Type=Application "Name=$2" "Icon=$DEST/mau-den.png" "Exec=gjs -m \"$MA/$3\"$4" NoDisplay=${5:-true} > "$APP/io.github.petinmonitor.$1.desktop"; }; cua MeoNha 'Mèo nhà' bang-meo.js '' false; cua TiemMay 'Tiệm may cho mèo' tiem-may.js ' 0 den'; rm -f "$APP/io.github.petinmonitor.MeoMinh.desktop"; cp "$HERE/$ID/mau-den.png" "$DEST/"
# giữ 3 bản gần nhất, bỏ các bản cũ hơn do chính file này tạo ra
ls -1 "${DEST:?}/ma" | grep -E '^[0-9]{8}-[0-9]{6}$' | sort -r | tail -n +4 | while read -r old; do rm -r "${DEST:?}/ma/${old:?}"; done
L=$(gsettings get org.gnome.shell enabled-extensions)
case "$L" in *"'$ID'"*) ;; "@as []"|"[]") gsettings set org.gnome.shell enabled-extensions "['$ID']";; *) gsettings set org.gnome.shell enabled-extensions "${L%]}, '$ID']";; esac
# GNOME nhớ riêng danh sách đã tắt; bỏ mèo ra khỏi đó để cài lại vẫn chạy
X=$(gsettings get org.gnome.shell disabled-extensions | sed "s/, '$ID'//; s/'$ID', //; s/'$ID'//"); [ "$X" = "[]" ] && X="@as []"
gsettings set org.gnome.shell disabled-extensions "$X"
# nạp lại rồi hỏi xem bản nào đang chạy thật
gnome-extensions disable $ID 2>/dev/null || true; sleep 1; gnome-extensions enable $ID 2>/dev/null || true
for _ in 1 2 3 4 5 6 7 8; do sleep .5; [ "$(cat "$XDG_RUNTIME_DIR/meo-nha-dang-chay" 2>/dev/null)" = "$V" ] && { for _ in $(seq 20); do gdbus call --session -d io.github.petinmonitor.Nha -o /io/github/petinmonitor/Nha -m io.github.petinmonitor.Nha.Lam 'tat 0' null >/dev/null 2>&1 && break; sleep .3; done; echo "Xong, bản mới đang chạy. Không cần đăng xuất."; exit 0; }; done
echo "Đã cài bản mới, nhưng GNOME còn giữ bản cũ. Hãy ĐĂNG XUẤT rồi đăng nhập lại một lần."
