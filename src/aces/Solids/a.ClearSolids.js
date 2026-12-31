export const config = {
  listName: "Remove all solids",
  displayText: "{my}: Remove all added solids",
  description: "Let the cursor pass through every object added with Add solid.",
  params: [],
};

export const expose = true;

export default function () {
  this._solids.clear();
}
