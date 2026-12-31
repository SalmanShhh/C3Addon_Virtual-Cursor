// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by SnapTargetUID.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Use SnapTargetUID instead.",
  params: [],
};

export const expose = true;

export default function () {
  return this._nearestHomingUID;
}
