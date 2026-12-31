export const config = {
  listName: "Remove snap target",
  displayText: "{my}: Remove {0} as snap target",
  description: "Stop the cursor from snapping to these objects.",
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The objects to stop snapping to. All picked ones are removed.",
      type: "object",
    },
  ],
};

export const expose = true;

export default function (objectClass) {
  for (const inst of objectClass.pickedInstances()) {
    this._homingTargets.delete(inst.uid);
  }
}
