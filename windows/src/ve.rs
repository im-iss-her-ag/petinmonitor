//! Bút vẽ cho JavaScript, cùng tên hàm với Cairo, nên mã vẽ của bản Ubuntu dùng lại nguyên xi.
//! Vẽ bằng tiny-skia. Kênh đỏ và xanh được đổi chỗ ngay từ đầu để ra đúng thứ tự BGRA mà Windows cần.
use crate::hinh::Hinh;
use rquickjs::{Array, Class, Ctx, Function, Object, Result, class::Trace};
use std::{cell::{OnceCell, RefCell}, collections::HashMap, f32::consts::PI, rc::Rc};
use tiny_skia::*;

/// Một chỗ khoét. Mặt nạ to bằng cả tờ giấy nên rất tốn, chỉ dựng khi thật sự cần: nét nằm gọn trong khung chữ nhật thì khỏi cần, nằm hẳn bên ngoài thì khỏi vẽ.
struct Khoet { duong: Option<Path>, vuong: bool, khung: Rect, cha: Option<Rc<Khoet>>, co: (u32, u32), ma: OnceCell<Mask> }
impl Khoet {
    /// phần của `b` nằm trên tờ giấy không bị khoét mất chút nào
    fn trong(&self, b: Rect) -> bool { let (w, h) = (self.co.0 as f32, self.co.1 as f32); self.vuong && b.left().max(0.) >= self.khung.left().ceil() && b.top().max(0.) >= self.khung.top().ceil() && b.right().min(w) <= self.khung.right().floor() && b.bottom().min(h) <= self.khung.bottom().floor() && self.cha.as_ref().is_none_or(|c| c.trong(b)) }
    fn ngoai(&self, b: Rect) -> bool { self.duong.is_none() || b.right() <= self.khung.left() || b.left() >= self.khung.right() || b.bottom() <= self.khung.top() || b.top() >= self.khung.bottom() || self.cha.as_ref().is_some_and(|c| c.ngoai(b)) }
    fn ma(&self) -> &Mask { self.ma.get_or_init(|| { let moi = || Mask::new(self.co.0, self.co.1).unwrap(); let Some(p) = &self.duong else { return moi() }; let t = Transform::identity();
        match &self.cha { Some(c) if !c.trong(self.khung) => { let mut m = c.ma().clone(); m.intersect_path(p, FillRule::Winding, true, t); m } _ => { let mut m = moi(); m.fill_path(p, FillRule::Winding, true, t); m } } }) }
}
/// đường này có phải một hình chữ nhật nằm ngay ngắn không
fn la_vuong(p: &Path) -> bool { let q = p.points(); (q.len() == 4 || q.len() == 5 && q[0] == q[4]) && p.segments().all(|v| matches!(v, PathSegment::MoveTo(_) | PathSegment::LineTo(_) | PathSegment::Close)) && (0..4).all(|i| { let (a, b, c) = (q[i], q[(i + 1) % 4], q[(i + 2) % 4]); (a.x == b.x && b.y == c.y) || (a.y == b.y && b.x == c.x) }) }

#[derive(Clone)]
struct Net { tf: Transform, clip: Option<Rc<Khoet>>, mau: Color, hinh: Option<(Rc<Hinh>, f32, f32)>, day: f32, co: f32, dau: LineCap, chu: Kieu }
/// kiểu chữ: đậm vừa (bong bóng, tên), thường (lời trong bảng mèo), có chân
#[derive(Clone, Copy, PartialEq)]
enum Kieu { Dam, Thuong, Chan }

/// Phần vẽ thật, không biết gì về JavaScript.
pub struct Tranh { pub px: Pixmap, duong: PathBuilder, nay: Net, cat: Vec<Net>, diem: (f32, f32), chu: Option<Rc<Chu>> }

