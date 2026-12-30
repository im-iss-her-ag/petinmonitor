#!/bin/bash
# Cài hoặc cập nhật con mèo (không cần sudo). Tự tắt bật lại và báo có cần đăng xuất hay không.
set -e
ID=meo-nha@pet.local; HERE=$(cd "$(dirname "$0")" && pwd); DEST="${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/$ID"
V=$(date +%Y%m%d-%H%M%S); MA="$DEST/ma/$V"; mkdir -p "$MA"
cp "$HERE/$ID"/{chinh,meo,choi,hinh,hinh2d,meo2d,mat-phang}.js "$HERE/$ID"/*.png "$MA/"
cp "$HERE/$ID/extension.js" "$HERE/$ID/metadata.json" "$DEST/"; echo "$V" > "$DEST/ban"
# giữ 3 bản gần nhất, bỏ các bản cũ hơn do chính file này tạo ra
ls -1 "${DEST:?}/ma" | grep -E '^[0-9]{8}-[0-9]{6}$' | sort -r | tail -n +4 | while read -r old; do rm -r "${DEST:?}/ma/${old:?}"; done
L=$(gsettings get org.gnome.shell enabled-extensions)
case "$L" in *"'$ID'"*) ;; "@as []"|"[]") gsettings set org.gnome.shell enabled-extensions "['$ID']";; *) gsettings set org.gnome.shell enabled-extensions "${L%]}, '$ID']";; esac
# GNOME nhớ riêng danh sách đã tắt; bỏ mèo ra khỏi đó để cài lại vẫn chạy
X=$(gsettings get org.gnome.shell disabled-extensions | sed "s/, '$ID'//; s/'$ID', //; s/'$ID'//"); [ "$X" = "[]" ] && X="@as []"
gsettings set org.gnome.shell disabled-extensions "$X"
# nạp lại rồi hỏi xem bản nào đang chạy thật
gnome-extensions disable $ID 2>/dev/null || true; sleep 1; gnome-extensions enable $ID 2>/dev/null || true
for _ in 1 2 3 4 5 6 7 8; do sleep .5; [ "$(cat "$XDG_RUNTIME_DIR/meo-nha-dang-chay" 2>/dev/null)" = "$V" ] && { echo "Xong, bản mới đang chạy. Không cần đăng xuất."; exit 0; }; done
echo "Đã cài bản mới, nhưng GNOME còn giữ bản cũ. Hãy ĐĂNG XUẤT rồi đăng nhập lại một lần."
