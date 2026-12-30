# Pet in Monitor

Mèo béo sống trên màn hình máy tính. Nó đi lại trên cửa sổ, nhảy lên biểu tượng, chui vào thư mục ngủ, để bạn nhấc, ném và vuốt ve. Chạy trên Ubuntu 24.04 (GNOME Shell 46, Wayland) và Windows 10, 11 (64 bit).

- Nuôi 1, 2 hoặc 3 con cùng lúc, mỗi con chọn một màu: đen, trắng, tam thể, mướp, xám tro.
- Các con tự tránh nhau, không ngồi đè lên nhau.
- Nhấc cao mới cong lưng, vuốt khoảng 3 giây mới ra tim, ném mạnh thì ngồi phịch xuống, mắt xoáy, sao bay quanh đầu.
- Mèo chỉ biết kêu meo.

### Mỗi màu một tính

| Màu | Tính | Dễ thấy nhất |
|---|---|---|
| Đen | lì | đi thong thả, ít giật mình |
| Trắng | nhát | dễ hoảng, được vuốt thì mau ra tim |
| Tam thể | chảnh | hay liếm lông, quay lưng, gọi ít khi tới, bị liếm lâu thì tát |
| Mướp | phá | chạy nhanh, nhảy nhiều, hay bày trò |
| Xám tro | ham ngủ | ngủ nhiều, đi chậm, lúc chồng đống thì nằm dưới cùng |

### Mèo tự bày trò

- **Chơi với nhau** (từ hai con): liếm lông, ngủ chồng đống, giành chỗ, vật nhau, rượt nhau.
- **Phá:** cắp con trỏ chuột chạy, nằm chắn giữa cửa sổ, gạt cốc rơi khỏi mép. Giật mạnh chuột hoặc bấm nút là mèo nhả, lâu nhất năm giây. Cốc chỉ là hình vẽ, cửa sổ và file không bị đụng tới.
- **Gõ phím cùng bạn:** bạn gõ liên tục khoảng hai giây thì mèo lôi bàn phím nhỏ ra gõ theo. Mèo chỉ biết máy vừa có phím bấm, không biết phím nào và không ghi lại gì. Bản Windows còn hỏi thêm bánh xe chuột để khỏi nhầm lăn trang với gõ phím.

Muốn xem ngay một trò thì chọn trong menu: **Bảo mèo làm** trên Ubuntu, **Chơi với nhau** và **Bảo mèo phá** trên Windows. Không thích mèo phá thì tắt **Cho mèo phá** (Ubuntu) hoặc **Cho mèo tự đi phá** (Windows).

## Cài trên Ubuntu

```
./ubuntu/cai-dat.sh
```

Lệnh này dùng cho cả cài mới và cập nhật, không cần sudo. Chạy xong nó báo bản mới đã chạy hay phải đăng xuất một lần. Bấm biểu tượng mèo trên thanh trên cùng để chọn số con, màu và cỡ. Gỡ bằng `./ubuntu/go-bo.sh`.

## Chạy trên Windows

Chép `meo-nha.exe` vào đâu cũng được rồi mở lên, không phải cài gì. File chưa ký số nên lần đầu Windows có thể hiện "Windows protected your PC": bấm **More info**, rồi **Run anyway**.

Bấm chuột phải vào mèo, hoặc bấm biểu tượng mèo ở khay đồng hồ, để chọn số con, màu, cỡ, mũ, tự chạy khi mở máy, thoát. Gỡ: bỏ dấu "Tự chạy khi mở máy", bấm Thoát rồi xoá file exe.

### Chuyện vui (chỉ có ở bản Windows)

Vài phút một lần mèo tự bày ra một trò. Muốn xem ngay thì chọn trong menu **Chuyện vui**; **Tự có chuyện vui** chỉnh thưa, dày hay tắt hẳn.

