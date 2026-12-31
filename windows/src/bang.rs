//! Cửa sổ "bảng mèo". Mọi thứ bên trong do bang.js (dùng chung với bản Ubuntu) tự vẽ lên một tờ giấy; ở đây chỉ có cái khung: giữ tờ giấy, dán nó lên màn hình, báo chuột, phím, và mở ô gõ chữ thật của Windows khi cần gõ.
//! Giống may.rs: thủ tục cửa sổ không gọi JavaScript, chỉ xếp việc vào hàng.
use crate::may::{Su, may};
use meo_nha::ve::{KHO, ve_manh};
use std::{cell::{Cell, RefCell}, rc::Rc};
use tiny_skia::Pixmap;
use windows::{Win32::{Foundation::*, Graphics::{Dwm::*, Gdi::*}, System::{LibraryLoader::GetModuleHandleW, Registry::*}, UI::{Controls::{Dialogs::*, *}, HiDpi::*, Input::KeyboardAndMouse::*, Shell::{DefSubclassProc, DragAcceptFiles, DragFinish, DragQueryFileW, HDROP, SetWindowSubclass}, WindowsAndMessaging::*}}, core::*};

pub const LOP_BANG: PCWSTR = w!("MeoNhaBang");
const KIEU: WINDOW_STYLE = WINDOW_STYLE(WS_OVERLAPPEDWINDOW.0 | WS_CLIPCHILDREN.0);

/// ô gõ chữ đang mở: cửa sổ, phông, nền
struct Go { h: HWND, phong: HFONT, nen: HBRUSH }
pub struct Bang { h: HWND, k: Cell<f64>, giay: RefCell<Option<Pixmap>>, ban: Cell<bool>, toi: Cell<bool>, tro: Cell<PCWSTR>, trong: Cell<bool>, cam: Cell<bool>, go: RefCell<Option<Go>>, nho: Cell<(i32, i32)> }
thread_local! { static BANG: RefCell<Option<Rc<Bang>>> = const { RefCell::new(None) }; static NOI: Cell<[COLORREF; 16]> = const { Cell::new([COLORREF(0xffffff); 16]) }; }
fn bang() -> Option<Rc<Bang>> { BANG.with(|b| b.try_borrow().ok().and_then(|b| b.clone())) }
pub fn cua() -> Option<HWND> { bang().map(|b| b.h) }
/// bảng đang mở và không bị thu nhỏ
pub fn dang_mo() -> bool { bang().is_some_and(|b| unsafe { IsWindowVisible(b.h).as_bool() && !IsIconic(b.h).as_bool() }) }
/// người dùng đang ở trong bảng, không phải đang làm việc ở cửa sổ khác
pub fn dang_dung() -> bool { bang().is_some_and(|b| unsafe { GetForegroundWindow() } == b.h) }
/// xin vẽ lại; `lay` hỏi có ai xin không rồi quên đi
pub fn ve_lai() { if let Some(b) = bang() { b.ban.set(true) } }
pub fn lay_ban() -> bool { bang().is_some_and(|b| b.ban.replace(false)) }

/// hiện bảng lên trước mặt, chưa có thì dựng; `rong`, `cao`: cỡ lúc mới mở, `nho`: cỡ nhỏ nhất, tính ở độ phóng 100%
pub fn mo(rong: i32, cao: i32, nho: (i32, i32)) { unsafe {
    if bang().is_none() && let Err(e) = tao(rong, cao, nho) { crate::may::ghi_loi(&format!("không mở được bảng mèo: {e}")); return }
    if let Some(b) = bang() { b.ban.set(true); let _ = ShowWindow(b.h, if IsIconic(b.h).as_bool() { SW_RESTORE } else { SW_SHOW }); let _ = SetForegroundWindow(b.h); }
} }
pub fn dong() { if let Some(b) = bang() { lay_chu(); unsafe { let _ = ShowWindow(b.h, SW_HIDE); } *b.giay.borrow_mut() = None; KHO.with(|k| k.borrow_mut().don()) } }
pub fn huy() { lay_chu(); if let Some(b) = BANG.with(|b| b.borrow_mut().take()) { unsafe { let _ = DestroyWindow(b.h); } } }

