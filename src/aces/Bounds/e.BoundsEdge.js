export const config = {
  returnType: "number",
  description: 'The position of one edge of the bounds. Use "left", "top", "right" or "bottom".',
  params: [
    {
      id: "edge",
      name: "Edge",
      desc: '"left", "top", "right" or "bottom".',
      type: "string",
    },
  ],
};

export const expose = true;

export default function (edge) {
  return this._getBoundsEdge(edge);
}
