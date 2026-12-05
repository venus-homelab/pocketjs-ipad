/* pocketjs-app.c — Phase⑤：PocketJS 单独 App（前台独立 UI）
 *
 * 架构（全部路线实证后定型）：
 *   - 标准 UIApplicationMain 生命周期（三件套 entitlements 过 scene 握手，无 GL）
 *   - 渲染：影子缓冲(malloc) → CGImage 包装 → layer.contents（CADisplayLink 驱动）
 *     弃 IMF/Substrate/IOHID——app 就是前台，层所有权天然归我们
 *   - 触摸：UIView touchesBegan/Moved/Ended → seq/rx/ry 事件环 → JS __frame
 *   - JS：QuickJS 跑 /var/mobile/.pocketjs-app.js（mtime 热重载），绑定与 tweak
 *     完全同 API（clear/fillRect/size/getTouch/stats/blank/blitBuf；capture=no-op）
 *   - 锁横屏（Info.plist）：视图 1024x768 点 → 影子 2048x1536 = 精确 2x，零旋转数学
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <pthread.h>
#include <unistd.h>
#include <sys/stat.h>

typedef void *id;
typedef void *SEL;
typedef void *Class;
typedef void *IMP;
typedef signed char BOOL;
#define nil ((id)0)
#define YES ((BOOL)1)
#define NO  ((BOOL)0)

typedef struct { float x, y; } CGPoint;
typedef struct { float w, h; } CGSize;
typedef struct { CGPoint o; CGSize s; } CGRect;

/* ---- ObjC runtime ---- */
extern id   objc_getClass(const char *name);
extern SEL  sel_registerName(const char *name);
extern Class objc_allocateClassPair(Class superclass, const char *name, size_t extra);
extern void objc_registerClassPair(Class cls);
extern BOOL class_addMethod(Class cls, SEL sel, IMP imp, const char *types);
extern id   objc_msgSend(id self, SEL _cmd, ...);
extern CGRect objc_msgSend_stret(id self, SEL _cmd, ...);

extern int UIApplicationMain(int argc, char **argv, id principalClassName, id delegateClassName);
extern void (*signal(int sig, void (*handler)(int)))(int);
extern void _exit(int status) __attribute__((noreturn));

/* ---- CoreGraphics（C 函数直链） ---- */
typedef struct CGColorSpace *CGColorSpaceRef;
typedef struct CGImage *CGImageRef;
typedef struct CGDataProvider *CGDataProviderRef;
extern CGColorSpaceRef CGColorSpaceCreateDeviceRGB(void);
extern CGImageRef CGImageCreate(size_t w, size_t h, size_t bitsPerComponent, size_t bitsPerPixel,
        size_t bytesPerRow, CGColorSpaceRef space, unsigned bitmapInfo,
        CGDataProviderRef provider, const void *decode, int shouldInterpolate, int intent);
extern CGDataProviderRef CGDataProviderCreateWithData(void *info, const void *data, size_t size,
        void (*releaseData)(void *info, const void *data, size_t size));
extern void CGDataProviderRelease(CGDataProviderRef provider);
extern void CGImageRelease(CGImageRef image);

/* ---- QuickJS ---- */
#include "quickjs.h"

/* ---- Rust core (pocketcore, armv7s 静态库) ---- */
extern int pocket_add(int a, int b);
extern const char *pocket_version(void);
extern void pocket_gradient(int n, unsigned char *out);

/* ---- 帧缓冲 ---- */
#define SHADOW_W 2048
#define SHADOW_H 1536
#define SHADOW_BPR (SHADOW_W * 4)
static unsigned char *g_shadow;
static long g_view_w = 1024, g_view_h = 768;   /* 点尺寸（横屏） */
static unsigned long g_w = SHADOW_W, g_h = SHADOW_H, g_bpr = SHADOW_BPR;  /* 当前几何（随旋转变） */
static long g_scale = 1;                        /* 点→像素倍率:1=half-res 默认(2026-12-06 实测
                                                   27→59fps,present 25→5ms,布局零变化),
                                                   旗标 .pjsapp-fullres 存在则强制 2(全分辨率) */
static int g_rebuild;                           /* 旋转后请求重建 */
static unsigned char *g_pbuf[2];                /* 呈现缓冲（CA 读，JS 不碰） */
static int g_pcur;
static unsigned long g_pframe;

static FILE *g_log;
static void plog(const char *m) {
    if (!g_log) g_log = fopen("/var/mobile/.pocketjs-app.log", "a");
    if (g_log) { fprintf(g_log, "%s\n", m); fflush(g_log); }
}

