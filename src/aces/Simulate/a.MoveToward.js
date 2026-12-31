// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Follow position with smoothing 0.
export const config = {
  isDeprecated: true,
  listName: "Simulate Direct Mouse Position (deprecated)",
  displayText: "{my}: Simulate direct mouse position ({0}, {1})",
  description: "Use Follow position with smoothing 0 instead.",
  params: [
    {
      id: "targetX",
      name: "X",
      desc: "X position to place the cursor at",
      type: "number",
      initialValue: "0",
    },
    {
      id: "targetY",
      name: "Y",
      desc: "Y position to place the cursor at",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (targetX, targetY) {
  if (this._ignoringInput) return; // input frozen — see Set Ignoring Input
  // Direct placement (same as the deprecated Set Position): _setPosition snaps
  // the cursor to the point and derives velocity from the move, so following the
  // mouse each tick gives a responsive cursor with correct Speed/MovingAngle —
  // not the laggy acceleration chase the old axis-steering version had.
  this._setPosition(targetX, targetY);
}
