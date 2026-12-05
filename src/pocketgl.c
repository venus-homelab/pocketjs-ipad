/* pocketgl.c — iPad4(armv7s / iOS 10.3.3) 最小 UIKit + OpenGL ES 1.1 全屏窗口
 *
 * 目的（Phase①可行性验证）：证明"纯 Linux 工具链 → 设备 60fps GL 窗口"链路成立，
 * 即 PocketJS 式 C host（programs/ipodtouch4/host.c 同款手法）可在 iPad4 复刻。
 *
 * 技术要点：
 *  - 无 SDK 头：纯 extern + ObjC 运行时字符串取类（objc_getClass/sel_registerName）
 *  - armv7 ABI 坑全规避：struct 返回走 objc_msgSend_stret；CGRect 入参走具型
 *    函数指针（HFA 寄存器传参，绝不走变参 objc_msgSend）
 *  - CAEAGLLayer 经 +[GLView layerClass] 返回；CADisplayLink 60Hz 驱动
 *  - GLES1 renderbuffer/framebuffer 手工绑定，每 60 帧向 stderr 报计数
 *
 * 构建：scripts/build-pgl.sh（clang 21 + iPhoneOS10.3.sdk + cctools-port ld64）
 */
#include <stdio.h>
#include <string.h>
#include <stdarg.h>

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

/* ---- ObjC runtime（libobjc，经 SDK 框架链接解析） ---- */
extern id   objc_getClass(const char *name);
extern SEL  sel_registerName(const char *name);
extern Class objc_allocateClassPair(Class superclass, const char *name, size_t extra);
extern void objc_registerClassPair(Class cls);
extern BOOL class_addMethod(Class cls, SEL sel, IMP imp, const char *types);
extern id   objc_msgSend(id self, SEL _cmd, ...);
extern CGRect objc_msgSend_stret(id self, SEL _cmd, ...);
extern long getpid(void);
extern void CFRunLoopRun(void);
extern void *signal(int sig, void (*handler)(int));

/* ---- 框架入口 ---- */
extern int UIApplicationMain(int argc, char **argv, id principalClassName, id delegateClassName);

/* ---- CoreFoundation 全局 ---- */
extern id kCFRunLoopDefaultMode;
extern id kCFBooleanTrue;
extern id kCFBooleanFalse;

/* ---- OpenGL ES 1.1（framework 直链） ---- */
extern void glClearColor(float r, float g, float b, float a);
extern void glClear(unsigned mask);
extern void glViewport(int x, int y, int w, int h);
extern void glGenRenderbuffers(int n, unsigned *bufs);
extern void glBindRenderbuffer(unsigned target, unsigned rb);
extern void glGenFramebuffers(int n, unsigned *bufs);
extern void glBindFramebuffer(unsigned target, unsigned fb);
extern void glFramebufferRenderbuffer(unsigned target, unsigned attach, unsigned rbtarget, unsigned rb);
extern void glGetRenderbufferParameteriv(unsigned target, unsigned pname, int *params);
extern unsigned glCheckFramebufferStatus(unsigned target);
#define GL_RENDERBUFFER        0x8D41
#define GL_FRAMEBUFFER         0x8D40
#define GL_COLOR_ATTACHMENT0   0x8CE0
#define GL_COLOR_BUFFER_BIT    0x4000
#define GL_RENDERBUFFER_WIDTH  0x8D42
#define GL_RENDERBUFFER_HEIGHT 0x8D43

/* ---- EAGL drawable property keys（QuartzCore 导出的 NSString 常量） ---- */
extern id kEAGLDrawablePropertyColorFormat;
extern id kEAGLDrawablePropertyRetainedBacking;
extern id kEAGLColorFormatRGBA8;

/* ---- 全局状态 ---- */
static id g_window, g_context, g_glview, g_link, g_ticker;
static unsigned g_rb, g_fb;
static long g_frames;
static FILE *g_log;

/* 日志双写：stderr + /var/mobile/.pocketgl.log（SpringBoard 拉起时 stderr 不可见） */
static void plog(const char *msg) {
    if (!g_log) g_log = fopen("/var/mobile/.pocketgl.log", "a");
    if (g_log) { fprintf(g_log, "[pid %ld] %s\n", (long)getpid(), msg); fflush(g_log); }
    fprintf(stderr, "[pid %ld] %s\n", (long)getpid(), msg);
    fflush(stderr);
}

/* =============== 类方法实现 =============== */

static id gl_layerClass(id self, SEL _cmd) { return objc_getClass("CAEAGLLayer"); }

