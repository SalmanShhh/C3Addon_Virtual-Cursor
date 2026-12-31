// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by the object's own X.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Use the object's own X instead.",
  params: [],
};

export const expose = true;

export default function () {
  return this.instance.x;
}
