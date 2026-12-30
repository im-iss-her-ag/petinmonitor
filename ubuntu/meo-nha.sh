#!/bin/bash
# Lệnh meo-nha của bản deb, cũng là ứng dụng "Mèo nhà" trong danh sách ứng dụng: gọi mèo ra cho người đang dùng máy.
# File deb chỉ đặt mã vào /usr/share. Bật tiện ích là chuyện của từng người dùng nên làm ở đây, không cần sudo.
ID=meo-nha@pet.local; GOC=$(cd "$(dirname "$(readlink -f "$0")")/../share/gnome-shell/extensions/$ID" && pwd) || exit 1
V=$(cat "$GOC/ban"); DATA="${XDG_DATA_HOME:-$HOME/.local/share}"; RIENG="$DATA/gnome-shell/extensions/$ID"; DAU="$XDG_RUNTIME_DIR/meo-nha-dang-chay"
C="${XDG_CONFIG_HOME:-$HOME/.config}/meo-nha.json"
noi(){ echo "$1. $2"; notify-send -a "Mèo nhà" -i io.github.petinmonitor.MeoNha "${@:3}" "$1" "$2" 2>/dev/null; true; }
hoi(){ gdbus call --session -d org.gnome.Shell -o /org/gnome/Shell -m org.gnome.Shell.Extensions.GetExtensionInfo "$ID" 2>/dev/null; }   # state 1 là đang chạy
if [ "$(cat "$DAU" 2>/dev/null)" = "$V" ] && hoi | grep -q "'state': <1.0>" && ! grep -q '"tat":true' "$C" 2>/dev/null; then
  noi "Mèo đang ở trên màn hình rồi" "Bấm hình mèo ở thanh trên cùng để chọn màu, trang phục."; exit 0; fi
# Bản cài bằng cai-dat.sh nằm trong thư mục riêng và che mất bản deb. Cho nó vào thùng rác rồi nối chỗ đó sang bản deb:
# GNOME đang nhớ đường dẫn cũ, nhờ vậy đổi được bản mới ngay, không phải đăng xuất.
if [ -d "$RIENG" ] && [ ! -L "$RIENG" ]; then
  gio trash "$RIENG" || { noi "Chưa đổi sang bản mới được" "Không dọn được bản cũ ở $RIENG" -u critical; exit 1; }
  ln -s "$GOC" "$RIENG"; for x in TiemMay MeoMinh; do T="$DATA/applications/io.github.petinmonitor.$x.desktop"; if grep -qs "$RIENG/ma/" "$T"; then rm "$T"; fi; done
fi
[ -f "$C" ] && sed -i 's/"tat":true/"tat":false/' "$C"
L=$(gsettings get org.gnome.shell enabled-extensions)
case "$L" in *"'$ID'"*) ;; "@as []"|"[]") gsettings set org.gnome.shell enabled-extensions "['$ID']";; *) gsettings set org.gnome.shell enabled-extensions "${L%]}, '$ID']";; esac
# GNOME nhớ riêng danh sách đã tắt; bỏ mèo ra khỏi đó
X=$(gsettings get org.gnome.shell disabled-extensions)
case "$X" in *"'$ID'"*) X=$(sed "s/, '$ID'//; s/'$ID', //; s/'$ID'//" <<<"$X"); [ "$X" = "[]" ] && X="@as []"; gsettings set org.gnome.shell disabled-extensions "$X";; esac
# mới cài lần đầu thì GNOME chưa biết tới mèo, phải đăng nhập lại nó mới thấy
if hoi | grep -q "'uuid'"; then
  rm -f "$DAU"; gnome-extensions disable $ID 2>/dev/null; sleep 1; gnome-extensions enable $ID 2>/dev/null
  for _ in $(seq 16); do sleep .5; [ "$(cat "$DAU" 2>/dev/null)" = "$V" ] && { noi "Mèo ra rồi đó" "Bấm hình mèo ở thanh trên cùng để chọn màu, trang phục."; exit 0; }; done
fi
noi "Đã cài xong, còn một bước" "Đăng xuất rồi đăng nhập lại một lần, mèo sẽ tự ra." -u critical
