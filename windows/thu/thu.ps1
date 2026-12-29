# Nuôi thử mèo trên Windows thật: cầm chuột nhấc, thả, kéo cửa sổ rồi xem mèo có ở đúng chỗ không. Cần một màn hình đang mở, đừng đụng chuột lúc chạy.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "")
$ErrorActionPreference = "Stop"; New-Item -ItemType Directory -Force $Anh | Out-Null; $Exe = (Resolve-Path $Exe).Path; $Anh = (Resolve-Path $Anh).Path
Add-Type -AssemblyName System.Drawing, System.Windows.Forms
Add-Type -ReferencedAssemblies System.Drawing, System.Windows.Forms @"
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public struct R { public int L, T, Rt, B; }
// mã cửa sổ đi qua PowerShell dưới dạng số nguyên: PowerShell 5 hay vấp với IntPtr
static class W {
  public delegate bool D(IntPtr h, IntPtr l);
  [DllImport("user32")] public static extern bool EnumWindows(D d, IntPtr l);
  [DllImport("user32", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32")] public static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("dwmapi")] public static extern int DwmGetWindowAttribute(IntPtr h, int a, out R r, int n);
  [DllImport("dwmapi")] public static extern int DwmGetWindowAttribute(IntPtr h, int a, out int r, int n);
  [DllImport("user32")] public static extern bool SetProcessDpiAwarenessContext(IntPtr v);
  [DllImport("user32")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int c, uint f);
  [DllImport("user32")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32")] public static extern int GetWindowLong(IntPtr h, int i);
  [DllImport("user32")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32")] public static extern void mouse_event(uint f, int x, int y, uint d, IntPtr e);
  [DllImport("user32")] public static extern IntPtr GetWindow(IntPtr h, uint c);
  [DllImport("user32")] public static extern int GetGuiResources(IntPtr p, int k);
  [DllImport("user32")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  [DllImport("user32")] public static extern uint GetWindowThreadProcessId(IntPtr h, out int p);
}
public static class U {
  static IntPtr P(long h) { return new IntPtr(h); }
  static string Ten(IntPtr h) { var s = new StringBuilder(200); W.GetClassName(h, s, 200); return s.ToString(); }
  static R Khung(IntPtr h) { R r; if (W.DwmGetWindowAttribute(h, 9, out r, 16) != 0 || r.Rt <= r.L) W.GetWindowRect(h, out r); return r; }
  static bool Thay(IntPtr h) { int c = 0; W.DwmGetWindowAttribute(h, 14, out c, 4); return c == 0 && W.IsWindowVisible(h); }
  public static void Dpi() { W.SetProcessDpiAwarenessContext(P(-4)); }
  public static string Lop(long h) { return Ten(P(h)); }
  public static R O(long h) { return Khung(P(h)); }
  public static bool Hien(long h) { return h != 0 && W.IsWindowVisible(P(h)); }
  public static bool TrenHet(long h) { return (W.GetWindowLong(P(h), -20) & 8) != 0; }
  // lớp mèo thứ nhất: cửa sổ MeoNhaCon không cho chuột xuyên qua
  public static long Meo() { long k = 0; W.EnumWindows((h, l) => { if (Ten(h) == "MeoNhaCon" && (W.GetWindowLong(h, -20) & 0x20) == 0) k = h.ToInt64(); return true; }, IntPtr.Zero); return k; }
  public static long Tim(string lop, bool hien) { long k = 0; W.EnumWindows((h, l) => { if (Ten(h) == lop && (!hien || W.IsWindowVisible(h))) k = h.ToInt64(); return true; }, IntPtr.Zero); return k; }
  public static long Cua(int pid, string dau) { long k = 0; W.EnumWindows((h, l) => { int p; W.GetWindowThreadProcessId(h, out p); if (p == pid && W.IsWindowVisible(h) && Ten(h).StartsWith(dau)) k = h.ToInt64(); return true; }, IntPtr.Zero); return k; }
  // lớp kế bên dưới, bỏ qua cửa sổ ẩn và lớp của mèo
  public static long Duoi(long x) { var h = P(x); for (;;) { h = W.GetWindow(h, 2); if (h == IntPtr.Zero) return 0; if (Thay(h) && Ten(h) != "MeoNhaCon") return h.ToInt64(); } }
  public static string Ke() { var s = new StringBuilder(); W.EnumWindows((h, l) => { if (Thay(h) || Ten(h).StartsWith("MeoNha")) { var r = Khung(h); s.AppendFormat("{0:x} {1} [{2},{3} - {4},{5}] ex={6:x} hien={7}\n", h.ToInt64(), Ten(h), r.L, r.T, r.Rt, r.B, W.GetWindowLong(h, -20), W.IsWindowVisible(h)); } return true; }, IntPtr.Zero); return s.ToString(); }
  public static void Doi(long h, int x, int y) { W.SetWindowPos(P(h), IntPtr.Zero, x, y, 0, 0, 0x15); }
  public static void Dat(long h, int x, int y, int w, int c) { W.SetWindowPos(P(h), IntPtr.Zero, x, y, w, c, 0x10); }
  public static void Show(long h, int c) { W.ShowWindow(P(h), c); }
  public static void Truoc(long h) { W.SetForegroundWindow(P(h)); }
  public static long DangDung() { return W.GetForegroundWindow().ToInt64(); }
  public static void Gui(long h, int m) { W.PostMessage(P(h), (uint)m, IntPtr.Zero, IntPtr.Zero); }
  public static int Gdi(long p) { return W.GetGuiResources(P(p), 0); }
  public static void Toi(int x, int y) { W.SetCursorPos(x, y); W.mouse_event(1, 0, 0, 0, IntPtr.Zero); }
  public static void Nut(int f) { W.mouse_event((uint)f, 0, 0, 0, IntPtr.Zero); }
}
"@
[U]::Dpi()
$hong = 0; $dau = Get-Date; trap { Write-Host "::error::bài thử gãy: $_ (dòng $($_.InvocationInfo.ScriptLineNumber))"; Write-Host ([U]::Ke()); Chup 'gay'; Nhat-Ky; exit 99 }
$man = [System.Windows.Forms.Screen]::PrimaryScreen
function Bao($ten, $dung, $them = "") { if ($dung) { Write-Host "::notice::DAT  $ten $them" } else { $script:hong++; Write-Host "::error::HONG $ten $them"; Write-Host ([U]::Ke()); Chup "hong-$($script:hong)" } }
function Ngu($s) { Start-Sleep -Milliseconds ([int]($s * 1000)) }
function Chup($ten) { $b = $man.Bounds; $i = New-Object Drawing.Bitmap $b.Width, $b.Height; $g = [Drawing.Graphics]::FromImage($i); $g.CopyFromScreen($b.X, $b.Y, 0, 0, $b.Size); $i.Save("$Anh\$ten.png")
  # in thêm một bản nhỏ vào nhật ký để xem được mà không cần tải kho ảnh
  $n = New-Object Drawing.Bitmap $i, 640, 480; $m = New-Object IO.MemoryStream; $n.Save($m, [Drawing.Imaging.ImageFormat]::Jpeg); Write-Host "ANH $ten $([Convert]::ToBase64String($m.ToArray()))"; $n.Dispose(); $g.Dispose(); $i.Dispose() }
function Nhat-Ky {
  $l = @(Get-Content "$env:APPDATA\meo-nha-loi.txt" -Encoding UTF8 -ErrorAction SilentlyContinue); $l | ForEach-Object { Write-Host "LOI $_" }
  if ($TenHam -and (Test-Path $TenHam)) { $ham = @(Get-Content $TenHam | ForEach-Object { , @([Convert]::ToInt64($_.Substring(0, 16), 16), $_.Substring(19)) })
    foreach ($m in [regex]::Matches(($l -join ' '), '\+([0-9a-f]+)')) { $d = 0x140000000 + [Convert]::ToInt64($m.Groups[1].Value, 16); $a = 0; $b = $ham.Count - 1; while ($a -lt $b) { $g = [int][math]::Ceiling(($a + $b) / 2); if ($ham[$g][0] -le $d) { $a = $g } else { $b = $g - 1 } }; Write-Host "HAM $($m.Value) $($ham[$a][1])" } }
  Get-WinEvent -FilterHashtable @{LogName = 'Application'; StartTime = $dau; ProviderName = 'Application Error', 'Windows Error Reporting', 'SideBySide' } -ErrorAction SilentlyContinue | ForEach-Object { Write-Host "SUCO $($_.Message -replace '\s+', ' ')" } }
function Meo { [U]::Meo() }
function Mo($r) { "[$($r.L),$($r.T) - $($r.Rt),$($r.B)]" }
function Chan { ([U]::O((Meo))).B }
# nhấc mèo rồi đưa con trỏ tới x, y, giữ yên cho hết đà rồi mới thả
function Tha-Meo($x, $y) {
  for ($lan = 0; $lan -lt 5; $lan++) { $r = [U]::O((Meo)); $cx = [int](($r.L + $r.Rt) / 2); $cy = [int]($r.T + ($r.B - $r.T) * .6); [U]::Toi($cx, $cy); Ngu .15; [U]::Nut(2); Ngu .1
    for ($i = 1; $i -le 30; $i++) { [U]::Toi([int]($cx + ($x - $cx) * $i / 30), [int]($cy + ($y - $cy) * $i / 30)); Ngu .02 }; Ngu .7
    $r = [U]::O((Meo)); if ($x -ge $r.L - 10 -and $x -le $r.Rt + 10 -and [math]::Abs(($r.T + $r.B) / 2 - $y) -lt 120) { [U]::Nut(4); [U]::Toi($x, 5); return $true }; [U]::Nut(4); Ngu 1 }
  return $false }
function Cua-So($title, $x, $y, $w, $h) { $f = New-Object Windows.Forms.Form; $f.Text = $title; $f.StartPosition = 'Manual'; $f.SetBounds($x, $y, $w, $h); $f.BackColor = 'White'; $f }

Write-Host "Windows $([Environment]::OSVersion.Version), màn hình $($man.Bounds), vùng làm việc $($man.WorkingArea), explorer: $(@(Get-Process explorer -ErrorAction SilentlyContinue).Count)"
$desk = [Environment]::GetFolderPath('Desktop'); 1..5 | ForEach-Object { New-Item -ItemType Directory -Force "$desk\Thu muc $_" | Out-Null }
# cửa sổ thử chạy ở tiến trình khác để giống ứng dụng thật
$ma = 'Add-Type -AssemblyName System.Windows.Forms; $f=New-Object Windows.Forms.Form; $f.Text="Nha cua meo"; $f.StartPosition="Manual"; $f.SetBounds(330,300,520,330); $f.BackColor="White"; [Windows.Forms.Application]::Run($f)'
$pn = Start-Process powershell -ArgumentList '-NoProfile', '-WindowStyle', 'Hidden', '-Command', $ma -PassThru; $nha = 0
for ($i = 0; $i -lt 40 -and -not $nha; $i++) { Ngu .5; $nha = [U]::Cua($pn.Id, 'WindowsForms10') }
if (-not $nha) { throw "không mở được cửa sổ thử" }
[U]::Truoc($nha)

$p = Start-Process $Exe -PassThru; $null = $p.Handle; Ngu 4; $m = Meo
if ($p.HasExited) { Ngu 3; throw ("mèo tự tắt, mã thoát 0x{0:x}" -f $p.ExitCode) }
Bao "mèo dậy" ([U]::Hien($m) -and -not $p.HasExited) (Mo ([U]::O($m))); Chup "1-day"
$truoc = [U]::DangDung()
$san = $man.WorkingArea.Bottom - 3; $ok = $false; for ($i = 0; $i -lt 20 -and -not $ok; $i++) { $ok = [math]::Abs((Chan) - $san) -le 8; Ngu .1 }
Bao "đứng trên thanh tác vụ" $ok "chân $(Chan), sàn $san"

# đậu trên nóc cửa sổ
$r = [U]::O($nha); $ok = Tha-Meo 560 ($r.T - 70); Bao "nhấc được mèo" $ok; Ngu 1.2; Chup "2-tren-noc"
Bao "đậu trên nóc cửa sổ" ([math]::Abs((Chan) - $r.T - 4) -le 8) "chân $(Chan), nóc $($r.T)"
Bao "nằm ngay trên cửa sổ đó, không đè lên mọi thứ" ([U]::Duoi((Meo)) -eq $nha -and -not [U]::TrenHet((Meo))) "bên dưới là $([U]::Lop([U]::Duoi((Meo))))"
Bao "bấm mèo không cướp bàn phím" ([U]::DangDung() -eq $truoc)
$x0 = ([U]::O((Meo))).L; for ($i = 1; $i -le 10; $i++) { [U]::Doi($nha, 330 + $i * 6, 300 + $i * 4); Ngu .03 }; Ngu .3; $r = [U]::O($nha)
Bao "cửa sổ dời thì mèo đi theo" ([math]::Abs((Chan) - $r.T - 4) -le 8) "chân $(Chan), nóc $($r.T)"
$che = Start-Process notepad -PassThru; Ngu 2; $hc = [U]::DangDung(); if ($hc -ne $nha) { [U]::Dat($hc, 300, 180, 600, 400); Ngu .5; Chup "3-bi-che"; [U]::Gui($hc, 0x10); Ngu 1 }
if (-not $che.HasExited) { Stop-Process $che -Force -ErrorAction SilentlyContinue }

# ở trong cửa sổ
$r = [U]::O($nha); [void](Tha-Meo ([int](($r.L + $r.Rt) / 2)) ([int](($r.T + $r.B) / 2))); Ngu 1.5; Chup "4-trong-cua-so"; $o = [U]::O((Meo))
Bao "ở trong cửa sổ" ($o.B -le $r.B -and $o.B -gt $r.T + 40 -and $o.L -ge $r.L - 40 -and $o.Rt -le $r.Rt + 40) "mèo $(Mo $o), cửa sổ $(Mo $r)"
[U]::Show($nha, 6); Ngu 2.5; Chup "5-thu-nho"; $ok = $false; for ($i = 0; $i -lt 20 -and -not $ok; $i++) { $ok = [U]::Hien((Meo)) -and [math]::Abs((Chan) - $san) -le 8; Ngu .2 }
Bao "thu nhỏ cửa sổ thì mèo nhảy ra" $ok "chân $(Chan)"

# chui vào thư mục trên màn hình nền: biểu tượng xếp từ góc trên trái, ô cao khoảng 100
$ok = $false; foreach ($y in 340, 440, 240) { [void](Tha-Meo 38 $y); Ngu 1.5; $c = Chan; Ngu .8; if ($c -lt $san - 60 -and [math]::Abs((Chan) - $c) -lt 12) { $ok = $true; break } }; Chup "6-thu-muc"
Bao "chui vào biểu tượng trên màn hình nền" $ok "chân $(Chan)"
Bao "nằm dưới mọi cửa sổ khi ở biểu tượng" ([U]::Lop([U]::Duoi((Meo))) -in 'Progman', 'WorkerW') "bên dưới là $([U]::Lop([U]::Duoi((Meo))))"

# menu
$r = [U]::O((Meo)); [U]::Toi([int](($r.L + $r.Rt) / 2), [int]($r.T + 25)); Ngu .2; [U]::Nut(8); [U]::Nut(16); Ngu 1; Chup "7-menu"
Bao "bấm chuột phải ra menu" ([U]::Tim("#32768", $true) -ne 0); [Windows.Forms.SendKeys]::SendWait("{ESC}"); Ngu .5

# toàn màn hình thì trốn
$t = Cua-So "Phim" 0 0 100 100; $t.FormBorderStyle = 'None'; $t.TopMost = $false; $t.BackColor = 'Black'; $t.Bounds = $man.Bounds; $t.Show(); [U]::Truoc($t.Handle.ToInt64()); for ($i = 0; $i -lt 20; $i++) { [Windows.Forms.Application]::DoEvents(); Ngu .1 }
Bao "có phim toàn màn hình thì trốn" (-not [U]::Hien((Meo))); $t.Close(); $t.Dispose(); Ngu 1.5; Bao "hết phim thì hiện lại" ([U]::Hien((Meo)))

# tốn máy, rò tài nguyên
$h = $p.Handle.ToInt64(); $p.Refresh(); $g0 = [U]::Gdi($h); $c0 = $p.TotalProcessorTime.TotalSeconds; Ngu 20; $p.Refresh(); $g1 = [U]::Gdi($h); $cpu = ($p.TotalProcessorTime.TotalSeconds - $c0) / 20 * 100
Bao "không rò hình GDI" ($g1 -le $g0 + 5) "$g0 -> $g1"; Bao "nhẹ máy" ($cpu -lt 60) ("{0:n0}% của một nhân, {1:n0} MB" -f $cpu, ($p.PrivateMemorySize64 / 1MB))

# mở lần hai thì gọi mèo chứ không ra thêm con; đóng thì hết sạch
$p2 = Start-Process $Exe -PassThru; [void]$p2.WaitForExit(5000); Bao "mở lần hai không ra thêm mèo" ($p2.HasExited -and -not $p.HasExited)
[U]::Gui([U]::Tim("MeoNhaChinh", $false), 0x10); [void]$p.WaitForExit(5000); Bao "thoát êm" ($p.HasExited -and $p.ExitCode -eq 0)
$loi = "$env:APPDATA\meo-nha-loi.txt"; Bao "không ghi lỗi nào" (-not (Test-Path $loi)) $(if (Test-Path $loi) { (Get-Content $loi -Raw) -replace "\r?\n", ' / ' })
Stop-Process $pn -Force -ErrorAction SilentlyContinue; exit $hong
