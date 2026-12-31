//! Bút vẽ cho JavaScript, cùng tên hàm với Cairo, nên mã vẽ của bản Ubuntu dùng lại nguyên xi.
//! Vẽ bằng tiny-skia. Kênh đỏ và xanh được đổi chỗ ngay từ đầu để ra đúng thứ tự BGRA mà Windows cần.
use rquickjs::{Array, Class, Ctx, Function, Object, Result, class::Trace};
use std::{cell::RefCell, f32::consts::PI, rc::Rc};
use tiny_skia::*;

#[derive(Clone)]
struct Net { tf: Transform, clip: Option<Rc<Mask>>, mau: Color, day: f32, co: f32, dau: LineCap, chan: bool }

/// Phần vẽ thật, không biết gì về JavaScript.
pub struct Tranh { pub px: Pixmap, duong: PathBuilder, nay: Net, cat: Vec<Net>, diem: (f32, f32), chu: Option<Rc<Chu>> }

impl Tranh {
    pub fn moi(w: u32, h: u32, chu: Option<Rc<Chu>>) -> Self {
        let nay = Net { tf: Transform::identity(), clip: None, mau: Color::BLACK, day: 2., co: 13., dau: LineCap::Butt, chan: false };
        Tranh { px: Pixmap::new(w.max(1), h.max(1)).unwrap(), duong: PathBuilder::new(), nay, cat: vec![], diem: (0., 0.), chu }
    }
    fn d(&self, x: f32, y: f32) -> (f32, f32) { let mut p = Point::from_xy(x, y); self.nay.tf.map_point(&mut p); (p.x, p.y) }
    fn di(&mut self, x: f32, y: f32) { let p = self.d(x, y); self.duong.move_to(p.0, p.1); self.diem = (x, y) }
    fn toi(&mut self, x: f32, y: f32) { let p = self.d(x, y); if self.duong.is_empty() { self.duong.move_to(p.0, p.1) } else { self.duong.line_to(p.0, p.1) } self.diem = (x, y) }
    fn cong(&mut self, a: f32, b: f32, c: f32, d: f32, x: f32, y: f32) {
        let (p, q, r) = (self.d(a, b), self.d(c, d), self.d(x, y)); self.duong.cubic_to(p.0, p.1, q.0, q.1, r.0, r.1); self.diem = (x, y)
    }
    fn cung(&mut self, x: f32, y: f32, r: f32, a: f32, b: f32) {
        self.toi(x + a.cos() * r, y + a.sin() * r); let n = ((b - a).abs() / (PI / 2.)).ceil().max(1.); let s = (b - a) / n; let k = 4. / 3. * (s / 4.).tan() * r;
        for i in 0..n as i32 { let (u, v) = (a + s * i as f32, a + s * (i + 1) as f32); let (cu, su, cv, sv) = (u.cos(), u.sin(), v.cos(), v.sin());
            self.cong(x + r * cu - k * su, y + r * su + k * cu, x + r * cv + k * sv, y + r * sv - k * cv, x + r * cv, y + r * sv) }
    }
    fn lay(&mut self, giu: bool) -> Option<Path> { let b = if giu { self.duong.clone() } else { std::mem::take(&mut self.duong) }; b.finish() }
    fn son(&self) -> Paint<'static> { let mut p = Paint::default(); p.set_color(self.nay.mau); p.anti_alias = true; p }
    fn to(&mut self, giu: bool) { if let Some(p) = self.lay(giu) { let s = self.son(); self.px.fill_path(&p, &s, FillRule::Winding, Transform::identity(), self.nay.clip.as_deref()) } }
    fn vien(&mut self, giu: bool) { if let Some(p) = self.lay(giu) { let t = self.nay.tf; let k = (t.sx * t.sy - t.kx * t.ky).abs().sqrt(); let s = self.son();
        let n = Stroke { width: self.nay.day * k, line_join: LineJoin::Round, line_cap: self.nay.dau, ..Default::default() }; self.px.stroke_path(&p, &s, &n, Transform::identity(), self.nay.clip.as_deref()) } }
    fn khoet(&mut self) {
        // đường rỗng thì cắt hết, giống Cairo
        let Some(p) = self.lay(false) else { self.nay.clip = Mask::new(self.px.width(), self.px.height()).map(Rc::new); return };
        let m = match &self.nay.clip { Some(c) => { let mut m = (**c).clone(); m.intersect_path(&p, FillRule::Winding, true, Transform::identity()); m }
            None => { let mut m = Mask::new(self.px.width(), self.px.height()).unwrap(); m.fill_path(&p, FillRule::Winding, true, Transform::identity()); m } };
        self.nay.clip = Some(Rc::new(m))
    }
    fn viet(&mut self, s: &str) {
        let Some(c) = self.chu.clone() else { return }; let (co, chan) = (self.nay.co, self.nay.chan); let (mut x, y) = self.diem; self.duong = PathBuilder::new();
        for ch in s.chars() { x += c.net(ch, co, chan, |b| { let f = |p: (f32, f32)| (x + p.0, y - p.1); match b { B::M(p) => { let p = f(p); self.di(p.0, p.1) } B::L(p) => { let p = f(p); self.toi(p.0, p.1) }
            B::C(a, b, p) => { let (a, b, p) = (f(a), f(b), f(p)); self.cong(a.0, a.1, b.0, b.1, p.0, p.1) } B::Z => self.duong.close() } }) }
        self.to(false); self.diem = (x, y)
    }
}

