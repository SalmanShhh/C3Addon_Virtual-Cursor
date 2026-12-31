export const config = {
  listName: "Reset circle turns",
  displayText: "{my}: Reset circle turns",
  description: "Set CircleTurns back to 0.",
  params: [],
};

export const expose = true;

export default function () {
  this._totalRotation = 0;
  // Re-seed the angle next frame so the moment of reset isn't counted as a spin.
  this._hasRotAngle   = false;
}
