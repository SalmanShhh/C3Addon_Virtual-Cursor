// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Set bounds.
export const config = {
  isDeprecated: true,
  listName: "Set Constrain To Layout (deprecated)",
  displayText: "{my}: Set constrain to layout {0}",
  description: "Use Set bounds instead.",
  params: [
    {
      id: "enabled",
      name: "Enabled",
      desc: "Whether layout clamping is active",
      type: "boolean",
      initialValue: "true",
    },
  ],
};

export const expose = true;

export default function (enabled) {
  this._constrainToLayout = enabled;
}
