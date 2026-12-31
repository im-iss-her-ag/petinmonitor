//! Mèo nhà cho Windows. Bộ não và hình vẽ là JavaScript dùng chung với bản Ubuntu; ở đây là vỏ nối nó với Windows.
#![cfg_attr(windows, windows_subsystem = "windows")]
#[cfg(windows)] mod am;
#[cfg(windows)] mod bang;
#[cfg(windows)] mod may;
#[cfg(windows)] mod sap;
#[cfg(windows)] mod tu;
#[cfg(windows)] mod viec;

#[cfg(not(windows))]
fn main() { eprintln!("Bản này chỉ chạy trên Windows. Trên Ubuntu dùng ./ubuntu/cai-dat.sh") }

#[cfg(windows)]
mod chay {
    use crate::{bang, may::{self, Su, ghi_loi, may}, viec::Xong};
    use meo_nha::{nao::Nao, ve::ve_tiep};
    use rquickjs::{Array, CatchResultExt, Function, Object, function::This};
    use std::{cell::Cell, time::{Duration, Instant}};
    use windows::{Win32::{Foundation::*, Graphics::Dwm::DwmFlush, System::{Com::*, DataExchange::COPYDATASTRUCT, Threading::CreateMutexW}, UI::WindowsAndMessaging::*}, core::*};

    thread_local! { static NAO: std::cell::OnceCell<Nao> = const { std::cell::OnceCell::new() }; static LUC: Cell<Option<Instant>> = const { Cell::new(None) }; static BAN: Cell<bool> = const { Cell::new(false) }; /// bảng mèo: vẽ lần trước lúc nào, lần sau lúc nào
        static BANG: Cell<(Option<Instant>, Option<Instant>)> = const { Cell::new((None, None)) }; static NEN: Cell<Option<Instant>> = const { Cell::new(None) }; }

    pub fn chay() -> std::result::Result<(), String> { unsafe {
        // meo-nha.exe nhac "Build xong": nhờ con mèo đang chạy giơ bảng. meo-nha.exe lam "thu caroi": bấm hộ một nút của bảng mèo, xem `chon` trong dieu-khien.js. Mèo chưa chạy thì thôi, thoát ngay để khỏi treo lệnh của người ta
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
            while PeekMessageW(&mut tin, None, 0, 0, PM_REMOVE).as_bool() { if tin.message == WM_QUIT { m.thoat.set(true) } let _ = TranslateMessage(&tin); DispatchMessageW(&tin); }
            lam_viec(); let mut cho = khung(); if let Some(b) = khung_bang() { cho = if cho.is_zero() { cho } else { cho.min(b.max(Duration::from_millis(1))) } } if m.thoat.get() { break }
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
            let k = m.k(); match s { Su::Nhan(i, p) => goi("nhan", (i, p.x as f64 / k, p.y as f64 / k)), Su::Luot(i) => goi("luot", (i, x, y)), Su::Tha(i, p) => goi("tha", (i, p.x as f64 / k, p.y as f64 / k)), Su::Bam(i) => goi("bam", (i,)), Su::Goi => { goi("chon", ("goi",)); goi("moBang", ()) } Su::Khung => { khung(); khung_bang(); }
                Su::Bang => goi("moBang", ()),
                Su::Chon(ma, chu) => match chu { Some(v) => goi("chon", (ma, v)), _ => goi("chon", (ma,)) },
                Su::BangChuot(v, x, y) => goi("chuotBang", (v, x, y)), Su::BangPhim(p) => goi("phimBang", (p,)), Su::BangGo(v) => goi("goBang", (v,)),
                Su::BangMau(mau) => { BAN.set(false); let r = bang::chon_mau(&mau); BAN.set(true); if let Some(v) = r { goi("mauBang", (v,)) } }
                // hộp của Windows giữ vòng lặp chính; mèo vẫn sống nhờ đồng hồ, xem `May::song`
                Su::MoTep(hinh) => { BAN.set(false); let l = bang::chon_tep(hinh); BAN.set(true); goi("tepBang", (l, false)) }
                Su::LuuTep(ten, chu) => { BAN.set(false); let r = bang::luu_tep(&ten, &chu); BAN.set(true); goi("luuBang", (r,)) }
                Su::BangTep(l, tha) => goi("tepBang", (l, tha)), Su::BangDong => goi("dongBang", ()),
                Su::Menu => { let muc = NAO.with(|n| n.get()?.ctx.with(|c| { let f = || { let nha: Object = c.globals().get("nha")?; may::doc_menu(nha.get::<_, Function>("menu")?.call::<_, Array>((This(nha.clone()),))?) }; f().catch(&c).map_err(|e| ghi_loi(&e.to_string())).ok() }));
                    if let Some(muc) = muc { BAN.set(false); let ma = m.menu(muc); BAN.set(true); if let Some(ma) = ma { goi("chon", (ma,)) } } } } }
        BAN.set(false)
    }
    /// tới lúc thì vẽ bảng mèo thêm một khung; trả về còn bao lâu nữa vẽ tiếp, None là bảng không mở
    fn khung_bang() -> Option<Duration> { if !bang::dang_mo() { return None } let gio = Instant::now(); let (truoc, hen) = BANG.get(); let qua = truoc.map_or(Duration::ZERO, |t| gio - t);
        // có người xin vẽ thì vẽ ngay, nhưng không quá 60 khung một giây; không thì chờ tới hẹn
        NEN.with(|n| if n.get().is_none_or(|t| t.elapsed() > Duration::from_secs(1)) { n.set(Some(gio)); bang::ngo_nen() }); let sat = Duration::from_millis(14); if truoc.is_some() && qua < sat { return Some(sat - qua) } if !bang::lay_ban() && let Some(h) = hen && gio < h { return Some(h - gio) }
        let r = bang::ve(|w, h, k, toi, moi| NAO.with(|n| n.get().unwrap().ctx.with(|c| { let f = || { let nha: Object = c.globals().get("nha")?; nha.get::<_, Function>("vungBang")?.call::<_, Option<Vec<f64>>>((This(nha.clone()), w, h, k, qua.as_secs_f64(), toi, moi)) }; f().catch(&c).map_err(|e| ghi_loi(&format!("bảng mèo: {e}"))).ok().flatten() })),
            |px, goc, w, h, k, toi| NAO.with(|n| n.get().unwrap().ctx.with(|c| { let (px, r) = ve_tiep(c.clone(), px, k as f32, goc, may().chu(), |but| { let nha: Object = c.globals().get("nha")?; nha.get::<_, Function>("veBang")?.call::<_, f64>((This(nha.clone()), but, w, h, qua.as_secs_f64(), toi)) }); (px, r.catch(&c).map_err(|e| ghi_loi(&format!("bảng mèo: {e}"))).unwrap_or(1.)) })));
        let cho = Duration::from_secs_f64(r.unwrap_or(1.).clamp(0.014, 1.)).saturating_sub(gio.elapsed()); BANG.set((Some(gio), Some(Instant::now() + cho))); Some(cho) }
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
