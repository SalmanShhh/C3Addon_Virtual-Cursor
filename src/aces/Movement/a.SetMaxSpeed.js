export const config = {
  listName: "Set max speed",
  displayText: "{my}: Set max speed to {0}",
  description: "Set the fastest the cursor can move, in pixels per second.",
  params: [
    {
      id: "speed",
      name: "Max Speed",
      desc: "Maximum movement speed (pixels/sec)",
      type: "number",
      initialValue: "600",
    },
  ],
};

export const expose = true;

export default function (speed) {
  this._maxSpeed = speed;
}
