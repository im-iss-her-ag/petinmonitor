//! Mọi thứ của Windows mà mèo cần: lớp hình trong suốt, danh sách cửa sổ, chuột, menu ở khay đồng hồ. JavaScript gọi qua đối tượng `may`.
//! Thủ tục cửa sổ không bao giờ gọi JavaScript: nó chỉ xếp việc vào hàng (`Su`), vòng lặp chính lấy ra làm sau. Nhờ vậy không bị gọi lồng nhau.
use crate::{tu, viec::{self, Tho}};
use meo_nha::{ghep::Mon, ve::{Chu, KHO, cat_hinh, ve_js, ve_lop, ve_tiep}};
use rquickjs::{Array, Ctx, Function, Object, Result as Kq, Value};
use std::{cell::{Cell, RefCell}, collections::{HashMap, VecDeque}, time::{Duration, Instant}, ffi::c_void, path::PathBuf, rc::Rc};
use tiny_skia::Pixmap;
use windows::{Win32::{Foundation::*, Graphics::{Dwm::*, Gdi::*}, Media::Audio::{Endpoints::*, *}, System::{Com::*, DataExchange::*, LibraryLoader::*, Memory::*, Ole::*, Power::*, Registry::*, SystemInformation::*}, UI::{HiDpi::*, Input::KeyboardAndMouse::*, Shell::*, WindowsAndMessaging::*}}, core::*};

pub const LOP_CHINH: PCWSTR = w!("MeoNhaChinh");
const LOP_CON: PCWSTR = w!("MeoNhaCon");
const LOP_VAT: PCWSTR = w!("MeoNhaVat"); // đồ vật của các sự kiện: bóng, hộp, đĩa bay...
const LOP_MON: PCWSTR = w!("MeoNhaMon"); // đồ bày trên sàn: cây Tết, nồi bánh, bát ăn...
pub const TIN_XONG: u32 = WM_APP + 1; // thợ nền làm xong việc
const TIN_KHAY: u32 = WM_APP + 2;
pub const TIN_GOI: u32 = WM_APP + 3; // mở exe lần nữa: gọi mèo ra
pub const TIN_NHAC: usize = 0x6d656f; // dấu riêng của lời nhắc và của lệnh gửi qua WM_COPYDATA
pub const TIN_LAM: usize = 0x6d6570;
const TEN_KHOA: PCWSTR = w!("Software\\Microsoft\\Windows\\CurrentVersion\\Run");

