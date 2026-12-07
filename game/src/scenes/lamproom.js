// The Lamp Room's layout: the iron floor, the stair hatch, and every hotspot around the great
// lens. Painted in art/lamproom-painting.js.

export const lamproomScene = {
  id: 'lamproom',
  title: 'The Lamp Room',
  walkArea: { top: 490, bottom: 590, leftTop: 60, rightTop: 1220, leftBottom: 30, rightBottom: 1250 },
  depth: { farY: 490, nearY: 590, farScale: 0.9, nearScale: 1.02 },
  spawns: {
    fromCliff: { x: 250, y: 548, facing: 1 },
  },
  hotspots: [
    { id: 'seaWindow', label: 'The sea, from the top', verb: 'look', shape: { x: 1080, y: 60, w: 190, h: 370 }, walkTo: null, glint: { x: 1130, y: 340 } },
    { id: 'lightingCard', label: 'Lighting card', verb: 'read', shape: { x: 276, y: 228, w: 108, h: 124 }, walkTo: { x: 330, y: 520 }, facing: -1, glint: { x: 330, y: 240 } },
    { id: 'lens', label: 'The great lens', verb: 'look', shape: { x: 520, y: 84, w: 240, h: 290 }, walkTo: { x: 600, y: 520 }, facing: 1, glint: { x: 700, y: 120 } },
    { id: 'burner', label: (s) => (s.flag('lampLit') ? 'The burning lamp' : 'Lamp burner'), verb: 'use', shape: { x: 590, y: 220, w: 100, h: 84 }, walkTo: { x: 640, y: 516 }, facing: 1, glint: { x: 640, y: 248 } },
    { id: 'clockwork', label: 'Clockwork crank', verb: 'use', shape: { x: 862, y: 366, w: 140, h: 108 }, walkTo: { x: 880, y: 530 }, facing: 1, glint: { x: 984, y: 400 } },
    { id: 'stairsDown', label: 'Stairs down (142 steps)', verb: 'exit', exitTo: { scene: 'cliff', spawn: 'fromLighthouse' }, arrow: 'down', shape: { x: 66, y: 500, w: 210, h: 70 }, walkTo: { x: 168, y: 548 } },
  ],
};
