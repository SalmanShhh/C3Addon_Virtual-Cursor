export const config = {
  listName: "Simulate button",
  displayText: "{my}: {1} button {0}",
  description: "Press the cursor's button from any input, such as a mouse click, a touch or a key. Buttons under the cursor react to it.",
  highlight: true,
  params: [
    {
      id: "button",
      name: "Button",
      desc: "Name of the button. The built-in controls use \"interact\". Use other names for more buttons, such as \"back\".",
      type: "string",
      autocompleteId: "salmanshh_virtual_cursor_interact_ids",
      initialValue: '"interact"',
    },
    {
      id: "state",
      name: "State",
      desc: "Click presses the button and releases it right after. Press holds it until you use Release.",
      type: "combo",
      initialValue: "click",
      items: [{ click: "Click" }, { press: "Press" }, { release: "Release" }],
    },
  ],
};

export const expose = true;

export default function (button, state) {
  // Combo: 0 = Click, 1 = Press, 2 = Release
  this._simulateButton(button, state);
}
