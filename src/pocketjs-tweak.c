/* pocketjs-tweak.c — Phase③：backboardd 内 QuickJS 交互运行时
 *
 * 架构：
 *   [IOHID 线程]  IOHIDEventSystemClient(探针已证：Create 即可，无需 hook)
 *                 → 触摸=type11，child b0000/b0001=raw16 坐标, b0005=触摸序号
 *                 → 互斥锁事件环（256 槽）
 *   [JS 线程]     QuickJS runtime + CFRunLoop + 16.667ms Timer
 *                 每 tick：热重载检查 → 泵事件 → 调 globalThis.__frame(evs)
 *                 JS 用 __pocket.* 直接画 retina framebuffer
 *   [主线程]      从不阻塞（铁律）
 *
 * C 只传 raw（0..65535），坐标换算全在 JS —— 标定 = 改 /var/mobile/.pocket.js，
 * mtime 热重载，零重启。
 *
 * JS 侧绑定：
 *   __pocket.clear(r,g,b) / fillRect(x,y,w,h,r,g,b) / size() / stats()
 *   __pocket.raw() → {w,h} 屏幕像素尺寸
 * JS 约定：定义 __frame(events) 每帧被调；events = [{seq,rx,ry}...]
 *   rx/ry ∈ 0..65535（未标定原始值）；seq 变新 = 手指按下
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <pthread.h>
#include <unistd.h>
#include <sys/stat.h>
#include <dlfcn.h>
#include <time.h>
#include <CoreFoundation/CoreFoundation.h>
#include "quickjs.h"

/* ---- IOMFB / IOSurface（无头 extern） ---- */
typedef void *IOMFB;
typedef void *IOSurfaceRef;
extern int IOMobileFramebufferGetMainDisplay(IOMFB *display);
extern int IOMobileFramebufferGetLayerDefaultSurface(IOMFB display, int layer, IOSurfaceRef *surface);
extern void  *IOSurfaceGetBaseAddress(IOSurfaceRef s);
extern unsigned long IOSurfaceGetWidth(IOSurfaceRef s);
extern unsigned long IOSurfaceGetHeight(IOSurfaceRef s);
extern unsigned long IOSurfaceGetBytesPerRow(IOSurfaceRef s);
extern void IOSurfaceLock(IOSurfaceRef s, unsigned opts, void *seed);
extern void IOSurfaceUnlock(IOSurfaceRef s, unsigned opts, void *seed);

/* ---- IOHID（探针实证口径） ---- */
typedef void *IOHIDEventSystemClientRef;
typedef void *IOHIDEventRef;
extern IOHIDEventSystemClientRef IOHIDEventSystemClientCreate(void *allocator);
extern void IOHIDEventSystemClientRegisterEventCallback(IOHIDEventSystemClientRef client,
        void (*cb)(void *target, void *refcon, void *sysClient, IOHIDEventRef event),
        void *target, void *refcon);
extern void IOHIDEventSystemClientScheduleWithRunLoop(IOHIDEventSystemClientRef client,
        CFRunLoopRef rl, CFStringRef mode);
extern uint32_t IOHIDEventGetType(IOHIDEventRef event);
extern double IOHIDEventGetDoubleValue(IOHIDEventRef event, uint32_t field, uint32_t options);
extern CFArrayRef IOHIDEventGetChildren(IOHIDEventRef event);

#define FLD(type, k) (((type) << 16) | (k))
#define TOUCH_TYPE 11

static FILE *g_log;
static void plog(const char *m) {
    if (!g_log) g_log = fopen("/var/mobile/.pocketjs.log", "a");
    if (g_log) { fprintf(g_log, "%s\n", m); fflush(g_log); }
}

static volatile long g_last_touch_ms;
static uint64_t now_us(void) {
    struct timespec ts; clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)ts.tv_sec * 1000000ull + (uint64_t)ts.tv_nsec / 1000ull;
}
static uint64_t now_ms64(void) { return now_us() / 1000; }

