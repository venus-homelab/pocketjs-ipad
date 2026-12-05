/* probesetlayer-tweak.c — Phase④ 探针③：SwapSetLayer 参数解码（透传+日志）
 *
 * 背景：layer≠0 NotPrivileged；吞 SwapEnd 两次冻死 present；present 独立线程不可见。
 * 目标：解码 IOMobileFramebufferSwapSetLayer 的真实签名——哪个参数是 IOSurfaceRef、
 *   哪个是 layer 号——为第二步"捕获期换面"（指针替换，主线程微秒级）铺路。
 *
 * 方法：六参通用签名 hook（armv7 r0-r5；真实参数更少则多读无害），
 *   透传调 orig；对每个非空指针候选试 IOSurfaceGetWidth/Height，
 *   尺寸合理(1..8192)即判定为 surface 并打印 w/h/bpr/base。
 * 日志：/var/mobile/.pocket-sl.log；前 40 条全记，之后每 200 条记 1 条。
 * 风险：若真实签名 >6 参，栈参垃圾 → 崩溃循环；部署脚本带自保护。
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <pthread.h>
#include <unistd.h>
#include <dlfcn.h>

typedef void *IOSurfaceRef;
extern int IOMobileFramebufferSwapSetLayer(void *self, void *a1, void *a2, void *a3, void *a4, void *a5);
extern unsigned long IOSurfaceGetWidth(IOSurfaceRef s);
extern unsigned long IOSurfaceGetHeight(IOSurfaceRef s);
extern unsigned long IOSurfaceGetBytesPerRow(IOSurfaceRef s);
extern void *IOSurfaceGetBaseAddress(IOSurfaceRef s);

static FILE *g_log;
static void plog(const char *m) {
    if (!g_log) g_log = fopen("/var/mobile/.pocket-sl.log", "a");
    if (g_log) { fprintf(g_log, "%s\n", m); fflush(g_log); }
}

static void (*g_mshook)(void *symbol, void *replace, void **result);
static int g_calln;

static int (*g_orig_SetLayer)(void *self, void *a1, void *a2, void *a3, void *a4, void *a5);

/* 指针候选判定：IOSurface 尺寸字段合理则视为 surface */
static void describe(char *line, size_t cap, int *off, void *p) {
    if (!p) return;
    unsigned long w = IOSurfaceGetWidth((IOSurfaceRef)p);
    unsigned long h = IOSurfaceGetHeight((IOSurfaceRef)p);
    if (w >= 1 && w <= 8192 && h >= 1 && h <= 8192) {
        unsigned long bpr = IOSurfaceGetBytesPerRow((IOSurfaceRef)p);
        void *base = IOSurfaceGetBaseAddress((IOSurfaceRef)p);
        *off += snprintf(line + *off, cap - *off, " [a?=%p SURF %lux%lu bpr=%lu base=%p]", p, w, h, bpr, base);
    }
}

static int my_SetLayer(void *self, void *a1, void *a2, void *a3, void *a4, void *a5) {
    int n = g_calln++;
    if (n < 40 || n % 200 == 0) {
        char line[768];
        int off = snprintf(line, sizeof line, "[sl#%d] a0=%p a1=%p a2=%p a3=%p a4=%p a5=%p", n, self, a1, a2, a3, a4, a5);
        describe(line, sizeof line, &off, a1);
        describe(line, sizeof line, &off, a2);
        describe(line, sizeof line, &off, a3);
        describe(line, sizeof line, &off, a4);
        describe(line, sizeof line, &off, a5);
        plog(line);
    }
    return g_orig_SetLayer(self, a1, a2, a3, a4, a5);
}

__attribute__((constructor))
static void init(void) {
    plog("[probesl] loaded in backboardd");
    void *h = dlopen("/Library/Frameworks/CydiaSubstrate.framework/CydiaSubstrate", RTLD_NOW);
    if (!h) { plog("[probesl] dlopen FAIL"); return; }
    g_mshook = (void (*)(void *, void *, void **))dlsym(h, "MSHookFunction");
    if (!g_mshook) { plog("[probesl] dlsym FAIL"); return; }
    g_mshook((void *)&IOMobileFramebufferSwapSetLayer, (void *)my_SetLayer, (void **)&g_orig_SetLayer);
    plog("[probesl] SwapSetLayer hooked, logging");
}
