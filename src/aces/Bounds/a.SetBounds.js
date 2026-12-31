export const config = {
  listName: "Set bounds",
  displayText: "{my}: Set bounds to {0}",
  description: "Keep the cursor inside the layout, or let it go anywhere. Also removes a rectangle, object or circle set before.",
  params: [
    {
      id: "bounds",
      name: "Bounds",
      desc: "Where the cursor can go.",
      type: "combo",
      initialValue: "layout",
      items: [{ layout: "Layout" }, { none: "None" }],
    },
  ],
};

export const expose = true;

export default function (bounds) {
  // Combo: 0 = Layout, 1 = None
  this._setBounds(bounds === 0, null);
}
