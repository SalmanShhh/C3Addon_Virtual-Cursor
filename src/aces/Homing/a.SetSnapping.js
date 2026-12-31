export const config = {
  listName: "Set snapping",
  displayText: "{my}: Set snapping to {0}, distance {1}, strength {2}",
  description: "Set how the cursor snaps to its snap targets, like a magnet. Add the objects with Add snap target.",
  highlight: true,
  params: [
    {
      id: "mode",
      name: "Mode",
      desc: "Pull steers gently toward the nearest target. Snap jumps onto it.",
      type: "combo",
      initialValue: "snap",
      items: [
        { off:     "Off" },
        { pull:    "Pull when near" },
        { snap:    "Snap when near" },
        { overlap: "Snap when touching" },
      ],
    },
    {
      id: "distance",
      name: "Distance",
      desc: "How near the cursor must be, in pixels. Not used by Snap when touching.",
      type: "number",
      initialValue: "120",
    },
    {
      id: "strength",
      name: "Strength",
      desc: "How strong the pull is, from 0 to 1.",
      type: "number",
      initialValue: "0.5",
    },
  ],
};

export const expose = true;

export default function (mode, distance, strength) {
  // Combo: 0 = Off, 1 = Pull, 2 = Snap when near, 3 = Snap when touching
  this._setSnapMode(mode);
  this._homingRadius   = distance;
  this._homingStrength = Math.max(0, Math.min(1, strength));
}
