export const config = {
  listName: "On hit edge",
  displayText: "{my} On hit {0} edge",
  description: "Triggered when the cursor reaches an edge of its bounds: the layout, a rectangle, an object or a circle.",
  isTrigger: true,
  params: [
    {
      id: "edge",
      name: "Edge",
      desc: "Which edge. Circle edges are for Set bounds to circle.",
      type: "combo",
      initialValue: "any",
      items: [
        { any:          "any" },
        { left:         "left" },
        { right:        "right" },
        { top:          "top" },
        { bottom:       "bottom" },
        { circle_outer: "circle outer" },
        { circle_inner: "circle inner" },
      ],
    },
  ],
};

export const expose = false;

export default function (edge) {
  // Combo index 1-6 matches the EDGE_* constants in instance.js.
  return edge === 0 || edge === this._hitEdge;
}
