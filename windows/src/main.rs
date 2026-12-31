//! Mèo nhà cho Windows. Bộ não và hình vẽ là JavaScript dùng chung với bản Ubuntu; ở đây là vỏ nối nó với Windows.
#![cfg_attr(windows, windows_subsystem = "windows")]
#[cfg(windows)] mod am;
#[cfg(windows)] mod bang;
#[cfg(windows)] mod may;
#[cfg(windows)] mod sap;
#[cfg(windows)] mod viec;

#[cfg(not(windows))]
fn main() { eprintln!("Bản này chỉ chạy trên Windows. Trên Ubuntu dùng ./ubuntu/cai-dat.sh") }

#[cfg(windows)]
mod chay {
    use crate::{bang, may::{self, Su, ghi_loi, may}, viec::Xong};
    use meo_nha::{nao::Nao, ve::ve_js};
    use rquickjs::{Array, CatchResultExt, Function, Object, function::This};
    use std::{cell::Cell, time::{Duration, Instant}};
    use windows::{Win32::{Foundation::*, Graphics::Dwm::DwmFlush, System::{Com::*, DataExchange::COPYDATASTRUCT, Threading::CreateMutexW}, UI::WindowsAndMessaging::*}, core::*};

    thread_local! { static NAO: std::cell::OnceCell<Nao> = const { std::cell::OnceCell::new() }; static LUC: Cell<Option<Instant>> = const { Cell::new(None) }; static BAN: Cell<bool> = const { Cell::new(false) }; static XEM: Cell<Option<Instant>> = const { Cell::new(None) }; }

    pub fn chay() -> std::result::Result<(), String> { unsafe {
        // meo-nha.exe nhac "Build xong": nhờ con mèo đang chạy giơ bảng. meo-nha.exe lam "thu caroi": bấm hộ một nút của bảng mèo, tên nút là `ma` trong src/bang.js và dieu-khien.js. Mèo chưa chạy thì thôi, thoát ngay để khỏi treo lệnh của người ta
        let ts: Vec<String> = std::env::args().skip(1).collect(); if let Some(tin) = ts.first().and_then(|a| match a.as_str() { "nhac" => Some(may::TIN_NHAC), "lam" => Some(may::TIN_LAM), _ => None }) { if let Ok(h) = FindWindowW(may::LOP_CHINH, None) {
            let s: Vec<u16> = ts[1..].join(" ").encode_utf16().take(200).collect(); let c = COPYDATASTRUCT { dwData: tin, cbData: s.len() as u32 * 2, lpData: s.as_ptr() as _ }; let _ = SendMessageTimeoutW(h, WM_COPYDATA, WPARAM(0), LPARAM(&c as *const _ as isize), SMTO_ABORTIFHUNG, 3000, None); } return Ok(()) }
        let _khoa = CreateMutexW(None, false, w!("Local\\MeoNhaPetInMonitor"));
        if GetLastError() == ERROR_ALREADY_EXISTS { if let Ok(h) = FindWindowW(may::LOP_CHINH, None) { let _ = AllowSetForegroundWindow(ASFW_ANY); let _ = PostMessageW(Some(h), may::TIN_GOI, WPARAM(0), LPARAM(0)); } return Ok(()) } // đang chạy rồi: gọi mèo ra
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        let m = may::dung().map_err(|e| e.to_string())?; let nao = Nao::moi()?; nao.dung(may::gan)?; NAO.with(|n| { let _ = n.set(nao); });
        // người dùng tự mở thì hiện bảng mèo, máy tự chạy lúc khởi động (/an) thì không
        if !std::env::args().any(|a| a == "/an") && NAO.with(|n| n.get().is_some_and(|n| n.ctx.with(|c| c.eval::<bool, _>("nha._opt.hoi||nha._opt.tat").unwrap_or(true)))) { m.su.borrow_mut().push_back(Su::Bang) }
        let mut tin = MSG::default();
        while !m.thoat.get() {
            while PeekMessageW(&mut tin, None, 0, 0, PM_REMOVE).as_bool() { if tin.message == WM_QUIT { m.thoat.set(true) } if bang::cua().is_some_and(|b| IsDialogMessageW(b, &tin).as_bool()) { continue } let _ = TranslateMessage(&tin); DispatchMessageW(&tin); }
            lam_viec(); let mut cho = khung(); if cham_bang() { cho = cho.min(Duration::from_millis(5)) } if m.thoat.get() { break }
            if cho.is_zero() { let t = Instant::now(); if DwmFlush().is_err() || t.elapsed() < Duration::from_millis(1) { std::thread::sleep(Duration::from_millis(13)) } } // theo nhịp màn hình; máy không cho nhịp thì tự nghỉ
            else { MsgWaitForMultipleObjectsEx(None, cho.as_millis().max(1) as u32, QS_ALLINPUT, MWMO_INPUTAVAILABLE); }
        }
        m.don(); Ok(())
    } }

