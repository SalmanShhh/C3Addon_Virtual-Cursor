export const config = {
  listName: "Is enabled",
  displayText: "{my} Is enabled",
  description: "True while the cursor is on.",
  params: [],
};

export const expose = true;

export default function () {
  return this._enabled;
}
