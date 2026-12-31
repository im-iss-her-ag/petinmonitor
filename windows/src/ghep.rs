//! Một món đồ bày trên màn hình (cây đào, nồi bánh...) gồm nhiều lớp hình. Mỗi lớp chỉ vẽ một lần, sau đó xoay, dời, làm mờ rồi chồng lên nhau ở đây.
//! Mọi điểm ảnh đều nhân sẵn độ trong, bốn kênh được đối xử như nhau nên thứ tự màu nào cũng được.
use tiny_skia::Pixmap;

/// ảnh của một lớp; x, y: góc trên trái của ảnh tính theo toạ độ hình vẽ, k: một đơn vị hình vẽ là mấy điểm ảnh
pub struct Lop { pub anh: Pixmap, pub x: f64, pub y: f64, pub k: f64 }
#[derive(Default)]
pub struct Mon { pub lop: Vec<Option<Lop>>, cu: Vec<f64> }
/// ảnh đã ghép và góc trên trái của nó so với gốc món đồ
pub struct Ra { pub anh: Pixmap, pub x: i32, pub y: i32 }

pub const SO: usize = 8; // mỗi lớp gửi sang chừng này số: thứ tự lớp, sáu số của phép dời hình (điểm ảnh), độ rõ
const NAC: f64 = 24.; // khung ảnh nới theo từng nấc để cửa sổ khỏi đổi cỡ liên tục

fn goc(l: &Lop, m: &[f64]) -> [(f64, f64); 4] { let (w, h) = (l.anh.width() as f64 / l.k, l.anh.height() as f64 / l.k);
    [(l.x, l.y), (l.x + w, l.y), (l.x, l.y + h), (l.x + w, l.y + h)].map(|(x, y)| (m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5])) }

impl Mon {
    pub fn dat(&mut self, i: usize, l: Lop) { if i > 400 { return } while self.lop.len() <= i { self.lop.push(None) } self.lop[i] = Some(l); self.cu.clear() }
    /// None: nhìn không khác gì lần trước nên khỏi vẽ. `ep`: vẽ dù thế nào
    pub fn ve(&mut self, so: &[f64], ep: bool) -> Option<Ra> {
        if so.len() % SO != 0 || so.iter().any(|v| !v.is_finite()) { return None }
        let ds: Vec<(&Lop, &[f64])> = so.chunks_exact(SO).filter(|q| q[7] > 0.004).filter_map(|q| Some((self.lop.get(q[0] as usize)?.as_ref()?, q))).collect();
        if !ep && self.cu.len() == so.len() && so.chunks_exact(SO).zip(self.cu.chunks_exact(SO)).all(|(a, b)| a[0] == b[0] && (a[7] - b[7]).abs() < 0.02 && self.lop.get(a[0] as usize).and_then(|l| l.as_ref()).is_none_or(|l| goc(l, &a[1..7]).iter().zip(goc(l, &b[1..7])).all(|(p, q)| (p.0 - q.0).abs() < 0.3 && (p.1 - q.1).abs() < 0.3))) { return None }
        let (mut x0, mut y0, mut x1, mut y1) = (1e9f64, 1e9f64, -1e9f64, -1e9f64);
        for (l, q) in &ds { for (x, y) in goc(l, &q[1..7]) { x0 = x0.min(x); y0 = y0.min(y); x1 = x1.max(x); y1 = y1.max(y) } }
        if x1 <= x0 || x1 - x0 > 5000. || y1 - y0 > 4000. { return None }
        let (x, y) = ((x0 / NAC).floor() * NAC, (y0 / NAC).floor() * NAC); let (w, h) = (((x1 - x) / NAC).ceil() * NAC, ((y1 - y) / NAC).ceil() * NAC);
        let mut anh = Pixmap::new(w as u32, h as u32)?; for (l, q) in &ds { chong(&mut anh, l, &q[1..7], x, y, q[7]) }
        self.cu = so.to_vec(); Some(Ra { anh, x: x as i32, y: y as i32 })
    }
}

