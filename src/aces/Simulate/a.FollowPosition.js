export const config = {
  listName: "Follow position",
  displayText: "{my}: Follow ({0}, {1}) with smoothing {2}",
  description: "Move the cursor to a position, such as the mouse, a touch or another object. Use it every tick to keep following.",
  highlight: true,
  params: [
    {
      id: "x",
      name: "X",
      desc: "X position to follow, for example Mouse.X or Touch.X.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "y",
      name: "Y",
      desc: "Y position to follow, for example Mouse.Y or Touch.Y.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "smoothing",
      name: "Smoothing",
      desc: "0 = move there at once. Up to 1 = trail behind more. With smoothing, solids block the cursor and Max speed applies.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (x, y, smoothing) {
  this._followPosition(x, y, smoothing);
}