/// việc chờ vòng lặp chính làm
pub enum Su { Nhan(i32, POINT), Luot(i32), Tha(i32, POINT), Bam(i32), Menu, Goi, Khung, /// mở bảng mèo
    Bang, /// một lệnh trong dieu-khien.js, kèm chữ nếu có
    Chon(String, Option<String>), /// trong bảng mèo: chuột (việc gì, x, y), phím, ô gõ vừa đóng (có nhận chữ không), mở hộp chọn màu với màu đang dùng
    BangChuot(u8, f64, f64), BangPhim(&'static str), BangGo(bool), BangMau(String), /// mở hộp chọn hình (hay chọn bộ đồ), hộp lưu tệp với tên và nội dung; mấy tệp vừa chọn hay vừa thả vào bảng; bấm nút đóng
    MoTep(bool), LuuTep(String, String), BangTep(Vec<String>, bool), BangDong }

struct Lop { con: HWND, fx: HWND, cho: Cell<(i32, i32)>, hien: Cell<bool>, hien_fx: Cell<bool>, hong: Cell<u32> }
/// một món đồ bày: cửa sổ, các lớp hình, ảnh đang hiện và chỗ của nó
struct MonCua { h: HWND, mon: Mon, ra: Option<(Pixmap, i32, i32)>, cho: (i32, i32), mo: u8, xuyen: bool, hien: bool }
pub struct May {
    pub chinh: HWND, k: Cell<f64>, lop: RefCell<Vec<Option<Lop>>>, pub su: RefCell<VecDeque<Su>>, pub thoat: Cell<bool>, chu: Option<Rc<Chu>>, pub tho: Tho,
    ao: Option<IVirtualDesktopManager>, khay_lai: u32, bieu: HICON, vat: RefCell<HashMap<i32, (HWND, (i32, i32))>>, tai: RefCell<(Option<IAudioMeterInformation>, Option<Instant>, f64)>, mon: RefCell<HashMap<i32, MonCua>>, am: crate::am::Am, dem: Cell<i32>,
    bong: Cell<&'static str>, // bấm vào lời nhắn ở khay thì làm lệnh gì
    vang: std::cell::OnceCell<Option<DoiMau>>,
}
thread_local! { static MAY: RefCell<Option<Rc<May>>> = const { RefCell::new(None) }; }
pub fn may() -> Rc<May> { MAY.with(|m| m.borrow().clone().expect("chưa dựng máy")) }

/* ======================== dựng ======================== */
pub fn dung() -> Result<Rc<May>> { unsafe {
    let h: HINSTANCE = GetModuleHandleW(None)?.into();
    let c = WNDCLASSW { lpfnWndProc: Some(tt_chinh), hInstance: h, lpszClassName: LOP_CHINH, ..Default::default() }; RegisterClassW(&c);
    let c = WNDCLASSW { lpfnWndProc: Some(tt_con), hInstance: h, lpszClassName: LOP_CON, hCursor: LoadCursorW(None, IDC_HAND)?, ..Default::default() }; RegisterClassW(&c);
    let c = WNDCLASSW { lpfnWndProc: Some(tt_vat), hInstance: h, lpszClassName: LOP_VAT, hCursor: LoadCursorW(None, IDC_HAND)?, ..Default::default() }; RegisterClassW(&c); RegisterClassW(&WNDCLASSW { lpszClassName: LOP_MON, ..c });
    let chinh = CreateWindowExW(WS_EX_TOOLWINDOW, LOP_CHINH, w!("Mèo nhà"), WS_POPUP, 0, 0, 0, 0, None, None, Some(h), None)?;
    let phong = PathBuf::from(std::env::var_os("SystemRoot").unwrap_or("C:\\Windows".into())).join("Fonts");
    let chu = Chu::doc(&["segoeuib.ttf", "arialbd.ttf", "tahomabd.ttf"].map(|f| phong.join(f)), &["segoeui.ttf", "arial.ttf", "tahoma.ttf"].map(|f| phong.join(f)), &["timesbd.ttf", "georgiab.ttf", "cambriab.ttf"].map(|f| phong.join(f)));
    let bieu = LoadImageW(Some(h), PCWSTR(1 as _), IMAGE_ICON, GetSystemMetrics(SM_CXSMICON), GetSystemMetrics(SM_CYSMICON), LR_DEFAULTCOLOR).map(|i| HICON(i.0)).unwrap_or_default();
    let m = Rc::new(May { chinh, k: Cell::new(1.), lop: RefCell::new(vec![]), su: Default::default(), thoat: Cell::new(false), chu, tho: Tho::moi(chinh), ao: CoCreateInstance(&VirtualDesktopManager, None, CLSCTX_INPROC_SERVER).ok(), khay_lai: RegisterWindowMessageW(w!("TaskbarCreated")), bieu, vat: Default::default(), tai: Default::default(), mon: Default::default(), am: crate::am::Am::moi(), dem: Cell::new(0), bong: Cell::new("moanh"), vang: Default::default() });
    MAY.with(|q| *q.borrow_mut() = Some(m.clone())); m.khay(true); sua_tu_chay(); Ok(m)
} }

unsafe extern "system" fn tt_chinh(h: HWND, tin: u32, w: WPARAM, l: LPARAM) -> LRESULT {
    let m = MAY.with(|m| m.try_borrow().ok().and_then(|m| m.clone())); let Some(m) = m else { return unsafe { DefWindowProcW(h, tin, w, l) } };
    let them = |s| m.su.borrow_mut().push_back(s);
    match tin {
        TIN_KHAY => { match l.0 as u32 { WM_LBUTTONUP | NIN_BALLOONUSERCLICK => them(if l.0 as u32 == WM_LBUTTONUP { Su::Bang } else { Su::Chon(m.bong.get().into(), None) }), WM_RBUTTONUP => them(Su::Menu), _ => {} } }
        TIN_GOI => them(Su::Goi),
        // meo-nha.exe nhac "lời", meo-nha.exe lam "lệnh": tiến trình kia gửi chữ sang
        WM_COPYDATA => { let c = unsafe { &*(l.0 as *const COPYDATASTRUCT) }; if !matches!(c.dwData, TIN_NHAC | TIN_LAM) || c.cbData > 2048 { return LRESULT(0) }
            let s = if c.cbData < 2 { vec![] } else { unsafe { std::slice::from_raw_parts(c.lpData as *const u8, c.cbData as usize) }.chunks_exact(2).map(|q| u16::from_le_bytes([q[0], q[1]])).collect::<Vec<u16>>() }; let s = String::from_utf16_lossy(&s); them(if c.dwData == TIN_LAM { Su::Chon(s, None) } else { Su::Chon("hen 0.01".into(), Some(s)) }); return LRESULT(1) }
        TIN_XONG => {} // chỉ để đánh thức vòng lặp
        WM_TIMER => { them(Su::Khung); crate::lam_viec() } // chỉ có khi Windows đang giữ vòng lặp chính, xem `song`
        WM_CLOSE | WM_ENDSESSION => m.thoat.set(true),
        t if t == m.khay_lai => m.khay(true), // Explorer vừa chạy lại
        _ => return unsafe { DefWindowProcW(h, tin, w, l) },
    }
    LRESULT(0)
}
unsafe extern "system" fn tt_con(h: HWND, tin: u32, w: WPARAM, l: LPARAM) -> LRESULT { unsafe {
    let m = MAY.with(|m| m.try_borrow().ok().and_then(|m| m.clone())); let Some(m) = m else { return DefWindowProcW(h, tin, w, l) };
    let i = GetWindowLongPtrW(h, GWLP_USERDATA) as i32; let them = |s| m.su.borrow_mut().push_back(s);
    // con trỏ ở đâu đúng lúc bấm hay thả: tới khi làm tới việc này thì nó có thể đã đi xa rồi
    let luc = || { let p = GetMessagePos(); POINT { x: p as i16 as i32, y: (p >> 16) as i16 as i32 } };
    match tin {
        WM_MOUSEACTIVATE => return LRESULT(MA_NOACTIVATE as _), // bấm vào mèo không cướp bàn phím của cửa sổ đang dùng
        WM_LBUTTONDOWN => { SetCapture(h); if let Ok(c) = LoadCursorW(None, IDC_SIZEALL) { SetCursor(Some(c)); } them(Su::Nhan(i, luc())) }
        WM_MOUSEMOVE => { if !matches!(m.su.borrow().back(), Some(Su::Luot(j)) if *j == i) { them(Su::Luot(i)) } }
        WM_LBUTTONUP => { them(Su::Tha(i, luc())); let _ = ReleaseCapture(); }
        WM_CAPTURECHANGED => { let mut p = POINT::default(); let _ = GetCursorPos(&mut p); them(Su::Tha(i, p)) } // bị giành mất chuột cũng coi như thả tay
        WM_RBUTTONUP => them(Su::Menu),
        WM_DPICHANGED => {} // hình đã tính theo màn hình chính, không để Windows tự đổi cỡ
        _ => return DefWindowProcW(h, tin, w, l),
    }
    LRESULT(0)
} }

unsafe extern "system" fn tt_vat(h: HWND, tin: u32, w: WPARAM, l: LPARAM) -> LRESULT { unsafe {
    match tin {
        WM_MOUSEACTIVATE => LRESULT(MA_NOACTIVATE as _),
        WM_LBUTTONDOWN => { if let Some(m) = MAY.with(|m| m.try_borrow().ok().and_then(|m| m.clone())) { m.su.borrow_mut().push_back(Su::Bam(GetWindowLongPtrW(h, GWLP_USERDATA) as i32)) } LRESULT(0) }
        WM_DPICHANGED => LRESULT(0),
        _ => DefWindowProcW(h, tin, w, l),
    }
} }

impl May {
    fn khay(&self, co: bool) { unsafe {
        let mut n = NOTIFYICONDATAW { cbSize: size_of::<NOTIFYICONDATAW>() as u32, hWnd: self.chinh, uID: 1, uFlags: NIF_ICON | NIF_MESSAGE | NIF_TIP, uCallbackMessage: TIN_KHAY, hIcon: self.bieu, ..Default::default() };
        for (a, b) in n.szTip.iter_mut().zip("Mèo nhà".encode_utf16()) { *a = b }
        let _ = Shell_NotifyIconW(if co { NIM_ADD } else { NIM_DELETE }, &n);
    } }
    pub fn don(&self) { self.khay(false); for l in self.lop.borrow_mut().drain(..).flatten() { dep(&l) } for (_, v) in self.vat.borrow_mut().drain() { unsafe { let _ = DestroyWindow(v.0); } } for (_, v) in self.mon.borrow_mut().drain() { unsafe { let _ = DestroyWindow(v.h); } } crate::bang::huy() }
    pub fn k(&self) -> f64 { self.k.get() }
    pub fn chu(&self) -> Option<Rc<Chu>> { self.chu.clone() }
    /// menu, hộp chọn màu, đang kéo cửa sổ: vòng lặp chính bị Windows giữ, nhờ đồng hồ này mà mèo vẫn cử động
    pub fn song(&self, co: bool) { let n = self.dem.get() + if co { 1 } else { -1 }; self.dem.set(n.max(0)); unsafe { if n > 0 { SetTimer(Some(self.chinh), 1, 15, None); } else { let _ = KillTimer(Some(self.chinh), 1); } } }
    /// chữ hiện ra khi rê chuột vào hình mèo ở khay đồng hồ
    fn khay_chu(&self, t: &str) { unsafe { let mut n = NOTIFYICONDATAW { cbSize: size_of::<NOTIFYICONDATAW>() as u32, hWnd: self.chinh, uID: 1, uFlags: NIF_TIP, ..Default::default() }; for (a, b) in n.szTip.iter_mut().take(127).zip(t.encode_utf16()) { *a = b } let _ = Shell_NotifyIconW(NIM_MODIFY, &n); } }
    /// lời nhắn ở khay đồng hồ
    fn nhan_tin(&self, dau: &str, chu: &str, bam: &'static str) { unsafe { self.bong.set(bam);
        let mut n = NOTIFYICONDATAW { cbSize: size_of::<NOTIFYICONDATAW>() as u32, hWnd: self.chinh, uID: 1, uFlags: NIF_INFO, dwInfoFlags: NIIF_USER | NIIF_NOSOUND, ..Default::default() };
        for (a, b) in n.szInfoTitle.iter_mut().take(63).zip(dau.encode_utf16()) { *a = b } for (a, b) in n.szInfo.iter_mut().take(255).zip(chu.encode_utf16()) { *a = b } let _ = Shell_NotifyIconW(NIM_MODIFY, &n);
    } }
    /// chỗ con trỏ, đã đổi ra điểm ảnh lô-gic
    pub fn chuot(&self) -> (f64, f64) { let mut p = POINT::default(); unsafe { let _ = GetCursorPos(&mut p); } (p.x as f64 / self.k(), p.y as f64 / self.k()) }
    fn lop<R>(&self, i: usize, f: impl FnOnce(&Lop) -> R) -> Option<R> {
        let mut v = self.lop.borrow_mut(); while v.len() <= i { v.push(None) }
        if v[i].is_none() { v[i] = tao_lop(i).ok() }
        let l = v[i].as_ref()?; let l = Lop { con: l.con, fx: l.fx, cho: l.cho.clone(), hien: l.hien.clone(), hien_fx: l.hien_fx.clone(), hong: l.hong.clone() }; drop(v); // nhả ra trước khi gọi Windows
        let r = f(&l); if let Some(Some(q)) = self.lop.borrow().get(i) { q.cho.set(l.cho.get()); q.hien.set(l.hien.get()); q.hien_fx.set(l.hien_fx.get()); q.hong.set(l.hong.get()) } Some(r)
    }

