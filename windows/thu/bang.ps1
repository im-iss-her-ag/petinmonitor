# Bảng cài đặt và đồ bày trong nhà: mở exe là thấy bảng, bấm từng trang bằng chuột thật, cây đào cây mai hiện ra, đặt tên, chụp ảnh, đóng rồi mở lại từ khay.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "", [int]$TiLe = 100)
. "$PSScriptRoot\chung.ps1" @PSBoundParameters
trap { Gay $_ }

function Luu { Get-Content $luu -Raw -Encoding UTF8 | ConvertFrom-Json }
function Bang { [U]::Tim("MeoNhaBang", $true) }
# bấm vào chỗ x, y của bảng, tính như trong src/bang.js (mức 100%). Có con mèo đi ngang che mất thì đưa bảng ra trước rồi bấm lại
function Bam-Bang($x, $y) { $r = [U]::Trong((Bang)); $b = ($r.Rt - $r.L) / 640; [U]::Toi([int]($r.L + $x * $b), [int]($r.T + $y * $b)); Ngu .15; [U]::Nut(2); Ngu .05; [U]::Nut(4); Ngu .35 }
function Trang($i) { Bam-Bang (45, 125, 210, 285, 355)[$i] 22; Ngu 1.2 }
function Yen { [U]::Toi(5, 5); Ngu .3 }

Set-Content $luu '{"chuyen":"tat","nhac":false,"mu":"khong"}'; $p = Start-Process $Exe -PassThru; $null = $p.Handle
Bao "mở exe là thấy bảng cài đặt" (Cho 8 { (Bang) -ne 0 }); Ngu 2.5; Yen; Chup "1-bang"; $r = [U]::Trong((Bang)); $o = [U]::O((Bang))
Bao "bảng đúng cỡ và nằm gọn trong màn hình" ([math]::Abs(($r.Rt - $r.L) - 640 * $k) -lt 3 -and $o.T -ge 0 -and $o.B -le $lam.B + 1) "$(Mo $o) trong $(Mo $lam)"
Bao "mèo cũng ra" (Cho 5 { [U]::DemMeo() -eq 1 })

Bam-Bang 285 61; Bao "chọn 3 con" (Cho 4 { [U]::DemMeo() -eq 3 -and (Luu).so -eq 3 }) "$([U]::DemMeo()) con"; Bam-Bang 320 150; Bam-Bang 415 310; Bao "con thứ hai thành mèo mướp" (Cho 2 { (Luu).mau[1] -eq 'muop' }) "$((Luu).mau)"
Bam-Bang 200 254; foreach ($c in 'M', 'U', 'N') { [U]::Phim([int][char]$c) }; Bao "đặt tên cho con thứ hai" (Cho 2 { (Luu).ten[1] -like 'mun' }) "$((Luu).ten)"; Ngu .5; Yen; Chup "2-meo"
Trang 1; Bam-Bang 346 156; Bao "mặc đồ cho con thứ hai" (Cho 2 { (Luu).do[1] }) "$((Luu).do)"; Ngu 1.5; Yen; Chup "3-trang-phuc"

