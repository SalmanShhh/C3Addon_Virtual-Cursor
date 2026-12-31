// Deprecated in 1.4: hidden in the editor, kept so existing projects still work. Replaced by Set snapping.
export const config = {
  isDeprecated: true,
  listName: "Set Homing Mode (deprecated)",
  displayText: "{my}: Set homing mode to {0}",
  description: "Use Set snapping instead.",
  params: [
    {
      id: "mode",
      name: "Mode",
      desc: "Steer = gentle pull, Snap = instant lock-on by radius, Snap on collision = lock-on by collision overlap",
      type: "combo",
      initialValue: "steer",
      items: [
        { steer: "Steer (pull)" },
        { snap: "Snap (lock)" },
        { snapcollision: "Snap on collision" },
      ],
    },
  ],
};

export const expose = true;

export default function (mode) {
  const normalized = typeof mode === "string"
    ? { steer: 0, snap: 1, snapcollision: 2 }[mode] ?? 0
    : Number(mode);

  this._homingMode = normalized === 2 ? 2 : normalized === 1 ? 1 : 0;
}
