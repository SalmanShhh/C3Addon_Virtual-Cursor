import { id, addonType } from "../../config.caw.js";
import AddonTypeMap from "../../template/addonTypeMap.js";

const HOMING_MODE_STEER = 0;
const HOMING_MODE_SNAP = 1;
const HOMING_MODE_SNAP_COLLISION = 2; // snap, but detect by collision overlap not radius

// Steering away from a snap target always works, however strong the pull is: the pull takes
// at most this part of the speed the input adds, until the cursor leaves at ESCAPE_SPEED.
const ESCAPE_PULL  = 2 / 3;
const ESCAPE_SPEED = 1 / 4; // of max speed

// On hit edge: which edge was hit. Matches the condition's combo (0 = any).
const EDGE_LEFT         = 1;
const EDGE_RIGHT        = 2;
const EDGE_TOP          = 3;
const EDGE_BOTTOM       = 4;
const EDGE_CIRCLE_OUTER = 5;
const EDGE_CIRCLE_INNER = 6;

// What Follow position did this tick, so snapping knows whether to hold the cursor.
const FOLLOW_NONE    = 0; // not used
const FOLLOW_FREE    = 1; // following a position, not snapped
const FOLLOW_SNAPPED = 2; // the followed position is within reach of a snap target

const HOVER_MODE_POINT   = 0; // hover when the cursor's origin point is inside the target shape
const HOVER_MODE_OVERLAP = 1; // hover when the cursor and target collision shapes overlap

// Shared cross-addon pointer registry. UI addons (e.g. ButtonKit) read this to treat
// each Virtual Cursor as a pointer — position for hover, interact state for press — so
// gamepad / keyboard / touch routed through a cursor drives UI with zero event wiring.
// It lives on globalThis because separate addons are separate bundles with no shared
// module. Each entry is a small read-only contract object, so consumers never reach
// into this behavior's internals.
const CURSOR_REGISTRY_KEY = "__salmanshh_virtual_cursor_pointers__";

// Controls property (combo index → inputs read while Use Controls is on). Index 0 is the
// classic arrow-key behaviour and keeps its original code path untouched.
const CONTROL_SCHEMES = [
  { arrows: true,  wasd: false, gamepad: false }, // 0 Arrow keys (classic)
  { arrows: false, wasd: false, gamepad: true  }, // 1 Gamepad
  { arrows: true,  wasd: false, gamepad: true  }, // 2 Arrow keys + Gamepad
  { arrows: false, wasd: true,  gamepad: false }, // 3 WASD
  { arrows: false, wasd: true,  gamepad: true  }, // 4 WASD + Gamepad
  { arrows: true,  wasd: true,  gamepad: true  }, // 5 Arrow keys + WASD + Gamepad
];
const CONTROL_INTERACT_ID = "interact";
const GAMEPAD_SCAN_INTERVAL_TICKS = 60;
function getCursorRegistry() {
  let registry = globalThis[CURSOR_REGISTRY_KEY];
  if (!registry) {
    registry = new Set();
    globalThis[CURSOR_REGISTRY_KEY] = registry;
  }
  return registry;
}

