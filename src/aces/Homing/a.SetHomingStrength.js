// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Set snapping.
export const config = {
  isDeprecated: true,
  listName: "Set Homing Strength (deprecated)",
  displayText: "{my}: Set homing strength to {0}",
  description: "Use Set snapping instead.",
  params: [
    {
      id: "strength",
      name: "Strength",
      desc: "Homing pull strength (0 to 1)",
      type: "number",
      initialValue: "0.5",
    },
  ],
};

export const expose = true;

export default function (strength) {
  this._homingStrength = Math.max(0, Math.min(1, strength));
}