    /* ---------- menu ---------- */
    /// hiện menu, trả về mã của mục được bấm
    pub fn menu(&self, muc: Vec<Muc>) -> Option<String> { unsafe {
        let mut ma = vec![]; let mut anh = vec![]; let m = dung_menu(muc, &mut ma, &mut anh).ok()?;
        let mut p = POINT::default(); let _ = GetCursorPos(&mut p); let _ = SetForegroundWindow(self.chinh); // thiếu dòng này thì bấm ra ngoài menu không tắt
        self.song(true);
        let r = TrackPopupMenu(m, TPM_RETURNCMD | TPM_RIGHTBUTTON | TPM_NONOTIFY, p.x, p.y, None, self.chinh, None).0;
        self.song(false); let _ = PostMessageW(Some(self.chinh), WM_NULL, WPARAM(0), LPARAM(0)); let _ = DestroyMenu(m); for b in anh { let _ = DeleteObject(HBITMAP::into(b)); }
        (r > 0).then(|| ma.swap_remove(r as usize - 1))
    } }
}

fn tao_lop(i: usize) -> Result<Lop> { unsafe {
    let h: HINSTANCE = GetModuleHandleW(None)?.into(); let ex = WS_EX_LAYERED | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE | WS_EX_TOPMOST;
    let con = CreateWindowExW(ex, LOP_CON, w!("Mèo"), WS_POPUP, 0, 0, 1, 1, None, None, Some(h), None)?; SetWindowLongPtrW(con, GWLP_USERDATA, i as isize);
    // lớp tim, sao, chữ; chuột bấm xuyên qua. Không cho nó thuộc về lớp mèo: Windows xếp cửa sổ chủ và cửa sổ con lệch nhau, mèo không lên trên hết được. `xep` tự đặt cả hai.
    let fx = CreateWindowExW(ex | WS_EX_TRANSPARENT, LOP_CON, w!("Mèo"), WS_POPUP, 0, 0, 1, 1, None, None, Some(h), None)?; SetWindowLongPtrW(fx, GWLP_USERDATA, i as isize);
    Ok(Lop { con, fx, cho: Cell::new((i32::MIN, 0)), hien: Cell::new(false), hien_fx: Cell::new(false), hong: Cell::new(0) })
} }

/* ======================== hình ======================== */
/// ảnh 32 bit của Windows, điểm ảnh BGRA nhân sẵn độ trong
pub unsafe fn to_bitmap(w: i32, h: i32, px: Option<&[u8]>) -> Result<(HBITMAP, *mut u8)> { unsafe {
    let bi = BITMAPINFO { bmiHeader: BITMAPINFOHEADER { biSize: size_of::<BITMAPINFOHEADER>() as u32, biWidth: w, biHeight: -h, biPlanes: 1, biBitCount: 32, biCompression: BI_RGB.0, ..Default::default() }, ..Default::default() };
    let mut p: *mut c_void = std::ptr::null_mut(); let b = CreateDIBSection(None, &bi, DIB_RGB_COLORS, &mut p, None, 0)?;
    if let Some(d) = px { std::ptr::copy_nonoverlapping(d.as_ptr(), p as *mut u8, d.len().min((w * h * 4) as usize)) } Ok((b, p as *mut u8))
} }
fn dan(hwnd: HWND, x: i32, y: i32, p: &Pixmap, mo: u8) -> Result<()> { unsafe {
    let (w, h) = (p.width() as i32, p.height() as i32); let (b, _) = to_bitmap(w, h, Some(p.data()))?; let dc = CreateCompatibleDC(None); let cu = SelectObject(dc, b.into());
    let bl = BLENDFUNCTION { BlendOp: AC_SRC_OVER as u8, BlendFlags: 0, SourceConstantAlpha: mo, AlphaFormat: AC_SRC_ALPHA as u8 };
    let r = UpdateLayeredWindow(hwnd, None, Some(&POINT { x, y }), Some(&SIZE { cx: w, cy: h }), Some(dc), Some(&POINT::default()), COLORREF(0), Some(&bl), ULW_ALPHA);
    SelectObject(dc, cu); let _ = DeleteDC(dc); let _ = DeleteObject(b.into()); r
} }
/// chụp một ô màn hình vào bộ nhớ
pub fn chup(x: i32, y: i32, w: i32, h: i32) -> Option<meo_nha::mat::Anh> { unsafe {
    if w <= 0 || h <= 0 { return None } let man = GetDC(None); let dc = CreateCompatibleDC(Some(man)); let mut ra = None;
    if let Ok((b, p)) = to_bitmap(w, h, None) { let cu = SelectObject(dc, b.into()); if BitBlt(dc, 0, 0, w, h, Some(man), x, y, SRCCOPY).is_ok() { let _ = GdiFlush(); ra = Some(meo_nha::mat::Anh { px: std::slice::from_raw_parts(p, (w * h * 4) as usize).to_vec(), w: w as usize, h: h as usize }) } SelectObject(dc, cu); let _ = DeleteObject(b.into()); }
    let _ = DeleteDC(dc); ReleaseDC(None, man); ra
} }

/* ======================== menu ======================== */
pub enum Muc { Vach, Muc { t: String, ma: String, chon: bool, dam: bool, anh: Option<Pixmap>, con: Vec<Muc> } }
/// đọc menu do JavaScript đưa; `ve(cr, w, h)` vẽ hình nhỏ đứng trước chữ
pub fn doc_menu(a: Array) -> Kq<Vec<Muc>> { let (m, c) = (may(), a.ctx().clone()); let co = (30. * m.k()).round() as u32;
    a.iter::<Value>().map(|v| { let v = v?; let Some(o) = v.as_object() else { return Ok(Muc::Vach) };
        Ok(Muc::Muc { t: o.get("t")?, ma: o.get::<_, Option<String>>("ma")?.unwrap_or_default(), chon: o.get::<_, Option<bool>>("chon")?.unwrap_or(false), dam: o.get::<_, Option<bool>>("dam")?.unwrap_or(false), anh: o.get::<_, Option<Function>>("ve")?.and_then(|f| Some((f, Pixmap::new(co, co)?))).map(|(f, px)| { let (px, r) = ve_tiep(c.clone(), px, 1., (0, 0), m.chu(), |b| f.call::<_, ()>((b, co, co))); r.map(|_| px) }).transpose()?, con: o.get::<_, Option<Array>>("con")?.map(doc_menu).transpose()?.unwrap_or_default() }) }).collect()
}
unsafe fn dung_menu(muc: Vec<Muc>, ma: &mut Vec<String>, anh: &mut Vec<HBITMAP>) -> Result<HMENU> { unsafe {
    let m = CreatePopupMenu()?;
    for (i, q) in muc.into_iter().enumerate() { let mut o = MENUITEMINFOW { cbSize: size_of::<MENUITEMINFOW>() as u32, ..Default::default() }; let mut chu: Vec<u16>;
        match q { Muc::Vach => { o.fMask = MIIM_FTYPE; o.fType = MFT_SEPARATOR }
            Muc::Muc { t, ma: k, chon, dam, anh: mau, con } => { chu = t.encode_utf16().chain([0]).collect(); o.fMask = MIIM_STRING | MIIM_ID | MIIM_STATE; o.dwTypeData = PWSTR(chu.as_mut_ptr()); o.fState = if chon { MFS_CHECKED } else { MFS_UNCHECKED } | if dam { MFS_DEFAULT } else { MFS_ENABLED };
                ma.push(k); o.wID = ma.len() as u32; if let Some((b, _)) = mau.and_then(|p| to_bitmap(p.width() as i32, p.height() as i32, Some(p.data())).ok()) { o.fMask |= MIIM_BITMAP; o.hbmpItem = b; anh.push(b) } if !con.is_empty() { o.fMask |= MIIM_SUBMENU; o.hSubMenu = dung_menu(con, ma, anh)? }
                InsertMenuItemW(m, i as u32, true, &o)?; continue } }
        InsertMenuItemW(m, i as u32, true, &o)?; }
    Ok(m)
} }

