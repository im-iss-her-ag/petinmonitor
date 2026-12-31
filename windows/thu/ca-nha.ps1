# Menu, lựa chọn được nhớ, ba con mèo, tự chạy, Explorer chạy lại, đổi độ phân giải, đường dẫn có dấu.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "", [int]$TiLe = 100)
. "$PSScriptRoot\chung.ps1" @PSBoundParameters
trap { Gay $_ }

function Luu { Get-Content $luu -Raw -Encoding UTF8 | ConvertFrom-Json }
Set-Content $luu '{"so": 3, "size": hỏng rồi' -Encoding UTF8; $p = Nuoi; Ngu 1; Bao "file lựa chọn hỏng thì vẫn chạy với một con" ([U]::DemMeo() -eq 1); Chup "0-nhay-du"
Lam 'nhip it'; Bao "lệnh từ ngoài: bày trò thưa lại" ((Luu).nhip -eq 'it'); foreach ($x in 'nghi', 'khuya', 'pin', 'den') { Lam "nhac $x" }; Bao "tắt nhắc giờ" (-not (Luu).nhac.nghi -and -not (Luu).nhac.den) "$((Luu).nhac)"; Tat $p | Out-Null; $o = Luu; $o | Add-Member im $true -Force; Set-Content $luu ($o | ConvertTo-Json -Compress -Depth 6) -Encoding UTF8; $p = Nuoi; Lam 'mu nonLa'; Bao "đội nón lá" ((Luu).mu -eq 'nonLa')
Lam 'so 3'; Bao "chọn 3 con" (Cho 4 { [U]::DemMeo() -eq 3 }) "$([U]::DemMeo()) con"; Bao "đã nhớ 3 con" ((Luu).so -eq 3)
Bao "cả ba xuống sàn" (Cho 12 { (Dung-Tren $san 0) -and (Dung-Tren $san 1) -and (Dung-Tren $san 2) }) "đáy $(Chan 0) $(Chan 1) $(Chan 2)"; Chup "1-ba-con"
Lam 'mau 1 muop'; Bao "đổi màu con 2 thành mướp" ((Luu).mau[1] -eq 'muop') "$((Luu).mau)"
$cao = { $o = [U]::O((Meo 0)); $o.B - $o.T }; Ngu 1; $h0 = & $cao; foreach ($i in 0..2) { Lam "co $i 1.15" }; Lam 'coDo 1.15'; Bao "chọn cỡ to" ((Luu).size -eq 1.15 -and (Luu).co[2] -eq 1.15); Ngu 1.5; Bao "mèo to lên" (Cho 6 { (& $cao) -gt $h0 * 1.15 }) "$h0 -> $(& $cao)"; Chup "2-to"
Lam 'vien'; Bao "bỏ viền" ((Luu).rim -eq $false)
Lam 'chay'; Bao "bật tự chạy" ((Get-ItemProperty $khoa).MeoNha -eq "`"$Exe`" /an") (Get-ItemProperty $khoa).MeoNha; Lam 'chay'; Bao "tắt tự chạy" (-not (Get-ItemProperty $khoa).MeoNha)
# menu ở khay: bốn món đồ chơi với mèo; nhắc từ dòng lệnh
Bao "menu: thả chuột đồ chơi" ((Bam-Menu "Chuột đồ chơi") -and (Cho 6 { [U]::Do($false).Count -gt 0 })) "$([U]::Do($false).Count) món đồ"; Lam 'goi'; Ngu 2
Start-Process $Exe -ArgumentList 'nhac', '"Build xong"' -Wait; Bao "nhắc từ dòng lệnh: mèo giơ bảng" (Cho 6 { [U]::Do($true).Count -gt 0 }); Ngu 1.5; Chup "2-nhac"; $q = [U]::Do($true); if ($q.Count) { $o = [U]::O($q[0]); [U]::Toi([int](($o.L + $o.Rt) / 2), [int]($o.T + ($o.B - $o.T) * .3)); Ngu .1; [U]::Nut(2); [U]::Nut(4); Bao "bấm vào bảng thì mèo cất" (Cho 4 { [U]::Do($false).Count -eq 0 }) }
# gọi lần đầu mèo có thể lờ đi, gọi lại thì chắc chắn tới; nó nhảy lên chỉ một thoáng nên phải nhìn ngay
$nhay = $false; for ($i = 0; $i -lt 5 -and -not $nhay; $i++) { $t0 = Get-Date; $q = Start-Process $Exe -ArgumentList 'lam', 'goi' -PassThru; $nhay = Cho 3 { -not (Dung-Tren $san 0) -or -not (Dung-Tren $san 1) }; $ms = [int]((Get-Date) - $t0).TotalMilliseconds; [void]$q.WaitForExit(3000) }; Bao "gọi mèo" $nhay "lần $i, sau $ms ms, đáy $(Chan 0) $(Chan 1), sàn $san"; [void](Cho 8 { (Dung-Tren $san 0) -and (Dung-Tren $san 1) -and (Dung-Tren $san 2) })
Bao "cho ngủ" (Bam-Menu "Đi ngủ"); Ngu 7; Chup "3-ngu"; $p.Refresh(); $c0 = $p.TotalProcessorTime.TotalSeconds; Ngu 10; $p.Refresh(); $cpu = ($p.TotalProcessorTime.TotalSeconds - $c0) * 10; Bao "ba con ngủ thì nhẹ máy" ($cpu -lt 25) ("{0:n0}% của một nhân" -f $cpu)

# Explorer chạy lại thì khay đồng hồ phải có lại mèo
$chinh = [U]::Tim("MeoNhaChinh", $false); Bao "có ở khay" ([U]::CoKhay($chinh)); Get-Process explorer | Stop-Process -Force; Ngu 4; if (-not (Get-Process explorer -ErrorAction SilentlyContinue)) { Start-Process explorer }
Bao "Explorer chạy lại, mèo vẫn ở khay" (Cho 30 { [U]::CoKhay($chinh) }); Bao "Explorer chạy lại, mèo còn đủ" (-not $p.HasExited -and [U]::DemMeo() -eq 3); Ngu 3; Chup "4-explorer"

# đổi độ phân giải. Cho cả nhà quây quần ở góc trước, kẻo có con đang mải đứng trên cửa sổ nào đó
Lam 'goc'; Ngu 3
Write-Host "các cỡ màn hình: $([U]::CacCo())"; foreach ($q in @(1280, 720), @(800, 600), @(1024, 768)) { $e = [U]::DoiCo($q[0], $q[1]); Ngu 2; $l = [U]::Lam(); if ($e -ne 0) { Write-Host "::warning::không đổi được sang $($q -join 'x'): $e"; continue }
  Bao "đổi màn hình $($q -join 'x'), mèo xuống sàn mới" (Cho 12 { $n = 0; 0..2 | ForEach-Object { $o = [U]::O((Meo $_)); if ((Dung-Tren ($l.B - 3) $_) -and $o.Rt -gt 0 -and $o.L -lt $l.Rt) { $n++ } }; $n -ge 2 }) "sàn $($l.B), đáy $(Chan 0) $(Chan 1) $(Chan 2)"; Chup "5-$($q[0])" }

Lam 'goc'
Bao "Thoát trong menu" ((Bam-Menu "Thoát") -and $p.WaitForExit(5000) -and $p.ExitCode -eq 0)
# dời sang thư mục có dấu, còn tự chạy trỏ chỗ cũ: mở lên phải tự sửa
$moi = "$env:TEMP\Mèo của tôi"; New-Item -ItemType Directory -Force $moi | Out-Null; Copy-Item $Exe "$moi\mèo nhà.exe"; Set-ItemProperty $khoa MeoNha '"C:\cho cu\meo-nha.exe"'; $script:Exe = "$moi\mèo nhà.exe"; $p = Nuoi; Ngu 2
Bao "chạy từ thư mục có dấu, nhớ ba con cỡ to" ([U]::DemMeo() -eq 3 -and (Luu).size -eq 1.15 -and (Luu).mau[1] -eq 'muop'); Bao "tự chạy trỏ sang chỗ mới" ((Get-ItemProperty $khoa).MeoNha -eq "`"$moi\mèo nhà.exe`" /an") (Get-ItemProperty $khoa).MeoNha; Remove-ItemProperty $khoa MeoNha; Chup "6-mo-lai"
Lam 'so 1'; Bao "về 1 con" (Cho 3 { [U]::DemMeo() -eq 1 })
Xong $p
