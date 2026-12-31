export const config = {
  listName: "Simulate joystick",
  displayText: "{my}: Simulate joystick ({0}, {1})",
  description: "Move the cursor with an analog stick or on-screen joystick. Use it every tick. For the Gamepad object, use its Axis expression divided by 100.",
  params: [
    {
      id: "x",
      name: "X",
      desc: "From -1 (left) to 1 (right), for example Gamepad.Axis(0, 0) / 100.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "y",
      name: "Y",
      desc: "From -1 (up) to 1 (down), for example Gamepad.Axis(0, 1) / 100.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (x, y) {
  if (this._ignoringInput) return; // input frozen — see Set Ignoring Input
  // Accumulate into the simulated-axis scratch fields.
  // Using += means this call combines with any SimulateControl calls
  // made in the same tick (e.g. both a virtual stick and a D-pad can
  // drive the cursor simultaneously without one overwriting the other).
  // _tick() reads and clears these fields at the start of each frame.
  this._simulatedAxisX   += x;
  this._simulatedAxisY   += y;
  this._hasSimulatedAxis  = true;
}
