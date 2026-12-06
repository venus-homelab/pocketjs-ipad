#include "pocket_qjs_program.h"
#include "contact_latch.h"
static PocketQjsProgram *g_program;
/* The svc transport's state, for the acceptance record: "absent" on builds
 * without the network channel, else discover / connecting / hello / up /
 * up-usb / backoff (svcwire.c). */
#ifdef POCKET_SVC_WIRE
#include "svcwire.h"
#define POCKET_SVC_STATE_NAME() svcwire_state_name()
#else
#define POCKET_SVC_STATE_NAME() "absent"
#endif

#include <fcntl.h>
#include <sys/stat.h>
#include <stdlib.h>
#include <stddef.h>
#include <stdint.h>
#include <stdio.h>
#include <sys/time.h>
#include <time.h>
#include <unistd.h>

/*
 * UIKit host for PocketJS on iPod touch 4, iOS 6.
 *
 * This translation unit intentionally contains no Objective-C metadata.  The
 * delegate and view classes are registered at runtime so ld-classic never has
 * to parse modern Objective-C sections produced by the current Clang.
 */

typedef void *id;
typedef void *Class;
typedef void *SEL;
typedef signed char BOOL;
typedef void *CGContextRef;

typedef struct {
  float x;
  float y;
} CGPoint;

typedef struct {
  float width;
  float height;
} CGSize;

typedef struct {
  CGPoint origin;
  CGSize size;
} CGRect;

typedef struct {
  float a;
  float b;
  float c;
  float d;
  float tx;
  float ty;
} CGAffineTransform;

/* CATransform3D(4x4,仅用于给 cg_view 的层挂纵向镜像,省每帧 CPU 翻行) */
typedef struct {
  float m11, m12, m13, m14;
  float m21, m22, m23, m24;
  float m31, m32, m33, m34;
  float m41, m42, m43, m44;
} CATransform3D;

typedef enum {
  POCKET_STATE_STARTING = 0,
  POCKET_STATE_RUNNING = 1,
  POCKET_STATE_FAILED = 2,
  POCKET_STATE_TERMINATED = 3
} PocketState;

#define YES ((BOOL)1)
#define NO ((BOOL)0)
#ifdef POCKET_PACKAGE_RUNTIME
/*
 * One executable for every game. The executable has no __pocket_js or
 * __pocket_pak section; the app bundle carries the game as app.pkb, and
 * load_bundle_package (main, before UIApplicationMain) takes the surface from
 * the plan inside it. Until then the window is the panel's portrait 320x480 at
 * density 2, so a bundle that cannot be read still gets its message drawn.
 */
#include <stdlib.h>
#include <string.h>
#include "pocket_native_program.h"
#include "pocket_spec.h"
#ifndef POCKETJS_TARGET_ID
#error "POCKETJS_TARGET_ID names the host contract this runtime admits bundles against"
#endif
#ifndef POCKETJS_HOST_ABI
#error "POCKETJS_HOST_ABI names the binding generation this runtime admits"
#elif POCKETJS_HOST_ABI != POCKET_BINDING_GENERATION
#error "POCKETJS_HOST_ABI must match POCKET_BINDING_GENERATION"
#endif
static int g_package_width = 320;
static int g_package_height = 480;
static int g_package_density = 2;
#define POCKET_LOGICAL_WIDTH g_package_width
#define POCKET_LOGICAL_HEIGHT g_package_height
#define POCKET_RASTER_DENSITY g_package_density
#endif
#ifndef POCKET_LOGICAL_WIDTH
#error "POCKET_LOGICAL_WIDTH must come from the verified ResolvedBuildPlan"
#endif
#ifndef POCKET_LOGICAL_HEIGHT
#error "POCKET_LOGICAL_HEIGHT must come from the verified ResolvedBuildPlan"
#endif
#ifndef POCKET_RASTER_DENSITY
#define POCKET_RASTER_DENSITY 1
#endif
#define POCKET_STATUS_CAPACITY 256
#define POCKET_STATUS_COLUMNS 42
#define POCKET_STATUS_LINES 5
#define POCKET_STATUS_HEARTBEAT_FRAMES 60UL
/*
 * Touch this file and the next GL frame is read back with glReadPixels and
 * written next to it, then the request is cleared. It exists so device output
 * can be compared against the reference core's render pixel by pixel, instead
 * of against somebody's description of what the screen looked like.
 */
#ifndef POCKET_BUILD_ID
#define POCKET_BUILD_ID "unknown"
#endif

#define POCKET_CG_TEXT_ENCODING_MAC_ROMAN 1

extern Class objc_getClass(const char *name);
extern Class objc_allocateClassPair(Class superclass, const char *name, size_t extra_bytes);
extern void objc_registerClassPair(Class cls);
/* For a class pair this returns the metaclass, where class methods live. */
extern Class object_getClass(id object);
extern BOOL class_addMethod(Class cls, SEL name, void (*implementation)(void), const char *types);
extern SEL sel_registerName(const char *name);
extern void *objc_msgSend(void);
/* MRC 显式持有辅助(alloc/init 出的对象无人持有会被回收 —— 2026-12-06 踩过) */
extern id objc_retain(id object);
/* kCAGravityResize 的 NSString 常量:经 CALayer 的 setContentsGravity: 直接传 Atom 串。
 * 稳妥法:用 NSString stringWithUTF8String: 造一个等值 NSString。 */
extern id objc_getClass(const char *name);
extern SEL sel_registerName(const char *name);
static id send_id_string(id receiver, const char *selector);
static id make_nsstring(const char *utf8) {
  Class nss = objc_getClass("NSString");
  if (nss == NULL) return NULL;
  id (*im0)(id, SEL);                              /* alloc: 无参消息 */
  id (*im1)(id, SEL, const char *);                /* initWithUTF8String: 一带参消息 */
  im0 = (id (*)(id, SEL))objc_msgSend;
  im1 = (id (*)(id, SEL, const char *))objc_msgSend;
  return im1(im0((id)nss, sel_registerName("alloc")), sel_registerName("initWithUTF8String:"), utf8);
}
static id send_id_string(id receiver, const char *selector) {
  (void)receiver; (void)selector;
  return make_nsstring("resize");
}
extern void objc_release(id object);
extern void *objc_msgSend_stret(void);

extern int UIApplicationMain(int argc, char **argv, id principal_class_name, id delegate_class_name);
extern uint8_t *getsectdata(const char *segment_name, const char *section_name, size_t *size);
/* iPad4 fork(2026-12-06): 设备实测 getsectdata() 返回错误指针(长度对、内容指向 ARM
 * 代码区)→ `code contains NUL` → create 失败。改用它带 mach_header 的确定式表亲:
 * 用主可执行文件自己的头(ldsyms 的 _mh_execute_header)走 getsectiondata。 */
extern char _mh_execute_header;   /* mach_header 首字节(取址得 &_mh_execute_header) */
extern uint8_t *getsectiondata(const char *mach_header, const char *segment_name, const char *section_name, unsigned long *size);
extern void *dlsym(void *handle, const char *symbol);

extern void CGContextSetRGBFillColor(
  CGContextRef context,
  float red,
  float green,
  float blue,
  float alpha
);
extern void CGContextFillRect(CGContextRef context, CGRect rect);
extern void CGContextSelectFont(CGContextRef context, const char *name, float size, int encoding);
extern void CGContextSetTextMatrix(CGContextRef context, CGAffineTransform transform);
extern void CGContextSetTextDrawingMode(CGContextRef context, int mode);
extern void CGContextShowTextAtPoint(
  CGContextRef context,
  float x,
  float y,
  const char *text,
  size_t length
);
extern void glReadPixels(
  int32_t x,
  int32_t y,
  int32_t width,
  int32_t height,
  uint32_t format,
  uint32_t type,
  void *pixels
);
/* ---- PocketJSUp fork: CoreGraphics 备用呈现(2026-12-06) ---- */
extern void *CGColorSpaceCreateDeviceRGB(void);
extern void *CGDataProviderCreateWithData(void *info, const void *data, unsigned long size,
  void (*releaseData)(void *info, const void *data, unsigned long size));
extern void *CGImageCreate(unsigned long width, unsigned long height, unsigned long bits_per_component,
  unsigned long bits_per_pixel, unsigned long bytes_per_row, void *space, unsigned long bitmap_info,
  void *provider, const void *decode, int should_interpolate, int intent);
extern void CGDataProviderRelease(void *provider);
extern void CGImageRelease(void *image);

extern void glFinish(void);
extern void *malloc(size_t size);
extern void free(void *pointer);

static id g_window;
static id g_cg_view;   /* CG 备用呈现的纯 UIView(CALayer,非 EAGL) */
static id g_view;
static id g_timer;
static CGRect g_content_frame;
/* iPad4 fork(2026-12-06): 启动方向感知 —— iOS 8+ 起 UIScreen.bounds 跟随界面方向,
 * 启动时按 bounds 形状选逻辑视口(guest 计划与 host 档案均声明 [1024,768] 与
 * [768,1024],boot 哪个都合法);启动后旋转冻结(rootVC subclass),因为 guest 的
 * SCREEN_W/H 在 import 时读一次,热切换没有意义。以下两个是运行期真值,
 * POCKET_LOGICAL_* 退为编译期兜底。 */
static int g_logical_w = POCKET_LOGICAL_WIDTH;
static int g_logical_h = POCKET_LOGICAL_HEIGHT;
static unsigned long g_last_rotate_reboot_us;   /* 方向对账/旋转重启防抖 */
static PocketState g_state = POCKET_STATE_STARTING;
static char g_status_message[POCKET_STATUS_CAPACITY];

static int32_t g_drawable_width;
static int32_t g_drawable_height;

/*
 * Touch contacts, one slot per finger, mirroring the modern host's slot table
 * (platforms/apple/uikit/PocketSurfaceView.m). The slot index is the wire
 * contact id; a released slot stays latched until it has been delivered in at
 * least one guest frame, so a sub-frame tap still produces a down/up pair;
 * and the bounds hit is resolved once at the down edge and carried for the
 * contact's lifetime. `touch` stores the UITouch pointer purely as an
 * identity key while the finger is down — it is never messaged.
 */
#define POCKET_TOUCH_SLOT_COUNT 8

typedef struct {
  id touch;
  int live;
  int ending;
  int was_sent;
  int x;
  int y;
} PocketTouchSlot;

static PocketTouchSlot g_touch_slots[POCKET_TOUCH_SLOT_COUNT];
static PocketContactLatch g_contacts;
static int g_touch_max_contacts;
static unsigned long g_uikit_touch_events;
/* Most recent contact position and hit, kept for the acceptance record. */
static int g_touch_x;
static int g_touch_y;
static int g_last_touch_hit;
static int g_touch_awaiting_completion;
/* Record whether presentation and the display link have started. */
static const char *g_renderer = "none";
static const char *g_clock = "none";
/* Mean microseconds per stage since the previous record, from gettimeofday. */
static unsigned long g_frame_us_total;
static unsigned long g_present_us_total;
static unsigned long g_submit_us_total;
static unsigned long g_timed_frames;
static unsigned long g_frame_us_mean;
static unsigned long g_present_us_mean;
static unsigned long g_submit_us_mean;

