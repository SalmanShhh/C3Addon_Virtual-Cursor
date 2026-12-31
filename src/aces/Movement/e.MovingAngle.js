export const config = {
  returnType: "number",
  description: "The angle the cursor is moving at, in degrees.",
  params: [],
};

export const expose = true;

export default function () {
  const angle = Math.atan2(this._reportVelY, this._reportVelX) * (180 / Math.PI);
  return angle < 0 ? angle + 360 : angle;
}
