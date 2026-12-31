// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by CircleTurns, times 360 for degrees.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Use CircleTurns, times 360 for degrees instead.",
  params: [],
};

export const expose = true;

export default function () {
  return this._totalRotation;
}