fn tao(rong: i32, cao: i32, nho: (i32, i32)) -> Result<()> { unsafe {
    let h: HINSTANCE = GetModuleHandleW(None)?.into(); let bieu = |cx, cy| LoadImageW(Some(h), PCWSTR(1 as _), IMAGE_ICON, GetSystemMetrics(cx), GetSystemMetrics(cy), LR_DEFAULTCOLOR).map(|i| HICON(i.0)).unwrap_or_default();
    let c = WNDCLASSEXW { cbSize: size_of::<WNDCLASSEXW>() as u32, lpfnWndProc: Some(tt_bang), hInstance: h, lpszClassName: LOP_BANG, hIcon: bieu(SM_CXICON, SM_CYICON), hIconSm: bieu(SM_CXSMICON, SM_CYSMICON), ..Default::default() }; RegisterClassExW(&c);
    let q = CreateWindowExW(WINDOW_EX_STYLE(0), LOP_BANG, w!("Mèo nhà"), KIEU, CW_USEDEFAULT, CW_USEDEFAULT, 400, 300, None, None, Some(h), None)?;
    let b = Rc::new(Bang { h: q, k: Cell::new(1.), giay: Default::default(), ban: Cell::new(true), toi: Cell::new(false), tro: Cell::new(IDC_ARROW), trong: Default::default(), cam: Default::default(), go: Default::default(), nho: Cell::new(nho) });
    BANG.with(|x| *x.borrow_mut() = Some(b.clone())); b.dat_mau(); DragAcceptFiles(q, true);
    // giữa màn hình đang chứa nó; màn hình thấp thì thu lại cho vừa
    let dpi = GetDpiForWindow(q).max(96); let k = dpi as f64 / 96.; b.k.set(k); let mut i = MONITORINFO { cbSize: size_of::<MONITORINFO>() as u32, ..Default::default() }; let _ = GetMonitorInfoW(MonitorFromWindow(q, MONITOR_DEFAULTTOPRIMARY), &mut i); let l = i.rcWork;
    let (vr, vc) = vien(dpi); let (w, c) = (((rong as f64 * k) as i32 + vr).min(l.right - l.left), ((cao as f64 * k) as i32 + vc).min(l.bottom - l.top));
    let _ = SetWindowPos(q, None, l.left + (l.right - l.left - w) / 2, l.top + ((l.bottom - l.top - c) as f64 * 0.42) as i32, w, c, SWP_NOZORDER | SWP_NOACTIVATE); Ok(())
} }
fn dan_giay(dc: HDC, p: &Pixmap, x: i32, y: i32) { let (w, h) = (p.width() as i32, p.height() as i32);
    let bi = BITMAPINFO { bmiHeader: BITMAPINFOHEADER { biSize: size_of::<BITMAPINFOHEADER>() as u32, biWidth: w, biHeight: -h, biPlanes: 1, biBitCount: 32, biCompression: BI_RGB.0, ..Default::default() }, ..Default::default() };
    unsafe { SetDIBitsToDevice(dc, x, y, w as u32, h as u32, 0, 0, 0, h as u32, p.data().as_ptr() as _, &bi, DIB_RGB_COLORS); } }
/// phần viền và thanh tên thêm vào bề ngang, bề cao
fn vien(dpi: u32) -> (i32, i32) { let mut v = RECT::default(); unsafe { let _ = AdjustWindowRectExForDpi(&mut v, KIEU, false, WINDOW_EX_STYLE(0), dpi); } (v.right - v.left, v.bottom - v.top) }
/// Windows đang để ứng dụng nền tối không
fn nen_toi() -> bool { let (mut v, mut n) = (1u32, 4u32); unsafe { RegGetValueW(HKEY_CURRENT_USER, w!("Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize"), w!("AppsUseLightTheme"), RRF_RT_REG_DWORD, None, Some(&mut v as *mut u32 as _), Some(&mut n)) }.is_ok() && v == 0 }

/// Windows vừa đổi nền sáng tối thì đổi theo. Lời báo WM_SETTINGCHANGE có khi tới sớm hơn lúc lựa chọn mới được ghi xong, nên bảng còn tự hỏi lại mỗi giây
pub fn ngo_nen() { if let Some(b) = bang() && nen_toi() != b.toi.get() { b.dat_mau() } }

