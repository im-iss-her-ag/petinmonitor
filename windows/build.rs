// Gắn biểu tượng, thông tin phiên bản và manifest (nhận đúng độ phân giải từng màn hình) vào file exe.
fn main() {
    for f in ["meo.ico", "meo.manifest"] { println!("cargo:rerun-if-changed={f}"); }
    if std::env::var("CARGO_CFG_TARGET_OS").unwrap() != "windows" { return; }
    let mut r = winresource::WindowsResource::new();
    r.set_icon("meo.ico").set_manifest_file("meo.manifest").set("ProductName", "Mèo nhà").set("FileDescription", "Mèo nhà").set("OriginalFilename", "meo-nha.exe");
    r.compile().expect("không gắn được biểu tượng vào exe");
}
