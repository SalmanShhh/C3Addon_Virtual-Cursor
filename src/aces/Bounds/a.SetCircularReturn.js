export const config = {
  listName: "Set circle spring back",
  displayText: "{my}: Set circle spring back strength {0}, angle {1}",
  description: "Make the cursor return to the center (or to an angle, on a dial) when the player lets go. Strength 0 turns it off.",
  params: [
    {
      id: "strength",
      name: "Strength",
      desc: "How fast it returns. 0 = off, 0.5 = normal, higher = faster.",
      type: "number",
      initialValue: "0.5",
    },
    {
      id: "homeAngle",
      name: "Angle",
      desc: "The angle a dial returns to, in degrees. Not used when min radius is 0: the cursor returns to the center.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (strength, homeAngle) {
  this._circularReturnStrength = Math.max(0, strength);
  this._returnAngle            = homeAngle;
}
