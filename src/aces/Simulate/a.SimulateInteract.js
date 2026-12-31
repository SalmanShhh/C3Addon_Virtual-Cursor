// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Simulate button.
export const config = {
  isDeprecated: true,
  listName: "Simulate Interact (deprecated)",
  displayText: "{my}: Simulate interact [{0}]",
  description: "Use Simulate button instead.",
  params: [
    {
      id: "interactId",
      name: "ID",
      desc: "Interact input identifier",
      type: "string",
      autocompleteId: "salmanshh_virtual_cursor_interact_ids",
      initialValue: '"interact"',
    },
  ],
};

export const expose = true;

export default function (interactId) {
  if (this._ignoringInput) return; // input frozen — see Set Ignoring Input
  // Set the last-ID fields so the trigger conditions filter correctly.
  this._lastInteractPressedId  = interactId;
  this._lastInteractReleasedId = interactId;
  // Fire both triggers without modifying held state.
  this._trigger("OnInteractPressed");
  this._trigger("OnInteractReleased");
}