impl Bang {
    /// thanh tên cửa sổ cùng màu với cột bên trái của bảng (Windows 11); máy cũ hơn thì ít nhất cũng sáng tối cho khớp
    fn dat_mau(&self) { let t = nen_toi(); self.toi.set(t); self.ban.set(true); let dat = |a: DWMWINDOWATTRIBUTE, v: u32| unsafe { let _ = DwmSetWindowAttribute(self.h, a, &v as *const u32 as _, 4); }; dat(DWMWA_USE_IMMERSIVE_DARK_MODE, t as u32); dat(DWMWA_CAPTION_COLOR, if t { 0x1e1510 } else { 0xf3e7db }) }
    fn co(&self) -> (i32, i32) { let mut r = RECT::default(); unsafe { let _ = GetClientRect(self.h, &mut r); } (r.right, r.bottom) }
    fn dan(&self, dc: HDC) { if let Some(p) = self.giay.borrow().as_ref() { dan_giay(dc, p, 0, 0) } }
    fn doi_tro(&self) { unsafe { if let Ok(c) = LoadCursorW(None, self.tro.get()) { SetCursor(Some(c)); } } }
}
/// đưa tờ giấy cho `f` vẽ tiếp rồi dán lên cửa sổ. `f` nhận tờ giấy, góc của nó trong bảng, bề ngang, bề cao của bảng, độ phóng, nền tối hay không.
/// `hoi`: lần này chỉ cần vẽ lại ô nào (x, y, ngang, cao); có thì `f` chỉ nhận đúng mảnh giấy đó, khỏi phải lo cả bảng. Tham số cuối của `hoi`: tờ giấy mới tinh, phải vẽ hết
pub fn ve<R>(hoi: impl FnOnce(f64, f64, f64, bool, bool) -> Option<Vec<f64>>, f: impl FnOnce(Pixmap, (i32, i32), f64, f64, f64, bool) -> (Pixmap, R)) -> Option<R> {
    let b = bang()?; let (w, h) = b.co(); if w < 1 || h < 1 { return None } let k = b.k.get(); let cu = b.giay.borrow_mut().take().filter(|p| (p.width() as i32, p.height() as i32) == (w, h)); let co = cu.is_some(); let p = match cu { Some(p) => p, None => Pixmap::new(w as u32, h as u32)? }; let (rw, rh, t) = (w as f64 / k, h as f64 / k, b.toi.get());
    let (p, manh, r) = ve_manh(p, k, hoi(rw, rh, k, t, !co).filter(|_| co), |p, goc| f(p, goc, rw, rh, k, t)); *b.giay.borrow_mut() = Some(p);
    unsafe { let dc = GetDC(Some(b.h)); match manh { Some((g, x, y)) => dan_giay(dc, &g, x, y), None => b.dan(dc) } ReleaseDC(Some(b.h), dc); } Some(r)
}
/// hình con trỏ: tay, nam, keo, cam, chu, hay trống
pub fn tro(k: String) { let Some(b) = bang() else { return }; b.tro.set(match k.as_str() { "tay" | "nam" => IDC_HAND, "keo" => IDC_SIZEWE, "cam" => IDC_SIZEALL, "chu" => IDC_IBEAM, _ => IDC_ARROW }); if b.trong.get() { b.doi_tro() } }

