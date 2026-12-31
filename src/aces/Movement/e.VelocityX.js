export const config = {
  returnType: "number",
  description: "The horizontal speed, in pixels per second. Negative is left.",
  params: [],
};

export const expose = true;

export default function () {
  return this._reportVelX;
}
