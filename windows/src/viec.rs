//! Việc nặng làm ở luồng riêng để mèo không bị khựng: chụp màn hình tìm mặt phẳng, hỏi Explorer chỗ các biểu tượng.
use crate::may::{TIN_XONG, chup};
use meo_nha::mat;
use std::sync::mpsc::{Receiver, Sender, channel};
use windows::{Win32::{Foundation::*, Graphics::Gdi::ClientToScreen, System::{Com::*, SystemServices::*, Variant::VARIANT}, UI::{Shell::*, WindowsAndMessaging::*}}, core::*};

pub enum Viec { Nhin { x: i32, y: i32, w: i32, h: i32, k: f64, che: Vec<f64> }, Dai { i: i32, x: i32, y: i32, w: i32, h: i32, k: f64, tam: f64, ne: f64 } }
/// một biểu tượng trên màn hình nền, toạ độ thật; x, y là góc trên trái của hình, o là bề ngang một ô
pub struct Bieu { pub ten: String, pub thu_muc: bool, pub x: i32, pub y: i32, pub co: i32, pub o: i32 }
pub enum Xong { Nhin(Vec<[usize; 3]>, i32, i32), Dai(i32, f64), Bieu(Vec<Bieu>) }

pub struct Tho { mat: Sender<Viec>, bieu: Sender<()>, pub xong: Receiver<Xong> }
struct Bao(isize, Sender<Xong>);
impl Bao { fn bao(&self, x: Xong) -> bool { let r = self.1.send(x).is_ok(); unsafe { let _ = PostMessageW(Some(HWND(self.0 as _)), TIN_XONG, WPARAM(0), LPARAM(0)); } r } }

impl Tho {
    pub fn moi(chinh: HWND) -> Tho {
        let (ra, xong) = channel(); let (mat, viec) = channel::<Viec>(); let (bieu, hoi) = channel::<()>(); let (a, b) = (Bao(chinh.0 as isize, ra.clone()), Bao(chinh.0 as isize, ra));
        std::thread::spawn(move || while let Ok(v) = viec.recv() { if !a.bao(match v {
            Viec::Nhin { x, y, w, h, k, che } => { let che: Vec<[f64; 4]> = che.chunks_exact(4).map(|q| [q[0] - x as f64, q[1] - y as f64, q[2] - x as f64, q[3] - y as f64]).collect(); Xong::Nhin(chup(x, y, w, h).map(|p| mat::mat_phang(&p, &che, k)).unwrap_or_default(), x, y) }
            Viec::Dai { i, x, y, w, h, k, tam, ne } => Xong::Dai(i, chup(x, y, w, h).and_then(|p| mat::dai(&p, tam, ne, k)).unwrap_or(-1.)),
        }) { break } });
        std::thread::spawn(move || { unsafe { let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED); } while hoi.recv().is_ok() { while hoi.try_recv().is_ok() {} if !b.bao(Xong::Bieu(bieu_tuong().unwrap_or_default())) { break } } });
        Tho { mat, bieu, xong }
    }
    pub fn giao(&self, v: Viec) { let _ = self.mat.send(v); }
    pub fn bieu(&self) { let _ = self.bieu.send(()); }
}

/// hỏi Explorer theo đường chính thức (IFolderView). Chỉ đọc vị trí và tên, không mở hay sửa gì.
fn bieu_tuong() -> Result<Vec<Bieu>> { unsafe {
    let sw: IShellWindows = CoCreateInstance(&ShellWindows, None, CLSCTX_ALL)?; let mut h = 0;
    let d = sw.FindWindowSW(&VARIANT::from(0i32), &VARIANT::default(), SWC_DESKTOP, &mut h, SWFO_NEEDDISPATCH)?;
    let b: IShellBrowser = d.cast::<IServiceProvider>()?.QueryService(&SID_STopLevelBrowser)?; let v = b.QueryActiveShellView()?; let f: IFolderView2 = v.cast()?;
    let bang = FindWindowExW(Some(v.GetWindow()?), None, w!("SysListView32"), None)?; if !IsWindowVisible(bang).as_bool() { return Ok(vec![]) } // người dùng tắt hiện biểu tượng
    let (mut kieu, mut co) = (Default::default(), 0); f.GetViewModeAndIconSize(&mut kieu, &mut co)?; let mut o = POINT::default(); let _ = f.GetSpacing(&mut o); let mut ra = vec![];
    for i in 0..f.ItemCount(SVGIO_ALLVIEW)?.min(400) {
        let id = f.Item(i)?; let p = f.GetItemPosition(id); CoTaskMemFree(Some(id as _)); let Ok(mut p) = p else { continue }; let _ = ClientToScreen(bang, &mut p);
        let it: IShellItem = f.GetItem(i)?; let t = it.GetDisplayName(SIGDN_DESKTOPABSOLUTEPARSING)?; let ten = t.to_string().unwrap_or_default(); CoTaskMemFree(Some(t.0 as _));
        // file nén cũng tự nhận là thư mục, nhưng nó còn là một file
        let l = it.GetAttributes(SFGAO_FOLDER | SFGAO_STREAM).unwrap_or_default(); ra.push(Bieu { ten, thu_muc: l.contains(SFGAO_FOLDER) && !l.contains(SFGAO_STREAM), x: p.x, y: p.y, co, o: o.x.max(co) })
    }
    Ok(ra)
} }
