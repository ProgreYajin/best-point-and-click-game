// One play-through of Saltmoss Light: the title, the four scenes and the ending. It turns
// pointer and key input into walking, looking, using and talking (walk there first, then act),
// decides what the cursor and hover label say, moves between scenes with a quick fade, and
// hands the renderer one plain description of the frame.
import { DOUBLE_CLICK_SECONDS, FADE_SECONDS, INVENTORY_SLOTS, STAGE_HEIGHT } from './config.js';
import { createStoryState } from './story-state.js';
import { createScriptRunner, say } from './script-runner.js';
import { createPlayer, depthScale, placePlayer, stepPlayer, strikePose, walkTo } from './player-walker.js';
import { combineItems, lookAt, useHotspot, useItemOn } from './puzzles.js';
import { ITEMS, itemName } from './items.js';
import { currentObjective, detailedHint } from './hints.js';
import { createCodeLock } from './code-lock.js';
import { choiceAt, HINT_BUTTON, inCircle, slotAt, SOUND_BUTTON } from './ui-panels.js';
import { SCENES } from './scenes/scene-list.js';

const VERB_WORDS = { look: 'Look at', take: 'Take', use: 'Use', talk: 'Talk to', read: 'Read', open: 'Open', exit: 'Go to' };
const HINT_SHOW_SECONDS = 9;
const ENDING_DELAY = 2.6;