static unsigned long g_guest_frames;
static unsigned long g_touch_sequences;
static unsigned long g_completed_touch_sequences;
static unsigned long g_status_heartbeat;
static unsigned long g_last_record_attempt_frame;
/*
 * Raw counters for the delivered frame rate, rather than a rate computed here.
 * Differencing two fetched records gave +/-4 fps of uncertainty, because the
 * record is only written every heartbeat and its timestamp has one-second
 * resolution. These two fields make the window exact: fps is
 * window_frames * 1e6 / window_us, measured entirely on the device.
 */

static unsigned long g_window_start_us;
static unsigned long g_window_start_frame;
static unsigned long g_window_frames;
static unsigned long g_window_us;
static unsigned long g_observed_action_sequence;

static int touch_live_count(void) {
  int count = 0;
  int index;
  for (index = 0; index < POCKET_TOUCH_SLOT_COUNT; index += 1) {
    if (g_touch_slots[index].live) count += 1;
  }
  return count;
}

static size_t cstring_length(const char *text) {
  size_t length = 0;
  if (text == NULL) {
    return 0;
  }
  while (text[length] != '\0') {
    length += 1;
  }
  return length;
}

static void copy_status_message(const char *message) {
  size_t index = 0;
  const char *source = message;
  if (source == NULL || source[0] == '\0') {
    source = "Unknown PocketJS runtime error";
  }
  while (source[index] != '\0' && index + 1 < sizeof(g_status_message)) {
    g_status_message[index] = source[index];
    index += 1;
  }
  g_status_message[index] = '\0';
}

/* Microseconds on a clock that exists in this libc; only used for deltas. */
static unsigned long now_us(void) {
  struct timeval now;
  if (gettimeofday(&now, NULL) != 0) return 0;
  return (unsigned long)now.tv_sec * 1000000UL + (unsigned long)now.tv_usec;
}

/* Best-effort, device-local proof fetched through the scoped USB SSH helper. */
static void write_acceptance_record(void) {
  char record[896];
  unsigned long next_heartbeat = g_status_heartbeat + 1;
  time_t written_at = time(NULL);
  const char *state = g_state == POCKET_STATE_RUNNING
    ? "running"
    : g_state == POCKET_STATE_FAILED
      ? "failed"
      : g_state == POCKET_STATE_TERMINATED ? "terminated" : "starting";
  int length = snprintf(
    record,
    sizeof(record),
    "schema=2\nbuild_id=%s\nstate=%s\npid=%ld\nwritten_at=%ld\nheartbeat=%lu\n"
    "guest_frames=%lu\ntouch_sequences=%lu\ncompleted_touch_sequences=%lu\n"
    "touch_max_contacts=%d\nuikit_touch_events=%lu\n"
    "touch_down=%d\nlast_touch_x=%d\nlast_touch_y=%d\nlast_touch_hit=%d\n"
    "action_name=%s\naction_value=%d\naction_sequence=%lu\n"
    "renderer=%s\nclock=%s\nraster_density=%d\ndrawable_width=%ld\ndrawable_height=%ld\n"
    "boot_logical=%dx%d\n"
    "frame_us=%lu\nsubmit_us=%lu\npresent_us=%lu\n"
    "window_frames=%lu\nwindow_us=%lu\n"
    "svc=%s\nerror=%s\n",
    POCKET_BUILD_ID,
    state,
    (long)getpid(),
    (long)written_at,
    next_heartbeat,
    g_guest_frames,
    g_touch_sequences,
    g_completed_touch_sequences,
    g_touch_max_contacts, g_uikit_touch_events,
    touch_live_count(),
    g_touch_x,
    g_touch_y,
    g_last_touch_hit,
    pocket_qjs_program_action_name(g_program),
    pocket_qjs_program_action_value(g_program),
    pocket_qjs_program_action_sequence(g_program),
    g_renderer,
    g_clock,
    POCKET_RASTER_DENSITY,
    (long)g_drawable_width,
    (long)g_drawable_height,
    g_logical_w,
    g_logical_h,
    g_frame_us_mean,
    g_submit_us_mean,
    g_present_us_mean,
    g_window_frames,
    g_window_us,
    POCKET_SVC_STATE_NAME(),
    g_state == POCKET_STATE_FAILED ? g_status_message : ""
  );
  g_last_record_attempt_frame = g_guest_frames;
  if (length <= 0) return;
  if ((size_t)length >= sizeof(record)) length = (int)sizeof(record) - 1;

  int descriptor = open(POCKET_ACCEPTANCE_TEMP, O_WRONLY | O_CREAT | O_TRUNC, 0644);
  if (descriptor < 0) return;
  size_t written = 0;
  while (written < (size_t)length) {
    ssize_t count = write(descriptor, record + written, (size_t)length - written);
    if (count <= 0) break;
    written += (size_t)count;
  }
  (void)close(descriptor);
  if (written == (size_t)length) {
    if (rename(POCKET_ACCEPTANCE_TEMP, POCKET_ACCEPTANCE_PATH) == 0) {
      g_status_heartbeat = next_heartbeat;
    }
  }
}

static id send_id(id receiver, const char *selector) {
  return ((id (*)(id, SEL))objc_msgSend)(receiver, sel_registerName(selector));
}

static id send_id_rect(id receiver, const char *selector, CGRect rect) {
  return ((id (*)(id, SEL, CGRect))objc_msgSend)(receiver, sel_registerName(selector), rect);
}

static id send_id_object(id receiver, const char *selector, id value) {
  return ((id (*)(id, SEL, id))objc_msgSend)(receiver, sel_registerName(selector), value);
}

static BOOL send_bool_selector(id receiver, const char *selector, SEL value) {
  return ((BOOL (*)(id, SEL, SEL))objc_msgSend)(
    receiver,
    sel_registerName(selector),
    value
  );
}

static BOOL responds_to(id receiver, const char *selector) {
  if (receiver == NULL) {
    return NO;
  }
  return send_bool_selector(
    receiver,
    "respondsToSelector:",
    sel_registerName(selector)
  );
}

static void send_void(id receiver, const char *selector) {
  ((void (*)(id, SEL))objc_msgSend)(receiver, sel_registerName(selector));
}

static void send_void_object(id receiver, const char *selector, id value) {
  ((void (*)(id, SEL, id))objc_msgSend)(receiver, sel_registerName(selector), value);
}

static void send_void_bool(id receiver, const char *selector, BOOL value) {
  ((void (*)(id, SEL, BOOL))objc_msgSend)(receiver, sel_registerName(selector), value);
}

static void send_void_float(id receiver, const char *selector, float value) {
  ((void (*)(id, SEL, float))objc_msgSend)(receiver, sel_registerName(selector), value);
}

static CGRect send_rect(id receiver, const char *selector) {
  CGRect result;
  ((void (*)(CGRect *, id, SEL))objc_msgSend_stret)(
    &result,
    receiver,
    sel_registerName(selector)
  );
  return result;
}

static CGPoint send_point_object(id receiver, const char *selector, id value) {
  CGPoint result;
  ((void (*)(CGPoint *, id, SEL, id))objc_msgSend_stret)(
    &result,
    receiver,
    sel_registerName(selector),
    value
  );
  return result;
}

static CGContextRef current_graphics_context(void) {
  typedef CGContextRef (*CurrentContextFunction)(void);
  static CurrentContextFunction function;
  static int resolved;

  if (!resolved) {
    void *handle = (void *)(intptr_t)-2; /* Darwin RTLD_DEFAULT. */
    function = (CurrentContextFunction)dlsym(handle, "UIGraphicsGetCurrentContext");
    resolved = 1;
  }
  return function == NULL ? NULL : function();
}

static void draw_text_bytes(
  CGContextRef context,
  float x,
  float y,
  const char *text,
  size_t length,
  float size
) {
  CGAffineTransform upright_text = {1.0f, 0.0f, 0.0f, -1.0f, 0.0f, 0.0f};
  CGContextSelectFont(context, "Helvetica", size, POCKET_CG_TEXT_ENCODING_MAC_ROMAN);
  CGContextSetTextMatrix(context, upright_text);
  CGContextSetTextDrawingMode(context, 0);
  CGContextShowTextAtPoint(context, x, y, text, length);
}

static void draw_text(CGContextRef context, float x, float y, const char *text, float size) {
  draw_text_bytes(context, x, y, text, cstring_length(text), size);
}

static void draw_wrapped_status(CGContextRef context, float x, float y, const char *text) {
  size_t offset = 0;
  int line = 0;

  while (text != NULL && text[offset] != '\0' && line < POCKET_STATUS_LINES) {
    size_t remaining = cstring_length(text + offset);
    size_t count = remaining;
    size_t candidate;

    if (count > POCKET_STATUS_COLUMNS) {
      count = POCKET_STATUS_COLUMNS;
      candidate = count;
      while (candidate > 0 && text[offset + candidate] != ' ') {
        candidate -= 1;
      }
      if (candidate > 0) {
        count = candidate;
      }
    }

    draw_text_bytes(context, x, y - (float)(line * 18), text + offset, count, 13.0f);
    offset += count;
    while (text[offset] == ' ') {
      offset += 1;
    }
    line += 1;
  }
}

static void draw_status(CGContextRef context, CGRect bounds) {
  CGRect fill = bounds;
  if (fill.size.width <= 0.0f || fill.size.height <= 0.0f) {
    fill.origin.x = 0.0f;
    fill.origin.y = 0.0f;
    fill.size.width = (float)g_logical_w;
    fill.size.height = (float)g_logical_h;
  }

  if (g_state == POCKET_STATE_FAILED) {
    CGContextSetRGBFillColor(context, 0.12f, 0.02f, 0.04f, 1.0f);
  } else {
    CGContextSetRGBFillColor(context, 0.015f, 0.035f, 0.075f, 1.0f);
  }
  CGContextFillRect(context, fill);

  CGContextSetRGBFillColor(context, 0.25f, 0.85f, 1.0f, 1.0f);
  draw_text(context, 18.0f, fill.size.height - 42.0f, "POCKETJS / IPOD TOUCH 4", 18.0f);

  if (g_state == POCKET_STATE_FAILED) {
    CGContextSetRGBFillColor(context, 1.0f, 0.45f, 0.38f, 1.0f);
    draw_text(context, 18.0f, fill.size.height - 82.0f, "Runtime stopped", 24.0f);
    CGContextSetRGBFillColor(context, 1.0f, 0.82f, 0.78f, 1.0f);
    draw_wrapped_status(context, 18.0f, fill.size.height - 116.0f, g_status_message);
  } else {
    CGContextSetRGBFillColor(context, 0.9f, 0.95f, 1.0f, 1.0f);
    draw_text(context, 18.0f, fill.size.height - 82.0f, "Starting embedded demo...", 20.0f);
    CGContextSetRGBFillColor(context, 0.52f, 0.68f, 0.82f, 1.0f);
    draw_text(context, 18.0f, fill.size.height - 112.0f, "JS + PAK / 320x480 / 60 Hz", 13.0f);
  }
}

