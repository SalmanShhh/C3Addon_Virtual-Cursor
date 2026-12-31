export const config = {
  listName: "Is ignoring input",
  displayText: "{my} Is ignoring input",
  description: "True while the player's input is ignored.",
  isTrigger: false,
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._ignoringInput === true;
}
