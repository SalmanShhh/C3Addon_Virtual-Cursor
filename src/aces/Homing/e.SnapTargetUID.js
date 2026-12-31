export const config = {
  returnType: "number",
  description: "The unique ID of the nearest snap target in reach, or -1. Use it with Pick by unique ID.",
  params: [],
};

export const expose = true;

export default function () {
  return this._nearestHomingUID;
}