static void fb_clear(unsigned char r, unsigned char g, unsigned char b) {
    if (!g_shadow) return;
    for (unsigned long y = 0; y < g_h; y++) {
        unsigned char *row = g_shadow + y * g_bpr;
        for (unsigned long x = 0; x < g_w; x++) {
            row[x*4+0] = b; row[x*4+1] = g; row[x*4+2] = r; row[x*4+3] = 255;
        }
    }
}

static void fb_fill_rect(long rx, long ry, long rw, long rh,
                         unsigned char r, unsigned char g, unsigned char b) {
    long x0 = rx < 0 ? 0 : rx, y0 = ry < 0 ? 0 : ry;
    long x1 = (rx + rw > (long)g_w) ? (long)g_w : rx + rw;
    long y1 = (ry + rh > (long)g_h) ? (long)g_h : ry + rh;
    if (x1 <= x0 || y1 <= y0) return;
    static unsigned char rowbuf[2048 * 4];   /* 最大行宽（横屏 2048） */
    for (long x = x0; x < x1; x++) {
        rowbuf[(x - x0)*4+0] = b; rowbuf[(x - x0)*4+1] = g;
        rowbuf[(x - x0)*4+2] = r; rowbuf[(x - x0)*4+3] = 255;
    }
    for (long y = y0; y < y1; y++)
        memcpy(g_shadow + y * g_bpr + x0 * 4, rowbuf, (size_t)(x1 - x0) * 4);
}

/* ---- 触摸事件环 ---- */
#define TEV_CAP 256
typedef struct { uint32_t seq; uint16_t rx, ry; } TEv;
static TEv g_tev[TEV_CAP];
static int g_tev_head, g_tev_tail;
static pthread_mutex_t g_tev_mu = PTHREAD_MUTEX_INITIALIZER;
static uint32_t g_touch_seq;

static void tev_push(uint32_t seq, uint16_t rx, uint16_t ry) {
    pthread_mutex_lock(&g_tev_mu);
    int next = (g_tev_head + 1) % TEV_CAP;
    if (next == g_tev_tail) { /* 满则丢最旧 */ g_tev_tail = (g_tev_tail + 1) % TEV_CAP; }
    g_tev[g_tev_head] = (TEv){seq, rx, ry};
    g_tev_head = next;
    pthread_mutex_unlock(&g_tev_mu);
}

static int tev_pop(TEv *out) {
    pthread_mutex_lock(&g_tev_mu);
    if (g_tev_tail == g_tev_head) { pthread_mutex_unlock(&g_tev_mu); return 0; }
    *out = g_tev[g_tev_tail];
    g_tev_tail = (g_tev_tail + 1) % TEV_CAP;
    pthread_mutex_unlock(&g_tev_mu);
    return 1;
}

/* ---- QuickJS ---- */
static JSRuntime *g_rt;
static JSContext *g_ctx;
static double g_fps, g_frame_ms;
static int g_tick_count;
static uint64_t g_draw_us, g_present_us;
static long g_draw_n, g_present_n;

static JSValue js_clear(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz;
    uint32_t r=0,g=0,b=0;
    if (argc >= 3) { JS_ToUint32(ctx,&r,argv[0]); JS_ToUint32(ctx,&g,argv[1]); JS_ToUint32(ctx,&b,argv[2]); }
    fb_clear((unsigned char)r,(unsigned char)g,(unsigned char)b);
    return JS_UNDEFINED;
}

static JSValue js_fill_rect(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz;
    if (argc < 7) return JS_ThrowTypeError(ctx, "fillRect(x,y,w,h,r,g,b)");
    int64_t v[4]; uint32_t c[3];
    for (int i = 0; i < 4; i++) JS_ToInt64(ctx, &v[i], argv[i]);
    for (int i = 0; i < 3; i++) JS_ToUint32(ctx, &c[i], argv[4+i]);
    fb_fill_rect(v[0],v[1],v[2],v[3],(unsigned char)c[0],(unsigned char)c[1],(unsigned char)c[2]);
    return JS_UNDEFINED;
}

static JSValue js_size(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz; (void)argc; (void)argv;
    JSValue arr = JS_NewArray(ctx);
    JS_SetPropertyUint32(ctx, arr, 0, JS_NewInt32(ctx, (int32_t)g_w));
    JS_SetPropertyUint32(ctx, arr, 1, JS_NewInt32(ctx, (int32_t)g_h));
    return arr;
}

