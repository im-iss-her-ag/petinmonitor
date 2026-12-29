# Những chuyện cửa sổ hay gặp lúc mèo đang ở trên hoặc ở trong: đóng, đổi cỡ, phóng to, cửa sổ luôn ở trên, nội dung bên trong, màn hình ảo.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "", [int]$TiLe = 100)
. "$PSScriptRoot\chung.ps1" @PSBoundParameters
trap { Gay $_ }

$p = Nuoi; [void](Cho 10 { Dung-Tren $san }); $yen = { $o = [U]::O((Meo)); [U]::Hien((Meo)) -and $o.L -ge -90 -and $o.Rt -le $man.Rt + 90 -and $o.B -le $man.B + 5 -and $o.B -gt 40 }
function Len-Noc($c) { $r = [U]::O($c); for ($n = 0; $n -lt 3; $n++) { [void](Tha-Meo ([int](($r.L + $r.Rt) / 2)) ([int]($r.T - 60))); if (Cho 3 { Dung-Tren ($r.T + 4) }) { return $true } }; return $false }

# đóng cửa sổ mèo đang đứng
$a = Mo-Cua "A" 300 320 460 300; Bao "lên nóc A" (Len-Noc $a); Dong-Cua $a; Bao "đóng cửa sổ thì mèo rơi xuống sàn" (Cho 8 { Dung-Tren $san }) "đáy $(Chan)"
# đóng cửa sổ mèo đang ở trong
$b = Mo-Cua "B" 300 260 460 360; $r = [U]::O($b); [void](Tha-Meo 530 450); Ngu 1.2; $dau = [U]::Duoi((Meo)); Bao "vào trong B" ($dau -eq $b) ([U]::Lop($dau)); Chup "1-trong"
# dời thật nhanh khi mèo ở trong
[U]::Doi($b, 120, 200); $r = [U]::O($b); Bao "cửa sổ dời, mèo ở trong đi theo" (Cho 3 { $o = [U]::O((Meo)); $o.L -ge $r.L - 40 -and $o.Rt -le $r.Rt + 40 -and $o.B -le $r.B + 20 }) "mèo $(Mo ([U]::O((Meo)))), cửa sổ $(Mo $r)"
[U]::Dat($b, 120, 200, 260, 220); Ngu 1.5; $r = [U]::O($b); Bao "cửa sổ nhỏ lại, mèo không lơ lửng" (Cho 6 { $o = [U]::O((Meo)); (Dung-Tren $san) -or $o.L -ge $r.L - 50 -and $o.Rt -le $r.Rt + 50 -and $o.B -le $r.B + 20 }) "mèo $(Mo ([U]::O((Meo)))), cửa sổ $(Mo $r)"; Chup "2-nho-lai"
Dong-Cua $b; Bao "đóng cửa sổ thì mèo ở trong nhảy ra" (Cho 8 { Dung-Tren $san }) "đáy $(Chan)"

# phóng to cửa sổ mèo đang đứng trên nóc: hết chỗ đứng, mèo phải còn trong màn hình
$c = Mo-Cua "C" 300 320 460 300; Bao "lên nóc C" (Len-Noc $c); [U]::Show($c, 3); Ngu 3; Bao "phóng to cửa sổ, mèo vẫn thấy được" (Cho 5 $yen) (Mo ([U]::O((Meo)))); Chup "3-phong-to"
Bao "cửa sổ phóng to không phải phim, mèo không trốn" ([U]::Hien((Meo))); Dong-Cua $c; [void](Cho 8 { Dung-Tren $san })

# cửa sổ luôn ở trên
$d = Mo-Cua "D" 300 320 460 300 '$f.TopMost = $true'; Bao "lên nóc cửa sổ luôn ở trên" (Len-Noc $d); Bao "mèo ngay trên cửa sổ đó" (Cho 1 { [U]::Duoi((Meo)) -eq $d }) ([U]::Lop([U]::Duoi((Meo)))); Chup "4-luon-tren"; Dong-Cua $d; [void](Cho 8 { Dung-Tren $san })

# mắt mèo: trong cửa sổ có một tấm bảng đậm, mép trên của nó đứng được
$e = Mo-Cua "E" 200 100 620 560 '$b = New-Object Windows.Forms.Panel; $b.BackColor = "DarkSlateBlue"; $b.SetBounds(90, 300, 420, 160); $f.Controls.Add($b)'; $r = [U]::O($e); $mep = $r.B - ($r.B - $r.T) + 0
Add-Type -AssemblyName System.Drawing; $i = New-Object Drawing.Bitmap 1, ($r.B - $r.T); $g = [Drawing.Graphics]::FromImage($i); $g.CopyFromScreen($r.L + 300, $r.T, 0, 0, $i.Size); for ($y = 60; $y -lt $i.Height; $y++) { if ($i.GetPixel(0, $y).R -lt 120) { $mep = $r.T + $y; break } }; $g.Dispose(); $i.Dispose()
$ok = $false; for ($n = 0; $n -lt 4 -and -not $ok; $n++) { [void](Tha-Meo ($r.L + 300) ($mep - 90)); $ok = Cho 3 { Dung-Tren ($mep + 3) } }; Bao "thấy mép tấm bảng trong cửa sổ và đứng lên" $ok "đáy $(Chan), mép $mep, thử $n lần"; Chup "5-mat-meo"

# màn hình ảo: mèo ở cửa sổ bên này thì không theo sang bên kia
$r = [U]::O($e); [void](Tha-Meo ($r.L + 300) ($r.T + 220)); Ngu 1.5; [U]::Phim(0x5B, 0x11, 0x44); Ngu 2.5; Chup "6-man-hinh-ao"; $sang = [U]::Hien((Meo)); [U]::Phim(0x5B, 0x11, 0x25); Ngu 2; [U]::Phim(0x5B, 0x11, 0x25); Bao "sang màn hình ảo khác thì mèo không đi theo, về thì gặp lại" (-not $sang -and (Cho 4 { [U]::Hien((Meo)) })) "bên kia thấy: $sang, bên này thấy: $([U]::Hien((Meo)))"; Chup "7-ve"
Dong-Cua $e; Xong $p
