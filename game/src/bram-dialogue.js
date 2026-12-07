// Bram Oakhollow, keeper of the Saltmoss Light, and everything he says. He remembers: whether
// Tamsin told him the truth about the letter or lied to his face, whether she bribed the gull,
// whether she opened his cabinet without asking, how many times she has knocked. His greeting,
// his topics and his last words in the ending all change with what she did.
import { act, choose, say, sound } from './script-runner.js';

const B = (text) => say('bram', text);
const T = (text) => say('tamsin', text);
const N = (text) => say('narrator', text);

function whyTheLightIsDark(story) {
  story.set('knowsGull');
  return [
    B('Because I am a blind old fool, that is why.'),
    B('Tuesday. I sat on my bench up top, took my spectacles off to rub my eyes, and that gull in the paper hat (the Admiral, he calls himself) snatched them clean off my knee.'),
    B("Can't trim a wick I can't see. Can't climb a hundred-and-however-many steps half blind."),
  ];
}

function firstMeeting(story) {
  story.set('metBram');
  return [
    B("Shut that door, the fog's getting in! ...Oh. It's the post girl. Tamsin, isn't it?"),
    T('Evening, Mr Oakhollow. Your light is out.'),
    B("I know my light's out. I'm not blind. ...Well. I am, as it happens. But I know."),
    B("Don't suppose there's any post for me? Hah. Twelve years, there never is."),
    choose([
      {
        text: 'Actually, there is. A letter from Port Elva.',
        steps: () => {
          story.set('toldTruth');
          return [
            B("Port Elva? That's... that's where Lisbet went. My daughter. We didn't part kindly."),
            B("Keep hold of it. Nobody reads her words to me. I'll read them myself, when I can see."),
            T('When you can see?'),
            ...whyTheLightIsDark(story),
            act(() => topicMenu(story)),
          ];
        },
      },
      {
        text: 'No. Nothing today.',
        steps: () => {
          story.set('liedAboutLetter');
          return [
            B('Course not. Twelve years of nothing. Why would tonight be different.'),
            say('tamsin', '(Why did I say that? The letter is right there in my satchel. Coward, Tamsin.)'),
            act(() => topicMenu(story)),
          ];
        },
      },
    ]),
  ];
}

function greeting(story) {
  const visits = story.bump('bramVisits');
  if (story.flag('letterRead')) return [B("What are you doing back here? The light, girl! Lisbet's out there!")];
  if (story.flag('bramHasSpectacles')) return [B('Ah, I can see you properly now. You look more tired than you sound.')];
  if (story.flag('liedAboutLetter') && !story.flag('confessedLie')) return [B('Back again. Still no post for me, I suppose?')];
  if (visits >= 4) return [B('You again. Moggins thinks you live here now.')];
  return [B('Back already? Mind the cat. He bites when he dreams.')];
}

/** The topics Tamsin can raise right now, then a goodbye. */
function topicMenu(story) {
  const options = [];
  if (!story.flag('knowsGull')) {
    options.push({ text: 'Why is the lighthouse dark?', steps: () => [...whyTheLightIsDark(story), act(() => topicMenu(story))] });
  }
  if (story.flag('liedAboutLetter') && !story.flag('confessedLie') && story.has('letter')) {
    options.push({ text: 'About the post... I lied. There is a letter.', steps: () => giveLetter(story) });
  }
  if (story.flag('knowsGull') && !story.flag('bramHasSpectacles') && !story.has('spectacles')) {
    options.push({
      text: 'How do I get your spectacles back from the Admiral?',
      steps: () => [
        B("He's a gull. He'd sell his own mother for a fish."),
        B("Fenwick leaves a barrel of sardines on the quay. 'For the gulls', the sign says. For once, let's do what the sign says."),
        act(() => topicMenu(story)),
      ],
    });
  }
  if (!story.flag('askedLamp')) {
    options.push({
      text: 'What does the lamp need?',
      steps: () => {
        story.set('askedLamp');
        return [
          B('Same three things any light needs. Something to burn, something to carry it, and a spark.'),
          B('Lamp oil is in my cabinet. The wick burned down to a stub on Tuesday. Any thick twine, soaked through with oil, will do for one night.'),
          B('Matches on the mantel. Damp, mind. Everything in this house is damp.'),
          act(() => topicMenu(story)),
        ];
      },
    });
  }
  if (story.flag('askedLamp') && !story.flag('cabinetOpen') && !story.flag('askedCabinet')) {
    options.push({
      text: "What's the code for your cabinet?",
      steps: () => {
        story.set('askedCabinet');
        return [
          B("It's... Marta's number. My wife's."),
          B("I wrote it in the logbook on the desk, because I knew I'd forget. And I have. Don't look at me like that, I'm seventy-three."),
          act(() => topicMenu(story)),
        ];
      },
    });
  }
  options.push({ text: story.flag('askedMarta') ? 'Tell me more about Marta.' : 'Who was Marta?', steps: () => [...aboutMarta(story), act(() => topicMenu(story))] });
  if (story.flag('toldTruth') && story.has('letter') && !story.flag('bramHasSpectacles')) {
    options.push({
      text: 'Shall I read the letter to you?',
      steps: () => [B("No. Thank you, but no. Her words, my eyes. Fetch my spectacles from that blasted bird."), act(() => topicMenu(story))],
    });
  }
  options.push({ text: 'Goodbye.', steps: () => [farewell(story)] });
  return [choose(options)];
}

