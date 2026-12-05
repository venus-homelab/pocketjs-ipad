/* pocketfb.c — iPad4 IOMobileFramebuffer 直显探针（Plan B）
 *
 * 目标：绕开 UIKit/backboardd/scene 全套，直接向显示控制器的默认 layer
 * surface 写像素。root 跑 10 秒：屏幕应从当前内容变成蓝色渐变呼吸，
 * 退出后恢复。这是"不经过任何 UI 栈直接点亮 iPad4 屏幕"的物理验证。
 */
#include <stdio.h>
#include <string.h>

typedef void *IOMFB;
typedef void *IOSurfaceRef;

/* IOMobileFramebuffer.framework */
extern int IOMobileFramebufferGetMainDisplay(IOMFB *display);
extern int IOMobileFramebufferGetLayerDefaultSurface(IOMFB display, int layer, IOSurfaceRef *surface);

/* IOSurface.framework */
extern void  *IOSurfaceGetBaseAddress(IOSurfaceRef s);
extern unsigned long IOSurfaceGetWidth(IOSurfaceRef s);
extern unsigned long IOSurfaceGetHeight(IOSurfaceRef s);
extern unsigned long IOSurfaceGetBytesPerRow(IOSurfaceRef s);
extern void IOSurfaceLock(IOSurfaceRef s, unsigned opts, void *seed);
extern void IOSurfaceUnlock(IOSurfaceRef s, unsigned opts, void *seed);

static FILE *g_log;
static void plog(const char *m) {
    if (!g_log) g_log = fopen("/var/mobile/.pocketfb.log", "a");
    if (g_log) { fprintf(g_log, "%s\n", m); fflush(g_log); }
    fprintf(stderr, "%s\n", m); fflush(stderr);
}

extern void usleep(unsigned usec);
extern long getpid(void);

int main(int argc, char **argv) {
    (void)argc; (void)argv;
    setvbuf(stderr, NULL, _IONBF, 0);
    plog("[pocketfb] boot");

    IOMFB disp = 0;
    int rc = IOMobileFramebufferGetMainDisplay(&disp);
    {
        char b[96]; snprintf(b, sizeof b, "[pocketfb] GetMainDisplay rc=%d disp=%p", rc, disp); plog(b);
    }
    if (rc != 0 || !disp) return 1;

    IOSurfaceRef surf = 0;
    int layer;
    for (layer = 0; layer < 6; layer++) {
        rc = IOMobileFramebufferGetLayerDefaultSurface(disp, layer, &surf);
        {
            char b[96];
            snprintf(b, sizeof b, "[pocketfb] layer=%d rc=%08x surf=%p", layer, rc, surf);
            plog(b);
        }
        if (rc == 0 && surf) break;
    }
    if (rc != 0 || !surf) return 1;
    if (rc != 0 || !surf) return 1;

    unsigned long w = IOSurfaceGetWidth(surf);
    unsigned long h = IOSurfaceGetHeight(surf);
    unsigned long bpr = IOSurfaceGetBytesPerRow(surf);
    {
        char b[128];
        snprintf(b, sizeof b, "[pocketfb] surface %lux%lu bpr=%lu", w, h, bpr); plog(b);
    }

    unsigned char *base = IOSurfaceGetBaseAddress(surf);
    if (!base) { plog("[pocketfb] base NULL"); return 1; }
    {
        char b[96]; snprintf(b, sizeof b, "[pocketfb] base=%p", base); plog(b);
    }

    /* BGRA 假定：整屏蓝色呼吸 10 秒 */
    IOSurfaceLock(surf, 1, NULL);
    for (int frame = 0; frame < 300; frame++) {
        unsigned char blue = (unsigned char)(60 + 40 * (frame % 60 < 30 ? frame % 60 : 60 - frame % 60) * 2 / 1);
        if (blue > 200) blue = 200;
        for (unsigned long y = 0; y < h; y += 2) {           /* 隔行写减负 */
            unsigned char *row = base + y * bpr;
            for (unsigned long x = 0; x < w; x++) {
                row[x * 4 + 0] = blue;          /* B */
                row[x * 4 + 1] = 20;            /* G */
                row[x * 4 + 2] = 20;            /* R */
                row[x * 4 + 3] = 255;           /* A */
            }
        }
        if (frame % 60 == 0) plog("[pocketfb] painting");
        usleep(33333);
    }
    IOSurfaceUnlock(surf, 1, NULL);
    plog("[pocketfb] done, exiting");
    return 0;
}