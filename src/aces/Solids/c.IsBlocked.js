export const config = {
  listName: "Is blocked by solid",
  displayText: "{my} Is blocked by a solid",
  description: "True while a solid is blocking the cursor.",
  params: [],
};

export const expose = true;

export default function () {
  return this._blockedThisTick;
}
