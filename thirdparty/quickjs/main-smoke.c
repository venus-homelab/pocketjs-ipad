/* main.c — QuickJS armv7 iOS 冒烟探针
 * 三个 eval: 1+1 / function add + 调用 / JSON.parse
 */
#include <stdio.h>
#include <string.h>
#include "quickjs.h"

static int32_t eval_i32(JSContext *ctx, const char *code)
{
    JSValue v = JS_Eval(ctx, code, strlen(code), "<smoke>", JS_EVAL_TYPE_GLOBAL);
    int32_t r = -12345;
    if (JS_IsException(v)) {
        JSValue exc = JS_GetException(ctx);
        const char *s = JS_ToCString(ctx, exc);
        printf("EXCEPTION: %s\n", s ? s : "(?)");
        if (s) JS_FreeCString(ctx, s);
        JS_FreeValue(ctx, exc);
    } else {
        JS_ToInt32(ctx, &r, v);
    }
    JS_FreeValue(ctx, v);
    return r;
}

int main(void)
{
    JSRuntime *rt = JS_NewRuntime();
    if (!rt) { printf("FAIL: JS_NewRuntime\n"); return 1; }
    JSContext *ctx = JS_NewContext(rt);
    if (!ctx) { printf("FAIL: JS_NewContext\n"); return 1; }

    int32_t a = eval_i32(ctx, "1+1");
    printf("eval=%d\n", a);

    int32_t b = eval_i32(ctx, "function add(a,b){return a+b}; add(20,22)");
    printf("func=%d\n", b);

    int32_t c = eval_i32(ctx, "JSON.parse('{\"a\":2}').a*10");
    printf("json=%d\n", c);

    JS_FreeContext(ctx);
    JS_FreeRuntime(rt);
    printf("done\n");
    return 0;
}
