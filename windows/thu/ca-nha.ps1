# Menu, lựa chọn được nhớ, ba con mèo, tự chạy, Explorer chạy lại, đổi độ phân giải, đường dẫn có dấu.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "", [int]$TiLe = 100)
. "$PSScriptRoot\chung.ps1" @PSBoundParameters
trap { Gay $_ }

function Luu { Get-Content $luu -Raw -Encoding UTF8 | ConvertFrom-Json }
Set-Content $luu '{"so": 3, "size": hỏng rồi' -Encoding UTF8; $p = Nuoi; Ngu 1; Bao "file lựa chọn hỏng thì vẫn chạy với một con" ([U]::DemMeo() -eq 1); Chup "0-nhay-du"
Bao "tắt chuyện tự đến" ((Bam-Menu "Tự có" "Tắt") -and (Luu).chuyen -eq 'tat'); Bao "tắt nhắc" ((Bam-Menu "Nhắc") -and (Luu).nhac -eq $false); Bao "đội nón lá" ((Bam-Menu "Mũ" "Nón") -and (Luu).mu -eq 'nonLa')
Bao "chọn 3 con" ((Bam-Menu "Số mèo" "3 con") -and (Cho 4 { [U]::DemMeo() -eq 3 })) "$([U]::DemMeo()) con"; Bao "đã nhớ 3 con" ((Luu).so -eq 3)
Bao "cả ba xuống sàn" (Cho 12 { (Dung-Tren $san 0) -and (Dung-Tren $san 1) -and (Dung-Tren $san 2) }) "đáy $(Chan 0) $(Chan 1) $(Chan 2)"; Chup "1-ba-con"
Bao "đổi màu con 2 thành mướp" ((Bam-Menu "Màu con 2" "Mướp") -and (Luu).mau[1] -eq 'muop')
$cao = { $o = [U]::O((Meo 0)); $o.B - $o.T }; Ngu 1; $h0 = & $cao; Bao "chọn cỡ to" ((Bam-Menu "Cỡ" "To") -and (Luu).size -eq 1.15); Ngu 1.5; Bao "mèo to lên" (Cho 6 { (& $cao) -gt $h0 * 1.15 }) "$h0 -> $(& $cao)"; Chup "2-to"
Bao "bỏ viền" ((Bam-Menu "Viền") -and (Luu).rim -eq $false)
Bao "bật tự chạy" ((Bam-Menu "Tự chạy") -and (Get-ItemProperty $khoa).MeoNha -eq "`"$Exe`" /an") (Get-ItemProperty $khoa).MeoNha
[void](Bam-Menu "Tự chạy"); Bao "tắt tự chạy" (-not (Get-ItemProperty $khoa).MeoNha)
Bao "gọi mèo" ((Bam-Menu "Gọi") -and (Cho 1.5 { -not (Dung-Tren $san 0) -or -not (Dung-Tren $san 1) })); [void](Cho 8 { (Dung-Tren $san 0) -and (Dung-Tren $san 1) -and (Dung-Tren $san 2) })
Bao "cho ngủ" (Bam-Menu "Đi ngủ"); Ngu 7; Chup "3-ngu"; $p.Refresh(); $c0 = $p.TotalProcessorTime.TotalSeconds; Ngu 10; $p.Refresh(); $cpu = ($p.TotalProcessorTime.TotalSeconds - $c0) * 10; Bao "ba con ngủ thì nhẹ máy" ($cpu -lt 25) ("{0:n0}% của một nhân" -f $cpu)

# Explorer chạy lại thì khay đồng hồ phải có lại mèo
$chinh = [U]::Tim("MeoNhaChinh", $false); Bao "có ở khay" ([U]::CoKhay($chinh)); Get-Process explorer | Stop-Process -Force; Ngu 4; if (-not (Get-Process explorer -ErrorAction SilentlyContinue)) { Start-Process explorer }
Bao "Explorer chạy lại, mèo vẫn ở khay" (Cho 30 { [U]::CoKhay($chinh) }); Bao "Explorer chạy lại, mèo còn đủ" (-not $p.HasExited -and [U]::DemMeo() -eq 3); Ngu 3; Chup "4-explorer"

# đổi độ phân giải. Cho cả nhà quây quần ở góc trước, kẻo có con đang mải đứng trên cửa sổ nào đó
[void](Bam-Menu "Quây quần"); Ngu 3
Write-Host "các cỡ màn hình: $([U]::CacCo())"; foreach ($q in @(1280, 720), @(800, 600), @(1024, 768)) { $e = [U]::DoiCo($q[0], $q[1]); Ngu 2; $l = [U]::Lam(); if ($e -ne 0) { Write-Host "::warning::không đổi được sang $($q -join 'x'): $e"; continue }
  Bao "đổi màn hình $($q -join 'x'), mèo xuống sàn mới" (Cho 12 { $n = 0; 0..2 | ForEach-Object { $o = [U]::O((Meo $_)); if ((Dung-Tren ($l.B - 3) $_) -and $o.Rt -gt 0 -and $o.L -lt $l.Rt) { $n++ } }; $n -ge 2 }) "sàn $($l.B), đáy $(Chan 0) $(Chan 1) $(Chan 2)"; Chup "5-$($q[0])" }

[void](Bam-Menu "Quây quần")
Bao "Thoát trong menu" ((Bam-Menu "Thoát") -and $p.WaitForExit(5000) -and $p.ExitCode -eq 0)
# dời sang thư mục có dấu, còn tự chạy trỏ chỗ cũ: mở lên phải tự sửa
$moi = "$env:TEMP\Mèo của tôi"; New-Item -ItemType Directory -Force $moi | Out-Null; Copy-Item $Exe "$moi\mèo nhà.exe"; Set-ItemProperty $khoa MeoNha '"C:\cho cu\meo-nha.exe"'; $script:Exe = "$moi\mèo nhà.exe"; $p = Nuoi; Ngu 2
Bao "chạy từ thư mục có dấu, nhớ ba con cỡ to" ([U]::DemMeo() -eq 3 -and (Luu).size -eq 1.15 -and (Luu).mau[1] -eq 'muop'); Bao "tự chạy trỏ sang chỗ mới" ((Get-ItemProperty $khoa).MeoNha -eq "`"$moi\mèo nhà.exe`" /an") (Get-ItemProperty $khoa).MeoNha; Remove-ItemProperty $khoa MeoNha; Chup "6-mo-lai"
Bao "về 1 con" ((Bam-Menu "Số mèo" "1 con") -and (Cho 3 { [U]::DemMeo() -eq 1 }))
Xong $p
