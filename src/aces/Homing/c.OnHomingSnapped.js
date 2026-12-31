// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by On snapped, which triggers once per snap instead of every tick.
export const config = {
  isDeprecated: true,
  listName: "On Homing Snapped (deprecated)",
  displayText: "{my}: On Homing Snapped",
  description: "Use On snapped instead. It triggers once per snap, not every tick.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
