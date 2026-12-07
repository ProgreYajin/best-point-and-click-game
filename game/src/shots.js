// Screenshot staging behind ?shot=1..4. Each shot plays the real walkthrough forward with the
// game's own rules (the same puzzles, dialogue and inventory code a player drives by clicking),
// skipping only the walking and the waiting, then stops at a moment worth showing:
//   1  the harbour at the start, Tamsin's first line, the cursor on the sardine barrel;
//   2  the cottage, Bram explaining where his spectacles went;
//   3  the clifftop, the Admiral flapping off with his bribe;
//   4  the ending.
import { combineItems, useHotspot, useItemOn } from './puzzles.js';
import { say } from './script-runner.js';

/** Run a script to its end at once, answering any choices by matching option text in order. */
function runNow(session, steps, answers = []) {
  const { runner } = session;
  runner.run(steps, { isBlocking: true });
  let guard = 0;
  while (runner.busy && guard < 60) {
    guard += 1;
    runner.finishInstantly();
    const options = runner.choices;
    if (options) {
      const wanted = answers.shift();
      let index = options.findIndex((o) => wanted && o.text.includes(wanted));
      if (index < 0) index = options.length - 1;
      runner.pick(index);
    }
  }
}

function spot(session, id) {
  return session.visibleHotspots().find((h) => h.id === id);
}

function use(session, id, answers) {
  session.story.countAction();
  runNow(session, useHotspot(session.story, spot(session, id), session.world), answers);
}

function give(session, itemId, id) {
  session.story.countAction();
  runNow(session, useItemOn(session.story, itemId, spot(session, id)));
}

function stand(session, id) {
  const h = spot(session, id);
  session.player.x = h.walkTo.x;
  session.player.y = h.walkTo.y;
  session.player.facing = h.facing ?? 1;
}

/** Show one line as the player would see it, fully typed. */
function showLine(session, who, text) {
  session.runner.run([say(who, text)]);
  session.runner.skipLine();
}

function walkthroughToCottageTalk(session) {
  session.startGame();
  session.runner.cancel();
  use(session, 'barrel');
  use(session, 'noticeboard');
  session.enterScene('cottage', 'fromHarbour');
  use(session, 'matchTin');
}

function walkthroughToGull(session) {
  walkthroughToCottageTalk(session);
  use(session, 'bram', ['Actually, there is', 'What does the lamp need', 'Goodbye']);
  use(session, 'logbook');
  give(session, 'dampMatches', 'hearth');
  use(session, 'cabinet');
  session.codeLock.setDigits([1, 4, 2]);
  session.codeLock.key('Enter');
  session.runner.finishInstantly();
  use(session, 'cabinet');
  session.enterScene('cliff', 'fromHarbour');
  use(session, 'lintel');
}

function walkthroughToEnd(session) {
  walkthroughToGull(session);
  give(session, 'sardine', 'admiral');
  use(session, 'nest');
  session.story.countAction();
  runNow(session, combineItems(session.story, 'twine', 'oilcan'));
  session.enterScene('cottage', 'fromHarbour');
  give(session, 'spectacles', 'bram');
  give(session, 'letter', 'bram');
  session.enterScene('cliff', 'fromHarbour');
  give(session, 'key', 'lighthouseDoor');
  give(session, 'wick', 'burner');
  give(session, 'oilcan', 'burner');
  give(session, 'matches', 'burner');
  use(session, 'clockwork');
}

/** Stage shot `name` on a fresh session. Returns the paint time to freeze the frame at. */
export function stageShot(name, session) {
  const { story } = session;
  if (name === '2') {
    walkthroughToCottageTalk(session);
    stand(session, 'bram');
    session.runner.run(useHotspot(story, spot(session, 'bram'), session.world), { isBlocking: true });
    let guard = 0;
    while (guard < 40 && !(session.runner.line && session.runner.line.text.startsWith('Tuesday'))) {
      guard += 1;
      if (session.runner.choices) session.runner.pick(0);
      else session.runner.skipLine();
    }
    session.runner.skipLine();
    story.setSpeaker('bram');
    session.pointerMove(1030, 420);
    session.frame(0).pointer.inside = false;
    return 4.2;
  }
  if (name === '3') {
    walkthroughToGull(session);
    stand(session, 'admiral');
    give(session, 'sardine', 'admiral');
    story.state.clockSeconds = 300;
    story.set('gullFledAt', 299.3);
    session.player.pose = 'reach';
    showLine(session, 'tamsin', 'Off he goes with his bribe... and he has left his treasure behind!');
    session.pointerMove(1100, 458);
    return 300;
  }
  if (name === '4') {
    walkthroughToEnd(session);
    story.stats.startedAt = 0;
    story.stats.finishedAt = 1137;
    session.setMode('ending');
    session.frame(0).pointer.inside = false;
    return 3.9;
  }
  session.startGame();
  session.runner.skipLine();
  session.pointerMove(756, 470);
  return 3.1;
}