/* ======================== cửa sổ của người dùng ======================== */
fn dwm<T: Default>(h: HWND, a: DWMWINDOWATTRIBUTE) -> Option<T> { let mut v = T::default(); unsafe { DwmGetWindowAttribute(h, a, &mut v as *mut T as _, size_of::<T>() as u32).ok().map(|_| v) } }
fn che_giau(h: HWND) -> bool { dwm::<u32>(h, DWMWA_CLOAKED).unwrap_or(0) != 0 }
/// phần nhìn thấy, không tính viền bóng mờ
fn khung(h: HWND) -> Option<RECT> { dwm::<RECT>(h, DWMWA_EXTENDED_FRAME_BOUNDS).filter(|r| r.right > r.left).or_else(|| unsafe { let mut r = RECT::default(); GetWindowRect(h, &mut r).ok().map(|_| r) }) }
/// cửa sổ của mèo; riêng bảng mèo thì coi như cửa sổ thường, mèo nhảy lên được
fn cua_minh(h: HWND) -> bool { let mut p = 0; unsafe { GetWindowThreadProcessId(h, Some(&mut p)); p == std::process::id() && crate::bang::cua() != Some(h) } }
/// cửa sổ mèo quan tâm: thấy được, có thân, không phải đồ của Windows (thanh tác vụ, Start...) hay lớp phủ
fn dang_ke(h: HWND) -> bool { unsafe {
    if !IsWindowVisible(h).as_bool() || IsIconic(h).as_bool() { return false }
    let ex = WINDOW_EX_STYLE(GetWindowLongW(h, GWL_EXSTYLE) as u32); if ex.contains(WS_EX_TRANSPARENT) || ex.contains(WS_EX_NOACTIVATE) || ex.contains(WS_EX_TOOLWINDOW) && !ex.contains(WS_EX_APPWINDOW) { return false }
    if che_giau(h) || cua_minh(h) { return false }
    let mut t = [0u16; 64]; let n = GetClassNameW(h, &mut t) as usize; let t = String::from_utf16_lossy(&t[..n]);
    !["Progman", "WorkerW", "Shell_TrayWnd", "Shell_SecondaryTrayWnd", "Windows.UI.Core.CoreWindow", "XamlExplorerHostIslandWindow", "TopLevelWindowForOverflowXamlIsland", "ForegroundStaging"].contains(&t.as_str())
} }
fn o_chu<'js>(c: &Ctx<'js>, r: &RECT, k: f64) -> Kq<Object<'js>> { let o = Object::new(c.clone())?; o.set("x", r.left as f64 / k)?; o.set("y", r.top as f64 / k)?; o.set("width", (r.right - r.left) as f64 / k)?; o.set("height", (r.bottom - r.top) as f64 / k)?; Ok(o) }
fn ds_man() -> Vec<(RECT, RECT, bool, f64)> { unsafe {
    unsafe extern "system" fn gom(m: HMONITOR, _: HDC, _: *mut RECT, l: LPARAM) -> BOOL { unsafe { (*(l.0 as *mut Vec<HMONITOR>)).push(m) } true.into() }
    let mut v: Vec<HMONITOR> = vec![]; let _ = EnumDisplayMonitors(None, None, Some(gom), LPARAM(&mut v as *mut _ as isize));
    v.into_iter().filter_map(|m| { let mut i = MONITORINFO { cbSize: size_of::<MONITORINFO>() as u32, ..Default::default() }; GetMonitorInfoW(m, &mut i).as_bool().then_some(())?; let (mut x, mut y) = (96, 96); let _ = GetDpiForMonitor(m, MDT_EFFECTIVE_DPI, &mut x, &mut y); Some((i.rcMonitor, i.rcWork, i.dwFlags & 1 != 0, x as f64 / 96.)) }).collect()
} }
fn quet<'js>(c: Ctx<'js>) -> Kq<Object<'js>> {
    let m = may(); let ra = Object::new(c.clone())?; let mut man = ds_man(); if man.is_empty() { let r = RECT { left: 0, top: 0, right: 1280, bottom: 720 }; man.push((r, r, true, 1.)) }
    let prim = man.iter().position(|q| q.2).unwrap_or(0); let k = man[prim].3; if m.k() != k { m.k.set(k); c.globals().get::<_, Object>("may")?.set("k", k)? }
    let ms = Array::new(c.clone())?; for (i, q) in man.iter().enumerate() { let o = o_chu(&c, &q.0, k)?; let w = q.1; o.set("wx", w.left as f64 / k)?; o.set("wy", w.top as f64 / k)?; o.set("ww", (w.right - w.left) as f64 / k)?; o.set("wh", (w.bottom - w.top) as f64 / k)?; ms.set(i, o)? }
    ra.set("prim", prim)?; ra.set("mons", ms)?;
    unsafe extern "system" fn gom(h: HWND, l: LPARAM) -> BOOL { if dang_ke(h) { unsafe { (*(l.0 as *mut Vec<HWND>)).push(h) } } true.into() }
    let mut v: Vec<HWND> = vec![]; unsafe { let _ = EnumWindows(Some(gom), LPARAM(&mut v as *mut _ as isize)); }
    let ws = Array::new(c.clone())?; let mut n = 0;
    for h in v.into_iter().rev() { let Some(r) = khung(h) else { continue }; if r.right - r.left < 60 || r.bottom - r.top < 40 { continue }
        let phu = man.iter().any(|q| r.left <= q.0.left && r.top <= q.0.top && r.right >= q.0.right && r.bottom >= q.0.bottom) && unsafe { !(IsZoomed(h).as_bool() && WINDOW_STYLE(GetWindowLongW(h, GWL_STYLE) as u32).contains(WS_CAPTION)) };
        let o = Object::new(c.clone())?; o.set("win", h.0 as usize as f64)?; o.set("r", o_chu(&c, &r, k)?)?; o.set("phu", phu)?; o.set("rieng", crate::bang::cua() == Some(h))?; ws.set(n, o)?; n += 1 }
    ra.set("wins", ws)?; Ok(ra)
}
fn cua_so(w: f64) -> HWND { HWND(w as usize as *mut c_void) }
fn cua<'js>(c: Ctx<'js>, w: f64) -> Kq<Option<Object<'js>>> { unsafe {
    let h = cua_so(w); let m = may(); if !IsWindow(Some(h)).as_bool() || !IsWindowVisible(h).as_bool() || IsIconic(h).as_bool() { return Ok(None) } let Some(r) = khung(h) else { return Ok(None) };
    // bị giấu: hoặc nằm ở màn hình ảo khác (mèo trốn theo), hoặc ứng dụng đã đóng (mèo nhảy ra)
    let an = che_giau(h); if an && m.ao.as_ref().and_then(|a| a.IsWindowOnCurrentVirtualDesktop(h).ok()).is_none_or(|b| b.as_bool()) { return Ok(None) }
    let o = o_chu(&c, &r, m.k())?; o.set("an", an)?; Ok(Some(o))
} }

