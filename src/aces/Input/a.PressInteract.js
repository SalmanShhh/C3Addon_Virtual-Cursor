// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Simulate button.
export const config = {
  isDeprecated: true,
  listName: "Press Interact (deprecated)",
  displayText: "{my}: Press interact {0}",
  description: "Use Simulate button instead.",
  params: [
    {
      id: "interactId",
      name: "ID",
      desc: 'Interact input identifier (e.g. "interact", "fire", "jump")',
      type: "string",
      autocompleteId: "salmanshh_virtual_cursor_interact_ids",
      initialValue: '"interact"',
    },
  ],
};

export const expose = true;

export default function (interactId) {
  this._interactStates.set(interactId, true);
  this._lastInteractPressedId = interactId;
  this._trigger("OnInteractPressed");
}