/* ======================== ô gõ chữ ======================== */
/// mở một ô gõ thật của Windows ngay trên ô đã vẽ, nên bộ gõ tiếng Việt nào cũng dùng được
pub fn nhap(x: f64, y: f64, w: f64, h: f64, chu: String, goi: String, dai: i32) { lay_chu(); let Some(b) = bang() else { return }; let k = b.k.get(); let px = |v: f64| (v * k).round() as i32; let r = |s: &str| s.encode_utf16().chain([0]).collect::<Vec<u16>>(); let (chu, goi) = (r(&chu), r(&goi));
    unsafe {
        let phong = CreateFontW(-px(13.), 0, 0, 0, 400, 0, 0, 0, DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS, CLEARTYPE_QUALITY, 0, w!("Segoe UI")); let cao = px(18.);
        let Ok(q) = CreateWindowExW(WINDOW_EX_STYLE(0), w!("EDIT"), PCWSTR(chu.as_ptr()), WS_CHILD | WS_VISIBLE | WINDOW_STYLE(ES_AUTOHSCROLL as u32), px(x + 11.), px(y) + (px(h) - cao) / 2, px(w - 22.), cao, Some(b.h), None, None, None) else { return };
        SendMessageW(q, WM_SETFONT, Some(WPARAM(phong.0 as usize)), Some(LPARAM(0))); SendMessageW(q, EM_SETLIMITTEXT, Some(WPARAM(dai.max(1) as usize)), None); SendMessageW(q, EM_SETCUEBANNER, Some(WPARAM(1)), Some(LPARAM(goi.as_ptr() as isize))); SendMessageW(q, EM_SETSEL, Some(WPARAM(0)), Some(LPARAM(-1)));
        *b.go.borrow_mut() = Some(Go { h: q, phong, nen: CreateSolidBrush(COLORREF(if b.toi.get() { 0x46352a } else { 0xfaf4ee })) }); let _ = SetWindowSubclass(q, Some(tt_go), 1, 0); let _ = SetFocus(Some(q));
    } }
/// đóng ô gõ, trả về chữ trong đó; không có ô nào đang mở thì None
pub fn lay_chu() -> Option<String> { let b = bang()?; let g = b.go.borrow_mut().take()?; unsafe { let mut s = [0u16; 512]; let n = GetWindowTextW(g.h, &mut s) as usize; if GetFocus() == g.h { let _ = SetFocus(Some(b.h)); } let _ = DestroyWindow(g.h); let _ = DeleteObject(g.phong.into()); let _ = DeleteObject(g.nen.into()); Some(String::from_utf16_lossy(&s[..n]).trim().to_string()) } }
/// Enter, Tab, bấm ra ngoài là nhận chữ; Escape là thôi
unsafe extern "system" fn tt_go(h: HWND, tin: u32, w: WPARAM, l: LPARAM, _: usize, _: usize) -> LRESULT { unsafe {
    let xong = |nhan| may().su.borrow_mut().push_back(Su::BangGo(nhan));
    match tin {
        WM_KEYDOWN if [VK_RETURN.0, VK_TAB.0].contains(&(w.0 as u16)) => { xong(true); LRESULT(0) }
        WM_KEYDOWN if w.0 as u16 == VK_ESCAPE.0 => { xong(false); LRESULT(0) }
        WM_CHAR if [9, 13, 27].contains(&w.0) => LRESULT(0), // không thì Windows kêu một tiếng
        WM_KILLFOCUS => { xong(true); DefSubclassProc(h, tin, w, l) }
        _ => DefSubclassProc(h, tin, w, l),
    }
} }

/// hộp chọn màu của Windows; trong lúc nó mở mèo vẫn cử động nhờ đồng hồ, xem `May::song`
pub fn chon_mau(mau: &str) -> Option<String> { unsafe {
    let b = bang()?; let c = u32::from_str_radix(mau.trim_start_matches('#'), 16).unwrap_or(0xffffff); let dao = |c: u32| (c & 0xff) << 16 | c & 0xff00 | c >> 16 & 0xff; let mut noi = NOI.get();
    let mut q = CHOOSECOLORW { lStructSize: size_of::<CHOOSECOLORW>() as u32, hwndOwner: b.h, rgbResult: COLORREF(dao(c)), lpCustColors: noi.as_mut_ptr(), Flags: CC_RGBINIT | CC_FULLOPEN | CC_ANYCOLOR, ..Default::default() };
    let m = may(); m.song(true); let ok = ChooseColorW(&mut q).as_bool(); m.song(false); NOI.set(noi); ok.then(|| format!("#{:06x}", dao(q.rgbResult.0)))
} }

