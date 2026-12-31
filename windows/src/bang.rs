//! Bảng mèo: một cửa sổ Windows bình thường, dùng nút, ô chọn, danh sách có sẵn của Windows. Trang nào có ô gì là do src/bang.js quyết định; ở đây chỉ dựng ô, cập nhật và báo lại ô nào vừa được bấm.
//! Giống may.rs: thủ tục cửa sổ không gọi JavaScript, chỉ xếp việc vào hàng.
use crate::may::{Su, may, to_bitmap};
use rquickjs::{Array, Object, Result as Kq};
use std::{cell::{Cell, RefCell}, collections::HashMap, rc::Rc};
use tiny_skia::{Color, FillRule, Paint, PathBuilder, Pixmap, PixmapPaint, Rect, Stroke, Transform};
use windows::{Win32::{Foundation::*, Graphics::Gdi::*, System::{LibraryLoader::GetModuleHandleW, SystemServices::{SS_CENTER, SS_LEFT, SS_NOPREFIX, SS_OWNERDRAW}}, UI::{Controls::{Dialogs::*, *}, HiDpi::*, Input::KeyboardAndMouse::*, WindowsAndMessaging::*}}, core::*};

pub const LOP_BANG: PCWSTR = w!("MeoNhaBang");
const DAU: i32 = 36; // chỗ dành cho hàng thẻ trang ở trên cùng
const MA0: i32 = 1000; // mã cửa sổ con của ô đầu tiên
const MA_THE: i32 = 900;
const THE: i32 = 105; // bề ngang một thẻ; các thẻ rộng bằng nhau

/// một ô trong bảng, xem chú thích đầu src/bang.js
#[derive(Clone, Default, PartialEq)]
pub struct O { l: String, ma: String, t: String, khoa: String, v: String, goi: String, mau: String, phu: String, ds: Vec<String>, x: i32, y: i32, w: i32, h: i32, so: i32, dai: i32, lan: i32, chon: bool, tat: bool, dau: bool, giua: bool, dam: bool, nhat: bool, chinh: bool }
impl O {
    /// cùng dáng thì giữ nguyên ô, chỉ thay nội dung; khác dáng thì phải dựng lại
    fn cung_dang(&self, b: &O) -> bool { (&self.l, self.x, self.y, self.w, self.h, self.dau, self.giua, self.dam, self.chinh, self.dai) == (&b.l, b.x, b.y, b.w, b.h, b.dau, b.giua, b.dam, b.chinh, b.dai) }
}
#[derive(Default)]
pub struct To { rong: i32, cao: i32, day: i32, trang: Vec<(String, String)>, nay: i32, o: Vec<O> }
pub fn doc(b: Object) -> Kq<To> {
    let mut t = To { rong: b.get("rong")?, cao: b.get("cao")?, day: b.get("day")?, nay: b.get("nay")?, ..Default::default() };
    for q in b.get::<_, Array>("trang")?.iter::<Vec<String>>() { let q = q?; t.trang.push((q[0].clone(), q[1].clone())) }
    for q in b.get::<_, Array>("o")?.iter::<Object>() { let q = q?;
        let chu = |k| q.get::<_, Option<String>>(k).map(|v| v.unwrap_or_default()); let co = |k| q.get::<_, Option<bool>>(k).map(|v| v.unwrap_or(false)); let so = |k| q.get::<_, Option<f64>>(k).map(|v| v.unwrap_or(0.).round() as i32);
        t.o.push(O { l: chu("l")?, ma: chu("ma")?, t: chu("t")?, khoa: chu("khoa")?, v: chu("v")?, goi: chu("goi")?, mau: chu("mau")?, phu: chu("phu")?, ds: q.get::<_, Option<Vec<String>>>("ds")?.unwrap_or_default(), x: so("x")?, y: so("y")?, w: so("w")?, h: so("h")?, so: so("so")?, dai: so("dai")?, lan: so("lan")?, chon: co("chon")?, tat: co("tat")? || co("mo")?, dau: co("dau")?, giua: co("giua")?, dam: co("dam")?, nhat: co("nhat")?, chinh: co("chinh")? }) }
    Ok(t)
}

