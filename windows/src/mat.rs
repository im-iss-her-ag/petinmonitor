//! Mắt mèo: tìm cạnh nằm ngang trong ảnh màn hình để mèo đứng lên. Viết lại từ mat-phang.js và _lookStrip của bản Ubuntu.
//! Ảnh chỉ nằm trong bộ nhớ, không ghi ra đĩa, không gửi đi đâu.

/// Ảnh BGRA, 4 byte một điểm.
pub struct Anh { pub px: Vec<u8>, pub w: usize, pub h: usize }
impl Anh { fn xa(&self, a: usize, b: usize) -> i32 { (0..3).map(|i| (self.px[a + i] as i32 - self.px[b + i] as i32).abs()).max().unwrap() } }

/// `che`: những ô có mèo [x0,y0,x1,y1], bỏ qua. `k`: tỉ lệ phóng của màn hình. Mọi số đều là điểm ảnh của ảnh. Trả về [x0, x1, y].
pub fn mat_phang(a: &Anh, che: &[[f64; 4]], k: f64) -> Vec<[usize; 3]> {
    let (dai, ho) = ((100. * k) as usize, (8. * k) as usize); let mut ra: Vec<[usize; 3]> = vec![];
    for y in 3..a.h.saturating_sub(3) {
        let my: Vec<_> = che.iter().filter(|q| y as f64 > q[1] && (y as f64) < q[3]).collect();
        let (mut s, mut e, mut ru, mut rl, mut thay) = (None, 0, 0, 0, 0); let mut x = 0;
        while x < a.w + 2 {
            let (mut trung, mut la) = (false, false);
            if x < a.w {
                if my.iter().any(|q| x as f64 > q[0] && (x as f64) < q[2]) { la = true } else {
                    let l = (y * a.w + x) * 4; let u = l - a.w * 4;
                    if a.xa(l, u) >= 4 { if s.is_none() { trung = true; ru = u; rl = l } else { trung = a.xa(u, ru) <= 7 || a.xa(l, rl) <= 7 } }
                }
            }
            if trung { if s.is_none() { s = Some(x); thay = 0 } e = x; thay += 2 }
            else if let Some(d) = s && (!la && x - e > ho || x >= a.w) { if e - d >= dai && thay as f64 >= (e - d) as f64 * 0.9 { ra.push([d, e, y]) } s = None }
            x += 2;
        }
    }
    // viền dày 1-2 điểm sinh ra hai cạnh sát nhau: giữ cạnh trên
    let mut giu: Vec<[usize; 3]> = vec![]; let sat = (12. * k) as usize;
    for q in ra { if giu.iter().any(|g| q[2] - g[2] < sat && (g[1].min(q[1]) as f64 - g[0].max(q[0]) as f64) > (q[1] - q[0]) as f64 * 0.5) { continue } giu.push(q) }
    giu.sort_by_key(|q| std::cmp::Reverse(q[1] - q[0])); giu.truncate(120); giu
}

/// Dải nhỏ cao khoảng 10 điểm quanh chân mèo: cạnh còn thấy được bao nhiêu phần. `tam`, `ne`: chỗ mèo che. None: nhìn được ít quá, không kết luận.
pub fn dai(a: &Anh, tam: f64, ne: f64, k: f64) -> Option<f64> {
    let (mut het, mut co) = (0, 0); let (v0, v1) = ((3. * k) as usize, ((8. * k) as usize).min(a.h));
    let mut x = 0.; while (x as usize) < a.w { let i = x as usize; x += 2. * k; if (i as f64 - tam).abs() < ne { continue } het += 1;
        if (v0.max(1)..v1).any(|v| { let l = (v * a.w + i) * 4; a.xa(l, l - a.w * 4) >= 4 }) { co += 1 } }
    (het >= 10).then(|| co as f64 / het as f64)
}

#[cfg(test)]
mod thu {
    use super::*;
    fn trang(w: usize, h: usize) -> Anh { Anh { px: vec![255; w * h * 4], w, h } }
    #[test] fn thay_vach_ngang() {
        let mut a = trang(600, 200); for x in 100..400 { for y in 80..84 { let i = (y * 600 + x) * 4; a.px[i..i + 3].fill(120) } }
        assert_eq!(mat_phang(&a, &[], 1.), vec![[100, 398, 80]]);
        assert!(mat_phang(&trang(600, 200), &[], 1.).is_empty());
        assert!(mat_phang(&a, &[[90., 60., 410., 100.]], 1.).is_empty(), "chỗ có mèo che thì phải bỏ qua");
    }
    #[test] fn dai_con_hay_mat() {
        let mut a = trang(300, 10); assert_eq!(dai(&a, 150., 48., 1.), Some(0.)); for x in 0..300 { for y in 5..10 { let i = (y * 300 + x) * 4; a.px[i..i + 3].fill(100) } }
        assert_eq!(dai(&a, 150., 48., 1.), Some(1.)); assert_eq!(dai(&a, 150., 145., 1.), None);
    }
}
