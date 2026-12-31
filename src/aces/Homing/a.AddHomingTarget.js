export const config = {
  listName: "Add snap target",
  displayText: "{my}: Add {0} as snap target",
  description: "Let the cursor snap to these objects (magnet, homing). Turn snapping on with the Snapping property or Set snapping.",
  highlight: true,
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The objects to snap to. All picked ones are added.",
      type: "object",
    },
  ],
};

export const expose = true;

export default function (objectClass) {
  for (const inst of objectClass.pickedInstances()) {
    this._homingTargets.add(inst.uid);
  }
}
