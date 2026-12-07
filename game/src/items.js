// Every object Tamsin can carry: its name in the strip, and what she says when she looks at it.
// What an item does lives in puzzles.js; how it looks lives in item-icons.js.

export const ITEMS = {
  letter: {
    name: 'Letter for Bram',
    look: "A blue envelope in a careful hand: 'Mr Bram Oakhollow, Keeper's Cottage.' Postmarked Port Elva, three weeks ago. The fog held the post boat up.",
  },
  twine: {
    name: 'Ball of post twine',
    look: 'Waxed twine for bundling letters. Thick, strong, and a little hairy. It would soak up anything.',
  },
  sardine: {
    name: 'Sardine',
    look: 'One sardine. Slippery, silver, and louder to the nose than a brass band.',
  },
  spectacles: {
    name: "Bram's spectacles",
    look: 'Round brass spectacles, one arm slightly pecked. They smell faintly of gull.',
  },
  key: {
    name: 'Lighthouse key',
    look: "A long iron key on a loop of red ribbon. The ribbon has a painted star on it. Marta's, I'd bet.",
  },
  oilcan: {
    name: 'Can of lamp oil',
    look: 'A dented tin of lamp oil, heavy and sloshing. Enough to burn till morning.',
  },
  wick: {
    name: 'Oil-soaked wick',
    look: 'Post twine soaked dark with lamp oil. It would make a fine wick, for one night at least.',
  },
  dampMatches: {
    name: 'Damp matches',
    look: "A tin of matches, damp as a sea sponge. They wouldn't light a birthday cake.",
  },
  matches: {
    name: 'Dry matches',
    look: 'Warm, dry and crackly from the hearth. Ready to strike.',
  },
};

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}