struct Chu { vua: HFONT, dam: HFONT, nho: HFONT, nho_dam: HFONT }
pub struct Bang {
    h: HWND, k: Cell<f64>, to: RefCell<To>, con: RefCell<Vec<HWND>>, the: Cell<HWND>, chu: RefCell<Option<Chu>>, trang: HBRUSH, xam: HBRUSH, im: Cell<bool>, cam: Cell<HWND>, lan: Cell<i32>,
    hinh: RefCell<HashMap<String, Pixmap>>, cu: RefCell<HashMap<usize, String>>,
}
thread_local! { static BANG: RefCell<Option<Rc<Bang>>> = const { RefCell::new(None) }; static NOI: Cell<[COLORREF; 16]> = const { Cell::new([COLORREF(0xffffff); 16]) }; }
fn bang() -> Option<Rc<Bang>> { BANG.with(|b| b.try_borrow().ok().and_then(|b| b.clone())) }
pub fn cua() -> Option<HWND> { bang().map(|b| b.h) }
/// bảng đang mở và không bị thu nhỏ
pub fn dang_mo() -> bool { bang().is_some_and(|b| unsafe { IsWindowVisible(b.h).as_bool() && !IsIconic(b.h).as_bool() }) }

fn rong(s: &str) -> Vec<u16> { s.encode_utf16().chain([0]).collect() }
fn dat_chu(h: HWND, s: &str) { let s = rong(s); unsafe { let _ = SetWindowTextW(h, PCWSTR(s.as_ptr())); } }
fn lay_chu(h: HWND) -> String { let mut b = [0u16; 256]; let n = unsafe { GetWindowTextW(h, &mut b) } as usize; String::from_utf16_lossy(&b[..n]) }
fn gui(h: HWND, tin: u32, w: usize, l: isize) -> isize { unsafe { SendMessageW(h, tin, Some(WPARAM(w)), Some(LPARAM(l))).0 } }
const KIEU: WINDOW_STYLE = WINDOW_STYLE(WS_OVERLAPPED.0 | WS_CAPTION.0 | WS_SYSMENU.0 | WS_MINIMIZEBOX.0 | WS_CLIPCHILDREN.0);

/// hiện bảng lên trước mặt, chưa có thì dựng
pub fn mo() { unsafe {
    if bang().is_none() && let Err(e) = tao() { crate::may::ghi_loi(&format!("không mở được bảng mèo: {e}")); return }
    if let Some(b) = bang() { let _ = ShowWindow(b.h, if IsIconic(b.h).as_bool() { SW_RESTORE } else { SW_SHOW }); let _ = SetForegroundWindow(b.h); }
} }
pub fn dong() { if let Some(b) = bang() { unsafe { let _ = ShowWindow(b.h, SW_HIDE); } b.hinh.borrow_mut().clear(); b.cu.borrow_mut().clear() } }
pub fn huy() { if let Some(b) = BANG.with(|b| b.borrow_mut().take()) { unsafe { let _ = DestroyWindow(b.h); } } }

fn tao() -> Result<()> { unsafe {
    let h: HINSTANCE = GetModuleHandleW(None)?.into(); let bieu = |cx, cy| LoadImageW(Some(h), PCWSTR(1 as _), IMAGE_ICON, GetSystemMetrics(cx), GetSystemMetrics(cy), LR_DEFAULTCOLOR).map(|i| HICON(i.0)).unwrap_or_default();
    let _ = InitCommonControlsEx(&INITCOMMONCONTROLSEX { dwSize: size_of::<INITCOMMONCONTROLSEX>() as u32, dwICC: ICC_TAB_CLASSES | ICC_STANDARD_CLASSES });
    let c = WNDCLASSEXW { cbSize: size_of::<WNDCLASSEXW>() as u32, lpfnWndProc: Some(tt_bang), hInstance: h, lpszClassName: LOP_BANG, hCursor: LoadCursorW(None, IDC_ARROW)?, hIcon: bieu(SM_CXICON, SM_CYICON), hIconSm: bieu(SM_CXSMICON, SM_CYSMICON), ..Default::default() }; RegisterClassExW(&c);
    let q = CreateWindowExW(WS_EX_CONTROLPARENT, LOP_BANG, w!("Mèo nhà"), KIEU, CW_USEDEFAULT, CW_USEDEFAULT, 400, 300, None, None, Some(h), None)?;
    let b = Rc::new(Bang { h: q, k: Cell::new(0.), to: Default::default(), con: Default::default(), the: Default::default(), chu: Default::default(), trang: CreateSolidBrush(COLORREF(0xffffff)), xam: CreateSolidBrush(COLORREF(0xf0f0f0)), im: Cell::new(false), cam: Default::default(), lan: Default::default(), hinh: Default::default(), cu: Default::default() });
    BANG.with(|x| *x.borrow_mut() = Some(b)); Ok(())
} }