static void stop_timer(void) {
  if (g_timer != NULL) {
    send_void(g_timer, "invalidate");
    g_timer = NULL;
  }
}

static void fail_runtime(const char *message) {
  copy_status_message(message);
  g_state = POCKET_STATE_FAILED;
  stop_timer();
  pocket_qjs_program_destroy(g_program);
  g_program = NULL;
  g_drawable_width = 0;
  g_drawable_height = 0;
  write_acceptance_record();
  if (g_view != NULL) {
    send_void(g_view, "setNeedsDisplay");
  }
}

static void logical_touch_point(CGPoint point, int *out_x, int *out_y) {
  float local_x = point.x;
  float local_y = point.y;
  float view_width = g_content_frame.size.width;
  float view_height = g_content_frame.size.height;
  int logical_width = g_logical_w;
  int logical_height = g_logical_h;
  int x;
  int y;

  if (view_width <= 0.0f) {
    view_width = (float)logical_width;
  }
  if (view_height <= 0.0f) {
    view_height = (float)logical_height;
  }

  x = (int)(local_x * (float)logical_width / view_width);
  y = (int)(local_y * (float)logical_height / view_height);
  if (x < 0) {
    x = 0;
  } else if (x >= logical_width) {
    x = logical_width - 1;
  }
  if (y < 0) {
    y = 0;
  } else if (y >= logical_height) {
    y = logical_height - 1;
  }
  *out_x = x;
  *out_y = y;
}

/* OpenGL ES 1.1 presentation with OES framebuffer entry points. */
#define POCKET_GL_FRAMEBUFFER_OES 0x8d40u
#define POCKET_GL_RENDERBUFFER_OES 0x8d41u
#define POCKET_GL_COLOR_ATTACHMENT0_OES 0x8ce0u
#define POCKET_GL_FRAMEBUFFER_COMPLETE_OES 0x8cd5u
#define POCKET_GL_RENDERBUFFER_WIDTH_OES 0x8d42u
#define POCKET_GL_RENDERBUFFER_HEIGHT_OES 0x8d43u

typedef void (*GlGenObjects)(int32_t count, uint32_t *names);
typedef void (*GlBindObject)(uint32_t target, uint32_t name);
typedef void (*GlFramebufferRenderbuffer)(
  uint32_t target,
  uint32_t attachment,
  uint32_t renderbuffer_target,
  uint32_t renderbuffer
);
typedef void (*GlGetRenderbufferParameteriv)(
  uint32_t target,
  uint32_t parameter,
  int32_t *value
);
typedef uint32_t (*GlCheckFramebufferStatus)(uint32_t target);
typedef void (*GlReadPixels)(
  int32_t x,
  int32_t y,
  int32_t width,
  int32_t height,
  uint32_t format,
  uint32_t type,
  void *pixels
);
typedef void (*GlDeleteObjects)(int32_t count, const uint32_t *names);

static id g_gl_context;
static uint32_t g_gl_framebuffer;
static uint32_t g_gl_renderbuffer;
static uint32_t g_gl_depthbuffer;
static int g_gl_ready;
static int32_t g_gl_width;
static int32_t g_gl_height;

static GlGenObjects gl_gen_framebuffers;
static GlBindObject gl_bind_framebuffer;
static GlGenObjects gl_gen_renderbuffers;
static GlBindObject gl_bind_renderbuffer;
static GlFramebufferRenderbuffer gl_framebuffer_renderbuffer;
static GlGetRenderbufferParameteriv gl_get_renderbuffer_parameteriv;
static GlCheckFramebufferStatus gl_check_framebuffer_status;
static GlDeleteObjects gl_delete_framebuffers;
static GlDeleteObjects gl_delete_renderbuffers;
static void (*gl_renderbuffer_storage)(uint32_t, uint32_t, int32_t, int32_t);

static BOOL send_bool_uint_object(
  id receiver,
  const char *selector,
  uint32_t target,
  id drawable
) {
  return ((BOOL (*)(id, SEL, uint32_t, id))objc_msgSend)(
    receiver,
    sel_registerName(selector),
    target,
    drawable
  );
}

static BOOL send_bool_uint(id receiver, const char *selector, uint32_t target) {
  return ((BOOL (*)(id, SEL, uint32_t))objc_msgSend)(
    receiver,
    sel_registerName(selector),
    target
  );
}

static unsigned long send_ulong(id receiver, const char *selector) {
  return ((unsigned long (*)(id, SEL))objc_msgSend)(receiver, sel_registerName(selector));
}

static id send_id_ulong(id receiver, const char *selector, unsigned long value) {
  return ((id (*)(id, SEL, unsigned long))objc_msgSend)(
    receiver,
    sel_registerName(selector),
    value
  );
}

static id send_id_int(id receiver, const char *selector, int value) {
  return ((id (*)(id, SEL, int))objc_msgSend)(
    receiver,
    sel_registerName(selector),
    value
  );
}

static BOOL send_bool_class_object(Class cls, const char *selector, id value) {
  return ((BOOL (*)(Class, SEL, id))objc_msgSend)(
    cls,
    sel_registerName(selector),
    value
  );
}


#ifdef POCKET_PACKAGE_RUNTIME
static PocketNativePackage g_package;
static uint8_t *g_package_bytes;
static char g_package_error[192] = "app.pkb was not read";

/*
 * Read app.pkb beside the executable, admit the plan against this program's
 * profile facts (bundle hashes included), and take the surface from the plan:
 * 320x480 or 480x320 logical at density 2, the panels the profile admits.
 * Every failure leaves one line in g_package_error for the screen and the
 * acceptance record.
 */
static void load_bundle_package(const char *executable) {
  char path[1024];
  const char *slash = executable == NULL ? NULL : strrchr(executable, '/');
  FILE *file;
  long size;
  int32_t result;

  if (slash == NULL || (size_t)(slash - executable) + sizeof "/app.pkb" > sizeof path) {
    snprintf(g_package_error, sizeof g_package_error, "the app bundle could not be located");
    return;
  }
  snprintf(path, sizeof path, "%.*s/app.pkb", (int)(slash - executable), executable);
  file = fopen(path, "rb");
  if (file == NULL) {
    snprintf(g_package_error, sizeof g_package_error, "this app carries no game: app.pkb is missing");
    return;
  }
  size = fseek(file, 0, SEEK_END) == 0 ? ftell(file) : -1;
  if (size <= 0 || size > 64L * 1024L * 1024L || fseek(file, 0, SEEK_SET) != 0) {
    fclose(file);
    snprintf(g_package_error, sizeof g_package_error, "app.pkb has an unusable size (%ld bytes)", size);
    return;
  }
  g_package_bytes = malloc((size_t)size);
  if (g_package_bytes == NULL || fread(g_package_bytes, 1, (size_t)size, file) != (size_t)size) {
    fclose(file);
    snprintf(g_package_error, sizeof g_package_error, "app.pkb could not be read (%ld bytes)", size);
    return;
  }
  fclose(file);
  result = pocket_native_package_open(
    g_package_bytes,
    (size_t)size,
    pocket_profile.facts,
    POCKETJS_HOST_ABI,
    pocket_profile.profile_hash,
    &g_package
  );
  if (result != 0) {
    snprintf(
      g_package_error,
      sizeof g_package_error,
      "app.pkb is not a %s ABI %d game (error %d)",
      POCKETJS_TARGET_ID,
      POCKETJS_HOST_ABI,
      (int)result
    );
    return;
  }
  if (g_package.raster_density != 2 ||
      !((g_package.view_width == 320 && g_package.view_height == 480) ||
        (g_package.view_width == 480 && g_package.view_height == 320))) {
    snprintf(
      g_package_error,
      sizeof g_package_error,
      "the game's plan asks for %ux%u at density %u; this panel is 320x480 or 480x320 at 2",
      (unsigned)g_package.view_width,
      (unsigned)g_package.view_height,
      (unsigned)g_package.raster_density
    );
    return;
  }
  if ((g_package.features & POCKET_NATIVE_PACKAGE_COMPANIONS) != 0) {
    snprintf(g_package_error, sizeof g_package_error, "the game needs companion services, which this runtime does not carry");
    return;
  }
  g_package_width = (int)g_package.view_width;
  g_package_height = (int)g_package.view_height;
  g_package_density = (int)g_package.raster_density;
  g_package_error[0] = '\0';
}
#endif

static Class pocket_layer_class(id self, SEL command) {
  (void)self;
  (void)command;
#ifdef POCKET_PACKAGE_RUNTIME
  /* A rejected package displays its admission error through drawRect:. */
  if (g_package_error[0]) return objc_getClass("CALayer");
#endif
  return objc_getClass("CAEAGLLayer");
}

static int resolve_gl_extension(void) {
  void *handle = (void *)(intptr_t)-2; /* Darwin RTLD_DEFAULT. */
  gl_gen_framebuffers = (GlGenObjects)dlsym(handle, "glGenFramebuffersOES");
  gl_bind_framebuffer = (GlBindObject)dlsym(handle, "glBindFramebufferOES");
  gl_gen_renderbuffers = (GlGenObjects)dlsym(handle, "glGenRenderbuffersOES");
  gl_bind_renderbuffer = (GlBindObject)dlsym(handle, "glBindRenderbufferOES");
  gl_framebuffer_renderbuffer =
    (GlFramebufferRenderbuffer)dlsym(handle, "glFramebufferRenderbufferOES");
  gl_get_renderbuffer_parameteriv =
    (GlGetRenderbufferParameteriv)dlsym(handle, "glGetRenderbufferParameterivOES");
  gl_check_framebuffer_status =
    (GlCheckFramebufferStatus)dlsym(handle, "glCheckFramebufferStatusOES");
  gl_delete_framebuffers = (GlDeleteObjects)dlsym(handle, "glDeleteFramebuffersOES");
  gl_delete_renderbuffers = (GlDeleteObjects)dlsym(handle, "glDeleteRenderbuffersOES");
  gl_renderbuffer_storage = (void (*)(uint32_t,uint32_t,int32_t,int32_t))dlsym(handle, "glRenderbufferStorageOES");
  return gl_gen_framebuffers != NULL && gl_bind_framebuffer != NULL &&
    gl_gen_renderbuffers != NULL && gl_bind_renderbuffer != NULL &&
    gl_framebuffer_renderbuffer != NULL && gl_get_renderbuffer_parameteriv != NULL &&
    gl_check_framebuffer_status != NULL && gl_delete_framebuffers != NULL &&
    gl_delete_renderbuffers != NULL;
}

