// Gắn biểu tượng, thông tin phiên bản và manifest (nhận đúng độ phân giải từng màn hình) vào file exe; gom các tiếng của mèo.
use std::{fmt::Write, path::Path, process::Command};
fn main() {
    for f in ["meo.ico", "meo.manifest", "../ubuntu/meo-nha@pet.local/tieng", "../.git/HEAD", "../.git/logs/HEAD"] { if Path::new(f).exists() { println!("cargo:rerun-if-changed={f}"); } }
    // cùng cách đánh số với bản Ubuntu: 1.0.<số lần commit>
    let so = Command::new("git").args(["rev-list", "--count", "HEAD"]).output().ok().filter(|o| o.status.success()).and_then(|o| String::from_utf8(o.stdout).ok()).and_then(|s| s.trim().parse::<u64>().ok()).unwrap_or(0);
    println!("cargo:rustc-env=MEO_BAN=1.0.{so}");
    if std::env::var("CARGO_CFG_TARGET_OS").unwrap() != "windows" { return; }
    let mut ds: Vec<_> = std::fs::read_dir("../ubuntu/meo-nha@pet.local/tieng").unwrap().map(|f| f.unwrap().path().canonicalize().unwrap()).filter(|p| p.extension().is_some_and(|e| e == "wav")).collect(); ds.sort_by_key(|p| p.file_stem().unwrap().to_owned());
    let mut s = String::from("static TIENG: &[(&str, &[u8])] = &["); for p in &ds { write!(s, "({:?}, include_bytes!({:?})),", p.file_stem().unwrap().to_str().unwrap(), p.to_str().unwrap()).unwrap() }
    std::fs::write(Path::new(&std::env::var("OUT_DIR").unwrap()).join("tieng.rs"), s + "];").unwrap();
    let mut r = winresource::WindowsResource::new();
    r.set_icon("meo.ico").set_manifest_file("meo.manifest").set("ProductName", "Mèo nhà").set("FileDescription", "Mèo nhà").set("OriginalFilename", "meo-nha.exe").set("ProductVersion", &format!("1.0.{so}")).set("FileVersion", &format!("1.0.{so}"));
    r.set_version_info(winresource::VersionInfo::FILEVERSION, 1 << 48 | so << 16).set_version_info(winresource::VersionInfo::PRODUCTVERSION, 1 << 48 | so << 16);
    r.compile().expect("không gắn được biểu tượng vào exe");
}