static JSValue js_get_touch(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz; (void)argc; (void)argv;
    JSValue arr = JS_NewArray(ctx);
    int idx = 0;
    TEv ev;
    while (tev_pop(&ev)) {
        JSValue o = JS_NewObject(ctx);
        JS_SetPropertyStr(ctx, o, "seq", JS_NewUint32(ctx, ev.seq));
        JS_SetPropertyStr(ctx, o, "rx",  JS_NewUint32(ctx, ev.rx));
        JS_SetPropertyStr(ctx, o, "ry",  JS_NewUint32(ctx, ev.ry));
        JS_SetPropertyUint32(ctx, arr, (uint32_t)idx++, o);
    }
    return arr;
}

/* coreVersion()：Rust 版本串 */
static JSValue js_core_version(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz; (void)argc; (void)argv;
    const char *v = pocket_version();
    return JS_NewStringLen(ctx, v, strlen(v));
}

/* coreAdd(a, b)：Rust 加法 */
static JSValue js_core_add(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz;
    int32_t a = 0, b = 0;
    if (argc >= 2) { JS_ToInt32(ctx, &a, argv[0]); JS_ToInt32(ctx, &b, argv[1]); }
    return JS_NewInt32(ctx, pocket_add(a, b));
}

/* coreGradient(x, y, w, h)：Rust LCG 灰度直写影子 */
static JSValue js_core_gradient(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz;
    if (argc < 4 || !g_shadow) return JS_UNDEFINED;
    int64_t x = 0, y = 0;
    uint32_t w = 0, h = 0;
    JS_ToInt64(ctx, &x, argv[0]);
    JS_ToInt64(ctx, &y, argv[1]);
    JS_ToUint32(ctx, &w, argv[2]);
    JS_ToUint32(ctx, &h, argv[3]);
    if (w == 0 || h == 0) return JS_UNDEFINED;
    long x0 = x < 0 ? 0 : x, y0 = y < 0 ? 0 : y;
    long x1 = (x + (int64_t)w > (long)g_w) ? (long)g_w : x + (int64_t)w;
    long y1 = (y + (int64_t)h > (long)g_h) ? (long)g_h : y + (int64_t)h;
    if (x1 <= x0 || y1 <= y0) return JS_UNDEFINED;
    long cw = x1 - x0, ch = y1 - y0;
    static unsigned char *grad;
    static long grad_n;
    if (grad_n < cw) { grad = realloc(grad, (size_t)cw); grad_n = cw; }
    pocket_gradient((int)cw, grad);
    for (long ry = 0; ry < ch; ry++) {
        unsigned char *row = g_shadow + (size_t)(y0 + ry) * g_bpr + (size_t)x0 * 4;
        for (long rx = 0; rx < cw; rx++) {
            unsigned char v = grad[(rx + (ry * 7)) % cw];
            row[rx*4+0] = v; row[rx*4+1] = v; row[rx*4+2] = v; row[rx*4+3] = 255;
        }
    }
    return JS_UNDEFINED;
}

/* orientation()：UIDevice.orientation（1=竖 2=倒竖 3/4=横） */
static JSValue js_orientation(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz; (void)argc; (void)argv;
    id dev = objc_msgSend(objc_getClass("UIDevice"), sel_registerName("currentDevice"));
    long o = (long)objc_msgSend(dev, sel_registerName("orientation"));
    return JS_NewInt32(ctx, (int32_t)o);
}

static JSValue js_mark_dirty(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz; (void)argc; (void)argv; (void)ctx;
    return JS_UNDEFINED;   /* app 形态：每帧 present，无需脏标记 */
}

static JSValue js_stats(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz; (void)argc; (void)argv;
    JSValue o = JS_NewObject(ctx);
    JS_SetPropertyStr(ctx, o, "fps",  JS_NewFloat64(ctx, g_fps));
    JS_SetPropertyStr(ctx, o, "ms",   JS_NewFloat64(ctx, g_frame_ms));
    JS_SetPropertyStr(ctx, o, "ticks", JS_NewInt32(ctx, g_tick_count));
    JS_SetPropertyStr(ctx, o, "drops", JS_NewInt32(ctx, 0));
    return o;
}

static JSValue js_blank(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz; (void)argc; (void)argv;
    fb_clear(10, 14, 22);   /* app 形态下"还屏"=清回背景色（下一 tick 自然上屏） */
    return JS_UNDEFINED;
}

static JSValue js_capture(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz; (void)argc; (void)argv; (void)ctx;
    return JS_UNDEFINED;   /* app 形态无需捕获——整屏都是我们的 */
}

