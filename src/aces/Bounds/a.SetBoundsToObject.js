export const config = {
  listName: "Set bounds to object",
  displayText: "{my}: Keep inside {0} with margin {1}",
  description: "Keep the cursor inside an object, such as a window or a map, also when it moves or changes size. Replaces the bounds set before.",
  highlight: true,
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The object to stay inside. Uses its bounding box. If several are picked, the first one counts.",
      type: "object",
    },
    {
      id: "margin",
      name: "Margin",
      desc: "Distance to keep from the object's edges, in pixels.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (objectClass, margin) {
  for (const anchor of objectClass.pickedInstances()) {
    this._setBoundsToInstance(anchor, margin);
    break;
  }
}
