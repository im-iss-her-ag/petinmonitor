# Đồ nghề chung của các bài nuôi thử mèo trên Windows thật: cầm chuột thật, mở cửa sổ thật rồi xem mèo có ở đúng chỗ không.
# Các bài khác nạp file này bằng dấu chấm. Cần một màn hình đang mở, đừng đụng chuột lúc chạy. File phải giữ BOM thì PowerShell 5 mới đọc đúng chữ Việt.
param([string]$Exe, [string]$Anh = "anh", [string]$TenHam = "", [int]$TiLe = 100)
$ErrorActionPreference = "Stop"; $ProgressPreference = "SilentlyContinue"; New-Item -ItemType Directory -Force $Anh | Out-Null; $Exe = (Resolve-Path $Exe).Path; $Anh = (Resolve-Path $Anh).Path
Add-Type -AssemblyName System.Drawing, System.Windows.Forms
Add-Type -ReferencedAssemblies System.Drawing, System.Windows.Forms @"
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public struct R { public int L, T, Rt, B; }
[StructLayout(LayoutKind.Sequential)] public struct Khay { public int cb; public IntPtr h; public uint id; public Guid g; }
[StructLayout(LayoutKind.Sequential, CharSet = CharSet.Ansi)] public struct Che { [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)] public string ten; public short a, b, cb, d; public int cot, x, y, xoay, kieu; public short e, f, g, h, i; [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)] public string m; public short n; public int bit, w, c, co, hz, o, p, q, r, s, t, u, v; }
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
  [DllImport("user32")] public static extern bool GetClientRect(IntPtr h, out R r);
  [DllImport("user32")] public static extern bool ClientToScreen(IntPtr h, ref System.Drawing.Point p);
  [DllImport("user32")] public static extern int GetGuiResources(IntPtr p, int k);
  [DllImport("user32")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  [DllImport("user32")] public static extern uint GetWindowThreadProcessId(IntPtr h, out int p);
  [DllImport("user32")] public static extern int GetSystemMetrics(int i);
  [DllImport("user32")] public static extern bool SystemParametersInfo(int a, int b, out R r, int c);
  [DllImport("shcore")] public static extern int GetDpiForMonitor(IntPtr m, int k, out uint x, out uint y);
  [DllImport("user32")] public static extern IntPtr MonitorFromWindow(IntPtr h, uint f);
  [DllImport("user32")] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, IntPtr w, IntPtr l, uint f, uint t, out IntPtr r);
  [DllImport("user32")] public static extern bool GetMenuItemRect(IntPtr h, IntPtr m, uint i, out R r);
  [DllImport("user32")] public static extern int GetMenuItemCount(IntPtr m);
  [DllImport("user32")] public static extern IntPtr GetSubMenu(IntPtr m, int i);
  [DllImport("user32", CharSet = CharSet.Unicode)] public static extern int GetMenuString(IntPtr m, uint i, StringBuilder s, int n, uint f);
  [DllImport("user32")] public static extern void keybd_event(byte k, byte s, uint f, IntPtr e);
  [DllImport("user32")] public static extern bool EnumChildWindows(IntPtr h, D d, IntPtr l);
  [DllImport("user32", CharSet = CharSet.Unicode)] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, IntPtr w, StringBuilder l, uint f, uint t, out IntPtr r);
  [DllImport("user32")] public static extern bool IsWindowEnabled(IntPtr h);
  [DllImport("magnification")] public static extern bool MagInitialize();
  [DllImport("magnification")] public static extern bool MagGetFullscreenColorEffect([Out] float[] m);
  [DllImport("shell32")] public static extern int Shell_NotifyIconGetRect(ref Khay k, out R r);
  [DllImport("user32", CharSet = CharSet.Ansi)] public static extern bool EnumDisplaySettings(string t, int i, ref Che d);
  [DllImport("user32", CharSet = CharSet.Ansi)] public static extern int ChangeDisplaySettings(ref Che d, int f);
  [DllImport("user32")] public static extern int GetDisplayConfigBufferSizes(uint f, out int p, out int m);
  [DllImport("user32")] public static extern int QueryDisplayConfig(uint f, ref int p, [Out] byte[] pa, ref int m, [Out] byte[] ma, IntPtr t);
  [DllImport("user32")] public static extern int DisplayConfigGetDeviceInfo([In, Out] byte[] b);
  [DllImport("user32")] public static extern int DisplayConfigSetDeviceInfo([In, Out] byte[] b);
}
public static class U {
  static IntPtr P(long h) { return new IntPtr(h); }
  static string Ten(IntPtr h) { var s = new StringBuilder(200); W.GetClassName(h, s, 200); return s.ToString(); }
  static R Khung(IntPtr h) { R r; if (W.DwmGetWindowAttribute(h, 9, out r, 16) != 0 || r.Rt <= r.L) W.GetWindowRect(h, out r); return r; }
  static bool Thay(IntPtr h) { int c = 0; W.DwmGetWindowAttribute(h, 14, out c, 4); return c == 0 && W.IsWindowVisible(h); }
  public static double K() { uint x, y; W.GetDpiForMonitor(W.MonitorFromWindow(IntPtr.Zero, 1), 0, out x, out y); return x / 96.0; }
  public static void Dpi() { W.SetProcessDpiAwarenessContext(P(-4)); }
  public static string Lop(long h) { return Ten(P(h)); }
  public static R O(long h) { return Khung(P(h)); }
  public static bool Hien(long h) { return h != 0 && W.IsWindowVisible(P(h)); }
  public static bool TrenHet(long h) { return (W.GetWindowLong(P(h), -20) & 8) != 0; }
  // lớp mèo thứ i: cửa sổ MeoNhaCon không cho chuột xuyên qua
  public static long Meo(int i) { long k = 0; W.EnumWindows((h, l) => { if (Ten(h) == "MeoNhaCon" && (W.GetWindowLong(h, -20) & 0x20) == 0 && W.GetWindowLong(h, -21) == i) k = h.ToInt64(); return true; }, IntPtr.Zero); return k; }
  // đồ vật của các sự kiện đang bày ra; `bam`: chỉ những món bấm vào được
  public static long[] Do(bool bam) { var k = new System.Collections.Generic.List<long>(); W.EnumWindows((h, l) => { if (Ten(h) == "MeoNhaVat" && W.IsWindowVisible(h) && (!bam || (W.GetWindowLong(h, -20) & 0x20) == 0)) k.Add(h.ToInt64()); return true; }, IntPtr.Zero); return k.ToArray(); }
  // mọi cửa sổ đang hiện thuộc một lớp
  public static long[] Ds(string lop) { var k = new System.Collections.Generic.List<long>(); W.EnumWindows((h, l) => { if (Ten(h) == lop && W.IsWindowVisible(h)) k.Add(h.ToInt64()); return true; }, IntPtr.Zero); return k.ToArray(); }
  // phần bên trong của cửa sổ, tính theo màn hình
  public static R Trong(long h) { R r; W.GetClientRect(P(h), out r); var p = new System.Drawing.Point(0, 0); W.ClientToScreen(P(h), ref p); r.L += p.X; r.Rt += p.X; r.T += p.Y; r.B += p.Y; return r; }
  // các ô đang hiện trong bảng mèo: "mã cửa sổ|lớp|bấm được không|chữ trên ô"
  public static string[] Con(long h) { var k = new List<string>(); W.EnumChildWindows(P(h), (c, l) => { if (!W.IsWindowVisible(c)) return true; var s = new StringBuilder(300); IntPtr r; W.SendMessageTimeout(c, 13, new IntPtr(300), s, 0, 2000, out r); k.Add(c.ToInt64() + "|" + Ten(c) + "|" + (W.IsWindowEnabled(c) ? 1 : 0) + "|" + s); return true; }, IntPtr.Zero); return k.ToArray(); }
  // màn hình đang được nhân màu thế nào: đỏ, lục, lam; rỗng là không hỏi được
  public static float[] Mau() { var m = new float[25]; return W.MagInitialize() && W.MagGetFullscreenColorEffect(m) ? new[] { m[0], m[6], m[12] } : new float[0]; }
  public static int DemMeo() { int k = 0; W.EnumWindows((h, l) => { if (Ten(h) == "MeoNhaCon" && (W.GetWindowLong(h, -20) & 0x20) == 0 && W.IsWindowVisible(h)) k++; return true; }, IntPtr.Zero); return k; }
  // cửa sổ dòng lệnh của máy chạy thử choán gần hết màn hình: thu nhỏ hết; hộp thoại báo thiếu file trao đổi: đóng
  public static void Don() { W.EnumWindows((h, l) => { string t = Ten(h); if ((t == "CASCADIA_HOSTING_WINDOW_CLASS" || t == "ConsoleWindowClass") && W.IsWindowVisible(h)) W.ShowWindow(h, 6); if (t == "#32770") W.PostMessage(h, 0x10, IntPtr.Zero, IntPtr.Zero); return true; }, IntPtr.Zero); }
  public static R Man() { R r = new R(); r.Rt = W.GetSystemMetrics(0); r.B = W.GetSystemMetrics(1); return r; }
  public static R Lam() { R r; W.SystemParametersInfo(0x30, 0, out r, 0); return r; }
  // vòng lặp chính của mèo trả lời sau bao nhiêu mili giây, -1 là treo
  public static int DapLai(long h) { var d = System.Diagnostics.Stopwatch.StartNew(); IntPtr r; return W.SendMessageTimeout(P(h), 0, IntPtr.Zero, IntPtr.Zero, 0, 5000, out r) == IntPtr.Zero ? -1 : (int)d.ElapsedMilliseconds; }
  public static bool CoKhay(long h) { var k = new Khay(); k.cb = Marshal.SizeOf(typeof(Khay)); k.h = P(h); k.id = 1; R r; return W.Shell_NotifyIconGetRect(ref k, out r) == 0; }
  // menu đang mở: mã menu, rồi chỗ và chữ của từng mục
  public static long Menu() { long h = Tim("#32768", true); if (h == 0) return 0; IntPtr r; W.SendMessageTimeout(P(h), 0x1E1, IntPtr.Zero, IntPtr.Zero, 0, 2000, out r); return r.ToInt64(); }
  public static int MucSo(long m, string dau) { int n = W.GetMenuItemCount(P(m)); for (int i = 0; i < n; i++) { var s = new StringBuilder(200); W.GetMenuString(P(m), (uint)i, s, 200, 0x400); if (s.ToString().StartsWith(dau)) return i; } return -1; }
  public static R MucO(long m, int i) { R r; W.GetMenuItemRect(IntPtr.Zero, P(m), (uint)i, out r); return r; }
  public static long MucCon(long m, int i) { return W.GetSubMenu(P(m), i).ToInt64(); }
  public static void Phim(params int[] k) { foreach (int q in k) W.keybd_event((byte)q, 0, 0, IntPtr.Zero); Array.Reverse(k); foreach (int q in k) W.keybd_event((byte)q, 0, 2, IntPtr.Zero); }
  public static string CacCo() { var s = new SortedDictionary<int, string>(); var d = new Che(); d.cb = (short)Marshal.SizeOf(typeof(Che)); for (int i = 0; W.EnumDisplaySettings(null, i, ref d); i++) s[d.w * 10000 + d.c] = d.w + "x" + d.c; return string.Join(" ", s.Values); }
  public static int DoiCo(int w, int c) { var d = new Che(); d.cb = (short)Marshal.SizeOf(typeof(Che)); W.EnumDisplaySettings(null, -1, ref d); d.w = w; d.c = c; d.cot = 0x180000; return W.ChangeDisplaySettings(ref d, 0); }
  // cỡ chữ của màn hình, như trong Settings > Display > Scale; đường này Windows không ghi trong tài liệu nhưng chính Settings dùng
  public static string DatTiLe(int phan) {
    int[] nac = { 100, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500 }; int p, m; W.GetDisplayConfigBufferSizes(2, out p, out m); var pa = new byte[p * 72]; var ma = new byte[m * 64]; int e = W.QueryDisplayConfig(2, ref p, pa, ref m, ma, IntPtr.Zero); if (e != 0) return "QueryDisplayConfig " + e;
    var g = new byte[32]; BitConverter.GetBytes(-3).CopyTo(g, 0); BitConverter.GetBytes(32).CopyTo(g, 4); Array.Copy(pa, 0, g, 8, 12); e = W.DisplayConfigGetDeviceInfo(g); if (e != 0) return "đọc " + e;
    int min = BitConverter.ToInt32(g, 20), nay = BitConverter.ToInt32(g, 24), max = BitConverter.ToInt32(g, 28), goc = -min, muon = Array.IndexOf(nac, phan) - goc; if (muon > max) return "màn hình chỉ cho tới " + nac[goc + max] + "%";
    var t = new byte[24]; BitConverter.GetBytes(-4).CopyTo(t, 0); BitConverter.GetBytes(24).CopyTo(t, 4); Array.Copy(pa, 0, t, 8, 12); BitConverter.GetBytes(muon).CopyTo(t, 20); e = W.DisplayConfigSetDeviceInfo(t); return e == 0 ? "" : "đặt " + e; }
  public static long Tim(string lop, bool hien) { long k = 0; W.EnumWindows((h, l) => { if (Ten(h) == lop && (!hien || W.IsWindowVisible(h))) k = h.ToInt64(); return true; }, IntPtr.Zero); return k; }
  public static long Cua(int pid, string dau) { long k = 0; W.EnumWindows((h, l) => { int p; W.GetWindowThreadProcessId(h, out p); if (p == pid && W.IsWindowVisible(h) && Ten(h).StartsWith(dau)) k = h.ToInt64(); return true; }, IntPtr.Zero); return k; }
  // lớp kế bên dưới, bỏ qua cửa sổ ẩn và lớp của mèo
  public static long Duoi(long x) { var h = P(x); for (;;) { h = W.GetWindow(h, 2); if (h == IntPtr.Zero) return 0; if (Thay(h) && Khung(h).Rt > Khung(h).L && !Ten(h).StartsWith("MeoNha")) return h.ToInt64(); } }
  public static string Ke() { var s = new StringBuilder(); W.EnumWindows((h, l) => { if (Thay(h) || Ten(h).StartsWith("MeoNha")) { var r = Khung(h); s.AppendFormat("{0:x} {1} [{2},{3} - {4},{5}] ex={6:x} hien={7}\n", h.ToInt64(), Ten(h), r.L, r.T, r.Rt, r.B, W.GetWindowLong(h, -20), W.IsWindowVisible(h)); } return true; }, IntPtr.Zero); return s.ToString(); }
  public static void Doi(long h, int x, int y) { W.SetWindowPos(P(h), IntPtr.Zero, x, y, 0, 0, 0x15); }
  public static void Dat(long h, int x, int y, int w, int c) { W.SetWindowPos(P(h), IntPtr.Zero, x, y, w, c, 0x10); }
  public static void Show(long h, int c) { W.ShowWindow(P(h), c); }
  public static void Truoc(long h) { W.SetForegroundWindow(P(h)); }
  public static long DangDung() { return W.GetForegroundWindow().ToInt64(); }
  public static void Gui(long h, int m, int l) { W.PostMessage(P(h), (uint)m, IntPtr.Zero, P(l)); }
  public static int Gdi(long p) { return W.GetGuiResources(P(p), 0); }
  public static int User(long p) { return W.GetGuiResources(P(p), 1); }
  public static void Toi(int x, int y) { W.SetCursorPos(x, y); W.mouse_event(1, 0, 0, 0, IntPtr.Zero); }
  public static void Nut(int f) { W.mouse_event((uint)f, 0, 0, 0, IntPtr.Zero); }
}
"@
if ($TiLe -ne 100) { Write-Host "các cỡ màn hình: $([U]::CacCo())"; Write-Host "1920x1080: $([U]::DoiCo(1920, 1080))"; Start-Sleep 3; $l = [U]::DatTiLe($TiLe); if ($l) { Write-Host "::error::HONG không phóng to được màn hình: $l"; exit 98 }; Start-Sleep 5 }
[U]::Dpi()
$hong = 0; $dau = Get-Date; $loi = "$env:APPDATA\meo-nha-loi.txt"; $luu = "$env:APPDATA\meo-nha.json"; $khoa = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
# mỗi bài có dòng `trap { Gay $_ }`: gãy giữa chừng thì để lại manh mối
function Gay($e) { Write-Host "::error::bài thử gãy: $e ($(Split-Path -Leaf $e.InvocationInfo.ScriptName) dòng $($e.InvocationInfo.ScriptLineNumber))"; Write-Host ([U]::Ke()); Chup 'gay'; Nhat-Ky; exit 99 }
function Bao($ten, $dung, $them = "") { if ($dung) { Write-Host "::notice::DAT  $ten $them" } else { $script:hong++; Write-Host "::error::HONG $ten $them"; Write-Host ([U]::Ke()); Chup "hong-$($script:hong)" } }
function Ngu($s) { Start-Sleep -Milliseconds ([int]($s * 1000)) }
function Chup($ten) { $b = [U]::Man(); $i = New-Object Drawing.Bitmap $b.Rt, $b.B; $g = [Drawing.Graphics]::FromImage($i); $g.CopyFromScreen(0, 0, 0, 0, $i.Size); $i.Save("$Anh\$ten.png")
  # in thêm một bản nhỏ vào nhật ký để xem được mà không cần tải kho ảnh
  $n = New-Object Drawing.Bitmap $i, 640, 480; $m = New-Object IO.MemoryStream; $n.Save($m, [Drawing.Imaging.ImageFormat]::Jpeg); Write-Host "ANH $ten $([Convert]::ToBase64String($m.ToArray()))"; $n.Dispose(); $g.Dispose(); $i.Dispose() }
