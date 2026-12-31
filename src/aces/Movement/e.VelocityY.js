export const config = {
  returnType: "number",
  description: "The vertical speed, in pixels per second. Negative is up.",
  params: [],
};

export const expose = true;

export default function () {
  return this._reportVelY;
}
