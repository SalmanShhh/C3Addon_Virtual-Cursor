export const config = {
  listName: "Is moved by cursor",
  displayText: "{my} Is moved by the cursor",
  description: "True while Virtual Cursor moves the object. False after Set moved by gave it to other behaviors.",
  isTrigger: false,
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._ownsPosition === true;
}
