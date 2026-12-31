// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Simulate button.
export const config = {
  isDeprecated: true,
  listName: "Release Interact (deprecated)",
  displayText: "{my}: Release interact {0}",
  description: "Use Simulate button instead.",
  params: [
    {
      id: "interactId",
      name: "ID",
      desc: "Interact input identifier — must match the ID used in Press Interact",
      type: "string",
      autocompleteId: "salmanshh_virtual_cursor_interact_ids",
      initialValue: '"interact"',
    },
  ],
};

export const expose = true;

export default function (interactId) {
  this._interactStates.set(interactId, false);
  this._lastInteractReleasedId = interactId;
  this._trigger("OnInteractReleased");
}
