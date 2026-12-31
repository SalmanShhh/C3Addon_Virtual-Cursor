export const config = {
  listName: "Is button down",
  displayText: "{my} Button {0} is down",
  description: "True while the cursor's button is held down. Leave the name empty for any button.",
  params: [
    {
      id: "interactId",
      name: "Button",
      desc: "Name of the button. The built-in controls use \"interact\". Empty = any button.",
      type: "string",
      autocompleteId: "salmanshh_virtual_cursor_interact_ids",
      initialValue: '"interact"',
    },
  ],
};

export const expose = true;

export default function (interactId) {
  if (interactId === "") {
    // Check if any interact input is currently held
    for (const held of this._interactStates.values()) {
      if (held) return true;
    }
    return false;
  }
  return this._interactStates.get(interactId) ?? false;
}
