// Regression suite for the Virtual Cursor runtime (src/runtime/instance.js).
//
// Virtual Cursor is a live addon, so the first cases pin down that a project made with an
// older version (no Controls / Auto Hide values) behaves exactly as before: arrow keys
// only, no gamepad or pointer listeners, the original pointer-registry contract.
//
// Run: npm test   (or: node tests/runtime.test.mjs). Exits non-zero on any failure.

import createInstanceClass from "../src/runtime/instance.js";
import setControls from "../src/aces/State/a.SetControls.js";

globalThis.self = globalThis;
globalThis.C3 = {
  Behaviors: {
    salmanshh_virtual_cursor: {
      Cnds: new Proxy({}, { get: (_, name) => Object.assign(() => true, { cndName: name }) }),
    },
  },
};

const REGISTRY_KEY = "__salmanshh_virtual_cursor_pointers__";

function mkLayer(name, offset = 0) {
  // Layer coords = CSS px + offset, so cross-layer conversion is observable.
  return {
    name,
    layerToCssPx: (x, y) => [x - offset, y - offset],
    cssPxToLayer: (x, y) => [x + offset, y + offset],
  };
}

// Property values in config.caw.js order. `legacy` omits the 1.3 additions entirely.
function props({ legacy = false, controls = 0, autoHide = false, defaultControls = true } = {}) {
  const base = [600, 1800, 2400, 3, true, defaultControls, 0, 0, true];
  return legacy ? base : [...base, controls, autoHide];
}

function world(propOpts = {}, { withGamepad = true } = {}) {
  const keys = new Set();
  const listeners = {};
  const gamepadListeners = {};
  const gamepad = {
    deadZone: 0.25,
    addEventListener(ev, cb) { (gamepadListeners[ev] ??= []).push(cb); },
    removeEventListener(ev, cb) { gamepadListeners[ev] = (gamepadListeners[ev] ?? []).filter((f) => f !== cb); },
  };
  const layer = mkLayer("Cursor", 0);
  const instance = { x: 100, y: 100, width: 8, height: 8, layer, isVisible: true, behaviors: {} };
  const runtime = {
    dt: 1 / 60,
    tickCount: 0,
    keyboard: { isKeyDown: (k) => keys.has(k) },
    objects: withGamepad ? { Gamepad: gamepad } : {},
    layout: { width: 10000, height: 10000 },
    addEventListener(ev, cb) { (listeners[ev] ??= []).push(cb); },
    removeEventListener(ev, cb) { listeners[ev] = (listeners[ev] ?? []).filter((f) => f !== cb); },
  };
  const triggered = [];
  class FakeBase {
    _getInitProperties() { return props(propOpts); }
    _setTicking() {}
    _setTicking2() {}
    _trigger(cnd) { triggered.push(cnd?.cndName); }
    _release() {}
    get runtime() { return runtime; }
    get instance() { return instance; }
  }
  const inst = new (createInstanceClass(FakeBase))();
  const env = {
    inst, instance, runtime, keys, listeners, gamepadListeners, triggered, layer,
    // Runs only the input stage of _tick (the part this version changed).
    input() { runtime.tickCount++; inst._readInput(); },
    pad(buttons = [], axes = [0, 0]) {
      const b = Array.from({ length: 17 }, (_, i) => ({ pressed: buttons.includes(i), value: buttons.includes(i) ? 1 : 0 }));
      for (const cb of gamepadListeners.gamepadinputupdate ?? []) cb({ gamepads: [{ index: 0, axes, buttons: b }] });
    },
    pointer(type, pointerType = "mouse", extra = {}) {
      for (const cb of listeners[type] ?? []) cb({ type, pointerType, movementX: 2, movementY: 0, ...extra });
    },
    contract() { return [...globalThis[REGISTRY_KEY]].find((c) => c === inst._pointerContract); },
  };
  return env;
}

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
function assert(cond, msg) { if (!cond) throw new Error(msg); }

// ── Live-addon compatibility ───────────────────────────────────────────────────────

