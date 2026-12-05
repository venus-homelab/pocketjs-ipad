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

/* ---- 帧缓冲 ---- */
static unsigned char *g_fb;
static unsigned long g_w, g_h, g_bpr;
static IOSurfaceRef g_surf;

/* 行模板 + memcpy：NEON memcpy ≈ GB/s 级，逐像素循环实测只有 ~434MB/s */
static unsigned char g_rowbuf[8192];    /* 一整行 BGRA（2048×4） */

/* 锁深度：帧循环 tick_cb 顶层锁一次，binding 内不重复锁
 * （实测每帧 256 次 Lock/Unlock 是触摸帧卡顿主因） */
static int g_fb_lock_depth;
static void fb_lock(void)   { if (g_fb_lock_depth++ == 0) IOSurfaceLock(g_surf, 1, NULL); }
static void fb_unlock(void) { if (g_fb_lock_depth > 0 && --g_fb_lock_depth == 0) IOSurfaceUnlock(g_surf, 1, NULL); }

static void fb_clear(unsigned char r, unsigned char g, unsigned char b) {
    if (!g_fb) return;
    fb_lock();
    for (unsigned long x = 0; x < g_w; x++) {
        g_rowbuf[x*4+0] = b; g_rowbuf[x*4+1] = g; g_rowbuf[x*4+2] = r; g_rowbuf[x*4+3] = 255;
    }
    unsigned long rw = g_w * 4;
    for (unsigned long y = 0; y < g_h; y++)
        memcpy(g_fb + y * g_bpr, g_rowbuf, rw);
    fb_unlock();
}

static void fb_fill_rect(long rx, long ry, long rw, long rh,
                         unsigned char r, unsigned char g, unsigned char b) {
    if (!g_fb) return;
    long x0 = rx < 0 ? 0 : rx, y0 = ry < 0 ? 0 : ry;
    long x1 = (rx + rw > (long)g_w) ? (long)g_w : rx + rw;
    long y1 = (ry + rh > (long)g_h) ? (long)g_h : ry + rh;
    if (x1 <= x0 || y1 <= y0) return;
    fb_lock();
    long w = x1 - x0;
    for (long x = x0; x < x1; x++) {
        g_rowbuf[(x - x0)*4+0] = b; g_rowbuf[(x - x0)*4+1] = g;
        g_rowbuf[(x - x0)*4+2] = r; g_rowbuf[(x - x0)*4+3] = 255;
    }
    for (long y = y0; y < y1; y++)
        memcpy(g_fb + y * g_bpr + x0 * 4, g_rowbuf, (size_t)w * 4);
    fb_unlock();
}

/* ---- 触摸事件环 ---- */
#define TEV_CAP 256
typedef struct { uint32_t seq; uint16_t rx, ry; } TEv;
static TEv g_tev[TEV_CAP];
static int g_tev_head, g_tev_tail;          /* head 写入位, tail 读出位 */
static int g_tev_drops;
static pthread_mutex_t g_tev_mu = PTHREAD_MUTEX_INITIALIZER;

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
static uint64_t now_us(void) {
    struct timespec ts; clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)ts.tv_sec * 1000000ull + (uint64_t)ts.tv_nsec / 1000ull;
}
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
        plog("[js] mtime changed, reloading");
        run_js_file();
    }

    /* 泵事件（一次最多 64 条防抖）；每帧必调 __frame（空数组 = 纯动画帧）
     * 帧级锁：整个 JS 绘制期间只 Lock 一次 */
    TEv evs[64]; int n = 0;
    while (n < 64 && tev_pop(&evs[n])) n++;
    if (g_fb) fb_lock();
    call_frame(evs, n);
    if (g_fb) fb_unlock();
    pump_jobs();

    g_frame_ms = g_frame_ms ? (g_frame_ms * 0.9 + (double)(now_us() - t0) / 1000.0 * 0.1)
                            : (double)(now_us() - t0) / 1000.0;
    g_tick_count++;
    /* 每 600 帧（10s）打一次 fps 日志 + 慢帧统计 */
    if (g_tick_count % 600 == 0) {
        char b[192];
        snprintf(b, sizeof b, "[fps] %.1f fps, frame %.2f ms, ticks=%d, slow>20ms=%d, max_dt=%.1f",
                 g_fps, g_frame_ms, g_tick_count, g_slow_ticks, g_max_dt);
        plog(b);
        g_slow_ticks = 0;
        g_max_dt = 0;
    }
}

/* ---- 启动 ---- */
static int grab_fb(void) {
    IOMFB disp = 0;
    if (IOMobileFramebufferGetMainDisplay(&disp) != 0 || !disp) { plog("[pocketjs] GetMainDisplay FAIL"); return -1; }
    if (IOMobileFramebufferGetLayerDefaultSurface(disp, 0, &g_surf) != 0 || !g_surf) { plog("[pocketjs] GetLayerDefaultSurface FAIL"); return -1; }
    g_w = IOSurfaceGetWidth(g_surf);
    g_h = IOSurfaceGetHeight(g_surf);
    g_bpr = IOSurfaceGetBytesPerRow(g_surf);
    g_fb = IOSurfaceGetBaseAddress(g_surf);
    char b[128];
    snprintf(b, sizeof b, "[pocketjs] fb %lux%lu bpr=%lu base=%p", g_w, g_h, g_bpr, g_fb);
    plog(b);
    return (g_fb && g_w && g_h) ? 0 : -1;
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
