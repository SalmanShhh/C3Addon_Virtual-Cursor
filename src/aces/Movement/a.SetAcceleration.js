export const config = {
  listName: "Set acceleration",
  displayText: "{my}: Set acceleration to {0}",
  description: "Set how quickly the cursor speeds up, in pixels per second per second.",
  params: [
    {
      id: "rate",
      name: "Acceleration",
      desc: "Acceleration rate (pixels/sec²)",
      type: "number",
      initialValue: "1800",
    },
  ],
};

export const expose = true;

export default function (rate) {
  this._acceleration = rate;
}
