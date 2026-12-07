// The story's rules: what happens when Tamsin looks at, uses, or offers an item to each hotspot,
// and which items combine in the satchel. Every puzzle is solved for a story reason:
//   the gull is bribed with a sardine from the barrel chalked "for the gulls";
//   the cabinet code is Marta's number, painted over the lighthouse door ("where the light begins");
//   Bram hands over the key only once he can read his daughter's letter;
//   the lamp is lit in Marta's order: wick (twine soaked in oil), oil, a dry flame, then the clockwork.
// Each rule returns a script (see script-runner.js); nothing here waits or draws.
import { act, goTo, say, sound } from './script-runner.js';
import { giveToBram, talkToBram } from './bram-dialogue.js';
import { itemName } from './items.js';

const T = (text) => say('tamsin', text);
const N = (text) => say('narrator', text);
const A = (text) => say('admiral', text);

const REFUSALS = [
  (item, target) => `I don't think the ${target.toLowerCase()} needs ${item.toLowerCase()}.`,
  (item) => `That's not what the ${item.toLowerCase()} is for.`,
  () => 'No. Think, Tamsin. What does this place actually need?',
  (item, target) => `${item} and ${target.toLowerCase()}? They have nothing to say to each other.`,
];

function refuse(story, itemId, targetName) {
  const n = story.bump('refusals');
  return [T(REFUSALS[n % REFUSALS.length](itemName(itemId), targetName))];
}

