export const config = {
  returnType: "number",
  description: "The distance to the nearest snap target in reach, in pixels, or -1.",
  params: [],
};

export const expose = true;

export default function () {
  return this._nearestHomingDist;
}
