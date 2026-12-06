(() => {
  // framework/src/scheduler-polyfill.ts
  if (typeof globalThis.queueMicrotask !== "function") {
    globalThis.queueMicrotask = (fn) => {
      Promise.resolve().then(fn);
    };
  }
  if (typeof globalThis.setTimeout !== "function") {
    globalThis.setTimeout = (fn) => {
      queueMicrotask(fn);
      return 0;
    };
  }
  if (typeof globalThis.clearTimeout !== "function") {
    globalThis.clearTimeout = () => {};
  }
  if (typeof globalThis.console !== "object") {
    globalThis.console = {
      log() {},
      warn() {},
      error() {}
    };
  }

  // contracts/spec/binding-generation.ts
  var POCKET_BINDING_GENERATION = 12;

  // contracts/spec/spec.ts
  var SCREEN_W = 480;
  var SCREEN_H = 272;
  var NODE_TYPE = {
    view: 0,
    text: 1,
    image: 2
  };
  var ROOT_ID = 1;
  var STYLE_ID_NONE = -1;
  var PROP = {
    width: 1,
    height: 2,
    minW: 3,
    minH: 4,
    maxW: 5,
    maxH: 6,
    paddingT: 8,
    paddingR: 9,
    paddingB: 10,
    paddingL: 11,
    marginT: 12,
    marginR: 13,
    marginB: 14,
    marginL: 15,
    gap: 16,
    flexDir: 17,
    justify: 18,
    align: 19,
    grow: 20,
    shrink: 21,
    basis: 22,
    flexWrap: 23,
    posType: 24,
    insetT: 25,
    insetR: 26,
    insetB: 27,
    insetL: 28,
    display: 29,
    overflow: 30,
    zIndex: 31,
    hitPass: 32,
    contain: 33,
    bgColor: 64,
    gradFrom: 65,
    gradTo: 66,
    gradDir: 67,
    radius: 68,
    opacity: 69,
    borderColor: 70,
    borderWidth: 71,
    shadow: 72,
    bevelOuterLight: 77,
    bevelOuterDark: 78,
    bevelInnerLight: 79,
    bevelInnerDark: 80,
    bevelWidth: 81,
    gradVia: 82,
    gradViaPos: 83,
    cursor: 84,
    textColor: 96,
    fontSlot: 97,
    textAlign: 98,
    lineHeight: 99,
    tracking: 100,
    textWrap: 101,
    translateX: 128,
    translateY: 129,
    scale: 130,
    rotate: 131,
    scaleX: 132,
    scaleY: 133,
    originX: 134,
    originY: 135,
    rotateX: 136,
    rotateY: 137,
    translateZ: 138,
    perspective: 139,
    arcStart: 140,
    arcSweep: 141,
    arcWidth: 142,
    skewX: 143
  };
  var ANIMATABLE = ["width", "height", "paddingT", "paddingR", "paddingB", "paddingL", "marginT", "marginR", "marginB", "marginL", "gap", "basis", "insetT", "insetR", "insetB", "insetL", "bgColor", "gradFrom", "gradTo", "radius", "opacity", "borderColor", "borderWidth", "textColor", "lineHeight", "tracking", "translateX", "translateY", "scale", "rotate", "scaleX", "scaleY", "rotateX", "rotateY", "translateZ", "arcStart", "arcSweep", "arcWidth", "skewX"];
  function animBit(prop) {
    return ANIMATABLE.indexOf(prop);
  }
  var VALUE_KIND = {
    f32: 0,
    color: 1,
    int: 2
  };
  var PROP_VALUE_KIND = {
    width: VALUE_KIND.f32,
    height: VALUE_KIND.f32,
    minW: VALUE_KIND.f32,
    minH: VALUE_KIND.f32,
    maxW: VALUE_KIND.f32,
    maxH: VALUE_KIND.f32,
    paddingT: VALUE_KIND.f32,
    paddingR: VALUE_KIND.f32,
    paddingB: VALUE_KIND.f32,
    paddingL: VALUE_KIND.f32,
    marginT: VALUE_KIND.f32,
    marginR: VALUE_KIND.f32,
    marginB: VALUE_KIND.f32,
    marginL: VALUE_KIND.f32,
    gap: VALUE_KIND.f32,
    flexDir: VALUE_KIND.int,
    justify: VALUE_KIND.int,
    align: VALUE_KIND.int,
    grow: VALUE_KIND.f32,
    shrink: VALUE_KIND.f32,
    basis: VALUE_KIND.f32,
    flexWrap: VALUE_KIND.int,
    posType: VALUE_KIND.int,
    insetT: VALUE_KIND.f32,
    insetR: VALUE_KIND.f32,
    insetB: VALUE_KIND.f32,
    insetL: VALUE_KIND.f32,
    display: VALUE_KIND.int,
    overflow: VALUE_KIND.int,
    zIndex: VALUE_KIND.int,
    hitPass: VALUE_KIND.int,
    contain: VALUE_KIND.int,
    bgColor: VALUE_KIND.color,
    gradFrom: VALUE_KIND.color,
    gradTo: VALUE_KIND.color,
    gradDir: VALUE_KIND.int,
    radius: VALUE_KIND.f32,
    opacity: VALUE_KIND.f32,
    borderColor: VALUE_KIND.color,
    borderWidth: VALUE_KIND.f32,
    shadow: VALUE_KIND.int,
    bevelOuterLight: VALUE_KIND.color,
    bevelOuterDark: VALUE_KIND.color,
    bevelInnerLight: VALUE_KIND.color,
    bevelInnerDark: VALUE_KIND.color,
    bevelWidth: VALUE_KIND.f32,
    gradVia: VALUE_KIND.color,
    gradViaPos: VALUE_KIND.f32,
    cursor: VALUE_KIND.int,
    textColor: VALUE_KIND.color,
    fontSlot: VALUE_KIND.int,
    textAlign: VALUE_KIND.int,
    lineHeight: VALUE_KIND.f32,
    tracking: VALUE_KIND.f32,
    textWrap: VALUE_KIND.int,
    translateX: VALUE_KIND.f32,
    translateY: VALUE_KIND.f32,
    scale: VALUE_KIND.f32,
    rotate: VALUE_KIND.f32,
    scaleX: VALUE_KIND.f32,
    scaleY: VALUE_KIND.f32,
    originX: VALUE_KIND.f32,
    originY: VALUE_KIND.f32,
    rotateX: VALUE_KIND.f32,
    rotateY: VALUE_KIND.f32,
    translateZ: VALUE_KIND.f32,
    perspective: VALUE_KIND.f32,
    arcStart: VALUE_KIND.f32,
    arcSweep: VALUE_KIND.f32,
    arcWidth: VALUE_KIND.f32,
    skewX: VALUE_KIND.f32
  };
  var ENUMS = {
    FlexDir: {
      Row: 0,
      Col: 1
    },
    Cursor: {
      Inherit: 0,
      Default: 1,
      Pointer: 2,
      Text: 3,
      NotAllowed: 4
    },
    Justify: {
      Start: 0,
      Center: 1,
      End: 2,
      Between: 3,
      Around: 4
    },
    Align: {
      Start: 0,
      Center: 1,
      End: 2,
      Stretch: 3
    },
    PosType: {
      Relative: 0,
      Absolute: 1
    },
    Display: {
      Flex: 0,
      None: 1
    },
    Overflow: {
      Visible: 0,
      Hidden: 1
    },
    Contain: {
      None: 0,
      Strict: 1,
      Baked: 2
    },
    TextAlign: {
      Left: 0,
      Center: 1,
      Right: 2
    },
    GradDir: {
      ToTop: 0,
      ToBottom: 1,
      ToLeft: 2,
      ToRight: 3
    },
    Easing: {
      Linear: 0,
      EaseIn: 1,
      EaseOut: 2,
      EaseInOut: 3,
      OutBack: 4,
      Spring: 5,
      SpringBouncy: 6,
      CubicBezier: 7
    }
  };
  var PSM = {
    PSM_5650: 0,
    PSM_4444: 2,
    PSM_8888: 3,
    PSM_T8: 5
  };
  var IMG_FLAG_RLE = 1 << 0;
  var IMG_FLAG_LINEAR = 1 << 1;
  var TILESET_FLAG_RLE = 1 << 0;
  var TILESET_FLAG_LINEAR = 1 << 1;
  var SVC_IMG_MAX_BYTES = 128 * 1024;
  var STREAM_FLAG_ENDED = 1 << 0;
  var WIRE_MAX_PAYLOAD = 256 * 1024;
  var WIRE_SLOT_FLAG_RLE = 1 << 0;
  var WIRE_MARK_FLAG_ENDED = 1 << 0;
  var STYLE_VARIANT_BASE = 1 << 0;
  var STYLE_VARIANT_FOCUS = 1 << 1;
  var STYLE_VARIANT_ACTIVE = 1 << 2;
  var STYLE_HAS_TRANSITION = 1 << 3;
  var STYLE_HAS_ANIMATION = 1 << 4;
  var STYLE_VARIANT_HOVER = 1 << 5;
  var ANIM_FILL_BACKWARDS = 1 << 0;
  var ANIM_FILL_FORWARDS = 1 << 1;
  function abgr(r, g, b, a = 255) {
    return ((a & 255) << 24 | (b & 255) << 16 | (g & 255) << 8 | r & 255) >>> 0;
  }
  var FONT_MAGIC = 1095123780;
  var FONT_HEADER_SIZE = 16;
  var FONT_CMAP_ENTRY_SIZE = 8;
  var FONT_FLAG_BOLD = 1 << 0;
  var PAK_MAGIC = 1263551300;
  var PAK_VERSION = 1;
  var PAK_HEADER_SIZE = 32;
  var PAK_ENTRY_SIZE = 24;
  var BTN = {
    SELECT: 1,
    START: 8,
    UP: 16,
    RIGHT: 32,
    DOWN: 64,
    LEFT: 128,
    LTRIGGER: 256,
    RTRIGGER: 512,
    ZL: 1024,
    ZR: 2048,
    TRIANGLE: 4096,
    CIRCLE: 8192,
    CROSS: 16384,
    SQUARE: 32768
  };
  var ANALOG_CENTER = 32896;
  var FIXED_DT = 1 / 60;

  // framework/src/host.ts
  function hostViewport(ops) {
    return ops.__viewport ?? null;
  }
  var viewportListeners = new Set;
  function publishViewport(w, h) {
    for (const listener of [...viewportListeners])
      listener(w, h);
  }
  var current = null;
  function embeddedBuildHostContract() {
    const target = "ipad4-dev";
    const hostAbi = 12;
    if (hostAbi !== POCKET_BINDING_GENERATION)
      throw new Error(`PocketJS: bundle binding generation ${hostAbi} is unsupported; rebuild for ${POCKET_BINDING_GENERATION}`);
    return target ? {
      target,
      hostAbi
    } : null;
  }
  function assertNativeHostContract(ops, expected = embeddedBuildHostContract()) {
    const baked = 60;
    const declared = ops.__tickHz ?? 60;
    if (declared !== baked) {
      throw new Error(ops.__tickHz === undefined ? `PocketJS: this bundle bakes ${baked} Hz virtual time but the host declares no ui.__tickHz, ` + "which means the 60 Hz default — declare the rate before mount and drive the surface at it " + "(pocket_apple set_tick_rate before eval_bundle; PocketSurfaceView.tickRate)" : `PocketJS: tick-rate mismatch (bundle baked at ${baked} Hz, host drives ${declared} Hz) — ` + "a bundle only runs correctly at the rate it was built with (`--hz`), like glyphs at their density");
    }
    if (expected && expected.hostAbi !== POCKET_BINDING_GENERATION) {
      throw new Error(`PocketJS: native host ABI mismatch (bundle binding generation ${expected.hostAbi} is unsupported; rebuild for ${POCKET_BINDING_GENERATION})`);
    }
    if (ops.__hostAbi !== POCKET_BINDING_GENERATION) {
      throw new Error(`PocketJS: native host ABI mismatch (bundle=${POCKET_BINDING_GENERATION}, host=${ops.__hostAbi ?? "missing"}); rebuild the native host`);
    }
    if (!expected)
      return;
    if (typeof ops.__host !== "string") {
      throw new Error(`PocketJS: this bundle targets "${expected.target}" but the native host predates platform ` + "contracts — add __host/__hostAbi to its ui namespace (see framework/src/host.ts HostOps)");
    }
  }
  function detectHost(injected) {
    const native = globalThis.ui;
    const nativeMarked = native !== undefined && (typeof native.__host === "string" || native.__textures !== undefined);
    if (injected) {
      if (native !== undefined && injected === native && nativeMarked) {
        assertNativeHostContract(native);
        return {
          ops: injected,
          kind: "native",
          target: native.__host ?? "unknown",
          strict: false
        };
      }
      return {
        ops: injected,
        kind: "injected",
        target: injected.__host ?? "injected",
        strict: true
      };
    }
    if (native !== undefined && nativeMarked) {
      assertNativeHostContract(native);
      return {
        ops: native,
        kind: "native",
        target: native.__host ?? "unknown",
        strict: false
      };
    }
    if (native) {
      return {
        ops: native,
        kind: "injected",
        target: "injected",
        strict: true
      };
    }
    throw new Error("PocketJS: no host — pass HostOps to render() (web/test) or run under a native runtime (globalThis.ui)");
  }
  function installHost(host) {
    current = host;
  }
  function getHost() {
    if (!current) {
      throw new Error("PocketJS: host not installed — call render() first");
    }
    return current;
  }
  function getOps() {
    return getHost().ops;
  }
  function peekOps() {
    return current?.ops ?? null;
  }
  var APP_ACTION_NAME = /^[a-z][a-z0-9_.-]{0,62}$/;
  function reportAppAction(name, value) {
    if (!APP_ACTION_NAME.test(name)) {
      throw new Error("PocketJS: app action names must start with a lowercase letter and contain only a-z, 0-9, _, . or -");
    }
    if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647) {
      throw new Error("PocketJS: app action values must be signed 32-bit integers");
    }
    getOps().__reportAppAction?.(name, value);
  }
  function installFrameHandler(fn) {
    globalThis.frame = fn;
  }
  function installResizeViewportHook(resizeViewport) {
    const globals = globalThis;
    const previous = globals.__pocketResizeViewport;
    const hook = (width, height) => resizeViewport(width, height);
    globals.__pocketResizeViewport = hook;
    return () => {
      if (globals.__pocketResizeViewport !== hook)
        return;
      if (previous)
        globals.__pocketResizeViewport = previous;
      else
        delete globals.__pocketResizeViewport;
    };
  }
  function parseHexColor(s) {
    let hex = s.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = [...hex].map((character) => character + character).join("");
    }
    if (hex.length !== 6 && hex.length !== 8) {
      throw new Error(`PocketJS: bad color '${s}' (expected #rgb/#rgba/#rrggbb/#rrggbbaa)`);
    }
    if (!/^[0-9a-fA-F]+$/.test(hex))
      throw new Error(`PocketJS: bad color '${s}'`);
    const n = parseInt(hex, 16);
    if (hex.length === 6) {
      return abgr(n >>> 16 & 255, n >>> 8 & 255, n & 255, 255);
    }
    return abgr(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  }
  function encodePropValue(prop, value) {
    const kind = PROP_VALUE_KIND[prop];
    if (typeof value === "string") {
      if (kind === VALUE_KIND.color)
        return parseHexColor(value);
      const n = Number(value);
      if (Number.isNaN(n)) {
        throw new Error(`PocketJS: non-numeric value '${value}' for prop '${prop}'`);
      }
      value = n;
    }
    if (kind === VALUE_KIND.color || kind === VALUE_KIND.int)
      return value >>> 0;
    return value;
  }

  // framework/src/clock.ts
  var TICKS_PER_SECOND = validTickHz(60);
  function validTickHz(hz) {
    if (!Number.isInteger(hz) || hz < 1 || hz > 240) {
      throw new Error(`PocketJS: __POCKET_TICK_HZ__ must be an integer from 1 through 240, got ${hz}`);
    }
    return hz;
  }
  var VALID_HZ = divisorsOf(TICKS_PER_SECOND);
  function divisorsOf(n) {
    const out = [];
    for (let d = 1;d <= n; d++) {
      if (n % d === 0)
        out.push(d);
    }
    return out;
  }
  var hz = TICKS_PER_SECOND;
  var frame = -1;
  var timerSeq = 0;
  var timers = [];
  var nextDue = Infinity;
  function normalizeHz(raw) {
    if (!Number.isFinite(raw) || raw <= 0)
      return TICKS_PER_SECOND;
    let best = VALID_HZ[0];
    for (const v of VALID_HZ) {
      if (Math.abs(v - raw) < Math.abs(best - raw))
        best = v;
    }
    return best;
  }
  function simulationHz() {
    return hz;
  }
  function ticksPerFrame() {
    return TICKS_PER_SECOND / hz;
  }
  function virtualFrame() {
    return frame < 0 ? 0 : frame;
  }
  function virtualNow() {
    return virtualFrame() / hz;
  }
  function after(seconds, cb) {
    const t = {
      at: virtualFrame() + Math.max(1, Math.round(seconds * hz)),
      seq: timerSeq++,
      cb
    };
    timers.push(t);
    if (t.at < nextDue)
      nextDue = t.at;
    return () => {
      const i = timers.indexOf(t);
      if (i >= 0)
        timers.splice(i, 1);
    };
  }
  function resetClock() {
    const raw = globalThis.__simHz;
    hz = typeof raw === "number" ? normalizeHz(raw) : TICKS_PER_SECOND;
    frame = -1;
    timers = [];
    nextDue = Infinity;
    timerSeq = 0;
  }
  function __advanceClock() {
    frame = frame < 0 ? 0 : frame + 1;
    if (timers.length === 0 || frame < nextDue)
      return;
    const due = timers.filter((t) => t.at <= frame).sort((a, b) => a.at - b.at || a.seq - b.seq);
    if (due.length > 0)
      timers = timers.filter((t) => t.at > frame);
    nextDue = Infinity;
    for (const t of timers)
      if (t.at < nextDue)
        nextDue = t.at;
    for (const t of due)
      t.cb();
  }

  // node_modules/solid-js/dist/solid.js
  var IS_DEV = false;
  var equalFn = (a, b) => a === b;
  var $PROXY = Symbol("solid-proxy");
  var $TRACK = Symbol("solid-track");
  var $DEVCOMP = Symbol("solid-dev-component");
  var signalOptions = {
    equals: equalFn
  };
  var ERROR = null;
  var runEffects = runQueue;
  var STALE = 1;
  var PENDING = 2;
  var UNOWNED = {
    owned: null,
    cleanups: null,
    context: null,
    owner: null
  };
  var Owner = null;
  var Transition = null;
  var Scheduler = null;
  var ExternalSourceConfig = null;
  var Listener = null;
  var Updates = null;
  var Effects = null;
  var ExecCount = 0;
  function createSignal(value, options) {
    options = options ? Object.assign({}, signalOptions, options) : signalOptions;
    const s = {
      value,
      observers: null,
      observerSlots: null,
      comparator: options.equals || undefined
    };
    const setter = (value) => {
      if (typeof value === "function") {
        if (Transition && Transition.running && Transition.sources.has(s))
          value = value(s.tValue);
        else
          value = value(s.value);
      }
      return writeSignal(s, value);
    };
    return [readSignal.bind(s), setter];
  }
  function createRenderEffect(fn, value, options) {
    const c = createComputation(fn, value, false, STALE);
    if (Scheduler && Transition && Transition.running)
      Updates.push(c);
    else
      updateComputation(c);
  }
  function createMemo(fn, value, options) {
    options = options ? Object.assign({}, signalOptions, options) : signalOptions;
    const c = createComputation(fn, value, true, 0);
    c.observers = null;
    c.observerSlots = null;
    c.comparator = options.equals || undefined;
    if (Scheduler && Transition && Transition.running) {
      c.tState = STALE;
      Updates.push(c);
    } else
      updateComputation(c);
    return readSignal.bind(c);
  }
  function batch(fn) {
    return runUpdates(fn, false);
  }
  function untrack(fn) {
    if (!ExternalSourceConfig && Listener === null)
      return fn();
    const listener = Listener;
    Listener = null;
    try {
      if (ExternalSourceConfig)
        return ExternalSourceConfig.untrack(fn);
      return fn();
    } finally {
      Listener = listener;
    }
  }
  function onCleanup(fn) {
    if (Owner === null)
      ;
    else if (Owner.cleanups === null)
      Owner.cleanups = [fn];
    else
      Owner.cleanups.push(fn);
    return fn;
  }
  function startTransition(fn) {
    if (Transition && Transition.running) {
      fn();
      return Transition.done;
    }
    const l = Listener;
    const o = Owner;
    return Promise.resolve().then(() => {
      Listener = l;
      Owner = o;
      let t;
      if (Scheduler || SuspenseContext) {
        t = Transition || (Transition = {
          sources: new Set,
          effects: [],
          promises: new Set,
          disposed: new Set,
          queue: new Set,
          running: true
        });
        t.done || (t.done = new Promise((res) => t.resolve = res));
        t.running = true;
      }
      runUpdates(fn, false);
      Listener = Owner = null;
      return t ? t.done : undefined;
    });
  }
  var [transPending, setTransPending] = /* @__PURE__ */ createSignal(false);
  function createContext(defaultValue, options) {
    const id = Symbol("context");
    return {
      id,
      Provider: createProvider(id),
      defaultValue
    };
  }
  function children(fn) {
    const children = createMemo(fn);
    const memo = createMemo(() => resolveChildren(children()));
    memo.toArray = () => {
      const c = memo();
      return Array.isArray(c) ? c : c != null ? [c] : [];
    };
    return memo;
  }
  var SuspenseContext;
  function readSignal() {
    const runningTransition = Transition && Transition.running;
    if (this.sources && (runningTransition ? this.tState : this.state)) {
      if ((runningTransition ? this.tState : this.state) === STALE)
        updateComputation(this);
      else {
        const updates = Updates;
        Updates = null;
        runUpdates(() => lookUpstream(this), false);
        Updates = updates;
      }
    }
    if (Listener) {
      const observers = this.observers;
      if (!observers || observers[observers.length - 1] !== Listener) {
        const sSlot = observers ? observers.length : 0;
        if (!Listener.sources) {
          Listener.sources = [this];
          Listener.sourceSlots = [sSlot];
        } else {
          Listener.sources.push(this);
          Listener.sourceSlots.push(sSlot);
        }
        if (!observers) {
          this.observers = [Listener];
          this.observerSlots = [Listener.sources.length - 1];
        } else {
          observers.push(Listener);
          this.observerSlots.push(Listener.sources.length - 1);
        }
      }
    }
    if (runningTransition && Transition.sources.has(this))
      return this.tValue;
    return this.value;
  }
  function writeSignal(node, value, isComp) {
    let current = Transition && Transition.running && Transition.sources.has(node) ? node.tValue : node.value;
    if (!node.comparator || !node.comparator(current, value)) {
      if (Transition) {
        const TransitionRunning = Transition.running;
        if (TransitionRunning || !isComp && Transition.sources.has(node)) {
          Transition.sources.add(node);
          node.tValue = value;
        }
        if (!TransitionRunning)
          node.value = value;
      } else
        node.value = value;
      if (node.observers && node.observers.length) {
        runUpdates(() => {
          for (let i = 0;i < node.observers.length; i += 1) {
            const o = node.observers[i];
            const TransitionRunning = Transition && Transition.running;
            if (TransitionRunning && Transition.disposed.has(o))
              continue;
            if (TransitionRunning ? !o.tState : !o.state) {
              if (o.pure)
                Updates.push(o);
              else
                Effects.push(o);
              if (o.observers)
                markDownstream(o);
            }
            if (!TransitionRunning)
              o.state = STALE;
            else
              o.tState = STALE;
          }
          if (Updates.length > 1e6) {
            Updates = [];
            if (IS_DEV)
              ;
            throw new Error;
          }
        }, false);
      }
    }
    return value;
  }
  function updateComputation(node) {
    if (!node.fn)
      return;
    cleanNode(node);
    const time = ExecCount;
    runComputation(node, Transition && Transition.running && Transition.sources.has(node) ? node.tValue : node.value, time);
    if (Transition && !Transition.running && Transition.sources.has(node)) {
      queueMicrotask(() => {
        runUpdates(() => {
          Transition && (Transition.running = true);
          Listener = Owner = node;
          runComputation(node, node.tValue, time);
          Listener = Owner = null;
        }, false);
      });
    }
  }
  function runComputation(node, value, time) {
    let nextValue;
    const owner = Owner, listener = Listener;
    Listener = Owner = node;
    try {
      nextValue = node.fn(value);
    } catch (err) {
      if (node.pure) {
        if (Transition && Transition.running) {
          node.tState = STALE;
          node.tOwned && node.tOwned.forEach(cleanNode);
          node.tOwned = undefined;
        } else {
          node.state = STALE;
          node.owned && node.owned.forEach(cleanNode);
          node.owned = null;
        }
      }
      node.updatedAt = time + 1;
      return handleError(err);
    } finally {
      Listener = listener;
      Owner = owner;
    }
    if (!node.updatedAt || node.updatedAt <= time) {
      if (node.updatedAt != null && "observers" in node) {
        writeSignal(node, nextValue, true);
      } else if (Transition && Transition.running && node.pure) {
        if (!Transition.sources.has(node))
          node.value = nextValue;
        Transition.sources.add(node);
        node.tValue = nextValue;
      } else
        node.value = nextValue;
      node.updatedAt = time;
    }
  }
  function createComputation(fn, init, pure, state = STALE, options) {
    const c = {
      fn,
      state,
      updatedAt: null,
      owned: null,
      sources: null,
      sourceSlots: null,
      cleanups: null,
      value: init,
      owner: Owner,
      context: Owner ? Owner.context : null,
      pure
    };
    if (Transition && Transition.running) {
      c.state = 0;
      c.tState = state;
    }
    if (Owner === null)
      ;
    else if (Owner !== UNOWNED) {
      if (Transition && Transition.running && Owner.pure) {
        if (!Owner.tOwned)
          Owner.tOwned = [c];
        else
          Owner.tOwned.push(c);
      } else {
        if (!Owner.owned)
          Owner.owned = [c];
        else
          Owner.owned.push(c);
      }
    }
    if (ExternalSourceConfig && c.fn) {
      const sourceFn = c.fn;
      const [track, trigger] = createSignal(undefined, {
        equals: false
      });
      const ordinary = ExternalSourceConfig.factory(sourceFn, trigger);
      onCleanup(() => ordinary.dispose());
      let inTransition;
      const triggerInTransition = () => startTransition(trigger).then(() => {
        if (inTransition) {
          inTransition.dispose();
          inTransition = undefined;
        }
      });
      c.fn = (x) => {
        track();
        if (Transition && Transition.running) {
          if (!inTransition)
            inTransition = ExternalSourceConfig.factory(sourceFn, triggerInTransition);
          return inTransition.track(x);
        }
        return ordinary.track(x);
      };
    }
    return c;
  }
  function runTop(node) {
    const runningTransition = Transition && Transition.running;
    if ((runningTransition ? node.tState : node.state) === 0)
      return;
    if ((runningTransition ? node.tState : node.state) === PENDING)
      return lookUpstream(node);
    if (node.suspense && untrack(node.suspense.inFallback))
      return node.suspense.effects.push(node);
    const ancestors = [node];
    while ((node = node.owner) && (!node.updatedAt || node.updatedAt < ExecCount)) {
      if (runningTransition && Transition.disposed.has(node))
        return;
      if (runningTransition ? node.tState : node.state)
        ancestors.push(node);
    }
    for (let i = ancestors.length - 1;i >= 0; i--) {
      node = ancestors[i];
      if (runningTransition) {
        let top = node, prev = ancestors[i + 1];
        while ((top = top.owner) && top !== prev) {
          if (Transition.disposed.has(top))
            return;
        }
      }
      if ((runningTransition ? node.tState : node.state) === STALE) {
        updateComputation(node);
      } else if ((runningTransition ? node.tState : node.state) === PENDING) {
        const updates = Updates;
        Updates = null;
        runUpdates(() => lookUpstream(node, ancestors[0]), false);
        Updates = updates;
      }
    }
  }
  function runUpdates(fn, init) {
    if (Updates)
      return fn();
    let wait = false;
    if (!init)
      Updates = [];
    if (Effects)
      wait = true;
    else
      Effects = [];
    ExecCount++;
    try {
      const res = fn();
      completeUpdates(wait);
      return res;
    } catch (err) {
      if (!wait)
        Effects = null;
      Updates = null;
      handleError(err);
    }
  }
  function completeUpdates(wait) {
    if (Updates) {
      if (Scheduler && Transition && Transition.running)
        scheduleQueue(Updates);
      else
        runQueue(Updates);
      Updates = null;
    }
    if (wait)
      return;
    let res;
    if (Transition) {
      if (!Transition.promises.size && !Transition.queue.size) {
        const sources = Transition.sources;
        const disposed = Transition.disposed;
        Effects.push.apply(Effects, Transition.effects);
        res = Transition.resolve;
        for (const e of Effects) {
          "tState" in e && (e.state = e.tState);
          delete e.tState;
        }
        Transition = null;
        runUpdates(() => {
          for (const d of disposed)
            cleanNode(d);
          for (const v of sources) {
            v.value = v.tValue;
            if (v.owned) {
              for (let i = 0, len = v.owned.length;i < len; i++)
                cleanNode(v.owned[i]);
            }
            if (v.tOwned)
              v.owned = v.tOwned;
            delete v.tValue;
            delete v.tOwned;
            v.tState = 0;
          }
          setTransPending(false);
        }, false);
      } else if (Transition.running) {
        Transition.running = false;
        Transition.effects.push.apply(Transition.effects, Effects);
        Effects = null;
        setTransPending(true);
        return;
      }
    }
    const e = Effects;
    Effects = null;
    if (e.length)
      runUpdates(() => runEffects(e), false);
    if (res)
      res();
  }
  function runQueue(queue) {
    for (let i = 0;i < queue.length; i++)
      runTop(queue[i]);
  }
  function scheduleQueue(queue) {
    for (let i = 0;i < queue.length; i++) {
      const item = queue[i];
      const tasks = Transition.queue;
      if (!tasks.has(item)) {
        tasks.add(item);
        Scheduler(() => {
          tasks.delete(item);
          runUpdates(() => {
            Transition.running = true;
            runTop(item);
          }, false);
          Transition && (Transition.running = false);
        });
      }
    }
  }
  function lookUpstream(node, ignore) {
    const runningTransition = Transition && Transition.running;
    if (runningTransition)
      node.tState = 0;
    else
      node.state = 0;
    for (let i = 0;i < node.sources.length; i += 1) {
      const source = node.sources[i];
      if (source.sources) {
        const state = runningTransition ? source.tState : source.state;
        if (state === STALE) {
          if (source !== ignore && (!source.updatedAt || source.updatedAt < ExecCount))
            runTop(source);
        } else if (state === PENDING)
          lookUpstream(source, ignore);
      }
    }
  }
  function markDownstream(node) {
    const runningTransition = Transition && Transition.running;
    for (let i = 0;i < node.observers.length; i += 1) {
      const o = node.observers[i];
      if (runningTransition ? !o.tState : !o.state) {
        if (runningTransition)
          o.tState = PENDING;
        else
          o.state = PENDING;
        if (o.pure)
          Updates.push(o);
        else
          Effects.push(o);
        o.observers && markDownstream(o);
      }
    }
  }
  function cleanNode(node) {
    let i;
    if (node.sources) {
      while (node.sources.length) {
        const source = node.sources.pop(), index = node.sourceSlots.pop(), obs = source.observers;
        if (obs && obs.length) {
          const n = obs.pop(), s = source.observerSlots.pop();
          if (index < obs.length) {
            n.sourceSlots[s] = index;
            obs[index] = n;
            source.observerSlots[index] = s;
          }
        }
      }
    }
    if (node.tOwned) {
      for (i = node.tOwned.length - 1;i >= 0; i--)
        cleanNode(node.tOwned[i]);
      delete node.tOwned;
    }
    if (Transition && Transition.running && node.pure) {
      reset(node, true);
    } else if (node.owned) {
      for (i = node.owned.length - 1;i >= 0; i--)
        cleanNode(node.owned[i]);
      node.owned = null;
    }
    if (node.cleanups) {
      for (i = node.cleanups.length - 1;i >= 0; i--)
        node.cleanups[i]();
      node.cleanups = null;
    }
    if (Transition && Transition.running)
      node.tState = 0;
    else
      node.state = 0;
  }
  function reset(node, top) {
    if (!top) {
      node.tState = 0;
      Transition.disposed.add(node);
    }
    if (node.owned) {
      for (let i = 0;i < node.owned.length; i++)
        reset(node.owned[i]);
    }
  }
  function castError(err) {
    if (err instanceof Error)
      return err;
    return new Error(typeof err === "string" ? err : "Unknown error", {
      cause: err
    });
  }
  function runErrors(err, fns, owner) {
    try {
      for (const f of fns)
        f(err);
    } catch (e) {
      handleError(e, owner && owner.owner || null);
    }
  }
  function handleError(err, owner = Owner) {
    const fns = ERROR && owner && owner.context && owner.context[ERROR];
    const error = castError(err);
    if (!fns)
      throw error;
    if (Effects)
      Effects.push({
        fn() {
          runErrors(error, fns, owner);
        },
        state: STALE
      });
    else
      runErrors(error, fns, owner);
  }
  function resolveChildren(children) {
    if (typeof children === "function" && !children.length)
      return resolveChildren(children());
    if (Array.isArray(children)) {
      const results = [];
      for (let i = 0;i < children.length; i++) {
        const result = resolveChildren(children[i]);
        if (Array.isArray(result)) {
          if (result.length < 32768)
            results.push.apply(results, result);
          else
            for (let j = 0;j < result.length; j++)
              results.push(result[j]);
        } else {
          results.push(result);
        }
      }
      return results;
    }
    return children;
  }
  function createProvider(id, options) {
    return function provider(props) {
      let res;
      createRenderEffect(() => res = untrack(() => {
        Owner.context = {
          ...Owner.context,
          [id]: props.value
        };
        return children(() => props.children);
      }), undefined);
      return res;
    };
  }
  var FALLBACK = Symbol("fallback");

  // framework/src/analog.ts
  var ANALOG_DEADZONE = 0.12;
  var analogPacked = ANALOG_CENTER;
  var rightPacked = ANALOG_CENTER;
  function __setAnalog(packed, right = undefined) {
    analogPacked = packed === undefined ? ANALOG_CENTER : packed & 65535;
    rightPacked = right === undefined ? ANALOG_CENTER : right & 65535;
  }
  function __resetAnalog() {
    analogPacked = rightPacked = ANALOG_CENTER;
  }
  function axis(raw) {
    const value = Math.max(-1, Math.min(1, (raw - 128) / 127));
    const magnitude = Math.abs(value);
    if (magnitude < ANALOG_DEADZONE)
      return 0;
    return Math.sign(value) * (magnitude - ANALOG_DEADZONE) / (1 - ANALOG_DEADZONE);
  }
  function analogX() {
    return axis(analogPacked >> 8 & 255);
  }
  function analogY() {
    return axis(analogPacked & 255);
  }

  // contracts/spec/motion.ts
  var MotionLevel = {
    Gravity: 1,
    Inertial: 2,
    Geomagnetic: 3
  };
  var MOTION_LEVELS = {
    gravity: MotionLevel.Gravity,
    inertial: MotionLevel.Inertial,
    geomagnetic: MotionLevel.Geomagnetic
  };
  var MotionQuality = {
    Unavailable: 0,
    Unreliable: 1,
    Low: 2,
    Medium: 3,
    High: 4
  };
  var MOTION_MIN_QUALITIES = {
    unreliable: MotionQuality.Unreliable,
    low: MotionQuality.Low,
    medium: MotionQuality.Medium,
    high: MotionQuality.High
  };
  var MOTION_DEFAULT_MIN_QUALITY = "low";
  var MotionReferenceFrame = {
    Device: 0,
    Local: 1,
    MagneticNorth: 2,
    TrueNorth: 3
  };
  var MOTION_VALUES = {
    gravityDirection: {
      id: 0,
      level: "gravity",
      components: ["x", "y", "z"],
      metadata: ["quality", "timestamp"]
    },
    inclination: {
      id: 1,
      level: "gravity",
      components: ["degrees"],
      metadata: ["quality", "timestamp"]
    },
    linearAcceleration: {
      id: 2,
      level: "inertial",
      components: ["x", "y", "z"],
      metadata: ["quality", "timestamp"]
    },
    rotationRate: {
      id: 3,
      level: "inertial",
      components: ["x", "y", "z"],
      metadata: ["quality", "timestamp"]
    },
    orientation: {
      id: 4,
      level: "inertial",
      components: ["w", "x", "y", "z"],
      metadata: ["quality", "referenceFrame", "epoch", "timestamp"]
    },
    heading: {
      id: 5,
      level: "geomagnetic",
      components: ["degrees", "accuracy"],
      metadata: ["quality", "referenceFrame", "timestamp"]
    },
    screenRotation: {
      id: 6,
      level: "gravity",
      derivedFrom: "gravityDirection",
      components: ["degrees"],
      metadata: ["quality", "timestamp"]
    },
    tilt: {
      id: 7,
      level: "gravity",
      derivedFrom: "gravityDirection",
      components: ["beta", "gamma"],
      metadata: ["quality", "timestamp"]
    },
    angles: {
      id: 8,
      level: "inertial",
      derivedFrom: "orientation",
      components: ["alpha", "beta", "gamma"],
      metadata: ["quality", "referenceFrame", "epoch", "timestamp"]
    }
  };
  var MOTION_METADATA_TYPES = {
    quality: "u8",
    referenceFrame: "u8",
    epoch: "u32",
    timestamp: "u64"
  };
  function motionValueParameters(name) {
    const spec = MOTION_VALUES[name];
    return [...spec.components.map((component, index) => ({
      name: component,
      type: "f32",
      field: `component${index}`
    })), ...spec.metadata.map((field) => ({
      name: field,
      type: MOTION_METADATA_TYPES[field],
      field
    }))];
  }
  function sampleMotion(state, name, minQuality = MotionQuality.Unreliable) {
    const at = (components, quality, referenceFrame = MotionReferenceFrame.Device, epoch = 0) => quality === MotionQuality.Unavailable || quality < minQuality ? undefined : {
      components,
      quality,
      referenceFrame,
      epoch,
      timestamp: state.timestamp
    };
    switch (name) {
      case "gravityDirection":
      case "linearAcceleration":
      case "rotationRate":
      case "tilt": {
        const estimate = state[name];
        return estimate && at([...estimate.value], estimate.quality);
      }
      case "inclination":
      case "screenRotation": {
        const estimate = state[name];
        return estimate && at([estimate.value], estimate.quality);
      }
      case "orientation":
      case "angles": {
        const estimate = state[name];
        return estimate && at([...estimate.value], estimate.quality, estimate.referenceFrame, estimate.epoch);
      }
      case "heading":
        return state.heading && at([state.heading.value, state.heading.accuracy], state.heading.quality, state.heading.referenceFrame);
    }
  }

  // contracts/spec/microts.ts
  var MICROTS_NUMERIC_TYPES = ["i8", "i16", "i32", "i64", "u8", "u16", "u32", "u64", "usize", "f32", "f64"];
  var RelativeAxis = {
    Primary: 0,
    Secondary: 1
  };
  var RelativeAxisUnits = {
    PerDegree: 1000,
    PerTurn: 360000
  };
  var MICROTS_RELATIVE_AXES = {
    primary: RelativeAxis.Primary,
    secondary: RelativeAxis.Secondary
  };
  var ACTION_HOLD_DEFAULT_MS = 500;
  var pixelProps = new Set(["width", "height", "minW", "minH", "maxW", "maxH", "paddingT", "paddingR", "paddingB", "paddingL", "marginT", "marginR", "marginB", "marginL", "gap", "basis", "insetT", "insetR", "insetB", "insetL", "radius", "borderWidth", "bevelWidth", "lineHeight", "tracking", "translateX", "translateY", "translateZ", "perspective", "arcWidth"]);
  var degreeProps = new Set(["rotate", "rotateX", "rotateY", "arcStart", "arcSweep", "skewX"]);
  var MICROTS_ELEMENTS = {
    View: {
      nodeType: NODE_TYPE.view,
      attributes: ["class", "style", "focusable", "debug-name"],
      events: ["press"]
    },
    Text: {
      nodeType: NODE_TYPE.text,
      attributes: ["class", "style"],
      styleProps: ["textColor", "opacity"],
      events: []
    },
    Image: {
      nodeType: NODE_TYPE.image,
      attributes: ["class", "src"],
      events: []
    }
  };
  var MICROTS_STYLE_PROPS = Object.fromEntries(Object.entries(PROP).map(([name, id]) => {
    const kind = PROP_VALUE_KIND[name];
    const unit = kind === VALUE_KIND.color ? "Color" : pixelProps.has(name) ? "Px" : degreeProps.has(name) ? "Deg" : undefined;
    return [name, {
      id,
      type: kind === VALUE_KIND.f32 ? "f32" : kind === VALUE_KIND.color ? "u32" : "i32",
      ...unit ? {
        unit
      } : {}
    }];
  }));
  var MICROTS_MATH_BUILTINS = ["sqrt", "sin", "cos", "tan", "asin", "acos", "atan", "exp", "log"];
  var MICROTS_MATH2_BUILTINS = ["atan2", "pow", "hypot"];
  var MICROTS_EXTENDED_BUILTINS = {
    ...Object.fromEntries(MICROTS_NUMERIC_TYPES.map((name) => [name, `export declare function ${name}(value: number): N.${name};`])),
    ...Object.fromEntries(MICROTS_MATH_BUILTINS.map((name) => [name, `export declare function ${name}<T extends N.f32 | N.f64>(value: T): T;`])),
    ...Object.fromEntries(MICROTS_MATH2_BUILTINS.map((name) => [name, `export declare function ${name}<T extends N.f32 | N.f64>(value: T, other: NoInfer<T> | MicroTsPlainNumber): T;`])),
    fill: "export declare function fill<T>(count: N.i32, value: T): T[];",
    push: "export declare function push<T>(target: T[], value: T): void;",
    pop: "export declare function pop<T>(target: T[]): T;",
    insert: "export declare function insert<T>(target: T[], index: N.i32, value: T): void;",
    removeAt: "export declare function removeAt<T>(target: T[], index: N.i32): T;",
    clear: "export declare function clear<T>(target: T[]): void;",
    truncate: "export declare function truncate<T>(target: T[], length: N.i32): void;",
    fillRange: "export declare function fillRange<T>(target: T[], start: N.i32, end: N.i32, value: T): void;",
    copyRange: "export declare function copyRange<T>(target: T[], targetStart: N.i32, source: readonly T[], sourceStart: N.i32, count: N.i32, skip?: T): void;",
    fillRect: "export declare function fillRect<T>(target: T[], start: N.i32, stride: N.i32, width: N.i32, height: N.i32, value: T): void;",
    copyRect: "export declare function copyRect<T>(target: T[], targetStart: N.i32, targetStride: N.i32, source: readonly T[], sourceStart: N.i32, sourceStride: N.i32, width: N.i32, height: N.i32, skip?: T): void;",
    codePoints: "export declare function codePoints(value: string): N.i32[];",
    fromCodePoint: "export declare function fromCodePoint(code: N.i32): string;",
    embedBytes: "export declare function embedBytes(path: string): N.u8[];"
  };

  // framework/src/relative-axis.ts
  var pending = [0, 0];
  var current2 = [0, 0];
  var EMPTY_AXIS_DELTAS = Object.freeze([]);
  function validate(axis, delta) {
    if (axis !== RelativeAxis.Primary && axis !== RelativeAxis.Secondary)
      throw new Error(`Unknown relative axis ${axis}`);
    if (!Number.isInteger(delta) || delta < -2147483648 || delta > 2147483647)
      throw new Error("Relative-axis deltas must be signed i32 millidegrees");
  }
  function sum(a, b) {
    return Math.min(2147483647, Math.max(-2147483648, a + b));
  }
  function __takeAxisDeltas(deltas) {
    if (deltas !== undefined) {
      for (const {
        axis,
        delta
      } of deltas)
        validate(axis, delta);
      pending[0] = pending[1] = 0;
      return deltas;
    }
    const result = pending.some((delta) => delta !== 0) ? pending.flatMap((delta, axis) => delta === 0 ? [] : [{
      axis,
      delta
    }]) : EMPTY_AXIS_DELTAS;
    pending[0] = pending[1] = 0;
    return result;
  }
  function __beginAxisFrame(deltas) {
    current2[0] = current2[1] = 0;
    for (const {
      axis,
      delta
    } of __takeAxisDeltas(deltas)) {
      current2[axis] = sum(current2[axis], delta);
    }
  }
  function __axisDelta(axis) {
    return current2[axis];
  }
  function __endAxisFrame() {
    current2[0] = current2[1] = 0;
  }
  function __resetAxisInput() {
    pending[0] = pending[1] = current2[0] = current2[1] = 0;
  }

  // framework/src/motion.ts
  var pending2 = null;
  var current3 = null;
  var QUALITIES = Object.values(MotionQuality);
  var FRAMES = Object.values(MotionReferenceFrame);
  function fail(member, rule) {
    throw new Error(`Motion state ${member} must be ${rule}`);
  }
  function f32(value, member) {
    const rounded = typeof value === "number" ? Math.fround(value) + 0 : NaN;
    return Number.isFinite(rounded) ? rounded : fail(member, "a finite f32");
  }
  function quality(value, member) {
    return QUALITIES.includes(value) ? value + 0 : fail(`${member}.quality`, `a MotionQuality id (${QUALITIES.join(", ")})`);
  }
  function referenceFrame(value, member) {
    return FRAMES.includes(value) ? value + 0 : fail(`${member}.referenceFrame`, `a MotionReferenceFrame id (${FRAMES.join(", ")})`);
  }
  function epoch(value, member) {
    return Number.isInteger(value) && value >= 0 && value <= 4294967295 ? value + 0 : fail(`${member}.epoch`, "a u32");
  }
  function components(value, member, length) {
    if (!Array.isArray(value) || value.length !== length)
      fail(`${member}.value`, `${length} numbers`);
    return Array.from(value, (component, index) => f32(component, `${member}.value[${index}]`));
  }
  function estimate(state, member) {
    const value = state[member];
    if (value == null)
      return;
    return typeof value === "object" ? value : fail(member, "an estimate object");
  }
  function __copyMotionState(state) {
    if (state === null || typeof state !== "object")
      throw new Error("A motion state must be an object");
    if (!Number.isSafeInteger(state.timestamp) || state.timestamp < 0)
      fail("timestamp", "non-negative integer microseconds");
    const out = {
      timestamp: state.timestamp + 0
    };
    for (const member of ["gravityDirection", "linearAcceleration", "rotationRate"]) {
      const value = estimate(state, member);
      if (value)
        out[member] = {
          value: components(value.value, member, 3),
          quality: quality(value.quality, member)
        };
    }
    for (const member of ["inclination", "screenRotation"]) {
      const value = estimate(state, member);
      if (value)
        out[member] = {
          value: f32(value.value, `${member}.value`),
          quality: quality(value.quality, member)
        };
    }
    const tilt = estimate(state, "tilt");
    if (tilt)
      out.tilt = {
        value: components(tilt.value, "tilt", 2),
        quality: quality(tilt.quality, "tilt")
      };
    const orientation = estimate(state, "orientation");
    if (orientation) {
      out.orientation = {
        value: components(orientation.value, "orientation", 4),
        quality: quality(orientation.quality, "orientation"),
        referenceFrame: referenceFrame(orientation.referenceFrame, "orientation"),
        epoch: epoch(orientation.epoch, "orientation")
      };
    }
    const angles = estimate(state, "angles");
    if (angles) {
      out.angles = {
        value: components(angles.value, "angles", 3),
        quality: quality(angles.quality, "angles"),
        referenceFrame: referenceFrame(angles.referenceFrame, "angles"),
        epoch: epoch(angles.epoch, "angles")
      };
    }
    const heading = estimate(state, "heading");
    if (heading)
      out.heading = {
        value: f32(heading.value, "heading.value"),
        accuracy: f32(heading.accuracy, "heading.accuracy"),
        quality: quality(heading.quality, "heading"),
        referenceFrame: referenceFrame(heading.referenceFrame, "heading")
      };
    return out;
  }
  function __takeMotionState(state) {
    const result = state === undefined ? pending2 : state === null ? null : __copyMotionState(state);
    pending2 = null;
    return result;
  }
  function __beginMotionFrame(state) {
    current3 = __takeMotionState(state);
  }
  function __endMotionFrame() {
    current3 = null;
  }
  function __resetMotionInput() {
    pending2 = current3 = null;
  }
  function __motionReader(value, minQuality = MOTION_DEFAULT_MIN_QUALITY) {
    if (!Object.hasOwn(MOTION_VALUES, value))
      throw new Error(`Unknown motion value ${value}`);
    if (!Object.hasOwn(MOTION_MIN_QUALITIES, minQuality))
      throw new Error(`Unknown motion minQuality ${minQuality}`);
    const threshold = MOTION_MIN_QUALITIES[minQuality];
    const fields = motionValueParameters(value).map((parameter) => parameter.field);
    return () => {
      const sample = current3 ? sampleMotion(current3, value, threshold) : undefined;
      return sample && fields.map((field) => field.startsWith("component") ? sample.components[Number(field.slice(9))] : sample[field]);
    };
  }

  // framework/src/native-roots.ts
  var nativeRoots = new Set;
  function isConnected(node) {
    for (let current = node;current; current = current.parent)
      if (nativeRoots.has(current))
        return true;
    return false;
  }
  var NATIVE_NODE = Symbol.for("pocketjs.native-node");
  function markNativeNode(prototype) {
    Object.defineProperty(prototype, NATIVE_NODE, {
      value: true
    });
  }
  function isNativeNode(value) {
    return !!value && typeof value === "object" && value[NATIVE_NODE] === true;
  }

  // framework/src/frame-dispatch.ts
  class FrameRegistry {
    callbacks = new Set;
    placed = new Map;
    snapshot = null;
    add(callback, placement) {
      if (placement)
        this.placed.set(callback, placement);
      else
        this.callbacks.add(callback);
      this.snapshot = null;
      return () => {
        const removed = this.callbacks.delete(callback);
        if (this.placed.delete(callback) || removed)
          this.snapshot = null;
      };
    }
    clear() {
      this.callbacks.clear();
      this.placed.clear();
      this.snapshot = null;
    }
    freeze() {
      return this.snapshot ??= {
        callbacks: [...this.callbacks],
        placed: [...this.placed]
      };
    }
  }
  function collect(node, queued, ordered) {
    const entries = queued.get(node);
    if (entries)
      for (const invoke of entries)
        ordered.push([node, invoke]);
    for (const child of node.children)
      collect(child, queued, ordered);
  }
  function dispatchFrame(frame, buttons, run, beforeHooks, resolveInput) {
    let pending;
    const enqueue = (node, invoke) => {
      pending ??= new Map;
      const entries = pending.get(node);
      if (entries)
        entries.push(invoke);
      else
        pending.set(node, [invoke]);
    };
    beforeHooks?.(enqueue);
    for (let i = 0;i < frame.callbacks.length; i++)
      frame.callbacks[i](buttons);
    for (let i = 0;i < frame.placed.length; i++) {
      const [callback, node] = frame.placed[i];
      enqueue(node, () => callback(buttons));
    }
    resolveInput?.(enqueue);
    if (!pending)
      return;
    const queued = pending;
    const roots = new Set;
    for (const node of queued.keys()) {
      if (!isConnected(node))
        continue;
      let root = node;
      while (root.parent)
        root = root.parent;
      roots.add(root);
    }
    const ordered = [];
    for (const root of roots)
      collect(root, queued, ordered);
    for (const [node, invoke] of ordered)
      run(node, invoke);
  }

  // framework/src/solid-row.ts
  var RowContext = createContext();
  var nodeRows = new WeakMap;

  // framework/src/aot-lifecycle.ts
  function createLifecycleScheduler(batch, update = () => {}) {
    const hooks = new Set;
    let sequence = 0;
    let running = false;
    let dirty = false;
    const dead = () => [...hooks].filter((hook) => hook.destroyed).sort((a, b) => b.sequence - a.sequence);
    const destroy = (entries) => {
      for (const hook of entries) {
        hooks.delete(hook);
        hook.unmount?.();
      }
    };
    return {
      register(callback, phase) {
        const hook = {
          sequence: sequence++,
          [phase]: callback,
          destroyed: false,
          mounted: false
        };
        hooks.add(hook);
        dirty = true;
        return () => {
          hook.destroyed = true;
          dirty = true;
        };
      },
      flush() {
        if (running)
          return;
        running = true;
        try {
          update();
          for (let round = 0;; round++) {
            if (!dirty)
              return;
            dirty = false;
            const removed = dead();
            const added = [...hooks].filter((hook) => !hook.destroyed && !hook.mounted).sort((a, b) => a.sequence - b.sequence);
            if (removed.length === 0 && added.length === 0)
              return;
            const ranHooks = removed.some((hook) => hook.unmount) || added.some((hook) => hook.mount);
            if (ranHooks && round >= 8)
              throw new Error("PocketJS: AOT lifecycle exceeded eight hook rounds in one frame");
            batch(() => {
              destroy(removed);
              for (const hook of added) {
                hook.mounted = true;
                hook.mount?.();
              }
            });
            if (!ranHooks)
              return;
            update();
          }
        } catch (error) {
          dirty = true;
          throw error;
        } finally {
          running = false;
        }
      },
      flushUnmounted() {
        batch(() => destroy(dead()));
      },
      reset() {
        hooks.clear();
        sequence = 0;
        running = false;
        dirty = false;
      }
    };
  }

  // framework/src/guest-tasks.ts
  var boundary;
  var clock = () => boundary ?? {
    frame: virtualFrame(),
    now: virtualNow() * 1000
  };
  var taskTime = () => clock().now;
  var live = new Set;
  var failures = new Map;
  class Awaitable {
    then(done, failed) {
      const wait = this;
      return new Task(function* () {
        return yield wait;
      }(), false).start().then(done, failed);
    }
  }
  var awaitable = (wait) => Object.assign(new Awaitable, wait);
  var thenable = (value) => !!value && (typeof value === "object" || typeof value === "function") && typeof value.then === "function";
  function poll(source) {
    if (source instanceof Task)
      return () => source.outcome();
    if (source instanceof Awaitable) {
      const wait = source, {
        frame,
        now
      } = clock();
      switch (wait.kind) {
        case "frames":
          return () => clock().frame >= frame + Math.max(1, wait.count) ? {} : undefined;
        case "after":
          return () => clock().now >= now + wait.ms ? {} : undefined;
        case "until":
          return () => wait.predicate() ? {
            value: wait.value?.()
          } : undefined;
        case "join": {
          const joined = poll(wait.task);
          return () => {
            const outcome = joined();
            return outcome && {
              value: outcome === "cancelled" ? {
                kind: "cancelled"
              } : {
                kind: "done",
                value: outcome.value
              }
            };
          };
        }
        case "all":
        case "any": {
          const members = wait.members.map(poll), outcomes = members.map(() => {
            return;
          });
          return () => {
            members.forEach((member, index) => {
              outcomes[index] ??= member();
            });
            if (wait.kind === "any")
              return outcomes.find((outcome) => outcome);
            if (outcomes.includes("cancelled"))
              return "cancelled";
            return outcomes.every((outcome) => outcome) ? {
              value: outcomes.map((outcome) => outcome.value)
            } : undefined;
          };
        }
        default:
          throw new TypeError(`a guest task cannot await ${wait.kind}`);
      }
    }
    let outcome, failure;
    source.then((value) => {
      outcome = {
        value
      };
    }, (error) => {
      failure = {
        error
      };
    });
    return () => {
      if (failure)
        throw failure.error;
      return outcome;
    };
  }

  class Task {
    status = "live";
    returning = false;
    running = false;
    listeners = [];
    constructor(body, owned) {
      this.body = body;
      this.owned = owned;
    }
    start() {
      live.add(this);
      this.run(() => this.body.next());
      return this;
    }
    run(resume) {
      for (;; ) {
        let step;
        this.running = true;
        try {
          step = resume();
        } catch (error) {
          failures.set(this, error);
          if (this.status === "live")
            this.settle("failed", error);
          return;
        } finally {
          this.running = false;
        }
        if (this.status !== "live") {
          this.body.return(undefined);
          return;
        }
        const value = step.value;
        if (value instanceof Task || value instanceof Awaitable || thenable(value)) {
          this.returning = !!step.done;
          this.wait = poll(value);
          return;
        }
        if (step.done) {
          this.settle("done", value);
          return;
        }
        resume = () => this.body.next(value);
      }
    }
    ready() {
      let outcome;
      try {
        outcome = this.wait?.();
      } catch (error) {
        return () => {
          if (this.status === "live")
            this.run(() => this.body.throw(error));
        };
      }
      if (!outcome)
        return;
      if (outcome === "cancelled")
        return () => this.cancel();
      const {
        value
      } = outcome;
      return () => {
        if (this.status !== "live")
          return;
        if (this.returning)
          this.settle("done", value);
        else
          this.run(() => this.body.next(value));
      };
    }
    outcome() {
      if (this.status === "failed") {
        failures.delete(this);
        throw this.result;
      }
      return this.status === "live" ? undefined : this.status === "cancelled" ? "cancelled" : {
        value: this.result
      };
    }
    settle(status, result) {
      this.status = status;
      this.result = result;
      this.wait = undefined;
      live.delete(this);
      const listeners = this.listeners;
      this.listeners = [];
      for (const listener of listeners)
        listener();
    }
    cancel() {
      if (this.status !== "live")
        return;
      this.settle("cancelled");
      if (!this.running)
        this.body.return(undefined);
    }
    then(done, failed) {
      return new Promise((resolve, reject) => {
        const settle = () => {
          if (this.status === "done")
            resolve(this.result);
          else if (this.status === "failed") {
            failures.delete(this);
            reject(this.result);
          }
        };
        if (this.status === "live")
          this.listeners.push(settle);
        else
          settle();
      }).then(done, failed);
    }
  }
  function resumeGuestTasks(frame, now) {
    boundary = {
      frame,
      now
    };
    if (!live.size && !failures.size)
      return;
    const earlier = [...failures.keys()], ready = [...live].flatMap((task) => task.ready() ?? []);
    for (const run of ready)
      run();
    const unreceived = earlier.filter((task) => failures.has(task)).map((task) => {
      const error = failures.get(task);
      failures.delete(task);
      return error;
    });
    if (unreceived.length)
      throw unreceived[0];
  }
  function resetGuestTaskClock() {
    boundary = undefined;
    failures.clear();
  }
  function cancelRootTasks() {
    for (const task of [...live])
      if (!task.owned)
        task.cancel();
  }
  var cancels = new WeakMap;

  // framework/src/model-reactive.ts
  var copy = (value) => {
    if (Array.isArray(value))
      return value.map(copy);
    if (value && typeof value === "object")
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, copy(v)]));
    return value;
  };
  var regions = new Set;
  function reactModelRegions() {
    for (const region of regions) {
      if (region.disposed) {
        regions.delete(region);
        continue;
      }
      if (!region.initial && region.dirty) {
        region.react();
        region.settle();
      }
    }
  }
  // framework/src/model-tasks.ts
  var services = new Map;
  var deliveries = [];
  function deliverModelResult(request, value) {
    deliveries.push({
      request,
      value
    });
  }
  var key = (r) => `${r.task.region}:${r.task.function}:${r.task.call}:${r.wait}:${r.member}`;
  var taskRuntimes = new Set;
  var lastBoundary;
  var pendingRequests = new Map;
  var commands = [];
  var commandHandler;
  function registerModelCommandHandler(handler) {
    const previous = commandHandler;
    commandHandler = handler;
    return () => {
      if (commandHandler === handler)
        commandHandler = previous;
    };
  }
  function queueModelCommand(command) {
    commands.push(command);
  }
  function drainModelCommands() {
    const queue = commands;
    commands = [];
    for (const command of queue)
      command();
  }
  function resetModelTaskClock() {
    lastBoundary = undefined;
    resetGuestTaskClock();
    for (const runtime of taskRuntimes)
      runtime.resetClock();
  }
  function disposeModelTasks(region) {
    for (const runtime of taskRuntimes)
      if (runtime.region === region)
        runtime.dispose();
  }
  function resumeModelTasks(frame = virtualFrame() + 1, now = virtualNow() * 1000) {
    lastBoundary = {
      frame,
      now
    };
    resumeGuestTasks(frame, now);
    if (taskRuntimes.size === 0 && deliveries.length === 0)
      return;
    const incoming = deliveries;
    deliveries = [];
    const values = new Map;
    for (const item of incoming) {
      const pending = pendingRequests.get(key(item.request));
      if (pending && pending.task.status === "live" && !pending.runtime.region.disposed) {
        const source = pending.wait.source;
        const value = source.kind === "service" && !services.get(source.service)?.validate(item.value) ? {
          kind: "malformed"
        } : copy(item.value);
        pending.wait.ready = true;
        pending.wait.result = value;
        pending.wait.delivered = true;
        values.set(key(item.request), value);
        pending.runtime.region.emit("delivery", {
          request: item.request,
          value
        });
      } else
        ([...taskRuntimes].find((runtime) => runtime.region.instance === item.request.task.region) ?? taskRuntimes.values().next().value)?.region.emit("delivery-drop", {
          request: item.request
        });
    }
    const ready = [...taskRuntimes].sort((a, b) => a.region.instance - b.region.instance).flatMap((runtime) => runtime.snapshot(frame, now, values));
    for (const run of ready)
      run();
  }

  // framework/src/lifecycle-solid-aot.ts
  var scheduler = createLifecycleScheduler((run) => batch(() => {
    run();
    reactModelRegions();
  }));
  var roots = new WeakSet;
  var models = new Map;

  // contracts/spec/animation.ts
  var ANIMATION_CLASSES = ["composited", "repaint", "still"];

  // framework/src/anim.ts
  var animationClass = ANIMATION_CLASSES.includes("composited") ? "composited" : "composited";
  var EASING_BY_NAME = {
    linear: ENUMS.Easing.Linear,
    in: ENUMS.Easing.EaseIn,
    out: ENUMS.Easing.EaseOut,
    "in-out": ENUMS.Easing.EaseInOut,
    "out-back": ENUMS.Easing.OutBack,
    spring: ENUMS.Easing.Spring,
    "spring-bouncy": ENUMS.Easing.SpringBouncy
  };
  function nodeId(node) {
    return typeof node === "number" ? node : node.id;
  }
  function animatablePropId(prop) {
    const propId = PROP[prop];
    if (propId === undefined) {
      throw new Error(`PocketJS: unknown prop '${prop}'`);
    }
    if (animBit(prop) < 0) {
      throw new Error(`PocketJS: prop '${prop}' is not animatable (see spec ANIMATABLE)`);
    }
    return propId;
  }
  var slots;
  function installSlotAnimation(value) {
    slots = value;
  }
  var isSlot = (node) => typeof node === "function" && node.__pocketNodeRef;
  function slotAnimation() {
    if (!slots)
      throw new Error("PocketJS: this framework animates nodes, not node slots");
    return slots;
  }
  function animate(node, prop, to, opts = {}) {
    if (isSlot(node))
      return slotAnimation().animate(node, prop, to, opts);
    const propId = animatablePropId(prop);
    if (animationClass === "still") {
      getOps().setProp(nodeId(node), propId, encodePropValue(prop, to));
      return 0;
    }
    let easing;
    if (typeof opts.easing === "number") {
      easing = opts.easing;
    } else {
      const named = EASING_BY_NAME[opts.easing ?? "out"];
      if (named === undefined) {
        throw new Error(`PocketJS: unknown easing '${opts.easing}'`);
      }
      easing = named;
    }
    return getOps().animate(nodeId(node), propId, encodePropValue(prop, to), opts.dur ?? 200, easing, opts.delay ?? 0);
  }
  function jump(node, prop, value) {
    if (isSlot(node)) {
      slotAnimation().jump(node, prop, value);
      return;
    }
    getOps().setProp(nodeId(node), animatablePropId(prop), encodePropValue(prop, value));
  }

  // framework/src/model-node-ref.ts
  var references = new WeakMap;
  function clearNodeReferences(node) {
    for (const child of node.children)
      clearNodeReferences(child);
    for (const slot of references.get(node) ?? [])
      slot.current = null;
    references.delete(node);
  }

  // framework/src/model-animation.ts
  var pending3 = new Map;
  function installModelAnimationCommands() {
    registerModelCommandHandler((region, op, args, request) => {
      if (op === "log") {
        console.log(...args);
        return;
      }
      if (op !== "animate" && op !== "jump")
        throw new Error(`Unknown model command ${op}`);
      const slot = region.refs.get(String(args[0]));
      const node = slot?.current;
      if (!node) {
        if (request)
          deliverModelResult(request, "dropped");
        return;
      }
      if (op === "jump") {
        jump(node, args[1], args[2]);
        return;
      }
      if (request && !getOps().takeAnimationCompletions)
        throw new Error("Host lacks model animation completions; rebuild the host with Model AOT support");
      const id = animate(node, args[1], args[2], args[3]);
      if (request) {
        if (id < 0)
          deliverModelResult(request, "dropped");
        else
          pending3.set(id, (result) => deliverModelResult(request, result));
        return () => {
          pending3.delete(id);
        };
      }
    });
  }
  installModelAnimationCommands();
  installSlotAnimation({
    animate(slot, prop, to, opts) {
      let result, end = Infinity;
      queueModelCommand(() => {
        const id = slot.current ? animate(slot.current, prop, to, opts) : -1;
        if (id < 0)
          result = "dropped";
        else if (animationClass === "still")
          result = "ended";
        else if (getOps().takeAnimationCompletions)
          pending3.set(id, (value) => {
            result = value;
          });
        else
          end = taskTime() + (opts?.delay ?? 0) + (opts?.dur ?? 200);
      });
      return awaitable({
        kind: "until",
        predicate: () => result !== undefined || taskTime() >= end,
        value: () => result ?? "ended"
      });
    },
    jump(slot, prop, value) {
      queueModelCommand(() => {
        if (slot.current)
          jump(slot.current, prop, value);
      });
    }
  });
  function pollModelAnimations() {
    if (!pending3.size)
      return;
    const raw = getOps().takeAnimationCompletions?.();
    if (!raw)
      return;
    const completions = JSON.parse(raw);
    for (const [id, reason] of completions) {
      const finish = pending3.get(id);
      if (!finish)
        continue;
      pending3.delete(id);
      finish(reason === 0 ? "ended" : reason === 1 ? "replaced" : "dropped");
    }
  }

  // framework/src/button-events.ts
  class ButtonLatch {
    armed = 0;
    holdAt = Infinity;
    lastEventMs = -Infinity;
    constructor(latched = false) {
      this.previous = latched ? ~0 : 0;
    }
    pending(buttons, mask, now) {
      return (buttons & ~this.previous & mask) !== 0 || (this.armed & ~buttons) !== 0 || this.holdDue(now);
    }
    holdDue(now) {
      return this.armed !== 0 && now >= this.holdAt && now > this.lastEventMs;
    }
    sample(buttons, mask, now, active, timing) {
      const pressed = buttons & ~this.previous;
      const released = this.previous & ~buttons;
      this.previous = buttons;
      if (this.armed & ~buttons) {
        this.armed &= buttons;
        this.holdAt = Infinity;
        return {
          name: "release",
          buttons: released
        };
      }
      const pressDue = (pressed & mask) !== 0;
      if (!pressDue && !this.holdDue(now) || !active())
        return;
      this.lastEventMs = now;
      if (pressDue) {
        this.armed |= pressed & mask;
        const delay = timing().holdMs;
        this.holdAt = delay === undefined ? Infinity : now + delay;
        return {
          name: "press",
          buttons: pressed
        };
      }
      const interval = timing().repeatMs;
      if (interval === undefined)
        this.holdAt = Infinity;
      else {
        const next = this.holdAt + interval;
        this.holdAt = next > now ? next : now + interval;
      }
      return {
        name: "hold",
        buttons: this.armed
      };
    }
  }
  function buttonEvents(mask, latched, callbacks) {
    const latch = new ButtonLatch(latched);
    const timing = () => {
      const handlers = callbacks();
      return handlers.onHold ? {
        holdMs: handlers.holdMs ?? ACTION_HOLD_DEFAULT_MS,
        repeatMs: handlers.repeatMs
      } : {};
    };
    return (buttons, accepts) => {
      const event = latch.sample(buttons, mask, virtualNow() * 1000, accepts, timing);
      if (!event)
        return;
      const handlers = callbacks();
      const callback = event.name === "press" ? handlers.onPress : event.name === "hold" ? handlers.onHold : handlers.onRelease;
      callback?.(event.buttons, buttons);
    };
  }

  // framework/src/frame.ts
  var registry = new FrameRegistry;
  var systemRegistry = new FrameRegistry;
  var SystemFrameContext = createContext(false);

  // framework/src/bytes.ts
  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var B64_INV = {};
  for (let i = 0;i < B64.length; i++)
    B64_INV[B64[i]] = i;

  // framework/src/pak.ts
  var map = null;
  var bytes = null;
  function readKey(u8, off, len) {
    let s = "";
    for (let i = 0;i < len; i++)
      s += String.fromCharCode(u8[off + i]);
    return s;
  }
  function parse(ab) {
    const dv = new DataView(ab);
    if (ab.byteLength < PAK_HEADER_SIZE || dv.getUint32(0, true) !== PAK_MAGIC) {
      throw new Error("pak: bad magic");
    }
    const version = dv.getUint16(4, true);
    if (version !== PAK_VERSION) {
      throw new Error("pak: unsupported version " + version);
    }
    const entryCount = dv.getUint32(8, true);
    const dirOff = dv.getUint32(12, true);
    const namesOff = dv.getUint32(16, true);
    const u8 = new Uint8Array(ab);
    const m = new Map;
    for (let i = 0;i < entryCount; i++) {
      const e = dirOff + i * PAK_ENTRY_SIZE;
      const blobOff = dv.getUint32(e + 4, true);
      const byteLen = dv.getUint32(e + 8, true);
      const nameOff = dv.getUint32(e + 12, true);
      const nameLen = dv.getUint16(e + 16, true);
      const dtype = u8[e + 18];
      m.set(readKey(u8, namesOff + nameOff, nameLen), {
        off: blobOff,
        len: byteLen,
        dtype
      });
    }
    map = m;
    bytes = u8;
  }
  function loadPack(ab) {
    parse(ab);
  }
  function ensureLoaded() {
    if (map)
      return;
    const ab = globalThis.__pak;
    if (!ab)
      return;
    parse(ab);
  }
  function hasPack() {
    ensureLoaded();
    return map !== null;
  }
  function entries(prefix = "") {
    ensureLoaded();
    if (!map)
      return [];
    const out = [];
    for (const key of map.keys()) {
      if (key.length >= prefix.length && key.slice(0, prefix.length) === prefix) {
        out.push(key);
      }
    }
    out.sort();
    return out;
  }
  function get(key, start = 0, end) {
    ensureLoaded();
    const e = map ? map.get(key) : undefined;
    if (!e) {
      throw new Error("pak: missing key " + key + " (no __pak provided, or the pack is incomplete)");
    }
    const stop = end ?? e.len;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(stop) || start < 0 || stop < start || stop > e.len)
      throw new RangeError("pak: invalid byte range");
    return bytes.slice(e.off + start, e.off + stop);
  }

  // framework/src/input.ts
  var root = null;
  var focused = null;
  var pressedNode = null;
  var prevButtons = 0;
  var deferredPressCapture;
  var focusScopeStack = [];
  var focusGridStack = [];
  var focusControllerStack = [];
  function setInputRoot(r) {
    root = r;
    focused = null;
    pressedNode = null;
    prevButtons = 0;
    focusScopeStack.length = 0;
    focusGridStack.length = 0;
    focusControllerStack.length = 0;
    if (cursor) {
      cursor.pressTarget = null;
      cursor.target = null;
      cursor.spriteDirty = true;
      cursor.fresh = true;
      cursor.vw = 0;
      if (cursor.tex >= 0) {
        const ops = getOps();
        ops.setCursor?.(-1, 0, 0, 0, 0);
        ops.freeTexture?.(cursor.tex);
        cursor.tex = -1;
      }
    }
  }
  function registerPress(node, fn) {
    node.onPress = fn ?? undefined;
  }
  function registerFocusable(node, on) {
    node.focusable = on;
    __notifyTreeMutation();
    if (!on && focused === node) {
      focusNode(null);
    }
  }
  function focusNode(node) {
    if (pressedNode && pressedNode !== node)
      setPressedNode(null);
    focused = node;
    getOps().setFocus(node ? node.id : 0);
  }
  function setPressedNode(node) {
    if (pressedNode === node)
      return;
    const ops = getOps();
    if (pressedNode)
      ops.setActive?.(pressedNode.id, 0);
    pressedNode = node;
    if (node)
      ops.setActive?.(node.id, 1);
  }
  function activeFocusRoot() {
    return focusScopeStack.length > 0 ? focusScopeStack[focusScopeStack.length - 1] : root;
  }
  function collectFocusables(node, out) {
    if (!node)
      return;
    if (node.focusable)
      out.push(node);
    if (!Array.isArray(node.children))
      return;
    for (let i = 0;i < node.children.length; i++) {
      collectFocusables(node.children[i], out);
    }
  }
  function focusables() {
    const out = [];
    const r = activeFocusRoot();
    if (r)
      collectFocusables(r, out);
    return out;
  }
  function linearDirection(direction) {
    return direction === "down" || direction === "right" ? 1 : -1;
  }
  function moveLinearFocus(direction) {
    const dir = linearDirection(direction);
    const list = focusables();
    if (list.length === 0) {
      if (focused)
        focusNode(null);
      return;
    }
    const i = focused ? list.indexOf(focused) : -1;
    if (i < 0) {
      focusNode(dir === 1 ? list[0] : list[list.length - 1]);
      return;
    }
    const j = i + dir;
    if (j < 0 || j >= list.length)
      return;
    focusNode(list[j]);
  }
  function activeGrid() {
    if (!focused)
      return null;
    const active = activeFocusRoot();
    if (active && !isWithin(focused, active))
      return null;
    for (let i = focusGridStack.length - 1;i >= 0; i--) {
      const grid = focusGridStack[i];
      if (active && !isWithin(grid.node, active) && !isWithin(active, grid.node))
        continue;
      if (isWithin(focused, grid.node))
        return grid;
    }
    return null;
  }
  function moveGridFocus(direction) {
    const grid = activeGrid();
    if (!grid)
      return false;
    const list = [];
    collectFocusables(grid.node, list);
    if (list.length === 0) {
      if (focused)
        focusNode(null);
      return true;
    }
    const columns = grid.columns;
    const i = focused ? list.indexOf(focused) : -1;
    if (i < 0) {
      focusNode(linearDirection(direction) === 1 ? list[0] : list[list.length - 1]);
      return true;
    }
    let j = i;
    switch (direction) {
      case "right":
        if (i + 1 < list.length && i % columns < columns - 1)
          j = i + 1;
        else if (grid.wrap)
          j = Math.floor(i / columns) * columns;
        break;
      case "left":
        if (i % columns > 0)
          j = i - 1;
        else if (grid.wrap)
          j = Math.min(list.length - 1, Math.floor(i / columns) * columns + columns - 1);
        break;
      case "down":
        if (i + columns < list.length)
          j = i + columns;
        else if (grid.wrap)
          j = i % columns;
        break;
      case "up":
        if (i - columns >= 0)
          j = i - columns;
        else if (grid.wrap) {
          const col = i % columns;
          j = col;
          while (j + columns < list.length)
            j += columns;
        }
        break;
    }
    if (j !== i)
      focusNode(list[j]);
    return true;
  }
  function activeController() {
    if (!focused)
      return null;
    const active = activeFocusRoot();
    if (active && !isWithin(focused, active))
      return null;
    for (let i = focusControllerStack.length - 1;i >= 0; i--) {
      const ctl = focusControllerStack[i];
      if (active && !isWithin(ctl.node, active) && !isWithin(active, ctl.node))
        continue;
      if (isWithin(focused, ctl.node))
        return ctl;
    }
    return null;
  }
  function moveFocus(direction) {
    const ctl = activeController();
    if (ctl && ctl.move(direction))
      return;
    if (moveGridFocus(direction))
      return;
    moveLinearFocus(direction);
  }
  function withDeferredPress(defer, run) {
    const previous = deferredPressCapture;
    deferredPressCapture = defer;
    try {
      run();
    } finally {
      deferredPressCapture = previous;
    }
  }
  function firePress(defer) {
    firePressFrom(focused, defer);
  }
  function firePressFrom(start, defer = deferredPressCapture) {
    let n = start;
    while (n) {
      if (n.onPress) {
        if (defer) {
          const node = n, callback = n.onPress;
          defer(node, () => callback.call(node));
        } else
          n.onPress();
        return;
      }
      n = n.parent;
    }
  }
  function setActiveNode(node) {
    setPressedNode(node);
  }
  function pressNode(node) {
    focusNode(node);
    firePressFrom(node);
  }
  function isWithin(node, ancestor) {
    if (!node || !ancestor)
      return false;
    let n = node;
    while (n) {
      if (n === ancestor)
        return true;
      n = n.parent;
    }
    return false;
  }
  function firstFocusable(node) {
    if (!node)
      return null;
    if (node.focusable)
      return node;
    if (!Array.isArray(node.children))
      return null;
    for (let i = 0;i < node.children.length; i++) {
      const f = firstFocusable(node.children[i]);
      if (f)
        return f;
    }
    return null;
  }
  function pushFocusScope(node, opts = {}) {
    const previous = focused;
    focusScopeStack.push(node);
    __notifyTreeMutation();
    if (opts.autoFocus !== false && (!focused || !isWithin(focused, node))) {
      focusNode(firstFocusable(node));
    }
    let disposed = false;
    return () => {
      if (disposed)
        return;
      disposed = true;
      const i = focusScopeStack.lastIndexOf(node);
      if (i >= 0)
        focusScopeStack.splice(i, 1);
      __notifyTreeMutation();
      const active = activeFocusRoot();
      if (opts.restoreFocus !== false && previous && (!active || isWithin(previous, active))) {
        focusNode(previous);
        return;
      }
      if (active && (!focused || !isWithin(focused, active))) {
        focusNode(firstFocusable(active));
      } else if (!active && focused) {
        focusNode(null);
      }
    };
  }
  function pushFocusGrid(node, opts) {
    const registration = {
      node,
      columns: Math.max(1, Math.floor(opts.columns)),
      wrap: opts.wrap ?? false
    };
    focusGridStack.push(registration);
    let disposed = false;
    return () => {
      if (disposed)
        return;
      disposed = true;
      const i = focusGridStack.lastIndexOf(registration);
      if (i >= 0)
        focusGridStack.splice(i, 1);
    };
  }
  function notifyDetached(node) {
    if (!focused || !isWithin(focused, node))
      return;
    const parent = node.parent;
    if (parent) {
      const idx = parent.children.indexOf(node);
      for (let i = idx + 1;i < parent.children.length; i++) {
        const f = firstFocusable(parent.children[i]);
        if (f) {
          focusNode(f);
          return;
        }
      }
      for (let i = idx - 1;i >= 0; i--) {
        const f = firstFocusable(parent.children[i]);
        if (f) {
          focusNode(f);
          return;
        }
      }
      let a = parent;
      while (a) {
        if (a.focusable) {
          focusNode(a);
          return;
        }
        a = a.parent;
      }
    }
    focusNode(null);
  }
  var cursor = null;
  var inputGen = 0;
  function __notifyTreeMutation() {
    inputGen++;
  }
  var ARROW_OUTLINE = [1, 3, 5, 9, 17, 33, 65, 129, 257, 513, 1985, 73, 149, 147, 288, 480];
  var ARROW_FILL = [0, 0, 2, 6, 14, 30, 62, 126, 254, 510, 62, 54, 98, 96, 192, 0];
  function defaultArrowRGBA() {
    const px = new Uint8Array(16 * 16 * 4);
    for (let y = 0;y < 16; y++) {
      for (let x = 0;x < 16; x++) {
        const outline = ARROW_OUTLINE[y] >> x & 1;
        const fill = ARROW_FILL[y] >> x & 1;
        if (!outline && !fill)
          continue;
        const i = (y * 16 + x) * 4;
        const v = fill ? 255 : 0;
        px[i] = v;
        px[i + 1] = v;
        px[i + 2] = v;
        px[i + 3] = 255;
      }
    }
    return px;
  }
  function cursorInitSprite(c, ops) {
    const sprite = c.sprite;
    c.spriteDirty = false;
    const old = c.tex;
    let tex = -1;
    let blob = null;
    if (typeof sprite.image === "string") {
      try {
        blob = get(sprite.image);
      } catch (err) {
        if (getHost().strict)
          throw err;
        blob = null;
      }
    } else if (sprite.image) {
      blob = sprite.image;
    }
    if (blob) {
      tex = ops.uploadImgEntry ? ops.uploadImgEntry(blob) : uploadImgFallback(ops, blob);
      if (tex < 0 && getHost().strict) {
        throw new Error("enableCursor: cursor image rejected (malformed or RLE-only IMG entry)");
      }
    }
    if (tex < 0) {
      tex = ops.uploadTexture(defaultArrowRGBA(), 16, 16, PSM.PSM_8888);
    }
    c.tex = tex;
    ops.setCursor(tex, sprite.hotspot[0], sprite.hotspot[1], sprite.size[0], sprite.size[1]);
    if (old >= 0 && old !== tex)
      ops.freeTexture?.(old);
  }
  function uploadImgFallback(ops, blob) {
    if (blob.length < 8)
      return -1;
    const dv = new DataView(blob.buffer, blob.byteOffset, blob.byteLength);
    if (blob[5] & IMG_FLAG_RLE)
      return -1;
    return ops.uploadTexture(blob.subarray(8), dv.getUint16(0, true), dv.getUint16(2, true), blob[4]);
  }
  function findMirror(node, id) {
    if (!node || id === 0)
      return null;
    if (node.id === id)
      return node;
    const kids = node.children;
    if (!Array.isArray(kids))
      return null;
    for (let i = 0;i < kids.length; i++) {
      const found = findMirror(kids[i], id);
      if (found)
        return found;
    }
    return null;
  }
  var hitRoot = null;
  var auxiliaryHitRoot = null;
  function setHitRoot(r) {
    hitRoot = r;
  }
  function setAuxiliaryHitRoot(r) {
    auxiliaryHitRoot = r;
  }
  function cursorTarget(hit) {
    const scope = focusScopeStack.length > 0 ? focusScopeStack[focusScopeStack.length - 1] : null;
    let n = hit;
    while (n) {
      if (n.focusable && (!scope || isWithin(n, scope)))
        return n;
      n = n.parent;
    }
    return null;
  }
  function touchFocusable(x, y, fact, surface = "primary") {
    return cursorTarget(resolveTouchHit(x, y, fact, surface));
  }
  function resolveTouchHit(x, y, fact, surface = "primary") {
    const searchRoot = surface === "auxiliary" ? auxiliaryHitRoot : hitRoot ?? root;
    if (!searchRoot)
      return null;
    if (fact !== undefined) {
      return fact === 0 ? null : findMirror(searchRoot, fact);
    }
    const ops = getOps();
    const query = surface === "auxiliary" ? ops.hitTestBoundsAuxiliary ?? ops.hitTestAuxiliary : ops.hitTestBounds ?? ops.hitTest;
    if (!query)
      return null;
    return findMirror(searchRoot, query(x, y));
  }
  function cursorFrame(buttons, pressed, released, defer) {
    const c = cursor;
    const ops = getOps();
    if (!ops.hitTest || !ops.setCursor || !ops.setCursorPos)
      return false;
    if (c.vw === 0) {
      const vp = hostViewport(ops);
      c.vw = vp ? vp.w : SCREEN_W;
      c.vh = vp ? vp.h : SCREEN_H;
      if (c.x < 0) {
        c.x = Math.floor(c.vw / 2);
        c.y = Math.floor(c.vh / 2);
      }
    }
    if (c.spriteDirty)
      cursorInitSprite(c, ops);
    let vx = analogX() * c.speed;
    let vy = analogY() * c.speed;
    if (c.dpadSpeed > 0 && vx === 0 && vy === 0) {
      if (buttons & BTN.LEFT)
        vx = -c.dpadSpeed;
      if (buttons & BTN.RIGHT)
        vx = c.dpadSpeed;
      if (buttons & BTN.UP)
        vy = -c.dpadSpeed;
      if (buttons & BTN.DOWN)
        vy = c.dpadSpeed;
    }
    let moved = c.fresh;
    if (vx !== 0 || vy !== 0) {
      const dt = ticksPerFrame() / TICKS_PER_SECOND;
      const nx = Math.min(Math.max(c.x + vx * dt, 0), c.vw - 1);
      const ny = Math.min(Math.max(c.y + vy * dt, 0), c.vh - 1);
      if (nx !== c.x || ny !== c.y) {
        c.x = nx;
        c.y = ny;
        moved = true;
      }
    }
    if (moved)
      ops.setCursorPos(c.x, c.y);
    const edges = (pressed | released) & c.button;
    const gen = inputGen;
    if (moved || edges !== 0 || gen !== c.gen) {
      c.gen = gen;
      c.fresh = false;
      c.target = cursorTarget(findMirror(hitRoot ?? root, ops.hitTest(c.x, c.y)));
    }
    const target = c.target;
    if (target !== focused)
      focusNode(target);
    if (pressed & c.button && target) {
      c.pressTarget = target;
    }
    if (c.pressTarget) {
      setPressedNode(target === c.pressTarget ? c.pressTarget : null);
      if (released & c.button) {
        const fire = target === c.pressTarget;
        c.pressTarget = null;
        setPressedNode(null);
        if (fire)
          firePress(defer);
      }
    } else if (released & c.button) {
      setPressedNode(null);
    }
    return true;
  }
  function handleFrame(buttons, defer) {
    const pressed = buttons & ~prevButtons;
    const released = prevButtons & ~buttons;
    prevButtons = buttons;
    if (cursor && cursorFrame(buttons, pressed, released, defer))
      return;
    if (released & BTN.CIRCLE)
      setPressedNode(null);
    if (pressed === 0)
      return;
    if (pressed & BTN.DOWN)
      moveFocus("down");
    if (pressed & BTN.RIGHT)
      moveFocus("right");
    if (pressed & BTN.UP)
      moveFocus("up");
    if (pressed & BTN.LEFT)
      moveFocus("left");
    if (pressed & BTN.CIRCLE) {
      setPressedNode(focused);
      firePress(defer);
    }
  }

  // framework/src/native-tree.ts
  var treeMutationHook = null;
  function setTreeMutationHook(fn) {
    treeMutationHook = fn;
  }
  function treeMutated() {
    __notifyTreeMutation();
    if (treeMutationHook)
      treeMutationHook();
  }
  function setDebugName(node, name) {
    node.debugName = name || undefined;
    treeMutated();
  }

  class NativeNode {
    constructor(id, type, text) {
      this.id = id;
      this.type = type;
      this.parent = null;
      this.children = [];
      if (text !== undefined)
        this.text = text;
    }
  }
  markNativeNode(NativeNode.prototype);
  var extension;
  function extendNodes(value, members) {
    extension = value;
    const {
      constructor: _,
      ...descriptors
    } = Object.getOwnPropertyDescriptors(members);
    Object.defineProperties(NativeNode.prototype, descriptors);
    for (const root of nativeRoots)
      value.created(root, "root");
  }
  var rootMirror = new NativeNode(ROOT_ID, NODE_TYPE.view);
  nativeRoots.add(rootMirror);
  var styleResolver = null;
  function setStyleResolver(fn) {
    styleResolver = fn;
  }
  var missCounters = {
    unknownClass: 0,
    unknownTexture: 0
  };
  var textures = new Map;
  function registerTexture(key, handle) {
    textures.set(key, handle);
  }
  function resolveTexture(key) {
    const handle = textures.get(key);
    if (handle === undefined) {
      if (getHost().strict) {
        throw new Error(`PocketJS: unknown image src "${key}" - no texture registered under that key`);
      }
      missCounters.unknownTexture++;
    }
    return handle;
  }
  var sprites = new Map;
  function registerSprite(key, meta) {
    sprites.set(key, meta);
  }
  var sweepSet = new Set;
  var retained = new Set;
  function subtreeHasRetained(node) {
    if (!node)
      return false;
    if (retained.has(node))
      return true;
    if (node.children) {
      for (let i = 0;i < node.children.length; i++) {
        if (subtreeHasRetained(node.children[i]))
          return true;
      }
    }
    return false;
  }
  function runSweep() {
    if (sweepSet.size === 0)
      return;
    const ops = getOps();
    const keep = [];
    for (const node of sweepSet) {
      if (!node)
        continue;
      if (node.parent !== null)
        continue;
      if (nativeRoots.has(node))
        continue;
      if (subtreeHasRetained(node)) {
        keep.push(node);
        continue;
      }
      clearNodeReferences(node);
      ops.destroyNode(node.id);
    }
    sweepSet.clear();
    for (let i = 0;i < keep.length; i++)
      sweepSet.add(keep[i]);
  }
  function adoptNativeRoot(id, tag = "native-root") {
    if (!Number.isInteger(id) || id <= ROOT_ID) {
      throw new Error(`PocketJS: invalid adopted native root id ${id}`);
    }
    const root = new NativeNode(id, NODE_TYPE.view);
    extension?.created(root, tag);
    nativeRoots.add(root);
    return root;
  }
  function releaseNativeRoot(root) {
    if (root === rootMirror)
      return;
    if (root.children.length > 0) {
      throw new Error("PocketJS: cannot release a native root with mounted children");
    }
    nativeRoots.delete(root);
    sweepSet.delete(root);
    retained.delete(root);
  }
  function createElement(tag) {
    const type = NODE_TYPE[tag];
    if (type === undefined) {
      throw new Error(`PocketJS: unknown element <${tag}> - only view/text/image exist`);
    }
    const node = new NativeNode(getOps().createNode(type), type);
    extension?.created(node, tag);
    return node;
  }
  function createTextNode(value) {
    value = String(value);
    const ops = getOps();
    const id = ops.createNode(NODE_TYPE.text);
    ops.setText(id, value);
    const node = new NativeNode(id, NODE_TYPE.text, value);
    extension?.created(node, "#text");
    return node;
  }
  function createCommentNode(data = "") {
    const node = createTextNode("");
    node.anchor = true;
    extension?.created(node, "#comment", data);
    return node;
  }
  function replaceText(node, value) {
    value = String(value);
    getOps().replaceText(node.id, value);
    node.text = value;
    treeMutated();
  }
  function isTextNode(node) {
    return node.type === NODE_TYPE.text;
  }
  function unlink(node) {
    const p = node.parent;
    if (!p)
      return;
    const i = p.children.indexOf(node);
    if (i >= 0)
      p.children.splice(i, 1);
    node.parent = null;
  }
  function insertNode(parent, node, anchor) {
    const ops = getOps();
    if (anchor && (anchor.parent !== parent || !parent.children.includes(anchor))) {
      throw new Error("PocketJS: insert anchor is not a child of parent");
    }
    if (anchor === node) {
      sweepSet.delete(node);
      return;
    }
    unlink(node);
    sweepSet.delete(node);
    ops.insertBefore(parent.id, node.id, anchor ? anchor.id : 0);
    if (anchor) {
      const i = parent.children.indexOf(anchor);
      parent.children.splice(i, 0, node);
    } else {
      parent.children.push(node);
    }
    node.parent = parent;
    treeMutated();
  }
  function removeNode(parent, node) {
    if (!node)
      return;
    notifyDetached(node);
    getOps().removeChild(parent.id, node.id);
    unlink(node);
    sweepSet.add(node);
    treeMutated();
  }
  function detachNode(parent, node) {
    removeNode(parent, node);
  }
  function getNextSibling(node) {
    const p = node.parent;
    if (!p)
      return;
    const i = p.children.indexOf(node);
    return i >= 0 ? p.children[i + 1] : undefined;
  }
  function setClass(node, value) {
    const ops = getOps();
    treeMutated();
    if (value == null || value === "") {
      ops.setStyle(node.id, STYLE_ID_NONE);
      return;
    }
    if (typeof value !== "string") {
      throw new Error("PocketJS: class must be a string literal of utilities");
    }
    const styleId = styleResolver ? styleResolver(value) : undefined;
    if (styleId === undefined) {
      if (getHost().strict) {
        throw new Error(`PocketJS: unknown class "${value}" - not in the compiled style table ` + "(dynamic classes must be ternaries of full literals)");
      }
      missCounters.unknownClass++;
      return;
    }
    ops.setStyle(node.id, styleId);
  }
  function setSrc(node, value) {
    const ops = getOps();
    if (value == null || value === "") {
      ops.setImage(node.id, -1);
      return;
    }
    if (typeof value !== "string") {
      throw new Error("PocketJS: src must be a string key");
    }
    const handle = resolveTexture(value);
    if (handle !== undefined)
      ops.setImage(node.id, handle);
  }
  function spriteStep(node, fallback, value = node.frameStep) {
    if (value == null)
      return fallback;
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new Error("PocketJS: frameStep must be a finite number");
    }
    return Math.min(65535, Math.max(1, Math.floor(value)));
  }
  function setSpriteSrc(node, value) {
    const ops = getOps();
    if (value == null || value === "") {
      ops.setSprite(node.id, -1, 0, 0, 0);
      return;
    }
    if (typeof value !== "string") {
      throw new Error("PocketJS: sprite must be a string key");
    }
    const meta = sprites.get(value);
    if (meta === undefined) {
      if (getHost().strict) {
        throw new Error(`PocketJS: unknown sprite "${value}" - no sprite atlas registered under that key`);
      }
      missCounters.unknownTexture++;
      return;
    }
    ops.setSprite(node.id, meta.handle, meta.frames, meta.cols, spriteStep(node, meta.step));
  }
  function setStyleObject(node, value, prev) {
    const ops = getOps();
    const next = value ?? {};
    const before = prev ?? {};
    let changed = false;
    for (const key in next) {
      const v = next[key];
      if (before[key] === v)
        continue;
      const propId = PROP[key];
      if (propId === undefined) {
        throw new Error(`PocketJS: unknown style prop '${key}' (see spec PROP)`);
      }
      ops.setProp(node.id, propId, encodePropValue(key, v));
      changed = true;
    }
    if (changed)
      treeMutated();
  }
  function setProp(node, name, value, prev) {
    if (value === prev && name !== "style")
      return value;
    if (name === "className")
      name = "class";
    extension?.prop(node, name, value);
    switch (name) {
      case "class":
        node.class = typeof value === "string" ? value : undefined;
        setClass(node, value);
        return value;
      case "onPress":
      case "on:press":
        registerPress(node, value);
        return value;
      case "src":
        setSrc(node, value);
        return value;
      case "sprite":
        node.sprite = value;
        setSpriteSrc(node, value);
        return value;
      case "frameStep":
        if (value != null)
          spriteStep(node, 1, value);
        node.frameStep = value;
        if (node.sprite != null) {
          const key = node.sprite;
          const meta = sprites.get(String(key));
          if (meta !== undefined) {
            getOps().setSprite(node.id, meta.handle, meta.frames, meta.cols, spriteStep(node, meta.step, value));
          } else {
            setSpriteSrc(node, key);
          }
        }
        return value;
      case "style":
        setStyleObject(node, value, prev);
        return value;
      case "focusable":
        registerFocusable(node, !!value);
        return value;
      case "debugName":
        setDebugName(node, value == null ? undefined : String(value));
        return value;
      case "ref":
      case "nodeRef":
      case "key":
      case "children":
        return value;
      default:
        break;
    }
    if (name === "classList") {
      throw new Error("PocketJS: classList is not supported - use ternaries of full class literals");
    }
    if (name.startsWith("on:") || name.startsWith("bool:") || name.startsWith("prop:")) {
      throw new Error(`PocketJS: unsupported namespaced attribute '${name}'`);
    }
    throw new Error(`PocketJS: unknown property '${name}' on <${tagName(node)}>`);
  }
  function clearContainer(container) {
    for (const child of [...container.children])
      removeNode(container, child);
  }
  function tagName(node) {
    for (const key of Object.keys(NODE_TYPE)) {
      if (NODE_TYPE[key] === node.type)
        return key;
    }
    return String(node.type);
  }

  // framework/src/native-dom.ts
  var DOM_ELEMENT = 1;
  var DOM_TEXT = 3;
  var DOM_COMMENT = 8;
  var NATIVE_ATTRIBUTE_NAMES = new Set(["class", "className", "style", "src", "sprite", "frameStep", "onPress", "on:press", "focusable", "debugName", "ref", "nodeRef", "key", "children"]);
  var UNCACHED = new Set(["children", "key", "ref", "nodeRef"]);
  var CLASS_LIST = {
    add() {},
    remove() {}
  };
  function cacheAttribute(node, name, value) {
    const attributes = node.domAttrs ??= {};
    if (value == null)
      delete attributes[name];
    else
      attributes[name] = value;
  }
  function setDomAttribute(node, name, value) {
    if (NATIVE_ATTRIBUTE_NAMES.has(name))
      setProp(node, name, value, node.domAttrs?.[name]);
    else
      cacheAttribute(node, name, value);
  }
  function cloneNativeNode(node, deep) {
    const nodeType = node.domNodeType ?? (isTextNode(node) ? DOM_TEXT : DOM_ELEMENT);
    const clone = nodeType === DOM_TEXT ? createTextNode(node.text ?? "") : nodeType === DOM_COMMENT ? createCommentNode(node.domData ?? "") : createElement(node.domTag ?? tagName(node));
    for (const key of Object.keys(node.domAttrs ?? {})) {
      setDomAttribute(clone, key, node.domAttrs[key]);
    }
    if (deep) {
      for (const child of node.children)
        insertNode(clone, cloneNativeNode(child, true));
    }
    return clone;
  }

  class DomMembers {
    get nodeType() {
      return this.domNodeType ?? (isTextNode(this) ? DOM_TEXT : DOM_ELEMENT);
    }
    get nodeValue() {
      return this.domNodeType === DOM_COMMENT ? this.domData ?? "" : this.text ?? "";
    }
    set nodeValue(value) {
      if (this.domNodeType === DOM_COMMENT)
        this.domData = String(value ?? "");
      else
        replaceText(this, String(value ?? ""));
    }
    get data() {
      return this.nodeValue;
    }
    set data(value) {
      this.nodeValue = value;
    }
    get textContent() {
      if (this.domNodeType === DOM_COMMENT)
        return this.domData ?? "";
      if (isTextNode(this))
        return this.text ?? "";
      return this.children.map((child) => child.text ?? "").join("");
    }
    set textContent(value) {
      const text = String(value ?? "");
      if (this.domNodeType === DOM_COMMENT) {
        this.domData = text;
      } else if (isTextNode(this)) {
        replaceText(this, text);
      } else {
        clearContainer(this);
        if (text)
          insertNode(this, createTextNode(text));
      }
    }
    get parentNode() {
      return this.parent;
    }
    get parentElement() {
      return this.parent;
    }
    get childNodes() {
      return this.children;
    }
    get firstChild() {
      return this.children[0] ?? null;
    }
    get lastChild() {
      return this.children[this.children.length - 1] ?? null;
    }
    get nextSibling() {
      return getNextSibling(this) ?? null;
    }
    get previousSibling() {
      const parent = this.parent;
      if (!parent)
        return null;
      const index = parent.children.indexOf(this);
      return index > 0 ? parent.children[index - 1] : null;
    }
    get tagName() {
      return (this.domTag ?? tagName(this)).toUpperCase();
    }
    get nodeName() {
      if (this.domNodeType === DOM_TEXT)
        return "#text";
      if (this.domNodeType === DOM_COMMENT)
        return "#comment";
      return this.tagName;
    }
    get className() {
      return String(this.domAttrs?.class ?? "");
    }
    set className(value) {
      setProp(this, "class", value, this.domAttrs?.class);
    }
    get isConnected() {
      return isConnected(this);
    }
    get style() {
      return this.style = {
        length: 0,
        item: () => ""
      };
    }
    set style(value) {
      Object.defineProperty(this, "style", {
        value,
        writable: true,
        configurable: true,
        enumerable: true
      });
    }
    get classList() {
      return CLASS_LIST;
    }
    appendChild(child) {
      insertNode(this, child);
      return child;
    }
    insertBefore(child, anchor) {
      insertNode(this, child, anchor ?? null);
      return child;
    }
    removeChild(child) {
      removeNode(this, child);
      return child;
    }
    replaceChild(next, current) {
      insertNode(this, next, current);
      removeNode(this, current);
      return current;
    }
    cloneNode(deep = false) {
      return cloneNativeNode(this, !!deep);
    }
    remove() {
      if (this.parent)
        removeNode(this.parent, this);
    }
    setAttribute(name, value) {
      setDomAttribute(this, name, value);
    }
    removeAttribute(name) {
      setDomAttribute(this, name, undefined);
    }
    getAttribute(name) {
      const value = this.domAttrs?.[name];
      return value == null ? null : String(value);
    }
    hasAttribute(name) {
      return this.domAttrs?.[name] != null;
    }
    hasChildNodes() {
      return this.children.length > 0;
    }
    contains(other) {
      let current = other ?? null;
      while (current) {
        if (current === this)
          return true;
        current = current.parent;
      }
      return false;
    }
    addEventListener() {}
    removeEventListener() {}
  }
  var installed = false;
  function installNativeDom() {
    if (installed)
      return;
    installed = true;
    extendNodes({
      created(node, tag, data) {
        node.domNodeType = tag === "#text" ? DOM_TEXT : tag === "#comment" ? DOM_COMMENT : DOM_ELEMENT;
        node.domTag = tag;
        if (data !== undefined)
          node.domData = data;
      },
      prop(node, name, value) {
        if (!UNCACHED.has(name))
          cacheAttribute(node, name, value);
      }
    }, DomMembers.prototype);
  }

  // framework/src/vue-vapor-dom.ts
  function parseAttrs(raw, node) {
    const re = /([A-Za-z_:][-A-Za-z0-9_:]*)(?:=(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
    let match;
    while (match = re.exec(raw)) {
      const value = match[2] ?? match[3] ?? match[4] ?? "";
      setProp(node, match[1], value, undefined);
    }
  }
  function parseTemplateHtml(html) {
    if (!html)
      return [];
    if (html.startsWith("<!--")) {
      const end = html.indexOf("-->");
      if (end >= 0) {
        return [createCommentNode(html.slice(4, end)), ...parseTemplateHtml(html.slice(end + 3))];
      }
    }
    if (!html.startsWith("<"))
      return [createTextNode(html)];
    const match = html.match(/^<([A-Za-z][A-Za-z0-9_-]*)([^>]*)>([\s\S]*)$/);
    if (!match)
      return [createTextNode(html)];
    const [, tag, attrs, rest] = match;
    const node = createElement(tag.toLowerCase());
    parseAttrs(attrs, node);
    const text = rest.replace(new RegExp(`</${tag}>$`, "i"), "");
    if (text)
      insertNode(node, createTextNode(text));
    return [node];
  }
  function createTemplate() {
    const content = {
      childNodes: [],
      get firstChild() {
        return this.childNodes[0] ?? null;
      }
    };
    let current = "";
    return {
      content,
      get innerHTML() {
        return current;
      },
      set innerHTML(value) {
        current = value;
        content.childNodes = parseTemplateHtml(value);
      }
    };
  }
  function createPocketDocument() {
    return {
      createElement(tag) {
        return tag === "template" ? createTemplate() : createElement(tag.toLowerCase());
      },
      createElementNS(_namespace, tag) {
        return createElement(tag.toLowerCase());
      },
      createTextNode(value = "") {
        return createTextNode(value);
      },
      createComment(value = "") {
        return createCommentNode(value);
      },
      querySelector() {
        return null;
      },
      addEventListener() {},
      removeEventListener() {}
    };
  }
  function makeDomClass(predicate) {
    return class {
      static [Symbol.hasInstance](value) {
        return predicate(value);
      }
    };
  }
  function installDomClass(target, name, predicate) {
    const existing = target[name];
    if (!existing) {
      target[name] = makeDomClass(predicate);
      return;
    }
    if (typeof existing !== "function")
      return;
    const nativeHasInstance = Function.prototype[Symbol.hasInstance].bind(existing);
    try {
      Object.defineProperty(existing, Symbol.hasInstance, {
        configurable: true,
        value(value) {
          return predicate(value) || nativeHasInstance(value);
        }
      });
    } catch {}
  }
  function installVueVaporDom() {
    installNativeDom();
    const g = globalThis;
    installDomClass(g, "Node", isNativeNode);
    installDomClass(g, "Element", (value) => isNativeNode(value) && value.domNodeType === 1);
    if (!g.HTMLElement)
      g.HTMLElement = g.Element;
    else
      installDomClass(g, "HTMLElement", (value) => isNativeNode(value) && value.domNodeType === 1);
    installDomClass(g, "Text", (value) => isNativeNode(value) && value.domNodeType === 3);
    installDomClass(g, "Comment", (value) => isNativeNode(value) && value.domNodeType === 8);
    if (!g.window)
      g.window = globalThis;
    g.__pocketDocument = createPocketDocument();
    if (!g.document)
      g.document = g.__pocketDocument;
  }

  // framework/src/prelude.ts
  installVueVaporDom();

  // framework/src/display.ts
  var roots2 = null;
  function layerStyle(width, height, overlay) {
    return overlay ? {
      width,
      height,
      posType: ENUMS.PosType.Absolute,
      insetT: 0,
      insetR: 0,
      insetB: 0,
      insetL: 0,
      zIndex: 1000,
      hitPass: 1
    } : {
      width,
      height,
      overflow: ENUMS.Overflow.Hidden
    };
  }
  function layer(width, height, overlay) {
    const node = createElement("view");
    setProp(node, "style", layerStyle(width, height, overlay), undefined);
    return node;
  }
  function mountAuxiliarySurface(ops) {
    const descriptor = ops.__auxiliarySurface;
    if (!descriptor) {
      roots2 = null;
      return null;
    }
    if (!Number.isInteger(descriptor.root) || descriptor.root <= 1 || !Number.isFinite(descriptor.w) || descriptor.w <= 0 || !Number.isFinite(descriptor.h) || descriptor.h <= 0) {
      throw new Error("PocketJS: invalid ui.__auxiliarySurface descriptor");
    }
    const native = adoptNativeRoot(descriptor.root, "auxiliary-root");
    const app = layer(descriptor.w, descriptor.h, false);
    const overlay = layer(descriptor.w, descriptor.h, true);
    insertNode(native, app);
    insertNode(native, overlay);
    roots2 = {
      native,
      app,
      overlay,
      viewport: Object.freeze({
        width: descriptor.w,
        height: descriptor.h
      })
    };
    return roots2;
  }
  function unmountAuxiliarySurface(ops) {
    const mounted = roots2;
    roots2 = null;
    if (!mounted)
      return;
    for (const child of mounted.native.children.splice(0)) {
      child.parent = null;
      ops.destroyNode(child.id);
    }
    releaseNativeRoot(mounted.native);
  }
  var auxiliaryListeners = new Set;
  function hasAuxiliarySurface() {
    return roots2 !== null;
  }
  function getAuxiliarySurfaceRoots() {
    if (!roots2) {
      throw new Error("PocketJS: AuxiliarySurface requires a resolved display.auxiliary capability");
    }
    return roots2;
  }

  // framework/src/devtools.ts
  var TAPE_CAP = 36000;
  var MOTION_TAPE_CAP = 600;
  var TOUCH_CHUNK_BITS = 7;
  var TOUCH_CHUNK_SIZE = 1 << TOUCH_CHUNK_BITS;
  function createTouchRing(surfaces = false) {
    return {
      pages: [],
      pageCount: 0,
      surfaces
    };
  }
  function writeTouch(ring, at, value, limit) {
    const page = at >>> TOUCH_CHUNK_BITS;
    const slot = at & TOUCH_CHUNK_SIZE - 1;
    let chunk = ring.pages[page];
    if (!value) {
      if (chunk?.sizes[slot]) {
        chunk.sizes[slot] = 0;
        if (--chunk.occupied === 0) {
          ring.pages[page] = undefined;
          if (--ring.pageCount === 0)
            ring.pages = [];
        }
      }
      return;
    }
    const length = Math.min(value.length, limit);
    if (!chunk) {
      let stride = 1;
      while (stride < length)
        stride *= 2;
      chunk = ring.pages[page] = {
        sizes: new Uint8Array(TOUCH_CHUNK_SIZE),
        words: ring.surfaces ? new Uint8Array(TOUCH_CHUNK_SIZE * stride) : new Float64Array(TOUCH_CHUNK_SIZE * stride),
        stride,
        occupied: 0
      };
      ring.pageCount++;
    } else if (length > chunk.stride) {
      let stride = chunk.stride;
      while (stride < length)
        stride *= 2;
      const words = ring.surfaces ? new Uint8Array(TOUCH_CHUNK_SIZE * stride) : new Float64Array(TOUCH_CHUNK_SIZE * stride);
      for (let frame = 0;frame < TOUCH_CHUNK_SIZE; frame++) {
        for (let word = 0;word < chunk.sizes[frame] - 1; word++) {
          words[frame * stride + word] = chunk.words[frame * chunk.stride + word];
        }
      }
      chunk.words = words;
      chunk.stride = stride;
    }
    if (!chunk.sizes[slot])
      chunk.occupied++;
    chunk.sizes[slot] = length + 1;
    for (let word = 0;word < length; word++) {
      chunk.words[slot * chunk.stride + word] = ring.surfaces ? value[word] === 1 ? 1 : 0 : value[word];
    }
  }
  function readTouch(ring, at) {
    const chunk = ring.pages[at >>> TOUCH_CHUNK_BITS];
    const slot = at & TOUCH_CHUNK_SIZE - 1;
    const size = chunk?.sizes[slot];
    if (!size)
      return null;
    const value = new Array(size - 1);
    for (let word = 0;word < value.length; word++)
      value[word] = chunk.words[slot * chunk.stride + word];
    return value;
  }
  var TREE_THROTTLE = 30;
  var STATS_EVERY = 30;
  var state = {
    ops: null,
    transport: null,
    app: undefined,
    frame: 0,
    tape: new Uint16Array(TAPE_CAP),
    tapeAnalog: new Uint16Array(TAPE_CAP),
    tapeRightAnalog: null,
    tapeTouch: null,
    tapeTouchSurfaces: null,
    tapeAxes: null,
    tapeMotion: null,
    tapeStart: 0,
    tapeLen: 0,
    tapeFirstFrame: 0,
    replayMasks: null,
    replayAnalog: null,
    replayRightAnalog: null,
    replayTouch: null,
    replayTouchSurfaces: null,
    replayAxes: null,
    replayMotion: null,
    replayAt: 0,
    paused: false,
    stepQueued: 0,
    inspectReportId: null,
    inspectAskedAt: 0,
    treeDirty: true,
    treeSentAt: -TREE_THROTTLE,
    saidHello: false,
    panelAttached: false,
    hostCalls: 0
  };
  function initDevtools(ops) {
    const g = globalThis;
    if (!g.console)
      g.console = {
        log() {},
        warn() {},
        error() {}
      };
    state.ops = ops;
    state.frame = 0;
    state.tapeStart = 0;
    state.tapeLen = 0;
    state.tapeFirstFrame = 0;
    state.tapeTouch = null;
    state.tapeRightAnalog = null;
    state.tapeTouchSurfaces = null;
    state.tapeAxes = null;
    state.tapeMotion = null;
    state.replayMasks = null;
    state.replayAnalog = null;
    state.replayRightAnalog = null;
    state.replayTouch = null;
    state.replayTouchSurfaces = null;
    state.replayAxes = null;
    state.replayMotion = null;
    state.paused = false;
    state.stepQueued = 0;
    state.inspectReportId = null;
    state.inspectAskedAt = 0;
    state.treeDirty = true;
    state.treeSentAt = -TREE_THROTTLE;
    state.saidHello = false;
    state.panelAttached = false;
    state.hostCalls = 0;
    state.app = globalThis.__pocketApp;
    const injected = globalThis.__pocketDevtoolsTransport;
    if (injected) {
      state.transport = injected;
    } else if (ops.__dbgActive?.() && ops.__dbgPoll && ops.__dbgSend) {
      state.transport = {
        send: (l) => ops.__dbgSend(l),
        recv: () => ops.__dbgPoll(),
        everyFrames: 10,
        listening: ops.__dbgConnected ? () => ops.__dbgConnected() : undefined,
        log: ops.__dbgLog ? (level, text) => ops.__dbgLog(level, text) : undefined
      };
    } else {
      state.transport = null;
    }
    if (state.transport) {
      setTreeMutationHook(() => {
        state.treeDirty = true;
      });
    } else {
      setTreeMutationHook(null);
    }
    bridgeConsole();
    globalThis.__pocketDevtools = api;
  }
  function wrapFrameHandler(h) {
    return (buttons, analogArg, touchArg, hitsArg, touchSurfacesArg, rightAnalogArg, axisDeltasArg, motionArg, textArg, pointerArg, touchPositionsArg) => {
      state.hostCalls++;
      if (state.transport) {
        pollTransport();
        flushInspectReport();
      }
      let mask = buttons;
      let analog = analogArg === undefined ? ANALOG_CENTER : analogArg & 65535;
      let rightAnalog = rightAnalogArg === undefined ? ANALOG_CENTER : rightAnalogArg & 65535;
      let touch = touchArg;
      let hits = hitsArg;
      let touchSurfaces = touchSurfacesArg;
      let axisDeltas = axisDeltasArg;
      let motion = motionArg;
      let pointer = pointerArg;
      let touchPositions = touchPositionsArg;
      if (state.replayMasks) {
        if (state.replayAt < state.replayMasks.length) {
          if (state.paused && state.stepQueued <= 0)
            return;
          axisDeltas = state.replayAxes?.[state.replayAt] ?? EMPTY_AXIS_DELTAS;
          motion = state.replayMotion?.[state.replayAt] ?? null;
          mask = state.replayMasks[state.replayAt];
          analog = state.replayAnalog ? state.replayAnalog[state.replayAt] : ANALOG_CENTER;
          rightAnalog = state.replayRightAnalog ? state.replayRightAnalog[state.replayAt] : ANALOG_CENTER;
          touch = state.replayTouch ? state.replayTouch[state.replayAt] : undefined;
          touchSurfaces = state.replayTouchSurfaces ? state.replayTouchSurfaces[state.replayAt] : undefined;
          hits = undefined;
          pointer = null;
          touchPositions = undefined;
          state.replayAt++;
        } else {
          state.replayMasks = null;
          state.replayAnalog = null;
          state.replayRightAnalog = null;
          state.replayTouch = null;
          state.replayTouchSurfaces = null;
          state.replayAxes = null;
          state.replayMotion = null;
          send({
            t: "replayDone",
            frame: state.frame
          });
        }
      }
      if (state.paused) {
        if (state.stepQueued <= 0)
          return;
        state.stepQueued--;
        state.ops?.debugStep?.();
      }
      axisDeltas = __takeAxisDeltas(axisDeltas);
      motion = __takeMotionState(motion);
      recordMask(mask, analog, touch, touchSurfaces, rightAnalog, axisDeltas, motion);
      state.frame++;
      try {
        h(mask, analog, touch, hits, touchSurfaces, rightAnalog, axisDeltas, motion, textArg, pointer, touchPositions);
      } catch (e) {
        send({
          t: "error",
          frame: state.frame,
          message: e instanceof Error ? e.message : String(e),
          stack: e instanceof Error ? e.stack : undefined
        });
        throw e;
      }
      if (state.transport)
        afterFrame();
    };
  }
  function recordMask(mask, analog, touch, touchSurfaces, rightAnalog, axisDeltas, motion) {
    const axes = axisDeltas?.length ? axisDeltas.map((value) => ({
      ...value
    })) : null;
    if (axes && !state.tapeAxes)
      state.tapeAxes = new Array(TAPE_CAP).fill(null);
    if (motion && !state.tapeMotion)
      state.tapeMotion = new Array(state.transport ? TAPE_CAP : MOTION_TAPE_CAP).fill(null);
    const right = rightAnalog ?? ANALOG_CENTER;
    if (right !== ANALOG_CENTER && !state.tapeRightAnalog)
      state.tapeRightAnalog = new Uint16Array(TAPE_CAP).fill(ANALOG_CENTER);
    const contacts = touch && touch.length > 0 ? touch : null;
    const contactCount = Math.min(contacts?.length ?? 0, 16);
    if (contacts && !state.tapeTouch) {
      state.tapeTouch = createTouchRing();
    }
    const surfaces = contacts && touchSurfaces ? touchSurfaces : null;
    if (surfaces && !state.tapeTouchSurfaces) {
      for (let word = 0;word < Math.min(surfaces.length, contactCount); word++) {
        if (surfaces[word] === 1) {
          state.tapeTouchSurfaces = createTouchRing(true);
          break;
        }
      }
    }
    const motionCap = state.tapeMotion?.length ?? 0;
    const limit = motionCap || TAPE_CAP;
    if (state.tapeLen >= limit) {
      const drop = state.tapeLen - limit + 1;
      for (let frame = 0;frame < drop; frame++) {
        const gone = (state.tapeStart + frame) % TAPE_CAP;
        if (state.tapeTouch)
          writeTouch(state.tapeTouch, gone, null, 0);
        if (state.tapeTouchSurfaces)
          writeTouch(state.tapeTouchSurfaces, gone, null, 0);
        if (state.tapeAxes)
          state.tapeAxes[gone] = null;
      }
      state.tapeStart = (state.tapeStart + drop) % TAPE_CAP;
      state.tapeFirstFrame += drop;
      state.tapeLen -= drop;
    }
    const at = (state.tapeStart + state.tapeLen) % TAPE_CAP;
    state.tape[at] = mask;
    state.tapeAnalog[at] = analog;
    if (state.tapeRightAnalog)
      state.tapeRightAnalog[at] = right;
    if (state.tapeTouch)
      writeTouch(state.tapeTouch, at, contacts, contactCount);
    if (state.tapeTouchSurfaces)
      writeTouch(state.tapeTouchSurfaces, at, surfaces, contactCount);
    if (state.tapeAxes)
      state.tapeAxes[at] = axes;
    if (state.tapeMotion)
      state.tapeMotion[(state.tapeFirstFrame + state.tapeLen) % motionCap] = motion ?? null;
    state.tapeLen++;
  }
  function rlePairs(ring) {
    const out = [];
    for (let i = 0;i < state.tapeLen; i++) {
      const v = ring[(state.tapeStart + i) % TAPE_CAP];
      const last = out[out.length - 1];
      if (last && last[0] === v)
        last[1]++;
      else
        out.push([v, 1]);
    }
    return out;
  }
  function exportTape() {
    const tape = {
      v: 1,
      app: state.app,
      frames: state.tapeLen,
      masks: rlePairs(state.tape),
      startFrame: state.tapeFirstFrame
    };
    const analog = rlePairs(state.tapeAnalog);
    if (analog.length > 1 || analog.length === 1 && analog[0][0] !== ANALOG_CENTER) {
      tape.analog = analog;
    }
    if (state.tapeRightAnalog) {
      const right = rlePairs(state.tapeRightAnalog);
      if (right.some(([value]) => value !== ANALOG_CENTER))
        tape.rightAnalog = right;
    }
    if (state.tapeTouch) {
      const touch = [];
      for (let i = 0;i < state.tapeLen; i++) {
        const contacts = readTouch(state.tapeTouch, (state.tapeStart + i) % TAPE_CAP);
        if (contacts)
          touch.push([i, contacts]);
      }
      if (touch.length > 0) {
        tape.v = 2;
        tape.touch = touch;
      }
    }
    if (state.tapeTouchSurfaces) {
      const touchSurfaces = [];
      for (let i = 0;i < state.tapeLen; i++) {
        const surfaces = readTouch(state.tapeTouchSurfaces, (state.tapeStart + i) % TAPE_CAP);
        if (surfaces)
          touchSurfaces.push([i, surfaces]);
      }
      if (touchSurfaces.length > 0) {
        tape.v = 3;
        tape.touchSurfaces = touchSurfaces;
      }
    }
    if (state.tapeAxes) {
      const axes = [];
      for (let i = 0;i < state.tapeLen; i++) {
        const deltas = state.tapeAxes[(state.tapeStart + i) % TAPE_CAP];
        if (deltas)
          axes.push([i, deltas.map((value) => ({
            ...value
          }))]);
      }
      if (axes.length) {
        tape.v = 4;
        tape.axes = axes;
      }
    }
    if (state.tapeMotion) {
      const motion = [];
      for (let i = 0;i < state.tapeLen; i++) {
        const estimate = state.tapeMotion[(state.tapeFirstFrame + i) % state.tapeMotion.length];
        if (estimate)
          motion.push([i, __copyMotionState(estimate)]);
      }
      if (motion.length) {
        tape.v = 5;
        tape.motion = motion;
      }
    }
    return tape;
  }
  function expandPairs(pairs, fill, total) {
    const out = new Uint16Array(total).fill(fill);
    let at = 0;
    for (const [v, n] of pairs) {
      out.fill(v, at, Math.min(at + n, total));
      at += n;
    }
    return out;
  }
  function expandTape(tape) {
    let total = 0;
    for (const [, n] of tape.masks)
      total += n;
    return expandPairs(tape.masks, 0, total);
  }
  function expandTapeAnalog(tape) {
    let total = 0;
    for (const [, n] of tape.masks)
      total += n;
    return expandPairs(tape.analog ?? [], ANALOG_CENTER, total);
  }
  function expandTapeRightAnalog(tape) {
    return expandPairs(tape.rightAnalog ?? [], ANALOG_CENTER, tape.masks.reduce((n, [, count]) => n + count, 0));
  }
  function expandTapeTouch(tape) {
    let total = 0;
    for (const [, n] of tape.masks)
      total += n;
    const out = new Array(total).fill(undefined);
    for (const [frame, contacts] of tape.touch ?? []) {
      if (frame >= 0 && frame < total)
        out[frame] = contacts;
    }
    return out;
  }
  function expandTapeAxes(tape) {
    const total = tape.masks.reduce((n, [, count]) => n + count, 0);
    const out = new Array(total).fill(undefined);
    for (const [frame, deltas] of tape.axes ?? []) {
      if (Number.isInteger(frame) && frame >= 0 && frame < total)
        out[frame] = deltas.map((value) => ({
          ...value
        }));
    }
    return out;
  }
  function expandTapeMotion(tape) {
    const total = tape.masks.reduce((n, [, count]) => n + count, 0);
    const out = new Array(total).fill(undefined);
    for (const [frame, estimate] of tape.motion ?? []) {
      if (Number.isInteger(frame) && frame >= 0 && frame < total)
        out[frame] = __copyMotionState(estimate);
    }
    return out;
  }
  function expandTapeTouchSurfaces(tape) {
    let total = 0;
    for (const [, n] of tape.masks)
      total += n;
    const out = new Array(total).fill(undefined);
    for (const [frame, surfaces] of tape.touchSurfaces ?? []) {
      if (frame >= 0 && frame < total)
        out[frame] = surfaces;
    }
    return out;
  }
  function send(msg) {
    try {
      state.transport?.send(JSON.stringify(msg));
    } catch {}
  }
  function pollTransport() {
    const t = state.transport;
    const every = t.everyFrames ?? 1;
    if (every > 1 && state.hostCalls % every !== 0)
      return;
    if (!state.saidHello) {
      state.saidHello = true;
      send({
        t: "hello",
        app: state.app,
        host: hostKind(),
        frame: state.frame
      });
    }
    for (let guard = 0;guard < 64; guard++) {
      const chunk = t.recv();
      if (!chunk)
        break;
      for (const line of chunk.split(`
`)) {
        if (line.trim())
          handleMessage(line);
      }
    }
  }
  function handleMessage(line) {
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      return;
    }
    const ops = state.ops;
    switch (msg.t) {
      case "inspect": {
        const id = typeof msg.id === "number" ? msg.id : 0;
        ops?.debugInspect?.(id);
        state.inspectReportId = id || null;
        state.inspectAskedAt = state.hostCalls;
        if (!id)
          send({
            t: "inspect",
            id: 0,
            rect: null
          });
        break;
      }
      case "pause":
        state.paused = true;
        state.stepQueued = 0;
        ops?.debugPause?.(true);
        sendStats();
        break;
      case "resume":
        state.paused = false;
        ops?.debugPause?.(false);
        sendStats();
        break;
      case "step":
        state.stepQueued += typeof msg.n === "number" && msg.n > 0 ? msg.n : 1;
        break;
      case "getTree":
        sendTree();
        break;
      case "eval": {
        let ok = true;
        let value;
        try {
          value = fmt((0, eval)(String(msg.code)));
        } catch (e) {
          ok = false;
          value = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
        }
        send({
          t: "evalResult",
          id: msg.id,
          ok,
          value
        });
        break;
      }
      case "dumpTape":
        send({
          t: "tape",
          tape: exportTape()
        });
        break;
      case "devStats": {
        let data = null;
        const raw = ops?.debugStats?.();
        if (raw) {
          try {
            data = JSON.parse(raw);
          } catch {
            data = null;
          }
        }
        send({
          t: "devStats",
          frame: state.frame,
          data
        });
        break;
      }
      case "screenshot": {
        if (ops?.__dbgShot?.()) {
          send({
            t: "screenshotRaw",
            file: "shot.raw",
            w: 480,
            h: 272,
            stride: 512,
            frame: state.frame
          });
        } else {
          send({
            t: "log",
            level: "warn",
            args: ["screenshot: not supported on this host"]
          });
        }
        break;
      }
      case "replay": {
        const tape = msg.tape;
        if (tape && Array.isArray(tape.masks)) {
          state.replayMotion = tape.motion ? expandTapeMotion(tape) : null;
          state.replayAxes = tape.axes ? expandTapeAxes(tape) : null;
          state.replayMasks = expandTape(tape);
          state.replayAnalog = tape.analog ? expandTapeAnalog(tape) : null;
          state.replayRightAnalog = tape.rightAnalog ? expandTapeRightAnalog(tape) : null;
          state.replayTouch = tape.touch ? expandTapeTouch(tape) : null;
          state.replayTouchSurfaces = tape.touchSurfaces ? expandTapeTouchSurfaces(tape) : null;
          state.replayAt = 0;
        }
        break;
      }
      default:
        break;
    }
  }
  function panelListening() {
    const listening = state.transport?.listening;
    return !listening || listening();
  }
  function afterFrame() {
    if (!panelListening()) {
      state.panelAttached = false;
      return;
    }
    if (!state.panelAttached) {
      state.panelAttached = true;
      state.treeDirty = true;
      state.treeSentAt = -TREE_THROTTLE;
    }
    if (state.treeDirty && state.frame - state.treeSentAt >= TREE_THROTTLE) {
      sendTree();
    }
    if (state.frame % STATS_EVERY === 0)
      sendStats();
  }
  function flushInspectReport() {
    const id = state.inspectReportId;
    if (id == null)
      return;
    const ops = state.ops;
    if (!ops?.debugRectXY || !ops.debugRectWH) {
      state.inspectReportId = null;
      return;
    }
    const xy = ops.debugRectXY();
    if (xy === -1) {
      if (state.hostCalls - state.inspectAskedAt > 60) {
        state.inspectReportId = null;
        send({
          t: "inspect",
          id,
          rect: null
        });
      }
      return;
    }
    const wh = ops.debugRectWH();
    state.inspectReportId = null;
    send({
      t: "inspect",
      id,
      rect: [xy << 16 >> 16, xy >> 16, wh & 65535, wh >> 16 & 65535]
    });
  }
  function sendStats() {
    send({
      t: "stats",
      frame: state.frame,
      nodes: countMountedNodes(),
      tapeLen: state.tapeLen,
      paused: state.paused
    });
  }
  function sendTree() {
    state.treeDirty = false;
    state.treeSentAt = state.frame;
    send({
      t: "tree",
      frame: state.frame,
      root: serializeMountedTree()
    });
  }
  function isTreeMirror(value) {
    if (value == null || typeof value !== "object")
      return false;
    const candidate = value;
    return typeof candidate.id === "number" && typeof candidate.type === "number";
  }
  function forEachTreeMirror(value, visit) {
    if (Array.isArray(value)) {
      for (const entry of value)
        forEachTreeMirror(entry, visit);
      return;
    }
    if (isTreeMirror(value)) {
      visit(value);
      return;
    }
    if (value != null && typeof value === "object") {
      const nodes = value.nodes;
      if (nodes !== undefined)
        forEachTreeMirror(nodes, visit);
    }
  }
  function forEachTreeChild(node, visit) {
    const children = Array.isArray(node.children) ? node.children : [];
    for (const child of children)
      forEachTreeMirror(child, visit);
  }
  function serializeNode(node) {
    const out = {
      i: node.id,
      t: node === rootMirror ? "root" : node.text === undefined ? tagName(node) : "#text"
    };
    if (node.debugName)
      out.n = node.debugName;
    if (node.class)
      out.c = node.class;
    if (node.text)
      out.x = node.text.length > 80 ? node.text.slice(0, 79) + "…" : node.text;
    const kids = [];
    forEachTreeChild(node, (child) => {
      if (child.anchor)
        return;
      kids.push(serializeNode(child));
    });
    if (kids.length)
      out.k = kids;
    return out;
  }
  function namedSurfaceRoot(node, name) {
    const out = serializeNode(node);
    if (!out.n)
      out.n = name;
    return out;
  }
  function serializeMountedTree() {
    if (!hasAuxiliarySurface())
      return serializeNode(rootMirror);
    return {
      i: 0,
      t: "surfaces",
      v: 1,
      n: "Displays",
      k: [namedSurfaceRoot(rootMirror, "Primary display"), namedSurfaceRoot(getAuxiliarySurfaceRoots().native, "Auxiliary display")]
    };
  }
  function countNodes(node) {
    let n = 1;
    forEachTreeChild(node, (child) => {
      n += countNodes(child);
    });
    return n;
  }
  function countMountedNodes() {
    let count = countNodes(rootMirror);
    if (hasAuxiliarySurface())
      count += countNodes(getAuxiliarySurfaceRoots().native);
    return count;
  }
  function bridgeConsole() {
    const g = globalThis;
    if (!g.console)
      g.console = {};
    const c = g.console;
    const bridge = state.transport ? {
      send,
      listening: panelListening,
      log: state.transport.log
    } : {
      send() {},
      listening: () => false
    };
    if (c.__pocketBridge) {
      c.__pocketBridge.current = bridge;
      return;
    }
    if (!state.transport)
      return;
    const holder = {
      current: bridge
    };
    c.__pocketBridge = holder;
    for (const level of ["log", "warn", "error"]) {
      const original = c[level];
      c[level] = (...args) => {
        if (holder.current.listening())
          holder.current.send({
            t: "log",
            level,
            args: args.map((a) => fmt(a))
          });
        holder.current.log?.(level, args.map((a) => fmt(a)).join(" "));
        original?.apply(c, args);
      };
    }
  }
  function fmt(v, depth = 0) {
    if (v === undefined)
      return "undefined";
    if (v === null)
      return "null";
    const t = typeof v;
    if (t === "string") {
      const s = v;
      return depth === 0 ? clip(s) : JSON.stringify(clip(s));
    }
    if (t === "number" || t === "boolean" || t === "bigint")
      return String(v);
    if (t === "function") {
      const name = v.name;
      return name ? `[function ${name}]` : "[function]";
    }
    if (depth >= 3)
      return Array.isArray(v) ? "[…]" : "{…}";
    if (Array.isArray(v)) {
      const items = v.slice(0, 20).map((x) => fmt(x, depth + 1));
      if (v.length > 20)
        items.push(`… ${v.length - 20} more`);
      return `[${items.join(", ")}]`;
    }
    if (v instanceof Error)
      return `${v.name}: ${v.message}`;
    const entries = Object.entries(v).slice(0, 20);
    const body = entries.map(([k, x]) => `${k}: ${fmt(x, depth + 1)}`).join(", ");
    return `{${body}}`;
  }
  function clip(s) {
    return s.length > 200 ? s.slice(0, 199) + "…" : s;
  }
  function hostKind() {
    const ops = state.ops;
    if (typeof ops?.__host === "string")
      return ops.__host;
    if (ops?.__textures !== undefined)
      return "psp";
    if (typeof globalThis.document !== "undefined")
      return "web";
    return "headless";
  }
  var api = {
    get frame() {
      return state.frame;
    },
    dumpTape: () => exportTape(),
    replay: (tape) => {
      state.replayMotion = tape.motion ? expandTapeMotion(tape) : null;
      state.replayAxes = tape.axes ? expandTapeAxes(tape) : null;
      state.replayMasks = expandTape(tape);
      state.replayAnalog = tape.analog ? expandTapeAnalog(tape) : null;
      state.replayRightAnalog = tape.rightAnalog ? expandTapeRightAnalog(tape) : null;
      state.replayTouch = tape.touch ? expandTapeTouch(tape) : null;
      state.replayTouchSurfaces = tape.touchSurfaces ? expandTapeTouchSurfaces(tape) : null;
      state.replayAt = 0;
    }
  };

  // framework/src/vue-vapor-flush.ts
  var flush;
  function installVueFrameFlush(callback) {
    flush = callback;
  }
  function flushVueUpdates() {
    flush?.();
  }

  // node_modules/vue/dist/vue.runtime-with-vapor.esm-browser.prod.js
  function e(e) {
    let t = Object.create(null);
    for (let n of e.split(`,`))
      t[n] = 1;
    return (e) => (e in t);
  }
  var t = {};
  var n = [];
  var r = () => {};
  var i = () => false;
  var a = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97);
  var o = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123;
  var s = (e) => e.startsWith(`onUpdate:`);
  var c = Object.assign;
  var u = Object.prototype.hasOwnProperty;
  var d = (e, t) => u.call(e, t);
  var f = Array.isArray;
  var p = (e) => C(e) === `[object Map]`;
  var m = (e) => C(e) === `[object Set]`;
  var g = (e) => C(e) === `[object RegExp]`;
  var _ = (e) => typeof e == `function`;
  var v = (e) => typeof e == `string`;
  var y = (e) => typeof e == `symbol`;
  var b = (e) => typeof e == `object` && !!e;
  var x = (e) => (b(e) || _(e)) && _(e.then) && _(e.catch);
  var S = Object.prototype.toString;
  var C = (e) => S.call(e);
  var ee = (e) => C(e).slice(8, -1);
  var w = (e) => C(e) === `[object Object]`;
  var T = (e) => v(e) && e !== `NaN` && e[0] !== `-` && `` + parseInt(e, 10) === e;
  var E = e(`,key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted`);
  var te = e(`slot,component`);
  var ne = (e) => {
    let t = Object.create(null);
    return (n) => t[n] || (t[n] = e(n));
  };
  var re = /-(\w)/g;
  var ie = (e, t) => t ? t.toUpperCase() : ``;
  var D = ne((e) => e.replace(re, ie));
  var ae = /\B([A-Z])/g;
  var oe = ne((e) => e.replace(ae, `-$1`).toLowerCase());
  var se = ne((e) => e.charAt(0).toUpperCase() + e.slice(1));
  var ce = ne((e) => e ? `on${se(e)}` : ``);
  var le = (e) => `${e === `modelValue` || e === `model-value` ? `model` : e}Modifiers${e === `model` ? `$` : ``}`;
  var O = (e, t) => !Object.is(e, t);
  var ue = (e, ...t) => {
    for (let n = 0;n < e.length; n++)
      e[n](...t);
  };
  var de = (e, t, n, r = false) => {
    Object.defineProperty(e, t, { configurable: true, enumerable: false, writable: r, value: n });
  };
  var fe = (e) => {
    let t = parseFloat(e);
    return isNaN(t) ? e : t;
  };
  var pe = (e) => {
    let t = v(e) ? Number(e) : NaN;
    return isNaN(t) ? e : t;
  };
  var me;
  var he = () => me || (me = typeof globalThis < `u` ? globalThis : typeof self < `u` ? self : typeof window < `u` ? window : typeof global < `u` ? global : {});
  function ge(e) {
    return e !== `PROGRESS` && !e.includes(`-`);
  }
  var _e = e(`Infinity,undefined,NaN,isFinite,isNaN,parseFloat,parseInt,decodeURI,decodeURIComponent,encodeURI,encodeURIComponent,Math,Number,Date,Array,Object,Boolean,String,RegExp,Map,Set,JSON,Intl,BigInt,console,Error,Symbol`);
  function ve(e) {
    if (f(e)) {
      let t = {};
      for (let n = 0;n < e.length; n++) {
        let r = e[n], i = v(r) ? Se(r) : ve(r);
        if (i)
          for (let e in i)
            t[e] = i[e];
      }
      return t;
    } else if (v(e) || b(e))
      return e;
  }
  var ye = /;(?![^(]*\))/g;
  var be = /:([^]+)/;
  var xe = /\/\*[^]*?\*\//g;
  function Se(e) {
    let t = {};
    return e.replace(xe, ``).split(ye).forEach((e) => {
      if (e) {
        let n = e.split(be);
        n.length > 1 && (t[n[0].trim()] = n[1].trim());
      }
    }), t;
  }
  function Ce(e) {
    let t = ``;
    if (v(e))
      t = e;
    else if (f(e))
      for (let n = 0;n < e.length; n++) {
        let r = Ce(e[n]);
        r && (t += r + ` `);
      }
    else if (b(e))
      for (let n in e)
        e[n] && (t += n + ` `);
    return t.trim();
  }
  var Te = `itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,readonly`;
  var Ee = e(Te);
  var De = e(Te + `,async,autofocus,autoplay,controls,default,defer,disabled,hidden,inert,loop,open,required,reversed,scoped,seamless,checked,muted,multiple,selected`);
  function Oe(e) {
    return !!e || e === ``;
  }
  var ke = e(`accept,accept-charset,accesskey,action,align,allow,alt,async,autocapitalize,autocomplete,autofocus,autoplay,background,bgcolor,border,buffered,capture,challenge,charset,checked,cite,class,code,codebase,color,cols,colspan,content,contenteditable,contextmenu,controls,coords,crossorigin,csp,data,datetime,decoding,default,defer,dir,dirname,disabled,download,draggable,dropzone,enctype,enterkeyhint,for,form,formaction,formenctype,formmethod,formnovalidate,formtarget,headers,height,hidden,high,href,hreflang,http-equiv,icon,id,importance,inert,integrity,ismap,itemprop,keytype,kind,label,lang,language,loading,list,loop,low,manifest,max,maxlength,minlength,media,min,multiple,muted,name,novalidate,open,optimum,pattern,ping,placeholder,poster,preload,radiogroup,readonly,referrerpolicy,rel,required,reversed,rows,rowspan,sandbox,scope,scoped,selected,shape,size,sizes,slot,span,spellcheck,src,srcdoc,srclang,srcset,start,step,style,summary,tabindex,target,title,translate,type,usemap,value,width,wrap`);
  var Ae = e(`xmlns,accent-height,accumulate,additive,alignment-baseline,alphabetic,amplitude,arabic-form,ascent,attributeName,attributeType,azimuth,baseFrequency,baseline-shift,baseProfile,bbox,begin,bias,by,calcMode,cap-height,class,clip,clipPathUnits,clip-path,clip-rule,color,color-interpolation,color-interpolation-filters,color-profile,color-rendering,contentScriptType,contentStyleType,crossorigin,cursor,cx,cy,d,decelerate,descent,diffuseConstant,direction,display,divisor,dominant-baseline,dur,dx,dy,edgeMode,elevation,enable-background,end,exponent,fill,fill-opacity,fill-rule,filter,filterRes,filterUnits,flood-color,flood-opacity,font-family,font-size,font-size-adjust,font-stretch,font-style,font-variant,font-weight,format,from,fr,fx,fy,g1,g2,glyph-name,glyph-orientation-horizontal,glyph-orientation-vertical,glyphRef,gradientTransform,gradientUnits,hanging,height,href,hreflang,horiz-adv-x,horiz-origin-x,id,ideographic,image-rendering,in,in2,intercept,k,k1,k2,k3,k4,kernelMatrix,kernelUnitLength,kerning,keyPoints,keySplines,keyTimes,lang,lengthAdjust,letter-spacing,lighting-color,limitingConeAngle,local,marker-end,marker-mid,marker-start,markerHeight,markerUnits,markerWidth,mask,maskContentUnits,maskUnits,mathematical,max,media,method,min,mode,name,numOctaves,offset,opacity,operator,order,orient,orientation,origin,overflow,overline-position,overline-thickness,panose-1,paint-order,path,pathLength,patternContentUnits,patternTransform,patternUnits,ping,pointer-events,points,pointsAtX,pointsAtY,pointsAtZ,preserveAlpha,preserveAspectRatio,primitiveUnits,r,radius,referrerPolicy,refX,refY,rel,rendering-intent,repeatCount,repeatDur,requiredExtensions,requiredFeatures,restart,result,rotate,rx,ry,scale,seed,shape-rendering,slope,spacing,specularConstant,specularExponent,speed,spreadMethod,startOffset,stdDeviation,stemh,stemv,stitchTiles,stop-color,stop-opacity,strikethrough-position,strikethrough-thickness,string,stroke,stroke-dasharray,stroke-dashoffset,stroke-linecap,stroke-linejoin,stroke-miterlimit,stroke-opacity,stroke-width,style,surfaceScale,systemLanguage,tabindex,tableValues,target,targetX,targetY,text-anchor,text-decoration,text-rendering,textLength,to,transform,transform-origin,type,u1,u2,underline-position,underline-thickness,unicode,unicode-bidi,unicode-range,units-per-em,v-alphabetic,v-hanging,v-ideographic,v-mathematical,values,vector-effect,version,vert-adv-y,vert-origin-x,vert-origin-y,viewBox,viewTarget,visibility,width,widths,word-spacing,writing-mode,x,x-height,x1,x2,xChannelSelector,xlink:actuate,xlink:arcrole,xlink:href,xlink:role,xlink:show,xlink:title,xlink:type,xmlns:xlink,xml:base,xml:lang,xml:space,y,y1,y2,yChannelSelector,z,zoomAndPan`);
  function Me(e, t) {
    return t === `spellcheck` || t === `draggable` || t === `translate` || t === `autocorrect` || t === `form` || t === `list` && e === `INPUT` || t === `type` && e === `TEXTAREA` || (t === `width` || t === `height`) && (e === `IMG` || e === `VIDEO` || e === `CANVAS` || e === `SOURCE`) || t === `sandbox` && e === `IFRAME`;
  }
  var Ie = (e) => !!(e && e.__v_isRef === true);
  var Le = (e) => {
    switch (typeof e) {
      case `string`:
        return e;
      case `object`:
        if (e) {
          if (Ie(e))
            return Le(e.value);
          if (f(e) || e.toString === S || !_(e.toString))
            return JSON.stringify(e, Re, 2);
        }
      default:
        return e == null ? `` : String(e);
    }
  };
  var Re = (e, t) => Ie(t) ? Re(e, t.value) : p(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[ze(t, r) + ` =>`] = n, e), {}) } : m(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => ze(e)) } : y(t) ? ze(t) : b(t) && !f(t) && !w(t) ? String(t) : t;
  var ze = (e, t = ``) => {
    var n;
    return y(e) ? `Symbol(${(n = e.description) == null ? t : n})` : e;
  };
  var He = [];
  var Ue = 0;
  var We;
  var Ge = 0;
  function Ke() {
    ++Ge;
  }
  function qe() {
    --Ge;
  }
  var Je = 0;
  var Ye = 0;
  var Xe = 0;
  function k(e) {
    try {
      return We;
    } finally {
      We = e;
    }
  }
  function Ze() {
    ++Ue;
  }
  function Qe() {
    !--Ue && Xe && it();
  }
  function $e(e, t) {
    let n = t.depsTail;
    if (n !== undefined && n.dep === e)
      return;
    let r = n === undefined ? t.deps : n.nextDep;
    if (r !== undefined && r.dep === e) {
      r.version = Je, t.depsTail = r;
      return;
    }
    let i = e.subsTail;
    if (i !== undefined && i.version === Je && i.sub === t)
      return;
    let a = t.depsTail = e.subsTail = { version: Je, dep: e, sub: t, prevDep: n, nextDep: r, prevSub: i, nextSub: undefined };
    r !== undefined && (r.prevDep = a), n === undefined ? t.deps = a : n.nextDep = a, i === undefined ? e.subs = a : i.nextSub = a;
  }
  function et(e, t = e.sub) {
    let { dep: n, prevDep: r, nextDep: i, nextSub: a, prevSub: o } = e;
    if (i === undefined ? t.depsTail = r : i.prevDep = r, r === undefined ? t.deps = i : r.nextDep = i, a === undefined ? n.subsTail = o : a.prevSub = o, o !== undefined)
      o.nextSub = a;
    else if ((n.subs = a) === undefined) {
      let e = n.deps;
      if (e !== undefined) {
        do
          e = et(e, n);
        while (e !== undefined);
        n.flags |= 16;
      }
    }
    return i;
  }
  function tt(e) {
    let t = e.nextSub, n;
    top:
      do {
        let r = e.sub, i = r.flags;
        if (i & 3 && (i & 60 ? i & 12 ? i & 4 ? !(i & 48) && st(e, r) ? (r.flags = i | 40, i &= 1) : i = 0 : r.flags = i & -9 | 32 : i = 0 : (r.flags = i | 32, Ge && (r.flags |= 8)), i & 2 && (He[Xe++] = r), i & 1)) {
          let i = r.subs;
          if (i !== undefined) {
            e = i, i.nextSub !== undefined && (n = { value: t, prev: n }, t = e.nextSub);
            continue;
          }
        }
        if ((e = t) !== undefined) {
          t = e.nextSub;
          continue;
        }
        for (;n !== undefined; )
          if (e = n.value, n = n.prev, e !== undefined) {
            t = e.nextSub;
            continue top;
          }
        break;
      } while (true);
  }
  function nt(e) {
    return ++Je, e.depsTail = undefined, e.flags = e.flags & -57 | 4, k(e);
  }
  function rt(e, t) {
    We = t;
    let n = e.depsTail, r = n === undefined ? e.deps : n.nextDep;
    for (;r !== undefined; )
      r = et(r, e);
    e.flags &= -5;
  }
  function it() {
    for (;Ye < Xe; ) {
      let e = He[Ye];
      He[Ye++] = undefined, e.notify();
    }
    Ye = 0, Xe = 0;
  }
  function at(e, t) {
    let n, r = 0;
    top:
      do {
        let i = e.dep, a = i.flags, o = false;
        if (t.flags & 16)
          o = true;
        else if ((a & 17) == 17) {
          let e = i.subs;
          i.update() && (e.nextSub !== undefined && ot(e), o = true);
        } else if ((a & 33) == 33) {
          n = { value: e, prev: n }, e = i.deps, t = i, ++r;
          continue;
        }
        if (!o && e.nextDep !== undefined) {
          e = e.nextDep;
          continue;
        }
        for (;r; ) {
          if (--r, e = n.value, n = n.prev, o) {
            let n = t.subs;
            if (t.update()) {
              n.nextSub !== undefined && ot(n), t = e.sub;
              continue;
            }
          } else
            t.flags &= -33;
          if (t = e.sub, e.nextDep !== undefined) {
            e = e.nextDep;
            continue top;
          }
          o = false;
        }
        return o && !!t.flags;
      } while (true);
  }
  function ot(e) {
    do {
      let t = e.sub, n = e.nextSub, r = t.flags;
      (r & 48) == 32 && (t.flags = r | 16), e = n;
    } while (e !== undefined);
  }
  function st(e, t) {
    let n = t.depsTail;
    for (;n !== undefined; ) {
      if (n === e)
        return true;
      n = n.prevDep;
    }
    return false;
  }
  var ct = class {
    constructor(e, t) {
      this.map = e, this.key = t, this._subs = undefined, this.subsTail = undefined, this.flags = 0;
    }
    get subs() {
      return this._subs;
    }
    set subs(e) {
      this._subs = e, e === undefined && this.map.delete(this.key);
    }
  };
  var lt = new WeakMap;
  var ut = Symbol(``);
  var dt = Symbol(``);
  var ft = Symbol(``);
  function pt(e, t, n) {
    if (We !== undefined) {
      let t = lt.get(e);
      t || lt.set(e, t = new Map);
      let r = t.get(n);
      r || t.set(n, r = new ct(t, n)), $e(r, We);
    }
  }
  function mt(e, t, n, r, i, a) {
    let o = lt.get(e);
    if (!o)
      return;
    let s = (e) => {
      e !== undefined && e.subs !== undefined && (tt(e.subs), ot(e.subs));
    };
    if (Ze(), t === `clear`)
      o.forEach(s);
    else {
      let i = f(e), a = i && T(n);
      if (i && n === `length`) {
        let e = Number(r);
        o.forEach((t, n) => {
          (n === `length` || n === ft || !y(n) && n >= e) && s(t);
        });
      } else
        switch ((n !== undefined || o.has(undefined)) && s(o.get(n)), a && s(o.get(ft)), t) {
          case `add`:
            i ? a && s(o.get(`length`)) : (s(o.get(ut)), p(e) && s(o.get(dt)));
            break;
          case `delete`:
            i || (s(o.get(ut)), p(e) && s(o.get(dt)));
            break;
          case `set`:
            p(e) && s(o.get(ut));
            break;
        }
    }
    Qe();
  }
  function gt(e) {
    let t = A(e);
    return t === e ? t : (pt(t, `iterate`, ft), an(e) ? t : t.map(cn));
  }
  function _t(e) {
    return pt(e = A(e), `iterate`, ft), e;
  }
  function vt(e, t) {
    return rn(e) ? ln(nn(e) ? cn(t) : t) : cn(t);
  }
  var yt = { __proto__: null, [Symbol.iterator]() {
    return bt(this, Symbol.iterator, (e) => vt(this, e));
  }, concat(...e) {
    return gt(this).concat(...e.map((e) => f(e) ? gt(e) : e));
  }, entries() {
    return bt(this, `entries`, (e) => (e[1] = vt(this, e[1]), e));
  }, every(e, t) {
    return St(this, `every`, e, t, undefined, arguments);
  }, filter(e, t) {
    return St(this, `filter`, e, t, (e) => e.map((e) => vt(this, e)), arguments);
  }, find(e, t) {
    return St(this, `find`, e, t, (e) => vt(this, e), arguments);
  }, findIndex(e, t) {
    return St(this, `findIndex`, e, t, undefined, arguments);
  }, findLast(e, t) {
    return St(this, `findLast`, e, t, (e) => vt(this, e), arguments);
  }, findLastIndex(e, t) {
    return St(this, `findLastIndex`, e, t, undefined, arguments);
  }, forEach(e, t) {
    return St(this, `forEach`, e, t, undefined, arguments);
  }, includes(...e) {
    return wt(this, `includes`, e);
  }, indexOf(...e) {
    return wt(this, `indexOf`, e);
  }, join(e) {
    return gt(this).join(e);
  }, lastIndexOf(...e) {
    return wt(this, `lastIndexOf`, e);
  }, map(e, t) {
    return St(this, `map`, e, t, undefined, arguments);
  }, pop() {
    return Tt(this, `pop`);
  }, push(...e) {
    return Tt(this, `push`, e);
  }, reduce(e, ...t) {
    return Ct(this, `reduce`, e, t);
  }, reduceRight(e, ...t) {
    return Ct(this, `reduceRight`, e, t);
  }, shift() {
    return Tt(this, `shift`);
  }, some(e, t) {
    return St(this, `some`, e, t, undefined, arguments);
  }, splice(...e) {
    return Tt(this, `splice`, e);
  }, toReversed() {
    return gt(this).toReversed();
  }, toSorted(e) {
    return gt(this).toSorted(e);
  }, toSpliced(...e) {
    return gt(this).toSpliced(...e);
  }, unshift(...e) {
    return Tt(this, `unshift`, e);
  }, values() {
    return bt(this, `values`, (e) => vt(this, e));
  } };
  function bt(e, t, n) {
    let r = _t(e), i = r[t]();
    return r !== e && !an(e) && (i._next = i.next, i.next = () => {
      let e = i._next();
      return e.done || (e.value = n(e.value)), e;
    }), i;
  }
  var xt = Array.prototype;
  function St(e, t, n, r, i, a) {
    let o = _t(e), s = o !== e && !an(e), c = o[t];
    if (c !== xt[t]) {
      let t = c.apply(e, a);
      return s ? cn(t) : t;
    }
    let l = n;
    o !== e && (s ? l = function(t, r) {
      return n.call(this, vt(e, t), r, e);
    } : n.length > 2 && (l = function(t, r) {
      return n.call(this, t, r, e);
    }));
    let u = c.call(o, l, r);
    return s && i ? i(u) : u;
  }
  function Ct(e, t, n, r) {
    let i = _t(e), a = i !== e && !an(e), o = n, s = false;
    i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
      return s && (s = false, t = vt(e, t)), n.call(this, t, vt(e, r), i, e);
    }) : n.length > 3 && (o = function(t, r, i) {
      return n.call(this, t, r, i, e);
    }));
    let c = i[t](o, ...r);
    return s ? vt(e, c) : c;
  }
  function wt(e, t, n) {
    let r = A(e);
    pt(r, `iterate`, ft);
    let i = r[t](...n);
    return (i === -1 || i === false) && on(n[0]) ? (n[0] = A(n[0]), r[t](...n)) : i;
  }
  function Tt(e, t, n = []) {
    Ze();
    let r = k(), i = A(e)[t].apply(e, n);
    return k(r), Qe(), i;
  }
  var Et = e(`__proto__,__v_isRef,__isVue`);
  var Dt = new Set(Object.getOwnPropertyNames(Symbol).filter((e) => e !== `arguments` && e !== `caller`).map((e) => Symbol[e]).filter(y));
  function Ot(e) {
    y(e) || (e = String(e));
    let t = A(this);
    return pt(t, `has`, e), t.hasOwnProperty(e);
  }
  var kt = class {
    constructor(e = false, t = false) {
      this._isReadonly = e, this._isShallow = t;
    }
    get(e, t, n) {
      if (t === `__v_skip`)
        return e.__v_skip;
      let r = this._isReadonly, i = this._isShallow;
      if (t === `__v_isReactive`)
        return !r;
      if (t === `__v_isReadonly`)
        return r;
      if (t === `__v_isShallow`)
        return i;
      if (t === `__v_raw`)
        return n === (r ? i ? Yt : Jt : i ? qt : Kt).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : undefined;
      let a = f(e);
      if (!r) {
        let e;
        if (a && (e = yt[t]))
          return e;
        if (t === `hasOwnProperty`)
          return Ot;
      }
      let o = j(e), s = Reflect.get(e, t, o ? e : n);
      if (o && t !== `value` || (y(t) ? Dt.has(t) : Et(t)) || (r || pt(e, `get`, t), i))
        return s;
      if (j(s)) {
        let e = a && T(t) ? s : s.value;
        return r && b(e) ? $t(e) : e;
      }
      return b(s) ? r ? $t(s) : Zt(s) : s;
    }
  };
  var At = class extends kt {
    constructor(e = false) {
      super(false, e);
    }
    set(e, t, n, r) {
      let i = e[t], a = f(e) && T(t);
      if (!this._isShallow) {
        let e = rn(i);
        if (!an(n) && !rn(n) && (i = A(i), n = A(n)), !a && j(i) && !j(n))
          return e || (i.value = n), true;
      }
      let o = a ? Number(t) < e.length : d(e, t), s = Reflect.set(e, t, n, j(e) ? e : r);
      return e === A(r) && s && (o ? O(n, i) && mt(e, `set`, t, n, i) : mt(e, `add`, t, n)), s;
    }
    deleteProperty(e, t) {
      let n = d(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
      return i && n && mt(e, `delete`, t, undefined, r), i;
    }
    has(e, t) {
      let n = Reflect.has(e, t);
      return (!y(t) || !Dt.has(t)) && pt(e, `has`, t), n;
    }
    ownKeys(e) {
      return pt(e, `iterate`, f(e) ? `length` : ut), Reflect.ownKeys(e);
    }
  };
  var jt = class extends kt {
    constructor(e = false) {
      super(true, e);
    }
    set(e, t) {
      return true;
    }
    deleteProperty(e, t) {
      return true;
    }
  };
  var Mt = new At;
  var Nt = new jt;
  var Pt = new At(true);
  var Ft = new jt(true);
  var It = (e) => e;
  var Lt = (e) => Reflect.getPrototypeOf(e);
  function Rt(e, t, n) {
    return function(...r) {
      let i = this.__v_raw, a = A(i), o = p(a), s = e === `entries` || e === Symbol.iterator && o, l = e === `keys` && o, u = i[e](...r), d = n ? It : t ? ln : cn;
      return !t && pt(a, `iterate`, l ? dt : ut), c(Object.create(u), { next() {
        let { value: e, done: t } = u.next();
        return t ? { value: e, done: t } : { value: s ? [d(e[0]), d(e[1])] : d(e), done: t };
      } });
    };
  }
  function zt(e) {
    return function(...t) {
      return e === `delete` ? false : e === `clear` ? undefined : this;
    };
  }
  function Bt(e, t) {
    let n = { get(n) {
      let r = this.__v_raw, i = A(r), a = A(n);
      e || (O(n, a) && pt(i, `get`, n), pt(i, `get`, a));
      let { has: o } = Lt(i), s = t ? It : e ? ln : cn;
      if (o.call(i, n))
        return s(r.get(n));
      if (o.call(i, a))
        return s(r.get(a));
      r !== i && r.get(n);
    }, get size() {
      let t = this.__v_raw;
      return !e && pt(A(t), `iterate`, ut), t.size;
    }, has(t) {
      let n = this.__v_raw, r = A(n), i = A(t);
      return e || (O(t, i) && pt(r, `has`, t), pt(r, `has`, i)), t === i ? n.has(t) : n.has(t) || n.has(i);
    }, forEach(n, r) {
      let i = this, a = i.__v_raw, o = A(a), s = t ? It : e ? ln : cn;
      return !e && pt(o, `iterate`, ut), a.forEach((e, t) => n.call(r, s(e), s(t), i));
    } };
    return c(n, e ? { add: zt(`add`), set: zt(`set`), delete: zt(`delete`), clear: zt(`clear`) } : { add(e) {
      let n = A(this), r = Lt(n), i = A(e), a = !t && !an(e) && !rn(e) ? i : e;
      return r.has.call(n, a) || O(e, a) && r.has.call(n, e) || O(i, a) && r.has.call(n, i) || (n.add(a), mt(n, `add`, a, a)), this;
    }, set(e, n) {
      !t && !an(n) && !rn(n) && (n = A(n));
      let r = A(this), { has: i, get: a } = Lt(r), o = i.call(r, e);
      o || (e = A(e), o = i.call(r, e));
      let s = a.call(r, e);
      return r.set(e, n), o ? O(n, s) && mt(r, `set`, e, n, s) : mt(r, `add`, e, n), this;
    }, delete(e) {
      let t = A(this), { has: n, get: r } = Lt(t), i = n.call(t, e);
      i || (e = A(e), i = n.call(t, e));
      let a = r ? r.call(t, e) : undefined, o = t.delete(e);
      return i && mt(t, `delete`, e, undefined, a), o;
    }, clear() {
      let e = A(this), t = e.size !== 0, n = e.clear();
      return t && mt(e, `clear`, undefined, undefined, undefined), n;
    } }), [`keys`, `values`, `entries`, Symbol.iterator].forEach((r) => {
      n[r] = Rt(r, e, t);
    }), n;
  }
  function Vt(e, t) {
    let n = Bt(e, t);
    return (t, r, i) => r === `__v_isReactive` ? !e : r === `__v_isReadonly` ? e : r === `__v_raw` ? t : Reflect.get(d(n, r) && r in t ? n : t, r, i);
  }
  var Ht = { get: Vt(false, false) };
  var Ut = { get: Vt(false, true) };
  var Wt = { get: Vt(true, false) };
  var Gt = { get: Vt(true, true) };
  var Kt = new WeakMap;
  var qt = new WeakMap;
  var Jt = new WeakMap;
  var Yt = new WeakMap;
  function Xt(e) {
    switch (e) {
      case `Object`:
      case `Array`:
        return 1;
      case `Map`:
      case `Set`:
      case `WeakMap`:
      case `WeakSet`:
        return 2;
      default:
        return 0;
    }
  }
  function Zt(e) {
    return rn(e) ? e : tn(e, false, Mt, Ht, Kt);
  }
  function $t(e) {
    return tn(e, true, Nt, Wt, Jt);
  }
  function tn(e, t, n, r, i) {
    if (!b(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
      return e;
    let a = i.get(e);
    if (a)
      return a;
    let o = Xt(ee(e));
    if (o === 0)
      return e;
    let s = new Proxy(e, o === 2 ? r : n);
    return i.set(e, s), s;
  }
  function nn(e) {
    return rn(e) ? nn(e.__v_raw) : !!(e && e.__v_isReactive);
  }
  function rn(e) {
    return !!(e && e.__v_isReadonly);
  }
  function an(e) {
    return !!(e && e.__v_isShallow);
  }
  function on(e) {
    return e ? !!e.__v_raw : false;
  }
  function A(e) {
    let t = e && e.__v_raw;
    return t ? A(t) : e;
  }
  function sn(e) {
    return !d(e, `__v_skip`) && Object.isExtensible(e) && de(e, `__v_skip`, true), e;
  }
  var cn = (e) => b(e) ? Zt(e) : e;
  var ln = (e) => b(e) ? $t(e) : e;
  function j(e) {
    return e ? e.__v_isRef === true : false;
  }
  function dn(e) {
    return fn(e);
  }
  function fn(e, t) {
    return j(e) ? e : new pn(e, t);
  }
  var pn = class {
    constructor(e, t) {
      this.subs = undefined, this.subsTail = undefined, this.flags = 1, this.__v_isRef = true, this.__v_isShallow = false, this._oldValue = this._rawValue = t ? A(e) : e, this._value = t ? t(e) : e, this._wrap = t, this.__v_isShallow = !t;
    }
    get dep() {
      return this;
    }
    get value() {
      if (hn(this), this.flags & 16 && this.update()) {
        let e = this.subs;
        e !== undefined && ot(e);
      }
      return this._value;
    }
    set value(e) {
      let t = this._rawValue, n = this.__v_isShallow || an(e) || rn(e);
      if (e = n ? e : A(e), O(e, t)) {
        this.flags |= 16, this._rawValue = e, this._value = !n && this._wrap ? this._wrap(e) : e;
        let t = this.subs;
        t !== undefined && (tt(t), Ue || it());
      }
    }
    update() {
      return this.flags &= -17, O(this._oldValue, this._oldValue = this._rawValue);
    }
  };
  function hn(e) {
    We !== undefined && $e(e, We);
  }
  function gn(e) {
    return j(e) ? e.value : e;
  }
  var vn = { get: (e, t, n) => t === `__v_raw` ? e : gn(Reflect.get(e, t, n)), set: (e, t, n, r) => {
    let i = e[t];
    return j(i) && !j(n) ? (i.value = n, true) : Reflect.set(e, t, n, r);
  } };
  function yn(e) {
    return nn(e) ? e : new Proxy(e, vn);
  }
  var Dn = class {
    fn() {}
    constructor(e) {
      this.deps = undefined, this.depsTail = undefined, this.subs = undefined, this.subsTail = undefined, this.flags = 18, this.cleanups = [], this.cleanupsLength = 0, e !== undefined && (this.fn = e), In && $e(this, In);
    }
    get active() {
      return !(this.flags & 1024);
    }
    pause() {
      this.flags |= 256;
    }
    resume() {
      (this.flags &= -257) & 48 && this.notify();
    }
    notify() {
      !(this.flags & 256) && this.dirty && this.run();
    }
    run() {
      if (!this.active)
        return this.fn();
      Nn(this);
      let e = nt(this);
      Ke();
      try {
        return this.fn();
      } finally {
        qe(), rt(this, e);
        let t = this.flags;
        (t & 136) == 136 && (this.flags = t & -9, this.notify());
      }
    }
    stop() {
      if (!this.active)
        return;
      this.flags = 1024;
      let e = this.deps;
      for (;e !== undefined; )
        e = et(e, this);
      let t = this.subs;
      t !== undefined && et(t), Nn(this);
    }
    get dirty() {
      let e = this.flags;
      if (e & 16)
        return true;
      if (e & 32) {
        if (at(this.deps, this))
          return this.flags = e | 16, true;
        this.flags = e & -33;
      }
      return false;
    }
  };
  var An = [];
  function jn() {
    An.push(We), k();
  }
  function Mn() {
    An.length ? k(An.pop()) : k();
  }
  function Nn(e) {
    let t = e.cleanupsLength;
    if (t) {
      for (let n = 0;n < t; n++)
        e.cleanups[n]();
      e.cleanupsLength = 0;
    }
  }
  function Pn(e, t = false) {
    We instanceof Dn && (We.cleanups[We.cleanupsLength++] = () => Fn(e));
  }
  function Fn(e) {
    let t = k();
    try {
      e();
    } finally {
      k(t);
    }
  }
  var In;
  var Ln = class {
    constructor(e = false) {
      this.deps = undefined, this.depsTail = undefined, this.subs = undefined, this.subsTail = undefined, this.flags = 0, this.cleanups = [], this.cleanupsLength = 0, !e && In && $e(this, In);
    }
    get active() {
      return !(this.flags & 1024);
    }
    pause() {
      if (!(this.flags & 256)) {
        this.flags |= 256;
        for (let e = this.deps;e !== undefined; e = e.nextDep) {
          let t = e.dep;
          `pause` in t && t.pause();
        }
      }
    }
    resume() {
      let e = this.flags;
      if (e & 256) {
        this.flags = e & -257;
        for (let e = this.deps;e !== undefined; e = e.nextDep) {
          let t = e.dep;
          `resume` in t && t.resume();
        }
      }
    }
    run(e) {
      let t = In;
      try {
        return In = this, e();
      } finally {
        In = t;
      }
    }
    stop() {
      if (!this.active)
        return;
      this.flags = 1024, this.reset();
      let e = this.subs;
      e !== undefined && et(e);
    }
    reset() {
      let e = this.deps;
      for (;e !== undefined; ) {
        let t = e.dep;
        `stop` in t ? (e = e.nextDep, t.stop()) : e = et(e, this);
      }
      Nn(this);
    }
  };
  function zn() {
    return In;
  }
  function Bn(e) {
    try {
      return In;
    } finally {
      In = e;
    }
  }
  function Vn(e, t = false) {
    In !== undefined && (In.cleanups[In.cleanupsLength++] = e);
  }
  var Hn = class {
    get effect() {
      return this;
    }
    get dep() {
      return this;
    }
    get _dirty() {
      let e = this.flags;
      if (e & 16)
        return true;
      if (e & 32) {
        if (at(this.deps, this))
          return this.flags = e | 16, true;
        this.flags = e & -33;
      }
      return false;
    }
    set _dirty(e) {
      e ? this.flags |= 16 : this.flags &= -49;
    }
    constructor(e, t) {
      this.fn = e, this.setter = t, this._value = undefined, this.subs = undefined, this.subsTail = undefined, this.deps = undefined, this.depsTail = undefined, this.flags = 17, this.__v_isRef = true, this.__v_isReadonly = !t;
    }
    get value() {
      let e = this.flags;
      if (e & 16 || e & 32 && at(this.deps, this)) {
        if (this.update()) {
          let e = this.subs;
          e !== undefined && ot(e);
        }
      } else
        e & 32 && (this.flags = e & -33);
      return We === undefined ? In !== undefined && $e(this, In) : $e(this, We), this._value;
    }
    set value(e) {
      this.setter && this.setter(e);
    }
    update() {
      let e = nt(this);
      try {
        let e = this._value, t = this.fn(e);
        return O(e, t) ? (this._value = t, true) : false;
      } finally {
        rt(this, e);
      }
    }
  };
  function Un(e, t, n = false) {
    let r, i;
    return _(e) ? r = e : (r = e.get, i = e.set), new Hn(r, i);
  }
  var Kn = {};
  var qn;
  function Yn(e, t = false, n = qn) {
    if (n) {
      let { call: t } = n.options;
      t ? n.cleanups[n.cleanupsLength++] = () => t(e, 4) : n.cleanups[n.cleanupsLength++] = e;
    }
  }
  var Xn = class extends Dn {
    constructor(e, n, i = t) {
      let { deep: a, once: o, call: s, onWarn: c } = i, l, u = false, d = false;
      if (j(e) ? (l = () => e.value, u = an(e)) : nn(e) ? (l = () => Zn(e, a), u = true) : f(e) ? (d = true, u = e.some((e) => nn(e) || an(e)), l = () => e.map((e) => {
        if (j(e))
          return e.value;
        if (nn(e))
          return Zn(e, a);
        if (_(e))
          return s ? s(e, 2) : e();
      })) : l = _(e) ? n ? s ? () => s(e, 2) : e : () => {
        if (this.cleanupsLength) {
          let e = k();
          try {
            Nn(this);
          } finally {
            k(e);
          }
        }
        let t = qn;
        qn = this;
        try {
          return s ? s(e, 3, [this.boundCleanup]) : e(this.boundCleanup);
        } finally {
          qn = t;
        }
      } : r, n && a) {
        let e = l, t = a === true ? 1 / 0 : a;
        l = () => $n(e(), t);
      }
      if (super(l), this.cb = n, this.options = i, this.boundCleanup = (e) => Yn(e, false, this), this.forceTrigger = u, this.isMultiSource = d, o && n) {
        let e = n;
        n = (...t) => {
          let n = e(...t);
          return this.stop(), n;
        };
      }
      this.cb = n, this.oldValue = d ? Array(e.length).fill(Kn) : Kn;
    }
    run(e = false) {
      let t = this.oldValue, n = this.oldValue = super.run();
      if (!this.cb)
        return;
      let { immediate: r, deep: i, call: a } = this.options;
      if (!(e && !r) && (e || i || this.forceTrigger || (this.isMultiSource ? n.some((e, n) => O(e, t[n])) : O(n, t)))) {
        Nn(this);
        let e = qn;
        qn = this;
        try {
          let e = [n, t === Kn ? undefined : this.isMultiSource && t[0] === Kn ? [] : t, this.boundCleanup];
          a ? a(this.cb, 3, e) : this.cb(...e);
        } finally {
          qn = e;
        }
      }
    }
  };
  function Zn(e, t) {
    return t ? e : an(e) || t === false || t === 0 ? $n(e, 1) : $n(e);
  }
  function Qn(e, n, r = t) {
    let i = new Xn(e, n, r);
    i.run(true);
    let a = i.stop.bind(i);
    return a.pause = i.pause.bind(i), a.resume = i.resume.bind(i), a.stop = a, a;
  }
  function $n(e, t = 1 / 0, n) {
    if (t <= 0 || !b(e) || e.__v_skip || (n = n || new Map, (n.get(e) || 0) >= t))
      return e;
    if (n.set(e, t), t--, j(e))
      $n(e.value, t, n);
    else if (f(e))
      for (let r = 0;r < e.length; r++)
        $n(e[r], t, n);
    else if (m(e) || p(e))
      e.forEach((e) => {
        $n(e, t, n);
      });
    else if (w(e)) {
      for (let r in e)
        $n(e[r], t, n);
      for (let r of Object.getOwnPropertySymbols(e))
        Object.prototype.propertyIsEnumerable.call(e, r) && $n(e[r], t, n);
    }
    return e;
  }
  function fr(e, t, n, r) {
    try {
      return r ? e(...r) : e();
    } catch (e) {
      mr(e, t, n);
    }
  }
  function pr(e, t, n, r) {
    if (_(e)) {
      let i = fr(e, t, n, r);
      return i && x(i) && i.catch((e) => {
        mr(e, t, n);
      }), i;
    }
    if (f(e)) {
      let i = [];
      for (let a = 0;a < e.length; a++)
        i.push(pr(e[a], t, n, r));
      return i;
    }
  }
  function mr(e, n, r, i = true) {
    let { errorHandler: a, throwUnhandledErrorInProduction: o } = n && n.appContext.config || t;
    if (n) {
      let t = n.parent, i = n.proxy || n, o = `https://vuejs.org/error-reference/#runtime-${r}`;
      for (;t; ) {
        let n = t.ec;
        if (n) {
          for (let t = 0;t < n.length; t++)
            if (n[t](e, i, o) === false)
              return;
        }
        t = t.parent;
      }
      if (a) {
        let t = k();
        fr(a, null, 10, [e, i, o]), k(t);
        return;
      }
    }
    hr(e, r, n, i, o);
  }
  function hr(e, t, n, r = true, i = false) {
    if (i)
      throw e;
    console.error(e);
  }
  var _r = [];
  var vr = [];
  var yr = null;
  var br = null;
  var xr = 0;
  var Sr = 0;
  var Cr = 0;
  var wr = Promise.resolve();
  function Tr(e) {
    let t = br || wr;
    return e ? t.then(this ? e.bind(this) : e) : t;
  }
  function Er(e, t, n, r) {
    for (;n < r; ) {
      let i = n + r >>> 1;
      t[i].order <= e ? n = i + 1 : r = i;
    }
    return n;
  }
  function Dr(e, t, n = false, r = 0) {
    Or(e, t === undefined ? n ? -2 : 1 / 0 : n ? t * 2 : r ? t * 2 + 1 + r / (r + 1) : t * 2 + 1, _r, xr, Sr) && (xr++, Ar());
  }
  function Or(e, t, n, r, i) {
    let a = e.flags;
    return a & 1 ? false : (e.flags = a | 1, e.order = t, i === r || t >= n[r - 1].order ? n[r] = e : n.splice(Er(t, n, i, r), 0, e), true);
  }
  var kr = () => {
    try {
      Fr();
    } catch (e) {
      throw br = null, e;
    }
  };
  function Ar() {
    br || (br = wr.then(kr));
  }
  function M(e, t = 1 / 0) {
    if (!f(e))
      yr && t === -1 ? yr.splice(Cr, 0, e) : Or(e, t, vr, vr.length, 0);
    else
      for (let n of e)
        Or(n, t, vr, vr.length, 0);
    Ar();
  }
  function jr(e, t) {
    for (let t = Sr;t < xr; t++) {
      let n = _r[t];
      n.order & 1 || n.order === 1 / 0 || e && n.order !== e.uid * 2 || (_r.splice(t, 1), t--, xr--, n.flags & 2 && (n.flags &= -2), n(), n.flags & 2 || (n.flags &= -2));
    }
  }
  function Mr(e) {
    if (vr.length) {
      if (yr) {
        yr.push(...vr), vr.length = 0;
        return;
      }
      for (yr = vr, vr = [];Cr < yr.length; ) {
        let e = yr[Cr++];
        if (e.flags & 2 && (e.flags &= -2), !(e.flags & 4))
          try {
            e();
          } finally {
            e.flags &= -2;
          }
      }
      yr = null, Cr = 0;
    }
  }
  var Nr = false;
  function Pr(e) {
    Nr || (Nr = true, jr(e), Mr(), Nr = false);
  }
  function Fr(e) {
    try {
      for (;Sr < xr; ) {
        let e = _r[Sr];
        if (_r[Sr++] = undefined, !(e.flags & 4)) {
          e.flags & 2 && (e.flags &= -2);
          try {
            e();
          } catch (t) {
            mr(t, e.i, e.i ? 15 : 14);
          } finally {
            e.flags & 2 || (e.flags &= -2);
          }
        }
      }
    } finally {
      for (;Sr < xr; )
        _r[Sr].flags &= -2, _r[Sr++] = undefined;
      Sr = 0, xr = 0, _r.length = 0, Mr(e), br = null, (xr || vr.length) && Fr(e);
    }
  }
  var Ir = new Map;
  var Vr = [];
  function Hr(e, ...t) {
    Vr.push({ event: e, args: t });
  }
  var Ur = Wr(`component:added`);
  function Wr(e) {
    return (t) => {
      Hr(e, t.appContext.app, t.uid, t.parent ? t.parent.uid : undefined, t);
    };
  }
  var Gr = null;
  var Kr = null;
  var ni = Symbol.for(`v-scx`);
  function ii(e, t) {
    return li(e, null, t);
  }
  function si(e, t, n) {
    return li(e, t, n);
  }
  var ci = class extends Xn {
    constructor(e, t, n, r, i) {
      super(t, n, r), this.flush = i;
      let a = () => {
        this.dirty && this.run();
      };
      n && (this.flags |= 128, a.flags |= 2), e && (a.i = e), this.job = a;
    }
    notify() {
      if (!(this.flags & 256)) {
        let e = this.flush, t = this.job;
        e === `post` ? F(t, undefined, t.i ? t.i.suspense : null) : e === `pre` ? Dr(t, t.i ? t.i.uid : undefined, true) : t();
      }
    }
  };
  function li(e, n, r = t) {
    let { immediate: i, deep: a, flush: o = `pre`, once: s } = r, l = c({}, r), u = B;
    l.call = (e, t, n) => pr(e, u, t, n);
    let d = new ci(u, e, n, l, o);
    n ? d.run(true) : o === `post` ? F(d.job, undefined, u && u.suspense) : d.run(true);
    let f = d.stop.bind(d);
    return f.pause = d.pause.bind(d), f.resume = d.resume.bind(d), f.stop = f, f;
  }
  function ui(e, t, n) {
    let r = this.proxy, i = v(e) ? e.includes(`.`) ? di(r, e) : () => r[e] : e.bind(r, r), a;
    _(t) ? a = t : (a = t.handler, n = t);
    let o = V(this), s = li(i, a.bind(r), n);
    return V(...o), s;
  }
  function di(e, t) {
    let n = t.split(`.`);
    return () => {
      let t = e;
      for (let e = 0;e < n.length && t; e++)
        t = t[n[e]];
      return t;
    };
  }
  var fi = new WeakMap;
  var pi = Symbol(`_vte`);
  var mi = (e) => e.__isTeleport;
  var hi = (e) => e && (e.disabled || e.disabled === ``);
  var gi = (e) => e && (e.defer || e.defer === ``);
  var yi = (e, t) => {
    let n = e && e.to;
    return v(n) ? t ? t(n) : null : n;
  };
  var Ei = Symbol(`_leaveCb`);
  var Di = Symbol(`_enterCb`);
  function Oi() {
    let e = { isMounted: false, isLeaving: false, isUnmounting: false, leavingNodes: new Map };
    return $a(() => {
      e.isMounted = true;
    }), no(() => {
      e.isUnmounting = true;
    }), e;
  }
  var ki = [Function, Array];
  var Ai = { mode: String, appear: Boolean, persisted: Boolean, onBeforeEnter: ki, onEnter: ki, onAfterEnter: ki, onEnterCancelled: ki, onBeforeLeave: ki, onLeave: ki, onAfterLeave: ki, onLeaveCancelled: ki, onBeforeAppear: ki, onAppear: ki, onAfterAppear: ki, onAppearCancelled: ki };
  var ji = (e) => {
    let t = yc(e.type) ? e.block : e.subTree;
    return t.component ? ji(t.component) : t;
  };
  var Mi = { name: `BaseTransition`, props: Ai, setup(e, { slots: t }) {
    let n = dl(), r = Oi();
    return () => {
      let i = t.default && Vi(t.default(), true), a = i && i.length ? Ni(i) : n.subTree ? il() : undefined;
      if (!a)
        return;
      let o = A(e), { mode: s } = o;
      if (r.isLeaving)
        return Ri(a);
      let c = zi(a);
      if (!c)
        return Ri(a);
      let l = Ii(c, o, r, n, (e) => l = e);
      c.type !== L && Bi(c, l);
      let u = n.subTree && zi(n.subTree);
      if (u && u.type !== L && !qc(u, c) && ji(n).type !== L) {
        let e = Ii(u, o, r, n);
        if (Bi(u, e), s === `out-in` && c.type !== L)
          return r.isLeaving = true, e.afterLeave = () => {
            r.isLeaving = false, n.job.flags & 4 || n.update(), delete e.afterLeave, u = undefined;
          }, Ri(a);
        s === `in-out` && c.type !== L ? e.delayLeave = (e, t, n) => {
          let i = Fi(r, u);
          i[String(u.key)] = u, e[Ei] = () => {
            t(), e[Ei] = undefined, delete l.delayedLeave, u = undefined;
          }, l.delayedLeave = () => {
            n(), delete l.delayedLeave, u = undefined;
          };
        } : u = undefined;
      } else
        u && (u = undefined);
      return a;
    };
  } };
  function Ni(e) {
    let t = e[0];
    if (e.length > 1) {
      for (let n of e)
        if (n.type !== L) {
          t = n;
          break;
        }
    }
    return t;
  }
  var Pi = Mi;
  function Fi(e, t) {
    let { leavingNodes: n } = e, r = n.get(t.type);
    return r || (r = Object.create(null), n.set(t.type, r)), r;
  }
  function Ii(e, t, n, r, i) {
    let a = String(e.key), o = Fi(n, e);
    return Li({ isLeaving: () => o[a] === e, setLeavingNodeCache: () => {
      o[a] = e;
    }, unsetLeavingNodeCache: () => {
      o[a] === e && delete o[a];
    }, earlyRemove: () => {
      let t = o[a];
      t && qc(e, t) && t.el[Ei] && t.el[Ei]();
    }, cloneHooks: (e) => {
      let a = Ii(e, t, n, r, i);
      return i && i(a), a;
    } }, t, n, r);
  }
  function Li(e, t, n, r) {
    let { isLeaving: i, setLeavingNodeCache: a, unsetLeavingNodeCache: o, earlyRemove: s, cloneHooks: c } = e, { appear: l, mode: u, persisted: d = false, onBeforeEnter: p, onEnter: m, onAfterEnter: h, onEnterCancelled: g, onBeforeLeave: _, onLeave: v, onAfterLeave: y, onLeaveCancelled: b, onBeforeAppear: x, onAppear: S, onAfterAppear: C, onAppearCancelled: ee } = t, w = (e, t) => {
      e && pr(e, r, 9, t);
    }, T = (e, t) => {
      let n = t[1];
      w(e, t), f(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
    }, E = { mode: u, persisted: d, beforeEnter(e) {
      let t = p;
      if (!n.isMounted)
        if (l)
          t = x || p;
        else
          return;
      e[Ei] && e[Ei](true), s(), w(t, [e]);
    }, enter(e) {
      if (i())
        return;
      let t = m, r = h, a = g;
      if (!n.isMounted)
        if (l)
          t = S || m, r = C || h, a = ee || g;
        else
          return;
      let o = false;
      e[Di] = (t) => {
        o || (o = true, w(t ? a : r, [e]), E.delayedLeave && E.delayedLeave(), e[Di] = undefined);
      };
      let s = e[Di].bind(null, false);
      t ? T(t, [e, s]) : s();
    }, leave(e, t) {
      if (e[Di] && e[Di](true), n.isUnmounting)
        return t();
      w(_, [e]);
      let r = false;
      e[Ei] = (n) => {
        r || (r = true, t(), w(n ? b : y, [e]), e[Ei] = undefined, o(e));
      }, a(e);
      let i = e[Ei].bind(null, false);
      v ? T(v, [e, i]) : i();
    }, clone(e) {
      return c(e);
    } };
    return E;
  }
  function Ri(e) {
    if (za(e))
      return e = el(e), e.children = null, e;
  }
  function zi(e) {
    if (!za(e))
      return mi(e.type) && e.children ? Ni(e.children) : e;
    if (e.component)
      return e.component.subTree;
    let { shapeFlag: t, children: n } = e;
    if (n) {
      if (t & 16)
        return n[0];
      if (t & 32 && _(n.default))
        return n.default();
    }
  }
  function Bi(e, t) {
    e.shapeFlag & 6 && e.component ? yc(e.type) ? vc(e.component, e).setTransitionHooks(e.component, t) : (e.transition = t, Bi(e.component.subTree, t)) : e.shapeFlag & 128 ? (e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback)) : e.transition = t;
  }
  function Vi(e, t = false, n) {
    let r = [], i = 0;
    for (let a = 0;a < e.length; a++) {
      let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
      o.type === I ? (o.patchFlag & 128 && i++, r = r.concat(Vi(o.children, t, s))) : (t || o.type !== L) && r.push(s == null ? o : el(o, { key: s }));
    }
    if (i > 1)
      for (let e = 0;e < r.length; e++)
        r[e].patchFlag = -2;
    return r;
  }
  function Gi(e) {
    e.ids = [e.ids[0] + e.ids[2]++ + `-`, 0, 0];
  }
  var Ki = new WeakSet;
  var Yi = new WeakMap;
  var ta = false;
  var na = false;
  var ra = () => {
    na || (console.error(`Hydration completed but contains mismatches.`), na = true);
  };
  var la = (e) => e.nodeType === 1 && e.tagName === `TEMPLATE`;
  var _a = `data-allow-mismatch`;
  var ya = { 0: `text`, 1: `children`, 2: `class`, 3: `style`, 4: `attribute` };
  function ba(e, t) {
    if (t === 0 || t === 1)
      for (;e && !e.hasAttribute(_a); )
        e = e.parentElement;
    return xa(e && e.getAttribute(_a), t);
  }
  function xa(e, t) {
    if (e == null)
      return false;
    if (e === ``)
      return true;
    {
      let n = e.split(`,`);
      return t === 0 && n.includes(`children`) ? true : n.includes(ya[t]);
    }
  }
  var P = (e) => !!e.type.__asyncLoader;
  var za = (e) => e.type.__isKeepAlive;
  function Va(e, t) {
    return f(e) ? e.some((e) => Va(e, t)) : v(e) ? e.split(`,`).includes(t) : g(e) ? (e.lastIndex = 0, e.test(t)) : false;
  }
  function Ka(e) {
    e.shapeFlag &= -257, e.shapeFlag &= -513;
  }
  function Xa(e, t, n = B, r = false) {
    if (n) {
      let i = n[e] || (n[e] = []), a = t.__weh || (t.__weh = (...r) => {
        let i = k(), a = V(n);
        try {
          return pr(t, n, e, r);
        } finally {
          V(...a), k(i);
        }
      });
      return r ? i.unshift(a) : i.push(a), a;
    }
  }
  var Za = (e) => (t, n = B) => {
    (!fl || e === `sp`) && Xa(e, (...e) => t(...e), n);
  };
  var Qa = Za(`bm`);
  var $a = Za(`m`);
  var eo = Za(`bu`);
  var to = Za(`u`);
  var no = Za(`bum`);
  var ro = Za(`um`);
  var io = Za(`sp`);
  var ao = Za(`rtg`);
  var oo = Za(`rtc`);
  var lo = Symbol.for(`v-ndc`);
  function uo(e) {
    return v(e) ? po(`components`, e, false) || e : e || lo;
  }
  function po(e, t, n = true, r = false) {
    let i = Gr || B;
    if (i) {
      let n = i.type;
      if (e === `components`) {
        let e = Ll(n, false);
        if (e && (e === t || e === D(t) || e === se(D(t))))
          return n;
      }
      let a = mo(i[e] || n[e], t) || mo(i.appContext[e], t);
      return !a && r ? n : a;
    }
  }
  function mo(e, t) {
    return e && (e[t] || e[D(t)] || e[se(D(t))]);
  }
  var xo = (e) => !e || e.vapor ? null : Sl(e) ? Pl(e) : xo(e.parent);
  var So;
  var Co = () => (So || (So = c(Object.create(null), { $: (e) => e, $el: (e) => e.vnode.el, $data: (e) => e.data, $props: (e) => e.props, $attrs: (e) => e.attrs, $slots: (e) => e.slots, $refs: (e) => e.refs, $parent: (e) => xo(e.parent), $root: (e) => xo(e.root), $host: (e) => e.ce, $emit: (e) => e.emit, $options: (e) => qo(e), $forceUpdate: (e) => e.f || (e.f = () => {
    Dr(e.update);
  }), $nextTick: (e) => e.n || (e.n = Tr.bind(e.proxy)), $watch: (e) => ui.bind(e) })), So);
  var wo = (e, n) => e !== t && !e.__isScriptSetup && d(e, n);
  var To = { get({ _: e }, n) {
    if (n === `__v_skip`)
      return true;
    let { ctx: r, setupState: i, data: a, props: o, accessCache: s, type: c, appContext: l } = e;
    if (n[0] !== `$`) {
      let e = s[n];
      if (e !== undefined)
        switch (e) {
          case 1:
            return i[n];
          case 2:
            return a[n];
          case 4:
            return r[n];
          case 3:
            return o[n];
        }
      else if (wo(i, n))
        return s[n] = 1, i[n];
      else if (a !== t && d(a, n))
        return s[n] = 2, a[n];
      else if (d(o, n))
        return s[n] = 3, o[n];
      else if (r !== t && d(r, n))
        return s[n] = 4, r[n];
      else
        Ho && (s[n] = 0);
    }
    let u = Co()[n], f, p;
    if (u)
      return n === `$attrs` && pt(e.attrs, `get`, ``), u(e);
    if ((f = c.__cssModules) && (f = f[n]))
      return f;
    if (r !== t && d(r, n))
      return s[n] = 4, r[n];
    if (p = l.config.globalProperties, d(p, n))
      return p[n];
  }, set({ _: e }, n, r) {
    let { data: i, setupState: a, ctx: o } = e;
    return wo(a, n) ? (a[n] = r, true) : i !== t && d(i, n) ? (i[n] = r, true) : d(e.props, n) || n[0] === `$` && (n.slice(1) in e) ? false : (o[n] = r, true);
  }, has({ _: { data: e, setupState: n, accessCache: r, ctx: i, appContext: a, props: o, type: s } }, c) {
    let l;
    return !!(r[c] || e !== t && c[0] !== `$` && d(e, c) || wo(n, c) || d(o, c) || d(i, c) || d(Co(), c) || d(a.config.globalProperties, c) || (l = s.__cssModules) && l[c]);
  }, defineProperty(e, t, n) {
    return n.get == null ? d(n, `value`) && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
  } };
  var Eo = c({}, To, { get(e, t) {
    if (t !== Symbol.unscopables)
      return To.get(e, t, e);
  }, has(e, t) {
    return t[0] !== `_` && !_e(t);
  } });
  function Lo(e) {
    return f(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
  }
  var Ho = true;
  function qo(e) {
    let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
    return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => Jo(c, e, o, true)), Jo(c, t, o)), b(t) && a.set(t, c), c;
  }
  function Jo(e, t, n, r = false) {
    let { mixins: i, extends: a } = t;
    a && Jo(e, a, n, true), i && i.forEach((t) => Jo(e, t, n, true));
    for (let i in t)
      if (!(r && i === `expose`)) {
        let r = Yo[i] || n && n[i];
        e[i] = r ? r(e[i], t[i]) : t[i];
      }
    return e;
  }
  var Yo = { data: Xo, props: ts, emits: ts, methods: es, computed: es, beforeCreate: $o, created: $o, beforeMount: $o, mounted: $o, beforeUpdate: $o, updated: $o, beforeDestroy: $o, beforeUnmount: $o, destroyed: $o, unmounted: $o, activated: $o, deactivated: $o, errorCaptured: $o, serverPrefetch: $o, components: es, directives: es, watch: ns, provide: Xo, inject: Zo };
  function Xo(e, t) {
    return t ? e ? function() {
      return c(_(e) ? e.call(this, this) : e, _(t) ? t.call(this, this) : t);
    } : t : e;
  }
  function Zo(e, t) {
    return es(Qo(e), Qo(t));
  }
  function Qo(e) {
    if (f(e)) {
      let t = {};
      for (let n = 0;n < e.length; n++)
        t[e[n]] = e[n];
      return t;
    }
    return e;
  }
  function $o(e, t) {
    return e ? [...new Set([].concat(e, t))] : t;
  }
  function es(e, t) {
    return e ? c(Object.create(null), e, t) : t;
  }
  function ts(e, t) {
    return e ? f(e) && f(t) ? [...new Set([...e, ...t])] : c(Object.create(null), Lo(e), Lo(t == null ? {} : t)) : t;
  }
  function ns(e, t) {
    if (!e)
      return t;
    if (!t)
      return e;
    let n = c(Object.create(null), e);
    for (let r in t)
      n[r] = $o(e[r], t[r]);
    return n;
  }
  function rs() {
    return { app: null, config: { isNativeTag: i, performance: false, globalProperties: {}, optionMergeStrategies: {}, errorHandler: undefined, warnHandler: undefined, compilerOptions: {} }, mixins: [], components: {}, directives: {}, provides: Object.create(null), optionsCache: new WeakMap, propsCache: new WeakMap, emitsCache: new WeakMap };
  }
  var is = 0;
  function as(e, t, n, r) {
    return function(r, i = null) {
      _(r) || (r = c({}, r)), i != null && !b(i) && (i = null);
      let a = rs(), o = new WeakSet, s = [], l = false, u = a.app = { _uid: is++, _component: r, _props: i, _container: null, _context: a, _instance: null, version: Gl, get config() {
        return a.config;
      }, set config(e) {}, use(e, ...t) {
        return o.has(e) || (e && _(e.install) ? (o.add(e), e.install(u, ...t)) : _(e) && (o.add(e), e(u, ...t))), u;
      }, mixin(e) {
        return a.mixins.includes(e) || a.mixins.push(e), u;
      }, component(e, t) {
        return t ? (a.components[e] = t, u) : a.components[e];
      }, directive(e, t) {
        return t ? (a.directives[e] = t, u) : a.directives[e];
      }, mount(t, r, i) {
        if (!l) {
          let a = e(u, t, r, i);
          return l = true, u._container = t, t.__vue_app__ = u, n(a);
        }
      }, onUnmount(e) {
        s.push(e);
      }, unmount() {
        l && (pr(s, u._instance, 16), t(u), delete u._container.__vue_app__);
      }, provide(e, t) {
        return a.provides[e] = t, u;
      }, runWithContext(e) {
        let t = os;
        os = u;
        try {
          return e();
        } finally {
          os = t;
        }
      } };
      return u;
    };
  }
  var os = null;
  var cs = (e, t, n) => n(e, le(t)) || n(e, `${D(t)}Modifiers`) || n(e, `${oe(t)}Modifiers`);
  function us(e, t, n, r, ...i) {
    if (e.isUnmounted)
      return;
    let a = i, o = r.startsWith(`update:`), s = o && cs(t, r.slice(7), n);
    s && (s.trim && (a = i.map((e) => v(e) ? e.trim() : e)), s.number && (a = i.map(fe)));
    let c, l = n(t, c = ce(r)) || n(t, c = ce(D(r)));
    !l && o && (l = n(t, c = ce(oe(r)))), l && pr(l, e, 6, a);
    let u = n(t, c + `Once`);
    if (u) {
      if (!e.emitted)
        e.emitted = {};
      else if (e.emitted[c])
        return;
      e.emitted[c] = true, pr(u, e, 6, a);
    }
  }
  var fs = new WeakMap;
  function ms(e, t) {
    return !e || !a(t) ? false : (t = t.slice(2), t = t === `Once` ? t : t.replace(/Once$/, ``), d(e, t[0].toLowerCase() + t.slice(1)) || d(e, oe(t)) || d(e, t));
  }
  var vs = (e) => {
    let t;
    for (let n in e)
      (n === `class` || n === `style` || a(n)) && ((t || (t = {}))[n] = e[n]);
    return t;
  };
  var ws = {};
  var Es = (e) => Object.getPrototypeOf(e) === ws;
  function As(e, t, n, r, i, a = false) {
    let o = e[t];
    if (o != null) {
      let e = d(o, `default`);
      if (e && n === undefined) {
        let e = o.default;
        if (o.type !== Function && !o.skipFactory && _(e)) {
          let a = r.propsDefaults || (r.propsDefaults = {});
          n = d(a, t) ? a[t] : a[t] = i(e, r, t);
        } else
          n = e;
        r.ce && r.ce._setProp(t, n);
      }
      o[0] && (a && !e ? n = false : o[1] && (n === `` || n === oe(t)) && (n = true));
    }
    return n;
  }
  var Ms = new WeakMap;
  function Ps(e, n, r) {
    if (f(e))
      for (let r = 0;r < e.length; r++) {
        let i = D(e[r]);
        Fs(i) && (n[i] = t);
      }
    else if (e)
      for (let t in e) {
        let i = D(t);
        if (Fs(i)) {
          let a = e[t], o = n[i] = f(a) || _(a) ? { type: a } : c({}, a), s = o.type, l = false, u = true;
          if (f(s))
            for (let e = 0;e < s.length; ++e) {
              let t = s[e], n = _(t) && t.name;
              if (n === `Boolean`) {
                l = true;
                break;
              } else
                n === `String` && (u = false);
            }
          else
            l = _(s) && s.name === `Boolean`;
          o[0] = l, o[1] = u, (l || d(o, `default`)) && r.push(i);
        }
      }
  }
  function Fs(e) {
    return e[0] !== `$` && !E(e);
  }
  var zs = e(`String,Number,Boolean,Function,Symbol,BigInt`);
  var F = Mc;
  function fc(e, t) {
    return (!e || e && !e.pendingBranch) && t && !t.persisted;
  }
  function hc(e) {
    if (e)
      for (let t = 0;t < e.length; t++)
        e[t].flags |= 4;
  }
  function gc(e, t, n, r, i = false) {
    if (i && t.persisted && !e[Ei]) {
      n();
      return;
    }
    i || fc(r, t) ? (t.beforeEnter(e), n(), F(() => t.enter(e), undefined, r)) : n();
  }
  function _c(e, t, n, r = true, i = false) {
    let a = () => {
      n(), t && !t.persisted && t.afterLeave && t.afterLeave();
    };
    if (i || r && t && !t.persisted) {
      let { leave: n, delayLeave: r } = t, o = () => {
        e._isLeaving && i && e[Ei](true), n(e, a);
      };
      r ? r(e, a, o) : o();
    } else
      a();
  }
  function vc(e, t) {
    let n = e ? e.appContext : t.appContext;
    return n && n.vapor;
  }
  function yc(e) {
    return e.__vapor;
  }
  function bc(e, t) {
    let n = [], r = t, i = e;
    for (;r; ) {
      let e = r.subTree;
      if (!e)
        break;
      if (i === e || Sc(e.type) && (e.ssContent === i || e.ssFallback === i)) {
        let e = r.vnode;
        e.scopeId && n.push(e.scopeId), e.slotScopeIds && n.push(...e.slotScopeIds), i = e, r = r.parent;
      } else
        break;
    }
    return n;
  }
  var Sc = (e) => e.__isSuspense;
  function Mc(e, t, n) {
    n && n.pendingBranch ? f(e) ? n.effects.push(...e) : n.effects.push(e) : M(e, t);
  }
  var I = Symbol.for(`v-fgt`);
  var Fc = Symbol.for(`v-txt`);
  var L = Symbol.for(`v-cmt`);
  var Ic = Symbol.for(`v-stc`);
  var Lc = Symbol.for(`v-vps`);
  var Rc = [];
  var zc = null;
  function Bc(e = false) {
    Rc.push(zc = e ? null : []);
  }
  function Vc() {
    Rc.pop(), zc = Rc[Rc.length - 1] || null;
  }
  var Hc = 1;
  function Uc(e, t = false) {
    Hc += e, e < 0 && zc && t && (zc.hasOnce = true);
  }
  function Wc(e) {
    return e.dynamicChildren = Hc > 0 ? zc || n : null, Vc(), Hc > 0 && zc && zc.push(e), e;
  }
  function Kc(e, t, n, r, i) {
    return Wc(z(e, t, n, r, i, true));
  }
  function R(e) {
    return e ? e.__v_isVNode === true : false;
  }
  function qc(e, t) {
    return e.type === t.type && e.key === t.key;
  }
  var Yc = ({ key: e }) => e == null ? null : e;
  var Xc = ({ ref: e, ref_key: t, ref_for: n }, r = Gr) => (typeof e == `number` && (e = `` + e), e == null ? null : v(e) || j(e) || _(e) ? { i: r, r: e, k: t, f: !!n } : e);
  function Zc(e, t = null, n = null, r = 0, i = null, a = e === I ? 0 : 1, o = false, s = false) {
    let c = { __v_isVNode: true, __v_skip: true, type: e, props: t, key: t && Yc(t), ref: t && Xc(t), scopeId: Kr, slotScopeIds: null, children: n, component: null, suspense: null, ssContent: null, ssFallback: null, dirs: null, transition: null, el: null, anchor: null, target: null, targetStart: null, targetAnchor: null, staticCount: 0, shapeFlag: a, patchFlag: r, dynamicProps: i, dynamicChildren: null, appContext: null, ctx: Gr };
    return s ? (sl(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= v(n) ? 8 : 16), Hc > 0 && !o && zc && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && zc.push(c), c;
  }
  var z = Qc;
  function Qc(e, t = null, n = null, r = 0, i = null, a = false) {
    if ((!e || e === lo) && (e = L), R(e)) {
      let r = el(e, t, true);
      return n && sl(r, n), Hc > 0 && !a && zc && (r.shapeFlag & 6 ? zc[zc.indexOf(e)] = r : zc.push(r)), r.patchFlag = -2, r;
    }
    if (zl(e) && (e = e.__vccOpts), t) {
      t = $c(t);
      let { class: e, style: n } = t;
      e && !v(e) && (t.class = Ce(e)), b(n) && (on(n) && !f(n) && (n = c({}, n)), t.style = ve(n));
    }
    let o = v(e) ? 1 : Sc(e) ? 128 : mi(e) ? 64 : b(e) ? 4 : _(e) ? 2 : 0;
    return Zc(e, t, n, r, i, o, a, true);
  }
  function $c(e) {
    return e ? on(e) || Es(e) ? c({}, e) : e : null;
  }
  function el(e, t, n = false, r = false) {
    let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? cl(i || {}, t) : i, u = { __v_isVNode: true, __v_skip: true, type: e.type, props: l, key: l && Yc(l), ref: t && t.ref ? n && a ? f(a) ? a.concat(Xc(t)) : [a, Xc(t)] : Xc(t) : a, scopeId: e.scopeId, slotScopeIds: e.slotScopeIds, children: s, target: e.target, targetStart: e.targetStart, targetAnchor: e.targetAnchor, staticCount: e.staticCount, shapeFlag: e.shapeFlag, patchFlag: t && e.type !== I ? o === -1 ? 16 : o | 16 : o, dynamicProps: e.dynamicProps, dynamicChildren: e.dynamicChildren, appContext: e.appContext, dirs: e.dirs, transition: c, component: e.component, suspense: e.suspense, ssContent: e.ssContent && el(e.ssContent), ssFallback: e.ssFallback && el(e.ssFallback), placeholder: e.placeholder, el: e.el, anchor: e.anchor, ctx: e.ctx, ce: e.ce, vi: e.vi, vs: tl(e), vb: e.vb };
    return c && r && Bi(u, c.clone(u)), u;
  }
  function tl(e) {
    let t = e.vs;
    if (!t)
      return t;
    let n = { slot: t.slot, fallback: t.fallback, outletFallback: t.outletFallback };
    return e.el && (n.state = t.state, n.ref = t.ref, n.scope = t.scope), n;
  }
  function nl(e = ` `, t = 0) {
    return z(Fc, null, e, t);
  }
  function il(e = ``, t = false) {
    return t ? (Bc(), Kc(L, null, e)) : z(L, null, e);
  }
  function sl(e, t) {
    let n = 0, { shapeFlag: r } = e;
    if (t == null)
      t = null;
    else if (f(t))
      n = 16;
    else if (typeof t == `object`)
      if (r & 65) {
        let n = t.default;
        n && (n._c && (n._d = false), sl(e, n()), n._c && (n._d = true));
        return;
      } else {
        n = 32;
        let r = t._;
        !r && !Es(t) ? t._ctx = Gr : r === 3 && Gr && (Gr.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
      }
    else if (_(t)) {
      if (r & 65) {
        sl(e, { default: t });
        return;
      }
      t = { default: t, _ctx: Gr }, n = 32;
    } else
      t = String(t), r & 64 ? (n = 16, t = [nl(t)]) : n = 8;
    e.children = t, e.shapeFlag |= n;
  }
  function cl(...e) {
    let t = {};
    for (let n = 0;n < e.length; n++) {
      let r = e[n];
      for (let e in r)
        if (e === `class`)
          t.class !== r.class && (t.class = Ce([t.class, r.class]));
        else if (e === `style`)
          t.style = ve([t.style, r.style]);
        else if (a(e)) {
          let n = t[e], i = r[e];
          i && n !== i && !(f(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !s(e) && (t[e] = i);
        } else
          e !== `` && (t[e] = r[e]);
    }
    return t;
  }
  var B = null;
  var dl = () => B && !B.vapor ? B : Gr;
  var fl = false;
  var pl;
  var ml = (e) => {
    B = e;
  };
  pl = (e) => {
    fl = e;
  };
  var V = (e, t = e === null ? undefined : e.scope) => {
    try {
      return [B, Bn(t)];
    } finally {
      ml(e);
    }
  };
  var _l = rs();
  var vl = 0;
  function yl() {
    return vl++;
  }
  function Sl(e) {
    return e.vnode.shapeFlag & 4;
  }
  function Nl(e, t) {
    e.exposed = t || {};
  }
  function Pl(e) {
    return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(yn(sn(e.exposed)), { get(t, n) {
      if (n in t)
        return t[n];
      {
        let t = Co();
        if (n in t)
          return t[n](e);
      }
    }, has(e, t) {
      let n = Co();
      return t in e || t in n;
    } })) : e.proxy;
  }
  function Ll(e, t = true) {
    return _(e) ? e.displayName || e.name : e.name || t && e.__name;
  }
  function zl(e) {
    return _(e) && `__vccOpts` in e;
  }
  function Vl(e, t, n) {
    try {
      Uc(-1);
      let r = arguments.length;
      return r === 2 ? b(t) && !f(t) ? R(t) ? z(e, null, [t]) : z(e, t) : z(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && R(n) && (n = [n]), z(e, t, n));
    } finally {
      Uc(1);
    }
  }
  var Gl = `3.6.0-rc.1`;
  var eu;
  var tu = typeof window < `u` && window.trustedTypes;
  if (tu)
    try {
      eu = tu.createPolicy(`vue`, { createHTML: (e) => e });
    } catch (e) {}
  var nu = eu ? (e) => eu.createHTML(e) : (e) => e;
  var ru = `http://www.w3.org/2000/svg`;
  var iu = typeof globalThis.__pocketDocument < `u` ? globalThis.__pocketDocument : null;
  var au = iu && iu.createElement(`template`);
  var ou = { insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  }, remove: (e) => {
    let t = e.parentNode;
    t && t.removeChild(e);
  }, createElement: (e, t, n, r) => {
    let i = t === `svg` ? iu.createElementNS(ru, e) : t === `mathml` ? iu.createElementNS(`http://www.w3.org/1998/Math/MathML`, e) : n ? iu.createElement(e, { is: n }) : iu.createElement(e);
    return e === `select` && r && r.multiple != null && i.setAttribute(`multiple`, r.multiple), i;
  }, createText: (e) => iu.createTextNode(e), createComment: (e) => iu.createComment(e), setText: (e, t) => {
    e.nodeValue = t;
  }, setElementText: (e, t) => {
    e.textContent = t;
  }, parentNode: (e) => e.parentNode, nextSibling: (e) => e.nextSibling, querySelector: (e) => iu.querySelector(e), setScopeId(e, t) {
    e.setAttribute(t, ``);
  }, insertStaticContent(e, t, n, r, i, a) {
    let o = n ? n.previousSibling : t.lastChild;
    if (i && (i === a || i.nextSibling))
      for (;t.insertBefore(i.cloneNode(true), n), !(i === a || !(i = i.nextSibling)); )
        ;
    else {
      au.innerHTML = nu(r === `svg` ? `<svg>${e}</svg>` : r === `mathml` ? `<math>${e}</math>` : e);
      let i = au.content;
      if (r === `svg` || r === `mathml`) {
        let e = i.firstChild;
        for (;e.firstChild; )
          i.appendChild(e.firstChild);
        i.removeChild(e);
      }
      t.insertBefore(i, n);
    }
    return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
  } };
  var su = `transition`;
  var cu = `animation`;
  var lu = Symbol(`_vtc`);
  var uu = { name: String, type: String, css: { type: Boolean, default: true }, duration: [String, Number, Object], enterFromClass: String, enterActiveClass: String, enterToClass: String, appearFromClass: String, appearActiveClass: String, appearToClass: String, leaveFromClass: String, leaveActiveClass: String, leaveToClass: String };
  var du = c({}, Ai, uu);
  var fu = ((e) => (e.displayName = `Transition`, e.props = du, e))((e, { slots: t }) => Vl(Pi, hu(e), t));
  var pu = (e, t = []) => {
    f(e) ? e.forEach((e) => e(...t)) : e && e(...t);
  };
  var mu = (e) => e ? f(e) ? e.some((e) => e.length > 1) : e.length > 1 : false;
  function hu(e) {
    let t = {};
    for (let n in e)
      n in uu || (t[n] = e[n]);
    if (e.css === false)
      return t;
    let { name: n = `v`, type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: l = a, appearActiveClass: u = o, appearToClass: d = s, leaveFromClass: f = `${n}-leave-from`, leaveActiveClass: p = `${n}-leave-active`, leaveToClass: m = `${n}-leave-to` } = e, h = gu(i), g = h && h[0], _ = h && h[1], { onBeforeEnter: v, onEnter: y, onEnterCancelled: b, onLeave: x, onLeaveCancelled: S, onBeforeAppear: C = v, onAppear: ee = y, onAppearCancelled: w = b } = t, T = (e, t, n, r) => {
      e._enterCancelled = r, yu(e, t ? d : s), yu(e, t ? u : o), n && n();
    }, E = (e, t) => {
      e._isLeaving = false, yu(e, f), yu(e, m), yu(e, p), t && t();
    }, te = (e) => (t, n) => {
      let i = e ? ee : y, o = () => T(t, e, n);
      pu(i, [t, o]), bu(() => {
        yu(t, e ? l : a), vu(t, e ? d : s), mu(i) || Su(t, r, g, o);
      });
    };
    return c(t, { onBeforeEnter(e) {
      pu(v, [e]), vu(e, a), vu(e, o);
    }, onBeforeAppear(e) {
      pu(C, [e]), vu(e, l), vu(e, u);
    }, onEnter: te(false), onAppear: te(true), onLeave(e, t) {
      e._isLeaving = true;
      let n = () => E(e, t);
      vu(e, f), e._enterCancelled ? (vu(e, p), Eu(e)) : (Eu(e), vu(e, p)), bu(() => {
        e._isLeaving && (yu(e, f), vu(e, m), mu(x) || Su(e, r, _, n));
      }), pu(x, [e, n]);
    }, onEnterCancelled(e) {
      T(e, false, undefined, true), pu(b, [e]);
    }, onAppearCancelled(e) {
      T(e, true, undefined, true), pu(w, [e]);
    }, onLeaveCancelled(e) {
      E(e), pu(S, [e]);
    } });
  }
  function gu(e) {
    if (e == null)
      return null;
    if (b(e))
      return [_u(e.enter), _u(e.leave)];
    {
      let t = _u(e);
      return [t, t];
    }
  }
  function _u(e) {
    return pe(e);
  }
  function vu(e, t) {
    t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[lu] || (e[lu] = new Set)).add(t);
  }
  function yu(e, t) {
    t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
    let n = e[lu];
    n && (n.delete(t), n.size || (e[lu] = undefined));
  }
  function bu(e) {
    requestAnimationFrame(() => {
      requestAnimationFrame(e);
    });
  }
  var xu = 0;
  function Su(e, t, n, r) {
    let i = e._endId = ++xu, a = () => {
      i === e._endId && r();
    };
    if (n != null)
      return setTimeout(a, n);
    let { type: o, timeout: s, propCount: c } = Cu(e, t);
    if (!o)
      return r();
    let l = o + `end`, u = 0, d = () => {
      e.removeEventListener(l, f), a();
    }, f = (t) => {
      t.target === e && ++u >= c && d();
    };
    setTimeout(() => {
      u < c && d();
    }, s + 1), e.addEventListener(l, f);
  }
  function Cu(e, t) {
    let n = window.getComputedStyle(e), r = (e) => (n[e] || ``).split(`, `), i = r(`${su}Delay`), a = r(`${su}Duration`), o = wu(i, a), s = r(`${cu}Delay`), c = r(`${cu}Duration`), l = wu(s, c), u = null, d = 0, f = 0;
    t === su ? o > 0 && (u = su, d = o, f = a.length) : t === cu ? l > 0 && (u = cu, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? su : cu : null, f = u ? u === su ? a.length : c.length : 0);
    let p = u === su && /\b(?:transform|all)(?:,|$)/.test(r(`${su}Property`).toString());
    return { type: u, timeout: d, propCount: f, hasTransform: p };
  }
  function wu(e, t) {
    for (;e.length < t.length; )
      e = e.concat(e);
    return Math.max(...t.map((t, n) => Tu(t) + Tu(e[n])));
  }
  function Tu(e) {
    return e === `auto` ? 0 : Number(e.slice(0, -1).replace(`,`, `.`)) * 1000;
  }
  function Eu(e) {
    return (e ? e.ownerDocument : globalThis.__pocketDocument).body.offsetHeight;
  }
  function Du(e, t, n) {
    let r = e[lu];
    r && (t = (t ? [t, ...r] : [...r]).join(` `)), t == null ? e.removeAttribute(`class`) : n ? e.setAttribute(`class`, t) : e.className = t;
  }
  var Ou = Symbol(`_vod`);
  var ku = Symbol(`_vsh`);
  var Mu = Symbol(``);
  var Lu = /(?:^|;)\s*display\s*:/;
  function Ru(e, t, n) {
    let r = e.style, i = v(n), a = false;
    if (n && !i) {
      if (t)
        if (v(t))
          for (let e of t.split(`;`)) {
            let t = e.slice(0, e.indexOf(`:`)).trim();
            n[t] == null && Bu(r, t, ``);
          }
        else
          for (let e in t)
            n[e] == null && Bu(r, e, ``);
      for (let i in n) {
        i === `display` && (a = true);
        let o = n[i];
        o == null ? Bu(r, i, ``) : Wu(e, i, !v(t) && t ? t[i] : undefined, o) || Bu(r, i, o);
      }
    } else if (i) {
      if (t !== n) {
        let e = r[Mu];
        e && (n += `;` + e), r.cssText = n, a = Lu.test(n);
      }
    } else
      t && e.removeAttribute(`style`);
    Ou in e && (e[Ou] = a ? r.display : ``, e[ku] && (r.display = `none`));
  }
  var zu = /\s*!important$/;
  function Bu(e, t, n) {
    if (f(n))
      n.forEach((n) => Bu(e, t, n));
    else {
      let r = n == null ? `` : String(n);
      if (t.startsWith(`--`))
        e.setProperty(t, r);
      else {
        let n = Uu(e, t);
        zu.test(r) ? e.setProperty(oe(n), r.replace(zu, ``), `important`) : e[n] = r;
      }
    }
  }
  var Vu = [`Webkit`, `Moz`, `ms`];
  var Hu = {};
  function Uu(e, t) {
    let n = Hu[t];
    if (n)
      return n;
    let r = D(t);
    if (r !== `filter` && r in e)
      return Hu[t] = r;
    r = se(r);
    for (let n = 0;n < Vu.length; n++) {
      let i = Vu[n] + r;
      if (i in e)
        return Hu[t] = i;
    }
    return t;
  }
  function Wu(e, t, n, r) {
    return e.tagName === `TEXTAREA` && (t === `width` || t === `height`) && v(r) && n === r;
  }
  var Gu = `http://www.w3.org/1999/xlink`;
  function Ku(e, t, n, r, i, a = Ee(t)) {
    r && t.startsWith(`xlink:`) ? n == null ? e.removeAttributeNS(Gu, t.slice(6, t.length)) : e.setAttributeNS(Gu, t, n) : n == null || a && !Oe(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? `` : y(n) ? String(n) : n);
  }
  function qu(e, t, n, r, i) {
    if (t === `innerHTML` || t === `textContent`) {
      n != null && (e[t] = t === `innerHTML` ? nu(n) : n);
      return;
    }
    let a = e.tagName;
    if (t === `value` && ge(a)) {
      let r = a === `OPTION` ? e.getAttribute(`value`) || `` : e.value, i = n == null ? e.type === `checkbox` ? `on` : `` : String(n);
      (r !== i || !(`_value` in e)) && (e.value = i), n == null && e.removeAttribute(t), e._value = n;
      return;
    }
    let o = false;
    if (n === `` || n == null) {
      let r = typeof e[t];
      r === `boolean` ? n = Oe(n) : n == null && r === `string` ? (n = ``, o = true) : r === `number` && (n = 0, o = true);
    }
    try {
      e[t] = n;
    } catch (e) {}
    o && e.removeAttribute(i || t);
  }
  function Ju(e, t, n, r) {
    e.addEventListener(t, n, r);
  }
  function Yu(e, t, n, r) {
    e.removeEventListener(t, n, r);
  }
  var Xu = Symbol(`_vei`);
  function Zu(e, t, n, r, i = null) {
    let a = e[Xu] || (e[Xu] = {}), o = a[t];
    if (r && o)
      o.value = r;
    else {
      let [n, s] = ed(t);
      r ? Ju(e, n, a[t] = id(r, i), s) : o && (Yu(e, n, o, s), a[t] = undefined);
    }
  }
  var Qu = /(Once|Passive|Capture)$/;
  var $u = /^on:?(?:Once|Passive|Capture)$/;
  function ed(e) {
    let t, n;
    for (;(n = e.match(Qu)) && !$u.test(e); )
      t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = true;
    return [e[2] === `:` ? e.slice(3) : oe(e.slice(2)), t];
  }
  var td = 0;
  var nd = Promise.resolve();
  var rd = () => td || (nd.then(() => td = 0), td = Date.now());
  function id(e, t) {
    let n = (e) => {
      if (!e._vts)
        e._vts = Date.now();
      else if (e._vts <= n.attached)
        return;
      let r = n.value;
      if (f(r)) {
        let n = e.stopImmediatePropagation;
        e.stopImmediatePropagation = () => {
          n.call(e), e._stopped = true;
        };
        let i = r.slice(), a = [e];
        for (let n = 0;n < i.length && !e._stopped; n++) {
          let e = i[n];
          e && pr(e, t, 5, a);
        }
      } else
        pr(r, t, 5, [e]);
    };
    return n.value = e, n.attached = rd(), n;
  }
  var ad = (e, t, n, r, i, o) => {
    let c = i === `svg`;
    t === `class` ? Du(e, r, c) : t === `style` ? Ru(e, n, r) : a(t) ? s(t) || Zu(e, t, n, r, o) : (t[0] === `.` ? (t = t.slice(1), true) : t[0] === `^` ? (t = t.slice(1), false) : od(e, t, r, c)) ? (qu(e, t, r, o), !e.tagName.includes(`-`) && (t === `value` || t === `checked` || t === `selected`) && Ku(e, t, r, c, o, t !== `value`)) : e._isVueCE && (sd(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !v(r))) ? qu(e, D(t), r, o, t) : (t === `true-value` ? e._trueValue = r : t === `false-value` && (e._falseValue = r), Ku(e, t, r, c, o));
  };
  function od(e, t, n, r) {
    return r ? !!(t === `innerHTML` || t === `textContent` || (t in e) && o(t) && _(n)) : Me(e.tagName, t) || o(t) && v(n) ? false : (t in e);
  }
  function sd(e, t) {
    let n = e._def.props;
    if (!n)
      return false;
    let r = D(t);
    return Array.isArray(n) ? n.some((e) => D(e) === r) : Object.keys(n).some((e) => D(e) === r);
  }
  var _d = new WeakMap;
  var vd = new WeakMap;
  var yd = Symbol(`_moveCb`);
  var bd = Symbol(`_enterCb`);
  var xd = ((e) => (delete e.props.mode, e))({ name: `TransitionGroup`, props: c({}, du, { tag: String, moveClass: String }), setup(e, { slots: t }) {
    let n = dl(), r = Oi(), i, a;
    return to(() => {
      if (!i.length)
        return;
      let t = e.moveClass || `${e.name || `v`}-move`;
      if (!Dd(i[0].el, n.vnode.el, t)) {
        i = [];
        return;
      }
      i.forEach((e) => Sd(e.el)), i.forEach(Cd);
      let r = i.filter(wd);
      Eu(n.vnode.el), r.forEach((e) => {
        let n = e.el;
        Od(n, t);
      }), i = [];
    }), () => {
      let o = A(e), s = hu(o), c = o.tag || I;
      if (i = [], a)
        for (let e = 0;e < a.length; e++) {
          let t = a[e];
          t.el && t.el instanceof Element && !t.el[ku] && (i.push(t), Bi(t, Ii(t, s, r, n)), _d.set(t, Ed(t.el)));
        }
      a = t.default ? Vi(t.default()) : [];
      for (let e = 0;e < a.length; e++) {
        let t = a[e];
        t.key != null && Bi(t, Ii(t, s, r, n));
      }
      return z(c, null, a);
    };
  } });
  function Sd(e) {
    e[yd] && e[yd](), e[bd] && e[bd]();
  }
  function Cd(e) {
    vd.set(e, Ed(e.el));
  }
  function wd(e) {
    if (Td(_d.get(e), vd.get(e), e.el))
      return e;
  }
  function Td(e, t, n) {
    let r = e.left - t.left, i = e.top - t.top;
    if (r || i) {
      let e = n.style, t = n.getBoundingClientRect(), a = 1, o = 1;
      return n.offsetWidth && (a = t.width / n.offsetWidth), n.offsetHeight && (o = t.height / n.offsetHeight), (!Number.isFinite(a) || a === 0) && (a = 1), (!Number.isFinite(o) || o === 0) && (o = 1), Math.abs(a - 1) < 0.01 && (a = 1), Math.abs(o - 1) < 0.01 && (o = 1), e.transform = e.webkitTransform = `translate(${r / a}px,${i / o}px)`, e.transitionDuration = `0s`, true;
    }
    return false;
  }
  function Ed(e) {
    let t = e.getBoundingClientRect();
    return { left: t.left, top: t.top };
  }
  function Dd(e, t, n) {
    let r = e.cloneNode(), i = e[lu];
    i && i.forEach((e) => {
      e.split(/\s+/).forEach((e) => e && r.classList.remove(e));
    }), n.split(/\s+/).forEach((e) => e && r.classList.add(e)), r.style.display = `none`;
    let a = t.nodeType === 1 ? t : t.parentNode;
    a.appendChild(r);
    let { hasTransform: o } = Cu(r);
    return a.removeChild(r), o;
  }
  var Od = (e, t) => {
    let n = e.style;
    vu(e, t), n.transform = n.webkitTransform = n.transitionDuration = ``;
    let r = e[yd] = (n) => {
      n && n.target !== e || (!n || n.propertyName.endsWith(`transform`)) && (e.removeEventListener(`transitionend`, r), e[yd] = null, yu(e, t));
    };
    e.addEventListener(`transitionend`, r);
  };
  var Md = Symbol(`_assign`);
  var ef = c({ patchProp: ad }, ou);
  function df(e) {
    return v(e) ? globalThis.__pocketDocument.querySelector(e) : e;
  }
  var mf;
  var hf;
  var gf;
  function vf() {
    mf = hf = gf = undefined;
  }
  var bf = false;
  var H = null;
  var U = false;
  function Sf(e) {
    if (!bf && !ta)
      return false;
    try {
      return U;
    } finally {
      U = e;
    }
  }
  var Cf = 0;
  function wf() {
    return Cf > 0;
  }
  function Tf(e) {
    Cf++;
    try {
      return e();
    } finally {
      Cf--;
    }
  }
  function Ef(e) {
    let t = Sf(false);
    try {
      return e();
    } finally {
      Sf(t);
    }
  }
  var Mf;
  var Nf;
  var W = (e, t) => e.nodeType === 8 && e.data === t;
  function G(e) {
    H = e;
  }
  function Pf(e) {
    let t = e.nextSibling;
    if (!(t && H === t)) {
      for (;!t; ) {
        let n = e.parentNode;
        if (!n)
          break;
        e = n, t = e.nextSibling;
      }
      H !== t && (H = t);
    }
  }
  function Ff(e = false) {
    let t = mf ? H : undefined;
    return Nf(e), { start: H, resume: t };
  }
  function Lf(e) {
    e && e.resume !== undefined && G(e.resume);
  }
  function zf(e) {
    return W(e, `[`) ? Vf(e).nextSibling : W(e, `teleport start`) ? Vf(e, `teleport start`, `teleport end`).nextSibling : e.nextSibling;
  }
  function Vf(e, t = `[`, n = `]`) {
    if (e.$fe)
      return e.$fe;
    let r = [e];
    for (;(e = up(e)) && r.length > 0; )
      if (e.nodeType === 8) {
        if (e.data === t)
          r.push(e);
        else if (e.data === n) {
          let t = r.pop();
          if (t.$fe = e, r.length === 0)
            return e;
        }
      }
    return null;
  }
  function Hf(e, t = null) {
    let n = t;
    if (!n || !W(n, `]`))
      if (W(e, `]`))
        n = e;
      else {
        let t = zf(e);
        for (;t && !W(t, `]`); )
          t = zf(t);
        n = t;
      }
    return n || e;
  }
  function Gf(e, t) {
    if (e.nodeType !== 3)
      return false;
    let n = e;
    if (n.data === t)
      return true;
    let r = n.parentElement;
    return r && !ba(r, 0) && ra(), n.data = t, true;
  }
  function qf(e, t) {
    let n = q(e);
    if (!n)
      return;
    let r = t || Vf(e);
    for (;; ) {
      let t = up(e);
      if (t && t !== r)
        Q(t, n);
      else
        break;
    }
  }
  function Jf(e, t = null) {
    let n = q(e);
    if (n) {
      if (W(e, `[`)) {
        let n = Vf(e);
        qf(e, n || undefined);
        let r = n && q(n);
        n && n !== t && r && Q(n, r);
      } else if (W(e, `teleport start`)) {
        let n = Vf(e, `teleport start`, `teleport end`);
        qf(e, n || undefined);
        let r = n && q(n);
        n && n !== t && r && Q(n, r);
      }
      Q(e, n);
    }
  }
  function Yf(e, t, n = null) {
    if (n) {
      let t = e, r = false;
      for (;t && t !== n; )
        Zf(t) || (r = true), t = zf(t);
      if (!t)
        return;
      if (!r) {
        G(n);
        return;
      }
    }
    let r = t || e.parentElement;
    if (r instanceof Element && tp(r), !t && !n) {
      Jf(e);
      return;
    }
    let i = e;
    for (;i && i !== n && (!t || i.parentNode === t); ) {
      let e = zf(i);
      Zf(i) || Jf(i, n), i = e;
    }
    n && G(n);
  }
  function Xf(e) {
    return e.$vha = 1, e;
  }
  function Zf(e) {
    return !!e && e.$vha === 1;
  }
  function $f(e) {
    return !!e && e.$rcn === 1;
  }
  function ep(e) {
    for (;; ) {
      if (Zf(e))
        return e;
      if (e.nodeType === 8 && (e.data === `[` || e.data === `]` || e.data === `teleport start` || e.data === `teleport end`)) {
        let t = e.nextSibling;
        if (!t)
          return e;
        e = t;
        continue;
      }
      return e;
    }
  }
  function tp(e) {
    e && !ba(e, 1) && ra();
  }
  function np(e) {
    return () => {
      let t = H;
      e && t && t !== e && Yf(t, undefined, e);
    };
  }
  function rp(e) {
    return globalThis.__pocketDocument.createElement(e);
  }
  function K(e = ``) {
    return globalThis.__pocketDocument.createTextNode(e);
  }
  function ip(e) {
    return globalThis.__pocketDocument.querySelector(e);
  }
  function q(e) {
    return e.parentNode;
  }
  function lp(e) {
    return e.firstChild;
  }
  function up(e) {
    return e.nextSibling;
  }
  var J = false;
  var pp = Symbol(`interop`);
  function mp(e) {
    let t = e.__emitsOptions;
    if (t)
      return t;
    let n = e.emits;
    if (!n)
      return null;
    let r;
    if (f(n)) {
      r = {};
      for (let e of n)
        r[e] = null;
    } else
      r = n;
    return e.__emitsOptions = r;
  }
  function hp(e, n, ...r) {
    us(e, e.rawProps || t, gp, n, ...r);
  }
  function gp(e, t) {
    let n = e.$;
    if (n) {
      let e = n.length;
      for (;e--; ) {
        let r = vp(n[e]);
        if (r && d(r, t))
          return J && n[pp] || a(t) && _(n[e]) ? r[t] : vp(r[t]);
      }
    }
    return e[t] && vp(e[t]);
  }
  var _p = class extends Dn {
    constructor(e, t = false) {
      super(t ? e : undefined), this.render = e;
      let n = B;
      this.order = n ? n.effectCount++ : 0;
      let r = () => {
        this.dirty && this.run();
      };
      n && (r.i = n), this.job = r, this.i = n, this.flags |= 128, this.job.flags |= 2;
    }
    fn() {
      let e = this.i, t = this.subs ? this.subs.sub : undefined, n = e && (e.bu || e.u), r = V(e, t);
      try {
        if (n && e.isMounted && !e.isUpdating) {
          e.isUpdating = true;
          try {
            e.bu && ue(e.bu), this.render();
          } catch (t) {
            throw e.isUpdating = false, t;
          }
          let t = this.updateJob;
          t || (t = this.updateJob = () => {
            e.isUpdating = false, e.u && ue(e.u);
          }), M(t);
        } else
          this.render();
      } finally {
        V(...r);
      }
    }
    notify() {
      this.flags & 256 || Dr(this.job, this.i ? this.i.uid : undefined, false, this.order);
    }
  };
  function Y(e, t = false) {
    if (Gm)
      return e();
    new _p(e, t).run();
  }
  function vp(e) {
    return _(e) ? yp(e) : e;
  }
  function yp(e) {
    if (e._cache)
      return e._cache.value;
    let t = B && B.parent;
    return t ? (e._cache = Un((n) => {
      let r = V(t);
      try {
        return xp(n, e());
      } finally {
        V(...r);
      }
    }), Vn(() => e._cache = undefined), e._cache.value) : e();
  }
  function bp(e) {
    let t = Object.create(null);
    for (let n in e)
      if (n !== `$`) {
        let r = vp(e[n]);
        t[n] = () => r;
      }
    let n = e.$;
    if (n) {
      let e = [];
      for (let t = 0;t < n.length; t++) {
        let r = n[t], i = Object.create(null);
        if (_(r)) {
          let n = yp(r);
          for (let e in n)
            i[e] = n[e];
          e[t] = () => i;
        } else {
          for (let e in r) {
            let t = vp(r[e]);
            i[e] = () => t;
          }
          e[t] = i;
        }
      }
      let r = Object.getOwnPropertySymbols(n);
      for (let t = 0;t < r.length; t++)
        e[r[t]] = n[r[t]];
      t.$ = e;
    }
    return t;
  }
  function xp(e, t) {
    if (!w(e) || !w(t))
      return t;
    let n = Object.keys(e), r = Object.keys(t);
    if (n.length !== r.length)
      return t;
    for (let n = 0;n < r.length; n++) {
      let i = r[n];
      if (!d(e, i) || !Object.is(e[i], t[i]))
        return t;
    }
    return e;
  }
  function Sp(e) {
    if (e.__propsHandlers)
      return e.__propsHandlers;
    let t = Ep(e)[0], n = mp(e), r = t ? (e) => v(e) && d(t, D(e)) : i, a = t || n ? (e) => v(e) && e !== `$` && !r(e) && !ms(n, e) : (e) => v(e), o = (e, n) => {
      if (n === `__v_isReactive`)
        return true;
      if (!r(n))
        return;
      let i = e.rawProps, a = i.$;
      if (a) {
        let r = a.length, i, o, s;
        for (;r--; )
          for (s in i = a[r], o = _(i), i = o ? yp(i) : i, i)
            if (D(s) === n)
              return As(t, n, o ? i[s] : vp(i[s]), e, Dp);
      }
      for (let r in i)
        if (D(r) === n)
          return As(t, n, vp(i[r]), e, Dp);
      return As(t, n, undefined, e, Dp, true);
    }, s = (e) => (t, n) => {
      let r = t.oncePropsCache || (t.oncePropsCache = Object.create(null));
      if (!d(r, n)) {
        jn();
        try {
          r[n] = e(t, n);
        } finally {
          Mn();
        }
      }
      return r[n];
    }, c = s(o), l = (e, t) => (e.isOnce ? c : o)(e, t), u = t ? { get: l, has: (e, t) => r(t), ownKeys: () => Object.keys(t), getOwnPropertyDescriptor(e, t) {
      if (r(t))
        return { configurable: true, enumerable: true, get: () => l(e, t) };
    } } : null, f = (e, t) => {
      if (v(t) && !r(t) && !ms(n, t))
        return Cp(e, t);
    }, p = (e, t) => a(t) ? wp(e, t) : false, m = s((e, t) => f(e.rawProps, t)), h = Symbol(), g = (e) => Tp(e.rawProps).filter(a), y = (e) => {
      let t = e.oncePropsCache || (e.oncePropsCache = Object.create(null));
      if (!d(t, h)) {
        jn();
        try {
          let n = g(e);
          t[h] = n;
          for (let r = 0;r < n.length; r++) {
            let i = n[r];
            d(t, i) || (t[i] = f(e.rawProps, i));
          }
        } finally {
          Mn();
        }
      }
      return t[h];
    }, b = (e) => e.isOnce ? y(e) : g(e), x = (e, t) => e.isOnce ? y(e).includes(t) ? m(e, t) : undefined : f(e.rawProps, t);
    return e.__propsHandlers = [u, { get: x, has: (e, t) => e.isOnce ? y(e).includes(t) : p(e.rawProps, t), ownKeys: b, getOwnPropertyDescriptor(e, t) {
      if (v(t) && (e.isOnce ? y(e).includes(t) : p(e.rawProps, t)))
        return { configurable: true, enumerable: true, get: () => x(e, t) };
    } }];
  }
  function Cp(e, t) {
    if (t === `$`)
      return;
    let n = t === `class` || t === `style` ? [] : undefined, r = e.$;
    if (r) {
      let e = r.length, i, a;
      for (;e--; )
        if (i = r[e], a = _(i), i = a ? yp(i) : i, i && d(i, t)) {
          let e = a ? i[t] : vp(i[t]);
          if (n)
            n.push(e);
          else
            return e;
        }
    }
    if (d(e, t)) {
      let r = vp(e[t]);
      if (n)
        n.push(r);
      else
        return r;
    }
    if (n && n.length)
      return n;
  }
  function wp(e, t) {
    if (t === `$`)
      return false;
    let n = e.$;
    if (n) {
      let e = n.length;
      for (;e--; ) {
        let r = vp(n[e]);
        if (r && d(r, t))
          return true;
      }
    }
    return d(e, t);
  }
  function Tp(e) {
    let t = [];
    for (let n in e)
      n !== `$` && t.push(n);
    let n = e.$;
    if (n) {
      let e = n.length, r;
      for (;e--; ) {
        r = _(n[e]) ? yp(n[e]) : n[e];
        for (let e in r)
          t.push(e);
      }
    }
    return Array.from(new Set(t));
  }
  function Ep(e) {
    let t = e.__propsOptions;
    if (t)
      return t;
    let r = e.props;
    if (!r)
      return n;
    let i = {}, a = [];
    return Ps(r, i, a), e.__propsOptions = [i, a];
  }
  function Dp(e, t) {
    let n = V(t), r = e.call(null, t.props);
    return V(...n), r;
  }
  function Op(e, t) {
    if (t) {
      if (t.$ || !e.props)
        return true;
      {
        let n = Ep(e)[0];
        for (let e in t)
          if (!d(n, D(e)))
            return true;
      }
    }
    return false;
  }
  function kp(e) {
    let t = {};
    for (let n in e)
      n !== `$` && (t[n] = vp(e[n]));
    if (e.$)
      for (let n of e.$) {
        let e = _(n), r = e ? yp(n) : n;
        for (let i in r) {
          let a = e ? r[i] : vp(n[i]);
          if (i === `class` || i === `style`) {
            let e = t[i];
            f(e) ? e.push(a) : t[i] = [e, a];
          } else
            t[i] = a;
        }
      }
    return t;
  }
  var Ap = { get: Cp, has: wp, ownKeys: Tp, getOwnPropertyDescriptor(e, t) {
    if (wp(e, t))
      return { configurable: true, enumerable: true, get: () => Cp(e, t) };
  } };
  var jp = null;
  function Mp(e) {
    try {
      return jp;
    } finally {
      jp = e;
    }
  }
  function Pp(e, t) {
    let n = jp;
    if (!n)
      return;
    t && Fp(n, t, e);
    let r;
    (e.onBeforeUpdate || (e.onBeforeUpdate = [])).push(() => {
      r = eg(e);
    }), (e.onUpdated || (e.onUpdated = [])).push(() => {
      eg(e) !== r && n.markDirty();
    });
  }
  function Fp(e, t, n) {
    let r = e.onContentInvalid || (e.onContentInvalid = []);
    r.push(t), (n.onRemove || (n.onRemove = [])).push(() => {
      let e = r.indexOf(t);
      e > -1 && r.splice(e, 1);
    });
  }
  function Lp(e, t, n, r) {
    return e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r);
  }
  function zp(e, t, n, r = {}) {
    if (f(n))
      n.forEach((n) => zp(e, t, n, r));
    else {
      if (!n)
        return;
      Pn(Lp(e, t, qp(n), r));
    }
  }
  var Vp = Object.create(null);
  function qp(e) {
    let t = B;
    return (...n) => pr(e, t, 5, n);
  }
  var Jp = (e, t) => {
    let n = B;
    return !gg && e.$root && n.hasFallthrough && n.type.inheritAttrs !== false && t in n.attrs;
  };
  function Xp(e, t, n, r = false) {
    if (!Jp(e, t)) {
      if (t === `true-value` ? e._trueValue = n : t === `false-value` && (e._falseValue = n), U && !$f(e)) {
        e[`$${t}`] = n;
        return;
      }
      n !== e[`$${t}`] && (e[`$${t}`] = n, r && t.startsWith(`xlink:`) ? n == null ? e.removeAttributeNS(Gu, t.slice(6, t.length)) : e.setAttributeNS(Gu, t, n) : n == null ? e.removeAttribute(t) : e.setAttribute(t, y(n) ? String(n) : n));
    }
  }
  function Zp(e, t, n, r = false, i) {
    if (Jp(e, t) || U && !$f(e) && !r && !gm(e, t))
      return;
    let a = e[t];
    if (n === a)
      return;
    let o = false;
    if (n === `` || n == null) {
      let e = typeof a;
      e === `boolean` ? n = Oe(n) : n == null && e === `string` ? (n = ``, o = true) : e === `number` && (n = 0, o = true);
    }
    try {
      e[t] = n;
    } catch (e) {}
    o && e.removeAttribute(i || t);
  }
  function Qp(e, t, n = false, r = false) {
    if (e.$clsFlags !== undefined && (e.$clsFlags = undefined), e.$root)
      em(e, t, r);
    else {
      if (r || (t = Ce(t)), U && !$f(e)) {
        e.$cls = t;
        return;
      }
      t !== e.$cls && (n ? e.setAttribute(`class`, e.$cls = t) : e.className = e.$cls = t);
    }
  }
  function em(e, t, n = false) {
    let r = `$clsi${gg ? `$` : ``}`, i = n ? t : Ce(t);
    if (U && !$f(e)) {
      e[r] = i;
      return;
    }
    let a = e[r];
    if ((t = e[r] = i) !== a) {
      let n = t.split(/\s+/);
      if (t && e.classList.add(...n), a)
        for (let t of a.split(/\s+/))
          n.includes(t) || e.classList.remove(t);
    }
  }
  function tm(e, t) {
    if (e.$root)
      nm(e, t);
    else {
      let n = ve(t);
      if (U && !$f(e)) {
        e.$sty = n;
        return;
      }
      Ru(e, e.$sty, e.$sty = n);
    }
  }
  function nm(e, t) {
    let n = `$styi${gg ? `$` : ``}`, r = v(t) ? Se(t) : ve(t);
    if (U && !$f(e)) {
      e[n] = r;
      return;
    }
    Ru(e, e[n], e[n] = r);
  }
  function rm(e, t, n = false) {
    if (Jp(e, `value`) || (e._value = t, U && !$f(e) && !n && !gm(e, `value`)))
      return;
    let r = e.tagName === `OPTION` ? e.getAttribute(`value`) : e.value, i = t == null ? `` : t;
    r !== i && (e.value = i), t == null && e.removeAttribute(`value`);
  }
  function am(e, t) {
    if (t = Le(t), U && !$f(e)) {
      let n = hm(e, t);
      if (e.textContent === n) {
        e.$txt = n;
        return;
      }
      ba(e, 0) || ra();
    }
    e.$txt !== t && (e.textContent = e.$txt = t);
  }
  function cm(e, t) {
    if (t = t == null ? `` : nu(t), U && !$f(e)) {
      e.$html = t;
      return;
    }
    e.$html !== t && (e.innerHTML = e.$html = t);
  }
  function dm(e, n, r) {
    let i = n.length > 1 ? cl(...n) : n[0] || t, o = `$dprops${gg ? `$` : ``}`, s = e[o], c = Object.create(null);
    if (s)
      for (let t in s)
        t in i || fm(e, t, null, r);
    for (let t of Object.keys(i)) {
      let n = i[t];
      c[t] = n, !(s && (t in s) && !a(t) && (typeof n != `object` || !n) && Object.is(s[t], n)) && fm(e, t, n, r);
    }
    e[o] = c;
  }
  function fm(e, t, n, r = false) {
    let i = false;
    if (t === `class`)
      Qp(e, n, r);
    else if (t === `style`)
      tm(e, n);
    else if (a(t)) {
      if (Jp(e, t))
        return;
      let [r, i] = ed(t);
      zp(e, r, n, i);
    } else
      ((i = t[0] === `.`) ? (t = t.slice(1), true) : t[0] === `^` ? (t = t.slice(1), false) : od(e, t, n, r)) ? t === `innerHTML` ? cm(e, n) : t === `textContent` ? am(e, n) : t === `value` && ge(e.tagName) ? rm(e, n, i) : Zp(e, t, n, i) : e._isVueCE && (sd(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !v(n))) ? Zp(e, D(t), n, i, t) : Xp(e, t, n, r);
    return n;
  }
  var pm = false;
  function mm() {
    if (pm)
      return;
    pm = true;
    let e = Element.prototype;
    e.$transition = undefined, e.$key = undefined, e.$fc = e.$evtclick = undefined, e.$root = false, e.$clsFlags = undefined, e.$html = e.$cls = e.$sty = ``, Text.prototype.$txt = undefined;
  }
  function hm(e, t) {
    return t[0] === `
` && (e.tagName === `PRE` || e.tagName === `TEXTAREA`) && (t = t.slice(1)), t;
  }
  function gm(e, t) {
    let { tagName: n } = e;
    return (n === `INPUT` || n === `OPTION`) && (t.endsWith(`value`) || t === `indeterminate`) || n.includes(`-`);
  }
  function _m(e, t) {
    if (e instanceof Element)
      for (let n of t)
        e.setAttribute(n, ``);
    else if ($(e))
      _m(e.block, t);
    else if (f(e))
      for (let n of e)
        _m(n, t);
    else
      X(e) && (ym(e, t, false), _m(e.nodes, t));
  }
  var vm = new WeakMap;
  function ym(e, t, n = true) {
    J && Wh(e) ? xm(e, t) : bm(e, t) && (e.onBeforeInsert || (e.onBeforeInsert = [])).push((e) => _m(e, t)), n && Sm(e.nodes, t);
  }
  function bm(e, t) {
    let n = t.join(` `), r = vm.get(e);
    if (!r)
      r = new Set, vm.set(e, r);
    else if (r.has(n))
      return false;
    return r.add(n), true;
  }
  function xm(e, t) {
    let n = e.vnode;
    if (!n)
      return;
    let r = n.slotScopeIds;
    if (!r) {
      n.slotScopeIds = t;
      return;
    }
    for (let e = 0;e < t.length; e++)
      r.includes(t[e]) || r.push(t[e]);
  }
  function Sm(e, t) {
    if ($(e))
      Sm(e.block, t);
    else if (f(e))
      for (let n of e)
        Sm(n, t);
    else
      X(e) && ym(e, t);
  }
  var Cm = new WeakMap;
  function wm(e, t) {
    let n = Cm.get(t);
    if (!n)
      n = new WeakSet, Cm.set(t, n);
    else if (n.has(e))
      return;
    n.add(e), (t.onUpdated || (t.onUpdated = [])).push(() => Tm(e));
  }
  function Tm(e) {
    let { scopeId: t } = e;
    if (!t)
      return;
    let n = Og(e, (t) => wm(e, t));
    return n && n.setAttribute(t, ``), n;
  }
  function Em(e) {
    let { parent: t, scopeId: n } = e;
    !t || !n || Og(e, (t) => wm(e, t));
  }
  function Dm(e) {
    let { parent: t, scopeId: n } = e;
    if (!t || !n)
      return;
    let r = Tm(e);
    if (J && r && t.subTree && t.subTree.component === e && t.vnode.scopeId) {
      r.setAttribute(t.vnode.scopeId, ``);
      let e = bc(t.vnode, t.parent);
      for (let t = 0;t < e.length; t++)
        r.setAttribute(e[t], ``);
    }
  }
  function Om() {
    let e = ih();
    return e ? e.type.__scopeId : undefined;
  }
  var km = null;
  function jm() {
    return km ? km.endAnchor : null;
  }
  function Nm(e, t, n = 0) {
    let r = e.pendingAnchors;
    if (!r)
      return;
    let i = n ? r.splice(n) : r;
    n || (e.pendingAnchors = null);
    for (let e = 0;e < i.length; e++) {
      let n = i[e];
      t ? n.onContent() : n.onFallback();
    }
  }
  function Pm(e) {
    let t = km;
    t && t.pending && (t.pendingAnchors || (t.pendingAnchors = [])).push(e);
  }
  function Im() {
    let e = km;
    e && e.pending && (Nm(e, true), e.pending = false);
  }
  function Lm() {
    let e = km;
    return !!(e && e.pending);
  }
  function Rm(e, t, n, r) {
    M(() => {
      let i = t && q(t) === e ? t : null;
      !i && r && q(r) === e && (i = r), e.insertBefore(n(), i);
    });
  }
  function zm(e, t) {
    return !!e && (W(e, ``) || W(e, `]`) || t !== undefined && W(e, t));
  }
  function Bm(e, t) {
    let n = q(e);
    return Zf(e) && n ? { kind: `create`, parent: n, next: e.nextSibling, resetNodes: t } : { kind: `reuse`, node: e, resetNodes: t };
  }
  function Vm(e, t) {
    let n = wf() && t && !e.isSlot && !$h(e.nodes), r = n && !!e.anchor && !!e.anchor.parentNode;
    if (n) {
      let t = null, n = e.anchor || (H === (t = jm()) ? t : null);
      n && G(Xf(n));
    }
    return r;
  }
  function Hm(e, t) {
    let n = e.anchorLabel, r = !!e.nativeChildren, i = n !== undefined || r;
    if (r && Zf(H) && q(H))
      return { kind: `reuse`, node: H };
    if (t) {
      if (Lm()) {
        let e = jm();
        return { kind: `pending`, parent: q(H || e), slotEnd: e };
      }
      if (zm(H))
        return Bm(H);
      if (n && H && W(H, `teleport anchor`)) {
        let e = q(H);
        if (e)
          return { kind: `create`, parent: e, next: H, mark: H };
      }
      if (!e.isSlot && i && H && !W(H, `]`)) {
        let e = q(H);
        if (r && e)
          return { kind: `create-cleanup`, parent: e, next: null, cleanupStart: H, cleanupUntil: null, cleanupContainer: e };
        if (e) {
          let t = zf(H);
          return zm(t, n) && q(t) ? Bm(t, true) : { kind: `create-cleanup`, parent: e, next: t, cleanupStart: H, cleanupUntil: t };
        }
      }
    }
    if (i && !$h(e.nodes) && e.nodes instanceof Comment && zm(e.nodes, n) && q(e.nodes))
      return Bm(e.nodes, true);
    if (i && !$h(e.nodes) && e.nodes instanceof Comment && !q(e.nodes) && H) {
      let e = q(H), t = zf(H);
      if (e)
        return { kind: `create-cleanup`, parent: e, next: t, cleanupStart: H, cleanupUntil: t };
    }
    let a = jm(), o = e.isSlot ? a : null;
    if (e.isSlot || n === `if` && f(e.nodes) && e.nodes.length > 1) {
      let e = Hf(o || H, o || null);
      if (W(e, `]`))
        return Bm(e);
    }
    let s = sg(e.nodes), { parentNode: c, nextNode: l } = s, u = null;
    return a && l === H && c && q(a) === c && (u = a), { kind: `create`, parent: c, next: l, fallbackNext: u };
  }
  function Um(e, t) {
    let n = null, r, i = () => e.anchor = Xf(K());
    try {
      switch (t.kind) {
        case `reuse`:
          t.resetNodes && (e.nodes = Zh), e.anchor = Xf(t.node), H === e.anchor ? Pf(e.anchor) : (r = np(e.anchor), n = e.anchor);
          break;
        case `pending`: {
          let n = t.slotEnd;
          Pm({ onContent: () => {
            let r = H, a = r && q(r);
            if (r && a === t.parent && zm(r, e.anchorLabel)) {
              if (Zf(r)) {
                let e = r.nextSibling;
                Pf(r), a.insertBefore(i(), e);
              } else
                e.anchor = Xf(r), Pf(r);
              return;
            }
            let o = r && a === t.parent ? r : n, s = q(o);
            s && s.insertBefore(i(), o);
          }, onFallback: () => {
            i();
          } });
          break;
        }
        case `create`:
          t.resetNodes && (e.nodes = Zh), t.mark && Xf(t.mark), Rm(t.parent, t.next, i, t.fallbackNext);
          break;
        case `create-cleanup`:
          e.nodes = Zh, t.cleanupUntil ? r = np(t.cleanupUntil) : (Yf(t.cleanupStart, t.cleanupContainer), G(null)), Rm(t.parent, t.next, i);
          break;
      }
    } finally {
      r && r(), n && H === n && Pf(n);
    }
  }
  function Wm(e, t = false) {
    Um(e, Hm(e, t));
  }
  var Gm = false;
  function Km(e, t = true) {
    let n = Gm;
    try {
      return Gm = t, e();
    } finally {
      Gm = n;
    }
  }
  var Ym = new WeakMap;
  var Xm = new WeakMap;
  function Zm(e) {
    if (!e)
      return e;
    let t = _(e) ? { default: e } : e;
    return Ym.has(t) || Ym.set(t, ih()), t;
  }
  function Qm(e, t) {
    if (!Ym.has(e))
      return t();
    let n = rh(Ym.get(e) || null);
    try {
      return t();
    } finally {
      rh(n);
    }
  }
  function $m(e, t, n) {
    if (!Ym.has(e))
      return n;
    let r = Xm.get(e);
    r || Xm.set(e, r = new Map);
    let i = r.get(t);
    if (i && i.slot === n)
      return i.wrapped;
    let a = (...t) => Qm(e, () => n(...t));
    return a._ = n._, r.set(t, { slot: n, wrapped: a }), a;
  }
  var eh = { get: th, has: (e, t) => !!th(e, t), getOwnPropertyDescriptor(e, t) {
    let n = th(e, t);
    if (n)
      return { configurable: true, enumerable: true, value: n };
  }, ownKeys(e) {
    let t = new Set(Object.keys(e).filter((e) => e !== `$`)), n = e.$;
    if (n)
      for (let r of n)
        if (_(r)) {
          let n = Qm(e, () => yp(r));
          if (n)
            if (f(n))
              for (let e of n)
                t.add(String(e.name));
            else
              t.add(String(n.name));
        } else
          for (let e of Object.keys(r))
            t.add(e);
    return [...t];
  }, set: i, deleteProperty: i };
  function th(e, t) {
    if (t === `$`)
      return;
    let n = e.$;
    if (n) {
      let r = n.length, i;
      for (;r--; )
        if (i = n[r], _(i)) {
          let n = Qm(e, () => yp(i));
          if (n) {
            if (f(n)) {
              for (let r = n.length - 1;r >= 0; r--)
                if (String(n[r].name) === t)
                  return $m(e, t, n[r].fn);
            } else if (String(n.name) === t)
              return $m(e, t, n.fn);
          }
        } else if (d(i, t))
          return $m(e, t, i[t]);
    }
    if (d(e, t))
      return $m(e, t, e[t]);
  }
  var nh = null;
  function rh(e) {
    try {
      return nh;
    } finally {
      nh = e;
    }
  }
  function ih() {
    return nh || B;
  }
  var sh;
  var ch;
  var lh;
  var uh = false;
  function dh(e, t, n) {
    uh = true, sh = e, ch = t, lh = n;
  }
  var fh = `VaporTransition`;
  function ph(e) {
    return Ll(e) === fh;
  }
  var mh = false;
  var hh;
  function gh() {
    mh = true;
  }
  function _h(e) {
    return gh(), e;
  }
  function vh(e) {
    let t = e;
    for (;t && t.vapor && P(t); )
      t = t.parent;
    return t && t.vapor && za(t) ? t.ctx : null;
  }
  function yh(e, t) {
    let n = hh;
    hh = e;
    try {
      return t();
    } finally {
      hh = n;
    }
  }
  function bh(e, t) {
    e && (e instanceof Node ? e.$key = t : $(e) ? (e.$key = t, (!mh || !za(e)) && e.block && bh(e.block, t)) : f(e) ? e.length === 1 && bh(e[0], t) : (e.$key = t, J && e.vnode && (e.vnode.key = t), bh(e.nodes, t)));
  }
  var Ih = class {
    constructor(e) {
      this.__vf = true, this.nodes = e;
    }
  };
  var Lh = class extends Ih {
    constructor(e) {
      super(e), this.renderInstance = B, this.slotOwner = nh, this.slotBoundary = jp, mh && (this.keepAliveCtx = vh(B));
    }
    runWithRenderCtx(e, t) {
      return Rh(this, e, t);
    }
  };
  function Rh(e, t, n) {
    let r = V(e.renderInstance, n);
    try {
      return zh(e, t);
    } finally {
      V(...r);
    }
  }
  function zh(e, t) {
    if (nh === e.slotOwner && jp === e.slotBoundary)
      return t();
    let n = rh(e.slotOwner), r = Mp(e.slotBoundary);
    try {
      return t();
    } finally {
      Mp(r), rh(n);
    }
  }
  var Bh = class extends Ih {
    constructor(e, t, n) {
      super(e), t && Pp(this, n);
    }
    onReset(e) {
      (this.resetListeners || (this.resetListeners = [])).push(e);
    }
  };
  var Vh = class extends Ih {
    constructor(e, t, n, r, i, a) {
      super(e), this.scope = t, this.itemRef = n, this.keyRef = r, this.indexRef = i, this.key = a;
    }
  };
  var Hh = class extends Lh {
    constructor(e, t = false, n = true, r = false, i) {
      super(Zh), this.__df = true, t && (this.keyed = true), uh && B && ph(B.type) && (this.inTransition = true), U ? (this.anchorLabel = e, n && Nf()) : this.anchor = K(), r && Pp(this, i);
    }
    get autoHydrate() {
      return true;
    }
    update(e, t = e, n = false) {
      if (t === this.current) {
        U && this.autoHydrate && Wm(this, true);
        return;
      }
      let r = uh ? this.$transition : undefined, i = this.current !== undefined;
      if (i) {
        let e = this.onBeforeUpdate;
        if (e)
          for (let t = 0;t < e.length; t++)
            e[t]();
      }
      if (r && ch(this, e, t, n))
        return;
      let a = k(), o = U ? null : this.getBranchParent();
      if (i) {
        let i = this.scope;
        if (i) {
          let e = false, t = this.onBeforeRemove;
          if (t)
            for (let n = 0;n < t.length; n++)
              e = t[n](i) || e;
          e || i.stop();
        }
        if (r && lh(this, r, o, e, t, n)) {
          k(a);
          return;
        }
        Q(this.nodes, o || undefined);
      }
      let s = U ? Vm(this, !!e) : false;
      this.renderBranch(e, r, o, t, n, i || !!o), k(a), U && this.autoHydrate && !s && Wm(this, e == null);
    }
    getBranchParent() {
      return this.anchor.parentNode;
    }
    renderBranch(e, t, n, r, i = false, a = !!n) {
      if (this.current = r, e) {
        let r = mh ? this.keepAliveCtx : null, a = !i || !!this.hasFallthroughAttrs;
        if (a) {
          let e = r && r.acquireBranchScope(this.current);
          e ? this.scope = e : this.scope = new Ln;
        } else
          this.scope = undefined;
        let o = () => {
          try {
            this.nodes = this.runWithRenderCtx(() => (a ? this.scope.run(e) : e()) || Zh, this.scope);
          } finally {
            let e = this.keyed ? this.current : this.$key;
            e !== undefined && (t || this.inTransition || r) && bh(this.nodes, e), uh && t && (this.$transition = sh(this.nodes, t));
          }
        };
        if (r ? r.runBranchRender(this, o) : o(), n) {
          let e = this.onBeforeInsert;
          e && e.forEach((e) => e(this.nodes)), Z(this.nodes, n, this.anchor);
        }
      } else
        this.scope = undefined, this.nodes = Zh;
      let o = this.onUpdated;
      a && o && o.forEach((e) => e(this.nodes));
    }
  };
  function X(e) {
    return !!(e && e.__vf);
  }
  function Wh(e) {
    return X(e) && e.vnode !== undefined;
  }
  function Gh(e) {
    return !!(e && e.__df);
  }
  function Kh(e) {
    return Gh(e) && !!e.isSlot;
  }
  var qh = false;
  function Jh(e) {
    return qh = true, e;
  }
  function Yh(e) {
    return !!(e && e.__isTeleport && e.__vapor);
  }
  function Xh(e) {
    return !!(e && e.__tf);
  }
  var Zh = n;
  function $h(e, t = false) {
    return e ? e instanceof Node ? !(e instanceof Comment) : $(e) ? t || $h(e.block, t) : f(e) ? e.length > 0 && e.some((e) => $h(e, t)) : J && e.isBlockValid ? e.isBlockValid(t) : $h(e.nodes, t) : false;
  }
  function eg(e) {
    return $h(e, true);
  }
  function Z(e, t, n = null, r) {
    if (e instanceof Node) {
      tg(e, t, n, r);
      return;
    }
    if ($(e))
      n = n === 0 ? t.$fc || lp(t) : n, e.isMounted && !e.isDeactivated ? Z(e.block, t, n) : Tg(e, t, n);
    else if (f(e)) {
      n = n === 0 ? t.$fc || lp(t) : n;
      for (let r of e)
        Z(r, t, n);
    } else
      ng(e, t, n, r);
  }
  function tg(e, t, n = null, r) {
    n = n === 0 ? t.$fc || lp(t) : n, U || (uh && e instanceof Element && e.$transition && !e.$transition.disabled ? gc(e, e.$transition, () => t.insertBefore(e, n), r) : t.insertBefore(e, n));
  }
  function ng(e, t, n = null, r) {
    n = n === 0 ? t.$fc || lp(t) : n, e.anchor && (tg(e.anchor, t, n, r), n = e.anchor), e.insert ? e.insert(t, n, e.$transition) : Z(e.nodes, t, n, r);
  }
  function rg(e, t, n = null, r = 1, i, a) {
    if (n = n === 0 ? t.$fc || lp(t) : n, e instanceof Node)
      uh && e instanceof Element && e.$transition && !e.$transition.disabled && r !== 2 ? r === 0 ? gc(e, e.$transition, () => t.insertBefore(e, n), a, true) : _c(e, e.$transition, () => {
        r === 1 && i && i.isUnmounted ? e.remove() : t.insertBefore(e, n);
      }, a, true) : t.insertBefore(e, n);
    else if ($(e))
      e.isMounted ? rg(e.block, t, n, r, i, a) : Tg(e, t, n);
    else if (f(e))
      for (let o of e)
        rg(o, t, n, r, i, a);
    else
      e.anchor && (rg(e.anchor, t, n, r, i, a), n = e.anchor), e.insert ? e.insert(t, n, e.$transition) : rg(e.nodes, t, n, r, i, a);
  }
  function Q(e, t) {
    if (e instanceof Node)
      ag(e, t);
    else if ($(e))
      Eg(e, t);
    else if (f(e))
      for (let n = 0;n < e.length; n++)
        Q(e[n], t);
    else
      og(e, t);
  }
  function ag(e, t) {
    uh && e.$transition && e instanceof Element ? _c(e, e.$transition, () => t && t.removeChild(e)) : t && t.removeChild(e);
  }
  function og(e, t) {
    let n = e.onRemove;
    if (n)
      for (let e = 0;e < n.length; e++)
        n[e]();
    e.remove ? e.remove(t, e.$transition) : Q(e.nodes, t), e.anchor && ag(e.anchor, t), e.scope && e.scope.stop();
  }
  function sg(e) {
    let t = cg(e), { parentNode: n, nextSibling: r } = t;
    return r && W(r, `]`) && lg(e) && !W(t, `]`) && !(t.nodeType === 3 && !t.data) && (r = r.nextSibling), { parentNode: n, nextNode: r };
  }
  function cg(e) {
    return e && e instanceof Node ? e : f(e) ? cg(e[e.length - 1]) : $(e) ? cg(e.block) : e.anchor ? e.anchor : cg(e.nodes);
  }
  function lg(e) {
    return f(e) ? true : $(e) ? lg(e.block) : X(e) ? lg(e.nodes) : false;
  }
  var ug = false;
  var dg = null;
  function pg(e) {
    try {
      return dg;
    } finally {
      dg = e;
    }
  }
  function mg(e, n, r, i, a, o = B && B.appContext || yg, s = false, c) {
    let l = Gm;
    l && (a = true);
    let u = mf, d = hf, f = null, p = null, m, h = false, g = () => {
      m && m(), f && H === f && Pf(f);
    };
    U ? (Im(), p = Ff(), e.__multiRoot && W(H, `[`) && (f = Vf(H), m = np(f && Xf(f)), G(H.nextSibling))) : vf();
    let _ = null, v = false;
    try {
      if (ug && B && B.suspense && (_ = pg(B.suspense), v = true), (i || uh && B && ph(B.type)) && e.inheritAttrs !== false && $(B) && B.hasFallthrough) {
        let e = B.attrs;
        n && n !== t ? (n.$ || (n.$ = [])).push(() => e) : n = { $: [() => e] };
      }
      if (mh && B && B.vapor && za(B)) {
        let t = B.ctx.getCachedComponent(e);
        if (t)
          return t;
      }
      if (J && o.vapor && !e.__vapor) {
        let t = o.vapor.vdomMount(e, B, n, Zm(r), a);
        return U ? t.hydrate() : u && Z(t, u, d), t;
      }
      if (qh && Yh(e)) {
        let t = e.process(n, Zm(r));
        return u && Vn(() => t.dispose(), true), U ? t.hydrate() : u && Z(t, u, d), t;
      }
      let m = new bg(e, n, r, o, a, c);
      if (mh && !P(m)) {
        let e = vh(B);
        e && e.processShapeFlag(m);
      }
      let y = rh(null);
      try {
        if (U && P(m) && e.__asyncHydrate && !e.__asyncResolved) {
          let t = () => hg(m, e);
          e.__asyncHydrate(H, m, l ? () => Km(t, false) : t);
        } else
          l ? Km(() => hg(m, e), false) : hg(m, e);
      } finally {
        rh(y), ug && v && (pg(_), v = false);
      }
      return Vn(() => Eg(m), true), !s && (u || U) && Tg(m, u, d), ug && U && f && m.suspense && m.asyncDep && !m.asyncResolved && m.restoreAsyncContext && (h = true, m.deferredHydrationBoundary = () => {
        m.block && f && sg(m.block).nextNode === f.nextSibling && G(f), g();
      }, Lf(p)), m;
    } finally {
      v && pg(_), U && !h && (g(), Lf(p));
    }
  }
  function hg(e, n) {
    let r = V(e), i = k(), a = _(n) ? n : n.setup, o = a && fr(a, e, 0, [e.props, e]) || t, s = x(o);
    (s || e.sp) && !P(e) && Gi(e), s ? e.asyncDep = o : kg(o, n, e), k(i), V(...r);
  }
  var gg = false;
  function _g(e, t) {
    gg = true;
    try {
      dm(e, [t]);
    } finally {
      gg = false;
    }
  }
  function vg(e, t, n) {
    return fr(e, t, 1, [n, t.props, t.emit, t.attrs, t.slots]);
  }
  var yg = { app: null, config: {}, provides: Object.create(null) };
  var bg = class {
    constructor(e, n, r, i, a, o) {
      if (this.effectCount = 0, this.accessedAttrs = false, this.vapor = true, this.uid = yl(), this.type = e, this.parent = B, B ? (this.root = B.root, this.appContext = B.appContext, this.provides = B.provides, this.ids = B.ids) : (this.root = this, this.appContext = i || yg, this.provides = Object.create(this.appContext.provides), this.ids = [``, 0, 0]), this.block = null, this.scope = new Ln(true), this.isOnce = !!a, this.emit = hp.bind(null, this), this.expose = Nl.bind(null, this), this.refs = t, this.emitted = this.exposed = this.exposeProxy = this.propsDefaults = null, this.suspense = null, this.suspenseId = 0, ug && (this.suspense = dg, this.suspenseId = dg ? dg.pendingId : 0), this.asyncDep = null, this.asyncResolved = false, this.isMounted = this.isUnmounted = this.isUpdating = this.isDeactivated = false, this.rawProps = this.isOnce && n ? bp(n) : n || t, this.hasFallthrough = Op(e, this.rawProps), n || e.props) {
        let [n, r] = Sp(e);
        this.attrs = new Proxy(this, r), this.props = e.props ? new Proxy(this, n) : _(e) ? this.attrs : t;
      } else
        this.props = this.attrs = t;
      let s = Zm(r);
      this.rawSlots = s || t, this.slots = s ? new Proxy(s, eh) : t, this.scopeId = Om(), o && o(this);
    }
    rawKeys() {
      return Tp(this.rawProps);
    }
  };
  function $(e) {
    return e instanceof bg;
  }
  function Sg(e, t, n, r, i, a) {
    if (e === lo) {
      if (U && H) {
        if (Cg(H)) {
          let e = H;
          return W(e, ``) && Pf(e), e;
        }
        let e = zf(H);
        if (e && Cg(e))
          return e;
      }
      return K(``);
    }
    return v(e) ? wg(e, t, n, r, i) : mg(e, t, n, r, i, a);
  }
  function Cg(e) {
    return W(e, ``) || W(e, `dynamic-component`) || W(e, `async component`) || W(e, `keyed`);
  }
  function wg(e, t, n, r, i) {
    n = Zm(n);
    let a = mf, o = hf, s = null;
    U ? (Im(), s = Ff()) : vf();
    let c = n && th(n, `default`), l = !!n && !!n.$, u = !!c, d = l && !c ? `<${e}><!></${e}>` : `<${e}/>`, f = U ? Mf(H, d, u) : rp(e);
    if (f.$root = r, !U) {
      let e = Om();
      e && _m(f, [e]);
    }
    if (t) {
      let e = () => dm(f, [kp(t)]);
      i ? e() : Y(e);
    }
    if (n) {
      let e = null;
      if (U) {
        e = zf(f);
        let t = f.firstChild;
        n.$ && !t && (t = f.appendChild(Xf(K()))), G(t);
      }
      if (n.$) {
        let e = new Hh(U ? `` : undefined);
        e.nativeChildren = true, Y(() => e.update(th(n, `default`))), U || Z(e, f);
      } else {
        let e = th(n, `default`);
        if (e) {
          let t = e();
          U || Z(t, f);
        }
      }
      U && G(e);
    }
    return U ? Lf(s) : a && Z(f, a, o), f;
  }
  function Tg(e, t, n) {
    if (ug && e.suspense && e.asyncDep && !e.asyncResolved) {
      let r = e.type;
      e.suspense.registerDep(e, (i) => {
        let a = e.restoreAsyncContext && e.restoreAsyncContext();
        try {
          U ? Tf(() => {
            kg(i, r, e), Tg(e, t, n), e.deferredHydrationBoundary && e.deferredHydrationBoundary();
          }) : (kg(i, r, e), Tg(e, t, n));
        } finally {
          U && (e.deferredHydrationBoundary = undefined), e.restoreAsyncContext = undefined, a && a();
        }
      });
      return;
    }
    if (mh && e.shapeFlag & 512) {
      e.parent.ctx.activate(e, t, n);
      return;
    }
    let { root: r, type: i } = e;
    r && r.ce && r.ce._hasShadowRoot() && r.ce._injectChildStyle(i, e.parent ? e.parent.type : undefined), e.bm && ue(e.bm), U ? Em(e) : (Z(e.block, t, n), Dm(e)), e.m && M(e.m), mh && e.shapeFlag & 256 && e.a && M(e.a), e.isMounted = true;
  }
  function Eg(e, t) {
    if (mh && e.shapeFlag & 256 && e.parent && e.parent.vapor && e.parent.ctx) {
      t && e.parent.ctx.deactivate(e);
      return;
    }
    !e.isUnmounted && (e.isMounted || e.asyncDep && !e.asyncResolved) && (hc(e.m), hc(e.a), e.bum && ue(e.bum), e.scope.stop(), e.um && M(e.um), e.isUnmounted = true), t && e.block && Q(e.block, t);
  }
  function Dg(e) {
    if (e.exposed)
      return e.exposeProxy || (e.exposeProxy = new Proxy(sn(e.exposed), { get: (e, t) => gn(e[t]) }));
  }
  function Og(e, t, n = true) {
    if (e instanceof Element)
      return e;
    if (n && $(e))
      return Og(e.block, t, n);
    if (X(e) && !(qh && Xh(e))) {
      Gh(e) && t && t(e);
      let { nodes: r } = e;
      return r instanceof Element && r.$root ? r : Og(r, t, n);
    }
    if (f(e)) {
      let r, i = false;
      for (let a of e) {
        if (a instanceof Comment) {
          i = true;
          continue;
        }
        let e = Og(a, t, n);
        if (!e || r)
          return;
        r = e;
      }
      return i ? r : undefined;
    }
  }
  function kg(e, n, r) {
    if (e === t && n.render ? r.block = vg(n.render, r, e) : r.block = e, r.hasFallthrough && n.inheritAttrs !== false && Object.keys(r.attrs).length) {
      let e = _(n) && !(uh && ph(n)) ? () => vs(r.attrs) : () => r.attrs;
      Ag(r.block, r, e);
    }
  }
  function Ag(e, t, n, r) {
    let i = false, a, o = Og(e, (e) => {
      e.isSlot ? i = true : (a || (a = [])).push(e);
    }, false), s = o ? undefined : jg(e), c = o ? a : s && s.fragments;
    if (c)
      for (let e of c)
        e.isSlot || Mg(e, t, n);
    if (o && !i) {
      let e = () => Y(() => {
        let e = n();
        e && _g(o, e);
      });
      r ? r.run(e) : e();
    }
  }
  function jg(e) {
    if (Gh(e)) {
      let { nodes: t } = e, n = jg(t);
      return { fragments: n ? [e, ...n.fragments] : [e], hasNonSingleRoot: n ? n.hasNonSingleRoot : f(t) && t.some((e) => !(e instanceof Comment)) };
    }
    if (X(e) && !(qh && Xh(e)))
      return jg(e.nodes);
    if (f(e)) {
      let t, n = false;
      for (let r of e) {
        if (r instanceof Comment) {
          n = true;
          continue;
        }
        let e = jg(r);
        if (!e || t)
          return;
        t = e;
      }
      return n ? t : undefined;
    }
  }
  function Mg(e, t, n) {
    e.hasFallthroughAttrs || (e.hasFallthroughAttrs = true, (e.onBeforeInsert || (e.onBeforeInsert = [])).push((r) => Ag(r, t, n, e.scope)));
  }
  var Ng;
  var Pg = new WeakMap;
  var Fg = (e, t) => {
    mm(), t.nodeType === 1 && (t.textContent = ``);
    let n = e._ceComponent || mg(e._component, e._props, null, false, false, e._context);
    return Tg(n, t), Pr(), Pg.set(e, n), n;
  };
  var Rg = (e) => {
    Eg(Pg.get(e), e._container), Pg.delete(e);
  };
  function zg() {
    let e = he();
    e.__VUE__ = true;
  }
  function Bg(e) {
    e.vapor = true;
    let t = e.mount;
    e.mount = (e, ...n) => {
      if (e = df(e), !e)
        return;
      let r = t(e, ...n);
      return e instanceof Element && (e.removeAttribute(`v-cloak`), e.setAttribute(`data-v-app`, ``)), r;
    };
  }
  var Vg = (e, t) => {
    zg(), Ng || (Ng = as(Fg, Rg, Dg));
    let n = Ng(e, t);
    return Bg(n), n;
  };
  function Ug(e, t) {
    return _(e) ? c({ name: e.name }, t, { setup: e, __vapor: true }) : (e.__vapor = true, e);
  }
  var qg = null;
  function Jg(e) {
    try {
      return qg;
    } finally {
      qg = e;
    }
  }
  var Zg = false;
  var Qg = () => {
    Zg || (Zg = true, dh(u_, m_, h_));
  };
  var $g = () => {
    if (!H || !la(H))
      return;
    let { content: e, parentNode: t } = H, { firstChild: n } = e;
    if (n) {
      let r;
      for (let e = n;e; e = e.nextSibling)
        if (e instanceof Element) {
          r = e;
          break;
        }
      if (t.insertBefore(e, H), t.removeChild(H), G(n), r instanceof HTMLElement || r instanceof SVGElement) {
        let e = r.style.display;
        return r.style.display = `none`, (t) => {
          t.beforeEnter(r), r.style.display = e, M(() => t.enter(r));
        };
      }
    }
  };
  var e_ = ((e) => (e.displayName = fh, e.props = du, e.__vapor = true, e))((e, { slots: t, expose: n }) => {
    n(), Qg();
    let r = U ? $g() : undefined, i = Oi(), a = B, { mode: o } = e, s = Un(() => hu(e)), c = new Proxy({}, { get(e, t) {
      return s.value[t];
    } }), l = !U && !!e.appear, u = !!e.appear && !!r;
    if (a.rawSlots.$) {
      let e = new Hh(`transition`), n = false;
      return Y(() => {
        e.$transition ? e.$transition.mode = s.value.mode : e.$transition = l_(e, c, i, a);
        let [, o] = A_(l && !n, () => e.update(t.default)), d = false, f = g_(e.nodes, (e) => {
          d || (d = f_(e));
        });
        j_(e.$transition, f, o, d), !n && u && r(e.$transition), n = true;
      }), e;
    }
    let [d, f] = A_(l, () => t.default && t.default() || []), p = { state: i, props: c, instance: a }, m = false;
    return Y(() => {
      let { hooks: e, root: t, hasStructuralRoot: n } = d_(d, p);
      p = e, m || (m = true, j_(e, t, f, n), u && r(e));
    }), d;
  });
  var t_ = new WeakMap;
  var n_ = new WeakMap;
  var r_ = 0;
  var i_ = 0;
  function a_(e) {
    let t = t_.get(e);
    if (t !== undefined)
      return t;
    if (e instanceof Element)
      return e.localName;
    if (J && X(e) && e.vnode) {
      let t = Vi([e.vnode]);
      if (t.length === 1)
        return t[0].type;
    }
    return e;
  }
  function o_(e, t) {
    let { leavingNodes: n } = e, r = a_(t), i = n.get(r);
    return i || (i = Object.create(null), n.set(r, i)), i;
  }
  function s_(e) {
    let t = k_(e);
    if (t)
      return t;
    if (X(e) && !f(e.nodes) && (e.nodes instanceof Element || X(e.nodes)))
      return s_(e.nodes);
  }
  var c_ = (e, t, n, r, i) => {
    let a = String(e.$key), o = o_(n, e);
    return { isLeaving: () => o[a] === e, setLeavingNodeCache: () => {
      o[a] = e;
    }, unsetLeavingNodeCache: () => {
      o[a] === e && delete o[a];
    }, earlyRemove: () => {
      let t = o[a];
      if (t && t.$key === e.$key) {
        let e = s_(t);
        e && e[Ei] && e[Ei]();
      }
    }, cloneHooks: (e) => {
      let a = l_(e, t, n, r, i);
      return i && i(a), a;
    } };
  };
  function l_(e, t, n, r, i) {
    let a = Li(c_(e, t, n, r, i), t, n, r);
    return a.state = n, a.props = t, a.instance = r, a;
  }
  function u_(e, t) {
    return d_(e, t).hooks;
  }
  function d_(e, t) {
    if (f(e)) {
      if (e = e.filter((e) => !(e instanceof Comment)), e.length === 1)
        e = e[0];
      else if (e.length === 0)
        return { hooks: t, hasStructuralRoot: false };
    }
    if (t.applyGroup && (e instanceof Bh || Kh(e) || $(e) && Kh(e.block)))
      return t.applyGroup(e, t.props, t.state, t.instance), { hooks: t, hasStructuralRoot: false };
    let n = [], r = false, i = g_(e, (e) => {
      n.push(e), r || (r = f_(e));
    });
    if (!i)
      return n.forEach((e) => e.$transition = t), { hooks: t, hasStructuralRoot: r };
    let { props: a, instance: o, state: s, delayedLeave: c } = t, l = l_(i, a, s, o, (e) => l = e);
    return l.persisted = l.persisted || !r && t.persisted && M_(i), l.delayedLeave = c, i.$transition = l, n.forEach((e) => e.$transition = l), { hooks: l, root: i, hasStructuralRoot: r };
  }
  function f_(e) {
    return !!(e instanceof Hh && !Kh(e) && e.inTransition);
  }
  function p_(e, t, n) {
    let r = g_(e);
    if (!r)
      return;
    let { props: i, state: a, instance: o } = t, s = l_(r, i, a, o);
    r.$transition = s;
    let { mode: c } = i;
    c === `out-in` ? (a.isLeaving = true, s.afterLeave = () => {
      a.isLeaving = false, n(), r.$transition = undefined, delete s.afterLeave;
    }) : c === `in-out` && (s.delayLeave = (e, n, i) => {
      let o = o_(a, r), s = String(r.$key);
      o[s] = r;
      let c = () => {
        i(), r.$transition = undefined, t.delayedLeave === c && delete t.delayedLeave;
      };
      e[Ei] = () => {
        n(), e[Ei] = undefined, r.$transition = undefined, o[s] === r && delete o[s], t.delayedLeave === c && delete t.delayedLeave;
      }, t.delayedLeave = c;
    });
  }
  function m_(e, t, n, r) {
    if (!e.$transition.state.isLeaving)
      return false;
    e.current = n;
    let i = e.pending;
    return i ? (i.render = t, i.key = n, i.noScope = r) : e.pending = { render: t, key: n, noScope: r }, true;
  }
  function h_(e, t, n, r, i, a) {
    let o = t.mode;
    if (o && (o !== `in-out` || r) && (o !== `out-in` || $h(e.nodes))) {
      let s = B;
      if (p_(e.nodes, t, () => {
        let o = V(s);
        try {
          let o = e.pending;
          o ? (e.pending = undefined, e.renderBranch(o.render, t, n, o.key, o.noScope, true)) : e.renderBranch(r, t, n, i, a, true);
        } finally {
          V(...o);
        }
      }), o === `out-in`)
        return e.current = i, n && Q(e.nodes, n), true;
    }
    return false;
  }
  function g_(e, t) {
    return v_(e, { mode: `single`, onFragment: t })[0];
  }
  function __(e, t, n) {
    return v_(e, { mode: `group`, onFragment: t, onUpdateOwner: n });
  }
  function v_(e, t) {
    let n = [], r = i_;
    i_ = ++r_;
    try {
      return y_(e, t, n), n;
    } finally {
      i_ = r;
    }
  }
  function y_(e, t, n) {
    e instanceof Node ? e instanceof Element && n.push(e) : $(e) ? b_(e, t, n) : f(e) ? x_(e, t, n) : X(e) && S_(e, t, n);
  }
  function b_(e, t, n) {
    if (t.mode === `group`) {
      let r = e.block && Kh(e.block);
      t.onUpdateOwner && !r && t.onUpdateOwner(e);
      let i = n.length;
      if (y_(e.block, r ? t : { mode: t.mode, onFragment: t.onFragment }, n), !r)
        for (let t = i;t < n.length; t++)
          t_.set(n[t], e.type);
      w_(n, i, e.$key);
      return;
    }
    if (P(e)) {
      if (!e.type.__asyncResolved) {
        t.onFragment && t.onFragment(e.block);
        return;
      }
      let r = n.length;
      y_(e.block.nodes, t, n), C_(n[r], e);
      return;
    }
    if (e.type === e_)
      return;
    let r = n.length;
    y_(e.block, t, n), C_(n[r], e);
  }
  function x_(e, t, n) {
    if (t.mode === `group`) {
      for (let r of e) {
        let e = n.length;
        if (y_(r, t, n), r instanceof Vh) {
          let t = n.length - e;
          for (let i = e;i < n.length; i++)
            n[i].$key = r.key != null && t > 1 ? `${r.key}:${i - e}` : r.key;
        }
      }
      return;
    }
    for (let r of e) {
      if (r instanceof Comment)
        continue;
      let e = [];
      y_(r, t, e), e.length && n.push(e[0]);
      break;
    }
  }
  function S_(e, t, n) {
    if (t.mode === `group`) {
      if (t.onFragment && t.onFragment(e), t.onUpdateOwner && t.onUpdateOwner(e), J && e.vnode)
        n.push(e);
      else {
        let r = n.length;
        y_(e.nodes, t, n), w_(n, r, e.$key);
      }
      return;
    }
    if (J && e.vnode) {
      n.push(e);
      let t = Vi([e.vnode]);
      t.length === 1 && t_.set(e, t[0].type);
      return;
    }
    t.onFragment && t.onFragment(e), y_(e.nodes, t, n);
  }
  function C_(e, t) {
    e && (e.$key == null && t.$key != null && (e.$key = t.$key), t_.set(e, t.type));
  }
  function w_(e, t, n) {
    if (!(n == null || t === e.length))
      for (let r = t;r < e.length; r++) {
        let i = e[r], a = n_.get(i), o;
        a && a.generation === i_ ? o = i.$key == null ? r - t : i.$key : (!a || !Object.is(i.$key, a.inheritedKey) ? (a = { generation: i_, rawBaseKey: i.$key == null ? r - t : i.$key, inheritedKey: `` }, n_.set(i, a)) : a.generation = i_, o = a.rawBaseKey), a.inheritedKey = String(n) + String(o), i.$key = a.inheritedKey;
      }
  }
  function T_(e, t) {
    $(e) && (e = g_(e.block), !e) || (e.$transition = t);
  }
  function D_(e) {
    if (!e)
      return;
    if (e.component)
      return D_(e.component.subTree);
    if (e.el instanceof Element)
      return e.el;
    let t = Vi([e]);
    if (t.length === 1 && t[0] !== e)
      return D_(t[0]);
  }
  function O_(e) {
    return !!(e instanceof Element || J && X(e) && e.vnode);
  }
  function k_(e) {
    if (e instanceof Element)
      return e;
    if (J && X(e) && e.vnode)
      return D_(e.vnode);
  }
  function A_(e, t) {
    if (!e)
      return [t(), undefined];
    let n = [], r = Jg(n);
    try {
      return [t(), n];
    } finally {
      Jg(r);
    }
  }
  function j_(e, t, n, r) {
    n && (t && (e.persisted = e.persisted || !r && n.some((e) => e.target === t || g_(e.target) === t)), Qa(() => {
      let e;
      if (n.forEach((t) => {
        let n = t.apply();
        n && (e || (e = [])).push(n);
      }), n.length = 0, e) {
        let t = e;
        M(() => t.forEach((e) => e()), -1);
      }
    }));
  }
  function M_(e) {
    return e ? e instanceof Element ? Ou in e : $(e) ? M_(e.block) : f(e) ? e.length === 1 && M_(e[0]) : X(e) ? M_(e.nodes) : false : false;
  }
  var N_ = new WeakMap;
  function P_(e) {
    let t = N_.get(e);
    t && t.job && (t.job.flags = t.job.flags | 4, t.job = undefined);
  }
  function F_(e) {
    P_(e);
    let t = N_.get(e);
    t && t.fn();
  }
  var I_ = _h(Ug({ name: `VaporKeepAlive`, __isKeepAlive: true, props: { include: [String, RegExp, Array], exclude: [String, RegExp, Array], max: [String, Number] }, setup(e, { slots: t, expose: n }) {
    if (n(undefined), !t.default)
      return;
    let r = B, i = new Map, a = new Set, o = rp(`div`), s = new Map, c = (e, t, n = hh) => {
      var r, i;
      if (t && J) {
        var a, o;
        let t = e;
        return (a = t.$key === undefined ? (o = t.vnode.key) == null ? n : o : t.$key) == null ? t.vnode.type : a;
      }
      return (r = (i = e.$key) == null ? n : i) == null ? e.type : r;
    }, l, u = (t, n, r) => {
      let { max: o } = e;
      i.has(t) ? r && (a.delete(t), a.add(t)) : (a.add(t), o && a.size > parseInt(o, 10) && g(a.values().next().value)), i.set(t, n), r && (l = n);
    }, d = (t = r.block) => {
      if (Gh(t)) {
        let e = t.$transition;
        if (e && e.mode === `out-in` && e.state.isLeaving)
          return;
      }
      let [n, a] = H_(t);
      if (!n)
        return;
      let o = c(n, a, Gh(t) && t.keyed ? t.current : undefined);
      if (!R_(n, e, a)) {
        i.has(o) && g(o);
        return;
      }
      z_(n, a, i.has(o));
      let { currentBlock: s, currentKey: l } = _();
      u(o, n, s === n || l === o);
    }, p = (t) => {
      let [n, r] = H_(t);
      if (!n || !R_(n, e, r))
        return false;
      let a = c(n, r);
      return z_(n, r, i.has(a)), a;
    }, m = (e) => {
      i.forEach((t, n) => {
        let r = U_(t);
        if (!r)
          return;
        let i = Ll(P(r) ? r.type.__asyncResolved || {} : r.type);
        i && !e(i) && g(n);
      });
    }, h = (e) => {
      let t = s.get(e);
      if (t) {
        s.delete(e);
        for (let [e, n] of s)
          if (n === t) {
            s.delete(e);
            break;
          }
      }
      return t;
    }, g = (e) => {
      let t = i.get(e);
      if (t && (!l || t !== l)) {
        B_(t);
        let e = sg(t).parentNode;
        e && Q(t, e);
      } else
        l && B_(l);
      i.delete(e), a.delete(e);
      let n = h(e);
      n && n.stop();
    };
    si(() => [e.include, e.exclude], ([e, t]) => {
      e && m((t) => Va(e, t)), t && m((e) => !Va(t, e));
    }, { flush: `post`, deep: true }), $a(d), to(d);
    let _ = () => {
      let e = r.block, [t, n] = H_(e), i = Gh(e) && e.keyed ? e.current : hh;
      return { currentBlock: t, interop: n, currentKey: t && c(t, n, i) };
    };
    no(() => {
      let { currentBlock: e, interop: t, currentKey: n } = _(), r = (e) => {
        B_(e);
        let t = U_(e);
        if (t) {
          let e = t.da;
          e && M(e);
        }
      }, a = false;
      i.forEach((e, t) => {
        if (n === t) {
          a = true, r(e);
          return;
        }
        B_(e), Q(e, o);
      }), !a && e && V_(e, t) && r(e), s.forEach((e) => e.stop()), s.clear();
    });
    let v = { getStorageContainer: () => o, getCachedComponent: (e, t) => {
      var n;
      if (J && R(e)) {
        var r, a;
        return i.get((r = (a = e.key) == null ? hh : a) == null ? e.type : r);
      }
      return i.get((n = t == null ? hh : t) == null ? e : n);
    }, activate: (e, t, n) => {
      l = e, W_(e, t, n);
    }, deactivate: (e) => {
      l = undefined, G_(e, o);
    }, acquireBranchScope(e) {
      return h(e);
    }, runBranchRender(e, t) {
      let n = () => {
        try {
          t();
        } finally {
          p(e.nodes);
        }
      };
      e.keyed ? yh(e.current, n) : n();
    }, processShapeFlag: p, cacheBlock: d, cacheScope(e, t, n) {
      let r = s.get(e);
      if (r && r !== n) {
        let t = h(e);
        t && t.stop();
      }
      s.set(e, n), t !== e && s.set(t, n);
    } };
    r.ctx = v;
    let y = t.default();
    return L_(y, v), f(y) && (y = y.filter((e) => !(e instanceof Comment)), y.length === 1 && L_(y[0], v), y.length), y;
  } }));
  function L_(e, t) {
    Gh(e) && ((e.onBeforeRemove || (e.onBeforeRemove = [])).push((n) => {
      let r = e.keyed ? yh(e.current, () => t.processShapeFlag(e.nodes)) : t.processShapeFlag(e.nodes);
      return r === false ? false : (t.cacheScope(r, e.current, n), true);
    }), (e.onUpdated || (e.onUpdated = [])).unshift(() => {
      e.$transition && e.$transition.mode === `out-in` && t.cacheBlock(e);
    }));
  }
  var R_ = (e, t, n = false) => {
    let r = P(n ? e.vnode : e), i = n && J ? e.vnode.type : e.type;
    if (r && !i.__asyncResolved)
      return !t.include;
    let { include: a, exclude: o } = t, s = Ll(r ? i.__asyncResolved : i);
    return !(a && (!s || !Va(a, s)) || o && s && Va(o, s));
  };
  function z_(e, t, n) {
    t && J ? (n && (e.vnode.shapeFlag |= 512), e.vnode.shapeFlag |= 256) : (n && (e.shapeFlag |= 512), e.shapeFlag |= 256);
  }
  var B_ = (e) => {
    if ($(e)) {
      if (Ka(e), P(e)) {
        let [t] = H_(e.block);
        t && $(t) && Ka(t);
      }
    } else
      J && Ka(e.vnode);
  };
  function V_(e, t) {
    return t && J && Wh(e) ? !!(e.vnode.shapeFlag & 256) : !!(e.shapeFlag & 256);
  }
  function H_(e) {
    return $(e) ? [e, false] : J && Wh(e) ? [e, true] : X(e) ? H_(e.nodes) : [undefined, false];
  }
  function U_(e) {
    if ($(e))
      return e;
    if (J)
      return e.vnode.component;
  }
  function W_(e, t, n) {
    rg(e.block, t, n, 0, e), M(() => {
      e.isDeactivated = false, e.a && ue(e.a);
    });
  }
  function G_(e, t) {
    F_(e), hc(e.m), hc(e.a), rg(e.block, t, null, 1, e), M(() => {
      e.da && ue(e.da), e.isDeactivated = true;
    });
  }
  var Z_ = new WeakMap;
  var cv = new WeakMap;
  var kv = new WeakMap;
  var Pv = new WeakMap;
  var Hv = new WeakMap;
  var Uv = new WeakMap;
  var Yv = { name: `VaporTeleport`, __isTeleport: true, __vapor: true, process(e, t) {
    return new Xv(e, t);
  } };
  var Xv = class extends Lh {
    constructor(e, t) {
      super([]), this.__tf = true, this.childrenInitialized = false, this.childrenScope = zn(), this.mountState = { location: 0 }, this.insert = (e, t) => {
        if (U)
          return;
        let n = this.mountState.location === 2;
        this.placeholder || (this.placeholder = K()), Z(this.placeholder, e, t), Z(this.anchor, e, t), n || this.handlePropsUpdate();
      }, this.dispose = () => {
        this.mountToTargetJob && (this.mountToTargetJob.flags |= 4, this.mountToTargetJob = undefined);
        let e = this.mountState;
        this.nodes && e.location !== 0 && (Q(this.nodes, e.container), this.nodes = []), this.mountState = { location: 0 }, this.targetStart && (Q(this.targetStart, q(this.targetStart)), this.targetStart = undefined), this.targetAnchor && (Q(this.targetAnchor, q(this.targetAnchor)), this.targetAnchor = undefined), this.target = undefined;
      }, this.remove = (e) => {
        this.dispose(), this.anchor && (Q(this.anchor, q(this.anchor)), this.anchor = undefined), this.placeholder && (Q(this.placeholder, q(this.placeholder)), this.placeholder = undefined);
      }, this.hydrate = () => {
        if (!U)
          return;
        let e = this.target = yi(this.resolvedProps, ip), t = hi(this.resolvedProps);
        if (this.placeholder = H, e) {
          let n = e._lpa || e.firstChild;
          t ? this.hydrateDisabledTeleport(e, n) : (this.anchor = Xf(Qv(H.nextSibling)), this.hydrateTargetAnchors(e, n), this.mountState = { location: 2, container: e, anchor: this.targetAnchor || null }, n && G(n.nextSibling), this.targetAnchor ? this.initChildren() : this.mountChildren(e));
        } else
          t ? this.hydrateDisabledTeleport(null, null) : this.anchor = Xf(Qv(H.nextSibling));
        (e || t) && this.updateCssVars(), Pf(this.anchor);
      }, this.rawSlots = t, this.anchor = U ? undefined : K();
      let n = new Proxy(e, Ap);
      Y(() => {
        let e = this.resolvedProps && this.resolvedProps.to, t = this.isDisabled;
        this.resolvedProps = c({}, n), this.isDisabled = hi(this.resolvedProps), (t !== this.isDisabled || !this.isDisabled && e !== this.resolvedProps.to) && this.handlePropsUpdate();
      });
    }
    get parent() {
      return this.anchor ? q(this.anchor) : null;
    }
    get scopeOwner() {
      return this.slotOwner || this.renderInstance;
    }
    initChildren() {
      let e = V(this.renderInstance, this.childrenScope);
      try {
        this.childrenInitialized = true, Y(() => zh(this, () => this.handleChildrenUpdate(this.rawSlots && this.rawSlots.default ? this.rawSlots.default() : []))), this.bindChildren(this.nodes);
      } finally {
        V(...e);
      }
    }
    ensureChildrenInitialized() {
      this.childrenInitialized || this.initChildren();
    }
    registerUpdateCssVars(e) {
      X(e) ? ((e.onUpdated || (e.onUpdated = [])).push(() => this.updateCssVars()), this.registerUpdateCssVars(e.nodes)) : $(e) ? this.registerUpdateCssVars(e.block) : f(e) && e.forEach((e) => this.registerUpdateCssVars(e));
    }
    bindChildren(e) {
      let t = this.scopeOwner;
      t && t.ut && this.registerUpdateCssVars(e);
    }
    handleChildrenUpdate(e) {
      let t = this.mountState;
      if (U || !this.parent || t.location === 0) {
        this.nodes = e;
        return;
      }
      Q(this.nodes, t.container), this.nodes = e;
      let n = this.onBeforeInsert;
      n && n.forEach((e) => e(this.nodes)), Z(e, t.container, t.anchor), this.bindChildren(this.nodes), this.updateCssVars();
    }
    mount(e, t, n) {
      if (uh && this.$transition && this.mountState.location === 0 && sh(this.nodes, this.$transition), this.mountState.location !== 0)
        rg(this.nodes, e, t, 2);
      else {
        let n = this.onBeforeInsert;
        n && n.forEach((e) => e(this.nodes)), Z(this.nodes, e, t);
      }
      this.mountState = { location: n, container: e, anchor: t }, this.updateCssVars();
    }
    prepareTargetAnchors(e) {
      (!this.targetAnchor || q(this.targetAnchor) !== e) && (this.targetStart && Q(this.targetStart, q(this.targetStart)), this.targetAnchor && Q(this.targetAnchor, q(this.targetAnchor)), Z(this.targetStart = K(``), e), Z(this.targetAnchor = K(``), e));
    }
    prepareTarget() {
      let e = this.target = yi(this.resolvedProps, ip);
      if (e) {
        this.prepareTargetAnchors(e);
        let t = this.scopeOwner;
        t && t.isCE && (t.ce._teleportTargets || (t.ce._teleportTargets = new Set)).add(e);
      }
      return e;
    }
    queueTargetUpdate() {
      (!this.mountToTargetJob || this.mountToTargetJob.flags & 4) && (this.mountToTargetJob = () => {
        this.mountToTargetJob = undefined, this.anchor && (this.isDisabled ? this.targetAnchor || this.prepareTarget() : this.mountToTarget());
      }), M(this.mountToTargetJob);
    }
    mountToTarget() {
      let e = this.prepareTarget();
      e && (this.ensureChildrenInitialized(), this.mount(e, this.targetAnchor, 2));
    }
    handlePropsUpdate() {
      !this.parent || U || (this.isDisabled ? (this.ensureChildrenInitialized(), this.mount(this.parent, this.anchor, 1), this.targetAnchor || (gi(this.resolvedProps) || !this.parent.isConnected ? this.queueTargetUpdate() : this.prepareTarget())) : gi(this.resolvedProps) || !this.parent.isConnected ? this.queueTargetUpdate() : this.mountToTarget());
    }
    hydrateTargetAnchors(e, t) {
      let n = t;
      for (;n; ) {
        if (n.nodeType === 8) {
          if (n.data === `teleport start anchor`)
            this.targetStart = n;
          else if (n.data === `teleport anchor`) {
            this.targetAnchor = Xf(n), e._lpa = this.targetAnchor.nextSibling;
            break;
          }
        }
        n = n.nextSibling;
      }
    }
    hydrateDisabledTeleport(e, t) {
      if (!U)
        return;
      let n = this.placeholder.nextSibling;
      G(n), this.anchor = Xf(Qv(n)), this.mountState = { location: 1, container: q(this.anchor), anchor: this.anchor }, e ? this.hydrateTargetAnchors(e, t) : (this.targetStart = t, this.targetAnchor = t && t.nextSibling), this.initChildren();
    }
    mountChildren(e) {
      U && (e.appendChild(this.targetStart = K(``)), e.appendChild(this.targetAnchor = Xf(K(``))), this.mountState = { location: 2, container: e, anchor: this.targetAnchor }, ba(e, 1) || ra(), Ef(this.initChildren.bind(this)));
    }
    updateCssVars() {
      let e = this.scopeOwner;
      if (e && e.ut) {
        let t, n;
        if (this.mountState.location === 1)
          t = this.placeholder, n = this.anchor;
        else if (this.mountState.location === 2)
          t = this.targetStart, n = this.targetAnchor;
        else
          return;
        for (;t && t !== n; )
          t.nodeType === 1 && t.setAttribute(`data-v-owner`, String(e.uid)), t = t.nextSibling;
        jn();
        try {
          e.ut();
        } finally {
          Mn();
        }
      }
    }
  };
  var Zv = Jh(Yv);
  function Qv(e = H) {
    let t = 0;
    for (;e; ) {
      if (W(e, `teleport start`))
        t++;
      else if (W(e, `teleport end`)) {
        if (t === 0)
          return e;
        t--;
      }
      e = e.nextSibling;
    }
    return null;
  }
  var $v = new WeakMap;
  var ry;
  function iy(e, t = 0, n) {
    let r = !!(t & 1), i = !!(t & 2), a;
    return () => {
      if (U) {
        e[0] === `<` && e[1] === `!` || Im();
        let t = null;
        return i && !W(H, ``) ? (t = ep(H), e !== `` && e[0] !== `<` && Gf(t, e), a || (a = t.cloneNode(true)), Pf(t)) : t = Mf(H, e, false, n), r && (t.$root = true), t;
      }
      if (a) {
        let e = a.cloneNode(true);
        return r && (e.$root = true), e;
      }
      if (e[0] !== `<`)
        return K(e);
      if (ry = ry || globalThis.__pocketDocument.createElement(`template`), n) {
        let t = n === 1 ? `svg` : `math`;
        ry.innerHTML = `<${t}>${e}</${t}>`, a = lp(lp(ry.content));
      } else
        ry.innerHTML = e, a = lp(ry.content);
      let t = a.cloneNode(true);
      return r && (t.$root = true), t;
    };
  }
  function ay(e, t, n, r = 1) {
    let i = mf, a = hf;
    U || vf();
    let o = null, s, c;
    if (r & 16) {
      let i = e();
      U && (s = oy(r, i), o = Ff(s === 2)), c = i ? t() : n ? n() : [K()];
    } else {
      let i = r >> 8, a = i > 0, l = a ? (i - 1) * 2 : 0, u = !!(r & 128), d = new Hh(U ? `if` : undefined, a, false, u, u ? () => {
        let e = d.anchor, t = e.parentNode;
        t && ag(e, t);
      } : undefined);
      c = d, Y(() => {
        let i = e();
        U && (s = oy(r, i), o = Ff(s === 2)), d.update(i ? t : n, a ? l + +!i : undefined, sy(r, i));
      });
    }
    if (!U)
      i && Z(c, i, a);
    else {
      if (s === 0 && o) {
        let e = o.start;
        e && H === e && e.nodeType === 8 && e.data === `` && Pf(e);
      }
      Lf(o);
    }
    return c;
  }
  function oy(e, t) {
    return e >> (t ? 0 : 2) & 3;
  }
  function sy(e, t) {
    return !!(e & (t ? 32 : 64));
  }
  var ly;
  function uy(e) {
    ly = e;
  }
  var Gy = new WeakMap;
  var Ky = new WeakMap;
  var qy = new WeakMap;
  var Jy = false;
  var Yy;
  function Xy() {
    Jy || (Jy = true, uy((e, t) => {
      let n = Yy;
      if (!n || e !== n && e.parentNode !== n)
        return;
      let r = t && t !== n && t.parentNode === n ? t : null, i = Xf(K());
      return n.insertBefore(i, r), i;
    }));
  }
  var Zy = ((e) => (delete e.props.mode, e))(Ug({ name: `VaporTransitionGroup`, props: c({}, du, { tag: String, moveClass: String }), setup(e, { slots: t, expose: n }) {
    n(), Qg();
    let r = B, i = Oi(), a, o = new Proxy({}, { get(e, t) {
      return a[t];
    } });
    Y(() => a = hu(e), true);
    let s = [], c = false, l = false, u = [], d = () => {
      if (c)
        return;
      c = true, s = [];
      let e = __(u);
      for (let t = 0;t < e.length; t++) {
        let n = e[t], r = O_(n) && n.$transition ? k_(n) : undefined;
        r && !r[ku] && (s.push(n), n.$transition.disabled = true, Gy.set(n, r.getBoundingClientRect()));
      }
    }, f = () => {
      if (l = false, !c || (c = false, !s.length))
        return;
      let t = e.moveClass || `${e.name || `v`}-move`, n = nb(s), r = !!(n && Dd(n, n.parentNode, t));
      if (s.forEach((e) => {
        e.$transition.disabled = false, r && Sd(e);
      }), !r) {
        s = [];
        return;
      }
      s.forEach(eb);
      let i = s.filter(tb);
      Eu(), i.forEach((e) => Od(k_(e), t)), s = [];
    }, p = () => {
      !c || l || (l = true, M(f));
    };
    eo(d), to(p);
    let m = new Hh(`transition-group`), h, g, _ = false;
    return Y(() => {
      let n = e.tag, a = t.default;
      if (_ && n === h && a === g)
        return;
      let s = n ? U ? Mf(H, `<${n}/>`) : rp(n) : undefined, c = null, l;
      U && s && (Xy(), l = Yy, Yy = s, c = zf(s), G(s.firstChild || s));
      let f = u, v = [];
      try {
        m.update(() => (f = a && a() || [], v = Qy(f, o, i, r, { beforeUpdate: d, updated: p }), s ? (U || Z(f, s), s) : f)), U && s && H && H.parentNode === s && !v.some((e) => e === H) && Yf(H, s);
      } finally {
        U && s && (Yy = l, G(c));
      }
      u = f, h = n, g = a, _ = true;
    }), m;
  } }));
  function Qy(e, t, n, r, i) {
    let a = [], o = __(e, (e) => a.push(e), (e) => $y(e, i));
    for (let e = 0;e < o.length; e++) {
      let i = o[e];
      O_(i) && i.$key != null && T_(i, l_(i, t, n, r));
    }
    return a.forEach((e) => {
      let a = l_(e, t, n, r);
      a.applyGroup = (e, t, n, r) => Qy(e, t, n, r, i), e.$transition = a;
    }), o;
  }
  function $y(e, t) {
    let n = qy.get(e);
    if (n) {
      n.beforeUpdate = t.beforeUpdate, n.updated = t.updated;
      return;
    }
    if (qy.set(e, t), X(e))
      (e.onBeforeUpdate || (e.onBeforeUpdate = [])).push(() => t.beforeUpdate()), (e.onUpdated || (e.onUpdated = [])).push(() => t.updated());
    else {
      let n = false, r = () => {
        n = false, t.updated();
      };
      e.scope.run(() => {
        Qn(() => {
          let t = V(e, e.scope);
          try {
            return kp(e.rawProps);
          } finally {
            V(...t);
          }
        }, () => {
          n || (n = true, t.beforeUpdate(), M(r));
        });
      });
    }
  }
  function eb(e) {
    let t = k_(e);
    t && Ky.set(e, t.getBoundingClientRect());
  }
  function tb(e) {
    let t = k_(e);
    if (t && Td(Gy.get(e), Ky.get(e), t))
      return e;
  }
  function nb(e) {
    for (let t = 0;t < e.length; t++) {
      let n = e[t], r = k_(n);
      if (r && r.isConnected)
        return r;
    }
  }
  installVueFrameFlush(kr);

  // framework/src/renderer-vue-vapor.ts
  installNativeDom();
  var insertVaporBlock = Z;
  var removeVaporBlock = Q;
  var createPocketVueApp = Vg;
  function normalizeVaporBlock(block) {
    while (typeof block === "function" && block.length === 0) {
      block = block();
    }
    if (block == null || typeof block === "boolean")
      return;
    if (!Array.isArray(block))
      return block;
    const out = [];
    for (const child of block) {
      const normalized = normalizeVaporBlock(child);
      if (Array.isArray(normalized))
        out.push(...normalized);
      else if (normalized !== undefined)
        out.push(normalized);
    }
    return out.length > 0 ? out : undefined;
  }
  function createElement2(type) {
    return createElement(type);
  }
  function createRenderRoot(root) {
    let current;
    return {
      update(node) {
        if (current)
          removeVaporBlock(current, root);
        current = normalizeVaporBlock(node);
        if (current)
          insertVaporBlock(current, root);
      },
      dispose() {
        if (current)
          removeVaporBlock(current, root);
        current = undefined;
      }
    };
  }
  function render(code, root) {
    const component = typeof code === "function" ? {
      setup: code
    } : code;
    const app = createPocketVueApp(component);
    app.mount(root);
    return () => app.unmount();
  }

  // framework/src/overlay.ts
  var overlayRoot = null;
  function setOverlayRoot(root) {
    overlayRoot = root;
  }
  function getOverlayRoot() {
    if (!overlayRoot) {
      throw new Error("PocketJS: overlay root is not installed");
    }
    return overlayRoot;
  }

  // framework/src/styles.ts
  var verbatim = new Map;
  var sortedAlias = new Map;
  function normalize(cls) {
    return cls.trim().replace(/\s+/g, " ");
  }
  function sortTokens(normalized) {
    return normalized.split(" ").sort().join(" ");
  }
  var ALIAS_AMBIGUOUS = -1;
  function registerStyles(table) {
    for (const key of Object.keys(table)) {
      const id = table[key];
      const norm = normalize(key);
      verbatim.set(norm, id);
      const sorted = sortTokens(norm);
      const prev = sortedAlias.get(sorted);
      sortedAlias.set(sorted, prev !== undefined && prev !== id ? ALIAS_AMBIGUOUS : id);
    }
  }
  function resolveStyle(cls) {
    const norm = normalize(cls);
    const hit = verbatim.get(norm);
    if (hit !== undefined)
      return hit;
    const alias = sortedAlias.get(sortTokens(norm));
    return alias === ALIAS_AMBIGUOUS ? undefined : alias;
  }

  // framework/src/lifecycle-vue-aot.ts
  var scheduler2 = createLifecycleScheduler((run) => {
    run();
    reactModelRegions();
  }, flushVueUpdates);
  var models2 = new Map;
  function registerModelLifecycle(region, root = false) {
    const mount = scheduler2.register(() => {
      if (!region.disposed && region.initial) {
        region.react(true);
        region.settle();
      }
    }, "mount");
    const unmount = scheduler2.register(() => {
      region.dispose();
      disposeModelTasks(region);
      models2.delete(region);
    }, "unmount");
    const dispose = () => {
      mount();
      unmount();
    };
    models2.set(region, {
      root,
      dispose
    });
    return dispose;
  }
  function disposeRootModelRegions() {
    for (const entry of models2.values())
      if (entry.root)
        entry.dispose();
    cancelRootTasks();
  }
  function flushLifecycleHooks2() {
    scheduler2.flush();
    drainModelCommands();
  }
  function flushUnmountedHooks() {
    scheduler2.flushUnmounted();
    drainModelCommands();
  }
  function resetLifecycleHooks2() {
    scheduler2.reset();
    for (const [region, entry] of [...models2])
      if (!region.disposed && region.initial)
        registerModelLifecycle(region, entry.root);
  }

  // framework/src/frame-vue-vapor.ts
  var registry2 = new FrameRegistry;
  var buttonHandlerBlockDepth = 0;
  var runPress = (_node, invoke) => invoke();
  function resetFrameHooks() {
    resetModelTaskClock();
    registry2.clear();
    buttonHandlerBlockDepth = 0;
    __resetAnalog();
    __resetAxisInput();
    __resetMotionInput();
    resetLifecycleHooks2();
  }
  function runFrameHooks(buttons, axisDeltas, resolveInput, beforeHooks, motion) {
    __beginAxisFrame(axisDeltas);
    try {
      __beginMotionFrame(motion);
      const frame = registry2.freeze();
      pollModelAnimations();
      resumeModelTasks();
      dispatchFrame(frame, buttons, runPress, beforeHooks, resolveInput);
      reactModelRegions();
      flushLifecycleHooks2();
    } finally {
      __endAxisFrame();
      __endMotionFrame();
    }
  }
  function registerFrame(callback, placement) {
    const dispose = registry2.add(callback, placement);
    Vn(dispose, true);
    return dispose;
  }
  function onFrame(callback) {
    registerFrame(callback);
  }
  function onAxisDelta(axis, callback, options = {}, placement) {
    if (axis !== RelativeAxis.Primary && axis !== RelativeAxis.Secondary)
      throw new Error(`Unknown relative axis ${axis}`);
    const listener = () => {
      const delta = __axisDelta(axis);
      if (delta === 0)
        return;
      const active = typeof options.active === "function" ? options.active() : options.active ?? true;
      if (active)
        callback(delta);
    };
    return registerFrame(listener, placement);
  }
  function onMotion(value, callback, options = {}, placement) {
    const read = __motionReader(value, options.minQuality);
    const listener = () => {
      const payload = read();
      if (!payload)
        return;
      const active = typeof options.active === "function" ? options.active() : options.active ?? true;
      if (active)
        callback(...payload);
    };
    return registerFrame(listener, placement);
  }
  function pushButtonHandlerBlock() {
    buttonHandlerBlockDepth++;
    let disposed = false;
    return () => {
      if (disposed)
        return;
      disposed = true;
      buttonHandlerBlockDepth = Math.max(0, buttonHandlerBlockDepth - 1);
    };
  }
  function onButtonPress(mask, callback, opts = {}, placement) {
    const callbacks = {
      onPress: callback
    };
    onButtonEvents(mask, () => callbacks, opts, placement);
  }
  function onButtonEvents(mask, callbacks, opts = {}, placement) {
    const sample = buttonEvents(mask, opts.latched, callbacks);
    const accepts = () => {
      const active = typeof opts.active === "function" ? opts.active() : opts.active ?? true;
      return active && (buttonHandlerBlockDepth === 0 || !!opts.allowWhenBlocked);
    };
    registerFrame((buttons) => sample(buttons, accepts), placement);
  }

  // framework/src/touch.ts
  var LEGACY_COORD_BITS = 9;
  var LEGACY_COORD_MASK = (1 << LEGACY_COORD_BITS) - 1;
  var LEGACY_ID_SHIFT = LEGACY_COORD_BITS * 2;
  var WIDE_MARKER = 2147483648;
  var WIDE_COORD_BITS = 10;
  var WIDE_COORD_MASK = (1 << WIDE_COORD_BITS) - 1;
  var WIDE_ID_SHIFT = WIDE_COORD_BITS * 2;
  var CANCEL_MARKER = 1073741824;
  var EMPTY = Object.freeze([]);
  var primarySnapshot = EMPTY;
  var auxiliarySnapshot = EMPTY;
  var allSnapshot = EMPTY;
  var cancelledSnapshot = EMPTY;
  function __setTouches(packed, hits, surfaces, positions) {
    cancelledSnapshot = EMPTY;
    if (!packed || packed.length === 0) {
      primarySnapshot = EMPTY;
      auxiliarySnapshot = EMPTY;
      allSnapshot = EMPTY;
      return;
    }
    const all = [], cancelled = [];
    for (let index = 0;index < Math.min(packed.length, 16); index++) {
      const value = packed[index];
      const output = value & CANCEL_MARKER ? cancelled : all;
      if (output.length >= 8)
        continue;
      const wide = (value & WIDE_MARKER) !== 0;
      const coordBits = wide ? WIDE_COORD_BITS : LEGACY_COORD_BITS;
      const coordMask = wide ? WIDE_COORD_MASK : LEGACY_COORD_MASK;
      const idShift = wide ? WIDE_ID_SHIFT : LEGACY_ID_SHIFT;
      const px = positions?.[index * 2], py = positions?.[index * 2 + 1];
      const exact = output === all && typeof px === "number" && typeof py === "number" && Number.isFinite(px) && Number.isFinite(py);
      output.push(Object.freeze({
        surface: surfaces?.[index] === 1 ? "auxiliary" : "primary",
        id: value >>> idShift & 255,
        x: exact ? px : value & coordMask,
        y: exact ? py : value >>> coordBits & coordMask,
        hit: hits?.[index]
      }));
    }
    cancelledSnapshot = Object.freeze(cancelled);
    allSnapshot = Object.freeze(all);
    primarySnapshot = Object.freeze(all.filter((contact) => contact.surface === "primary"));
    auxiliarySnapshot = Object.freeze(all.filter((contact) => contact.surface === "auxiliary"));
  }
  function __cancelledTouches() {
    return cancelledSnapshot;
  }
  function __allTouches() {
    return allSnapshot;
  }
  function __resetTouches() {
    cancelledSnapshot = EMPTY;
    primarySnapshot = EMPTY;
    auxiliarySnapshot = EMPTY;
    allSnapshot = EMPTY;
  }

  // framework/src/gesture-core.ts
  var MAX_TRACKS = 8;
  var HIST = 8;
  var VELOCITY_WINDOW = 3;
  var DEFAULT_TAP_SLOP = 8;
  var DEFAULT_PAN_SLOP = 6;
  var DEFAULT_PINCH_SLOP = 10;
  var DEFAULT_LONG_PRESS_S = 0.5;
  var OBSERVING = 1;
  var TAP_DEAD = 2;
  var LONGPRESS_FIRED = 4;
  var PANNING = 8;
  var recognizers = [];
  var blockDepth = 0;
  var liveCount = 0;
  var tracks = Array.from({
    length: MAX_TRACKS
  }, (_, slot) => ({
    slot,
    used: false,
    present: false,
    surface: "primary",
    id: 0,
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
    dx: 0,
    dy: 0,
    fdx: 0,
    fdy: 0,
    vx: 0,
    vy: 0,
    downFrame: 0,
    frames: 0,
    histX: new Int16Array(HIST),
    histY: new Int16Array(HIST),
    histHead: 0,
    histLen: 0,
    owners: [],
    claimedBy: null
  }));
  var pinchScratch = {
    ax: 0,
    ay: 0,
    bx: 0,
    by: 0,
    cx: 0,
    cy: 0,
    span: 0,
    startSpan: 0,
    dspan: 0,
    fdspan: 0
  };
  function withinSubtree(node, ancestor) {
    let n = node;
    while (n) {
      if (n === ancestor)
        return true;
      n = n.parent;
    }
    return false;
  }
  function regionMatches(rec, x, y, hitBox) {
    if ((rec.opts.surface ?? "primary") !== hitBox.surface)
      return false;
    const region = rec.opts.region;
    if (!region)
      return true;
    const target = region.node?.();
    if (target) {
      if (hitBox.hit === undefined) {
        hitBox.hit = resolveTouchHit(x, y, hitBox.fact, hitBox.surface);
      }
      const hit = hitBox.hit;
      if (hit)
        return withinSubtree(hit, target);
    }
    const r = region.rect?.();
    if (!r)
      return false;
    return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
  }
  function hasPinchHandlers(rec) {
    return !!(rec.opts.onPinchStart || rec.opts.onPinchMove || rec.opts.onPinchEnd);
  }
  function pinchSpan(axis, a, b) {
    if (axis === "y") {
      const d = a.y - b.y;
      return d < 0 ? -d : d;
    }
    if (axis === "x") {
      const d = a.x - b.x;
      return d < 0 ? -d : d;
    }
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
  function fillPinchScratch(rec, a, b) {
    const axis = rec.opts.axis ?? "any";
    const span = pinchSpan(axis, a, b);
    pinchScratch.ax = a.x;
    pinchScratch.ay = a.y;
    pinchScratch.bx = b.x;
    pinchScratch.by = b.y;
    pinchScratch.cx = (a.x + b.x) / 2;
    pinchScratch.cy = (a.y + b.y) / 2;
    pinchScratch.span = span;
    pinchScratch.startSpan = rec.baseSpan;
    pinchScratch.dspan = span - rec.baseSpan;
    pinchScratch.fdspan = span - rec.prevSpan;
  }
  function clearPinchPair(rec) {
    rec.pairA = -1;
    rec.pairB = -1;
  }
  function endPinch(rec) {
    if (rec.pinchA < 0)
      return;
    const a = tracks[rec.pinchA];
    const b = tracks[rec.pinchB];
    rec.pinchA = -1;
    rec.pinchB = -1;
    clearPinchPair(rec);
    fillPinchScratch(rec, a, b);
    rec.opts.onPinchEnd?.(pinchScratch);
  }
  function fireCancel(rec, t) {
    rec.flags[t.slot] = 0;
    if (t.claimedBy === rec)
      t.claimedBy = null;
    if (rec.pinchA === t.slot || rec.pinchB === t.slot)
      endPinch(rec);
    rec.opts.onCancel?.(t);
  }
  function claim(t, winner) {
    t.claimedBy = winner;
    for (const o of t.owners) {
      if (o !== winner && o.flags[t.slot] & OBSERVING)
        fireCancel(o, t);
    }
  }
  function releaseTrack(t) {
    for (const o of t.owners)
      o.flags[t.slot] = 0;
    t.owners.length = 0;
    t.claimedBy = null;
    t.used = false;
    liveCount--;
  }
  function beginTrack(t, surface, id, x, y, fact) {
    t.used = true;
    t.present = true;
    t.hit = fact;
    t.surface = surface;
    t.id = id;
    t.x = x;
    t.y = y;
    t.startX = x;
    t.startY = y;
    t.dx = 0;
    t.dy = 0;
    t.fdx = 0;
    t.fdy = 0;
    t.vx = 0;
    t.vy = 0;
    t.downFrame = virtualFrame();
    t.frames = 0;
    t.histX[0] = x;
    t.histY[0] = y;
    t.histHead = 1;
    t.histLen = 1;
    t.owners.length = 0;
    t.claimedBy = null;
    liveCount++;
    const hitBox = {
      hit: undefined,
      fact,
      surface
    };
    for (let i = recognizers.length - 1;i >= 0; i--) {
      const rec = recognizers[i];
      if (rec.disposed)
        continue;
      if (blockDepth > 0 && !rec.opts.allowWhenBlocked)
        continue;
      if (!regionMatches(rec, x, y, hitBox))
        continue;
      rec.flags[t.slot] = OBSERVING;
      t.owners.push(rec);
    }
    for (const o of t.owners)
      o.opts.onDown?.(t);
  }
  function updateTrack(t, x, y) {
    t.present = true;
    t.fdx = x - t.x;
    t.fdy = y - t.y;
    t.x = x;
    t.y = y;
    t.dx = x - t.startX;
    t.dy = y - t.startY;
    t.frames++;
    t.histX[t.histHead] = x;
    t.histY[t.histHead] = y;
    t.histHead = (t.histHead + 1) % HIST;
    if (t.histLen < HIST)
      t.histLen++;
    const k = Math.min(VELOCITY_WINDOW, t.histLen - 1);
    if (k <= 0) {
      t.vx = 0;
      t.vy = 0;
      return;
    }
    const hz = simulationHz();
    const last = (t.histHead - 1 + HIST) % HIST;
    const prev = (last - k + HIST) % HIST;
    t.vx = (t.histX[last] - t.histX[prev]) * hz / k;
    t.vy = (t.histY[last] - t.histY[prev]) * hz / k;
  }
  function recognizePinches() {
    for (let i = recognizers.length - 1;i >= 0; i--) {
      const rec = recognizers[i];
      if (rec.disposed || !hasPinchHandlers(rec))
        continue;
      if (rec.pinchA >= 0) {
        const a = tracks[rec.pinchA];
        const b = tracks[rec.pinchB];
        fillPinchScratch(rec, a, b);
        rec.opts.onPinchMove?.(pinchScratch);
        rec.prevSpan = pinchScratch.span;
        continue;
      }
      let a = null;
      let b = null;
      for (const t of tracks) {
        if (!t.used || !t.present || t.claimedBy)
          continue;
        if (!(rec.flags[t.slot] & OBSERVING))
          continue;
        if (!a)
          a = t;
        else if (!b)
          b = t;
        else
          break;
      }
      if (!a || !b) {
        clearPinchPair(rec);
        continue;
      }
      const axis = rec.opts.axis ?? "any";
      if (rec.pairA !== a.slot || rec.pairB !== b.slot) {
        rec.pairA = a.slot;
        rec.pairB = b.slot;
        rec.baseSpan = pinchSpan(axis, a, b);
        rec.baseCx = (a.x + b.x) / 2;
        rec.baseCy = (a.y + b.y) / 2;
        rec.prevSpan = rec.baseSpan;
        continue;
      }
      const span = pinchSpan(axis, a, b);
      const dspan = span - rec.baseSpan;
      const absDspan = dspan < 0 ? -dspan : dspan;
      const slop = rec.opts.pinchSlop ?? DEFAULT_PINCH_SLOP;
      if (absDspan <= slop)
        continue;
      const cx = (a.x + b.x) / 2;
      const cy = (a.y + b.y) / 2;
      const travelX = cx - rec.baseCx;
      const travelY = cy - rec.baseCy;
      const travel = axis === "y" ? travelY < 0 ? -travelY : travelY : axis === "x" ? travelX < 0 ? -travelX : travelX : Math.sqrt(travelX * travelX + travelY * travelY);
      if (absDspan < travel)
        continue;
      rec.pinchA = a.slot;
      rec.pinchB = b.slot;
      rec.flags[a.slot] |= TAP_DEAD;
      rec.flags[b.slot] |= TAP_DEAD;
      claim(a, rec);
      claim(b, rec);
      fillPinchScratch(rec, a, b);
      rec.opts.onPinchStart?.(pinchScratch);
      rec.prevSpan = pinchScratch.span;
    }
  }
  function recognize(t) {
    const moved = t.fdx !== 0 || t.fdy !== 0;
    const adx = t.dx < 0 ? -t.dx : t.dx;
    const ady = t.dy < 0 ? -t.dy : t.dy;
    for (const rec of t.owners) {
      const f = rec.flags[t.slot];
      if (!(f & OBSERVING))
        continue;
      if (moved)
        rec.opts.onMove?.(t);
      const slop = rec.opts.tapSlop ?? DEFAULT_TAP_SLOP;
      if (!(f & TAP_DEAD) && (adx > slop || ady > slop)) {
        rec.flags[t.slot] |= TAP_DEAD;
      }
    }
    if (!t.claimedBy) {
      for (const rec of t.owners) {
        const f = rec.flags[t.slot];
        if (!(f & OBSERVING) || f & (TAP_DEAD | LONGPRESS_FIRED))
          continue;
        if (!rec.opts.onLongPress)
          continue;
        const deadline = Math.max(1, Math.round((rec.opts.longPressSeconds ?? DEFAULT_LONG_PRESS_S) * simulationHz()));
        if (t.frames < deadline)
          continue;
        rec.flags[t.slot] |= LONGPRESS_FIRED;
        rec.opts.onLongPress(t);
        claim(t, rec);
        break;
      }
    }
    if (!t.claimedBy) {
      for (const rec of t.owners) {
        const f = rec.flags[t.slot];
        if (!(f & OBSERVING) || f & PANNING)
          continue;
        if (!rec.opts.onPanStart && !rec.opts.onPanMove && !rec.opts.onPanEnd)
          continue;
        const slop = rec.opts.panSlop ?? DEFAULT_PAN_SLOP;
        if (adx <= slop && ady <= slop)
          continue;
        const axis = rec.opts.axis ?? "any";
        if (axis === "y" ? ady < adx : axis === "x" ? adx < ady : false) {
          continue;
        }
        rec.flags[t.slot] |= PANNING | TAP_DEAD;
        rec.opts.onPanStart?.(t);
        claim(t, rec);
        break;
      }
    }
    for (const rec of t.owners) {
      if ((rec.flags[t.slot] & (OBSERVING | PANNING)) === (OBSERVING | PANNING)) {
        rec.opts.onPanMove?.(t);
      }
    }
  }
  function finishTrack(t) {
    for (const rec of t.owners) {
      if (rec.pinchA === t.slot || rec.pinchB === t.slot)
        endPinch(rec);
    }
    for (const rec of t.owners) {
      const f = rec.flags[t.slot];
      if (!(f & OBSERVING))
        continue;
      rec.opts.onUp?.(t);
      if (f & PANNING)
        rec.opts.onPanEnd?.(t);
    }
    if (!t.claimedBy) {
      for (const rec of t.owners) {
        const f = rec.flags[t.slot];
        if (!(f & OBSERVING) || f & (TAP_DEAD | LONGPRESS_FIRED | PANNING))
          continue;
        if (!rec.opts.onTap)
          continue;
        rec.opts.onTap(t);
        break;
      }
    }
    releaseTrack(t);
  }
  function __runGestures() {
    const snap = __allTouches();
    if (snap.length === 0 && liveCount === 0)
      return;
    const cancelled = __cancelledTouches();
    for (const t of tracks) {
      if (t.used && cancelled.some((c) => c.surface === t.surface && c.id === t.id)) {
        for (const rec of t.owners)
          if (rec.flags[t.slot] & OBSERVING)
            fireCancel(rec, t);
        releaseTrack(t);
      } else if (t.used && !snap.some((c) => c.surface === t.surface && c.id === t.id))
        finishTrack(t);
      t.present = false;
    }
    for (const c of snap) {
      let found = null;
      for (const t of tracks) {
        if (t.used && t.surface === c.surface && t.id === c.id) {
          found = t;
          break;
        }
      }
      if (found) {
        updateTrack(found, c.x, c.y);
        continue;
      }
      let free = null;
      for (const t of tracks) {
        if (!t.used) {
          free = t;
          break;
        }
      }
      if (free)
        beginTrack(free, c.surface, c.id, c.x, c.y, c.hit);
    }
    for (const t of tracks) {
      if (t.used && !t.present)
        finishTrack(t);
    }
    recognizePinches();
    for (const t of tracks) {
      if (t.used && t.present)
        recognize(t);
    }
  }
  function cancelContactsFor(rec) {
    for (const t of tracks) {
      if (t.used && rec.flags[t.slot] & OBSERVING)
        fireCancel(rec, t);
    }
  }
  function attachGesture(opts) {
    const rec = {
      opts,
      disposed: false,
      flags: new Uint8Array(MAX_TRACKS),
      pairA: -1,
      pairB: -1,
      baseSpan: 0,
      baseCx: 0,
      baseCy: 0,
      prevSpan: 0,
      pinchA: -1,
      pinchB: -1
    };
    recognizers.push(rec);
    return {
      dispose() {
        if (rec.disposed)
          return;
        cancelContactsFor(rec);
        endPinch(rec);
        rec.disposed = true;
        const i = recognizers.lastIndexOf(rec);
        if (i >= 0)
          recognizers.splice(i, 1);
      },
      cancel() {
        if (!rec.disposed)
          cancelContactsFor(rec);
      },
      get panning() {
        for (const t of tracks) {
          if (t.used && rec.flags[t.slot] & PANNING)
            return true;
        }
        return false;
      },
      get pinching() {
        return rec.pinchA >= 0;
      }
    };
  }
  function resetGestures() {
    recognizers.length = 0;
    blockDepth = 0;
    liveCount = 0;
    for (const t of tracks) {
      t.used = false;
      t.present = false;
      t.owners.length = 0;
      t.claimedBy = null;
    }
  }

  // framework/src/gesture.vue-vapor.ts
  function createGesture(opts) {
    const handle = attachGesture(opts);
    Vn(() => handle.dispose(), true);
    return handle;
  }

  // framework/src/touch-activation.ts
  function installTouchActivation() {
    const install = (surface) => createGesture({
      surface,
      onDown: (c) => {
        const target = touchFocusable(c.x, c.y, c.hit, c.surface);
        if (target)
          setActiveNode(target);
      },
      onTap: (c) => {
        setActiveNode(null);
        const target = touchFocusable(c.x, c.y, c.hit, c.surface);
        if (target)
          pressNode(target);
      },
      onUp: () => setActiveNode(null),
      onCancel: () => setActiveNode(null)
    });
    const primary = install("primary");
    const auxiliary = install("auxiliary");
    return {
      dispose() {
        primary.dispose();
        auxiliary.dispose();
      },
      cancel() {
        primary.cancel();
        auxiliary.cancel();
      },
      get panning() {
        return primary.panning || auxiliary.panning;
      },
      get pinching() {
        return primary.pinching || auxiliary.pinching;
      }
    };
  }

  // contracts/spec/net.ts
  var NET_MAX_REQUEST_BYTES = 64 * 1024;
  var NET_DEFAULT_RESPONSE_BYTES = 128 * 1024;
  var NET_MAX_RESPONSE_BYTES = 256 * 1024;
  var NET_MAX_HEADER_BYTES = 8 * 1024;

  // framework/src/platform.ts
  var features = typeof { "input.touch": true, "io.offload": false, "text.glyphs.baked": true } === "object" && { "input.touch": true, "io.offload": false, "text.glyphs.baked": true } !== null ? Object.freeze({
    ...{ "input.touch": true, "io.offload": false, "text.glyphs.baked": true }
  }) : Object.freeze({});
  var platform = Object.freeze({
    target: "ipad4-dev",
    pixelRatio: Number.isInteger(2) ? 2 : 1,
    features,
    httpResponseBytes: Number.isInteger(262144) && 262144 >= NET_MAX_RESPONSE_BYTES ? 262144 : NET_MAX_RESPONSE_BYTES
  });
  function hasFeature(feature) {
    return platform.features[feature] === true;
  }

  // framework/src/pointer.ts
  var scrolls = hasFeature("input.scroll");
  var hovers = hasFeature("input.pointer");
  var hovered = 0;
  function updateHover() {
    if (!hovers)
      return;
    const ops = peekOps();
    if (!ops?.setHover || !ops.hitTest)
      return;
    const id = current4 !== null && current4.surface === "primary" ? ops.hitTest(current4.x, current4.y) : 0;
    if (id === hovered)
      return;
    hovered = id;
    ops.setHover(id);
  }
  var handlers = [];
  var current4 = null;
  var pending4 = null;
  var finite = (value) => typeof value === "number" && Number.isFinite(value);
  function __setPointer(record) {
    pending4 = null;
    if (!record || !finite(record.x) || !finite(record.y)) {
      current4 = null;
      updateHover();
      return;
    }
    const surface = record.surface === 1 ? "auxiliary" : "primary";
    current4 = Object.freeze({
      surface,
      x: record.x,
      y: record.y,
      buttons: (record.buttons ?? 0) >>> 0
    });
    updateHover();
    if (!scrolls)
      return;
    const dx = finite(record.scrollX) ? record.scrollX : 0;
    const dy = finite(record.scrollY) ? record.scrollY : 0;
    if (dx !== 0 || dy !== 0)
      pending4 = Object.freeze({
        surface,
        x: record.x,
        y: record.y,
        dx,
        dy
      });
  }
  function __dispatchScroll() {
    const event = pending4;
    if (event === null)
      return;
    pending4 = null;
    for (let i = handlers.length - 1;i >= 0; i--) {
      if (handlers[i](event) === true)
        break;
    }
  }
  function __resetPointer() {
    handlers.length = 0;
    current4 = null;
    pending4 = null;
    hovered = 0;
  }

  // framework/src/effects.ts
  var nextId = 1;
  var pending5 = new Map;
  var queue = [];
  function traceSink() {
    const s = globalThis.__pocketEffectTrace;
    return typeof s === "function" ? s : null;
  }
  function resetEffects() {
    nextId = 1;
    pending5.clear();
    queue = [];
  }
  function __drainEffects() {
    if (queue.length === 0)
      return;
    const batch = queue;
    queue = [];
    for (const {
      id,
      result
    } of batch) {
      const entry = pending5.get(id);
      if (!entry)
        continue;
      pending5.delete(id);
      traceSink()?.({
        t: "delivery",
        frame: virtualFrame(),
        id,
        kind: entry.kind
      });
      entry.onResult(result);
    }
  }

  // framework/src/services.ts
  var pumps = new Set;
  function registerServicePump(pump) {
    pumps.add(pump);
    return () => pumps.delete(pump);
  }
  function runServicePumps() {
    if (pumps.size === 0)
      return;
    for (const pump of pumps)
      pump();
  }

  // pocketjs-generated-styles:/home/hesper/ios-armv7-builder/tmp/pjs-upstream/framework/src/styles.generated.ts
  var STYLE_IDS = {
    grow: 0,
    "w-full h-full bg-[#000000] overflow-hidden": 1,
    "absolute left-0 right-0 top-0": 2,
    "absolute left-0 right-0 items-center justify-center": 3,
    "text-xl font-bold text-white": 4,
    "absolute left-0 right-0": 5,
    "absolute inset-0 flex-row items-center pl-3 bg-gradient-to-b from-[#f50018] to-[#e00016]": 6,
    "absolute left-0 right-0 top-0 bg-gradient-to-b from-[#f50018] to-[#e00016]": 7,
    "text-xl font-bold text-[#333333]": 8,
    "relative flex-col w-full h-full bg-slate-50 overflow-hidden": 9,
    "absolute inset-0 z-50 flex-col items-center justify-center": 10,
    "absolute inset-0 bg-slate-950": 11,
    "flex-col gap-2 w-[328] p-3 rounded-xl shadow-lg bg-white border-slate-200": 12,
    "absolute left-3 right-3 bottom-3 flex-row items-center justify-between px-2 py-1 rounded-lg shadow-md bg-white border-slate-200": 13,
    "flex-row flex-wrap": 14,
    hidden: 15,
    "absolute left-0 right-0 top-0 h-[62]": 16,
    "absolute left-0 top-0": 17,
    "absolute bg-[#ffffff]": 18,
    "absolute right-0 top-0": 19,
    "absolute bg-[#eb0017]": 20,
    "absolute inset-0 bg-gradient-to-b from-[#f50018] to-[#e00016]": 21,
    "absolute left-0 right-0 top-0 bg-[#ffffff12]": 22,
    "absolute left-0 right-0 bottom-0 bg-[#0000001a]": 23,
    "absolute inset-0 flex-row items-center pl-3": 24,
    "relative overflow-hidden flex-row items-center": 25,
    "text-xl font-bold": 26,
    "text-xs": 27,
    "text-sm": 28,
    "text-base": 29,
    "relative overflow-hidden": 30,
    "absolute inset-0": 31,
    "absolute rounded-sm bg-[#6c7785]": 32,
    "absolute inset-0 bg-gradient-to-b from-[#1780f7] to-[#1780f7]": 33,
    "text-xl font-bold text-[#ffffff80]": 34,
    "absolute right-0 top-0 bottom-0 items-center justify-center bg-[#ffffff26]": 35,
    "absolute left-0 right-0 flex-col items-center justify-center": 36,
    "text-sm text-[#ffffff40] text-center": 37,
    "absolute rounded-md justify-center items-center bg-gradient-to-b from-[#3a3f46] to-[#2d3138]": 38,
    "absolute rounded-md justify-center items-center bg-gradient-to-b from-[#24272c] to-[#1a1d21]": 39,
    "absolute rounded-md justify-center items-center bg-gradient-to-b from-[#dfe2e6] to-[#c9cdd3]": 40,
    "absolute inset-0 items-center justify-center": 41,
    "text-lg text-[#16181c]": 42,
    "text-sm text-[#d3d7dc]": 43,
    "text-lg text-white": 44,
    absolute: 45,
    "absolute left-0 right-0 bottom-0 z-40 bg-gradient-to-b from-[#17191d] to-[#0d0f12]": 46,
    "absolute left-0 right-0 top-0 bg-[#000000]": 47,
    "absolute left-0 right-0 bg-[#1a1d21]": 48,
    "absolute left-[6] rounded-sm overflow-hidden bg-[#252a30]": 49,
    "absolute left-[6] top-0": 50,
    "absolute right-[44] top-0 w-[44] h-[44] items-center justify-center": 51,
    "w-[24] h-[24]": 52,
    "absolute right-0 top-0 w-[44] h-[44] items-center justify-center": 53,
    "absolute overflow-hidden": 54,
    "absolute left-0 right-0 overflow-hidden bg-[#1a1d21]": 55,
    "absolute left-[10] top-[10]": 56,
    "absolute left-[8] right-[8] bottom-0 bg-[#34383f]": 57,
    "absolute right-[2] rounded-sm bg-[#6c7785]": 58,
    "absolute rounded-lg justify-center items-center bg-gradient-to-b from-[#454b53] to-[#34383f]": 59,
    "text-2xl text-white": 60
  };

  // framework/src/index-vue-vapor.ts
  var runDeferredGestures = (defer) => withDeferredPress(defer, __runGestures);
  var STYLES_KEY = "ui:styles";
  var FONT_PREFIX = "ui:font.";
  var IMG_PREFIX = "ui:img.";
  var SPRITE_PREFIX = "ui:sprite.";
  function globalOps() {
    return globalThis.ui;
  }
  function uploadPakImages(ops) {
    if (ops.__textures)
      return;
    for (const key of entries(IMG_PREFIX)) {
      const blob = get(key);
      let handle;
      if (ops.uploadImgEntry) {
        handle = ops.uploadImgEntry(blob);
      } else {
        const dv = new DataView(blob.buffer, blob.byteOffset, blob.byteLength);
        handle = ops.uploadTexture(blob.subarray(8), dv.getUint16(0, true), dv.getUint16(2, true), blob[4]);
      }
      if (handle >= 0)
        registerTexture(key.slice(IMG_PREFIX.length), handle);
    }
  }
  function uploadPakSprites(ops) {
    if (ops.__sprites)
      return;
    for (const key of entries(SPRITE_PREFIX)) {
      const blob = get(key);
      const dv = new DataView(blob.buffer, blob.byteOffset, blob.byteLength);
      const w = dv.getUint16(0, true);
      const h = dv.getUint16(2, true);
      const psm = blob[4];
      const frames = dv.getUint16(6, true);
      const cols = dv.getUint16(8, true);
      const step = dv.getUint16(10, true);
      const handle = ops.uploadTexture(blob.subarray(16), w, h, psm);
      if (handle >= 0) {
        registerSprite(key.slice(SPRITE_PREFIX.length), {
          handle,
          frames,
          cols,
          step
        });
      }
    }
  }
  function createLayer(style) {
    const layer = createElement2("view");
    setProp(layer, "style", style, undefined);
    return layer;
  }
  var appLayer = null;
  var overlayLayer = null;
  function resizeViewport(w, h) {
    if (!appLayer || !overlayLayer)
      return;
    setProp(appLayer, "style", {
      width: w,
      height: h,
      overflow: ENUMS.Overflow.Hidden
    }, undefined);
    setProp(overlayLayer, "style", {
      width: w,
      height: h,
      posType: ENUMS.PosType.Absolute,
      insetT: 0,
      insetR: 0,
      insetB: 0,
      insetL: 0,
      zIndex: 1000,
      hitPass: 1
    }, undefined);
    const ops = getOps();
    ops.__viewport = {
      w,
      h
    };
    publishViewport(w, h);
  }
  function render2(code, opts = {}) {
    const host = detectHost(opts.ops);
    installHost(host);
    setStyleResolver(resolveStyle);
    if (opts.styles)
      registerStyles(opts.styles);
    const nativeTextureTable = host.kind === "native" ? host.ops.__textures : undefined;
    if (host.kind === "native") {
      if (nativeTextureTable) {
        for (const key in nativeTextureTable) {
          registerTexture(key, nativeTextureTable[key]);
        }
      }
      const spr = host.ops.__sprites;
      if (spr) {
        for (const key in spr)
          registerSprite(key, spr[key]);
      }
    }
    if (host.kind === "injected" || nativeTextureTable === undefined) {
      if (opts.pak)
        loadPack(opts.pak);
      if (hasPack()) {
        for (const key of entries()) {
          if (key === STYLES_KEY) {
            host.ops.loadStyles?.(get(key));
          } else if (key.startsWith(FONT_PREFIX)) {
            host.ops.loadFontAtlas?.(get(key));
          }
        }
      }
    }
    const auxiliary = mountAuxiliarySurface(host.ops);
    const viewport = hostViewport(host.ops);
    const layerW = viewport?.w ?? SCREEN_W;
    const layerH = viewport?.h ?? SCREEN_H;
    const appRoot = createLayer({
      width: layerW,
      height: layerH,
      overflow: ENUMS.Overflow.Hidden
    });
    const overlayRoot = createLayer({
      width: layerW,
      height: layerH,
      posType: ENUMS.PosType.Absolute,
      insetT: 0,
      insetR: 0,
      insetB: 0,
      insetL: 0,
      zIndex: 1000,
      hitPass: 1
    });
    insertNode(rootMirror, appRoot);
    insertNode(rootMirror, overlayRoot);
    setOverlayRoot(overlayRoot);
    appLayer = appRoot;
    overlayLayer = overlayRoot;
    setInputRoot(appRoot);
    setHitRoot(rootMirror);
    setAuxiliaryHitRoot(auxiliary?.native ?? null);
    resetFrameHooks();
    resetGestures();
    installTouchActivation();
    resetClock();
    resetEffects();
    initDevtools(host.ops);
    installFrameHandler(wrapFrameHandler((buttons, analog, touches, hits, touchSurfaces, rightAnalog, axisDeltas, motion, _text, pointer, touchPositions) => {
      __advanceClock();
      __setAnalog(analog, rightAnalog);
      __setTouches(touches, hits, touchSurfaces, touchPositions);
      __setPointer(pointer);
      runServicePumps();
      __drainEffects();
      __dispatchScroll();
      runFrameHooks(buttons, axisDeltas, (defer) => handleFrame(buttons, defer), runDeferredGestures, motion);
      runSweep();
    }));
    const dispose = render(code, appRoot);
    flushLifecycleHooks2();
    const removeResizeViewportHook = installResizeViewportHook(resizeViewport);
    return () => {
      removeResizeViewportHook();
      __resetTouches();
      __resetPointer();
      resetGestures();
      dispose();
      disposeRootModelRegions();
      flushUnmountedHooks();
      setInputRoot(null);
      setHitRoot(null);
      setAuxiliaryHitRoot(null);
      setOverlayRoot(null);
      appLayer = null;
      overlayLayer = null;
      for (const child of rootMirror.children.splice(0)) {
        child.parent = null;
        host.ops.destroyNode(child.id);
      }
      unmountAuxiliarySurface(host.ops);
      runSweep();
    };
  }
  function mount(code, opts = {}) {
    const ops = opts.ops ?? globalOps();
    if (!ops) {
      throw new Error("PocketJS: mount() requires globalThis.ui or opts.ops");
    }
    if (opts.pak)
      loadPack(opts.pak);
    uploadPakImages(ops);
    uploadPakSprites(ops);
    return render2(code, {
      ops,
      styles: opts.styles ?? STYLE_IDS,
      pak: opts.pak
    });
  }
  // contracts/spec/input.ts
  var INPUT_CLASSES = {
    buttons: {
      bit: 1 << 0,
      constant: "BUTTONS",
      capabilities: ["input.buttons"]
    },
    "axis.absolute": {
      bit: 1 << 1,
      constant: "AXIS_ABSOLUTE",
      capabilities: ["input.analog.left", "input.analog.right"]
    },
    "axis.relative": {
      bit: 1 << 2,
      constant: "AXIS_RELATIVE",
      capabilities: ["input.axis.relative"]
    },
    pointer: {
      bit: 1 << 3,
      constant: "POINTER",
      capabilities: ["input.pointer", "input.scroll"]
    },
    contact: {
      bit: 1 << 4,
      constant: "CONTACT",
      capabilities: ["input.touch", "input.touch.auxiliary"]
    },
    text: {
      bit: 1 << 5,
      constant: "TEXT",
      capabilities: ["input.text", "input.ime"]
    },
    motion: {
      bit: 1 << 6,
      constant: "MOTION",
      capabilities: ["input.motion.gravity", "input.motion.inertial", "input.motion.geomagnetic"]
    }
  };
  var ABSOLUTE_AXES = {
    LEFT_X: 0,
    LEFT_Y: 1,
    RIGHT_X: 2,
    RIGHT_Y: 3
  };
  var TEXT_EVENT_KINDS = {
    KEY_DOWN: 0,
    KEY_UP: 1,
    COMMIT: 2,
    COMPOSITION: 3,
    COMPOSITION_END: 4
  };
  var constantName = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase();
  var INPUT_ABI_CONSTANTS = {
    ...Object.fromEntries(Object.values(INPUT_CLASSES).map((value) => [`POCKET_INPUT_CLASS_${value.constant}`, value.bit])),
    ...Object.fromEntries(Object.entries(BTN).map(([name, value]) => [`POCKET_BUTTON_${name}`, value])),
    POCKET_ANALOG_CENTER: ANALOG_CENTER,
    ...Object.fromEntries(Object.entries(ABSOLUTE_AXES).map(([name, value]) => [`POCKET_AXIS_${name}`, value])),
    ...Object.fromEntries(Object.entries(RelativeAxis).map(([name, value]) => [`POCKET_RELATIVE_AXIS_${constantName(name)}`, value])),
    ...Object.fromEntries(Object.entries(RelativeAxisUnits).map(([name, value]) => [`POCKET_RELATIVE_AXIS_${constantName(name)}`, value])),
    ...Object.fromEntries(Object.entries(TEXT_EVENT_KINDS).map(([name, value]) => [`POCKET_TEXT_${name}`, value])),
    ...Object.fromEntries(Object.entries(MotionLevel).map(([name, value]) => [`POCKET_MOTION_LEVEL_${constantName(name)}`, value])),
    ...Object.fromEntries(Object.entries(MotionQuality).map(([name, value]) => [`POCKET_MOTION_QUALITY_${constantName(name)}`, value])),
    ...Object.fromEntries(Object.entries(MotionReferenceFrame).map(([name, value]) => [`POCKET_MOTION_REFERENCE_${constantName(name)}`, value])),
    ...Object.fromEntries(Object.entries(MOTION_VALUES).map(([name, value]) => [`POCKET_MOTION_VALUE_${constantName(name)}`, value.id]))
  };

  // framework/src/text-input.ts
  var hasTextInput = hasFeature("input.text");
  // framework/src/components-vue-vapor.ts
  var NO_FALLTHROUGH = {
    inheritAttrs: false
  };
  var definePocketVueComponent = Ug;
  var insertVaporBlock2 = Z;
  function valueOf(value) {
    return typeof value === "function" ? value() : value;
  }
  function callbackOf(value) {
    if (typeof value !== "function")
      return;
    return (...args) => {
      const resolved = value(...args);
      return typeof resolved === "function" ? resolved(...args) : resolved;
    };
  }
  function booleanOption(value) {
    const resolved = valueOf(value);
    return resolved === "" ? true : typeof resolved === "boolean" ? resolved : undefined;
  }
  function assignRef(refValue, node) {
    const ref = refValue;
    if (!ref)
      return;
    if (typeof ref === "function") {
      const resolved = ref(node);
      if (typeof resolved === "function")
        resolved(node);
    } else {
      ref.current = node;
    }
  }
  function slotDefault(slots, ...args) {
    return withNativeTextDocument(() => {
      if (typeof slots === "function")
        return slots(...args);
      return slots?.default?.(...args);
    });
  }
  function withNativeTextDocument(fn) {
    const g = globalThis;
    const doc = g.__pocketDocument ?? g.document;
    if (!doc)
      return fn();
    const prevCreateTextNode = doc.createTextNode;
    const prevCreateComment = doc.createComment;
    try {
      doc.createTextNode = (value = "") => createTextNode(String(value));
      doc.createComment = (value = "") => createCommentNode(String(value));
      return fn();
    } finally {
      if (prevCreateTextNode)
        doc.createTextNode = prevCreateTextNode;
      else
        delete doc.createTextNode;
      if (prevCreateComment)
        doc.createComment = prevCreateComment;
      else
        delete doc.createComment;
    }
  }
  function normalizeVaporBlock2(block) {
    while (typeof block === "function" && block.length === 0) {
      block = withNativeTextDocument(() => block());
    }
    if (block == null || typeof block === "boolean")
      return null;
    if (!Array.isArray(block))
      return block;
    const out = [];
    for (const child of block) {
      const normalized = normalizeVaporBlock2(child);
      if (Array.isArray(normalized))
        out.push(...normalized);
      else if (normalized != null)
        out.push(normalized);
    }
    return out.length > 0 ? out : null;
  }
  function defaultBlock(slots, ...args) {
    return normalizeVaporBlock2(slotDefault(slots, ...args));
  }
  function normalizeClassValue(value) {
    const resolved = valueOf(value);
    if (resolved && typeof resolved === "object" && !Array.isArray(resolved)) {
      return Object.entries(resolved).filter(([, active]) => !!valueOf(active)).map(([name]) => name).join(" ");
    }
    if (!Array.isArray(resolved))
      return resolved;
    const parts = resolved.map((part) => normalizeClassValue(part)).filter((part) => typeof part === "string" && part.length > 0);
    return parts.join(" ");
  }
  function normalizeStyleValue(value) {
    const resolved = valueOf(value);
    if (!Array.isArray(resolved))
      return resolved;
    const out = {};
    for (const part of resolved) {
      const normalized = normalizeStyleValue(part);
      if (normalized && typeof normalized === "object" && !Array.isArray(normalized)) {
        Object.assign(out, normalized);
      }
    }
    return out;
  }
  function cleanProps(props, omit) {
    const out = {};
    for (const rawKey of Object.keys(props)) {
      const key = rawKey === "debug-name" ? "debugName" : rawKey === "node-ref" ? "nodeRef" : rawKey;
      if (omit.has(rawKey) || omit.has(key))
        continue;
      const rawValue = props[rawKey];
      if (key === "class" || key === "className")
        out[key] = normalizeClassValue(rawValue);
      else if (key === "style")
        out[key] = normalizeStyleValue(rawValue);
      else if (key === "onPress" || key === "on:press")
        out[key] = callbackOf(rawValue);
      else if (key === "focusable") {
        const resolved = valueOf(rawValue);
        out[key] = resolved === "" ? true : resolved;
      } else
        out[key] = valueOf(rawValue);
    }
    if (out.class == null && out.className != null)
      out.class = out.className;
    delete out.className;
    return out;
  }
  function cleanExtraProps(props) {
    const out = {};
    for (const key of Object.keys(props)) {
      if (key === "class" || key === "className")
        out[key] = normalizeClassValue(props[key]);
      else if (key === "style")
        out[key] = normalizeStyleValue(props[key]);
      else
        out[key] = props[key];
    }
    if (out.class == null && out.className != null)
      out.class = out.className;
    delete out.className;
    return out;
  }
  function insertBlock(block, parent) {
    const normalized = normalizeVaporBlock2(block);
    if (normalized)
      insertVaporBlock2(normalized, parent);
  }
  function mountChildren(node, slots) {
    insertBlock(slotDefault(slots), node);
  }
  function createPrimitiveNode(tag, rawProps, slots, opts = {}) {
    const node = createElement(tag);
    opts.onNode?.(node);
    mountChildren(node, slots);
    const omit = new Set(["children", "key", "ref", "nodeRef", "node-ref", ...opts.omit ?? []]);
    let prev = {};
    const apply = () => {
      const extra = typeof opts.extra === "function" ? opts.extra() : opts.extra ?? {};
      const next = {
        ...cleanProps(rawProps, omit),
        ...cleanExtraProps(extra)
      };
      for (const key of Object.keys(next))
        setProp(node, key, next[key], prev[key]);
      for (const key of Object.keys(prev)) {
        if (!(key in next))
          setProp(node, key, undefined, prev[key]);
      }
      prev = next;
      assignRef(rawProps.nodeRef ?? rawProps["node-ref"] ?? rawProps.ref, node);
    };
    ii(apply);
    return node;
  }
  function primitive(tag) {
    return definePocketVueComponent((_props, {
      attrs,
      slots
    }) => createPrimitiveNode(tag, attrs, slots), NO_FALLTHROUGH);
  }
  var View = primitive("view");
  var Text2 = primitive("text");
  var Image = primitive("image");
  var Sprite = primitive("image");
  function resolveActive(active) {
    const resolved = valueOf(active);
    return typeof resolved === "function" ? !!resolved() : resolved === "" ? true : resolved ?? true;
  }
  var Screen = definePocketVueComponent((_props, {
    attrs,
    slots
  }) => createPrimitiveNode("view", attrs, slots, {
    extra: () => ({
      class: attrs.class ?? "relative flex-col w-full h-full bg-slate-50 overflow-hidden"
    })
  }), NO_FALLTHROUGH);
  var Focusable = definePocketVueComponent((_props, {
    attrs,
    slots
  }) => createPrimitiveNode("view", attrs, slots, {
    extra: {
      focusable: true
    }
  }), NO_FALLTHROUGH);
  var FocusScope = definePocketVueComponent((_props, {
    attrs,
    slots
  }) => {
    let root;
    const node = createPrimitiveNode("view", attrs, slots, {
      omit: ["active", "autoFocus", "restoreFocus"],
      onNode(next) {
        root = next;
      }
    });
    ii((registerCleanup) => {
      if (!root || !resolveActive(attrs.active))
        return;
      const dispose = pushFocusScope(root, {
        autoFocus: booleanOption(attrs.autoFocus),
        restoreFocus: booleanOption(attrs.restoreFocus)
      });
      registerCleanup(dispose);
    });
    return node;
  }, NO_FALLTHROUGH);
  var FocusGrid = definePocketVueComponent((_props, {
    attrs,
    slots
  }) => {
    let root;
    const node = createPrimitiveNode("view", attrs, slots, {
      omit: ["active", "columns", "wrap"],
      onNode(next) {
        root = next;
      }
    });
    ii((registerCleanup) => {
      if (!root || !resolveActive(attrs.active))
        return;
      const dispose = pushFocusGrid(root, {
        columns: valueOf(attrs.columns),
        wrap: booleanOption(attrs.wrap)
      });
      registerCleanup(dispose);
    });
    return node;
  }, NO_FALLTHROUGH);
  function inputPlacement(name) {
    const marker = createCommentNode(name);
    setProp(marker, "style", {
      display: ENUMS.Display.None
    }, undefined);
    return marker;
  }
  function inputBlock(marker, slots) {
    const children = defaultBlock(slots);
    return children == null ? marker : Array.isArray(children) ? [marker, ...children] : [marker, children];
  }
  var ActionHandler = definePocketVueComponent((_props, {
    attrs,
    slots
  }) => {
    const marker = inputPlacement("action");
    onButtonEvents(valueOf(attrs.button), () => ({
      onPress: callbackOf(attrs.onPress),
      onHold: callbackOf(attrs.onHold),
      onRelease: callbackOf(attrs.onRelease),
      holdMs: valueOf(attrs.holdMs ?? attrs["hold-ms"]),
      repeatMs: valueOf(attrs.repeatMs ?? attrs["repeat-ms"])
    }), {
      allowWhenBlocked: booleanOption(attrs.allowWhenBlocked),
      active: () => resolveActive(attrs.active),
      latched: booleanOption(attrs.latched)
    }, marker);
    return inputBlock(marker, slots);
  }, NO_FALLTHROUGH);
  var AxisHandler = definePocketVueComponent((_props, {
    attrs,
    slots
  }) => {
    const marker = inputPlacement("axis");
    const name = valueOf(attrs.axis);
    if (!(name in MICROTS_RELATIVE_AXES))
      throw new Error(`Unknown relative axis ${String(name)}`);
    onAxisDelta(MICROTS_RELATIVE_AXES[name], (delta) => callbackOf(attrs.onDelta)?.(delta), {
      active: () => resolveActive(attrs.active)
    }, marker);
    return inputBlock(marker, slots);
  }, NO_FALLTHROUGH);
  var MotionHandler = definePocketVueComponent((_props, {
    attrs,
    slots
  }) => {
    const marker = inputPlacement("motion");
    const minQuality = valueOf(attrs.minQuality ?? attrs["min-quality"]);
    onMotion(valueOf(attrs.value), (...payload) => callbackOf(attrs.onUpdate)?.(...payload), {
      active: () => resolveActive(attrs.active),
      minQuality: minQuality ?? MOTION_DEFAULT_MIN_QUALITY
    }, marker);
    return inputBlock(marker, slots);
  }, NO_FALLTHROUGH);
  function createPortalRoot() {
    const marker = createCommentNode("portal");
    const host = createElement("view");
    setProp(host, "style", {
      width: SCREEN_W,
      height: SCREEN_H,
      posType: ENUMS.PosType.Absolute,
      insetT: 0,
      insetR: 0,
      insetB: 0,
      insetL: 0,
      zIndex: 1000,
      hitPass: 1
    }, undefined);
    insertNode(getOverlayRoot(), host);
    return {
      marker,
      host,
      root: createRenderRoot(host)
    };
  }
  var Portal = definePocketVueComponent((_props, {
    slots
  }) => {
    const state = createPortalRoot();
    ii(() => {
      state.root.update(defaultBlock(slots));
    });
    Vn(() => {
      state.root.dispose();
      if (state.host.parent)
        detachNode(state.host.parent, state.host);
    });
    return state.marker;
  }, NO_FALLTHROUGH);
  var AuxiliarySurface = definePocketVueComponent((_props, {
    slots
  }) => {
    const surface = getAuxiliarySurfaceRoots();
    const marker = createCommentNode("auxiliary-surface");
    const host = createElement("view");
    setProp(host, "style", {
      width: surface.viewport.width,
      height: surface.viewport.height,
      overflow: ENUMS.Overflow.Hidden
    }, undefined);
    insertNode(surface.app, host);
    const root = createRenderRoot(host);
    ii(() => root.update(defaultBlock(slots)));
    Vn(() => {
      root.dispose();
      if (host.parent)
        detachNode(host.parent, host);
    });
    return marker;
  }, NO_FALLTHROUGH);
  var AuxiliaryPortal = definePocketVueComponent((_props, {
    slots
  }) => {
    const surface = getAuxiliarySurfaceRoots();
    const marker = createCommentNode("auxiliary-portal");
    const host = createElement("view");
    setProp(host, "style", {
      width: surface.viewport.width,
      height: surface.viewport.height,
      posType: ENUMS.PosType.Absolute,
      insetT: 0,
      insetR: 0,
      insetB: 0,
      insetL: 0,
      hitPass: 1
    }, undefined);
    insertNode(surface.overlay, host);
    const root = createRenderRoot(host);
    ii(() => root.update(defaultBlock(slots)));
    Vn(() => {
      root.dispose();
      if (host.parent)
        detachNode(host.parent, host);
    });
    return marker;
  }, NO_FALLTHROUGH);
  var Modal = definePocketVueComponent((_props, {
    attrs,
    slots
  }) => {
    const state = createPortalRoot();
    const frame = createElement("view");
    const backdrop = createElement("view");
    const panel = createElement("view");
    let unblockButtons;
    setProp(frame, "class", attrs.class ?? "absolute inset-0 z-50 flex-col items-center justify-center", undefined);
    setProp(backdrop, "class", "absolute inset-0 bg-slate-950", undefined);
    setProp(backdrop, "style", {
      opacity: 0
    }, undefined);
    setProp(panel, "class", attrs.panelClass ?? "flex-col gap-2 w-[328] p-3 rounded-xl shadow-lg bg-white border-slate-200", undefined);
    setProp(panel, "style", {
      opacity: 0,
      translateY: 0,
      scale: 1
    }, undefined);
    insertNode(frame, backdrop);
    insertNode(frame, panel);
    state.root.update(frame);
    insertBlock(slotDefault(slots), panel);
    ii((registerCleanup) => {
      const visible = resolveActive(attrs.open);
      if (visible && !unblockButtons) {
        unblockButtons = pushButtonHandlerBlock();
      } else if (!visible && unblockButtons) {
        unblockButtons();
        unblockButtons = undefined;
      }
      setProp(backdrop, "style", {
        opacity: visible ? 0.62 : 0
      }, undefined);
      setProp(panel, "style", {
        opacity: visible ? 1 : 0,
        translateY: 0,
        scale: 1
      }, undefined);
      registerCleanup(() => unblockButtons?.());
    });
    Vn(() => {
      unblockButtons?.();
      state.root.dispose();
      if (state.host.parent)
        detachNode(state.host.parent, state.host);
    });
    return state.marker;
  }, NO_FALLTHROUGH);
  var ActionBar = definePocketVueComponent((_props, {
    attrs,
    slots
  }) => {
    const state = createPortalRoot();
    const bar = createPrimitiveNode("view", attrs, slots, {
      extra: () => ({
        class: attrs.class ?? "absolute left-3 right-3 bottom-3 flex-row items-center justify-between px-2 py-1 rounded-lg shadow-md bg-white border-slate-200"
      })
    });
    state.root.update(bar);
    Vn(() => {
      state.root.dispose();
      if (state.host.parent)
        detachNode(state.host.parent, state.host);
    });
    return state.marker;
  }, NO_FALLTHROUGH);
  var Grid = definePocketVueComponent((_props, {
    attrs,
    slots
  }) => {
    let root;
    const hasColumns = attrs.columns != null;
    const node = createPrimitiveNode("view", attrs, slots, {
      omit: ["active", "columns", "wrap", "gap"],
      onNode(next) {
        root = next;
      },
      extra: () => {
        const style = attrs.gap != null ? {
          ...normalizeStyleValue(attrs.style) ?? {},
          gap: valueOf(attrs.gap)
        } : normalizeStyleValue(attrs.style);
        return {
          class: attrs.class ?? "flex-row flex-wrap",
          style
        };
      }
    });
    if (hasColumns) {
      ii((registerCleanup) => {
        if (!root || !resolveActive(attrs.active))
          return;
        const dispose = pushFocusGrid(root, {
          columns: valueOf(attrs.columns),
          wrap: booleanOption(attrs.wrap)
        });
        registerCleanup(dispose);
      });
    }
    return node;
  }, NO_FALLTHROUGH);
  var Lazy = definePocketVueComponent((_props, {
    attrs,
    slots
  }) => {
    const reveal = Math.max(0, Math.floor(valueOf(attrs.reveal) ?? 0));
    const ready = dn(reveal === 0);
    let elapsed = 0;
    const root = createPrimitiveNode("view", attrs, undefined, {
      omit: ["when", "reveal", "fallback", "children"],
      extra: () => attrs.class ? {} : {
        style: {
          grow: 1,
          width: SCREEN_W,
          flexDir: ENUMS.FlexDir.Col,
          justify: ENUMS.Justify.Center,
          align: ENUMS.Align.Center
        }
      }
    });
    const renderRoot = createRenderRoot(root);
    const active = () => resolveActive(attrs.when);
    let renderedState;
    const renderLazy = () => {
      const nextState = !active() ? "hidden" : ready.value ? "ready" : "fallback";
      if (nextState === renderedState)
        return;
      renderedState = nextState;
      if (nextState === "hidden") {
        renderRoot.update(null);
        return;
      }
      if (nextState === "fallback") {
        const fallback = attrs.fallback;
        renderRoot.update(typeof fallback === "function" ? fallback() : fallback);
        return;
      }
      renderRoot.update(slotDefault(slots));
    };
    if (reveal > 0) {
      onFrame(() => {
        if (!ready.value && active()) {
          if (++elapsed >= reveal)
            ready.value = true;
        }
        renderLazy();
      });
    } else {
      onFrame(renderLazy);
    }
    renderLazy();
    Vn(() => renderRoot.dispose());
    return root;
  }, NO_FALLTHROUGH);
  var Gallery = definePocketVueComponent((_props, {
    attrs
  }) => {
    const count = () => Math.max(0, Math.floor(valueOf(attrs.count) ?? 0));
    const page = () => Math.max(0, Math.floor(valueOf(attrs.page) ?? 0));
    const win = () => Math.max(0, Math.floor(valueOf(attrs.window) ?? 1));
    const dur = () => valueOf(attrs.duration) ?? 300;
    const easing = () => valueOf(attrs.easing) ?? "out";
    const renderPage = () => callbackOf(attrs.renderPage);
    const onPageChange = () => callbackOf(attrs.onPageChange);
    const clampPage = (n) => booleanOption(attrs.wrap) ? (n % count() + count()) % count() : Math.max(0, Math.min(count() - 1, n));
    let currentPage = page();
    const go = (delta) => {
      const next = clampPage(currentPage + delta);
      if (next === currentPage)
        return;
      currentPage = next;
      renderCurrent(currentPage, true);
      onPageChange()?.(next);
    };
    if (attrs.bindTriggers !== false) {
      onButtonPress(BTN.LTRIGGER, () => go(-1));
      onButtonPress(BTN.RTRIGGER, () => go(1));
    }
    const viewport = createElement("view");
    const strip = createElement("view");
    const cells = [];
    const roots = [];
    if (attrs.class) {
      setProp(viewport, "class", attrs.class, undefined);
    } else {
      setProp(viewport, "style", {
        width: SCREEN_W,
        height: SCREEN_H,
        overflow: ENUMS.Overflow.Hidden
      }, undefined);
    }
    setProp(strip, "style", {
      width: SCREEN_W,
      height: SCREEN_H,
      translateX: -currentPage * SCREEN_W
    }, undefined);
    insertNode(viewport, strip);
    for (let i = 0;i < count(); i++) {
      const cell = createElement("view");
      setProp(cell, "style", {
        posType: ENUMS.PosType.Absolute,
        insetT: 0,
        insetR: 0,
        insetB: 0,
        insetL: 0,
        translateX: i * SCREEN_W
      }, undefined);
      insertNode(strip, cell);
      cells.push(cell);
      roots.push(createRenderRoot(cell));
    }
    const renderCurrent = (current, animated) => {
      if (animated) {
        animate(strip, "translateX", -current * SCREEN_W, {
          dur: dur(),
          easing: easing()
        });
      } else {
        setProp(strip, "style", {
          width: SCREEN_W,
          height: SCREEN_H,
          translateX: -current * SCREEN_W
        }, undefined);
      }
      const render = renderPage();
      for (let i = 0;i < cells.length; i++) {
        roots[i].update(render && Math.abs(i - current) <= win() ? render(i) : null);
      }
    };
    renderCurrent(currentPage, false);
    onFrame(() => {
      const externalPage = page();
      if (externalPage === currentPage)
        return;
      currentPage = externalPage;
      renderCurrent(currentPage, true);
    });
    Vn(() => roots.forEach((root) => root.dispose()));
    return viewport;
  }, NO_FALLTHROUGH);
  // framework/src/kinetics-core.ts
  var perTick = (at60) => TICKS_PER_SECOND === 60 ? at60 : at60 ** (60 / TICKS_PER_SECOND);
  var DECAY_NORMAL = perTick(0.9672);
  var DECAY_FAST = perTick(0.846);
  var FLING_MIN_V = 4;
  var RUBBER_COEFF = 0.55;
  var DEFAULT_OVERSCROLL = 48;
  var SPRING_K = 170;
  var SPRING_C = 26;
  var SPRING_SETTLE_DIST = 0.5;
  var SPRING_SETTLE_V = 8;
  var CHASE_RATE = 0.3;
  var CHASE_SNAP = 0.6;
  var TICK_DT = 1 / TICKS_PER_SECOND;
  function rubber(x, d, cap) {
    if (cap <= 0)
      return 0;
    const r = (1 - 1 / (x * RUBBER_COEFF / d + 1)) * d;
    return r < cap ? r : cap;
  }
  function rubberInv(e, d) {
    return d * e / (RUBBER_COEFF * (d - e));
  }
  function createScrollerWith(cell, opts) {
    const extent = opts.extent ?? (() => SCREEN_H);
    const overscroll = opts.overscroll ?? DEFAULT_OVERSCROLL;
    const decay = opts.decay === "fast" ? DECAY_FAST : DECAY_NORMAL;
    const [offset, setOffset] = cell(opts.initial ?? 0);
    let pos = opts.initial ?? 0;
    let state = "idle";
    let v = 0;
    let dragPos = 0;
    let target = 0;
    let springBound = 0;
    let tweenFrom = 0;
    let tweenTo = 0;
    let tweenFrames = 1;
    let tweenAt = 0;
    function emit(p) {
      if (p !== pos) {
        pos = p;
        setOffset(p);
      }
    }
    function settle(p) {
      const r = Math.round(p * 64) / 64;
      emit(r);
      v = 0;
      state = "idle";
      opts.onSettle?.(r);
    }
    function clampRange(x) {
      const m = opts.max();
      return x < 0 ? 0 : x > m ? m : x;
    }
    function displayedFromDrag() {
      const m = opts.max();
      if (dragPos < 0)
        return -rubber(-dragPos, extent(), overscroll);
      if (dragPos > m)
        return m + rubber(dragPos - m, extent(), overscroll);
      return dragPos;
    }
    function startTween(to, durMs) {
      tweenFrom = pos;
      tweenTo = clampRange(to);
      tweenFrames = Math.max(1, Math.round(durMs * simulationHz() / 1000));
      tweenAt = 0;
      state = tweenTo === pos ? "idle" : "tween";
    }
    function projectFling(v0) {
      return pos + v0 * TICK_DT * decay / (1 - decay);
    }
    return {
      offset,
      velocity: () => v,
      state: () => state,
      beginDrag() {
        const m = opts.max();
        v = 0;
        state = "tracking";
        if (pos < 0)
          dragPos = -rubberInv(-pos, extent());
        else if (pos > m)
          dragPos = m + rubberInv(pos - m, extent());
        else
          dragPos = pos;
      },
      drag(deltaPx) {
        if (state !== "tracking")
          this.beginDrag();
        dragPos += deltaPx;
        emit(displayedFromDrag());
      },
      endDrag(releaseVelocity) {
        if (state !== "tracking")
          return;
        const m = opts.max();
        if (pos < 0 || pos > m) {
          springBound = pos < 0 ? 0 : m;
          v = releaseVelocity;
          state = "spring";
          return;
        }
        if (opts.snap) {
          const to = opts.snap(projectFling(releaseVelocity), releaseVelocity);
          const dist = to - pos;
          const durMs = Math.min(450, Math.max(150, 150 + (dist < 0 ? -dist : dist) * 0.6));
          startTween(to, durMs);
          return;
        }
        if (releaseVelocity > FLING_MIN_V || releaseVelocity < -FLING_MIN_V) {
          v = releaseVelocity;
          state = "fling";
          return;
        }
        settle(pos);
      },
      scrollTo(to, o) {
        if (o && "immediate" in o && o.immediate) {
          v = 0;
          state = "idle";
          emit(clampRange(to));
          return;
        }
        startTween(to, o?.durMs ?? 200);
      },
      scrollBy(delta, o) {
        const base = state === "tween" ? tweenTo : state === "chase" ? target : pos;
        this.scrollTo(base + delta, o);
      },
      stop() {
        v = 0;
        state = "idle";
      },
      nudge(delta) {
        const base = state === "chase" ? target : pos;
        this.chaseTo(base + delta);
      },
      chaseTo(to) {
        target = clampRange(to);
        if (state !== "chase" && target === pos)
          return;
        v = 0;
        state = "chase";
      },
      rebase(delta) {
        dragPos += delta;
        target += delta;
        springBound += delta;
        tweenFrom += delta;
        tweenTo += delta;
        emit(pos + delta);
      },
      intent() {
        return state === "chase" ? target : state === "tween" ? tweenTo : pos;
      },
      isAtEnd(slackPx = 1) {
        return this.intent() >= opts.max() - slackPx;
      },
      projectFling,
      step() {
        if (state === "idle" || state === "tracking")
          return;
        if (state === "chase") {
          target = clampRange(target);
          const d = target - pos;
          if (d === 0 || d < CHASE_SNAP && d > -CHASE_SNAP) {
            emit(target);
            state = "idle";
            opts.onSettle?.(pos);
            return;
          }
          emit(pos + d * CHASE_RATE);
          return;
        }
        if (state === "tween") {
          tweenAt++;
          if (tweenAt >= tweenFrames) {
            emit(tweenTo);
            state = "idle";
            v = 0;
            opts.onSettle?.(pos);
            return;
          }
          const t = tweenAt / tweenFrames;
          const inv = 1 - t;
          const eased = 1 - inv * inv * inv;
          emit(tweenFrom + (tweenTo - tweenFrom) * eased);
          return;
        }
        let p = pos;
        const ticks = ticksPerFrame();
        for (let i = 0;i < ticks; i++) {
          if (state === "fling") {
            v *= decay;
            p += v * TICK_DT;
            const m = opts.max();
            if (p < 0 || p > m) {
              springBound = p < 0 ? 0 : m;
              state = "spring";
              continue;
            }
            if (v < FLING_MIN_V && v > -FLING_MIN_V) {
              settle(p);
              return;
            }
          } else {
            const b = clampRange(springBound);
            const a = SPRING_K * (b - p) - SPRING_C * v;
            v += a * TICK_DT;
            p += v * TICK_DT;
            const dist = b - p;
            if (dist < SPRING_SETTLE_DIST && dist > -SPRING_SETTLE_DIST && v < SPRING_SETTLE_V && v > -SPRING_SETTLE_V) {
              settle(b);
              return;
            }
          }
        }
        emit(p);
      }
    };
  }

  // framework/src/kinetics.vue-vapor.ts
  function createScroller(opts) {
    return createScrollerWith((initial) => {
      const cell = dn(initial);
      return [() => cell.value, (next) => cell.value = next];
    }, opts);
  }

  // apps/clear/model.ts
  var MAX_TODOS = 20;
  var nextId2 = 1;
  function makeTodo(text, done = false) {
    return {
      id: nextId2++,
      text,
      done
    };
  }
  function makeList(title, texts) {
    return {
      id: nextId2++,
      title,
      todos: texts.map((text) => makeTodo(text))
    };
  }
  function ordered(list) {
    const pending = [];
    const done = [];
    for (const todo of list.todos)
      (todo.done ? done : pending).push(todo);
    return pending.concat(done);
  }
  function pendingCount(list) {
    let count = 0;
    for (const todo of list.todos)
      if (!todo.done)
        count += 1;
    return count;
  }
  function insertTodo(list, index, text) {
    if (list.todos.length >= MAX_TODOS)
      return null;
    const todo = makeTodo(text);
    let seen = 0;
    for (let i = 0;i < list.todos.length; i += 1) {
      if (list.todos[i].done)
        continue;
      if (seen === index) {
        list.todos.splice(i, 0, todo);
        return todo;
      }
      seen += 1;
    }
    list.todos.push(todo);
    return todo;
  }
  function removeTodo(list, todo) {
    const i = list.todos.indexOf(todo);
    if (i >= 0)
      list.todos.splice(i, 1);
  }
  function setDone(list, todo, done) {
    removeTodo(list, todo);
    todo.done = done;
    list.todos.push(todo);
  }
  function movePending(list, from, to) {
    const pending = ordered(list).filter((todo) => !todo.done);
    if (from < 0 || from >= pending.length || to < 0 || to >= pending.length || from === to)
      return;
    const todo = pending[from];
    removeTodo(list, todo);
    pending.splice(from, 1);
    pending.splice(to, 0, todo);
    const done = list.todos.filter((t) => t.done);
    list.todos = pending.concat(done);
  }
  function clearDone(list) {
    const before = list.todos.length;
    list.todos = list.todos.filter((todo) => !todo.done);
    return before - list.todos.length;
  }
  function seedLists() {
    return [makeList("How to Use", ["Swipe right to complete", "Swipe left to delete", "Tap to edit", "Long tap to reorder", "Pull down to create new item", "Or tap in empty space below", "Pull down more to go back", "Pull up to clear", "Pinch two rows apart to insert"]), makeList("This is a demo", ["About HTML5", "Walk the dog", "Read Node.js book", "Make a game", "Make a CMS", "Wanna fork?", "Fork me yo", "Yeah", "I've run out of stuff", "OK Test", "Moar test", "Moar test", "Moar test", "Moar test"]), makeList("PocketJS + Vue Vapor", ["Tribute to @evanyou", "clear.evanyou.me"]), makeList("Test", ["Test"]), makeList("Test", ["Test"]), makeList("Test", []), makeList("Test", []), makeList("Test", []), makeList("Test", []), makeList("Test", []), makeList("Test", ["Test"])];
  }

  // apps/clear/palette.ts
  var TODO_H = 354;
  var TODO_S = 100;
  var TODO_L = 46;
  var TODO_STEP_H = 7;
  var TODO_STEP_L = 2;
  var TODO_SPAN = 7;
  var LIST_H = 212;
  var LIST_S = 93;
  var LIST_L = 53;
  var LIST_STEP_H = -2.5;
  var LIST_STEP_S = 1;
  var LIST_STEP_L = 2.5;
  var LIST_SPAN = 5;
  var GRAD_L = 2;
  var DONE_FROM = "#0c0c0c";
  var DONE_TO = "#000000";
  var DONE_TEXT = "#666666";
  var GREEN_FROM = "#00b236";
  var GREEN_TO = "#009e30";
  function hex2(value) {
    const v = Math.max(0, Math.min(255, Math.round(value)));
    return (v < 16 ? "0" : "") + v.toString(16);
  }
  function hsl(h, s, l) {
    const hue = (h % 360 + 360) % 360;
    const sat = Math.max(0, Math.min(100, s)) / 100;
    const lig = Math.max(0, Math.min(100, l)) / 100;
    const c = (1 - Math.abs(2 * lig - 1)) * sat;
    const x = c * (1 - Math.abs(hue / 60 % 2 - 1));
    const m = lig - c / 2;
    let r = 0;
    let g = 0;
    let b = 0;
    if (hue < 60)
      [r, g, b] = [c, x, 0];
    else if (hue < 120)
      [r, g, b] = [x, c, 0];
    else if (hue < 180)
      [r, g, b] = [0, c, x];
    else if (hue < 240)
      [r, g, b] = [0, x, c];
    else if (hue < 300)
      [r, g, b] = [x, 0, c];
    else
      [r, g, b] = [c, 0, x];
    return `#${hex2((r + m) * 255)}${hex2((g + m) * 255)}${hex2((b + m) * 255)}`;
  }
  function todoRowColors(order, pendingRows) {
    let stepH = TODO_STEP_H;
    let stepL = TODO_STEP_L;
    if (pendingRows > TODO_SPAN) {
      stepH = TODO_STEP_H * TODO_SPAN / pendingRows;
      stepL = TODO_STEP_L * TODO_SPAN / pendingRows;
    }
    const h = TODO_H + order * stepH;
    const s = order ? TODO_S - 10 : TODO_S;
    const l = TODO_L + order * stepL;
    return [hsl(h, s, l + GRAD_L), hsl(h, s, l - GRAD_L)];
  }
  function listRowColors(order, rows) {
    let stepH = LIST_STEP_H;
    let stepS = LIST_STEP_S;
    let stepL = LIST_STEP_L;
    if (rows > LIST_SPAN) {
      stepH = LIST_STEP_H * LIST_SPAN / rows;
      stepS = LIST_STEP_S * LIST_SPAN / rows;
      stepL = LIST_STEP_L * LIST_SPAN / rows;
    }
    const h = LIST_H + order * stepH;
    const s = Math.min(100, LIST_S + order * stepS);
    const l = Math.min(100, LIST_L + order * stepL);
    return [hsl(h, s, l + GRAD_L), hsl(h, s, l - GRAD_L)];
  }

  // apps/clear/metrics.ts
  var viewport = (() => {
    try {
      return hostViewport(detectHost().ops);
    } catch {
      return null;
    }
  })();
  var SCREEN_W2 = viewport?.w ?? 320;
  var SCREEN_H2 = viewport?.h ?? 480;
  var ROW_H = 62;
  var PULL_CREATE = ROW_H;
  var PULL_BACK = ROW_H * 2;
  var PULL_CLEAR = ROW_H * 2;
  var OVERSCROLL = 160;
  var SWIPE_COMMIT = ROW_H;
  var PINCH_COMMIT = 30;
  var SWITCH_MS = 300;

  // contracts/spec/text.ts
  var TEXT = Object.freeze({
    rasterizerRevision: 1,
    maxCodeUnits: 256,
    maxGlyphs: 96,
    maxRasterSize: 48,
    maxWidth: 64,
    maxHeight: 128,
    maxPixels: 8192
  });

  // framework/src/resource-state.ts
  var PENDING2 = Object.freeze({
    status: "pending"
  });
  var pending6 = () => PENDING2;
  var ready = (value) => ({
    status: "ready",
    value
  });
  var failed = (error) => ({
    status: "error",
    error
  });

  // framework/src/resource-cache.ts
  var positive = (n, name) => {
    if (!Number.isSafeInteger(n) || n < 1)
      throw new Error(`Invalid resource ${name}`);
    return n;
  };
  function createResourceScheduler(options) {
    for (const name of ["maxConcurrent", "startsPerFrame", "completionsPerFrame", "maxCollections"])
      positive(options[name], name);
    const collections = new Set;
    let frame = 0, order = 0, completionOrder = 0, active = 0, disposed = false, stepping = false;
    function createCache(config) {
      if (disposed || collections.size >= options.maxCollections)
        throw new Error("Resource collection budget exceeded");
      positive(config.maxEntries, "maxEntries");
      positive(config.maxCost, "maxCost");
      positive(config.maxResponseBytes, "maxResponseBytes");
      if (config.maxAgeFrames !== undefined)
        positive(config.maxAgeFrames, "maxAgeFrames");
      const retry = config.retry ?? {
        attempts: 3,
        delayFrames: 30,
        maxDelayFrames: 300
      };
      positive(retry.attempts, "attempts");
      positive(retry.delayFrames, "delayFrames");
      positive(retry.maxDelayFrames, "maxDelayFrames");
      const entries = new Map;
      let cost = 0, dead = false;
      const notify = (entry) => config.changed?.(entry.input);
      function stop(entry) {
        entry.generation++;
        if (entry.busy) {
          if (entry.charged)
            entry.attempts--;
          entry.charged = false;
          entry.busy = false;
          active--;
        }
        const cancel = entry.cancel;
        entry.cancel = undefined;
        entry.result = undefined;
        cancel?.();
      }
      function drop(entry) {
        stop(entry);
        entries.delete(entry.key);
        cost -= entry.cost;
        const state = entry.state;
        entry.state = pending6();
        notify(entry);
        if (state.status === "ready")
          config.dispose?.(state.value);
      }
      function clear() {
        for (const entry of entries.values())
          drop(entry);
      }
      function cancel() {
        for (const entry of entries.values())
          if (entry.busy) {
            stop(entry);
            notify(entry);
          }
      }
      function start(entry) {
        entry.busy = true;
        entry.stale = true;
        active++;
        const generation = ++entry.generation;
        try {
          const task = config.load(entry.input, (result) => {
            if (!dead && entry.busy && entry.generation === generation && !entry.result) {
              const bytes = result.ok ? typeof result.value === "string" ? result.value.length * 2 : result.value instanceof Uint8Array ? result.value.byteLength : Infinity : 0;
              entry.result = bytes <= config.maxResponseBytes ? result : {
                ok: false,
                error: "Resource response exceeds budget"
              };
              entry.resultOrder = completionOrder++;
            }
          });
          if (!task) {
            stop(entry);
            entry.declinedAt = frame;
            return false;
          }
          entry.cancel = task.cancel;
          entry.attempts++;
          entry.charged = true;
          notify(entry);
          return true;
        } catch (error) {
          entry.result = {
            ok: false,
            error
          };
          entry.resultOrder = completionOrder++;
          entry.attempts++;
          entry.charged = true;
          return true;
        }
      }
      function invalidateEntry(entry, dropValue) {
        stop(entry);
        entry.stale = true;
        entry.attempts = 0;
        entry.retryAt = 0;
        entry.error = undefined;
        const previous = entry.state;
        if (dropValue || previous.status === "error")
          entry.state = pending6();
        notify(entry);
        if (dropValue && previous.status === "ready")
          config.dispose?.(previous.value);
      }
      const collection = {
        candidate() {
          let chosen;
          for (const entry of entries.values()) {
            if (!entry.desired || entry.busy || entry.declinedAt === frame || entry.attempts >= retry.attempts || frame < entry.retryAt)
              continue;
            if (!entry.stale && entry.state.status === "ready" && (config.maxAgeFrames === undefined || frame - entry.loadedAt < config.maxAgeFrames))
              continue;
            if (!chosen || entry.priority < chosen.priority || entry.priority === chosen.priority && entry.order < chosen.order)
              chosen = entry;
          }
          return chosen && {
            priority: chosen.priority,
            order: chosen.order,
            start: () => start(chosen)
          };
        },
        speculative() {
          let worst;
          for (const entry of entries.values())
            if (entry.busy && !entry.pin && !entry.result && (!worst || entry.priority > worst.priority))
              worst = entry;
          return worst && {
            priority: worst.priority,
            cancel: () => {
              stop(worst);
              notify(worst);
            }
          };
        },
        completion() {
          let chosen;
          for (const entry of entries.values())
            if (entry.result && (!chosen || entry.resultOrder < chosen.resultOrder))
              chosen = entry;
          if (!chosen)
            return;
          const entry = chosen;
          return {
            order: entry.resultOrder,
            run() {
              const result = entry.result;
              entry.result = undefined;
              entry.cancel = undefined;
              entry.busy = false;
              entry.charged = false;
              active--;
              let next;
              try {
                if (!result.ok)
                  throw result.error;
                next = ready(config.materialize(result.value, entry.input));
              } catch (error) {
                entry.error = error;
                entry.stale = true;
                entry.retryAt = frame + Math.min(retry.maxDelayFrames, retry.delayFrames * 2 ** Math.min(20, entry.attempts - 1));
                if (entry.state.status !== "ready")
                  entry.state = failed(error);
                notify(entry);
                return;
              }
              const previous = entry.state;
              entry.state = next;
              entry.stale = false;
              entry.error = undefined;
              entry.attempts = 0;
              entry.loadedAt = frame;
              notify(entry);
              if (previous.status === "ready" && next.status === "ready" && previous.value !== next.value)
                config.dispose?.(previous.value);
            }
          };
        },
        cancel,
        dispose() {
          if (dead)
            return;
          dead = true;
          clear();
          collections.delete(collection);
        }
      };
      collections.add(collection);
      return {
        reconcile(demands) {
          if (dead)
            return;
          if (demands.length > config.maxEntries)
            throw new Error("Resource demand exceeds entry budget");
          const wanted = new Map;
          for (const demand of demands) {
            const key = config.key(demand.input);
            if (typeof key !== "string" || key.length > 1024 || !key.length || !Number.isFinite(demand.priority))
              throw new Error("Invalid resource identity or priority");
            const reserved = entries.get(key)?.cost ?? positive(config.cost(demand.input), "cost");
            const old = wanted.get(key);
            if (!old || demand.priority < old.priority)
              wanted.set(key, {
                ...demand,
                reserved,
                pin: !!(old?.pin || demand.pin)
              });
            else if (demand.pin)
              old.pin = true;
          }
          for (const entry of entries.values()) {
            const demand = wanted.get(entry.key);
            entry.desired = !!demand;
            entry.pin = !!demand?.pin;
            if (demand) {
              entry.priority = demand.priority;
              entry.touched = frame;
            } else if (entry.busy) {
              stop(entry);
              notify(entry);
            }
          }
          let admitted = 0;
          for (const [key, demand] of wanted) {
            if (entries.has(key)) {
              admitted++;
              continue;
            }
            const reserved = demand.reserved;
            if (reserved > config.maxCost)
              continue;
            while (entries.size >= config.maxEntries || cost + reserved > config.maxCost) {
              let victim;
              for (const candidate of entries.values()) {
                if (candidate.pin || candidate.desired && candidate.priority <= demand.priority)
                  continue;
                if (!victim || !candidate.desired && victim.desired || candidate.desired === victim.desired && (candidate.priority > victim.priority || candidate.priority === victim.priority && candidate.touched < victim.touched))
                  victim = candidate;
              }
              if (!victim)
                break;
              drop(victim);
            }
            if (entries.size >= config.maxEntries || cost + reserved > config.maxCost)
              continue;
            entries.set(key, {
              key,
              input: demand.input,
              cost: reserved,
              state: pending6(),
              stale: true,
              desired: true,
              pin: !!demand.pin,
              priority: demand.priority,
              touched: frame,
              order: order++,
              generation: 0,
              busy: false,
              attempts: 0,
              retryAt: 0,
              loadedAt: 0,
              declinedAt: -1,
              resultOrder: 0,
              charged: false
            });
            cost += reserved;
            admitted++;
          }
          return admitted;
        },
        state(input) {
          return entries.get(config.key(input))?.state ?? pending6();
        },
        snapshot(input) {
          const entry = entries.get(config.key(input));
          return entry ? {
            state: entry.state,
            stale: entry.stale,
            refreshing: entry.busy,
            error: entry.error
          } : {
            state: pending6(),
            stale: true,
            refreshing: false
          };
        },
        retryFailed(matches = () => true) {
          for (const entry of entries.values())
            if (matches(entry.input) && (entry.state.status === "error" || entry.error !== undefined || !entry.busy && entry.stale && entry.attempts > 0))
              invalidateEntry(entry, false);
        },
        invalidate(matches = () => true, dropValue = false) {
          for (const entry of entries.values())
            if (matches(entry.input))
              invalidateEntry(entry, dropValue);
        },
        cancel,
        clear,
        dispose: collection.dispose,
        stats: () => ({
          entries: entries.size,
          cost,
          ready: [...entries.values()].reduce((n, e) => n + (e.state.status === "ready" ? 1 : 0), 0)
        })
      };
    }
    return {
      createCache,
      step() {
        if (disposed || stepping)
          return;
        stepping = true;
        frame++;
        try {
          for (let n = 0;n < options.completionsPerFrame; n++) {
            let oldest;
            for (const collection of collections) {
              const candidate = collection.completion();
              if (candidate && (!oldest || candidate.order < oldest.order))
                oldest = candidate;
            }
            if (!oldest)
              break;
            oldest.run();
          }
          for (let n = 0;n < options.startsPerFrame; ) {
            let chosen;
            for (const collection of collections) {
              const candidate = collection.candidate();
              if (candidate && (!chosen || candidate.priority < chosen.priority || candidate.priority === chosen.priority && candidate.order < chosen.order))
                chosen = candidate;
            }
            if (!chosen)
              break;
            if (active >= options.maxConcurrent) {
              let worst;
              for (const collection of collections) {
                const candidate = collection.speculative();
                if (candidate && (!worst || candidate.priority > worst.priority))
                  worst = candidate;
              }
              if (!worst || worst.priority <= chosen.priority)
                break;
              worst.cancel();
            }
            if (options.available && !options.available())
              break;
            if (chosen.start())
              n++;
          }
        } finally {
          stepping = false;
        }
      },
      cancel() {
        for (const collection of collections)
          collection.cancel();
      },
      dispose() {
        if (disposed)
          return;
        disposed = true;
        for (const collection of collections)
          collection.dispose();
      },
      stats: () => ({
        frame,
        active,
        collections: collections.size
      })
    };
  }

  // framework/src/resource-offload.ts
  function offloadResource(client, method, payload) {
    return (input, complete) => {
      const id = client.request(method, payload(input), (result) => complete(result));
      return id ? {
        cancel: () => client.cancel(id)
      } : false;
    };
  }

  // contracts/spec/offload.ts
  var OFFLOAD = Object.freeze({
    version: 1,
    recordBytes: 4096,
    payloadChars: 2500,
    pending: 8,
    deliveriesPerFrame: 1,
    submissionsPerFrame: 2,
    timeoutFrames: 600,
    port: 8741
  });
  // framework/src/offload.ts
  function uploadCoverage(base64, width, height, foreground, colors) {
    return globalThis.offload?.uploadCoverage?.(base64, width, height, foreground, colors?.columns, colors?.palette);
  }
  function createOffloadClient(ops) {
    const pending = new Map;
    let nextId = 1, frame = 0, disposed = false;
    const finish = (id, result) => {
      const item = pending.get(id);
      if (!item)
        return;
      pending.delete(id);
      item.callback(result);
    };
    return {
      connected: () => !disposed && ops.session() > 0,
      session: () => disposed ? 0 : ops.session(),
      pending: () => pending.size,
      request(method, payload, callback) {
        if (disposed || pending.size >= OFFLOAD.pending)
          return 0;
        if (!/^[a-z][a-z0-9_.-]{0,63}$/.test(method))
          throw new Error("Invalid offload capability");
        if (typeof payload !== "string" || payload.length > OFFLOAD.payloadChars)
          throw new Error("Offload payload exceeds budget");
        const id = nextId++;
        const record = JSON.stringify({
          v: 1,
          id,
          method,
          payload
        });
        let bytes = 0;
        for (let i = 0;i < record.length; i++) {
          const c = record.charCodeAt(i);
          if (c >= 55296 && c <= 56319 && i + 1 < record.length) {
            bytes += 4;
            i++;
          } else
            bytes += c < 128 ? 1 : c < 2048 ? 2 : 3;
        }
        if (bytes > OFFLOAD.recordBytes)
          throw new Error("Offload record exceeds budget");
        pending.set(id, {
          record,
          callback,
          deadline: frame + OFFLOAD.timeoutFrames,
          sent: false,
          session: 0
        });
        return id;
      },
      cancel(id) {
        pending.delete(id);
      },
      step() {
        if (disposed)
          return;
        frame++;
        const session = ops.session();
        let delivered = false;
        const raw = ops.take();
        if (raw && raw.length <= OFFLOAD.recordBytes) {
          try {
            const reply = JSON.parse(raw);
            const item = pending.get(reply.id);
            if (item?.sent && item.session === session && session > 0) {
              delivered = true;
              finish(reply.id, typeof reply.payload === "string" && reply.payload.length <= OFFLOAD.payloadChars ? {
                ok: true,
                value: reply.payload
              } : {
                ok: false,
                error: typeof reply.error === "string" ? reply.error.slice(0, 160) : "Malformed reply"
              });
            }
          } catch {}
        }
        let submitted = 0;
        for (const [id, item] of pending) {
          if (!delivered && (frame >= item.deadline || item.sent && item.session !== session)) {
            delivered = true;
            finish(id, {
              ok: false,
              error: item.sent ? "Connection lost or request expired; outcome may be unknown" : "Provider unavailable"
            });
          } else if (!item.sent && session > 0 && submitted < OFFLOAD.submissionsPerFrame && ops.submit(item.record)) {
            item.sent = true;
            item.session = session;
            submitted++;
          }
        }
      },
      dispose() {
        disposed = true;
        pending.clear();
      }
    };
  }
  var client;
  var localClient;
  function offload(provider = "companion") {
    if (provider === "local" && localClient)
      return localClient;
    if (provider === "companion" && client)
      return client;
    const root = globalThis.offload;
    const ops = provider === "local" ? root?.local : root;
    if (!ops)
      throw new Error("Host does not implement io.offload");
    const next = createOffloadClient(ops);
    if (provider === "local")
      localClient = next;
    else
      client = next;
    registerServicePump(() => next.step());
    return next;
  }

  // framework/src/font-coverage.ts
  function createBakedFontCoverage() {
    const slots = new Map;
    return (scalar, slot) => {
      let coverage = slots.get(slot);
      if (!coverage) {
        coverage = new Set;
        const key = `ui:font.${slot}`;
        if (entries(key).includes(key)) {
          const header = new DataView(get(key, 0, FONT_HEADER_SIZE).buffer);
          const version = header.getUint16(4, true), count = header.getUint16(6, true);
          if (header.getUint32(0, true) === FONT_MAGIC && (version === 2 || version === 3) && header.getUint8(12) === slot) {
            const cmap = new DataView(get(key, FONT_HEADER_SIZE, FONT_HEADER_SIZE + count * FONT_CMAP_ENTRY_SIZE).buffer);
            for (let i = 0;i < count; i++) {
              const offset = i * FONT_CMAP_ENTRY_SIZE;
              if (cmap.getUint16(offset + 4, true) !== 0)
                coverage.add(cmap.getUint32(offset, true));
            }
          }
        }
        slots.set(slot, coverage);
      }
      return coverage.has(scalar.codePointAt(0));
    };
  }

  // framework/src/text.ts
  function createTextResources(options) {
    const local = options.local ?? ((scalar) => /^[\x20-\x7e]$/.test(scalar));
    const io = options.io, limit = options.maxGlyphs ?? TEXT.maxGlyphs;
    if (!Number.isInteger(limit) || limit < 1 || limit > TEXT.maxGlyphs)
      throw new Error("Invalid text cache budget");
    let face = "", session = 0, faceRequest = 0, facePending = false, retry = 0, dead = false;
    let demandsDirty = true;
    const owners = new Set;
    const key = (r) => `${r.face}/${r.size}/${r.density}/${+r.bold}/${r.text}`;
    const scheduler = createResourceScheduler({
      maxCollections: 1,
      maxConcurrent: 2,
      startsPerFrame: 1,
      completionsPerFrame: 1,
      available: () => io.session() > 0 && !facePending
    });
    const cache = scheduler.createCache({
      key,
      maxEntries: limit,
      maxCost: limit * TEXT.maxPixels * 4,
      maxResponseBytes: 7800,
      cost: () => TEXT.maxPixels * 4,
      load: offloadResource(io, "text.glyph", (r) => JSON.stringify(r)),
      materialize(raw, request) {
        const g = JSON.parse(raw);
        if (g.face !== request.face || !Number.isFinite(g.advance) || g.advance < 0 || g.advance > 64 || !Number.isFinite(g.xoff) || g.xoff < 0 || g.xoff > 32 || !Number.isInteger(g.width) || g.width < 4 || g.width > TEXT.maxWidth || g.width % 4 || !Number.isInteger(g.height) || g.height < 16 || g.height > TEXT.maxHeight || g.height & g.height - 1 || typeof g.mask !== "string" || g.mask.length !== Math.ceil(g.width * g.height / 12) * 4)
          throw new Error("Invalid glyph coverage");
        const handle = options.upload(g.mask, g.width, g.height);
        if (handle === undefined || handle <= 0)
          throw new Error("Glyph upload unavailable");
        const {
          mask,
          ...metrics
        } = g;
        return {
          ...metrics,
          handle,
          envelope: Math.max(8, 2 ** Math.ceil(Math.log2(g.width)))
        };
      },
      dispose: (g) => options.free(g.handle),
      changed: (request) => {
        const id = key(request), state = cache.state(request), glyph = state.status === "ready" ? state.value : undefined;
        for (const owner of owners)
          if (owner.glyphs.has(id) && owner.glyphs.get(id) !== glyph)
            owner.stale = true;
      }
    });
    return {
      createLayout(style) {
        if (dead || !Number.isInteger(style.size) || style.size < 8 || !Number.isInteger(style.density) || style.density < 1 || style.density > 3 || style.size * style.density > TEXT.maxRasterSize || !Number.isFinite(style.width) || style.width <= 0 || style.width > 4096 || !Number.isInteger(style.fontSlot) || style.fontSlot < 0 || style.fontSlot >= 24)
          throw new Error("Invalid text layout style");
        const owner = {
          demands: [],
          glyphs: new Map,
          stale: true
        };
        owners.add(owner);
        let text = "", priority = 1, active = true, previous = "\x00", serial = 0;
        let layout = {
          text: "",
          parts: [],
          width: 0,
          pending: false,
          revision: 0
        };
        return {
          set(value, visible = true, rank = 1) {
            if (text === value && active === visible && priority === rank)
              return;
            let bounded = "";
            for (const scalar of value) {
              if (bounded.length + scalar.length > TEXT.maxCodeUnits)
                break;
              bounded += scalar;
            }
            if (text !== bounded || active !== visible || priority !== rank) {
              text = bounded;
              active = visible;
              priority = rank;
              previous = "\x00";
            }
          },
          snapshot() {
            if (text === previous && !owner.stale)
              return layout;
            previous = text;
            owner.stale = false;
            owner.glyphs.clear();
            const parts = [], demands = [];
            let x = 0, start = 0, pending = false;
            const tokens = [];
            for (const scalar of text) {
              const baked = local(scalar, style.fontSlot), previous = tokens.at(-1);
              if (baked && previous?.local)
                previous.text += scalar;
              else
                tokens.push({
                  text: scalar,
                  local: baked
                });
            }
            for (const {
              text: token,
              local: baked
            } of tokens) {
              const end = start + token.length;
              if (baked) {
                const width = options.measure(token, style.fontSlot);
                parts.push({
                  kind: "local",
                  text: token,
                  x,
                  width,
                  start,
                  end
                });
                x += width;
              } else {
                const request = {
                  face,
                  text: token,
                  size: style.size,
                  density: style.density,
                  bold: style.bold
                };
                const state = face ? cache.state(request) : {
                  status: "pending"
                };
                const glyph = state.status === "ready" ? state.value : undefined, width = glyph?.advance ?? style.size;
                owner.glyphs.set(key(request), glyph);
                if (x < style.width && active && face)
                  demands.push({
                    input: request,
                    priority,
                    pin: true
                  });
                if (x < style.width) {
                  parts.push({
                    kind: "glyph",
                    text: token,
                    x,
                    width,
                    start,
                    end,
                    glyph
                  });
                  pending ||= !glyph;
                }
                x += width;
              }
              start = end;
            }
            if (demands.length !== owner.demands.length || demands.some((d, i) => d.priority !== owner.demands[i].priority || key(d.input) !== key(owner.demands[i].input)))
              demandsDirty = true;
            owner.demands = demands;
            layout = {
              text,
              parts,
              width: x,
              pending,
              revision: ++serial
            };
            return layout;
          },
          dispose() {
            owners.delete(owner);
            owner.demands = [];
            demandsDirty = true;
          }
        };
      },
      step() {
        if (dead)
          return;
        const current = io.session();
        if (current !== session) {
          session = current;
          scheduler.cancel();
          if (faceRequest)
            io.cancel(faceRequest);
          faceRequest = 0;
          facePending = current > 0;
          retry = 0;
        }
        if (facePending && !faceRequest && retry-- <= 0) {
          faceRequest = io.request("text.font", "{}", (result) => {
            faceRequest = 0;
            if (result.ok)
              try {
                const next = JSON.parse(result.value);
                if (next.mapping !== "scalar" || !/^[a-f0-9]{64}$/.test(next.id))
                  throw new Error;
                if (face !== next.id) {
                  face = next.id;
                  for (const owner of owners)
                    if (owner.glyphs.size)
                      owner.stale = true;
                }
                cache.retryFailed((request) => request.face === face);
                facePending = false;
                return;
              } catch {}
            retry = 60;
          });
        }
        if (demandsDirty) {
          const unique = new Map;
          for (const owner of owners)
            for (const demand of owner.demands) {
              const id = key(demand.input), old = unique.get(id);
              if (!old || demand.priority < old.priority)
                unique.set(id, demand);
            }
          cache.reconcile([...unique.values()].sort((a, b) => a.priority - b.priority).slice(0, limit));
          demandsDirty = false;
        }
        scheduler.step();
      },
      stats: cache.stats,
      dispose() {
        dead = true;
        if (faceRequest)
          io.cancel(faceRequest);
        scheduler.dispose();
        owners.clear();
      }
    };
  }
  var resources;
  function textResources() {
    if (!resources) {
      resources = createTextResources({
        io: offload(),
        local: createBakedFontCoverage(),
        measure: (s, slot) => getOps().measureText(s, slot),
        upload: (mask, w, h) => uploadCoverage(mask, w, h, 4294967295),
        free: (h) => getOps().freeTexture?.(h)
      });
      registerServicePump(() => resources.step());
    }
    return resources;
  }

  // framework/src/text-view.ts
  function createTextPainter(parent, style) {
    const nodes = [];
    let revision = -1, lastColor = "";
    return {
      paint(layout, color) {
        if (revision === layout.revision && color === lastColor)
          return;
        revision = layout.revision;
        lastColor = color;
        parent.text = layout.text;
        const parts = layout.parts.filter((p) => p.x < style.width);
        while (nodes.length > parts.length)
          removeNode(parent, nodes.pop().node);
        for (let i = 0;i < parts.length; i++) {
          const part = parts[i], kind = part.kind === "local" ? "text" : part.glyph ? "image" : "view";
          if (nodes[i] && nodes[i].kind !== kind) {
            removeNode(parent, nodes[i].node);
            nodes[i] = undefined;
          }
          if (!nodes[i]) {
            const node = createElement(kind === "text" ? "view" : kind);
            const label = kind === "text" ? createTextNode(part.text) : undefined;
            if (label)
              insertNode(node, label);
            insertNode(parent, node);
            nodes[i] = {
              node,
              label,
              kind,
              text: kind === "text" ? part.text : undefined
            };
          }
          const cell = nodes[i];
          const props = {
            posType: 1,
            insetL: part.x,
            insetT: 0
          };
          if (part.kind === "local") {
            if (cell.text !== part.text) {
              replaceText(cell.label, part.text);
              cell.text = part.text;
            }
            Object.assign(props, {
              width: part.width,
              height: style.size + 8,
              flexDir: 0,
              align: 1
            });
            setProp(cell.label, "style", {
              fontSlot: style.fontSlot,
              textColor: color
            });
          } else if (part.glyph) {
            const glyph = part.glyph;
            Object.assign(props, {
              insetL: part.x - glyph.xoff,
              width: glyph.envelope / style.density,
              height: glyph.height / style.density,
              opacity: color === "#666666" ? 0.4 : 1
            });
            if (cell.handle !== glyph.handle) {
              getOps().setImage(cell.node.id, glyph.handle);
              cell.handle = glyph.handle;
            }
          } else {
            Object.assign(props, {
              insetL: part.x + 2,
              insetT: (style.size + 8 - 7) / 2,
              width: Math.max(4, part.width - 4),
              height: 7,
              bgColor: "#6c7785",
              radius: 2,
              opacity: 0.4
            });
          }
          setProp(cell.node, "style", props, cell.style);
          cell.style = props;
        }
      },
      dispose() {
        for (const {
          node
        } of nodes)
          removeNode(parent, node);
        nodes.length = 0;
      }
    };
  }

  // vue-vapor-helper:/vue-jsx-vapor/vapor
  var createComponent = (type, ...args) => {
    if (type === I) {
      const slots = args[1];
      return slots ? typeof slots === "function" ? slots() : typeof slots.default === "function" ? slots.default() : [] : [];
    }
    return Sg(createProxyComponent(uo(type)), ...args);
  };
  var proxyCache = /* @__PURE__ */ new WeakMap;
  function createProxyComponent(type, normalizeNode2) {
    if (typeof type === "function") {
      const existing = proxyCache.get(type);
      if (existing)
        return existing;
      const i = B || dl();
      const proxy = new Proxy(type, {
        apply(target, ctx, args) {
          if (typeof target.__setup === "function") {
            target.__setup.apply(ctx, args);
          }
          const node = Reflect.apply(target, ctx, args);
          return normalizeNode2 ? normalizeNode2(node) : node;
        },
        get(target, p, receiver) {
          if (i && i.appContext.vapor && p === "__vapor") {
            return true;
          }
          if (i && i.appContext.vapor && p === "inheritAttrs") {
            return false;
          }
          return Reflect.get(target, p, receiver);
        }
      });
      proxyCache.set(type, proxy);
      return proxy;
    }
    return type;
  }
  function isBlock(val) {
    return val instanceof Node || Array.isArray(val) || $(val) || X(val);
  }
  function createFragment(nodes, anchor = globalThis.__pocketDocument.createTextNode("")) {
    const frag = new Ih(nodes);
    frag.anchor = anchor;
    return frag;
  }
  function normalizeBlock(node, anchor, processFunction = false) {
    if (node instanceof Node || X(node)) {
      return node;
    } else if ($(node)) {
      return createFragment(node, anchor);
    } else if (Array.isArray(node)) {
      return createFragment(node.map((i) => normalizeBlock(i, undefined, processFunction)), anchor);
    } else if (processFunction && typeof node === "function") {
      return resolveValues([node], anchor, true)[0];
    } else {
      const result = node == null || typeof node === "boolean" ? "" : String(node);
      if (anchor) {
        anchor.textContent = result;
        return anchor;
      } else {
        return globalThis.__pocketDocument.createTextNode(result);
      }
    }
  }
  function resolveValue(current, value, anchor, processFunction = false) {
    anchor = anchor || (current instanceof Node && current.nodeType === 3 ? current : undefined);
    const node = normalizeBlock(value, anchor, processFunction);
    if (current) {
      if (X(current)) {
        if (current.anchor && current.anchor.parentNode) {
          Q(current.nodes, current.anchor.parentNode);
          Z(node, current.anchor.parentNode, current.anchor);
          if (!anchor)
            current.anchor.parentNode.removeChild(current.anchor);
          if (current.scope)
            current.scope.stop();
        }
      } else if (current instanceof Node) {
        if (current.nodeType === 3 && (!(node instanceof Node) || node.nodeType !== 3)) {
          current.textContent = "";
        }
        if (X(node) && current.parentNode) {
          Z(node, current.parentNode, current);
          if (!anchor || current.nodeType !== 3) {
            current.parentNode.removeChild(current);
          }
        } else if (node instanceof Node) {
          if (current.nodeType === 3 && node.nodeType === 3) {
            current.textContent = node.textContent;
            return current;
          } else if (current.parentNode) {
            current.parentNode.replaceChild(node, current);
          }
        }
      }
    }
    return node;
  }
  function resolveValues(values = [], _anchor, processFunction = false) {
    const nodes = [];
    const scopes = [];
    for (const [index, value] of values.entries()) {
      const anchor = index === values.length - 1 ? _anchor : undefined;
      if (typeof value === "function") {
        Y(() => {
          if (scopes[index])
            scopes[index].stop();
          scopes[index] = new Ln;
          nodes[index] = scopes[index].run(() => resolveValue(nodes[index], value(), anchor, processFunction));
        });
      } else {
        nodes[index] = resolveValue(nodes[index], value, anchor, processFunction);
      }
    }
    return nodes;
  }
  function createNodes(...values) {
    return resolveValues(values);
  }
  function normalizeVaporSlots(slots) {
    if (typeof slots === "function") {
      return { name: "default", fn: slots };
    } else if (Object.prototype.toString.call(slots) === "[object Object]" && !isBlock(slots)) {
      return Object.entries(slots).map(([name, fn]) => ({ name, fn }));
    } else {
      return {
        name: "default",
        fn: () => createNodes(slots)
      };
    }
  }

  // apps/clear/remote-text.tsx
  var hasCompanion = () => !!globalThis.offload;
  function remoteText(text, width, size, color = () => "#ffffff", bold = false, waiting = () => false, visible = () => true, priority = 1, measured) {
    const height = size + 8;
    const style = {
      width,
      size,
      density: 2,
      bold,
      fontSlot: (size === 20 ? 4 : size === 16 ? 2 : size === 14 ? 1 : 0) + (bold ? 7 : 0)
    };
    if (!hasCompanion()) {
      let previous;
      onFrame(() => {
        const value = text();
        if (value !== previous) {
          previous = value;
          measured?.(Math.min(width, getOps().measureText(value, style.fontSlot)));
        }
      });
      return (() => {
        const _n2 = createComponent(View, {
          class: "relative overflow-hidden flex-row items-center",
          style: () => ({
            width,
            height
          })
        }, () => {
          const _n1 = createComponent(Text2, {
            class: () => bold ? "text-xl font-bold" : size === 12 ? "text-xs" : size === 14 ? "text-sm" : "text-base",
            style: () => ({
              textColor: color()
            })
          }, c(() => {
            const _n0 = createNodes(() => text());
            return _n0;
          }, {
            _: 8
          }));
          return _n1;
        }, true);
        return _n2;
      })();
    }
    const label = textResources().createLayout(style);
    let painter, content = null, skeleton = null;
    let loading = false, pulseAt = Infinity, pulseHigh = false, retained = "", measuredRevision = -1;
    onFrame(() => {
      const busy = waiting(), now = virtualNow();
      if (!busy)
        retained = text();
      label.set(retained, !busy && visible(), typeof priority === "function" ? priority() : priority);
      const layout = label.snapshot();
      if (layout.revision !== measuredRevision && !busy) {
        measuredRevision = layout.revision;
        measured?.(Math.min(width, layout.width));
      }
      if (busy !== loading) {
        loading = busy;
        if (content)
          jump(content, "opacity", busy ? 0 : 1);
        if (skeleton) {
          if (busy)
            animate(skeleton, "opacity", 0.42, {
              delay: 80,
              dur: 180,
              easing: "out"
            });
          else
            jump(skeleton, "opacity", 0);
        }
        pulseAt = busy ? now + 0.26 : Infinity;
        pulseHigh = false;
      }
      if (busy && now >= pulseAt) {
        pulseHigh = !pulseHigh;
        pulseAt = now + 0.9;
        if (skeleton)
          animate(skeleton, "opacity", pulseHigh ? 0.58 : 0.42, {
            dur: 900,
            easing: "in-out"
          });
      }
      if (!busy)
        painter?.paint(layout, color());
    });
    Vn(() => {
      painter?.dispose();
      label.dispose();
    });
    return (() => {
      const _n2 = createComponent(View, {
        class: "relative overflow-hidden",
        style: () => ({
          width,
          height
        })
      }, () => {
        const _n0 = createComponent(View, {
          nodeRef: () => (n) => {
            content = n ?? null;
            if (n)
              painter = createTextPainter(n, style);
          },
          class: "absolute inset-0"
        });
        const _n1 = createComponent(View, {
          nodeRef: () => (n) => {
            skeleton = n ?? null;
          },
          class: "absolute rounded-sm bg-[#6c7785]",
          style: () => ({
            insetL: 0,
            insetT: Math.round((height - size * 0.55) / 2),
            width: Math.min(width - 4, size * (bold ? 5 : 2.25)),
            height: Math.round(size * 0.55),
            opacity: 0
          })
        });
        return [_n0, _n1];
      }, true);
      return _n2;
    })();
  }

  // apps/clear/rows.tsx
  var PARKED_Y = 4000;
  function makeSlots(count) {
    return Array.from({
      length: count
    }, () => ({
      node: null,
      front: null,
      check: null,
      cross: null,
      strike: null,
      text: dn(""),
      done: dn(false),
      lift: dn(0),
      todoId: -1,
      y: PARKED_Y,
      busy: false,
      gradFrom: "",
      gradTo: "",
      textW: 0,
      textVisible: false,
      textPriority: 2
    }));
  }
  function resetSlotMotion(slot) {
    if (slot.node)
      jump(slot.node, "translateX", 0);
    if (slot.front) {
      jump(slot.front, "translateX", 0);
      jump(slot.front, "opacity", 1);
    }
    if (slot.check)
      jump(slot.check, "opacity", 0);
    if (slot.cross)
      jump(slot.cross, "opacity", 0);
    if (slot.strike)
      jump(slot.strike, "scaleX", 0);
  }
  function renderRow(slot) {
    return (() => {
      const _n12 = createComponent(View, {
        nodeRef: () => (node) => {
          slot.node = node ?? null;
        },
        class: "absolute left-0 right-0 top-0 h-[62]",
        style: () => ({
          zIndex: slot.lift.value,
          shadow: slot.lift.value ? 3 : 0
        })
      }, () => {
        const _n2 = createComponent(View, {
          nodeRef: () => (node) => {
            slot.check = node ?? null;
          },
          class: "absolute left-0 top-0",
          style: () => ({
            width: ROW_H,
            height: ROW_H,
            opacity: 0
          })
        }, () => {
          const _n0 = createComponent(View, {
            class: "absolute bg-[#ffffff]",
            style: {
              insetL: 9.3,
              insetT: 31.3,
              width: 19,
              height: 7,
              rotate: 45
            }
          });
          const _n1 = createComponent(View, {
            class: "absolute bg-[#ffffff]",
            style: {
              insetL: 15.3,
              insetT: 25.8,
              width: 35,
              height: 7,
              rotate: -45
            }
          });
          return [_n0, _n1];
        });
        const _n5 = createComponent(View, {
          nodeRef: () => (node) => {
            slot.cross = node ?? null;
          },
          class: "absolute right-0 top-0",
          style: () => ({
            width: ROW_H,
            height: ROW_H,
            opacity: 0
          })
        }, () => {
          const _n3 = createComponent(View, {
            class: "absolute bg-[#eb0017]",
            style: {
              insetL: 15,
              insetT: 28,
              width: 32,
              height: 7,
              rotate: 45
            }
          });
          const _n4 = createComponent(View, {
            class: "absolute bg-[#eb0017]",
            style: {
              insetL: 15,
              insetT: 28,
              width: 32,
              height: 7,
              rotate: -45
            }
          });
          return [_n3, _n4];
        });
        const _n11 = createComponent(View, {
          nodeRef: () => (node) => {
            slot.front = node ?? null;
          },
          class: "absolute inset-0 bg-gradient-to-b from-[#f50018] to-[#e00016]"
        }, () => {
          const _n6 = createComponent(View, {
            class: "absolute left-0 right-0 top-0 bg-[#ffffff12]",
            style: {
              height: 1
            }
          });
          const _n7 = createComponent(View, {
            class: "absolute left-0 right-0 bottom-0 bg-[#0000001a]",
            style: {
              height: 1
            }
          });
          const _n9 = createComponent(View, {
            class: "absolute inset-0 flex-row items-center pl-3"
          }, c(() => {
            const _n8 = createNodes(() => remoteText(() => slot.text.value ?? "", 296, 20, () => slot.done.value ? "#666666" : "#ffffff", true, undefined, () => slot.textVisible, () => slot.textPriority, (width) => {
              slot.textW = width;
              if (slot.strike)
                jump(slot.strike, "width", width);
            }));
            return _n8;
          }, {
            _: 8
          }));
          const _n10 = createComponent(View, {
            nodeRef: () => (node) => {
              slot.strike = node ?? null;
            },
            class: "absolute bg-[#ffffff]",
            style: {
              insetL: 12,
              insetT: 30,
              height: 2,
              width: 0,
              originX: -0.5,
              scaleX: 0
            }
          });
          return [_n6, _n7, _n9, _n10];
        });
        return [_n2, _n5, _n11];
      }, true);
      return _n12;
    })();
  }

  // apps/clear/lists-screen.tsx
  var _t0 = iy("Made with PocketJS + Vue Vapor", 2);
  var _t1 = iy("Original by Evan You, iOS app by Realmac", 2);
  function makeListsScreen(lists) {
    let canvasNode = null;
    const rowNodes = lists.map(() => null);
    const counts = lists.map((l) => dn(String(pendingCount(l))));
    const empty = lists.map((l) => dn(pendingCount(l) === 0));
    function refresh(index) {
      for (let i = 0;i < lists.length; i += 1) {
        if (index !== undefined && i !== index)
          continue;
        const pending = pendingCount(lists[i]);
        counts[i].value = String(pending);
        empty[i].value = pending === 0;
      }
    }
    function renderListRow(title, i) {
      const [from, to] = listRowColors(i, lists.length);
      return (() => {
        const _n8 = createComponent(View, {
          nodeRef: () => (node) => {
            rowNodes[i] = node ?? null;
          },
          class: "absolute left-0 right-0 top-0 h-[62]",
          style: () => ({
            translateY: i * ROW_H
          })
        }, () => {
          const _n7 = createComponent(View, {
            class: "absolute inset-0 bg-gradient-to-b from-[#1780f7] to-[#1780f7]",
            style: () => ({
              gradFrom: from,
              gradTo: to
            })
          }, () => {
            const _n0 = createComponent(View, {
              class: "absolute left-0 right-0 top-0 bg-[#ffffff12]",
              style: {
                height: 1
              }
            });
            const _n1 = createComponent(View, {
              class: "absolute left-0 right-0 bottom-0 bg-[#0000001a]",
              style: {
                height: 1
              }
            });
            const _n3 = createComponent(View, {
              class: "absolute inset-0 flex-row items-center pl-3"
            }, () => {
              const _n2 = createComponent(Text2, {
                class: () => empty[i].value ? "text-xl font-bold text-[#ffffff80]" : "text-xl font-bold text-white"
              }, {
                $: [() => normalizeVaporSlots(title)]
              });
              return _n2;
            });
            const _n6 = createComponent(View, {
              class: "absolute right-0 top-0 bottom-0 items-center justify-center bg-[#ffffff26]",
              style: () => ({
                width: ROW_H
              })
            }, () => {
              const _n5 = createComponent(Text2, {
                class: () => empty[i].value ? "text-xl font-bold text-[#ffffff80]" : "text-xl font-bold text-white"
              }, c(() => {
                const _n4 = createNodes(() => counts[i].value);
                return _n4;
              }, {
                _: 8
              }));
              return _n5;
            });
            return [_n0, _n1, _n3, _n6];
          });
          return _n7;
        }, true);
        return _n8;
      })();
    }
    const view = (() => {
      const _n6 = createComponent(View, {
        nodeRef: () => (node) => {
          canvasNode = node ?? null;
        },
        class: "absolute left-0 right-0 top-0",
        style: () => ({
          height: lists.length * ROW_H,
          zIndex: 1
        })
      }, () => {
        const _n4 = createComponent(View, {
          class: "absolute left-0 right-0 flex-col items-center justify-center",
          style: () => ({
            translateY: -2.5 * ROW_H,
            height: ROW_H
          })
        }, () => {
          const _n1 = createComponent(Text2, {
            class: "text-sm text-[#ffffff40] text-center"
          }, () => {
            const _n0 = _t0();
            return _n0;
          });
          const _n3 = createComponent(Text2, {
            class: "text-sm text-[#ffffff40] text-center"
          }, () => {
            const _n2 = _t1();
            return _n2;
          });
          return [_n1, _n3];
        });
        const _n5 = createNodes(() => lists.map((l, i) => renderListRow(l.title, i)));
        return [_n4, _n5];
      }, true);
      return _n6;
    })();
    return {
      view,
      height: lists.length * ROW_H,
      canvas: () => canvasNode,
      rowNode: (index) => rowNodes[index] ?? null,
      refresh
    };
  }

  // contracts/spec/ime.ts
  var IME = Object.freeze({
    keys: 128,
    candidates: 5,
    select: 16777216,
    selectAbsolute: 33554432,
    browseSize: 15,
    browseLimit: 512,
    backspace: 65288,
    enter: 65293,
    left: 65361,
    right: 65363,
    pageUp: 65365,
    pageDown: 65366
  });
  function validImeKeys(value) {
    return Array.isArray(value) && value.length <= IME.keys && value.every((k) => Number.isInteger(k) && (k >= 32 && k <= 126 || [IME.backspace, IME.enter, IME.left, IME.right, IME.pageUp, IME.pageDown].includes(k) || k >= IME.select && k < IME.select + IME.candidates || k >= IME.selectAbsolute && k < IME.selectAbsolute + IME.browseLimit));
  }

  // framework/src/ime.ts
  var empty = () => ({
    preedit: "",
    commit: "",
    candidates: [],
    page: 0,
    last: true,
    caret: 0,
    raw: "",
    rawCaret: 0
  });
  var composition = () => ({
    keys: [],
    raw: "",
    caret: 0,
    snapshot: empty(),
    applied: "",
    version: 0,
    dirty: false,
    error: "",
    retry: 0
  });
  function createIme(options) {
    const io = options.io ?? offload(), now = options.now ?? virtualNow;
    const queue = [];
    let revision = 0, request = 0, requestSerial = 0, session = 0, budgetError = "";
    const browsing = new Set, knownCandidates = new Map;
    const tail = () => queue.at(-1);
    const keyCount = () => queue.reduce((count, item) => count + item.keys.length, 0);
    function clearBrowsing() {
      for (const id of browsing)
        io.cancel(id);
      browsing.clear();
      knownCandidates.clear();
    }
    function cancelRequest() {
      if (request)
        io.cancel(request);
      request = 0;
      requestSerial++;
    }
    function changed() {
      revision++;
      clearBrowsing();
      budgetError = "";
    }
    function state() {
      const item = tail(), connected = io.session() > 0, error = budgetError || item?.error || "";
      const snapshot = item?.snapshot ?? empty(), raw = item?.raw ?? "", rawCaret = item?.caret ?? 0;
      const fallback = !connected || !!error;
      return {
        ...snapshot,
        ...fallback || !snapshot.preedit ? {
          preedit: raw,
          caret: rawCaret
        } : {},
        raw,
        rawCaret,
        candidates: fallback || item?.confirmAt !== undefined ? [] : snapshot.candidates,
        pending: connected && !error && (queue.length > 1 || !!item?.dirty || request > 0),
        connected,
        error,
        revision,
        composing: queue.length > 0
      };
    }
    const notify = () => options.changed(state());
    function removeHead() {
      cancelRequest();
      queue.shift();
      changed();
    }
    function commitHeadRaw() {
      const text = queue[0].raw;
      removeHead();
      if (text)
        options.commit(text);
      notify();
    }
    function append(item, key) {
      item.keys.push(key);
      item.version++;
      item.dirty = true;
      item.error = "";
      item.snapshot = {
        ...item.snapshot,
        candidates: []
      };
      changed();
    }
    function confirm(item) {
      item.confirmAt ??= now() + 0.4;
      changed();
    }
    function finish() {
      while (queue.length) {
        const head = queue[0];
        if (head.edit) {
          removeHead();
          options.edit?.(head.edit);
          notify();
          continue;
        }
        if (head.confirmAt === undefined)
          return;
        if (!io.session() || head.error || now() >= head.confirmAt) {
          commitHeadRaw();
          continue;
        }
        if (head.dirty || request)
          return;
        if (!head.snapshot.candidates.length || keyCount() >= IME.keys) {
          commitHeadRaw();
          continue;
        }
        append(head, IME.select);
        notify();
        return;
      }
    }
    function selectable() {
      return queue.length === 1 && !queue[0].edit && queue[0].confirmAt === undefined && !queue[0].dirty && !request && io.session() > 0;
    }
    const api = {
      composing: () => queue.length > 0,
      state,
      accept() {
        const item = tail();
        if (!item || item.edit || item.confirmAt !== undefined)
          return;
        confirm(item);
        finish();
        notify();
      },
      commitRaw() {
        const pending = queue.slice();
        api.reset();
        for (const item of pending) {
          if (item.edit)
            options.edit?.(item.edit);
          else if (item.raw)
            options.commit(item.raw);
        }
      },
      key(key) {
        if (!validImeKeys([key]))
          return false;
        if (key === IME.enter) {
          api.commitRaw();
          return true;
        }
        if (keyCount() >= IME.keys) {
          budgetError = "Composition limit reached";
          notify();
          return false;
        }
        let item = tail();
        if (!item || item.edit || item.confirmAt !== undefined) {
          const edit = key === IME.backspace ? "backspace" : key === IME.left ? "left" : key === IME.right ? "right" : undefined;
          if (edit && !options.edit)
            return false;
          item = composition();
          item.edit = edit;
          queue.push(item);
          if (edit) {
            append(item, key);
            finish();
            notify();
            return true;
          }
        }
        if (key >= 32 && key <= 126) {
          item.raw = item.raw.slice(0, item.caret) + String.fromCharCode(key) + item.raw.slice(item.caret);
          item.caret++;
        } else if (key === IME.left)
          item.caret = Math.max(0, item.caret - 1);
        else if (key === IME.right)
          item.caret = Math.min(item.raw.length, item.caret + 1);
        else if (key === IME.backspace && item.caret) {
          item.raw = item.raw.slice(0, item.caret - 1) + item.raw.slice(item.caret);
          item.caret--;
        }
        if (!item.raw && key === IME.backspace) {
          if (queue[0] === item)
            cancelRequest();
          queue.pop();
          changed();
          notify();
          return true;
        }
        append(item, key);
        notify();
        return true;
      },
      select(index) {
        if (!selectable() || !Number.isInteger(index) || index < 0 || index >= queue[0].snapshot.candidates.length)
          return false;
        if (!api.key(IME.select + index))
          return false;
        confirm(queue[0]);
        notify();
        return true;
      },
      browse(offset, complete) {
        if (!selectable() || browsing.size >= 2 || !Number.isSafeInteger(offset) || offset < 0 || offset >= IME.browseLimit)
          return 0;
        const version = revision;
        const id = io.request("ime.candidates", JSON.stringify({
          keys: queue[0].keys,
          offset
        }), (result) => {
          browsing.delete(id);
          if (version !== revision)
            return;
          if (result.ok)
            try {
              const page = JSON.parse(result.value);
              if (page.offset !== offset || !Array.isArray(page.candidates) || page.candidates.length > IME.browseSize || offset + page.candidates.length > IME.browseLimit || typeof page.last !== "boolean" || page.candidates.some((c) => typeof c !== "string" || c.length > 128) || !page.last && !page.candidates.length)
                throw new Error;
              page.candidates.forEach((value, i) => knownCandidates.set(offset + i, value));
              complete(page);
              return;
            } catch {}
          complete(null);
        });
        if (id)
          browsing.add(id);
        return id;
      },
      selectAbsolute(index) {
        if (!selectable() || !knownCandidates.has(index))
          return false;
        if (!api.key(IME.selectAbsolute + index))
          return false;
        confirm(queue[0]);
        notify();
        return true;
      },
      reset() {
        cancelRequest();
        queue.length = 0;
        changed();
        notify();
      },
      step() {
        const current = io.session();
        if (current !== session) {
          session = current;
          cancelRequest();
          changed();
          for (const item of queue) {
            item.dirty = true;
            item.retry = 0;
          }
          notify();
        }
        finish();
        const head = queue[0];
        if (!head)
          return;
        if (head.retry > 0) {
          head.retry--;
          return;
        }
        if (!head.dirty || request || current <= 0)
          return;
        const version = head.version, serial = ++requestSerial;
        request = io.request("ime.compose", JSON.stringify(head.keys), (result) => {
          if (serial !== requestSerial)
            return;
          request = 0;
          if (queue[0] !== head || head.version !== version || io.session() !== current)
            return;
          if (!result.ok) {
            head.error = result.error;
            head.retry = 60;
            notify();
            return;
          }
          let next;
          try {
            next = JSON.parse(result.value);
            if (typeof next.preedit !== "string" || next.preedit.length > 256 || typeof next.commit !== "string" || next.commit.length > 512 || !next.commit.startsWith(head.applied) || !Array.isArray(next.candidates) || next.candidates.length > IME.candidates || next.candidates.some((c) => typeof c !== "string" || c.length > 128) || !Number.isSafeInteger(next.page) || next.page < 0 || !Number.isInteger(next.caret) || next.caret < 0 || next.caret > next.preedit.length || typeof next.last !== "boolean" || typeof next.raw !== "string" || next.raw.length > IME.keys || !/^[\x20-\x7e]*$/.test(next.raw) || !Number.isInteger(next.rawCaret) || next.rawCaret < 0 || next.rawCaret > next.raw.length)
              throw new Error;
          } catch {
            head.error = "Invalid IME reply";
            head.retry = 60;
            notify();
            return;
          }
          const suffix = next.commit.slice(head.applied.length);
          head.raw = next.raw;
          head.caret = next.rawCaret;
          head.applied = next.commit;
          head.snapshot = next;
          head.dirty = false;
          head.error = "";
          if (!next.preedit)
            removeHead();
          else if (selectable())
            next.candidates.forEach((value, i) => knownCandidates.set(next.page * IME.candidates + i, value));
          if (suffix)
            options.commit(suffix);
          notify();
        });
      },
      dispose() {
        api.reset();
      }
    };
    return api;
  }

  // apps/clear/keyboard-touch.ts
  var KEY_HOLD = {
    space: 0.2,
    backspace: 0.43,
    repeat: 0.085,
    fastAfter: 2,
    fastRepeat: 0.05,
    cursorPitch: 10,
    cursorHysteresis: 2,
    slop: 12
  };
  function createKeyboardTouch(handlers) {
    const holds = new Map;
    let cursorOwner, anchor = 0;
    function drag(hold) {
      const threshold = KEY_HOLD.cursorPitch / 2 + KEY_HOLD.cursorHysteresis;
      let steps = 0;
      while (Math.abs(hold.x - anchor) >= threshold && steps < 8) {
        const direction = hold.x > anchor ? 1 : -1;
        anchor += direction * KEY_HOLD.cursorPitch;
        handlers.caret(direction);
        steps++;
      }
      if (steps === 8)
        anchor = hold.x;
    }
    function release(id, cancelled = false) {
      const hold = holds.get(id);
      if (!hold)
        return;
      holds.delete(id);
      if (cursorOwner === id) {
        cursorOwner = undefined;
        handlers.trackpad(false);
      } else if (!cancelled && hold.kind === "space" && !hold.cancelled && !hold.consumed)
        handlers.space();
    }
    return {
      begin(id, x, y, kind, rect, now) {
        if (cursorOwner !== undefined || holds.size >= 8)
          return false;
        release(id, true);
        for (const hold of holds.values())
          if (hold.kind === "space" && !hold.cancelled && !hold.consumed) {
            hold.consumed = true;
            handlers.space();
          }
        holds.set(id, {
          kind,
          x,
          y,
          startX: x,
          startY: y,
          at: now,
          next: now + KEY_HOLD.backspace,
          cancelled: false,
          consumed: false,
          rect
        });
        if (kind === "backspace")
          handlers.backspace();
        return true;
      },
      move(id, x, y) {
        const hold = holds.get(id);
        if (!hold)
          return;
        hold.x = x;
        hold.y = y;
        if (cursorOwner === id) {
          drag(hold);
          return;
        }
        if (hold.kind === "space" && Math.hypot(x - hold.startX, y - hold.startY) > KEY_HOLD.slop)
          hold.cancelled = true;
        if (hold.kind === "backspace") {
          const r = hold.rect, s = KEY_HOLD.slop;
          if (x < r.x - s || x > r.x + r.w + s || y < r.y - s || y > r.y + r.h + s)
            hold.cancelled = true;
        }
      },
      step(now) {
        for (const [id, hold] of holds) {
          if (hold.cancelled || hold.consumed)
            continue;
          if (hold.kind === "space" && cursorOwner === undefined && now - hold.at + 0.0000001 >= KEY_HOLD.space) {
            cursorOwner = id;
            hold.consumed = true;
            anchor = hold.x;
            handlers.trackpad(true);
          }
          if (hold.kind === "backspace" && cursorOwner === undefined) {
            let count = 0;
            while (now + 0.0000001 >= hold.next && count < 2) {
              handlers.backspace();
              count++;
              hold.next += now - hold.at >= KEY_HOLD.fastAfter ? KEY_HOLD.fastRepeat : KEY_HOLD.repeat;
            }
            if (count === 2 && hold.next < now)
              hold.next = now + KEY_HOLD.repeat;
          }
        }
      },
      release,
      cancel() {
        for (const id of holds.keys())
          release(id, true);
      },
      tracking: () => cursorOwner !== undefined,
      holdingSpace() {
        for (const hold of holds.values())
          if (hold.kind === "space" && !hold.cancelled)
            return true;
        return false;
      }
    };
  }

  // apps/clear/candidate-panel.ts
  var CANDIDATE_ROW_H = 44;
  function candidateSlots(current, visible) {
    const key = (cell) => `${cell.index}:${cell.y}`;
    const remaining = new Map(visible.map((cell) => [key(cell), cell]));
    const next = current.map((cell) => {
      const id = cell && key(cell), keep = id ? remaining.get(id) : undefined;
      if (id && keep)
        remaining.delete(id);
      return keep ?? null;
    });
    const incoming = remaining.values();
    for (let i = 0;i < next.length; i++)
      if (!next[i])
        next[i] = incoming.next().value ?? null;
    return next;
  }
  function candidateGrid(words, width, placeholders = 0, firstIndex = 0) {
    let x = 0, y = 0;
    const result = [];
    for (let index = firstIndex;index < words.length + placeholders; index++) {
      const text = words[index] ?? "", scalars = Array.from(text), w = Math.min(width, Math.max(64, scalars.length * 16 + 24));
      if (x + w > width) {
        x = 0;
        y += CANDIDATE_ROW_H;
      }
      const chars = Math.max(1, Math.floor((width - 24) / 16));
      if (scalars.length > chars) {
        for (let from = 0;from < scalars.length; from += chars) {
          result.push({
            index,
            text: scalars.slice(from, from + chars).join(""),
            x: 0,
            y,
            w: width,
            pending: false,
            divider: from + chars >= scalars.length
          });
          y += CANDIDATE_ROW_H;
        }
        x = 0;
      } else {
        result.push({
          index,
          text,
          x,
          y,
          w,
          pending: index >= words.length,
          divider: true
        });
        x += w;
      }
    }
    return result;
  }
  function createCandidatePanel(options) {
    let state, chinese = false, open = false, epoch = 0, loaded = 0, last = false, loading = false, retry = 0;
    let words = [], cells = [], contact;
    const empty = [];
    let visibleCells = empty, visibleSource = cells, visibleStart = -1, visibleEnd = -1;
    const scroll = options.scroller;
    function layout() {
      const first = typeof options.firstIndex === "function" ? options.firstIndex() : options.firstIndex;
      const next = candidateGrid(words, options.width, last ? 0 : 10, first);
      cells = next.map((cell, i) => {
        const old = cells[i];
        return old && old.index === cell.index && old.text === cell.text && old.x === cell.x && old.y === cell.y && old.w === cell.w && old.pending === cell.pending && old.divider === cell.divider ? old : cell;
      });
    }
    function bound(y, after) {
      let lo = 0, hi = cells.length;
      while (lo < hi) {
        const mid = lo + hi >>> 1;
        if (after ? cells[mid].y <= y : cells[mid].y < y)
          lo = mid + 1;
        else
          hi = mid;
      }
      return lo;
    }
    function close() {
      open = false;
      contact = undefined;
      scroll.endDrag(0);
      scroll.scrollTo(0, {
        immediate: true
      });
    }
    return {
      setState(next, mode) {
        if (state?.revision !== next.revision) {
          epoch++;
          words = [];
          loaded = 0;
          last = false;
          loading = false;
          retry = 0;
          contact = undefined;
          scroll.endDrag(0);
          scroll.scrollTo(0, {
            immediate: true
          });
        }
        state = next;
        chinese = mode;
        if (!loaded && !next.pending && next.page === 0)
          words = next.candidates.slice();
        if (!mode || !next.composing || !next.connected || next.error)
          close();
        layout();
      },
      toggle() {
        if (!chinese || !state?.composing || !state.connected || state.error)
          return;
        open ? close() : open = true;
      },
      close,
      isOpen: () => open,
      max: () => Math.max(0, (cells.at(-1)?.y ?? 0) + CANDIDATE_ROW_H - options.height),
      visible() {
        if (!open)
          return empty;
        const start = bound(scroll.offset() - CANDIDATE_ROW_H * 2, true), end = bound(scroll.offset() + options.height + CANDIDATE_ROW_H, false);
        if (visibleSource !== cells || visibleStart !== start || visibleEnd !== end) {
          visibleSource = cells;
          visibleStart = start;
          visibleEnd = end;
          visibleCells = cells.slice(start, end);
        }
        return visibleCells;
      },
      offset: scroll.offset,
      step() {
        if (!open)
          return;
        scroll.step();
        if (retry > 0) {
          retry--;
          return;
        }
        if (!state || state.pending || !state.connected || loading || last || loaded >= 512)
          return;
        const lastLoadedY = cells.findLast((c) => c.index < loaded)?.y ?? 0;
        if (loaded && lastLoadedY > scroll.offset() + options.height + CANDIDATE_ROW_H * 2)
          return;
        const version = epoch;
        loading = true;
        const id = options.browse(loaded, (page) => {
          if (version !== epoch)
            return;
          loading = false;
          if (!page) {
            retry = 60;
            return;
          }
          words = [...words.slice(0, page.offset), ...page.candidates];
          loaded = words.length;
          last = page.last;
          layout();
        });
        if (!id)
          loading = false;
      },
      press(id, x, y, now) {
        if (contact || !open)
          return;
        contact = {
          id,
          x,
          y,
          lastY: y,
          at: now,
          velocity: 0,
          moved: false,
          epoch
        };
        scroll.beginDrag();
      },
      move(id, x, y, now) {
        if (contact?.id !== id)
          return;
        const c = contact, dy = c.lastY - y, dt = now - c.at;
        if (Math.hypot(x - c.x, y - c.y) > 6)
          c.moved = true;
        if (c.moved) {
          scroll.drag(dy);
          if (dt > 0)
            c.velocity = Math.max(-1800, Math.min(1800, dy / dt));
        }
        c.lastY = y;
        c.at = now;
      },
      release(id, cancelled) {
        if (contact?.id !== id)
          return false;
        const c = contact;
        contact = undefined;
        scroll.endDrag(cancelled ? 0 : c.velocity);
        if (!cancelled && !c.moved && c.epoch === epoch) {
          const y = c.y + scroll.offset(), cell = cells.find((p) => c.x >= p.x && c.x < p.x + p.w && y >= p.y && y < p.y + CANDIDATE_ROW_H);
          if (cell && !cell.pending && !state?.pending) {
            options.select(cell.index);
            close();
          }
        }
        return true;
      }
    };
  }

  // apps/clear/keyboard-metrics.ts
  var KB_PAD = 6;
  var KB_GAP = 6;
  var KB_ROW_H = 40;
  var KB_ROWS = 4;
  var KB_H = KB_ROWS * KB_ROW_H + (KB_ROWS - 1) * KB_GAP + 2 * KB_PAD;
  var KB_W = SCREEN_W2;
  var IME_BAR_H = 44;
  var IME_LABEL_H = 20;
  var IME_LABEL_GAP = 4;
  var IME_INLINE_CANDIDATES = 3;

  // apps/clear/kb-layout.ts
  var KEY_W = 28;
  var PITCH = KEY_W + 4;
  function gridRow(chars, left) {
    return [...chars].map((ch, i) => ({
      ch,
      x: left + i * PITCH,
      w: KEY_W
    }));
  }
  function punctRow(chars) {
    return [...chars].map((ch, i) => ({
      ch,
      x: 52 + i * 44,
      w: 40
    }));
  }
  var BACKSPACE = {
    action: "backspace",
    label: "⌫",
    x: 280,
    w: 38
  };
  function bottomRow(left) {
    return [left, {
      action: "globe",
      x: 54,
      w: 38
    }, {
      ch: " ",
      label: "space",
      x: 96,
      w: 140
    }, {
      action: "return",
      label: "return",
      x: 240,
      w: 78
    }];
  }
  var TO_NUMBERS = {
    action: "num",
    label: "123",
    x: 2,
    w: 48
  };
  var TO_LETTERS = {
    action: "abc",
    label: "ABC",
    x: 2,
    w: 48
  };
  function letters(row1, row2, row3) {
    return [gridRow(row1, 2), gridRow(row2, 18), [{
      action: "shift",
      label: "⇧",
      x: 2,
      w: 38
    }, ...gridRow(row3, 50), BACKSPACE], bottomRow(TO_NUMBERS)];
  }
  var KB_LAYERS = {
    lower: letters("qwertyuiop", "asdfghjkl", "zxcvbnm"),
    upper: letters("QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"),
    numbers: [gridRow("1234567890", 2), gridRow('-/:;()$&@"', 2), [{
      action: "sym",
      label: "#+=",
      x: 2,
      w: 38
    }, ...punctRow(".,?!'"), BACKSPACE], bottomRow(TO_LETTERS)],
    symbols: [gridRow("[]{}#%^*+=", 2), gridRow("_\\|~<>€£¥•", 2), [{
      action: "num",
      label: "123",
      x: 2,
      w: 38
    }, ...punctRow(".,?!'"), BACKSPACE], bottomRow(TO_LETTERS)]
  };
  for (const rows of Object.values(KB_LAYERS))
    for (let r = 0;r < rows.length; r++)
      rows[r] = rows[r].map((key) => ({
        ...key,
        x: key.x * KB_W / 320,
        w: key.w * KB_W / 320
      }));
  function kbKeyAt(layer, x, y) {
    const yIn = y - KB_PAD;
    if (yIn < 0)
      return null;
    const row = Math.min(layer.length - 1, Math.floor(yIn / (KB_ROW_H + KB_GAP)));
    if (yIn > row * (KB_ROW_H + KB_GAP) + KB_ROW_H + KB_GAP / 2)
      return null;
    let best = null;
    let bestDist = Infinity;
    for (let c = 0;c < layer[row].length; c++) {
      const k = layer[row][c];
      const dist = x < k.x ? k.x - x : x > k.x + k.w ? x - (k.x + k.w) : 0;
      if (dist < bestDist) {
        bestDist = dist;
        best = {
          row,
          col: c
        };
      }
    }
    return bestDist < 8 ? best : null;
  }

  // apps/clear/keyboard.tsx
  var CAP_FROM = "#3a3f46";
  var CAP_TO = "#2d3138";
  var CAP_PRESS_FROM = "#5c626b";
  var CAP_PRESS_TO = "#4b515a";
  var ACTION_FROM = "#24272c";
  var ACTION_TO = "#1a1d21";
  var ACTION_PRESS_FROM = "#3d4249";
  var ACTION_PRESS_TO = "#31363c";
  var ENGAGED_FROM = "#dfe2e6";
  var ENGAGED_TO = "#c9cdd3";
  var ENGAGED_PRESS_FROM = "#b7bcc3";
  var ENGAGED_PRESS_TO = "#a8adb5";
  var POPUP_W = 44;
  var POPUP_H = 46;
  var LAYER_NAMES = ["lower", "upper", "numbers", "symbols"];
  function capKind(key, layer) {
    if (key.action === "shift" && layer === "upper")
      return "engaged";
    return key.ch !== undefined ? "char" : "action";
  }
  var CAP_COLORS = {
    char: [CAP_FROM, CAP_TO, CAP_PRESS_FROM, CAP_PRESS_TO],
    action: [ACTION_FROM, ACTION_TO, ACTION_PRESS_FROM, ACTION_PRESS_TO],
    engaged: [ENGAGED_FROM, ENGAGED_TO, ENGAGED_PRESS_FROM, ENGAGED_PRESS_TO]
  };
  function makeKeyboard(handlers) {
    const imeHeight = hasCompanion() ? IME_BAR_H : 0;
    const imeStatus = dn("EN");
    const modeWidth = dn(28), preeditWidth = dn(28);
    const preedit = dn("");
    const candidatePending = dn(false), preeditPending = dn(false);
    const composing = dn(false), expanded = dn(false);
    const candidates = Array.from({
      length: IME_INLINE_CANDIDATES
    }, () => dn(""));
    const inlineWidth = (KB_W - 88) / IME_INLINE_CANDIDATES;
    let inlineClipped = false;
    const candidateHeight = KB_H;
    const labelOverhang = () => composing.value ? IME_LABEL_H + IME_LABEL_GAP : 0;
    let candidatePanel;
    const candidateScroll = createScroller({
      max: () => candidatePanel?.max() ?? 0,
      extent: () => candidateHeight,
      overscroll: 20
    });
    candidatePanel = createCandidatePanel({
      width: KB_W,
      height: candidateHeight,
      scroller: candidateScroll,
      firstIndex: () => inlineClipped ? 0 : IME_INLINE_CANDIDATES,
      browse: (offset, complete) => handlers.onBrowse?.(offset, complete) ?? 0,
      select: (index) => handlers.onCandidateAbsolute?.(index)
    });
    const panelCells = Array.from({
      length: Math.ceil(KB_W / 64) * (Math.ceil(candidateHeight / CANDIDATE_ROW_H) + 2)
    }, () => dn(null));
    const panelOffset = dn(0), panelMax = dn(0);
    let lastVisible;
    const layerNodes = new Map;
    const keyNodes = new Map;
    const spaceNodes = new Set;
    let spacePressed = false;
    let panel = null;
    let popupNode = null;
    const popupText = dn("");
    const tracking = dn(false);
    let popupOwner = -1, popupAt = 0, popupHideAt = Infinity;
    let open = false;
    let layer = "lower";
    const touch = createKeyboardTouch({
      space: () => handlers.onInsert(" "),
      backspace: () => handlers.onBackspace(),
      caret: (direction) => handlers.onCaret?.(direction),
      trackpad(active) {
        tracking.value = active;
        if (active && popupNode) {
          jump(popupNode, "opacity", 0);
          popupOwner = -1;
          popupHideAt = Infinity;
        }
      }
    });
    onFrame(() => {
      const now = virtualNow();
      candidatePanel.step();
      expanded.value = candidatePanel.isOpen();
      panelOffset.value = candidatePanel.offset();
      panelMax.value = candidatePanel.max();
      const visible = candidatePanel.visible();
      if (visible !== lastVisible) {
        lastVisible = visible;
        const slots = candidateSlots(panelCells.map((cell) => cell.value), visible);
        for (let i = 0;i < panelCells.length; i++)
          if (panelCells[i].value !== slots[i])
            panelCells[i].value = slots[i];
      }
      touch.step(now);
      syncSpacePress();
      if (now >= popupHideAt) {
        popupHideAt = Infinity;
        if (popupNode)
          animate(popupNode, "opacity", 0, {
            dur: 120,
            easing: "out"
          });
      }
    });
    Vn(() => {
      touch.cancel();
      candidatePanel.close();
    });
    function applyLayer(next) {
      layer = next;
      for (const name of LAYER_NAMES) {
        const node = layerNodes.get(name);
        if (node) {
          jump(node, "translateX", name === layer ? 0 : KB_W + 40);
          jump(node, "opacity", name === layer ? 1 : 0);
        }
      }
    }
    function syncSpacePress(fade = true) {
      const pressed = touch.holdingSpace();
      if (pressed === spacePressed)
        return;
      spacePressed = pressed;
      for (const node of spaceNodes) {
        if (pressed || !fade) {
          jump(node, "gradFrom", pressed ? CAP_PRESS_FROM : CAP_FROM);
          jump(node, "gradTo", pressed ? CAP_PRESS_TO : CAP_TO);
        } else {
          animate(node, "gradFrom", CAP_FROM, {
            dur: 180,
            easing: "out"
          });
          animate(node, "gradTo", CAP_TO, {
            dur: 180,
            easing: "out"
          });
        }
      }
    }
    function flashKey(name, row, col) {
      const node = keyNodes.get(`${name}:${row}:${col}`);
      if (!node)
        return;
      const key = KB_LAYERS[name][row][col];
      const [from, to, pressFrom, pressTo] = CAP_COLORS[capKind(key, name)];
      jump(node, "gradFrom", pressFrom);
      jump(node, "gradTo", pressTo);
      animate(node, "gradFrom", from, {
        dur: 180,
        easing: "out"
      });
      animate(node, "gradTo", to, {
        dur: 180,
        easing: "out"
      });
    }
    function showPopup(key, row, id) {
      if (!popupNode || key.ch === undefined || key.ch === " ")
        return;
      popupText.value = key.ch;
      popupOwner = id;
      popupAt = virtualNow();
      popupHideAt = Infinity;
      const x = Math.max(2, Math.min(KB_W - POPUP_W - 2, key.x + key.w / 2 - POPUP_W / 2));
      const y = KB_PAD + row * (KB_ROW_H + KB_GAP) - POPUP_H - 6;
      jump(popupNode, "translateX", x);
      jump(popupNode, "translateY", y);
      jump(popupNode, "opacity", 1);
    }
    function press(row, col, id, x, y, screenH) {
      const key = KB_LAYERS[layer][row][col];
      if (!touch.begin(id, x, y, key.ch === " " ? "space" : key.action === "backspace" ? "backspace" : "other", {
        x: key.x,
        y: screenH - KB_H + KB_PAD + row * (KB_ROW_H + KB_GAP),
        w: key.w,
        h: KB_ROW_H
      }, virtualNow()))
        return;
      if (key.ch === " ")
        syncSpacePress();
      else
        flashKey(layer, row, col);
      showPopup(key, row, id);
      if (key.ch === " " || key.action === "backspace")
        return;
      if (key.ch !== undefined) {
        handlers.onInsert(key.ch);
        if (layer === "upper")
          applyLayer("lower");
        return;
      }
      switch (key.action) {
        case "shift":
          applyLayer(layer === "lower" ? "upper" : "lower");
          break;
        case "num":
          applyLayer("numbers");
          break;
        case "sym":
          applyLayer("symbols");
          break;
        case "abc":
          applyLayer("lower");
          break;
        case "return":
          handlers.onEnter();
          break;
        case "globe":
          handlers.onMode?.();
          break;
      }
    }
    function globeIcon() {
      return (() => {
        const _n0 = createComponent(Image, {
          src: "icon-globe.svg",
          style: () => ({
            width: 24,
            height: 24,
            opacity: tracking.value ? 0.25 : 1
          })
        }, null, true);
        return _n0;
      })();
    }
    function renderKey(name, key, r, c2) {
      const kind = capKind(key, name);
      const label = key.label ?? key.ch ?? "";
      const small = label.length > 1;
      const modeLabel = key.ch === " " && imeHeight > 0 ? remoteText(() => imeStatus.value, key.w - 12, 14, undefined, false, undefined, () => open, 0, (width) => {
        modeWidth.value = width;
      }) : null;
      return (() => {
        const _n17 = createComponent(View, {
          nodeRef: () => (node) => {
            if (node) {
              keyNodes.set(`${name}:${r}:${c2}`, node);
              if (key.ch === " ")
                spaceNodes.add(node);
            }
          },
          class: () => kind === "char" ? "absolute rounded-md justify-center items-center bg-gradient-to-b from-[#3a3f46] to-[#2d3138]" : kind === "action" ? "absolute rounded-md justify-center items-center bg-gradient-to-b from-[#24272c] to-[#1a1d21]" : "absolute rounded-md justify-center items-center bg-gradient-to-b from-[#dfe2e6] to-[#c9cdd3]",
          style: () => ({
            insetL: key.x,
            insetT: KB_PAD + r * (KB_ROW_H + KB_GAP),
            width: key.w,
            height: KB_ROW_H,
            shadow: 1
          })
        }, c(() => {
          const _n0 = ay(() => key.action === "globe", () => {
            const _n2 = createNodes(() => globeIcon());
            return _n2;
          }, () => ay(() => key.action === "backspace", () => {
            const _n4 = createComponent(Image, {
              src: "icon-backspace.svg",
              style: () => ({
                width: 26,
                height: 24,
                opacity: tracking.value ? 0.25 : 1
              })
            });
            return _n4;
          }, () => ay(() => key.ch === " " && tracking.value, () => {
            const _n7 = createComponent(View, {
              class: "absolute inset-0 items-center justify-center"
            }, () => {
              const _n6 = createComponent(Image, {
                src: "icon-trackpad.svg",
                style: {
                  width: 96,
                  height: 24
                }
              });
              return _n6;
            });
            return _n7;
          }, () => ay(() => modeLabel, () => {
            const _n9 = createNodes(null);
            return _n9;
          }, () => {
            const _n11 = createComponent(Text2, {
              style: () => ({
                opacity: tracking.value ? 0.25 : 1
              }),
              class: () => kind === "engaged" ? "text-lg text-[#16181c]" : small ? "text-sm text-[#d3d7dc]" : "text-lg text-white"
            }, {
              $: [() => normalizeVaporSlots(label)]
            });
            return _n11;
          }, 1153), 897), 641), 389);
          const _n12 = ay(() => modeLabel, () => {
            const _n14 = createComponent(View, {
              class: "absolute",
              style: () => ({
                insetL: (key.w - modeWidth.value) / 2,
                insetT: (KB_ROW_H - 22) / 2,
                width: key.w - 12,
                height: 22,
                opacity: tracking.value ? 0 : 1
              })
            }, {
              $: [() => normalizeVaporSlots(modeLabel)]
            });
            return _n14;
          }, () => {
            const _n16 = createNodes(null);
            return _n16;
          }, 1413);
          return [_n0, _n12];
        }, {
          _: 8
        }), true);
        return _n17;
      })();
    }
    function renderLayer(name) {
      return (() => {
        const _n1 = createComponent(View, {
          nodeRef: () => (node) => {
            if (node)
              layerNodes.set(name, node);
          },
          class: "absolute inset-0",
          style: () => ({
            translateX: name === "lower" ? 0 : KB_W + 40,
            opacity: name === "lower" ? 1 : 0
          })
        }, c(() => {
          const _n0 = createNodes(() => KB_LAYERS[name].map((row, r) => row.map((key, c) => renderKey(name, key, r, c))));
          return _n0;
        }, {
          _: 8
        }), true);
        return _n1;
      })();
    }
    const view = (() => {
      const _n27 = createComponent(View, {
        nodeRef: () => (node) => {
          if (node)
            panel = node;
        },
        class: "absolute left-0 right-0 bottom-0 z-40 bg-gradient-to-b from-[#17191d] to-[#0d0f12]",
        style: () => ({
          height: KB_H,
          translateY: KB_H + POPUP_H + IME_BAR_H + 8
        })
      }, () => {
        const _n0 = createComponent(View, {
          class: "absolute left-0 right-0 top-0 bg-[#000000]",
          style: {
            height: 1
          }
        });
        const _n1 = ay(() => imeHeight > 0, () => {
          const _n11 = createComponent(View, {
            class: "absolute left-0 right-0 bg-[#1a1d21]",
            style: () => ({
              insetT: -imeHeight,
              height: imeHeight
            })
          }, () => {
            const _n5 = createComponent(View, {
              class: "absolute left-[6] rounded-sm overflow-hidden bg-[#252a30]",
              style: () => ({
                insetT: -IME_LABEL_H - IME_LABEL_GAP,
                width: preeditWidth.value + 12,
                height: IME_LABEL_H,
                opacity: composing.value ? 1 : 0
              })
            }, () => {
              const _n4 = createComponent(View, {
                class: "absolute left-[6] top-0"
              }, c(() => {
                const _n3 = createNodes(() => remoteText(() => preedit.value, KB_W - 24, 12, undefined, false, () => preeditPending.value, () => composing.value, 0, (width) => {
                  preeditWidth.value = Math.max(16, Math.ceil(width));
                }));
                return _n3;
              }, {
                _: 8
              }));
              return _n4;
            });
            const _n7 = createComponent(View, {
              class: "absolute right-[44] top-0 w-[44] h-[44] items-center justify-center",
              style: () => ({
                opacity: composing.value ? 1 : 0
              })
            }, () => {
              const _n6 = createComponent(Image, {
                src: "icon-cancel.svg",
                class: "w-[24] h-[24]"
              });
              return _n6;
            });
            const _n9 = createComponent(View, {
              class: "absolute right-0 top-0 w-[44] h-[44] items-center justify-center",
              style: () => ({
                opacity: composing.value ? 1 : 0
              })
            }, () => {
              const _n8 = createComponent(Image, {
                src: "icon-expand.svg",
                class: "w-[24] h-[24]",
                style: () => ({
                  rotate: expanded.value ? 180 : 0
                })
              });
              return _n8;
            });
            const _n10 = createNodes(() => candidates.map((candidate, i) => (() => {
              const _n1 = createComponent(View, {
                class: "absolute overflow-hidden",
                style: () => ({
                  insetL: 8 + i * inlineWidth,
                  insetT: 10,
                  width: inlineWidth - 12,
                  height: 28
                })
              }, c(() => {
                const _n0 = createNodes(() => remoteText(() => candidate.value, inlineWidth - 12, 16, undefined, false, () => candidatePending.value, () => open, 0));
                return _n0;
              }, {
                _: 8
              }), true);
              return _n1;
            })()));
            return [_n5, _n7, _n9, _n10];
          });
          return _n11;
        }, () => {
          const _n13 = createNodes(null);
          return _n13;
        }, 261);
        const _n15 = createComponent(View, {
          class: "absolute inset-0",
          style: () => ({
            opacity: expanded.value ? 0 : 1
          })
        }, c(() => {
          const _n14 = createNodes(() => LAYER_NAMES.map((name) => renderLayer(name)));
          return _n14;
        }, {
          _: 8
        }));
        const _n16 = ay(() => imeHeight > 0, () => {
          const _n21 = createComponent(View, {
            class: "absolute left-0 right-0 overflow-hidden bg-[#1a1d21]",
            style: () => ({
              insetT: 0,
              height: candidateHeight,
              translateX: expanded.value ? 0 : KB_W + 40
            })
          }, () => {
            const _n19 = createComponent(View, {
              class: "absolute inset-0",
              style: () => ({
                translateY: -panelOffset.value
              })
            }, c(() => {
              const _n18 = createNodes(() => panelCells.map((cell) => (() => {
                const _n3 = createComponent(View, {
                  class: "absolute overflow-hidden",
                  style: () => ({
                    insetL: cell.value?.x ?? 0,
                    insetT: cell.value?.y ?? -100,
                    width: cell.value?.w ?? 64,
                    height: CANDIDATE_ROW_H
                  })
                }, () => {
                  const _n1 = createComponent(View, {
                    class: "absolute left-[10] top-[10]"
                  }, c(() => {
                    const _n0 = createNodes(() => remoteText(() => cell.value?.text ?? "", KB_W - 20, 16, undefined, false, () => expanded.value && !!cell.value?.pending, () => expanded.value && !!cell.value, 0));
                    return _n0;
                  }, {
                    _: 8
                  }));
                  const _n2 = createComponent(View, {
                    class: "absolute left-[8] right-[8] bottom-0 bg-[#34383f]",
                    style: () => ({
                      height: 1,
                      opacity: cell.value?.divider ? 0.5 : 0
                    })
                  });
                  return [_n1, _n2];
                }, true);
                return _n3;
              })()));
              return _n18;
            }, {
              _: 8
            }));
            const _n20 = createComponent(View, {
              class: "absolute right-[2] rounded-sm bg-[#6c7785]",
              style: () => ({
                width: 2,
                height: Math.max(16, candidateHeight * candidateHeight / (candidateHeight + panelMax.value)),
                insetT: 0,
                translateY: Math.max(0, panelOffset.value) * candidateHeight / (candidateHeight + panelMax.value),
                opacity: panelMax.value > 0 ? 0.7 : 0
              })
            });
            return [_n19, _n20];
          });
          return _n21;
        }, () => {
          const _n23 = createNodes(null);
          return _n23;
        }, 517);
        const _n26 = createComponent(View, {
          nodeRef: () => (node) => {
            if (node)
              popupNode = node;
          },
          class: "absolute rounded-lg justify-center items-center bg-gradient-to-b from-[#454b53] to-[#34383f]",
          style: () => ({
            insetL: 0,
            insetT: 0,
            width: POPUP_W,
            height: POPUP_H,
            opacity: 0,
            shadow: 2,
            borderColor: "#101215",
            borderWidth: 1
          })
        }, () => {
          const _n25 = createComponent(Text2, {
            class: "text-2xl text-white"
          }, c(() => {
            const _n24 = createNodes(() => popupText.value);
            return _n24;
          }, {
            _: 8
          }));
          return _n25;
        });
        return [_n0, _n1, _n15, _n16, _n26];
      }, true);
      return _n27;
    })();
    return {
      view,
      height: () => KB_H + imeHeight + labelOverhang(),
      setIme(state, chinese) {
        imeStatus.value = chinese ? "拼音" : "EN";
        composing.value = chinese && state.composing;
        if (!state.pending)
          inlineClipped = state.candidates.slice(0, IME_INLINE_CANDIDATES).some((text) => Array.from(text).length * 16 > inlineWidth - 12);
        candidatePanel.setState(state, chinese);
        candidatePending.value = chinese && state.pending;
        preeditPending.value = chinese && state.connected && state.pending && !state.preedit;
        preedit.value = !chinese ? "" : state.preedit ? `${state.preedit.slice(0, state.caret)}|${state.preedit.slice(state.caret)}` : !state.connected ? "Offline" : "";
        for (let i = 0;i < candidates.length; i++)
          candidates[i].value = chinese && !state.pending ? state.candidates[i] ?? "" : "";
      },
      setOpen(next) {
        if (next === open)
          return;
        open = next;
        if (!next)
          candidatePanel.close();
        touch.cancel();
        syncSpacePress(false);
        popupOwner = -1;
        popupHideAt = Infinity;
        if (open)
          applyLayer("lower");
        if (popupNode)
          jump(popupNode, "opacity", 0);
        if (panel) {
          animate(panel, "translateY", open ? 0 : KB_H + POPUP_H + IME_BAR_H + 8, {
            dur: 200,
            easing: "out"
          });
        }
      },
      isOpen: () => open,
      rect() {
        const height = KB_H + imeHeight + labelOverhang();
        return open ? {
          x: 0,
          y: SCREEN_H2 - height,
          w: KB_W,
          h: height
        } : null;
      },
      pressAt(x, y, screenH, id = 0) {
        if (touch.tracking())
          return;
        const barY = y - (screenH - KB_H - imeHeight);
        if (composing.value && barY < 0 && barY >= -labelOverhang()) {
          if (x >= 6 && x < preeditWidth.value + 18)
            handlers.onCaret?.(x < preeditWidth.value / 2 + 12 ? -1 : 1);
          return;
        }
        if (candidatePanel.isOpen() && barY >= IME_BAR_H) {
          candidatePanel.press(id, x, y - (screenH - candidateHeight), virtualNow());
          return;
        }
        if (imeHeight && barY >= 0 && barY < imeHeight) {
          if (composing.value && x >= KB_W - 44) {
            touch.cancel();
            candidatePanel.toggle();
          } else if (composing.value && x >= KB_W - 88)
            handlers.onCancelComposition?.();
          else if (composing.value && x < KB_W - 88)
            handlers.onCandidate?.(Math.max(0, Math.min(IME_INLINE_CANDIDATES - 1, Math.floor(x / inlineWidth))));
          return;
        }
        const pos = kbKeyAt(KB_LAYERS[layer], x, y - (screenH - KB_H));
        if (pos)
          press(pos.row, pos.col, id, x, y, screenH);
      },
      moveAt(x, y, id = 0) {
        if (candidatePanel.isOpen()) {
          candidatePanel.move(id, x, y - (SCREEN_H2 - candidateHeight), virtualNow());
          return;
        }
        touch.move(id, x, y);
        syncSpacePress();
      },
      release(id = 0, cancelled = false) {
        if (candidatePanel.release(id, cancelled))
          return;
        touch.release(id, cancelled);
        syncSpacePress();
        if (id === popupOwner) {
          popupOwner = -1;
          popupHideAt = cancelled ? virtualNow() : Math.max(popupAt + 0.24, virtualNow() + 0.14);
        }
      }
    };
  }

  // apps/clear/editor.ts
  function makeEditor(host) {
    let editing = null;
    let editCaret = 0;
    let editOriginal = "";
    let editWasNew = false;
    let chinese = hasCompanion();
    let closeAfterComposition = false;
    let keyboardLift = NaN;
    function paintEditRow() {
      if (!editing)
        return;
      const slot = host.slotFor(editing.id);
      if (!slot)
        return;
      const t = editing.text;
      slot.text.value = `${t.slice(0, editCaret)}|${t.slice(editCaret)}`;
    }
    function shadeRows(shaded) {
      const keep = editing ? host.slotFor(editing.id) : undefined;
      for (const slot of host.slots) {
        if (slot.todoId === -1 || slot.busy || !slot.front || slot === keep)
          continue;
        animate(slot.front, "opacity", shaded ? 0.15 : 1, {
          dur: 200,
          easing: "out"
        });
      }
    }
    function open(todo, wasNew) {
      ime?.reset();
      closeAfterComposition = false;
      editing = todo;
      editWasNew = wasNew;
      editOriginal = todo.text;
      editCaret = todo.text.length;
      kb.setOpen(true);
      if (ime)
        kb.setIme(ime.state(), chinese);
      paintEditRow();
      shadeRows(true);
      keyboardLift = NaN;
      updateLift();
    }
    function updateLift() {
      if (!editing)
        return;
      const index = host.order().indexOf(editing);
      const rowBottom = index * ROW_H - host.scrollOffset() + ROW_H;
      const liftNeeded = Math.max(0, rowBottom - (SCREEN_H2 - kb.height()));
      if (liftNeeded === keyboardLift)
        return;
      keyboardLift = liftNeeded;
      const canvas = host.canvas();
      if (canvas) {
        animate(canvas, "translateY", -host.scrollOffset() - liftNeeded, {
          dur: 200,
          easing: "out"
        });
      }
    }
    function close(commit) {
      const todo = editing;
      if (!todo)
        return;
      if (commit && ime?.composing()) {
        closeAfterComposition = true;
        ime.accept();
        return;
      }
      ime?.reset();
      closeAfterComposition = false;
      shadeRows(false);
      editing = null;
      kb.setOpen(false);
      const canvas = host.canvas();
      if (canvas) {
        animate(canvas, "translateY", -host.scrollOffset(), {
          dur: 200,
          easing: "out"
        });
      }
      if (commit) {
        todo.text = todo.text.trim();
        if (todo.text === "")
          removeTodo(host.list(), todo);
        else
          host.report();
      } else if (editWasNew) {
        removeTodo(host.list(), todo);
      } else {
        todo.text = editOriginal;
      }
      host.layout(true);
    }
    function insert(text) {
      if (!editing)
        return;
      const room = 40 - Array.from(editing.text).length;
      const next = Array.from(text).slice(0, Math.max(0, room)).join("");
      editing.text = editing.text.slice(0, editCaret) + next + editing.text.slice(editCaret);
      editCaret += next.length;
      paintEditRow();
    }
    function backspace() {
      if (!editing || editCaret === 0)
        return;
      const prefix = Array.from(editing.text.slice(0, editCaret));
      const count = prefix.pop().length;
      editing.text = prefix.join("") + editing.text.slice(editCaret);
      editCaret -= count;
      paintEditRow();
    }
    function moveCaret(direction) {
      if (!editing)
        return;
      if (direction < 0)
        editCaret -= Array.from(editing.text.slice(0, editCaret)).pop()?.length ?? 0;
      else
        editCaret += Array.from(editing.text.slice(editCaret))[0]?.length ?? 0;
      paintEditRow();
    }
    const ime = hasCompanion() ? createIme({
      changed: (state) => kb.setIme(state, chinese),
      commit: insert,
      edit: (action) => {
        if (action === "backspace")
          backspace();
        else
          moveCaret(action === "left" ? -1 : 1);
      }
    }) : undefined;
    const kb = makeKeyboard({
      onInsert(ch) {
        if (!editing)
          return;
        if (chinese && ime && (/^[a-z']$/.test(ch) || ime.composing())) {
          if (ch === " ")
            ime.accept();
          else
            ime.key(ch.charCodeAt(0));
        } else
          insert(ch);
      },
      onBackspace() {
        if (ime?.composing())
          ime.key(IME.backspace);
        else
          backspace();
      },
      onEnter() {
        if (ime?.composing())
          ime.accept();
        else
          close(true);
      },
      onMode() {
        if (!ime)
          return;
        if (ime.composing())
          ime.commitRaw();
        chinese = !chinese;
        kb.setIme(ime.state(), chinese);
      },
      onCandidate(index) {
        ime?.select(index);
      },
      onCandidateAbsolute(index) {
        ime?.selectAbsolute(index);
      },
      onBrowse(offset, complete) {
        return ime?.browse(offset, complete) ?? 0;
      },
      onCancelComposition() {
        ime?.reset();
        closeAfterComposition = false;
      },
      onCaret(direction) {
        if (ime?.composing()) {
          ime.key(direction < 0 ? IME.left : IME.right);
          return;
        }
        moveCaret(direction);
      }
    });
    function step() {
      ime?.step();
      updateLift();
      if (closeAfterComposition && ime && !ime.composing())
        close(true);
    }
    return {
      kb,
      editing: () => editing,
      open,
      close,
      step
    };
  }

  // apps/clear/swipe.ts
  function swipeDisplay(dx) {
    if (dx > SWIPE_COMMIT)
      return SWIPE_COMMIT + (dx - SWIPE_COMMIT) / 3;
    if (dx < -SWIPE_COMMIT)
      return -SWIPE_COMMIT + (dx + SWIPE_COMMIT) / 3;
    return dx;
  }
  function paintArmed(slot, todo, index, armed) {
    if (!slot.front)
      return;
    if (armed) {
      if (todo.done) {
        slot.done.value = false;
        const [from, to] = todoRowColors(Math.min(index, 7), 1);
        jump(slot.front, "gradFrom", from);
        jump(slot.front, "gradTo", to);
      } else {
        jump(slot.front, "gradFrom", GREEN_FROM);
        jump(slot.front, "gradTo", GREEN_TO);
      }
    } else if (todo.done) {
      slot.done.value = true;
      jump(slot.front, "gradFrom", DONE_FROM);
      jump(slot.front, "gradTo", DONE_TO);
    } else {
      jump(slot.front, "gradFrom", slot.gradFrom);
      jump(slot.front, "gradTo", slot.gradTo);
    }
  }
  function attachSwipeGesture(host) {
    let slot = null;
    let todo = null;
    let index = -1;
    let armed = false;
    function settle(current, target) {
      animate(current.front, "translateX", 0, {
        dur: 160,
        easing: "out"
      });
      if (current.strike)
        jump(current.strike, "scaleX", target.done ? 1 : 0);
      if (armed) {
        armed = false;
        paintArmed(current, target, index, false);
      }
    }
    createGesture({
      axis: "x",
      region: {
        rect: () => host.region()
      },
      onPanStart: (c) => {
        index = host.rowIndexAt(c.startY);
        const row = index >= 0 ? host.rowAt(index) : null;
        todo = row?.todo ?? null;
        slot = row?.slot ?? null;
        armed = false;
      },
      onPanMove: (c) => {
        if (!slot?.front || !todo)
          return;
        const raw = Math.max(-SCREEN_W2, Math.min(SCREEN_W2, c.dx));
        const disp = swipeDisplay(raw);
        jump(slot.front, "translateX", disp);
        const rightO = Math.max(0, Math.min(1, raw / SWIPE_COMMIT));
        const leftO = Math.max(0, Math.min(1, -raw / SWIPE_COMMIT));
        if (slot.check) {
          jump(slot.check, "opacity", raw > 0 ? todo.done ? 1 - rightO : rightO : 0);
          jump(slot.check, "translateX", Math.max(0, disp - SWIPE_COMMIT));
        }
        if (slot.cross) {
          jump(slot.cross, "opacity", leftO);
          jump(slot.cross, "translateX", Math.min(0, disp + SWIPE_COMMIT));
        }
        if (slot.strike) {
          jump(slot.strike, "scaleX", todo.done ? 1 - rightO : rightO);
        }
        const next = raw >= SWIPE_COMMIT;
        if (next !== armed) {
          armed = next;
          paintArmed(slot, todo, index, next);
        }
      },
      onPanEnd: (c) => {
        const current = slot;
        const target = todo;
        slot = null;
        todo = null;
        if (!current?.front || !target)
          return;
        if (current.check)
          animate(current.check, "opacity", 0, {
            dur: 160,
            easing: "out"
          });
        if (current.cross)
          animate(current.cross, "opacity", 0, {
            dur: 160,
            easing: "out"
          });
        if (c.dx >= SWIPE_COMMIT) {
          animate(current.front, "translateX", 0, {
            dur: 180,
            easing: "out"
          });
          armed = false;
          host.complete(target);
          return;
        }
        if (c.dx <= -SWIPE_COMMIT) {
          if (current.node) {
            animate(current.node, "translateX", -(SCREEN_W2 + ROW_H), {
              dur: SWITCH_MS,
              easing: "out"
            });
          }
          host.remove(target, current);
          return;
        }
        settle(current, target);
      },
      onCancel: () => {
        const current = slot;
        const target = todo;
        slot = null;
        todo = null;
        if (!current?.front || !target)
          return;
        if (current.check)
          animate(current.check, "opacity", 0, {
            dur: 160,
            easing: "out"
          });
        if (current.cross)
          animate(current.cross, "opacity", 0, {
            dur: 160,
            easing: "out"
          });
        settle(current, target);
      }
    });
  }

  // apps/clear/app.tsx
  var _t02 = iy("Switch to Lists", 2);
  var _t12 = iy("Pull to Clear", 2);
  var VIEW_H = SCREEN_H2;
  var TODOS_PARKED_Y = SCREEN_H2 + 2 * ROW_H;
  var app_default = () => {
    const lists = seedLists();
    let activeIndex = 0;
    let screenName = "lists";
    let order = [];
    let contentH = 0;
    let actions = 0;
    const list = () => lists[activeIndex];
    const listsScreen = makeListsScreen(lists);
    let todosCanvas = null;
    let flapNode = null;
    let topSwitchNode = null;
    let previewNode = null;
    let footerNode = null;
    const flapText = dn("Pull to Create Item");
    const hasDone = dn(false);
    const slots = makeSlots(MAX_TODOS);
    const slotByTodo = new Map;
    const scroller = createScroller({
      max: () => Math.max(0, contentH - VIEW_H),
      extent: () => VIEW_H,
      overscroll: OVERSCROLL
    });
    const listsScroller = createScroller({
      max: () => Math.max(0, listsScreen.height - VIEW_H),
      extent: () => VIEW_H,
      overscroll: OVERSCROLL
    });
    let paintedOffset = 0;
    let paintedListsOffset = 0;
    let paintedPull = 0;
    let listsParked = false;
    function report() {
      actions += 1;
      reportAppAction("clear_gesture", actions);
    }
    function allocSlot(todo) {
      for (const slot of slots) {
        if (slot.todoId === -1 && !slot.busy) {
          slot.todoId = todo.id;
          slot.done.value = todo.done;
          slot.lift.value = 0;
          resetSlotMotion(slot);
          slotByTodo.set(todo.id, slot);
          return slot;
        }
      }
      throw new Error("clear: row pool exhausted");
    }
    function layout(animated) {
      const current = list();
      order = ordered(current);
      contentH = order.length * ROW_H;
      const pending = pendingCount(current);
      listsScreen.refresh(activeIndex);
      hasDone.value = order.length > pending;
      if (todosCanvas)
        jump(todosCanvas, "height", Math.max(contentH, VIEW_H));
      if (footerNode)
        jump(footerNode, "translateY", Math.max(contentH, VIEW_H));
      const live = new Set;
      for (const todo of order)
        live.add(todo.id);
      for (const slot of slots) {
        if (slot.todoId !== -1 && !slot.busy && !live.has(slot.todoId))
          parkSlot(slot);
      }
      for (let index = 0;index < order.length; index += 1) {
        const todo = order[index];
        const slot = slotByTodo.get(todo.id) ?? allocSlot(todo);
        slot.done.value = todo.done;
        if (editor.editing() !== todo)
          slot.text.value = todo.text;
        const y = index * ROW_H;
        if (slot.node) {
          if (animated && slot.y !== y && slot.y !== PARKED_Y) {
            animate(slot.node, "translateY", y, {
              dur: 220,
              easing: "out"
            });
          } else {
            jump(slot.node, "translateY", y);
          }
        }
        slot.y = y;
        if (slot.strike && editor.editing() !== todo) {
          jump(slot.strike, "scaleX", todo.done ? 1 : 0);
          jump(slot.strike, "bgColor", todo.done ? DONE_TEXT : "#ffffff");
        }
        const [from, to] = todo.done ? [DONE_FROM, DONE_TO] : todoRowColors(index, pending);
        if (slot.front && (from !== slot.gradFrom || to !== slot.gradTo)) {
          if (animated && slot.gradFrom !== "") {
            animate(slot.front, "gradFrom", from, {
              dur: 220,
              easing: "out"
            });
            animate(slot.front, "gradTo", to, {
              dur: 220,
              easing: "out"
            });
          } else {
            jump(slot.front, "gradFrom", from);
            jump(slot.front, "gradTo", to);
          }
          slot.gradFrom = from;
          slot.gradTo = to;
        }
      }
    }
    function parkSlot(slot) {
      slotByTodo.delete(slot.todoId);
      slot.todoId = -1;
      slot.y = PARKED_Y;
      slot.gradFrom = "";
      slot.gradTo = "";
      slot.lift.value = 0;
      slot.text.value = "";
      if (slot.node)
        jump(slot.node, "translateY", PARKED_Y);
      resetSlotMotion(slot);
    }
    function parkAfterExit(slot) {
      after(SWITCH_MS / 1000 + 0.02, () => {
        slot.busy = false;
        slot.y = PARKED_Y;
        slot.text.value = "";
        if (slot.node)
          jump(slot.node, "translateY", PARKED_Y);
        resetSlotMotion(slot);
      });
    }
    function rowIndexAt(screenY) {
      const index = Math.floor((screenY + scroller.offset()) / ROW_H);
      return index >= 0 && index < order.length ? index : -1;
    }
    const editor = makeEditor({
      list,
      order: () => order,
      slots,
      slotFor: (todoId) => slotByTodo.get(todoId),
      scrollOffset: () => scroller.offset(),
      canvas: () => todosCanvas,
      layout,
      report
    });
    const kb = editor.kb;
    function createAt(index) {
      const todo = insertTodo(list(), index, "");
      if (!todo)
        return;
      layout(false);
      report();
      editor.open(todo, true);
    }
    function parkListsForPulldown() {
      listsParked = true;
      const canvas = listsScreen.canvas();
      if (canvas)
        jump(canvas, "translateY", -(listsScreen.height + ROW_H));
      for (let i = 0;i < lists.length; i += 1) {
        const node = listsScreen.rowNode(i);
        if (node) {
          jump(node, "translateY", i * ROW_H);
          jump(node, "opacity", 1);
        }
      }
      listsScroller.scrollTo(0, {
        immediate: true
      });
      paintedListsOffset = 0;
    }
    function openList(index) {
      activeIndex = index;
      screenName = "switching";
      const loff = listsScroller.offset();
      for (let i = 0;i < lists.length; i += 1) {
        const node = listsScreen.rowNode(i);
        if (!node)
          continue;
        const screenTarget = i <= index ? (i - index) * ROW_H : SCREEN_H2 + (i - index) * ROW_H;
        animate(node, "translateY", screenTarget + loff, {
          dur: SWITCH_MS,
          easing: "out"
        });
      }
      const tapped = listsScreen.rowNode(index);
      if (tapped)
        animate(tapped, "opacity", 0, {
          dur: SWITCH_MS,
          easing: "out"
        });
      scroller.scrollTo(0, {
        immediate: true
      });
      paintedOffset = 0;
      paintedPull = 0;
      layout(false);
      for (const slot of slots) {
        if (slot.todoId !== -1 && slot.node)
          jump(slot.node, "translateY", 0);
      }
      if (todosCanvas) {
        jump(todosCanvas, "translateY", index * ROW_H - loff);
        animate(todosCanvas, "translateY", 0, {
          dur: SWITCH_MS,
          easing: "out"
        });
      }
      for (const slot of slots) {
        if (slot.todoId !== -1 && slot.node) {
          animate(slot.node, "translateY", slot.y, {
            dur: SWITCH_MS,
            easing: "out"
          });
        }
      }
      if (flapNode)
        jump(flapNode, "opacity", 0);
      after(SWITCH_MS / 1000, () => {
        screenName = "todos";
        parkListsForPulldown();
      });
      report();
    }
    function goBack() {
      if (editor.editing())
        editor.close(false);
      screenName = "switching";
      listsScreen.refresh();
      listsParked = false;
      const canvas = listsScreen.canvas();
      if (canvas)
        animate(canvas, "translateY", 0, {
          dur: SWITCH_MS,
          easing: "out"
        });
      if (todosCanvas)
        animate(todosCanvas, "translateY", TODOS_PARKED_Y, {
          dur: SWITCH_MS,
          easing: "out"
        });
      scroller.scrollTo(0, {
        immediate: true
      });
      paintedOffset = 0;
      paintedPull = 0;
      if (flapNode)
        jump(flapNode, "opacity", 0);
      if (topSwitchNode)
        jump(topSwitchNode, "opacity", 0);
      listsScroller.scrollTo(0, {
        immediate: true
      });
      paintedListsOffset = 0;
      after(SWITCH_MS / 1000, () => {
        screenName = "lists";
      });
      report();
    }
    const inTodoList = () => screenName === "todos" && !editor.editing() ? {
      x: 0,
      y: 0,
      w: SCREEN_W2,
      h: SCREEN_H2
    } : null;
    const inLists = () => screenName === "lists" ? {
      x: 0,
      y: 0,
      w: SCREEN_W2,
      h: SCREEN_H2
    } : null;
    createGesture({
      axis: "y",
      region: {
        rect: inTodoList
      },
      onPanStart: () => scroller.beginDrag(),
      onPanMove: (c) => scroller.drag(-c.fdy),
      onPanEnd: (c) => {
        const off = scroller.offset();
        const overTop = -off;
        const overBottom = off - Math.max(0, contentH - VIEW_H);
        if (overTop >= PULL_BACK) {
          goBack();
          return;
        }
        if (overTop >= PULL_CREATE) {
          scroller.scrollTo(0, {
            immediate: true
          });
          paintedOffset = 0;
          paintedPull = 0;
          if (todosCanvas)
            jump(todosCanvas, "translateY", 0);
          if (flapNode)
            jump(flapNode, "opacity", 0);
          createAt(0);
          return;
        }
        if (overBottom >= PULL_CLEAR && hasDone.value) {
          scroller.endDrag(0);
          const removed = clearDone(list());
          if (removed > 0) {
            layout(true);
            report();
          }
          return;
        }
        scroller.endDrag(-c.vy);
      },
      onCancel: () => scroller.endDrag(0)
    });
    attachSwipeGesture({
      region: inTodoList,
      rowIndexAt,
      rowAt: (index) => {
        const todo = order[index];
        return todo ? {
          slot: slotByTodo.get(todo.id) ?? null,
          todo
        } : null;
      },
      complete(todo) {
        setDone(list(), todo, !todo.done);
        layout(true);
        report();
      },
      remove(todo, slot) {
        slot.busy = true;
        parkAfterExit(slot);
        removeTodo(list(), todo);
        slotByTodo.delete(todo.id);
        slot.todoId = -1;
        layout(true);
        report();
      }
    });
    let dragSlot = null;
    let dragFrom = -1;
    let dragTo = -1;
    let dragBaseDy = 0;
    function previewShift() {
      for (let i = 0;i < order.length; i += 1) {
        const todo = order[i];
        if (todo.done)
          break;
        const slot = slotByTodo.get(todo.id);
        if (!slot?.node || slot === dragSlot)
          continue;
        const without = i - (i > dragFrom ? 1 : 0);
        const target = (without >= dragTo ? without + 1 : without) * ROW_H;
        if (slot.y !== target) {
          animate(slot.node, "translateY", target, {
            dur: 160,
            easing: "out"
          });
          slot.y = target;
        }
      }
    }
    createGesture({
      region: {
        rect: inTodoList
      },
      longPressSeconds: 0.45,
      onLongPress: (c) => {
        const index = rowIndexAt(c.startY);
        if (index < 0 || index >= pendingCount(list()))
          return;
        dragFrom = index;
        dragTo = index;
        dragBaseDy = c.dy;
        dragSlot = slotByTodo.get(order[index].id) ?? null;
        if (dragSlot?.node) {
          dragSlot.lift.value = 30;
          animate(dragSlot.node, "scale", 1.05, {
            dur: 120,
            easing: "out"
          });
        }
      },
      onMove: (c) => {
        if (!dragSlot?.node)
          return;
        const y = dragFrom * ROW_H + (c.dy - dragBaseDy);
        jump(dragSlot.node, "translateY", y);
        const pending = pendingCount(list());
        const hover = Math.max(0, Math.min(pending - 1, Math.round(y / ROW_H)));
        if (hover !== dragTo) {
          dragTo = hover;
          previewShift();
        }
      },
      onUp: () => {
        const slot = dragSlot;
        dragSlot = null;
        if (!slot?.node || dragFrom < 0)
          return;
        if (dragTo !== dragFrom) {
          movePending(list(), dragFrom, dragTo);
          report();
        }
        slot.lift.value = 0;
        animate(slot.node, "scale", 1, {
          dur: 120,
          easing: "out"
        });
        layout(true);
        dragFrom = -1;
      },
      onCancel: () => {
        const slot = dragSlot;
        dragSlot = null;
        if (slot?.node) {
          slot.lift.value = 0;
          animate(slot.node, "scale", 1, {
            dur: 120,
            easing: "out"
          });
        }
        dragFrom = -1;
        layout(true);
      }
    });
    createGesture({
      region: {
        rect: inTodoList
      },
      onTap: (c) => {
        const index = rowIndexAt(c.y);
        if (index >= 0 && !order[index].done) {
          editor.open(order[index], false);
          return;
        }
        createAt(pendingCount(list()));
      }
    });
    let pinchGap = -1;
    let pinchOpen = 0;
    function pinchRows(open) {
      pinchOpen = open;
      for (let i = 0;i < order.length; i += 1) {
        const slot = slotByTodo.get(order[i].id);
        if (!slot?.node)
          continue;
        jump(slot.node, "translateY", i * ROW_H + (i >= pinchGap ? open : 0));
      }
      if (previewNode) {
        jump(previewNode, "translateY", pinchGap * ROW_H);
        jump(previewNode, "height", open);
        jump(previewNode, "opacity", Math.min(1, open / ROW_H));
      }
    }
    createGesture({
      axis: "y",
      region: {
        rect: inTodoList
      },
      onPinchStart: (p) => {
        pinchGap = Math.max(0, Math.min(pendingCount(list()), Math.round((p.cy + scroller.offset()) / ROW_H)));
        pinchRows(0);
      },
      onPinchMove: (p) => {
        if (pinchGap < 0)
          return;
        pinchRows(Math.max(0, Math.min(ROW_H, p.dspan)));
      },
      onPinchEnd: () => {
        if (pinchGap < 0)
          return;
        const gap = pinchGap;
        const open = pinchOpen;
        pinchGap = -1;
        pinchOpen = 0;
        if (previewNode) {
          jump(previewNode, "height", 0);
          jump(previewNode, "opacity", 0);
        }
        if (open >= PINCH_COMMIT) {
          createAt(gap);
        } else {
          layout(true);
        }
      }
    });
    createGesture({
      axis: "y",
      region: {
        rect: inLists
      },
      onPanStart: () => listsScroller.beginDrag(),
      onPanMove: (c) => listsScroller.drag(-c.fdy),
      onPanEnd: (c) => listsScroller.endDrag(-c.vy),
      onCancel: () => listsScroller.endDrag(0)
    });
    createGesture({
      region: {
        rect: inLists
      },
      onTap: (c) => {
        const index = Math.floor((c.y + listsScroller.offset()) / ROW_H);
        if (index >= 0 && index < lists.length)
          openList(index);
      }
    });
    createGesture({
      region: {
        rect: () => screenName === "todos" && editor.editing() ? {
          x: 0,
          y: 0,
          w: SCREEN_W2,
          h: SCREEN_H2 - kb.height()
        } : null
      },
      onTap: () => editor.close(true)
    });
    createGesture({
      region: {
        rect: () => kb.rect()
      },
      onDown: (c) => kb.pressAt(c.x, c.y, SCREEN_H2, c.id),
      onMove: (c) => kb.moveAt(c.x, c.y, c.id),
      onUp: (c) => kb.release(c.id),
      onCancel: (c) => kb.release(c.id, true)
    });
    function paintPull(pull) {
      if (!flapNode)
        return;
      const listsCanvas = listsScreen.canvas();
      if (pull <= 0) {
        jump(flapNode, "opacity", 0);
        if (topSwitchNode)
          jump(topSwitchNode, "opacity", 0);
        if (!listsParked)
          parkListsForPulldown();
        return;
      }
      if (pull >= PULL_BACK) {
        jump(flapNode, "opacity", 0);
        if (topSwitchNode)
          jump(topSwitchNode, "opacity", 1);
        listsParked = false;
        if (listsCanvas)
          jump(listsCanvas, "translateY", pull - PULL_BACK - listsScreen.height);
        return;
      }
      if (topSwitchNode)
        jump(topSwitchNode, "opacity", 0);
      if (!listsParked)
        parkListsForPulldown();
      const pct = Math.min(1, pull / PULL_CREATE);
      jump(flapNode, "rotateX", (pct - 1) * 90);
      jump(flapNode, "opacity", pct / 2 + 0.5);
      flapText.value = pull >= PULL_CREATE ? "Release to Create Item" : "Pull to Create Item";
    }
    onFrame(() => {
      editor.step();
      const edited = editor.editing(), editedSlot = edited ? slotByTodo.get(edited.id) : undefined;
      const textHeight = edited ? SCREEN_H2 - kb.height() : SCREEN_H2;
      const textOffset = scroller.offset() + Math.max(0, editedSlot ? editedSlot.y - scroller.offset() + ROW_H - textHeight : 0);
      for (const slot of slots) {
        slot.textVisible = screenName !== "lists" && (slot.todoId !== -1 || slot.busy) && (slot === editedSlot || slot.y + ROW_H > textOffset - ROW_H && slot.y < textOffset + textHeight + ROW_H);
        slot.textPriority = slot === editedSlot ? 0 : 2;
      }
      if (screenName === "todos") {
        scroller.step();
        const off = scroller.offset();
        if (off !== paintedOffset && todosCanvas && !editor.editing()) {
          paintedOffset = off;
          jump(todosCanvas, "translateY", -off);
        }
        const pull = -off;
        if (pull !== paintedPull) {
          paintedPull = pull;
          paintPull(pull);
        }
      } else if (screenName === "lists") {
        listsScroller.step();
        const loff = listsScroller.offset();
        const listsCanvas = listsScreen.canvas();
        if (loff !== paintedListsOffset && listsCanvas) {
          paintedListsOffset = loff;
          jump(listsCanvas, "translateY", -loff);
        }
      }
    });
    $a(() => {
      for (const slot of slots) {
        if (slot.node)
          jump(slot.node, "translateY", PARKED_Y);
      }
      if (previewNode) {
        jump(previewNode, "height", 0);
        jump(previewNode, "opacity", 0);
      }
      if (footerNode)
        jump(footerNode, "translateY", VIEW_H);
    });
    return (() => {
      const _n15 = createComponent(View, {
        class: "w-full h-full bg-[#000000] overflow-hidden"
      }, () => {
        const _n12 = createComponent(View, {
          nodeRef: () => (node) => {
            todosCanvas = node ?? null;
          },
          class: "absolute left-0 right-0 top-0",
          style: () => ({
            height: VIEW_H,
            translateY: TODOS_PARKED_Y
          })
        }, () => {
          const _n2 = createComponent(View, {
            nodeRef: () => (node) => {
              topSwitchNode = node ?? null;
            },
            class: "absolute left-0 right-0 items-center justify-center",
            style: () => ({
              translateY: -2 * ROW_H,
              height: ROW_H,
              opacity: 0
            })
          }, () => {
            const _n1 = createComponent(Text2, {
              class: "text-xl font-bold text-white"
            }, () => {
              const _n0 = _t02();
              return _n0;
            });
            return _n1;
          });
          const _n6 = createComponent(View, {
            class: "absolute left-0 right-0",
            style: () => ({
              translateY: -ROW_H,
              height: ROW_H,
              perspective: 400
            })
          }, () => {
            const _n5 = createComponent(View, {
              nodeRef: () => (node) => {
                flapNode = node ?? null;
              },
              class: "absolute inset-0 flex-row items-center pl-3 bg-gradient-to-b from-[#f50018] to-[#e00016]",
              style: {
                originY: 0.5,
                rotateX: -90,
                opacity: 0
              }
            }, () => {
              const _n4 = createComponent(Text2, {
                class: "text-xl font-bold text-white"
              }, c(() => {
                const _n3 = createNodes(() => flapText.value);
                return _n3;
              }, {
                _: 8
              }));
              return _n4;
            });
            return _n5;
          });
          const _n7 = createComponent(View, {
            nodeRef: () => (node) => {
              previewNode = node ?? null;
            },
            class: "absolute left-0 right-0 top-0 bg-gradient-to-b from-[#f50018] to-[#e00016]"
          });
          const _n10 = createComponent(View, {
            nodeRef: () => (node) => {
              footerNode = node ?? null;
            },
            class: "absolute left-0 right-0 items-center justify-center",
            style: () => ({
              height: 2 * ROW_H
            })
          }, () => {
            const _n9 = createComponent(Text2, {
              class: () => hasDone.value ? "text-xl font-bold text-white" : "text-xl font-bold text-[#333333]"
            }, () => {
              const _n8 = _t12();
              return _n8;
            });
            return _n9;
          });
          const _n11 = createNodes(() => slots.map((slot) => renderRow(slot)));
          return [_n2, _n6, _n7, _n10, _n11];
        });
        const _n13 = createNodes(() => listsScreen.view, () => kb.view);
        return [_n12, _n13];
      }, true);
      return _n15;
    })();
  };

  // apps/clear/main.tsx
  mount(() => (() => {
    const _n0 = createComponent(app_default, null, null, true);
    return _n0;
  })());
})();
 