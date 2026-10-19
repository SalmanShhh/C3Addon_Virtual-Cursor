export const config = {
  listName: "Set default controls",
  displayText: "{my}: Set default controls {0}",
  description: "Enable or disable the built-in controls (arrow keys unless the Controls property or Set controls chose otherwise). When disabled, use the Simulate Control action to drive movement from the event sheet.",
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
  this._defaultControls = state;
}
