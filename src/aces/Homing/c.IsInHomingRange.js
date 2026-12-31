export const config = {
  listName: "Is near snap target",
  displayText: "{my} Is near a snap target",
  description: "True while a snap target is close enough to pull or snap the cursor.",
  params: [],
};

export const expose = true;

export default function () {
  return this._inHomingRange;
}