/* ======================== lớp mèo ======================== */
fn hien(l: &Lop, co: bool) { if l.hien.replace(co) != co { unsafe { let _ = ShowWindow(l.con, if co { SW_SHOWNOACTIVATE } else { SW_HIDE }); if !co { l.hien_fx.set(false); let _ = ShowWindow(l.fx, SW_HIDE); } } } }
fn ve<'js>(c: Ctx<'js>, i: usize, x: i32, y: i32, w: i32, h: i32, f: Function<'js>) -> Kq<()> { let m = may(); if !(1..4000).contains(&w) || !(1..4000).contains(&h) { return Ok(()) } let p = ve_js(c, w as u32, h as u32, m.chu.clone(), f)?; m.lop(i, |l| { if dan(l.con, x, y, &p, 255).is_ok() { l.cho.set((x, y)) } hien(l, true) }); Ok(()) }
fn ve_fx<'js>(c: Ctx<'js>, i: usize, x: i32, y: i32, w: i32, h: i32, f: Function<'js>) -> Kq<()> { let m = may(); let p = ve_js(c, w.clamp(1, 4000) as u32, h.clamp(1, 4000) as u32, m.chu.clone(), f)?; m.lop(i, |l| { let _ = dan(l.fx, x, y, &p, 255); if l.hien.get() && !l.hien_fx.replace(true) { unsafe { let _ = ShowWindow(l.fx, SW_SHOWNOACTIVATE); } } }); Ok(()) }
fn tat_fx(i: usize) { may().lop(i, |l| if l.hien_fx.replace(false) { unsafe { let _ = ShowWindow(l.fx, SW_HIDE); } }); }
fn doi(i: usize, x: i32, y: i32) { may().lop(i, |l| if l.cho.replace((x, y)) != (x, y) { unsafe { let _ = SetWindowPos(l.con, None, x, y, 0, 0, SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE | SWP_NOOWNERZORDER); } }); }
fn bo(i: usize) { let l = may().lop.borrow_mut().get_mut(i).and_then(|l| l.take()); if let Some(l) = l { dep(&l) } }
fn dep(l: &Lop) { unsafe { let _ = DestroyWindow(l.fx); let _ = DestroyWindow(l.con); } }

fn dau_bang(h: HWND) -> bool { unsafe { WINDOW_EX_STYLE(GetWindowLongW(h, GWL_EXSTYLE) as u32).contains(WS_EX_TOPMOST) } }
/// cửa sổ thấy được kế bên trên hoặc bên dưới, bỏ qua mèo và những cửa sổ ẩn
fn ke(h: HWND, huong: GET_WINDOW_CMD) -> Option<HWND> { unsafe { let mut q = h; for _ in 0..2000 { q = GetWindow(q, huong).ok()?; if IsWindowVisible(q).as_bool() && !cua_minh(q) { return Some(q) } } None } }
/// xếp lớp mèo vào đúng chỗ giữa các cửa sổ: 'tren' ngay trên cửa sổ w, 'day' dưới mọi cửa sổ, 'dau' trên hết
fn xep(i: usize, kieu: String, w: f64) { may().lop(i, |l| unsafe {
    const F: SET_WINDOW_POS_FLAGS = SET_WINDOW_POS_FLAGS(SWP_NOMOVE.0 | SWP_NOSIZE.0 | SWP_NOACTIVATE.0); 
    // chen lớp mèo rồi chen lớp tim vào cùng chỗ thì lớp tim nằm ngay trên; riêng dưới đáy thì ngược lại
    let dat = |sau: HWND| for q in if sau == HWND_BOTTOM { [l.fx, l.con] } else { [l.con, l.fx] } { let _ = SetWindowPos(q, Some(sau), 0, 0, 0, 0, F); };
    let bang = |b: bool| dau_bang(l.con) == b && dau_bang(l.fx) == b;
    // xếp mãi không được (có chương trình khác giành chỗ) thì thỉnh thoảng mới thử lại, khỏi nhấp nháy
    let lan = |dung: bool| { if dung { l.hong.set(0); return false } let n = l.hong.get(); l.hong.set(n + 1); n < 3 || n % 60 == 0 };
    match kieu.as_str() {
        "tren" => { let q = cua_so(w); if !lan(ke(l.con, GW_HWNDNEXT) == Some(q) && bang(dau_bang(q))) { return }
            let mut tr = GetWindow(q, GW_HWNDPREV).ok(); while let Some(t) = tr && cua_minh(t) { tr = GetWindow(t, GW_HWNDPREV).ok() }
            if dau_bang(q) { dat(HWND_TOPMOST); if let Some(t) = tr { dat(t) } }
            else { if !bang(false) { dat(HWND_NOTOPMOST) } match tr { Some(t) if !dau_bang(t) => dat(t), _ => { dat(HWND_TOPMOST); dat(HWND_NOTOPMOST) } } } }
        "day" => { let mut duoi = ke(l.con, GW_HWNDNEXT); while let Some(d) = duoi && !dang_ke(d) { duoi = ke(d, GW_HWNDNEXT) } if !lan(duoi.is_none() && bang(false)) { return } if !bang(false) { dat(HWND_NOTOPMOST) } dat(HWND_BOTTOM) }
        _ => if lan(bang(true)) { dat(HWND_TOPMOST) },
    }
}); }

/* ======================== đồ vật của các sự kiện ======================== */
/// vẽ lại một đồ vật, chưa có thì tạo; `xuyen`: chuột bấm xuyên qua
fn vat_ve<'js>(c: Ctx<'js>, id: i32, xuyen: bool, o: Vec<i32>, f: Function<'js>) -> Kq<()> {
    let [x, y, w, h] = o[..] else { return Ok(()) };
    let m = may(); if !(1..6000).contains(&w) || !(1..4000).contains(&h) { return Ok(()) } let p = ve_js(c, w as u32, h as u32, m.chu.clone(), f)?; let cu = m.vat.borrow().get(&id).copied();
    unsafe {
        let q = match cu { Some(q) => q.0, None => { let ex = WS_EX_LAYERED | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE | WS_EX_TOPMOST | if xuyen { WS_EX_TRANSPARENT } else { WINDOW_EX_STYLE(0) };
            let Ok(q) = GetModuleHandleW(None).and_then(|h| CreateWindowExW(ex, LOP_VAT, w!("Đồ của mèo"), WS_POPUP, x, y, 1, 1, None, None, Some(h.into()), None)) else { return Ok(()) }; SetWindowLongPtrW(q, GWLP_USERDATA, id as isize); q } };
        let _ = dan(q, x, y, &p, 255); m.vat.borrow_mut().insert(id, (q, (x, y))); if cu.is_none() { let _ = ShowWindow(q, SW_SHOWNOACTIVATE); }
    } Ok(())
}
fn vat_doi(id: i32, x: i32, y: i32) { let m = may(); let q = m.vat.borrow_mut().get_mut(&id).and_then(|v| (std::mem::replace(&mut v.1, (x, y)) != (x, y)).then_some(v.0)); if let Some(q) = q { unsafe { let _ = SetWindowPos(q, None, x, y, 0, 0, SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE); } } }
fn vat_bo(id: i32) { let q = may().vat.borrow_mut().remove(&id); if let Some(q) = q { unsafe { let _ = DestroyWindow(q.0); } } }
/// đặt đồ vật ngay trước hoặc ngay sau con mèo thứ i
fn vat_ke(id: i32, i: usize, truoc: bool) { let m = may(); let Some(q) = m.vat.borrow().get(&id).map(|v| v.0) else { return };
    // chỉ dời đồ vật, không dời mèo: chỗ của mèo giữa các cửa sổ là do `xep` lo
    m.lop(i, |l| unsafe { let (tren, duoi) = if truoc { (q, l.con) } else { (l.con, q) }; if GetWindow(tren, GW_HWNDNEXT).ok() == Some(duoi) { return }
        let sau = if truoc { GetWindow(l.con, GW_HWNDPREV).unwrap_or(if dau_bang(l.con) { HWND_TOPMOST } else { HWND_TOP }) } else { l.con };
        let _ = SetWindowPos(q, Some(sau), 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE); }); }

