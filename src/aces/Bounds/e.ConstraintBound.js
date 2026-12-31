// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by BoundsEdge.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Use BoundsEdge instead.",
  params: [
    {
      id: "side",
      name: "Side",
      desc: 'Which edge to read: "left", "top", "right", or "bottom".',
      type: "string",
    },
  ],
};

export const expose = true;

export default function (side) {
  return this._getBoundsEdge(side);
}
