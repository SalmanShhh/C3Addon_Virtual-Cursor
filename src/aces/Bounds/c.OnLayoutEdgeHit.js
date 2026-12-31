// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by On hit edge.
export const config = {
  isDeprecated: true,
  listName: "On Layout Edge Hit (deprecated)",
  displayText: "{my}: On Layout Edge Hit",
  description: "Use On hit edge instead.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