static JSValue js_log(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz;
    const char *s = argc > 0 ? JS_ToCString(ctx, argv[0]) : NULL;
    plog(s ? s : "(null log)");
    if (s) JS_FreeCString(ctx, s);
    return JS_UNDEFINED;
}

static JSValue js_blit_buf(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz;
    if (argc < 5 || !g_shadow) return JS_UNDEFINED;
    int64_t x = 0, y = 0;
    uint32_t w = 0, h = 0;
    JS_ToInt64(ctx, &x, argv[0]);
    JS_ToInt64(ctx, &y, argv[1]);
    JS_ToUint32(ctx, &w, argv[2]);
    JS_ToUint32(ctx, &h, argv[3]);

    size_t size = 0;
    uint8_t *buf = JS_GetArrayBuffer(ctx, &size, argv[4]);
    if (!buf) {
        size_t bofs = 0, blen = 0;
        JSValue ab = JS_GetTypedArrayBuffer(ctx, argv[4], &bofs, &blen, NULL);
        if (JS_IsException(ab)) { JS_FreeValue(ctx, ab); return JS_UNDEFINED; }
        buf = JS_GetArrayBuffer(ctx, &size, ab);
        JS_FreeValue(ctx, ab);
        if (!buf || bofs > size) return JS_UNDEFINED;
        buf += bofs;
        if (blen < size) size = blen;
    }
    if (!buf || w == 0 || h == 0) return JS_UNDEFINED;
    if ((uint64_t)w * h * 4 > size) return JS_UNDEFINED;

    long sx0 = x < 0 ? 0 : x, sy0 = y < 0 ? 0 : y;
    long sx1 = (x + (int64_t)w > (long)g_w) ? (long)g_w : x + (int64_t)w;
    long sy1 = (y + (int64_t)h > (long)g_h) ? (long)g_h : y + (int64_t)h;
    if (sx1 <= sx0 || sy1 <= sy0) return JS_UNDEFINED;
    long skip_x = sx0 - x, skip_y = sy0 - y;
    long cw = sx1 - sx0, chh = sy1 - sy0;

    for (long ry = 0; ry < chh; ry++) {
        const uint8_t *src = buf + (size_t)((skip_y + ry) * (long)w + skip_x) * 4;
        uint8_t *dst = g_shadow + (size_t)(sy0 + ry) * g_bpr + (size_t)sx0 * 4;
        memcpy(dst, src, (size_t)cw * 4);
    }
    return JS_UNDEFINED;
}

static void report_js_exc(JSContext *ctx, const char *where) {
    JSValue exc = JS_GetException(ctx);
    const char *msg = JS_ToCString(ctx, exc);
    char b[512];
    snprintf(b, sizeof b, "[js] EXCEPTION %s: %s", where, msg ? msg : "?");
    plog(b);
    if (msg) JS_FreeCString(ctx, msg);
    JS_FreeValue(ctx, exc);
}

static void pump_jobs(void) {
    if (!g_rt) return;
    JSContext *jctx = NULL;
    int err;
    while ((err = JS_ExecutePendingJob(g_rt, &jctx)) > 0) { }
    if (err < 0 && jctx) report_js_exc(jctx, "pendingJob");
}

#define SCRIPT_PATH "/var/mobile/.pocketjs-app.js"
static time_t g_script_mtime, g_last_reload;

/* 热重载 = 重建整个 JS 环境（重复 eval 同一 IIFE 在第二次起会假成功：
 * eval 打 script OK 但 globalThis.__frame 赋值不生效，画面停留在旧闭包。
 * 销毁旧 runtime 全量重建，绑定重挂，从根上绕开该坑。2026-12-06 实证） */
