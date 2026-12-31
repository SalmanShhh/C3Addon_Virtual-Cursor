export const config = {
  returnType: "number",
  description: "The maximum speed, in pixels per second.",
  params: [],
};

export const expose = true;

export default function () {
  return this._maxSpeed;
}
