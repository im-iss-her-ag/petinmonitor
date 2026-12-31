#!/bin/bash
# Gỡ con mèo. Có tác dụng ngay, không cần đăng xuất.
ID=meo-nha@pet.local; gnome-extensions disable $ID 2>/dev/null
L=$(gsettings get org.gnome.shell enabled-extensions | sed "s/, '$ID'//; s/'$ID', //; s/'$ID'//"); [ "$L" = "[]" ] && L="@as []"
gsettings set org.gnome.shell enabled-extensions "$L"
rm -rf "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/$ID"; rm -f "${XDG_DATA_HOME:-$HOME/.local/share}"/applications/io.github.petinmonitor.{MeoNha,TiemMay,MeoMinh}.desktop; echo "Đã gỡ. Đồ bạn tự may vẫn còn trong ~/.local/share/meo-nha."
