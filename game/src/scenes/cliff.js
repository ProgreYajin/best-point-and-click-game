// The Clifftop's layout: the grass Tamsin can walk on, the path and the lighthouse door, and every
// hotspot under the tower, the Admiral included. Painted in art/cliff-painting.js.

export const cliffScene = {
  id: 'cliff',
  title: 'The Clifftop',
  walkArea: { top: 494, bottom: 590, leftTop: 30, rightTop: 980, leftBottom: 10, rightBottom: 990 },
  depth: { farY: 494, nearY: 590, farScale: 0.84, nearScale: 1.0 },
  spawns: {
    fromHarbour: { x: 60, y: 552, facing: 1 },
    fromLighthouse: { x: 640, y: 512, facing: 1 },
  },
  hotspots: [
    { id: 'lampRoomOutside', label: 'The dark lamp room', verb: 'look', shape: { x: 580, y: 30, w: 120, h: 120 }, walkTo: null, glint: { x: 640, y: 112 } },
    { id: 'pathDown', label: 'Path down to the harbour', verb: 'exit', exitTo: { scene: 'harbour', spawn: 'fromCliff' }, arrow: 'left', shape: { x: 0, y: 420, w: 74, h: 180 }, walkTo: { x: 22, y: 548 } },
    { id: 'bench', label: "Bram's bench", verb: 'use', shape: { x: 244, y: 456, w: 156, h: 74 }, walkTo: { x: 330, y: 546 }, facing: -1, glint: { x: 322, y: 470 } },
    { id: 'lintel', label: 'Painted lintel', verb: 'read', shape: { x: 574, y: 346, w: 132, h: 44 }, walkTo: { x: 640, y: 504 }, facing: -1, glint: { x: 700, y: 352 } },
    {
      id: 'lighthouseDoor', label: (s) => (s.flag('doorUnlocked') ? 'Stairs up to the lamp room' : 'Lighthouse door'),
      verb: (s) => (s.flag('doorUnlocked') ? 'exit' : 'open'), arrow: 'up',
      exitTo: { scene: 'lamproom', spawn: 'fromCliff' },
      shape: { x: 602, y: 392, w: 76, h: 86 }, walkTo: { x: 640, y: 500 }, facing: -1, glint: { x: 640, y: 412 },
    },
    { id: 'telescope', label: 'Coin telescope', verb: 'use', shape: { x: 834, y: 420, w: 72, h: 100 }, walkTo: { x: 830, y: 540 }, facing: 1, glint: { x: 876, y: 432 } },
    { id: 'admiral', label: 'The Admiral (a gull)', verb: 'talk', shape: { x: 1010, y: 378, w: 124, h: 76 }, walkTo: { x: 966, y: 540 }, facing: 1, glint: { x: 1094, y: 386 }, visible: (s) => s.flagValue('gullFledAt') == null },
    { id: 'nest', label: (s) => (s.flagValue('gullFledAt') != null && !s.flag('tookSpectacles') ? "Bram's spectacles" : 'Driftwood nest'), verb: (s) => (s.flagValue('gullFledAt') != null && !s.flag('tookSpectacles') ? 'take' : 'look'), shape: { x: 1010, y: 432, w: 112, h: 40 }, walkTo: { x: 966, y: 540 }, facing: 1, glint: { x: 1030, y: 446 } },
  ],
};