static void js_env_rebuild(void) {
    if (g_ctx) { JS_FreeContext(g_ctx); g_ctx = NULL; }
    if (g_rt) { JS_FreeRuntime(g_rt); g_rt = NULL; }
    g_rt = JS_NewRuntime();
    g_ctx = JS_NewContext(g_rt);
    JSValue global = JS_GetGlobalObject(g_ctx);
    JSValue pocket = JS_NewObject(g_ctx);
    JS_SetPropertyStr(g_ctx, pocket, "clear",    JS_NewCFunction(g_ctx, js_clear, "clear", 3));
    JS_SetPropertyStr(g_ctx, pocket, "fillRect", JS_NewCFunction(g_ctx, js_fill_rect, "fillRect", 7));
    JS_SetPropertyStr(g_ctx, pocket, "size",     JS_NewCFunction(g_ctx, js_size, "size", 0));
    JS_SetPropertyStr(g_ctx, pocket, "getTouch", JS_NewCFunction(g_ctx, js_get_touch, "getTouch", 0));
    JS_SetPropertyStr(g_ctx, pocket, "stats",    JS_NewCFunction(g_ctx, js_stats, "stats", 0));
    JS_SetPropertyStr(g_ctx, pocket, "blank",    JS_NewCFunction(g_ctx, js_blank, "blank", 0));
    JS_SetPropertyStr(g_ctx, pocket, "capture",  JS_NewCFunction(g_ctx, js_capture, "capture", 1));
    JS_SetPropertyStr(g_ctx, pocket, "blitBuf",  JS_NewCFunction(g_ctx, js_blit_buf, "blitBuf", 5));
    JS_SetPropertyStr(g_ctx, pocket, "markDirty", JS_NewCFunction(g_ctx, js_mark_dirty, "markDirty", 0));
    JS_SetPropertyStr(g_ctx, pocket, "orientation", JS_NewCFunction(g_ctx, js_orientation, "orientation", 0));
    JS_SetPropertyStr(g_ctx, pocket, "coreVersion", JS_NewCFunction(g_ctx, js_core_version, "coreVersion", 0));
    JS_SetPropertyStr(g_ctx, pocket, "coreAdd",  JS_NewCFunction(g_ctx, js_core_add, "coreAdd", 2));
    JS_SetPropertyStr(g_ctx, pocket, "coreGradient", JS_NewCFunction(g_ctx, js_core_gradient, "coreGradient", 4));
    JS_SetPropertyStr(g_ctx, pocket, "log",      JS_NewCFunction(g_ctx, js_log, "log", 1));
    JS_SetPropertyStr(g_ctx, global, "__pocket", pocket);
    JS_FreeValue(g_ctx, global);
}

static void run_js_file(void) {
    js_env_rebuild();
    FILE *f = fopen(SCRIPT_PATH, "rb");
    if (!f) { plog("[js] no " SCRIPT_PATH); return; }
    static char buf[1 << 20];
    size_t n = fread(buf, 1, sizeof buf - 1, f);
    fclose(f);
    buf[n] = 0;
    JSValue r = JS_Eval(g_ctx, buf, n, "<pocket.js>", JS_EVAL_TYPE_GLOBAL);
    if (JS_IsException(r)) report_js_exc(g_ctx, "eval");
    else plog("[js] script OK (fresh env)");
    JS_FreeValue(g_ctx, r);
}

/* 占位：上面笔误的修正函数（见 run_js_file 内引用） */

static void call_frame(TEv *evs, int n) {
    JSValue global = JS_GetGlobalObject(g_ctx);
    JSValue fn = JS_GetPropertyStr(g_ctx, global, "__frame");
    if (!JS_IsFunction(g_ctx, fn)) { JS_FreeValue(g_ctx, fn); JS_FreeValue(g_ctx, global); return; }
    JSValue arr = JS_NewArray(g_ctx);
    for (int i = 0; i < n; i++) {
        JSValue o = JS_NewObject(g_ctx);
        JS_SetPropertyStr(g_ctx, o, "seq", JS_NewUint32(g_ctx, evs[i].seq));
        JS_SetPropertyStr(g_ctx, o, "rx",  JS_NewUint32(g_ctx, evs[i].rx));
        JS_SetPropertyStr(g_ctx, o, "ry",  JS_NewUint32(g_ctx, evs[i].ry));
        JS_SetPropertyUint32(g_ctx, arr, (uint32_t)i, o);
    }
    JSValue args[1] = { arr };
    JSValue r = JS_Call(g_ctx, fn, JS_UNDEFINED, 1, args);
    if (JS_IsException(r)) report_js_exc(g_ctx, "__frame");
    JS_FreeValue(g_ctx, r);
    JS_FreeValue(g_ctx, arr);
    JS_FreeValue(g_ctx, fn);
    JS_FreeValue(g_ctx, global);
}

/* ---- 渲染视图（CGImage 换页） ---- */
static id g_window, g_view, g_link_timer, g_heartbeat;
static CGColorSpaceRef g_cs;
static uint64_t now_us_(void) {
    struct timespec ts; clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)ts.tv_sec * 1000000ull + (uint64_t)ts.tv_nsec / 1000ull;
}

