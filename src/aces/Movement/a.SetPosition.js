// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Follow position.
export const config = {
  isDeprecated: true,
  listName: "Set Position (deprecated)",
  displayText: "{my}: Set position to ({0}, {1})",
  description: "Use Follow position instead.",
  params: [
    {
      id: "x",
      name: "X",
      desc: "Target X position",
      type: "number",
      initialValue: "0",
    },
    {
      id: "y",
      name: "Y",
      desc: "Target Y position",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (x, y) {
  this._setPosition(x, y);
}