test("legacy project (no 1.3 properties): arrow keys only, no new listeners", () => {
  const env = world({ legacy: true });
  assert(env.inst._controlScheme === 0, "classic scheme");
  assert(!env.listeners.pointermove?.length && !env.listeners.pointerdown?.length, "no pointer listeners");
  env.keys.add(37);
  env.input();
  assert(env.inst._axisX === -1 && env.inst._axisY === 0, "left arrow moves left");
  env.keys.clear();
  env.keys.add(65); // A key is not part of the classic controls
  env.keys.add(13); // Enter neither
  env.input();
  assert(env.inst._axisX === 0, "WASD ignored in classic");
  assert(!env.inst._interactStates.get("interact"), "Enter is not interact in classic");
  assert(!env.gamepadListeners.gamepadinputupdate?.length, "gamepad never bound in classic");
});

test("registry contract keeps the original keys and semantics", () => {
  const env = world({ legacy: true });
  const c = env.contract();
  assert(c, "registered in the legacy global Set");
  for (const k of ["getPosition", "isInteracting", "isEnabled"]) assert(typeof c[k] === "function", k);
  assert(c.getPosition().join() === "100,100", "position");
  assert(c.isEnabled() === true, "enabled");
  env.inst._enabled = false;
  assert(c.isEnabled() === false, "disabled");
  env.inst._release();
  assert(!globalThis[REGISTRY_KEY].has(c), "removed on release");
});

test("Use Controls off reads nothing", () => {
  const env = world({ controls: 5, defaultControls: false });
  env.keys.add(37);
  env.input();
  assert(env.inst._axisX === 0, "no axis");
  assert(!env.gamepadListeners.gamepadinputupdate?.length, "gamepad not bound");
});

// ── New control schemes ────────────────────────────────────────────────────────────

test("Gamepad scheme: left stick past the dead zone drives the axis", () => {
  const env = world({ controls: 1 });
  env.input(); // binds
  env.pad([], [0.2, 0]);
  env.input();
  assert(env.inst._axisX === 0, "inside dead zone");
  env.pad([], [1, -1]);
  env.input();
  assert(env.inst._axisX === 1 && env.inst._axisY === -1, `axis ${env.inst._axisX},${env.inst._axisY}`);
  env.keys.add(37);
  env.input();
  assert(env.inst._axisX === 1, "arrow keys ignored in Gamepad-only");
});

test("Gamepad scheme: A presses and releases interact with triggers", () => {
  const env = world({ controls: 1 });
  env.input();
  env.pad([0]);
  env.input();
  assert(env.contract().isInteracting(), "held");
  assert(env.triggered.includes("OnInteractPressed"), "pressed trigger");
  env.input(); // still held: no second trigger
  assert(env.triggered.filter((t) => t === "OnInteractPressed").length === 1, "one press");
  env.pad([]);
  env.input();
  assert(!env.contract().isInteracting(), "released");
  assert(env.triggered.includes("OnInteractReleased"), "released trigger");
});

test("built-in interact does not clobber an event-sheet Press Interact", () => {
  const env = world({ controls: 1 });
  env.inst._interactStates.set("interact", true); // Press Interact from events
  env.input();
  assert(env.inst._interactStates.get("interact") === true, "still held by events");
});

test("WASD scheme: WASD moves, Enter/Space interact", () => {
  const env = world({ controls: 3 });
  env.keys.add(68).add(87);
  env.input();
  assert(env.inst._axisX === 1 && env.inst._axisY === -1, "D + W");
  env.keys.add(32);
  env.input();
  assert(env.contract().isInteracting(), "Space interacts");
});

test("a sub-frame Enter tap interacts for one tick (keydown event)", () => {
  const env = world({ controls: 2 });
  env.input(); // starts listening
  for (const cb of env.listeners.keydown ?? []) cb({ type: "keydown", code: "Enter", repeat: false });
  env.input();
  assert(env.contract().isInteracting(), "held for the tick after the tap");
  env.input();
  assert(!env.contract().isInteracting(), "released on the next tick");
  assert(env.triggered.filter((t) => t === "OnInteractReleased").length === 1, "one release");
});

test("classic scheme never listens for keydown", () => {
  const env = world({ legacy: true });
  env.input();
  assert(!env.listeners.keydown?.length, "no keydown listener");
});

