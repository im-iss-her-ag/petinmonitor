# Bảng mèo: mở exe là thấy bảng, bấm từng trang bằng chuột thật, tìm ô theo chữ ghi trên ô; đồ bày hiện ra, đặt tên, tắt trò, phiên tập trung, nhắc việc, đèn vàng, chụp ảnh, đóng rồi mở lại từ khay.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "", [int]$TiLe = 100)
. "$PSScriptRoot\chung.ps1" @PSBoundParameters
trap { Gay $_ }

function Luu { Get-Content $luu -Raw -Encoding UTF8 | ConvertFrom-Json }
function Bang { [U]::Tim("MeoNhaBang", $true) }
function Bam-Cho($x, $y) { [U]::Toi([int]$x, [int]$y); Ngu .15; [U]::Nut(2); Ngu .05; [U]::Nut(4); Ngu .35 }
# các ô có chữ giống mẫu (dấu * như thường lệ), theo thứ tự trong trang
function O-Nao($mau, $lop = "Button") { @([U]::Con((Bang)) | ForEach-Object { $q = $_ -split '\|', 4; if ($q[1] -eq $lop -and $q[3] -like $mau) { [pscustomobject]@{h = [long]$q[0]; bat = $q[2] -eq '1'; chu = $q[3] } } }) }
function Bam-O($mau, $i = 0, $lop = "Button") { $o = @(O-Nao $mau $lop); if ($o.Count -le $i) { Write-Host "không có ô $mau; đang có: $(([U]::Con((Bang)) | ForEach-Object { ($_ -split '\|', 4)[3] -replace '\s+', ' ' }) -join ' / ')"; return }; $r = [U]::O($o[$i].h); Bam-Cho (($r.L + $r.Rt) / 2) (($r.T + $r.B) / 2) }
$cacTrang = 'Tổng quan', 'Mèo', 'Trang phục', 'Trò của mèo', 'Nhà cửa', 'Giờ giấc', 'Cài đặt'
# thẻ trang: mỗi thẻ rộng 105, bắt đầu từ 10, xem dung_the trong src/bang.rs
function Trang($ten, $cho = 1.2) { $r = [U]::Trong((Bang)); $b = ($r.Rt - $r.L) / 780; Bam-Cho ($r.L + (62 + 105 * [array]::IndexOf($cacTrang, $ten)) * $b) ($r.T + 22 * $b); Ngu $cho }
function Yen { [U]::Toi(5, 5); Ngu .3 }
function Mon { @([U]::Ds("MeoNhaMon")).Count }

Set-Content $luu "{$yen}"; $p = Start-Process $Exe -PassThru; $null = $p.Handle
Bao "mở exe là thấy bảng mèo" (Cho 8 { (Bang) -ne 0 }); Ngu 2.5; Yen; Chup "1-bang"; $r = [U]::Trong((Bang)); $o = [U]::O((Bang)); $b = ($r.Rt - $r.L) / 780
Bao "bảng đúng cỡ và nằm gọn trong màn hình" ($b -le $k + .01 -and ($b -gt $k - .01 -or $o.B - $o.T -gt ($lam.B - $lam.T) * .9) -and $o.T -ge 0 -and $o.B -le $lam.B + 1) "$(Mo $o) trong $(Mo $lam), phóng $([math]::Round($b, 2))"
Bao "mèo cũng ra" (Cho 5 { [U]::DemMeo() -eq 1 }); Bao "trang đầu đủ nút" (@(O-Nao 'Bảo mèo làm trò').Count -eq 1 -and @(O-Nao 'Sống là chính mình').Count -eq 1 -and @(O-Nao 'Nuôi thêm').Count -eq 2)

Trang 'Mèo'; Bam-O '3 con'; Bao "chọn 3 con" (Cho 4 { [U]::DemMeo() -eq 3 -and (Luu).so -eq 3 }) "$([U]::DemMeo()) con"; Bam-O "*`n*" 1; Bam-O 'Mướp'; Bao "con thứ hai thành mèo mướp" (Cho 2 { (Luu).mau[1] -eq 'muop' }) "$((Luu).mau)"
Bam-O '*' 0 'Edit'; foreach ($c in 'M', 'U', 'N') { [U]::Phim([int][char]$c) }; Bao "đặt tên cho con thứ hai" (Cho 2 { (Luu).ten[1] -like 'mun' }) "$((Luu).ten)"; Ngu .5; Yen; Chup "2-meo"
Trang 'Trang phục'; Bam-O 'Áo dài'; Bao "mặc đồ cho con thứ hai" (Cho 2 { (Luu).do[1] -eq 'aodai' }) "$((Luu).do)"; Ngu 1.5; Yen; Chup "3-trang-phuc"

