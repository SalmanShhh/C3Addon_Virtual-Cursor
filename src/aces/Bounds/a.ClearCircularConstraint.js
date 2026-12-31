// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Set bounds.
export const config = {
  isDeprecated: true,
  listName: "Clear Circular Constraint (deprecated)",
  displayText: "{my}: Clear circular constraint",
  description: "Use Set bounds instead.",
  params: [],
};

export const expose = true;

export default function () {
  this._circularConstraint    = null;
  this._circularConstraintUID = -1;
  this._atCircularEdge        = false;
  this._circularEdge          = 0;
  // Pause rotation tracking; re-acquiring a constraint re-seeds the angle so the
  // gap isn't counted. The accumulated total is kept — use Reset Circular
  // Rotation to zero it.
  this._hasRotAngle           = false;
}
