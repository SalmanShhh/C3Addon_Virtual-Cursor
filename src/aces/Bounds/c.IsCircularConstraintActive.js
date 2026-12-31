// Deprecated in 1.4: hidden in the editor, kept so existing projects still work.
export const config = {
  isDeprecated: true,
  listName: "Is Circular Constraint Active (deprecated)",
  displayText: "{my}: Circular constraint is active",
  description: "Kept for existing projects.",
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._circularConstraint !== null;
}