Trang 'Nhà cửa'; Bam-O 'Đào'; Bao "bày cây đào" (Cho 3 { (Mon) -ge 1 -and (Luu).cay -eq 'dao' }) "$(Mon) món"; foreach ($x in 'Bát ăn', 'Thùng*', 'Nồi*', 'Cây nêu', 'Câu đối') { Bam-O $x }
Bao "bày đủ đồ" (Cho 3 { (Mon) -ge 6 }) "$(Mon) món"; Ngu 1; Yen; Chup "4-nha-cua"
Bam-O 'Mai'; Bao "đổi sang cây mai" (Cho 2 { (Luu).cay -eq 'mai' }); Bam-O 'Quất'; Bao "đổi sang cây quất" (Cho 2 { (Luu).cay -eq 'quat' }); Bam-O 'Quây quần*'; Bao "quây quần ở góc cây" (Cho 2 { (Luu).goc -eq $true })

# trò của mèo: tắt cả nhóm phá, tắt lẻ một trò, đổi nếp
Trang 'Trò của mèo'; Bam-O 'Mèo phá*'; Ngu .5; Bam-O 'Tắt cả nhóm'; Bao "tắt cả nhóm Mèo phá" (Cho 2 { $l = (Luu).khoa; 'trom' -in $l -and 'chan' -in $l }) "$((Luu).khoa)"; Yen; Chup "5-tro"
Bam-O 'Ngoan'; Bao "đổi sang nếp Ngoan" (Cho 2 { (Luu).nep -eq 'ngoan' }); Bam-O 'Theo ý bạn'; Bao "về Theo ý bạn thì còn nhớ trò đã tắt" (Cho 2 { (Luu).nep -eq 'tuy' -and 'trom' -in (Luu).khoa }); Bam-O 'Chỉ khi gọi'
Trang 'Nhà cửa' .6; Bam-O 'Quây quần*'; Trang 'Trò của mèo' .6; Bam-O 'Đồ chơi*'; Ngu .5; Bam-O 'Thử' 5; Bao "bấm Thử ở Cuộn len là mèo diễn" (Cho 4 { [U]::Do($false).Count -gt 0 }) "$([U]::Do($false).Count) món đồ"; Lam 'goi'; Ngu 2

# giờ giấc: phiên tập trung, nhắc việc, đèn vàng
Trang 'Giờ giấc'; Bam-O '25 phút'; Bao "vào phiên tập trung" (Cho 2 { (Luu).dh.ttDen -gt 0 }); Ngu 1; Bam-O 'Thôi*'; Bao "thôi tập trung" (Cho 2 { (Luu).dh.ttDen -eq 0 })
Bam-O '*' 0 'Edit'; foreach ($c in 'H', 'O', 'P') { [U]::Phim([int][char]$c) }; Bam-O 'Thêm lời nhắc'; Bao "thêm một lời nhắc" (Cho 2 { @((Luu).viec).Count -eq 1 -and (Luu).viec[0].t -like 'hop' }) "$((Luu).viec | ConvertTo-Json -Compress)"; Yen; Chup "6-gio-giac"; Bam-O 'Bỏ'; Bao "bỏ lời nhắc" (Cho 2 { @((Luu).viec).Count -eq 0 })
$den = @(O-Nao 'Bật ngay')[0]; $m0 = [U]::Mau(); Write-Host "màu màn hình lúc đầu: $m0, nút đèn bấm được: $($den.bat)"
if ($den.bat) { Bam-O 'Bật ngay'; Bao "đèn vàng: màn hình bớt xanh" (Cho 4 { $m = [U]::Mau(); $m.Count -eq 3 -and $m[0] -gt .98 -and $m[2] -lt .75 }) "đỏ, lục, lam: $([U]::Mau())"; Chup "6-den-vang"; Bam-O 'Tắt đèn'; Bao "tắt đèn thì về màu thường" (Cho 4 { [U]::Mau()[2] -gt .99 }) "$([U]::Mau())" } else { Write-Host "::warning::máy này không cho đổi màu màn hình, bỏ qua bài thử đèn vàng" }

