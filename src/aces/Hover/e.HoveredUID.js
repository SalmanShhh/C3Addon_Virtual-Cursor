export const config = {
  returnType: "number",
  description: "The unique ID of the object found by the last Is over object, or -1. Use it with Pick by unique ID.",
  highlight: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._hoveredUID;
}
