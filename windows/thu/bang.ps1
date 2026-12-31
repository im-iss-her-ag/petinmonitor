# Bảng mèo trên Windows thật: mở exe là thấy bảng; bấm, kéo thả, lăn, gõ chữ, phím Esc, Tiệm may với hộp chọn tệp thật, đổi cỡ cửa sổ, nền tối, đèn vàng, chụp ảnh, đóng rồi mở lại từ khay.
# Bảng tự vẽ hết nên ở đây bấm theo toạ độ trong bảng rộng 920 (chưa nhân độ phóng). Ô nào làm gì thì tests/bang.js đã thử kỹ, bài này thử chuột, phím và cửa sổ.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "", [int]$TiLe = 100)
. "$PSScriptRoot\chung.ps1" @PSBoundParameters
trap { Gay $_ }

function Luu { Get-Content $luu -Raw -Encoding UTF8 | ConvertFrom-Json }
function Bang { [U]::Tim("MeoNhaBang", $true) }
function Toi-O($x, $y) { $r = [U]::Trong((Bang)); [U]::Toi([int]($r.L + $x * $k), [int]($r.T + $y * $k)) }
function Bam($x, $y) { Toi-O $x $y; Ngu .15; [U]::Nut(2); Ngu .05; [U]::Nut(4); Ngu .4 }
function Keo($x, $y, $a, $b, $chup = "") { Toi-O $x $y; Ngu .15; [U]::Nut(2); for ($i = 1; $i -le 14; $i++) { Toi-O ($x + ($a - $x) * $i / 14) ($y + ($b - $y) * $i / 14); Ngu .03 }; Ngu .25; if ($chup) { Chup $chup }; [U]::Nut(4); Ngu .6 }
function Trang($n, $cho = 1) { Bam 90 (109 + 48 * $n); Ngu $cho }   # 0 Tổng quan, 1 Mèo, 2 Nhà cửa, 3 Cài đặt
function Yen { [U]::Toi(5, 5); Ngu .3 }
function Go { foreach ($c in $args) { [U]::Phim([int][char]$c); Ngu .03 } }
function Mon { @([U]::Ds("MeoNhaMon")).Count }

Set-Content $luu "{$yen}"; $p = Start-Process $Exe -PassThru; $null = $p.Handle
Bao "mở exe là thấy bảng mèo" (Cho 8 { (Bang) -ne 0 }); Ngu 2.5; Yen; Chup "1-bang"; $r = [U]::Trong((Bang)); $o = [U]::O((Bang))
Bao "bảng đúng cỡ và nằm gọn trong màn hình" ([math]::Abs($r.Rt - $r.L - 920 * $k) -le 2 -and ($r.B - $r.T -ge 689 * $k -or $o.B - $o.T -gt ($lam.B - $lam.T) * .97) -and $o.T -ge 0 -and $o.B -le $lam.B + 1) "$(Mo $o) trong $(Mo $lam), phần trong $(Mo $r)"
Bao "mèo cũng ra" (Cho 5 { [U]::DemMeo() -eq 1 })
$cao = ($r.B - $r.T) / $k; Bam 460 (96 + [math]::Max(236, [math]::Min(360, $cao - 370))); Bao "bấm Chuột đồ chơi là chuột chạy ra" (Cho 8 { [U]::Do($false).Count -gt 0 }) "$([U]::Do($false).Count) món đồ"; Ngu 1.5; Chup "1-chuot-do-choi"; Lam 'goi'; Ngu 1

# trang Mèo: nuôi thêm, đặt tên, kéo màu lông, kéo cỡ, kéo đồ vào mèo rồi kéo ra
Trang 1; Bam 548 53; Bam 783 53; Bao "nuôi đủ 3 con" (Cho 4 { [U]::DemMeo() -eq 3 -and (Luu).so -eq 3 }) "$([U]::DemMeo()) con"; Bam 548 53
Bam 700 133; Go M U N; [U]::Phim(13); Bao "đặt tên cho con thứ hai" (Cho 2 { (Luu).ten[1] -like 'mun' }) "$((Luu).ten)"
Keo 731 360 350 280; Bao "kéo màu mướp vào mèo" (Cho 2 { (Luu).mau[1] -eq 'muop' }) "$((Luu).mau)"
$c0 = (Luu).co[1]; Bam 440 412; Bao "bấm đầu to của thanh cỡ thì mèo to lên" (Cho 3 { (Luu).co[1] -gt $c0 + .2 }) "$c0 -> $((Luu).co[1])"; Keo 440 412 356 412; Bao "kéo thanh cỡ về giữa" (Cho 3 { [math]::Abs((Luu).co[1] - .85) -lt .08 }) "$((Luu).co)"
Keo 359 605 350 300 "2-keo-do"; Bao "kéo áo dài vào mèo là mặc" (Cho 2 { (Luu).do[1] -eq 'aodai' }) "$((Luu).do)"; Ngu 1; Yen; Chup "2-meo"
Toi-O 550 560; Ngu .2; [U]::Lan(-3); Ngu 1; Yen; Chup "3-tu-do"; Toi-O 550 560; [U]::Lan(5); Ngu 1; Keo 350 280 40 420; Bao "kéo đồ ra ngoài là cởi" (Cho 2 { -not (Luu).do[1] }) "$((Luu).do)"; Lam 'mac aodai 1'; Lam 'mac thayboi 0'