/// Phông chữ đọc thẳng từ file của Windows; `chan`: phông có chân, để viết câu đối.
pub struct Chu { du_lieu: Vec<u8>, chan: Option<Vec<u8>> }
enum B { M((f32, f32)), L((f32, f32)), C((f32, f32), (f32, f32), (f32, f32)), Z }
struct Vach<F: FnMut(B)> { k: f32, p: (f32, f32), f: F }
impl<F: FnMut(B)> ttf_parser::OutlineBuilder for Vach<F> {
    fn move_to(&mut self, x: f32, y: f32) { self.p = (x * self.k, y * self.k); (self.f)(B::M(self.p)) }
    fn line_to(&mut self, x: f32, y: f32) { self.p = (x * self.k, y * self.k); (self.f)(B::L(self.p)) }
    fn quad_to(&mut self, a: f32, b: f32, x: f32, y: f32) {
        let (a, b, x, y, p) = (a * self.k, b * self.k, x * self.k, y * self.k, self.p); let t = 2. / 3.;
        (self.f)(B::C((p.0 + (a - p.0) * t, p.1 + (b - p.1) * t), (x + (a - x) * t, y + (b - y) * t), (x, y))); self.p = (x, y)
    }
    fn curve_to(&mut self, a: f32, b: f32, c: f32, d: f32, x: f32, y: f32) { let k = self.k; self.p = (x * k, y * k); (self.f)(B::C((a * k, b * k), (c * k, d * k), self.p)) }
    fn close(&mut self) { (self.f)(B::Z) }
}
impl Chu {
    pub fn doc(files: &[std::path::PathBuf], chan: &[std::path::PathBuf]) -> Option<Rc<Chu>> { let mo = |l: &[std::path::PathBuf]| l.iter().find_map(|f| { let d = std::fs::read(f).ok()?; ttf_parser::Face::parse(&d, 0).ok()?; Some(d) }); Some(Rc::new(Chu { du_lieu: mo(files)?, chan: mo(chan) })) }
    /// gửi nét của một chữ cho `f`, trả về bề ngang
    fn net(&self, c: char, co: f32, chan: bool, f: impl FnMut(B)) -> f32 {
        let Ok(t) = ttf_parser::Face::parse(self.chan.as_ref().filter(|_| chan).unwrap_or(&self.du_lieu), 0) else { return 0. }; let k = co / t.units_per_em() as f32; let Some(g) = t.glyph_index(c) else { return co * 0.3 };
        t.outline_glyph(g, &mut Vach { k, p: (0., 0.), f }); t.glyph_hor_advance(g).unwrap_or(0) as f32 * k
    }
    fn rong(&self, s: &str, co: f32, chan: bool) -> f32 { s.chars().map(|c| self.net(c, co, chan, |_| ())).sum() }
}