impl Bang {
    fn px(&self, v: i32) -> i32 { (v as f64 * self.k.get()).round() as i32 }
    fn o(&self, h: HWND) -> Option<(usize, O)> { let i = unsafe { GetDlgCtrlID(h) } - MA0; self.to.borrow().o.get(usize::try_from(i).ok()?).cloned().map(|o| (i as usize, o)) }

    /// cỡ cửa sổ theo độ phóng của màn hình đang chứa nó; màn hình thấp quá thì thu lại cho vừa
    fn cot(&self, giua: bool) { unsafe {
        let (r, c) = { let t = self.to.borrow(); (t.rong, t.cao) }; let dpi = GetDpiForWindow(self.h).max(96); let mut i = MONITORINFO { cbSize: size_of::<MONITORINFO>() as u32, ..Default::default() }; let _ = GetMonitorInfoW(MonitorFromWindow(self.h, MONITOR_DEFAULTTOPRIMARY), &mut i); let lam = i.rcWork;
        let mut v = RECT::default(); let _ = AdjustWindowRectExForDpi(&mut v, KIEU, false, WS_EX_CONTROLPARENT, dpi); let (vr, vc) = (v.right - v.left, v.bottom - v.top);
        let k = (dpi as f64 / 96.).min((lam.bottom - lam.top - vc) as f64 / c as f64).max(0.6); self.k.set(k); let (w, h) = (self.px(r) + vr, self.px(c) + vc);
        let mut o = RECT::default(); let _ = GetWindowRect(self.h, &mut o); if giua { o.left = lam.left + (lam.right - lam.left - w) / 2; o.top = lam.top + ((lam.bottom - lam.top - h) as f64 * 0.42) as i32 }
        let _ = SetWindowPos(self.h, None, o.left, o.top, w, h, SWP_NOZORDER | SWP_NOACTIVATE);
        let f = |co: f64, dam: bool| CreateFontW(-(co * k).round() as i32, 0, 0, 0, if dam { 600 } else { 400 }, 0, 0, 0, DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS, CLEARTYPE_QUALITY, 0, w!("Segoe UI"));
        if let Some(c) = self.chu.replace(Some(Chu { vua: f(12., false), dam: f(13., true), nho: f(11., false), nho_dam: f(12., true) })) { for q in [c.vua, c.dam, c.nho, c.nho_dam] { let _ = DeleteObject(q.into()); } }
    } }
    fn phong(&self) -> (HFONT, HFONT, HFONT, HFONT) { self.chu.borrow().as_ref().map(|c| (c.vua, c.dam, c.nho, c.nho_dam)).unwrap_or_default() }

