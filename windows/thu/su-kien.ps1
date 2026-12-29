# Mọi chuyện vui, bật từ menu trên Windows thật: có bày đồ, không giành bàn phím, không treo, diễn xong thì dọn sạch. Biến PHAN chọn nửa nào để chạy song song.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "", [int]$TiLe = 100)
. "$PSScriptRoot\chung.ps1" @PSBoundParameters
trap { Gay $_ }

Set-Content $luu '{"so":3,"size":0.78,"mau":["den","tamthe","muop"],"chuyen":"tat","nhac":false,"mu":"khong"}'; $p = Nuoi; $chinh = [U]::Tim("MeoNhaChinh", $false); $h = $p.Handle.ToInt64()
[void](Cho 12 { (Dung-Tren $san 0) -and (Dung-Tren $san 1) -and (Dung-Tren $san 2) }); $nha = Mo-Cua "Đang làm việc" (90 * $k) (60 * $k) (420 * $k) (260 * $k); $gdi = 0; $user = 0
# tên trong menu và những giây cần chụp
$het = @(@("Cuộn len", 5), @("Thùng", 7), @("Mưa cá", 3), @("Chấm laser", 5), @("Robot", 10), @("Câu cá", 6), @("Chụp ảnh", 6)), @(@("Đĩa bay", 5), @("Cổng", 5), @("Siêu mèo", 6), @("Cá mập", 7), @("Quả dưa", 5), @("Đám mây", 9), @("Bướm", 5)), @(@("Nhảy theo", 5), @("Nằm mơ", 4), @("Nhảy dù", 4), @("Pháo hoa", 6), @("Đua mèo", 7), @("Tháp mèo", 9))
$ds = if ($env:PHAN) { $het[[int]$env:PHAN - 1] } else { $het[0] + $het[1] + $het[2] }; $so = 0
foreach ($s in $ds) { $so++; $ten = $s[0]; [U]::Truoc($nha); Ngu .3; if (-not (Bam-Menu "Chuyện vui" $ten)) { Bao "$ten" $false "không bấm được trong menu"; continue }
  $dung = [U]::DangDung(); $bat = Get-Date; $max = 0; $cham = 0; $chup = $false; $moi = $false; $trong = 0; $p.Refresh(); $c0 = $p.TotalProcessorTime.TotalSeconds; [U]::Toi([int]($man.Rt / 2), [int]($san - 40 * $k)); $n = 0
  while (((Get-Date) - $bat).TotalSeconds -lt 60) { $v = [U]::Do($false).Count; $max = [math]::Max($max, $v); $l = [U]::DapLai($chinh); if ($l -lt 0) { throw "$ten làm mèo treo" }; $cham = [math]::Max($cham, $l); if ($p.HasExited) { throw ("$ten làm mèo sập, mã 0x{0:x}" -f $p.ExitCode) }
    if (-not $chup -and ((Get-Date) - $bat).TotalSeconds -ge $s[1]) { $chup = $true; Chup "$so-$($ten -replace ' ', '-')"; $moi = [U]::DangDung() -ne $dung }
    if ($ten -eq "Chấm laser") { $n++; [U]::Toi([int]($man.Rt * (.5 + .35 * [math]::Sin($n / 9))), [int]($san - 30 * $k)) }
    # hết đồ liền ba giây là đã diễn xong
    if ($v -eq 0) { $trong++ } else { $trong = 0 }; if ($chup -and $trong -ge 30 -and ($ten -ne "Siêu mèo" -or ((Get-Date) - $bat).TotalSeconds -gt 18)) { break }; Ngu .1 }
  $dai = ((Get-Date) - $bat).TotalSeconds; $p.Refresh(); $cpu = ($p.TotalProcessorTime.TotalSeconds - $c0) / $dai * 100
  # siêu mèo chỉ mặc đồ, không bày món nào
  Bao $ten (($max -gt 0 -or $ten -eq "Siêu mèo") -and $trong -ge 30 -and -not $moi -and $cham -lt 500) ("{0:n0} giây, nhiều nhất {1} món đồ, trả lời chậm nhất {2} ms, {3:n0}% của một nhân{4}{5}" -f $dai, $max, $cham, $cpu, $(if ($moi) { ", GIÀNH BÀN PHÍM" }), $(if ($trong -lt 30) { ", CHƯA DỌN" }))
  # mở menu và lấy phông lần đầu có nạp vài thứ dùng mãi, nên lấy mốc sau trò đầu tiên
  if ($so -eq 1) { $gdi = [U]::Gdi($h); $user = [U]::User($h) } }
Bao "diễn xong không rò" ([U]::Gdi($h) -le $gdi + 2 -and [U]::User($h) -le $user + 2) "GDI $gdi -> $([U]::Gdi($h)), USER $user -> $([U]::User($h))"

if ($env:PHAN -ne "2" -and $env:PHAN -ne "3") {
  # bấm vào bóng bay thì nổ, không giành bàn phím
  [U]::Truoc($nha); [void](Bam-Menu "Chuyện vui" "Chùm"); Ngu 5; Chup "bong-1"; $truoc = [U]::DangDung(); $b0 = [U]::Do($true).Count
  for ($i = 0; $i -lt 6; $i++) { $q = [U]::Do($true); if (-not $q.Count) { break }; $o = [U]::O($q[0]); [U]::Toi([int]($o.L + ($o.Rt - $o.L) / 2), [int]($o.T + 26 * $k)); Ngu .05; [U]::Nut(2); [U]::Nut(4); Ngu .8; if ($i -eq 0) { Chup "bong-2" } }
  Bao "bấm nổ bóng bay" ($b0 -ge 3 -and (Cho 4 { [U]::Do($false).Count -eq 0 })) "$b0 quả lúc đầu, còn $([U]::Do($true).Count)"; Bao "bấm đồ vật không giành bàn phím" ([U]::DangDung() -eq $truoc)
  # đang diễn mà nhấc mèo, mở phim
  Ngu 3; [void](Bam-Menu "Chuyện vui" "Pháo hoa"); Ngu 3; $co = [U]::Do($false).Count; [void](Tha-Meo ([int](600 * $k)) ([int]($san - 200 * $k))); Bao "nhấc mèo thì thôi diễn, dọn sạch" (Cho 2 { [U]::Do($false).Count -eq 0 }) "đang có $co món"
  Ngu 3; [void](Bam-Menu "Chuyện vui" "Robot"); Ngu 4; $phim = Mo-Cua "Phim" 0 0 $man.Rt $man.B '$f.FormBorderStyle = "None"; $f.BackColor = "Black"'; Bao "mở phim thì thôi diễn, trốn hết" (Cho 4 { [U]::Do($false).Count -eq 0 -and -not [U]::Hien((Meo)) }); Dong-Cua $phim }
Xong $p
