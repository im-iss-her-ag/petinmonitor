//! Nạp bộ não mèo (JavaScript, dùng chung với bản Ubuntu) vào QuickJS.
use crate::da;
use rquickjs::{CatchResultExt, Context, Ctx, Function, Module, Object, Runtime};

const MEO2D: &str = include_str!("../../hai-meo/meo2d.js");
macro_rules! chung { ($($f:literal),*) => { &[$(($f, include_str!(concat!("../../ubuntu/meo-nha@pet.local/", $f)))),*] } }
macro_rules! rieng { ($($f:literal),*) => { &[$(($f, include_str!($f))),*] } }
/// nạp theo thứ tự này: file nào cần file khác thì đứng sau. Nhóm đầu dùng chung với bản Ubuntu.
const CHUNG: &[(&str, &str)] = chung!("danh-muc.js", "meo.js", "hinh2d.js", "long.js", "choi.js", "cay.js", "tet.js", "vui.js", "nhacua.js", "do-vat.js", "gio-giac.js", "dieu-khien.js", "su-kien.js", "ve-nho.js");
const RIENG: &[(&str, &str)] = rieng!("bay-do.js", "loa.js");
const NHA: [(&str, &str); 2] = [("bang.js", include_str!("bang.js")), ("nha.js", include_str!("nha.js"))];

pub struct Nao { pub ctx: Context, _rt: Runtime }

/// Mấy chỗ nặng nhất của meo2d.js được thay bằng bản Rust ngay lúc nạp, file gốc giữ nguyên. Chỗ nào không còn khớp (hình đã sửa) thì để JavaScript tự làm: chậm hơn nhưng vẫn đúng.
const THAY: [(&str, &str); 4] = [
    ("function skin(", "const skin=globalThis.MEO_SKIN;function skinJS("),
    ("on=pts.map(q=>wt(q)>0&&under(q))", "on=globalThis.MEO_DUOI(pts,pts.map(q=>wt(q)>0),done)"),
    ("seps(w.map((v,i)=>[v[0],v[1],O.some(z=>inside(P[i],z))?0:1])", "seps((g=>w.map((v,i)=>[v[0],v[1],g[i]?0:1]))(globalThis.MEO_TRONG(P,O))"),
    ("path=(q,c,noi)=>{const n=q.length;if(!noi)cr.newPath();", "path=(q,c,noi)=>{if(cr.duong)return cr.duong(q,!!c,!!noi);const n=q.length;if(!noi)cr.newPath();"),
];
/// nạp hình vẽ, trả về số chỗ đã thay được
pub fn nap_hinh(c: &Ctx, nhanh: bool) -> Result<usize, String> {
    let (mut ma, mut n) = (MEO2D.to_string(), 0);
    if nhanh { for (cu, moi) in THAY { if ma.matches(cu).count() == 1 { ma = ma.replace(cu, moi); n += 1 } } }
    let g = c.globals(); let gan = || { g.set("MEO_SKIN", Function::new(c.clone(), da::skin_js)?)?; g.set("MEO_DUOI", Function::new(c.clone(), da::duoi_js)?)?; g.set("MEO_TRONG", Function::new(c.clone(), da::trong_js)?) };
    gan().catch(c).map_err(|e| e.to_string())?; c.eval::<(), _>(ma).catch(c).map_err(|e| format!("meo2d.js: {e}"))?; Ok(n)
}
pub const SO_THAY: usize = THAY.len();

impl Nao {
    pub fn moi() -> Result<Nao, String> {
        let rt = Runtime::new().map_err(|e| e.to_string())?; let ctx = Context::full(&rt).map_err(|e| e.to_string())?;
        ctx.with(|c| nap_hinh(&c, true))?; Ok(Nao { ctx, _rt: rt })
    }
    /// `dat` gắn các hàm của máy vào đối tượng `may`, rồi dựng ngôi nhà
    pub fn dung(&self, dat: impl for<'js> FnOnce(&Ctx<'js>, &Object<'js>) -> rquickjs::Result<()>) -> Result<(), String> {
        self.ctx.with(|c| {
            let chay = || -> rquickjs::Result<()> {
                let may = Object::new(c.clone())?; dat(&c, &may)?; c.globals().set("may", may)?;
                c.eval::<(), _>("globalThis.setTimeout??=()=>0")?;
                for (ten, ma) in CHUNG.iter().chain(RIENG).chain(&NHA) { let (_, hua) = Module::declare(c.clone(), *ten, *ma)?.eval()?; hua.finish::<()>()? }
                Ok(())
            };
            chay().catch(&c).map_err(|e| e.to_string())
        })
    }
    /// gọi một hàm của ngôi nhà
    pub fn goi<A: for<'js> rquickjs::function::IntoArgs<'js>>(&self, ham: &str, a: A) -> Result<(), String> {
        self.ctx.with(|c| { let chay = || -> rquickjs::Result<()> { let nha: Object = c.globals().get("nha")?; let f: Function = nha.get(ham)?; f.call::<_, rquickjs::Value>((rquickjs::function::This(nha), rquickjs::function::Flat(a)))?; Ok(()) };
            chay().catch(&c).map_err(|e| format!("{ham}: {e}")) })
    }
    pub fn nhip(&self) -> u8 { self.ctx.with(|c| c.globals().get::<_, Object>("nha").and_then(|n| n.get::<_, u8>("nhip")).unwrap_or(1)) }
}
