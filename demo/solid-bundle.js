(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // solid-host/node_modules/solid-js/dist/solid.js
  function getContextId(count) {
    const num = String(count), len = num.length - 1;
    return sharedConfig.context.id + (len ? String.fromCharCode(96 + len) : "") + num;
  }
  function setHydrateContext(context) {
    sharedConfig.context = context;
  }
  function createSignal(value, options) {
    options = options ? Object.assign({}, signalOptions, options) : signalOptions;
    const s = {
      value,
      observers: null,
      observerSlots: null,
      comparator: options.equals || void 0
    };
    const setter = (value2) => {
      if (typeof value2 === "function") {
        if (Transition && Transition.running && Transition.sources.has(s)) value2 = value2(s.tValue);
        else value2 = value2(s.value);
      }
      return writeSignal(s, value2);
    };
    return [readSignal.bind(s), setter];
  }
  function createEffect(fn, value, options) {
    runEffects = runUserEffects;
    const c = createComputation(fn, value, false, STALE), s = SuspenseContext && useContext(SuspenseContext);
    if (s) c.suspense = s;
    if (!options || !options.render) c.user = true;
    Effects ? Effects.push(c) : updateComputation(c);
  }
  function untrack(fn) {
    if (!ExternalSourceConfig && Listener === null) return fn();
    const listener = Listener;
    Listener = null;
    try {
      if (ExternalSourceConfig) return ExternalSourceConfig.untrack(fn);
      return fn();
    } finally {
      Listener = listener;
    }
  }
  function onCleanup(fn) {
    if (Owner === null) ;
    else if (Owner.cleanups === null) Owner.cleanups = [fn];
    else Owner.cleanups.push(fn);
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
          sources: /* @__PURE__ */ new Set(),
          effects: [],
          promises: /* @__PURE__ */ new Set(),
          disposed: /* @__PURE__ */ new Set(),
          queue: /* @__PURE__ */ new Set(),
          running: true
        });
        t.done || (t.done = new Promise((res) => t.resolve = res));
        t.running = true;
      }
      runUpdates(fn, false);
      Listener = Owner = null;
      return t ? t.done : void 0;
    });
  }
  function useContext(context) {
    let value;
    return Owner && Owner.context && (value = Owner.context[context.id]) !== void 0 ? value : context.defaultValue;
  }
  function readSignal() {
    const runningTransition = Transition && Transition.running;
    if (this.sources && (runningTransition ? this.tState : this.state)) {
      if ((runningTransition ? this.tState : this.state) === STALE) updateComputation(this);
      else {
        const updates = Updates;
        Updates = null;
        runUpdates(() => lookUpstream(this), false);
        Updates = updates;
      }
    }
    if (Listener) {
      const sSlot = this.observers ? this.observers.length : 0;
      if (!Listener.sources) {
        Listener.sources = [this];
        Listener.sourceSlots = [sSlot];
      } else {
        Listener.sources.push(this);
        Listener.sourceSlots.push(sSlot);
      }
      if (!this.observers) {
        this.observers = [Listener];
        this.observerSlots = [Listener.sources.length - 1];
      } else {
        this.observers.push(Listener);
        this.observerSlots.push(Listener.sources.length - 1);
      }
    }
    if (runningTransition && Transition.sources.has(this)) return this.tValue;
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
        if (!TransitionRunning) node.value = value;
      } else node.value = value;
      if (node.observers && node.observers.length) {
        runUpdates(() => {
          for (let i = 0; i < node.observers.length; i += 1) {
            const o = node.observers[i];
            const TransitionRunning = Transition && Transition.running;
            if (TransitionRunning && Transition.disposed.has(o)) continue;
            if (TransitionRunning ? !o.tState : !o.state) {
              if (o.pure) Updates.push(o);
              else Effects.push(o);
              if (o.observers) markDownstream(o);
            }
            if (!TransitionRunning) o.state = STALE;
            else o.tState = STALE;
          }
          if (Updates.length > 1e6) {
            Updates = [];
            if (IS_DEV) ;
            throw new Error();
          }
        }, false);
      }
    }
    return value;
  }
  function updateComputation(node) {
    if (!node.fn) return;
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
          node.tOwned = void 0;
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
        Transition.sources.add(node);
        node.tValue = nextValue;
      } else node.value = nextValue;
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
    if (Owner === null) ;
    else if (Owner !== UNOWNED) {
      if (Transition && Transition.running && Owner.pure) {
        if (!Owner.tOwned) Owner.tOwned = [c];
        else Owner.tOwned.push(c);
      } else {
        if (!Owner.owned) Owner.owned = [c];
        else Owner.owned.push(c);
      }
    }
    if (ExternalSourceConfig && c.fn) {
      const [track, trigger] = createSignal(void 0, {
        equals: false
      });
      const ordinary = ExternalSourceConfig.factory(c.fn, trigger);
      onCleanup(() => ordinary.dispose());
      const triggerInTransition = () => startTransition(trigger).then(() => inTransition.dispose());
      const inTransition = ExternalSourceConfig.factory(c.fn, triggerInTransition);
      c.fn = (x) => {
        track();
        return Transition && Transition.running ? inTransition.track(x) : ordinary.track(x);
      };
    }
    return c;
  }
  function runTop(node) {
    const runningTransition = Transition && Transition.running;
    if ((runningTransition ? node.tState : node.state) === 0) return;
    if ((runningTransition ? node.tState : node.state) === PENDING) return lookUpstream(node);
    if (node.suspense && untrack(node.suspense.inFallback)) return node.suspense.effects.push(node);
    const ancestors = [node];
    while ((node = node.owner) && (!node.updatedAt || node.updatedAt < ExecCount)) {
      if (runningTransition && Transition.disposed.has(node)) return;
      if (runningTransition ? node.tState : node.state) ancestors.push(node);
    }
    for (let i = ancestors.length - 1; i >= 0; i--) {
      node = ancestors[i];
      if (runningTransition) {
        let top = node, prev = ancestors[i + 1];
        while ((top = top.owner) && top !== prev) {
          if (Transition.disposed.has(top)) return;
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
    if (Updates) return fn();
    let wait = false;
    if (!init) Updates = [];
    if (Effects) wait = true;
    else Effects = [];
    ExecCount++;
    try {
      const res = fn();
      completeUpdates(wait);
      return res;
    } catch (err) {
      if (!wait) Effects = null;
      Updates = null;
      handleError(err);
    }
  }
  function completeUpdates(wait) {
    if (Updates) {
      if (Scheduler && Transition && Transition.running) scheduleQueue(Updates);
      else runQueue(Updates);
      Updates = null;
    }
    if (wait) return;
    let res;
    if (Transition) {
      if (!Transition.promises.size && !Transition.queue.size) {
        const sources = Transition.sources;
        const disposed = Transition.disposed;
        Effects.push.apply(Effects, Transition.effects);
        res = Transition.resolve;
        for (const e2 of Effects) {
          "tState" in e2 && (e2.state = e2.tState);
          delete e2.tState;
        }
        Transition = null;
        runUpdates(() => {
          for (const d of disposed) cleanNode(d);
          for (const v of sources) {
            v.value = v.tValue;
            if (v.owned) {
              for (let i = 0, len = v.owned.length; i < len; i++) cleanNode(v.owned[i]);
            }
            if (v.tOwned) v.owned = v.tOwned;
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
    if (e.length) runUpdates(() => runEffects(e), false);
    if (res) res();
  }
  function runQueue(queue) {
    for (let i = 0; i < queue.length; i++) runTop(queue[i]);
  }
  function scheduleQueue(queue) {
    for (let i = 0; i < queue.length; i++) {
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
  function runUserEffects(queue) {
    let i, userLength = 0;
    for (i = 0; i < queue.length; i++) {
      const e = queue[i];
      if (!e.user) runTop(e);
      else queue[userLength++] = e;
    }
    if (sharedConfig.context) {
      if (sharedConfig.count) {
        sharedConfig.effects || (sharedConfig.effects = []);
        sharedConfig.effects.push(...queue.slice(0, userLength));
        return;
      }
      setHydrateContext();
    }
    if (sharedConfig.effects && (sharedConfig.done || !sharedConfig.count)) {
      queue = [...sharedConfig.effects, ...queue];
      userLength += sharedConfig.effects.length;
      delete sharedConfig.effects;
    }
    for (i = 0; i < userLength; i++) runTop(queue[i]);
  }
  function lookUpstream(node, ignore) {
    const runningTransition = Transition && Transition.running;
    if (runningTransition) node.tState = 0;
    else node.state = 0;
    for (let i = 0; i < node.sources.length; i += 1) {
      const source = node.sources[i];
      if (source.sources) {
        const state = runningTransition ? source.tState : source.state;
        if (state === STALE) {
          if (source !== ignore && (!source.updatedAt || source.updatedAt < ExecCount)) runTop(source);
        } else if (state === PENDING) lookUpstream(source, ignore);
      }
    }
  }
  function markDownstream(node) {
    const runningTransition = Transition && Transition.running;
    for (let i = 0; i < node.observers.length; i += 1) {
      const o = node.observers[i];
      if (runningTransition ? !o.tState : !o.state) {
        if (runningTransition) o.tState = PENDING;
        else o.state = PENDING;
        if (o.pure) Updates.push(o);
        else Effects.push(o);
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
      for (i = node.tOwned.length - 1; i >= 0; i--) cleanNode(node.tOwned[i]);
      delete node.tOwned;
    }
    if (Transition && Transition.running && node.pure) {
      reset(node, true);
    } else if (node.owned) {
      for (i = node.owned.length - 1; i >= 0; i--) cleanNode(node.owned[i]);
      node.owned = null;
    }
    if (node.cleanups) {
      for (i = node.cleanups.length - 1; i >= 0; i--) node.cleanups[i]();
      node.cleanups = null;
    }
    if (Transition && Transition.running) node.tState = 0;
    else node.state = 0;
  }
  function reset(node, top) {
    if (!top) {
      node.tState = 0;
      Transition.disposed.add(node);
    }
    if (node.owned) {
      for (let i = 0; i < node.owned.length; i++) reset(node.owned[i]);
    }
  }
  function castError(err) {
    if (err instanceof Error) return err;
    return new Error(typeof err === "string" ? err : "Unknown error", {
      cause: err
    });
  }
  function runErrors(err, fns, owner) {
    try {
      for (const f of fns) f(err);
    } catch (e) {
      handleError(e, owner && owner.owner || null);
    }
  }
  function handleError(err, owner = Owner) {
    const fns = ERROR && owner && owner.context && owner.context[ERROR];
    const error = castError(err);
    if (!fns) throw error;
    if (Effects) Effects.push({
      fn() {
        runErrors(error, fns, owner);
      },
      state: STALE
    });
    else runErrors(error, fns, owner);
  }
  var sharedConfig, IS_DEV, equalFn, $PROXY, $TRACK, $DEVCOMP, signalOptions, ERROR, runEffects, STALE, PENDING, UNOWNED, Owner, Transition, Scheduler, ExternalSourceConfig, Listener, Updates, Effects, ExecCount, transPending, setTransPending, SuspenseContext, FALLBACK;
  var init_solid = __esm({
    "solid-host/node_modules/solid-js/dist/solid.js"() {
      sharedConfig = {
        context: void 0,
        registry: void 0,
        effects: void 0,
        done: false,
        getContextId() {
          return getContextId(this.context.count);
        },
        getNextContextId() {
          return getContextId(this.context.count++);
        }
      };
      IS_DEV = false;
      equalFn = (a, b) => a === b;
      $PROXY = Symbol("solid-proxy");
      $TRACK = Symbol("solid-track");
      $DEVCOMP = Symbol("solid-dev-component");
      signalOptions = {
        equals: equalFn
      };
      ERROR = null;
      runEffects = runQueue;
      STALE = 1;
      PENDING = 2;
      UNOWNED = {
        owned: null,
        cleanups: null,
        context: null,
        owner: null
      };
      Owner = null;
      Transition = null;
      Scheduler = null;
      ExternalSourceConfig = null;
      Listener = null;
      Updates = null;
      Effects = null;
      ExecCount = 0;
      [transPending, setTransPending] = /* @__PURE__ */ createSignal(false);
      FALLBACK = Symbol("fallback");
    }
  });

  // solid-host/solid-app.js
  var require_solid_app = __commonJS({
    "solid-host/solid-app.js"() {
      init_solid();
      var S = __pocket.size();
      var W = S[0];
      var H = S[1];
      var FONT = {
        "0": [62, 81, 73, 69, 62],
        "1": [0, 66, 127, 64, 0],
        "2": [66, 97, 81, 73, 70],
        "3": [33, 65, 69, 75, 49],
        "4": [24, 20, 18, 127, 16],
        "5": [39, 69, 69, 69, 57],
        "6": [60, 74, 73, 73, 48],
        "7": [1, 113, 9, 5, 3],
        "8": [54, 73, 73, 73, 54],
        "9": [6, 73, 73, 41, 30],
        "A": [124, 18, 17, 18, 124],
        "B": [127, 73, 73, 73, 54],
        "C": [62, 65, 65, 65, 34],
        "D": [127, 65, 65, 34, 28],
        "E": [127, 73, 73, 73, 65],
        "F": [127, 9, 9, 9, 1],
        "G": [62, 65, 73, 73, 122],
        "H": [127, 8, 8, 8, 127],
        "I": [0, 65, 127, 65, 0],
        "J": [32, 64, 65, 63, 1],
        "K": [127, 8, 20, 34, 65],
        "L": [127, 64, 64, 64, 64],
        "M": [127, 2, 12, 2, 127],
        "N": [127, 4, 8, 16, 127],
        "O": [62, 65, 65, 65, 62],
        "P": [127, 9, 9, 9, 6],
        "Q": [62, 65, 81, 33, 94],
        "R": [127, 9, 25, 41, 70],
        "S": [70, 73, 73, 73, 49],
        "T": [1, 1, 127, 1, 1],
        "U": [63, 64, 64, 64, 63],
        "V": [31, 32, 64, 32, 31],
        "W": [127, 32, 24, 32, 127],
        "X": [99, 20, 8, 20, 99],
        "Y": [3, 4, 120, 4, 3],
        "Z": [97, 81, 73, 69, 67],
        ":": [0, 54, 54, 0, 0],
        "+": [8, 8, 62, 8, 8],
        "-": [8, 8, 8, 8, 8],
        "/": [32, 16, 8, 4, 2],
        ".": [0, 96, 96, 0, 0],
        " ": [0, 0, 0, 0, 0]
      };
      var glyphCache = {};
      function glyphBuf(ch, sc, fg, bg) {
        const key = ch + "@" + sc + "@" + fg.join(",");
        let buf = glyphCache[key];
        if (buf) return buf;
        const gl = FONT[ch];
        const w = 5 * sc, h = 7 * sc;
        buf = new Uint8Array(w * h * 4);
        for (let i = 0; i < w * h; i++) {
          buf[i * 4] = bg[2];
          buf[i * 4 + 1] = bg[1];
          buf[i * 4 + 2] = bg[0];
          buf[i * 4 + 3] = 255;
        }
        const [r, g, b] = fg;
        if (gl) {
          for (let col = 0; col < 5; col++) {
            const bits = gl[col];
            for (let row = 0; row < 7; row++) {
              if (bits >> row & 1) {
                for (let dy = 0; dy < sc; dy++) {
                  let off = ((row * sc + dy) * w + col * sc) * 4;
                  for (let dx = 0; dx < sc; dx++) {
                    buf[off] = b;
                    buf[off + 1] = g;
                    buf[off + 2] = r;
                    buf[off + 3] = 255;
                    off += 4;
                  }
                }
              }
            }
          }
        }
        glyphCache[key] = buf;
        return buf;
      }
      function drawText(x, y, str, fg, bg, sc) {
        sc = sc || 1;
        let cx = x;
        for (const ch of String(str)) {
          __pocket.blitBuf(cx, y, 5 * sc, 7 * sc, glyphBuf(ch, sc, fg, bg || BG));
          cx += 6 * sc;
        }
      }
      function textW(str, sc) {
        return String(str).length * 6 * sc - sc;
      }
      function drawTextCentered(cx, y, str, r, g, b, sc) {
        drawText(cx - (textW(str, sc) >> 1), y, str, r, g, b, sc);
      }
      function roundRect(x, y, w, h, rad, r, g, b) {
        const rr = Math.min(rad, w >> 2, h >> 2);
        __pocket.fillRect(x + rr, y, w - 2 * rr, h, r, g, b);
        __pocket.fillRect(x, y + rr, rr, h - 2 * rr, r, g, b);
        __pocket.fillRect(x + w - rr, y + rr, rr, h - 2 * rr, r, g, b);
      }
      var BG = [10, 14, 22];
      var CARD = [22, 28, 44];
      var CARD_HI = [30, 38, 58];
      var BORDER = [40, 52, 78];
      var ACCENT = [0, 220, 220];
      var ACCENT_DIM = [0, 96, 100];
      var PURPLE = [124, 108, 255];
      var GREEN = [80, 220, 120];
      var RED = [235, 92, 70];
      var ORANGE = [255, 170, 70];
      var PINK = [255, 110, 180];
      var TEXT = [240, 244, 255];
      var DIM = [122, 134, 160];
      var [count, setCount] = createSignal(0);
      var [colorIdx, setColorIdx] = createSignal(0);
      var [bright, setBright] = createSignal(70);
      var [waveOn, setWaveOn] = createSignal(true);
      var [fps, setFps] = createSignal(0);
      var [pressed, setPressed] = createSignal("");
      var CORE_VER = String(__pocket.coreVersion() || "?").toUpperCase();
      var SWATCHES = [ACCENT, PURPLE, GREEN, ORANGE, RED, PINK];
      var SWATCH_NAMES = ["CYAN", "PURPLE", "GREEN", "AMBER", "RED", "PINK"];
      var L = {
        headerH: 130,
        card1: { x: 60, y: 170, w: 880, h: 560 },
        card2: { x: 980, y: 170, w: 1008, h: 560 },
        card3: { x: 60, y: 770, w: 1928, h: 700 },
        minus: { x: 150, y: 560, w: 220, h: 150 },
        plus: { x: 650, y: 560, w: 220, h: 150 },
        track: { x: 1060, y: 360, w: 620, h: 36 },
        swY: 470,
        swX: 1040,
        swS: 90,
        swGap: 26,
        toggle: { x: 1790, y: 455, w: 130, h: 76 }
      };
      function inRect(x, y, rc) {
        return x >= rc.x && x < rc.x + rc.w && y >= rc.y && y < rc.y + rc.h;
      }
      var ptr = { down: false, x: 0, y: 0, seq: -1, fired: false, lastMs: 0, dragSlider: false };
      var wall = 0;
      var frameN = 0;
      createEffect(() => {
        const c = count(), ci = colorIdx(), br = bright(), wOn = waveOn(), f = fps(), pr = pressed();
        const accent = SWATCHES[ci];
        __pocket.clear(BG[0], BG[1], BG[2]);
        drawText(60, 42, "POCKETJS", TEXT, BG, 6);
        drawText(60, 96, "CORE:" + CORE_VER, ACCENT_DIM, BG, 3);
        __pocket.fillRect(60, 118, W - 120, 2, BORDER[0], BORDER[1], BORDER[2]);
        const fs = "FPS:" + Math.round(f);
        drawText(W - 60 - textW(fs, 4), 46, fs, DIM, BG, 4);
        const dot = f > 50 ? GREEN : f > 25 ? ORANGE : RED;
        roundRect(W - 60 - textW(fs, 4) - 44, 48, 26, 26, 8, dot[0], dot[1], dot[2]);
        const c1 = L.card1;
        roundRect(c1.x, c1.y, c1.w, c1.h, 28, CARD[0], CARD[1], CARD[2]);
        __pocket.fillRect(c1.x, c1.y, c1.w, 3, BORDER[0], BORDER[1], BORDER[2]);
        drawText(c1.x + 44, c1.y + 40, "COUNTER", DIM, CARD, 4);
        const cs = String(c);
        drawTextCentered(c1.x + c1.w / 2, c1.y + 150, cs, TEXT, CARD, 16);
        drawText(c1.x + 90, c1.y + 300, "CORE ENGINE", ACCENT_DIM, CARD, 2);
        __pocket.coreGradient(c1.x + 90, c1.y + 340, 700, 44);
        const minusRect = { x: c1.x + 90, y: c1.y + 390, w: 220, h: 140 };
        const plusRect = { x: c1.x + c1.w - 310, y: c1.y + 390, w: 220, h: 140 };
        const mAct = pr === "minus", pAct = pr === "plus";
        roundRect(
          minusRect.x,
          minusRect.y,
          minusRect.w,
          minusRect.h,
          22,
          mAct ? ACCENT_DIM[0] : CARD_HI[0],
          mAct ? ACCENT_DIM[1] : CARD_HI[1],
          mAct ? ACCENT_DIM[2] : CARD_HI[2]
        );
        roundRect(
          plusRect.x,
          plusRect.y,
          plusRect.w,
          plusRect.h,
          22,
          pAct ? ACCENT_DIM[0] : CARD_HI[0],
          pAct ? ACCENT_DIM[1] : CARD_HI[1],
          pAct ? ACCENT_DIM[2] : CARD_HI[2]
        );
        drawTextCentered(minusRect.x + minusRect.w / 2, minusRect.y + 48, "-", mAct ? BG : TEXT, mAct ? ACCENT_DIM : CARD_HI, 8);
        drawTextCentered(plusRect.x + plusRect.w / 2, plusRect.y + 48, "+", pAct ? BG : TEXT, pAct ? ACCENT_DIM : CARD_HI, 8);
        const c2 = L.card2;
        roundRect(c2.x, c2.y, c2.w, c2.h, 28, CARD[0], CARD[1], CARD[2]);
        __pocket.fillRect(c2.x, c2.y, c2.w, 3, BORDER[0], BORDER[1], BORDER[2]);
        drawText(c2.x + 44, c2.y + 40, "CONTROLS", DIM, CARD, 4);
        drawText(c2.x + 44, c2.y + 130, "BRIGHTNESS", TEXT, CARD, 3);
        const tr = L.track;
        const trY = c2.y + 210;
        roundRect(tr.x, trY, tr.w, tr.h, 16, 14, 18, 30);
        const fillW = (tr.w - 8) * br / 100 | 0;
        if (fillW > 4) roundRect(tr.x + 4, trY + 4, fillW, tr.h - 8, 12, accent[0], accent[1], accent[2]);
        const knobX = tr.x + 4 + fillW - 30;
        roundRect(knobX, trY - 26, 60, tr.h + 52, 16, TEXT[0], TEXT[1], TEXT[2]);
        drawText(tr.x + tr.w + 26, trY - 6, String(br), DIM, CARD, 4);
        drawText(c2.x + 44, c2.y + 330, "ACCENT", TEXT, CARD, 3);
        for (let i = 0; i < SWATCHES.length; i++) {
          const sx = c2.x + 44 + i * (L.swS + L.swGap);
          const sy = c2.y + 400;
          const sel = i === ci;
          if (sel) {
            roundRect(sx - 8, sy - 8, L.swS + 16, L.swS + 16, 14, TEXT[0], TEXT[1], TEXT[2]);
            drawText(sx - 8, sy + L.swS + 14, SWATCH_NAMES[i], TEXT, CARD, 2);
          }
          roundRect(sx, sy, L.swS, L.swS, 14, SWATCHES[i][0], SWATCHES[i][1], SWATCHES[i][2]);
        }
        const tg = L.toggle;
        drawText(L.toggle.x + 8, L.toggle.y - 44, "WAVE", TEXT, CARD, 3);
        roundRect(tg.x, tg.y, tg.w, tg.h, 36, wOn ? ACCENT_DIM[0] : 14, wOn ? ACCENT_DIM[1] : 18, wOn ? ACCENT_DIM[2] : 30);
        const knobTX = wOn ? tg.x + tg.w - 70 : tg.x + 10;
        roundRect(knobTX, tg.y + 8, 64, tg.h - 16, 26, TEXT[0], TEXT[1], TEXT[2]);
        const c3 = L.card3;
        roundRect(c3.x, c3.y, c3.w, c3.h, 28, CARD[0], CARD[1], CARD[2]);
        __pocket.fillRect(c3.x, c3.y, c3.w, 3, BORDER[0], BORDER[1], BORDER[2]);
        drawText(c3.x + 44, c3.y + 40, "WAVE / 60FPS", DIM, CARD, 4);
        const phase = wall / 16.7 * 0.045;
        const base = c3.y + 400;
        const amp = 170;
        for (let i = 0; i < 3; i++) {
          const col = i === 0 ? accent : i === 1 ? PURPLE : DIM;
          const a2 = amp * (1 - i * 0.28);
          const ph = phase * (1 + i * 0.35) + i * 2.1;
          for (let x = 0; x < c3.w - 88; x += 6) {
            const yy = base + Math.sin(x * 0.011 + ph) * a2 * (wOn ? 1 : 0.12) + Math.sin(x * 4e-3 + ph * 0.6) * a2 * 0.3;
            __pocket.fillRect(c3.x + 44 + x, yy - 2, 4, 5, col[0], col[1], col[2]);
          }
        }
      });
      function hit(x, y) {
        const c1 = L.card1;
        if (inRect(x, y, { x: c1.x + 90, y: c1.y + 390, w: 220, h: 140 })) return "minus";
        if (inRect(x, y, { x: c1.x + c1.w - 310, y: c1.y + 390, w: 220, h: 140 })) return "plus";
        const tg = L.toggle;
        if (inRect(x, y, tg)) return "toggle";
        for (let i = 0; i < SWATCHES.length; i++) {
          const sx = L.card2.x + 44 + i * (L.swS + L.swGap), sy = L.card2.y + 400;
          if (x >= sx && x < sx + L.swS && y >= sy && y < sy + L.swS) return "swatch" + i;
        }
        return null;
      }
      var lastSeq = -1;
      globalThis.__frame = function(evs) {
        wall += 16.7;
        if ((frameN++ & 15) === 0) setFps(__pocket.stats().fps);
        for (let i = 0; i < evs.length; i++) {
          const e = evs[i];
          ptr.x = e.rx / 65535 * W;
          ptr.y = e.ry / 65535 * H;
          ptr.lastMs = wall;
          if (e.seq !== lastSeq) {
            lastSeq = e.seq;
            ptr.down = true;
            ptr.fired = false;
            ptr.dragSlider = false;
            const h = hit(ptr.x, ptr.y);
            if (h === "minus") {
              setCount((c) => __pocket.coreAdd(c, -1));
              ptr.fired = true;
              setPressed("minus");
            } else if (h === "plus") {
              setCount((c) => __pocket.coreAdd(c, 1));
              ptr.fired = true;
              setPressed("plus");
            } else if (h === "toggle") {
              setWaveOn((w) => !w);
              ptr.fired = true;
              setPressed("toggle");
            } else if (h && h.indexOf("swatch") === 0) {
              setColorIdx(+h.slice(6));
              ptr.fired = true;
              setPressed(h);
            }
          } else if (ptr.down) {
            const tr = L.track;
            const trY = L.card2.y + 210;
            if ((ptr.dragSlider || inRect(ptr.x, ptr.y, { x: tr.x - 40, y: trY - 60, w: tr.w + 80, h: tr.h + 120 })) && !ptr.fired) {
              ptr.dragSlider = true;
              let v = (ptr.x - tr.x - 4) / (tr.w - 8) * 100 | 0;
              if (v < 0) v = 0;
              if (v > 100) v = 100;
              setBright(v);
              setPressed("slider");
            }
          }
          if (ptr.down && !ptr.fired) {
            const h = hit(ptr.x, ptr.y);
            setPressed(h || "");
          }
        }
        if (ptr.down && wall - ptr.lastMs > 150) {
          ptr.down = false;
          setPressed("");
        }
        __pocket.markDirty();
      };
    }
  });
  require_solid_app();
})();
