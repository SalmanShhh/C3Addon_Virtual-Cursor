// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by SnapTargetDistance.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Use SnapTargetDistance instead.",
  params: [],
};

export const expose = true;

export default function () {
  return this._nearestHomingDist;
}