impl Tranh {
    pub fn moi(w: u32, h: u32, chu: Option<Rc<Chu>>) -> Self { Self::tren(Pixmap::new(w.max(1), h.max(1)).unwrap(), chu) }
    /// vẽ tiếp lên một tờ giấy đang có
    pub fn tren(px: Pixmap, chu: Option<Rc<Chu>>) -> Self {
        let nay = Net { tf: Transform::identity(), clip: None, mau: Color::BLACK, hinh: None, day: 2., co: 13., dau: LineCap::Butt, chu: Kieu::Dam };
        Tranh { px, duong: PathBuilder::new(), nay, cat: vec![], diem: (0., 0.), chu }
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
    fn to(&mut self, giu: bool) { if let Some(p) = self.lay(giu) { let s = self.son(); self.qua(p.bounds(), |px, m| px.fill_path(&p, &s, FillRule::Winding, Transform::identity(), m)) } }
    fn vien(&mut self, giu: bool) { if let Some(p) = self.lay(giu) { let t = self.nay.tf; let k = (t.sx * t.sy - t.kx * t.ky).abs().sqrt(); let s = self.son();
        let n = Stroke { width: self.nay.day * k, line_join: LineJoin::Round, line_cap: self.nay.dau, ..Default::default() }; let r = n.width * 0.75 + 1.; let b = p.bounds();
        if let Some(b) = Rect::from_ltrb(b.left() - r, b.top() - r, b.right() + r, b.bottom() + r) { self.qua(b, |px, m| px.stroke_path(&p, &s, &n, Transform::identity(), m)) } } }
    /// vẽ một nét chiếm khung `b` qua chỗ khoét đang có
    fn qua(&mut self, b: Rect, f: impl FnOnce(&mut Pixmap, Option<&Mask>)) { match &self.nay.clip { None => f(&mut self.px, None), Some(c) if c.ngoai(b) => {} Some(c) if c.trong(b) => f(&mut self.px, None), Some(c) => { let c = c.clone(); f(&mut self.px, Some(c.ma())) } } }
    fn khoet(&mut self) {
        // đường rỗng thì cắt hết, giống Cairo
        // khoét hình chữ nhật thì làm tròn theo điểm ảnh, nhờ vậy nét nằm gọn trong đó khỏi cần mặt nạ
        let p = self.lay(false).and_then(|p| if la_vuong(&p) { let b = p.bounds(); Rect::from_ltrb(b.left().round(), b.top().round(), b.right().round(), b.bottom().round()).filter(|r| r.width() > 0. && r.height() > 0.).map(PathBuilder::from_rect) } else { Some(p) }); let khung = p.as_ref().map_or(Rect::from_xywh(0., 0., 0., 0.).unwrap(), |p| p.bounds());
        self.nay.clip = Some(Rc::new(Khoet { vuong: p.as_ref().is_some_and(la_vuong), duong: p, khung, cha: self.nay.clip.take(), co: (self.px.width(), self.px.height()), ma: OnceCell::new() }))
    }
    /// dán một hình đã vẽ sẵn cho cỡ `w` x `h`; hình đúng cỡ và không xoay thì chép thẳng từng điểm
    fn dan(&mut self, a: &Pixmap, x: f32, y: f32, w: f32, h: f32, mo: f32) {
        let t = self.nay.tf.pre_translate(x, y); let mut g = [Point::from_xy(0., 0.), Point::from_xy(w, 0.), Point::from_xy(w, h), Point::from_xy(0., h)]; t.map_points(&mut g);
        let (x0, x1) = g.iter().fold((f32::MAX, f32::MIN), |q, p| (q.0.min(p.x), q.1.max(p.x))); let (y0, y1) = g.iter().fold((f32::MAX, f32::MIN), |q, p| (q.0.min(p.y), q.1.max(p.y))); let Some(b) = Rect::from_ltrb(x0 - 1., y0 - 1., x1 + 1., y1 + 1.) else { return };
        let thang = t.kx == 0. && t.ky == 0. && t.sx > 0. && t.sy > 0.; let son = PixmapPaint { opacity: mo.clamp(0., 1.), quality: if thang { FilterQuality::Nearest } else { FilterQuality::Bilinear }, ..Default::default() };
        let (ix, iy, t) = if thang { (t.tx.round() as i32, t.ty.round() as i32, Transform::identity()) } else { (0, 0, t.pre_scale(w / a.width() as f32, h / a.height() as f32)) };
        self.qua(b, |px, m| px.draw_pixmap(ix, iy, a.as_ref(), &son, t, m))
    }
    /// dán tấm hình đang chọn làm mực (`set_source_surface`) lên cả tờ giấy
    fn dan_hinh(&mut self) {
        let Some((a, x, y)) = self.nay.hinh.clone() else { return }; let t = self.nay.tf.pre_translate(x, y); let (w, h) = (a.rong as f32, a.cao as f32); let k = (t.sx * t.sy - t.kx * t.ky).abs().sqrt(); if !(k > 0.) { return } let p = a.vua(k);
        let mut g = [Point::from_xy(0., 0.), Point::from_xy(w, 0.), Point::from_xy(w, h), Point::from_xy(0., h)]; t.map_points(&mut g); let (mut l, mut o, mut r, mut d) = (f32::MAX, f32::MAX, f32::MIN, f32::MIN); for q in g { l = l.min(q.x); r = r.max(q.x); o = o.min(q.y); d = d.max(q.y) } let Some(b) = Rect::from_ltrb(l - 1., o - 1., r + 1., d + 1.) else { return };
        let t = t.pre_scale(w / p.width() as f32, h / p.height() as f32); self.qua(b, |px, m| px.draw_pixmap(0, 0, p.as_ref(), &PixmapPaint { quality: FilterQuality::Bilinear, ..Default::default() }, t, m))
    }
    fn viet(&mut self, s: &str) {
        let Some(c) = self.chu.clone() else { return }; let (co, kieu) = (self.nay.co, self.nay.chu); let (mut x, y) = self.diem; self.duong = PathBuilder::new();
        for ch in s.chars() { x += c.net(ch, co, kieu, |b| { let f = |p: (f32, f32)| (x + p.0, y - p.1); match b { B::M(p) => { let p = f(p); self.di(p.0, p.1) } B::L(p) => { let p = f(p); self.toi(p.0, p.1) }
            B::C(a, b, p) => { let (a, b, p) = (f(a), f(b), f(p)); self.cong(a.0, a.1, b.0, b.1, p.0, p.1) } B::Z => self.duong.close() } }) }
        self.to(false); self.diem = (x, y)
    }
}

/// Phông chữ đọc thẳng từ file của Windows: nét đậm vừa, nét thường, và một phông có chân
pub struct Chu { du_lieu: Vec<u8>, thuong: Option<Vec<u8>>, chan: Option<Vec<u8>> }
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
    /// mỗi phông là một danh sách, lấy file đầu tiên đọc được
    pub fn doc(dam: &[std::path::PathBuf], thuong: &[std::path::PathBuf], chan: &[std::path::PathBuf]) -> Option<Rc<Chu>> { let mo = |l: &[std::path::PathBuf]| l.iter().find_map(|f| { let d = std::fs::read(f).ok()?; ttf_parser::Face::parse(&d, 0).ok()?; Some(d) }); Some(Rc::new(Chu { du_lieu: mo(dam)?, thuong: mo(thuong), chan: mo(chan) })) }
    fn mat(&self, k: Kieu) -> Option<ttf_parser::Face<'_>> { ttf_parser::Face::parse(match k { Kieu::Dam => None, Kieu::Thuong => self.thuong.as_ref(), Kieu::Chan => self.chan.as_ref() }.unwrap_or(&self.du_lieu), 0).ok() }
    /// gửi nét của một chữ cho `f`, trả về bề ngang
    fn net(&self, c: char, co: f32, kieu: Kieu, f: impl FnMut(B)) -> f32 {
        let Some(t) = self.mat(kieu) else { return 0. }; let k = co / t.units_per_em() as f32; let Some(g) = t.glyph_index(c) else { return co * 0.3 };
        t.outline_glyph(g, &mut Vach { k, p: (0., 0.), f }); t.glyph_hor_advance(g).unwrap_or(0) as f32 * k
    }
    fn rong(&self, s: &str, co: f32, kieu: Kieu) -> f32 { let Some(t) = self.mat(kieu) else { return 0. }; let k = co / t.units_per_em() as f32; s.chars().map(|c| t.glyph_index(c).map_or(co * 0.3, |g| t.glyph_hor_advance(g).unwrap_or(0) as f32 * k)).sum() }
}

