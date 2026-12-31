// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Set bounds to rectangle.
export const config = {
  isDeprecated: true,
  listName: "Set Constraint Bounds (deprecated)",
  displayText: "{my}: Set constraint bounds to ({0}, {1}) – ({2}, {3})",
  description: "Use Set bounds to rectangle instead.",
  params: [
    {
      id: "left",
      name: "Left",
      desc: "Left boundary in pixels",
      type: "number",
      initialValue: "0",
    },
    {
      id: "top",
      name: "Top",
      desc: "Top boundary in pixels",
      type: "number",
      initialValue: "0",
    },
    {
      id: "right",
      name: "Right",
      desc: "Right boundary in pixels",
      type: "number",
      initialValue: "1920",
    },
    {
      id: "bottom",
      name: "Bottom",
      desc: "Bottom boundary in pixels",
      type: "number",
      initialValue: "1080",
    },
  ],
};

export const expose = true;

export default function (left, top, right, bottom) {
  this._constraintBoundsUID = -1; // switching to raw coords clears any object tracking
  if (left === 0 && top === 0 && right === 0 && bottom === 0) {
    this._constraintBounds = null; // reset to full layout bounds
  } else {
    this._constraintBounds = { left, top, right, bottom };
  }
}
