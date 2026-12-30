# Mèo chơi với nhau, mèo phá, gõ phím cùng chủ, tha quà về, trên Windows thật: chuột thật bị cắp thật, phím gõ thật. Biến PHAN chọn nửa nào để chạy song song.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "", [int]$TiLe = 100)
. "$PSScriptRoot\chung.ps1" @PSBoundParameters
trap { Gay $_ }

function Chuot { [Windows.Forms.Cursor]::Position }
function Xa($a, $b) { [math]::Sqrt([math]::Pow($a.X - $b.X, 2) + [math]::Pow($a.Y - $b.Y, 2)) }
function Giua($i) { $o = [U]::O((Meo $i)); @((($o.L + $o.Rt) / 2), (($o.T + $o.B) / 2)) }
function Song($ten) { $l = [U]::DapLai($chinh); if ($l -lt 0) { throw "$ten làm mèo treo" }; if ($p.HasExited) { throw ("$ten làm mèo sập, mã 0x{0:x}" -f $p.ExitCode) }; $l }
# cái bàn phím nhỏ có đang bày ra không: đếm điểm màu xám của nó quanh con mèo
function Co-Phim($i = 0) { $o = [U]::O((Meo $i)); $w = $o.Rt - $o.L; $h = $o.B - $o.T; if ($w -lt 8 -or $h -lt 8) { return $false }; $a = New-Object Drawing.Bitmap $w, $h; $g = [Drawing.Graphics]::FromImage($a); $g.CopyFromScreen($o.L, $o.T, 0, 0, $a.Size); $n = 0
  for ($y = [int]($h * .5); $y -lt $h; $y++) { for ($x = 0; $x -lt $w; $x += 2) { $c = $a.GetPixel($x, $y); if ([math]::Abs($c.R - 170) + [math]::Abs($c.G - 180) + [math]::Abs($c.B - 193) -le 6) { $n++ } } }; $g.Dispose(); $a.Dispose(); $script:phim = $n; $n -ge 12 }