- Đồ chơi: cuộn len, thùng các-tông biết chạy, mưa cá, chấm laser theo chuột, chùm bóng bay (bấm cho nổ), robot hút bụi, câu cá, chụp ảnh lấy liền.
- Chuyện lạ: đĩa bay bắt mèo, cổng thần kỳ, siêu mèo, cá mập, quả dưa chuột.
- Nhẹ nhàng: đám mây khó tính, bướm (tối thì đom đóm), nhảy theo nhạc đang mở trên máy, nằm mơ, nhảy dù lúc mới mở, pháo hoa.
- Từ hai con: đua mèo, tháp mèo.
- Quà: bạn rời máy từ mười phút rồi quay lại thì mèo tha một món nhặt được ra đón (món đầu tiên chỉ cần hai phút). Bấm vào để nhận, không bấm thì nó cũng tự lên kệ. Có 20 món, mỗi màu mèo khoái nhặt vài món riêng; xem ở **Kệ quà của mèo**.
- Mũ theo mùa lễ, pháo hoa giao thừa, nhắc nghỉ mắt sau 50 phút, nhắc ngủ khi khuya, báo pin yếu. Mèo nhắc bằng cách giơ bảng có hình, không có chữ. Tắt được trong menu.

Nhấc mèo lên hay mở phim toàn màn hình thì trò dừng ngay. Để nhảy theo nhạc, mèo chỉ đọc mức to nhỏ của loa, không thu tiếng.

## Trong này có gì

| Thư mục | Nội dung |
|---|---|
| `ubuntu/` | Tiện ích GNOME Shell |
| `windows/` | Bản Windows: vỏ Rust, dựng ra một file `meo-nha.exe` |
| `hai-meo/` | Hình vẽ mèo 2D: mã nguồn, ảnh PNG, SVG, trang xem thử `xem.html` |
| `nguon/` | Nguồn của các bản cũ, bản vẽ 3D đã cất, hình gốc tải về |
| `index.html`, `meo-3d.html`, `ban-1-sticker.html` | Các bản thử trên web trước đây, mở thẳng bằng trình duyệt |

## Tiện ích Ubuntu

Mã nằm ở `ubuntu/meo-nha@pet.local/`. Trên Wayland chỉ tiện ích GNOME biết được vị trí cửa sổ, nên viết bằng JavaScript.

- `meo.js`: bộ não (trạng thái, vật lý, cách nghĩ). Không dính tới GNOME, dùng lại được cho hệ điều hành khác.
- `choi.js`: tính của từng màu (`TINH`), các trò chơi chung (`TRO`), trò phá (`PHA`) và gõ phím. Mỗi trò là một hàm `function*` kể từng bước. Dùng chung với bản Windows.
- `hinh2d.js`: đổi trạng thái của bộ não thành dáng vẽ, gồm góc quay người, bụng rung theo lò xo và khung vẽ vừa khít.
- `meo2d.js`: tự sinh từ `hai-meo/meo2d.js`, đừng sửa ở đây.
- `chinh.js`: lớp `Nha` giữ phần dùng chung (cửa sổ, biểu tượng, chuột, nhịp vẽ, menu), lớp `Con` là từng con mèo.
- `mat-phang.js`: tìm cạnh ngang trong ảnh màn hình để mèo đứng. Chạy ở tiến trình riêng, ảnh chỉ nằm trong bộ nhớ, không ghi ra đĩa, không gửi đi đâu.
- `extension.js`: vỏ mỏng, nạp mã từ `ma/<số bản>/`. GNOME giữ mã theo đường dẫn file nên mỗi lần cài là một thư mục mới. Sửa chính file này thì phải đăng xuất.
- `hinh.js`: file trống, `extension.js` còn nạp tên này.

Vài con số để chỉnh:

- Con đang động vẽ theo màn hình, ngồi yên khoảng 30 lần/giây, ngủ khoảng 12 lần/giây. Nhiều con cùng động thì chia lượt vẽ.
- `RAC` trong `chinh.js`: vẽ mèo bao nhiêu lần thì tự dọn bộ nhớ một lượt. Đừng bỏ: GNOME 46 mà phải tự dọn giữa chừng thì cả màn hình có thể đứng vài giây, nhật ký ghi "during the sweeping phase of GC".
- `CACH` trong `meo.js`: khoảng cách tối thiểu giữa hai con. `joy`: mức thích khi được vuốt, 0,25 thì dụi, 0,6 thì gừ gừ, 1 thì ra tim.
- Lựa chọn của người dùng nằm trong `~/.config/meo-nha.json`.
- Vị trí biểu tượng đọc từ `metadata::nautilus-icon-position` do tiện ích Desktop Icons NG ghi. Mèo chỉ đọc, không sửa hay mở file nào.

