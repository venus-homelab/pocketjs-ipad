/* pocketfb-tweak.c — 注入 backboardd 的 IOMFB 直显探针
 *
 * backboardd 持有 IOMobileFramebuffer 的全部特权（IMF GetMainDisplay 早已
 * 在其进程内建立）。本 tweak 在 backboardd 里执行：拿主 display 的默认
 * layer surface → 写 10 帧蓝色 → 完成。风险：若崩，backboardd 由 launchd
 * 重启（黑屏几秒）。日志 /var/mobile/.pocketfb.log。
 *
 * 部署：/Library/MobileSubstrate/DynamicLibraries/PocketFB.dylib + .plist
 * （filter: Executables = backboardd）
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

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
extern void usleep(unsigned usec);

static FILE *g_log;
static void plog(const char *m) {
    if (!g_log) g_log = fopen("/var/mobile/.pocketfb.log", "a");
    if (g_log) { fprintf(g_log, "%s\n", m); fflush(g_log); }
}

static void paint_blue(void) {
    IOMFB disp = 0;
    int rc = IOMobileFramebufferGetMainDisplay(&disp);
    {
        char b[96]; snprintf(b, sizeof b, "[tweak] GetMainDisplay rc=%d disp=%p", rc, disp); plog(b);
    }
    if (rc != 0 || !disp) return;

    IOSurfaceRef surf = 0;
    rc = IOMobileFramebufferGetLayerDefaultSurface(disp, 0, &surf);
    {
        char b[96]; snprintf(b, sizeof b, "[tweak] layer0 rc=%08x surf=%p", rc, surf); plog(b);
    }
    if (rc != 0 || !surf) return;

    unsigned long w = IOSurfaceGetWidth(surf);
    unsigned long h = IOSurfaceGetHeight(surf);
    unsigned long bpr = IOSurfaceGetBytesPerRow(surf);
    {
        char b[128]; snprintf(b, sizeof b, "[tweak] surface %lux%lu bpr=%lu", w, h, bpr); plog(b);
    }
    unsigned char *base = IOSurfaceGetBaseAddress(surf);
    if (!base) { plog("[tweak] base NULL"); return; }

    IOSurfaceLock(surf, 1, NULL);
    plog("[tweak] PAINT-START 20s red/blue alternating");
    for (int f = 0; f < 600; f++) {   /* 20 秒 @30fps，红蓝每 2 秒切换，全帧 */
        int red_phase = (f / 60) % 2;
        unsigned char bch = red_phase ? 10 : 200;
        unsigned char rch = red_phase ? 220 : 15;
        for (unsigned long y = 0; y < h; y++) {
            unsigned char *row = base + y * bpr;
            for (unsigned long x = 0; x < w; x++) {
                row[x * 4 + 0] = bch;
                row[x * 4 + 1] = 20;
                row[x * 4 + 2] = rch;
                row[x * 4 + 3] = 255;
            }
        }
        if (f % 60 == 0) plog(red_phase ? "[tweak] RED" : "[tweak] BLUE");
        usleep(33333);
    }
    IOSurfaceUnlock(surf, 1, NULL);
    plog("[tweak] PAINT-DONE");
}

extern int pthread_create(void **t, void *attr, void *(*fn)(void *), void *arg);

static void *paint_thread(void *arg) {
    (void)arg;
    paint_blue();
    return 0;
}

__attribute__((constructor))
static void init(void) {
    /* 后台线程 paint——绝不阻塞 backboardd 主线程（阻塞 = composition
     * 停摆 = 黑屏，2026-12-05 实证） */
    plog("[tweak] loaded in backboardd (bg thread)");
    void *t = 0;
    pthread_create(&t, 0, paint_thread, 0);
}