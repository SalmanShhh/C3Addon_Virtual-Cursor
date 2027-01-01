# Virtual Cursor Guide

Virtual Cursor is a behavior that turns any object into a cursor. The player can move it with a keyboard, a gamepad, a mouse or a finger, and it can press buttons, drag things, snap to objects, stop at walls and stay inside an area. You get one pointer that works the same on every device, plus ready-made parts for dials, joysticks, slingshots, aiming and anything else that moves like a cursor.

**See it working:** open `examples/Virtual Cursor Feature Tour.c3p`. It needs only Virtual Cursor. Each layout shows one feature with a short event sheet, so you can copy the part you need:

| Layout | Shows | Picture |
|---|---|---|
| 1 Controls | Keyboard and gamepad without events, directions, speed | <a href="examples/Virtual%20Cursor%20Feature%20Tour%2001%20Controls.png"><img src="examples/Virtual%20Cursor%20Feature%20Tour%2001%20Controls.png" width="240" alt="Controls"></a> |
| 2 Follow the mouse | Mouse, touch and trailing objects | <a href="examples/Virtual%20Cursor%20Feature%20Tour%2002%20Follow%20the%20mouse.png"><img src="examples/Virtual%20Cursor%20Feature%20Tour%2002%20Follow%20the%20mouse.png" width="240" alt="Follow the mouse"></a> |
| 3 Press things | Is over object, On button pressed | <a href="examples/Virtual%20Cursor%20Feature%20Tour%2003%20Press%20things.png"><img src="examples/Virtual%20Cursor%20Feature%20Tour%2003%20Press%20things.png" width="240" alt="Press things"></a> |
| 4 Drag things | Is button down | <a href="examples/Virtual%20Cursor%20Feature%20Tour%2004%20Drag%20things.png"><img src="examples/Virtual%20Cursor%20Feature%20Tour%2004%20Drag%20things.png" width="240" alt="Drag things"></a> |
| 5 Snap to objects | Aim assist and magnetic menus | <a href="examples/Virtual%20Cursor%20Feature%20Tour%2005%20Snap%20to%20objects.png"><img src="examples/Virtual%20Cursor%20Feature%20Tour%2005%20Snap%20to%20objects.png" width="240" alt="Snap to objects"></a> |
| 6 Walls and bouncing | Solids and bounce | <a href="examples/Virtual%20Cursor%20Feature%20Tour%2006%20Walls%20and%20bouncing.png"><img src="examples/Virtual%20Cursor%20Feature%20Tour%2006%20Walls%20and%20bouncing.png" width="240" alt="Walls and bouncing"></a> |
| 7 Stay inside | Bounds of a moving object | <a href="examples/Virtual%20Cursor%20Feature%20Tour%2007%20Stay%20inside.png"><img src="examples/Virtual%20Cursor%20Feature%20Tour%2007%20Stay%20inside.png" width="240" alt="Stay inside"></a> |
| 8 Turn a dial | Circle bounds, counting turns | <a href="examples/Virtual%20Cursor%20Feature%20Tour%2008%20Turn%20a%20dial.png"><img src="examples/Virtual%20Cursor%20Feature%20Tour%2008%20Turn%20a%20dial.png" width="240" alt="Turn a dial"></a> |
| 9 On-screen joystick | Circle bounds with spring back | <a href="examples/Virtual%20Cursor%20Feature%20Tour%2009%20On-screen%20joystick.png"><img src="examples/Virtual%20Cursor%20Feature%20Tour%2009%20On-screen%20joystick.png" width="240" alt="On-screen joystick"></a> |
| 10 Slingshot | Pull back and shoot | <a href="examples/Virtual%20Cursor%20Feature%20Tour%2010%20Slingshot.png"><img src="examples/Virtual%20Cursor%20Feature%20Tour%2010%20Slingshot.png" width="240" alt="Slingshot"></a> |
| 11 Cutscene | A Tween moves the cursor for a while | <a href="examples/Virtual%20Cursor%20Feature%20Tour%2011%20Cutscene.png"><img src="examples/Virtual%20Cursor%20Feature%20Tour%2011%20Cutscene.png" width="240" alt="Cutscene"></a> |

## Table of Contents

