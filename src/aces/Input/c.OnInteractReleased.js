export const config = {
  listName: "On button released",
  displayText: "{my} On button {0} released",
  description: "Triggered when the cursor's button is released. Leave the name empty for any button.",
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
  return interactId === "" || interactId === this._lastInteractReleasedId;
}
