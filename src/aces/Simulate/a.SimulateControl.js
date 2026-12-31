export const config = {
  listName: "Simulate control",
  displayText: "{my}: Simulate pressing {0}",
  description: "Move the cursor in a direction. Use it every tick while your key or button is down.",
  highlight: true,
  params: [
    {
      id: "direction",
      name: "Direction",
      desc: "Direction to simulate",
      type: "combo",
      initialValue: "up",
      items: [
        { up: "Up" },
        { down: "Down" },
        { left: "Left" },
        { right: "Right" },
      ],
    },
  ],
};

export const expose = true;

// Direction combo index → [axisX, axisY].
// Diagonal components are left at ±1 — the _tick() velocity integration
// normalises vectors with length > 1 before applying acceleration, matching
// the same diagonal-normalisation that the built-in controls go through.
const DIRECTION_VECTORS = [
  [ 0, -1], // 0: up
  [ 0,  1], // 1: down
  [-1,  0], // 2: left
  [ 1,  0], // 3: right
];

export default function (direction) {
  if (this._ignoringInput) return; // input frozen — see Set Ignoring Input
  const vec = DIRECTION_VECTORS[direction] ?? [0, 0];
  // Write to the simulated-axis scratch fields, not _axisX/_axisY directly.
  // _tick() will consume these each frame and clear them, so if this action
  // is not called next tick the cursor decelerates as if axis is (0, 0).
  this._simulatedAxisX   += vec[0];
  this._simulatedAxisY   += vec[1];
  this._hasSimulatedAxis  = true;
}
