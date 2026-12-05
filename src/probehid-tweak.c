/* probekid-tweak.c — Phase③ 探针④：触摸流坐标实证
 *
 * 已证（探针①-③）：
 *   - IOHIDEventSystemClientCreate(NULL) 在 backboardd 内一次成功，无需 hook/偏移
 *   - 回调四参 (target, refcon, sysClient, event)，r3 为真实事件对象
 *   - 触摸 = type 11（非文献的 digitizer=6！必须实测），连续流，ch=1 带 t11 child
 *   - GetDoubleValue(ev, (type<<16)|k, 0) 对 field 有响应；X/Y 候选 = field 0/1
 *     （首样本 38025/55549；整数读数 = 同值 <<32，double 通道干净）
 * 本版策略（修 v3 失误：v3 只改了 dump_full，g_type_seen 每类型一次的门槛没动，
 *   导致拖动只留 1 个坐标点）：
 *   - t12 周期事件：每 500 条记 1 条 type-only
 *   - 其余事件每条记：own double 0..15 + dig 0x6xxxx double 0..7
 *     + children（≤3 个，各扫 double 0..15）
 *   - 总 3000 条后每 50 条记 1 条
 * 目标：用户拖一圈 + 点四角 → max/min 反解 X/Y 到屏幕像素的映射。
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <pthread.h>
#include <unistd.h>
#include <CoreFoundation/CoreFoundation.h>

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

static FILE *g_log;
static void plog(const char *m) {
    if (!g_log) g_log = fopen("/var/mobile/.pocket-hid.log", "a");
    if (g_log) { fprintf(g_log, "%s\n", m); fflush(g_log); }
}

static int g_evcount;
static int g_logged;
static unsigned char g_t12seen;

#define FLD(type, k) (((type) << 16) | (k))

static void dump_doubles(char *line, size_t cap, int *off, IOHIDEventRef ev, uint32_t type, int nf) {
    for (int k = 0; k < nf; k++) {
        double d = IOHIDEventGetDoubleValue(ev, FLD(type, (uint32_t)k), 0);
        if (d != 0.0) *off += snprintf(line + *off, cap - *off, " %x=%.2f", FLD(type, (uint32_t)k), d);
    }
}

static void ev_cb(void *target, void *refcon, void *sysClient, IOHIDEventRef event) {
    (void)target; (void)refcon; (void)sysClient;
    if (!event) return;
    int n = g_evcount++;
    uint32_t type = IOHIDEventGetType(event);

    if (type == 12) {                    /* 周期 idle 事件 */
        if (!g_t12seen) { g_t12seen = 1; plog("[ev#0] t12 idle event seen"); }
        else if (n % 500) return;
        char b[64]; snprintf(b, sizeof b, "[ev#%d] t12 (idle, throttled)", n); plog(b);
        return;
    }
    if (g_logged > 3000 && n % 50) return;

    char line[2000];
    int off = snprintf(line, sizeof line, "[ev#%d] t%u", n, type);
    dump_doubles(line, sizeof line, &off, event, type, 16);
    for (uint32_t i = 0; i < 8; i++) {
        double d = IOHIDEventGetDoubleValue(event, 0x60000u | i, 0);
        if (d != 0.0) off += snprintf(line + off, sizeof(line) - (size_t)off,
                                       " 6%x=%.2f", i, d);
    }
    CFArrayRef ch = IOHIDEventGetChildren(event);
    long cn = ch ? (long)CFArrayGetCount(ch) : 0;
    off += snprintf(line + off, sizeof(line) - (size_t)off, " ch=%ld", cn);
    for (long i = 0; i < cn && i < 3; i++) {
        IOHIDEventRef c = (IOHIDEventRef)CFArrayGetValueAtIndex(ch, i);
        if (!c) continue;
        uint32_t ct = IOHIDEventGetType(c);
        off += snprintf(line + off, sizeof(line) - (size_t)off, " [c%ld t%u", i, ct);
        dump_doubles(line, sizeof line, &off, c, ct, 16);
        off += snprintf(line + off, sizeof(line) - (size_t)off, "]");
    }
    if (off > 0 && (size_t)off < sizeof line) { plog(line); g_logged++; }
}

static void *probe_thread(void *arg) {
    (void)arg;
    plog("[probe4] thread start");
    IOHIDEventSystemClientRef client = IOHIDEventSystemClientCreate(NULL);
    if (!client) { plog("[probe4] Create FAILED"); return 0; }
    plog("[probe4] Create OK");
    IOHIDEventSystemClientRegisterEventCallback(client, ev_cb, NULL, NULL);
    CFStringRef mode = CFStringCreateWithCString(NULL, "kCFRunLoopDefaultMode", kCFStringEncodingUTF8);
    IOHIDEventSystemClientScheduleWithRunLoop(client, CFRunLoopGetCurrent(), mode);
    plog("[probe4] registered + scheduled, waiting for touch");
    CFRunLoopRun();
    plog("[probe4] runloop exited (unexpected)");
    return 0;
}

__attribute__((constructor))
static void init(void) {
    plog("[probehid] v4 loaded in backboardd");
    void *t = 0;
    pthread_create(&t, 0, probe_thread, 0);
}
