// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Set snapping.
export const config = {
  isDeprecated: true,
  listName: "Set Homing Enabled (deprecated)",
  displayText: "{my}: Set homing {0}",
  description: "Use Set snapping instead.",
  params: [
    {
      id: "enabled",
      name: "Enabled",
      desc: "Whether homing is active",
      type: "boolean",
      initialValue: "true",
    },
  ],
};

export const expose = true;

export default function (enabled) {
  this._homingEnabled = enabled;
}
