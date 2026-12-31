export const config = {
  listName: "Remove all snap targets",
  displayText: "{my}: Remove all snap targets",
  description: "Stop the cursor from snapping to every object added so far.",
  params: [],
};

export const expose = true;

export default function () {
  this._homingTargets.clear();
  this._inHomingRange = false;
  this._nearestHomingUID = -1;
  this._nearestHomingDist = -1;
}