function Nhat-Ky {
  $l = @(Get-Content "$env:APPDATA\meo-nha-loi.txt" -Encoding UTF8 -ErrorAction SilentlyContinue); $l | ForEach-Object { Write-Host "LOI $_" }
  if ($TenHam -and (Test-Path $TenHam)) { $ham = @(Get-Content $TenHam | ForEach-Object { , @([Convert]::ToInt64($_.Substring(0, 16), 16), $_.Substring(19)) })
    foreach ($m in [regex]::Matches(($l -join ' '), '\+([0-9a-f]+)')) { $d = 0x140000000 + [Convert]::ToInt64($m.Groups[1].Value, 16); $a = 0; $b = $ham.Count - 1; while ($a -lt $b) { $g = [int][math]::Ceiling(($a + $b) / 2); if ($ham[$g][0] -le $d) { $a = $g } else { $b = $g - 1 } }; Write-Host "HAM $($m.Value) $($ham[$a][1])" } }
  Get-WinEvent -FilterHashtable @{LogName = 'Application'; StartTime = $dau; ProviderName = 'Application Error', 'Windows Error Reporting', 'SideBySide' } -ErrorAction SilentlyContinue | ForEach-Object { Write-Host "SUCO $($_.Message -replace '\s+', ' ')" } }
