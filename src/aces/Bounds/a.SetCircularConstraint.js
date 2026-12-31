export const config = {
  listName: "Set bounds to circle",
  displayText: "{my}: Keep in circle at ({0}, {1}), radius {2} to {3}",
  description: "Keep the cursor in a circle. Same min and max radius: it can only go around, like a dial. Min 0: it can move anywhere inside, like a joystick.",
  params: [
    {
      id: "cx",
      name: "Center X",
      desc: "X position of the center.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "cy",
      name: "Center Y",
      desc: "Y position of the center.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "minRadius",
      name: "Min Radius",
      desc: "The nearest the cursor can get to the center, in pixels. 0 = all the way.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "maxRadius",
      name: "Max Radius",
      desc: "The furthest the cursor can get from the center, in pixels.",
      type: "number",
      initialValue: "150",
    },
  ],
};

export const expose = true;

export default function (cx, cy, minRadius, maxRadius) {
  // Sanitize so bad input can't invert the band or use negative radii.
  let min = Math.max(0, minRadius);
  let max = Math.max(0, maxRadius);
  if (min > max) max = min;
  this._circularConstraintUID = -1; // switching to raw coords clears any object tracking
  this._circularConstraint = { cx, cy, minRadius: min, maxRadius: max };
}