Trang 2; Bam-Bang 247 140; Bao "bày cây đào" (Cho 3 { @([U]::Ds("MeoNhaMon")).Count -ge 1 -and (Luu).cay -eq 'dao' }) "$(@([U]::Ds("MeoNhaMon")).Count) món"; foreach ($x in 88, 204, 320, 436, 552) { Bam-Bang $x 320 }
Bao "bày đủ đồ" (Cho 3 { @([U]::Ds("MeoNhaMon")).Count -ge 6 }) "$(@([U]::Ds("MeoNhaMon")).Count) món"; Ngu 1; Yen; Chup "4-nha-cua"
Bam-Bang 400 140; Bao "đổi sang cây mai" (Cho 2 { (Luu).cay -eq 'mai' }); Bam-Bang 540 140; Bao "đổi sang cây quất" (Cho 2 { (Luu).cay -eq 'quat' }); Bam-Bang 30 413; Bao "quây quần ở góc cây" (Cho 2 { (Luu).goc -eq $true })
Trang 3; Yen; Chup "5-choi"; Bam-Bang 550 66; $kho = Join-Path ([Environment]::GetFolderPath('MyPictures')) 'Mèo nhà'; Bao "chụp ảnh cả nhà" (Cho 5 { @(Get-ChildItem $kho -Filter *.png -ErrorAction SilentlyContinue).Count -ge 1 }) $kho
$f = @(Get-ChildItem $kho -Filter *.png -ErrorAction SilentlyContinue)[0]; if ($f) { Copy-Item $f.FullName "$Anh\anh-khoe.png"; $i = [Drawing.Image]::FromFile("$Anh\anh-khoe.png"); Bao "ảnh có cả ba con" ($i.Width -gt 700 -and $i.Height -gt 300) "$($i.Width)x$($i.Height)"; $i.Dispose() }
Bao "ảnh nằm trong bộ nhớ tạm" ([Windows.Forms.Clipboard]::ContainsImage())
Trang 4; Bam-Bang 40 335; Bao "bật tự chạy" (Cho 2 { (Get-ItemProperty $khoa).MeoNha -eq "`"$Exe`" /an" }) (Get-ItemProperty $khoa).MeoNha; Bam-Bang 40 335; Bao "tắt tự chạy" (Cho 2 { -not (Get-ItemProperty $khoa).MeoNha }); Yen; Chup "6-cai-dat"

# kéo bảng đi: mèo vẫn cử động, cả nhà vẫn trả lời
$o = [U]::O((Bang)); [U]::Toi([int](($o.L + $o.Rt) / 2), [int]($o.T + 14 * $k)); Ngu .2; [U]::Nut(2); for ($i = 1; $i -le 12; $i++) { [U]::Toi([int](($o.L + $o.Rt) / 2 - $i * 8), [int]($o.T + 14 * $k + $i * 2)); Ngu .04 }; [U]::Nut(4); Ngu .4; $o2 = [U]::O((Bang)); Bao "kéo bảng đi được" ($o2.L -lt $o.L - 60) "$(Mo $o) -> $(Mo $o2)"
# lật trang nhiều lần không rò cửa sổ hay hình
$h = $p.Handle.ToInt64(); foreach ($i in 0..4) { Trang $i }; $g0 = [U]::Gdi($h); $u0 = [U]::User($h); 1..8 | ForEach-Object { foreach ($i in 0..4) { Bam-Bang (45, 125, 210, 285, 355)[$i] 22 } }; Ngu 2; $g1 = [U]::Gdi($h); $u1 = [U]::User($h); Bao "lật trang 40 lần không rò" ($g1 -lt $g0 + 25 -and $u1 -lt $u0 + 15) "GDI $g0 -> $g1, cửa sổ $u0 -> $u1"

[U]::Phim(27); Bao "Esc đóng bảng, mèo vẫn ở lại" ((Cho 2 { (Bang) -eq 0 }) -and [U]::DemMeo() -eq 3); Ngu 4; Chup "7-dong-bang"
$chinh = [U]::Tim("MeoNhaChinh", $false); [U]::Gui($chinh, 0x8002, 0x202); Bao "bấm hình mèo ở khay thì bảng mở lại" (Cho 3 { (Bang) -ne 0 }); [U]::Gui((Bang), 0x10, 0); [void](Cho 2 { (Bang) -eq 0 })
$p2 = Start-Process $Exe -PassThru; $null = $p2.Handle; [void]$p2.WaitForExit(5000); Bao "mở exe lần nữa thì bảng hiện, không ra thêm mèo" ((Cho 3 { (Bang) -ne 0 }) -and $p2.HasExited -and [U]::DemMeo() -eq 3)
Ngu 1; Bam-Bang 68 523; Bao "tắt mèo: mèo và đồ đều cất" (Cho 3 { [U]::DemMeo() -eq 0 -and @([U]::Ds("MeoNhaMon")).Count -eq 0 }); Yen; Chup "8-tat"; Bam-Bang 68 523; Bao "bật lại thì về đủ" (Cho 6 { [U]::DemMeo() -eq 3 -and @([U]::Ds("MeoNhaMon")).Count -ge 6 }) "$([U]::DemMeo()) con, $(@([U]::Ds("MeoNhaMon")).Count) món"
Ngu 2; Yen; Chup "9-bat-lai"; [U]::Gui((Bang), 0x10, 0); Ngu .5
Xong $p
