// What the levels of difficulty say. The steps themselves come from the mission; here is what is said of each when the player has to remember it by himself.
const MO = (c, h) => [`Rambam, Ma'aseh Hakorbanos ${c}:${h}`, `https://www.sefaria.org/Mishneh_Torah%2C_Sacrificial_Procedure.${c}.${h}`], PM = (c, h) => [`Rambam, Pesulei Hamukdashin ${c}:${h}`, `https://www.sefaria.org/Mishneh_Torah%2C_Sacrifices_Rendered_Unfit.${c}.${h}`], IM = (c, h) => [`Rambam, Issurei Mizbeach ${c}:${h}`, `https://www.sefaria.org/Mishneh_Torah%2C_Things_Forbidden_on_the_Altar.${c}.${h}`], BM = (c, h) => [`Rambam, Bias Hamikdash ${c}:${h}`, `https://www.sefaria.org/Mishneh_Torah%2C_Admission_into_the_Sanctuary.${c}.${h}`];
// `worth` is what a remembered step is worth, against the guided game.
export const GRADES = [
  { n: 1, name: 'Guided', what: 'Arrows and notes show you what comes next', worth: 1 },
  { n: 2, name: 'Reminded', what: 'You find the way yourself. When you forget something, you hear it right away', worth: 2 },
  { n: 3, name: 'On your own', what: 'People may notice what you forgot, and you can ask a kohen for a hint', worth: 3 },
  { n: 4, name: 'By heart', what: 'No hints and no names of places. At the end you find out what you forgot', worth: 4 },
];
// The steps that an open mission knows. A mission with any other step is always guided.
// `verb`: what he can choose. `said`: what is said when it is done, which never tells what comes next. `hint`: what a kohen answers. `forgot`: what follows when it was never done.
// `needs`: what has to have been done before it. On the second level the player is told so then.
const OWED = { forgot: 'It is still owed. The korban is valid without it, and the flour and the wine can be brought even ten days later.', begun: 'It is still owed, and the korban is valid without it. What is already in a kli shares cannot wait until tomorrow.', src: [MO(2, 12)] };
const WAITS = { forgot: 'The olah never reached the fire. The blood on the Mizbeach atoned, but the olah still has to go up. The night is kosher for it until dawn, and the Chachamim said until midnight.', src: [MO(4, 2), MO(4, 3)] };
export const STEPS = {
  kiyor: { said: 'Your hands and feet are washed.', hint: 'I never begin anything here before I have been to the water.', forgot: 'You did the avodah before you washed your hands and feet at the Kiyor. The shechitah may be done by anyone, but from catching the blood on, the avodah is pasul.', src: [BM(5, 1), BM(9, 6)] },
  meet: { said: 'He goes ahead with the animal.', hint: 'Somebody is standing back there with an animal, and he is waiting for a kohen.' },
  check: { said: 'You looked it over from head to tail.', hint: 'Are you sure that nothing is wrong with that animal?', forgot: 'You never looked it over for a mum. This time there was none, so nothing was lost. Whoever knowingly slaughters an animal with a mum for the Mizbeach gets malkus.', src: [IM(1, 4)] },
  redeem: { verb: 'Tell the owner that it has a mum', said: 'He heard you.', hint: 'You looked at that animal. What did you tell its owner?' },
  swap: { said: 'He is back with another animal.' },
  check2: { said: 'You looked this one over too.', hint: 'And this animal? Did you look it over as well?', forgot: 'You never looked the second animal over for a mum. This time there was none, so nothing was lost.', src: [IM(1, 4)] },
  mizrak: { said: 'You have the bowl.', hint: 'Once it begins, there is no time to go and fetch something for the blood.' },
  semichah: { verb: 'Let the owner lean on it', said: 'He straightens up.', hint: 'The owner came a long way. He has something to do as well, with both his hands.', forgot: 'The owner never leaned on it. The korban is valid and it atones. Still, the Rambam writes that it counts for him as if he had not been atoned for.', src: [MO(3, 12)] },
  shechitah: { needs: ['kiyor', 'check', 'check2', 'redeem', 'mizrak', 'semichah'], said: 'The shechitah is done.', hint: 'I think that everything is ready for it. What are you waiting for?' },
  kabbalah: { said: 'The blood is in the bowl.', hint: 'The blood! Quickly!' },
  holachah: { said: 'You are on your way with the blood.', hint: 'Blood has to get to the Mizbeach.' },
  zerikah: { said: 'The blood is on the Mizbeach.', hint: 'Blood has to get onto the Mizbeach before the sun sets. Which corner is first?', forgot: 'No blood was put on the Mizbeach. Without that the korban does not atone.', src: [PM(2, 1), MO(4, 1)] },
  zerikah2: { said: 'The blood is on the Mizbeach.', hint: 'The blood has to reach all four sides of the Mizbeach. Think of how many throws that takes.', forgot: 'The blood was thrown on one corner only. One throw is enough for the owner to be atoned for, but the mitzvah is two throws, which reach all four sides.', src: [PM(2, 1), MO(5, 6)] },
  shirayim: { needs: ['zerikah2'], said: 'The bowl is empty.', hint: 'Look into your bowl. What is left of the blood has its place too.', forgot: 'The rest of the blood was not poured on the southern yesod. The korban is valid without it, but the mitzvah is missing.', src: [MO(5, 6), MO(19, 4)] },
  hang: { said: 'It hangs.', hint: 'Is it still lying on the floor? Somewhere there are hooks.', ...WAITS },
  flay: { said: 'The hide is off.', hint: 'The hide of an olah does not go up on the Mizbeach.', ...WAITS },
  open: { said: 'It is cut into its pieces.', hint: 'An olah does not go up in one piece.', ...WAITS },
  emurim: { said: 'You have them.', hint: 'The pieces are waiting on the marble.', ...WAITS },
  salt: { said: 'They are salted.', hint: 'What did the Torah say to put on every korban?', forgot: 'The pieces went up without salt. The korban is valid, but the mitzvah is missing. Whoever knowingly brings it with no salt at all gets malkus.', src: [IM(5, 11), IM(5, 12)] },
  haktarah: { needs: ['salt'], said: 'The olah is on the fire.', hint: 'The whole olah belongs on the fire.', ...WAITS },
  measure: { said: 'You have the flour.', hint: 'An olah like this one does not come alone. Flour and wine go with it.', ...OWED },
  minchah: { said: 'The flour is on the fire.', hint: 'That flour goes the same way as the olah.', ...OWED },
  jug: { said: 'You have the wine.', hint: 'Somebody is standing up there at the corner, and he is holding something for you.', ...OWED },
  nesachim: { said: 'The wine is poured.', hint: 'Wine is not for the fire. It has a corner of its own.', ...OWED },
};
export const BEFORE = ['kiyor', 'meet', 'check', 'redeem', 'swap', 'check2', 'mizrak', 'semichah'], AFTER = Object.keys(STEPS).filter(k => !BEFORE.includes(k));
// What ruins the korban when nobody stopped him in time.
export const RUINED = {
  kiyor: { title: 'The korban is pasul', points: -100, lines: ['You did the avodah before you washed your hands and feet at the Kiyor. The shechitah was still fine, because it may be done by anyone. But from catching the blood on, whatever a kohen does without washing is pasul.', 'Whoever does this on purpose is liable to misah bidei shamayim.'], src: STEPS.kiyor.src },
  mum: { title: 'The korban is not accepted', points: -100, lines: ['Whoever knowingly slaughters an animal with a mum for the Mizbeach gets malkus, and it is not accepted.'], src: [IM(1, 1), IM(1, 4)] },
  blood: { title: 'The blood never reached the Mizbeach', points: -50, lines: ['You stopped before any blood was on the Mizbeach. It has to be put there on the day of the shechitah, before sunset. Without it the korban does not atone.'], src: STEPS.zerikah.src },
};
// What the people nearby notice on the third level.
export const NOTICED = {
  semichah: { who: 'owner', text: 'Wait. I never leaned on it. It was my korban, and I wanted to lean on it with both my hands.' },
  salt: { say: 'A kohen near the fire looks at the pieces in your hands, and raises his eyebrows.' },
};
export const HINT = { ask: 'Ask the kohen what he would do now', points: -10, act: 'Asked a kohen for a hint', none: 'I can think of nothing else. Can you?' };
export const WRONG_MUM = { say: 'He looks it over again, and so do you. There is no mum.', act: 'Said that it has a mum, and it had none', points: -5, src: [IM(1, 1)] };