    fn dung_con(&self, i: usize, o: &O) -> HWND { unsafe {
        let mut kieu = WS_CHILD | WS_VISIBLE; let mut ex = WINDOW_EX_STYLE(0); let (mut h, so) = (o.h, |v: i32| WINDOW_STYLE(v as u32)); if o.dau { kieu |= WS_GROUP }
        let lop = match o.l.as_str() {
            "chu" => { kieu |= WINDOW_STYLE(SS_NOPREFIX.0 | if o.giua { SS_CENTER.0 } else { SS_LEFT.0 }); w!("STATIC") }
            "anh" => { kieu |= WINDOW_STYLE(SS_OWNERDRAW.0); w!("STATIC") }
            "nut" => { kieu |= WS_TABSTOP | so(if o.chinh { BS_DEFPUSHBUTTON } else { BS_PUSHBUTTON }); w!("BUTTON") }
            "mau" => { kieu |= WS_TABSTOP | so(BS_PUSHBUTTON); w!("BUTTON") }
            "tron" => { kieu |= WS_TABSTOP | so(BS_AUTORADIOBUTTON); w!("BUTTON") }
            "bat" => { kieu |= WS_TABSTOP | WS_GROUP | so(BS_AUTOCHECKBOX); w!("BUTTON") }
            "hinh" | "muc" => { kieu |= WS_TABSTOP | WS_GROUP | so(BS_CHECKBOX | BS_PUSHLIKE); w!("BUTTON") }
            "hop" => { kieu |= WS_TABSTOP | WS_GROUP | WS_VSCROLL | so(CBS_DROPDOWNLIST); h = 300; w!("COMBOBOX") }
            "go" => { kieu |= WS_TABSTOP | WS_GROUP | so(ES_AUTOHSCROLL); ex = WS_EX_CLIENTEDGE; w!("EDIT") }
            _ => return HWND::default(), // khung có tên thì vẽ thẳng lên nền
        };
        let t = rong(&o.t); let Ok(q) = CreateWindowExW(ex, lop, PCWSTR(t.as_ptr()), kieu, self.px(o.x), self.px(o.y), self.px(o.w), self.px(h), Some(self.h), Some(HMENU((MA0 as usize + i) as _)), None, None) else { return HWND::default() };
        let (vua, dam, ..) = self.phong(); gui(q, WM_SETFONT, if o.dam { dam } else { vua }.0 as usize, 0);
        if o.l == "hop" { for s in &o.ds { let s = rong(s); gui(q, CB_ADDSTRING, 0, s.as_ptr() as isize); } } if o.l == "go" { gui(q, EM_SETLIMITTEXT, o.dai as usize, 0); }
        q
    } }
    /// chép trạng thái của ô vào cửa sổ con; `cu` là nội dung lần trước, không có là vừa dựng
    fn chep(&self, q: HWND, o: &O, cu: Option<&O>) { unsafe {
        if q.is_invalid() { return } let khac = |f: fn(&O, &O) -> bool| cu.is_none_or(|c| f(o, c));
        if khac(|a, b| a.tat != b.tat) { let _ = EnableWindow(q, !o.tat); }
        if cu.is_some_and(|c| c.t != o.t) { dat_chu(q, &o.t) }
        match o.l.as_str() {
            "tron" | "bat" | "hinh" | "muc" if gui(q, BM_GETCHECK, 0, 0) != o.chon as isize => { gui(q, BM_SETCHECK, o.chon as usize, 0); }
            "hop" => { if cu.is_some_and(|c| c.ds != o.ds) { gui(q, CB_RESETCONTENT, 0, 0); for s in &o.ds { let s = rong(s); gui(q, CB_ADDSTRING, 0, s.as_ptr() as isize); } } if gui(q, CB_GETCURSEL, 0, 0) != o.so as isize { gui(q, CB_SETCURSEL, o.so as usize, 0); } }
            // đang gõ dở thì không sửa chữ dưới tay người ta, trừ khi đã chuyển sang con khác
            "go" => { if khac(|a, b| a.goi != b.goi) { let s = rong(&o.goi); gui(q, EM_SETCUEBANNER, 1, s.as_ptr() as isize); } if (GetFocus() != q || khac(|a, b| a.lan != b.lan)) && lay_chu(q) != o.v { dat_chu(q, &o.v) } }
            _ => {}
        }
        if matches!(o.l.as_str(), "hinh" | "muc" | "mau" | "anh") && cu.is_none_or(|c| c != o) { let _ = InvalidateRect(Some(q), None, false); }
    } }

