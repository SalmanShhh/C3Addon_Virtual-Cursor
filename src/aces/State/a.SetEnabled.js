export const config = {
  listName: "Set enabled",
  displayText: "{my}: Set enabled {0}",
  description: "Turn the cursor on or off. While off it does not move and buttons ignore it.",
  params: [
    {
      id: "enabled",
      name: "Enabled",
      desc: "Whether the behavior is active",
      type: "boolean",
      initialValue: "true",
    },
  ],
};

export const expose = true;

export default function (enabled) {
  this._enabled = enabled;
}
