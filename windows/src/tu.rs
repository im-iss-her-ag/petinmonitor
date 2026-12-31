//! Tủ đồ tự may và mấy tấm hình người dùng đưa vào Tiệm may. Cùng việc với kho-do.js của bản Ubuntu.
//! Mỗi bộ là một file trong %APPDATA%\meo-nha\do\, tên file là dấu vân tay của nội dung.
use meo_nha::hinh::{goi_hinh, js};
use rquickjs::{Array, Ctx, Object, Result as Kq};
use std::{path::PathBuf, time::UNIX_EPOCH};
use windows::{Win32::{Foundation::GENERIC_READ, Graphics::Imaging::*, System::Com::{CLSCTX_INPROC_SERVER, CoCreateInstance, StructuredStorage::PropVariantToUInt32}, UI::Shell::*}, core::*};

const NANG: u64 = 2_500_000; // file nặng hơn chừng này byte thì không phải đồ của mèo
fn tu() -> PathBuf { crate::may::thu_muc().join("meo-nha").join("do") }
fn file(ma: &str) -> std::result::Result<PathBuf, String> { if ma.len() == 12 && ma.bytes().all(|c| c.is_ascii_hexdigit()) { Ok(tu().join(format!("{ma}.meodo"))) } else { Err(format!("mã bộ đồ lạ: {ma}")) } }

/// [[mã, giờ sửa]…]
pub fn ds<'js>(c: Ctx<'js>) -> Kq<Array<'js>> {
    let a = Array::new(c.clone())?; let mut n = 0; let Ok(l) = std::fs::read_dir(tu()) else { return Ok(a) };
    for q in l.flatten() { let (ten, Ok(m)) = (q.file_name().to_string_lossy().into_owned(), q.metadata()) else { continue }; let Some(ma) = ten.strip_suffix(".meodo").filter(|_| m.is_file() && m.len() < NANG) else { continue };
        let luc = m.modified().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map_or(0., |t| t.as_secs_f64()); let b = Array::new(c.clone())?; b.set(0, ma)?; b.set(1, luc)?; a.set(n, b)?; n += 1 } Ok(a)
}
pub fn doc(c: Ctx, ma: String) -> Kq<String> { js(&c, file(&ma).and_then(|f| std::fs::read_to_string(f).map_err(|e| e.to_string()))) }
pub fn ghi(c: Ctx, ma: String, chu: String) -> Kq<()> { js(&c, file(&ma).and_then(|f| { std::fs::create_dir_all(tu()).and_then(|_| std::fs::write(f, chu)).map_err(|e| e.to_string()) })) }
/// `rac`: cho vào thùng rác, không thì xoá hẳn (bản cũ của một bộ vừa sửa)
pub fn xoa(c: Ctx, ma: String, rac: bool) -> Kq<()> { js(&c, file(&ma).and_then(|f| {
    if !rac { return std::fs::remove_file(f).map_err(|e| e.to_string()) } let s: Vec<u16> = f.to_string_lossy().encode_utf16().chain([0, 0]).collect();
    let mut q = SHFILEOPSTRUCTW { wFunc: FO_DELETE, pFrom: PCWSTR(s.as_ptr()), fFlags: (FOF_ALLOWUNDO | FOF_NOCONFIRMATION | FOF_SILENT | FOF_NOERRORUI).0 as u16, ..Default::default() }; let r = unsafe { SHFileOperationW(&mut q) }; if r == 0 && !f.exists() { Ok(()) } else { Err(format!("không bỏ vào thùng rác được ({r})")) }
})) }

/// chữ trong một tệp .meodo người dùng đưa vào
pub fn tep_chu(c: Ctx, f: String) -> Kq<String> { js(&c, std::fs::metadata(&f).map_err(|e| e.to_string()).and_then(|m| if m.len() < NANG { std::fs::read_to_string(&f).map_err(|e| e.to_string()) } else { Err("tệp to quá".into()) })) }
/// đọc một tấm hình bằng bộ giải hình có sẵn của Windows: PNG, JPEG, WebP, BMP, GIF…; xoay cho đúng chiều lúc chụp, thu cho cạnh dài không quá 480. Trả về {p, W, H}
pub fn tep_hinh<'js>(c: Ctx<'js>, f: String) -> Kq<Object<'js>> { let (p, w, h) = js(&c, giai(&f).map_err(|e| e.to_string()))?; goi_hinh(c, p, w as usize, h as usize) }
fn giai(f: &str) -> Result<(Vec<u8>, u32, u32)> { unsafe {
    let nha: IWICImagingFactory = CoCreateInstance(&CLSID_WICImagingFactory, None, CLSCTX_INPROC_SERVER)?; let k = nha.CreateDecoderFromFilename(&HSTRING::from(f), None, GENERIC_READ, WICDecodeMetadataCacheOnDemand)?.GetFrame(0)?;
    let (mut w, mut h) = (0, 0); k.GetSize(&mut w, &mut h)?; if w == 0 || h == 0 { return Err(Error::from_hresult(HRESULT(0x80004005u32 as i32))) } let mut s: IWICBitmapSource = k.cast()?;
    // thu nhỏ trước rồi mới xoay cho nhẹ
    let co = 480. / w.max(h) as f64; if co < 1. { (w, h) = (((w as f64 * co) as u32).max(1), ((h as f64 * co) as u32).max(1)); let t = nha.CreateBitmapScaler()?; t.Initialize(&s, w, h, WICBitmapInterpolationModeFant)?; s = t.cast()? }
    let t = nha.CreateFormatConverter()?; t.Initialize(&s, &GUID_WICPixelFormat32bppRGBA, WICBitmapDitherTypeNone, None, 0., WICBitmapPaletteTypeCustom)?; s = t.cast()?;
    let huong = k.GetMetadataQueryReader().ok().and_then(|q| [w!("/app1/ifd/{ushort=274}"), w!("/ifd/{ushort=274}")].into_iter().find_map(|d| { let mut v = Default::default(); q.GetMetadataByName(d, &mut v).ok()?; PropVariantToUInt32(&v).ok() })).unwrap_or(1);
    let xoay = match huong { 2 => WICBitmapTransformFlipHorizontal.0, 3 => WICBitmapTransformRotate180.0, 4 => WICBitmapTransformFlipVertical.0, 5 => WICBitmapTransformRotate270.0 | WICBitmapTransformFlipHorizontal.0, 6 => WICBitmapTransformRotate90.0, 7 => WICBitmapTransformRotate90.0 | WICBitmapTransformFlipHorizontal.0, 8 => WICBitmapTransformRotate270.0, _ => 0 };
    if xoay != 0 { let nho = nha.CreateBitmapFromSource(&s, WICBitmapCacheOnLoad)?; let t = nha.CreateBitmapFlipRotator()?; t.Initialize(&nho, WICBitmapTransformOptions(xoay))?; s = t.cast()?; s.GetSize(&mut w, &mut h)? }
    let mut p = vec![0u8; (w * h * 4) as usize]; s.CopyPixels(std::ptr::null(), w * 4, &mut p)?; Ok((p, w, h))
} }