    /// màu, hình của ô tự vẽ: nền trắng, viền xám; đang chọn thì viền xanh như Windows
    fn ve_o(&self, dc: HDC, r: RECT, i: usize, o: &O, tt: NMCUSTOMDRAW_DRAW_STATE_FLAGS, vien: bool) { unsafe {
        let (w, h, k) = (r.right - r.left, r.bottom - r.top, self.k.get() as f32); let Some(mut p) = Pixmap::new(w.max(1) as u32, h.max(1) as u32) else { return }; p.fill(Color::WHITE);
        let bgr = |c: u32| Color::from_rgba8(c as u8, (c >> 8) as u8, (c >> 16) as u8, 255); let son = |c: u32| { let mut s = Paint::default(); s.set_color(bgr(c)); s };
        let tron = |x: f32, y: f32, w: f32, h: f32, g: f32| { let mut b = PathBuilder::new(); let (r, d) = (x + w, y + h); b.move_to(x + g, y); b.line_to(r - g, y); b.quad_to(r, y, r, y + g); b.line_to(r, d - g); b.quad_to(r, d, r - g, d); b.line_to(x + g, d); b.quad_to(x, d, x, d - g); b.line_to(x, y + g); b.quad_to(x, y, x + g, y); b.close(); b.finish() };
        let (re, an) = (tt.contains(CDIS_HOT) && !o.tat, tt.contains(CDIS_SELECTED)); let day = if o.chon { 2. } else { 1. } * k.max(1.);
        if vien && (o.l != "muc" || o.chon || re || an) && let Some(d) = tron(day / 2., day / 2., w as f32 - day, h as f32 - day, 4. * k) {
            p.fill_path(&d, &son(if an { 0xcce4f7 } else if o.chon { 0xe5f1fb } else if re { 0xf2f8fd } else { 0xffffff }), FillRule::Winding, Transform::identity(), None);
            p.stroke_path(&d, &son(if o.chon || an { 0x0078d4 } else if re { 0x66aee4 } else { 0xd4d4d4 }), &Stroke { width: day, ..Default::default() }, Transform::identity(), None); }
        let (cx, cy, cw, ch) = self.o_hinh(o, w, h);
        if o.l == "mau" { let c = u32::from_str_radix(o.mau.trim_start_matches('#'), 16).unwrap_or(0xffffff); let s = (h as f32 - 12. * k).max(6.); if let Some(d) = tron(7. * k, (h as f32 - s) / 2., s * 1.3, s, 3. * k) { p.fill_path(&d, &son(if o.tat { 0xeeeeee } else { c }), FillRule::Winding, Transform::identity(), None); p.stroke_path(&d, &son(if o.tat { 0xd8d8d8 } else { 0x8a8a8a }), &Stroke { width: k.max(1.), ..Default::default() }, Transform::identity(), None); } }
        else { let kho = self.hinh.borrow(); let moi = khoa(o, cw, ch); let g = kho.get(&moi).or_else(|| self.cu.borrow().get(&i).and_then(|c| kho.get(c))); if let Some(g) = g { p.draw_pixmap(cx + (cw - g.width() as i32) / 2, cy + (ch - g.height() as i32) / 2, g.as_ref(), &PixmapPaint { opacity: if o.tat { 0.4 } else { 1. }, ..Default::default() }, Transform::identity(), None) } if kho.contains_key(&moi) { self.cu.borrow_mut().insert(i, moi); } }
        if tt.contains(CDIS_FOCUS) && !tt.contains(CDIS_SELECTED) && gui(self.h, WM_QUERYUISTATE, 0, 0) & UISF_HIDEFOCUS as isize == 0 && let Some(q) = Rect::from_xywh(3. * k, 3. * k, w as f32 - 6. * k, h as f32 - 6. * k) { p.stroke_path(&PathBuilder::from_rect(q), &son(0x404040), &Stroke { width: 1., dash: tiny_skia::StrokeDash::new(vec![1., 1.], 0.), ..Default::default() }, Transform::identity(), None) }
        let Ok((b, _)) = to_bitmap(w, h, Some(p.data())) else { return }; let m = CreateCompatibleDC(Some(dc)); let cu = SelectObject(m, b.into()); let (vua, _, nho, nho_dam) = self.phong(); SetBkMode(m, TRANSPARENT);
        let viet = |f: HFONT, c: u32, s: &str, mut r: RECT, kieu: DRAW_TEXT_FORMAT| { let cu = SelectObject(m, f.into()); SetTextColor(m, COLORREF(c)); let mut s: Vec<u16> = s.encode_utf16().collect(); DrawTextW(m, &mut s, &mut r, kieu | DT_NOPREFIX | DT_END_ELLIPSIS | DT_SINGLELINE | DT_VCENTER); SelectObject(m, cu); };
        let den = if o.tat { 0x9a9a9a } else { 0x1a1a1a };
        if o.l == "mau" { viet(vua, den, &o.t, RECT { left: self.px(34), top: 0, right: w - self.px(3), bottom: h }, DT_LEFT) }
        else if o.l == "muc" { viet(if o.chon { nho_dam } else { vua }, den, &o.t, RECT { left: self.px(14), top: 0, right: w - self.px(50), bottom: h }, DT_LEFT); viet(nho, 0x6b6b6b, &o.phu, RECT { left: w - self.px(50), top: 0, right: w - self.px(12), bottom: h }, DT_RIGHT) }
        else if !o.t.is_empty() && o.l == "hinh" { let dong: Vec<&str> = o.t.split('\n').collect(); let c = self.px(CAO_DONG); for (j, s) in dong.iter().enumerate() { let y = h - self.px(5) - c * (dong.len() - j) as i32; viet(if dong.len() > 1 && j == 0 { nho_dam } else { nho }, if j > 0 { 0x6b6b6b } else { den }, s, RECT { left: self.px(3), top: y, right: w - self.px(3), bottom: y + c }, DT_CENTER) } }
        let _ = GdiFlush(); let _ = BitBlt(dc, r.left, r.top, w, h, Some(m), 0, 0, SRCCOPY); SelectObject(m, cu); let _ = DeleteDC(m); let _ = DeleteObject(b.into());
    } }
    /// chỗ của hình trong một ô, tính theo điểm ảnh: x, y, rộng, cao
    fn o_hinh(&self, o: &O, w: i32, h: i32) -> (i32, i32, i32, i32) { let l = self.px(4); if o.l == "anh" { return (0, 0, w, h) } let chu = if o.t.is_empty() { 0 } else { self.px(CAO_DONG) * o.t.split('\n').count() as i32 + self.px(3) }; (l, l, (w - l * 2).max(1), (h - l * 2 - chu).max(1)) }