static void teardown_gl(void) {
  if (g_gl_context != NULL) {
    Class eagl = objc_getClass("EAGLContext");
    if (eagl != NULL) {
      send_bool_class_object(eagl, "setCurrentContext:", g_gl_context);
    }
  }
  /* The core's textures belong to this context, so release them while it is
   * still current — and only if it ever got as far as owning any. */
  if (g_gl_ready) {
    pocket_qjs_program_gl_shutdown(g_program);
  }
  if (g_gl_framebuffer != 0 && gl_delete_framebuffers != NULL) {
    gl_delete_framebuffers(1, &g_gl_framebuffer);
    g_gl_framebuffer = 0;
  }
  if (g_gl_renderbuffer != 0 && gl_delete_renderbuffers != NULL) {
    gl_delete_renderbuffers(1, &g_gl_renderbuffer);
    g_gl_renderbuffer = 0;
  }
  if (g_gl_depthbuffer != 0 && gl_delete_renderbuffers != NULL) {
    gl_delete_renderbuffers(1, &g_gl_depthbuffer);
    g_gl_depthbuffer = 0;
  }
  g_gl_ready = 0;
  g_gl_context = NULL;
  g_gl_width = 0;
  g_gl_height = 0;
  g_drawable_width = 0;
  g_drawable_height = 0;
}

/* The guest requires an EAGL drawable; setup failure stops the program. */
static int setup_gl(id view) {
  Class eagl = objc_getClass("EAGLContext");
  id layer;
  int32_t status;
  if (eagl == NULL || objc_getClass("CAEAGLLayer") == NULL) return 0;
  if (!resolve_gl_extension()) return 0;

  layer = send_id(view, "layer");
  if (layer == NULL || !responds_to(layer, "setOpaque:")) return 0;
  /* An opaque layer lets the window server skip blending the whole screen. */
  send_void_bool(layer, "setOpaque:", YES);

  g_gl_context = send_id_int(send_id((id)eagl, "alloc"), "initWithAPI:", 1);
  if (g_gl_context == NULL) return 0;
  if (!send_bool_class_object(eagl, "setCurrentContext:", g_gl_context)) {
    g_gl_context = NULL;
    return 0;
  }

  gl_gen_framebuffers(1, &g_gl_framebuffer);
  gl_bind_framebuffer(POCKET_GL_FRAMEBUFFER_OES, g_gl_framebuffer);
  gl_gen_renderbuffers(1, &g_gl_renderbuffer);
  gl_bind_renderbuffer(POCKET_GL_RENDERBUFFER_OES, g_gl_renderbuffer);
  if (g_gl_framebuffer == 0 || g_gl_renderbuffer == 0) {
    teardown_gl();
    return 0;
  }
  if (!send_bool_uint_object(
    g_gl_context,
    "renderbufferStorage:fromDrawable:",
    POCKET_GL_RENDERBUFFER_OES,
    layer
  )) {
    teardown_gl();
    return 0;
  }
  gl_framebuffer_renderbuffer(
    POCKET_GL_FRAMEBUFFER_OES,
    POCKET_GL_COLOR_ATTACHMENT0_OES,
    POCKET_GL_RENDERBUFFER_OES,
    g_gl_renderbuffer
  );
  status = (int32_t)gl_check_framebuffer_status(POCKET_GL_FRAMEBUFFER_OES);
  if ((uint32_t)status != POCKET_GL_FRAMEBUFFER_COMPLETE_OES) {
    teardown_gl();
    return 0;
  }
  gl_get_renderbuffer_parameteriv(
    POCKET_GL_RENDERBUFFER_OES,
    POCKET_GL_RENDERBUFFER_WIDTH_OES,
    &g_gl_width
  );
  gl_get_renderbuffer_parameteriv(
    POCKET_GL_RENDERBUFFER_OES,
    POCKET_GL_RENDERBUFFER_HEIGHT_OES,
    &g_gl_height
  );
  if (g_gl_width <= 0 || g_gl_height <= 0) {
    teardown_gl();
    return 0;
  }
  if (
    g_gl_width != g_logical_w * POCKET_RASTER_DENSITY ||
    g_gl_height != g_logical_h * POCKET_RASTER_DENSITY
  ) {
    teardown_gl();
    return 0;
  }
  if (pocket_qjs_program_native_flags(g_program) & 1U) {
    if (!gl_renderbuffer_storage) { teardown_gl(); return 0; }
    gl_gen_renderbuffers(1, &g_gl_depthbuffer);
    gl_bind_renderbuffer(POCKET_GL_RENDERBUFFER_OES, g_gl_depthbuffer);
    gl_renderbuffer_storage(POCKET_GL_RENDERBUFFER_OES, 0x81a5U, g_gl_width, g_gl_height);
    gl_framebuffer_renderbuffer(POCKET_GL_FRAMEBUFFER_OES, 0x8d00U,
      POCKET_GL_RENDERBUFFER_OES, g_gl_depthbuffer);
    gl_bind_renderbuffer(POCKET_GL_RENDERBUFFER_OES, g_gl_renderbuffer);
    if (gl_check_framebuffer_status(POCKET_GL_FRAMEBUFFER_OES) != POCKET_GL_FRAMEBUFFER_COMPLETE_OES) {
      teardown_gl(); return 0;
    }
  }
  g_drawable_width = g_gl_width;
  g_drawable_height = g_gl_height;
  g_gl_ready = 1;
  return 1;
}

/* Shared by both capture paths: write `length` bytes and clear the request. */
static void write_capture(const uint8_t *pixels, size_t length) {
  int descriptor = open(POCKET_CAPTURE_OUTPUT_PATH, O_WRONLY | O_CREAT | O_TRUNC, 0644);
  size_t written = 0;
  if (descriptor < 0) {
    return;
  }
  while (written < length) {
    ssize_t count = write(descriptor, pixels + written, length - written);
    if (count <= 0) break;
    written += (size_t)count;
  }
  (void)close(descriptor);
  (void)unlink(POCKET_CAPTURE_REQUEST_PATH);
}

/*
 * Read the just-drawn frame back off the GPU when asked. GL reports rows
 * bottom-up; the raw dump is left in that order and the host-side tool flips
 * it, so nothing here has an opinion about image formats.
 */
/* ============ PocketJSUp fork: CoreGraphics 备用呈现 ============
 * iPad4 实测(2026-12-06):官方 GLES1 直显(g_renderer=gles1)60fps,为主路径。
 * 本路径为备用/对照实验(用户要求"哪个做主哪个做备看实际效果"):
 *   同一 FBO 的渲染结果 → glReadPixels 回读(RGBA)→ 默认不翻行(EAGL 顶端优先
 *   呈现,与 CGImage 第0行对齐,实测结论)→ Phase⑥ 同款 CGImage 双缓冲 →
 *   EAGL layer 的 contents
 *   (跳过 presentRenderbuffer;层仍是 CAEAGLLayer,只是不走 GL 呈现通路)。
 * 字节序(2026-12-06 设备实测纠错):kCGImageAlphaPremultipliedLast(1)
 *   |kCGImageByteOrder32Big(16384)。CG 的 32bit 单元按组件序从 MSB 排,
 *   Little=内存 byte0 装最末组件 —— PLL|32L 期望内存 [A,B,G,R],而 readback
 *   是 [R,G,B,A],错配表现为偏黄+蒙纱(蓝→alpha、A→红)。Phase⑥ 自研 app 的
 *   "BGRA 内存 + PremultipliedFirst|32Little" 是它手填缓冲的正确搭配,两套
 *   内存序不可互套声明。readback alpha 全 255(不透明),预乘恒等。
 * 数据链已验证:capture 通道在 iPad4 回读出 2048×1536 RGBA,四角图案与屏幕四角
 *   对表定标(屏幕顶=GL第0行);readPixels 调用点与 capture 完全同状态。
 * 开关:旗标 /var/mobile/.pjsup-cg 存在即 CG 模式(每帧 access 检查,免重启切换)。
 * ================================================================== */
#define PJS_CG_FLAG "/var/mobile/.pjsup-cg"
static unsigned char *g_cg_pb[2];
static size_t g_cg_pb_bytes;   /* 已分配缓冲的字节量(转屏换尺寸时重分配) */
static int g_cg_cur;
static int g_cg_alloc_failed;
static int g_cg_visible;   /* CG 视图当前是否已显示(切换一次性) */
static void *g_cg_cs;
static unsigned char g_cg_rowtmp[2048 * 4];   /* 行翻转暂存(最大行宽 2048px) */

static int cg_mode(void) {
  return access(PJS_CG_FLAG, F_OK) == 0;
}

/* 翻行开关:默认不翻 —— iPad4 实测(2026-12-06,四角图案+capture 对表):
 * EAGL 呈现使屏幕顶部 = GL 第 0 行(renderbuffer 顶端优先上屏),而 CGImage 第 0 行
 * 也在顶部,两者天然对齐;早期按"GL 左下原点"多加一道翻反而错位。
 * 旗标 /var/mobile/.pjsup-cgnoflip 存在则强制不翻(留给对照实验)。 */
#define PJS_CG_NOFLIP_FLAG "/var/mobile/.pjsup-cgnoflip"
static int cg_want_noflip(void) {
  return access(PJS_CG_NOFLIP_FLAG, F_OK) == 0;
}

static void cg_flip_rows(unsigned char *buf, unsigned long row_bytes, long height) {
  long i;
  for (i = 0; i < height / 2; i++) {
    unsigned char *a = buf + (size_t)i * row_bytes;
    unsigned char *b = buf + (size_t)(height - 1 - i) * row_bytes;
    memcpy(g_cg_rowtmp, a, row_bytes);
    memcpy(a, b, row_bytes);
    memcpy(b, g_cg_rowtmp, row_bytes);
  }
}

/* 一次性 CA 层自检 + 合成画面截图(旗标 /var/mobile/.pjsup-cgdiag):
 * 只用工已成惯例的调用模式(Rect stret out 参数式 + send_void_object)。
 * renderInContext 把层(含变换)合成后的实际 pixels 落盘,用来裁判 CG 路径与
 * GL 路径的屏幕映射差异与缩放来源,不再靠用户口头几何。 */
#define PJS_CG_DIAG_FLAG "/var/mobile/.pjsup-cgdiag"
static int g_cg_diag_done;
static void cg_diag_once(void) {
  FILE *df;
  CGRect vb;
  id layer;
  unsigned char *rgba;
  void *ctx;

  if (g_cg_diag_done || access(PJS_CG_DIAG_FLAG, F_OK) != 0) return;
  g_cg_diag_done = 1;
  df = fopen("/var/mobile/.pjsup-debug.log", "a");
  if (!df) return;
  layer = send_id(g_view, "layer");
  vb.size.width = 0; vb.size.height = 0; vb.origin.x = 0; vb.origin.y = 0;
  { CGRect *rb_ = &vb; ((void (*)(CGRect *, id, SEL))objc_msgSend_stret)(rb_, g_view, sel_registerName("bounds")); }
  fprintf(df, "cg-diag layer=%p viewbounds=%.0fx%.0f contentsScale=%.0f\n",
    layer, (double)vb.size.width, (double)vb.size.height, (double)POCKET_RASTER_DENSITY);

  fclose(df);
}

