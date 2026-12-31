export const config = {
  listName: "Set bounce",
  displayText: "{my}: Set bounce off {0}",
  description: "Set what the cursor bounces off. Give it a push with Set velocity to see it bounce.",
  params: [
    {
      id: "mode",
      name: "Bounce off",
      desc: "Edges are the edges of the bounds, such as the layout.",
      type: "combo",
      initialValue: "both",
      items: [
        { none:        "nothing" },
        { solids:      "solids" },
        { constraints: "edges" },
        { both:        "solids and edges" },
      ],
    },
  ],
};

export const expose = true;

export default function (mode) {
  // Combo: 0=nothing, 1=solids, 2=edges, 3=solids and edges
  this._setBounceMode(mode);
}
