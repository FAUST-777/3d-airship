# Floating Kingdom: Sky Flight Mode

This build ports the New Nautilus flight loop from `meowoof-knights` into `FAUST-777/3d-airship` (`dev`). The target is the airship game, not `sky-rift-idle`.

## Player entry

- Main navigation: **船內整備**.
- Station panel offers NPC entry points for ship parts, weapons, skill configuration, performance upgrades, training, records, and launch.
- Launch opens the source mode's depth selector. Its progression labels are adapted to flight height and sky danger.
- The existing Floating Kingdom captain editor remains authoritative. The selected captain portrait/name is shown in flight mode.

## Ported systems

- Original Nautilus modules copied under `abyss/js/`: ship catalog and 3D construction, world streaming, missile effects, 5 skill trees, skill icons, stat/upgrade model, equipment shops, combat, drones, and flight HUD.
- `js/sky-mode.js` provides the compatibility adapter for target save/currency/UI, NPC station, wooden dummy trial, captain badge, and sky terminology.
- `state.flightMode` is stored in the existing local save record; credits map to Floating Kingdom credits. Existing save records load with an empty flight-mode state.
- `abyss/js/world.js` re-colors floating islands, light, atmosphere, and water features for a brighter open-sky presentation.

## Wooden training dummy

The station's training page reads the active ship's equipment and performance values, then runs a 10-second firing estimate against a harmless wooden dummy. It grants no credits or items and does not spawn enemies.

## Local preview

Run `python3 -m http.server 8766 --bind 127.0.0.1` and visit `http://127.0.0.1:8766/`.
