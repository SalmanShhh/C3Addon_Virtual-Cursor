export const config = {
  listName: "On no longer near snap target",
  displayText: "{my} On no longer near snap target",
  description: "Triggered when the cursor is no longer close to any snap target.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
