import {
  ADDON_CATEGORY,
  ADDON_TYPE,
  PLUGIN_TYPE,
  PROPERTY_TYPE,
} from "./template/enums.js";
import _version from "./version.js";

// ── Addon identity ────────────────────────────────────────────────────────────
export const addonType = ADDON_TYPE.BEHAVIOR;
export const type      = PLUGIN_TYPE.OBJECT;
export const id        = "salmanshh_virtual_cursor";
export const name      = "Virtual Cursor";
export const version   = _version;
export const minConstructVersion = undefined;
export const author        = "SalmanShh";
export const website       = "https://www.construct.net";
export const documentation = "https://www.construct.net";
export const description   = "Turns any world object into a controllable cursor with event-driven movement, Homing/Snapping magnet, solids, and interact input, that supports All Inputs e.g gamepad, touch, mouse, and keyboard.";
export const category = ADDON_CATEGORY.GENERAL;

export const hasDomside = false;
export const files = {
  extensionScript: {
    enabled: false, // set to false to disable the extension script
    watch: true, // set to true to enable live reload on changes during development
    targets: ["x86", "x64"],
    // you don't need to change this, the build step will rename the dll for you. Only change this if you change the name of the dll exported by Visual Studio
    name: "MyExtension",
  },
  fileDependencies: [],
  remoteFileDependencies: [
    // {
    //   src: "https://example.com/api.js", // Must use https:// or same-protocol // URLs. http:// is not allowed.
    //   type: "" // Optional: "" or "module". Empty string or omit for classic script.
    // }
  ],
  cordovaPluginReferences: [],
  cordovaResourceFiles: [],
};


// ── ACE categories ─────────────────────────────────────────────────────────────
// Keys are the folder names under src/aces/; values are the display labels
// shown in the Construct event sheet editor.
export const aceCategories = {
  Input:    "Input",
  Movement: "Movement",
  Homing:   "Homing",
  Solids:    "Solids",
  State:     "State",
  Hover:     "Hover",
  Simulate:  "Simulate Controls",
};

// ── Addon capability flags ────────────────────────────────────────────────────
export const info = {
  Set: {
    CanBeBundled:             true,  // can be included in exported bundles
    IsDeprecated:             false,
    GooglePlayServicesEnabled: false,

    // Behavior-specific: prevent multiple instances of this behavior on one object
    IsOnlyOneAllowed: true,
  },

  // Disable all common ACE injection — this behavior manages its own full ACE set
  AddCommonACEs: {
    Position:   false,
    SceneGraph: false,
    Size:       false,
    Angle:      false,
    Appearance: false,
    ZOrder:     false,
  },
};

// ── Editor properties ─────────────────────────────────────────────────────────
// These appear in the Construct editor's Properties panel.
// Index order MUST match the _getInitProperties() reads in src/runtime/instance.js.
export const properties = [
  {
    type: PROPERTY_TYPE.FLOAT,
    id:   "maxSpeed",
    name: "Max Speed",
    desc: "Maximum cursor movement speed in pixels per second.",
    options: { initialValue: 600 },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id:   "acceleration",
    name: "Acceleration",
    desc: "Rate of acceleration toward max speed, in pixels per second squared.",
    options: { initialValue: 1800 },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id:   "deceleration",
    name: "Deceleration",
    desc: "Rate of deceleration when axis input is zero, in pixels per second squared.",
    options: { initialValue: 2400 },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id:   "directionMode",
    name: "Directions",
    desc: "Limits the axes the cursor can move along. Up & Down disables horizontal movement; Left & Right disables vertical movement; 4 Directions snaps to the dominant axis; 8 Directions allows full free movement.",
    options: {
      initialValue: "eight",
      items: [
        { up_down:  "Up & Down" },
        { left_right: "Left & Right" },
        { four:    "4 Directions" },
        { eight:   "8 Directions" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id:   "allowSliding",
    name: "Allow Sliding",
    desc: "When enabled, the cursor slides along solid obstacles rather than stopping on contact. When disabled, all velocity is zeroed on any solid hit.",
    options: { initialValue: true },
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id:   "defaultControls",
    name: "Use Controls",
    desc: "If enabled, the built-in controls chosen in Controls move the cursor (arrow keys by default). Otherwise, use the Simulate Control actions to drive movement from the event sheet.",
    options: { initialValue: true },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id:   "hoverMode",
    name: "Hover Detection",
    desc: "How 'Is Hovering' decides the cursor is over an object. Point: the cursor's origin point must be inside the target's collision shape (mouse-like). Overlap: the cursor's own collision shape must overlap the target's.",
    options: {
      initialValue: "point",
      items: [
        { point:   "Point" },
        { overlap: "Overlap" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id:   "bounce",
    name: "Bounce",
    desc: "Which surfaces the cursor reflects off (a lossless bounce, like the Bullet behavior) instead of stopping or sliding. Best with momentum (Set Velocity); held axis input into a wall overrides it.",
    options: {
      initialValue: "none",
      items: [
        { none:        "None" },
        { solids:      "Solids Only" },
        { constraints: "Constraints Only" },
        { both:        "Solids and Constraints" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id:   "enabled",
    name: "Enabled",
    desc: "Whether the behavior is initially enabled or disabled.",
    options: { initialValue: true },
  },
  // ── Added in 1.3 — appended so existing projects keep their property indices ──
  {
    type: PROPERTY_TYPE.COMBO,
    id:   "controlScheme",
    name: "Controls",
    desc: "Which built-in controls move the cursor while Use Controls is on. Arrow keys (classic) behaves exactly like earlier versions. Every other option also binds Enter/Space (keyboard) and A (gamepad) to the \"interact\" input. Gamepad uses the left stick and the Gamepad object's dead zone.",
    options: {
      initialValue: "arrows",
      items: [
        { arrows:         "Arrow keys (classic)" },
        { gamepad:        "Gamepad" },
        { arrows_gamepad: "Arrow keys + Gamepad" },
        { wasd:           "WASD" },
        { wasd_gamepad:   "WASD + Gamepad" },
        { all:            "Arrow keys + WASD + Gamepad" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id:   "autoHideOnPointer",
    name: "Auto Hide On Pointer",
    desc: "Hide the cursor when the player moves the real mouse or touches the screen, and show it again on the next cursor input. While hidden, UI addons such as ButtonKit ignore it.",
    options: { initialValue: false },
  },
];
