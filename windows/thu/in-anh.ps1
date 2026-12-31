# In một ảnh chụp thành vài ghi chú "ANH <tên> <khúc>/<số khúc> <base64>" để xem được ở trang công khai của lần chạy.
param([string]$Tep)
Add-Type -AssemblyName System.Drawing; if (-not (Test-Path $Tep)) { Write-Host "không có $Tep"; exit 0 }
$i = [Drawing.Image]::FromFile((Resolve-Path $Tep).Path); $c = [math]::Min(1, 1000 / $i.Width); $n = New-Object Drawing.Bitmap $i, ([int]($i.Width * $c)), ([int]($i.Height * $c))
$jpg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
foreach ($q in 60, 45, 35, 27, 20, 14, 9) { $p = New-Object Drawing.Imaging.EncoderParameters 1; $p.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]$q); $m = New-Object IO.MemoryStream; $n.Save($m, $jpg, $p); $s = [Convert]::ToBase64String($m.ToArray()); if ($s.Length -le 36000) { break } }
$k = [math]::Ceiling($s.Length / 3900); for ($j = 0; $j -lt $k; $j++) { Write-Host "::notice::ANH $([IO.Path]::GetFileNameWithoutExtension($Tep)) $j/$k $($s.Substring($j * 3900, [math]::Min(3900, $s.Length - $j * 3900)))" }