/// Hình nhỏ đã vẽ, để dán lại nhiều lần trong bảng mèo. Đầy thì bỏ hình lâu không dùng.
#[derive(Default)]
pub struct Kho { hinh: HashMap<String, (Rc<Pixmap>, u64)>, luot: u64, nang: usize }
impl Kho {
    pub fn co(&self, k: &str) -> bool { self.hinh.contains_key(k) }
    pub fn lay(&mut self, k: &str) -> Option<Rc<Pixmap>> { self.luot += 1; let q = self.hinh.get_mut(k)?; q.1 = self.luot; Some(q.0.clone()) }
    pub fn cat(&mut self, k: String, p: Pixmap) { self.luot += 1; self.nang += p.data().len(); if let Some(c) = self.hinh.insert(k, (Rc::new(p), self.luot)) { self.nang -= c.0.data().len() }
        while self.nang > 48_000_000 && self.hinh.len() > 1 { let Some(k) = self.hinh.iter().min_by_key(|q| q.1.1).map(|q| q.0.clone()) else { break }; if let Some(c) = self.hinh.remove(&k) { self.nang -= c.0.data().len() } } }
    pub fn don(&mut self) { *self = Kho::default() }
}
thread_local! { pub static KHO: RefCell<Kho> = RefCell::default(); }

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
    fn mau4(&self, r: f64, g: f64, b: f64, a: f64) { let k = |v: f64| (v as f32).clamp(0., 1.); let mut t = self.t.borrow_mut(); t.nay.hinh = None; t.nay.mau = Color::from_rgba(k(b), k(g), k(r), k(a)).unwrap() }
    /// lấy một tấm hình làm mực; `s` là {khoa}, hình đã cất bằng hinh::dat. Bên Cairo thì tô, vẽ gì cũng được, ở đây chỉ dùng với `paint`
    fn set_source_surface(&self, s: Object<'_>, x: f64, y: f64) -> Result<()> { let k: String = s.get("khoa")?; self.t.borrow_mut().nay.hinh = crate::hinh::lay(&k).map(|h| (h, x as f32, y as f32)); Ok(()) }
    fn paint(&self) { self.t.borrow_mut().dan_hinh() }
    fn set_line_width(&self, w: f64) { self.t.borrow_mut().nay.day = w as f32 }
    fn set_line_join(&self, _k: i32) {} // lúc nào cũng bo tròn
    fn set_line_cap(&self, k: i32) { self.t.borrow_mut().nay.dau = match k { 1 => LineCap::Round, 2 => LineCap::Square, _ => LineCap::Butt } }
    /// chỉ phân biệt có chân hay không; nét thường chỉ dành cho phông tên 'UI' của bảng mèo, còn lại lúc nào cũng đậm
    fn select_font_face(&self, t: String, _s: i32, w: i32) { self.t.borrow_mut().nay.chu = if t.contains("Serif") { Kieu::Chan } else if t == "UI" && w == 0 { Kieu::Thuong } else { Kieu::Dam } }
    /// dán hình nhỏ `khoa` trong kho; chưa có thì trả về false
    fn hinh(&self, khoa: String, x: f64, y: f64, w: f64, h: f64, mo: f64) -> bool { let Some(p) = KHO.with(|k| k.borrow_mut().lay(&khoa)) else { return false }; self.t.borrow_mut().dan(&p, x as f32, y as f32, w as f32, h as f32, mo as f32); true }
    fn set_font_size(&self, c: f64) { self.t.borrow_mut().nay.co = c as f32 }
    fn text_extents<'js>(&self, c: Ctx<'js>, s: String) -> Result<Object<'js>> { let t = self.t.borrow(); let o = Object::new(c)?; o.set("width", t.chu.as_ref().map_or(0., |c| c.rong(&s, t.nay.co, t.nay.chu)))?; Ok(o) }
    fn show_text(&self, s: String) { self.t.borrow_mut().viet(&s) }
}