function Meo($i = 0) { [U]::Meo($i) }
function Mo($r) { "[$($r.L),$($r.T) - $($r.Rt),$($r.B)]" }
# đáy lớp mèo; hình ôm rộng hơn bàn chân tối đa chừng này
function Chan($i = 0) { ([U]::O((Meo $i))).B }
function Dung-Tren($y, $i = 0) { $d = (Chan $i) - $y; $d -ge -4 * $k -and $d -le 38 * $k }
# chờ tới khi điều kiện đúng, tối đa $s giây
function Cho($s, $dk) { $hanCho = (Get-Date).AddSeconds($s); do { if (& $dk) { return $true }; Ngu .05 } while ((Get-Date) -lt $hanCho); return $false }
# nhấc mèo rồi đưa con trỏ tới x, y, giữ yên cho hết đà rồi mới thả
function Tha-Meo($x, $y, $i0 = 0) {
  for ($lan = 0; $lan -lt 5; $lan++) { $r = [U]::O((Meo $i0)); $cx = [int](($r.L + $r.Rt) / 2); $cy = [int]($r.T + ($r.B - $r.T) * .6); [U]::Toi($cx, $cy); Ngu .15; [U]::Nut(2); Ngu .1
    for ($i = 1; $i -le 30; $i++) { [U]::Toi([int]($cx + ($x - $cx) * $i / 30), [int]($cy + ($y - $cy) * $i / 30)); Ngu .02 }; Ngu .7
    $r = [U]::O((Meo $i0)); if ($x -ge $r.L - 10 * $k -and $x -le $r.Rt + 10 * $k -and [math]::Abs(($r.T + $r.B) / 2 - $y) -lt 120 * $k) { [U]::Nut(4); [U]::Toi($x, 5); return $true }; [U]::Nut(4); Ngu 1 }
  return $false }
