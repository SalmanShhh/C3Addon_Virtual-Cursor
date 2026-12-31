// Deprecated in 1.4: hidden in the editor, kept so existing projects still work.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Kept for existing projects.",
  params: [
    {
      id: "axis",
      name: "Axis",
      desc: 'Which coordinate to read: "x" or "y".',
      type: "string",
    },
  ],
};

export const expose = true;

export default function (axis) {
  const cc = this._circularConstraint;
  if (!cc) return 0;
  return axis === "y" ? cc.cy : cc.cx;
}
