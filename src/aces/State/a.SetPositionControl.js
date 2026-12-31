export const config = {
  listName: "Set moved by",
  displayText: "{my}: Let {0} move the object",
  description: "Let something else move the object for a while, such as a Tween, then give it back to the cursor.",
  params: [
    {
      id: "owner",
      name: "Moved by",
      desc: "What moves the object from now on.",
      type: "combo",
      initialValue: "behavior",
      items: [{ behavior: "Virtual Cursor" }, { external: "other behaviors" }],
    },
  ],
};

export const expose = true;

export default function (owner) {
  // Combo: 0 = Behavior (owns position), 1 = External (hands it over)
  this._setPositionOwnership(owner === 0);
}
