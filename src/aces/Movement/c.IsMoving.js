export const config = {
  listName: "Is moving",
  displayText: "{my} Is moving",
  description: "True while the cursor is moving.",
  params: [],
};

export const expose = true;

export default function () {
  return Math.hypot(this._reportVelX, this._reportVelY) > 0;
}
