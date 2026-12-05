/* pocketjs-tweak.c — Phase②c 合成：backboardd 内 QuickJS binding 直画 IMF framebuffer
 *
 * 架构（对齐 PocketJS "JS guest + 原生渲染" 形态的最小验证）：
 *   - backboardd 进程内（IMF 特权）
 *   - QuickJS 解释 JS（/var/mobile/.pocket.js 热加载）
 *   - binding: __pocket.clear(r,g,b) / __pocket.fillRect(x,y,w,h,r,g,b) / __pocket.size()
 *   - JS 里直接画 → 像素落 retina framebuffer
 *
 * JS 冒烟脚本示例（/var/mobile/.pocket.js）：
 *   __pocket.clear(16,24,40);
 *   for (let i=0;i<8;i++) __pocket.fillRect(100+i*90, 300+i*60, 80, 80, 40*i, 90, 200);
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <pthread.h>
#include <unistd.h>

/* ---- QuickJS（quickjs.h 由发行版提供；链接 libquickjs.a） ---- */
#include "quickjs.h"

/* ---- IOMFB / IOSurface（无头，纯 extern） ---- */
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

static FILE *g_log;
static void plog(const char *m) {
    if (!g_log) g_log = fopen("/var/mobile/.pocketjs.log", "a");
    if (g_log) { fprintf(g_log, "%s\n", m); fflush(g_log); }
}

/* ---- 全局渲染态 ---- */
static unsigned char *g_fb;
static unsigned long g_w, g_h, g_bpr;
static IOSurfaceRef g_surf;

static void fb_clear(unsigned char r, unsigned char g, unsigned char b) {
    if (!g_fb) return;
    IOSurfaceLock(g_surf, 1, NULL);
    for (unsigned long y = 0; y < g_h; y++) {
        unsigned char *row = g_fb + y * g_bpr;
        for (unsigned long x = 0; x < g_w; x++) {
            row[x*4+0] = b; row[x*4+1] = g; row[x*4+2] = r; row[x*4+3] = 255;
        }
    }
    IOSurfaceUnlock(g_surf, 1, NULL);
}

static void fb_fill_rect(long rx, long ry, long rw, long rh,
                         unsigned char r, unsigned char g, unsigned char b) {
    if (!g_fb) return;
    long x0 = rx < 0 ? 0 : rx, y0 = ry < 0 ? 0 : ry;
    long x1 = (rx + rw > (long)g_w) ? (long)g_w : rx + rw;
    long y1 = (ry + rh > (long)g_h) ? (long)g_h : ry + rh;
    if (x1 <= x0 || y1 <= y0) return;
    IOSurfaceLock(g_surf, 1, NULL);
    for (long y = y0; y < y1; y++) {
        unsigned char *row = g_fb + y * g_bpr;
        for (long x = x0; x < x1; x++) {
            row[x*4+0] = b; row[x*4+1] = g; row[x*4+2] = r; row[x*4+3] = 255;
        }
    }
    IOSurfaceUnlock(g_surf, 1, NULL);
}

/* ---- QuickJS bindings ---- */
static JSValue js_clear(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz;
    uint32_t r=0,g=0,b=0;
    if (argc >= 3) {
        JS_ToUint32(ctx, &r, argv[0]);
        JS_ToUint32(ctx, &g, argv[1]);
        JS_ToUint32(ctx, &b, argv[2]);
    }
    fb_clear((unsigned char)r, (unsigned char)g, (unsigned char)b);
    return JS_UNDEFINED;
}

static JSValue js_fill_rect(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz;
    if (argc < 7) return JS_ThrowTypeError(ctx, "fillRect(x,y,w,h,r,g,b)");
    int64_t v[4]; uint32_t c[3];
    for (int i = 0; i < 4; i++) JS_ToInt64(ctx, &v[i], argv[i]);
    for (int i = 0; i < 3; i++) JS_ToUint32(ctx, &c[i], argv[4+i]);
    fb_fill_rect(v[0], v[1], v[2], v[3], (unsigned char)c[0], (unsigned char)c[1], (unsigned char)c[2]);
    return JS_UNDEFINED;
}

