#!/bin/bash
# Thử bản deb đã cài (/usr/bin/meo-nha) trong một phiên GNOME ẩn, thư mục nhà riêng, không đụng tới phiên đang dùng.
# Dùng: ./ubuntu/thu-deb.sh [file nhật ký]
G=$(mktemp -d); LOG=$(realpath -m "${1:-$G/shell.log}"); mkdir -p "$G"/{run,home/.config,home/.local/share}; chmod 700 "$G/run"; mkdir -p "$(dirname "$LOG")"
export HOME=$G/home XDG_RUNTIME_DIR=$G/run XDG_CONFIG_HOME=$G/home/.config XDG_DATA_HOME=$G/home/.local/share XDG_CACHE_HOME=$G/home/.cache XDG_CURRENT_DESKTOP=ubuntu:GNOME XDG_SESSION_TYPE=wayland LANG=C.UTF-8 LOG
unset DISPLAY WAYLAND_DISPLAY XAUTHORITY
echo '{"so":3,"mau":["muop","rieng","xam"],"ten":["Mun","Mướp",""],"long":[null,{"nen":"#e59a4c","kieu":"van","m1":"#b9652a","mat":"#e8b92f","nguc":true,"mom":true,"tat":true,"tinh":"muop"},null],"than":[70,30,0],"do":["thayboi","lan","de"],"cay":"dao","bay":["noi","neu","doi","bat","thung"]}' > "$XDG_CONFIG_HOME/meo-nha.json"
cat > "$G/trong.sh" <<'K'
gsettings set org.gnome.shell welcome-dialog-last-shown-version 99; gsettings set org.gnome.desktop.session idle-delay 0
export WAYLAND_DISPLAY=wl-thu$$ GDK_BACKEND=wayland
gnome-shell --headless --no-x11 --wayland-display=wl-thu$$ --virtual-monitor 1600x900 > "$LOG" 2>&1 & P=$!
hoi(){ gdbus call --session -d org.gnome.Shell -o /org/gnome/Shell -m org.gnome.Shell.Extensions.GetExtensionInfo meo-nha@pet.local 2>/dev/null; }
sai=0; hong(){ echo "${GITHUB_ACTIONS:+::error::}HỎNG: $1"; sai=1; }   # trên GitHub thì hiện ngay ở trang của lần chạy
for _ in $(seq 120); do hoi | grep -q "'uuid'" && break; kill -0 $P 2>/dev/null || break; sleep .5; done; hoi | grep -q "'uuid'" || { hong "GNOME không thấy tiện ích. $(kill -0 $P 2>/dev/null || echo GNOME Shell đã sập.) $(grep -v DING "$LOG" | tail -4 | tr '\n' ' ')"; kill $P 2>/dev/null; exit 1; }
# đổi mấy lựa chọn cùng lúc ngay lần nạp đầu: lúc đó GNOME gọi enable() hai lần liền mà không có disable()
D=org.gnome.shell; gsettings set $D enabled-extensions "['meo-nha@pet.local']"; gsettings set $D disabled-extensions "['x']"; gsettings set $D enabled-extensions "['x','meo-nha@pet.local']"; gsettings set $D disabled-extensions "@as []"; sleep 3
hoi | grep -q "'state': <1.0>" || hong 'bật dồn dập thì mèo không chạy'; gsettings set $D enabled-extensions "@as []"; sleep 1
meo-nha | tee "$HOME/1"; grep -q 'Mèo ra rồi' "$HOME/1" || hong 'mở lần đầu mà mèo không ra'
sleep 15; meo-nha | tee "$HOME/2"; grep -q 'đang ở trên màn hình' "$HOME/2" || hong 'mở lần hai phải báo mèo đang ở đó'
for i in 1 2 3; do gsettings set org.gnome.shell disable-user-extensions true; sleep .5; gsettings set org.gnome.shell disable-user-extensions false; sleep .5; done; sleep 2
hoi | grep -q "'state': <1.0>" || hong 'bật tắt liên tục thì tiện ích dừng'
# bảng mèo: mở lần hai thì cửa sổ phải hiện; ra lệnh qua D-Bus thì mèo phải nghe
co(){ gdbus call --session -d org.freedesktop.DBus -o /org/freedesktop/DBus -m org.freedesktop.DBus.NameHasOwner "$1" | grep -q true; }; lam(){ gdbus call --session -d io.github.petinmonitor.Nha -o /io/github/petinmonitor/Nha -m io.github.petinmonitor.Nha."$@"; }
co io.github.petinmonitor.MeoNha || hong 'bảng mèo không mở'; co io.github.petinmonitor.Nha || hong 'mèo không nghe lệnh qua D-Bus'
lam Lam 'nep ngoan' null | grep -q '"nep":"ngoan"' || hong 'đổi nếp sống không ăn'; lam Lam 'thu thap' null > /dev/null; for _ in $(seq 12); do sleep .5; lam Lay | grep -q '"ma":"thap","con":' && break; done; lam Lay | grep -q '"ma":"thap","con":' || hong 'bảo mèo diễn mà không diễn'; sleep 2   # con nào đang nhảy dở thì chờ nó đáp xuống
meo-nha nhac 'Xong "việc" rồi' || hong 'meo-nha nhac báo lỗi'; lam Lay | grep -q 'Xong .*việc' || hong 'lời nhắc không tới nơi'; sleep 6
lam Lam 'tat 1' null | grep -q '"dang":\[\]' || hong 'tắt mèo mà mèo còn'; sleep 1; meo-nha ra; sleep 2; lam Lay | grep -q '"dang":\["' || hong 'gọi lại mà mèo không ra'
# như vừa cài đè bản mới lúc đang tắt mèo: phải nạp lại và mèo ra
lam Lam 'tat 1' null > /dev/null; echo cu > "$XDG_RUNTIME_DIR/meo-nha-dang-chay"; meo-nha ra | grep -q 'Mèo ra rồi' || hong 'cài đè mà không nạp lại'; for _ in $(seq 20); do sleep .5; lam Lay | grep -q '"dang":\["' && break; done; lam Lay | grep -q '"dang":\["' || hong 'đang tắt mà cài đè thì mèo không ra'
kill -0 $P || hong 'GNOME Shell sập'
grep -A6 'Mèo nhà:\|JS ERROR.*meo-nha\|Bảng mèo:\|meo-nha@pet.local.*rror' "$LOG" > "$HOME/3" && { cat "$HOME/3"; hong "có lỗi trong nhật ký: $(head -2 "$HOME/3" | tr '\n' ' ' | cut -c1-400)"; }
kill $P; wait $P 2>/dev/null; [ $sai = 0 ] && echo 'Đạt.'; exit $sai
K
timeout 180 dbus-run-session -- bash "$G/trong.sh" 2> "$LOG.phu"; R=$?; fusermount3 -uq "$G/run/doc" 2>/dev/null; rm -rf "$G"; exit $R
