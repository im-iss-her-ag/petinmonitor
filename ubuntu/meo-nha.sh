#!/bin/bash
# Lệnh meo-nha của bản deb, cũng là ứng dụng "Mèo nhà" trong danh sách ứng dụng.
#   meo-nha                gọi mèo ra (nếu chưa ra) rồi mở bảng mèo
#   meo-nha ra             chỉ gọi mèo ra
#   meo-nha nhac "lời"     mèo giơ bảng nhắc ngay, ví dụ sau một lệnh chạy lâu: make; meo-nha nhac "Build xong"
#   meo-nha lam "lệnh"     bấm hộ một nút của bảng mèo, ví dụ: lam ngau, lam "thu caroi", lam "tt 25"
# File deb chỉ đặt mã vào /usr/share. Bật tiện ích là chuyện của từng người dùng nên làm ở đây, không cần sudo.
ID=meo-nha@pet.local; GOC=$(cd "$(dirname "$(readlink -f "$0")")/../share/gnome-shell/extensions/$ID" && pwd) || exit 1
V=$(cat "$GOC/ban"); DATA="${XDG_DATA_HOME:-$HOME/.local/share}"; RIENG="$DATA/gnome-shell/extensions/$ID"; DAU="$XDG_RUNTIME_DIR/meo-nha-dang-chay"
C="${XDG_CONFIG_HOME:-$HOME/.config}/meo-nha.json"
noi(){ echo "$1. $2"; notify-send -a "Mèo nhà" -i io.github.petinmonitor.MeoNha "${@:3}" "$1" "$2" 2>/dev/null; true; }
hoi(){ gdbus call --session -d org.gnome.Shell -o /org/gnome/Shell -m org.gnome.Shell.Extensions.GetExtensionInfo "$ID" 2>/dev/null; }   # state 1 là đang chạy
meo(){ gdbus call --session -d io.github.petinmonitor.Nha -o /io/github/petinmonitor/Nha -m io.github.petinmonitor.Nha."$@"; }
# lỡ đang "Tắt mèo" thì bật lại. Phải đọc đúng kiểu JSON: trong bộ lông tự pha cũng có một mục tên "tat" (đôi tất)
# bản cũ lúc dừng có thể ghi lại là đang tắt, nên khi bản mới chạy rồi thì bảo thẳng nó thêm một câu
dayme(){ for _ in $(seq 20); do meo Lam 'tat 0' null >/dev/null 2>&1 && return; sleep .3; done; }
batlai(){ [ ! -f "$C" ] || gjs -c 'const{GLib}=imports.gi;try{const f=ARGV[0],o=JSON.parse(new TextDecoder().decode(GLib.file_get_contents(f)[1]));if(o.tat){o.tat=false;GLib.file_set_contents(f,JSON.stringify(o))}}catch(e){}' "$C"; }
# vừa gọi mèo dậy mà người dùng đã tắt "Hiện bảng này mỗi khi mở Mèo nhà" thì khỏi mở bảng; mèo đang ở ngoài rồi mà mở ứng dụng lần nữa thì lúc nào cũng mở
bang(){ [ "$LAM" = ra ] || { [ "$1" = moi ] && grep -qs '"hoi":false' "$C"; } || setsid -f gjs -m "$GOC/ma/$V/bang-meo.js" >/dev/null 2>&1; exit 0; }
LAM=$1
case "$LAM" in
  ''|ra) ;;
  nhac) meo Nhac "${2:-Xong rồi}" >/dev/null 2>&1 || { echo "Mèo chưa ra màn hình. Chạy meo-nha trước đã."; exit 1; }; exit 0;;
  lam) meo Lam "${2:-ngau}" null >/dev/null 2>&1 || { echo "Mèo chưa ra màn hình. Chạy meo-nha trước đã."; exit 1; }; exit 0;;
  *) sed -n '3,6s/^#   //p' "$0"; exit 2;;
esac
if [ "$(cat "$DAU" 2>/dev/null)" = "$V" ] && hoi | grep -q "'state': <1.0>"; then
  NGU=$(meo Lay 2>/dev/null | grep -c '"ngung":true'); meo Lam 'tat 0' null >/dev/null 2>&1; [ "$NGU" = 1 ] && { echo "Mèo dậy rồi đó."; bang moi; }; echo "Mèo đang ở trên màn hình rồi."; bang; fi
# Bản cài bằng cai-dat.sh nằm trong thư mục riêng và che mất bản deb. Cho nó vào thùng rác rồi nối chỗ đó sang bản deb:
# GNOME đang nhớ đường dẫn cũ, nhờ vậy đổi được bản mới ngay, không phải đăng xuất.
if [ -d "$RIENG" ] && [ ! -L "$RIENG" ]; then
  gio trash "$RIENG" || { noi "Chưa đổi sang bản mới được" "Không dọn được bản cũ ở $RIENG" -u critical; exit 1; }
  ln -s "$GOC" "$RIENG"; for x in MeoNha TiemMay MeoMinh; do T="$DATA/applications/io.github.petinmonitor.$x.desktop"; if grep -qs "$RIENG/ma/" "$T"; then rm "$T"; fi; done
fi
batlai
L=$(gsettings get org.gnome.shell enabled-extensions)
case "$L" in *"'$ID'"*) ;; "@as []"|"[]") gsettings set org.gnome.shell enabled-extensions "['$ID']";; *) gsettings set org.gnome.shell enabled-extensions "${L%]}, '$ID']";; esac
# GNOME nhớ riêng danh sách đã tắt; bỏ mèo ra khỏi đó
X=$(gsettings get org.gnome.shell disabled-extensions)
case "$X" in *"'$ID'"*) X=$(sed "s/, '$ID'//; s/'$ID', //; s/'$ID'//" <<<"$X"); [ "$X" = "[]" ] && X="@as []"; gsettings set org.gnome.shell disabled-extensions "$X";; esac
# mới cài lần đầu thì GNOME chưa biết tới mèo, phải đăng nhập lại nó mới thấy
if hoi | grep -q "'uuid'"; then
  rm -f "$DAU"; gnome-extensions disable $ID 2>/dev/null; sleep 1; gnome-extensions enable $ID 2>/dev/null
  for _ in $(seq 16); do sleep .5; [ "$(cat "$DAU" 2>/dev/null)" = "$V" ] && { dayme; noi "Mèo ra rồi đó" "Bấm hình mèo ở thanh trên cùng, hoặc mở lại ứng dụng Mèo nhà để vào bảng mèo."; bang moi; }; done
fi
noi "Đã cài xong, còn một bước" "Đăng xuất rồi đăng nhập lại một lần, mèo sẽ tự ra." -u critical