static void tick(id self, SEL _cmd, id link) {
    (void)self; (void)_cmd; (void)link;
    /* 首帧惰性绑 drawable（delegate 期 view 未上屏，layer 尺寸 0） */
    static int w = 0, h = 0;
    if (w == 0) {
        /* drawable 属性用 NSString 字面量（kEAGL* CF 常量在本工具链下绑定为 NULL；
         * 常量的值就是同名字符串）。CAEAGLLayer 不设属性则 renderbufferStorage
         * 静默 0x0（2026-12-05 实证）。 */
        SEL stringUTF8 = sel_registerName("stringWithUTF8String:");
        id dict = objc_msgSend(objc_msgSend(objc_getClass("NSMutableDictionary"), sel_registerName("alloc")),
                               sel_registerName("init"));
        id s1 = objc_msgSend(objc_getClass("NSString"), stringUTF8, "kEAGLDrawablePropertyColorFormat");
        id s2 = objc_msgSend(objc_getClass("NSString"), stringUTF8, "kEAGLColorFormatRGBA8");
        id s3 = objc_msgSend(objc_getClass("NSString"), stringUTF8, "kEAGLDrawablePropertyRetainedBacking");
        id no  = objc_msgSend(objc_getClass("NSNumber"), sel_registerName("numberWithBool:"), (BOOL)0);
        id r = objc_msgSend(dict, sel_registerName("setObject:forKey:"), s2, s1);
        objc_msgSend(dict, sel_registerName("setObject:forKey:"), no, s3);
        (void)r;
        objc_msgSend(objc_msgSend(g_glview, sel_registerName("layer")),
                    sel_registerName("setDrawableProperties:"), dict);
        {
            CGRect (*bf)(id, SEL) = (CGRect (*)(id, SEL))objc_msgSend_stret;
            CGRect vb = bf(g_glview, sel_registerName("bounds"));
            char b[160];
            snprintf(b, sizeof b, "[pocketgl] view bounds %.0fx%.0f @%.0f,%.0f", vb.s.w, vb.s.h, vb.o.x, vb.o.y);
            plog(b);
        }
        glGenRenderbuffers(1, &g_rb);
        glBindRenderbuffer(GL_RENDERBUFFER, g_rb);
        objc_msgSend(g_context, sel_registerName("renderbufferStorage:fromDrawable:"),
                     (unsigned)GL_RENDERBUFFER, objc_msgSend(g_glview, sel_registerName("layer")));
        glGetRenderbufferParameteriv(GL_RENDERBUFFER, GL_RENDERBUFFER_WIDTH, &w);
        glGetRenderbufferParameteriv(GL_RENDERBUFFER, GL_RENDERBUFFER_HEIGHT, &h);
        glGenFramebuffers(1, &g_fb);
        glBindFramebuffer(GL_FRAMEBUFFER, g_fb);
        glFramebufferRenderbuffer(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_RENDERBUFFER, g_rb);
        glViewport(0, 0, w, h);
        { char b[96]; snprintf(b, sizeof b, "[pocketgl] lazy drawable %dx%d", w, h); plog(b); }
    }
    g_frames++;
    glClearColor(0.12f, 0.18f, 0.24f, 1.0f);
    glClear(GL_COLOR_BUFFER_BIT);
    objc_msgSend(g_context, sel_registerName("presentRenderbuffer:"), GL_RENDERBUFFER);
    if ((g_frames % 60) == 0) {
        plog("[pocketgl] frame tick");
    }
}

