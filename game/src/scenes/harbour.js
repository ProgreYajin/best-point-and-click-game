// Saltmoss Harbour's layout: where Tamsin can walk, where she arrives from each exit, and every
// hotspot on the quay (what it is called, which verb a click means, where she walks to use it).
// How the harbour looks is painted in art/harbour-painting.js.

export const harbourScene = {
  id: 'harbour',
  title: 'Saltmoss Harbour',
  walkArea: { top: 484, bottom: 590, leftTop: 30, rightTop: 1190, leftBottom: 10, rightBottom: 1260 },
  depth: { farY: 484, nearY: 590, farScale: 0.82, nearScale: 1.0 },
  spawns: {
    start: { x: 330, y: 548, facing: 1 },
    fromCottage: { x: 70, y: 540, facing: 1 },
    fromCliff: { x: 1180, y: 540, facing: -1 },
  },
  hotspots: [
    { id: 'boatsAtSea', label: 'Lanterns at sea', verb: 'look', shape: { x: 360, y: 318, w: 190, h: 42 }, walkTo: null, glint: { x: 392, y: 322 } },
    { id: 'farLighthouse', label: 'Saltmoss Light, dark', verb: 'look', shape: { x: 1060, y: 104, w: 66, h: 142 }, walkTo: null, glint: { x: 1092, y: 126 } },
    { id: 'postbox', label: 'Postbox', verb: 'use', shape: { x: 140, y: 388, w: 62, h: 118 }, walkTo: { x: 214, y: 522 }, facing: -1, glint: { x: 171, y: 398 } },
    { id: 'noticeboard', label: 'Harbour noticeboard', verb: 'read', shape: { x: 238, y: 346, w: 146, h: 146 }, walkTo: { x: 310, y: 516 }, facing: -1, glint: { x: 286, y: 384 } },
    { id: 'dinghy', label: 'Upturned dinghy', verb: 'use', shape: { x: 426, y: 452, w: 192, h: 62 }, walkTo: { x: 520, y: 540 }, facing: 1, glint: { x: 520, y: 462 } },
    { id: 'barrel', label: 'Sardine barrel', verb: 'take', shape: { x: 712, y: 430, w: 86, h: 100 }, walkTo: { x: 690, y: 548 }, facing: 1, glint: { x: 760, y: 440 } },
    { id: 'harbourLamp', label: 'Harbour lamp', verb: 'use', shape: { x: 866, y: 252, w: 48, h: 256 }, walkTo: { x: 850, y: 532 }, facing: 1, glint: { x: 890, y: 262 } },
    { id: 'laneExit', label: "Lane to the Keeper's Cottage", verb: 'exit', exitTo: { scene: 'cottage', spawn: 'fromHarbour' }, arrow: 'left', shape: { x: 0, y: 250, w: 74, h: 340 }, walkTo: { x: 26, y: 540 } },
    { id: 'cliffExit', label: 'Cliff path to the lighthouse', verb: 'exit', exitTo: { scene: 'cliff', spawn: 'fromHarbour' }, arrow: 'right', shape: { x: 1150, y: 330, w: 130, h: 260 }, walkTo: { x: 1236, y: 536 } },
  ],
};