# Tiệm may: may bộ mới, thêm hình bằng hộp chọn tệp của Windows, lưu vào tủ, sửa, đóng dở thì hỏi, bỏ vào thùng rác
$do = "$env:APPDATA\meo-nha\do"; function Bo { @(Get-ChildItem $do -Filter *.meodo -ErrorAction SilentlyContinue) }; function Doc-Bo { Get-Content (Bo)[0].FullName -Raw -Encoding UTF8 | ConvertFrom-Json }
$hinh = "$env:PUBLIC\mu-thu.jpg"; $i = New-Object Drawing.Bitmap 900, 600; $g = [Drawing.Graphics]::FromImage($i); $g.Clear([Drawing.Color]::White); $g.FillEllipse([Drawing.Brushes]::Crimson, 150, 100, 600, 400); $g.Dispose(); $i.Save($hinh, [Drawing.Imaging.ImageFormat]::Jpeg); $i.Dispose()
Lam 'bang may'; Ngu 1; Bam 706 252; Yen; Chup "3-may-ao"; Bam 850 86; Bam 567 207; $hop = Cho 6 { [U]::Tim("#32770", $true) -ne 0 }; Bao "bấm Chọn hình thì hộp chọn tệp hiện ra" $hop
if ($hop) { Ngu 1.5; Chup "3-hop-chon"; [Windows.Forms.SendKeys]::SendWait("$hinh{ENTER}"); Bao "chọn xong thì hộp đóng" (Cho 6 { [U]::Tim("#32770", $true) -eq 0 }) }; Ngu 1.5; Yen; Chup "3-may-hinh"
Bam 341 497; Bao "lưu bộ đồ vào tủ, mèo mặc luôn" ((Cho 4 { (Bo).Count -eq 1 }) -and (Cho 2 { (Luu).do[1] -eq "toi:$((Bo)[0].BaseName)" })) "$((Bo).Count) bộ, mặc $((Luu).do)"; $b = Doc-Bo; Bao "đúng màu áo, đúng một hình" ($b.ao.m -eq '#ff8fa3' -and @($b.anh).Count -eq 1 -and @($b.anh)[0].d.StartsWith('iVBOR')) "áo $($b.ao.m), $(@($b.anh).Count) hình"; Ngu 1; Yen; Chup "3-tu-cua-toi"
$cu = (Bo)[0].Name; Bam 725 523; Ngu .6; Bam 515 86; Bam 670 252; [U]::Gui((Bang), 0x10, 0); Ngu 1; Bao "đang sửa dở mà đóng bảng thì hỏi đã" ((Bang) -ne 0); Yen; Chup "3-hoi"; $r = [U]::Trong((Bang)); Bam 597 ([math]::Round((($r.B - $r.T) / $k - 162) * .42) + 125); Bao "bấm Lưu thì lưu rồi đóng" ((Cho 3 { (Bang) -eq 0 }) -and (Bo).Count -eq 1 -and (Bo)[0].Name -ne $cu -and (Doc-Bo).ao.m -eq '#e23b3b') "$((Bo).Name)"
Lam 'bang meo'; [void](Cho 3 { (Bang) -ne 0 }); Ngu 1; Bam 725 523; Ngu .6; Bam 406 539; Bao "bỏ bộ đồ thì mèo cởi ra" ((Cho 4 { (Bo).Count -eq 0 }) -and (Cho 2 { -not (Luu).do[1] })) "$((Bo).Count) bộ, mặc $((Luu).do)"; Lam 'mac aodai 1'; Ngu .5