/// chồng một lớp lên ảnh: nội suy bốn điểm quanh mỗi chỗ, tính bằng số nguyên cho nhanh
fn chong(d: &mut Pixmap, l: &Lop, m: &[f64], ox: f64, oy: f64, mo: f64) {
    let det = m[0] * m[3] - m[1] * m[2]; if det.abs() < 1e-6 { return } let mo = (mo.clamp(0., 1.) * 256.).round() as u32;
    // từ điểm ảnh của ảnh ghép ngược về điểm ảnh của lớp
    let (ia, ib, ic, id) = (m[3] / det * l.k, -m[1] / det * l.k, -m[2] / det * l.k, m[0] / det * l.k); let (tx, ty) = (m[4] - ox, m[5] - oy);
    let (w, h) = (l.anh.width() as i64, l.anh.height() as i64); let (dw, dh) = (d.width() as i64, d.height() as i64); let nguon: &[u8] = l.anh.data();
    let g = goc(l, m); let (mut y0, mut y1) = (1e9f64, -1e9f64); for (_, y) in g { y0 = y0.min(y - oy); y1 = y1.max(y - oy) }
    let lay = |x: i64, y: i64| -> u32 { if x < 0 || y < 0 || x >= w || y >= h { return 0 } let i = ((y * w + x) * 4) as usize; u32::from_le_bytes([nguon[i], nguon[i + 1], nguon[i + 2], nguon[i + 3]]) };
    let dich = d.data_mut();
    for j in (y0.floor() as i64).max(0)..(y1.ceil() as i64).min(dh) {
        let (px, py) = (0.5 - tx, j as f64 + 0.5 - ty); let u0 = ia * px + ic * py - l.x * l.k - 0.5; let v0 = ib * px + id * py - l.y * l.k - 0.5;
        // khúc nào của hàng này rơi vào trong lớp
        let (mut a, mut b) = (0f64, dw as f64); for (p, q, dai) in [(u0, ia, w), (v0, ib, h)] { if q.abs() < 1e-9 { if p < -1. || p > dai as f64 { b = -1. } } else { let (s, t) = ((-1. - p) / q, (dai as f64 - p) / q); a = a.max(s.min(t)); b = b.min(s.max(t)) } }
        let (a, b) = (a.ceil() as i64, b.floor() as i64 + 1); if a >= b.min(dw) { continue } let b = b.min(dw);
        let f = 65536.; let (du, dv) = ((ia * f) as i64, (ib * f) as i64); let (mut u, mut v) = (((u0 + ia * a as f64) * f) as i64, ((v0 + ib * a as f64) * f) as i64);
        for i in a..b {
            let (x, y, fx, fy) = (u >> 16, v >> 16, (u >> 8 & 255) as u32, (v >> 8 & 255) as u32); u += du; v += dv;
            let (p, q, r, s) = if x >= 0 && y >= 0 && x + 1 < w && y + 1 < h { let k = ((y * w + x) * 4) as usize; let n = k + (w * 4) as usize; let c = |k: usize| u32::from_le_bytes([nguon[k], nguon[k + 1], nguon[k + 2], nguon[k + 3]]); (c(k), c(k + 4), c(n), c(n + 4)) } else { (lay(x, y), lay(x + 1, y), lay(x, y + 1), lay(x + 1, y + 1)) };
            if p | q | r | s == 0 { continue }
            let c = if p == q && p == r && p == s { p } else { let tron = |a: u32, b: u32, t: u32| { let n = 256 - t; ((a & 0xff00ff) * n + (b & 0xff00ff) * t >> 8 & 0xff00ff) | (((a >> 8 & 0xff00ff) * n + (b >> 8 & 0xff00ff) * t) & 0xff00ff00) }; tron(tron(p, q, fx), tron(r, s, fx), fy) };
            let c = if mo < 256 { ((c & 0xff00ff) * mo >> 8 & 0xff00ff) | ((c >> 8 & 0xff00ff) * mo & 0xff00ff00) } else { c };
            let k = ((j * dw + i) * 4) as usize; let o = &mut dich[k..k + 4]; let n = 256 - ((c >> 24) + (c >> 31)); // 255 thành 256 để chỗ đặc thì phủ kín
            let e = u32::from_le_bytes([o[0], o[1], o[2], o[3]]); let r = if n == 0 { c } else { c.wrapping_add(((e & 0xff00ff) * n >> 8 & 0xff00ff) | ((e >> 8 & 0xff00ff) * n & 0xff00ff00)) }; o.copy_from_slice(&r.to_le_bytes())
        }
    }
}

#[cfg(test)]
mod thu {
    use super::*; use tiny_skia::Color;
    fn vuong(c: Color) -> Lop { let mut anh = Pixmap::new(20, 20).unwrap(); anh.fill(c); Lop { anh, x: -10., y: -10., k: 1. } }
    #[test] fn dat_dung_cho_va_phu_kin() {
        let mut m = Mon::default(); m.dat(0, vuong(Color::from_rgba8(200, 100, 50, 255))); let r = m.ve(&[0., 1., 0., 0., 1., 0., 0., 1.], false).unwrap();
        let tai = |r: &Ra, x: i32, y: i32| { let p = r.anh.pixel((x - r.x) as u32, (y - r.y) as u32).unwrap(); [p.red(), p.green(), p.blue(), p.alpha()] };
        assert_eq!(tai(&r, 0, 0), [200, 100, 50, 255]); assert_eq!(tai(&r, -10, -10), [200, 100, 50, 255]); assert_eq!(tai(&r, 11, 0), [0; 4]);
        assert!(m.ve(&[0., 1., 0., 0., 1., 0.1, 0., 1.], false).is_none(), "nhích chưa tới một phần ba điểm thì khỏi vẽ"); assert!(m.ve(&[0., 1., 0., 0., 1., 3., 0., 1.], false).is_some());
        // xoay một góc vuông, mờ một nửa
        let r = m.ve(&[0., 0., 1., -1., 0., 0., 0., 0.5], false).unwrap(); let p = tai(&r, 3, 3); assert!(p[3].abs_diff(127) <= 1 && p[0].abs_diff(100) <= 1, "{p:?}");
    }
    #[test] fn chong_hai_lop_khong_tran_so() {
        let mut m = Mon::default(); m.dat(0, vuong(Color::WHITE)); m.dat(1, vuong(Color::from_rgba8(255, 255, 255, 130))); for g in 0..60 { let g = g as f64 / 9.; let (c, s) = (g.cos(), g.sin());
            let r = m.ve(&[0., c, s, -s, c, 0., 0., 1., 1., c, s, -s, c, 2.3, 1.7, 0.9], true).unwrap(); for p in r.anh.pixels() { assert!(p.alpha() >= p.red() && p.red() == p.green()); } let giua = r.anh.pixel((-r.x) as u32, (-r.y) as u32).unwrap(); assert!(giua.alpha() >= 253, "{giua:?}") }
    }
}
