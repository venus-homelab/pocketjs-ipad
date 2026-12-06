/* host-proof/main.c — host-side "first pixel" proof for the minimal guest JS.
 *
 * Mirrors programs/ipodtouch4/host.c boot_embedded_runtime() (lines 970-1050)
 * exactly, with the raw JS + pak pair the embedded path carries:
 *   getsectdata(__DATA,__pocket_js)  -> app.js (NUL-terminated)
 *   getsectdata(__DATA,__pocket_pak) -> app.pak (header-only PAK)
 *   pocket_qjs_program_create / _boot(1024x768 @ density 2)
 *   pocket_qjs_program_advance(input, 1)
 *   pocket_qjs_program_render() -> ARGB surface; assert the red rect pixels.
 *
 * Build (std feature = CPU display+renderer; the device build swaps the
 * backend for GLES1 and keeps this identical program/JS layer):
 *   see build.sh in this directory.
 */
#include "pocket_qjs_program.h"
#include <assert.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static uint8_t *slurp(const char *path, size_t *length) {
  FILE *file = fopen(path, "rb");
  assert(file);
  fseek(file, 0, SEEK_END);
  long size = ftell(file);
  assert(size > 0);
  fseek(file, 0, SEEK_SET);
  uint8_t *bytes = malloc((size_t)size);
  assert(fread(bytes, 1, (size_t)size, file) == (size_t)size);
  fclose(file);
  *length = (size_t)size;
  return bytes;
}

int main(int argc, char **argv) {
  const char *js_path = argc > 1 ? argv[1] : "app.js";
  const char *pak_path = argc > 2 ? argv[2] : "app.pak";
  size_t js_length = 0, pak_length = 0;
  uint8_t *js = slurp(js_path, &js_length);
  uint8_t *pak = slurp(pak_path, &pak_length);
  /* host.c strips the packager's trailing NUL before JS_Eval wants lengths. */
  if (js[js_length - 1] == 0) js_length -= 1;

  PocketQjsProgram *program = pocket_qjs_program_create();
  assert(program);
  /* app.js must install globalThis.frame or guest_evaluate fails the boot. */
  if (!pocket_qjs_program_boot(program, (const char *)js, js_length, pak, pak_length,
                               1024, 768, 2)) {
    fprintf(stderr, "boot failed: %s\n", pocket_qjs_program_error(program));
    return 1;
  }
  printf("boot ok: %ux%u density 2 stride %u\n", pocket_qjs_program_width(program),
         pocket_qjs_program_height(program), pocket_qjs_program_stride(program));

  pocket_input_frame input;
  memset(&input, 0, sizeof input);
  input.struct_size = sizeof input;
  assert(pocket_qjs_program_advance(program, &input, 1));
  const uint8_t *pixels = pocket_qjs_program_render(program);
  assert(pixels);
  size_t length = pocket_qjs_program_length(program);
  printf("surface: %zu bytes (%ux%u)\n", length, pocket_qjs_program_width(program),
         pocket_qjs_program_height(program));
  /* Scan for any non-black pixel anywhere on the surface. */
  size_t colored = 0;
  size_t first = (size_t)-1;
  for (size_t i = 0; i + 3 < length; i += 4) {
    if (pixels[i] || pixels[i + 1] || pixels[i + 2]) {
      if (first == (size_t)-1) first = i;
      colored++;
    }
  }
  printf("non-black pixels: %zu (first at byte %zu = x%zu y%zu)\n", colored, first,
         first == (size_t)-1 ? 0 : (first / 4) % 768, first == (size_t)-1 ? 0 : (first / 4) / 768);
  printf("first 16 bytes: ");
  for (int i = 0; i < 16; i++) printf("%02x ", pixels[i]);
  printf("\nrow 0 samples x=0,10,100,199,200: ");
  for (int x = 0; x <= 200; x = x == 0 ? 10 : x == 10 ? 100 : x == 100 ? 199 : 201)
    printf("[%d]=%02x%02x%02x%02x ", x, pixels[x*4], pixels[x*4+1], pixels[x*4+2], pixels[x*4+3]);
  printf("\nrow 130 samples x=10: %02x%02x%02x%02x\n",
         pixels[(130u*768u+10u)*4u], pixels[(130u*768u+10u)*4u+1],
         pixels[(130u*768u+10u)*4u+2], pixels[(130u*768u+10u)*4u+3]);

  /* BGRA byte order (pocket_qjs_program.h: "Opaque top-left BGRA bytes").
   * Surface stride is width*4 = 4096 bytes (1024 px per row).
   * The rect: 200x120 logical at the root's top-left, ABGR 0xff0000ff red. */
  const uint8_t *inside = pixels + 10u * 4096u + 10u * 4u; /* y=10,x=10 */
  const uint8_t *outside = pixels + 700u * 4096u + 1000u * 4u; /* y=700,x=1000 */
  printf("inside(10,10): %02x %02x %02x %02x\n", inside[0], inside[1], inside[2], inside[3]);
  printf("outside(1000,700): %02x %02x %02x %02x\n", outside[0], outside[1], outside[2], outside[3]);
  int red = inside[0] == 0x00 && inside[1] == 0x00 && inside[2] == 0xff && inside[3] == 0xff;
  int clear = outside[0] == 0x00 && outside[1] == 0x00 && outside[2] == 0x00 &&
              outside[3] != 0x00;
  printf("red rect drawn: %s; background cleared: %s\n", red ? "YES" : "NO",
         clear ? "YES" : "NO");
  pocket_qjs_program_shutdown(program);
  pocket_qjs_program_destroy(program);
  free(js);
  free(pak);
  if (!red) return 2;
  puts("first pixel on the host CPU renderer: OK");
  return 0;
}