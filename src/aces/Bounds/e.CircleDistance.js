export const config = {
  returnType: "number",
  description: "The distance from the center of the circle to the cursor, in pixels. 0 without a circle.",
  params: [],
};

export const expose = true;

export default function () {
  return this._getCircleDistance();
}
