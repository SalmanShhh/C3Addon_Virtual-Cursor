// Deprecated in 1.4: hidden in the editor, kept so existing projects still work.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Kept for existing projects.",
  params: [],
};

export const expose = true;

export default function () {
  return this._homingTargets.size;
}
