export const config = {
  listName: "On bounce",
  displayText: "{my} On bounce",
  description: "Triggered when the cursor bounces off a solid or an edge.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