# trang Nhà cửa: kéo từ kệ lên màn hình nhỏ thì đồ hiện ra đúng chỗ trên màn hình thật
Trang 2; Keo 432 416 750 200; Bao "kéo cây đào lên là bày" (Cho 3 { (Mon) -ge 1 -and (Luu).cay -eq 'dao' }) "$(Mon) món"; Keo 256 416 341 220; Bao "bát ăn đứng đúng chỗ đã thả" (Cho 3 { [math]::Abs((Luu).doX.bat - .2) -lt .02 -and (Mon) -ge 2 }) "$((Luu).doX | ConvertTo-Json -Compress)"
foreach ($x in 333, 684, 762, 840) { Bam $x 416 }; Bao "bày đủ đồ" (Cho 3 { (Mon) -ge 6 }) "$(Mon) món"; Ngu 1.5; Yen; Chup "4-nha-cua"
Bam 509 416; Bao "đổi sang cây mai" (Cho 2 { (Luu).cay -eq 'mai' }); Bam 762 416; Bao "bấm món đang bày là cất" (Cho 3 { 'neu' -notin (Luu).bay }) "$((Luu).bay)"; Bam 852 581; Bao "quây quần ở góc" (Cho 2 { (Luu).goc -eq $true }); Lam 'goc'

# trang Cài đặt: kéo nhóm trò lên xuống, lăn xuống dưới
Trang 3; Yen; Chup "5-cai-dat"; Keo 500 271 500 80 "5-keo-nhom"; Bao "kéo Góc Tết lên đầu" (Cho 2 { (Luu).uu[0] -eq 'tet' }) "$((Luu).uu)"; Keo 500 97 500 345; Bao "kéo Góc Tết xuống dưới vạch thì thôi" (Cho 2 { (Luu).uu.IndexOf('tet') -ge (Luu).vach }) "$((Luu).uu) vạch $((Luu).vach)"
Bam 852 472; Bao "tắt phá" (Cho 2 { (Luu).pha -eq $false }); Toi-O 550 400; Ngu .2; [U]::Lan(-40); Ngu 1; Yen; Chup "5-cuoi-trang"

# nền tối của Windows: bảng đổi theo ngay
$ca = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize'; $diem = { $i = New-Object Drawing.Bitmap 1, 1; $g = [Drawing.Graphics]::FromImage($i); $r = [U]::Trong((Bang)); $g.CopyFromScreen([int]($r.L + 90 * $k), [int]($r.T + 420 * $k), 0, 0, $i.Size); $s = $i.GetPixel(0, 0).GetBrightness(); $g.Dispose(); $i.Dispose(); $s }
$s0 = & $diem; Set-ItemProperty $ca AppsUseLightTheme 0 -Type DWord; [U]::Gui((Bang), 0x1A, 0); Bao "Windows sang nền tối thì bảng cũng tối" (Cho 3 { (& $diem) -lt .3 }) "độ sáng $s0 -> $(& $diem), AppsUseLightTheme $((Get-ItemProperty $ca).AppsUseLightTheme)"; Trang 0; Yen; Chup "6-nen-toi"; Trang 1; Yen; Chup "6-meo-nen-toi"; Set-ItemProperty $ca AppsUseLightTheme 1 -Type DWord; [U]::Gui((Bang), 0x1A, 0); Bao "về nền sáng" (Cho 3 { (& $diem) -gt .6 }) "độ sáng $(& $diem)"

# phiên tập trung, nhắc việc, đèn vàng, ảnh cả nhà, tự chạy: gọi bằng lệnh
Lam 'tt 25'; Bao "vào phiên tập trung" (Cho 2 { (Luu).dh.ttDen -gt 0 }); Lam 'tt 0'; Bao "thôi tập trung" (Cho 2 { (Luu).dh.ttDen -eq 0 })
$m0 = [U]::Mau(); Lam 'den'; if (Cho 3 { (Luu).dh.den -gt 0 }) { Bao "đèn vàng: màn hình bớt xanh" (Cho 4 { $m = [U]::Mau(); $m.Count -eq 3 -and $m[0] -gt .98 -and $m[2] -lt .75 }) "đỏ, lục, lam: $m0 -> $([U]::Mau())"; Chup "6-den-vang"; Lam 'den'; Bao "tắt đèn thì về màu thường" (Cho 4 { [U]::Mau()[2] -gt .99 }) "$([U]::Mau())" } else { Write-Host "::warning::máy này không cho đổi màu màn hình, bỏ qua bài thử đèn vàng" }
Lam 'chup'; $kho = Join-Path ([Environment]::GetFolderPath('MyPictures')) 'Mèo nhà'; Bao "chụp ảnh cả nhà" (Cho 5 { @(Get-ChildItem $kho -Filter *.png -ErrorAction SilentlyContinue).Count -ge 1 }) $kho
$f = @(Get-ChildItem $kho -Filter *.png -ErrorAction SilentlyContinue)[0]; if ($f) { Copy-Item $f.FullName "$Anh\anh-khoe.png"; $i = [Drawing.Image]::FromFile("$Anh\anh-khoe.png"); Bao "ảnh có cả ba con" ($i.Width -gt 700 -and $i.Height -gt 300) "$($i.Width)x$($i.Height)"; $i.Dispose() }
Bao "ảnh nằm trong bộ nhớ tạm" ([Windows.Forms.Clipboard]::ContainsImage())

