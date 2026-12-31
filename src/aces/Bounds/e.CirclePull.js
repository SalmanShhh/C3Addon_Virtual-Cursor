export const config = {
  returnType: "number",
  description: "How far the cursor is pulled out, from 0 (min radius) to 1 (max radius). Use it for the power of a slingshot or a joystick.",
  params: [],
};

export const expose = true;

export default function () {
  return this._getCirclePull();
}