/// Vỏ cho JavaScript cầm.
#[rquickjs::class(rename = "But")]
pub struct But { pub t: Rc<RefCell<Tranh>> }
impl<'js> Trace<'js> for But { fn trace<'a>(&self, _: rquickjs::class::Tracer<'a, 'js>) {} }
unsafe impl<'js> rquickjs::JsLifetime<'js> for But { type Changed<'to> = But; }

#[rquickjs::methods(rename_all = "camelCase")]
impl But {
    fn new_path(&self) { self.t.borrow_mut().duong = PathBuilder::new() }
    fn move_to(&self, x: f64, y: f64) { self.t.borrow_mut().di(x as f32, y as f32) }
    fn line_to(&self, x: f64, y: f64) { self.t.borrow_mut().toi(x as f32, y as f32) }
    fn curve_to(&self, a: f64, b: f64, c: f64, d: f64, x: f64, y: f64) { self.t.borrow_mut().cong(a as f32, b as f32, c as f32, d as f32, x as f32, y as f32) }
    fn arc(&self, x: f64, y: f64, r: f64, a: f64, b: f64) { self.t.borrow_mut().cung(x as f32, y as f32, r as f32, a as f32, (b as f32).min(a as f32 + 2. * PI)) }
    fn rectangle(&self, x: f64, y: f64, w: f64, h: f64) { let mut t = self.t.borrow_mut(); let (x, y, w, h) = (x as f32, y as f32, w as f32, h as f32); t.di(x, y); t.toi(x + w, y); t.toi(x + w, y + h); t.toi(x, y + h); t.duong.close() }
    /// cả một đường kín: `cong` thì các điểm là điểm điều khiển, đường đi qua trung điểm. Giống hệt `path` trong meo2d.js
    fn duong(&self, q: Array<'_>, cong: bool, noi: bool) -> Result<()> {
        let p = crate::da::doc_diem(&q)?; let mut t = self.t.borrow_mut(); if !noi { t.duong = PathBuilder::new() } let n = p.len(); if n == 0 { return Ok(()) } let f = |a: [f64; 2]| (a[0] as f32, a[1] as f32);
        if cong { let giua = |i: usize| { let (a, b) = (p[i % n], p[(i + 1) % n]); [(a[0] + b[0]) / 2., (a[1] + b[1]) / 2.] }; let (x, y) = f(giua(n - 1)); t.di(x, y);
            for i in 0..n { let ((a, b), (x, y)) = (f(p[i]), f(giua(i))); let (c, d) = (t.d(a, b), t.d(x, y)); t.duong.quad_to(c.0, c.1, d.0, d.1); t.diem = (x, y) } }
        else { for (i, a) in p.iter().enumerate() { let (x, y) = f(*a); if i == 0 { t.di(x, y) } else { t.toi(x, y) } } }
        t.duong.close(); Ok(())
    }
    fn close_path(&self) { self.t.borrow_mut().duong.close() }
    fn fill(&self) { self.t.borrow_mut().to(false) }
    fn fill_preserve(&self) { self.t.borrow_mut().to(true) }
    fn stroke(&self) { self.t.borrow_mut().vien(false) }
    fn stroke_preserve(&self) { self.t.borrow_mut().vien(true) }
    fn clip(&self) { self.t.borrow_mut().khoet() }
    fn save(&self) { let mut t = self.t.borrow_mut(); let n = t.nay.clone(); t.cat.push(n) }
    fn restore(&self) { let mut t = self.t.borrow_mut(); if let Some(n) = t.cat.pop() { t.nay = n } }
    fn translate(&self, x: f64, y: f64) { let mut t = self.t.borrow_mut(); t.nay.tf = t.nay.tf.pre_translate(x as f32, y as f32) }
    fn scale(&self, x: f64, y: f64) { let mut t = self.t.borrow_mut(); t.nay.tf = t.nay.tf.pre_scale(x as f32, y as f32) }
    fn rotate(&self, a: f64) { let mut t = self.t.borrow_mut(); t.nay.tf = t.nay.tf.pre_concat(Transform::from_rotate((a as f32).to_degrees())) }
    #[qjs(rename = "setSourceRGB")]
    fn mau3(&self, r: f64, g: f64, b: f64) { self.mau4(r, g, b, 1.) }
    #[qjs(rename = "setSourceRGBA")]
    fn mau4(&self, r: f64, g: f64, b: f64, a: f64) { let k = |v: f64| (v as f32).clamp(0., 1.); self.t.borrow_mut().nay.mau = Color::from_rgba(k(b), k(g), k(r), k(a)).unwrap() }
    fn set_line_width(&self, w: f64) { self.t.borrow_mut().nay.day = w as f32 }
    fn set_line_join(&self, _k: i32) {} // lúc nào cũng bo tròn
    fn set_line_cap(&self, k: i32) { self.t.borrow_mut().nay.dau = match k { 1 => LineCap::Round, 2 => LineCap::Square, _ => LineCap::Butt } }
    fn select_font_face(&self, t: String, _s: i32, _w: i32) { self.t.borrow_mut().nay.chan = t.contains("Serif") } // chỉ phân biệt có chân hay không, lúc nào cũng đậm
    fn set_font_size(&self, c: f64) { self.t.borrow_mut().nay.co = c as f32 }
    fn text_extents<'js>(&self, c: Ctx<'js>, s: String) -> Result<Object<'js>> { let t = self.t.borrow(); let o = Object::new(c)?; o.set("width", t.chu.as_ref().map_or(0., |c| c.rong(&s, t.nay.co, t.nay.chan)))?; Ok(o) }
    fn show_text(&self, s: String) { self.t.borrow_mut().viet(&s) }
}

/// đưa bút cho hàm JavaScript `f` vẽ lên một tờ giấy trong suốt w x h
pub fn ve_js<'js>(c: Ctx<'js>, w: u32, h: u32, chu: Option<Rc<Chu>>, f: Function<'js>) -> Result<Pixmap> { ve_tu(c, w, h, chu, f, Transform::identity()) }
/// vẽ một lớp của món đồ bày: `o` là khung của nó theo toạ độ hình vẽ, phóng `k` lần
pub fn ve_lop<'js>(c: Ctx<'js>, o: &[f64], k: f64, chu: Option<Rc<Chu>>, f: Function<'js>) -> Result<Option<crate::ghep::Lop>> {
    let [x0, y0, x1, y1] = *o else { return Ok(None) }; let (w, h) = (((x1 - x0) * k).ceil(), ((y1 - y0) * k).ceil()); if !(w >= 1. && h >= 1. && w <= 3000. && h <= 3000.) { return Ok(None) }
    let anh = ve_tu(c, w as u32, h as u32, chu, f, Transform::from_scale(k as f32, k as f32).pre_translate(-x0 as f32, -y0 as f32))?; Ok(Some(crate::ghep::Lop { anh, x: x0, y: y0, k }))
}
fn ve_tu<'js>(c: Ctx<'js>, w: u32, h: u32, chu: Option<Rc<Chu>>, f: Function<'js>, tf: Transform) -> Result<Pixmap> {
    let t = Rc::new(RefCell::new(Tranh::moi(w, h, chu))); t.borrow_mut().nay.tf = tf; f.call::<_, ()>((Class::instance(c, But { t: t.clone() })?,))?;
    let mut t = t.borrow_mut(); Ok(std::mem::replace(&mut t.px, Pixmap::new(1, 1).unwrap()))
}
