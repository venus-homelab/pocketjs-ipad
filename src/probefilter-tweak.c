/* probefilter-tweak.c — Phase④ 探针⑤：按连接身份吞事件派发（闪屏根治候选）
 *
 * 原理：backboardd 是 IOHIDEventSystem 服务端，经
 *   IOHIDEventSystemConnectionDispatchEvent(conn, event, ...) 把事件派给各客户端连接。
 * 捕获期：GetTask(conn) != mach_task_self() 的连接（SpringBoard 等）全部吞掉，
 *   我们自己的连接放行（事件照收，UI 照画）→ 触摸引发的 SB 提交消失 → 零闪。
 * 不动 Swap 管线 → 无 IOSurfaceLock 死锁（探针②/pocketjs 吞提交两次卡死的教训）。
 *
 * A/B 脚本：4 轮 × [ON 5s: 吞外部派发 + 全屏深蓝 60fps present] / [OFF 5s: 放行不画]
 * 用户判定：ON=纯蓝且触摸无反应（SB 盲）；OFF=主屏正常。
 * 日志：/var/mobile/.pocket-flt.log
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <pthread.h>
#include <unistd.h>
#include <dlfcn.h>
#include <mach/mach.h>

typedef void *IOMFB;
typedef void *IOSurfaceRef;
extern int IOMobileFramebufferGetMainDisplay(IOMFB *display);
extern int IOMobileFramebufferGetLayerDefaultSurface(IOMFB display, int layer, IOSurfaceRef *surface);
extern void *IOSurfaceGetBaseAddress(IOSurfaceRef s);
extern unsigned long IOSurfaceGetWidth(IOSurfaceRef s);
extern unsigned long IOSurfaceGetHeight(IOSurfaceRef s);
extern unsigned long IOSurfaceGetBytesPerRow(IOSurfaceRef s);
extern void IOSurfaceLock(IOSurfaceRef s, unsigned opts, void *seed);
extern void IOSurfaceUnlock(IOSurfaceRef s, unsigned opts, void *seed);

typedef void *IOHIDEventSystemConnectionRef;
typedef void *IOHIDEventRef;
extern void *IOHIDEventSystemConnectionGetTask(IOHIDEventSystemConnectionRef conn);
extern uint32_t IOHIDEventGetType(IOHIDEventRef event);
extern int IOHIDEventSystemConnectionDispatchEvent(void *conn, void *ev, void *a2, void *a3);

static FILE *g_log;
static void plog(const char *m) {
    if (!g_log) g_log = fopen("/var/mobile/.pocket-flt.log", "a");
    if (g_log) { fprintf(g_log, "%s\n", m); fflush(g_log); }
}

static void (*g_mshook)(void *symbol, void *replace, void **result);
static volatile int g_capture;
static volatile long g_swallowed, g_passed;

static int (*g_orig_Disp)(void *conn, void *ev, void *a2, void *a3);

static int my_Disp(void *conn, void *ev, void *a2, void *a3) {
    static int logged;
    if (!logged) {
        logged = 1;
        void *task = conn ? IOHIDEventSystemConnectionGetTask(conn) : 0;
        char b[160];
        snprintf(b, sizeof b, "[flt] first call: conn=%p task=%p self=%p type=%u",
                 conn, task, mach_task_self(), ev ? IOHIDEventGetType(ev) : 9999);
        plog(b);
    }
    if (g_capture && conn) {
        void *task = IOHIDEventSystemConnectionGetTask(conn);
        if (task != mach_task_self()) { g_swallowed++; return 0; }   /* 饿死外部连接 */
    }
    g_passed++;
    return g_orig_Disp(conn, ev, a2, a3);
}

static int hook_init(void) {
    void *h = dlopen("/Library/Frameworks/CydiaSubstrate.framework/CydiaSubstrate", RTLD_NOW);
    if (!h) { plog("[flt] dlopen FAIL"); return -1; }
    g_mshook = (void (*)(void *, void *, void **))dlsym(h, "MSHookFunction");
    if (!g_mshook) { plog("[flt] dlsym FAIL"); return -1; }
    return 0;
}

/* ---- 影子 + present（pocketjs 已证口径） ---- */
static unsigned char *g_shadow;
static unsigned long g_w, g_h, g_bpr;
static IOMFB g_disp;