/** Each hotspot: look (right-click), use (left-click), and items offered to it. */
const RULES = {
  // ---------------- Harbour ----------------
  boatsAtSea: {
    look: (s) => (s.flag('lampLit')
      ? [T("They've turned for home. They can see the light!")]
      : [T('Two lanterns, way out past the harbour mouth. The Marigold and the Little Wren, feeling their way home blind.')]),
  },
  farLighthouse: {
    look: () => [T('Saltmoss Light. It should be sweeping the bay by now. Instead it is dark as a rotten tooth.')],
    use: () => [T('The cliff path on the right goes up there.')],
  },
  postbox: {
    look: () => [T('Emptied at six, like always. My satchel is empty too, except for one letter.')],
    use: () => [T("Nothing to post. Just one letter left to deliver, and that one goes by hand.")],
    items: {
      letter: () => [T("No. This one's three weeks late already. It goes to Bram's door, by hand.")],
    },
  },
  noticeboard: {
    look: (s) => {
      s.set('readNotice');
      return [
        N("'FOG WARNING. Boats due tonight: the MARIGOLD (out of Port Elva) and the LITTLE WREN. Harbourmaster.'"),
        N("Chalked underneath: 'LIGHTHOUSE DARK SINCE TUESDAY. WHERE IS BRAM??'"),
        T("Port Elva... that's where Bram's letter came from."),
      ];
    },
  },
  dinghy: {
    look: (s) => [
      N('An upturned dinghy, teal and cream. On the hull, in careful gold paint: MARTA.'),
      s.flag('askedMarta')
        ? T("Marta's boat. The same gold paint as the lintel over the lighthouse door, I'd bet.")
        : T("Whoever Marta was, somebody painted her name like they meant it."),
    ],
    use: () => [T("It has more holes than a lobster pot. Nobody's rowing anywhere in this.")],
  },
  barrel: {
    look: () => [N("Fenwick's sardine barrel. Chalked on the lid: 'FOR THE GULLS. NOT FOR CATS, MOGGINS.'")],
    use: (s) => {
      if (s.flag('fedGull')) return [T("The Admiral's had his supper. I'm not opening a gull buffet.")];
      if (s.has('sardine')) return [T('One is plenty. My satchel already smells like a trawler.')];
      return [
        act(() => s.give('sardine')),
        sound('pickup'),
        T(s.flag('knowsGull') ? 'One sardine. Admiral, your supper is served.' : 'One sardine, for the gulls. Like the sign says.'),
      ];
    },
  },
  harbourLamp: {
    look: () => [T("The harbour lamp's lit. Shame it's the wrong light: it only reaches the end of the quay.")],
    use: () => [T("It's bolted shut. And the boats need the big light, not this one.")],
    items: {
      matches: () => [T("It's already lit. Save the matches for the one that matters.")],
    },
  },

  // ---------------- Cottage ----------------
  logbook: {
    look: (s) => {
      s.set('readLogbook');
      return [
        N("Most entries just say 'Lit lamp. Fog. Tea.'"),
        N("Inside the cover, in big shaky capitals: 'CABINET = MARTA'S NUMBER. SHE PAINTED IT WHERE THE LIGHT BEGINS. (YOU WILL FORGET, YOU OLD FOOL.)'"),
        T(s.flag('sawLintel') ? 'Where the light begins... the lighthouse door! 142!' : 'Where the light begins... the lighthouse itself?'),
      ];
    },
  },
  cabinet: {
    look: (s) => {
      if (!s.flag('cabinetOpen')) return [T("A sturdy cabinet with a brass three-wheel lock. 'LAMP OIL' is burned into the wood.")];
      if (!s.flag('tookOil')) return [T("A tin of lamp oil, right at the front.")];
      return [T('Spare lamp mantles, a tin of buttons, and a great deal of dust.')];
    },
    use: (s, world) => {
      if (!s.flag('cabinetOpen')) return [act(() => world.openCodeLock())];
      if (!s.flag('tookOil')) {
        return [act(() => {
          s.set('tookOil');
          s.give('oilcan');
        }), sound('pickup'), T('Lamp oil. Heavy and sloshing. Enough to burn till morning.')];
      }
      return [T("Nothing else in here I need. Unless the lighthouse runs on buttons.")];
    },
    items: {
      key: () => [T('Wrong sort of lock. This one wants numbers, not keys.')],
    },
  },
  window: {
    look: () => [T('Through the fog: the lighthouse, dark against the stars. Somewhere past it, two boats.')],
  },
  portrait: {
    look: (s) => {
      const n = s.bump('portraitLooks');
      if (n === 1) {
        return [
          N('A woman in a paint-spattered smock, grinning on the lighthouse gallery with a brush in her hand.'),
          T("Signed 'M.' in the corner. The same 'M' that's on half the signs in Saltmoss."),
        ];
      }
      if (n === 2) return [T('She painted herself at the very top of the tower. As if she was keeping the light company.')];
      return [T("Every time I look, I find another splash of paint on her smock. She didn't care about smocks.")];
    },
  },
  matchTin: {
    look: () => [T('A tin of matches on the mantel, beside a rack of pipes.')],
    use: (s) => [
      act(() => {
        s.set('tookMatches');
        s.give('dampMatches');
      }),
      sound('pickup'),
      T('A tin of matches... damp. Of course they are. Everything in Saltmoss is damp.'),
    ],
  },
  hearth: {
    look: () => [T('A good fire. The only warm thing in Saltmoss tonight.')],
    use: () => [T("Lovely. But I didn't come here to toast my toes.")],
    items: {
      dampMatches: (s) => [
        act(() => s.set('matchesDrying')),
        T('I hold the tin close to the grate and count to thirty...'),
        sound('sizzle'),
        act(() => {
          s.set('matchesDrying', false);
          s.set('matchesDried');
          s.transform('dampMatches', 'matches');
        }),
        T('Dry, warm and crackly. Ready to strike.'),
        ...(s.flag('metBram') ? [say('bram', "Ha. Clever. Don't burn my house down while you're at it.")] : []),
      ],
      twine: () => [T('Twine burns. But I need it burning at the top of the lighthouse, not in here.')],
      wick: () => [T("Not here! This wick is for Marta's lamp.")],
      sardine: () => [T("Grilled sardine? Tempting. But it's promised to a gull.")],
    },
  },
  cat: {
    look: () => [T('Moggins. Ginger, enormous, and of the firm opinion that every fish in Saltmoss belongs to him.')],
    use: () => [T('Moggins accepts exactly one scritch.'), N('Prrrrp.')],
    items: {
      sardine: () => [T("His eyes go round as saucers. Sorry, Moggins. This one's promised to an admiral.")],
    },
  },
  bram: {
    look: (s) => (s.flag('bramHasSpectacles')
      ? [T('Bram, spectacles on, squinting at the world as if it owes him rent.')]
      : [T('Bram Oakhollow, keeper of the Saltmoss Light. A cloud of beard, a mustard hat, and eyes screwed up against a world gone blurry.')]),
    use: (s) => talkToBram(s),
  },

  // ---------------- Clifftop ----------------
  lampRoomOutside: {
    look: (s) => (s.flag('lampLit') ? [T('Burning bright at last.')] : [T('The lamp room, a hundred-and-something steps up. Dark as a closed eye.')]),
  },
  bench: {
    look: (s) => [
      N("A brass plaque on the bench: 'FOR MARTA, WHO KEPT THE LIGHT WITH ME.'"),
      s.flag('knowsGull') ? T('So this is where the Admiral nicked Bram\'s spectacles.') : T('A good spot to watch the boats come in.'),
    ],
    use: () => [T("I'll sit down when the light's lit.")],
  },
  lintel: {
    look: (s) => {
      s.set('sawLintel');
      return [
        N("Painted in faded gold over the door: '142 STEPS TO THE STARS', a little star, and an 'M'."),
        s.flag('readLogbook') || s.flag('askedMarta')
          ? T("Marta's number, painted where the light begins. One, four, two!")
          : T('Somebody counted every single step. That is either love or insomnia.'),
      ];
    },
  },
  lighthouseDoor: {
    look: () => [T('The lighthouse door. Teal paint, iron studs, and one stubborn lock.')],
    use: (s) => {
      if (s.has('key')) return unlockLighthouse(s);
      return [T("Locked. Solid oak and iron. Bram must have the key.")];
    },
    items: {
      key: (s) => unlockLighthouse(s),
    },
  },
  telescope: {
    look: () => [T("A brass telescope. 'ONE PENNY', but the coin slot was jammed open years ago.")],
    use: (s) => [
      N('I wipe the fog off the eyepiece and look out to sea...'),
      s.flag('knowsLisbet')
        ? T("Two lanterns past the rocks, drifting the wrong way. Lisbet's on one of those. Hold on.")
        : T('Two lanterns past the rocks. The Marigold and the Little Wren, blind in the fog.'),
    ],
  },
  admiral: {
    look: (s) => {
      s.set('sawSpectacles');
      return [
        T('A herring gull in a folded paper hat, sitting on a nest of driftwood like it is a throne.'),
        T('Something under him glints. Brass. Round. Two of them.'),
      ];
    },
    use: () => [
      A('KYAAARK.'),
      T("Evening. I'm the post. Have you got something that belongs to Bram?"),
      A('Kyak. Kyak kyak.'),
      T("I'll take that as a no."),
    ],
    items: {
      sardine: (s) => [
        T('Admiral? Fancy a trade?'),
        act(() => {
          s.takeAway('sardine');
          s.set('fedGull');
          s.set('gullFledAt', s.clock());
        }),
        sound('gull'),
        A('KYAAAAARK!!'),
        T('Off he goes with his bribe... and he has left his treasure behind.'),
      ],
      letter: () => [T("He'd only sit on it.")],
    },
    refuse: () => [T("The Admiral eyes it, then eyes me. He isn't interested in anything that isn't a fish.")],
  },
  nest: {
    look: (s) => {
      if (s.flagValue('gullFledAt') == null) return [T("Driftwood, rope ends, a bottle cap... and a pair of round brass spectacles. The Admiral's sitting right on them.")];
      if (!s.flag('tookSpectacles')) return [T("Bram's spectacles, unguarded at last.")];
      return [T('A gull treasure heap, one pair of spectacles lighter.')];
    },
    use: (s) => {
      if (s.flagValue('gullFledAt') == null) return [A('KYARK!'), sound('peck'), T("Ow! He pecked my knuckles like I owe him money. He won't budge off his treasure.")];
      if (s.flag('tookSpectacles')) return [T('Nothing else in there but bottle caps and pride.')];
      return [
        act(() => {
          s.set('tookSpectacles');
          s.give('spectacles');
        }),
        sound('pickup'),
        T("Bram's spectacles. Slightly pecked, slightly fishy, entirely his."),
      ];
    },
  },

  // ---------------- Lamp room ----------------
  seaWindow: {
    look: (s) => (s.flag('lampLit')
      ? [T('The two lanterns have turned. They are coming in!')]
      : [T('Two lanterns, far out past the rocks, drifting the wrong way. They can\'t see the harbour mouth.')]),
  },
  lightingCard: {
    look: () => [N("A card in Marta's hand: 'LIGHTING. 1. Wick. 2. Oil. 3. Flame. 4. Wind the clockwork. A light that does not turn is only a candle.'")],
  },
  lens: {
    look: () => [T('Hundreds of glass rings, polished every Sunday. Even dark, it catches the moon and throws it about.')],
    use: () => [T('It turns on the clockwork. But there is nothing in it to throw yet.')],
  },
  burner: {
    look: (s) => [T(burnerState(s))],
    use: (s) => [T(burnerState(s))],
    items: {
      twine: () => [T('Dry twine would flare up and die. It needs soaking in oil first.')],
      wick: (s) => [
        act(() => {
          s.takeAway('wick');
          s.set('wickIn');
        }),
        sound('pickup'),
        T('I thread the oily twine down through the burner. Snug as a letter in a box.'),
      ],
      oilcan: (s) => {
        if (!s.flag('wickIn')) return [T("Wick first, says Marta's card. The old stub would only drink the oil.")];
        return [
          act(() => {
            s.takeAway('oilcan');
            s.set('oilPoured');
          }),
          sound('pour'),
          T('Glug, glug, glug. The font is full.'),
        ];
      },
      dampMatches: () => [sound('fizzle'), T("Fssst. Nothing. They're too damp to strike.")],
      matches: (s) => {
        if (!s.flag('wickIn') || !s.flag('oilPoured')) return [T('Nothing to light yet. Wick and oil first.')];
        return [
          act(() => {
            s.takeAway('matches');
            s.set('lampLit');
          }),
          sound('flame'),
          T('Strike... and catch!'),
          N('The flame climbs the wick, and the great lens drinks it in and throws it back a thousand times brighter.'),
          T("It's lit! But it's just glaring at one patch of fog. It has to turn."),
        ];
      },
    },
  },
  clockwork: {
    look: () => [T('A clockwork drive with a crank. It turns the lens, so the beam sweeps the bay.')],
    use: (s, world) => {
      if (!s.flag('lampLit')) return [T('No point spinning a dark light. Flame first.')];
      if (s.flag('clockWound')) return [T("It's turning. It's done.")];
      return [
        act(() => s.set('clockWound')),
        sound('crank'),
        T('Round and round... heavy as a ship\'s wheel...'),
        N('Click. Click. Click. The great lens begins to turn, and two long beams sweep out across the fog.'),
        act(() => world.startEnding()),
      ];
    },
  },
};

