// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Set controls.
export const config = {
  isDeprecated: true,
  listName: "Set default controls (deprecated)",
  displayText: "{my}: Set default controls {0}",
  description: "Use Set controls instead.",
  params: [
    {
      id: "state",
      name: "Enabled",
      desc: "Enable or disable default arrow key controls",
      type: "boolean",
      initialValue: "true",
    },
  ],
};

export const expose = true;

export default function (state) {
  this._setDefaultControls(state);
}
