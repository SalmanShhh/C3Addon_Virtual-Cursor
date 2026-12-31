export const config = {
  listName: "Set bounds to circle around object",
  displayText: "{my}: Keep in circle around {0}, radius {1} to {2}",
  description: "Keep the cursor in a circle around an object, also when it moves. Same min and max radius for a dial, min 0 for a joystick or slingshot.",
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The object in the center. If several are picked, the first one counts.",
      type: "object",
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

export default function (objectClass, minRadius, maxRadius) {
  let anchor = null;
  for (const inst of objectClass.pickedInstances()) {
    anchor = inst;
    break;
  }
  if (!anchor) return;

  let min = Math.max(0, minRadius);
  let max = Math.max(0, maxRadius);
  if (min > max) max = min;

  this._circularConstraintUID = anchor.uid;
  this._circularConstraint    = { cx: anchor.x, cy: anchor.y, minRadius: min, maxRadius: max };
}