static void render_and_present(void) {
    if (!g_shadow) return;
    /* 呈现缓冲拷贝：CA 异步读 pbuf，永不与 JS 绘制撞车（闪屏根因） */
    unsigned char *pb = g_pbuf[g_pcur];
    memcpy(pb, g_shadow, (size_t)g_h * g_bpr);
    CGDataProviderRef prov = CGDataProviderCreateWithData(NULL, pb,
            (size_t)g_h * g_bpr, NULL);
    if (!prov) return;
    /* BGRA bytes = LE uint32 AARRGGBB → NoneSkipFirst|32Little（X=A 忽略） */
    CGImageRef img = CGImageCreate(g_w, g_h, 8, 32, g_bpr, g_cs,
            2 | 8192 /* PremultipliedFirst | 32Little（iOS 规范 BGRA；A=255 预乘恒等；NoneSkipFirst 在 CA 路径错序实证） */, prov, NULL, 0, 0);
    CGDataProviderRelease(prov);
    if (!img) return;
    id layer = objc_msgSend(g_view, sel_registerName("layer"));
    objc_msgSend(layer, sel_registerName("setContents:"), (id)img);
    CGImageRelease(img);
    g_pcur ^= 1;
}

static void tick_cb(id self, SEL _cmd, id timer) {
    (void)self; (void)_cmd; (void)timer;
    uint64_t t0 = now_us_();
    if (g_rebuild) {                          /* 旋转重建：清屏 + 置脏（缓冲按最大值预分配免 realloc） */
        memset(g_shadow, 10, (size_t)g_h * g_bpr);
        for (int i = 0; i < 2; i++) memset(g_pbuf[i], 10, (size_t)g_h * g_bpr);
        g_rebuild = 0;
    }
    /* 帧转储旗标（自截屏回路） */
    if ((g_tick_count & 63) == 0) {
        struct stat dst;
        if (stat("/var/mobile/.pjsapp-dump", &dst) == 0) {
            unlink("/var/mobile/.pjsapp-dump");
            FILE *df = fopen("/var/mobile/.pjsapp-frame.raw", "wb");
            if (df) { fwrite(g_shadow, 1, (size_t)g_h * g_bpr, df); fclose(df);
                      plog("[dump] frame written (real g_h*g_bpr, 维度见 [rot])"); }
        }
    }

    static uint64_t last;
    if (last) {
        double dt = (double)(t0 - last) / 1000.0;
        g_fps = g_fps ? (g_fps * 0.9 + (1000.0 / dt) * 0.1) : (1000.0 / dt);
    }
    last = t0;

    /* 热重载 */
    struct stat st;
    static time_t mtime0;
    if (stat(SCRIPT_PATH, &st) == 0) {
        if (!mtime0) mtime0 = st.st_mtime;
        if (st.st_mtime != g_script_mtime && t0 / 1000000 > g_last_reload) {
            g_last_reload = t0 / 1000000;
            g_script_mtime = st.st_mtime;
            plog("[js] mtime changed, reloading");
            run_js_file();
        }
    }

    TEv evs[64]; int n = 0;
    while (n < 64 && tev_pop(&evs[n])) n++;
    uint64_t td0 = now_us_();
    call_frame(evs, n);
    pump_jobs();
    g_draw_us += now_us_() - td0;
    g_draw_n++;
    uint64_t tp0 = now_us_();
    render_and_present();
    g_present_us += now_us_() - tp0;
    g_present_n++;
    uint64_t t1 = now_us_();
    g_frame_ms = g_frame_ms ? (g_frame_ms * 0.9 + (double)(t1 - td0) / 1000.0 * 0.1)
                            : (double)(t1 - td0) / 1000.0;
    g_tick_count++;
    if (g_tick_count % 120 == 0) {
        id dev = objc_msgSend(objc_getClass("UIDevice"), sel_registerName("currentDevice"));
        char b_[80];
        snprintf(b_, sizeof b_, "[ori] %ld", (long)objc_msgSend(dev, sel_registerName("orientation")));
        plog(b_);
    }
    if (g_tick_count % 600 == 0) {
        char b[160];
        snprintf(b, sizeof b, "[fps] %.1f fps frame %.2fms ticks=%d | draw=%.2fms present=%.2fms(%ld)", g_fps, g_frame_ms, g_tick_count, g_draw_n ? g_draw_us / 1000.0 / g_draw_n : 0.0, g_present_n ? g_present_us / 1000.0 / g_present_n : 0.0, g_present_n);
        g_draw_us = g_present_us = 0; g_draw_n = g_present_n = 0;
        plog(b);
    }
}

