export const config = {
  listName: "Remove solid",
  displayText: "{my}: Remove {0} as solid",
  description: "Let the cursor pass through objects added with Add solid.",
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The objects to pass through again. All picked ones are removed.",
      type: "object",
    },
  ],
};

export const expose = true;

export default function (objectClass) {
  for (const inst of objectClass.pickedInstances()) {
    this._solids.delete(inst.uid);
  }
}
