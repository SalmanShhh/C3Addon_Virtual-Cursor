export const config = {
  returnType: "number",
  description: "The horizontal input of the built-in controls, from -1 (left) to 1 (right).",
  params: [],
};

export const expose = true;

export default function () {
  return this._axisX;
}
