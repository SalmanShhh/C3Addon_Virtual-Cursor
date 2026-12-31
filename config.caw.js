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
export const description   = "Turns any object into a cursor the player moves with a gamepad, keyboard, mouse or touch. Snaps to objects, stops at solids, stays in bounds and presses buttons.";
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
  Simulate: "Simulate controls",
  Input:    "Button",
  Hover:    "Hover",
  Movement: "Movement",
  Homing:   "Snapping",
  Solids:   "Solids",
  Bounds:   "Bounds",
  State:    "General",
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
// Existing projects rely on the ids, order and defaults: only ever add new ones at the end.
export const properties = [
  {
    type: PROPERTY_TYPE.FLOAT,
    id:   "maxSpeed",
    name: "Max Speed",
    desc: "The fastest the cursor can move, in pixels per second.",
    options: { initialValue: 600 },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id:   "acceleration",
    name: "Acceleration",
    desc: "How quickly the cursor speeds up, in pixels per second per second.",
    options: { initialValue: 1800 },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id:   "deceleration",
    name: "Deceleration",
    desc: "How quickly the cursor slows down when the player lets go, in pixels per second per second.",
    options: { initialValue: 2400 },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id:   "directionMode",
    name: "Directions",
    desc: "The directions the cursor can move in. 8 Directions also moves freely with an analog stick.",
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
    name: "Slide Along Solids",
    desc: "Slide along solids instead of stopping when touching them.",
    options: { initialValue: true },
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id:   "defaultControls",
    name: "Use Controls",
    desc: "Let the player move the cursor with the keys or gamepad chosen in Controls. Turn off to move it only with events.",
    options: { initialValue: true },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id:   "hoverMode",
    name: "Hover Detection",
    desc: "What counts as being over an object, for Is over object. Origin: only the cursor's origin, like a mouse pointer. Collision shape: any part of the cursor.",
    options: {
      initialValue: "point",
      items: [
        { point:   "Origin" },
        { overlap: "Collision shape" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id:   "bounce",
    name: "Bounce",
    desc: "What the cursor bounces off, like the Bullet behavior. Give it a push with Set velocity to see it bounce.",
    options: {
      initialValue: "none",
      items: [
        { none:        "Nothing" },
        { solids:      "Solids" },
        { constraints: "Edges" },
        { both:        "Solids and edges" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id:   "enabled",
    name: "Enabled",
    desc: "Whether the cursor is on at the start.",
    options: { initialValue: true },
  },
  // ── Added in 1.3 — appended so existing projects keep their property indices ──
  {
    type: PROPERTY_TYPE.COMBO,
    id:   "controlScheme",
    name: "Controls",
    desc: "The keys or gamepad that move the cursor. Every choice except Arrow keys (move only) also presses the cursor's button with Enter, Space or gamepad A. Needs the Keyboard or Gamepad object in the project.",
    options: {
      initialValue: "arrows",
      items: [
        { arrows:         "Arrow keys (move only)" },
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
    name: "Hide When Using Mouse",
    desc: "Hide the cursor when the player moves the mouse or touches the screen, and show it again when they move the cursor.",
    options: { initialValue: false },
  },
  // ── Added in 1.4 — the defaults are how earlier versions always behaved ──
  {
    type: PROPERTY_TYPE.CHECK,
    id:   "boundToLayout",
    name: "Bound To Layout",
    desc: "Keep the cursor inside the layout.",
    options: { initialValue: true },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id:   "snapping",
    name: "Snapping",
    desc: "Snap to objects like a magnet. Pick the objects with the Add snap target action. Pull steers gently toward the nearest one, Snap jumps onto it.",
    options: {
      initialValue: "off",
      items: [
        { off:     "Off" },
        { pull:    "Pull when near" },
        { snap:    "Snap when near" },
        { overlap: "Snap when touching" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id:   "snapDistance",
    name: "Snap Distance",
    desc: "How near the cursor must be to a snap target, in pixels. Not used by Snap when touching.",
    options: { initialValue: 120 },
  },
  {
    type: PROPERTY_TYPE.FLOAT,
    id:   "snapStrength",
    name: "Snap Strength",
    desc: "How strong the pull is, from 0 to 1.",
    options: { initialValue: 0.5 },
  },
];
