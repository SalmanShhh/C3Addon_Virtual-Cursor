export const config = {
  listName: "On snapped",
  displayText: "{my} On snapped",
  description: "Triggered once when the cursor snaps onto a target. The SnapTargetUID expression tells you which one.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
