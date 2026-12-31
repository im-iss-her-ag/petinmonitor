//! Hình người dùng đưa vào Tiệm may: giải PNG ra để vẽ lên mèo, cắt và thu nhỏ tấm hình vừa chọn, đổi qua lại với chữ base64 trong file .meodo.
use rquickjs::{Ctx, Exception, Object, Result as Kq, TypedArray};
use std::{cell::RefCell, collections::HashMap, rc::Rc};
use tiny_skia::{ColorU8, Pixmap, PremultipliedColorU8};

const CHU: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
pub fn ra64(d: &[u8]) -> String {
    let mut s = String::with_capacity(d.len().div_ceil(3) * 4);
    for q in d.chunks(3) { let v = (q[0] as usize) << 16 | (*q.get(1).unwrap_or(&0) as usize) << 8 | *q.get(2).unwrap_or(&0) as usize; for i in 0..4 { s.push(if i <= q.len() { CHU[v >> (18 - 6 * i) & 63] as char } else { '=' }) } } s
}
pub fn vao64(s: &str) -> Option<Vec<u8>> {
    let s = s.trim_end_matches('=').as_bytes(); let mut ra = Vec::with_capacity(s.len() * 3 / 4); let (mut v, mut n) = (0u32, 0);
    for c in s { v = v << 6 | CHU.iter().position(|q| q == c)? as u32; n += 6; if n >= 8 { n -= 8; ra.push((v >> n) as u8); v &= (1 << n) - 1 } } Some(ra)
}
/// dấu vân tay của một bộ đồ, dùng làm tên file: 12 chữ số hệ 16 (FNV-1a)
pub fn van_tay(s: &str) -> String { let h = s.bytes().fold(0xcbf29ce484222325u64, |h, b| (h ^ b as u64).wrapping_mul(0x100000001b3)); format!("{:012x}", (h ^ h >> 48) & 0xffff_ffff_ffff) }

/// Một tấm hình, kèm mấy bản thu nhỏ dần một nửa: mèo thường bé hơn hình nhiều, lấy bản vừa cỡ thì nét không bị răng cưa. Đỏ và xanh đã đổi chỗ, xem ve.rs
pub struct Hinh { pub rong: u32, pub cao: u32, muc: Vec<Pixmap> }
impl Hinh {
    pub fn doc(png: &[u8]) -> Option<Hinh> {
        let mut p = Pixmap::decode_png(png).ok()?; let (rong, cao) = (p.width(), p.height()); if rong > 512 || cao > 512 { return None } for q in p.data_mut().chunks_exact_mut(4) { q.swap(0, 2) }
        let mut muc = vec![p]; while let Some(p) = muc.last().filter(|p| p.width().min(p.height()) > 8) { let q = nua(p)?; muc.push(q) } Some(Hinh { rong, cao, muc })
    }
    /// bản hợp nhất để vẽ khi hình bị phóng `k` lần
    pub fn vua(&self, k: f32) -> &Pixmap { let mut i = 0; let mut k = k; while k <= 0.5 && i + 1 < self.muc.len() { k *= 2.; i += 1 } &self.muc[i] }
}
/// thu còn một nửa, mỗi điểm mới là trung bình bốn điểm cũ
fn nua(p: &Pixmap) -> Option<Pixmap> {
    let (w, h) = (p.width() as usize, p.height() as usize); let mut r = Pixmap::new(w.div_ceil(2) as u32, h.div_ceil(2) as u32)?; let rw = r.width() as usize; let d = p.data();
    for (i, q) in r.data_mut().chunks_exact_mut(4).enumerate() { let (x, y) = (i % rw * 2, i / rw * 2); for c in 0..4 { let o = |x: usize, y: usize| d[(y.min(h - 1) * w + x.min(w - 1)) * 4 + c] as u32; q[c] = ((o(x, y) + o(x + 1, y) + o(x, y + 1) + o(x + 1, y + 1) + 2) / 4) as u8 } } Some(r)
}
thread_local! { static HINH: RefCell<HashMap<String, Rc<Hinh>>> = RefCell::default(); }
/// cất hình (PNG viết kiểu base64) dưới tên `khoa`, trả về bề ngang, bề cao; None là hình hỏng hoặc to quá
pub fn dat(khoa: String, d: &str) -> Option<(u32, u32)> { let h = Hinh::doc(&vao64(d)?)?; let co = (h.rong, h.cao); HINH.with(|q| q.borrow_mut().insert(khoa, Rc::new(h))); Some(co) }
pub fn quen(khoa: &str) { HINH.with(|q| q.borrow_mut().remove(khoa)); }
pub fn lay(khoa: &str) -> Option<Rc<Hinh>> { HINH.with(|q| q.borrow().get(khoa).cloned()) }

