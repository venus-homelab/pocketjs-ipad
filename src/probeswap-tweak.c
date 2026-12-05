/* probeswap-tweak.c — Phase④ 探针②：SwapEnd 接管实验（闪屏根治路线验证）
 *
 * 背景：layer≠0 全部 NotPrivileged（探针①），layer 0 直写必被 SB 重合成间歇覆盖 = 闪屏。
 * 假设：SB 每帧提交走 IOMobileFramebufferSwapEnd；hook 它并按 flag 吞掉提交，
 *   SB 就画不上屏——捕获期我们独占 layer 0（直写可见），关闭后 SB 提交流自然恢复。
 *
 * 脚本化 A/B（用户肉眼判定）：
 *   循环 4 轮 × [ON 4s：吞提交 + 全屏深蓝+白带每 200ms 重画] → [OFF 4s：放行，不画]
 *   ON 期间若屏幕=纯我们的内容且不闪 → 机制成立
 *   OFF 期间主屏内容回来 → 恢复路径成立
 *
 * 风险控制：hook 四参保守签名（多余寄存器参数被忽略）；若签名不符导致 backboardd
 * 崩溃循环，部署脚本自动检测并下线探针。
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <pthread.h>
#include <unistd.h>
#include <dlfcn.h>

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
extern int IOMobileFramebufferSwapEnd(void *self, void *a, void *b, void *c);

/* CydiaSubstrate 主二进制才导出 MSHookFunction（MobileSubstrate.dylib 是注入器，
 * flat namespace 找不到 → 崩溃报告实锤）。运行时 dlopen+dlsym 拿指针，找不到不 hook。 */
static void (*g_mshook)(void *symbol, void *replace, void **result);

static int (*g_orig_SwapEnd)(void *self, void *a, void *b, void *c);

static FILE *g_log;
static void plog(const char *m) {
    if (!g_log) g_log = fopen("/var/mobile/.pocket-swap.log", "a");
    if (g_log) { fprintf(g_log, "%s\n", m); fflush(g_log); }
}

static int hook_init(void) {
    void *h = dlopen("/Library/Frameworks/CydiaSubstrate.framework/CydiaSubstrate", RTLD_NOW);
    if (!h) {
        char b[192];
        snprintf(b, sizeof b, "[probeswap] dlopen CydiaSubstrate FAIL: %s", dlerror());
        plog(b);
        return -1;
    }
    g_mshook = (void (*)(void *, void *, void **))dlsym(h, "MSHookFunction");
    if (!g_mshook) { plog("[probeswap] dlsym MSHookFunction FAIL"); return -1; }
    plog("[probeswap] MSHookFunction resolved via dlsym");
    return 0;
}

static volatile int g_capture;         /* 1 = 吞提交 */
static volatile long g_suppressed, g_passed;

static int my_SwapEnd(void *self, void *a, void *b, void *c) {
    if (g_capture) { g_suppressed++; return 0; }
    g_passed++;
    return g_orig_SwapEnd(self, a, b, c);
}

/* ---- layer 0 直写 ---- */
static unsigned char *g_fb;
static unsigned long g_w, g_h, g_bpr;
static IOSurfaceRef g_surf;

static void px(long x, long y, unsigned char r, unsigned char g, unsigned char b) {
    unsigned char *p = g_fb + y * g_bpr + x * 4;
    p[0] = b; p[1] = g; p[2] = r; p[3] = 255;
}

static void paint_on_pattern(void) {
    if (!g_fb) return;
    IOSurfaceLock(g_surf, 1, NULL);
    for (unsigned long y = 0; y < g_h; y++)
        for (unsigned long x = 0; x < g_w; x++)
            px(x, y, 20, 30, 60);
    unsigned long y0 = g_h / 2 - 90, y1 = g_h / 2 + 90;
    for (unsigned long y = y0; y < y1; y++)
        for (unsigned long x = 200; x < g_w - 200; x++)
            px(x, y, 240, 240, 250);
    IOSurfaceUnlock(g_surf, 1, NULL);
}

static void *probe_thread(void *arg) {
    (void)arg;
    if (!g_fb) { plog("[swap] no fb, thread exit"); return 0; }
    for (int cycle = 0; cycle < 4; cycle++) {
        char b[160];
        /* ON：吞提交 + 重画我们的图案 */
        g_capture = 1;
        long s0 = g_suppressed, p0 = g_passed;
        for (int t = 0; t < 20; t++) {          /* 4s */
            paint_on_pattern();
            usleep(200000);
        }
        snprintf(b, sizeof b, "[swap] cycle%d ON done: suppressed+%ld passed+%ld",
                 cycle, g_suppressed - s0, g_passed - p0);
        plog(b);
        /* OFF：放行，不画 */
        g_capture = 0;
        sleep(4);
        snprintf(b, sizeof b, "[swap] cycle%d OFF done: suppressed=%ld passed=%ld",
                 cycle, g_suppressed, g_passed);
        plog(b);
    }
    g_capture = 0;
    plog("[swap] probe finished, capture off permanently");
    return 0;
}

__attribute__((constructor))
static void init(void) {
    plog("[probeswap] loaded in backboardd");
    IOMFB disp = 0;
    if (IOMobileFramebufferGetMainDisplay(&disp) != 0 || !disp) { plog("[probeswap] GetMainDisplay FAIL"); return; }
    if (IOMobileFramebufferGetLayerDefaultSurface(disp, 0, &g_surf) != 0 || !g_surf) { plog("[probeswap] L0 FAIL"); return; }
    g_w = IOSurfaceGetWidth(g_surf);
    g_h = IOSurfaceGetHeight(g_surf);
    g_bpr = IOSurfaceGetBytesPerRow(g_surf);
    g_fb = IOSurfaceGetBaseAddress(g_surf);
    char b[128];
    snprintf(b, sizeof b, "[probeswap] fb %lux%lu bpr=%lu base=%p", g_w, g_h, g_bpr, g_fb);
    plog(b);

    if (hook_init() != 0) { plog("[probeswap] no hook engine, probe aborted (no A/B)"); return; }
    g_mshook((void *)&IOMobileFramebufferSwapEnd, (void *)my_SwapEnd, (void **)&g_orig_SwapEnd);
    plog("[probeswap] SwapEnd hooked");
    void *t = 0;
    pthread_create(&t, 0, probe_thread, 0);
}
