// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Set solid collisions.
export const config = {
  isDeprecated: true,
  listName: "Set Solid Collision (deprecated)",
  displayText: "{my}: Set solid collision {0}",
  description: "Use Set solid collisions instead.",
  params: [
    {
      id: "enabled",
      name: "Enabled",
      desc: "Whether automatic solid collision is active",
      type: "boolean",
      initialValue: "true",
    },
  ],
};

export const expose = true;

export default function (enabled) {
  this._solidCollision = enabled;
}
