// Deprecated in 1.4: hidden in the editor, kept so existing projects still work.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Kept for existing projects.",
  params: [
    {
      id: "index",
      name: "Index",
      desc: "Zero-based index into the homing targets list",
      type: "number",
    },
  ],
};

export const expose = true;

export default function (index) {
  let i = 0;
  for (const uid of this._homingTargets) {
    if (i === index) return uid;
    i++;
  }
  return -1;
}
