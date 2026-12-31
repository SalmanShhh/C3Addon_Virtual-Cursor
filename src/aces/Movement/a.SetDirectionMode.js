export const config = {
  listName: "Set directions",
  displayText: "{my}: Set directions to {0}",
  description: "Set which directions the cursor can move in.",
  params: [
    {
      id: "mode",
      name: "Directions",
      desc: "The directions the cursor can move in.",
      type: "combo",
      initialValue: "eight",
      items: [
        { up_down:    "Up & Down" },
        { left_right: "Left & Right" },
        { four:       "4 Directions" },
        { eight:      "8 Directions" },
      ],
    },
  ],
};

export const expose = true;

export default function (mode) {
  // Combo index: 0=UpDown, 1=LeftRight, 2=4Dir, 3=8Dir
  this._directionMode = mode;
}
