// Which painter paints which place: the renderer looks a scene's painter up here by its id.
import { harbourPainter } from './harbour-painting.js';
import { cottagePainter } from './cottage-painting.js';
import { cliffPainter } from './cliff-painting.js';
import { lamproomPainter } from './lamproom-painting.js';

export const SCENE_PAINTERS = {
  harbour: harbourPainter,
  cottage: cottagePainter,
  cliff: cliffPainter,
  lamproom: lamproomPainter,
};