/* CA 对 view layer 施加窗口方向变换(取证:图像完美/屏幕压扁错位) → CPU 侧预置逆变换。
 * 模式旗标 /var/mobile/.pjsup-cgxform 内容 "0/1/2/3":0=不变换 1=转90 2=转180 3=转270。
 * 旋转一律配上下翻(readback 行序 = GL 行序,与 CGImage 顶行差一翻)。
 * 用静态目标缓冲 + 按行 memcpy,零分配。 */
static unsigned char *g_cg_xb[2];
static int cg_xmode(void) {
  char b[8];
  FILE *f = fopen("/var/mobile/.pjsup-cgxform", "rb");
  if (f == NULL) return 1;
  if (fgets(b, sizeof b, f) == NULL) { fclose(f); return 1; }
  fclose(f);
  return atoi(b);
}
static void cg_pre_xform(unsigned char *pb) {
  int mode = cg_xmode();
  long w = (long)g_gl_width, h = (long)g_gl_height, rb = w * 4;
  long x, y;
  if (mode <= 0 || g_cg_xb[0] == NULL) return;
  /* 目标缓冲同为 w×h(旋转 90/270 时源/目标宽高交换 → 用 h×w 目标再写回尺寸需一致;
   * 这里统一输出 w×h:90/270 模式先把图当 portrait 读、按 h×w 目标写,再交给调用方时
   * 图像尺寸声明改为 h×w。为控制复杂度,先只实现 180(原地)+ 90/270(用独立缓冲)。 */
  if (mode == 2) {                      /* 180:翻行 + 翻列(原地交换行,列内反序) */
    cg_flip_rows(pb, (unsigned long)rb, h);
    for (y = 0; y < h; y++) {
      unsigned char *row = pb + (size_t)y * rb;
      for (x = 0; x < w / 2; x++) {
        unsigned char *a = row + (size_t)x * 4, *b2 = row + (size_t)(w - 1 - x) * 4;
        if (a < b2) { unsigned char t[4]; memcpy(t, a, 4); memcpy(a, b2, 4); memcpy(b2, t, 4); }
      }
    }
  }
}

static int present_cg(void) {
  unsigned char *pb;
  size_t bytes;
  void *provider, *image;
  id layer;

  cg_diag_once();
  if (g_gl_width <= 0 || g_gl_height <= 0 || g_gl_width > 2048) return 0;
  bytes = (size_t)g_gl_width * (size_t)g_gl_height * 4U;
  /* 转屏(对账重启)会换 drawable 尺寸:缓冲按字节量跟踪,变了就重分配,
   * 否则回读按新尺寸写旧缓冲 = 越界(2026-12-06 竖屏收口后的必现路径) */
  if (!g_cg_alloc_failed && g_cg_pb[0] != NULL && g_cg_pb_bytes != bytes) {
    free(g_cg_pb[0]);
    free(g_cg_pb[1]);
    g_cg_pb[0] = NULL;
    g_cg_pb[1] = NULL;
  }
  if (!g_cg_pb[0] && !g_cg_alloc_failed) {
    g_cg_pb[0] = (unsigned char *)malloc(bytes);
    g_cg_pb[1] = (unsigned char *)malloc(bytes);
    if (!g_cg_pb[0] || !g_cg_pb[1]) { g_cg_alloc_failed = 1; return 0; }
    g_cg_pb_bytes = bytes;
  }
  if (!g_cg_pb[0]) return 0;

  pb = g_cg_pb[g_cg_cur];
  glFinish();   /* 必须有:无 glFinish 时实测 tick 循环停摆(guest_frames 停在 1)。
                 * CG 备用路径 ~0.5s/帧是 iPad4 readback 带宽所限,备用定位本就非竞速。 */
  /* GL_RGBA + GL_UNSIGNED_BYTE:ES 1.1 唯一必然允许的组合(与 capture 同) */
  glReadPixels(0, 0, (int32_t)g_gl_width, (int32_t)g_gl_height, 0x1908U, 0x1401U, pb);
  /* 行序:层 transform 已纵向镜像(launch_application),缓冲保持 GL 原序不再
   * CPU 翻转(省 25MB/帧 memcpy)。cg_want_noflip 旗标语义改为"退回 CPU 翻行"
   * (对照实验用,默认不翻)。 */
  if (cg_want_noflip()) cg_flip_rows(pb, (unsigned long)g_gl_width * 4U, (long)g_gl_height);
  if (cg_xmode() > 0) cg_pre_xform(pb);   /* 仅旗标开启,默认 1=不变换(可见基线) */

  if (!g_cg_cs) g_cg_cs = CGColorSpaceCreateDeviceRGB();
  if (!g_cg_cs) return 0;
  provider = CGDataProviderCreateWithData(NULL, pb, bytes, NULL);
  if (!provider) return 0;
  image = CGImageCreate(g_gl_width, g_gl_height, 8, 32, (unsigned long)g_gl_width * 4U,
                        g_cg_cs, 1 | 16384 /* PremultipliedLast | 32Big:组件序 R,G,B,A 从
                        MSB 到 LSB,大端内存字节序即 [R,G,B,A] = glReadPixels 实际输出。
                        2026-12-06 实测纠错:此前 32Little 的语义理解反了(CG 的 LE 单元
                        byte0 装最末组件,PLL|32L 期望内存 [A,B,G,R]),屏幕表现 = 蓝被读成
                        alpha(蒙纱/发暗)+ A(255)被读成红(偏黄),与用户描述分毫不差。 */,
                        provider, NULL, 0, 0);
  CGDataProviderRelease(provider);
  if (!image) return 0;
  /* 绝不隐藏 g_view:EAGL 视图隐藏会丢 GL 上下文/渲染目标,后续 readPixels 全黑
   * (2026-12-13 实测:全黑+guest_frames 停在 1)。cg_view 后 addSubview 天然居上,
   * 不透明背景遮住 GL 呈现。 */
  if (!g_cg_visible) {                 /* 视图切换只做一次:每帧 setHidden 会与 layout 互锁停 display link(实测) */
    send_void_bool(g_cg_view, "setHidden:", NO);
    g_cg_visible = 1;
  }
  /* 贴 cg_view 的 layer:window layer 直接 contents 在设备上全黑(UIWindow 特殊合成),
   * 回退到 view layer(已知能显示),CA 的方向变换由 cg_pre_xform 在 CPU 侧抵消。 */
  layer = send_id(g_cg_view, "layer");
  /* 提交图像给 CA:层 contents 会 retain image,随后释放我方引用即可。
   * 2026-12-06 黑屏根因:此前 image 造完直接释放、从未 setContents —— 层上
   * 根本没有内容,CG 模式必然全黑(非"调不通",是提交步骤缺失)。 */
  send_void_object(layer, "setContents:", (id)image);
  CGImageRelease(image);
  /* 一次性取证:把提交给 CA 的图像(翻后)与层几何落盘,判定压扁发生在 CA 合成前/后 */
  if (!g_cg_alloc_failed && access("/var/mobile/.pjsup-cgdump", F_OK) == 0) {
    static int dumped;
    if (!dumped) {
      dumped = 1;
      FILE *vf = fopen("/var/mobile/.pjsup-cgdump.txt", "w");
      if (vf != NULL) {
        CGRect lb;
        lb.size.width = 0; lb.size.height = 0; lb.origin.x = 0; lb.origin.y = 0;
        { CGRect *rl_ = &lb; ((void (*)(CGRect *, id, SEL))objc_msgSend_stret)(rl_, layer, sel_registerName("bounds")); }
        fprintf(vf, "layer_bounds=%.0fx%.0f contents_scale=%.0f image=%lux%lu\n",
          (double)lb.size.width, (double)lb.size.height, (double)POCKET_RASTER_DENSITY,
          (unsigned long)g_gl_width, (unsigned long)g_gl_height);
        fclose(vf);
      }
      {
        char path[128];
        snprintf(path, sizeof path, "/var/mobile/.pjsup-cgimg-%dx%d.rgba",
          (int)g_gl_width, (int)g_gl_height);
        FILE *pf = fopen(path, "wb");
        if (pf != NULL) { fwrite(pb, 1, bytes, pf); fclose(pf); }
      }
    }
  }
  g_cg_cur ^= 1;
  return 1;
}

static void capture_frame_if_requested(void) {
  size_t length;
  uint8_t *pixels;

  if (access(POCKET_CAPTURE_REQUEST_PATH, F_OK) != 0) {
    return;
  }
  if (g_gl_width <= 0 || g_gl_height <= 0) {
    return;
  }
  length = (size_t)g_gl_width * (size_t)g_gl_height * 4U;
  pixels = (uint8_t *)malloc(length);
  if (pixels == NULL) {
    return;
  }
  glFinish();
  /* GL_RGBA + GL_UNSIGNED_BYTE is the one combination ES 1.1 always allows. */
  glReadPixels(0, 0, g_gl_width, g_gl_height, 0x1908U, 0x1401U, pixels);
  write_capture(pixels, length);
  free(pixels);
}

/*
 * Draw one frame through the GPU. Zero means fall back for good.
 *
 * `submitted_us` is set to the cost of walking the DrawList into GL, which is
 * the number that says whether there is headroom. The remaining time is
 * `presentRenderbuffer:` blocking until the next vsync — waiting, not working,
 * and it necessarily grows to fill the frame once the loop is display-synced.
 */
static int present_gl(unsigned long *submitted_us) {
  Class eagl = objc_getClass("EAGLContext");
  unsigned long started;
  if (!g_gl_ready || eagl == NULL) return 0;
  if (!cg_mode() && g_cg_view != NULL && g_cg_visible) {  /* GL 主路径:CG 备用藏起(一次性) */
    send_void_bool(g_cg_view, "setHidden:", YES);
    g_cg_visible = 0;
  }

  if (!send_bool_class_object(eagl, "setCurrentContext:", g_gl_context)) return 0;
  started = now_us();
  gl_bind_framebuffer(POCKET_GL_FRAMEBUFFER_OES, g_gl_framebuffer);
  if (!pocket_qjs_program_gl_render(g_program, g_gl_width, g_gl_height)) return 0;
  gl_bind_renderbuffer(POCKET_GL_RENDERBUFFER_OES, g_gl_renderbuffer);
  *submitted_us = now_us() - started;
  capture_frame_if_requested();
  if (cg_mode()) {                 /* 备用/对照:CG readback 上屏,跳过 GL 呈现 */
    if (present_cg()) { g_renderer = "gles1+cg"; return 1; }
    return 0;
  }
  return send_bool_uint(
    g_gl_context,
    "presentRenderbuffer:",
    POCKET_GL_RENDERBUFFER_OES
  ) ? 1 : 0;
}

