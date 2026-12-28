# Datasheets

One file per unit, for example `orks/boyz.json`. Edit them by hand.

1. Open the unit's file and change the value. Keep the quotes.
2. Set `"checked"` to `true` once it matches the official datasheet.
3. Run `npm run check:data` in `warhammer-companion` to catch typos.

| Field | Meaning |
|---|---|
| `models` | One stat line per model type. `invuln` is `null` if there is none, and `5+*` means it only applies sometimes. |
| `ranged`, `melee` | One line per weapon profile. |
| `usedBy` | Only there when models in the unit have different stats for the same weapon. |
| `coreAbilities` | A `?` marks a number the source left out, such as `Deadly Demise ?`. |
| `abilities` | Names only. Write your own `summary`. |
| `source` | The page the numbers came from. |

Points are not stored here. They come from the Munitorum Field Manual.

The starting numbers were copied from New Recruit's public wiki on
28 December 2026. It is a community source, so check a unit before relying on it.