/* ======================== hộp chọn tệp, tệp thả vào ======================== */
fn hop_tep(loc: &str, ten: &str, co: OPEN_FILENAME_FLAGS, luu: bool) -> Option<Vec<u16>> { let b = bang()?; let r = |s: &str| s.encode_utf16().chain([0]).collect::<Vec<u16>>(); let (loc, duoi) = (r(loc), r("meodo")); let mut d = vec![0u16; 32768]; for (a, b) in d.iter_mut().zip(r(ten)) { *a = b }
    let mut q = OPENFILENAMEW { lStructSize: size_of::<OPENFILENAMEW>() as u32, hwndOwner: b.h, lpstrFilter: PCWSTR(loc.as_ptr()), lpstrFile: PWSTR(d.as_mut_ptr()), nMaxFile: d.len() as u32, lpstrDefExt: if luu { PCWSTR(duoi.as_ptr()) } else { PCWSTR::null() }, Flags: OFN_EXPLORER | OFN_NOCHANGEDIR | OFN_HIDEREADONLY | co, ..Default::default() };
    let m = may(); m.song(true); let ok = unsafe { if luu { GetSaveFileNameW(&mut q) } else { GetOpenFileNameW(&mut q) } }.as_bool(); m.song(false); ok.then_some(d)
}
/// người dùng chọn một bộ đồ, hay mấy tấm hình
pub fn chon_tep(hinh: bool) -> Vec<String> {
    let d = if hinh { hop_tep("Hình\0*.png;*.jpg;*.jpeg;*.jfif;*.webp;*.bmp;*.gif;*.tif;*.tiff;*.heic;*.ico\0Mọi tệp\0*.*\0", "", OFN_FILEMUSTEXIST | OFN_ALLOWMULTISELECT, false) } else { hop_tep("Bộ đồ của mèo\0*.meodo\0", "", OFN_FILEMUSTEXIST, false) }; let Some(d) = d else { return vec![] };
    // chọn nhiều tệp thì Windows trả về thư mục trước, rồi tới tên từng tệp
    let mut l: Vec<String> = d.split(|c| *c == 0).take_while(|s| !s.is_empty()).map(String::from_utf16_lossy).collect(); if l.len() < 2 { return l } let g = std::path::PathBuf::from(l.remove(0)); l.into_iter().map(|t| g.join(t).to_string_lossy().into_owned()).collect()
}
/// None: người dùng thôi không lưu; không thì lưu được hay không
pub fn luu_tep(ten: &str, chu: &str) -> Option<bool> { let d = hop_tep("Bộ đồ của mèo\0*.meodo\0", ten, OFN_OVERWRITEPROMPT | OFN_PATHMUSTEXIST, true)?; let n = d.iter().position(|c| *c == 0)?; Some(std::fs::write(String::from_utf16_lossy(&d[..n]), chu).is_ok()) }
fn tep_tha(h: HDROP) -> Vec<String> { unsafe { let n = DragQueryFileW(h, u32::MAX, None).min(20); let l = (0..n).map(|i| { let mut s = vec![0u16; DragQueryFileW(h, i, None) as usize + 1]; let n = DragQueryFileW(h, i, Some(&mut s)) as usize; String::from_utf16_lossy(&s[..n]) }).collect(); DragFinish(h); l } }