    /// nền trắng, dải xám trên và dưới, khung có tên
    fn nen(&self, dc: HDC) { unsafe {
        let mut r = RECT::default(); let _ = GetClientRect(self.h, &mut r); let to = self.to.borrow(); let (dau, day) = (self.px(DAU), self.px(to.day)); let ke = CreateSolidBrush(COLORREF(0xdcdcdc));
        FillRect(dc, &RECT { bottom: dau, ..r }, self.xam); FillRect(dc, &RECT { top: dau, bottom: day, ..r }, self.trang); FillRect(dc, &RECT { top: day, ..r }, self.xam); for y in [dau - 1, day] { FillRect(dc, &RECT { top: y, bottom: y + 1, ..r }, ke); }
        let cu = SelectObject(dc, self.phong().0.into()); SetBkMode(dc, OPAQUE); SetBkColor(dc, COLORREF(0xffffff)); SetTextColor(dc, COLORREF(0x9a4a00));
        for o in to.o.iter().filter(|o| o.l == "nhom") { let v = RECT { left: self.px(o.x), top: self.px(o.y) + self.px(8), right: self.px(o.x + o.w), bottom: self.px(o.y + o.h) }; FrameRect(dc, &v, ke);
            let s: Vec<u16> = format!(" {} ", o.t).encode_utf16().collect(); let _ = TextOutW(dc, v.left + self.px(8), self.px(o.y), &s); }
        SelectObject(dc, cu); let _ = DeleteObject(ke.into());
    } }
}
const CAO_DONG: i32 = 15;
fn khoa(o: &O, w: i32, h: i32) -> String { format!("{}#{w}x{h}", o.khoa) }

/// đưa nội dung mới vào bảng: dáng như cũ thì chỉ sửa chỗ khác, không thì dựng lại cả trang
pub fn dat(t: To) {
    let Some(b) = bang() else { return }; b.im.set(true); let dau = b.k.get() == 0.;
    let giong = { let c = b.to.borrow(); !dau && c.o.len() == t.o.len() && c.o.iter().zip(&t.o).all(|(a, b)| a.cung_dang(b)) }; let (nay, moi) = (t.nay, t.o.clone()); let cu = b.to.replace(t);
    if dau { b.cot(true) }
    if b.the.get().is_invalid() { dung_the(&b) } if gui(b.the.get(), TCM_GETCURSEL, 0, 0) != nay as isize { gui(b.the.get(), TCM_SETCURSEL, nay as usize, 0); }
    if giong { let con = b.con.borrow().clone(); for ((q, o), c) in con.into_iter().zip(&moi).zip(&cu.o) { if o != c || matches!(o.l.as_str(), "tron" | "bat" | "hinh" | "muc" | "hop" | "go") { b.chep(q, o, Some(c)) } } }
    else { dung_lai(&b, &cu.o, &moi) }
    b.im.set(false)
}
fn dung_the(b: &Bang) { unsafe {
    let (vua, ..) = b.phong(); let Ok(q) = CreateWindowExW(WINDOW_EX_STYLE(0), WC_TABCONTROLW, w!(""), WS_CHILD | WS_VISIBLE | WS_TABSTOP | WS_GROUP | WS_CLIPSIBLINGS | WINDOW_STYLE(TCS_FIXEDWIDTH), b.px(10), b.px(8), b.px(b.to.borrow().rong - 20), b.px(DAU - 8), Some(b.h), Some(HMENU(MA_THE as usize as _)), None, None) else { return }; b.the.set(q);
    gui(q, WM_SETFONT, vua.0 as usize, 0); gui(q, TCM_SETITEMSIZE, 0, (b.px(THE) | b.px(DAU - 10) << 16) as isize); let ten: Vec<String> = b.to.borrow().trang.iter().map(|q| q.1.clone()).collect();
    for (i, t) in ten.iter().enumerate() { let mut t = rong(t); let v = TCITEMW { mask: TCIF_TEXT, pszText: PWSTR(t.as_mut_ptr()), ..Default::default() }; gui(q, TCM_INSERTITEMW, i, &v as *const _ as isize); }
} }
fn dung_lai(b: &Bang, cu: &[O], moi: &[O]) { unsafe {
    // con trỏ bàn phím đang ở ô nào thì dựng xong trả về ô đó
    let tay = GetFocus(); let ma = b.con.borrow().iter().position(|q| *q == tay && !q.is_invalid()).and_then(|i| cu.get(i)).map(|o| o.ma.clone()); gui(b.h, WM_SETREDRAW, 0, 0);
    if ma.is_some() { let _ = SetFocus(Some(b.the.get())); } let xoa = std::mem::take(&mut *b.con.borrow_mut()); for q in xoa { if !q.is_invalid() { let _ = DestroyWindow(q); } } b.cu.borrow_mut().clear();
    let con: Vec<HWND> = moi.iter().enumerate().map(|(i, o)| b.dung_con(i, o)).collect(); *b.con.borrow_mut() = con.clone(); for (q, o) in con.iter().zip(moi) { b.chep(*q, o, None) }
    gui(b.h, WM_SETREDRAW, 1, 0); let _ = RedrawWindow(Some(b.h), None, None, RDW_ERASE | RDW_INVALIDATE | RDW_FRAME | RDW_ALLCHILDREN);
    if let Some(i) = ma.and_then(|m| moi.iter().position(|o| o.ma == m && !o.tat)) { let _ = SetFocus(Some(con[i])); }
} }

