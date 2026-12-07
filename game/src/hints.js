// The objective line under the inventory, so the player never stalls, and the fuller hint the
// H key (or the ? button) gives when they are truly stuck. Both read only the story state.

/** The one thing to do next, in a few words. */
export function currentObjective(s) {
  if (s.flag('clockWound')) return 'The Saltmoss Light is turning.';
  if (!s.flag('metBram')) return "Deliver the last letter to Bram, the keeper. His cottage is down the lane (left).";
  if (!s.flag('knowsGull')) return 'Ask Bram why the lighthouse is dark.';
  if (!s.flag('bramHasSpectacles')) {
    if (s.has('spectacles')) return 'Give Bram back his spectacles.';
    if (s.flagValue('gullFledAt') != null) return 'Take the spectacles from the empty nest.';
    if (s.has('sardine')) return 'Take the sardine up the cliff path to the Admiral.';
    return 'Get Bram\'s spectacles back from the Admiral, the gull on the cliff.';
  }
  if (!s.flag('letterRead')) return s.flag('liedAboutLetter') && !s.flag('confessedLie') ? 'Bram can read now. Tell him the truth: give him the letter.' : 'Give Bram his letter.';
  if (!s.flag('doorUnlocked')) return 'Unlock the lighthouse door on the clifftop.';
  if (!s.flag('wickIn')) return s.has('wick') ? 'Put the new wick in the lamp burner.' : 'Make a new wick for the lamp.';
  if (!s.flag('oilPoured')) return 'Fill the lamp with oil.';
  if (!s.flag('lampLit')) return 'Light the lamp.';
  return 'Set the light turning.';
}

/** A fuller nudge: which place, which item, and why. */
export function detailedHint(s) {
  if (!s.flag('metBram')) return 'Walk left down the lane to the cottage and click Bram to talk.';
  if (!s.flag('knowsGull')) return 'Talk to Bram and ask why the lighthouse is dark.';
  if (!s.flag('bramHasSpectacles')) {
    if (s.has('spectacles')) return 'Select the spectacles in your satchel, then click Bram.';
    if (s.flagValue('gullFledAt') != null) return 'Click the nest on the clifftop to take the spectacles.';
    if (s.has('sardine')) return 'On the clifftop, select the sardine, then click the Admiral.';
    return "The chalk on Fenwick's barrel says the sardines are for the gulls. Take one from the quay.";
  }
  if (!s.flag('letterRead')) return 'Select the letter in your satchel, then click Bram.';
  if (!s.flag('doorUnlocked')) return 'Select the key, then click the lighthouse door on the clifftop.';
  if (!s.flag('wickIn')) {
    if (s.has('wick')) return 'In the lamp room, select the wick and click the burner in the lens.';
    if (!s.has('oilcan') && !s.flag('tookOil')) {
      if (!s.flag('cabinetOpen')) return "The oil is in Bram's cabinet. The logbook says the code is Marta's number, painted where the light begins: over the lighthouse door.";
      return 'Take the oil from the open cabinet.';
    }
    return 'Select the twine, then click the oil can in your satchel to soak it into a wick.';
  }
  if (!s.flag('oilPoured')) return 'Select the oil can and click the lamp burner.';
  if (!s.flag('lampLit')) {
    if (s.has('matches')) return 'Select the dry matches and click the lamp burner.';
    if (s.has('dampMatches')) return "The matches are damp. Use them on Bram's hearth fire to dry them.";
    return "There is a tin of matches on Bram's mantel.";
  }
  return 'Click the clockwork crank to set the light turning.';
}