# cửa sổ thử chạy ở tiến trình khác để giống ứng dụng thật; $them là mã thêm vào, $f là cửa sổ
$cacCua = @{}
function Mo-Cua($ten, $x, $y, $w, $h, $them = "") {
  $ma = "Add-Type -AssemblyName System.Windows.Forms, System.Drawing; `$f = New-Object Windows.Forms.Form; `$f.Text = '$ten'; `$f.StartPosition = 'Manual'; `$f.AutoScaleMode = 'None'; `$f.SetBounds(50, 50, 400, 300); `$f.BackColor = 'White'; $them; [Windows.Forms.Application]::Run(`$f)"
  $q = Start-Process powershell -ArgumentList '-NoProfile', '-WindowStyle', 'Hidden', '-EncodedCommand', ([Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($ma))) -PassThru; $c = 0
  for ($i = 0; $i -lt 60 -and -not $c; $i++) { Ngu .5; $c = [U]::Cua($q.Id, 'WindowsForms10') }; if (-not $c) { throw "không mở được cửa sổ thử" }
  [U]::Don(); [U]::Dat($c, $x, $y, $w, $h); [U]::Truoc($c); $script:cacCua[$c] = $q; Ngu .4; $c }
function Dong-Cua($c) { [U]::Gui($c, 0x10, 0); Ngu .3 }
# bấm chuột phải ở khay đồng hồ rồi bấm lần lượt các mục có chữ mở đầu như vậy
function Bam-Menu {
  $m = [U]::Lam(); [U]::Toi([int](($m.L + $m.Rt) / 2), [int]($m.B - 30)); [U]::Gui([U]::Tim("MeoNhaChinh", $false), 0x8002, 0x205)
  if (-not (Cho 3 { [U]::Menu() -ne 0 })) { return $false }; Ngu .3; $h = [U]::Menu()
  foreach ($t in $args) { $i = [U]::MucSo($h, $t); if ($i -lt 0) { Write-Host "không có mục $t"; [U]::Phim(27); return $false }; $r = [U]::MucO($h, $i); [U]::Toi([int](($r.L + $r.Rt) / 2), [int](($r.T + $r.B) / 2)); Ngu .2; $c = [U]::MucCon($h, $i); [U]::Nut(2); [U]::Nut(4); Ngu .7; if ($c) { $h = $c } }
  return (Cho 2 { [U]::Menu() -eq 0 }) }