function aboutMarta(story) {
  const told = story.bump('martaTold');
  story.set('askedMarta');
  if (told === 1) {
    return [
      B('My wife. Painted every sign in this village and half the boats in it.'),
      B('She said a lighthouse was just a long staircase to the stars. So she counted every step, and painted the number over the door, so I would always know how far up she was.'),
    ];
  }
  if (told === 2) {
    if (story.flag('liedAboutLetter')) return [B('She never told a lie in her life. Except "that hat suits you, Bram". Every winter.')];
    return [B('She polished every ring of that lens on Sundays. Said the light deserved clean glass, even if nobody thanked it.')];
  }
  if (story.flag('letterRead')) return [B("Lisbet has her chin. Stubborn chin. Now stop asking about my wife and go and light her lighthouse!")];
  return [B('That dinghy on the quay has her name on it. I never could put it in the water after.'), B("Enough. I'll get maudlin and Moggins hates it.")];
}

function farewell(story) {
  if (story.flag('letterRead')) return B('Go! Run!');
  if (story.flag('liedAboutLetter') && !story.flag('confessedLie')) return B('Shut the door behind you. Since there is no post.');
  return B("Mind the fog. It's thicker than it looks.");
}

/** Bram reads Lisbet's letter: the turn of the story. He hands over the lighthouse key. */
function readTheLetter(story) {
  const steps = [
    act(() => story.set('bramReading')),
    N('Bram unfolds the letter. His lips move as he reads.'),
    B("'Dad. I'm coming home. I'll be on the Marigold out of Port Elva, in on the evening tide of the sixth.'"),
    B("The sixth. That's tonight. She's out there tonight. In this."),
    act(() => {
      story.set('bramReading', false);
      story.set('letterRead');
      story.set('knowsLisbet');
      story.give('key');
    }),
    sound('pickup'),
    B("Tamsin. My key. The lighthouse door. My knees won't make those steps in time, and you're quick."),
    B('Wick, oil, flame, and wind the clockwork so the light turns. Marta left a card up there. Go!'),
  ];
  if (story.flag('liedAboutLetter')) steps.push(B('And Tamsin? Next time there is a letter... just say so.'));
  return steps;
}

function giveLetter(story) {
  const steps = [];
  if (story.flag('liedAboutLetter') && !story.flag('confessedLie')) {
    story.set('confessedLie');
    steps.push(
      T("Bram... I lied. There is a letter. It's from Port Elva."),
      B('...You stood in my doorway and told me there was nothing.'),
      B("Hm. Well. You came back with it. That's something."),
    );
  }
  if (!story.flag('bramHasSpectacles')) {
    steps.push(
      act(() => {
        story.takeAway('letter');
        story.set('letterWithBram');
      }),
      B("Lisbet's hand. I'd know it anywhere. And I can't read a word of it. Not without my spectacles."),
      B("Leave it here on my knee. I'll read it the moment that gull gives me my eyes back."),
    );
    if (!story.flag('knowsGull')) steps.push(T('What happened to your spectacles?'), ...whyTheLightIsDark(story));
    return steps;
  }
  steps.push(act(() => story.takeAway('letter')), ...readTheLetter(story));
  return steps;
}

function giveSpectacles(story) {
  const steps = [
    act(() => {
      story.takeAway('spectacles');
      story.set('bramHasSpectacles');
    }),
    B('My spectacles! You got them off the Admiral?'),
  ];
  if (story.flag('fedGull')) steps.push(T('I bribed him. One sardine.'), B('Ha! Bribery! Marta would have laughed herself silly.'));
  steps.push(B("Ah. There's the world again. Still foggy, mind."));
  if (story.flag('letterWithBram')) steps.push(...readTheLetter(story));
  else if (story.flag('liedAboutLetter') && !story.flag('confessedLie')) steps.push(B('Pity there is no post for me to read with them, eh?'));
  else if (story.has('letter')) steps.push(B('Now. You said there was a letter?'));
  return steps;
}

/** Left-click on Bram: first meeting, or a greeting that remembers, then the topic menu. */
export function talkToBram(story) {
  if (!story.flag('metBram')) return firstMeeting(story);
  return [...greeting(story), ...topicMenu(story)];
}

/** Tamsin hands Bram something from her satchel. */
export function giveToBram(story, itemId) {
  if (!story.flag('metBram')) return [B("Who's that? Talk to me first before you go shoving things at me."), ...firstMeeting(story)];
  switch (itemId) {
    case 'letter':
      return giveLetter(story);
    case 'spectacles':
      return giveSpectacles(story);
    case 'sardine':
      return [B("I'm not THAT hungry. Give it to someone with feathers. Preferably the one wearing my spectacles.")];
    case 'oilcan':
      if (story.flag('cabinetOpenedUnasked')) {
        return [
          B('That is my lamp oil. You got into my cabinet without asking me?'),
          B("...Read my logbook, didn't you. Fair enough. Marta would have done the same."),
        ];
      }
      return [B("Good. That's the oil. Now you'll want a wick.")];
    case 'dampMatches':
      return [B('Damp as my socks. Hold them by the fire a moment.')];
    case 'matches':
      return [B('Dry as a sermon. Good.')];
    case 'wick':
      return [B("That'll burn. Marta would have braided it prettier, mind.")];
    case 'twine':
      return [B("Post twine? Soak it in lamp oil and you've got yourself a wick.")];
    case 'key':
      return [B('What are you showing me that for? Up the steps! Go!')];
    default:
      return [B('What would I want with that?')];
  }
}

/** Bram's last line in the ending, chosen by how Tamsin treated him. */
export function bramEndingLine(story) {
  if (story.flag('liedAboutLetter')) {
    return 'Bram told Lisbet the post girl was a terrible liar. "Which is the best kind," he added, "because she came back."';
  }
  return 'Bram met Lisbet on the quay wearing his pecked spectacles, and read her own letter back to her, twice, out loud.';
}
