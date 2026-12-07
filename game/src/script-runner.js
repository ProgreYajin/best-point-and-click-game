// Runs the little scripts every action produces, one step at a time: lines of speech, pauses,
// walks, scene changes, choices and story effects. Puzzles and dialogue only *describe* what
// happens (with say, act, pause, choose, goTo); this file plays it out with good pacing.
import { LINE_HOLD_BASE, LINE_HOLD_MAX, LINE_HOLD_PER_CHAR, TYPE_CHARS_PER_SECOND } from './config.js';

/** A spoken line. who: 'tamsin', 'bram', 'admiral' or 'narrator'. */
export const say = (who, text) => ({ kind: 'say', who, text });
/** A change to the story, run the moment the script reaches it. */
export const act = (fn) => ({ kind: 'act', fn });
export const pause = (seconds) => ({ kind: 'pause', seconds });
/** Offer the player numbered replies; each option's steps() runs when chosen. */
export const choose = (options) => ({ kind: 'choose', options });
export const goTo = (scene, spawn) => ({ kind: 'goto', scene, spawn });
export const sound = (name) => ({ kind: 'sound', name });
export const pose = (name, seconds = 0.5) => ({ kind: 'pose', name, seconds });

export function createScriptRunner(hooks) {
  let steps = [];
  let current = null;
  let blocking = false;

  function begin(step) {
    current = { ...step, elapsed: 0, typed: 0 };
    if (step.kind === 'say') {
      current.hold = Math.min(LINE_HOLD_MAX, LINE_HOLD_BASE + step.text.length * LINE_HOLD_PER_CHAR);
      hooks.onSpeaker(step.who);
      hooks.onLine(step.who, step.text);
    } else if (step.kind === 'act') {
      const more = step.fn();
      if (Array.isArray(more) && more.length > 0) steps.unshift(...more);
      current = null;
    } else if (step.kind === 'goto') {
      hooks.onGoTo(step.scene, step.spawn);
      current.duration = hooks.fadeSeconds * 2;
    } else if (step.kind === 'sound') {
      hooks.onSound(step.name);
      current = null;
    } else if (step.kind === 'pose') {
      hooks.onPose(step.name, step.seconds);
      current = null;
    } else if (step.kind === 'choose') {
      hooks.onSpeaker(null);
    }
  }

  function advance() {
    while (current === null && steps.length > 0) begin(steps.shift());
    if (current === null) {
      hooks.onSpeaker(null);
      blocking = false;
    }
  }

  return {
    /** Start a script. blocking: clicks advance lines rather than starting new actions. */
    run(newSteps, { isBlocking = false } = {}) {
      steps = [...newSteps];
      current = null;
      blocking = isBlocking;
      advance();
    },
    /** Add steps after whatever is playing now. */
    append(moreSteps) {
      steps.push(...moreSteps);
      if (current === null) advance();
    },
    cancel() {
      steps = [];
      current = null;
      blocking = false;
      hooks.onSpeaker(null);
    },
    get busy() {
      return current !== null || steps.length > 0;
    },
    get blocking() {
      return blocking && (current !== null || steps.length > 0);
    },
    get line() {
      if (!current || current.kind !== 'say') return null;
      return { who: current.who, text: current.text, shown: Math.floor(current.typed) };
    },
    get choices() {
      return current && current.kind === 'choose' ? current.options : null;
    },
    /** A click or key on a line: finish typing it, or move to the next. */
    skipLine() {
      if (!current || current.kind !== 'say') return false;
      if (current.typed < current.text.length) current.typed = current.text.length;
      else {
        current = null;
        advance();
      }
      return true;
    },
    pick(index) {
      if (!current || current.kind !== 'choose') return;
      const option = current.options[index];
      if (!option) return;
      current = null;
      steps.unshift(...option.steps());
      advance();
    },
    update(dt) {
      if (!current) return;
      current.elapsed += dt;
      if (current.kind === 'say') {
        current.typed = Math.min(current.text.length, current.typed + dt * TYPE_CHARS_PER_SECOND);
        if (current.typed >= current.text.length && current.elapsed > current.text.length / TYPE_CHARS_PER_SECOND + current.hold) {
          current = null;
          advance();
        }
      } else if (current.kind === 'pause') {
        if (current.elapsed >= current.seconds) {
          current = null;
          advance();
        }
      } else if (current.kind === 'goto') {
        if (current.elapsed >= current.duration) {
          current = null;
          advance();
        }
      }
    },
    /** Play every remaining step at once, skipping speech: for staged screenshots and tests. */
    finishInstantly() {
      let guard = 0;
      while ((current !== null || steps.length > 0) && guard < 500) {
        guard += 1;
        if (current && current.kind === 'choose') return;
        if (current && current.kind === 'goto') hooks.onArriveNow();
        current = null;
        advance();
      }
    },
  };
}