/* ======================== đồ bày trên sàn ======================== */
/// vẽ một lớp hình của món đồ và cất đi
fn mon_lop<'js>(c: Ctx<'js>, id: i32, i: usize, o: Vec<f64>, k: f64, f: Function<'js>) -> Kq<()> { let m = may(); let Some(l) = ve_lop(c, &o, k, m.chu.clone(), f)? else { return Ok(()) };
    let mut ds = m.mon.borrow_mut(); if !ds.contains_key(&id) { let Ok(h) = tao_mon(id) else { return Ok(()) }; ds.insert(id, MonCua { h, mon: Mon::default(), ra: None, cho: (0, 0), mo: 255, xuyen: false, hien: false }); } ds.get_mut(&id).unwrap().mon.dat(i, l); Ok(()) }
fn tao_mon(id: i32) -> Result<HWND> { unsafe { let h: HINSTANCE = GetModuleHandleW(None)?.into(); let q = CreateWindowExW(WS_EX_LAYERED | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE | WS_EX_TOPMOST, LOP_MON, w!("Đồ trong nhà"), WS_POPUP, 0, 0, 1, 1, None, None, Some(h), None)?; SetWindowLongPtrW(q, GWLP_USERDATA, id as isize); Ok(q) } }
/// ghép các lớp theo phép dời hình `so` rồi hiện món đồ, gốc ở (x, y); `xuyen`: chuột bấm xuyên qua, `mo`: độ rõ 0..255
fn mon_ve(id: i32, x: i32, y: i32, xuyen: bool, mo: i32, so: Vec<f64>) { let m = may(); let mut ds = m.mon.borrow_mut(); let Some(q) = ds.get_mut(&id) else { return }; let mo = mo.clamp(0, 255) as u8;
    let moi = q.mon.ve(&so, q.ra.is_none()); let doi = moi.is_some() || q.mo != mo; if let Some(r) = moi { q.ra = Some((r.anh, r.x, r.y)) } let Some((p, dx, dy)) = &q.ra else { return };
    if doi { let _ = dan(q.h, x + dx, y + dy, p, mo); } else if q.cho != (x, y) { unsafe { let _ = SetWindowPos(q.h, None, x + dx, y + dy, 0, 0, SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE); } } q.cho = (x, y); q.mo = mo;
    unsafe { if q.xuyen != xuyen { q.xuyen = xuyen; let ex = GetWindowLongPtrW(q.h, GWL_EXSTYLE); let t = WS_EX_TRANSPARENT.0 as isize; SetWindowLongPtrW(q.h, GWL_EXSTYLE, if xuyen { ex | t } else { ex & !t }); } if !q.hien { q.hien = true; let _ = ShowWindow(q.h, SW_SHOWNOACTIVATE); } } }
fn mon_an(id: i32) { if let Some(q) = may().mon.borrow_mut().get_mut(&id) && q.hien { q.hien = false; unsafe { let _ = ShowWindow(q.h, SW_HIDE); } } }
fn mon_bo(id: i32) { let q = may().mon.borrow_mut().remove(&id); if let Some(q) = q { unsafe { let _ = DestroyWindow(q.h); } } }
/// đồ bày nằm dưới mèo, `ids` xếp từ dưới lên. Đúng thứ tự rồi thì không đụng tới
fn mon_xep(ids: Vec<i32>) { let m = may(); unsafe {
    let mon: Vec<HWND> = { let ds = m.mon.borrow(); ids.iter().rev().flat_map(|i| [i + 1, *i]).filter_map(|i| ds.get(&i).filter(|q| q.hien).map(|q| q.h)).collect() }; if mon.is_empty() { return }
    let meo: Vec<HWND> = m.lop.borrow().iter().flatten().filter(|l| l.hien.get()).flat_map(|l| [l.con, l.fx]).filter(|h| dau_bang(*h)).collect();
    unsafe extern "system" fn gom(h: HWND, l: LPARAM) -> BOOL { unsafe { (*(l.0 as *mut Vec<HWND>)).push(h) } true.into() }
    let mut het: Vec<HWND> = vec![]; let _ = EnumWindows(Some(gom), LPARAM(&mut het as *mut _ as isize)); let cho = |h: &HWND| het.iter().position(|q| q == h); let thap = meo.iter().filter_map(|h| Some((cho(h)?, *h))).max_by_key(|q| q.0);
    let so: Vec<_> = mon.iter().map(cho).collect(); if so.windows(2).all(|q| q[0] < q[1]) && thap.is_none_or(|t| Some(t.0) < so[0]) && mon.iter().all(|h| dau_bang(*h)) { return }
    let mut sau = thap.map_or(HWND_TOPMOST, |t| t.1); for h in mon { let _ = SetWindowPos(h, Some(sau), 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE); sau = h }
} }

/* ======================== chụp ảnh khoe ======================== */
fn thu_muc_anh() -> Option<PathBuf> { unsafe { let p = SHGetKnownFolderPath(&FOLDERID_Pictures, KF_FLAG_DEFAULT, None).ok()?; let s = p.to_string().ok(); CoTaskMemFree(Some(p.0 as _)); Some(PathBuf::from(s?).join("Mèo nhà")) } }
/// vẽ, cắt bớt phần trống, lưu thành ảnh nền trong suốt và chép vào bộ nhớ tạm để dán ngay được
fn chup_anh<'js>(c: Ctx<'js>, w: u32, h: u32, f: Function<'js>) -> Kq<bool> { let m = may(); let p = ve_js(c, w.clamp(1, 5000), h.clamp(1, 3000), m.chu.clone(), f)?; let Some(mut p) = cat_trong(&p) else { return Ok(false) };
    chep_anh(&p); for q in p.data_mut().chunks_exact_mut(4) { q.swap(0, 2) } let t = unsafe { GetLocalTime() }; let ten = format!("Mèo nhà {}-{:02}-{:02} {:02}.{:02}.{:02}.png", t.wYear, t.wMonth, t.wDay, t.wHour, t.wMinute, t.wSecond);
    let luu = || -> std::result::Result<(), String> { let d = thu_muc_anh().ok_or("không thấy thư mục Ảnh")?; std::fs::create_dir_all(&d).map_err(|e| e.to_string())?; std::fs::write(d.join(&ten), p.encode_png().map_err(|e| e.to_string())?).map_err(|e| e.to_string()) };
    match luu() { Ok(()) => { m.nhan_tin("Đã chụp ảnh cả nhà", "Dán (Ctrl+V) vào tin nhắn là gửi được ngay. Bấm vào đây để mở thư mục ảnh.", "moanh"); Ok(true) } Err(e) => { ghi_loi(&format!("không lưu được ảnh: {e}")); m.nhan_tin("Chưa lưu được ảnh", "Ảnh vẫn nằm trong bộ nhớ tạm, bấm Ctrl+V để dán.", "moanh"); Ok(false) } } }
