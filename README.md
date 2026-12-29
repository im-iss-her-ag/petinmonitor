# Pet in Monitor

Mèo béo sống trên màn hình máy tính. Nó đi lại trên cửa sổ, nhảy lên biểu tượng, chui vào thư mục ngủ, để bạn nhấc, ném và vuốt ve. Hiện chạy trên Ubuntu 24.04 (GNOME Shell 46, Wayland).

- Nuôi 1, 2 hoặc 3 con cùng lúc, mỗi con chọn một màu: đen, trắng, tam thể, mướp, xám tro.
- Các con tự tránh nhau, không ngồi đè lên nhau.
- Nhấc cao mới cong lưng, vuốt khoảng 3 giây mới ra tim, ném mạnh thì ngã xõng xoài.

## Cài trên Ubuntu

```
./ubuntu/cai-dat.sh
```

Lệnh này dùng cho cả cài mới và cập nhật, không cần sudo. Chạy xong nó báo bản mới đã chạy hay phải đăng xuất một lần. Bấm biểu tượng mèo trên thanh trên cùng để chọn số con, màu và cỡ. Gỡ bằng `./ubuntu/go-bo.sh`.

## Trong này có gì

| Thư mục | Nội dung |
|---|---|
| `ubuntu/` | Tiện ích GNOME Shell |
| `hai-meo/` | Hình vẽ mèo 2D: mã nguồn, ảnh PNG, SVG, trang xem thử `xem.html` |
| `nguon/` | Nguồn của các bản cũ, bản vẽ 3D đã cất, hình gốc tải về |
| `index.html`, `meo-3d.html`, `ban-1-sticker.html` | Các bản thử trên web trước đây, mở thẳng bằng trình duyệt |

## Tiện ích Ubuntu

Mã nằm ở `ubuntu/meo-nha@pet.local/`. Trên Wayland chỉ tiện ích GNOME biết được vị trí cửa sổ, nên viết bằng JavaScript.

- `meo.js`: bộ não (trạng thái, vật lý, cách nghĩ). Không dính tới GNOME, dùng lại được cho hệ điều hành khác.
- `hinh2d.js`: đổi trạng thái của bộ não thành dáng vẽ, gồm góc quay người, bụng rung theo lò xo và khung vẽ vừa khít.
- `meo2d.js`: tự sinh từ `hai-meo/meo2d.js`, đừng sửa ở đây.
- `chinh.js`: lớp `Nha` giữ phần dùng chung (cửa sổ, biểu tượng, chuột, nhịp vẽ, menu), lớp `Con` là từng con mèo.
- `mat-phang.js`: tìm cạnh ngang trong ảnh màn hình để mèo đứng. Chạy ở tiến trình riêng, ảnh chỉ nằm trong bộ nhớ, không ghi ra đĩa, không gửi đi đâu.
- `extension.js`: vỏ mỏng, nạp mã từ `ma/<số bản>/`. GNOME giữ mã theo đường dẫn file nên mỗi lần cài là một thư mục mới. Sửa chính file này thì phải đăng xuất.
- `hinh.js`: file trống, `extension.js` còn nạp tên này.

Vài con số để chỉnh:

- Con đang động vẽ theo màn hình, ngồi yên khoảng 30 lần/giây, ngủ khoảng 12 lần/giây. Nhiều con cùng động thì chia lượt vẽ.
- `CACH` trong `meo.js`: khoảng cách tối thiểu giữa hai con. `joy`: mức thích khi được vuốt, 0,25 thì dụi, 0,6 thì gừ gừ, 1 thì ra tim.
- Lựa chọn của người dùng nằm trong `~/.config/meo-nha.json`.
- Vị trí biểu tượng đọc từ `metadata::nautilus-icon-position` do tiện ích Desktop Icons NG ghi. Mèo chỉ đọc, không sửa hay mở file nào.

## Hình vẽ (`hai-meo/`)

Mọi hình đều vẽ bằng mã trong `meo2d.js`.

- `MEO2D.dang(con, dong_tac, giay)` ra một dáng, `blend` trộn hai dáng, `xoayNguoi(dang, goc)` quay người (1 nhìn ngang, 0 chính diện), `paint` vẽ lên canvas, `svg` ra SVG.
- Bộ màu nằm trong `MAU`. Thêm màu mới thì thêm một mục ở đó.
- `python3 hai-meo/xuat.py` xuất lại ảnh và cập nhật tiện ích (cần Node, Chrome, Pillow). Thêm `--nhanh` để bỏ qua `png/`.
- `png/`: mỗi động tác 24 khung, lưới 6 x 4, mỗi ô 320 điểm ảnh, nền trong suốt. `khung.json`: thời lượng, điểm chân đứng, độ cao từng khung (nhân `ti_le` để ra điểm ảnh).

## Nguồn hình và giấy phép

- Mèo béo và mèo gầy vẽ mới bằng mã, dáng bám theo hai hình mẫu trên mạng, một hình có dấu chìm pngtree. Trước khi phát hành hoặc bán phải xem lại giấy phép của hai hình mẫu.
- Bản web cũ dùng hình CC0 1.0: chó, mèo của LuizMelo ([mèo](https://luizmelo.itch.io/pet-cat-pack), [chó](https://luizmelo.itch.io/pet-dogs-pack)) và cây, hoa, nền của GrafxKid ([seasonal tilesets](https://grafxkid.itch.io/seasonal-tilesets)).