/* ---- 渲染目标：影子缓冲（JS 永远画这里），present 时 memcpy 到"当前前面" ----
 * 教训（探针②+卡死事故）：SB 多缓冲轮转提交，GetLayerDefaultSurface(0) 只返回
 * 调用时刻的前面；吞提交会把扫描面冻结在 SB 最后一帧上，而我们缓存的面早已
 * 不是前面 → 写的对面 = 屏幕冻死。所以：不吞提交，每次 present 重新抓前面。 */
static unsigned char *g_fb;             /* = g_shadow，JS 绘制目标 */
static unsigned char *g_shadow;
static unsigned long g_w, g_h, g_bpr;
static IOMFB g_disp;                    /* 常驻，present 时重新抓前面 */

/* 行模板 + memcpy：NEON memcpy ≈ GB/s 级，逐像素循环实测只有 ~434MB/s */
static unsigned char g_rowbuf[8192];    /* 一整行 BGRA（2048×4） */

/* 影子缓冲为普通内存，无需 IOSurfaceLock；present 时才对前面 Lock */
static void fb_clear(unsigned char r, unsigned char g, unsigned char b) {
    if (!g_fb) return;
    for (unsigned long x = 0; x < g_w; x++) {
        g_rowbuf[x*4+0] = b; g_rowbuf[x*4+1] = g; g_rowbuf[x*4+2] = r; g_rowbuf[x*4+3] = 255;
    }
    unsigned long rw = g_w * 4;
    for (unsigned long y = 0; y < g_h; y++)
        memcpy(g_fb + y * g_bpr, g_rowbuf, rw);
}

static void fb_fill_rect(long rx, long ry, long rw, long rh,
                         unsigned char r, unsigned char g, unsigned char b) {
    if (!g_fb) return;
    long x0 = rx < 0 ? 0 : rx, y0 = ry < 0 ? 0 : ry;
    long x1 = (rx + rw > (long)g_w) ? (long)g_w : rx + rw;
    long y1 = (ry + rh > (long)g_h) ? (long)g_h : ry + rh;
    if (x1 <= x0 || y1 <= y0) return;
    long w = x1 - x0;
    for (long x = x0; x < x1; x++) {
        g_rowbuf[(x - x0)*4+0] = b; g_rowbuf[(x - x0)*4+1] = g;
        g_rowbuf[(x - x0)*4+2] = r; g_rowbuf[(x - x0)*4+3] = 255;
    }
    for (long y = y0; y < y1; y++)
        memcpy(g_fb + y * g_bpr + x0 * 4, g_rowbuf, (size_t)w * 4);
}

/* present：影子 → 当前前面。每次重新抓 surface（SB 提交会换面） */
static long g_present_count;
static uint64_t g_blit_us, g_draw_us, g_present_us;
static long g_blit_n, g_draw_n, g_present_n;
static void present(void) {
    if (!g_shadow || !g_disp) return;
    IOSurfaceRef front = NULL;
    int rc = IOMobileFramebufferGetLayerDefaultSurface(g_disp, 0, &front);
    if (rc != 0 || !front) {
        static int err1;
        if (!err1) { char b_[96]; snprintf(b_, sizeof b_, "[present] Get FAIL rc=0x%x", rc); plog(b_); err1 = 1; }
        return;
    }
    g_present_count++;
    {
        static int first = 1;
        if (first) {
            char b_[160];
            snprintf(b_, sizeof b_, "[present] first: front=%p %lux%lu bpr=%lu base=%p",
                     front, IOSurfaceGetWidth(front), IOSurfaceGetHeight(front),
                     IOSurfaceGetBytesPerRow(front), IOSurfaceGetBaseAddress(front));
            plog(b_);
            first = 0;
        }
        if (g_present_count % 600 == 0) {
            char b_[64];
            snprintf(b_, sizeof b_, "[present] count=%ld", g_present_count);
            plog(b_);
        }
    }
    unsigned long fw = IOSurfaceGetWidth(front), fh = IOSurfaceGetHeight(front);
    unsigned long fbpr = IOSurfaceGetBytesPerRow(front);
    unsigned char *fbase = IOSurfaceGetBaseAddress(front);
    if (!fbase || !fw || !fh) return;
    unsigned long rows = fh < g_h ? fh : g_h;
    unsigned long cols = fw < g_w ? fw : g_w;
    uint64_t tp0 = now_us();
    IOSurfaceLock(front, 1, NULL);
    for (unsigned long y = 0; y < rows; y++)
        memcpy(fbase + y * fbpr, g_shadow + y * g_bpr, cols * 4);
    IOSurfaceUnlock(front, 1, NULL);
    g_present_us += now_us() - tp0;
    g_present_n++;
}

