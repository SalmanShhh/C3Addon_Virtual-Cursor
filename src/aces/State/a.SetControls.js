// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by the new Set controls, which can also turn them off.
export const config = {
  isDeprecated: true,
  listName: "Set controls (deprecated)",
  displayText: "{my}: Set controls to {0}",
  description: "Use the new Set controls instead. It can also turn them off.",
  params: [
    {
      id: "scheme",
      name: "Controls",
      desc: "Built-in controls to read",
      type: "combo",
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
  ],
};

export const expose = true;

export default function (scheme) {
  // Combo index into CONTROL_SCHEMES; release any interact the old scheme was holding.
  this._setControlInteract(false);
  this._controlScheme = scheme >= 0 && scheme <= 5 ? scheme : 0;
}