export function createGameSession({ audio }) {
  const story = createStoryState();
  const player = createPlayer();
  let mode = 'title';
  let scene = SCENES.harbour;
  let pending = null;
  let fade = null;
  let hintTimer = 0;
  let hintText = '';
  let endingTimer = -1;
  let showAllHotspots = false;
  let lastClick = { time: -1, x: 0, y: 0 };
  let lastStepPhase = 0;
  const pointer = { x: 640, y: 300, inside: false };
  const hover = { cursor: 'walk', extra: null, label: '', labelX: 0, labelY: 0, hotspotId: null, slot: -1, button: null, choice: -1 };

  const runner = createScriptRunner({
    onSpeaker: (who) => story.setSpeaker(who),
    onLine: () => {},
    onGoTo: (sceneId, spawn) => beginSceneChange(sceneId, spawn),
    onArriveNow: () => finishSceneChangeNow(),
    onSound: (name) => audio.play(name),
    onPose: (name, seconds) => strikePose(player, name, seconds),
    fadeSeconds: FADE_SECONDS,
  });

  const world = {
    openCodeLock: () => codeLock.show(),
    startEnding: () => {
      endingTimer = ENDING_DELAY;
    },
  };

  const codeLock = createCodeLock({
    onSound: (name) => audio.play(name),
    onSolved: () => {
      story.set('cabinetOpen');
      if (!story.flag('askedCabinet')) story.set('cabinetOpenedUnasked');
      perform([say('tamsin', "One, four, two. Marta's number. Click! The cabinet swings open.")]);
    },
  });

  function resolve(hotspot) {
    const labelText = typeof hotspot.label === 'function' ? hotspot.label(story) : hotspot.label;
    const verbName = typeof hotspot.verb === 'function' ? hotspot.verb(story) : hotspot.verb;
    return { ...hotspot, labelText, verbName };
  }

  function visibleHotspots() {
    return scene.hotspots.filter((h) => !h.visible || h.visible(story)).map(resolve);
  }

  function hotspotAt(x, y) {
    const list = visibleHotspots();
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const { shape } = list[i];
      if (x >= shape.x && x <= shape.x + shape.w && y >= shape.y && y <= shape.y + shape.h) return list[i];
    }
    return null;
  }

  /** Play a script. Pure talk can be interrupted by the next click; anything that changes the story plays through. */
  function perform(steps) {
    if (!steps || steps.length === 0) return;
    const isBlocking = steps.some((s) => s.kind !== 'say' && s.kind !== 'sound');
    runner.run(steps, { isBlocking });
  }

  function beginSceneChange(sceneId, spawn) {
    pending = null;
    player.target = null;
    player.walking = false;
    fade = { phase: 'out', t: 0, sceneId, spawn };
    audio.play('scene');
  }

  function arriveIn(sceneId, spawn) {
    scene = SCENES[sceneId];
    story.scene = sceneId;
    placePlayer(player, scene.spawns[spawn] ?? Object.values(scene.spawns)[0]);
  }

  function finishSceneChangeNow() {
    if (!fade) return;
    arriveIn(fade.sceneId, fade.spawn);
    fade = null;
  }

  function faceToward(hotspot) {
    if (hotspot.facing) player.facing = hotspot.facing;
    else if (hotspot.shape) player.facing = hotspot.shape.x + hotspot.shape.w / 2 > player.x ? 1 : -1;
  }

  function actOn(hotspot, itemId, verb) {
    faceToward(hotspot);
    story.countAction();
    if (verb === 'exit' && !itemId) {
      beginSceneChange(hotspot.exitTo.scene, hotspot.exitTo.spawn);
      return;
    }
    let steps;
    if (itemId) {
      steps = useItemOn(story, itemId, hotspot);
      story.selectItem(null);
    } else if (verb === 'look') steps = lookAt(story, hotspot);
    else steps = useHotspot(story, hotspot, world);
    if (verb !== 'look' && verb !== 'talk') strikePose(player, 'reach', 0.45);
    perform(steps);
  }

  function startGame() {
    mode = 'play';
    story.stats.startedAt = story.clock();
    placePlayer(player, scene.spawns.start);
    perform([
      say('tamsin', "Last letter of the night, for Bram the lighthouse keeper. And his light is out. In this fog."),
    ]);
  }

  function restart() {
    window.location.href = window.location.pathname;
  }

  function showHint() {
    hintText = detailedHint(story);
    hintTimer = HINT_SHOW_SECONDS;
    story.countHint();
    audio.play('hint');
  }

  function stripClick(x, y, button) {
    if (inCircle(HINT_BUTTON, x, y)) {
      showHint();
      return;
    }
    if (inCircle(SOUND_BUTTON, x, y)) {
      audio.toggleMute();
      return;
    }
    if (runner.blocking || runner.choices) {
      runner.skipLine();
      return;
    }
    const slot = slotAt(x, y);
    const id = slot >= 0 ? story.inventory[slot] : undefined;
    if (!id) {
      story.selectItem(null);
      return;
    }
    if (runner.busy) runner.cancel();
    if (button === 2) {
      perform([say('tamsin', ITEMS[id].look)]);
      return;
    }
    const selected = story.selectedItem;
    if (!selected) {
      story.selectItem(id);
      audio.play('select');
    } else if (selected === id) story.selectItem(null);
    else {
      story.countAction();
      story.selectItem(null);
      perform(combineItems(story, selected, id));
    }
  }

  function stageClick(x, y, button, isDouble) {
    const choices = runner.choices;
    if (choices) {
      const index = choiceAt(choices, x, y);
      if (index >= 0) {
        audio.play('ui');
        runner.pick(index);
      }
      return;
    }
    if (runner.blocking) {
      runner.skipLine();
      return;
    }
    if (runner.busy) runner.cancel();
    const hotspot = hotspotAt(x, y);
    if (button === 2) {
      if (hotspot) {
        pending = null;
        player.target = null;
        player.walking = false;
        actOn(hotspot, null, 'look');
      } else story.selectItem(null);
      return;
    }
    if (!hotspot) {
      story.selectItem(null);
      pending = null;
      walkTo(player, scene, x, y, isDouble);
      return;
    }
    const itemId = story.selectedItem;
    const verb = hotspot.verbName;
    if (verb === 'exit' && !itemId && isDouble) {
      actOn(hotspot, null, 'exit');
      return;
    }
    if (hotspot.walkTo) {
      walkTo(player, scene, hotspot.walkTo.x, hotspot.walkTo.y, isDouble);
      pending = { hotspot, itemId, verb };
      if (!player.walking) {
        pending = null;
        actOn(hotspot, itemId, verb);
      }
    } else {
      pending = null;
      player.target = null;
      player.walking = false;
      actOn(hotspot, itemId, verb);
    }
  }

  function refreshHover() {
    const { x, y } = pointer;
    hover.label = '';
    hover.hotspotId = null;
    hover.slot = -1;
    hover.button = null;
    hover.choice = -1;
    hover.extra = null;
    if (mode !== 'play' || codeLock.isOpen) {
      hover.cursor = mode === 'play' ? 'ui' : 'walk';
      return;
    }
    if (y >= STAGE_HEIGHT) {
      hover.cursor = story.selectedItem ? 'item' : 'walk';
      hover.extra = story.selectedItem;
      if (inCircle(HINT_BUTTON, x, y)) {
        hover.button = 'hint';
        hover.label = 'Hint (H)';
      } else if (inCircle(SOUND_BUTTON, x, y)) {
        hover.button = 'sound';
        hover.label = audio.muted ? 'Sound on (M)' : 'Sound off (M)';
      } else {
        const slot = slotAt(x, y);
        const id = slot >= 0 ? story.inventory[slot] : undefined;
        if (id) {
          hover.slot = slot;
          const selected = story.selectedItem;
          if (!selected) hover.label = `${itemName(id)}  ·  right-click to look`;
          else if (selected === id) hover.label = `Put back ${itemName(id)}`;
          else hover.label = `Use ${itemName(selected)} with ${itemName(id)}`;
        }
      }
      hover.labelX = x;
      hover.labelY = y;
      return;
    }
    if (runner.choices) {
      hover.choice = choiceAt(runner.choices, x, y);
      hover.cursor = 'talk';
      return;
    }
    if (runner.blocking || fade) {
      hover.cursor = 'wait';
      return;
    }
    const hotspot = hotspotAt(x, y);
    const selected = story.selectedItem;
    if (hotspot) {
      hover.hotspotId = hotspot.id;
      hover.labelX = x;
      hover.labelY = y;
      if (selected) {
        hover.cursor = 'item';
        hover.extra = selected;
        hover.label = hotspot.id === 'bram' ? `Give ${itemName(selected)} to Bram` : `Use ${itemName(selected)} on ${hotspot.labelText}`;
      } else {
        hover.cursor = hotspot.verbName;
        hover.extra = hotspot.arrow ?? null;
        hover.label = `${VERB_WORDS[hotspot.verbName] ?? 'Use'} ${hotspot.labelText}`;
      }
      return;
    }
    hover.cursor = selected ? 'item' : 'walk';
    hover.extra = selected;
  }

  function speakerAnchor() {
    const who = story.state.speakingNow;
    if (who === 'tamsin') {
      const s = depthScale(scene, player.y);
      return { x: player.x, y: player.y - 225 * s };
    }
    if (who === 'bram' && scene.id === 'cottage') return { x: 1070, y: 330 };
    if (who === 'admiral' && scene.id === 'cliff') return { x: 1090, y: 380 };
    return null;
  }

  return {
    story,
    player,
    world,
    codeLock,
    runner,
    get mode() {
      return mode;
    },
    get scene() {
      return scene;
    },
    visibleHotspots,
    startGame,
    /** Jump straight into a scene (screenshots and tests). */
    enterScene(sceneId, spawn) {
      arriveIn(sceneId, spawn);
    },
    setMode(next) {
      mode = next;
    },
    pointerMove(x, y) {
      pointer.x = x;
      pointer.y = y;
      pointer.inside = true;
      if (codeLock.isOpen) codeLock.pointerMove(x, y);
      refreshHover();
    },
    pointerDown(x, y, button, nowSeconds) {
      audio.unlock();
      const isDouble = nowSeconds - lastClick.time < DOUBLE_CLICK_SECONDS && Math.hypot(x - lastClick.x, y - lastClick.y) < 24;
      lastClick = { time: nowSeconds, x, y };
      pointer.x = x;
      pointer.y = y;
      if (mode === 'title') {
        startGame();
      } else if (mode === 'ending') {
        if (endingTimer < -0.5) restart();
      } else if (codeLock.isOpen) codeLock.pointerDown(x, y);
      else if (fade) {
        // A scene change is under way: the click waits for the next scene.
      } else if (y >= STAGE_HEIGHT) stripClick(x, y, button);
      else stageClick(x, y, button, isDouble);
      refreshHover();
    },
    keyDown(key) {
      audio.unlock();
      if (key === 'm' || key === 'M') {
        audio.toggleMute();
        return;
      }
      if (mode === 'title') {
        if (key === 'Enter' || key === ' ') startGame();
        return;
      }
      if (mode === 'ending') {
        if ((key === 'r' || key === 'R' || key === 'Enter') && endingTimer < -0.5) restart();
        return;
      }
      if (codeLock.isOpen) {
        codeLock.key(key);
        return;
      }
      if (key === 'Tab') {
        showAllHotspots = true;
        return;
      }
      if (key === 'h' || key === 'H') {
        showHint();
        return;
      }
      const choices = runner.choices;
      if (choices && /^[1-9]$/.test(key)) {
        runner.pick(Number(key) - 1);
        audio.play('ui');
        return;
      }
      if (key === ' ' || key === 'Enter' || key === '.') {
        runner.skipLine();
        return;
      }
      if (key === 'Escape') {
        story.selectItem(null);
        if (runner.busy && !runner.blocking) runner.cancel();
        return;
      }
      if (/^[1-8]$/.test(key) && !runner.blocking) {
        const id = story.inventory[Number(key) - 1];
        if (id) story.selectItem(story.selectedItem === id ? null : id);
        return;
      }
      if (!runner.blocking && !fade) {
        const dx = key === 'ArrowLeft' || key === 'a' ? -180 : key === 'ArrowRight' || key === 'd' ? 180 : 0;
        const dy = key === 'ArrowUp' || key === 'w' ? -40 : key === 'ArrowDown' || key === 's' ? 40 : 0;
        if (dx || dy) {
          pending = null;
          walkTo(player, scene, player.x + dx, player.y + dy);
        }
      }
    },
    keyUp(key) {
      if (key === 'Tab') showAllHotspots = false;
    },
    update(dt) {
      story.tick(dt);
      codeLock.update(dt);
      if (mode !== 'play') return;
      runner.update(dt);
      if (fade) {
        fade.t += dt;
        if (fade.phase === 'out' && fade.t >= FADE_SECONDS) {
          arriveIn(fade.sceneId, fade.spawn);
          fade = { ...fade, phase: 'in', t: 0 };
        } else if (fade.phase === 'in' && fade.t >= FADE_SECONDS) fade = null;
      }
      const arrived = stepPlayer(player, scene, dt);
      if (player.walking && Math.floor(player.phase / Math.PI) !== Math.floor(lastStepPhase / Math.PI)) audio.play('step');
      lastStepPhase = player.phase;
      if (arrived && pending) {
        const { hotspot, itemId, verb } = pending;
        pending = null;
        actOn(hotspot, itemId, verb);
      }
      if (hintTimer > 0) {
        hintTimer -= dt;
        if (hintTimer <= 0) hintText = '';
      }
      if (endingTimer >= 0) {
        endingTimer -= dt;
        if (endingTimer < 0 && !runner.blocking) {
          mode = 'ending';
          endingTimer = -0.01;
          story.stats.finishedAt = story.clock();
          audio.play('win');
        } else if (endingTimer < 0) endingTimer = 0;
      } else if (mode === 'ending' && endingTimer > -1) endingTimer -= dt;
      refreshHover();
    },
    /** Everything the renderer needs for this frame. */
    frame(t) {
      return {
        mode,
        scene,
        story,
        player,
        hover,
        pointer,
        line: runner.line,
        choices: runner.choices,
        speakerAnchor: speakerAnchor(),
        showAllHotspots,
        hotspots: visibleHotspots(),
        fadeAlpha: fade ? (fade.phase === 'out' ? fade.t / FADE_SECONDS : 1 - fade.t / FADE_SECONDS) : 0,
        changingScene: fade !== null,
        objective: currentObjective(story),
        hintText,
        muted: audio.muted,
        codeLock,
        t,
      };
    },
    /** For tests: the centre of a hotspot in stage coordinates. */
    hotspotCentre(id) {
      const h = visibleHotspots().find((spot) => spot.id === id);
      if (!h) return null;
      return { x: h.shape.x + h.shape.w / 2, y: h.shape.y + h.shape.h / 2 };
    },
    slotCentreOf(itemId) {
      const index = story.inventory.indexOf(itemId);
      if (index < 0 || index >= INVENTORY_SLOTS) return null;
      return index;
    },
  };
}