/// chuột làm gì trong bảng, xem `chuotBang` trong nha.js
pub const DI: u8 = 0; pub const XUONG: u8 = 1; pub const LEN: u8 = 2; pub const RA: u8 = 3; pub const HUY: u8 = 4; pub const LAN: u8 = 5;
unsafe extern "system" fn tt_bang(h: HWND, tin: u32, w: WPARAM, l: LPARAM) -> LRESULT { unsafe {
    let goc = || DefWindowProcW(h, tin, w, l); let Some(b) = bang().filter(|b| b.h == h) else { return goc() }; let m = may(); let k = b.k.get();
    let them = |s| m.su.borrow_mut().push_back(s); let cho = || ((l.0 & 0xffff) as i16 as f64 / k, (l.0 >> 16 & 0xffff) as i16 as f64 / k); let chuot = |v: u8| { let (x, y) = cho(); them(Su::BangChuot(v, x, y)) };
    match tin {
        WM_ERASEBKGND => LRESULT(1),
        WM_PAINT => { let mut p = PAINTSTRUCT::default(); let dc = BeginPaint(h, &mut p); b.dan(dc); let _ = EndPaint(h, &p); LRESULT(0) }
        WM_SIZE => { b.ban.set(true); LRESULT(0) }
        WM_GETMINMAXINFO => { let i = &mut *(l.0 as *mut MINMAXINFO); let dpi = GetDpiForWindow(h).max(96); let (vr, vc) = vien(dpi); let (r, c) = b.nho.get(); i.ptMinTrackSize = POINT { x: r * dpi as i32 / 96 + vr, y: c * dpi as i32 / 96 + vc }; LRESULT(0) }
        WM_MOUSEMOVE => {
            if !b.trong.replace(true) { let _ = TrackMouseEvent(&mut TRACKMOUSEEVENT { cbSize: size_of::<TRACKMOUSEEVENT>() as u32, dwFlags: TME_LEAVE, hwndTrack: h, dwHoverTime: 0 }); }
            let mut s = m.su.borrow_mut(); if matches!(s.back(), Some(Su::BangChuot(DI, ..))) { s.pop_back(); } let (x, y) = cho(); s.push_back(Su::BangChuot(DI, x, y)); LRESULT(0) }
        WM_LBUTTONDOWN => { let _ = SetFocus(Some(h)); SetCapture(h); b.cam.set(true); chuot(XUONG); LRESULT(0) }
        WM_LBUTTONUP => { if b.cam.replace(false) { chuot(LEN); let _ = ReleaseCapture(); } LRESULT(0) }
        WM_CAPTURECHANGED => { if b.cam.replace(false) { them(Su::BangChuot(HUY, 0., 0.)) } LRESULT(0) } // cửa sổ khác nhảy ra giành chuột
        WM_MOUSELEAVE => { b.trong.set(false); them(Su::BangChuot(RA, 0., 0.)); LRESULT(0) }
        WM_MOUSEWHEEL => { them(Su::BangChuot(LAN, 0., -((w.0 >> 16) as i16 as f64) / 120. * 70.)); LRESULT(0) }
        WM_SETCURSOR if l.0 & 0xffff == HTCLIENT as isize => { b.doi_tro(); LRESULT(1) }
        WM_KEYDOWN => { let giu = |v: VIRTUAL_KEY| GetKeyState(v.0 as i32) < 0; let t = match VIRTUAL_KEY(w.0 as u16) { VK_TAB => if giu(VK_SHIFT) { "STab" } else { "Tab" }, VK_RETURN | VK_SPACE => "Enter", VK_LEFT => "Left", VK_RIGHT => "Right", VK_UP => "Up", VK_DOWN => "Down", VK_PRIOR => "PageUp", VK_NEXT => "PageDown", VK_HOME => "Home", VK_END => "End", VK_ESCAPE => "Escape", VK_DELETE => "Delete", _ => return goc() };
            if !giu(VK_CONTROL) { them(Su::BangPhim(t)) } LRESULT(0) }
        WM_CTLCOLOREDIT => { let g = b.go.borrow(); let Some(g) = g.as_ref() else { return goc() }; let dc = HDC(w.0 as _); let t = b.toi.get(); SetBkColor(dc, COLORREF(if t { 0x46352a } else { 0xfaf4ee })); SetTextColor(dc, COLORREF(if t { 0xfaf2ed } else { 0x472d1f })); LRESULT(g.nen.0 as isize) }
        WM_SETTINGCHANGE => { ngo_nen(); LRESULT(0) }
        WM_DROPFILES => { them(Su::BangTep(tep_tha(HDROP(w.0 as _)), true)); LRESULT(0) }
        // đang kéo cửa sổ thì Windows giữ vòng lặp chính, nhờ đồng hồ cho mèo cử động tiếp
        WM_ENTERSIZEMOVE => { m.song(true); LRESULT(0) }
        WM_EXITSIZEMOVE => { m.song(false); LRESULT(0) }
        WM_DPICHANGED => { let r = &*(l.0 as *const RECT); b.k.set((w.0 & 0xffff) as f64 / 96.); KHO.with(|k| k.borrow_mut().don()); let _ = SetWindowPos(h, None, r.left, r.top, r.right - r.left, r.bottom - r.top, SWP_NOZORDER | SWP_NOACTIVATE); b.ban.set(true); LRESULT(0) }
        WM_CLOSE => { them(Su::BangDong); LRESULT(0) } // đang may dở thì bảng còn hỏi đã, xem muonDong trong bang.js
        _ => goc(),
    }
} }
