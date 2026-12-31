// Deprecated in 1.4: hidden in the editor, kept so existing projects still work.
// Tokens match the Bounce combo item keys, index-aligned with the combo order.
const BOUNCE_MODE_NAMES = [
  "none",        // 0
  "solids",      // 1
  "constraints", // 2
  "both",        // 3
];

export const config = {
  isDeprecated: true,
  returnType: "string",
  description: "Kept for existing projects.",
  params: [],
};

export const expose = true;

export default function () {
  return BOUNCE_MODE_NAMES[this._bounceMode] ?? "none";
}
