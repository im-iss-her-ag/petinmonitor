//! Hàm `skin` của meo2d.js viết lại bằng Rust: gộp các ống thân, chân, đuôi thành một đường viền liền.
//! Đây là chỗ tốn thời gian nhất mỗi khung hình. Phải cho ra đúng từng điểm như bản JavaScript (xem tests/).
use rquickjs::{Array, Ctx, Object, Result};

type D2 = [f64; 2];
pub fn skin(ong: &[Vec<[f64; 3]>], dat: bool, ks: &[f64], h: f64, lan: usize) -> Vec<Vec<D2>> {
    let (mut x0, mut y0, mut x1, mut y1) = (1e9f64, 1e9f64, -1e9f64, -1e9f64);
    for &[x, y, r] in ong.iter().flatten() { x0 = x0.min(x - r); y0 = y0.min(y - r); x1 = x1.max(x + r); y1 = y1.max(y + r) }
    x0 -= h * 2.3; y0 -= h * 2.3;
    let (w, hh) = (((x1 - x0) / h).ceil() as i64 + 4, ((y1 - y0) / h).ceil() as i64 + 4);
    if !(0..4000).contains(&w) || !(0..4000).contains(&hh) { return vec![] }
    let (mut f, mut z) = (vec![60f32; (w * hh) as usize], vec![60f32; (w * hh) as usize]);
    for (n, d) in ong.iter().enumerate() {
        let k = ks[n]; let m = k.max(h * 2.) + h; z.fill(60.); let (mut bx0, mut bx1, mut by0, mut by1) = (w, 0, hh, 0);
        for q in d.windows(2) {
            let (a, b) = (q[0], q[1]); let (dx, dy) = (b[0] - a[0], b[1] - a[1]); let l = dx * dx + dy * dy; let l = if l == 0. { 1. } else { l };
            let xa = ((((a[0] - a[2]).min(b[0] - b[2]) - m - x0) / h).floor() as i64).max(0); let xb = ((((a[0] + a[2]).max(b[0] + b[2]) + m - x0) / h).ceil() as i64).min(w - 1);
            let ya = ((((a[1] - a[2]).min(b[1] - b[2]) - m - y0) / h).floor() as i64).max(0); let yb = ((((a[1] + a[2]).max(b[1] + b[2]) + m - y0) / h).ceil() as i64).min(hh - 1);
            bx0 = bx0.min(xa); bx1 = bx1.max(xb); by0 = by0.min(ya); by1 = by1.max(yb);
            for j in ya..=yb { for i in xa..=xb {
                let (x, y) = (x0 + i as f64 * h - a[0], y0 + j as f64 * h - a[1]); let t = ((x * dx + y * dy) / l).clamp(0., 1.); let (ex, ey) = (x - dx * t, y - dy * t);
                let v = (ex * ex + ey * ey).sqrt() - a[2] - (b[2] - a[2]) * t; let k = (j * w + i) as usize; if v < z[k] as f64 { z[k] = v as f32 }
            } }
        }
        for j in by0..=by1 { for i in bx0..=bx1 { let c = (j * w + i) as usize; let (o, d) = (f[c] as f64, z[c] as f64); let g = k - (o - d).abs(); f[c] = (o.min(d) - if g > 0. { g * g / k * 0.25 } else { 0. }) as f32 } }
    }
    if dat { for j in 0..hh { let y = y0 + j as f64 * h; for i in 0..w { let k = (j * w + i) as usize; let g = (16. - (f[k] as f64 - y).abs()).max(0.) / 16.; f[k] = ((f[k] as f64).max(y) + g * g * 4.) as f32 } } }
    // đi men theo đường viền; giữ đúng thứ tự thêm vào như Map của JavaScript
    let mut ke = vec![-1i64; (w * hh * 2) as usize]; let mut thu_tu = vec![];
    let diem = |k: i64| -> D2 { let (o, e) = (k / 2, k % 2); let (i, j) = ((o % w) as f64, (o / w) as f64); let a = f[o as usize] as f64; let b = f[(if e == 1 { o + w } else { o + 1 }) as usize] as f64; let t = a / (a - b);
        if e == 1 { [x0 + i * h, y0 + (j + t) * h] } else { [x0 + (i + t) * h, y0 + j * h] } };
    for j in 0..hh - 1 { for i in 0..w - 1 {
        let k = j * w + i; let am = |k: i64| (f[k as usize] < 0.) as u8; let c = am(k) | am(k + 1) << 1 | am(k + w + 1) << 2 | am(k + w) << 3; if c == 0 || c == 15 { continue }
        let (t, r, b, l) = (k * 2, (k + 1) * 2 + 1, (k + w) * 2, k * 2 + 1); let mut s = |u: i64, v: i64| { if ke[u as usize] < 0 { thu_tu.push(u) } ke[u as usize] = v };
        match c { 1 => s(l, t), 2 => s(t, r), 3 => s(l, r), 4 => s(r, b), 5 => { s(l, t); s(r, b) } 6 => s(t, b), 7 => s(l, b), 8 => s(b, l), 9 => s(b, t), 10 => { s(t, r); s(b, l) } 11 => s(b, r), 12 => s(r, l), 13 => s(r, t), _ => s(t, l) }
    } }
    let mut ra = vec![];
    for dau in thu_tu { let mut k = dau; let mut l = vec![]; while ke[k as usize] >= 0 { l.push(diem(k)); k = std::mem::replace(&mut ke[k as usize], -1) } if l.len() > 5 { ra.push(l) } }
    for l in &mut ra {
        for _ in 0..lan { let n = l.len(); *l = (0..n).map(|i| { let (a, p, b) = (l[(i + n - 1) % n], l[i], l[(i + 1) % n]); [(a[0] + 2. * p[0] + b[0]) / 4., (a[1] + 2. * p[1] + b[1]) / 4.] }).collect() }
        if l.len() > 24 && h <= 8. { *l = l.iter().step_by(2).copied().collect() }
    }
    ra
}