fn cat_trong(p: &Pixmap) -> Option<Pixmap> { let (w, h) = (p.width() as usize, p.height() as usize); let (mut a, mut b, mut c, mut d) = (w, h, 0, 0); for (i, q) in p.pixels().iter().enumerate() { if q.alpha() > 0 { let (x, y) = (i % w, i / w); a = a.min(x); b = b.min(y); c = c.max(x + 1); d = d.max(y + 1) } }
    p.clone_rect(tiny_skia::IntRect::from_ltrb(a.saturating_sub(8) as i32, b.saturating_sub(8) as i32, (c + 8).min(w) as i32, (d + 8).min(h) as i32)?) }
/// hai dạng: PNG cho ứng dụng biết nền trong suốt, DIBV5 cho phần còn lại
fn chep_anh(p: &Pixmap) { unsafe {
    let gui = |loai: u32, d: &[u8]| -> Option<()> { let g = GlobalAlloc(GMEM_MOVEABLE, d.len()).ok()?; let q = GlobalLock(g) as *mut u8; if q.is_null() { return None } std::ptr::copy_nonoverlapping(d.as_ptr(), q, d.len()); let _ = GlobalUnlock(g); SetClipboardData(loai, Some(HANDLE(g.0))).ok().map(|_| ()) };
    let mut rgba = p.clone(); for q in rgba.data_mut().chunks_exact_mut(4) { q.swap(0, 2) } let (w, h) = (p.width() as i32, p.height() as i32);
    let v = BITMAPV5HEADER { bV5Size: size_of::<BITMAPV5HEADER>() as u32, bV5Width: w, bV5Height: h, bV5Planes: 1, bV5BitCount: 32, bV5Compression: BI_BITFIELDS, bV5SizeImage: (w * h * 4) as u32, bV5RedMask: 0xff0000, bV5GreenMask: 0xff00, bV5BlueMask: 0xff, bV5AlphaMask: 0xff000000, bV5CSType: 0x73524742, /* sRGB */ bV5Intent: LCS_GM_IMAGES as u32, ..Default::default() };
    let mut d = std::slice::from_raw_parts(&v as *const _ as *const u8, size_of::<BITMAPV5HEADER>()).to_vec(); // DIBV5 xếp hàng từ dưới lên, màu không nhân sẵn độ trong
    for y in (0..h as usize).rev() { for q in &p.pixels()[y * w as usize..(y + 1) * w as usize] { let q = q.demultiply(); d.extend([q.red(), q.green(), q.blue(), q.alpha()]) } }
    if OpenClipboard(Some(may().chinh)).is_ok() { let _ = EmptyClipboard(); if let Ok(b) = rgba.encode_png() { gui(RegisterClipboardFormatW(w!("PNG")), &b); } gui(CF_DIBV5.0 as u32, &d); let _ = CloseClipboard(); }
} }
fn mo_anh() { if let Some(d) = thu_muc_anh() { let _ = std::fs::create_dir_all(&d); let s = HSTRING::from(d.as_path()); unsafe { ShellExecuteW(None, w!("open"), &s, None, None, SW_SHOWNORMAL); } } }

/// đưa một con đang đứng dưới sàn lên trước mấy con khác
fn noi(i: usize) { may().lop(i, |l| unsafe { if dau_bang(l.con) { for q in [l.con, l.fx] { let _ = SetWindowPos(q, Some(HWND_TOPMOST), 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE); } } }); }

/* ======================== chuyện lặt vặt ======================== */
/// loa đang phát to cỡ nào, 0 tới 1; -1 là không biết. Chỉ hỏi Windows mức của đồng hồ âm lượng, không thu tiếng.
fn tieng() -> f64 { let m = may(); let mut t = m.tai.borrow_mut(); if crate::am::dang_keu() { return t.2 } // mèo đang kêu thì giữ số cũ, khỏi tự nhảy theo tiếng của mình
    if t.1.is_none_or(|l| l.elapsed() > Duration::from_secs(10)) { // hỏi lại thỉnh thoảng vì người dùng có thể đổi sang tai nghe
        t.1 = Some(Instant::now()); t.0 = unsafe { CoCreateInstance::<_, IMMDeviceEnumerator>(&MMDeviceEnumerator, None, CLSCTX_ALL).and_then(|e| e.GetDefaultAudioEndpoint(eRender, eMultimedia)).and_then(|d| d.Activate(CLSCTX_ALL, None)).ok() } }
    t.2 = t.0.as_ref().and_then(|t| unsafe { t.GetPeakValue().ok() }).map_or(-1., |v| v as f64); t.2 }
/* ======================== đèn vàng: nhuộm cả màn hình bằng bộ kính lúp của Windows ======================== */
type DatMau = unsafe extern "system" fn(*const [f32; 25]) -> BOOL;
type LayMau = unsafe extern "system" fn(*mut [f32; 25]) -> BOOL;
/// tìm hàm lúc chạy chứ không gắn sẵn vào exe: Windows 7 và Wine không có thì thôi, mèo vẫn chạy
struct DoiMau { dat: DatMau, lay: LayMau, minh: Cell<[f32; 25]> }
impl DoiMau {
    fn moi() -> Option<DoiMau> { unsafe { let h = LoadLibraryW(w!("Magnification.dll")).ok()?; let dung: unsafe extern "system" fn() -> BOOL = std::mem::transmute(GetProcAddress(h, s!("MagInitialize"))?); let dat: DatMau = std::mem::transmute(GetProcAddress(h, s!("MagSetFullscreenColorEffect"))?); let lay: LayMau = std::mem::transmute(GetProcAddress(h, s!("MagGetFullscreenColorEffect"))?);
        (dung().as_bool()).then(|| DoiMau { dat, lay, minh: Cell::new(nhuom(6500.)) }) } }
    /// màn hình đang mang màu thường hoặc đúng màu mèo vừa đặt. Không phải thế là bộ lọc màu hay kính lúp của Windows đang dùng: mèo không đụng vào
    fn yen(&self) -> bool { let mut m = [0f32; 25]; if !unsafe { (self.lay)(&mut m) }.as_bool() { return false } let giong = |k: &[f32; 25]| m.iter().zip(k).all(|(a, b)| (a - b).abs() < 0.01); giong(&nhuom(6500.)) || giong(&self.minh.get()) }
}
/// ma trận màu cho nhiệt độ k (độ K): 6500 là màu thường, càng thấp càng vàng. Thoát mèo thì Windows tự trả lại màu cũ
fn nhuom(k: f64) -> [f32; 25] { let mut m = [0f32; 25]; for i in 0..5 { m[i * 6] = 1. } if k < 6500. { let t = k.max(1500.) / 100.; let ep = |v: f64| (v / 255.).clamp(0., 1.) as f32; m[6] = ep(99.4708 * t.ln() - 161.1196); m[12] = ep(138.5177 * (t - 10.).ln() - 305.0448) } m }
fn den_co() -> bool { may().vang.get_or_init(DoiMau::moi).as_ref().is_some_and(|d| d.yen()) }
fn den(k: f64) { if let Some(Some(d)) = may().vang.get() { let m = nhuom(if k > 0. { k } else { 6500. }); if unsafe { (d.dat)(&m) }.as_bool() { d.minh.set(m) } } }
/// năm, tháng, ngày, giờ, phút, thứ (0 là chủ nhật)
fn gio() -> Vec<i32> { let t = unsafe { GetLocalTime() }; vec![t.wYear as i32, t.wMonth as i32, t.wDay as i32, t.wHour as i32, t.wMinute as i32, t.wDayOfWeek as i32] }
/// phần trăm pin còn lại khi đang dùng pin; -1 là đang cắm điện hoặc máy không có pin
fn pin() -> i32 { let mut s = SYSTEM_POWER_STATUS::default(); if unsafe { GetSystemPowerStatus(&mut s) }.is_ok() && s.ACLineStatus == 0 && s.BatteryLifePercent <= 100 { s.BatteryLifePercent as i32 } else { -1 } }
fn nghi() -> f64 { unsafe { let mut l = LASTINPUTINFO { cbSize: size_of::<LASTINPUTINFO>() as u32, dwTime: 0 }; if GetLastInputInfo(&mut l).as_bool() { GetTickCount().wrapping_sub(l.dwTime) as f64 / 1e3 } else { 0. } } }
fn chuot() -> Vec<f64> { let (x, y) = may().chuot(); let an = unsafe { let nut = if GetSystemMetrics(SM_SWAPBUTTON) != 0 { VK_RBUTTON } else { VK_LBUTTON }; GetAsyncKeyState(nut.0 as i32) < 0 }; vec![x, y, an as u8 as f64] }
/// mèo tha con trỏ chuột đi; trả về chỗ con trỏ thật sự đang ở (màn hình có mép, không đi quá được)
fn dat_chuot(x: f64, y: f64) -> Vec<f64> { let m = may(); let k = m.k(); unsafe { let _ = SetCursorPos((x * k).round() as i32, (y * k).round() as i32); } let (x, y) = m.chuot(); vec![x, y] }
pub fn thu_muc() -> PathBuf { std::env::var_os("APPDATA").map(PathBuf::from).unwrap_or_else(std::env::temp_dir) }
/// lỗi thì ghi vào %APPDATA%\meo-nha-loi.txt, tối đa 20 lần mỗi lần chạy
pub fn ghi_loi(s: &str) { static N: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(0); let n = N.fetch_add(1, std::sync::atomic::Ordering::Relaxed); if n < 20 { use std::io::Write; if let Ok(mut f) = std::fs::OpenOptions::new().create(true).write(true).append(n > 0).truncate(n == 0).open(thu_muc().join("meo-nha-loi.txt")) { let _ = writeln!(f, "{s}"); } } }

