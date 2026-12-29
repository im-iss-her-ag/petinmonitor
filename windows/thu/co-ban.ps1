# Một con mèo với thanh tác vụ, cửa sổ, biểu tượng, chuột và phim toàn màn hình. Chạy được ở nhiều mức phóng màn hình.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "", [int]$TiLe = 100)
. "$PSScriptRoot\chung.ps1" @PSBoundParameters
trap { Gay $_ }

$p = Nuoi; Chup "1-day"
Bao "mèo dậy, rơi xuống đứng trên thanh tác vụ" (Cho 10 { Dung-Tren $san }) "đáy $(Chan), sàn $san"
Bao "đứng dưới sàn thì ở trên mọi cửa sổ" (Cho 2 { [U]::TrenHet((Meo)) }) ([U]::Lop([U]::Duoi((Meo)))); Chup "2-san"
$nha = Mo-Cua "Nhà của mèo" (330 * $k) (300 * $k) (520 * $k) (330 * $k)
Bao "có biểu tượng ở khay đồng hồ" ([U]::CoKhay([U]::Tim("MeoNhaChinh", $false)))

# đậu trên nóc cửa sổ
$r = [U]::O($nha); $truoc = [U]::DangDung(); $duoc = Tha-Meo ([int](560 * $k)) ([int]($r.T - 70 * $k)); Bao "nhấc được mèo" $duoc
Bao "đậu trên nóc cửa sổ" (Cho 3 { Dung-Tren ($r.T + 4 * $k) }) "đáy $(Chan), nóc $($r.T)"; Ngu .3; Chup "3-tren-noc"
Bao "nằm ngay trên cửa sổ đó, không đè lên mọi thứ" (Cho 1 { [U]::Duoi((Meo)) -eq $nha -and -not [U]::TrenHet((Meo)) }) "bên dưới là $([U]::Lop([U]::Duoi((Meo))))"
Bao "bấm mèo không cướp bàn phím" ([U]::DangDung() -eq $truoc)
for ($i = 1; $i -le 10; $i++) { [U]::Doi($nha, [int]($r.L + $i * 6 * $k), [int]($r.T + $i * 4 * $k)); Ngu .03 }; $r = [U]::O($nha)
Bao "cửa sổ dời thì mèo đi theo" (Cho 1 { Dung-Tren ($r.T + 4 * $k) }) "đáy $(Chan), nóc $($r.T)"
$che = Mo-Cua "Che" (300 * $k) (150 * $k) (650 * $k) (400 * $k); Ngu .4; Chup "4-bi-che"; $o = [U]::O((Meo)); Bao "cửa sổ khác đè lên thì mèo cũng bị đè" ([U]::Duoi($che) -ne 0 -and -not [U]::TrenHet((Meo)) -or -not (Dung-Tren ($r.T + 4 * $k))) (Mo $o); Dong-Cua $che

# ở trong cửa sổ
$r = [U]::O($nha); [void](Tha-Meo ([int](($r.L + $r.Rt) / 2)) ([int](($r.T + $r.B) / 2))); $trong = { $o = [U]::O((Meo)); $o.B -le $r.B + 20 * $k -and $o.B -gt $r.T + 60 * $k -and $o.L -ge $r.L - 40 * $k -and $o.Rt -le $r.Rt + 40 * $k }
Ngu 1.5; Bao "ở trong cửa sổ" (& $trong) "mèo $(Mo ([U]::O((Meo)))), cửa sổ $(Mo $r)"; Chup "5-trong-cua-so"
[U]::Show($nha, 6); Bao "thu nhỏ cửa sổ thì mèo nhảy ra" (Cho 8 { [U]::Hien((Meo)) -and (Dung-Tren $san) }) "đáy $(Chan)"; Chup "6-thu-nho"

# chui vào thư mục trên màn hình nền: biểu tượng xếp từ góc trên trái, ô cao khoảng 100
$ok = $false; foreach ($y in 340, 440, 240) { [void](Tha-Meo ([int](38 * $k)) ([int]($y * $k))); Ngu 1.5; $c = Chan; Ngu .8; if ($c -lt $san - 60 * $k -and [math]::Abs((Chan) - $c) -lt 12 * $k) { $ok = $true; break } }; Chup "7-thu-muc"
Bao "chui vào biểu tượng trên màn hình nền" $ok "đáy $(Chan)"
[U]::Show($nha, 9); Ngu .6; Bao "ở biểu tượng thì nằm dưới mọi cửa sổ" (Cho 1 { [U]::Lop([U]::Duoi((Meo))) -in 'Progman', 'WorkerW' }) "bên dưới là $([U]::Lop([U]::Duoi((Meo))))"

# menu bằng nút phải trên mình mèo
[void](Tha-Meo ([int](700 * $k)) ([int]($lam.B - 60 * $k))); [void](Cho 5 { Dung-Tren $san }); Ngu .5; $ok = $false
for ($i = 0; $i -lt 3 -and -not $ok; $i++) { $o = [U]::O((Meo)); [U]::Toi([int](($o.L + $o.Rt) / 2), [int]($o.T + ($o.B - $o.T) * .6)); Ngu .2; [U]::Nut(8); [U]::Nut(16); $ok = Cho 1.5 { [U]::Menu() -ne 0 } }; Ngu .3; Chup "8-menu"; Bao "bấm chuột phải ra menu" $ok; [U]::Phim(27); Bao "Esc đóng menu" (Cho 2 { [U]::Menu() -eq 0 })

# toàn màn hình thì trốn
$phim = Mo-Cua "Phim" 0 0 $man.Rt $man.B '$f.FormBorderStyle = "None"; $f.BackColor = "Black"'
Bao "có phim toàn màn hình thì trốn" (Cho 3 { -not [U]::Hien((Meo)) }); Dong-Cua $phim; Bao "hết phim thì hiện lại" (Cho 4 { [U]::Hien((Meo)) })
$p2 = Start-Process $Exe -PassThru; $null = $p2.Handle; [void]$p2.WaitForExit(5000); Bao "mở lần hai không ra thêm mèo" ($p2.HasExited -and -not $p.HasExited -and [U]::DemMeo() -eq 1)
Xong $p