static JSValue js_size(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz; (void)argc; (void)argv;
    JSValue arr = JS_NewArray(ctx);
    JS_SetPropertyUint32(ctx, arr, 0, JS_NewInt32(ctx, (int32_t)g_w));
    JS_SetPropertyUint32(ctx, arr, 1, JS_NewInt32(ctx, (int32_t)g_h));
    return arr;
}

static void run_js(JSRuntime *rt, JSContext *ctx) {
    FILE *f = fopen("/var/mobile/.pocket.js", "rb");
    if (!f) { plog("[js] no /var/mobile/.pocket.js, skip"); return; }
    static char buf[1 << 20];
    size_t n = fread(buf, 1, sizeof buf - 1, f);
    fclose(f);
    buf[n] = 0;
    plog("[js] script loaded");
    JSValue r = JS_Eval(ctx, buf, n, "<pocket.js>", JS_EVAL_TYPE_GLOBAL);
    if (JS_IsException(r)) {
        JSValue exc = JS_GetException(ctx);
        const char *msg = JS_ToCString(ctx, exc);
        char b[256];
        snprintf(b, sizeof b, "[js] EXCEPTION: %s", msg ? msg : "?");
        plog(b);
        if (msg) JS_FreeCString(ctx, msg);
        JS_FreeValue(ctx, exc);
    } else {
        plog("[js] script OK");
    }
    JS_FreeValue(ctx, r);
}

static JSValue js_usleep(JSContext *ctx, JSValueConst thiz, int argc, JSValueConst *argv) {
    (void)thiz;
    uint32_t us = 0;
    if (argc >= 1) JS_ToUint32(ctx, &us, argv[0]);
    if (us > 1000000) us = 1000000;
    usleep(us);
    return JS_UNDEFINED;
}

static void *js_thread(void *arg) {
    (void)arg;
    plog("[pocketjs] js thread start");
    JSRuntime *rt = JS_NewRuntime();
    JSContext *ctx = JS_NewContext(rt);
    JSValue global = JS_GetGlobalObject(ctx);
    JSValue pocket = JS_NewObject(ctx);
    JS_SetPropertyStr(ctx, pocket, "clear", JS_NewCFunction(ctx, js_clear, "clear", 3));
    JS_SetPropertyStr(ctx, pocket, "fillRect", JS_NewCFunction(ctx, js_fill_rect, "fillRect", 7));
    JS_SetPropertyStr(ctx, pocket, "size", JS_NewCFunction(ctx, js_size, "size", 0));
    JS_SetPropertyStr(ctx, pocket, "usleep", JS_NewCFunction(ctx, js_usleep, "usleep", 1));
    JS_SetPropertyStr(ctx, global, "__pocket", pocket);
    JS_FreeValue(ctx, global);

    run_js(rt, ctx);
    /* 常驻：跑一次后等 30s 重复读脚本（简单热更新验证） */
    for (int i = 0; i < 6; i++) {
        sleep(5);
        run_js(rt, ctx);
    }
    JS_FreeContext(ctx);
    JS_FreeRuntime(rt);
    plog("[pocketjs] js thread exit");
    return 0;
}

/* ---- IOMFB ---- */
static int grab_fb(void) {
    IOMFB disp = 0;
    if (IOMobileFramebufferGetMainDisplay(&disp) != 0 || !disp) {
        plog("[pocketjs] GetMainDisplay FAIL");
        return -1;
    }
    if (IOMobileFramebufferGetLayerDefaultSurface(disp, 0, &g_surf) != 0 || !g_surf) {
        plog("[pocketjs] GetLayerDefaultSurface FAIL");
        return -1;
    }
    g_w = IOSurfaceGetWidth(g_surf);
    g_h = IOSurfaceGetHeight(g_surf);
    g_bpr = IOSurfaceGetBytesPerRow(g_surf);
    g_fb = IOSurfaceGetBaseAddress(g_surf);
    char b[128];
    snprintf(b, sizeof b, "[pocketjs] fb %lux%lu bpr=%lu base=%p", g_w, g_h, g_bpr, g_fb);
    plog(b);
    return (g_fb && g_w && g_h) ? 0 : -1;
}

__attribute__((constructor))
static void init(void) {
    plog("[pocketjs] loaded in backboardd");
    if (grab_fb() != 0) return;
    fb_clear(10, 14, 22);
    void *t = 0;
    pthread_create(&t, 0, js_thread, 0);
}