static int boot_embedded_runtime(void) {
  size_t java_script_length = 0;
  size_t pack_length = 0;
  const uint8_t *java_script = getsectiondata(&_mh_execute_header, "__DATA", "__pocket_js", &java_script_length);
  const uint8_t *pack = getsectiondata(&_mh_execute_header, "__DATA", "__pocket_pak", &pack_length);

#ifdef POCKET_PACKAGE_RUNTIME
  /* No embedded sections: the game is the app bundle's app.pkb. */
  if (java_script == NULL || java_script_length == 0) {
    if (g_package_error[0] != '\0') {
      fail_runtime(g_package_error);
      return 0;
    }
    java_script = g_package.javascript;
    java_script_length = g_package.javascript_length;
    pack = g_package.pak;
    pack_length = g_package.pak_length;
  }
#endif

  /* The packager adds a C terminator for diagnostics; JS_Eval wants byte length. */
  if (java_script != NULL && java_script_length > 0 && java_script[java_script_length - 1] == 0) {
    java_script_length -= 1;
  }
  if (java_script == NULL || java_script_length == 0) {
    fail_runtime("Mach-O section __DATA,__pocket_js is missing or empty");
    return 0;
  }
  if (pack == NULL || pack_length == 0) {
    fail_runtime("Mach-O section __DATA,__pocket_pak is missing or empty");
    return 0;
  }
  if (!g_program) g_program = pocket_qjs_program_create();
  if (!g_program) { fail_runtime("native program allocation failed"); return 0; }
  if (!pocket_qjs_program_boot(g_program,
    (const char *)java_script,
    java_script_length,
    pack,
    pack_length,
    g_logical_w,
    g_logical_h,
#ifdef POCKET_PACKAGE_RUNTIME
    (uint32_t)g_package_density
#else
    POCKET_RASTER_DENSITY
#endif
  )) {
    fail_runtime(pocket_qjs_program_error(g_program));
    return 0;
  }

  g_state = POCKET_STATE_RUNNING;
  /*
   * GL comes up only after the core exists, because the backend allocates its
   * white texture and vertex buffer against the live Ui. Both halves must
   * succeed together or neither counts.
   */
  if (setup_gl(g_view)) {
    if (pocket_qjs_program_gl_initialize(g_program)) {
      g_renderer = cg_mode() ? "gles1+cg" : "gles1";
      copy_status_message("Running on OpenGL ES 1.1");
    } else {
      teardown_gl();
    }
  }
  if (!g_gl_ready) {
    fail_runtime("Required Retina OpenGL ES drawable is unavailable");
    return 0;
  }
  return 1;
}


/* iPad4 fork(2026-12-06): 视口/界面对账(自愈核心)。信号源 = g_view.bounds
 * (系统旋转会重排根视图,它是界面方向的真值);UIScreen.bounds 实测不可信 ——
 * 竖持直启时它持续报上一界面的横屏值(boot_logical=1024x768 实锤),按它建窗
 * 会挂到竖屏界面外 → 黑屏,且设备不动就永不自愈。对账动作 = 复刻系统旋转路径
 * 的等价操作:窗口/视图 setFrame 到视图实际 bounds + 引擎按新视口重启。
 * iOS 8+ 旋转无窗口 transform,就是 frame 换形 + 根视图重排,setFrame 等价。
 * STARTING 期也要跑(在 boot 前):否则第一帧按旧几何建 drawable 直接
 * "Required Retina drawable unavailable" 而死(实测 state=failed 黑屏)。 */
static void reconcile_viewport(void) {
  CGRect vb = {0.0f, 0.0f, 0.0f, 0.0f};
  int nw, nh;
  if (g_window == NULL || g_view == NULL) return;
  if (g_state != POCKET_STATE_RUNNING && g_state != POCKET_STATE_STARTING) return;
  ((void (*)(CGRect *, id, SEL))objc_msgSend_stret)(&vb, g_view, sel_registerName("bounds"));
  nw = (int)vb.size.width;
  nh = (int)vb.size.height;
  if (nw <= 0 || nh <= 0) return;
  if (nw == g_logical_w && nh == g_logical_h) return;   /* 含同形互换(左右/上下),无需动 */
  if (now_us() - g_last_rotate_reboot_us < 800000UL) return;
  g_last_rotate_reboot_us = now_us();
  ((void (*)(id, SEL, CGRect))objc_msgSend)(g_window, sel_registerName("setFrame:"), vb);
  ((void (*)(id, SEL, CGRect))objc_msgSend)(g_view, sel_registerName("setFrame:"), vb);
  if (g_cg_view != NULL) {
    ((void (*)(id, SEL, CGRect))objc_msgSend)(g_cg_view, sel_registerName("setFrame:"), vb);
  }
  g_logical_w = nw;
  g_logical_h = nh;
  g_content_frame = vb;
  if (g_state != POCKET_STATE_RUNNING) return;   /* STARTING:几何对齐即可,boot 由 tick 走 */
  /* 顺序要紧:teardown_gl 要在 program 存活时回收其 GL 资产,先 teardown 后
   * destroy;boot_embedded_runtime 会重建 program 并按新 g_logical 走 setup_gl */
  teardown_gl();
  pocket_qjs_program_destroy(g_program);
  g_program = NULL;
  (void)boot_embedded_runtime();   /* 失败时内部已 fail_runtime 落盘 */
}

static void pocket_tick(id self, SEL command, id timer) {
  PocketContactSnapshot snapshot;
  int completed_touch;
  int delivered_touch;
  int reported_action;
  unsigned long frame_started_us;
  unsigned long present_started_us;
  unsigned long finished_us;
  unsigned long submitted_us = 0;
  (void)self;
  (void)command;
  (void)timer;

  if (g_state == POCKET_STATE_STARTING) {
    reconcile_viewport();   /* boot 前对账:系统可能已把根视图重排到另一方向 */
    if (!boot_embedded_runtime()) {
      return;
    }
  }
  if (g_state != POCKET_STATE_RUNNING) {
    return;
  }

  /* 每 15 帧(~250ms)对账一次界面方向:启动期 bounds 滞后的自愈通道 */
  {
    static unsigned long reconcile_divider;
    reconcile_divider += 1UL;
    if (reconcile_divider % 15UL == 0UL) {
      reconcile_viewport();
    }
  }

  pocket_contacts_sample(&g_contacts, &snapshot, g_logical_w, g_logical_h,
    g_logical_w, g_logical_h);
  pocket_input_frame *frame_input = &snapshot.frame;
  delivered_touch = frame_input->contact_count > 0;
  frame_started_us = now_us();
  if (!pocket_qjs_program_advance(g_program, frame_input, 1)) {
    fail_runtime(pocket_qjs_program_error(g_program));
    return;
  }
  if (frame_input->contact_count) g_last_touch_hit = pocket_qjs_program_last_touch_hit(g_program);
  present_started_us = now_us();
  g_guest_frames += 1;
  {
    int index;
    for (index = 0; index < POCKET_TOUCH_SLOT_COUNT; index += 1) {
      PocketTouchSlot *slot = &g_touch_slots[index];
      if (slot->live) {
        slot->was_sent = 1;
      } else if (slot->ending) {
        /* The release-latched contact has now been delivered once. */
        slot->ending = 0;
        slot->was_sent = 0;
      }
    }
  }
  completed_touch = !delivered_touch && g_touch_awaiting_completion;
  if (completed_touch) {
    g_completed_touch_sequences += 1;
    g_touch_awaiting_completion = 0;
  }
  reported_action = pocket_qjs_program_action_sequence(g_program) != g_observed_action_sequence;
  g_observed_action_sequence = pocket_qjs_program_action_sequence(g_program);
  if (!present_gl(&submitted_us)) {
    teardown_gl();
    fail_runtime("OpenGL ES present failed");
    return;
  }
  finished_us = now_us();
  if (finished_us >= frame_started_us) {
    g_frame_us_total += present_started_us - frame_started_us;
    g_present_us_total += finished_us - present_started_us;
    g_submit_us_total += submitted_us;
    g_timed_frames += 1;
  }
  if (g_guest_frames == 1 || completed_touch || reported_action ||
      g_guest_frames - g_last_record_attempt_frame >= POCKET_STATUS_HEARTBEAT_FRAMES) {
    {
      unsigned long closed_at = now_us();
      if (g_window_start_us != 0 && closed_at > g_window_start_us) {
        g_window_frames = g_guest_frames - g_window_start_frame;
        g_window_us = closed_at - g_window_start_us;
      }
      g_window_start_us = closed_at;
      g_window_start_frame = g_guest_frames;
    }
    if (g_timed_frames > 0) {
      g_frame_us_mean = g_frame_us_total / g_timed_frames;
      g_present_us_mean = g_present_us_total / g_timed_frames;
      g_submit_us_mean = g_submit_us_total / g_timed_frames;
      g_frame_us_total = 0;
      g_present_us_total = 0;
      g_submit_us_total = 0;
      g_timed_frames = 0;
    }
    write_acceptance_record();
  }
}

static void pocket_draw_rect(id self, SEL command, CGRect rect) {
  CGContextRef context = current_graphics_context();
  CGRect bounds;
  (void)command;

  if (context == NULL) {
    if (g_state != POCKET_STATE_FAILED) {
      fail_runtime("UIKit did not expose a current graphics context");
    }
    return;
  }
  bounds = send_rect(self, "bounds");
  (void)rect;
  draw_status(context, bounds);
}

static PocketTouchSlot *touch_slot_for(id touch) {
  int index;
  if (touch == NULL) return NULL;
  for (index = 0; index < POCKET_TOUCH_SLOT_COUNT; index += 1) {
    PocketTouchSlot *slot = &g_touch_slots[index];
    if (slot->live && slot->touch == touch) return slot;
  }
  return NULL;
}

static void touch_slot_begin(PocketTouchSlot *slot, id touch, int x, int y) {
  if (!pocket_contact_event(&g_contacts, POCKET_TOUCH_DOWN, (int)(slot - g_touch_slots),
        (float)x, (float)y, g_logical_w, g_logical_h)) return;
  slot->touch = touch;
  slot->live = 1;
  if (touch_live_count() > g_touch_max_contacts) g_touch_max_contacts = touch_live_count();
  slot->ending = 0;
  slot->was_sent = 0;
  slot->x = x;
  slot->y = y;
  g_touch_x = x;
  g_touch_y = y;
  g_touch_sequences += 1;
  g_touch_awaiting_completion = 0;
}

static PocketTouchSlot *touch_slot_allocate(void) {
  int index;
  for (index = 0; index < POCKET_TOUCH_SLOT_COUNT; index += 1) {
    PocketTouchSlot *slot = &g_touch_slots[index];
    if (!slot->live && !slot->ending) return slot;
  }
  return NULL;
}