/// Cắt ô (x, y, w, h) của tấm hình RGBA bề ngang `rong`, thu cho cạnh dài không quá `co`. Trả về điểm ảnh RGBA và cỡ mới
pub fn cat_thu(p: &[u8], rong: usize, o: [usize; 4], co: usize) -> Option<(Vec<u8>, usize, usize)> {
    let [x, y, w, h] = o; if w == 0 || h == 0 || co == 0 || x + w > rong || (y + h) * rong * 4 > p.len() { return None }
    let k = (co as f64 / w.max(h) as f64).min(1.); let (nw, nh) = (((w as f64 * k).round() as usize).max(1), ((h as f64 * k).round() as usize).max(1)); let (kx, ky) = (w as f64 / nw as f64, h as f64 / nh as f64);
    // mỗi điểm mới gom phần diện tích của những điểm cũ nó phủ lên; màu tính theo độ rõ để mép không bị viền tối
    let phu = |i: usize, k: f64, n: usize| { let (a, b) = (i as f64 * k, (i + 1) as f64 * k); (a as usize..(b.ceil() as usize).min(n)).map(|j| (j, (b.min(j as f64 + 1.) - a.max(j as f64)).max(0.))).collect::<Vec<_>>() };
    let cot: Vec<_> = (0..nw).map(|i| phu(i, kx, w)).collect(); let mut ra = Vec::with_capacity(nw * nh * 4);
    for j in 0..nh { let hang = phu(j, ky, h); for c in &cot { let mut t = [0f64; 4]; let mut s = 0.;
        for &(v, a) in &hang { for &(u, b) in c { let i = ((y + v) * rong + x + u) * 4; let m = a * b; let al = p[i + 3] as f64 * m; s += m; t[3] += al; for q in 0..3 { t[q] += p[i + q] as f64 * al } } }
        let al = t[3]; ra.extend((0..3).map(|q| if al > 0. { (t[q] / al).round() as u8 } else { 0 })); ra.push((al / s).round() as u8) } }
    Some((ra, nw, nh))
}
/// điểm ảnh RGBA thành file PNG
pub fn ra_png(p: &[u8], w: usize, h: usize) -> Option<Vec<u8>> { let mut r = Pixmap::new(w as u32, h as u32)?; for (a, b) in r.pixels_mut().iter_mut().zip(p.chunks_exact(4)) { *a = tron(b) } r.encode_png().ok() }
fn tron(b: &[u8]) -> PremultipliedColorU8 { ColorU8::from_rgba(b[0], b[1], b[2], b[3]).premultiply() }

/* ======================== phần JavaScript gọi thẳng ======================== */
/// lỗi của máy thành lỗi của JavaScript
pub fn js<T>(c: &Ctx, r: std::result::Result<T, String>) -> Kq<T> { r.map_err(|e| Exception::throw_message(c, &e)) }
/// đặt hình cho bộ đồ, trả về [bề ngang, bề cao]
pub fn hinh_dat(c: Ctx, khoa: String, d: String) -> Kq<Vec<u32>> { js(&c, dat(khoa, &d).map(|(w, h)| vec![w, h]).ok_or("hình hỏng hoặc to quá".into())) }
/// {p: màu RGBA, W, H}
pub fn goi_hinh<'js>(c: Ctx<'js>, p: Vec<u8>, w: usize, h: usize) -> Kq<Object<'js>> { let o = Object::new(c.clone())?; o.set("p", TypedArray::<u8>::new(c, p)?)?; o.set("W", w)?; o.set("H", h)?; Ok(o) }
/// cắt ô x, y, w, h của tấm hình RGBA rồi thu nhỏ; trả về {d: PNG kiểu base64, p, W, H}
#[allow(clippy::too_many_arguments)]
pub fn nen<'js>(c: Ctx<'js>, p: TypedArray<'js, u8>, w: usize, h: usize, x: usize, y: usize, o: rquickjs::function::Rest<usize>) -> Kq<Object<'js>> {
    let r = (|| { let [cw, ch, co] = o.0[..] else { return None }; // không có dòng JavaScript nào chạy trong lúc đang đọc nên mảng không đổi
        let p = unsafe { p.as_bytes() }?; if w.checked_mul(h)?.checked_mul(4)? != p.len() { return None } let (q, nw, nh) = cat_thu(p, w, [x, y, cw, ch], co)?; let d = ra64(&ra_png(&q, nw, nh)?); Some((d, q, nw, nh)) })().ok_or_else(|| "không cắt được hình".to_string());
    let (d, q, nw, nh) = js(&c, r)?; let o = goi_hinh(c, q, nw, nh)?; o.set("d", d)?; Ok(o)
}