export default function (parentClass) {
  return class extends parentClass {
    constructor() {
      super();

      // Register this instance for per-frame _tick() calls, plus _tick2()
      // (post-tick) which runs AFTER the event sheet — used by collision-snap
      // homing so it can override a position the event sheet set this frame.
      this._setTicking(true);
      if (typeof this._setTicking2 === "function") this._setTicking2(true);

      // Read initial property values set in the Construct editor.
      // Index order must stay in sync with config.caw.js `properties` array.
      const properties = this._getInitProperties();
      this._maxSpeed      = properties[0]; // px/s
      this._acceleration  = properties[1]; // px/s²
      this._deceleration  = properties[2]; // px/s²
      this._directionMode   = properties[3]; // COMBO: 0=UpDown, 1=LeftRight, 2=4Dir, 3=8Dir
      this._allowSliding    = !!properties[4]; // boolean CHECK
      this._defaultControls = !!properties[5]; // boolean CHECK — arrow keys active when true
      this._hoverMode       = properties[6];   // COMBO: 0=Point, 1=Overlap
      // COMBO: 0=None, 1=Solids Only, 2=Constraints Only, 3=Solids and Constraints
      this._setBounceMode(properties[7]);
      this._enabled         = !!properties[8]; // boolean CHECK — kept last to match panel order
      // Appended in 1.3; projects saved before then read undefined → classic behaviour.
      this._controlScheme   = CONTROL_SCHEMES[properties[9]] ? properties[9] : 0; // COMBO index
      this._autoHideOnPointer = !!properties[10]; // boolean CHECK

      // ── Built-in gamepad / keyboard-interact controls (Controls property) ──
      // The Gamepad object pushes its state in "gamepadinputupdate"; the latest pad is
      // cached here and read during _tick(). Bound lazily, only when a scheme needs it.
      this._gamepadType          = null;
      this._gamepadPad           = null;
      this._gamepadScanTick      = -GAMEPAD_SCAN_INTERVAL_TICKS;
      this._onGamepadInput       = (e) => {
        const pads = (e?.detail ?? e)?.gamepads;
        if (Array.isArray(pads)) this._gamepadPad = pads.find((p) => p?.index === 0) ?? pads[0] ?? null;
      };
      this._onGamepadDisconnected = () => { this._gamepadPad = null; };
      this._controlInteractHeld  = false; // interact held through the built-in controls
      // Enter/Space keydown events, so a tap shorter than one frame still interacts. Only
      // listened to once a non-classic Controls option with keys is in use.
      this._pendingKeyInteract   = false;
      this._listeningForKeys     = false;
      this._onRuntimeKeyDown     = (e) => {
        if (e?.repeat) return;
        const code  = e?.code;
        const which = e?.which ?? e?.keyCode;
        if (code === "Enter" || code === "NumpadEnter" || code === "Space" || which === 13 || which === 32) {
          this._pendingKeyInteract = true;
        }
      };

      // ── Auto hide on pointer ─────────────────────────────────────────────
      // _autoHidden is true only while THIS behaviour hid the instance, so a cursor the
      // event sheet hid is never shown again by us.
      this._autoHidden      = false;
      this._pendingAutoHide = false;
      this._onRuntimePointer = (e) => {
        if (e?.type === "pointerdown" || (e?.pointerType !== "touch" && !(e?.movementX === 0 && e?.movementY === 0))) {
          this._pendingAutoHide = true;
        }
      };
      if (this._autoHideOnPointer) this._listenToPointers(true);

      // Publish this cursor to the shared pointer registry (see CURSOR_REGISTRY_KEY) so
      // UI addons can treat it as a pointer with no event wiring. The accessors are read
      // lazily each frame, so referencing state initialised later in this constructor
      // (e.g. _interactStates) is fine. getPosition / isInteracting / isEnabled are the
      // original 1.x contract; getLayer / isUserEnabled / snapTo were added in 1.3.
      this._pointerContract = {
        getPosition:   () => [this.instance?.x ?? 0, this.instance?.y ?? 0],
        isInteracting: () => {
          for (const held of this._interactStates.values()) {
            if (held) return true;
          }
          return false;
        },
        // Pointer consumers ignore a cursor that is auto-hidden.
        isEnabled:     () => this._enabled !== false && !this._autoHidden,
        getLayer:      () => this.instance?.layer ?? null,
        // Switched on by the user, ignoring auto-hide (used to decide who owns the stick).
        isUserEnabled: () => this._enabled !== false,
        snapTo:        (x, y, layer) => this._snapTo(x, y, layer),
      };
      getCursorRegistry().add(this._pointerContract);

      // ── Velocity & axis ────────────────────────────────────────────────────
      // _velX / _velY  — INTEGRATOR velocity in px/s. This is the only velocity
      //   _moveAndResolve() ever applies to the instance, so anything that should
      //   not physically push the cursor must NOT write here.
      // _reportVelX / _reportVelY — REPORTED velocity read by the Speed /
      //   VelocityX/Y / MovingAngle / Is Moving ACEs. For axis & smooth-mouse
      //   movement it mirrors the integrator velocity; for direct positioning
      //   (Simulate Direct Mouse Position / Set Position) it carries the derived
      //   Δpos/dt while the integrator stays at zero — so reporting a velocity
      //   never makes the mover coast. See _setPosition() and the end of _tick().
      // _axisX / _axisY — normalised input direction (-1..1), set via ACEs
      this._velX  = 0;
      this._velY  = 0;
      this._reportVelX = 0;
      this._reportVelY = 0;
      this._axisX = 0;
      this._axisY = 0;

      // When true, all movement input is ignored: arrow keys are not read and
      // every Simulate-category ACE no-ops, so the cursor coasts to a stop while
      // still ticking (homing, coasting, direct Set Position/Velocity still work).
      // Toggled by Set Ignoring Input; queried by Is Ignoring Input.
      this._ignoringInput = false;

      // ── Position ownership ────────────────────────────────────────────────
      // True (default) while this behaviour drives its instance's position: it
      // integrates velocity, pushes out of solids and clamps to its constraints
      // every tick. Set false to hand the position to something else — a UI
      // transition sliding the cursor in, a Tween, a cutscene camera. While
      // false the behaviour writes no position at all, so the external mover is
      // not fought and the cursor cannot end up pinned against a constraint
      // edge; state is kept, so reclaiming control resumes from wherever the
      // instance now is.
      //
      // Also a cross-addon contract: `_ownsPosition` is the duck-typed flag other
      // addons read off `inst.behaviors[...]` to know they must leave this
      // instance's position alone (UIDirector honours it when animating layers).
      // Toggled by Set Position Control; queried by Has Position Control.
      this._ownsPosition = true;

      // ── Set Position velocity derivation ──────────────────────────────────
      // Set Position teleports the object but also derives a velocity from the
      // move so VelocityX/Y, Speed, MovingAngle and Is Moving reflect it. We
      // track the previous target and whether Set Position ran on consecutive
      // ticks so continuous driving reports a stable velocity. See _setPosition().
      this._lastSetPosX             = 0;
      this._lastSetPosY             = 0;
      this._hasLastSetPos           = false;
      this._setPosCalledThisTick    = false;
      this._setPosWasCalledLastTick = false;

      // ── Interact buttons ───────────────────────────────────────────────────
      // _interactStates — Map<id: string, held: boolean>
      //   Tracks the held state for any named interact input.
      //   Keys are arbitrary strings chosen by the event sheet author
      //   (e.g. "interact", "fire", "jump", "secondary").
      this._interactStates         = new Map();
      // ID of the most recently pressed / released interact input.
      // Used as the filter value inside OnInteractPressed / OnInteractReleased.
      this._lastInteractPressedId  = "";
      this._lastInteractReleasedId = "";
      // Map<id: string, ticks left> for Simulate button's Click, see _releaseClicks().
      this._clickTicks             = new Map();

      // ── Homing ────────────────────────────────────────────────────────────
      // Homing steers (or snaps) the cursor toward the nearest registered
      // target within _homingRadius.  Off by default.
      this._homingEnabled  = false;
      this._homingTargets  = new Set(); // Set<UID> — instances to home toward
      this._homingRadius   = properties[13] ?? 120; // px — only targets within this distance are considered
      this._homingStrength = Math.max(0, Math.min(1, properties[14] ?? 0.5)); // 0–1 pull strength used by Steer mode
      // 0 = Steer (pull), 1 = Snap (lock), 2 = Snap on collision overlap.
      this._homingMode     = HOMING_MODE_STEER;
      this._setSnapMode(properties[12] ?? 0); // COMBO: 0=Off, 1=Pull, 2=Snap when near, 3=Snap when touching
      this._snappedUID     = -1;          // target the cursor is snapped onto, or -1 (drives On snapped)
      this._followPending  = FOLLOW_NONE; // set by Follow position, consumed by the next _tick()
      this._followThisTick = FOLLOW_NONE;
      this._homingHandledThisTick  = false;
      this._hadAxisInputThisTick   = false; // true when axis input drove the cursor this tick
      this._inputX = 0;                     // that input, after the direction mode
      this._inputY = 0;

      // Read-only state exposed via expressions
      this._nearestHomingUID  = -1;     // UID of closest in-range target, or -1
      this._nearestHomingDist = -1;     // Distance to that target, or -1
      this._inHomingRange     = false;  // True while any target is within radius

      // ── Hover ─────────────────────────────────────────────────────────────
      // _hoveredUID holds the UID of the instance matched by the most recent
      // "Is Hovering" check (read via the HoveredUID expression), or -1.
      // _hoverMode (set from properties above) chooses the detection geometry.
      // Both are per-instance, so multiple cursors never clobber each other.
      this._hoveredUID = -1;

      // ── Solid collision ───────────────────────────────────────────────────
      // When _solidCollision is true, all instances with the built-in Solid
      // behavior are treated as blockers in addition to any custom UIDs.
      this._solidCollision = true;
      this._solids         = new Set(); // Set<UID> — explicitly registered solid instances

      // When _allowSliding is true, only the velocity component perpendicular
      // to the collision wall is zeroed, allowing the cursor to slide along it.
      // When false, all velocity is zeroed on any solid contact.
      // (value already set from properties above)

      // Direction mode constrains which axes the cursor can move along.
      // 0 = Up/Down only, 1 = Left/Right only, 2 = 4 Directions, 3 = 8 Directions
      // (value already set from properties above)

      // Per-tick collision state, reset before the move steps below
      this._solidUID        = -1;    // UID of the solid that blocked this tick, or -1
      this._blockedThisTick = false; // True if push-out occurred this tick
      this._bouncedThisTick = false; // True if a surface reflected the cursor this tick (fires OnBounce)

      // ── Layout constraint ─────────────────────────────────────────────────
      // When enabled, the cursor is clamped inside _constraintBounds each tick.
      // _constraintBounds=null means use the full layout dimensions.
      this._constrainToLayout     = !!(properties[11] ?? true); // boolean CHECK (Bound to layout)
      this._atLayoutEdge          = false; // Edge-hit trigger fires only on transition false→true
      this._constraintBounds      = null;  // null | { left, top, right, bottom }
      this._constraintBoundsUID   = -1;    // UID of tracked anchor object, or -1 for raw coords
      this._constraintBoundsHalfW = 0;     // half-extents stored so tracking never drifts
      this._constraintBoundsHalfH = 0;
      this._constraintBoundsMargin = null; // number = fit the anchor's bounding box minus this margin
      this._edgeX                 = 0;     // EDGE_* touched on each axis (drives On hit edge)
      this._edgeY                 = 0;
      this._hitEdge               = 0;     // EDGE_* the running On hit edge trigger is about
      this._boundsAppliedByFollow = false; // Follow position already clamped the cursor this frame

      // ── Circular constraint ───────────────────────────────────────────────
      // Optional: confines the cursor to a ring band (annulus) around a center
      // point — each tick its distance from (cx,cy) is clamped into the
      // [minRadius, maxRadius] band. Powers two circular mini-game styles:
      //   • minRadius == maxRadius → the cursor is locked to a ring and can only
      //     orbit the center (spin dials, knobs, steering wheels, reel cranks).
      //   • minRadius == 0         → the cursor roams a disc and snaps back to
      //     the rim past maxRadius (radial pull, slingshot draw, analog stick).
      // null = off. Set via Set Circular Constraint; applied AFTER the
      // rectangular layout clamp each tick so the circle wins when both are on.
      this._circularConstraint    = null;  // null | { cx, cy, minRadius, maxRadius }
      this._circularConstraintUID = -1;    // UID of tracked anchor object, or -1 for raw coords
      this._atCircularEdge        = false; // true while clamped to an edge (drives the trigger)
      this._circularEdge          = 0;     // edge last hit: 0 none, 1 outer (max), -1 inner (min)

      // ── Accumulated rotation ──────────────────────────────────────────────
      // While a circular constraint is active, the cursor's angle around the
      // center is tracked frame-to-frame and summed into _totalRotation
      // (signed degrees: one spin direction adds, the other subtracts). Wrap
      // across 0°/360° is handled, so a continuous spin keeps counting up past
      // 360. Read via ConstraintRotation / ConstraintRevolutions to build
      // spin-to-unlock dials, safe combinations, and reel cranks; zero it with
      // Reset Circular Rotation. Persists until reset (not saved across load).
      this._totalRotation = 0;     // signed accumulated rotation in degrees
      this._prevRotAngle  = 0;     // previous frame's center→cursor angle (deg)
      this._rotCenterX    = 0;     // center the prev angle was measured against
      this._rotCenterY    = 0;
      this._hasRotAngle   = false; // false = (re)seed prev angle next frame, count nothing

      // ── Circular return (auto-centering) ──────────────────────────────────
      // When >0 and a circular constraint is active, the cursor eases back to a
      // rest position on the constraint the moment the player stops steering /
      // dragging it — like an analog stick or self-centering steering wheel.
      // The rest point is polar (minRadius, returnAngle) around the center, so a
      // pull disc (minRadius 0) returns to the center and a ring/dial returns to
      // a home angle. 0 = off. Set via Set Circular Return.
      this._circularReturnStrength = 0; // 0 = off; ~0.3–0.6 typical, higher = snappier
      this._returnAngle            = 0; // home angle (deg) for ring/annulus centering

      // ── Simulated axis (Simulate Controls category) ────────────────────
      // SimulateControl sets these each tick it is called, then _tick()
      // consumes and clears them.  If not called for a tick the effective
      // axis reverts to (0,0) and the cursor decelerates naturally.
      // Separate from _axisX/_axisY so the persistent axis (built-in controls)
      // and SimulateControl (per-tick event-sheet input) don't conflict.
      this._simulatedAxisX    = 0;
      this._simulatedAxisY    = 0;
      this._hasSimulatedAxis  = false;

      // ── Smooth mouse follow (SimulateMouse action) ────────────────────────
      // The action writes a target position + smoothing factor here each tick
      // it is called.  _tick() consumes the flag and runs the smooth-follow
      // velocity integration instead of the normal axis/accel path.
      this._mouseTargetX    = 0;
      this._mouseTargetY    = 0;
      this._mouseSmoothing  = 0.15; // default follow rate (0=frozen, 1=instant)
      this._hasMouseTarget  = false;

      // ── Internal event bus ────────────────────────────────────────────────
      // Simple listener registry used by dispatch() to call JS callbacks
      // registered via on().  Separate from the C3 condition trigger system.
      this.events = {};
    }

    /**
     * Resolves the Bounce combo into per-surface reflect flags.
     * Combo: 0=None, 1=Solids Only, 2=Constraints Only, 3=Solids and Constraints.
     * @param {number} mode - the Bounce combo index
     */
    _setBounceMode(mode) {
      this._bounceMode        = mode;
      this._bounceSolids      = mode === 1 || mode === 3;
      this._bounceConstraints = mode === 2 || mode === 3;
    }

    /**
     * Fires a C3 condition trigger and notifies any JS listeners registered
     * via on().
     * @param {string} method - Condition method name (e.g. "OnSolidHit")
     */
    _trigger(method) {
      this.dispatch(method);
      super._trigger(self.C3[AddonTypeMap[addonType]][id].Cnds[method]);
    }

    /**
     * Registers a JS callback for a named event tag.
     * @param {string}   tag      - Event name matching a condition method
     * @param {Function} callback - Called when the event fires
     * @param {object}  [options] - { once: bool, params: [] }
     */
    on(tag, callback, options) {
      if (!this.events[tag]) {
        this.events[tag] = [];
      }
      this.events[tag].push({ callback, options });
    }

    /**
     * Removes a previously registered JS callback for a named event tag.
     * @param {string}   tag      - Event name
     * @param {Function} callback - The exact function reference passed to on()
     */
    off(tag, callback) {
      if (this.events[tag]) {
        this.events[tag] = this.events[tag].filter(
          (event) => event.callback !== callback
        );
      }
    }

    /**
     * Notifies all JS listeners registered for a given tag.
     * Handles once-only listeners and optional parameter filtering.
     * @param {string} tag - Event name
     */
    dispatch(tag) {
      if (this.events[tag]) {
        this.events[tag].forEach((event) => {
          // If params are provided, evaluate the C3 condition first as a guard
          if (event.options && event.options.params) {
            const fn = self.C3[AddonTypeMap[addonType]][id].Cnds[tag];
            if (fn && !fn.call(this, ...event.options.params)) {
              return;
            }
          }
          event.callback();
          if (event.options && event.options.once) {
            this.off(tag, event.callback);
          }
        });
      }
    }

    /**
     * Teleports the cursor to (x, y) and derives a REPORTED velocity from the
     * move so the VelocityX/Y, Speed, MovingAngle and Is Moving ACEs reflect it.
     *
     * Crucially the derived value goes into _reportVelX/Y, NOT the integrator's
     * _velX/_velY, and the integrator velocity is zeroed. Direct positioning is a
     * teleport: if it wrote the integrator velocity, _moveAndResolve() would
     * coast the cursor along that velocity on the following tick(s), which under
     * a variable framerate (e.g. Debug preview) never cancels cleanly and shows
     * up as drift. Zeroing _velX/_velY here keeps the teleport purely positional.
     *
     * Reported velocity is measured against the PREVIOUS Set Position (not the
     * live position, which the tick loop may have nudged just before the event
     * sheet ran) and only when Set Position was also called on the previous tick.
     * That gives a stable reading when the cursor is driven by calling Set
     * Position every tick, while a one-off teleport reports no velocity.
     */
    _setPosition(x, y) {
      const inst = this.instance;
      const dt   = this.runtime.dt;

      if (dt > 0 && this._hasLastSetPos && this._setPosWasCalledLastTick) {
        this._reportVelX = (x - this._lastSetPosX) / dt;
        this._reportVelY = (y - this._lastSetPosY) / dt;
      } else {
        // One-off teleport (or first of a run): no movement to report yet.
        this._reportVelX = 0;
        this._reportVelY = 0;
      }
      // The cursor is being placed, not pushed — kill any integrator velocity so
      // the mover can't coast/drift on the next tick.
      this._velX = 0;
      this._velY = 0;

      this._lastSetPosX          = x;
      this._lastSetPosY          = y;
      this._hasLastSetPos        = true;
      this._setPosCalledThisTick = true;

      inst.x = x;
      inst.y = y;
    }

    // ── Built-in controls (Controls property, schemes 1-5) ──────────────────────

    // Reads keyboard keys and/or the gamepad left stick into _axisX/_axisY, and drives the
    // "interact" input from Enter/Space or gamepad A. Scheme 0 (classic) never comes here.
    _readControlScheme(scheme) {
      const kb = this.runtime.keyboard;
      let ax = 0;
      let ay = 0;
      if (kb && scheme.arrows) {
        if (kb.isKeyDown(37)) ax -= 1; // Left arrow
        if (kb.isKeyDown(39)) ax += 1; // Right arrow
        if (kb.isKeyDown(38)) ay -= 1; // Up arrow
        if (kb.isKeyDown(40)) ay += 1; // Down arrow
      }
      if (kb && scheme.wasd) {
        if (kb.isKeyDown(65)) ax -= 1; // A
        if (kb.isKeyDown(68)) ax += 1; // D
        if (kb.isKeyDown(87)) ay -= 1; // W
        if (kb.isKeyDown(83)) ay += 1; // S
      }

      let padInteract = false;
      if (scheme.gamepad) {
        const pad = this._getGamepadState();
        if (pad) {
          const deadZone = Math.min(0.95, Math.max(0, Number(this._gamepadType?.deadZone) || 0.25));
          const shape = (v) => {
            const n = Number(v) || 0;
            const a = Math.abs(n);
            return a <= deadZone ? 0 : (Math.sign(n) * (a - deadZone)) / (1 - deadZone);
          };
          ax += shape(pad.axes?.[0]);
          ay += shape(pad.axes?.[1]);
          const a = pad.buttons?.[0];
          padInteract = !!(a && (a.pressed || a.value > 0.5));
        }
      }

      this._axisX = Math.max(-1, Math.min(1, ax));
      this._axisY = Math.max(-1, Math.min(1, ay));

      let keyInteract = false;
      if (kb && (scheme.arrows || scheme.wasd)) {
        this._listenForKeys(true);
        // Enter / Space held, or tapped since the last tick: held for this tick and released
        // on the next, so UI addons see the press and the release on separate ticks.
        keyInteract = kb.isKeyDown(13) || kb.isKeyDown(32) || this._pendingKeyInteract;
      }
      this._pendingKeyInteract = false;
      this._setControlInteract(padInteract || keyInteract);
    }

    _listenForKeys(listen) {
      if (listen === this._listeningForKeys) return;
      const runtime = this.runtime;
      const method  = listen ? "addEventListener" : "removeEventListener";
      if (!runtime || typeof runtime[method] !== "function") return;
      runtime[method]("keydown", this._onRuntimeKeyDown);
      this._listeningForKeys = listen;
    }

    // Presses / releases "interact" exactly like the Press / Release Interact actions,
    // but only on edges of the built-in controls, so event-sheet presses are not clobbered.
    _setControlInteract(held) {
      const next = !!held;
      if (next === this._controlInteractHeld) return;
      this._controlInteractHeld = next;
      this._interactStates.set(CONTROL_INTERACT_ID, next);
      if (next) {
        this._lastInteractPressedId = CONTROL_INTERACT_ID;
        this._trigger("OnInteractPressed");
      } else {
        this._lastInteractReleasedId = CONTROL_INTERACT_ID;
        this._trigger("OnInteractReleased");
      }
    }

    // Turns the built-in controls on or off. Off also lets go of whatever they were holding,
    // so the cursor can't keep moving when they are turned off while a key is down.
    _setDefaultControls(on) {
      this._defaultControls = !!on;
      if (on) return;
      this._axisX = 0;
      this._axisY = 0;
      this._setControlInteract(false);
    }

    // Simulate button. Combo: 0 = Click, 1 = Press, 2 = Release. Press and Release only act on
    // a change, so they can run every tick.
    _simulateButton(id, state) {
      if (state !== 2 && this._ignoringInput) return;
      const held = this._interactStates.get(id) === true;
      this._clickTicks.delete(id);
      if (state === 0) {
        if (held) this._setButton(id, false);
        // UI addons read the held state in their own tick, which can run before or after ours:
        // staying down until our second tick from now lets all of them see the click.
        this._clickTicks.set(id, 2);
        this._setButton(id, true);
      } else if (state === 1) {
        if (!held) this._setButton(id, true);
      } else if (held) {
        this._setButton(id, false);
      }
    }

    _setButton(id, down) {
      this._interactStates.set(id, down);
      if (down) {
        this._lastInteractPressedId = id;
        this._trigger("OnInteractPressed");
      } else {
        this._lastInteractReleasedId = id;
        this._trigger("OnInteractReleased");
      }
    }

    _releaseClicks() {
      for (const [id, ticks] of [...this._clickTicks]) {
        if (ticks > 1) {
          this._clickTicks.set(id, ticks - 1);
        } else {
          this._clickTicks.delete(id);
          this._setButton(id, false);
        }
      }
    }

    // Follow position. Without smoothing the cursor is placed at once and clamped to its bounds
    // straight away, so it is never drawn outside them. With smoothing _tick() moves it there.
    _followPosition(x, y, smoothing) {
      if (this._ignoringInput || !this._enabled || !this._ownsPosition) return;
      const inst = this.instance;

      // Snap by where the player points, not by where the cursor is: that lets a snapped
      // cursor go again as soon as the followed position leaves the target.
      this._followPending = FOLLOW_FREE;
      if (this._homingEnabled) {
        const fromX = inst.x;
        const fromY = inst.y;
        inst.x = x;
        inst.y = y;
        const target = this._findNearestHomingTarget();
        inst.x = fromX;
        inst.y = fromY;
        if (target && this._homingMode === HOMING_MODE_STEER) {
          // Pull: lean toward the target, more the closer it gets.
          const pull = this._homingStrength * Math.max(0, 1 - target.dist / (this._homingRadius || 1));
          x += (target.inst.x - x) * pull;
          y += (target.inst.y - y) * pull;
        } else if (target) {
          x = target.inst.x;
          y = target.inst.y;
          this._followPending = FOLLOW_SNAPPED;
        }
      }

      const amount = Math.max(0, Math.min(1, Number(smoothing) || 0));
      if (amount > 0) {
        this._mouseTargetX   = x;
        this._mouseTargetY   = y;
        this._mouseSmoothing = 1 - amount * 0.98; // 1 = instant there, so never reach 0 (frozen)
        this._hasMouseTarget = true;
        return;
      }

      // Bring a point far outside the circle close to its rim first, or it would count as
      // hitting layout edges the cursor never gets near.
      const cc   = this._circularConstraint;
      const dist = cc ? Math.hypot(x - cc.cx, y - cc.cy) : 0;
      if (cc && dist > cc.maxRadius + 1) {
        x = cc.cx + ((x - cc.cx) / dist) * (cc.maxRadius + 1);
        y = cc.cy + ((y - cc.cy) / dist) * (cc.maxRadius + 1);
      }
      inst.x = x;
      inst.y = y;
      this._applyLayoutConstraint();
      this._applyCircularConstraint();
      this._boundsAppliedByFollow = true;
      this._setPosition(inst.x, inst.y);
    }

    _getGamepadState() {
      if (!this._gamepadType) {
        const objects = this.runtime.objects;
        let type = objects?.Gamepad ?? null;
        // A renamed Gamepad object is found by its script interface, at most once a second.
        const tick = this.runtime.tickCount ?? 0;
        if (!type && objects && tick - this._gamepadScanTick >= GAMEPAD_SCAN_INTERVAL_TICKS) {
          this._gamepadScanTick = tick;
          type = Object.values(objects).find(
            (t) => typeof t?.deadZone === "number" && typeof t?.addEventListener === "function"
          ) ?? null;
        }
        if (!type || typeof type.addEventListener !== "function") return null;
        this._gamepadType = type;
        type.addEventListener("gamepadinputupdate", this._onGamepadInput);
        type.addEventListener("gamepaddisconnected", this._onGamepadDisconnected);
      }
      return this._gamepadPad;
    }

    _unbindGamepad() {
      const type = this._gamepadType;
      if (type && typeof type.removeEventListener === "function") {
        type.removeEventListener("gamepadinputupdate", this._onGamepadInput);
        type.removeEventListener("gamepaddisconnected", this._onGamepadDisconnected);
      }
      this._gamepadType = null;
      this._gamepadPad  = null;
    }

    // ── Auto hide on pointer ────────────────────────────────────────────────────

    _listenToPointers(listen) {
      const runtime = this.runtime;
      const method  = listen ? "addEventListener" : "removeEventListener";
      if (!runtime || typeof runtime[method] !== "function") return;
      runtime[method]("pointermove", this._onRuntimePointer);
      runtime[method]("pointerdown", this._onRuntimePointer);
    }

    _autoHide() {
      const inst = this.instance;
      if (!inst || this._autoHidden || inst.isVisible === false) return;
      inst.isVisible   = false;
      this._autoHidden = true;
    }

    _autoShow() {
      if (!this._autoHidden) return;
      this._autoHidden = false;
      if (this.instance) this.instance.isVisible = true;
    }

    // Cross-addon contract: move the cursor onto (x, y) given in `layer`'s coordinates
    // (e.g. onto the button UIForge just focused). Converts between layers through CSS
    // pixels, and does nothing while another system owns the position.
    _snapTo(x, y, layer) {
      const inst = this.instance;
      if (!inst || !this._ownsPosition || !this._enabled) return;
      let tx = Number(x);
      let ty = Number(y);
      if (!Number.isFinite(tx) || !Number.isFinite(ty)) return;
      const own = inst.layer;
      if (layer && own && layer !== own &&
          typeof layer.layerToCssPx === "function" && typeof own.cssPxToLayer === "function") {
        const [cx, cy] = layer.layerToCssPx(tx, ty);
        [tx, ty] = own.cssPxToLayer(cx, cy);
      }
      this._setPosition(tx, ty);
      this._autoShow();
    }

    /**
     * Called every frame by the C3 runtime while _setTicking(true).
     * Order: velocity → homing → move → solid collision → layout clamp
     */
    _tick() {
      this._releaseClicks();
      this._followThisTick = this._followPending;
      this._followPending  = FOLLOW_NONE;
      const boundsApplied  = this._boundsAppliedByFollow;
      this._boundsAppliedByFollow = false;

      // Roll the per-tick Set Position flag so _setPosition() can tell continuous
      // driving (called again this frame) from a one-off teleport. Done before
      // the enabled check so the flag stays consistent even while disabled.
      this._setPosWasCalledLastTick = this._setPosCalledThisTick;
      this._setPosCalledThisTick    = false;

      if (!this._enabled || !this._ownsPosition) {
        // A disabled cursor isn't moving — clear the reported velocity so
        // Is Moving / Speed / VelocityX/Y / MovingAngle don't report stale
        // motion while frozen. Covers every disable path (action, debugger,
        // property) since they all funnel through this early-out.
        //
        // Position control released takes the same path: writing nothing at all
        // is what lets an external mover own the position without a tug of war,
        // and reporting zero velocity is honest — the cursor is not moving under
        // its own steam.
        this._reportVelX = 0;
        this._reportVelY = 0;
        return;
      }

      const dt = this.runtime.dt; // seconds elapsed this frame
      this._homingHandledThisTick  = false;
      this._hadAxisInputThisTick    = false;

      // ── 1. Velocity integration ───────────────────────────────────────────
      // Default controls: read arrow key state from the C3 runtime's keyboard
      // plugin (if present in the project) and write into _axisX/_axisY.
      // Only active when _defaultControls is true; event-sheet-driven input
      // (Simulate Axis / Simulate Control) can still override via
      // the simulated-axis scratch fields.
      this._readInput();

      // Resolve effective axis: SimulateControl (per-tick) takes precedence
      // over the persistent axis for this frame, then the simulated values
      // are cleared so the cursor decelerates if SimulateControl is not called
      // again next tick.
      let axisX = this._axisX;
      let axisY = this._axisY;
      if (this._hasSimulatedAxis) {
        axisX = this._simulatedAxisX;
        axisY = this._simulatedAxisY;
        this._hasSimulatedAxis = false;
        this._simulatedAxisX   = 0;
        this._simulatedAxisY   = 0;
      }

      // ── Apply direction mode ──────────────────────────────────────────────
      // Constrain the effective axis to the allowed movement axes.
      // Velocity on the blocked axis is zeroed immediately every tick so the
      // constraint is enforced without waiting for deceleration.
      //   0 (Up/Down)     — permanently block X
      //   1 (Left/Right)  — permanently block Y
      //   2 (4 Directions)— when input is present, snap to the dominant axis
      //                     and zero the weaker one; with no input both axes
      //                     decelerate freely (no snap on coast)
      //   3 (8 Directions)— no constraint
      if (this._directionMode === 0) {
        axisX = 0;
        this._velX = 0;
      } else if (this._directionMode === 1) {
        axisY = 0;
        this._velY = 0;
      } else if (this._directionMode === 2 && (axisX !== 0 || axisY !== 0)) {
        // Snap to dominant axis; ties favour X
        if (Math.abs(axisY) > Math.abs(axisX)) {
          axisX = 0;
          this._velX = 0;
        } else {
          axisY = 0;
          this._velY = 0;
        }
      }
      // directionMode 3 = 8 directions: no changes needed

      if (this._hasMouseTarget) {
        // ── Smooth mouse follow (SimulateMouse) ────────────────────────────
        // Uses exponential velocity smoothing so the cursor accelerates
        // toward the target and naturally decelerates as it arrives —
        // no hard stops, no direction snapping.
        this._hasMouseTarget = false;
        const dx   = this._mouseTargetX - this.instance.x;
        const dy   = this._mouseTargetY - this.instance.y;
        const dist = Math.hypot(dx, dy);

        // Frame-rate independent lerp factor
        const s = Math.min(this._mouseSmoothing, 0.9999);
        const lerpT = 1 - Math.pow(1 - s, dt * 60);

        if (dist > 0.5) {
          // Target velocity: proportional to distance for easing, capped at maxSpeed
          const targetSpeed = Math.min(dist * s * 60, this._maxSpeed);
          const targetVX = (dx / dist) * targetSpeed;
          const targetVY = (dy / dist) * targetSpeed;
          this._velX += (targetVX - this._velX) * lerpT;
          this._velY += (targetVY - this._velY) * lerpT;
        } else {
          // Very close — exponentially decay velocity to a smooth stop
          const decay = Math.pow(1 - s, dt * 60);
          this._velX *= decay;
          this._velY *= decay;
        }
      } else if (axisX !== 0 || axisY !== 0) {
        // Direction snaps instantly to input (no old-direction drift when turning),
        // but speed magnitude ramps up via acceleration and bleeds off via
        // deceleration.
        const axisLen = Math.hypot(axisX, axisY);

        // How far a stick is tilted sets the speed: half tilt is half of maxSpeed.
        // Capped at 1 so diagonals aren't faster.
        const targetSpeed = this._maxSpeed * Math.min(1, axisLen);

        // Carry current speed into the new direction (instant direction snap),
        // then speed up or slow down to the target speed
        const curSpeed = Math.min(Math.hypot(this._velX, this._velY), this._maxSpeed);
        const newSpeed = curSpeed < targetSpeed
          ? Math.min(curSpeed + this._acceleration * dt, targetSpeed)
          : Math.max(curSpeed - this._deceleration * dt, targetSpeed);
        this._velX = (axisX / axisLen) * newSpeed;
        this._velY = (axisY / axisLen) * newSpeed;
      } else if (this._circularReturnStrength > 0 && this._circularConstraint && !this._ignoringInput) {
        // No input, and circular return is on — ease the cursor back to its rest
        // position on the constraint (the center/origin for a disc, the home
        // angle for a ring) instead of just coasting to a stop. Reaching this
        // branch already means no axis/mouse input drove the cursor this tick;
        // a per-tick Set Position drag still overrides this since it zeroes the
        // velocity and teleports AFTER _tick, so the spring only acts once the
        // player lets go. See _applyCircularReturn().
        this._applyCircularReturn();
      } else {
        // No input — decelerate proportionally along the current velocity direction
        const curSpeed = Math.hypot(this._velX, this._velY);
        if (curSpeed > 0) {
          const decelAmount = this._deceleration * dt;
          if (decelAmount >= curSpeed) {
            // Would overshoot zero — snap to stop
            this._velX = 0;
            this._velY = 0;
          } else {
            const scale = (curSpeed - decelAmount) / curSpeed;
            this._velX *= scale;
            this._velY *= scale;
          }
        }
      }

      // ── 2. Homing assist ──────────────────────────────────────────────────
      // Stamp whether directional axis input is actively driving the cursor
      // this tick.  Used by snap mode to yield when the player is steering.
      // axisX/axisY are local variables computed after direction mode is applied.
      this._hadAxisInputThisTick = (axisX !== 0 || axisY !== 0);
      this._inputX = axisX;
      this._inputY = axisY;

      // Steer and radius-Snap work through velocity here, before the move.
      // Snap-on-collision is deferred to _tick2() (post-event sheet) so it has
      // the final say on position even when the cursor is driven by events
      // writing position directly (e.g. pointer-lock Mouse.MovementX/Y).
      if (this._homingMode !== HOMING_MODE_SNAP_COLLISION) {
        const prevInRange = this._inHomingRange;
        this._updateHoming(prevInRange, this._followThisTick);
      }

      // ── 3+4. Move and resolve solids with sliding ─────────────────────────
      // Sub-stepped move + iterative push-out resolution.  Resolution uses the
      // engine's own overlap test, and cancels only the inward velocity, so the
      // cursor slides along any surface shape — including sloped/rotated solids
      // and curved colliders — without staircase stepping or over-sliding.
      this._blockedThisTick = false;
      this._bouncedThisTick = false;
      this._solidUID        = -1;
      this._moveAndResolve();

      // ── 5. Boundary clamping ──────────────────────────────────────────────
      // Rectangular first, then the circular ring band so the circle has the
      // final say on position when both constraints are active.
      // Skipped when Follow position already did it, so On hit edge doesn't trigger every tick.
      if (!boundsApplied) {
        this._applyLayoutConstraint();
        this._applyCircularConstraint();
      }

      // Fire once per tick if any surface actually reflected the cursor.
      if (this._bouncedThisTick) this._trigger("OnBounce");

      // Reported velocity mirrors the integrator for axis / smooth-mouse / coast
      // movement, so Speed / Is Moving stay valid across the WHOLE event sheet
      // (the integrator is computed here, before any event runs).
      //
      // Skip the mirror when direct positioning drove the cursor last tick: there
      // the integrator is parked at zero and _setPosition() owns the reported
      // velocity (its derived Δpos/dt, set during the event sheet). Without this
      // guard the mirror would reset reportVel to 0 every _tick, so Is Moving
      // would read false until the Simulate Direct Mouse Position action ran
      // later in the sheet — the exact asymmetry vs Simulate Control, whose
      // velocity lives in the integrator and is therefore already mirrored here.
      if (!this._setPosWasCalledLastTick) {
        this._reportVelX = this._velX;
        this._reportVelY = this._velY;
      }
    }

    /**
     * Post-tick: runs AFTER the event sheet each frame.  Only Snap-on-collision
     * homing acts here — by this point the cursor sits at its final position for
     * the frame no matter how it was moved (the addon's velocity pipeline via
     * SimulateMouse/axis, OR events writing position directly for pointer-lock
     * Mouse.MovementX/Y).  Snapping here therefore works for both mouse styles
     * and gives the magnet a "stick while overlapping, release when moved off"
     * feel: each frame the cursor is pulled to wherever the input put it, and if
     * that lands on a target's collision it locks onto it; otherwise it's free.
     */
    /**
     * Single entry point for changing position ownership: the Set Position Control ACE, the
     * debugger row and any external addon all go through here rather than assigning the field, so
     * anything that must happen on a handover has one place to live.
     * @param {boolean} owns - true to drive the position from this behaviour, false to hand it over
     */
    _setPositionOwnership(owns) {
      this._ownsPosition = !!owns;
    }

    _tick2() {
      // Snap-on-collision teleports the instance, so it is a position write too.
      if (!this._enabled || !this._ownsPosition) return;
      if (this._homingMode !== HOMING_MODE_SNAP_COLLISION) return;

      const prevInRange = this._inHomingRange;
      this._updateHoming(prevInRange, this._followPending);
    }

    /**
     * Finds the nearest homing target, updates range state, and modifies
     * velocity (steer mode) or teleports (snap mode) when in range.
     *
     * Automatically prunes UIDs whose instances no longer exist.
     *
     * @param {boolean} prevInRange - _inHomingRange value from before this tick
     */
    _getRuntimeInstanceByUid(uid) {
      const runtime = this.instance?.runtime ?? this.runtime;
      if (!runtime) return null;

      if (typeof runtime.getInstanceByUid === "function") {
        return runtime.getInstanceByUid(uid);
      }

      if (typeof runtime.getInstanceByUID === "function") {
        return runtime.getInstanceByUID(uid);
      }

      return null;
    }

    /**
     * Tests whether this cursor is currently over any instance of the given
     * object type, using the active hover-detection mode, and records the UID
     * of the front-most (top) matched instance in _hoveredUID (read via the
     * HoveredUID expression).  Hidden instances and instances on hidden layers
     * are skipped.  Point mode tests the cursor's origin point against the
     * target's collision shape; Overlap mode tests collision-shape overlap.
     *
     * Each cursor evaluates and stores its OWN _hoveredUID, so this stays
     * correct with multiple Virtual Cursor instances.  To act on the matched
     * instance, read HoveredUID and use System → Pick by UID — no cross-object
     * picking happens here, which is what keeps it foolproof per cursor.
     *
     * @param {object} objectClass - the object-type parameter from the condition
     * @returns {boolean} true if the cursor is over an instance of the type
     */
    _isHovering(objectClass) {
      this._hoveredUID = -1;
      if (!objectClass) return false;

      const inst     = this.instance;
      const usePoint = this._hoverMode === HOVER_MODE_POINT;

      // Track the front-most overlapping instance rather than the first one
      // found: a higher layer index is a more-foreground layer (bottom = 0),
      // and within a layer a higher zIndex is drawn on top (0 = back).  This
      // matches how a real cursor picks up the top object under the point.
      let topInst       = null;
      let topLayerIndex = -Infinity;
      let topZIndex     = -Infinity;

      for (const target of objectClass.pickedInstances()) {
        if (target === inst) continue; // never hover the cursor itself

        // Skip instances that aren't actually drawn — a hidden instance, or one
        // on a layer (or parent layer group) that is hidden — so hover matches
        // what the player can actually see.
        if (target.isVisible === false) continue;
        const layer = target.layer;
        if (layer && layer.isSelfAndParentsVisible === false) continue;

        const over = usePoint
          ? target.containsPoint(inst.x, inst.y)
          : inst.testOverlap(target);
        if (!over) continue;

        const layerIndex = layer?.index ?? 0;
        const zIndex     = target.zIndex ?? 0;
        if (layerIndex > topLayerIndex ||
            (layerIndex === topLayerIndex && zIndex > topZIndex)) {
          topInst       = target;
          topLayerIndex = layerIndex;
          topZIndex     = zIndex;
        }
      }

      this._hoveredUID = topInst ? topInst.uid : -1;
      return topInst !== null;
    }

    _findNearestHomingTarget() {
      if (!this._homingEnabled || this._homingTargets.size === 0) {
        return null;
      }

      const inst = this.instance;
      const useCollision = this._homingMode === HOMING_MODE_SNAP_COLLISION;
      let nearestUID  = -1;
      let nearestDist = Infinity;
      let nearestInst = null;
      const toRemove  = [];

      for (const uid of this._homingTargets) {
        const target = this._getRuntimeInstanceByUid(uid);
        if (!target) {
          toRemove.push(uid);
          continue;
        }

        // Collision snap mode: a target only qualifies while the cursor
        // actually overlaps its collision shape.  Other modes fall through to
        // the centre-distance radius gate below.
        if (useCollision && !inst.testOverlap(target)) {
          continue;
        }

        const dx   = target.x - inst.x;
        const dy   = target.y - inst.y;
        const dist = Math.hypot(dx, dy);

        if (dist < nearestDist) {
          nearestDist = dist;
          nearestUID  = uid;
          nearestInst = target;
        }
      }

      for (const uid of toRemove) {
        this._homingTargets.delete(uid);
      }

      if (!nearestInst) {
        return null;
      }

      // Radius gate applies only to centre-distance modes; collision snap has
      // already proven contact via testOverlap above.
      if (!useCollision && nearestDist > this._homingRadius) {
        return null;
      }

      return {
        uid: nearestUID,
        dist: nearestDist,
        inst: nearestInst,
      };
    }

    // Combo: 0 = Off, 1 = Pull when near, 2 = Snap when near, 3 = Snap when touching.
    _setSnapMode(mode) {
      this._homingEnabled = mode > 0;
      if (mode > 0) this._homingMode = mode - 1; // HOMING_MODE_*
    }

    // `follow` (FOLLOW_*) is what Follow position did for this step.
    _updateHoming(prevInRange, follow = FOLLOW_NONE) {
      const target = this._findNearestHomingTarget();
      const prevSnappedUID = this._snappedUID;
      this._snappedUID = -1;

      if (!target) {
        this._inHomingRange    = false;
        this._nearestHomingUID = -1;
        this._nearestHomingDist = -1;
        if (prevInRange) {
          this._trigger("OnHomingTargetExited");
        }
        return;
      }

      this._nearestHomingUID  = target.uid;
      this._nearestHomingDist = target.dist;
      this._inHomingRange     = true;

      if (!prevInRange) {
        this._trigger("OnHomingTargetEntered");
      }

      this._homingHandledThisTick = true;

      // Follow position already pulled the point it follows, or that point left the target.
      if (follow === FOLLOW_FREE) return;

      const dx   = target.inst.x - this.instance.x;
      const dy   = target.inst.y - this.instance.y;
      const dist = Math.max(target.dist, 0.001);
      const dt   = this.runtime.dt;
      const dirX = dx / dist;
      const dirY = dy / dist;

      if (this._homingMode === HOMING_MODE_SNAP || this._homingMode === HOMING_MODE_SNAP_COLLISION) {
        if (this._hadAxisInputThisTick) {
          // Player is actively steering — apply a strong pull so the cursor
          // re-engages naturally the moment directional input stops, but does
          // not override the player's intentional movement.
          const pullAcc = this._maxSpeed * this._homingStrength * 4;
          const beforeX = this._velX;
          const beforeY = this._velY;
          this._velX += dirX * pullAcc * dt;
          this._velY += dirY * pullAcc * dt;
          this._letInputEscape(beforeX, beforeY, dt);
          const spd = Math.hypot(this._velX, this._velY);
          if (spd > this._maxSpeed) {
            const s = this._maxSpeed / spd;
            this._velX *= s;
            this._velY *= s;
          }
        } else {
          // No directional input: snap and lock onto the target. The cursor is
          // now at rest on the target, so clear the reported velocity too —
          // collision-snap runs in _tick2() (after _tick's mirror), so without
          // this Is Moving / Speed would read stale motion while locked.
          this.instance.x = target.inst.x;
          this.instance.y = target.inst.y;
          this._velX = 0;
          this._velY = 0;
          this._reportVelX = 0;
          this._reportVelY = 0;
          this._snappedUID = target.uid;
          this._trigger("OnHomingSnapped"); // every tick, as in earlier versions
          if (prevSnappedUID !== target.uid) this._trigger("OnSnapped");
        }
      } else {
        // STEER mode: continuous seek force that works at any speed, including
        // when the cursor is idle (fixes the original speed > 0 dead-zone).
        const speed = Math.hypot(this._velX, this._velY);
        const settleThreshold = Math.max(4, this._maxSpeed * dt * 1.5);

        if (dist <= settleThreshold && speed < this._maxSpeed * 0.15 && !this._hadAxisInputThisTick) {
          // Close, slow, and no directional input: settle exactly on the target
          // so the cursor lands cleanly rather than oscillating around it.
          this.instance.x = target.inst.x;
          this.instance.y = target.inst.y;
          this._velX = 0;
          this._velY = 0;
          return;
        }

        // Seek steering: compute desired velocity toward target, then blend
        // current velocity toward it each frame.  blendRate scales with
        // homingStrength so stronger settings steer faster.
        const desiredVX = dirX * this._maxSpeed * this._homingStrength;
        const desiredVY = dirY * this._maxSpeed * this._homingStrength;
        const blendRate = this._homingStrength * 6;
        const t = Math.min(1, blendRate * dt);
        const beforeX = this._velX;
        const beforeY = this._velY;
        this._velX += (desiredVX - this._velX) * t;
        this._velY += (desiredVY - this._velY) * t;
        if (this._hadAxisInputThisTick) this._letInputEscape(beforeX, beforeY, dt);

        const newSpeed = Math.hypot(this._velX, this._velY);
        if (newSpeed > this._maxSpeed) {
          const scale = this._maxSpeed / newSpeed;
          this._velX *= scale;
          this._velY *= scale;
        }
      }
    }

    // Gives back what a snap target's pull took too much of, along the direction of the input.
    // beforeX/Y is the velocity before the pull.
    _letInputEscape(beforeX, beforeY, dt) {
      const length = Math.hypot(this._inputX, this._inputY);
      const dirX   = this._inputX / length;
      const dirY   = this._inputY / length;
      const tilt   = Math.min(1, length);
      const before = beforeX * dirX + beforeY * dirY;
      const after  = this._velX * dirX + this._velY * dirY;
      const least  = Math.min(
        this._maxSpeed * ESCAPE_SPEED * tilt,
        before - ESCAPE_PULL * Math.min(this._acceleration * dt, Math.max(0, before)),
      );
      if (after < least) {
        this._velX += dirX * (least - after);
        this._velY += dirY * (least - after);
      }
    }

    /**
     * Returns the first solid instance overlapping the cursor, or null.
     * Checks custom-registered UIDs first, then the built-in Solid layer.
     * @returns {object|null}
     */
    _findSolidOverlap() {
      const inst = this.instance;
      for (const uid of this._solids) {
        const solid = this._getRuntimeInstanceByUid(uid);
        if (solid && inst.testOverlap(solid)) return solid;
      }
      if (this._solidCollision) {
        const s = inst.testOverlapSolid();
        if (s) return s;
      }
      return null;
    }

    /**
     * Finds the nearest direction that lifts the cursor out of `hit`, using the
     * engine's own testOverlap() — the SAME test used for detection — so the
     * detector and the resolver can never disagree.  That single fact removes
     * the shape-mismatch failures of a hand-rolled polygon resolver: it works
     * for boxes, circles and arbitrary collision polys at any rotation, never
     * pushes the cursor past the real contact edge, and lets it rest on that
     * edge instead of jittering across it.
     *
     * Probes outward ring by ring and stops at the first ring with a way out.
     * Sub-stepping keeps penetration shallow, so that is the first ring or two
     * and this stays cheap.
     * @param {object} hit - the overlapping blocker instance
     * @returns {{nx:number, ny:number, dist:number}|null}
     */
    _findExitNormal(hit) {
      const inst = this.instance;
      const ox = inst.x;
      const oy = inst.y;

      const SAMPLES = 24;
      const stepPx  = Math.max(0.5, Math.min(inst.width, inst.height) * 0.1);
      const maxStep = Math.max(inst.width, inst.height) + stepPx;

      const clears = (nx, ny, d) => {
        inst.x = ox + nx * d;
        inst.y = oy + ny * d;
        return !inst.testOverlap(hit);
      };

      let exit = null;
      for (let d = stepPx; d <= maxStep && !exit; d += stepPx) {
        let sumX = 0;
        let sumY = 0;
        for (let s = 0; s < SAMPLES; s++) {
          const ang = (s / SAMPLES) * 2 * Math.PI;
          const nx  = Math.cos(ang);
          const ny  = Math.sin(ang);
          if (!clears(nx, ny, d)) continue;
          exit ??= { nx, ny, dist: d };
          sumX += nx;
          sumY += ny;
        }
        // Several directions clear a wall at the same distance; their middle points straight
        // away from it. Opposite directions (a very thin solid) cancel out, so keep the first.
        const len = Math.hypot(sumX, sumY);
        if (len > 0.01 && clears(sumX / len, sumY / len, d)) {
          exit = { nx: sumX / len, ny: sumY / len, dist: d };
        }
      }

      inst.x = ox;
      inst.y = oy;
      return exit;
    }

    /**
     * Sub-stepped move + iterative contact resolution.
     * Advances by the CURRENT velocity each sub-step (in increments no larger
     * than half the cursor's smallest dimension), resolving solids each step.
     * Re-reading the velocity per sub-step is what makes sliding correct: once a
     * contact projects the velocity onto the surface, the remaining motion
     * follows that surface instead of being dragged into the wall for the full
     * original distance.  Small steps also keep penetration shallow, so the
     * push-out exit is found quickly and the contact normal stays stable.
     */
    _moveAndResolve() {
      const inst = this.instance;
      const dt   = this.runtime.dt;

      const moveDist = Math.hypot(this._velX, this._velY) * dt;
      const step  = Math.max(2, Math.min(inst.width, inst.height) * 0.5);
      const steps = Math.max(1, Math.ceil(moveDist / step));
      const subDt = dt / steps;

      let anyBlocked = false;

      for (let i = 0; i < steps; i++) {
        const beforeX = inst.x;
        const beforeY = inst.y;
        inst.x += this._velX * subDt;
        inst.y += this._velY * subDt;

        if (this._resolveContacts(beforeX, beforeY)) {
          anyBlocked = true;
          if (!this._allowSliding) break; // hard stop — no point stepping further
        }
      }

      if (anyBlocked) {
        this._blockedThisTick = true;
        this._trigger("OnSolidHit");   // fires once per tick
      }
    }

    /**
     * Resolves every blocker overlapping the cursor at its current position.
     * Iterates so pushing out of one blocker into another is handled.  Push-out
     * direction and distance come from the engine's own overlap test (via
     * _findExitNormal), and only the velocity going INTO that surface is
     * cancelled, so the tangential motion survives and the cursor glides along
     * walls of any shape/rotation without over-sliding, jitter or freezing.
     * @param {number} beforeX - cursor X before this sub-step's move
     * @param {number} beforeY - cursor Y before this sub-step's move
     * @returns {boolean} true if a blocker was hit
     */
    _resolveContacts(beforeX, beforeY) {
      const inst = this.instance;
      const MAX_PASSES = 4;
      let blocked = false;

      for (let pass = 0; pass < MAX_PASSES; pass++) {
        const hit = this._findSolidOverlap();
        if (!hit) break;

        blocked        = true;
        this._solidUID = hit.uid;

        // No sliding (and not bouncing solids): undo this sub-step and stop dead.
        // When solid bounce is on we fall through to the push-out + reflect path
        // below so the cursor rebounds instead of sticking.
        if (!this._allowSliding && !this._bounceSolids) {
          inst.x = beforeX;
          inst.y = beforeY;
          this._velX = 0;
          this._velY = 0;
          return true;
        }

        // Nearest way out, measured with the same overlap test used to detect
        // the hit — so the push-out lands exactly on the contact edge.
        const exit = this._findExitNormal(hit);
        if (!exit) break; // couldn't clear within range — leave as-is, don't freeze

        inst.x += exit.nx * exit.dist;
        inst.y += exit.ny * exit.dist;

        // Cancel the velocity going into the surface; the tangent survives, so
        // the cursor glides along the wall. With solid bounce on, REFLECT the
        // normal component (factor 2) instead of just removing it (factor 1) for
        // a lossless rebound — the same exit normal handles rotated/curved solids.
        const vn = this._velX * exit.nx + this._velY * exit.ny;
        if (vn < 0) {
          const k = this._bounceSolids ? 2 : 1;
          this._velX -= k * vn * exit.nx;
          this._velY -= k * vn * exit.ny;
          if (this._bounceSolids) this._bouncedThisTick = true;
        }
      }

      return blocked;
    }


    // Replaces every bound: the rectangle (null = the whole layout) and the circle.
    _setBounds(enabled, rect) {
      this._constrainToLayout      = enabled;
      this._constraintBounds       = rect;
      this._constraintBoundsUID    = -1;
      this._constraintBoundsMargin = null;
      this._circularConstraint     = null;
      this._circularConstraintUID  = -1;
      this._atCircularEdge         = false;
      this._circularEdge           = 0;
      this._hasRotAngle            = false;
      this._boundsAppliedByFollow  = false; // the new bounds count from the next tick
    }

    _setBoundsToInstance(anchor, margin) {
      this._setBounds(true, null);
      this._constraintBoundsUID    = anchor.uid;
      this._constraintBoundsMargin = Number(margin) || 0;
      this._updateTrackedBounds();
    }

    // If the bounds are pinned to an object, rebuild the rectangle from it: its bounding box
    // minus the margin, or stored half-extents around its position so there's no drift.
    _updateTrackedBounds() {
      if (this._constraintBoundsUID === -1) return;
      const anchor = this._getRuntimeInstanceByUid(this._constraintBoundsUID);
      if (!anchor) {
        this._constraintBoundsUID = -1; // anchor destroyed; keep last known bounds
        return;
      }
      if (this._constraintBoundsMargin === null) {
        const hw = this._constraintBoundsHalfW;
        const hh = this._constraintBoundsHalfH;
        this._constraintBounds = {
          left:   anchor.x - hw,
          top:    anchor.y - hh,
          right:  anchor.x + hw,
          bottom: anchor.y + hh,
        };
        return;
      }
      // A margin larger than the object leaves only its middle.
      const box = anchor.getBoundingBox();
      const mx  = Math.min(this._constraintBoundsMargin, (box.right - box.left) / 2);
      const my  = Math.min(this._constraintBoundsMargin, (box.bottom - box.top) / 2);
      this._constraintBounds = {
        left:   box.left + mx,
        top:    box.top + my,
        right:  box.right - mx,
        bottom: box.bottom - my,
      };
    }

    _getBoundsEdge(side) {
      const b = this._constraintBounds;
      switch (side) {
        case "left":   return b?.left   ?? 0;
        case "top":    return b?.top    ?? 0;
        case "right":  return b?.right  ?? this.runtime.layout.width;
        case "bottom": return b?.bottom ?? this.runtime.layout.height;
        default:       return 0;
      }
    }

    // Angle (0–360), distance and pull (0–1 between min and max radius) of the cursor in its
    // circle. All 0 without a circle.
    _getCircleAngle() {
      const cc = this._circularConstraint;
      if (!cc) return 0;
      const angle = Math.atan2(this.instance.y - cc.cy, this.instance.x - cc.cx) * (180 / Math.PI);
      return angle < 0 ? angle + 360 : angle;
    }

    _getCircleDistance() {
      const cc = this._circularConstraint;
      return cc ? Math.hypot(this.instance.x - cc.cx, this.instance.y - cc.cy) : 0;
    }

    _getCirclePull() {
      const cc = this._circularConstraint;
      if (!cc || cc.maxRadius <= cc.minRadius) return 0; // a dial has no pull range
      const t = (this._getCircleDistance() - cc.minRadius) / (cc.maxRadius - cc.minRadius);
      return Math.max(0, Math.min(1, t));
    }

    _triggerEdgeHit(edge) {
      this._hitEdge = edge;
      this._trigger("OnEdgeHit");
    }

    /**
     * Clamps the cursor inside the active constraint rectangle and fires
     * OnLayoutEdgeHit when the cursor first touches a boundary.
     * The trigger fires only on the false→true edge transition to avoid
     * continuous firing while the cursor is held against a wall.
     *
     * Uses _constraintBounds when set, otherwise falls back to the full
     * layout dimensions (runtime.layout.width / height).
     */
    _applyLayoutConstraint() {
      if (!this._constrainToLayout) return;

      this._updateTrackedBounds();

      const inst   = this.instance;
      const bounds = this._constraintBounds ?? {
        left:   0,
        top:    0,
        right:  this.runtime.layout.width,
        bottom: this.runtime.layout.height,
      };
      let edgeX = 0;
      let edgeY = 0;

      // Clamp X; reflect the inward velocity when constraint bounce is on, else
      // zero it. A reflection (not a plain clamp) is what fires On Bounce.
      if (inst.x < bounds.left) {
        inst.x = bounds.left;
        if (this._velX < 0) {
          if (this._bounceConstraints) { this._velX = -this._velX; this._bouncedThisTick = true; }
          else this._velX = 0;
        }
        edgeX = EDGE_LEFT;
      } else if (inst.x > bounds.right) {
        inst.x = bounds.right;
        if (this._velX > 0) {
          if (this._bounceConstraints) { this._velX = -this._velX; this._bouncedThisTick = true; }
          else this._velX = 0;
        }
        edgeX = EDGE_RIGHT;
      }

      // Clamp Y; reflect the inward velocity when constraint bounce is on, else zero it.
      if (inst.y < bounds.top) {
        inst.y = bounds.top;
        if (this._velY < 0) {
          if (this._bounceConstraints) { this._velY = -this._velY; this._bouncedThisTick = true; }
          else this._velY = 0;
        }
        edgeY = EDGE_TOP;
      } else if (inst.y > bounds.bottom) {
        inst.y = bounds.bottom;
        if (this._velY > 0) {
          if (this._bounceConstraints) { this._velY = -this._velY; this._bouncedThisTick = true; }
          else this._velY = 0;
        }
        edgeY = EDGE_BOTTOM;
      }

      const clamped  = edgeX !== 0 || edgeY !== 0;
      const newEdgeX = edgeX !== 0 && edgeX !== this._edgeX;
      const newEdgeY = edgeY !== 0 && edgeY !== this._edgeY;
      this._edgeX = edgeX;
      this._edgeY = edgeY;

      // Edge-hit trigger: fire once on first contact, reset when free
      if (clamped && !this._atLayoutEdge) {
        this._atLayoutEdge = true;
        this._trigger("OnLayoutEdgeHit");
      } else if (!clamped) {
        this._atLayoutEdge = false;
      }
      if (newEdgeX) this._triggerEdgeHit(edgeX);
      if (newEdgeY) this._triggerEdgeHit(edgeY);
    }

    /**
     * Eases the cursor back toward its rest position on the active circular
     * constraint — auto-centering, like an analog stick springing to neutral or
     * a steering wheel returning to straight. Runs only from the idle branch of
     * _tick (no axis/mouse input this frame), so the player's own steering or
     * dragging always wins; the spring takes over the instant they let go.
     *
     * The rest point is polar (minRadius, returnAngle) around the center:
     *   • a pull disc (minRadius 0) → the center / origin (returnAngle unused);
     *   • a ring or annulus         → the point at returnAngle on the inner ring,
     *     i.e. the wheel's "straight ahead" home position.
     * It steers velocity toward that point (the same seek-then-settle used by
     * Steer homing), so motion stays smooth and the circular clamp turns the
     * straight-line pull into a glide along the ring for the wheel case.
     * returnStrength scales both the pull speed and how snappy the return feels.
     */
    _applyCircularReturn() {
      const cc   = this._circularConstraint;
      const inst = this.instance;
      const dt   = this.runtime.dt;

      // Rest point in cartesian space.
      const a     = this._returnAngle * (Math.PI / 180);
      const restX = cc.cx + Math.cos(a) * cc.minRadius;
      const restY = cc.cy + Math.sin(a) * cc.minRadius;

      const dx    = restX - inst.x;
      const dy    = restY - inst.y;
      const dist  = Math.hypot(dx, dy);
      const speed = Math.hypot(this._velX, this._velY);

      // Close and slow → settle exactly on the rest point so it lands cleanly
      // instead of oscillating. The threshold scales with frame distance.
      const settle = Math.max(2, this._maxSpeed * dt * 1.5);
      if (dist <= settle && speed < this._maxSpeed * 0.2) {
        inst.x = restX;
        inst.y = restY;
        this._velX = 0;
        this._velY = 0;
        return;
      }

      // Seek the rest point: blend current velocity toward the desired velocity.
      const dirX      = dx / dist;
      const dirY      = dy / dist;
      const desiredVX = dirX * this._maxSpeed * this._circularReturnStrength;
      const desiredVY = dirY * this._maxSpeed * this._circularReturnStrength;
      const blend     = Math.min(1, this._circularReturnStrength * 6 * dt);
      this._velX += (desiredVX - this._velX) * blend;
      this._velY += (desiredVY - this._velY) * blend;
    }

    /**
     * Confines the cursor to a ring band (annulus) around a center point: each
     * tick its distance from (cx, cy) is clamped into [minRadius, maxRadius].
     *
     * This single clamp powers both circular mini-game styles:
     *   • minRadius == maxRadius → the cursor is pinned to a ring and only its
     *     orbital (tangential) motion survives, so it spins around the center —
     *     dials, knobs, steering wheels, fishing-reel cranks.
     *   • minRadius == 0         → the cursor roams freely inside the disc and
     *     snaps to the rim when pushed past maxRadius — radial pull, slingshot
     *     draw, analog joystick. Read ConstraintPull / Angle to drive gameplay.
     *
     * Only the radial velocity component heading further past the edge it hit is
     * touched; the tangential component is preserved so a spin keeps spinning and
     * the cursor glides along the ring instead of sticking. With constraint
     * bounce on, that radial component is reflected (lossless rebound) instead of
     * removed — matching the rectangular layout constraint. Fires
     * On Circular Edge Hit once on the free→edge transition.
     */
    _applyCircularConstraint() {
      const cc = this._circularConstraint;
      if (!cc) return;

      // If the constraint is pinned to an object, pull the center from it each tick.
      if (this._circularConstraintUID !== -1) {
        const anchor = this._getRuntimeInstanceByUid(this._circularConstraintUID);
        if (anchor) {
          cc.cx = anchor.x;
          cc.cy = anchor.y;
        } else {
          this._circularConstraintUID = -1; // anchor destroyed; keep last known center
        }
      }

      const inst = this.instance;
      const dx   = inst.x - cc.cx;
      const dy   = inst.y - cc.cy;
      const dist = Math.hypot(dx, dy);

      // Unit radial direction (center → cursor). At the exact center there is no
      // defined direction; only a positive minRadius needs to push out, so pick
      // +X arbitrarily — any direction is equally valid for reaching the ring.
      let dirX, dirY;
      if (dist > 1e-6) {
        dirX = dx / dist;
        dirY = dy / dist;
      } else {
        dirX = 1;
        dirY = 0;
      }

      let edge = 0; // 0 none, 1 outer (max), -1 inner (min)
      let clampedDist = dist;
      if (dist > cc.maxRadius) {
        clampedDist = cc.maxRadius;
        edge = 1;
      } else if (dist < cc.minRadius) {
        clampedDist = cc.minRadius;
        edge = -1;
      }

      if (edge !== 0) {
        inst.x = cc.cx + dirX * clampedDist;
        inst.y = cc.cy + dirY * clampedDist;

        // Radial velocity component (positive = outward). Act only on motion
        // heading further past the edge just hit (outward at the rim, inward at
        // the hole) so orbital/tangential motion along the ring is preserved.
        const vRadial  = this._velX * dirX + this._velY * dirY;
        const intoEdge = (edge === 1 && vRadial > 0) || (edge === -1 && vRadial < 0);
        if (intoEdge) {
          if (this._bounceConstraints) {
            this._velX -= 2 * vRadial * dirX;
            this._velY -= 2 * vRadial * dirY;
            this._bouncedThisTick = true;
          } else {
            this._velX -= vRadial * dirX;
            this._velY -= vRadial * dirY;
          }
        }
      }

      // Edge-hit trigger: fire once on first contact, reset when free.
      this._circularEdge = edge;
      if (edge !== 0 && !this._atCircularEdge) {
        this._atCircularEdge = true;
        this._trigger("OnCircularEdgeHit");
        this._triggerEdgeHit(edge === 1 ? EDGE_CIRCLE_OUTER : EDGE_CIRCLE_INNER);
      } else if (edge === 0) {
        this._atCircularEdge = false;
      }

      // Position is now final for the frame — fold this frame's angular travel
      // around the center into the rotation accumulator.
      this._accumulateRotation(cc);
    }

    /**
     * Adds this frame's signed angular travel around the constraint center to
     * _totalRotation, so spinning the cursor around the center accumulates a
     * running total (in degrees) that grows past 360° on continuous turns.
     *
     * The per-frame step is the SHORTEST signed angle between the previous and
     * current center→cursor angle, so crossing the 0°/360° seam never injects a
     * bogus ±360 jump. Counting pauses (and re-seeds) when the cursor sits on
     * the center — where the angle is undefined — and whenever the center moves
     * to a new point (e.g. a leash following an object, or switching dials), so
     * that relocation isn't mistaken for rotation. The accumulator itself is NOT
     * cleared on a center change; call Reset Circular Rotation to zero it.
     *
     * @param {{cx:number, cy:number}} cc - the active circular constraint
     */
    _accumulateRotation(cc) {
      const inst = this.instance;
      const dx   = inst.x - cc.cx;
      const dy   = inst.y - cc.cy;

      // At/near the exact center the angle is unstable; pause counting and force
      // a re-seed so moving back out doesn't count a spurious jump.
      if (dx * dx + dy * dy < 0.25) { // within 0.5px of center
        this._hasRotAngle = false;
        return;
      }

      const cur = Math.atan2(dy, dx) * (180 / Math.PI);

      if (this._hasRotAngle &&
          cc.cx === this._rotCenterX && cc.cy === this._rotCenterY) {
        // Shortest signed step, normalized to (-180, 180].
        let delta = cur - this._prevRotAngle;
        delta -= 360 * Math.floor((delta + 180) / 360);
        this._totalRotation += delta;
      }

      this._prevRotAngle = cur;
      this._rotCenterX   = cc.cx;
      this._rotCenterY   = cc.cy;
      this._hasRotAngle  = true;
    }

    _release() {
      getCursorRegistry().delete(this._pointerContract);
      this._unbindGamepad();
      this._listenToPointers(false);
      this._listenForKeys(false);
      super._release();
    }

    // ── Debugger ──────────────────────────────────────────────────────────────

    _getDebuggerProperties(){
      const DIR_LABELS = ["Up & Down", "Left & Right", "4 Directions", "8 Directions"];
      // Report the same velocity the Speed / VelocityX/Y ACEs expose, so the
      // panel matches the expressions even when driven by direct positioning.
      const speed = Math.hypot(this._reportVelX, this._reportVelY);

      return [{
        title: "$" + this.behaviorType.name,
        properties: [
          { name: "$Enabled",         value: this._enabled,         onedit: v => this._enabled         = v },
          { name: "$OwnsPosition",    value: this._ownsPosition,    onedit: v => this._setPositionOwnership(v) },
          { name: "$DefaultControls", value: this._defaultControls, onedit: v => this._defaultControls = v },
          { name: "$DirectionMode",   value: DIR_LABELS[this._directionMode] ?? this._directionMode },
          { name: "$AllowSliding",    value: this._allowSliding,    onedit: v => this._allowSliding    = v },
          { name: "$MaxSpeed",        value: this._maxSpeed,        onedit: v => this._maxSpeed        = Math.max(0, v) },
          { name: "$Acceleration",    value: this._acceleration,    onedit: v => this._acceleration    = Math.max(0, v) },
          { name: "$Deceleration",    value: this._deceleration,    onedit: v => this._deceleration    = Math.max(0, v) },
          { name: "$Speed",           value: Math.round(speed) },
          { name: "$VelocityX",       value: Math.round(this._reportVelX) },
          { name: "$VelocityY",       value: Math.round(this._reportVelY) },
          { name: "$AxisX",           value: this._axisX },
          { name: "$AxisY",           value: this._axisY },
          { name: "$LastPressed",     value: this._lastInteractPressedId  || "—" },
          { name: "$LastReleased",    value: this._lastInteractReleasedId || "—" },
          { name: "$Snapping",        value: this._homingEnabled ? ["pull when near", "snap when near", "snap when touching"][this._homingMode] : "off" },
          { name: "$SnapTargets",     value: this._homingTargets.size },
          { name: "$CircularConstraint", value: this._circularConstraint ? "on" : "off" },
          { name: "$Rotation",        value: Math.round(this._totalRotation) + "°" },
          { name: "$CircularReturn",  value: this._circularReturnStrength > 0 ? this._circularReturnStrength : "off" },
        ]
      }];
    }

    /**
     * Called by C3 when serialising the game state (save slot / snapshot).
     * Velocity and axis are intentionally omitted — transient input state
     * shouldn't be preserved across save/load.  Position is saved
     * automatically by C3 on the world instance.
     * @returns {object}
     */
    _saveToJson() {
      // Only what can't be rebuilt: whether this behaviour (not the event sheet) hid the
      // instance, so a cursor saved while auto-hidden still comes back on input.
      return this._autoHidden ? { autoHidden: true } : {};
    }

    /**
     * Called by C3 when restoring a saved game state.
     * Resets all transient motion state so the cursor resumes from the
     * saved position with clean velocity rather than whatever it had before.
     * @param {object} o - The object returned by _saveToJson()
     */
    _loadFromJson(o) {
      // Position control is transient, like velocity: if the game was saved while
      // another system had borrowed the position, the cursor must not come back
      // permanently frozen with nothing left to hand control back.
      this._ownsPosition = true;
      this._velX  = 0;
      this._velY  = 0;
      this._reportVelX = 0;
      this._reportVelY = 0;
      this._axisX = 0;
      this._axisY = 0;
      // Clear all held interact states so no button appears stuck after a load.
      this._interactStates.clear();
      this._lastInteractPressedId  = "";
      this._lastInteractReleasedId = "";
      this._controlInteractHeld    = false;
      this._clickTicks.clear();
      this._snappedUID             = -1;
      this._followPending          = FOLLOW_NONE;
      this._boundsAppliedByFollow  = false;
      // Saves from before 1.3 have no autoHidden field.
      this._autoHidden      = !!o?.autoHidden;
      this._pendingAutoHide = false;
      // Transient hover result; recomputed on the next Is Hovering check.
      this._hoveredUID = -1;
      // Drop the Set Position history so the first post-load Set Position doesn't
      // derive a velocity from a stale pre-load position.
      this._hasLastSetPos           = false;
      this._setPosCalledThisTick    = false;
      this._setPosWasCalledLastTick = false;
      // Resume input on load so it can't stay frozen from a mid-cutscene save.
      this._ignoringInput = false;
      // Accumulated rotation is transient like velocity — start fresh and
      // re-seed the angle next frame so the load doesn't count as a spin.
      this._totalRotation = 0;
      this._hasRotAngle   = false;
    }

    // Input stage of _tick(): built-in controls into _axisX/_axisY, then auto hide/show.
    _readInput() {
      if (this._ignoringInput) {
        // Ignoring input: arrow keys aren't read and the Simulate ACEs no-op, so
        // force the axis and any pending simulated/mouse input to zero — the
        // cursor coasts to a stop. Direct drives (Set Position/Velocity) still work.
        this._axisX = 0;
        this._axisY = 0;
        this._simulatedAxisX   = 0;
        this._simulatedAxisY   = 0;
        this._hasSimulatedAxis = false;
        this._hasMouseTarget   = false;
        this._setControlInteract(false);
      } else if (this._defaultControls && this._controlScheme !== 0) {
        this._readControlScheme(CONTROL_SCHEMES[this._controlScheme]);
      } else if (this._defaultControls) {
        const kb = this.runtime.keyboard;
        if (kb) {
          this._axisX = 0;
          this._axisY = 0;
          if (kb.isKeyDown(37)) this._axisX -= 1; // Left arrow
          if (kb.isKeyDown(39)) this._axisX += 1; // Right arrow
          if (kb.isKeyDown(38)) this._axisY -= 1; // Up arrow
          if (kb.isKeyDown(40)) this._axisY += 1; // Down arrow
        }
      }

      // Auto hide: real pointer use hides the cursor; its own input shows it again.
      if (this._pendingAutoHide) {
        this._pendingAutoHide = false;
        this._autoHide();
      }
      if (this._axisX !== 0 || this._axisY !== 0 || this._hasSimulatedAxis || this._controlInteractHeld) {
        this._autoShow();
      }
    }
  };
}
