//! pocketcore — Phase②a 冒烟：Rust staticlib 在 armv7s/iOS 上被 C 调用
#![no_std]
use core::ffi::{c_char, c_int};

#[no_mangle]
pub extern "C" fn pocket_add(a: c_int, b: c_int) -> c_int {
    a + b
}

/// 版本串（验证静态数据/字符串段在 iOS 进程内可读）
#[no_mangle]
pub static POCKETCORE_VERSION: &[u8] = b"pocketcore 0.1.0 armv7s\0";

#[no_mangle]
pub unsafe extern "C" fn pocket_version() -> *const c_char {
    POCKETCORE_VERSION.as_ptr() as *const c_char
}

/// 小型纯 Rust 算法（验证 codegen）：简易 LCG 生成渐变序列
#[no_mangle]
pub extern "C" fn pocket_gradient(n: c_int, out: *mut u8) {
    if n <= 0 || out.is_null() { return; }
    let mut x: u32 = 12345;
    let out = unsafe { core::slice::from_raw_parts_mut(out, n as usize) };
    for slot in out.iter_mut() {
        x = x.wrapping_mul(1_103_515_245).wrapping_add(12_345);
        *slot = ((x >> 16) & 0xff) as u8;
    }
}

#[panic_handler]
fn ph(_: &core::panic::PanicInfo) -> ! { loop {} }
