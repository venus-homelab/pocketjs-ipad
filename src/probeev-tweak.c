/* probeev-tweak.c — Phase④ 探针④：BKSHIDEventRouter ObjC 方法面内省（零 hook，纯只读）
 *
 * 目标：枚举 BKSHIDEventRouter / BKSHIDEventRouterManager / ManagerBase 的
 *   实例方法与类方法（名字 + 类型编码），找"事件投递给进程"的方法，
 *   为 MSHookMessageEx 吞投递（捕获期 SB 全盲）选点。
 * 日志：/var/mobile/.pocket-ev.log
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <pthread.h>
#include <unistd.h>
#include <objc/runtime.h>
#include <objc/message.h>

static FILE *g_log;
static void plog(const char *m) {
    if (!g_log) g_log = fopen("/var/mobile/.pocket-ev.log", "a");
    if (g_log) { fprintf(g_log, "%s\n", m); fflush(g_log); }
}

static void dump_methods(const char *clsname, Class cls, int isMeta) {
    if (!cls) { char b[128]; snprintf(b, sizeof b, "[cls] %s: NOT FOUND", clsname); plog(b); return; }
    unsigned int count = 0;
    Method *list = class_copyMethodList(cls, &count);
    char b[128];
    snprintf(b, sizeof b, "[cls] %s (%s): %u methods", clsname, isMeta ? "meta" : "inst", count);
    plog(b);
    for (unsigned int i = 0; i < count; i++) {
        SEL sel = method_getName(list[i]);
        const char *types = method_getTypeEncoding(list[i]);
        char line[512];
        snprintf(line, sizeof line, "  %s | %s", sel_getName(sel), types ? types : "?");
        plog(line);
    }
    free(list);
}

static void *probe_thread(void *arg) {
    (void)arg;
    sleep(2);   /* 等 ObjC 类都注册好 */
    const char *names[] = {
        "BKSHIDEventRouter", "BKSHIDEventRouterManager", "BKSHIDEventRouterManagerBase",
        "BKSHIDEventDescriptor", NULL
    };
    for (int i = 0; names[i]; i++) {
        Class c = objc_getClass(names[i]);
        dump_methods(names[i], c, 0);
        dump_methods(names[i], c ? object_getClass((id)c) : NULL, 1);
    }
    plog("[probeev] introspection done");
    return 0;
}

__attribute__((constructor))
static void init(void) {
    plog("[probeev] loaded in backboardd");
    void *t = 0;
    pthread_create(&t, 0, probe_thread, 0);
}