# cửa sổ: kéo đi, thu nhỏ hết cỡ, để yên thì nhẹ máy, lật trang nhiều lần không rò
$o = [U]::O((Bang)); [U]::Toi([int](($o.L + $o.Rt) / 2), [int]($o.T + 14 * $k)); Ngu .2; [U]::Nut(2); for ($i = 1; $i -le 12; $i++) { [U]::Toi([int](($o.L + $o.Rt) / 2 - $i * 8), [int]($o.T + 14 * $k + $i * 2)); Ngu .04 }; [U]::Nut(4); Ngu .4; $o2 = [U]::O((Bang)); Bao "kéo bảng đi được" ($o2.L -lt $o.L - 60) "$(Mo $o) -> $(Mo $o2)"
[U]::Dat((Bang), 10, 10, 300, 200); Ngu .8; $r = [U]::Trong((Bang)); Bao "thu nhỏ thì dừng ở cỡ nhỏ nhất" ([math]::Abs($r.Rt - $r.L - 800 * $k) -le 2 -and [math]::Abs($r.B - $r.T - 480 * $k) -le 2) (Mo $r); foreach ($t in 1, 2) { Trang $t; Yen; Chup "7-nho-$t" }; [U]::Dat((Bang), $o.L, $o.T, $o.Rt - $o.L, $o.B - $o.T); Ngu .5
function Nang($giay) { $p.Refresh(); $c = $p.TotalProcessorTime.TotalSeconds; Ngu $giay; $p.Refresh(); ($p.TotalProcessorTime.TotalSeconds - $c) / $giay * 100 }
# mèo và đồ ngoài màn hình cũng tốn máy, nên so với lúc đóng bảng
Lam 'ngu'; [U]::Gui((Bang), 0x10, 0); Ngu 9; $n = Nang 5; Lam 'bang chinh'; [void](Cho 3 { (Bang) -ne 0 }); Ngu 2; $n3 = Nang 5; Trang 0 2; $n0 = Nang 5; Bao "để yên bảng thì nhẹ máy" ($n -lt 70 -and $n3 - $n -lt 15 -and $n0 - $n -lt 35) ("đóng bảng {0:n0}%, Cài đặt {1:n0}%, Tổng quan {2:n0}% của một nhân" -f $n, $n3, $n0)
$h = $p.Handle.ToInt64(); 0..3 | ForEach-Object { Trang $_ .2 }; $g0 = [U]::Gdi($h); $u0 = [U]::User($h); 1..6 | ForEach-Object { 0..3 | ForEach-Object { Trang $_ 0 } }; Ngu 1.5; $g1 = [U]::Gdi($h); $u1 = [U]::User($h); Bao "lật trang 24 lần không rò" ($g1 -lt $g0 + 25 -and $u1 -lt $u0 + 15) "GDI $g0 -> $g1, cửa sổ $u0 -> $u1"

[U]::Phim(27); Bao "Esc đóng bảng, mèo vẫn ở lại" ((Cho 2 { (Bang) -eq 0 }) -and [U]::DemMeo() -eq 3); Ngu 2; Chup "8-dong-bang"
$chinh = [U]::Tim("MeoNhaChinh", $false); [U]::Gui($chinh, 0x8002, 0x202); Bao "bấm hình mèo ở khay thì bảng mở lại" (Cho 3 { (Bang) -ne 0 }); [U]::Gui((Bang), 0x10, 0); [void](Cho 2 { (Bang) -eq 0 })
$p2 = Start-Process $Exe -PassThru; $null = $p2.Handle; [void]$p2.WaitForExit(5000); Bao "mở exe lần nữa thì bảng hiện, không ra thêm mèo" ((Cho 3 { (Bang) -ne 0 }) -and $p2.HasExited -and [U]::DemMeo() -eq 3)
Lam 'tat 1'; Bao "tắt mèo: mèo và đồ đều cất" (Cho 3 { [U]::DemMeo() -eq 0 -and (Mon) -eq 0 }); Yen; Chup "9-tat"; Lam 'tat 0'; Bao "bật lại thì về đủ" (Cho 6 { [U]::DemMeo() -eq 3 -and (Mon) -ge 5 }) "$([U]::DemMeo()) con, $(Mon) món"
Ngu 2; Yen; Chup "9-bat-lai"; [U]::Gui((Bang), 0x10, 0); Ngu .5
Xong $p