static id finishLaunching(id self, SEL _cmd, id app, id opts) {
    (void)self; (void)_cmd; (void)app; (void)opts;
    plog("[probe] delegate entered");
    SEL alloc = sel_registerName("alloc");
    SEL initFrame = sel_registerName("initWithFrame:");
    SEL init = sel_registerName("init");
    SEL layer = sel_registerName("layer");
    SEL contentsScale = sel_registerName("setContentsScale:");
    SEL drawableProps = sel_registerName("setDrawableProperties:");
    SEL initWithAPI = sel_registerName("initWithAPI:");
    SEL setCurrent = sel_registerName("setCurrentContext:");
    SEL setRootVC = sel_registerName("setRootViewController:");
    SEL addSubview = sel_registerName("addSubview:");
    SEL makeKey = sel_registerName("makeKeyAndVisible");
    SEL setView = sel_registerName("setView:");
    SEL objForK = sel_registerName("dictionaryWithObjectsAndKeys:");
    SEL dispLink = sel_registerName("displayLinkWithTarget:selector:");
    SEL addToRun = sel_registerName("addToRunLoop:forRunMode:");
    SEL currentRun = sel_registerName("currentRunLoop");
    SEL mainScreen = sel_registerName("mainScreen");
    SEL bounds = sel_registerName("bounds");
    SEL tickSel = sel_registerName("tick:");
    SEL numBool = sel_registerName("numberWithBool:");
    SEL stringUTF8 = sel_registerName("stringWithUTF8String:");

    /* 屏幕尺寸：iPad4 = 768x1024 竖屏点（1x），窗口随后由系统处理旋转。
     * 不走 _stret（该路径取值可疑，2026-12-05 实证下游 GS 异常）。 */
    CGRect screen;
    {
        char b[96];
        screen.o.x = 0; screen.o.y = 0; screen.s.w = 768; screen.s.h = 1024;
        CGRect (*f)(id, SEL) = (CGRect (*)(id, SEL))objc_msgSend_stret;
        id main = objc_msgSend(objc_getClass("UIScreen"), mainScreen);
        CGRect got = f(main, bounds);
        snprintf(b, sizeof b, "[probe] stret-bounds %.0fx%.0f (using hardcoded 768x1024)", got.s.w, got.s.h);
        plog(b);
    }
    plog("[probe] screen bounds ok");

    /* 窗口 + GLView 子类（layerClass → CAEAGLLayer） */
    id winCls = objc_getClass("UIWindow");
    id (*initWin)(id, SEL, CGRect) = (id (*)(id, SEL, CGRect))objc_msgSend;
    g_window = initWin(objc_msgSend(winCls, alloc), initFrame, screen);

    id viewCls = objc_getClass("UIView");
    Class glc = objc_allocateClassPair((Class)viewCls, "GLView", 0);
    class_addMethod(glc, sel_registerName("layerClass"), (IMP)gl_layerClass, "@:");
    objc_registerClassPair(glc);
    g_glview = initWin(objc_msgSend((id)glc, alloc), initFrame, screen);
    plog("[probe] GLView alloc ok");

    /* drawable properties：跳过。CAEAGLLayer 默认即 RGBA8 + retained=NO，
     * 且 iOS 10 上 kEAGL* 全局常量经 cctools-port ld64 twolevel 绑定为
     * NULL（2026-12-05 实证：dictionaryWithObjectsAndKeys: nil key →
     * NSInvalidArgumentException 崩）。contentsScale 交给窗口默认（Retina 2x）。 */
    plog("[probe] drawable props skipped (defaults OK)");

    /* EAGLContext (OpenGLES1 = API 1) */
    g_context = objc_msgSend(objc_msgSend(objc_getClass("EAGLContext"), alloc),
                             initWithAPI, (long)1);
    if (!g_context) { plog("[pocketgl] FATAL: EAGLContext nil"); return nil; }
    /* setCurrentContext: 是类方法——发给 EAGLContext 类（实例发类方法 =
     * unrecognized selector，2026-12-05 实证崩） */
    objc_msgSend(objc_getClass("EAGLContext"), setCurrent, g_context);
    plog("[probe] EAGLContext ok");

    /* renderbuffer ← drawable */
    int w = 0, h = 0;
    glGenRenderbuffers(1, &g_rb);
    glBindRenderbuffer(GL_RENDERBUFFER, g_rb);
    objc_msgSend(g_context, sel_registerName("renderbufferStorage:fromDrawable:"),
                 (unsigned)GL_RENDERBUFFER, objc_msgSend(g_glview, layer));
    glGetRenderbufferParameteriv(GL_RENDERBUFFER, GL_RENDERBUFFER_WIDTH, &w);
    glGetRenderbufferParameteriv(GL_RENDERBUFFER, GL_RENDERBUFFER_HEIGHT, &h);

    /* framebuffer 绑定 renderbuffer */
    glGenFramebuffers(1, &g_fb);
    glBindFramebuffer(GL_FRAMEBUFFER, g_fb);
    glFramebufferRenderbuffer(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_RENDERBUFFER, g_rb);
    glViewport(0, 0, w, h);
    { char b[128]; snprintf(b, sizeof b, "[pocketgl] drawable %dx%d", w, h); plog(b); }

    /* rootViewController 托底（iOS10 旋转/尺寸必需），GLView 挂上去 */
    id vc = objc_msgSend(objc_msgSend(objc_getClass("UIViewController"), alloc), init);
    objc_msgSend(vc, setView, g_glview);
    objc_msgSend(g_window, setRootVC, vc);
    plog("[probe] rootVC set");
    objc_msgSend(g_window, makeKey);
    plog("[probe] makeKeyAndVisible ok");

    /* 60Hz 驱动 */
    plog("[probe] d1 ticker class");
    Class tickCls = objc_allocateClassPair(objc_getClass("NSObject"), "Ticker", 0);
    plog("[probe] d2 addMethod");
    BOOL added2 = class_addMethod(tickCls, tickSel, (IMP)tick, "v@:@");
    { char b[96]; snprintf(b, sizeof b, "[probe] d2b addMethod=%d", (int)added2); plog(b); }
    objc_registerClassPair(tickCls);
    plog("[probe] d3 ticker alloc");
    g_ticker = objc_msgSend(objc_msgSend((id)tickCls, alloc), init);
    plog("[probe] d4 modeStr");
    /* forMode 用 NSString 字面量而非 kCFRunLoopDefaultMode——该 CF 全局符号
     * 在本工具链下同样绑成 NULL（kEAGL* 同宗，2026-12-05 实证） */
    id modeStr = objc_msgSend(objc_getClass("NSString"), stringUTF8, "NSDefaultRunLoopMode");
    plog("[probe] d5 modeStr ok");
    g_link = objc_msgSend((id)objc_getClass("CADisplayLink"), dispLink, g_ticker, tickSel);
    plog("[probe] d6 displayLink ok");
    if (!g_link) { plog("[pocketgl] FATAL: CADisplayLink nil"); return nil; }
    {
        /* NSTimer 皮实路线（CADisplayLink addToRunLoop 在 armv7 legacy 上
         * 有未明异常，2026-12-05 实证） */
        SEL sched = sel_registerName("scheduledTimerWithTimeInterval:target:selector:userInfo:repeats:");
        id (*f)(id, SEL, double, id, SEL, id, BOOL) =
            (id (*)(id, SEL, double, id, SEL, id, BOOL))objc_msgSend;
        id timer = f((id)objc_getClass("NSTimer"), sched,
                     1.0 / 60.0, g_ticker, tickSel, nil, YES);
        { char b[96]; snprintf(b, sizeof b, "[pocketgl] NSTimer=%p", timer); plog(b); }
        (void)modeStr;
    }
    plog("[probe] d7 timer armed");
    plog("[pocketgl] window up, 60Hz link armed");
    /* 不 return：UIApplicationMain 在 delegate 返回后的续段会走 GS→CF 抛
     * 异常（2026-12-05 实证，与注册/签名无关——NewTerm 壳内同崩）。
     * 手动 run loop 循环：每 0.5s 打点 + 返回原因（诊断静默死亡）。
     * NSTimer 60Hz 在 default mode 持续驱动渲染。 */
    plog("[probe] d8 manual run loop takeover");
    {
        SEL stringUTF8 = sel_registerName("stringWithUTF8String:");
        id modeStr = objc_msgSend(objc_getClass("NSString"), stringUTF8, "NSDefaultRunLoopMode");
        /* CFRunLoopRunInMode(CFStringRef, seconds, returnAfterSourceHandled) */
        extern int CFRunLoopRunInMode(id, double, char);
        static const char *why[] = {"Finished", "Stopped", "TimedOut"};
        for (int i = 0; ; i++) {
            int r = CFRunLoopRunInMode(modeStr, 0.5, 0);
            if (i % 2 == 0) {
                char b[96];
                snprintf(b, sizeof b, "[rl] iter=%d %s", i, (r >= 1 && r <= 3) ? why[r-1] : "other");
                plog(b);
            }
        }
    }
    return app;   /* 不可达 */
}

