export const config = {
  listName: "On button pressed",
  displayText: "{my} On button {0} pressed",
  description: "Triggered when the cursor's button is pressed. Leave the name empty for any button.",
  highlight: true,
  isTrigger: true,
  params: [
    {
      id: "interactId",
      name: "Button",
      desc: "Name of the button. The built-in controls use \"interact\". Empty = any button.",
      type: "string",
      autocompleteId: "salmanshh_virtual_cursor_interact_ids",
      initialValue: '""',
    },
  ],
};

export const expose = false;

export default function (interactId) {
  // Empty string matches any interact ID — lets you listen to all presses.
  return interactId === "" || interactId === this._lastInteractPressedId;
}
