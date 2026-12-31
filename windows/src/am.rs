//! Tiếng của mèo. Các tiếng nằm sẵn trong exe (thư mục tieng/ của bản Ubuntu), phát ở luồng riêng qua waveOut để nhiều tiếng chồng lên nhau được.
use std::{sync::{atomic::{AtomicBool, AtomicU64, Ordering::Relaxed}, mpsc::{Sender, channel}}, time::{Duration, Instant}};
use windows::{UI::Notifications::{ToastNotificationManager, ToastNotificationMode}, Win32::{Media::{Audio::*, *}, System::{Com::*, LibraryLoader::{GetModuleHandleW, GetProcAddress}}, UI::Shell::*}, core::*};

include!(concat!(env!("OUT_DIR"), "/tieng.rs")); // static TIENG: &[(&str, &[u8])]
static IM: AtomicBool = AtomicBool::new(false);
static TOI: AtomicU64 = AtomicU64::new(0); // tiếng của mèo còn kéo dài tới lúc nào (mili giây kể từ lúc mở máy)
fn nay() -> u64 { unsafe { windows::Win32::System::SystemInformation::GetTickCount64() } }
/// mèo đang phát tiếng: đồng hồ âm lượng lúc này đo cả tiếng của chính mình
pub fn dang_keu() -> bool { nay() < TOI.load(Relaxed) }

struct Dang { may: HWAVEOUT, dau: Box<WAVEHDR>, _mau: Vec<i16> }
impl Dang { fn xong(&self) -> bool { unsafe { std::ptr::read_volatile(&raw const self.dau.dwFlags) & WHDR_DONE != 0 } } }
impl Drop for Dang { fn drop(&mut self) { unsafe { waveOutReset(self.may); waveOutUnprepareHeader(self.may, &mut *self.dau, size_of::<WAVEHDR>() as u32); waveOutClose(self.may); } } }

pub struct Am(Sender<(usize, f32)>);
impl Am {
    pub fn moi() -> Am { let (gui, nhan) = channel::<(usize, f32)>();
        std::thread::spawn(move || { unsafe { let _ = CoInitializeEx(None, COINIT_MULTITHREADED); } let mut dang: Vec<Dang> = vec![]; let mut xem: Option<Instant> = None;
            loop {
                let v = if dang.is_empty() { match nhan.recv() { Ok(v) => Some(v), Err(_) => return } } else { match nhan.recv_timeout(Duration::from_millis(120)) { Ok(v) => Some(v), Err(std::sync::mpsc::RecvTimeoutError::Timeout) => None, Err(_) => return } };
                dang.retain(|d| !d.xong()); let Some((i, to)) = v else { continue };
                if xem.is_none_or(|x| x.elapsed() > Duration::from_secs(2)) { IM.store(can_im(), Relaxed); xem = Some(Instant::now()) }
                if !IM.load(Relaxed) && dang.len() < 8 && let Some(d) = phat(TIENG[i].1, to) { TOI.fetch_max(nay() + d._mau.len() as u64 * 1000 / 22050 + 400, Relaxed); dang.push(d) }
            } });
        Am(gui) }
    /// false: không có tiếng tên này, hoặc đang phải im
    pub fn phat(&self, ten: &str, to: f64) -> bool { let Ok(i) = TIENG.binary_search_by(|q| q.0.cmp(ten)) else { return false }; self.0.send((i, to.clamp(0., 1.) as f32)).is_ok() && !IM.load(Relaxed) }
}
fn phat(wav: &[u8], to: f32) -> Option<Dang> { unsafe {
    let mau: Vec<i16> = wav.get(44..)?.chunks_exact(2).map(|b| (i16::from_le_bytes([b[0], b[1]]) as f32 * to) as i16).collect(); let f = WAVEFORMATEX { wFormatTag: WAVE_FORMAT_PCM as u16, nChannels: 1, nSamplesPerSec: 22050, nAvgBytesPerSec: 44100, nBlockAlign: 2, wBitsPerSample: 16, cbSize: 0 };
    let mut may = HWAVEOUT::default(); if waveOutOpen(Some(&mut may), WAVE_MAPPER, &f, None, None, CALLBACK_NULL) != MMSYSERR_NOERROR { return None }
    let mut d = Dang { may, dau: Box::new(WAVEHDR { lpData: PSTR(mau.as_ptr() as *mut u8), dwBufferLength: mau.len() as u32 * 2, ..Default::default() }), _mau: mau }; let c = size_of::<WAVEHDR>() as u32;
    if waveOutPrepareHeader(may, &mut *d.dau, c) != MMSYSERR_NOERROR || waveOutWrite(may, &mut *d.dau, c) != MMSYSERR_NOERROR { return None } Some(d)
} }
/// người dùng đang bật Không làm phiền (Windows 10 gọi là Trợ giúp tập trung)
fn dung_lam_phien() -> bool {
    if let Ok(m) = ToastNotificationManager::GetDefault().and_then(|m| m.NotificationMode()) { return m != ToastNotificationMode::Unrestricted }
    // Windows 10 chưa có câu hỏi đó: đọc thẳng trạng thái hệ thống dùng để vẽ mặt trăng ở khay. 0 là tắt, 1 chỉ tin ưu tiên, 2 chỉ báo thức
    type Hoi = unsafe extern "system" fn(*const u64, *const u8, *const u8, *mut u32, *mut u32, *mut u32) -> i32;
    unsafe { let Some(f) = GetModuleHandleW(w!("ntdll.dll")).ok().and_then(|h| GetProcAddress(h, s!("NtQueryWnfStateData"))) else { return false }; let f: Hoi = std::mem::transmute(f); let (mut lan, mut v, mut n) = (0u32, 0u32, 4u32); f(&0x0d83063ea3bf1c75, std::ptr::null(), std::ptr::null(), &mut lan, &mut v, &mut n) >= 0 && n == 4 && v != 0 }
}
/// đang bật Không làm phiền, đang xem toàn màn hình, đang trình chiếu, đang khoá máy, hay có ai đang dùng micro (họp, gọi): im. Chỉ hỏi Windows, không mở micro.
fn can_im() -> bool { unsafe {
    if SHQueryUserNotificationState().is_ok_and(|q| [QUNS_NOT_PRESENT, QUNS_BUSY, QUNS_RUNNING_D3D_FULL_SCREEN, QUNS_PRESENTATION_MODE, QUNS_APP].contains(&q)) || dung_lam_phien() { return true }
    let mic = || -> Result<bool> { let e: IMMDeviceEnumerator = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL)?; let ds = e.EnumAudioEndpoints(eCapture, DEVICE_STATE_ACTIVE)?;
        for i in 0..ds.GetCount()? { let l = ds.Item(i)?.Activate::<IAudioSessionManager2>(CLSCTX_ALL, None)?.GetSessionEnumerator()?; for j in 0..l.GetCount()? { if l.GetSession(j)?.GetState()? == AudioSessionStateActive { return Ok(true) } } } Ok(false) };
    mic().unwrap_or(false)
} }
