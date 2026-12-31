export const config = {
  listName: "Set solid collisions",
  displayText: "{my}: Set solid collisions to {0}",
  description: "Set what happens when the cursor touches an object with the Solid behavior.",
  params: [
    {
      id: "mode",
      name: "Collisions",
      desc: "Slide moves along the solid. Off passes through, except for objects added with Add solid.",
      type: "combo",
      initialValue: "slide",
      items: [{ slide: "Slide along" }, { stop: "Stop" }, { off: "Off" }],
    },
  ],
};

export const expose = true;

export default function (mode) {
  // Combo: 0 = Slide along, 1 = Stop, 2 = Off
  this._solidCollision = mode !== 2;
  if (mode !== 2) this._allowSliding = mode === 0;
}
