export const config = {
  returnType: "number",
  description: "The angle from the center of the circle to the cursor, from 0 to 360. Use it to rotate a dial. 0 without a circle.",
  params: [],
};

export const expose = true;

export default function () {
  return this._getCircleAngle();
}