/* ---- 触摸（UIView 子类方法） ---- */
static void touches_common(id self, SEL _cmd, id touches, id event, int is_begin) {
    (void)_cmd; (void)event;
    id any = objc_msgSend(touches, sel_registerName("anyObject"));
    if (!any) return;
    CGPoint (*locf)(id, SEL, id) = (CGPoint (*)(id, SEL, id))objc_msgSend_stret;
    CGPoint p = locf(any, sel_registerName("locationInView:"), self);
    if (is_begin) g_touch_seq++;
    float rx = (p.x / (float)g_view_w) * 65535.0f;
    float ry = (p.y / (float)g_view_h) * 65535.0f;
    if (rx < 0) rx = 0; if (rx > 65535) rx = 65535;
    if (ry < 0) ry = 0; if (ry > 65535) ry = 65535;
    tev_push(g_touch_seq, (uint16_t)rx, (uint16_t)ry);
}

/* 旋转感知：bounds 变了 → 更新点尺寸 + 请求几何重建（pixel = point × 2） */
static void jsv_layout(id self, SEL _cmd) {
    CGRect (*bf)(id, SEL) = (CGRect (*)(id, SEL))objc_msgSend_stret;
    CGRect b = bf(self, sel_registerName("bounds"));
    if (b.s.w <= 0 || b.s.h <= 0) return;
    long pw = (long)(b.s.w * (double)g_scale), ph = (long)(b.s.h * (double)g_scale);
    if (pw != (long)g_w || ph != (long)g_h) {
        g_view_w = (long)b.s.w; g_view_h = (long)b.s.h;
        g_w = (unsigned long)pw; g_h = (unsigned long)ph; g_bpr = g_w * 4;
        g_rebuild = 1;
        char b_[96];
        snprintf(b_, sizeof b_, "[rot] %ldx%ld pts -> %lux%lu px", (long)b.s.w, (long)b.s.h, g_w, g_h);
        plog(b_);
    }
}

static void tv_beg(id self, SEL _cmd, id touches, id ev) { touches_common(self, _cmd, touches, ev, 1); }
static void tv_mov(id self, SEL _cmd, id touches, id ev) { touches_common(self, _cmd, touches, ev, 0); }
static void tv_end(id self, SEL _cmd, id touches, id ev) { touches_common(self, _cmd, touches, ev, 0); }

