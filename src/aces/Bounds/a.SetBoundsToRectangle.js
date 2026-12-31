export const config = {
  listName: "Set bounds to rectangle",
  displayText: "{my}: Keep in rectangle ({0}, {1}) to ({2}, {3})",
  description: "Keep the cursor inside a rectangle. Replaces the bounds set before.",
  params: [
    {
      id: "left",
      name: "Left",
      desc: "X position of the left edge.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "top",
      name: "Top",
      desc: "Y position of the top edge.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "right",
      name: "Right",
      desc: "X position of the right edge.",
      type: "number",
      initialValue: "640",
    },
    {
      id: "bottom",
      name: "Bottom",
      desc: "Y position of the bottom edge.",
      type: "number",
      initialValue: "360",
    },
  ],
};

export const expose = true;

export default function (left, top, right, bottom) {
  this._setBounds(true, {
    left:   Math.min(left, right),
    top:    Math.min(top, bottom),
    right:  Math.max(left, right),
    bottom: Math.max(top, bottom),
  });
}
