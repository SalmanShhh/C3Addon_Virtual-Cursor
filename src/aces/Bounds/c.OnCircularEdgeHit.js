// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by On hit edge.
export const config = {
  isDeprecated: true,
  listName: "On Circular Edge Hit (deprecated)",
  displayText: "{my}: On circular {0} edge hit",
  description: "Use On hit edge instead.",
  isTrigger: true,
  params: [
    {
      id: "edge",
      name: "Edge",
      desc: "Which edge to fire for",
      type: "combo",
      initialValue: "any",
      items: [
        { any:   "Any" },
        { outer: "Outer (max radius)" },
        { inner: "Inner (min radius)" },
      ],
    },
  ],
};

export const expose = false;

export default function (edge) {
  // Combo arrives as an index: 0=Any, 1=Outer, 2=Inner.
  // _circularEdge: 1=outer, -1=inner (set by _applyCircularConstraint).
  if (edge === 1) return this._circularEdge === 1;
  if (edge === 2) return this._circularEdge === -1;
  return true; // Any
}