/* 可捕获信号的遗言（SIGKILL 不可捕获——若日志戛然而止且无遗言即系统 SIGKILL） */
extern void _exit(int status) __attribute__((noreturn));
static void fatal_signal_handler(int sig) {
    char b[64];
    snprintf(b, sizeof b, "[dying] signal=%d", sig);
    plog(b);
    _exit(sig);
}
extern void (*_signal(int sig, void (*handler)(int)))(int);

int main(int argc, char **argv) {
    int sigs[] = {15, 3, 6, 10, 11, 12}; /* TERM QUIT ABRT BUS SEGV SYS */
    for (int i = 0; i < 6; i++) _signal(sigs[i], fatal_signal_handler);
    /* AppDelegate（NSObject 子类，一个 didFinishLaunchingWithOptions:） */
    Class dc = objc_allocateClassPair(objc_getClass("NSObject"), "AppDelegate", 0);
    SEL dl = sel_registerName("application:didFinishLaunchingWithOptions:");
    /* types: @@:@@ → (id self, SEL, id app, id opts) returns id */
    BOOL added = class_addMethod(dc, dl, (IMP)finishLaunching, "@@:@@");
    objc_registerClassPair(dc);
    {
        char b[128];
        snprintf(b, sizeof b, "[probe] class_addMethod=%d registered=%d lookup=%p",
                 (int)added, (int)(dc != NULL), objc_getClass("AppDelegate"));
        plog(b);
    }
    id delegateName = objc_msgSend(objc_getClass("NSString"),
                                   sel_registerName("stringWithUTF8String:"),
                                   "AppDelegate");
    setvbuf(stderr, NULL, _IONBF, 0);
    plog("[pocketgl] boot: UIApplicationMain(delegate=AppDelegate)");
    return UIApplicationMain(argc, argv, nil, delegateName);
}