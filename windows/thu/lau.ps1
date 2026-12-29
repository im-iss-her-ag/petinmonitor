# Ba con mèo to sống vài phút giữa cảnh cửa sổ mở, đóng, dời liên tục và bị nhấc ném lung tung: không treo, không rò, không nặng máy.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "", [int]$TiLe = 100)
. "$PSScriptRoot\chung.ps1" @PSBoundParameters
trap { Gay $_ }

Set-Content $luu '{"size":1.15,"rim":true,"so":3,"mau":["muop","trang","tamthe"],"chuyen":"nhieu"}'; $p = Nuoi; Ngu 6; $chinh = [U]::Tim("MeoNhaChinh", $false); $h = $p.Handle.ToInt64(); $ngau = New-Object Random 7; $cham = 0
Bao "đọc lại lựa chọn đã lưu: ba con" ([U]::DemMeo() -eq 3)
function Do-Dac { $p.Refresh(); [pscustomobject]@{ gdi = [U]::Gdi($h); user = [U]::User($h); tay = $p.HandleCount; mb = $p.PrivateMemorySize64 / 1MB; cpu = $p.TotalProcessorTime.TotalSeconds; luc = Get-Date } }
function In-Do($d) { "GDI $($d.gdi), USER $($d.user), handle $($d.tay), {0:n1} MB" -f $d.mb }
$cua = @(); $bang = '$b = New-Object Windows.Forms.ListBox; $b.Dock = "Fill"; $b.Font = New-Object Drawing.Font("Arial", 20); 1..60 | ForEach-Object { [void]$b.Items.Add("Dong chu so $_") }; $f.Controls.Add($b); $t = New-Object Windows.Forms.Timer; $t.Interval = 700; $t.Add_Tick({ $b.TopIndex = ($b.TopIndex + 1) % 50 }); $t.Start()'
$cua += Mo-Cua "Cuộn" 80 220 420 380 $bang; $cua += Mo-Cua "Hai" 520 320 380 260; $cua += Mo-Cua "Ba" 300 120 500 300
function Quay($giay) { $het = (Get-Date).AddSeconds($giay)
  while ((Get-Date) -lt $het) { $c = $cua[$ngau.Next($cua.Count)]
    switch ($ngau.Next(9)) {
      0 { [U]::Dat($c, $ngau.Next(-60, 700), $ngau.Next(0, 500), $ngau.Next(200, 800), $ngau.Next(150, 600)) }
      1 { $r = [U]::O($c); for ($i = 0; $i -lt 15; $i++) { [U]::Doi($c, $r.L + $i * $ngau.Next(-15, 16), [math]::Max(0, $r.T + $i * $ngau.Next(-8, 9))); Ngu .02 } }
      2 { [U]::Show($c, 6); Ngu .5; [U]::Show($c, 9) }
      3 { [U]::Truoc($c) }
      4 { [U]::Show($c, 3); Ngu 1; [U]::Show($c, 9) }
      5 { if ($ngau.Next(3)) { [void](Bam-Menu "Chuyện vui" $(@("Cuộn", "Thùng", "Mưa cá", "Chùm", "Robot", "Đĩa", "Siêu", "Pháo", "Tháp")[$ngau.Next(9)])) } else { [void](Bam-Menu $(if ($ngau.Next(2)) { "Gọi" } else { "Viền" })) } }
      { $_ -ge 6 } { $i = $ngau.Next(3); $r = [U]::O((Meo $i)); $x = [int](($r.L + $r.Rt) / 2); $y = [int]($r.T + ($r.B - $r.T) * .6); [U]::Toi($x, $y); Ngu .06; [U]::Nut(2); $tx = $ngau.Next(30, 990); $ty = $ngau.Next(60, 680); for ($j = 1; $j -le 10; $j++) { [U]::Toi([int]($x + ($tx - $x) * $j / 10), [int]($y + ($ty - $y) * $j / 10)); Ngu .015 }; [U]::Nut(4) } }
    $l = [U]::DapLai($chinh); if ($l -lt 0) { throw "vòng lặp chính của mèo bị treo" }; $script:cham = [math]::Max($script:cham, $l); if ($p.HasExited) { throw ("mèo sập, mã 0x{0:x}" -f $p.ExitCode) }; Ngu .15 } }
Quay 35; $a = Do-Dac; Write-Host "sau khi ấm máy: $(In-Do $a)"; Chup "1-giua"; Quay 75; $b = Do-Dac; Chup "2-cuoi"; $dt = ($b.luc - $a.luc).TotalSeconds
Bao "không treo" ($cham -lt 500) "chậm nhất $cham ms"
Bao "không rò GDI, USER, handle" ($b.gdi -le $a.gdi + 10 -and $b.user -le $a.user + 10 -and $b.tay -le $a.tay + 40) "$(In-Do $a) -> $(In-Do $b)"
Bao "không phình bộ nhớ" ($b.mb -le $a.mb + 15) ("{0:n1} -> {1:n1} MB" -f $a.mb, $b.mb)
Bao "ba con quậy liên tục vẫn chịu được" (($b.cpu - $a.cpu) / $dt -lt .9) ("{0:n0}% của một nhân" -f (($b.cpu - $a.cpu) / $dt * 100))
foreach ($c in $cua) { Dong-Cua $c }; [void](Bam-Menu "Tự có" "Tắt"); [void](Bam-Menu "Gọi"); [U]::Toi(500, 5); Bao "gọi mèo thì buổi diễn dừng, dọn sạch đồ" (Cho 3 { [U]::Do($false).Count -eq 0 }) "còn $([U]::Do($false).Count)"
Bao "hết quậy, cả ba về sàn hoặc biểu tượng, còn trong màn hình" (Cho 15 { $n = 0; 0..2 | ForEach-Object { $o = [U]::O((Meo $_)); if ($o.Rt -gt 0 -and $o.L -lt $man.Rt -and $o.B -gt 40 -and $o.B -le $san + 26) { $n++ } }; $n -eq 3 }) "$(Mo ([U]::O((Meo 0)))) $(Mo ([U]::O((Meo 1)))) $(Mo ([U]::O((Meo 2))))"
Ngu 15; $a = Do-Dac; Ngu 20; $b = Do-Dac; $cpu = ($b.cpu - $a.cpu) / ($b.luc - $a.luc).TotalSeconds * 100; Bao "để yên thì nhẹ máy" ($cpu -lt 60) ("{0:n0}% của một nhân" -f $cpu); Chup "3-yen"
Xong $p
