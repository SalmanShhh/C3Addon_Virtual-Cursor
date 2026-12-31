export const config = {
  listName: "On near snap target",
  displayText: "{my} On near a snap target",
  description: "Triggered when the cursor gets close enough to a snap target.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
