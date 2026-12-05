/* pocketapp-min.c — Phase⑤ 对照实验：无 GL 极简 UIKit app
 *
 * 判别实验：PocketGL（CAEAGLLayer 路径）在三件套 entitlements 下仍闪退于
 * "d8 run loop takeover" 后首个 frame tick——GL drawable 分配（AGX GPU 面）
 * 是头号嫌疑。本 app 用普通 UIView（CoreGraphics 合成，NewTerm 同款路径）：
 *   - 活   → GL 路径是凶手，我们切 CoreGraphics 渲染（本来就是目标架构）
 *   - 死   → 安装出身问题（转 deb/AppSync 流程）
 *
 * 关键差异（vs pocketgl.c）：无 EAGL/无 GL、delegate 正常 return YES
 * （标准 UIApplicationMain 循环，不走 CFRunLoop 接管）、0.5s 心跳日志。
 */
#include <stdio.h>
#include <string.h>

typedef void *id;
typedef void *SEL;
typedef void *Class;
typedef void *IMP;
typedef signed char BOOL;
#define nil ((id)0)
#define YES ((BOOL)1)
#define NO  ((BOOL)0)

typedef struct { float x, y; } CGPoint;
typedef struct { float w, h; } CGSize;
typedef struct { CGPoint o; CGSize s; } CGRect;

extern id   objc_getClass(const char *name);
extern SEL  sel_registerName(const char *name);
extern Class objc_allocateClassPair(Class superclass, const char *name, size_t extra);
extern void objc_registerClassPair(Class cls);
extern BOOL class_addMethod(Class cls, SEL sel, IMP imp, const char *types);
extern id   objc_msgSend(id self, SEL _cmd, ...);
extern long getpid(void);

extern int UIApplicationMain(int argc, char **argv, id principalClassName, id delegateClassName);
extern void (*signal(int sig, void (*handler)(int)))(int);
extern void _exit(int status) __attribute__((noreturn));

static FILE *g_log;
static long g_beats;

static void plog(const char *msg) {
    if (!g_log) g_log = fopen("/var/mobile/.pocketapp-min.log", "a");
    if (g_log) { fprintf(g_log, "[pid %ld] %s\n", (long)getpid(), msg); fflush(g_log); }
    fprintf(stderr, "[pid %ld] %s\n", (long)getpid(), msg);
    fflush(stderr);
}

static void hb_tick(id self, SEL _cmd, id timer) {
    (void)self; (void)_cmd; (void)timer;
    char b[64];
    snprintf(b, sizeof b, "[min] alive %ld", ++g_beats);
    if (g_beats % 4 == 1) plog(b);   /* 2s 一条防刷屏，但每 tick 计数 */
}

static id finishLaunching(id self, SEL _cmd, id app, id opts) {
    (void)self; (void)_cmd; (void)app; (void)opts;
    plog("[min] delegate entered");
    SEL alloc = sel_registerName("alloc");
    SEL initFrame = sel_registerName("initWithFrame:");
    SEL init = sel_registerName("init");
    SEL setRootVC = sel_registerName("setRootViewController:");
    SEL makeKey = sel_registerName("makeKeyAndVisible");
    SEL setView = sel_registerName("setView:");
    SEL setBg = sel_registerName("setBackgroundColor:");
    SEL redSel = sel_registerName("redColor");
    SEL sched = sel_registerName("scheduledTimerWithTimeInterval:target:selector:userInfo:repeats:");
    SEL hbSel = sel_registerName("hbTick:");

    /* 硬编码 iPad 竖屏点尺寸（pocketgl.c 实证 UIScreen stret 可读但取值存疑） */
    CGRect screen; screen.o.x = 0; screen.o.y = 0; screen.s.w = 768; screen.s.h = 1024;

    id win = objc_msgSend(objc_msgSend(objc_getClass("UIWindow"), alloc), initFrame, screen);
    id view = objc_msgSend(objc_msgSend(objc_getClass("UIView"), alloc), initFrame, screen);
    id red = objc_msgSend(objc_getClass("UIColor"), redSel);
    objc_msgSend(view, setBg, red);
    id vc = objc_msgSend(objc_msgSend(objc_getClass("UIViewController"), alloc), init);
    objc_msgSend(vc, setView, view);
    objc_msgSend(win, setRootVC, vc);
    objc_msgSend(win, makeKey);
    plog("[min] makeKeyAndVisible ok (plain UIView, red)");

    /* 心跳 */
    Class hbCls = objc_allocateClassPair(objc_getClass("NSObject"), "Heartbeat", 0);
    class_addMethod(hbCls, hbSel, (IMP)hb_tick, "v@:@");
    objc_registerClassPair(hbCls);
    id hb = objc_msgSend(objc_msgSend((id)hbCls, alloc), init);
    id (*mk)(id, SEL, double, id, SEL, id, BOOL) =
        (id (*)(id, SEL, double, id, SEL, id, BOOL))objc_msgSend;
    mk((id)objc_getClass("NSTimer"), sched, 0.5, hb, hbSel, nil, YES);
    plog("[min] heartbeat armed, returning YES (normal main loop)");
    return app;
}

static void fatal_signal_handler(int sig) {
    char b[64];
    snprintf(b, sizeof b, "[dying] signal=%d", sig);
    plog(b);
    _exit(sig);
}

int main(int argc, char **argv) {
    int sigs[] = {15, 3, 6, 10, 11, 12};
    for (int i = 0; i < 6; i++) signal(sigs[i], fatal_signal_handler);
    Class dc = objc_allocateClassPair(objc_getClass("NSObject"), "AppDelegate", 0);
    SEL dl = sel_registerName("application:didFinishLaunchingWithOptions:");
    class_addMethod(dc, dl, (IMP)finishLaunching, "@@:@@");
    objc_registerClassPair(dc);
    id delegateName = objc_msgSend(objc_getClass("NSString"),
                                   sel_registerName("stringWithUTF8String:"), "AppDelegate");
    setvbuf(stderr, NULL, _IONBF, 0);
    plog("[min] boot: UIApplicationMain(delegate=AppDelegate)");
    return UIApplicationMain(argc, argv, nil, delegateName);
}