static void touch_slot_move(PocketTouchSlot *slot, int x, int y) {
  pocket_contact_event(&g_contacts, POCKET_TOUCH_MOVE, (int)(slot - g_touch_slots),
    (float)x, (float)y, g_logical_w, g_logical_h);
  slot->x = x;
  slot->y = y;
  g_touch_x = x;
  g_touch_y = y;
}

static void touch_slot_end(PocketTouchSlot *slot, int x, int y) {
  if (!slot->live) return;
  touch_slot_move(slot, x, y);
  pocket_contact_event(&g_contacts, POCKET_TOUCH_UP, (int)(slot - g_touch_slots),
    (float)x, (float)y, g_logical_w, g_logical_h);
  slot->touch = NULL;
  slot->live = 0;
  if (touch_live_count() == 0) {
    g_touch_awaiting_completion = 1;
  }
  if (slot->was_sent) {
    slot->ending = 0;
  } else {
    /* Keep a very short tap alive until at least one delivered guest frame. */
    slot->ending = 1;
  }
}

typedef void (*PocketTouchVisitor)(id self, id touch, int x, int y);

static void visit_touches(id self, id touches, PocketTouchVisitor visitor) {
  id array;
  unsigned long count;
  unsigned long index;
  if (touches == NULL) return;
  array = send_id(touches, "allObjects");
  if (array == NULL) return;
  count = send_ulong(array, "count");
  g_uikit_touch_events += count;
  for (index = 0; index < count; index += 1) {
    id touch = send_id_ulong(array, "objectAtIndex:", index);
    int x;
    int y;
    if (touch == NULL) continue;
    logical_touch_point(send_point_object(touch, "locationInView:", self), &x, &y);
    visitor(self, touch, x, y);
  }
}

static void visit_touch_began(id self, id touch, int x, int y) {
  PocketTouchSlot *slot;
  (void)self;
  if (touch_slot_for(touch) != NULL) return;
  slot = touch_slot_allocate();
  if (slot == NULL) return;
  touch_slot_begin(slot, touch, x, y);
}

static void visit_touch_moved(id self, id touch, int x, int y) {
  PocketTouchSlot *slot = touch_slot_for(touch);
  (void)self;
  if (slot != NULL) touch_slot_move(slot, x, y);
}

static void visit_touch_ended(id self, id touch, int x, int y) {
  PocketTouchSlot *slot = touch_slot_for(touch);
  (void)self;
  if (slot != NULL) touch_slot_end(slot, x, y);
}

static void visit_touch_cancelled(id self, id touch, int x, int y) {
  PocketTouchSlot *slot = touch_slot_for(touch);
  (void)self;
  if (!slot) return;
  pocket_contact_event(&g_contacts, POCKET_TOUCH_CANCEL, (int)(slot - g_touch_slots),
    (float)x, (float)y, g_logical_w, g_logical_h);
  memset(slot, 0, sizeof *slot);
}
static void pocket_touches_cancelled(id self, SEL command, id touches, id event) {
  (void)command; (void)event;
  visit_touches(self, touches, visit_touch_cancelled);
}

static void pocket_touches_began(
  id self,
  SEL command,
  id touches,
  id event
) {
  (void)command;
  (void)event;
  visit_touches(self, touches, visit_touch_began);
}

static void pocket_touches_moved(
  id self,
  SEL command,
  id touches,
  id event
) {
  (void)command;
  (void)event;
  visit_touches(self, touches, visit_touch_moved);
}

static void pocket_touches_ended(
  id self,
  SEL command,
  id touches,
  id event
) {
  (void)command;
  (void)event;
  visit_touches(self, touches, visit_touch_ended);
}

/*
 * Build an NSString without linking Foundation's constant symbols, which is
 * how the default run-loop mode is named. NSDefaultRunLoopMode is exactly
 * @"kCFRunLoopDefaultMode".
 */
static id run_loop_default_mode(void) {
  Class string_class = objc_getClass("NSString");
  if (string_class == NULL) {
    return NULL;
  }
  return ((id (*)(id, SEL, const char *))objc_msgSend)(
    (id)string_class,
    sel_registerName("stringWithUTF8String:"),
    "kCFRunLoopDefaultMode"
  );
}

/* Returns the retained display link. */
static id start_display_link(void) {
  Class link_class = objc_getClass("CADisplayLink");
  Class run_loop_class = objc_getClass("NSRunLoop");
  id link;
  id run_loop;
  id mode;

  if (link_class == NULL || run_loop_class == NULL) {
    return NULL;
  }
  if (!responds_to((id)link_class, "displayLinkWithTarget:selector:")) {
    return NULL;
  }
  link = ((id (*)(id, SEL, id, SEL))objc_msgSend)(
    (id)link_class,
    sel_registerName("displayLinkWithTarget:selector:"),
    g_view,
    sel_registerName("pocketJSTick:")
  );
  if (link == NULL) {
    return NULL;
  }
  run_loop = send_id((id)run_loop_class, "currentRunLoop");
  mode = run_loop_default_mode();
  if (run_loop == NULL || mode == NULL) {
    return NULL;
  }
  ((void (*)(id, SEL, id, id))objc_msgSend)(
    link,
    sel_registerName("addToRunLoop:forMode:"),
    run_loop,
    mode
  );
  /* Autoreleased by the class method; the run loop keeps it alive, and the
   * host retains it so `invalidate` still has a valid receiver at shutdown. */
  return send_id(link, "retain");
}

/* iPad4 fork(2026-12-06): rootVC 子类。旋转策略(设备实证修订):guest 的
 * SCREEN_W/H 在 import 期读一次,运行中热 resize 救不了布局 —— 所以转屏 =
 * 引擎按新视口整体重启(didRotate 里 teardown+reboot,黑场 <1s,guest 状态回到
 * 种子数据)。shouldAutorotate 恒 YES:系统在启动后把界面转向持机方向(修复
 * "启动继承了上一会话横屏方向"的实测问题),supportedInterfaceOrientations 返回
 * 全向(2|4|8|16)。iOS 32 位 BOOL 编码 "c",NSUInteger 编码 "L"。 */
static signed char pjsup_root_vc_should_autorotate(id self, SEL command) {
  (void)self; (void)command;
  return 1;
}
static unsigned long pjsup_root_vc_supported_orientations(id self, SEL command) {
  (void)self; (void)command;
  return 2ul | 4ul | 8ul | 16ul;
}

/* 旋转回调(iOS 10 在子类未实现 viewWillTransitionToSize 时仍走 legacy
 * will/didRotate 路径):重活在 didRotate —— 几何落定后按新 bounds 重启引擎。 */
static void pjsup_vc_will_rotate(id self, SEL command, long orientation, double duration) {
  (void)self; (void)command; (void)orientation; (void)duration;
}
static void pjsup_vc_did_rotate(id self, SEL command, long orientation) {
  (void)self; (void)command; (void)orientation;
  reconcile_viewport();
}

