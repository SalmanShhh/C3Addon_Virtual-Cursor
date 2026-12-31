export const config = {
  listName: "Is over object",
  displayText: "{my} Is over {0}",
  description: "True while the cursor is over an object. Pick that one object with Pick by unique ID and the HoveredUID expression.",
  highlight: true,
  isTrigger: false,
  isInvertible: true,
  params: [
    {
      id: "object",
      name: "Object",
      desc: "The object to check. If the cursor is over several, the front one counts.",
      type: "object",
    },
  ],
};

export const expose = true;

export default function (objectClass) {
  return this._isHovering(objectClass);
}
