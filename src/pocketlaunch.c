/* pocketlaunch.c — MobileSubstrate tweak：SpringBoard 装载时拉起 PocketGL
 *
 * 背景：iOS 10 上裸 exec / uiopen / bsexec / launchctl load 全被挡
 * （BBS 身份、LS 未注册、task_for_pid 0x5、GUI 域权限），但本设备有
 * MobileSubstrate。tweak 注入 SpringBoard 后以 SpringBoard 身份调用私有
 * API openApplicationWithBundleID: → 走正规 LS/backboard 启动路径。
 * （sbalert 项目同款手法：dylib 跑在 SpringBoard 里。）
 *
 * 构建：scripts/build-launch.sh（-dylib + dynamic_lookup，sbalert 配方）
 */
#include <stdio.h>
#include <string.h>

typedef void *id;
typedef void *SEL;
typedef signed char BOOL;
#define nil ((id)0)

extern id  objc_getClass(const char *name);
extern SEL sel_registerName(const char *name);
extern id  objc_msgSend(id self, SEL _cmd, ...);
extern int posix_spawn(int *pid, const char *path, const void *fa, const void *attrp,
                       char *const argv[], char *const envp[]);
extern char *strerror(int errnum);
extern int system(const char *cmd);

static void plog_file(const char *msg) {
    FILE *f = fopen("/var/mobile/.pocketlaunch.log", "a");
    if (f) { fprintf(f, "%s\n", msg); fflush(f); fclose(f); }
}

static void launch_pocketgl(void) {
    id ws = objc_msgSend(objc_getClass("LSApplicationWorkspace"),
                         sel_registerName("defaultWorkspace"));
    id r = nil;
    if (ws) {
        id bundle = objc_msgSend(objc_getClass("NSString"),
                                 sel_registerName("stringWithUTF8String:"),
                                 "com.pocketjs.pocketgl");
        r = objc_msgSend(ws, sel_registerName("openApplicationWithBundleID:"), bundle);
    }
    plog_file(r ? "openApplicationWithBundleID: YES" : "openApplicationWithBundleID: nil → posix_spawn fallback");

    /* Fallback：在 SpringBoard 的 GUI bootstrap 上下文里直接 spawn，
     * 进程继承 UI 会话（bsexec/裸 exec 缺的就是这个）。 */
    int pid = 0;
    char *const argv[] = { (char *)"/Applications/PocketGL.app/PocketGL", NULL };
    int rc = posix_spawn(&pid, argv[0], NULL, NULL, argv, NULL);
    { char b[128]; snprintf(b, sizeof b, "posix_spawn rc=%d (%s) pid=%d", rc, strerror(rc), pid); plog_file(b); }

    /* 对照：system()（内部也是 spawn /bin/sh -c） */
    int src = system("/bin/echo SYSTEM-CONTROL-OK >> /var/mobile/.pocketlaunch.log 2>&1");
    { char b[96]; snprintf(b, sizeof b, "system rc=%d (%s)", src, strerror(src)); plog_file(b); }
}

__attribute__((constructor))
static void init(void) {
    plog_file("pocketlaunch tweak loaded in SpringBoard");
    launch_pocketgl();
}