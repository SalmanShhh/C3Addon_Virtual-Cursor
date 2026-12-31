export const config = {
  listName: "Set deceleration",
  displayText: "{my}: Set deceleration to {0}",
  description: "Set how quickly the cursor slows down, in pixels per second per second.",
  params: [
    {
      id: "rate",
      name: "Deceleration",
      desc: "Deceleration rate (pixels/sec²)",
      type: "number",
      initialValue: "2400",
    },
  ],
};

export const expose = true;

export default function (rate) {
  this._deceleration = rate;
}
