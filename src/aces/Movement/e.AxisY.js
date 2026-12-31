export const config = {
  returnType: "number",
  description: "The vertical input of the built-in controls, from -1 (up) to 1 (down).",
  params: [],
};

export const expose = true;

export default function () {
  return this._axisY;
}