static void launch_application(id self, id application) {
  (void)self;
  Class window_class = objc_getClass("UIWindow");
  CGRect frame;
  CGRect window_frame;

  if (g_window != NULL) {
    return;
  }

#ifdef POCKET_KEEP_AWAKE
  /* A remote control must not auto-lock under the thumb: the idle timer is
   * the device's, and the app disables it for its own lifetime. */
  if (responds_to(application, "setIdleTimerDisabled:")) {
    send_void_bool(application, "setIdleTimerDisabled:", YES);
  }
#endif
  send_void_bool(application, "setStatusBarHidden:", YES);
  /*
   * The panel is portrait. A landscape plan (logical width > height) keeps
   * the window at the panel's own size and rotates the content view a
   * quarter turn about its centre — the home button ends up on the right.
   * UIKit inverts that transform for locationInView:, so touches arrive in
   * the view's own 480x320 space and the touch mapping below stays the same;
   * the CAEAGLLayer's drawable follows the view's bounds, so the GL path
   * gets exactly logical x density pixels either way.
   */
  /* iPad4 fork(2026-12-06,两轮实证): 窗口/视图一律直取 UIScreen.bounds ——
   * iOS 8+ 它跟随界面方向(横持 1024x768、竖持 768x1024);上游 iPod4/iOS 6 的
   * "恒竖屏 UIScreen + 竖形窗口 + 手动 quarter-turn"在此语义下双重旋转(横屏
   * 歪的根因,像素统计 row_std/col_std=9.5 实锤 GL 光栅本身是正的)。逻辑视口
   * 按 bounds 形状推导,guest 计划与 host 档案均声明两个方向,boot 哪个都合法;
   * 读不到屏幕时退回编译期 POCKET_LOGICAL_*(横屏形状)。 */
  {
    id screen = send_id((id)objc_getClass("UIScreen"), "mainScreen");
    CGRect screen_bounds = {0.0f, 0.0f, 0.0f, 0.0f};
    if (screen != NULL) {
      ((void (*)(CGRect *, id, SEL))objc_msgSend_stret)(
        &screen_bounds, screen, sel_registerName("bounds"));
    }
    if (screen_bounds.size.width > 0.0f && screen_bounds.size.height > 0.0f) {
      frame = screen_bounds;
    } else {
      frame.origin.x = 0.0f;
      frame.origin.y = 0.0f;
      frame.size.width = (float)POCKET_LOGICAL_WIDTH;
      frame.size.height = (float)POCKET_LOGICAL_HEIGHT;
    }
    g_logical_w = (int)frame.size.width;
    g_logical_h = (int)frame.size.height;
  }
  g_content_frame = frame;
  window_frame = frame;
  g_window = send_id_rect(send_id((id)window_class, "alloc"), "initWithFrame:", window_frame);
  g_view = send_id_rect(send_id(objc_getClass("PocketJSRuntimeView"), "alloc"), "initWithFrame:", frame);
  /* CG 备用呈现载体:纯 UIView(其 layer 是普通 CALayer,contents 语义与 Phase⑥
   * PocketJSApp 实线路由一致;EAGL 层对 CGImage contents 的合成语义有坑,不直接用)。 */
  g_cg_view = send_id_rect(send_id(objc_getClass("UIView"), "alloc"), "initWithFrame:", frame);
  if (g_cg_view != NULL) {
    objc_retain(g_cg_view);   /* MRC: 显式持有,防 autorelease 回收 */
    /* CG 备用视图只负责显示:关闭交互,让触摸穿透到下层 EAGL 视图
     * (2026-12-06 实测:不关则 CG 模式整层吞触摸,列表点不动)。 */
    send_void_bool(g_cg_view, "setUserInteractionEnabled:", NO);
  }

  if (g_window == NULL || g_view == NULL) {
    g_state = POCKET_STATE_FAILED;
    copy_status_message("UIKit could not create the PocketJS window");
    return;
  }
  /* (iPad4 fork 2026-12-06)上游在此对 g_view/g_cg_view 施加 quarter-turn 并把
   * 中心挪到竖形窗口中心。iOS 6 恒竖屏 UIScreen 语义下这是必需的补偿;
   * iOS 8+ 界面方向已随 plist 横屏,再转必歪 —— 呈现层一律不转,视图 frame
   * 直接等于窗口 bounds(见上方窗口 frame 的 fork 注)。 */

  if (POCKET_RASTER_DENSITY > 1) {
    id layer;
    if (!responds_to(g_view, "setContentScaleFactor:")) {
      g_state = POCKET_STATE_FAILED;
      copy_status_message("UIKit view cannot configure Retina scale");
      write_acceptance_record();
      return;
    }
    send_void_float(g_view, "setContentScaleFactor:", (float)POCKET_RASTER_DENSITY);
    layer = send_id(g_view, "layer");
    if (layer != NULL && responds_to(layer, "setContentsScale:")) {
      send_void_float(layer, "setContentsScale:", (float)POCKET_RASTER_DENSITY);
    }
  }

  if (POCKET_RASTER_DENSITY > 1 && responds_to(g_cg_view, "setContentScaleFactor:")) {
    send_void_float(g_cg_view, "setContentScaleFactor:", (float)POCKET_RASTER_DENSITY);
    { id cl = send_id(g_cg_view, "layer");
      if (cl != NULL && responds_to(cl, "setContentsScale:"))
        send_void_float(cl, "setContentsScale:", (float)POCKET_RASTER_DENSITY); }
  }
  { id cl0 = send_id(g_cg_view, "layer");
    if (cl0 != NULL) {
      /* contentsGravity=resize(kCAGravityResize): 图像拉伸填满 bounds,消除默认
       * aspect-fit 裁切(2026-12-06 实测默认 gravity 会把 2048 宽图压成 3/4 左侧)。
       * contentsScale 显式对齐 raster density,使 2048px 图 1:1 映射 1024pt 层。 */
      send_void_object(cl0, "setContentsGravity:", (id)send_id_string(cl0, "stringGravityResize"));
      send_void_float(cl0, "setContentsScale:", (float)POCKET_RASTER_DENSITY);
      send_void_float(cl0, "setRasterizationScale:", (float)POCKET_RASTER_DENSITY);
      /* 行序翻转交给合成器:readback 是 GL 底行优先,此前每帧 CPU 翻 25MB。
       * 层 transform 纵向镜像(anchor 居中,frame 不变)等价且零 CPU 成本。 */
      {
        CATransform3D flipv;
        flipv.m11 = 1.0f;  flipv.m12 = 0.0f;   flipv.m13 = 0.0f; flipv.m14 = 0.0f;
        flipv.m21 = 0.0f;  flipv.m22 = -1.0f;  flipv.m23 = 0.0f; flipv.m24 = 0.0f;
        flipv.m31 = 0.0f;  flipv.m32 = 0.0f;   flipv.m33 = 1.0f; flipv.m34 = 0.0f;
        flipv.m41 = 0.0f;  flipv.m42 = 0.0f;   flipv.m43 = 0.0f; flipv.m44 = 1.0f;
        ((void (*)(id, SEL, CATransform3D))objc_msgSend)(
          cl0, sel_registerName("setTransform:"), flipv);
      }
    }
  }
  { /* 不透明黑底:CG 模式遮住下层 EAGL 内容,防闪 */
    id black = send_id(send_id(objc_getClass("UIColor"), "alloc"), "initWithWhite:alpha:");
    if (black != NULL) { send_void_float(black, "initWithWhite:alpha:", 0.0f); }
    id bg = send_id(send_id(objc_getClass("UIColor"), "alloc"), "initWithRed:green:blue:alpha:");
    if (bg != NULL) {
      ((void (*)(id, SEL, float, float, float, float))objc_msgSend)(bg, sel_registerName("initWithRed:green:blue:alpha:"), 0.0f, 0.0f, 0.0f, 1.0f);
      send_void_object(g_cg_view, "setBackgroundColor:", bg);
    }
    (void)black;
  }
  send_void_bool(g_cg_view, "setHidden:", YES);   /* 默认 GL 主路径,CG 备用默认隐藏 */
  { id wl = send_id(g_window, "layer");
    if (wl != NULL) {
      send_void_object(wl, "setContentsGravity:", make_nsstring("resize"));
      send_void_float(wl, "setContentsScale:", (float)POCKET_RASTER_DENSITY);
      send_void_bool(wl, "setMasksToBounds:", YES);
    }
  }

  g_state = POCKET_STATE_STARTING;
  copy_status_message("Starting embedded demo");
  write_acceptance_record();
  if (responds_to(g_view, "setMultipleTouchEnabled:")) {
    send_void_bool(g_view, "setMultipleTouchEnabled:", YES);
  }
  send_void_object(g_window, "addSubview:", g_view);
  send_void_object(g_window, "addSubview:", g_cg_view);   /* CG 备用视图(默认隐藏) */
  /* iOS 10 fork(ipad4-dev, 2026-12-06): UIApplicationMain 启动收尾要求 key window
   * 有 rootViewController,否则抛 NSInternalInconsistencyException → SIGABRT
   * (设备实测,栈在 main → UIKit → Foundation 异常通道)。子类冻结旋转(见
   * pjsup_root_vc_should_autorotate 注),类对惰性注册一次。 */
  {
    Class vc_cls = objc_getClass("PocketJSRootViewController");
    if (vc_cls == NULL) {
      vc_cls = objc_allocateClassPair(objc_getClass("UIViewController"),
        "PocketJSRootViewController", 0);
      if (vc_cls != NULL) {
        class_addMethod(vc_cls, sel_registerName("shouldAutorotate"),
          (void *)pjsup_root_vc_should_autorotate, "c@:");
        class_addMethod(vc_cls, sel_registerName("supportedInterfaceOrientations"),
          (void *)pjsup_root_vc_supported_orientations, "L@:");
        class_addMethod(vc_cls, sel_registerName("willRotateToInterfaceOrientation:duration:"),
          (void *)pjsup_vc_will_rotate, "v@:id");
        class_addMethod(vc_cls, sel_registerName("didRotateFromInterfaceOrientation:"),
          (void *)pjsup_vc_did_rotate, "v@:i");
        objc_registerClassPair(vc_cls);
      }
    }
    id vc = (vc_cls != NULL)
      ? send_id(send_id(vc_cls, "alloc"), "init")
      : send_id(send_id(objc_getClass("UIViewController"), "alloc"), "init");
    send_void_object(vc, "setView:", g_view);
    send_void_object(g_window, "setRootViewController:", vc);
  }
  send_void(g_window, "makeKeyAndVisible");
  send_void(g_view, "setNeedsDisplay");

  g_timer = start_display_link();
  g_clock = "displaylink";
  if (g_timer == NULL) {
    fail_runtime("UIKit could not schedule the 60 Hz runtime timer");
  }
}

static BOOL pocket_application_did_finish_launching_with_options(
  id self,
  SEL command,
  id application,
  id options
) {
  (void)command;
  (void)options;
  launch_application(self, application);
  return g_window == NULL ? NO : YES;
}

static void terminate_application(void) {
  if (g_state == POCKET_STATE_TERMINATED) {
    return;
  }
  stop_timer();
  g_state = POCKET_STATE_TERMINATED;
  copy_status_message("Application terminated");
  write_acceptance_record();
  teardown_gl();
  pocket_qjs_program_destroy(g_program);
  g_program = NULL;
}

static void pocket_application_will_terminate_with_application(
  id self,
  SEL command,
  id application
) {
  (void)self;
  (void)command;
  (void)application;
  terminate_application();
}

static Class register_view_class(void) {
  Class cls = objc_allocateClassPair(objc_getClass("UIView"), "PocketJSRuntimeView", 0);
  BOOL methods_added;
  if (cls == NULL) {
    return objc_getClass("PocketJSRuntimeView");
  }
  methods_added = class_addMethod(
      cls,
      sel_registerName("drawRect:"),
      (void (*)(void))pocket_draw_rect,
      "v@:{CGRect={CGPoint=ff}{CGSize=ff}}"
    ) &&
    class_addMethod(
      cls,
      sel_registerName("touchesBegan:withEvent:"),
      (void (*)(void))pocket_touches_began,
      "v@:@@"
    ) &&
    class_addMethod(
      cls,
      sel_registerName("touchesMoved:withEvent:"),
      (void (*)(void))pocket_touches_moved,
      "v@:@@"
    ) &&
    class_addMethod(
      cls,
      sel_registerName("touchesEnded:withEvent:"),
      (void (*)(void))pocket_touches_ended,
      "v@:@@"
    ) &&
    class_addMethod(
      cls,
      sel_registerName("touchesCancelled:withEvent:"),
      (void (*)(void))pocket_touches_cancelled,
      "v@:@@"
    ) &&
    class_addMethod(
      cls,
      sel_registerName("pocketJSTick:"),
      (void (*)(void))pocket_tick,
      "v@:@"
    );
  if (!methods_added) {
    return NULL;
  }
  Class meta = object_getClass((id)cls);
  if (!meta || !class_addMethod(meta, sel_registerName("layerClass"),
      (void (*)(void))pocket_layer_class, "#@:")) return NULL;
  objc_registerClassPair(cls);
  return cls;
}

static Class register_delegate_class(void) {
  Class cls = objc_allocateClassPair(objc_getClass("NSObject"), "PocketJSRuntimeDelegate", 0);
  BOOL methods_added;
  if (cls == NULL) {
    return objc_getClass("PocketJSRuntimeDelegate");
  }
  methods_added = class_addMethod(
      cls,
      sel_registerName("application:didFinishLaunchingWithOptions:"),
      (void (*)(void))pocket_application_did_finish_launching_with_options,
      "c@:@@"
    ) &&
    class_addMethod(
      cls,
      sel_registerName("applicationWillTerminate:"),
      (void (*)(void))pocket_application_will_terminate_with_application,
      "v@:@"
    );
  if (!methods_added) {
    return NULL;
  }
  objc_registerClassPair(cls);
  return cls;
}

int main(int argc, char **argv) {
  id pool;
  id delegate_name;
  Class string_class;

  if (register_view_class() == NULL || register_delegate_class() == NULL) {
    return 2;
  }
#ifdef POCKET_PACKAGE_RUNTIME
  load_bundle_package(argc > 0 ? argv[0] : NULL);
#endif

  pool = send_id(send_id((id)objc_getClass("NSAutoreleasePool"), "alloc"), "init");
  string_class = objc_getClass("NSString");
  delegate_name = send_id_object(
    (id)string_class,
    "stringWithUTF8String:",
    (id)"PocketJSRuntimeDelegate"
  );

  {
    int result = UIApplicationMain(argc, argv, NULL, delegate_name);
    send_void(pool, "release");
    return result;
  }
}
