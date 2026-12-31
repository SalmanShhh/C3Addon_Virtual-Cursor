// Deprecated in 1.4: hidden in the editor, kept so existing projects still work.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Kept for existing projects.",
  params: [
    {
      id: "type",
      name: "Type",
      desc: 'Which radius to read: "min" (inner) or "max" (outer).',
      type: "string",
    },
  ],
};

export const expose = true;

export default function (type) {
  const cc = this._circularConstraint;
  if (!cc) return 0;
  return type === "min" ? cc.minRadius : cc.maxRadius;
}