static void px(long x, long y, unsigned char r, unsigned char g, unsigned char b) {
    unsigned char *p = g_shadow + y * g_bpr + x * 4;
    p[0] = b; p[1] = g; p[2] = r; p[3] = 255;
}

static void paint_blue(void) {
    if (!g_shadow) return;
    for (unsigned long y = 0; y < g_h; y++)
        for (unsigned long x = 0; x < g_w; x++)
            px(x, y, 20, 30, 60);
    unsigned long y0 = g_h / 2 - 90, y1 = g_h / 2 + 90;
    for (unsigned long y = y0; y < y1; y++)
        for (unsigned long x = 200; x < g_w - 200; x++)
            px(x, y, 240, 240, 250);
}

static void present(void) {
    if (!g_shadow || !g_disp) return;
    IOSurfaceRef front = NULL;
    if (IOMobileFramebufferGetLayerDefaultSurface(g_disp, 0, &front) != 0 || !front) return;
    unsigned long fbpr = IOSurfaceGetBytesPerRow(front);
    unsigned char *fbase = IOSurfaceGetBaseAddress(front);
    if (!fbase) return;
    unsigned long rows = IOSurfaceGetHeight(front) < g_h ? IOSurfaceGetHeight(front) : g_h;
    unsigned long cols = IOSurfaceGetWidth(front) < g_w ? IOSurfaceGetWidth(front) : g_w;
    IOSurfaceLock(front, 1, NULL);
    for (unsigned long y = 0; y < rows; y++)
        memcpy(fbase + y * fbpr, g_shadow + y * g_bpr, cols * 4);
    IOSurfaceUnlock(front, 1, NULL);
}

static void *paint_thread(void *arg) {
    (void)arg;
    if (!g_shadow) return 0;
    for (int cycle = 0; cycle < 4; cycle++) {
        char b[160];
        long s0 = g_swallowed, p0 = g_passed;
        g_capture = 1;
        for (int t = 0; t < 25; t++) {          /* ON 5s */
            paint_blue();
            present();
            usleep(16000);
        }
        snprintf(b, sizeof b, "[flt] cycle%d ON: swallowed+%ld passed+%ld",
                 cycle, g_swallowed - s0, g_passed - p0);
        plog(b);
        g_capture = 0;
        sleep(5);                                /* OFF 5s */
        snprintf(b, sizeof b, "[flt] cycle%d OFF: swallowed=%ld passed=%ld",
                 cycle, g_swallowed, g_passed);
        plog(b);
    }
    g_capture = 0;
    plog("[flt] A/B finished, capture off permanently");
    return 0;
}

__attribute__((constructor))
static void init(void) {
    plog("[probeflt] loaded in backboardd");
    if (IOMobileFramebufferGetMainDisplay(&g_disp) != 0 || !g_disp) { plog("[probeflt] GetMainDisplay FAIL"); return; }
    IOSurfaceRef front = NULL;
    if (IOMobileFramebufferGetLayerDefaultSurface(g_disp, 0, &front) != 0 || !front) { plog("[probeflt] L0 FAIL"); return; }
    g_w = IOSurfaceGetWidth(front);
    g_h = IOSurfaceGetHeight(front);
    g_bpr = IOSurfaceGetBytesPerRow(front);
    g_shadow = malloc(g_h * g_bpr);
    char b[128];
    snprintf(b, sizeof b, "[probeflt] shadow %lux%lu", g_w, g_h);
    plog(b);

    /* hook：对 ConnectionDispatchEvent（不是 SwapEnd！） */
    void *h = dlopen("/Library/Frameworks/CydiaSubstrate.framework/CydiaSubstrate", RTLD_NOW);
    if (!h) { plog("[flt] dlopen FAIL"); return; }
    g_mshook = (void (*)(void *, void *, void **))dlsym(h, "MSHookFunction");
    if (!g_mshook) { plog("[flt] dlsym FAIL"); return; }
    g_mshook((void *)&IOHIDEventSystemConnectionDispatchEvent, (void *)my_Disp, (void **)&g_orig_Disp);
    plog("[probeflt] ConnectionDispatchEvent hooked");

    void *t = 0;
    pthread_create(&t, 0, paint_thread, 0);
}