test("All scheme combines and clamps", () => {
  const env = world({ controls: 5 });
  env.input();
  env.keys.add(39).add(68);
  env.pad([], [1, 0]);
  env.input();
  assert(env.inst._axisX === 1, "clamped to 1");
});

test("ignoring input releases a built-in interact", () => {
  const env = world({ controls: 1 });
  env.input();
  env.pad([0]);
  env.input();
  env.inst._ignoringInput = true;
  env.input();
  assert(!env.contract().isInteracting(), "released while ignoring");
});

test("Set controls switches scheme and releases held interact", () => {
  const env = world({ controls: 1 });
  env.input();
  env.pad([0]);
  env.input();
  setControls.call(env.inst, 0);
  assert(env.inst._controlScheme === 0 && !env.contract().isInteracting(), "switched + released");
});

// ── Auto hide ──────────────────────────────────────────────────────────────────────

test("auto hide: mouse movement hides, cursor input shows again", () => {
  const env = world({ controls: 2, autoHide: true });
  const c = env.contract();
  env.pointer("pointermove");
  env.input();
  assert(env.instance.isVisible === false && c.isEnabled() === false, "hidden + ignored by UI");
  assert(c.isUserEnabled() === true, "still user-enabled (UIForge keeps yielding)");
  env.keys.add(40);
  env.input();
  assert(env.instance.isVisible === true && c.isEnabled() === true, "shown on arrow input");
});

test("auto hide never shows a cursor the event sheet hid", () => {
  const env = world({ controls: 2, autoHide: true });
  env.instance.isVisible = false; // hidden by events
  env.pointer("pointermove");
  env.input();
  env.keys.add(40);
  env.input();
  assert(env.instance.isVisible === false, "left hidden");
});

test("auto hide off: no pointer listeners, no hiding", () => {
  const env = world({ controls: 2, autoHide: false });
  assert(!env.listeners.pointermove?.length, "no listener");
  assert(env.contract().isEnabled(), "enabled");
});

test("auto-hidden state survives save/load", () => {
  const env = world({ controls: 2, autoHide: true });
  env.pointer("pointerdown", "touch");
  env.input();
  const data = JSON.parse(JSON.stringify(env.inst._saveToJson()));
  env.inst._loadFromJson(data);
  assert(env.inst._autoHidden === true, "restored");
  env.inst._loadFromJson({}); // pre-1.3 save
  assert(env.inst._autoHidden === false, "old saves load");
});

// ── snapTo ─────────────────────────────────────────────────────────────────────────

test("snapTo converts between layers and respects position ownership", () => {
  const env = world({ controls: 2 });
  const c = env.contract();
  const uiLayer = mkLayer("UI", 50);
  c.snapTo(150, 150, uiLayer); // UI(150) → css 100 → cursor layer 100
  assert(env.instance.x === 100 && env.instance.y === 100, `at ${env.instance.x},${env.instance.y}`);
  c.snapTo(10, 20, env.layer);
  assert(env.instance.x === 10 && env.instance.y === 20, "same layer");
  env.inst._ownsPosition = false;
  c.snapTo(99, 99, env.layer);
  assert(env.instance.x === 10, "no snap while another system owns position");
  assert(c.getLayer() === env.layer, "getLayer");
});

test("listeners are removed on release", () => {
  const env = world({ controls: 1, autoHide: true });
  env.input();
  env.inst._release();
  assert(!env.listeners.pointermove?.length && !env.gamepadListeners.gamepadinputupdate?.length && !env.listeners.keydown?.length, "clean");
});

// ── Runner ─────────────────────────────────────────────────────────────────────────

let failed = 0;
for (const { name, fn } of tests) {
  delete globalThis[REGISTRY_KEY];
  try {
    fn();
    console.log(`  ok   ${name}`);
  } catch (error) {
    failed++;
    console.log(`  FAIL ${name}`);
    console.log(`       ${error?.stack ?? error}`);
  }
}
console.log(`\n${tests.length - failed}/${tests.length} passed`);
if (failed) process.exit(1);
