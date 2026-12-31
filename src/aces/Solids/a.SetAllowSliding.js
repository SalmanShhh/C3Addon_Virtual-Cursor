// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Set solid collisions.
export const config = {
  isDeprecated: true,
  listName: "Set Allow Sliding (deprecated)",
  displayText: "{my}: Set allow sliding to {0}",
  description: "Use Set solid collisions instead.",
  params: [
    {
      id: "state",
      name: "State",
      desc: "Enable or disable sliding along solid obstacles",
      type: "combo",
      initialValue: "enabled",
      items: [{ enabled: "Enabled" }, { disabled: "Disabled" }],
    },
  ],
};

export const expose = true;

export default function (state) {
  // Combo: 0 = Enabled, 1 = Disabled
  this._allowSliding = state === 0;
}
