export const config = {
  returnType: "number",
  description: "The unique ID of the solid blocking the cursor, or -1.",
  params: [],
};

export const expose = true;

export default function () {
  return this._solidUID;
}
