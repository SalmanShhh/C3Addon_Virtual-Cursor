export const config = {
  listName: "Add solid",
  displayText: "{my}: Add {0} as solid",
  description: "Make these objects block the cursor, without giving them the Solid behavior.",
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The objects that block the cursor. All picked ones are added.",
      type: "object",
    },
  ],
};

export const expose = true;

export default function (objectClass) {
  for (const inst of objectClass.pickedInstances()) {
    this._solids.add(inst.uid);
  }
}