    fn goi<A: for<'js> rquickjs::function::IntoArgs<'js>>(ham: &str, a: A) { NAO.with(|n| if let Some(n) = n.get() && let Err(e) = n.goi(ham, a) { ghi_loi(&e) }) }
    fn nhip() -> u8 { NAO.with(|n| n.get().map_or(1, |n| n.nhip())) }

    /// tới lúc thì cho mèo sống thêm một nhịp; trả về thời gian còn được nghỉ, 0 là theo màn hình
    fn khung() -> Duration {
        let nghi = |n: u8| Duration::from_millis([0, 33, 80][n.min(2) as usize]); let gio = Instant::now(); let qua = LUC.get().map_or(Duration::from_millis(16), |l| gio - l);
        if qua + Duration::from_millis(2) >= nghi(nhip()) && qua > Duration::from_millis(3) { LUC.set(Some(gio)); goi("khung", (qua.as_secs_f64(),)); return nghi(nhip()).saturating_sub(gio.elapsed()) }
        nghi(nhip()).saturating_sub(qua).max(Duration::from_millis(1))
    }

    /// làm hết việc đang chờ: chuột, menu, kết quả của thợ nền
    pub fn lam_viec() {
        if BAN.replace(true) { return } let m = may();
        while let Ok(x) = m.tho.xong.try_recv() { match x {
            Xong::Nhin(l, x, y) => goi("nhinXong", (l.into_iter().map(|q| vec![q[0] as f64 + x as f64, q[1] as f64 + x as f64, q[2] as f64 + y as f64]).collect::<Vec<_>>(),)),
            Xong::Dai(i, p) => goi("daiXong", (i, p)),
            Xong::Bieu(l) => bieu(l) } }
        loop { let s = m.su.borrow_mut().pop_front(); let Some(s) = s else { break }; let (x, y) = m.chuot();
            let k = m.k(); match s { Su::Nhan(i, p) => goi("nhan", (i, p.x as f64 / k, p.y as f64 / k)), Su::Luot(i) => goi("luot", (i, x, y)), Su::Tha(i, p) => goi("tha", (i, p.x as f64 / k, p.y as f64 / k)), Su::Bam(i) => goi("bam", (i,)), Su::Goi => { goi("chon", ("goi",)); bang::mo(); xem_bang() } Su::Khung => { khung(); cham_bang(); }
                Su::Bang => { bang::mo(); xem_bang() }
                Su::Chon(ma, so, chu) => { match (so, chu) { (Some(v), _) => goi("chon", (ma, v)), (_, Some(v)) => goi("chon", (ma, v)), _ => goi("chon", (ma,)) } xem_bang() }
                Su::Mau(ma, mau) => { BAN.set(false); let r = bang::chon_mau(&mau); BAN.set(true); if let Some(v) = r { goi("chon", (ma, v)); xem_bang() } }
                Su::Menu => { let muc = NAO.with(|n| n.get()?.ctx.with(|c| { let f = || { let nha: Object = c.globals().get("nha")?; may::doc_menu(nha.get::<_, Function>("menu")?.call::<_, Array>((This(nha.clone()),))?) }; f().catch(&c).map_err(|e| ghi_loi(&e.to_string())).ok() }));
                    if let Some(muc) = muc { BAN.set(false); let ma = m.menu(muc); BAN.set(true); if let Some(ma) = ma { goi("chon", (ma,)) } } } } }
        BAN.set(false)
    }
    /// hỏi lại nội dung bảng mèo rồi cập nhật cửa sổ
    fn xem_bang() { if !bang::dang_mo() { return } XEM.set(Some(Instant::now()));
        let t = NAO.with(|n| n.get()?.ctx.with(|c| { let f = || { let nha: Object = c.globals().get("nha")?; bang::doc(nha.get::<_, Function>("bang")?.call::<_, Object>((This(nha.clone()),))?) }; f().catch(&c).map_err(|e| ghi_loi(&format!("bảng mèo: {e}"))).ok() })); if let Some(t) = t { bang::dat(t) } }
    /// mỗi giây xem lại một lần; hình nhỏ thì vẽ dần, mỗi lượt vài hình cho mèo khỏi khựng. Trả về true nếu còn hình chưa vẽ
    fn cham_bang() -> bool { if !bang::dang_mo() { return false } if XEM.get().is_none_or(|t| t.elapsed() > Duration::from_secs(1)) { xem_bang() }
        let dau = Instant::now(); while let Some((k, w, h)) = bang::thieu() { if dau.elapsed() > Duration::from_millis(9) { return true }
            let p = NAO.with(|n| n.get()?.ctx.with(|c| { let f = || { let nha: Object = c.globals().get("nha")?; let g = nha.get::<_, Function>("butHinh")?.call::<_, Function>((This(nha.clone()), k.as_str(), w, h))?; ve_js(c.clone(), w as u32, h as u32, may().chu(), g) }; f().catch(&c).map_err(|e| ghi_loi(&format!("hình {k}: {e}"))).ok() }));
            bang::co_hinh(&k, w, h, p.unwrap_or_else(|| tiny_skia::Pixmap::new(1, 1).unwrap())) } false }
    fn bieu(l: Vec<crate::viec::Bieu>) { NAO.with(|n| { let Some(n) = n.get() else { return }; let k = may().k();
        n.ctx.with(|c| { let f = || -> rquickjs::Result<()> { let a = Array::new(c.clone())?; for (i, b) in l.iter().enumerate() { let o = Object::new(c.clone())?; o.set("id", b.ten.as_str())?; o.set("dir", b.thu_muc)?; o.set("x", (b.x as f64 + (b.co - b.o) as f64 / 2.) / k)?; o.set("w", b.o as f64 / k)?; o.set("top", b.y as f64 / k)?; o.set("size", b.co as f64 / k)?; a.set(i, o)? }
            let nha: Object = c.globals().get("nha")?; nha.get::<_, Function>("bieuXong")?.call::<_, ()>((This(nha.clone()), a)) }; if let Err(e) = f().catch(&c) { ghi_loi(&e.to_string()) } }) }) }

    pub fn bao(s: &str) { let s: Vec<u16> = s.encode_utf16().chain([0]).collect(); unsafe { MessageBoxW(None, PCWSTR(s.as_ptr()), w!("Mèo nhà"), MB_ICONERROR); } }
}
#[cfg(windows)] use chay::lam_viec;
#[cfg(windows)]
fn main() {
    sap::canh();
    std::panic::set_hook(Box::new(|p| may::ghi_loi(&format!("sập: {p}")))); // không có cửa sổ dòng lệnh nên phải tự ghi lại
    if let Err(e) = chay::chay() { may::ghi_loi(&e); chay::bao(&format!("Mèo không dậy được:\n{e}")) }
}
