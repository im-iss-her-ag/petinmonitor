#!/bin/bash
# Đóng gói bản Ubuntu thành file .deb. Dùng: ./ubuntu/dung-deb.sh [thư mục đặt file]
set -e; umask 022
HERE=$(cd "$(dirname "$0")" && pwd); ID=meo-nha@pet.local; N=$HERE/$ID; RA=$(realpath -m "${1:-$HERE/../dist}"); mkdir -p "$RA"
# số bản tăng theo số lần commit; còn sửa dở thì thêm giờ để bản sau luôn mới hơn bản trước
V=1.0.$(git -C "$HERE" rev-list --count HEAD); [ -z "$(git -C "$HERE" status --porcelain -- .)" ] || V=$V+$(date +%Y%m%d%H%M%S)
# GNOME giữ mã theo đường dẫn, nên tên thư mục mã đổi theo nội dung
BAN=$V-$(cd "$N" && find . -type f | LC_ALL=C sort | xargs sha256sum | sha256sum | cut -c1-8)
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; chmod 755 "$T"; E=$T/usr/share/gnome-shell/extensions/$ID; MA=$E/ma/$BAN; A=$T/usr/share/applications; I=$T/usr/share/icons/hicolor/128x128/apps
mkdir -p "$MA/tieng" "$A" "$I" "$T/usr/bin" "$T/DEBIAN"
install -m644 "$N"/{chinh,loa,long,meo,choi,cay,tet,vui,nhacua,do-vat,su-kien,may,danh-muc,gio-giac,dieu-khien,ve-nho,tumay,cuaso,tiem-may,meo-minh,bang-meo,hinh,hinh2d,meo2d,mat-phang}.js "$N"/*.png "$N/kieu.css" "$MA/"; install -m644 "$N"/tieng/* "$MA/tieng/"
install -m644 "$N/extension.js" "$N/metadata.json" "$E/"; echo "$BAN" > "$E/ban"
install -m755 "$HERE/meo-nha.sh" "$T/usr/bin/meo-nha"
for x in MeoNha TiemMay MeoMinh; do install -m644 "$N/mau-den.png" "$I/io.github.petinmonitor.$x.png"; done
printf '%s\n' '[Desktop Entry]' Type=Application 'Name=Mèo nhà' 'Comment=Gọi mèo ra màn hình, mở bảng mèo' Icon=io.github.petinmonitor.MeoNha Exec=meo-nha 'Categories=Game;Amusement;' 'Keywords=meo;mèo;cat;pet;' > "$A/io.github.petinmonitor.MeoNha.desktop"
printf '%s\n' '[Desktop Entry]' Type=Application 'Name=Tiệm may cho mèo' Icon=io.github.petinmonitor.TiemMay "Exec=gjs -m /usr/share/gnome-shell/extensions/$ID/ma/$BAN/tiem-may.js 0 den" NoDisplay=true > "$A/io.github.petinmonitor.TiemMay.desktop"
printf '%s\n' '[Desktop Entry]' Type=Application 'Name=Mèo của mình' Icon=io.github.petinmonitor.MeoMinh "Exec=gjs -m /usr/share/gnome-shell/extensions/$ID/ma/$BAN/meo-minh.js 0 den" NoDisplay=true > "$A/io.github.petinmonitor.MeoMinh.desktop"
cat > "$T/DEBIAN/control" <<K
Package: meo-nha
Version: $V
Architecture: all
Maintainer: im-iss-her-ag <im-iss-her-ag@users.noreply.github.com>
Installed-Size: $(du -sk "$T/usr" | cut -f1)
Depends: gnome-shell (>= 46~), gnome-shell (<< 47~), gjs, gir1.2-gtk-4.0, gir1.2-adw-1, libglib2.0-bin, libnotify-bin
Section: games
Priority: optional
Homepage: https://github.com/im-iss-her-ag/petinmonitor
Description: Mèo nhà, mèo béo sống trên màn hình
 Từ một đến ba con mèo đi lại, nhảy lên cửa sổ, chơi với nhau và mặc đồ Tết.
 Có bảng mèo để chỉnh từng thứ, đo thời gian ngồi máy, rủ nghỉ tay, đèn vàng
 buổi tối, phiên tập trung và nhắc việc.
 Cài xong, mở ứng dụng "Mèo nhà" để gọi mèo ra. Dành cho GNOME 46 (Ubuntu 24.04).
K
dpkg-deb --root-owner-group -Zxz --build "$T" "$RA/meo-nha_${V}_all.deb" >&2; echo "$RA/meo-nha_${V}_all.deb"