## Bản Windows

Mã nằm ở `windows/`. Bộ não và hình vẽ lấy thẳng từ `meo.js`, `choi.js`, `hinh2d.js` của bản Ubuntu và `hai-meo/meo2d.js`, nhúng vào exe và chạy bằng QuickJS. Sửa mèo ở đó thì cả hai bản cùng đổi, bản Windows chỉ cần dựng lại.

- `src/nha.js`: cùng việc với `chinh.js` của Ubuntu (cửa sổ, biểu tượng, chuột, nhịp vẽ, menu).
- `src/su-kien.js`: kịch bản các chuyện vui, mỗi chuyện là một hàm `function*` kể từng bước; thêm chuyện mới thì thêm hàm và một dòng trong `SU`. `src/do-vat.js`: hình vẽ đồ vật, mũ áo.
- `src/may.rs`: phần gọi Windows. Mỗi con mèo là một cửa sổ trong suốt; `xep` đặt nó vào đúng chỗ giữa các cửa sổ.
- `src/viec.rs`, `src/mat.rs`: chụp màn hình tìm mặt phẳng và hỏi Explorer vị trí biểu tượng, chạy ở luồng riêng. Ảnh chỉ nằm trong bộ nhớ.
- `src/ve.rs`: bút vẽ cùng tên hàm với Cairo. `src/da.rs`: mấy hàm nặng của `meo2d.js` viết lại bằng Rust, bảng thay nằm ở `THAY` trong `src/nao.rs`.
- Lựa chọn nằm trong `%APPDATA%\meo-nha.json`, lỗi nếu có thì ghi vào `%APPDATA%\meo-nha-loi.txt`.

Dựng exe trên Ubuntu (cần rustup, nó tự tải đúng phiên bản Rust đã ghim):

```
sudo apt install gcc-mingw-w64-x86-64
cd windows
cargo test --release
cargo build --release --target x86_64-pc-windows-gnu
```

File ra ở `windows/target/x86_64-pc-windows-gnu/release/meo-nha.exe`. Mỗi lần đẩy mã lên, GitHub Actions cũng dựng exe rồi nuôi thử trên máy Windows thật bằng các bài trong `windows/thu` (cửa sổ, menu, ba con, phóng màn hình 125% và 150%, quậy liên tục); tải exe và ảnh chụp ở trang của lần chạy đó.

## Hình vẽ (`hai-meo/`)

Mọi hình đều vẽ bằng mã trong `meo2d.js`.

- `MEO2D.dang(con, dong_tac, giay)` ra một dáng, `blend` trộn hai dáng, `xoayNguoi(dang, goc)` quay người (1 nhìn ngang, 0 chính diện), `paint` vẽ lên canvas, `svg` ra SVG.
- Bộ màu nằm trong `MAU`. Thêm màu mới thì thêm một mục ở đó.
- `python3 hai-meo/xuat.py` xuất lại ảnh và cập nhật tiện ích (cần Node, Chrome, Pillow). Thêm `--nhanh` để bỏ qua `png/`.
- `png/`: mỗi động tác 24 khung, lưới 6 x 4, mỗi ô 320 điểm ảnh, nền trong suốt. `khung.json`: thời lượng, điểm chân đứng, độ cao từng khung (nhân `ti_le` để ra điểm ảnh).

## Nguồn hình và giấy phép

- Mèo béo và mèo gầy vẽ mới bằng mã, dáng bám theo hai hình mẫu trên mạng, một hình có dấu chìm pngtree. Trước khi phát hành hoặc bán phải xem lại giấy phép của hai hình mẫu.
- Bản web cũ dùng hình CC0 1.0: chó, mèo của LuizMelo ([mèo](https://luizmelo.itch.io/pet-cat-pack), [chó](https://luizmelo.itch.io/pet-dogs-pack)) và cây, hoa, nền của GrafxKid ([seasonal tilesets](https://grafxkid.itch.io/seasonal-tilesets)).
