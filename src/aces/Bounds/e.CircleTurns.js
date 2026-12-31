export const config = {
  returnType: "number",
  description: "How many turns the cursor made around the circle, such as 1.5. Clockwise adds, counterclockwise subtracts.",
  params: [],
};

export const expose = true;

export default function () {
  return this._totalRotation / 360;
}
