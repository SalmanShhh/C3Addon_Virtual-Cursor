export const config = {
  listName: "Set controls",
  displayText: "{my}: Set controls to {0}",
  description: "Choose which keys or gamepad move the cursor, or turn the built-in controls off.",
  highlight: true,
  params: [
    {
      id: "controls",
      name: "Controls",
      desc: "Enter, Space and gamepad A also press the cursor's button, except with Arrow keys (move only).",
      type: "combo",
      initialValue: "all",
      items: [
        { none:           "None" },
        { all:            "Arrow keys + WASD + Gamepad" },
        { arrows_gamepad: "Arrow keys + Gamepad" },
        { wasd_gamepad:   "WASD + Gamepad" },
        { gamepad:        "Gamepad" },
        { wasd:           "WASD" },
        { arrows:         "Arrow keys (move only)" },
      ],
    },
  ],
};

export const expose = true;

// Combo index -> index of the Controls property. -1 = no built-in controls.
const SCHEME_OF_ITEM = [-1, 5, 2, 4, 1, 3, 0];

export default function (controls) {
  const scheme = SCHEME_OF_ITEM[controls] ?? -1;
  if (scheme === -1) {
    this._setDefaultControls(false);
    return;
  }
  // Release the button only on a real change, so this can run every tick.
  if (scheme !== this._controlScheme) this._setControlInteract(false);
  this._controlScheme = scheme;
  this._setDefaultControls(true);
}
