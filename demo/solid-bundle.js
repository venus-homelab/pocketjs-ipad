(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // solid-host/node_modules/solid-js/dist/solid.js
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
  function createRenderEffect(fn, value, options) {
    const c = createComputation(fn, value, false, STALE);
    if (Scheduler && Transition && Transition.running) Updates.push(c);
    else updateComputation(c);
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
  var IS_DEV, equalFn, $PROXY, $TRACK, $DEVCOMP, signalOptions, ERROR, runEffects, STALE, PENDING, UNOWNED, Owner, Transition, Scheduler, ExternalSourceConfig, Listener, Updates, Effects, ExecCount, transPending, setTransPending, SuspenseContext, FALLBACK;
  var init_solid = __esm({
    "solid-host/node_modules/solid-js/dist/solid.js"() {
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
      var SWATCHES = [ACCENT, PURPLE, GREEN, ORANGE, RED, PINK];
      var SWATCH_NAMES = ["CYAN", "PURPLE", "GREEN", "AMBER", "RED", "PINK"];
      var CW = 2048;
      var CH = 1536;
      var [devOri, setDevOri] = createSignal(3);
      var ROT = 0;
      var UW = CW;
      var VH = CH;
      var CAL = { 3: 0, 4: 180, 1: 90, 2: 270 };
      function applyOrientation(o) {
        const rot = CAL[o] !== void 0 ? CAL[o] : 0;
        if (rot !== ROT) {
          ROT = rot;
          glyphCacheClear();
        }
        UW = ROT === 90 || ROT === 270 ? CH : CW;
        VH = ROT === 90 || ROT === 270 ? CW : CH;
      }
      var _tx = 0;
      var _ty = 0;
      var _tw = 0;
      var _th = 0;
      function tRect(x, y, w, h) {
        if (ROT === 0) {
          _tx = x;
          _ty = y;
          _tw = w;
          _th = h;
          return;
        }
        if (ROT === 90) {
          _tx = y;
          _ty = UW - x - w;
          _tw = h;
          _th = w;
          return;
        }
        if (ROT === 180) {
          _tx = UW - x - w;
          _ty = VH - y - h;
          _tw = w;
          _th = h;
          return;
        }
        _tx = VH - y - h;
        _ty = x;
        _tw = h;
        _th = w;
      }
      function invPt(px, py) {
        if (ROT === 0) return [px, py];
        if (ROT === 90) return [UW - py, px];
        if (ROT === 180) return [UW - px, VH - py];
        return [py, VH - px];
      }
      var S = 1;
      var lastS = 1;
      var [scaleSig, setScaleSig] = createSignal(1);
      function fillRect(x, y, w, h, r, g, b) {
        tRect(x, y, w, h);
        if (S === 1) {
          __pocket.fillRect(_tx, _ty, _tw, _th, r, g, b);
          return;
        }
        __pocket.fillRect(
          Math.round(_tx / S),
          Math.round(_ty / S),
          Math.max(1, Math.round(_tw / S)),
          Math.max(1, Math.round(_th / S)),
          r,
          g,
          b
        );
      }
      var glyphCache = {};
      function glyphCacheClear() {
        for (const k in glyphCache) delete glyphCache[k];
      }
      function glyphBuf(ch, sc, fg, bg) {
        const rot = ROT % 180;
        const Si = S >= 2 ? S | 0 : 1;
        const key = ch + "@" + sc + "@" + fg.join(",") + "@" + bg.join(",") + "@" + rot + "@" + Si;
        let buf = glyphCache[key];
        if (buf) return buf;
        const gl = FONT[ch];
        let w = 5 * sc, h = 7 * sc;
        if (rot === 90) {
          w = 7 * sc;
          h = 5 * sc;
        }
        const full = new Uint8Array(w * h * 4);
        for (let i = 0; i < w * h; i++) {
          full[i * 4] = bg[2];
          full[i * 4 + 1] = bg[1];
          full[i * 4 + 2] = bg[0];
          full[i * 4 + 3] = 255;
        }
        const putF = (sx, sy) => {
          for (let dy = 0; dy < sc; dy++) {
            let off = ((sy + dy) * w + sx) * 4;
            for (let dx = 0; dx < sc; dx++) {
              full[off] = fg[2];
              full[off + 1] = fg[1];
              full[off + 2] = fg[0];
              full[off + 3] = 255;
              off += 4;
            }
          }
        };
        if (gl) {
          for (let col = 0; col < 5; col++) {
            const bits = gl[col];
            for (let row = 0; row < 7; row++) {
              if (bits >> row & 1) {
                if (rot === 0) putF(col * sc, row * sc);
                else putF(row * sc, (4 - col) * sc);
              }
            }
          }
        }
        if (Si === 1) {
          glyphCache[key] = full;
          return full;
        }
        const bw = Math.max(1, Math.round(w / Si)), bh = Math.max(1, Math.round(h / Si));
        buf = new Uint8Array(bw * bh * 4);
        for (let y = 0; y < bh; y++) {
          for (let x = 0; x < bw; x++) {
            let r = 0, g = 0, b = 0, n = 0;
            for (let dy = 0; dy < Si; dy++) {
              const py = Math.min(h - 1, y * Si + dy);
              for (let dx = 0; dx < Si; dx++) {
                const px = Math.min(w - 1, x * Si + dx);
                const o = (py * w + px) * 4;
                r += full[o];
                g += full[o + 1];
                b += full[o + 2];
                n++;
              }
            }
            const d = (y * bw + x) * 4;
            buf[d] = r / n | 0;
            buf[d + 1] = g / n | 0;
            buf[d + 2] = b / n | 0;
            buf[d + 3] = 255;
          }
        }
        glyphCache[key] = buf;
        return buf;
      }
      function drawText(x, y, str, fg, bg, sc) {
        sc = sc || 1;
        const M = glyphMetrics(sc), bw = M[0], bh = M[1];
        const Si = S >= 2 ? S | 0 : 1;
        let cx = x, cy = y;
        for (const ch of String(str)) {
          tRect(cx, cy, bw, bh);
          const bx = S === 1 ? _tx : Math.round(_tx / S);
          const by = S === 1 ? _ty : Math.round(_ty / S);
          __pocket.blitBuf(bx, by, bw, bh, glyphBuf(ch, sc, fg, bg));
          cx += M[2] * Si;
        }
      }
      function glyphMetrics(sc) {
        const Si = S >= 2 ? S | 0 : 1;
        const rot90 = ROT % 180 === 90;
        const bw = Math.max(1, Math.round((rot90 ? 7 * sc : 5 * sc) / Si));
        const bh = Math.max(1, Math.round((rot90 ? 5 * sc : 7 * sc) / Si));
        return [bw, bh, bw + Math.max(1, Math.round(sc / Si))];
      }
      function textW(str, sc) {
        const M = glyphMetrics(sc);
        const Si = S >= 2 ? S | 0 : 1;
        const len = String(str).length;
        return ((len - 1) * M[2] + M[0]) * Si;
      }
      function drawTextC(cx, y, str, fg, bg, sc) {
        drawText(cx - (textW(str, sc) >> 1), y, str, fg, bg, sc);
      }
      function roundRect(x, y, w, h, rad, r, g, b) {
        const rr = Math.min(rad, w >> 2, h >> 2);
        fillRect(x + rr, y, w - 2 * rr, h, r, g, b);
        fillRect(x, y + rr, rr, h - 2 * rr, r, g, b);
        fillRect(x + w - rr, y + rr, rr, h - 2 * rr, r, g, b);
      }
      var [count, setCount] = createSignal(0);
      var [colorIdx, setColorIdx] = createSignal(0);
      var [bright, setBright] = createSignal(70);
      var [waveOn, setWaveOn] = createSignal(true);
      var [fps, setFps] = createSignal(0);
      var [pressed, setPressed] = createSignal("");
      var CORE_VER = String(__pocket.coreVersion() || "?").toUpperCase();
      var L = null;
      var ptr = { down: false, x: 0, y: 0, seq: -1, fired: false, lastMs: 0, dragSlider: false };
      var lastSeq = -1;
      var wall = 0;
      var frameN = 0;
      function makeLayout(UW2, VH2) {
        const m = 40, gap = 30;
        const headH = 130;
        const bodyY = headH + 40;
        const bodyH = VH2 - bodyY - m;
        if (UW2 >= VH2) {
          const cw = UW2 - 2 * m - gap;
          return {
            mode: "L",
            headH,
            c1: { x: m, y: bodyY, w: cw * 0.45 | 0, h: bodyH * 0.56 | 0 },
            c2: { x: m + (cw * 0.45 | 0) + gap, y: bodyY, w: cw * 0.55 | 0, h: bodyH * 0.56 | 0 },
            c3: { x: m, y: bodyY + (bodyH * 0.56 | 0) + gap, w: UW2 - 2 * m, h: bodyH - (bodyH * 0.56 | 0) - gap },
            bw: 220,
            bh: 140
          };
        }
        return {
          mode: "P",
          headH,
          c1: { x: m, y: bodyY, w: UW2 - 2 * m, h: bodyH * 0.38 | 0 },
          c2: { x: m, y: bodyY + (bodyH * 0.38 | 0) + gap, w: UW2 - 2 * m, h: bodyH * 0.34 | 0 },
          c3: { x: m, y: bodyY + (bodyH * 0.38 | 0) + (bodyH * 0.34 | 0) + 2 * gap, w: UW2 - 2 * m, h: bodyH - (bodyH * 0.38 | 0) - (bodyH * 0.34 | 0) - 2 * gap },
          bw: 200,
          bh: 120
        };
      }
      function cardParts(c, bw, bh) {
        return {
          minus: { x: c.x + 60, y: c.y + c.h - bh - 30, w: bw, h: bh },
          plus: { x: c.x + c.w - bw - 60, y: c.y + c.h - bh - 30, w: bw, h: bh },
          track: { x: c.x + 60, y: c.y + 170, w: Math.max(200, c.w - 340), h: 36 },
          swX: c.x + 60,
          swY: c.y + 300,
          swS: Math.min(90, (c.w - 120 - 180) / 6 - 26 | 0),
          swGap: 26,
          toggle: { x: c.x + c.w - bw - 60, y: c.y + 300, w: Math.max(100, bw - 60), h: 76 }
        };
      }
      function inRect(x, y, rc) {
        return x >= rc.x && x < rc.x + rc.w && y >= rc.y && y < rc.y + rc.h;
      }
      function hit(x, y) {
        if (inRect(x, y, PB.minus)) return "minus";
        if (inRect(x, y, PB.plus)) return "plus";
        if (inRect(x, y, P.toggle)) return "toggle";
        for (let i = 0; i < SWATCHES.length; i++) {
          const sx = P.swX + i * (P.swS + P.swGap);
          if (x >= sx && x < sx + P.swS && y >= P.swY && y < P.swY + P.swS) return "swatch" + i;
        }
        return null;
      }
      var P = null;
      var PB = null;
      createRenderEffect(() => {
        const c = count(), ci = colorIdx(), f = fps(), pr = pressed(), wOn = waveOn(), sEnrolled = scaleSig();
        if (!L || !P) return;
        const accent = SWATCHES[ci];
        fillRect(0, 0, UW, VH, BG[0], BG[1], BG[2]);
        drawText(60, 42, "POCKETJS", TEXT, BG, 6);
        drawText(60, 96, "CORE:" + CORE_VER, ACCENT_DIM, BG, 3);
        fillRect(60, L.headH - 12, UW - 120, 2, BORDER[0], BORDER[1], BORDER[2]);
        const fs = "FPS:" + Math.round(f);
        drawText(UW - 60 - textW(fs, 4), 46, fs, DIM, BG, 4);
        const dot = f > 50 ? GREEN : f > 25 ? ORANGE : RED;
        roundRect(UW - 60 - textW(fs, 4) - 44, 48, 26, 26, 8, dot[0], dot[1], dot[2]);
        const c1 = L.c1;
        roundRect(c1.x, c1.y, c1.w, c1.h, 28, CARD[0], CARD[1], CARD[2]);
        fillRect(c1.x, c1.y, c1.w, 3, BORDER[0], BORDER[1], BORDER[2]);
        drawText(c1.x + 44, c1.y + 40, "COUNTER", DIM, CARD, 4);
        drawText(c1.x + 44, c1.y + 96, "CORE ENGINE", ACCENT_DIM, CARD, 2);
        fillRect(c1.x + 260, c1.y + 96, Math.min(320, Math.max(100, c1.w - 320)), 28, ACCENT_DIM[0], ACCENT_DIM[1], ACCENT_DIM[2]);
        drawTextC(c1.x + c1.w / 2, c1.y + (c1.h - 140 >> 1), String(c), TEXT, CARD, L.mode === "L" ? 16 : 12);
        const mAct = pr === "minus", pAct = pr === "plus";
        roundRect(
          PB.minus.x,
          PB.minus.y,
          PB.minus.w,
          PB.minus.h,
          22,
          mAct ? ACCENT_DIM[0] : CARD_HI[0],
          mAct ? ACCENT_DIM[1] : CARD_HI[1],
          mAct ? ACCENT_DIM[2] : CARD_HI[2]
        );
        roundRect(
          PB.plus.x,
          PB.plus.y,
          PB.plus.w,
          PB.plus.h,
          22,
          pAct ? ACCENT_DIM[0] : CARD_HI[0],
          pAct ? ACCENT_DIM[1] : CARD_HI[1],
          pAct ? ACCENT_DIM[2] : CARD_HI[2]
        );
        drawTextC(PB.minus.x + PB.minus.w / 2, PB.minus.y + PB.minus.h / 2 - 28, "-", TEXT, mAct ? ACCENT_DIM : CARD_HI, 8);
        drawTextC(PB.plus.x + PB.plus.w / 2, PB.plus.y + PB.plus.h / 2 - 28, "+", TEXT, pAct ? ACCENT_DIM : CARD_HI, 8);
        const c2 = L.c2;
        roundRect(c2.x, c2.y, c2.w, c2.h, 28, CARD[0], CARD[1], CARD[2]);
        fillRect(c2.x, c2.y, c2.w, 3, BORDER[0], BORDER[1], BORDER[2]);
        drawText(c2.x + 44, c2.y + 40, "CONTROLS", DIM, CARD, 4);
        drawText(c2.x + 44, c2.y + 120, "BRIGHTNESS", TEXT, CARD, 3);
        const tr = P.track;
        roundRect(tr.x, tr.y, tr.w, tr.h, 16, 14, 18, 30);
        const fillW = (tr.w - 8) * bright() / 100 | 0;
        if (fillW > 4) roundRect(tr.x + 4, tr.y + 4, fillW, tr.h - 8, 12, accent[0], accent[1], accent[2]);
        const knobX = tr.x + 4 + fillW - 30;
        roundRect(knobX, tr.y - 26, 60, tr.h + 52, 16, TEXT[0], TEXT[1], TEXT[2]);
        drawText(tr.x + tr.w + 26, tr.y - 6, String(bright()), DIM, CARD, 4);
        drawText(c2.x + 44, c2.y + 260, "ACCENT", TEXT, CARD, 3);
        for (let i = 0; i < SWATCHES.length; i++) {
          const sx = P.swX + i * (P.swS + P.swGap), sy = P.swY;
          const sel = i === ci;
          if (sel) {
            roundRect(sx - 8, sy - 8, P.swS + 16, P.swS + 16, 14, TEXT[0], TEXT[1], TEXT[2]);
            drawText(sx - 8, sy + P.swS + 14, SWATCH_NAMES[i], TEXT, CARD, 2);
          }
          roundRect(sx, sy, P.swS, P.swS, 14, SWATCHES[i][0], SWATCHES[i][1], SWATCHES[i][2]);
        }
        const tg = P.toggle;
        drawText(tg.x + 8, tg.y - 44, "WAVE", TEXT, CARD, 3);
        roundRect(tg.x, tg.y, tg.w, tg.h, 30, wOn ? ACCENT_DIM[0] : 14, wOn ? ACCENT_DIM[1] : 18, wOn ? ACCENT_DIM[2] : 30);
        const knobTX = wOn ? tg.x + tg.w - 64 : tg.x + 8;
        roundRect(knobTX, tg.y + 8, tg.h - 16, tg.h - 16, 24, TEXT[0], TEXT[1], TEXT[2]);
        const c3 = L.c3;
        roundRect(c3.x, c3.y, c3.w, c3.h, 28, CARD[0], CARD[1], CARD[2]);
        fillRect(c3.x, c3.y, c3.w, 3, BORDER[0], BORDER[1], BORDER[2]);
        drawText(c3.x + 44, c3.y + 40, "WAVE / 60FPS", DIM, CARD, 4);
        const phase = wall / 16.7 * 0.045;
        const base = c3.y + c3.h * 0.55, amp = c3.h * 0.28;
        for (let i = 0; i < 3; i++) {
          const col = i === 0 ? accent : i === 1 ? PURPLE : DIM;
          const a2 = amp * (1 - i * 0.28);
          const ph = phase * (1 + i * 0.35) + i * 2.1;
          for (let x = 0; x < c3.w - 88; x += 6) {
            const yy = base + Math.sin(x * 0.011 + ph) * a2 * (wOn ? 1 : 0.12) + Math.sin(x * 4e-3 + ph * 0.6) * a2 * 0.3;
            fillRect(c3.x + 44 + x, yy - 2, 4, 5, col[0], col[1], col[2]);
          }
        }
      });
      globalThis.__frame = function(evs) {
        wall += 16.7;
        {
          const sz0 = __pocket.size();
          if (sz0[0] > 0) {
            S = 2048 / sz0[0];
            if (S !== lastS) {
              lastS = S;
              setScaleSig(S);
            }
          }
        }
        const o = __pocket.orientation();
        if (o !== devOri()) {
          setDevOri(o);
          applyOrientation(o);
        }
        if (L === null || L.vw !== UW || L.vh !== VH) {
          L = makeLayout(UW, VH);
          L.vw = UW;
          L.vh = VH;
          L.parts = cardParts(L.c2, L.bw, L.bh);
          L.partsBtn = cardParts(L.c1, L.bw, L.bh);
        }
        if ((frameN++ & 15) === 0) setFps(__pocket.stats().fps);
        P = L.parts;
        PB = L.partsBtn;
        for (let i = 0; i < evs.length; i++) {
          const e = evs[i];
          const v = invPt(e.rx / 65535 * CW, e.ry / 65535 * CH);
          ptr.x = v[0];
          ptr.y = v[1];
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
            const tr = P.track;
            if ((ptr.dragSlider || inRect(ptr.x, ptr.y, { x: tr.x - 40, y: tr.y - 60, w: tr.w + 80, h: tr.h + 120 })) && !ptr.fired) {
              ptr.dragSlider = true;
              let v2 = (ptr.x - tr.x - 4) / (tr.w - 8) * 100 | 0;
              if (v2 < 0) v2 = 0;
              if (v2 > 100) v2 = 100;
              setBright(v2);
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
      };
    }
  });
  require_solid_app();
})();
