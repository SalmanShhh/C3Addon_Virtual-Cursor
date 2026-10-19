export const config = {
  listName: "Set controls",
  displayText: "{my}: Set controls to {0}",
  description:
    "Choose which built-in controls move the cursor while Use Controls is on. Arrow keys (classic) behaves like earlier versions; every other option also binds Enter/Space and gamepad A to the \"interact\" input.",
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