/// đưa bút cho hàm JavaScript `f` vẽ lên một tờ giấy trong suốt w x h
pub fn ve_js<'js>(c: Ctx<'js>, w: u32, h: u32, chu: Option<Rc<Chu>>, f: Function<'js>) -> Result<Pixmap> { ve_tu(c, w, h, chu, f, Transform::identity()) }
/// vẽ tiếp lên tờ giấy `px` (bảng mèo giữ nguyên tờ giấy giữa các lần vẽ), phóng `k` lần, góc của tờ giấy ở điểm ảnh `goc`; trả lại tờ giấy và câu trả lời của `f`
pub fn ve_tiep<'js, R: rquickjs::FromJs<'js>>(c: Ctx<'js>, px: Pixmap, k: f32, goc: (i32, i32), chu: Option<Rc<Chu>>, f: impl FnOnce(Class<'js, But>) -> Result<R>) -> (Pixmap, Result<R>) {
    let t = Rc::new(RefCell::new(Tranh::tren(px, chu))); t.borrow_mut().nay.tf = Transform::from_row(k, 0., 0., k, -goc.0 as f32, -goc.1 as f32); let r = Class::instance(c, But { t: t.clone() }).and_then(f); let px = std::mem::replace(&mut t.borrow_mut().px, Pixmap::new(1, 1).unwrap()); (px, r)
}
/// Vẽ tiếp lên tờ giấy `p` của bảng mèo, phóng `k` lần. `o`: lần này chỉ cần vẽ lại ô nào (x, y, ngang, cao); có thì `f` chỉ nhận đúng mảnh giấy đó (kèm góc của nó) cho nhẹ, vẽ xong ghép lại vào tờ giấy. Trả lại tờ giấy, mảnh vừa vẽ và góc của nó
pub fn ve_manh<R>(mut p: Pixmap, k: f64, o: Option<Vec<f64>>, f: impl FnOnce(Pixmap, (i32, i32)) -> (Pixmap, R)) -> (Pixmap, Option<(Pixmap, i32, i32)>, R) {
    let (w, h) = (p.width() as i32, p.height() as i32); let manh = o.filter(|v| v.len() == 4).and_then(|v| { let q = |v: f64, m: i32| ((v * k).round() as i32).clamp(0, m); IntRect::from_ltrb(q(v[0], w), q(v[1], h), q(v[0] + v[2], w), q(v[1] + v[3], h)) }).and_then(|o| Some((o, p.clone_rect(o)?)));
    let Some((o, g)) = manh else { let (p, r) = f(p, (0, 0)); return (p, None, r) }; let (g, r) = f(g, (o.x(), o.y())); let (rong, hang) = (w as usize * 4, o.width() as usize * 4); let d = p.data_mut();
    for (j, q) in g.data().chunks_exact(hang).enumerate() { let i = (o.y() as usize + j) * rong + o.x() as usize * 4; d[i..i + hang].copy_from_slice(q) } (p, Some((g, o.x(), o.y())), r)
}
/// vẽ một hình nhỏ rồi cất vào kho
pub fn cat_hinh<'js>(c: Ctx<'js>, khoa: String, w: f64, h: f64, k: f64, chu: Option<Rc<Chu>>, f: Function<'js>) -> Result<()> { let p = ve_tu(c, (w * k).ceil().clamp(1., 4000.) as u32, (h * k).ceil().clamp(1., 4000.) as u32, chu, f, Transform::from_scale(k as f32, k as f32))?; KHO.with(|q| q.borrow_mut().cat(khoa, p)); Ok(()) }
/// vẽ một lớp của món đồ bày: `o` là khung của nó theo toạ độ hình vẽ, phóng `k` lần
pub fn ve_lop<'js>(c: Ctx<'js>, o: &[f64], k: f64, chu: Option<Rc<Chu>>, f: Function<'js>) -> Result<Option<crate::ghep::Lop>> {
    let [x0, y0, x1, y1] = *o else { return Ok(None) }; let (w, h) = (((x1 - x0) * k).ceil(), ((y1 - y0) * k).ceil()); if !(w >= 1. && h >= 1. && w <= 3000. && h <= 3000.) { return Ok(None) }
    let anh = ve_tu(c, w as u32, h as u32, chu, f, Transform::from_scale(k as f32, k as f32).pre_translate(-x0 as f32, -y0 as f32))?; Ok(Some(crate::ghep::Lop { anh, x: x0, y: y0, k }))
}
fn ve_tu<'js>(c: Ctx<'js>, w: u32, h: u32, chu: Option<Rc<Chu>>, f: Function<'js>, tf: Transform) -> Result<Pixmap> {
    let t = Rc::new(RefCell::new(Tranh::moi(w, h, chu))); t.borrow_mut().nay.tf = tf; f.call::<_, ()>((Class::instance(c, But { t: t.clone() })?,))?;
    let mut t = t.borrow_mut(); Ok(std::mem::replace(&mut t.px, Pixmap::new(1, 1).unwrap()))
}
