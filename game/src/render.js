// Paints one frame from the session's description of it, back to front: the cached backdrop, the
// living layer (fire, fog, water), the cast sorted by depth, the foreground, the glints that mark
// what can be clicked, the dialogue, the satchel strip, overlays, the fade and the cursor.
import { STAGE_HEIGHT, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createLayer, paintGlow, paintSparkle } from './art/paint-kit.js';
import { paintCursor } from './cursor.js';
import { depthScale } from './player-walker.js';
import { paintTamsin } from './art/characters.js';
import {
  paintChoices, paintDialogueBox, paintHotspotTag, paintHoverLabel, paintInventoryStrip, paintObjectivePanel,
  paintPlacePlaque, slotRect,
} from './ui-panels.js';
import { paintEndingScreen, paintTitleCard } from './title-and-ending.js';
import { SCENE_PAINTERS } from './art/scene-painters.js';

export function createRenderer(canvas) {
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  const ctx = canvas.getContext('2d');
  const backdrops = new Map();

  function backdropFor(scene) {
    if (!backdrops.has(scene.id)) {
      const layer = createLayer(VIEW_WIDTH, STAGE_HEIGHT);
      SCENE_PAINTERS[scene.id].paintBackdrop(layer.ctx);
      backdrops.set(scene.id, layer.canvas);
    }
    return backdrops.get(scene.id);
  }

  function paintCast(frame) {
    const { scene, story, player, t } = frame;
    const cast = SCENE_PAINTERS[scene.id].actors(story, t).slice();
    cast.push({
      y: player.y,
      paint: (c) => paintTamsin(c, player.x, player.y, depthScale(scene, player.y), {
        facing: player.facing, walking: player.walking, walkPhase: player.phase, pose: player.pose, t,
        talking: story.isSpeaking('tamsin'),
      }),
    });
    cast.sort((a, b) => a.y - b.y);
    for (const actor of cast) actor.paint(ctx);
  }

  /** Glints on everything clickable; arrows at exits; a warm bloom on the one under the cursor. */
  function paintHotspotMarks(frame) {
    const { hotspots, hover, t, showAllHotspots } = frame;
    hotspots.forEach((spot, i) => {
      const hovered = hover.hotspotId === spot.id;
      if (spot.verbName === 'exit') {
        const cx = spot.shape.x + spot.shape.w / 2;
        const cy = spot.walkTo ? Math.min(spot.walkTo.y - 40, spot.shape.y + spot.shape.h - 40) : spot.shape.y + spot.shape.h / 2;
        const bounce = Math.sin(t * 3 + i) * 4;
        const dir = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[spot.arrow] ?? [1, 0];
        ctx.save();
        ctx.globalAlpha = hovered ? 1 : 0.6;
        ctx.translate(cx + dir[0] * bounce, cy + dir[1] * bounce);
        ctx.rotate(Math.atan2(dir[1], dir[0]));
        ctx.fillStyle = '#ffd889';
        ctx.strokeStyle = 'rgba(28,19,32,0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, -12);
        ctx.lineTo(6, 0);
        ctx.lineTo(-10, 12);
        ctx.lineTo(-5, 0);
        ctx.closePath();
        ctx.stroke();
        ctx.fill();
        ctx.restore();
      } else if (spot.glint) {
        const pulse = 0.45 + 0.4 * Math.max(0, Math.sin(t * 2.2 + i * 1.9));
        if (hovered) paintGlow(ctx, spot.glint.x, spot.glint.y, 46, '#ffd889', 0.55);
        paintSparkle(ctx, spot.glint.x, spot.glint.y, hovered ? 11 : 7 + pulse * 3, '#fff4cc', hovered ? 1 : pulse);
      }
      if (showAllHotspots) {
        const tagX = spot.glint ? spot.glint.x : spot.shape.x + spot.shape.w / 2;
        const tagY = spot.glint ? spot.glint.y - 6 : spot.shape.y + spot.shape.h / 2 - 30;
        paintHotspotTag(ctx, spot.labelText, tagX, tagY);
      }
    });
  }

  function paintStage(frame) {
    const { scene, story, t } = frame;
    ctx.drawImage(backdropFor(scene), 0, 0);
    const painter = SCENE_PAINTERS[scene.id];
    painter.paintLive(ctx, t, story);
    paintCast(frame);
    painter.paintFront(ctx, t, story);
    if (frame.mode === 'play') {
      paintHotspotMarks(frame);
      paintPlacePlaque(ctx, scene.title);
    }
  }

  function paintTalk(frame) {
    if (frame.choices) paintChoices(ctx, frame.choices, frame.hover.choice);
    else if (frame.line) paintDialogueBox(ctx, frame.line, frame.speakerAnchor);
  }

  function paintHoverText(frame) {
    const { hover } = frame;
    if (!hover.label) return;
    if (hover.slot >= 0) {
      const r = slotRect(hover.slot);
      paintHoverLabel(ctx, hover.label, r.x + r.w / 2 + 60, r.y + 10, true);
    } else paintHoverLabel(ctx, hover.label, hover.labelX, hover.labelY);
  }

  return {
    draw(frame) {
      ctx.save();
      if (frame.mode === 'ending') {
        paintEndingScreen(ctx, frame.story, frame.t);
      } else {
        paintStage(frame);
        if (frame.mode === 'title') paintTitleCard(ctx, frame.t);
        else paintTalk(frame);
        paintInventoryStrip(ctx, frame.story, frame.hover.slot, frame.t);
        paintObjectivePanel(ctx, frame.mode === 'title' ? 'Click to begin.' : frame.objective, frame.hintText, frame.muted, frame.hover.button);
        if (frame.mode === 'play') paintHoverText(frame);
        frame.codeLock.paint(ctx);
        if (frame.fadeAlpha > 0) {
          ctx.fillStyle = `rgba(12,6,14,${Math.min(1, frame.fadeAlpha)})`;
          ctx.fillRect(0, 0, VIEW_WIDTH, STAGE_HEIGHT);
        }
      }
      if (frame.pointer.inside) paintCursor(ctx, frame.hover.cursor, frame.pointer.x, frame.pointer.y, frame.t, frame.hover.extra);
      ctx.restore();
    },
  };
}