if ($env:PHAN -ne "2") {
  Set-Content $luu '{"so":3,"size":0.78,"mau":["den","tamthe","muop"],"chuyen":"tat","pha":false,"nhac":false,"mu":"khong"}'; $p = Nuoi; $chinh = [U]::Tim("MeoNhaChinh", $false)
  [void](Cho 12 { (Dung-Tren $san 0) -and (Dung-Tren $san 1) -and (Dung-Tren $san 2) }); $nha = Mo-Cua "Đang làm việc" (120 * $k) (150 * $k) (460 * $k) (260 * $k)
  # chơi với nhau: các con phải tụ lại gần nhau, không giành bàn phím, không treo
  foreach ($s in @("Liếm lông", 2), @("Giành chỗ", 2), @("Vật nhau", 2), @("Rượt nhau", 2), @("Ngủ chồng", 3)) { [U]::Truoc($nha); Ngu .3; if (-not (Bam-Menu "Chơi với nhau" $s[0])) { Bao $s[0] $false "không bấm được trong menu"; continue }
    $dung = [U]::DangDung(); $gan = 9999; $cham = 0; $t0 = Get-Date; $do = 0; while (((Get-Date) - $t0).TotalSeconds -lt $(if ($s[1] -eq 3) { 50 } else { 22 })) { $g = @(0..2 | ForEach-Object { , (Giua $_) }); $x = @($g | ForEach-Object { $_[0] } | Sort-Object); $r = if ($s[1] -eq 3) { $x[2] - $x[0] } else { [math]::Min($x[1] - $x[0], $x[2] - $x[1]) }; if ($r -lt $gan) { $gan = $r; if ($r -lt 95 * $k -and -not $do) { Ngu .8; Chup "choi-$($s[0] -replace ' ', '-')"; $do = 1; if ($s[1] -eq 3) { break } } }; $cham = [math]::Max($cham, (Song $s[0])); Ngu .1 }
    Bao $s[0] ($gan -lt 95 * $k -and [U]::DangDung() -eq $dung -and $cham -lt 500) ("lại gần nhau còn {0:n0} điểm, trả lời chậm nhất {1} ms" -f ($gan / $k), $cham) }
  [void](Bam-Menu "Gọi"); Ngu 5

  # cắp chuột: bấm nút trái hay phải là nhả ngay, không bấm thì tối đa khoảng năm giây
  foreach ($nut in @("trái", 2, 4), @("phải", 8, 16), @("không", 0, 0)) { $duoc = $false
    for ($lan = 0; $lan -lt 4 -and -not $duoc; $lan++) { if (-not (Bam-Menu "Bảo mèo phá" "Cắp")) { continue }; [U]::Toi([int]($man.Rt * .5), [int]($san - 110 * $k)); Ngu .2; $c0 = Chuot; $duoc = Cho 9 { (Xa (Chuot) $c0) -gt 60 * $k }; if (-not $duoc) { Ngu 3 } }
    if (-not $duoc) { Bao "cắp chuột ($($nut[0]))" $false "không cắp được"; continue }; $t0 = Get-Date; Chup "cap-$($nut[1])"
    if ($nut[1]) { [U]::Nut($nut[1]); Ngu .12; [U]::Nut($nut[2]); Ngu .15; $a = Chuot; Ngu 1.2; $b = Chuot; [U]::Phim(27); Bao "bấm nút $($nut[0]) thì nhả chuột" ((Xa $a $b) -lt 3) ("còn trôi {0:n0} điểm" -f (Xa $a $b)) }
    else { $dai = 0; $a = Chuot; while (((Get-Date) - $t0).TotalSeconds -lt 12) { Ngu .25; $b = Chuot; if ((Xa $a $b) -gt 2) { $dai = ((Get-Date) - $t0).TotalSeconds }; $a = $b }; Bao "tự nhả chuột" ($dai -lt 6.5) ("sau {0:n1} giây" -f $dai) }
    [void](Song "Cắp chuột"); Ngu 2 }

  # nằm chắn giữa cửa sổ, bấm vào mèo thì nó đi
  [U]::Truoc($nha); [void](Bam-Menu "Bảo mèo phá" "Nằm chắn"); $o = [U]::O($nha); $con = -1
  $co = Cho 10 { foreach ($i in 0..2) { $g = Giua $i; if ($g[0] -gt $o.L -and $g[0] -lt $o.Rt -and $g[1] -gt $o.T + 30 * $k -and $g[1] -lt $o.B) { $script:con = $i; return $true } }; $false }; Ngu 1.5; Chup "chan"; $dung = [U]::DangDung()
  $g = Giua $con; [U]::Toi([int]$g[0], [int]$g[1]); Ngu .1; [U]::Nut(2); Ngu .05; [U]::Nut(4); [U]::Toi([int]($man.Rt - 60 * $k), 20)
  Bao "nằm chắn cửa sổ, bấm vào thì đi" ($co -and (Cho 7 { $g = Giua $con; $g[1] -gt $o.B -or $g[1] -lt $o.T })) "con $con"; Bao "bấm vào mèo không giành bàn phím" ([U]::DangDung() -eq $dung)

  # gạt cốc: có cốc, có vỡ, rồi dọn
  Ngu 3; [void](Bam-Menu "Bảo mèo phá" "Gạt cốc"); $co = Cho 25 { [U]::Do($false).Count -gt 0 }; if ($co) { Ngu 3; Chup "gat" }; Bao "gạt cốc rồi dọn sạch" ($co -and (Cho 40 { [U]::Do($false).Count -eq 0 })); [void](Song "Gạt cốc")
} else {
  Set-Content $luu '{"so":1,"size":0.78,"mau":["den","tamthe","muop"],"chuyen":"it","pha":false,"nhac":false,"mu":"khong"}'; $p = Nuoi; $chinh = [U]::Tim("MeoNhaChinh", $false); [U]::Toi([int]($man.Rt * .7), [int]($man.B * .4))
  [void](Cho 14 { Dung-Tren $san }); $nha = Mo-Cua "Đang gõ" (60 * $k) (80 * $k) (420 * $k) (240 * $k) '$t = New-Object Windows.Forms.TextBox; $t.Multiline = $true; $t.ScrollBars = "Vertical"; $t.Dock = "Fill"; $f.Controls.Add($t)'; [U]::Toi([int](200 * $k), [int](200 * $k)); [U]::Nut(2); [U]::Nut(4); [U]::Toi([int]($man.Rt * .7), [int]($man.B * .4)); Ngu 3
  $go = { param($giay, $viec) $co = $false; $r = New-Object Random 7; $t0 = Get-Date; $xem = Get-Date; while (((Get-Date) - $t0).TotalSeconds -lt $giay) { & $viec $r; Start-Sleep -Milliseconds $r.Next(70, 230); if (((Get-Date) - $xem).TotalSeconds -gt 1.5) { $xem = Get-Date; if (Co-Phim) { $co = $true; if ($viec -eq $phimThat) { break } } } }; $co }
  $lanThat = { param($r) [U]::Lan($(if ($r.Next(2)) { 120 } else { -120 })) }; $phimThat = { param($r) [U]::Phim(65 + $r.Next(26)) }
  Bao "lăn chuột ngắt quãng thì mèo không gõ phím" (-not (& $go 14 $lanThat)) "$phim điểm"; Ngu 3; $dung = [U]::DangDung(); $co = & $go 25 $phimThat; Chup "go-phim"; Bao "gõ phím thì mèo gõ cùng" $co "$phim điểm"; Bao "gõ cùng không giành bàn phím" ([U]::DangDung() -eq $dung); Bao "ngừng gõ thì cất bàn phím" (Cho 7 { -not (Co-Phim) }) "$phim điểm"; [void](Song "Gõ phím"); Dong-Cua $nha

  # rời máy hai phút rồi quay lại: món quà đầu tiên
  Write-Host "ngồi yên 124 giây"; Ngu 124; [void](Song "Ngồi yên"); for ($i = 0; $i -lt 10; $i++) { [U]::Toi([int]($man.Rt * .5 + $i * 6), [int]($man.B * .5)); Ngu .1 }
  $co = Cho 22 { [U]::Do($true).Count -gt 0 }; Ngu 4; Chup "qua-1"; $kho = { (Get-Content $luu -Raw -Encoding UTF8 | ConvertFrom-Json).kho }; Bao "quay lại thì được quà" ($co -and (Cho 8 { @((& $kho).PSObject.Properties).Count -eq 1 })) "$(& $kho)"
  $q = [U]::Do($true); if ($q.Count) { $o = [U]::O($q[0]); $dung = [U]::DangDung(); [U]::Toi([int](($o.L + $o.Rt) / 2), [int](($o.T + $o.B) / 2)); Ngu .1; [U]::Nut(2); [U]::Nut(4); Ngu .5; Chup "qua-2"; Bao "bấm nhận quà" ((Cho 6 { [U]::Do($false).Count -eq 0 }) -and [U]::DangDung() -eq $dung) } else { Bao "bấm nhận quà" $false "quà đã cất mất" }
  Ngu 2; [void](Bam-Menu "Kệ quà"); $co = Cho 6 { [U]::Do($true).Count -gt 0 }; Ngu 1.5; Chup "ke"; $q = [U]::Do($true); if ($q.Count) { $o = [U]::O($q[0]); [U]::Toi([int](($o.L + $o.Rt) / 2), [int](($o.T + $o.B) / 2)); Ngu .1; [U]::Nut(2); [U]::Nut(4) }; Bao "xem kệ, bấm thì cất" ($co -and (Cho 4 { [U]::Do($false).Count -eq 0 }))
  Bao "không sót file tạm" (-not (Test-Path "$luu.tam")); [void](Tat $p); $p = Nuoi; Ngu 1; [void](Bam-Menu "Viền"); Bao "mở lại vẫn nhớ kệ" (@((& $kho).PSObject.Properties).Count -eq 1) "$(& $kho)" }
Xong $p
