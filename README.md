<img src="./src/icon.svg" width="100" /><br>
# Virtual Cursor
<i>Turns any object into a cursor the player moves with a gamepad, keyboard, mouse or touch. Snaps to objects, stops at solids, stays in bounds and presses buttons.</i> <br>
### Version 1.4.0.0

[<img src="https://placehold.co/200x50/4493f8/FFF?text=Download&font=montserrat" width="200"/>](https://github.com/SalmanShhh/C3Addon_Virtual-Cursor/releases/download/salmanshh_virtual_cursor-1.4.0.0.c3addon/salmanshh_virtual_cursor-1.4.0.0.c3addon)
<br>
<sub> [See all releases](https://github.com/SalmanShhh/C3Addon_Virtual-Cursor/releases) </sub> <br>

#### What's New in 1.4.0.0
- **Added:** - New examples: 12 small layouts, one for each feature.
- **Added:** - Follow position: one action for the mouse, a touch or any object, with or without smoothing.
- **Added:** - Simulate button: click, press or release the cursor's button.
- **Added:** - Snapping, Snap distance and Snap strength properties, the Set snapping action, and On snapped, which triggers once per snap.
- **Added:** - Set bounds, Set bounds to rectangle, Set bounds to object with a margin, and On hit edge for every kind of bounds. Bound to layout is now also a property.
- **Added:** - Set solid collisions: slide, stop or go through.
- **Added:** - CircleAngle, CircleDistance, CirclePull and CircleTurns for dials, joysticks and slingshots.
- **Changed:** - A shorter list with plainer names: 65 actions, conditions and expressions instead of 87, sorted by what they are for.
- **Changed:** - Replaced ones are hidden, and events that use them keep working. The guide lists what replaces what.
- **Changed:** - A new guide, with 28 worked game examples and ideas for more than 30 genres.
- **Changed:** - Set controls can now also turn the controls off.
- **Fixed:** - Pushing straight into a wall no longer makes the cursor creep sideways. This went wrong on most sides of a wall.
- **Fixed:** - The cursor now bounces off solids at the right angle.
- **Fixed:** - Turning the controls off while a key is held now stops the cursor, instead of leaving it moving.
- **Fixed:** - Strong snapping no longer traps keyboard and gamepad players: steering away from a target always works.
- **Fixed:** - A partly tilted stick now moves the cursor at a matching speed, half a tilt at half speed. Before, it was far too slow, and slower still at high frame rates.

<sub>[View full changelog](#changelog)</sub>

---
<b><u>Author:</u></b> SalmanShh <br>
<sub>Made using [CAW](https://marketplace.visualstudio.com/items?itemName=skymen.caw) </sub><br>

## Table of Contents
- [Usage](#usage)
- [Examples Files](#examples-files)
- [Properties](#properties)
- [Actions](#actions)
- [Conditions](#conditions)
- [Expressions](#expressions)
---
## Usage
To build the addon, run the following commands:

```
npm i
npm run build
```

To run the dev server, run

```
npm i
npm run dev
```

## Examples Files
| Images | Description | Download |
| --- | --- | --- |
| <img src="./examples/Virtual Cursor Example.png" width="100" /> | Virtual Cursor Example | [<img src="https://placehold.co/120x30/4493f8/FFF?text=Download&font=montserrat" width="120"/>](https://github.com/SalmanShhh/C3Addon_Virtual-Cursor/raw/refs/heads/main/examples/Virtual%20Cursor%20Example.c3p) |
| <img src="./examples/Virtual Cursor Feature Tour 00 Menu.png" width="100" /><img src="./examples/Virtual Cursor Feature Tour 01 Controls.png" width="100" /><img src="./examples/Virtual Cursor Feature Tour 02 Follow the mouse.png" width="100" /><img src="./examples/Virtual Cursor Feature Tour 03 Press things.png" width="100" /><img src="./examples/Virtual Cursor Feature Tour 04 Drag things.png" width="100" /><img src="./examples/Virtual Cursor Feature Tour 05 Snap to objects.png" width="100" /><img src="./examples/Virtual Cursor Feature Tour 06 Walls and bouncing.png" width="100" /><img src="./examples/Virtual Cursor Feature Tour 07 Stay inside.png" width="100" /><img src="./examples/Virtual Cursor Feature Tour 08 Turn a dial.png" width="100" /><img src="./examples/Virtual Cursor Feature Tour 09 On-screen joystick.png" width="100" /><img src="./examples/Virtual Cursor Feature Tour 10 Slingshot.png" width="100" /><img src="./examples/Virtual Cursor Feature Tour 11 Cutscene.png" width="100" /> | Virtual Cursor Feature Tour | [<img src="https://placehold.co/120x30/4493f8/FFF?text=Download&font=montserrat" width="120"/>](https://github.com/SalmanShhh/C3Addon_Virtual-Cursor/raw/refs/heads/main/examples/Virtual%20Cursor%20Feature%20Tour.c3p) |

---
## Properties
| Property Name | Description | Type |
| --- | --- | --- |
| Max Speed | The fastest the cursor can move, in pixels per second. | float |
| Acceleration | How quickly the cursor speeds up, in pixels per second per second. | float |
| Deceleration | How quickly the cursor slows down when the player lets go, in pixels per second per second. | float |
| Directions | The directions the cursor can move in. 8 Directions also moves freely with an analog stick. | combo |
| Slide Along Solids | Slide along solids instead of stopping when touching them. | check |
| Use Controls | Let the player move the cursor with the keys or gamepad chosen in Controls. Turn off to move it only with events. | check |
| Hover Detection | What counts as being over an object, for Is over object. Origin: only the cursor's origin, like a mouse pointer. Collision shape: any part of the cursor. | combo |
| Bounce | What the cursor bounces off, like the Bullet behavior. Give it a push with Set velocity to see it bounce. | combo |
| Enabled | Whether the cursor is on at the start. | check |
| Controls | The keys or gamepad that move the cursor. Every choice except Arrow keys (move only) also presses the cursor's button with Enter, Space or gamepad A. Needs the Keyboard or Gamepad object in the project. | combo |
| Hide When Using Mouse | Hide the cursor when the player moves the mouse or touches the screen, and show it again when they move the cursor. | check |
| Bound To Layout | Keep the cursor inside the layout. | check |
| Snapping | Snap to objects like a magnet. Pick the objects with the Add snap target action. Pull steers gently toward the nearest one, Snap jumps onto it. | combo |
| Snap Distance | How near the cursor must be to a snap target, in pixels. Not used by Snap when touching. | float |
| Snap Strength | How strong the pull is, from 0 to 1. | float |


---
## Actions
| Action | Description | Params
| --- | --- | --- |
| Clear Circular Constraint (deprecated) | Use Set bounds instead. |  |
| Reset circle turns | Set CircleTurns back to 0. |  |
| Set bounds | Keep the cursor inside the layout, or let it go anywhere. Also removes a rectangle, object or circle set before. | Bounds             *(combo)* <br> |
| Set bounds to object | Keep the cursor inside an object, such as a window or a map, also when it moves or changes size. Replaces the bounds set before. | Object             *(object)* <br>Margin             *(number)* <br> |
| Set bounds to rectangle | Keep the cursor inside a rectangle. Replaces the bounds set before. | Left             *(number)* <br>Top             *(number)* <br>Right             *(number)* <br>Bottom             *(number)* <br> |
| Set bounds to circle | Keep the cursor in a circle. Same min and max radius: it can only go around, like a dial. Min 0: it can move anywhere inside, like a joystick. | Center X             *(number)* <br>Center Y             *(number)* <br>Min Radius             *(number)* <br>Max Radius             *(number)* <br> |
| Set bounds to circle around object | Keep the cursor in a circle around an object, also when it moves. Same min and max radius for a dial, min 0 for a joystick or slingshot. | Object             *(object)* <br>Min Radius             *(number)* <br>Max Radius             *(number)* <br> |
| Set circle spring back | Make the cursor return to the center (or to an angle, on a dial) when the player lets go. Strength 0 turns it off. | Strength             *(number)* <br>Angle             *(number)* <br> |
| Set Constraint Bounds (deprecated) | Use Set bounds to rectangle instead. | Left             *(number)* <br>Top             *(number)* <br>Right             *(number)* <br>Bottom             *(number)* <br> |
| Set Constraint Bounds to Object (deprecated) | Use Set bounds to object instead. | Object             *(object)* <br>Half Width             *(number)* <br>Half Height             *(number)* <br> |
| Set Constrain To Layout (deprecated) | Use Set bounds instead. | Enabled             *(boolean)* <br> |
| Add snap target | Let the cursor snap to these objects (magnet, homing). Turn snapping on with the Snapping property or Set snapping. | Object             *(object)* <br> |
| Remove all snap targets | Stop the cursor from snapping to every object added so far. |  |
| Remove snap target | Stop the cursor from snapping to these objects. | Object             *(object)* <br> |
| Set Homing Enabled (deprecated) | Use Set snapping instead. | Enabled             *(boolean)* <br> |
| Set Homing Mode (deprecated) | Use Set snapping instead. | Mode             *(combo)* <br> |
| Set Homing Radius (deprecated) | Use Set snapping instead. | Radius             *(number)* <br> |
| Set Homing Strength (deprecated) | Use Set snapping instead. | Strength             *(number)* <br> |
| Set snapping | Set how the cursor snaps to its snap targets, like a magnet. Add the objects with Add snap target. | Mode             *(combo)* <br>Distance             *(number)* <br>Strength             *(number)* <br> |
| Set hover detection | Set whether Is over object checks the cursor's origin or its whole collision shape. | Mode             *(combo)* <br> |
| Press Interact (deprecated) | Use Simulate button instead. | ID             *(string)* <br> |
| Release Interact (deprecated) | Use Simulate button instead. | ID             *(string)* <br> |
| Simulate button | Press the cursor's button from any input, such as a mouse click, a touch or a key. Buttons under the cursor react to it. | Button             *(string)* <br>State             *(combo)* <br> |
| Set acceleration | Set how quickly the cursor speeds up, in pixels per second per second. | Acceleration             *(number)* <br> |
| Set deceleration | Set how quickly the cursor slows down, in pixels per second per second. | Deceleration             *(number)* <br> |
| Set directions | Set which directions the cursor can move in. | Directions             *(combo)* <br> |
| Set max speed | Set the fastest the cursor can move, in pixels per second. | Max Speed             *(number)* <br> |
| Set Position (deprecated) | Use Follow position instead. | X             *(number)* <br>Y             *(number)* <br> |
| Set velocity | Push the cursor at a speed, in pixels per second on each axis. | Velocity X             *(number)* <br>Velocity Y             *(number)* <br> |
| Follow position | Move the cursor to a position, such as the mouse, a touch or another object. Use it every tick to keep following. | X             *(number)* <br>Y             *(number)* <br>Smoothing             *(number)* <br> |
| Simulate Direct Mouse Position (deprecated) | Use Follow position with smoothing 0 instead. | X             *(number)* <br>Y             *(number)* <br> |
| Simulate joystick | Move the cursor with an analog stick or on-screen joystick. Use it every tick. For the Gamepad object, use its Axis expression divided by 100. | X             *(number)* <br>Y             *(number)* <br> |
| Simulate control | Move the cursor in a direction. Use it every tick while your key or button is down. | Direction             *(combo)* <br> |
| Simulate Interact (deprecated) | Use Simulate button instead. | ID             *(string)* <br> |
| Simulate mouse (deprecated) | Use Follow position instead. | Target X             *(number)* <br>Target Y             *(number)* <br>Smoothing             *(number)* <br> |
| Add solid | Make these objects block the cursor, without giving them the Solid behavior. | Object             *(object)* <br> |
| Remove all solids | Let the cursor pass through every object added with Add solid. |  |
| Remove solid | Let the cursor pass through objects added with Add solid. | Object             *(object)* <br> |
| Set Allow Sliding (deprecated) | Use Set solid collisions instead. | State             *(combo)* <br> |
| Set bounce | Set what the cursor bounces off. Give it a push with Set velocity to see it bounce. | Bounce off             *(combo)* <br> |
| Set Solid Collision (deprecated) | Use Set solid collisions instead. | Enabled             *(boolean)* <br> |
| Set solid collisions | Set what happens when the cursor touches an object with the Solid behavior. | Collisions             *(combo)* <br> |
| Set controls (deprecated) | Use the new Set controls instead. It can also turn them off. | Controls             *(combo)* <br> |
| Set default controls (deprecated) | Use Set controls instead. | Enabled             *(boolean)* <br> |
| Set enabled | Turn the cursor on or off. While off it does not move and buttons ignore it. | Enabled             *(boolean)* <br> |
| Set ignoring input | Ignore the player's input, for example in a cutscene. The cursor slows down and stops. | State             *(combo)* <br> |
| Set controls | Choose which keys or gamepad move the cursor, or turn the built-in controls off. | Controls             *(combo)* <br> |
| Set moved by | Let something else move the object for a while, such as a Tween, then give it back to the cursor. | Moved by             *(combo)* <br> |


---
## Conditions
| Condition | Description | Params
| --- | --- | --- |
| Is Circular Constraint Active (deprecated) | Kept for existing projects. |  |
| On Circular Edge Hit (deprecated) | Use On hit edge instead. | Edge *(combo)* <br> |
| On hit edge | Triggered when the cursor reaches an edge of its bounds: the layout, a rectangle, an object or a circle. | Edge *(combo)* <br> |
| On Layout Edge Hit (deprecated) | Use On hit edge instead. |  |
| Is near snap target | True while a snap target is close enough to pull or snap the cursor. |  |
| On Homing Snapped (deprecated) | Use On snapped instead. It triggers once per snap, not every tick. |  |
| On near snap target | Triggered when the cursor gets close enough to a snap target. |  |
| On no longer near snap target | Triggered when the cursor is no longer close to any snap target. |  |
| On snapped | Triggered once when the cursor snaps onto a target. The SnapTargetUID expression tells you which one. |  |
| Is over object | True while the cursor is over an object. Pick that one object with Pick by unique ID and the HoveredUID expression. | Object *(object)* <br> |
| Is button down | True while the cursor's button is held down. Leave the name empty for any button. | Button *(string)* <br> |
| On button pressed | Triggered when the cursor's button is pressed. Leave the name empty for any button. | Button *(string)* <br> |
| On button released | Triggered when the cursor's button is released. Leave the name empty for any button. | Button *(string)* <br> |
| Is moving | True while the cursor is moving. |  |
| Is blocked by solid | True while a solid is blocking the cursor. |  |
| On bounce | Triggered when the cursor bounces off a solid or an edge. |  |
| On hit solid | Triggered when the cursor hits a solid. |  |
| Is moved by cursor | True while Virtual Cursor moves the object. False after Set moved by gave it to other behaviors. |  |
| Is enabled | True while the cursor is on. |  |
| Is ignoring input | True while the player's input is ignored. |  |


---
## Expressions
| Expression | Description | Return Type | Params
| --- | --- | --- | --- |
| BoundsEdge | The position of one edge of the bounds. Use "left", "top", "right" or "bottom". | number | Edge *(string)* <br> | 
| BoundsObjectUID | The unique ID of the object the cursor is kept in or around, or -1. Use it with Pick by unique ID. | number |  | 
| CircleAngle | The angle from the center of the circle to the cursor, from 0 to 360. Use it to rotate a dial. 0 without a circle. | number |  | 
| CircleDistance | The distance from the center of the circle to the cursor, in pixels. 0 without a circle. | number |  | 
| CirclePull | How far the cursor is pulled out, from 0 (min radius) to 1 (max radius). Use it for the power of a slingshot or a joystick. | number |  | 
| CircleTurns | How many turns the cursor made around the circle, such as 1.5. Clockwise adds, counterclockwise subtracts. | number |  | 
| ConstraintAngle | Use CircleAngle instead. | number |  | 
| ConstraintBound | Use BoundsEdge instead. | number | Side *(string)* <br> | 
| ConstraintBoundsObjectUID | Use BoundsObjectUID instead. | number |  | 
| ConstraintCenter | Kept for existing projects. | number | Axis *(string)* <br> | 
| ConstraintCircleObjectUID | Use BoundsObjectUID instead. | number |  | 
| ConstraintDistance | Use CircleDistance instead. | number |  | 
| ConstraintObjectUID | Use BoundsObjectUID instead. | number |  | 
| ConstraintPull | Use CirclePull instead. | number |  | 
| ConstraintRadius | Kept for existing projects. | number | Type *(string)* <br> | 
| ConstraintRevolutions | Use CircleTurns instead. | number |  | 
| ConstraintRotation | Use CircleTurns, times 360 for degrees instead. | number |  | 
| CountHomingTargets | Kept for existing projects. | number |  | 
| GetHomingTargetUIDByIndex | Kept for existing projects. | number | Index *(number)* <br> | 
| HomingTargetDist | Use SnapTargetDistance instead. | number |  | 
| HomingTargetUID | Use SnapTargetUID instead. | number |  | 
| SnapTargetDistance | The distance to the nearest snap target in reach, in pixels, or -1. | number |  | 
| SnapTargetUID | The unique ID of the nearest snap target in reach, or -1. Use it with Pick by unique ID. | number |  | 
| HoveredUID | The unique ID of the object found by the last Is over object, or -1. Use it with Pick by unique ID. | number |  | 
| Acceleration | The acceleration, in pixels per second per second. | number |  | 
| AxisX | The horizontal input of the built-in controls, from -1 (left) to 1 (right). | number |  | 
| AxisY | The vertical input of the built-in controls, from -1 (up) to 1 (down). | number |  | 
| CursorX | Use the object's own X instead. | number |  | 
| CursorY | Use the object's own Y instead. | number |  | 
| Deceleration | The deceleration, in pixels per second per second. | number |  | 
| MaxSpeed | The maximum speed, in pixels per second. | number |  | 
| MovingAngle | The angle the cursor is moving at, in degrees. | number |  | 
| Speed | The cursor's current speed, in pixels per second. | number |  | 
| VelocityX | The horizontal speed, in pixels per second. Negative is left. | number |  | 
| VelocityY | The vertical speed, in pixels per second. Negative is up. | number |  | 
| BounceMode | Kept for existing projects. | string |  | 
| CountSolids | Kept for existing projects. | number |  | 
| SolidUID | The unique ID of the solid blocking the cursor, or -1. | number |  | 


---
## Changelog

**1.4.0.0**
- **Added:** - New examples: 12 small layouts, one for each feature.
- **Added:** - Follow position: one action for the mouse, a touch or any object, with or without smoothing.
- **Added:** - Simulate button: click, press or release the cursor's button.
- **Added:** - Snapping, Snap distance and Snap strength properties, the Set snapping action, and On snapped, which triggers once per snap.
- **Added:** - Set bounds, Set bounds to rectangle, Set bounds to object with a margin, and On hit edge for every kind of bounds. Bound to layout is now also a property.
- **Added:** - Set solid collisions: slide, stop or go through.
- **Added:** - CircleAngle, CircleDistance, CirclePull and CircleTurns for dials, joysticks and slingshots.
- **Changed:** - A shorter list with plainer names: 65 actions, conditions and expressions instead of 87, sorted by what they are for.
- **Changed:** - Replaced ones are hidden, and events that use them keep working. The guide lists what replaces what.
- **Changed:** - A new guide, with 28 worked game examples and ideas for more than 30 genres.
- **Changed:** - Set controls can now also turn the controls off.
- **Fixed:** - Pushing straight into a wall no longer makes the cursor creep sideways. This went wrong on most sides of a wall.
- **Fixed:** - The cursor now bounces off solids at the right angle.
- **Fixed:** - Turning the controls off while a key is held now stops the cursor, instead of leaving it moving.
- **Fixed:** - Strong snapping no longer traps keyboard and gamepad players: steering away from a target always works.
- **Fixed:** - A partly tilted stick now moves the cursor at a matching speed, half a tilt at half speed. Before, it was far too slow, and slower still at high frame rates.

**1.3.0.0**
- **Added:** Controls property and Set controls action: Arrow keys (classic), Gamepad, Arrow keys + Gamepad, WASD, WASD + Gamepad, or all of them. Gamepad uses the left stick and the Gamepad object's dead zone. Every option except the classic one also binds Enter/Space and gamepad A to the "interact" input, and catches taps shorter than one frame.
- **Added:** Auto Hide On Pointer property (off by default): hides the cursor when the player uses the real mouse or touches the screen, and shows it again on the next cursor input.
- **Added:** Works with UIForge 1.2+ and ButtonKit 1.1+ automatically: while a cursor is switched on, UIForge leaves the stick, arrows and confirm to it and snaps it onto the focused button on D-pad/Tab moves; cursors on another layer click the right button.
- **Changed:** Default Controls is now labelled Use Controls. It is the same property with the same meaning, and existing projects keep exactly the same arrow-key controls (Controls defaults to Arrow keys (classic)).

**1.2.2.0**
- **Added:** - Set Position Control action + Has Position Control condition, so a Tween, UI transition or another addon can borrow the object's position and hand it back. Debugger gains an Owns Position row.
- **Changed:** - Movement state survives a handover, so switching back resumes from the object's current position. Reported velocity reads zero while External, and control always restores to Behavior on load. Ownership now flips through one _setPositionOwnership() setter (ACE, debugger, external addons) instead of assigning the field directly
- **Fixed:** No more tug of war when another system moves the cursor: while control is External the behavior writes no position, so scripted moves can't stutter or leave the cursor pinned to a constraint edge.

**1.2.1.0**
- **Added:** - Set Position Control action and Has Position Control condition, letting a Tween, UI transition, cutscene path or another addon take over the object's position and hand it back. Debugger gains an Owns Position row.
- **Changed:** - Movement state survives a handover, so switching back resumes from the object's current position. Reported velocity reads zero while External, and control always restores to Behavior on load.
- **Fixed:** - No more tug-of-war when another system moves the cursor. While control is External the behavior writes no position, so scripted moves can't stutter or leave the cursor pinned to a constraint edge. (used for WIP UI related Addons)

**1.2.0.0**
- **Added:** - Set Circular Constraint to Object action: pins circular constraint to an object, auto-tracks each tick
- **Added:** - Set Constraint Bounds to Object action: pins rectangular constraint to an object with explicit half-width/height
- **Added:** - ConstraintCircleObjectUID expression: UID of the circular constraint's tracked object
- **Added:** - ConstraintBoundsObjectUID expression: UID of the bounds constraint's tracked object
- **Added:** - ConstraintObjectUID expression: shorthand returning whichever of the above is active

**1.1.2.0**

**1.1.1.1**

**1.1.1.0**
- **Added:** - "Set Circular Constraint to Object action" , pins the circular constraint center to a picked object and tracks its position
- **Added:** - "Set Constraint Bounds to Object" action  pins the rectangular constraint to a picked object, creating a zone of custom half-width × half-height that follows it automatically
- **Added:** - "ConstraintObjectUID" expression returns the UID of whichever object-pinned constraint is active (circular first, then bounds), or -1 if neither tracks an object; use with System → Pick by UID to rotate dials, apply effects, etc.
- **Changed:** - ConstraintLeft / ConstraintTop / ConstraintRight / ConstraintBottom merged into ConstraintBound("left"/"top"/"right"/"bottom")
- **Changed:** - ConstraintCenterX / ConstraintCenterY merged into ConstraintCenter("x"/"y")
- **Changed:** - ConstraintMinRadius / ConstraintMaxRadius merged into ConstraintRadius("min"/"max")
- **Changed:** - Set Circular Constraint (raw coords) now clears any active object tracking when called the two modes are mutually exclusive
- **Changed:** - Set Constraint Bounds (raw coords) now clears any active object tracking when called
- **Changed:** - Clear Circular Constraint now also clears the tracked object reference

**1.1.0.0**
- **Added:** - Orbital Control update!

**1.0.7.0**
- **Added:** - Separate reported velocity (_reportVelX/_reportVelY) for the Speed, VelocityX, VelocityY, MovingAngle, and Is Moving ACEs, decoupled from the internal movement integrator.
- **Changed:** - Set Velocity now updates the reported velocity directly so Speed/Is Moving reflect it the same tick
- **Changed:** - Debugger panel (Speed, VelocityX, VelocityY) now reads the reported velocity, matching the expressions.
- **Fixed:** - Fixed cursor drift with "Simulate Direct Mouse Position"/"Set Position", especially in Debug preview, direct placement no longer injects coasting velocity into the mover (framerate-independent).
- **Fixed:** - "Is Moving"/"Speed" not updating with the Simulate Mouse actions while working with "Simulate Control"  reported velocity now stays valid across the whole event sheet.
- **Fixed:** - Fixed "Is Moving" reporting stale motion while the cursor is disabled or locked onto a snap-collision homing target.

**1.0.6.0**
- **Added:** - Add "Ignore Input" Toggle.
- **Added:** - Added Support for Custom "Button" Behaviour that's in the works.

**1.0.5.0**
- **Added:** - Added Expressions "Max Speed" , "Acceleration" and "Deceleration"
- **Added:** - Add Bounce support

**1.0.4.0**
- **Added:** - Derive Current speed from Position change.
- **Added:** - Replace "Set Postion" with "Simulate Direct Mouse Position" ACE

**1.0.3.0**
- **Added:** - Added Support for "Hover".
- **Added:** - Add Autocomplete support.
- **Added:** - Icon show up in actions in the eventsheet, just like the built-in Addons..

**1.0.2.1**

**1.0.2.0**
- **Added:** - added "Snap On Collision" Homing Mode
- **Changed:** fix collision resolving issues! addon should be now fully usable

**1.0.1.0**

**1.0.0.0**

**0.0.0.0**
- **Added:** Initial release.
