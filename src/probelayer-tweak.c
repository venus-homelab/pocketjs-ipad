/* probelayer-tweak.c — Phase④ 探针①：IMF 多层独立覆盖层验证
 *
 * 三个问题（用户肉眼判定）：
 *   Q1 哪些 layer 号能 GetLayerDefaultSurface 成功？（日志）
 *   Q2 非 0 层内容上屏吗？（屏幕左缘特征色竖条）
 *   Q3 SB 重合成会擦掉非 0 层吗？（我们停手后条带是否长期留存）
 *
 * 行为：
 *   - 遍历 layer 0..7，记录返回码与表面参数 → /var/mobile/.pocket-layer.log
 *   - 每个**非 0**可用层：左缘 0..160px 特征色竖条（每层颜色不同）
 *     + 6s 白色移动方块动画（200ms/帧），结束后重画纯条带（擦掉方块）并停手
 *   - layer 0 完全不碰——保持 SB 主屏内容可见，便于对照
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <pthread.h>
#include <unistd.h>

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

static FILE *g_log;
static void plog(const char *m) {
    if (!g_log) g_log = fopen("/var/mobile/.pocket-layer.log", "a");
    if (g_log) { fprintf(g_log, "%s\n", m); fflush(g_log); }
}

#define MAXL 8
static IOMFB g_disp;
static IOSurfaceRef g_surf[MAXL];
static unsigned char *g_base[MAXL];
static unsigned long g_w[MAXL], g_h[MAXL], g_bpr[MAXL];

static void px(unsigned char *base, unsigned long bpr, long x, long y,
               unsigned char r, unsigned char g, unsigned char b) {
    unsigned char *p = base + y * bpr + x * 4;
    p[0] = b; p[1] = g; p[2] = r; p[3] = 255;
}

/* 层 n 画：左缘竖条 0..159 全高；with_block 时中央横带 y∈[h/2-64,h/2+64) 画方块 */
static void paint_layer(int n, int with_block, long bx) {
    if (!g_base[n]) return;
    unsigned long w = g_w[n], h = g_h[n], bpr = g_bpr[n];
    unsigned char r = (unsigned char)(40 * n), g = (unsigned char)(255 - 30 * n), b = (unsigned char)(60 + 30 * n);
    IOSurfaceLock(g_surf[n], 1, NULL);
    for (unsigned long y = 0; y < h; y++)
        for (unsigned long x = 0; x < 160 && x < w; x++)
            px(g_base[n], bpr, x, y, r, g, b);
    if (with_block) {
        unsigned long y0 = h / 2 - 64, y1 = h / 2 + 64;
        for (unsigned long y = y0; y < y1 && y < h; y++)
            for (unsigned long x = bx; x < bx + 128 && x < w; x++)
                px(g_base[n], bpr, x, y, 255, 255, 255);
    }
    IOSurfaceUnlock(g_surf[n], 1, NULL);
}

static void *probe_thread(void *arg) {
    (void)arg;
    /* 找出可用非 0 层 */
    int avail[MAXL] = {0}, navail = 0, first = -1;
    for (int n = 1; n < MAXL; n++)
        if (g_base[n]) { avail[n] = 1; navail++; if (first < 0) first = n; }
    char b[128];
    snprintf(b, sizeof b, "[layer] non-zero avail: %d (first=L%d)", navail, first);
    plog(b);
    if (!navail) { plog("[layer] no non-zero layer available, probe done"); return 0; }

    for (int t = 0; t < 30; t++) {                 /* 6s 动画 */
        long bx = (long)((t * 64) % 1800) + 200;
        for (int n = 1; n < MAXL; n++) if (avail[n]) paint_layer(n, 1, bx);
        usleep(200000);
    }
    for (int n = 1; n < MAXL; n++) if (avail[n]) paint_layer(n, 0, 0);
    plog("[layer] animation done, bands remain (watch if SB erases them)");
    return 0;
}

__attribute__((constructor))
static void init(void) {
    plog("[probelayer] loaded in backboardd");
    if (IOMobileFramebufferGetMainDisplay(&g_disp) != 0 || !g_disp) {
        plog("[probelayer] GetMainDisplay FAIL");
        return;
    }
    for (int n = 0; n < MAXL; n++) {
        IOSurfaceRef s = NULL;
        int rc = IOMobileFramebufferGetLayerDefaultSurface(g_disp, n, &s);
        char b[192];
        if (rc == 0 && s) {
            g_w[n] = IOSurfaceGetWidth(s);
            g_h[n] = IOSurfaceGetHeight(s);
            g_bpr[n] = IOSurfaceGetBytesPerRow(s);
            g_base[n] = IOSurfaceGetBaseAddress(s);
            snprintf(b, sizeof b, "[layer] L%d: rc=0 %lux%lu bpr=%lu base=%p",
                     n, g_w[n], g_h[n], g_bpr[n], g_base[n]);
            g_surf[n] = s;
        } else {
            snprintf(b, sizeof b, "[layer] L%d: rc=0x%x (fail)", n, rc);
        }
        plog(b);
    }
    void *t = 0;
    pthread_create(&t, 0, probe_thread, 0);
}
