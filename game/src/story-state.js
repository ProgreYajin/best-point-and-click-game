// Everything the story remembers: where Tamsin is, what she carries, which puzzles are done, and
// what Bram knows about her (did she lie to him about the letter? did she bribe the gull? did
// she open his cabinet without asking?). Puzzles, dialogue, hints and painters all read this.

export function createStoryState() {
  const state = {
    scene: 'harbour',
    inventory: ['letter', 'twine'],
    selectedItem: null,
    flags: {},
    clockSeconds: 0,
    speakingNow: null,
    stats: { actions: 0, hints: 0, startedAt: 0, finishedAt: 0 },
  };

  return {
    state,
    get scene() {
      return state.scene;
    },
    set scene(id) {
      state.scene = id;
    },
    get inventory() {
      return state.inventory;
    },
    get selectedItem() {
      return state.selectedItem;
    },
    selectItem(id) {
      state.selectedItem = id;
    },
    has(id) {
      return state.inventory.includes(id);
    },
    give(id) {
      if (!state.inventory.includes(id)) state.inventory.push(id);
    },
    takeAway(id) {
      state.inventory = state.inventory.filter((item) => item !== id);
      if (state.selectedItem === id) state.selectedItem = null;
    },
    /** Swap one item for another in the same slot (twine becomes a wick, damp matches dry). */
    transform(fromId, toId) {
      const index = state.inventory.indexOf(fromId);
      if (index === -1) this.give(toId);
      else state.inventory[index] = toId;
      if (state.selectedItem === fromId) state.selectedItem = null;
    },
    flag(name) {
      return Boolean(state.flags[name]);
    },
    flagValue(name) {
      return state.flags[name] ?? null;
    },
    set(name, value = true) {
      state.flags[name] = value;
    },
    /** Count something Bram might bring up later (how often he was visited, asked, lied to). */
    bump(name) {
      state.flags[name] = (state.flags[name] ?? 0) + 1;
      return state.flags[name];
    },
    clock() {
      return state.clockSeconds;
    },
    tick(dt) {
      state.clockSeconds += dt;
    },
    isSpeaking(who) {
      return state.speakingNow === who;
    },
    setSpeaker(who) {
      state.speakingNow = who;
    },
    countAction() {
      state.stats.actions += 1;
    },
    countHint() {
      state.stats.hints += 1;
    },
    get stats() {
      return state.stats;
    },
  };
}