/* ---- 触摸事件环 ---- */
#define TEV_CAP 256
typedef struct { uint32_t seq; uint16_t rx, ry; } TEv;
static TEv g_tev[TEV_CAP];
static int g_tev_head, g_tev_tail;          /* head 写入位, tail 读出位 */
static int g_tev_drops;
static pthread_mutex_t g_tev_mu = PTHREAD_MUTEX_INITIALIZER;

/* ---- 捕获语义（v4 终版）：JS 线程逐帧 present，无 hook。
 * 已否决路线（证据见 docs/phase4-report.md）：
 *   - 吞 SwapEnd：present 的 GetLayerDefaultSurface/IOSurfaceLock 永久等待 → 两次卡死
 *   - present 移独立线程：写有效前面但屏幕无变化（原因未明，不追）
 *   - layer≠0：全部 NotPrivileged
 * 已知限制：SB 滚屏拖动期间（60fps 提交）UI 闪，根治=事件路由层（Phase⑤）。 */
static volatile int g_capture;

static void capture_set(int on) {
    if (on != g_capture) {
        char b_[96];
        snprintf(b_, sizeof b_, "[cap] capture %d -> %d", g_capture, on);
        plog(b_);
    }
    g_capture = on;
}

static void tev_push(uint32_t seq, uint16_t rx, uint16_t ry) {
    pthread_mutex_lock(&g_tev_mu);
    int next = (g_tev_head + 1) % TEV_CAP;
    if (next == g_tev_tail) { g_tev_drops++; }
    else { g_tev[g_tev_head] = (TEv){seq, rx, ry}; g_tev_head = next; }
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

static void hid_cb(void *target, void *refcon, void *sysClient, IOHIDEventRef event) {
    (void)target; (void)refcon; (void)sysClient;
    if (!event) return;
    if (IOHIDEventGetType(event) != TOUCH_TYPE) return;
    CFArrayRef ch = IOHIDEventGetChildren(event);
    long n = ch ? (long)CFArrayGetCount(ch) : 0;
    for (long i = 0; i < n; i++) {
        IOHIDEventRef c = (IOHIDEventRef)CFArrayGetValueAtIndex(ch, i);
        if (!c || IOHIDEventGetType(c) != TOUCH_TYPE) continue;
        double rx  = IOHIDEventGetDoubleValue(c, FLD(TOUCH_TYPE, 0), 0);
        double ry  = IOHIDEventGetDoubleValue(c, FLD(TOUCH_TYPE, 1), 0);
        double seq = IOHIDEventGetDoubleValue(c, FLD(TOUCH_TYPE, 5), 0);
        if (rx < 0) rx = 0; if (rx > 65535) rx = 65535;
        if (ry < 0) ry = 0; if (ry > 65535) ry = 65535;
        tev_push((uint32_t)seq, (uint16_t)rx, (uint16_t)ry);
    }
}

static void *hid_thread(void *arg) {
    (void)arg;
    IOHIDEventSystemClientRef client = IOHIDEventSystemClientCreate(NULL);
    if (!client) { plog("[hid] Create FAILED"); return 0; }
    IOHIDEventSystemClientRegisterEventCallback(client, hid_cb, NULL, NULL);
    CFStringRef mode = CFStringCreateWithCString(NULL, "kCFRunLoopDefaultMode", kCFStringEncodingUTF8);
    IOHIDEventSystemClientScheduleWithRunLoop(client, CFRunLoopGetCurrent(), mode);
    plog("[hid] client ok, listening");
    CFRunLoopRun();
    return 0;
}

/* ---- QuickJS ---- */
static JSRuntime *g_rt;
static JSContext *g_ctx;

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
    JS_SetPropertyUint32(ctx, arr, 0, JS_NewInt32(ctx,(int32_t)g_w));
    JS_SetPropertyUint32(ctx, arr, 1, JS_NewInt32(ctx,(int32_t)g_h));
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

static double g_fps, g_frame_ms;
static int g_tick_count;
static int g_slow_ticks;            /* dt>20ms 的帧数（每 10s 窗口） */
static double g_max_dt;

static JSValue js_blank(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz; (void)argc; (void)argv;
    fb_clear(0, 0, 0);
    present();                                 /* 黑帧必须真上屏一次 */
    capture_set(0);                            /* 然后交还主屏 */
    return JS_UNDEFINED;
}

static JSValue js_capture(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz;
    int on = 0;
    if (argc >= 1) { int64_t v = 0; JS_ToInt64(ctx, &v, argv[0]); on = v ? 1 : 0; }
    capture_set(on);
    return JS_UNDEFINED;
}

/* blitBuf(x, y, w, h, buf)：把 ArrayBuffer/TypedArray（BGRA，stride=w*4）整块
 * memcpy 进影子缓冲。文本/控件的像素级加速路径（字形缓存的落点）。 */
static JSValue js_blit_buf(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz;
    if (argc < 5 || !g_fb) return JS_UNDEFINED;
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
    uint64_t need = (uint64_t)w * h * 4;
    if (need > size) return JS_UNDEFINED;             /* 数据不足，拒绝 */
    uint64_t tblk0 = now_us();

    /* 裁剪到影子缓冲范围 */
    long sx0 = x < 0 ? 0 : x, sy0 = y < 0 ? 0 : y;
    long sx1 = (x + (int64_t)w > (long)g_w) ? (long)g_w : x + (int64_t)w;
    long sy1 = (y + (int64_t)h > (long)g_h) ? (long)g_h : y + (int64_t)h;
    if (sx1 <= sx0 || sy1 <= sy0) return JS_UNDEFINED;
    long skip_x = sx0 - x, skip_y = sy0 - y;
    long cw = sx1 - sx0, chh = sy1 - sy0;

    for (long ry = 0; ry < chh; ry++) {
        const uint8_t *src = buf + (size_t)((skip_y + ry) * (long)w + skip_x) * 4;
        uint8_t *dst = g_fb + (size_t)(sy0 + ry) * g_bpr + (size_t)sx0 * 4;
        memcpy(dst, src, (size_t)cw * 4);
    }
    g_blit_us += now_us() - tblk0;
    g_blit_n++;
    return JS_UNDEFINED;
}

static JSValue js_stats(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz; (void)argc; (void)argv;
    pthread_mutex_lock(&g_tev_mu);
    int drops = g_tev_drops;
    pthread_mutex_unlock(&g_tev_mu);
    JSValue o = JS_NewObject(ctx);
    JS_SetPropertyStr(ctx, o, "fps",  JS_NewFloat64(ctx, g_fps));
    JS_SetPropertyStr(ctx, o, "ms",   JS_NewFloat64(ctx, g_frame_ms));
    JS_SetPropertyStr(ctx, o, "ticks", JS_NewInt32(ctx, g_tick_count));
    JS_SetPropertyStr(ctx, o, "drops", JS_NewInt32(ctx, drops));
    JS_SetPropertyStr(ctx, o, "capture", JS_NewInt32(ctx, g_capture));
    return o;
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

/* Promise 微任务泵：QuickJS 不会自动跑 pending job，Solid 的调度器靠它 */
static void pump_jobs(void) {
    if (!g_rt) return;
    JSContext *jctx = NULL;
    int err;
    while ((err = JS_ExecutePendingJob(g_rt, &jctx)) > 0) { /* drain */ }
    if (err < 0 && jctx) report_js_exc(jctx, "pendingJob");
}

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

/* ---- 热重载 ---- */
#define SCRIPT_PATH "/var/mobile/.pocket.js"
static time_t g_script_mtime;
static time_t g_last_reload;

static void run_js_file(void) {
    FILE *f = fopen(SCRIPT_PATH, "rb");
    if (!f) { plog("[js] no " SCRIPT_PATH); return; }
    static char buf[1 << 20];
    size_t n = fread(buf, 1, sizeof buf - 1, f);
    fclose(f);
    buf[n] = 0;
    JSValue r = JS_Eval(g_ctx, buf, n, "<pocket.js>", JS_EVAL_TYPE_GLOBAL);
    if (JS_IsException(r)) report_js_exc(g_ctx, "eval");
    else plog("[js] script OK");
    JS_FreeValue(g_ctx, r);
    pump_jobs();
    struct stat st;
    if (stat(SCRIPT_PATH, &st) == 0) g_script_mtime = st.st_mtime;
}

/* ---- 60fps 帧循环（js 线程的 runloop timer） ---- */
static uint64_t g_last_tick_us;

static void tick_cb(CFRunLoopTimerRef timer, void *info) {
    (void)timer; (void)info;
    uint64_t t0 = now_us();
    if (g_last_tick_us) {
        double dt = (double)(t0 - g_last_tick_us) / 1000.0;   /* ms */
        g_fps = g_fps ? (g_fps * 0.9 + (1000.0 / dt) * 0.1) : (1000.0 / dt);
        if (dt > 20.0) g_slow_ticks++;
        if (dt > g_max_dt) g_max_dt = dt;
    }
    g_last_tick_us = t0;

    /* 热重载：mtime 变了且距上次 >1s */
    struct stat st;
    if (stat(SCRIPT_PATH, &st) == 0 && st.st_mtime != g_script_mtime
        && t0 / 1000000 > g_last_reload) {
        g_last_reload = t0 / 1000000;
        plog("[js] mtime changed, reloading (capture force-off)");
        capture_set(0);
        run_js_file();
    }

    /* 泵事件（一次最多 64 条防抖）；每帧必调 __frame（空数组 = 纯动画帧）
     * 帧级锁：整个 JS 绘制期间只 Lock 一次 */
    TEv evs[64]; int n = 0;
    while (n < 64 && tev_pop(&evs[n])) n++;
    uint64_t td0 = now_us();
    call_frame(evs, n);
    pump_jobs();
    g_draw_us += now_us() - td0;
    g_draw_n++;
    if (g_capture) present();                 /* 捕获期：JS 线程逐帧影子→前面（已知可见路径） */

    g_frame_ms = g_frame_ms ? (g_frame_ms * 0.9 + (double)(now_us() - t0) / 1000.0 * 0.1)
                            : (double)(now_us() - t0) / 1000.0;
    g_tick_count++;
    /* 每 600 帧（10s）打一次 fps 日志 + 慢帧统计 */
    if (g_tick_count % 600 == 0) {
        char b[192];
        snprintf(b, sizeof b,
                 "[fps] %.1f fps frame %.2fms ticks=%d slow=%d max_dt=%.1f | draw=%.2fms blit=%.2fms(%ld) present=%.2fms(%ld)",
                 g_fps, g_frame_ms, g_tick_count, g_slow_ticks, g_max_dt,
                 g_draw_n ? g_draw_us / 1000.0 / g_draw_n : 0.0,
                 g_blit_n ? g_blit_us / 1000.0 / g_blit_n : 0.0, g_blit_n,
                 g_present_n ? g_present_us / 1000.0 / g_present_n : 0.0, g_present_n);
        plog(b);
        g_draw_us = g_present_us = g_blit_us = 0;
        g_draw_n = g_present_n = g_blit_n = 0;
        g_slow_ticks = 0;
        g_max_dt = 0;
    }
}

/* ---- 启动 ---- */
static int grab_fb(void) {
    if (IOMobileFramebufferGetMainDisplay(&g_disp) != 0 || !g_disp) { plog("[pocketjs] GetMainDisplay FAIL"); return -1; }
    IOSurfaceRef front = NULL;
    if (IOMobileFramebufferGetLayerDefaultSurface(g_disp, 0, &front) != 0 || !front) { plog("[pocketjs] GetLayerDefaultSurface FAIL"); return -1; }
    g_w = IOSurfaceGetWidth(front);
    g_h = IOSurfaceGetHeight(front);
    g_bpr = IOSurfaceGetBytesPerRow(front);
    g_shadow = malloc(g_h * g_bpr);
    g_fb = g_shadow;
    char b[128];
    snprintf(b, sizeof b, "[pocketjs] shadow %lux%lu bpr=%lu (%.1f MB)", g_w, g_h, g_bpr, g_h * g_bpr / 1048576.0);
    plog(b);
    return (g_shadow && g_w && g_h) ? 0 : -1;
}

static void *js_thread(void *arg) {
    (void)arg;
    plog("[pocketjs] js thread start");
    g_rt = JS_NewRuntime();
    g_ctx = JS_NewContext(g_rt);
    JSValue global = JS_GetGlobalObject(g_ctx);
    JSValue pocket = JS_NewObject(g_ctx);
    JS_SetPropertyStr(g_ctx, pocket, "clear",    JS_NewCFunction(g_ctx, js_clear, "clear", 3));
    JS_SetPropertyStr(g_ctx, pocket, "fillRect", JS_NewCFunction(g_ctx, js_fill_rect, "fillRect", 7));
    JS_SetPropertyStr(g_ctx, pocket, "size",     JS_NewCFunction(g_ctx, js_size, "size", 0));
    JS_SetPropertyStr(g_ctx, pocket, "getTouch", JS_NewCFunction(g_ctx, js_get_touch, "getTouch", 0));
    JS_SetPropertyStr(g_ctx, pocket, "stats",    JS_NewCFunction(g_ctx, js_stats, "stats", 0));
    JS_SetPropertyStr(g_ctx, pocket, "capture",  JS_NewCFunction(g_ctx, js_capture, "capture", 1));
    JS_SetPropertyStr(g_ctx, pocket, "blank",    JS_NewCFunction(g_ctx, js_blank, "blank", 0));
    JS_SetPropertyStr(g_ctx, pocket, "blitBuf",  JS_NewCFunction(g_ctx, js_blit_buf, "blitBuf", 5));
    JS_SetPropertyStr(g_ctx, global, "__pocket", pocket);
    JS_FreeValue(g_ctx, global);

    run_js_file();

    CFRunLoopTimerRef timer = CFRunLoopTimerCreate(NULL, CFAbsoluteTimeGetCurrent() + 0.05,
                                                   1.0 / 60.0, 0, 0, tick_cb, NULL);
    CFStringRef mode = CFStringCreateWithCString(NULL, "kCFRunLoopDefaultMode", kCFStringEncodingUTF8);
    CFRunLoopAddTimer(CFRunLoopGetCurrent(), timer, mode);
    CFRunLoopRun();
    plog("[pocketjs] js thread runloop exited");
    return 0;
}

__attribute__((constructor))
static void init(void) {
    plog("[pocketjs] phase3 loaded in backboardd");
    if (grab_fb() != 0) return;
    fb_clear(10, 14, 22);
    void *t1 = 0, *t2 = 0;
    pthread_create(&t1, 0, hid_thread, 0);
    pthread_create(&t2, 0, js_thread, 0);
}
