//! Nạp bộ não mèo (JavaScript, dùng chung với bản Ubuntu) vào QuickJS.
use crate::da;
use rquickjs::{CatchResultExt, Context, Ctx, Function, Module, Object, Runtime};

const MEO: &str = include_str!("../../ubuntu/meo-nha@pet.local/meo.js");
const HINH2D: &str = include_str!("../../ubuntu/meo-nha@pet.local/hinh2d.js");
const MEO2D: &str = include_str!("../../hai-meo/meo2d.js");
const NHA: &str = include_str!("nha.js");

pub struct Nao { pub ctx: Context, _rt: Runtime }

/// thay hàm skin bằng bản Rust; bản JavaScript vẫn còn dưới tên skinJS để đối chiếu
pub fn nap_hinh(c: &Ctx) -> Result<(), String> {
    if MEO2D.matches("function skin(").count() != 1 { return Err("hai-meo/meo2d.js không còn đúng một hàm skin".into()) }
    let ma = MEO2D.replace("function skin(", "const skin=globalThis.MEO_SKIN;function skinJS(").replace("return{C,MAU,", "return{skinJS,C,MAU,");
    c.globals().set("MEO_SKIN", Function::new(c.clone(), da::skin_js)).catch(c).map_err(|e| e.to_string())?;
    c.eval::<(), _>(ma).catch(c).map_err(|e| format!("meo2d.js: {e}"))
}

impl Nao {
    pub fn moi() -> Result<Nao, String> {
        let rt = Runtime::new().map_err(|e| e.to_string())?; let ctx = Context::full(&rt).map_err(|e| e.to_string())?;
        ctx.with(|c| nap_hinh(&c))?; Ok(Nao { ctx, _rt: rt })
    }
    /// `dat` gắn các hàm của máy vào đối tượng `may`, rồi dựng ngôi nhà
    pub fn dung(&self, dat: impl for<'js> FnOnce(&Ctx<'js>, &Object<'js>) -> rquickjs::Result<()>) -> Result<(), String> {
        self.ctx.with(|c| {
            let chay = || -> rquickjs::Result<()> {
                let may = Object::new(c.clone())?; dat(&c, &may)?; c.globals().set("may", may)?;
                c.eval::<(), _>("globalThis.setTimeout??=()=>0")?;
                for (ten, ma) in [("meo", MEO), ("hinh2d", HINH2D), ("nha", NHA)] { let (_, hua) = Module::declare(c.clone(), ten, ma)?.eval()?; hua.finish::<()>()? }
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
