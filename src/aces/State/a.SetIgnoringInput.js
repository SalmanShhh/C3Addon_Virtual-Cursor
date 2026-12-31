export const config = {
  listName: "Set ignoring input",
  displayText: "{my}: Set ignoring input {0}",
  description: "Ignore the player's input, for example in a cutscene. The cursor slows down and stops.",
  params: [
    {
      id: "state",
      name: "State",
      desc: "Enabled ignores input. Disabled listens to it again.",
      type: "combo",
      initialValue: "enabled",
      items: [{ enabled: "Enabled" }, { disabled: "Disabled" }],
    },
  ],
};

export const expose = true;

export default function (state) {
  // Combo: 0 = Enabled (ignore input), 1 = Disabled (resume input)
  this._ignoringInput = state === 0;
}
