// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Set snapping.
export const config = {
  isDeprecated: true,
  listName: "Set Homing Radius (deprecated)",
  displayText: "{my}: Set homing radius to {0}",
  description: "Use Set snapping instead.",
  params: [
    {
      id: "radius",
      name: "Radius",
      desc: "Homing detection radius in pixels",
      type: "number",
      initialValue: "120",
    },
  ],
};

export const expose = true;

export default function (radius) {
  this._homingRadius = radius;
}