Trang 'Tổng quan'; Yen; Chup "7-tong-quan"; Bam-O 'Chụp ảnh*'; $kho = Join-Path ([Environment]::GetFolderPath('MyPictures')) 'Mèo nhà'; Bao "chụp ảnh cả nhà" (Cho 5 { @(Get-ChildItem $kho -Filter *.png -ErrorAction SilentlyContinue).Count -ge 1 }) $kho
$f = @(Get-ChildItem $kho -Filter *.png -ErrorAction SilentlyContinue)[0]; if ($f) { Copy-Item $f.FullName "$Anh\anh-khoe.png"; $i = [Drawing.Image]::FromFile("$Anh\anh-khoe.png"); Bao "ảnh có cả ba con" ($i.Width -gt 700 -and $i.Height -gt 300) "$($i.Width)x$($i.Height)"; $i.Dispose() }
Bao "ảnh nằm trong bộ nhớ tạm" ([Windows.Forms.Clipboard]::ContainsImage())
Trang 'Cài đặt'; Bam-O 'Tự chạy*'; Bao "bật tự chạy" (Cho 2 { (Get-ItemProperty $khoa).MeoNha -eq "`"$Exe`" /an" }) (Get-ItemProperty $khoa).MeoNha; Bam-O 'Tự chạy*'; Bao "tắt tự chạy" (Cho 2 { -not (Get-ItemProperty $khoa).MeoNha }); Yen; Chup "8-cai-dat"

# kéo bảng đi: mèo vẫn cử động, cả nhà vẫn trả lời
$o = [U]::O((Bang)); [U]::Toi([int](($o.L + $o.Rt) / 2), [int]($o.T + 14 * $k)); Ngu .2; [U]::Nut(2); for ($i = 1; $i -le 12; $i++) { [U]::Toi([int](($o.L + $o.Rt) / 2 - $i * 8), [int]($o.T + 14 * $k + $i * 2)); Ngu .04 }; [U]::Nut(4); Ngu .4; $o2 = [U]::O((Bang)); Bao "kéo bảng đi được" ($o2.L -lt $o.L - 60) "$(Mo $o) -> $(Mo $o2)"; [U]::Doi((Bang), $o.L, $o.T); Ngu .3
# lật trang nhiều lần không rò cửa sổ hay hình
$h = $p.Handle.ToInt64(); foreach ($t in $cacTrang) { Trang $t }; $g0 = [U]::Gdi($h); $u0 = [U]::User($h); 1..5 | ForEach-Object { foreach ($t in $cacTrang) { Trang $t 0 } }; Ngu 2; $g1 = [U]::Gdi($h); $u1 = [U]::User($h); Bao "lật trang 35 lần không rò" ($g1 -lt $g0 + 25 -and $u1 -lt $u0 + 15) "GDI $g0 -> $g1, cửa sổ $u0 -> $u1"

[U]::Phim(27); Bao "Esc đóng bảng, mèo vẫn ở lại" ((Cho 2 { (Bang) -eq 0 }) -and [U]::DemMeo() -eq 3); Ngu 4; Chup "9-dong-bang"
$chinh = [U]::Tim("MeoNhaChinh", $false); [U]::Gui($chinh, 0x8002, 0x202); Bao "bấm hình mèo ở khay thì bảng mở lại" (Cho 3 { (Bang) -ne 0 }); [U]::Gui((Bang), 0x10, 0); [void](Cho 2 { (Bang) -eq 0 })
$p2 = Start-Process $Exe -PassThru; $null = $p2.Handle; [void]$p2.WaitForExit(5000); Bao "mở exe lần nữa thì bảng hiện, không ra thêm mèo" ((Cho 3 { (Bang) -ne 0 }) -and $p2.HasExited -and [U]::DemMeo() -eq 3)
Ngu 1; Bam-O 'Tắt mèo'; Bao "tắt mèo: mèo và đồ đều cất" (Cho 3 { [U]::DemMeo() -eq 0 -and (Mon) -eq 0 }); Yen; Chup "10-tat"; Bam-O 'Bật mèo'; Bao "bật lại thì về đủ" (Cho 6 { [U]::DemMeo() -eq 3 -and (Mon) -ge 6 }) "$([U]::DemMeo()) con, $(Mon) món"
Ngu 2; Yen; Chup "11-bat-lai"; [U]::Gui((Bang), 0x10, 0); Ngu .5
Xong $p
