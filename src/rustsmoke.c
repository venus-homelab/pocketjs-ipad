/* rustsmoke.c — C 调 Rust staticlib 冒烟（Phase②a 验收）
 * 验证：①pocket_add 整数调用 ②pocket_version 静态字符串 ③pocket_gradient
 * 纯 Rust 算法 codegen。
 */
#include <stdio.h>
#include <string.h>

extern int pocket_add(int a, int b);
extern const char *pocket_version(void);
extern void pocket_gradient(int n, unsigned char *out);

int main(void) {
    setvbuf(stdout, NULL, _IONBF, 0);
    printf("[rustsmoke] add(20,22)=%d (expect 42)\n", pocket_add(20, 22));
    printf("[rustsmoke] version=%s\n", pocket_version());

    unsigned char buf[8];
    memset(buf, 0, sizeof buf);
    pocket_gradient(8, buf);
    printf("[rustsmoke] gradient=");
    for (int i = 0; i < 8; i++) printf("%02x", buf[i]);
    printf("\n");

    /* 两轮调用结果一致性（LCG 确定性） */
    unsigned char buf2[8];
    pocket_gradient(8, buf2);
    printf("[rustsmoke] deterministic=%s\n", memcmp(buf, buf2, 8) == 0 ? "yes" : "NO");
    return 0;
}