# 40k Grump

Build an army, check its points and look up units and rules. Armies are saved in the browser on your device.

```sh
npm install
npm run dev            # run it locally
npm test               # army rules and data tests
npm run lint
npm run build
```

## Update the points

```sh
npm run import:points
```

This reads the [Munitorum Field Manual](https://40k-rules.warhammer-community.com/en) and lists each unit price that changed. If the page looks wrong, or a unit has no stat file, it saves nothing and says why. Points live in `src/data/points`. Don't edit them by hand, because the next import replaces them.

## Update the stats

Edit the files in [`src/data/datasheets`](src/data/datasheets), then run `npm run check:data`.

## What gets checked

- Points, including higher prices for extra copies
- Detachment points and detachments that can't be combined
- Copies of each unit, enhancements, leaders and Warlord

Detachment restrictions and weapon combinations are not checked. Skirmish (500 points) is a house rule with half of Incursion's limits. The rules are in `src/lib/army.js`, and the short rule reminders are in `src/data/rules.js`.