/// hình còn thiếu của trang đang mở: khoá, rộng, cao
pub fn thieu() -> Option<(String, i32, i32)> { let b = bang()?; let to = b.to.borrow(); let kho = b.hinh.borrow();
    to.o.iter().filter(|o| !o.khoa.is_empty()).find_map(|o| { let (_, _, w, h) = b.o_hinh(o, b.px(o.w), b.px(o.h)); (!kho.contains_key(&khoa(o, w, h))).then(|| (o.khoa.clone(), w, h)) }) }
pub fn co_hinh(k: &str, w: i32, h: i32, p: Pixmap) { let Some(b) = bang() else { return }; let ma = format!("{k}#{w}x{h}");
    { let mut kho = b.hinh.borrow_mut(); if kho.len() > 160 { kho.clear() } kho.insert(ma, p); } let con = b.con.borrow().clone(); for (i, o) in b.to.borrow().o.iter().enumerate() { if o.khoa == k && let Some(q) = con.get(i) { unsafe { let _ = InvalidateRect(Some(*q), None, false); } } } }

/// hộp chọn màu của Windows; trong lúc nó mở mèo vẫn cử động nhờ đồng hồ, xem `May::song`
pub fn chon_mau(mau: &str) -> Option<String> { unsafe {
    let b = bang()?; let c = u32::from_str_radix(mau.trim_start_matches('#'), 16).unwrap_or(0xffffff); let dao = |c: u32| (c & 0xff) << 16 | c & 0xff00 | c >> 16 & 0xff; let mut noi = NOI.get();
    let mut q = CHOOSECOLORW { lStructSize: size_of::<CHOOSECOLORW>() as u32, hwndOwner: b.h, rgbResult: COLORREF(dao(c)), lpCustColors: noi.as_mut_ptr(), Flags: CC_RGBINIT | CC_FULLOPEN | CC_ANYCOLOR, ..Default::default() };
    let m = may(); m.song(true); let ok = ChooseColorW(&mut q).as_bool(); m.song(false); NOI.set(noi); ok.then(|| format!("#{:06x}", dao(q.rgbResult.0)))
} }