/* ---- delegate ---- */
static id finishLaunching(id self, SEL _cmd, id app, id opts) {
    (void)self; (void)_cmd; (void)app; (void)opts;
    plog("[pjsapp] delegate entered");
    SEL alloc = sel_registerName("alloc");
    SEL init = sel_registerName("init");
    SEL setRootVC = sel_registerName("setRootViewController:");
    SEL makeKey = sel_registerName("makeKeyAndVisible");

    /* 影子 */
    g_shadow = malloc((size_t)SHADOW_H * SHADOW_BPR);   /* 上限：横屏 12.6MB（竖屏同样装得下） */
    if (!g_shadow) { plog("[pjsapp] FATAL: shadow malloc"); return nil; }
    for (int i = 0; i < 2; i++) {
        g_pbuf[i] = malloc((size_t)SHADOW_H * SHADOW_BPR);
        if (!g_pbuf[i]) { plog("[pjsapp] FATAL: pbuf malloc"); return nil; }
        memset(g_pbuf[i], 10, (size_t)SHADOW_H * SHADOW_BPR);
    }
    fb_clear(10, 14, 22);

    /* 窗口：横屏锁定的点尺寸 */
    CGRect screen; screen.o.x = 0; screen.o.y = 0; screen.s.w = (float)g_view_w; screen.s.h = (float)g_view_h;
    id win = objc_msgSend(objc_msgSend(objc_getClass("UIWindow"), sel_registerName("alloc")),
                          sel_registerName("initWithFrame:"), screen);

    /* 渲染视图子类（带触摸方法） */
    Class vcCls = objc_allocateClassPair(objc_getClass("UIView"), "JSRenderView", 0);
    class_addMethod(vcCls, sel_registerName("touchesBegan:withEvent:"), (IMP)tv_beg, "v@:@@");
    class_addMethod(vcCls, sel_registerName("touchesMoved:withEvent:"), (IMP)tv_mov, "v@:@@");
    class_addMethod(vcCls, sel_registerName("touchesEnded:withEvent:"), (IMP)tv_end, "v@:@@");
    class_addMethod(vcCls, sel_registerName("layoutSubviews"), (IMP)jsv_layout, "v@:");
    objc_registerClassPair(vcCls);
    g_view = objc_msgSend(objc_msgSend((id)vcCls, sel_registerName("alloc")),
                          sel_registerName("initWithFrame:"), screen);
    objc_msgSend(g_view, sel_registerName("setBackgroundColor:"),
                 objc_msgSend(objc_getClass("UIColor"), sel_registerName("colorWithRed:green:blue:alpha:"),
                              0.04, 0.055, 0.086, 1.0));

    id vc = objc_msgSend(objc_msgSend(objc_getClass("UIViewController"), alloc), init);
    objc_msgSend(vc, sel_registerName("setView:"), g_view);
    objc_msgSend(win, setRootVC, vc);
    objc_msgSend(win, makeKey);

    /* half-res 默认(收益实测见 docs/phase6-report.md)。旗标 .pjsapp-fullres 存在 → 强制全分辨率。
     * JS 侧靠 __pocket.size() 自适应(布局/触摸维持 2048x1536 虚拟空间不变)。
     * 同时显式钉 contentsScale:UIView 层隐式=屏幕倍率(2.0), half 模式必须显式改 1.0,
     * 否则 1024x768 的 contents 会按 2.0 只铺满 1/4 屏。armv7 上 CGFloat=float,
     * 走类型化函数指针(不用可变参 objc_msgSend,避免 float→double 提升错位)。 */
    {
        struct stat hs;
        g_scale = (stat("/var/mobile/.pjsapp-fullres", &hs) == 0) ? 2 : 1;
        char hs_[80];
        snprintf(hs_, sizeof hs_, "[pjsapp] scale=%ld (fullres flag %s)", g_scale,
                 g_scale == 2 ? "ON" : "off");
        plog(hs_);
        id layer = objc_msgSend(g_view, sel_registerName("layer"));
        void (*setCS)(id, SEL, float) = (void (*)(id, SEL, float))objc_msgSend;
        setCS(layer, sel_registerName("setContentsScale:"), (float)g_scale);
    }
    plog("[pjsapp] window up (landscape 1024x768)");

    /* QuickJS：环境创建并入 js_env_rebuild（热重载共用同一入口） */
    js_env_rebuild();

    {
        id dev = objc_msgSend(objc_getClass("UIDevice"), sel_registerName("currentDevice"));
        objc_msgSend(dev, sel_registerName("beginGeneratingDeviceOrientationNotifications"));
        char b_[80];
        snprintf(b_, sizeof b_, "[init] orientation=%ld",
                 (long)objc_msgSend(dev, sel_registerName("orientation")));
        plog(b_);
    }
    struct stat st;
    if (stat(SCRIPT_PATH, &st) == 0) g_script_mtime = st.st_mtime;
    run_js_file();

    /* 颜色空间 + 60Hz */
    g_cs = CGColorSpaceCreateDeviceRGB();
    Class tickCls = objc_allocateClassPair(objc_getClass("NSObject"), "AppTicker", 0);
    class_addMethod(tickCls, sel_registerName("tick:"), (IMP)tick_cb, "v@:@");
    objc_registerClassPair(tickCls);
    g_heartbeat = objc_msgSend(objc_msgSend((id)tickCls, sel_registerName("alloc")),
                               sel_registerName("init"));
    id (*mk)(id, SEL, double, id, SEL, id, BOOL) =
        (id (*)(id, SEL, double, id, SEL, id, BOOL))objc_msgSend;
    g_link_timer = mk((id)objc_getClass("NSTimer"),
                      sel_registerName("scheduledTimerWithTimeInterval:target:selector:userInfo:repeats:"),
                      1.0 / 60.0, g_heartbeat, sel_registerName("tick:"), nil, YES);
    char b[96];
    snprintf(b, sizeof b, "[pjsapp] timer=%p armed, returning YES", g_link_timer);
    plog(b);
    return app;
}

static void fatal_signal_handler(int sig) {
    char b[64];
    snprintf(b, sizeof b, "[dying] signal=%d", sig);
    plog(b);
    _exit(sig);
}

int main(int argc, char **argv) {
    int sigs[] = {15, 3, 6, 10, 11, 12};
    for (int i = 0; i < 6; i++) signal(sigs[i], fatal_signal_handler);
    Class dc = objc_allocateClassPair(objc_getClass("NSObject"), "AppDelegate", 0);
    SEL dl = sel_registerName("application:didFinishLaunchingWithOptions:");
    class_addMethod(dc, dl, (IMP)finishLaunching, "@@:@@");
    objc_registerClassPair(dc);
    id delegateName = objc_msgSend(objc_getClass("NSString"),
                                   sel_registerName("stringWithUTF8String:"), "AppDelegate");
    setvbuf(stderr, NULL, _IONBF, 0);
    plog("[pjsapp] boot");
    return UIApplicationMain(argc, argv, nil, delegateName);
}
