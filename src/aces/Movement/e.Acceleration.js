export const config = {
  returnType: "number",
  description: "The acceleration, in pixels per second per second.",
  params: [],
};

export const expose = true;

export default function () {
  return this._acceleration;
}