unsafe extern "system" fn tt_bang(h: HWND, tin: u32, w: WPARAM, l: LPARAM) -> LRESULT { unsafe {
    let goc = || DefWindowProcW(h, tin, w, l); let Some(b) = bang().filter(|b| b.h == h) else { return goc() }; let m = may(); let them = |s| m.su.borrow_mut().push_back(s); let chon = |ma: String, so, chu| them(Su::Chon(ma, so, chu));
    match tin {
        WM_ERASEBKGND | WM_PRINTCLIENT => { b.nen(HDC(w.0 as _)); LRESULT(1) }
        WM_CTLCOLORSTATIC | WM_CTLCOLORBTN => { let dc = HDC(w.0 as _); let o = b.o(HWND(l.0 as _)).map(|q| q.1).unwrap_or_default(); SetBkMode(dc, TRANSPARENT); SetTextColor(dc, COLORREF(if o.nhat { 0x6b6b6b } else { 0x1a1a1a })); let duoi = o.y >= b.to.borrow().day; LRESULT(if duoi { b.xam } else { b.trang }.0 as isize) }
        WM_COMMAND => {
            let (id, viec) = ((w.0 & 0xffff) as i32, (w.0 >> 16) as u32); if id == IDCANCEL.0 && l.0 == 0 { dong(); return LRESULT(0) } if b.im.get() || l.0 == 0 { return LRESULT(0) }
            let q = HWND(l.0 as _); if let Some((_, o)) = b.o(q) { match (o.l.as_str(), viec) {
                ("hop", CBN_SELCHANGE) => chon(o.ma, Some(gui(q, CB_GETCURSEL, 0, 0) as i32), None),
                ("go", EN_CHANGE) => chon(o.ma, None, Some(lay_chu(q))),
                ("mau", BN_CLICKED) => them(Su::Mau(o.ma, o.mau)),
                ("nut", BN_CLICKED) if o.ma == "dong" => dong(),
                ("nut" | "tron" | "bat" | "hinh" | "muc", BN_CLICKED) => chon(o.ma, None, None),
                _ => {} } }
            LRESULT(0) }
        WM_NOTIFY => { let n = &*(l.0 as *const NMHDR);
            if n.code == TCN_SELCHANGE { let i = gui(n.hwndFrom, TCM_GETCURSEL, 0, 0); if let Some(k) = b.to.borrow().trang.get(i as usize) { chon(format!("trang {}", k.0), None, None) } return LRESULT(0) }
            if n.code == NM_CUSTOMDRAW && let Some((i, o)) = b.o(n.hwndFrom).filter(|q| matches!(q.1.l.as_str(), "hinh" | "muc" | "mau")) { let c = &*(l.0 as *const NMCUSTOMDRAW); if c.dwDrawStage == CDDS_PREPAINT { b.ve_o(c.hdc, c.rc, i, &o, c.uItemState, true); return LRESULT(CDRF_SKIPDEFAULT as isize) } return LRESULT(CDRF_DODEFAULT as isize) }
            goc() }
        WM_DRAWITEM => { let d = &*(l.0 as *const DRAWITEMSTRUCT); if let Some((i, o)) = b.o(d.hwndItem) { b.ve_o(d.hDC, d.rcItem, i, &o, Default::default(), false) } LRESULT(1) }
        WM_MOUSEWHEEL => { let v = b.lan.get() + (w.0 >> 16) as i16 as i32; if v.abs() >= 120 { b.lan.set(0); chon(if v > 0 { "to -1" } else { "to 1" }.into(), None, None) } else { b.lan.set(v) } LRESULT(0) } // lăn chuột là sang trang sau của danh sách trò
        WM_ACTIVATE => { if w.0 & 0xffff == 0 { let f = GetFocus(); if IsChild(h, f).as_bool() { b.cam.set(f) } } goc() }
        WM_SETFOCUS => { let f = b.cam.get(); let _ = SetFocus(Some(if !f.is_invalid() && IsChild(h, f).as_bool() { f } else { b.the.get() })); LRESULT(0) }
        // đang kéo cửa sổ thì Windows giữ vòng lặp chính, nhờ đồng hồ cho mèo cử động tiếp
        WM_ENTERSIZEMOVE => { m.song(true); LRESULT(0) }
        WM_EXITSIZEMOVE => { m.song(false); LRESULT(0) }
        WM_DPICHANGED => { let r = &*(l.0 as *const RECT); let _ = SetWindowPos(h, None, r.left, r.top, r.right - r.left, r.bottom - r.top, SWP_NOZORDER | SWP_NOACTIVATE); b.im.set(true); b.cot(false); b.hinh.borrow_mut().clear(); let the = b.the.replace(HWND::default()); let _ = DestroyWindow(the); dung_the(&b); let (o, nay) = { let t = b.to.borrow(); (t.o.clone(), t.nay) }; gui(b.the.get(), TCM_SETCURSEL, nay as usize, 0); dung_lai(&b, &o, &o); b.im.set(false); LRESULT(0) }
        WM_CLOSE => { dong(); LRESULT(0) }
        _ => goc(),
    }
} }
