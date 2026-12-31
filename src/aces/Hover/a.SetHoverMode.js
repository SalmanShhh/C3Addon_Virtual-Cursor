export const config = {
  listName: "Set hover detection",
  displayText: "{my}: Set hover detection to {0}",
  description: "Set whether Is over object checks the cursor's origin or its whole collision shape.",
  params: [
    {
      id: "mode",
      name: "Mode",
      desc: "Origin works like a mouse pointer. Collision shape is more forgiving for a big cursor.",
      type: "combo",
      initialValue: "point",
      items: [
        { point:   "Origin" },
        { overlap: "Collision shape" },
      ],
    },
  ],
};

export const expose = true;

export default function (mode) {
  // Combo params arrive as their item index (0 = Point, 1 = Overlap),
  // matching the HOVER_MODE_* constants in instance.js.
  this._hoverMode = mode;
}