function burnerState(s) {
  if (s.flag('lampLit')) return 'Burning bright. Marta would be pleased.';
  if (!s.flag('wickIn')) return 'The old wick has burned to a black stub. It needs a new one.';
  if (!s.flag('oilPoured')) return 'The new wick is in. The font is bone dry.';
  return 'Wick in, oil in. It just needs a flame.';
}

function unlockLighthouse(s) {
  return [
    act(() => {
      s.takeAway('key');
      s.set('doorUnlocked');
    }),
    sound('door'),
    T('The lock turns as if it has been waiting for me.'),
    N('One hundred and forty-two steps later...'),
    goTo('lamproom', 'fromCliff'),
  ];
}

/** Right-click: look at a hotspot. */
export function lookAt(story, hotspot) {
  const rule = RULES[hotspot.id];
  if (rule && rule.look) return rule.look(story);
  return [T(`${hotspot.labelText}.`)];
}

/** Left-click: the hotspot's own action (take, open, talk, use). */
export function useHotspot(story, hotspot, world) {
  const rule = RULES[hotspot.id];
  if (rule && rule.use) return rule.use(story, world);
  if (rule && rule.look) return rule.look(story);
  return [T("I can't do much with that.")];
}

/** Offer the selected item to a hotspot. */
export function useItemOn(story, itemId, hotspot) {
  if (hotspot.id === 'bram') return giveToBram(story, itemId);
  const rule = RULES[hotspot.id];
  if (rule && rule.items && rule.items[itemId]) return rule.items[itemId](story);
  if (rule && rule.refuse) return rule.refuse(story);
  return refuse(story, itemId, hotspot.labelText);
}

/** Use one satchel item on another. Only story-sensible pairs combine. */
export function combineItems(story, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'oilcan+twine') {
    return [
      act(() => story.transform('twine', 'wick')),
      sound('pour'),
      T('I fold the twine thick and soak it in the oil. One wick, smelling of the sea and the sorting office.'),
    ];
  }
  if (pair === 'letter+spectacles') return [T('Both are for Bram. He can put the one on and read the other.')];
  if (pair === 'sardine+twine') return [T("A fishing line? I'm a postwoman, not a fisherman.")];
  if (pair === 'dampMatches+oilcan') return [T('Oil on damp matches? Now they are damp AND greasy. No.')];
  if (a === b) return [];
  return [T(`${itemName(a)} and ${itemName(b).toLowerCase()}... no. Think about what each one is for.`)];
}