1. [Scenarios Where This Addon Excels](#1-scenarios-where-this-addon-excels)
2. [Core Concepts](#2-core-concepts)
3. [Project Setup](#3-project-setup)
4. [Behavior Properties](#4-behavior-properties)
5. [Moving the Cursor](#5-moving-the-cursor)
6. [Pressing and Hovering](#6-pressing-and-hovering)
7. [Snapping to Objects](#7-snapping-to-objects)
8. [Walls and Bouncing](#8-walls-and-bouncing)
9. [Keeping the Cursor in Bounds](#9-keeping-the-cursor-in-bounds)
10. [Dials, Joysticks and Slingshots](#10-dials-joysticks-and-slingshots)
11. [Taking Control Away and Giving It Back](#11-taking-control-away-and-giving-it-back)
12. [Actions Reference](#12-actions-reference)
13. [Conditions Reference](#13-conditions-reference)
14. [Expressions Reference](#14-expressions-reference)
15. [Triggers Reference](#15-triggers-reference)
16. [System Use Cases](#16-system-use-cases)
17. [Game Use Cases](#17-game-use-cases)
18. [Working with ButtonKit, Menu Navigator, UIDirector and Flourish Cue](#18-working-with-buttonkit-menu-navigator-uidirector-and-flourish-cue)
19. [C3 Debugger](#19-c3-debugger)
20. [Scripting](#20-scripting)
21. [Tips and Common Mistakes](#21-tips-and-common-mistakes)
22. [Troubleshooting](#22-troubleshooting)
23. [Coming from an Earlier Version](#23-coming-from-an-earlier-version)

---

## 1. Scenarios Where This Addon Excels

- **A pointer for gamepad players.** The left stick moves a cursor and A clicks, so a game made for the mouse can be played from the couch.
- **One pointer for every device.** Mouse, touch, keyboard and gamepad all move the same object, so you write "pressed this item" once.
- **Aiming.** A crosshair that slows down, leans toward enemies or stays close to the player.
- **Things the player drags or turns.** Sliders, dials, safe locks, steering wheels, fishing reels, slingshots and on-screen joysticks.
- **Magnetic menus and maps.** The cursor jumps onto the nearest item when the player lets go of the stick.
- **Followers.** Pets, drones, trails and lights that glide after the player or the mouse and slide along walls.
- **Skill games.** Wire mazes, tracing, bouncing balls and anything where the pointer itself can hit a wall.

---

## 2. Core Concepts

### The problem this addon solves

Construct has a Mouse object, but the mouse pointer is not something a gamepad can move. To build a cursor by hand you need events for each key and stick, speeding up and slowing down, clamping to the layout, a way to find the front object under the pointer, a pressed state that works for every device, and collision handling if there are walls.

Virtual Cursor does that work. This is a complete cursor that collects gems with a keyboard or gamepad. Its **Controls** property is set to *Arrow keys + WASD + Gamepad*:

```
Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over Gem
  Condition: Gem: Pick by unique ID Cursor.VirtualCursor.HoveredUID
  Action: Gem: Destroy
```

### Key design decisions

- **It is a behavior, not an object.** You choose the art. A Sprite of an arrow, a crosshair, a hand or a ball all work.
- **The origin is the tip.** Hovering, snapping and bounds look at the object's origin. Only walls use the whole collision shape.
- **Every input ends up as the same two things.** Something moves the cursor, and something presses its **button**. Your game events only look at those, so they don't care which device was used.
- **Is over object does not pick.** It tells you that the cursor is over something, and the `HoveredUID` expression tells you which one. You pick it yourself with **Pick by unique ID**. This stays correct with several cursors and with overlapping objects.
- **Each cursor is on its own.** Two players can each have one, and a dial handle, a pet and a ball can all use the behavior at the same time with their own settings.
- **It moves in game time.** At time scale 0 the keys and the stick can't move it. See [Pause menu without freezing the cursor](#23-pause-menu-without-freezing-the-cursor).

### Key concepts at a glance

| Term | What it means |
|---|---|
| **Controls** | The keys and gamepad that move the cursor without any events |
| **Button** | A named on/off input the cursor carries, normally `"interact"`. Enter, Space, gamepad A or your own events press it |
| **Follow** | Moving the cursor to a position, such as the mouse, with or without **smoothing** |
| **Snap target** | An object the cursor is drawn to, like a magnet |
| **Bounds** | The area the cursor has to stay in: the layout, a rectangle, an object or a circle |
| **Solid** | An object the cursor can't pass through |

### How to read the examples

The examples show actions as the event sheet shows them. `Cursor` is a Sprite with the behavior, and expressions use the behavior's name, as in `Cursor.VirtualCursor.HoveredUID`. If you rename the behavior, the name in your expressions changes too.

Indented conditions are sub-events, or extra conditions of the same event.

---

## 3. Project Setup

### Step 1: install the addon

In Construct 3, open **Menu > View > Addon manager**, choose **Install new addon**, pick the `.c3addon` file and restart Construct.

### Step 2: make a cursor

1. Add a Sprite named `Cursor` and draw or load a pointer.
2. In the Animations Editor, put the **origin** at the tip of the arrow, or in the middle of a crosshair.
3. Add the **Virtual Cursor** behavior.
4. Put the Sprite on the top layer.

### Step 3: choose the controls

1. Add the **Keyboard** and **Gamepad** objects to the project. The behavior reads them, so they have to exist.
2. Set the **Controls** property to *Arrow keys + WASD + Gamepad*.

Preview the layout. The cursor moves with the arrow keys, WASD and the left stick, and stops at the edges of the layout.

### Step 4: react to a press

Add a Sprite named `Gem` and this event:

```
Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over Gem
  Condition: Gem: Pick by unique ID Cursor.VirtualCursor.HoveredUID
  Action: Gem: Destroy
```

Move over a gem and press Enter, Space or A.

### Step 5: add mouse and touch

```
Event: Mouse: On movement
  Action: Cursor: Follow (Mouse.X, Mouse.Y) with smoothing 0

Event: Mouse: On Left button Clicked
  Action: Cursor: Press button "interact"

Event: Mouse: On Left button released
  Action: Cursor: Release button "interact"

Event: Touch: On any touch start
  Action: Cursor: Follow (Touch.X, Touch.Y) with smoothing 0
  Action: Cursor: Press button "interact"

Event: Touch: Is in touch
  Action: Cursor: Follow (Touch.X, Touch.Y) with smoothing 0

Event: Touch: On any touch end
  Action: Cursor: Release button "interact"
```

Turn off **Use mouse input** on the Touch object, or a mouse click counts as a touch too. To hide the system pointer, use **Set cursor style** of the Mouse object with *None* on start of layout.

The event from step 4 now works with a click and a tap as well. You didn't have to change it.

---

## 4. Behavior Properties

| Property | Type | Default | Description |
|---|---|---|---|
| **Max Speed** | Number | 600 | The fastest the cursor can move with keys, a stick or smoothing, in pixels per second. **Set velocity** can go faster |
| **Acceleration** | Number | 1800 | How quickly it speeds up. High values feel direct, low values feel heavy |
| **Deceleration** | Number | 2400 | How quickly it stops when the player lets go. 0 means it never slows down |
| **Directions** | Combo | 8 Directions | *Up & Down*, *Left & Right*, *4 Directions* or *8 Directions*. Limits keys and sticks, not Follow position |
| **Slide Along Solids** | Check | On | On: glide along a wall. Off: stop dead when touching one |
| **Use Controls** | Check | On | Turns the built-in controls on or off. Turn it off for objects moved only by events, such as a dial handle or a pet |
| **Hover Detection** | Combo | Origin | What **Is over object** checks. *Origin*: the point at the tip. *Collision shape*: any part of the cursor |
| **Bounce** | Combo | Nothing | What the cursor bounces off: *Nothing*, *Solids*, *Edges* or *Solids and edges* |
| **Enabled** | Check | On | Whether the cursor works at the start |
| **Controls** | Combo | Arrow keys (move only) | The keys and gamepad that move it. Every choice except *Arrow keys (move only)* also presses the `"interact"` button with Enter, Space or gamepad A |
| **Hide When Using Mouse** | Check | Off | Hides the object while the player uses the real mouse or a finger, and shows it again on the next key, stick or button. For games where the gamepad cursor and the normal mouse pointer take turns |
| **Bound To Layout** | Check | On | Keeps the cursor inside the layout |
| **Snapping** | Combo | Off | *Off*, *Pull when near*, *Snap when near* or *Snap when touching*. See [section 7](#7-snapping-to-objects) |
| **Snap Distance** | Number | 120 | How near a snap target has to be, in pixels. Not used by *Snap when touching* |
| **Snap Strength** | Number | 0.5 | How strong the pull is, from 0 to 1 |

The default for **Controls** only moves the cursor. That keeps older projects working. For a new project, *Arrow keys + WASD + Gamepad* is usually what you want.

---

## 5. Moving the Cursor

### Built-in controls

The **Controls** property needs no events. Change it while the game runs with **Set controls**, for example from an options screen (On clicked is from ButtonKit, use your own click event if you don't have it):

```
Event: LeftHandedButton: On clicked
  Action: Cursor: Set controls to Arrow keys + Gamepad

Event: RightHandedButton: On clicked
  Action: Cursor: Set controls to WASD + Gamepad
```

*None* turns the built-in controls off. It also lets go of a key or button that was held.

The gamepad part uses the left stick of the first gamepad, with the dead zone set on the Gamepad object.

### Speed and feel

| Feel | Max Speed | Acceleration | Deceleration |
|---|---|---|---|
| Direct, like a mouse | 700 | 6000 | 8000 |
| Default | 600 | 1800 | 2400 |
| Heavy crosshair | 400 | 700 | 900 |
| Slides on ice | 500 | 600 | 150 |

Let the player choose a sensitivity:

```
Event: SensitivitySlider: On changed
  Action: Cursor: Set max speed to 200 + SensitivitySlider.Value * 8
  Action: Cursor: Set acceleration to Cursor.VirtualCursor.MaxSpeed * 3
```

### Follow position

**Follow position** moves the cursor to the mouse, a touch or any other object. **Smoothing** decides how:

| Smoothing | Result |
|---|---|
| 0 | Exactly on the position, at once |
| 0.5 | Quick but soft |
| 0.8 to 0.95 | Trails behind, good for pets, lights and heavy crosshairs |
| 1 | Very slow |

```
Event: System: Every tick
  Action: Lantern: Follow (Player.X, Player.Y) with smoothing 0.9
  // Lantern has the behavior too, with Use Controls off
```

With smoothing above 0:

- Use it **every tick**. It moves a little each time, so a single call hardly does anything.
- **Max speed** applies. Raise it if the cursor can't keep up.
- **Solids block it**. With smoothing 0 the cursor is placed exactly on the position, also inside a wall.

### Your own input

**Simulate control** and **Simulate joystick** move the cursor like the built-in controls do, but from any input you like. Use them every tick while the input is held.

```
Event: Keyboard: I is down
  Action: Cursor: Simulate pressing Up

Event: System: Every tick
  Action: Cursor: Simulate joystick (Gamepad.Axis(0, 2) / 100, Gamepad.Axis(0, 3) / 100)
  // the right stick. Gamepad.Axis goes from -100 to 100, the action wants -1 to 1
```

Several calls in one tick add up, so a D-pad and a stick can both be active.

**The tilt of a stick sets the speed.** Half a tilt moves the cursor at half of **Max Speed**, so the player can aim carefully with a small tilt and cross the screen with a full one. This works the same for the built-in gamepad controls and for the X and Y you give to Simulate joystick:

```
Event: Keyboard: Shift is down
  Action: Cursor: Simulate joystick (0.25, 0)
  // creeps to the right at a quarter of the max speed
```

### Reading the movement

`Speed`, `MovingAngle`, `VelocityX` and `VelocityY` work however the cursor is moved, also when it follows the mouse every tick. `AxisX` and `AxisY` only show the built-in controls.

```
Event: Cursor: Is moving
  Action: Cursor: Set angle to Cursor.VirtualCursor.MovingAngle
```

---

## 6. Pressing and Hovering

### The cursor's button

The cursor carries a **button** that can be up or down. It has a name, and the built-in controls press the one called `"interact"`.

| To do this | Use |
|---|---|
| React once when it goes down | **On button pressed** |
| React once when it goes up | **On button released** |
| Do something while it is held | **Is button down** |
| Press it from the mouse, a finger or a key | **Simulate button** |

**Simulate button** has three states:

- *Click* presses and lets go by itself a moment later. Use it for a single event such as a tap or a hotkey.
- *Press* and *Release* are for inputs that can be held.

You can use more buttons by giving them other names. There is nothing to set up first:

```
Event: Mouse: On Right button Clicked
  Action: Cursor: Click button "inspect"

Event: Cursor: On button "inspect" pressed
  Condition: Cursor: Is over Item
  Condition: Item: Pick by unique ID Cursor.VirtualCursor.HoveredUID
  Action: InfoText: Set text to Item.description
```

Leave the name empty in a condition to react to every button.

### Finding what is under the cursor

**Is over object** is true while the cursor is over at least one visible instance. `HoveredUID` is then the one in front, by layer and by Z order.

```
Event: System: Every tick
  Action: Gem: Set opacity to 70

Event: Cursor: Is over Gem
  Condition: Gem: Pick by unique ID Cursor.VirtualCursor.HoveredUID
  Action: Gem: Set opacity to 100
```

Things to know:

- **Pick right after the check.** Every **Is over object** replaces `HoveredUID`, so check one object type, pick, act, and only then check the next.
- **Hidden objects don't count**, and neither do objects on a hidden layer.
- **Conditions before it narrow the search.** Put `Gem: Is unlocked` first, and only those gems are looked at.
- **A big cursor can use its whole shape.** With **Set hover detection** on *Collision shape*, touching an object is enough. That suits a net, a magnet or a cursor for small children.
- **To get everything under a big cursor**, such as a brush or a torch, use Construct's own **Is overlapping another object** on the cursor. That one picks all of them.
- **Keep the cursor and the objects on layers with the same scale and parallax.** The check compares layout positions. For a cursor on a fixed UI layer above a scrolling world, see [Strategy camera](#11-strategy-camera-that-scrolls-at-the-edge).

The hover detection can change while the game runs:

```
Event: NetPowerUp: On collision with Cursor
  Action: Cursor: Set hover detection to Collision shape
  Action: Cursor: Set animation to "Net"
```

### Dragging

Remember which object was pressed, move it while the button is down, and forget it on release. `DraggedUID` is a global number that starts at **-1**. Don't let it start at 0, because 0 can be the UID of a real object:

```
Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over Gem
  Condition: Gem: Pick by unique ID Cursor.VirtualCursor.HoveredUID
  Action: System: Set DraggedUID to Gem.UID

Event: Cursor: Button "interact" is down
  Condition: Gem: Pick by unique ID DraggedUID
  Action: Gem: Set position to (Cursor.X, Cursor.Y)

Event: Cursor: On button "interact" released
  Action: System: Set DraggedUID to -1
```

---

## 7. Snapping to Objects

Snapping draws the cursor to objects like a magnet. It needs two things: which objects, and how.

```
Event: System: On start of layout
  Action: Cursor: Add MenuItem as snap target
  Action: Cursor: Set snapping to Snap when near, distance 90, strength 0.5
```

You can also set the second part in the Properties Bar. The first part always needs the action, because the behavior can't know your objects.

### The three ways to snap

| Snapping | What it does | Good for |
|---|---|---|
| **Pull when near** | Leans toward the nearest target, stronger when closer. The cursor can still stop beside it | Aim assist |
| **Snap when near** | Jumps onto the nearest target within the distance | Menus, maps, sockets |
| **Snap when touching** | Jumps onto a target only when the cursor touches it | Small, dense targets |

With keys or a stick, the cursor snaps when the player **lets go**. While they steer it is only pulled. With Follow position it snaps as soon as the followed position is in reach, and comes free when that position leaves.

### Reacting to a snap

```
Event: Cursor: On snapped
  Condition: MenuItem: Pick by unique ID Cursor.VirtualCursor.SnapTargetUID
  Action: InfoText: Set text to MenuItem.title
  Action: Audio: Play tick
```

**On snapped** triggers once per snap. **On near snap target** triggers earlier, when a target comes in reach, and **On no longer near snap target** when none is left in reach.

`SnapTargetDistance` tells you how far the target still is, for example to make the crosshair smaller as it gets closer:

```
Event: Cursor: Is near a snap target
  Action: Cursor: Set scale to 0.6 + 0.4 * Cursor.VirtualCursor.SnapTargetDistance / 120
  // 120 is the snap distance

Event: Cursor: On no longer near snap target
  Action: Cursor: Set scale to 1
```

### Gotchas

- **Add snap target adds the instances that exist now.** For objects created later, add them in **On created**. Destroyed ones are forgotten by themselves.
- **A strong pull slows a keyboard or gamepad player down, but never holds them.** Steering away always works, at any strength. With a key or a fully tilted stick at the default speeds, leaving a 120 pixel radius takes about 0.4 seconds without snapping, 0.7 at strength 0.5 and 0.9 at strength 1. With a half-tilted stick it takes about 0.5, 0.7 and 1.7 seconds. The mouse is not slowed at all.
- **Distances are measured between origins.** For a wide button, use a larger distance or *Snap when touching*.

---

## 8. Walls and Bouncing

### Walls

Objects with Construct's **Solid** behavior block the cursor without any events. The whole collision shape of the cursor counts here, so an arrow with a large collision polygon stops before its tip reaches the wall. Make the polygon small around the tip if you want the tip to touch.

**Set solid collisions** chooses what happens:

| Mode | Result |
|---|---|
| Slide along | Glides along the wall |
| Stop | Stops dead |
| Off | Passes through objects with the Solid behavior |

To block only the cursor and not the rest of your game, leave the Solid behavior off and use **Add solid**:

```
Event: System: On start of layout
  Action: Cursor: Add Fence as solid

Event: GateSwitch: On clicked
  Action: Cursor: Remove Gate as solid
```

Objects added this way keep blocking when Set solid collisions is *Off*. Take them away with **Remove solid** or **Remove all solids**.

### Reacting to a wall

```
Event: Cursor: On hit solid
  Condition: Wall: Pick by unique ID Cursor.VirtualCursor.SolidUID
  Action: Wall: Set color to rgbEx(100, 30, 30)
```

**On hit solid** triggers every tick while the cursor pushes against the wall, not only on the first touch. Add **Trigger once while true** in a normal event with **Is blocked by solid** if you need it once:

```
Event: Cursor: Is blocked by a solid
  Condition: System: Trigger once while true
  Action: Audio: Play bump
```

### Bouncing

For a ball, a puck or a screensaver logo:

1. Set **Bounce** to what it should bounce off.
2. Set **Deceleration** to 0, so it never slows down.
3. Turn **Use Controls** off.
4. Give it a push.

```
Event: System: On start of layout
  Action: Ball: Set velocity to (260, -180)

Event: Ball: On bounce
  Action: Audio: Play bounce
```

A bounce keeps the speed and mirrors the direction, on walls at any angle.

---

## 9. Keeping the Cursor in Bounds

**Bounds** are the area the origin of the cursor can't leave. By default that is the layout.

| Action | Keeps the cursor |
|---|---|
| **Set bounds** | Inside the layout, or nowhere (*None*) |
| **Set bounds to rectangle** | Inside a rectangle |
| **Set bounds to object** | Inside an object, also when it moves or changes size. The margin keeps it away from the sides |
| **Set bounds to circle** | In a circle around a point |
| **Set bounds to circle around object** | In a circle around an object, also when it moves |

Each of the first three replaces all earlier bounds, including a circle. A circle is added on top of the rectangle, so to combine them set the rectangle first:

```
Event: System: On start of layout
  Action: Cursor: Keep inside Map with margin 16
  Action: Cursor: Keep in circle around Player, radius 0 to 200
  // stays on the map and near the player
```

### Lock the cursor in a window

```
Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over MiniGame
  Action: Cursor: Keep inside MiniGame with margin 10

Event: CloseButton: On clicked
  Action: Cursor: Set bounds to Layout
```

### Reacting to an edge

**On hit edge** triggers once when the cursor reaches an edge, and again after it has left and come back. Choose one side, or *any*.

```
Event: Cursor: On hit right edge
  Action: System: Go to next layout
```

`BoundsEdge("right")` gives the position of a side, so you can also react before the cursor gets there:

```
Event: System: Cursor.X > Cursor.VirtualCursor.BoundsEdge("right") - 40
  Action: NextArrow: Set visible

Event: System: Else
  Action: NextArrow: Set invisible
```

The bounds follow the origin, so half of a big round cursor can stick out. Use a margin of half its size to keep all of it inside.

---

## 10. Dials, Joysticks and Slingshots

All of these are the same idea: a **handle** that has to stay in a circle. The handle is an object with its own Virtual Cursor behavior, with **Use Controls** off. The player's cursor grabs it, and the circle does the rest.

### Two kinds of circle

| Min and max radius | The handle can | Good for |
|---|---|---|
| The same, such as 120 and 120 | Only go around | Dials, wheels, cranks, reels |
| Min 0, such as 0 and 80 | Move anywhere inside | Joysticks, slingshots, weapon wheels |

### Reading the handle

| Expression | For |
|---|---|
| `CircleAngle` | 0 to 360. 0 is right, 90 is down, 180 is left, 270 is up |
| `CirclePull` | 0 at the min radius, 1 at the max radius. Always 0 on a dial |
| `CircleTurns` | Turns made so far, such as 1.5. Clockwise adds, counterclockwise subtracts |
| `CircleDistance` | Pixels from the center |

### Holding the handle

This block works for every handle. The game use cases below refer to it as **the grab events**:

```
Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over Handle
  Action: System: Set Holding to True

Event: System: Is Holding
  Action: Handle: Follow (Cursor.X, Cursor.Y) with smoothing 0

Event: Cursor: On button "interact" released
  Action: System: Set Holding to False
```

The player can move far outside the circle. The handle stays on it and points to the cursor.

### A dial

```
Event: System: On start of layout
  Action: Handle: Keep in circle around Dial, radius 120 to 120

Event: System: Every tick
  Action: Dial: Set angle to Handle.VirtualCursor.CircleAngle
```

### Springing back

**Set circle spring back** returns the handle when nobody moves it. On a circle with min 0 it goes to the center. On a dial it goes to the angle you give, along the ring.

```
Event: System: On start of layout
  Action: Handle: Keep in circle around Base, radius 0 to 80
  Action: Handle: Set circle spring back strength 1, angle 0
```

The speed is the handle's max speed times the strength. 0.3 is soft, 1 is snappy, and 0 turns it off.

### Counting turns

`CircleTurns` keeps counting past a full turn. Use **Reset circle turns** when a new count starts:

```
Event: System: Handle.VirtualCursor.CircleTurns >= 3
  Condition: System: Trigger once while true
  Action: Vault: Set animation to "Open"
  Action: Handle: Reset circle turns
```

Counting pauses while the center of the circle moves, so a dial on a sliding panel doesn't turn by itself.

---

## 11. Taking Control Away and Giving It Back

There are four ways to stop the player from moving the cursor. They do different things:

| Action | The player can move it | The cursor can click | Use it for |
|---|---|---|---|
| **Set controls** to *None* | With your own events only | Yes | Switching to your own input |
| **Set ignoring input** *Enabled* | No | No | Dialogue and short waits. The cursor glides to a stop |
| **Set moved by** *other behaviors* | No | Yes, with Simulate button | Tweens and scripted paths |
| **Set enabled** *False* | No | Buttons ignore it | Menus where the cursor isn't used |

### Pause the cursor during dialogue

```
Event: Function StartDialogue
  Action: Cursor: Set ignoring input Enabled
  Action: DialogueBox: Set visible

Event: Function EndDialogue
  Action: Cursor: Set ignoring input Disabled
  Action: DialogueBox: Set invisible

Event: Cursor: Is ignoring input
  Action: Cursor: Set opacity to 40
```

The cursor glides to a stop, and a button that was held by the keys or gamepad is let go.

### Let a Tween move the cursor

Without **Set moved by**, a Tween and the cursor would both set the position and fight over it.

```
Event: System: On start of layout
  Action: Cursor: Let other behaviors move the object
  Action: Cursor: Tween "intro" property Position to (480, 270) in 1 seconds

Event: Cursor: On Tween "intro" finished
  Action: Cursor: Let Virtual Cursor move the object
```

While others move it, walls and bounds don't apply. When you give it back, it continues from where it is and jumps inside its bounds if it is outside.

Always give it back. A cursor that no longer moves after a cutscene is nearly always missing that last action.

### Set enabled and visibility

**Set enabled** does not hide the object, and your own On button events still run if you press its button with Simulate button. Add **Set visible** if a disabled cursor should disappear:

```
Event: MapButton: On clicked
  Action: Cursor: Set enabled True
  Action: Cursor: Set visible
```

To switch the cursor on and off with one key:

```
Event: Keyboard: On C pressed
  Condition: Cursor: Is enabled
    Action: Cursor: Set enabled False
  Condition: System: Else
    Action: Cursor: Set enabled True
```

### Saving and loading

A savegame stores where the cursor is, but not what you set with actions: snap targets, solids added with Add solid, bounds, circles and changed speeds. Put your setup in a function and call it in both places:

```
Event: Function SetUpCursor
  Action: Cursor: Add MenuItem as snap target
  Action: Cursor: Keep inside Map with margin 16

Event: System: On start of layout
  Action: Functions: Call SetUpCursor

Event: System: On load complete
  Action: Functions: Call SetUpCursor
```

After loading, the cursor stands still, no button is down, `CircleTurns` is 0, and the player has control again, even if the game was saved in the middle of a cutscene.

---

## 12. Actions Reference

Names are the ones in the **Add action** window.

### Simulate controls

| Action | Description |
|---|---|
| **Follow position** | Moves the cursor to a position, such as the mouse, a touch or another object. Smoothing 0 puts it there at once, up to 1 makes it trail behind |
| **Simulate control** | Moves the cursor up, down, left or right for this tick. Use it every tick while your input is held |
| **Simulate joystick** | Moves the cursor with X and Y from -1 to 1 for this tick. Use it for analog sticks and on-screen joysticks |

### Button

| Action | Description |
|---|---|
| **Simulate button** | Clicks, presses or releases the cursor's button. *Click* lets go by itself. The name is normally `"interact"` |

### Movement

| Action | Description |
|---|---|
| **Set max speed** | Changes the fastest speed for keys, sticks and smoothing |
| **Set acceleration** | Changes how quickly the cursor speeds up |
| **Set deceleration** | Changes how quickly it slows down. 0 keeps it moving forever |
| **Set directions** | Limits keys and sticks to up and down, left and right, 4 or 8 directions |
| **Set velocity** | Pushes the cursor. It slows down with Deceleration unless something keeps it moving |

### Snapping

| Action | Description |
|---|---|
| **Add snap target** | Lets the cursor snap to these objects |
| **Remove snap target** | Stops it from snapping to these objects |
| **Remove all snap targets** | Forgets every object added so far |
| **Set snapping** | Chooses how the cursor snaps, from how far, and how strong the pull is |

### Hover

| Action | Description |
|---|---|
| **Set hover detection** | Makes Is over object check the origin or the whole collision shape |

### Solids

| Action | Description |
|---|---|
| **Set solid collisions** | Slides along, stops at or passes through objects with the Solid behavior |
| **Add solid** | Makes objects block this cursor, without the Solid behavior |
| **Remove solid** | Lets the cursor pass through objects added with Add solid |
| **Remove all solids** | Forgets every object added with Add solid |
| **Set bounce** | Chooses what the cursor bounces off: nothing, solids, edges, or both |

### Bounds

| Action | Description |
|---|---|
| **Set bounds** | Keeps the cursor in the layout, or lets it go anywhere. Removes any other bounds |
| **Set bounds to rectangle** | Keeps the cursor inside a rectangle |
| **Set bounds to object** | Keeps the cursor inside an object, with a margin. Follows the object when it moves or changes size |
| **Set bounds to circle** | Keeps the cursor in a circle around a point |
| **Set bounds to circle around object** | Keeps the cursor in a circle around an object, also when it moves |
| **Set circle spring back** | Returns the cursor to the center, or to an angle on a dial, when nothing moves it |
| **Reset circle turns** | Sets CircleTurns back to 0 |

### General

| Action | Description |
|---|---|
| **Set enabled** | Turns the cursor on or off. While off it doesn't move, and buttons ignore it |
| **Set controls** | Chooses the keys and gamepad that move the cursor, or turns them off |
| **Set ignoring input** | Ignores all input until you turn it off again |
| **Set moved by** | Lets another behavior, such as Tween, move the object, or gives it back to Virtual Cursor |

---

## 13. Conditions Reference

| Condition | Description |
|---|---|
| **Is over object** | True while the cursor is over an object. Pick it with `HoveredUID` |
| **Is button down** | True while the button is held. An empty name means any button |
| **Is moving** | True while the cursor moves, however it is moved |
| **Is near snap target** | True while a snap target is in reach |
| **Is blocked by solid** | True while a solid stops the cursor |
| **Is moved by cursor** | True while Virtual Cursor moves the object. False after Set moved by gave it to other behaviors |
| **Is enabled** | True while the cursor is on |
| **Is ignoring input** | True while input is ignored |

---

## 14. Expressions Reference

Write them with the object and behavior name, such as `Cursor.VirtualCursor.Speed`.

| Expression | Returns | Description |
|---|---|---|
| **HoveredUID** | Number | The object found by the last Is over object, or -1 |
| **SnapTargetUID** | Number | The nearest snap target in reach, or -1 |
| **SnapTargetDistance** | Number | The distance to that target in pixels, or -1 |
| **SolidUID** | Number | The solid that blocks the cursor, or -1 |
| **Speed** | Number | Current speed in pixels per second |
| **MovingAngle** | Number | The direction it moves in, in degrees |
| **VelocityX**, **VelocityY** | Number | Current speed on each axis. Negative is left or up |
| **AxisX**, **AxisY** | Number | Input of the built-in controls, from -1 to 1 |
| **MaxSpeed**, **Acceleration**, **Deceleration** | Number | The current settings |
| **BoundsEdge**(side) | Number | The position of the `"left"`, `"top"`, `"right"` or `"bottom"` side of the bounds. A circle has no sides |
| **BoundsObjectUID** | Number | The object the cursor is kept in or around, or -1 |
| **CircleAngle** | Number | Angle from the center of the circle to the cursor, 0 to 360 |
| **CircleDistance** | Number | Distance from the center in pixels |
| **CirclePull** | Number | 0 at the min radius to 1 at the max radius |
| **CircleTurns** | Number | Turns made around the circle. Clockwise adds, counterclockwise subtracts |

---

## 15. Triggers Reference

| Trigger | Description |
|---|---|
| **On button pressed** | The button goes down. Give a name, or leave it empty for any button |
| **On button released** | The button goes up |
| **On snapped** | The cursor snaps onto a target. Once per snap |
| **On near snap target** | A snap target comes in reach |
| **On no longer near snap target** | No snap target is in reach anymore |
| **On hit solid** | A solid stops the cursor. Repeats while the cursor keeps pushing |
| **On bounce** | The cursor bounces off a solid or an edge |
| **On hit edge** | The cursor reaches an edge of its bounds. Choose a side, a side of the circle, or any. Once per contact |

---

## 16. System Use Cases

These show one system at a time. Complete setups follow in the next section.

### Movement

Turns keys, sticks and positions into smooth motion.

**Scenario:** The cursor should be slower while Shift is held, for precise work.

```
Event: Keyboard: On Shift pressed
  Action: Cursor: Set max speed to 180

Event: Keyboard: On Shift released
  Action: Cursor: Set max speed to 600
```

**Scenario:** A level select where the cursor moves only left and right.

```
Event: System: On start of layout
  Action: Cursor: Set directions to Left & Right
```

This doesn't limit Follow position. For the mouse, pass the cursor's own Y: `Follow (Mouse.X, Cursor.Y)`.

**Scenario:** An ice patch makes the cursor slide on.

```
Event: Cursor: Is over Ice
  Action: Cursor: Set deceleration to 150

Event: System: Else
  Action: Cursor: Set deceleration to 2400
```

**Scenario:** A trail of dots follows the cursor, each one later than the one before.

```
Event: System: Every tick
  Action: Dot: Follow (Cursor.X, Cursor.Y) with smoothing 0.6 + Dot.IID * 0.05
  // every Dot has the behavior, with Use Controls off and Max Speed 3000
```

### Buttons

Turns any input into one press, release and hold.

**Scenario:** Two buttons, one to select and one to cancel.

```
Event: Keyboard: On Backspace pressed
  Action: Cursor: Click button "cancel"

Event: Gamepad: On gamepad 0 Button B pressed
  Action: Cursor: Click button "cancel"

Event: Cursor: On button "cancel" pressed
  Action: Functions: Call CloseWindow
```

**Scenario:** The cursor art shows when it is pressed.

```
Event: Cursor: On button "interact" pressed
  Action: Cursor: Set animation to "Pressed"

Event: Cursor: On button "interact" released
  Action: Cursor: Set animation to "Normal"
```

### Hover

Finds the front object under the cursor.

**Scenario:** The cursor turns into a hand over things that can be used.

```
Event: Cursor: Is over Usable
  Action: Cursor: Set animation to "Hand"

Event: System: Else
  Action: Cursor: Set animation to "Arrow"
```

`Usable` can be a family, so one event covers doors, chests and people.

**Scenario:** Overlapping cards, and only the top one lifts.

```
Event: System: Every tick
  Action: Card: Set Y to Card.homeY

Event: Cursor: Is over Card
  Condition: Card: Pick by unique ID Cursor.VirtualCursor.HoveredUID
  Action: Card: Set Y to Card.homeY - 30
```

If the lifted card moves out from under the cursor it drops again and flickers. Make the collision polygon of the card reach a bit below the art.

### Snapping

Draws the cursor to chosen objects.

**Scenario:** Show a ring on the target in reach.

```
Event: Cursor: Is near a snap target
  Condition: Enemy: Pick by unique ID Cursor.VirtualCursor.SnapTargetUID
  Action: Ring: Set position to (Enemy.X, Enemy.Y)
  Action: Ring: Set visible

Event: System: Else
  Action: Ring: Set invisible
```

**Scenario:** Only sockets that are still empty should attract the cursor.

```
Event: Function FillSocket (uid)
  Condition: Socket: Pick by unique ID uid
  Action: Socket: Set filled to True
  Action: Cursor: Remove Socket as snap target
```

**Scenario:** The player walks into another room in the same layout, with its own objects.

```
Event: Function EnterRoom (roomName)
  Action: Cursor: Remove all snap targets
  Action: Cursor: Remove all added solids
    Condition: MenuItem: room = roomName
      Action: Cursor: Add MenuItem as snap target
    Condition: Fence: room = roomName
      Action: Cursor: Add Fence as solid
```

### Solids and bounce

Stops, slides or reflects the cursor.

**Scenario:** A ghost power lets the cursor pass through walls for 3 seconds.

```
Event: Cursor: On button "ghost" pressed
  Action: Cursor: Set solid collisions to Off
  Action: System: Wait 3 seconds
  Action: Cursor: Set solid collisions to Slide along
```

If the cursor is still inside a wall when it ends, it is pushed out as soon as it is near a side.

**Scenario:** A power-up lets the ball break through bricks, so it bounces off the edges only.

```
Event: Ball: Is over PowerUp
  Condition: System: Trigger once while true
  Action: Ball: Set bounce off edges
  Action: Ball: Set solid collisions to Off
  Action: PowerUp: Destroy
```

**Scenario:** Every bounce makes the ball a little faster.

```
Event: Ball: On bounce
  Action: Ball: Set velocity to (Ball.VirtualCursor.VelocityX * 1.05, Ball.VirtualCursor.VelocityY * 1.05)
```

### Bounds and circles

Keeps the cursor in an area and measures where it is in a circle.

**Scenario:** The cursor can only be used in the lower half of the screen, where the player's cards are.

```
Event: System: On start of layout
  Action: Cursor: Keep in rectangle (0, LayoutHeight / 2) to (LayoutWidth, LayoutHeight)
```

**Scenario:** The view through a round porthole. The cursor can't leave the glass.

```
Event: System: On start of layout
  Action: Cursor: Keep in circle at (480, 270), radius 0 to 200
```

**Scenario:** A volume knob that turns from 135 to 45 degrees, over the top.

```
Event: System: Every tick
  Action: System: Set Knob to clamp((Handle.VirtualCursor.CircleAngle + 225) % 360, 0, 270) / 270
  Action: Audio: Set master volume to 20 * log10(max(Knob, 0.001)) dB
```

135 degrees gives 0, straight up gives 0.5, and 45 degrees gives 1.

### Handover

Lets something else move the object for a while.

**Scenario:** The cursor flies to a new item, then the player goes on.

```
Event: Function ShowNewItem (uid)
  Condition: Item: Pick by unique ID uid
  Action: Cursor: Let other behaviors move the object
  Action: Cursor: Tween "show" property Position to (Item.X, Item.Y) in 0.5 seconds

Event: Cursor: On Tween "show" finished
  Action: Cursor: Let Virtual Cursor move the object
```

**Scenario:** Your own events that move things should wait while something else has the cursor.

```
Event: Mouse: On movement
  Condition: Cursor: Is moved by the cursor
  Action: Cursor: Follow (Mouse.X, Mouse.Y) with smoothing 0
  Action: HintArrow: Set invisible
```

Follow position already does nothing then. The condition is for the other actions in the event.

### Save and load

**Scenario:** The player's cursor speed is a setting that should survive closing the game.

```
Event: Function SaveSettings
  Action: LocalStorage: Set item "cursorSpeed" to Cursor.VirtualCursor.MaxSpeed

Event: LocalStorage: On item "cursorSpeed" get
  Action: Cursor: Set max speed to LocalStorage.ItemValue
```

Use **Get item** on start of layout to ask for the value.

**Scenario:** The player bought a faster cursor. After loading a savegame it should still be fast. `Upgrades` is a global variable, so Construct saves it.

```
Event: System: On load complete
  Action: Cursor: Set max speed to 600 + Upgrades * 100
```

Speeds are not part of the savegame. Work them out again from your own variables, and do the same on start of layout.

---

## 17. Game Use Cases

In these examples, `Cursor` has **Controls** set to *Arrow keys + WASD + Gamepad* unless it says otherwise, and the mouse and touch events from [step 5](#step-5-add-mouse-and-touch) are in place. **The grab events** are the ones from [section 10](#holding-the-handle).

### 1. A menu pointer without movement events

**Scenario:** The simplest setup. A gamepad or keyboard player picks Play or Quit with a pointer.

```
Layout
  Cursor      <- Cursor
  Menu        <- PlayButton, QuitButton
  Background
```

```
Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over PlayButton
  Action: System: Go to layout "Level 1"

Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over QuitButton
  Action: Browser: Close
```

With only one instance of each button there is nothing to pick.

### 2. Your own mouse pointer

**Scenario:** You want the mouse to look like a sword, with no gamepad support. Set **Use Controls** off.

```
Event: System: On start of layout
  Action: Mouse: Set cursor to None

Event: Mouse: On movement
  Action: Cursor: Follow (Mouse.X, Mouse.Y) with smoothing 0
```

On start of layout, the cursor stays where you placed it until the mouse moves.

### 3. One cursor for every device

**Scenario:** A couch and desktop game. The same object is moved by whatever the player touched last, and shows hints for that device.

```
Event: Mouse: On movement
  Action: Cursor: Follow (Mouse.X, Mouse.Y) with smoothing 0
  Action: Hint: Set text to "Click to pick up"

Event: System: abs(Cursor.VirtualCursor.AxisX) + abs(Cursor.VirtualCursor.AxisY) > 0
  Action: Hint: Set text to "Press Enter or A to pick up"
```

Following in **On movement** and not every tick is what makes this work. A mouse that lies still doesn't pull the cursor back from a gamepad player.

### 4. Point-and-click adventure

**Scenario:** Things in the room show their name under the cursor, and pressing uses them. `Hotspot` is a family with `label` and `action`.

```
Event: Cursor: Is over Hotspot
  Condition: Hotspot: Pick by unique ID Cursor.VirtualCursor.HoveredUID
  Action: NameText: Set text to Hotspot.label

Event: System: Else
  Action: NameText: Set text to ""

Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over Hotspot
  Condition: Hotspot: Pick by unique ID Cursor.VirtualCursor.HoveredUID
  Action: Functions: Call UseHotspot (Hotspot.action)
```

Invisible objects are not found. Make invisible hotspot areas with opacity 0 instead of hiding them.

### 5. Inventory with drag and drop

**Scenario:** Drag an item to a slot. Dropped anywhere else, it goes back. `DraggedUID` is a global number that starts at -1.

```
Layout
  Cursor
  Items       <- Item (homeX, homeY)
  Inventory   <- Slot
```

```
Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over Item
  Condition: Item: Pick by unique ID Cursor.VirtualCursor.HoveredUID
  Action: System: Set DraggedUID to Item.UID
  Action: Item: Move to top

Event: Cursor: Button "interact" is down
  Condition: Item: Pick by unique ID DraggedUID
  Action: Item: Set position to (Cursor.X, Cursor.Y)

Event: Cursor: On button "interact" released
  Condition: Item: Pick by unique ID DraggedUID
    Condition: Cursor: Is over Slot
    Condition: Slot: Pick by unique ID Cursor.VirtualCursor.HoveredUID
      Action: Item: Set homeX to Slot.X
      Action: Item: Set homeY to Slot.Y
    // no condition: runs in both cases
      Action: Item: Set position to (Item.homeX, Item.homeY)
      Action: System: Set DraggedUID to -1
```

Is over Slot works although the item is in the way, because it only looks at slots.

### 6. Twin-stick aiming

**Scenario:** The left stick moves the player, the right stick aims a crosshair that stays near the player and returns when the stick is released. Set **Use Controls** off on the crosshair.

```
Event: System: On start of layout
  Action: Cursor: Set bounds to None
  Action: Cursor: Keep in circle around Player, radius 0 to 180
  Action: Cursor: Set circle spring back strength 0.8, angle 0

Event: System: Every tick
  Action: Cursor: Simulate joystick (Gamepad.Axis(0, 2) / 100, Gamepad.Axis(0, 3) / 100)

Event: System: Cursor.VirtualCursor.CirclePull > 0.2
  Action: Player: Set angle toward (Cursor.X, Cursor.Y)
```

The circle moves with the player, so the crosshair can't be left behind. A small tilt moves it slowly, which helps with precise aim.

### 7. Aim assist for gamepads

**Scenario:** The crosshair slows down and leans toward enemies, but the player can still aim past them.

```
Event: System: On start of layout
  Action: Cursor: Set snapping to Pull when near, distance 90, strength 0.4
  Action: Cursor: Add Enemy as snap target

Event: Cursor: On near a snap target
  Action: Cursor: Set max speed to 350

Event: Cursor: On no longer near snap target
  Action: Cursor: Set max speed to 600

Event: Enemy: On created
  Action: Cursor: Add Enemy as snap target
```

Turn it off for mouse players with **Set snapping** to *Off*. They usually don't want help.

### 8. A menu that catches the cursor

**Scenario:** A console-style menu. The player flicks the stick and the cursor lands on the next item.

```
Event: System: On start of layout
  Action: Cursor: Add MenuItem as snap target
  Action: Cursor: Set snapping to Snap when near, distance 100, strength 0.3
  Action: Cursor: Set directions to 4 Directions

Event: Cursor: On snapped
  Condition: MenuItem: Pick by unique ID Cursor.VirtualCursor.SnapTargetUID
  Action: Highlight: Set position to (MenuItem.X, MenuItem.Y)

Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is near a snap target
  Condition: MenuItem: Pick by unique ID Cursor.VirtualCursor.SnapTargetUID
  Action: Functions: Call Choose (MenuItem.action)
```

Set the distance to a bit more than half the space between two items, so there is no gap where the cursor stops between them.

### 9. Wire maze

**Scenario:** Move from start to finish without touching the walls.

```
Event: System: On start of layout
  Action: Cursor: Set solid collisions to Stop
  Action: System: Set Playing to True

Event: Cursor: On hit solid
  Condition: System: Is Playing
  Action: System: Set Playing to False
  Action: Audio: Play buzz
  Action: System: Restart layout

Event: Cursor: Is over Finish
  Condition: System: Trigger once while true
  Action: System: Go to next layout
```

With the mouse, use Follow position every tick with smoothing 0.3. With smoothing 0 the cursor would jump through the walls. `Playing` makes sure the restart happens once.

### 10. Grid cursor for a tactics game

**Scenario:** The cursor moves freely, and a tile marker shows the 64 pixel tile below it.

```
Event: System: Every tick
  Action: TileMarker: Set position to (floor(Cursor.X / 64) * 64 + 32, floor(Cursor.Y / 64) * 64 + 32)

Event: Cursor: On button "interact" pressed
  Condition: TileMarker: Is overlapping Unit
  Action: System: Set SelectedUID to Unit.UID

Event: Cursor: On button "interact" pressed
  Condition: TileMarker: (inverted) Is overlapping Unit
  Condition: Unit: Pick by unique ID SelectedUID
  Action: Functions: Call MoveUnit (SelectedUID, TileMarker.X, TileMarker.Y)
```

Let `SelectedUID` start at -1, so nothing is selected at first. The marker does the snapping, so the cursor itself stays smooth.

### 11. Strategy camera that scrolls at the edge

**Scenario:** The map scrolls while the cursor is near the side of the screen.

```
Layout
  UI          <- Cursor (layer parallax 0, 0)
  Map         <- Unit, Pointer (invisible Sprite)
```

```
Event: System: On start of layout
  Action: Cursor: Keep in rectangle (ViewportLeft("UI"), ViewportTop("UI")) to (ViewportRight("UI"), ViewportBottom("UI"))

Event: System: Cursor.X > ViewportRight("UI") - 30
  Action: System: Scroll to X ScrollX + 500 * dt

Event: System: Cursor.X < ViewportLeft("UI") + 30
  Action: System: Scroll to X ScrollX - 500 * dt

Event: System: Every tick
  Action: Pointer: Set position to (LayerToLayerX("UI", "Map", Cursor.X, Cursor.Y), LayerToLayerY("UI", "Map", Cursor.X, Cursor.Y))

Event: Cursor: On button "interact" pressed
  Condition: Pointer: Is overlapping Unit
  Action: Unit: Set selected to True
```

The cursor lives on a layer that doesn't scroll, so it stays steady at the edge. Because it is on another layer than the units, **Is over object** would check the wrong place. `Pointer` marks the same spot on the map layer. Do the same for up and down with `ScrollY`.

The mouse needs the same care. `Mouse.X` alone gives a position on the scrolling map, so tell it which layer the cursor is on, and do the same for `Touch.X` and `Touch.Y`:

```
Event: Mouse: On movement
  Action: Cursor: Follow (Mouse.X("UI"), Mouse.Y("UI")) with smoothing 0
```

### 12. Select units with a box

**Scenario:** Hold the button and draw a rectangle around units. `SelectBox` has its origin at the top left.

```
Event: Cursor: On button "interact" pressed
  Action: System: Set StartX to Cursor.X
  Action: System: Set StartY to Cursor.Y
  Action: SelectBox: Set visible

Event: Cursor: Button "interact" is down
  Action: SelectBox: Set position to (min(StartX, Cursor.X), min(StartY, Cursor.Y))
  Action: SelectBox: Set size to (max(1, abs(Cursor.X - StartX)), max(1, abs(Cursor.Y - StartY)))

Event: Cursor: On button "interact" released
  Action: Unit: Set selected to False
  Action: SelectBox: Set invisible

Event: Cursor: On button "interact" released
  Condition: SelectBox: Is overlapping Unit
  Action: Unit: Set selected to True
```

The box is never smaller than 1 pixel, so a click without dragging selects the unit under the cursor. An invisible box can still be used for the overlap check.

### 13. Safe with a combination

**Scenario:** Turn the dial to 7, let go, then to 2, let go, then to 5. `Code` is the text `"725"`.

```
Event: System: On start of layout
  Action: Handle: Keep in circle around SafeDial, radius 90 to 90
  // plus the grab events

Event: System: Every tick
  Action: SafeDial: Set angle to Handle.VirtualCursor.CircleAngle
  Action: System: Set Number to round(Handle.VirtualCursor.CircleAngle / 36) % 10
  Action: NumberText: Set text to Number

Event: Cursor: On button "interact" released
  Condition: System: Is Holding
  Action: System: Set Entered to Entered & Number
    Condition: System: Entered = Code
      Action: SafeDoor: Set animation to "Open"
    Condition: System: left(Code, len(Entered)) ≠ Entered
      Action: System: Set Entered to ""
      Action: Audio: Play reset
```

Put this release event above the one of the grab events, which sets `Holding` to False.

### 14. Fishing reel

**Scenario:** Turning the crank clockwise pulls the fish in, and letting it run gives line.

```
Event: Function HookFish
  Action: Handle: Reset circle turns
  Action: System: Set LineAtStart to 600
  Action: System: Set Hooked to True

Event: System: Is Hooked
  Action: System: Set Line to max(0, LineAtStart - Handle.VirtualCursor.CircleTurns * 60)
  Action: Fish: Set Y to WaterTop + Line
    Condition: System: Line = 0
      Action: System: Set Hooked to False
      Action: Functions: Call CatchFish
```

The handle is on a circle with the same min and max radius, plus the grab events. Counterclockwise turns make `CircleTurns` smaller, so the line gets longer by itself.

### 15. Steering wheel for touch

**Scenario:** Drag the wheel to steer, and it turns back when released.

```
Event: System: On start of layout
  Action: Handle: Keep in circle around Wheel, radius 110 to 110
  Action: Handle: Set circle spring back strength 0.6, angle 270
  // 270 is straight up. Place the handle at the top. Plus the grab events

Event: System: Every tick
  Action: Wheel: Set angle to Handle.VirtualCursor.CircleAngle + 90
  Action: System: Set Steer to clamp(((Handle.VirtualCursor.CircleAngle + 270) % 360 - 180) / 90, -1, 1)
  Action: Car: Rotate clockwise 120 * Steer * dt
```

`Steer` is 0 with the handle at the top, 1 a quarter turn to the right and -1 a quarter turn to the left.

### 16. On-screen joystick

**Scenario:** A phone game where a stick moves the player. `Player` also has Virtual Cursor, with **Use Controls** off, so it stops at walls.

```
Event: System: On start of layout
  Action: Stick: Keep in circle around Base, radius 0 to 80
  Action: Stick: Set circle spring back strength 1, angle 0
  // plus the grab events, with Stick as the handle

Event: System: Stick.VirtualCursor.CirclePull > 0.15
  Action: Player: Simulate joystick (cos(Stick.VirtualCursor.CircleAngle) * Stick.VirtualCursor.CirclePull, sin(Stick.VirtualCursor.CircleAngle) * Stick.VirtualCursor.CirclePull)
```

0.15 is the dead zone. Half a pull gives half of the player's max speed. Player movement gets speed, acceleration and sliding along walls from the same behavior.

### 17. Slingshot

**Scenario:** Pull the bird back and let go. The further it is pulled, the faster it flies.

```
Event: System: On start of layout
  Action: Handle: Keep in circle around Sling, radius 0 to 140
  Action: Handle: Set circle spring back strength 1.5, angle 0
  // plus the grab events

Event: System: Is Holding
  Action: Bird: Set position to (Handle.X, Handle.Y)

Event: Cursor: On button "interact" released
  Condition: System: Is Holding
  Action: Bird: Set Bullet angle of motion to Handle.VirtualCursor.CircleAngle + 180
  Action: Bird: Set Bullet speed to Handle.VirtualCursor.CirclePull * 1100
  Action: Bird: Set Bullet enabled
```

Turn **Enabled** of the Bullet behavior off in the Properties Bar, or the bird flies away before the first shot.

Put this release event above the one of the grab events. `CircleAngle` points to where the player pulls, so the shot goes 180 degrees the other way.

### 18. Weapon wheel

**Scenario:** Hold LB, point the right stick at one of 8 weapons, let go to choose. `WheelPointer` has the behavior with **Use Controls** off.

```
Event: Gamepad: On gamepad 0 Left shoulder button pressed
  Action: WheelPointer: Set position to (Wheel.X, Wheel.Y)
  Action: WheelPointer: Keep in circle around Wheel, radius 0 to 80
  Action: WheelPointer: Set circle spring back strength 1, angle 0
  Action: System: Set layer "Wheel" Visible

Event: System: Layer "Wheel" is visible
  Action: WheelPointer: Simulate joystick (Gamepad.Axis(0, 2) / 100, Gamepad.Axis(0, 3) / 100)
    Condition: System: WheelPointer.VirtualCursor.CirclePull > 0.5
      Action: System: Set Chosen to floor(((WheelPointer.VirtualCursor.CircleAngle + 22.5) % 360) / 45)
      Action: Marker: Set angle to Chosen * 45

Event: Gamepad: On gamepad 0 Left shoulder button released
  Action: System: Set layer "Wheel" Invisible
  Action: Functions: Call EquipWeapon (Chosen)
```

Weapon 0 is on the right and the numbers go clockwise. You can slow the game down while the wheel is open, but not to 0, or the pointer can't move. The pointer slows down with the game. At time scale 0.2, give `WheelPointer` 5 times the **Max Speed** and 25 times the **Acceleration** to make it feel the same as before.

### 19. A pet that follows the player

**Scenario:** A floating friend trails behind the player, keeps some distance and slides along walls. Set **Use Controls** off and **Max Speed** to 220.

```
Event: System: distance(Pet.X, Pet.Y, Player.X, Player.Y) > 80
  Action: Pet: Follow (Player.X, Player.Y) with smoothing 0.9

Event: System: Pet.VirtualCursor.VelocityX < 0
  Action: Pet: Set mirrored

Event: System: Pet.VirtualCursor.VelocityX > 0
  Action: Pet: Set not mirrored

Event: System: distance(Pet.X, Pet.Y, Player.X, Player.Y) > 600
  Action: Pet: Set position to (Player.X, Player.Y)
```

It goes straight for the player and does not find a way around large walls. The last event brings it back if it gets stuck.

### 20. Brick breaker

**Scenario:** A ball bounces off a paddle, walls and bricks. The paddle, the walls and the bricks have the Solid behavior. On the ball, set **Use Controls** off, **Bounce** to *Solids and edges* and **Deceleration** to 0.

```
Event: System: On start of layout
  Action: Ball: Set velocity to (210, -260)

Event: Ball: On hit solid
  Condition: Brick: Pick by unique ID Ball.VirtualCursor.SolidUID
  Action: Brick: Destroy
  Action: System: Add 10 to Score

Event: Ball: On hit bottom edge
  Action: System: Subtract 1 from Lives
  Action: Ball: Set position to (Paddle.X, Paddle.Y - 40)
```

If `SolidUID` belongs to the paddle, no brick is picked and the event does nothing.

### 21. Tutorial hand

**Scenario:** A hand shows the player what to do: it glides to the button, clicks it, then gives the cursor back.

```
Event: Function ShowHow
  Action: Cursor: Let other behaviors move the object
  Action: Cursor: Tween "toButton" property Position to (BuildButton.X, BuildButton.Y) in 1 seconds

Event: Cursor: On Tween "toButton" finished
  Action: Cursor: Click button "interact"
  Action: System: Wait 0.5 seconds
  Action: Cursor: Let Virtual Cursor move the object
```

Don't use **Set ignoring input** here. It would ignore the simulated click as well.

### 22. Two players, two cursors

**Scenario:** Couch co-op. Place two instances of `Cursor`: player 1 with Controls *WASD*, player 2 with Controls *Gamepad*. Give each a `player` number. Leave out the mouse and touch events here, because they would move both cursors.

```
Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over Coin
  Condition: Coin: Pick by unique ID Cursor.VirtualCursor.HoveredUID
  Action: Coin: Destroy
    Condition: Cursor: player = 1
      Action: System: Add 1 to Score1
    Condition: Cursor: player = 2
      Action: System: Add 1 to Score2
```

The trigger picks the cursor that was pressed, so one event works for both. Don't give both a keyboard option, because Enter and Space press the button of every cursor that uses the keyboard. For conditions that aren't triggers, add **System: For each Cursor** first.

### 23. Pause menu without freezing the cursor

**Scenario:** The game stops while the pause menu is open, but the player still needs the cursor to choose Continue.

The keys, the stick and smoothing move in game time, so they stop at time scale 0. Stop the game objects, not the whole game:

```
Event: Function Pause
  Action: System: Set Enemy time scale to 0
  Action: System: Set Bullet time scale to 0
  Action: System: Set Player time scale to 0
  Action: System: Set layer "Pause" Visible

Event: Function Continue
  Action: System: Restore Enemy time scale
  Action: System: Restore Bullet time scale
  Action: System: Restore Player time scale
  Action: System: Set layer "Pause" Invisible
```

Put the game objects in a family to need only one action. If one of them uses Virtual Cursor itself, such as a pet, stop it with **Set enabled**, because the behavior doesn't look at the time scale of its object. Follow position with smoothing 0 does work at time scale 0, so a game that is played only with the mouse can use **Set time scale**.

### 24. Load a game in the middle of a drag

**Scenario:** The game can be saved at any time, also while the player drags something or a cutscene runs.

```
Event: Function SetUpCursor
  Action: Cursor: Add Socket as snap target
  Action: Cursor: Keep inside Board with margin 8
  Action: System: Set DraggedUID to -1

Event: System: On start of layout
  Action: Functions: Call SetUpCursor

Event: System: On load complete
  Action: Functions: Call SetUpCursor
```

After loading, the behavior lets go of its buttons and takes back control. Your own variables, such as `DraggedUID`, are loaded as they were saved, so reset them too.

### 25. Volume slider

**Scenario:** A knob slides along a line and sets the volume. `Knob` has the behavior with **Use Controls** off.

```
Event: System: On start of layout
  Action: Knob: Keep in rectangle (Track.BBoxLeft, Track.Y) to (Track.BBoxRight, Track.Y)

Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over Knob
  Action: System: Set Holding to True

Event: System: Is Holding
  Action: Knob: Follow (Cursor.X, Cursor.Y) with smoothing 0
  Action: System: Set Volume to (Knob.X - Track.BBoxLeft) / Track.Width
  Action: Audio: Set master volume to 20 * log10(max(Volume, 0.001)) dB

Event: Cursor: On button "interact" released
  Action: System: Set Holding to False
```

A rectangle with the same top and bottom leaves only a line to move on.

### 26. Hold to defuse

**Scenario:** Keep the cursor on the bomb and hold the button for 3 seconds. Letting go or sliding off starts over.

```
Event: Cursor: Button "interact" is down
  Condition: Cursor: Is over Bomb
  Action: System: Add dt / 3 to Progress

Event: System: Else
  Action: System: Set Progress to 0

Event: System: Every tick
  Action: ProgressBar: Set width to 200 * min(Progress, 1)

Event: System: Progress ≥ 1
  Condition: System: Trigger once while true
  Action: Functions: Call Defused
```

### 27. Torch in a dark room

**Scenario:** A light follows the cursor slowly, and hidden things only show inside its beam.

```
Event: System: Every tick
  Action: Light: Follow (Cursor.X, Cursor.Y) with smoothing 0.8
  Action: Clue: Set opacity to 0

Event: Light: Is overlapping Clue
  Action: Clue: Set opacity to 100 - distance(Light.X, Light.Y, Clue.X, Clue.Y) / 2

Event: Cursor: On button "interact" pressed
  Condition: Cursor: Is over Clue
  Condition: Clue: Pick by unique ID Cursor.VirtualCursor.HoveredUID
  Condition: Clue: Is overlapping Light
  Action: Functions: Call FoundClue (Clue.UID)
```

Construct's own overlap check picks every clue in the beam. **Is over object** is used for the press, where only the front one counts. `Light` has the behavior with **Use Controls** off and a high **Max Speed**.

### 28. Homing missile

**Scenario:** A missile curves to the nearest enemy, but can miss. `Missile` has the behavior with **Use Controls** off, **Deceleration** 0, **Max Speed** 420 and **Bound To Layout** off.

```
Event: Missile: On created
  Action: Missile: Set velocity to (cos(Player.Angle) * 420, sin(Player.Angle) * 420)
  Action: Missile: Add Enemy as snap target
  Action: Missile: Set snapping to Pull when near, distance 300, strength 0.8

Event: Missile: Is moving
  Action: Missile: Set angle to Missile.VirtualCursor.MovingAngle

Event: Missile: On collision with Enemy
  Action: Enemy: Destroy
  Action: Missile: Destroy

Event: Missile: Is outside layout
  Action: Missile: Destroy
```

A lower strength makes wider curves. Destroyed enemies are forgotten by themselves, and the missile looks for the next one. It only knows the enemies that exist when it is fired. For later ones, use **Add snap target** on the missiles in *Enemy: On created*.

### Other game use cases

**Point-and-click adventure.** One cursor explores the room with mouse, touch or stick. Is over object shows the name of what is below it, and a second button named `"inspect"` looks at things without using them.

**Hidden object game.** Leave snapping off so the cursor doesn't give anything away, and use a slow, heavy cursor feel on gamepad. A hint button can Tween the cursor to an object with Set moved by.

**Visual novel.** Snap the cursor to the choices so gamepad players reach them with one flick. Use Set ignoring input during animations, so nobody skips a scene by accident.

**Real-time strategy.** The cursor selects with a box, gives orders with a second button and scrolls the map at the edge. Turn snapping on for gamepad players, with units as targets.

**Turn-based tactics.** A tile marker follows the cursor in steps while the cursor stays smooth. Set bounds to object keeps it on the board.

**Tower defense.** Build spots are snap targets, so placing towers is quick with a stick. Remove a spot as target when a tower stands on it.

**City builder.** Drag to lay roads with Is button down, and use Follow position with smoothing 0 so tiles are filled exactly where the player points.

**Farming and life sim.** The cursor shows which tile the tool will hit, kept in a circle around the player, so far-away tiles are out of reach.

**Card game.** Cards lift under the cursor, are dragged to the table and fly back when dropped in the wrong place. HoveredUID always gives the top card of the hand.

**Match-3 and puzzle.** Snap when near moves the cursor from gem to gem. Press on one gem and release on its neighbor to swap them.

**Jigsaw puzzle.** Drag a piece, and add its right place as the only snap target while it is held. The cursor clicks into place when it is close enough.

**Physics puzzle.** A cursor with smoothing pulls a Physics object that is joined to it. Solids stop the cursor, so pieces can't be dragged through walls.

**Twin-stick shooter.** The crosshair is a cursor in a circle around the player, moved by the right stick and springing back when it is released.

**First-person style shooting gallery.** A heavy crosshair with low acceleration feels like a real gun. Add a little pull toward targets on easy mode.

**Light gun arcade.** Two players, two crosshairs, each with its own controls. One On button pressed event handles both shots.

**Bullet hell.** The player's ship is the cursor, with 8 directions and very high deceleration. A second button held down lowers the max speed for tight gaps.

**Top-down dungeon crawler.** Doors and chests are found with Is over object, and Set bounds to circle around object limits how far the player can reach.

**Platformer.** Use the cursor to aim a grappling hook with pull toward anchor points, or to paint platforms the hero walks on.

**Stealth game.** Guards' lights are cursors that follow patrol points with heavy smoothing and slide along walls. On hit edge turns a searchlight around.

**Racing and driving.** A steering wheel on a ring returns to straight ahead by itself, and a gear stick is a handle in a small rectangle.

**Flight and space.** A flight stick is a circle with min 0. CirclePull gives how hard the ship turns, CircleAngle the direction.

**Fishing game.** The bobber is pulled by the fish with Set velocity, and the reel counts turns. Turning too fast can snap the line, using the change in CircleTurns.

**Cooking game.** Stir a pot by going around it and count turns, chop by moving through ingredients, and drag plates to customers.

**Surgery and repair sim.** A steady hand is the challenge. Walls are the edges of the wound or the circuit, and On hit solid costs time.

**Lock picking and heist.** Dials for safes, a pick on a ring that shakes near the right angle, and a laser maze where the cursor must not touch the beams.

**Rhythm game.** Follow a moving note with the cursor and score how close it stays with `distance(...)`. For spinners, count CircleTurns until the time is up.

**Golf, pool and curling.** Pull back like a slingshot for direction and power. Use the same behavior on the ball, with low deceleration and bounce off solids.

**Pinball and brick breaker.** The ball uses Bounce with deceleration 0, and gets a small push with Set velocity from bumpers.

**Drawing and coloring.** Is button down leaves paint every tick, Set bounds to object keeps the brush on the paper, and smoothing makes lines look calm.

**Music and synth toys.** Every knob is a handle on a ring and every fader a handle on a line. Several can be used at once with several cursors.

**Map and level select.** The cursor slides over a big map, and unlocked levels are snap targets. On snapped shows the level's name and stars.

**Shop and inventory screens.** The same cursor works in every window. Set bounds to object keeps it inside the open window, so it can't click the game behind it.

**Party game.** Up to four cursors on one screen, each with its own color. Simulate joystick gives players 2, 3 and 4 their own gamepads.

**Educational game for kids.** Big hover areas with Collision shape, strong snapping for the mouse, slow movement, and letters that are traced inside solid outlines.

**Idle and clicker.** One cursor for the player, and bought helpers that are cursors too. They follow coins with smoothing and collect them with their own button.

**Accessibility options.** Give players a choice of cursor speed, snapping strength and size, and let one-handed players use only the stick and A.

---

## 18. Working with ButtonKit, Menu Navigator, UIDirector and Flourish Cue

Virtual Cursor works on its own. If you also use one of these addons, they find the cursor by themselves. There is nothing to connect.

| Addon | What you get |
|---|---|
| **ButtonKit** | Buttons treat the cursor like a mouse. They show their hover and pressed looks, and pressing the cursor's button clicks them |
| **Menu Navigator** (called UIForge before version 1.4) | While the cursor is on, the stick, arrows and confirm belong to it. The D-pad and Tab still jump from button to button, and take the cursor along |
| **UIDirector** | Buttons on a hidden or inactive screen ignore the cursor. While a layer slides, UIDirector moves the cursor with it and gives it back |
| **Flourish Cue** | The cursor can press buttons once they have opened |

### Pattern 1: click ButtonKit buttons

Set **Controls** to one that also presses. That's the whole setup:

```
Event: PlayButton: On clicked
  Action: System: Go to layout "Level 1"
  // mouse, touch, and the cursor with keys, stick or your own input
```

Any button name of the cursor clicks, also with **Simulate button**:

```
Event: Keyboard: On E pressed
  Action: Cursor: Click button "interact"
```

### Pattern 2: a pointer on the map, normal menus elsewhere

With Menu Navigator, turn the cursor on only where a pointer helps. In other menus the stick moves from button to button again.

```
Event: MenuNavigator: On menu changed
  Condition: MenuNavigator: "WorldMap" is the current menu
    Action: Cursor: Set enabled True
    Action: Cursor: Set visible
  Condition: System: Else
    Action: Cursor: Set enabled False
    Action: Cursor: Set invisible
```

### Pattern 3: magnetic buttons

Buttons can be snap targets too, so the cursor lands in the middle of them:

```
Event: System: On start of layout
  Action: Cursor: Add ShopButton as snap target
  Action: Cursor: Set snapping to Snap when near, distance 90, strength 0.4
```

### Pattern 4: a pause pop-up that stops the game

UIDirector can set the game time scale to 0 while a pop-up is open. Menu Navigator ignores the time scale, but the cursor does not, so its keys and stick stop. Turn the cursor off for that pop-up and let Menu Navigator handle it:

```
Event: UIDirector: On "Pause" opened
  Action: Cursor: Set enabled False

Event: UIDirector: On "Pause" closed
  Action: Cursor: Set enabled True
```

### Making your own addon or script cooperate

A script that wants to move an object with this behavior can check and use the same handover as **Set moved by**:

```js
const cursor = inst.behaviors.VirtualCursor;

cursor.SetPositionControl(1);            // let something else move it
inst.x = 200;
cursor.SetPositionControl(0);            // give it back
```

---

## 19. C3 Debugger

Preview with **Debug layout**, choose the cursor object in the debugger, and look for the section with the name of the behavior. Values marked *yes* can be changed while the game runs.

| Field | Can be changed | What it shows |
|---|---|---|
| **Enabled** | Yes | Whether the cursor is on |
| **OwnsPosition** | Yes | Off while other behaviors move the object, see Set moved by |
| **DefaultControls** | Yes | Whether the built-in controls are on |
| **DirectionMode** | No | The directions it can move in |
| **AllowSliding** | Yes | Whether it slides along solids |
| **MaxSpeed**, **Acceleration**, **Deceleration** | Yes | The movement settings. Change them here until it feels right, then copy them to the Properties Bar |
| **Speed**, **VelocityX**, **VelocityY** | No | How fast it moves now |
| **AxisX**, **AxisY** | No | Input of the built-in controls. Both 0 while you hold a key means the controls are off or an object is missing |
| **LastPressed**, **LastReleased** | No | The name of the button that was pressed or released last |
| **Snapping** | No | How it snaps, or off |
| **SnapTargets** | No | How many snap targets it knows. 0 means Add snap target didn't run |
| **CircularConstraint** | No | Whether it is kept in a circle |
| **Rotation** | No | Degrees turned around the circle. 360 is one turn of `CircleTurns` |
| **CircularReturn** | No | Strength of the circle spring back, or off |

---

## 20. Scripting

### Getting the behavior

```js
const inst   = runtime.objects.Cursor.getFirstInstance();
const cursor = inst.behaviors.VirtualCursor;
```

`VirtualCursor` is the name of the behavior on your object, not the addon ID. If you renamed it, use the new name.

### Calling actions, conditions and expressions

Everything in the reference sections can be called from a script, except triggers. The function you call is the same one the event sheet runs, not a copy or a wrapper, so a call has exactly the same effect and fires the same triggers.

- Parameters come in the same order as in the event sheet.
- Choices from a list are **numbers, counting from 0**.
- Object parameters take the object type, such as `runtime.objects.Gem`. All of its instances are used.
- Some names differ from the event sheet, because older projects depend on them. The table below has all of them.

```js
cursor.FollowPosition(400, 300, 0.5);
cursor.SimulateButton("interact", 0);        // 0 = click, 1 = press, 2 = release
cursor.SetSnapping(2, 120, 0.5);             // 2 = snap when near
cursor.AddHomingTarget(runtime.objects.Gem); // Add snap target

if (cursor.IsHovering(runtime.objects.Gem)) {
  const gem = runtime.getInstanceByUid(cursor.HoveredUID());
  gem.opacity = 0.5;
}

console.log(cursor.Speed(), cursor.BoundsEdge("right"), cursor.CircleTurns());
```

| Action or condition | In scripts | Numbers for the choices |
|---|---|---|
| Follow position | `FollowPosition(x, y, smoothing)` |  |
| Simulate joystick | `SimulateAxis(x, y)` |  |
| Simulate control | `SimulateControl(direction)` | 0 = Up, 1 = Down, 2 = Left, 3 = Right |
| Simulate button | `SimulateButton(button, state)` | 0 = Click, 1 = Press, 2 = Release |
| Set acceleration | `SetAcceleration(rate)` |  |
| Set deceleration | `SetDeceleration(rate)` |  |
| Set directions | `SetDirectionMode(mode)` | 0 = Up & Down, 1 = Left & Right, 2 = 4 Directions, 3 = 8 Directions |
| Set max speed | `SetMaxSpeed(speed)` |  |
| Set velocity | `SetVelocity(velX, velY)` |  |
| Add snap target | `AddHomingTarget(objectType)` |  |
| Remove all snap targets | `ClearHomingTargets()` |  |
| Remove snap target | `RemoveHomingTarget(objectType)` |  |
| Set snapping | `SetSnapping(mode, distance, strength)` | 0 = Off, 1 = Pull when near, 2 = Snap when near, 3 = Snap when touching |
| Set hover detection | `SetHoverMode(mode)` | 0 = Origin, 1 = Collision shape |
| Add solid | `AddSolid(objectType)` |  |
| Remove all solids | `ClearSolids()` |  |
| Remove solid | `RemoveSolid(objectType)` |  |
| Set bounce | `SetBounce(mode)` | 0 = nothing, 1 = solids, 2 = edges, 3 = solids and edges |
| Set solid collisions | `SetSolidCollisions(mode)` | 0 = Slide along, 1 = Stop, 2 = Off |
| Reset circle turns | `ResetCircularRotation()` |  |
| Set bounds | `SetBounds(bounds)` | 0 = Layout, 1 = None |
| Set bounds to object | `SetBoundsToObject(objectType, margin)` |  |
| Set bounds to rectangle | `SetBoundsToRectangle(left, top, right, bottom)` |  |
| Set bounds to circle | `SetCircularConstraint(cx, cy, minRadius, maxRadius)` |  |
| Set bounds to circle around object | `SetCircularConstraintToObject(objectType, minRadius, maxRadius)` |  |
| Set circle spring back | `SetCircularReturn(strength, homeAngle)` |  |
| Set enabled | `SetEnabled(enabled)` |  |
| Set ignoring input | `SetIgnoringInput(state)` | 0 = Enabled, 1 = Disabled |
| Set controls | `SetPlayerControls(controls)` | 0 = None, 1 = Arrow keys + WASD + Gamepad, 2 = Arrow keys + Gamepad, 3 = WASD + Gamepad, 4 = Gamepad, 5 = WASD, 6 = Arrow keys (move only) |
| Set moved by | `SetPositionControl(owner)` | 0 = Virtual Cursor, 1 = other behaviors |
| Is button down | `IsInteractHeld(interactId)` |  |
| Is moving | `IsMoving()` |  |
| Is near snap target | `IsInHomingRange()` |  |
| Is over object | `IsHovering(objectType)` |  |
| Is blocked by solid | `IsBlocked()` |  |
| Is moved by cursor | `HasPositionControl()` |  |
| Is enabled | `IsEnabled()` |  |
| Is ignoring input | `IsIgnoringInput()` |  |

Expressions keep their names: `Acceleration()`, `AxisX()`, `AxisY()`, `Deceleration()`, `MaxSpeed()`, `MovingAngle()`, `Speed()`, `VelocityX()`, `VelocityY()`, `SnapTargetDistance()`, `SnapTargetUID()`, `HoveredUID()`, `SolidUID()`, `BoundsEdge()`, `BoundsObjectUID()`, `CircleAngle()`, `CircleDistance()`, `CirclePull()`, `CircleTurns()`.

### Listening to triggers

Use `on` and `off` of the behavior. The usual `addEventListener` does not receive these triggers.

```js
const onPress = () => console.log("pressed");

cursor.on("OnInteractPressed", onPress);
cursor.off("OnInteractPressed", onPress);

// only once
cursor.on("OnSnapped", () => console.log("first snap"), { once: true });

// only for one button, or one edge (1 = left, 2 = right, 3 = top, 4 = bottom)
cursor.on("OnInteractPressed", () => console.log("inspect"), { params: ["inspect"] });
cursor.on("OnEdgeHit", () => console.log("left edge"), { params: [1] });
```

| Trigger | Name in scripts |
|---|---|
| On button pressed, On button released | `OnInteractPressed`, `OnInteractReleased` |
| On snapped | `OnSnapped` |
| On near snap target, On no longer near snap target | `OnHomingTargetEntered`, `OnHomingTargetExited` |
| On hit solid, On bounce | `OnSolidHit`, `OnBounce` |
| On hit edge | `OnEdgeHit`, with 0 any, 1 left, 2 right, 3 top, 4 bottom, 5 circle outer, 6 circle inner |

A callback gets no arguments. Read what you need inside it, such as `cursor.SnapTargetUID()`:

```js
cursor.on("OnSnapped", () => {
  const target = runtime.getInstanceByUid(cursor.SnapTargetUID());
  if (target) target.opacity = 0.5;
});
```

### Looping over cursors

```js
for (const inst of runtime.objects.Cursor.instances()) {
  inst.behaviors.VirtualCursor.SetMaxSpeed(500);
}
```

### A complete example

Press gems to collect them, and make the cursor faster with every fifth gem:

```js
runOnStartup(async runtime => {
  runtime.addEventListener("beforeprojectstart", () => {
    runtime.layout.addEventListener("afterlayoutstart", () => setUp(runtime));
  });
});

function setUp(runtime) {
  const cursor = runtime.objects.Cursor.getFirstInstance().behaviors.VirtualCursor;
  let collected = 0;

  cursor.SetPlayerControls(1);                 // arrow keys, WASD and gamepad
  cursor.AddHomingTarget(runtime.objects.Gem);
  cursor.SetSnapping(1, 90, 0.4);              // pull when near

  cursor.on("OnInteractPressed", () => {
    if (!cursor.IsHovering(runtime.objects.Gem)) return;
    runtime.getInstanceByUid(cursor.HoveredUID()).destroy();
    collected++;
    if (collected % 5 === 0) cursor.SetMaxSpeed(cursor.MaxSpeed() + 50);
  });
}
```

---

## 21. Tips and Common Mistakes

- **Always pick with HoveredUID.** Is over object doesn't pick, so without **Pick by unique ID** your action runs on every instance.
- **Pick before the next check.** Another Is over object replaces `HoveredUID`.
- **Put the origin at the tip.** Hovering, snapping, bounds and the handle of a dial all use the origin.
- **Use Follow position every tick when it has smoothing.** In On movement only, it stops as soon as the mouse does.
- **Turn Use Controls off for everything that is not the player's cursor.** Otherwise dial handles, pets and balls move with the arrow keys too.
- **Bounds before circle.** Set bounds, Set bounds to rectangle and Set bounds to object remove a circle that was set before.
- **Add new objects as targets or solids.** The Add actions only know the instances that exist when they run.
- **Release what you press.** After *Press* there has to be a *Release*. If you have only one event, use *Click*.
- **Time scale 0 stops the cursor**, except for Follow position with smoothing 0. An object time scale has no effect on this behavior. Use Set enabled to stop one cursor.
- **Your own Set position works too.** But use Follow position to move the cursor every tick, so `Speed`, `MovingAngle` and Is moving stay correct.

---

## 22. Troubleshooting

| Problem | Solution |
|---|---|
| The keys or gamepad do nothing | Add the Keyboard or Gamepad object to the project. Check **Controls** and **Use Controls** |
| It moves, but Enter or A doesn't press | *Arrow keys (move only)* only moves. Choose another option in **Controls** |
| It is over the wrong object, or just beside it | Move the origin to the tip, and put the cursor on a layer with the same scale and parallax as the objects |
| Every object reacts, not only one | Add **Pick by unique ID** with `HoveredUID` |
| It goes through walls with the mouse | Give Follow position some smoothing, such as 0.3 |
| It stops before the tip touches the wall | Make the collision polygon of the cursor smaller |
| It doesn't snap | Run **Add snap target** on start of layout. With keys or a stick, let go to snap |
| It leaves a snap target too slowly | Lower the snap strength, or raise the acceleration |
| It is beside the mouse in a scrolling layout | Give the layer of the cursor: `Mouse.X("UI")` and `Mouse.Y("UI")` |
| It lags behind the mouse | Use less smoothing, or raise **Max Speed** |
| It stopped working after a cutscene | Use **Set moved by** *Virtual Cursor*, or **Set ignoring input** *Disabled* |
| It is invisible while the mouse is used | **Hide When Using Mouse** is on. Turn it off if the cursor itself follows the mouse |
| It doesn't move in the pause menu | See [Pause menu without freezing the cursor](#23-pause-menu-without-freezing-the-cursor) |

---

## 23. Coming from an Earlier Version

Your projects keep working. In version 1.4, some actions, conditions and expressions were replaced by simpler ones. The old ones no longer appear in the list, but events that use them run as before.

| Before | Now |
|---|---|
| Simulate Direct Mouse Position, Simulate mouse, Set Position | Follow position |
| Press Interact, Release Interact, Simulate Interact | Simulate button |
| Set controls (old), Set default controls | Set controls |
| Set Homing Enabled, Mode, Radius, Strength | Set snapping, or the Snapping properties |
| On Homing Snapped, every tick | On snapped, once per snap |
| HomingTargetUID, HomingTargetDist | SnapTargetUID, SnapTargetDistance |
| Set Allow Sliding, Set Solid Collision | Set solid collisions |
| Set Constrain To Layout, Clear Circular Constraint | Set bounds |
| Set Constraint Bounds | Set bounds to rectangle |
| Set Constraint Bounds to Object, with half sizes | Set bounds to object, with a margin |
| On Layout Edge Hit, On Circular Edge Hit | On hit edge |
| ConstraintAngle, ConstraintDistance, ConstraintPull | CircleAngle, CircleDistance, CirclePull |
| ConstraintRotation, ConstraintRevolutions | CircleTurns |
| ConstraintBound, and the Constraint UIDs | BoundsEdge, BoundsObjectUID |
| CursorX, CursorY | The object's own X and Y |

Others only have a new name, such as *Set Circular Constraint*, now **Set bounds to circle**, and *Add Homing Target*, now **Add snap target**.

Four things behave differently in existing projects:

- **Walls.** Pushing straight into a wall no longer makes the cursor creep sideways, and it bounces off at the right angle. Before, this went wrong on most sides.
- **Turning controls off** while a key is held now stops the cursor. Before, it kept moving.
- **A partly tilted stick is faster.** Half a tilt now gives half of the max speed. Before, it gave about 5 percent, and even less on fast screens. If you raised the max speed to make up for that, you may want to lower it again. Keys and a fully tilted stick feel the same as before.
- **Strong snapping** no longer traps the cursor. Before, a key could not leave a target at a strength of about 0.7 or more, and a half tilted stick could not leave one at 0.5. If you used that to lock the cursor on a target, use **Set ignoring input** instead.
