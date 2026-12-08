# Decodify Relay Mechanics

Domain language for channel-linked switches, gates, barriers, platforms, and conduits across level attempts.

## Language

**Relay Switch**:
A floor-mounted trigger in a level that activates once per attempt to supply one unit of power to its assigned channel.
_Avoid_: Button, lever, pressure plate, trigger pad, relay

**Relay Gate**:
A barrier in a level that blocks passage until its assigned channel reaches the required number of active relay switches.
_Avoid_: Door, lock, wall, barrier, laser gate

**Channel**:
A named signal link connecting one or more relay switches to one or more relay targets within an attempt.
_Avoid_: Color, frequency, group, tag, signal, id

**Attempt**:
A single playable run through a level from start or restart until completion, failure, or reset.
_Avoid_: Session, life, try, run, game

**Capacitor Switch**:
A timed relay switch whose power contribution expires after a set interval unless its channel has already been latched open.
_Avoid_: Timer switch, countdown pad, temporary switch, decay relay

**Relay Platform**:
A moving platform that remains docked and inactive until its assigned channel reaches the required count of active relay switches.
_Avoid_: Powered lift, gate elevator, switch bridge, channel mover

**Relay Barrier**:
A lethal energy hazard spanning a passage that stays active until its assigned channel reaches the required count of active relay switches.
_Avoid_: Laser wall, electric fence, force field, hazard gate

**Signal Conduit**:
A visual circuit path behind level tiles that connects switches to their channel targets and carries energy pulses upon activation.
_Avoid_: Wire, cable, power line, pipe, trace
