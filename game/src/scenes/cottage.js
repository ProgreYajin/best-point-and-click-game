// The Keeper's Cottage's layout: the floor Tamsin can cross, the door she comes in by, and every
// hotspot in the room, Bram included. How the cottage looks is painted in art/cottage-painting.js.

export const cottageScene = {
  id: 'cottage',
  title: "The Keeper's Cottage",
  walkArea: { top: 488, bottom: 590, leftTop: 70, rightTop: 960, leftBottom: 40, rightBottom: 980 },
  depth: { farY: 488, nearY: 590, farScale: 0.9, nearScale: 1.02 },
  spawns: {
    fromHarbour: { x: 120, y: 540, facing: 1 },
  },
  hotspots: [
    { id: 'cottageDoor', label: 'Door to the harbour', verb: 'exit', exitTo: { scene: 'harbour', spawn: 'fromCottage' }, arrow: 'left', shape: { x: 32, y: 222, w: 128, h: 256 }, walkTo: { x: 96, y: 528 } },
    { id: 'logbook', label: "Keeper's logbook", verb: 'read', shape: { x: 196, y: 360, w: 150, h: 50 }, walkTo: { x: 268, y: 524 }, facing: -1, glint: { x: 268, y: 380 } },
    { id: 'cabinet', label: (s) => (s.flag('cabinetOpen') ? (s.flag('tookOil') ? 'Empty oil cabinet' : 'Can of lamp oil') : 'Locked oil cabinet'), verb: (s) => (s.flag('cabinetOpen') ? 'take' : 'open'), shape: { x: 374, y: 252, w: 130, h: 226 }, walkTo: { x: 440, y: 522 }, facing: -1, glint: { x: 436, y: 340 } },
    { id: 'window', label: 'Foggy window', verb: 'look', shape: { x: 522, y: 132, w: 136, h: 176 }, walkTo: null, glint: { x: 600, y: 210 } },
    { id: 'portrait', label: 'Portrait of Marta', verb: 'look', shape: { x: 756, y: 104, w: 140, h: 134 }, walkTo: null, glint: { x: 826, y: 118 } },
    { id: 'matchTin', label: 'Tin of matches', verb: 'take', shape: { x: 908, y: 212, w: 50, h: 36 }, walkTo: { x: 900, y: 524 }, facing: 1, glint: { x: 934, y: 220 }, visible: (s) => !s.flag('tookMatches') },
    { id: 'hearth', label: 'Hearth fire', verb: 'use', shape: { x: 750, y: 330, w: 152, h: 146 }, walkTo: { x: 826, y: 530 }, facing: 1, glint: { x: 826, y: 380 } },
    { id: 'cat', label: 'Moggins the cat', verb: 'use', shape: { x: 518, y: 508, w: 90, h: 44 }, walkTo: { x: 640, y: 556 }, facing: -1, glint: { x: 540, y: 512 } },
    { id: 'bram', label: 'Bram, the keeper', verb: 'talk', shape: { x: 980, y: 290, w: 160, h: 250 }, walkTo: { x: 920, y: 548 }, facing: 1, glint: { x: 1030, y: 300 } },
  ],
};
