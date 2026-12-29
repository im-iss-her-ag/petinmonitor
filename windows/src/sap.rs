//! Sập (truy cập bộ nhớ sai...) thì ghi lại chuỗi hàm đang chạy vào file lỗi, dưới dạng khoảng cách tính từ đầu exe. Tra ra tên hàm bằng bảng `ten-ham` của lần dựng đó trên GitHub Actions.
use windows::Win32::System::{Diagnostics::Debug::*, LibraryLoader::GetModuleHandleW};

unsafe extern "system" fn ghi(e: *const EXCEPTION_POINTERS) -> i32 { unsafe {
    let goc = GetModuleHandleW(None).map(|h| h.0 as usize).unwrap_or(0); let r = &*(*e).ExceptionRecord; let mut v = [std::ptr::null_mut(); 48]; let n = RtlCaptureStackBackTrace(0, &mut v, None) as usize;
    let xa = |p: usize| if p >= goc && p - goc < 0x1000000 { format!("+{:x}", p - goc) } else { "ngoài".into() };
    crate::may::ghi_loi(&format!("sập 0x{:x} ở {} | {}", r.ExceptionCode.0, xa(r.ExceptionAddress as usize), v[..n].iter().map(|p| xa(*p as usize)).collect::<Vec<_>>().join(" ")));
    0 // để Windows làm nốt phần của nó
} }
pub fn canh() { unsafe { SetUnhandledExceptionFilter(Some(ghi)); } }
