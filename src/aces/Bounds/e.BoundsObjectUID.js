export const config = {
  returnType: "number",
  description: "The unique ID of the object the cursor is kept in or around, or -1. Use it with Pick by unique ID.",
  params: [],
};

export const expose = true;

export default function () {
  return this._circularConstraintUID !== -1 ? this._circularConstraintUID : this._constraintBoundsUID;
}