/// cửa vào từ JavaScript: ong là mảng các ống, mỗi ống là mảng [x, y, bán kính, ...]
pub fn skin_js<'js>(c: Ctx<'js>, ong: Array<'js>, dat: bool, ks: Vec<f64>, h: f64, lan: usize) -> Result<Array<'js>> {
    let mut v = Vec::with_capacity(ong.len());
    for o in ong.iter::<Array>() { let o = o?; let mut l = Vec::with_capacity(o.len()); for p in o.iter::<Array>() { let p = p?; l.push([p.get(0)?, p.get(1)?, p.get(2)?]) } v.push(l) }
    let ra = Array::new(c.clone())?;
    for (i, l) in skin(&v, dat, &ks, h, lan).iter().enumerate() { let m = Array::new(c.clone())?; for (j, p) in l.iter().enumerate() { let q = Array::new(c.clone())?; q.set(0, p[0])?; q.set(1, p[1])?; m.set(j, q)? } ra.set(i, m)? }
    Ok(ra)
}

pub fn doc_diem(a: &Array) -> Result<Vec<D2>> { a.iter::<Array>().map(|p| { let p = p?; Ok([p.get(0)?, p.get(1)?]) }).collect() }
fn trong(p: D2, q: &[D2]) -> bool { let mut c = false; let mut j = q.len().wrapping_sub(1); for i in 0..q.len() { let (a, b) = (q[i], q[j]); if (a[1] > p[1]) != (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0] { c = !c } j = i } c }

/// `under` của meo2d.js cho cả loạt điểm: điểm nào (trong những điểm `xet`) nằm đè lên các phần đã vẽ
pub fn duoi_js<'js>(pts: Array<'js>, xet: Vec<bool>, da_ve: Array<'js>) -> Result<Vec<bool>> {
    if !xet.contains(&true) { return Ok(xet) }
    let p = doc_diem(&pts)?; let mut ra = vec![false; p.len()];
    for d in da_ve.iter::<Object>() { let d = d?;
        if let Some(dia) = d.get::<_, Option<Array>>("disc")? { for c in dia.iter::<Array>() { let c = c?; let (x, y, r): (f64, f64, f64) = (c.get(0)?, c.get(1)?, c.get(2)?); let r = r - 1.2; if r <= 0. { continue }
            for (i, q) in p.iter().enumerate() { if xet[i] && !ra[i] { let (a, b) = (q[0] - x, q[1] - y); ra[i] = a * a + b * b < r * r } } } }
        else { let q = doc_diem(&d.get("pts")?)?; for i in 0..p.len() { if xet[i] && !ra[i] { ra[i] = trong(p[i], &q) } } } }
    Ok(ra)
}
/// điểm nào của `p` nằm trong một trong các hình `hinh`
pub fn trong_js<'js>(p: Array<'js>, hinh: Array<'js>) -> Result<Vec<bool>> {
    let h: Vec<Vec<D2>> = hinh.iter::<Array>().map(|a| doc_diem(&a?)).collect::<Result<_>>()?; Ok(doc_diem(&p)?.into_iter().map(|q| h.iter().any(|z| trong(q, z))).collect())
}