# nhờ con mèo đang chạy làm một việc, như bấm nút trong bảng mèo; tên lệnh xem src/bang.js và dieu-khien.js
function Lam($lenh) { Start-Process $script:Exe -ArgumentList 'lam', "`"$lenh`"" -Wait; Ngu .3 }
# lựa chọn cho bài thử: tắt các trò tự đến và lời nhắc để khỏi bị xen ngang; bài nào cần khác thì tự ghi file trước
$yen = '"nep":"tuy","nhip":"tat","khoa":["sang","doian","nghi","khuya","pin","cuoituan","den"],"mu":"khong"'
# mở kín (/an): không hiện bảng mèo, khỏi che chỗ mèo đứng
function Nuoi { if (-not (Test-Path $luu)) { Set-Content $luu "{$yen}" }; $q = Start-Process $script:Exe -ArgumentList '/an' -PassThru; $null = $q.Handle; [void](Cho 8 { [U]::Hien((Meo)) }); if ($q.HasExited) { Ngu 3; throw ("mèo tự tắt, mã thoát 0x{0:x}" -f $q.ExitCode) }; $q }
function Tat($q) { [U]::Gui([U]::Tim("MeoNhaChinh", $false), 0x10, 0); [void]$q.WaitForExit(5000); $q.HasExited -and $q.ExitCode -eq 0 }
# cuối bài: mèo còn sống, thoát êm, không ghi lỗi
function Xong($q) {
  [U]::Toi(500, 5); Bao "mèo còn sống tới cuối bài" (-not $q.HasExited); Bao "thoát êm" (Tat $q); Bao "không ghi lỗi nào" (-not (Test-Path $loi)) $(if (Test-Path $loi) { (Get-Content $loi -Raw -Encoding UTF8) -replace "\r?\n", ' / ' }); if (Test-Path $loi) { Nhat-Ky }
  foreach ($c in $script:cacCua.Values) { Stop-Process $c -Force -ErrorAction SilentlyContinue }; exit $script:hong }

$k = [U]::K(); $man = [U]::Man(); $lam = [U]::Lam(); $san = $lam.B - 3 * $k
Write-Host "Windows $([Environment]::OSVersion.Version), màn hình $(Mo $man), vùng làm việc $(Mo $lam), phóng $($k * 100)%, explorer: $(@(Get-Process explorer -ErrorAction SilentlyContinue).Count)"
$desk = [Environment]::GetFolderPath('Desktop'); 1..5 | ForEach-Object { New-Item -ItemType Directory -Force "$desk\Thu muc $_" | Out-Null }
[U]::Don(); Ngu 1