fn dong_tu_chay() -> Option<String> { std::env::current_exe().ok().map(|p| format!("\"{}\" /an", p.display())) }
fn doc_tu_chay() -> Option<String> { unsafe { let mut b = [0u16; 1024]; let mut n = size_of_val(&b) as u32; RegGetValueW(HKEY_CURRENT_USER, TEN_KHOA, w!("MeoNha"), RRF_RT_REG_SZ, None, Some(b.as_mut_ptr() as _), Some(&mut n)).ok().ok()?; Some(String::from_utf16_lossy(&b[..(n as usize / 2).saturating_sub(1)])) } }
fn dat_tu_chay(co: bool) { unsafe { if co { if let Some(d) = dong_tu_chay() { let d: Vec<u16> = d.encode_utf16().chain([0]).collect(); let _ = RegSetKeyValueW(HKEY_CURRENT_USER, TEN_KHOA, w!("MeoNha"), REG_SZ.0, Some(d.as_ptr() as _), d.len() as u32 * 2); } } else { let _ = RegDeleteKeyValueW(HKEY_CURRENT_USER, TEN_KHOA, w!("MeoNha")); } } }
/// tự chạy lúc mở máy thì vào thẳng khay đồng hồ (/an), không hiện bảng mèo. File exe bị dời chỗ thì chỉnh lại đường dẫn tự chạy
fn sua_tu_chay() { if let Some(c) = doc_tu_chay() && Some(c) != dong_tu_chay() { dat_tu_chay(true) } }

/// gắn mọi hàm vào đối tượng `may` của JavaScript
pub fn gan<'js>(c: &Ctx<'js>, o: &Object<'js>) -> Kq<()> {
    macro_rules! ham { ($($ten:literal => $f:expr),* $(,)?) => { $(o.set($ten, Function::new(c.clone(), $f)?)?;)* } }
    o.set("k", may().k())?; o.set("ban", env!("MEO_BAN"))?;
    ham!("quet" => quet, "cua" => cua, "ve" => ve, "veFx" => ve_fx, "tatFx" => tat_fx, "doi" => doi, "bo" => bo, "xep" => xep, "nghi" => nghi, "chuot" => chuot, "datChuot" => dat_chuot,
        "vatVe" => vat_ve, "vatDoi" => vat_doi, "vatBo" => vat_bo, "vatKe" => vat_ke, "noi" => noi, "tieng" => tieng, "gio" => gio, "pin" => pin, "denCo" => den_co, "den" => den, "bao" => |dau: String, chu: String, chinh: bool| may().nhan_tin(&dau, &chu, if chinh { "bang chinh" } else { "bang" }), "khayChu" => |t: String| may().khay_chu(&t),
        "hien" => |i: usize| { may().lop(i, |l| hien(l, true)); }, "an" => |i: usize| { may().lop(i, |l| hien(l, false)); },
        "doc" => || std::fs::read_to_string(thu_muc().join("meo-nha.json")).unwrap_or_default(), "luu" => |s: String| { let f = thu_muc().join("meo-nha.json"); let t = f.with_extension("json.moi"); if let Err(e) = std::fs::write(&t, s).and_then(|_| std::fs::rename(&t, &f)) { // ghi ra file khác rồi mới đổi tên: mất điện giữa chừng vẫn còn bản cũ
            ghi_loi(&format!("không lưu được lựa chọn: {e}")) } },
        "monLop" => mon_lop, "monVe" => mon_ve, "monAn" => mon_an, "monBo" => mon_bo, "monXep" => mon_xep, "chupAnh" => chup_anh, "moAnh" => mo_anh, "phat" => |ten: String, to: f64| may().am.phat(&ten, to), "bangMo" => |r: i32, c: i32, rn: i32, cn: i32| crate::bang::mo(r, c, (rn, cn)), "bangDong" => crate::bang::dong, "bangVeLai" => crate::bang::ve_lai, "bangTro" => crate::bang::tro, "bangDangDung" => crate::bang::dang_dung,
        "bangNhap" => crate::bang::nhap, "bangLayChu" => crate::bang::lay_chu, "bangMau" => |m: String| may().su.borrow_mut().push_back(Su::BangMau(m)),
        "hinhCo" => |k: String| KHO.with(|q| q.borrow().co(&k)), "hinhCat" => |c: Ctx<'js>, k: String, w: f64, h: f64, z: f64, f: Function<'js>| cat_hinh(c, k, w, h, z, may().chu(), f),
        "tuDs" => tu::ds, "tuDoc" => tu::doc, "tuGhi" => tu::ghi, "tuXoa" => tu::xoa, "vanTay" => |s: String| meo_nha::hinh::van_tay(&s), "hinhDat" => meo_nha::hinh::hinh_dat, "hinhQuen" => |k: String| meo_nha::hinh::quen(&k),
        "tepMo" => |hinh: bool| may().su.borrow_mut().push_back(Su::MoTep(hinh)), "tepLuu" => |ten: String, chu: String| may().su.borrow_mut().push_back(Su::LuuTep(ten, chu)), "tepHinh" => tu::tep_hinh, "tepChu" => tu::tep_chu, "nenHinh" => meo_nha::hinh::nen,
        "tuChay" => || doc_tu_chay().is_some(), "datTuChay" => dat_tu_chay, "thoat" => || may().thoat.set(true),
        "docBieu" => || may().tho.bieu(), "nhin" => |x: i32, y: i32, w: i32, h: i32, che: Vec<f64>| { let m = may(); m.tho.giao(viec::Viec::Nhin { x, y, w, h, k: m.k(), che }) },
        "dai" => |i: i32, x: i32, y: i32, w: i32, h: i32, tam: f64, ne: f64| { let m = may(); m.tho.giao(viec::Viec::Dai { i, x, y, w, h, k: m.k(), tam, ne }) });
    Ok(())
}
