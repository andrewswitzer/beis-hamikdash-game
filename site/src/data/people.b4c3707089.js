// What people say, and what the player can do with them. Every line has an id, so it can be translated and spoken.
// {town} is where the person comes from, and {name} is his name. The jokes are about people and travel, never about anything holy.
const A = (c, m) => [`Avos ${c}:${m}`, `https://www.sefaria.org/Pirkei_Avot.${c}.${m}`], D = (c, h) => [`Rambam, De'os ${c}:${h}`, `https://www.sefaria.org/Mishneh_Torah%2C_Human_Dispositions.${c}.${h}`], E = h => [`Rambam, Avel 14:${h}`, `https://www.sefaria.org/Mishneh_Torah%2C_Mourning.14.${h}`];
export const NAMES = ['Yehuda', 'Shimon', 'Chanina', 'Yosef', 'Natan', 'Elisha', 'Gamliel', 'Zevulun', 'Menachem', 'Ovadya', 'Baruch', 'Yonah', 'Asher', 'Mordechai', 'Nachum', 'Chizkiyah'], TOWNS = ['Lod', 'Tzippori', 'Yavneh', 'Chevron', 'Yericho', "Modi'in", 'Beis Lechem', 'Usha', 'Teko’a', 'Ein Gedi'];
export const SRC = { shalom: [A(4, 15), A(1, 15)], water: [E(2)], load: [E(1), D(6, 3)], mourner: [['Middos 2:2', 'https://www.sefaria.org/Mishnah_Middot.2.2']], gossip: [D(7, 1), D(7, 2)], shame: [D(6, 8)], room: [A(5, 5)], way: [D(6, 3)], shir: [['Tamid 7:4', 'https://www.sefaria.org/Mishnah_Tamid.7.4']] };

// Said back after a shalom, or aloud as the player walks by. `at` lists the zones where it fits.
export const LINES = [
  { id: 'crowd-1', at: ['har'], text: 'We left early to miss the crowds. So did the crowds.' }, { id: 'crowd-2', at: ['har'], text: 'Are we there yet? We have been there since Tuesday.' }, { id: 'crowd-3', at: ['har'], text: 'My cousin said that he has room for us. He also said that to eleven other cousins.' },
  { id: 'crowd-4', at: ['out'], text: 'Of course the lamb has a name. That was my first mistake.' }, { id: 'crowd-5', at: ['out'], text: 'I walked from the Galil. My donkey says that he did.' }, { id: 'crowd-6', at: ['nashim'], text: 'Two lines, and I always pick the slow one.' },
  { id: 'crowd-7', at: ['har'], text: 'He is from Yerushalayim, so he gives directions by who used to live there.' }, { id: 'crowd-8', at: ['out'], text: 'Three days on the road with my brother-in-law. I will have plenty to bring a todah for.' },
  { id: 'crowd-9', at: ['har', 'out'], text: 'Shalom! Have you seen a small boy? He is four, and he is faster than me.' }, { id: 'crowd-10', at: ['har', 'cheil'], text: 'Fifteen steps, my doctor said. Take fifteen steps a day. Here I did it before breakfast.' }, { id: 'crowd-11', at: ['har', 'nashim'], text: 'My mother-in-law is saving us a place. I can hear her from here.' },
  { id: 'crowd-12', at: ['out', 'har'], text: 'I packed everything. Bread, olives, more olives. I forgot my cloak.' }, { id: 'crowd-13', at: ['har'], text: 'Everybody told me that you cannot miss it. They were right.' }, { id: 'crowd-14', at: ['nashim', 'har'], text: 'Shalom, shalom. Do I know you, or do you only have a familiar beard?' },
  { id: 'camp-1', at: ['har'], text: 'I am from {town}, on the {side} side. It is a mil to walk here, and my brother-in-law says that he knows a shorter way.' }, { id: 'camp-2', at: ['har'], text: 'All the tents look the same to me. Last night I said good night to somebody else’s family.' }, { id: 'camp-3', at: ['har'], text: 'I was born in the midbar. My uncle still packs every evening, to be ready.' },
];
export const QUIET = [{ id: 'quiet-1', text: 'Shalom. I am whispering because everybody else is.' }, { id: 'quiet-2', text: 'Shalom. After twenty years, I still look up when I walk in.' }, { id: 'quiet-3', text: 'Shalom. Stand a while. Nobody here is in a hurry to leave.' }];
export const KOHEN = [{ id: 'duty-1', text: 'I am waiting for my turn. We are many, and everybody wants to help.' }, { id: 'duty-2', text: 'My family has only one day here, twice a year. I did not sleep all night, and I am not even tired.' }, { id: 'duty-3', text: 'I carry wood today. My brother says that he has the better job. He also carries wood.' }, { id: 'duty-4', text: 'I do the avodah today. There are only a few of us.' }];
export const LEVI = [{ id: 'levi-1', text: 'On the first day of the week we sing “Lashem haaretz umeloah.” On the second, “Gadol Hashem.”' }, { id: 'levi-2', text: 'I practiced for five years before they let me sing here. My neighbors are very happy that I passed.' }];
export const WAY = [{ id: 'way-1', text: 'Easy. Go straight until the place where Chanina used to sell oil, and turn where he moved to. Or follow the blue arrows on the floor.' }, { id: 'way-2', text: 'You go this way. Everybody goes this way. If you see people coming back, those are the ones who asked my brother.' }, { id: 'way-3', text: 'That way. I am from {town}, so I am also lost, but I say it with confidence.' }];
export const THANKS = { water: [{ id: 'water-1', text: 'May your well never run dry. Three days I dreamed about this cup.' }, { id: 'water-2', text: 'Thank you! My brother-in-law said that we did not need to bring water. He is over there, being thirsty.' }], load: [{ id: 'load-1', text: 'Careful, that one is olives. The other one is also olives.' }, { id: 'load-2', text: 'You have a strong back and a good heart. Do you also have a cousin with a room?' }, { id: 'load-3', text: 'Careful, that one is the tent. The other one is the pole that I looked for last time.' }], way: [{ id: 'thanks-1', text: 'Up those steps? Thank you. My husband said that he knows the way. That was an hour ago.' }, { id: 'thanks-2', text: 'Straight ahead? Thank you. My husband said that he knows the way. That was an hour ago.' }] };
export const MOURNER = { line: { id: 'mourner-1', text: 'Everybody goes around to the right. Today I go to the left.' }, said: { id: 'mourner-2', text: 'Because I am a mourner.' }, right: { id: 'mourner-3', text: '“May the One who dwells in this House comfort you.”' }, wrong: { id: 'mourner-4', text: '“May He put it in your heart to listen to your friends.”' }, after: { id: 'mourner-5', text: 'He puts his hand on his heart. “Thank you for asking me.”' },
  ask: 'Ask why he goes around to the left', about: 'On Har Habayis everyone goes around to the right. Whoever has a reason to grieve goes to the left, and people ask him why.', nidui: 'That is what Rabbi Yosei says to a person in nidui. A mourner is told something else.', src: SRC.mourner };
// In Bayis Rishon he did not go around to the left, but came in by a gate of his own.
export const MOURNERS_GATE = { ...MOURNER, line: { id: 'mourner-6', text: 'Shlomo built a gate for mourners. Today I came in by it.' },
  ask: 'Ask why he came in by that gate', about: 'Shlomo built two gates, one for chassanim and one for mourners and people in nidui. The people sat between the two, and spoke to whoever came in.',
  nidui: 'That is what they said to a person in nidui. A mourner is told something else.', src: [['Pirkei deRabbi Eliezer 17', 'https://www.sefaria.org/Pirkei_DeRabbi_Eliezer.17']] };

// Assur things to do to a person that are not in the project's list of issurim. The same fields as ISSURIM in rules.js.
export const WRONGS = {
  gossip: { act: 'Tell him what you heard about somebody', codes: [], on: 'This is lashon hara, even when it is true. It breaks a lav. Nobody gets malkus for it, but the Rambam calls it a great aveirah that destroys the world', by: '', warn: [], points: -50, flags: [], src: SRC.gossip },
  shame: { act: 'Shame him in front of everybody', codes: [], on: 'There is no malkus for shaming someone, but it is a great aveirah. The Chachamim said that whoever shames another in public has no share in Olam Haba', by: '', warn: [], points: -50, flags: [], src: SRC.shame },
};

// Jewish geography. Each game is a talk that ends when the two find out how they are connected. `to` is the next line, and a line with `link` is the end.
export const GEO = [
  { id: 'donkey', start: { text: 'I am from {town}. Do you know anybody there?', opts: [['The baker with the loud donkey!', 'a'], ['I was there once. For an hour. I got lost.', 'b']] },
    a: { text: 'You know him? That donkey wakes up the whole town. The baker is married to my mother’s cousin!', opts: [['My brother sold him that donkey.', 'c'], ['Is that the cousin with eleven sons?', 'd']] },
    b: { text: 'Everybody gets lost in {town}. We call it the scenic way. Did a man with a loud donkey help you?', opts: [['Yes! He was a baker, and he talked the whole way.', 'a'], ['No, the donkey helped me. The man was asleep.', 'e']] },
    c: { text: 'Your brother? He told us that it was a quiet donkey!', opts: [['He meant quiet for a donkey.', 'f'], ['It was quiet. Then it met your baker.', 'f']] },
    d: { text: 'Twelve now. They ran out of names, so two of them are Shimon.', opts: [['One of the Shimons is my neighbor!', 'g'], ['My sister married the other Shimon.', 'h']] },
    e: { text: 'That is him! That is my mother’s cousin’s husband. He sleeps, and the donkey does the business.', link: 'You are connected by a baker, his wife’s cousin and a donkey that knows the way.' },
    f: { text: 'So your brother’s donkey lives with my mother’s cousin. We are practically family!', link: 'You are connected by your brother, a donkey, a baker and his wife’s cousin.' },
    g: { text: 'Shimon the tall one? Then you are the neighbor with the ladder! He says that he will give it back.', link: 'You are connected by one of two Shimons, and by your own ladder.' },
    h: { text: 'Then your sister is my cousin, and you owe me a gift from the wedding. Or I owe you one. Let us say that we are even.', link: 'You are connected by your sister and the other Shimon.' } },
  { id: 'wedding', start: { text: 'I am from {town}. You look familiar. Were you ever at a wedding there?', opts: [['The one where the musicians came a day late?', 'a'], ['I am at every wedding. I come for the olives.', 'b']] },
    a: { text: 'That was mine! We danced to my uncle clapping. He clapped until midnight.', opts: [['He claps very well. He taught my neighbor.', 'c'], ['My cousin was the one who brought the musicians.', 'd']] },
    b: { text: 'So you are the one who finished the olives! My aunt is still looking for you.', opts: [['Tell her that they were excellent olives.', 'e'], ['It was my brother. We look alike from behind.', 'f']] },
    c: { text: 'Your neighbor is Chanina, the one with the big hands? He is my uncle’s partner!', link: 'You are connected by your neighbor, his partner and a lot of clapping.' },
    d: { text: 'Then your cousin owes me a wedding. Never mind. He came for Shabbos, and he stayed until Shavuos. We love him.', link: 'You are connected by your cousin, who is probably still there.' },
    e: { text: 'Then she will forgive you. She married her son to a girl from your street, so you are family already.', link: 'You are connected by an aunt, a street and a bowl of olives.' },
    f: { text: 'Your brother! He dances like a camel. My wife’s sister has asked about him ever since.', link: 'You are connected by your brother. It may soon be official.' } },
  { id: 'room', src: SRC.room, start: { text: 'I am from {town}. We are staying with my cousin in Yerushalayim, all nineteen of us.', opts: [['Nineteen? Is your cousin the one with the blue door?', 'a'], ['Somebody is sleeping on my roof. Is he one of yours?', 'b']] },
    a: { text: 'Blue door, one window, no more room, and he keeps saying “There is room.” You know him?', opts: [['He is my sister’s landlord.', 'c'], ['I stayed there last Pesach. I slept standing up.', 'd']] },
    b: { text: 'Tall, and talks in his sleep? That is my brother-in-law! We counted, and we were sure that he was here.', opts: [['He recited my whole family tree, and he got it right.', 'e'], ['Take your time. He does the dishes.', 'f']] },
    c: { text: 'Then your sister is the one who sends up soup! Nineteen people bless her every night.', link: 'You are connected by your sister, her landlord and a very big pot of soup.' },
    d: { text: 'Then you had my place! I slept next to it, sitting down. I thought that you were a coat.', link: 'You are connected by a corner of the same room.' },
    e: { text: 'Of course he did. His grandmother and your grandmother were neighbors in {town}. She still talks about your grandfather’s goat.', link: 'You are connected by two grandmothers and a goat.' },
    f: { text: 'He does dishes? In ten years he has not told us that he can do dishes. Keep him until after Yom Tov.', link: 'You are connected by a brother-in-law, and now he is yours.' } },
  { id: 'tent', start: { text: 'I am from {town}. Our tent is the one with the crooked pole. Do you know it?', opts: [['I tripped over its rope last night.', 'a'], ['Every tent has a crooked pole.', 'b']] },
    a: { text: 'So that was you! My uncle came out to say shalom, and you were already gone.', opts: [['Tell him that I am sorry about the rope.', 'c'], ['That was my brother. He never looks down.', 'd']] },
    b: { text: 'Not like ours. My cousin put it up. He says that it only looks crooked because all the others are straight.', opts: [['I know him! He helped us with our tent.', 'e'], ['My neighbor says the same thing about his.', 'f']] },
    c: { text: 'He is not angry at all. He tells the story to everybody, and in his story you are much taller.', link: 'You are connected by his uncle and one rope.' },
    d: { text: 'Your brother! He came back in the morning and tied the rope higher, so that nobody would trip. Now we all walk into it.', link: 'You are connected by your brother and a rope that is now higher.' },
    e: { text: 'Then your tent is crooked too! We are the two families that lean to the same side.', link: 'You are connected by his cousin and two crooked tents.' },
    f: { text: 'The neighbor with the loud laugh? He holds the pole for my cousin! One holds, one laughs, and nobody ties.', link: 'You are connected by your neighbor, his cousin and one pole.' } },
];
export const NO_GOSSIP = { id: 'geo-gossip', opt: 'I heard a story about somebody there…', text: 'He holds up his hand. “Stories about people, no. Relatives, yes. Who do you know?”' };
// Ways to end a talk politely, each with the answer to it. `work`: in the middle of an avodah, on the way back to it. No jokes about the avodah itself.
export const BYE = {
  free: [['I have to run. All the best!', 'Run in good health! But not here, please.'], ['It was good to meet you. Shalom!', 'Shalom, shalom! Send regards to whoever we have in common.'], ['Somebody is waiting for me. Be well!', 'Somebody is waiting for me, too. Since yesterday. Be well!'], ['I will let you go. All the best!', 'You are letting me go? I was being polite! All the best!']],
  work: [['Let us get back to the korban', 'Of course. That is why we came.'], ['We will finish this another time', 'We will. My aunt has plenty more cousins.']],
};

// Who comes to each building or place: the names, where they come from, and what fits there out of everything above and out of TANGENTS, by id.
//   only: nothing else is said there    not: all but these    few: what a kohen is called where there are only a few, whom everybody knows. They have no made-up names, and answer only shalom or what they do
//   mourner: what the mourner says there, and what is said about him. Without it there is none    guest: what a woman is called    gate: where she asks the way to    talks: which words the owner of a korban uses in data/conversations.js    unsaid: the lines of people/words.js that don't fit (it is no mountain, and nobody carries olives in the midbar)    levi: a levi's home, for where the others are from a shevet
const SIDES = { east: ['Yehudah', 'Yissachar', 'Zevulun'], south: ['Reuven', 'Shimon', 'Gad'], west: ['Efraim', 'Menashe', 'Binyamin'], north: ['Dan', 'Asher', 'Naftali'] }; // Bamidbar 2
const SHEVATIM = Object.entries(SIDES).flatMap(([side, l]) => l.map(name => ({ name, side }))), EARLY = ['Natan', 'Elisha', 'Gamliel', 'Menachem', 'Ovadya', 'Baruch', 'Nachum'];
const CAMP = ['crowd-9', 'crowd-14', 'camp-2', 'quiet-1', 'quiet-3', 'way-2', 'load-3', 'thanks-2', 'tent'];
const camp = (more, few, talks = 'camp') => ({ names: EARLY, from: SHEVATIM.map(s => ({ town: `shevet ${s.name}`, side: s.side })), only: [...CAMP, ...more], few, talks, unsaid: ['bump-4', 'bump-5'], levi: 'shevet Levi', guest: 'A woman of the camp', gate: 'the gate' });
const land = place => ({ names: EARLY, from: SHEVATIM.map(s => ({ town: `the land of ${s.name}` })), talks: 'mishkan', unsaid: ['bump-4'], levi: 'a city of the Leviim', guest: `A visitor to ${place}`, gate: 'the gate',
  only: ['crowd-1', 'crowd-2', 'crowd-3', 'crowd-9', 'crowd-11', 'crowd-12', 'crowd-13', 'crowd-14', 'quiet-1', 'quiet-2', 'quiet-3', 'duty-1', 'duty-3', 'levi-2', 'way-1', 'way-2', 'way-3', 'water-1', 'water-2', 'load-1', 'load-2', 'thanks-2', 'donkey', 'wedding', 'cousins'] });
const ELSEWHERE = ['camp-1', 'camp-2', 'camp-3', 'duty-4', 'load-3', 'tent'], towns = l => l.map(town => ({ town }));
export const FOLK = {
  // In the midbar the kohanim are Aharon and his sons, so nobody makes up what they say. That they are still few in Gilgal is a guess.
  midbar: camp(['camp-1'], 'One of the sons of Aharon'), gilgal: camp(['camp-3', 'duty-4'], 'A kohen', 'gilgal'), shiloh: land('Shiloh'), nov: land('Nov'), givon: land('Givon'),
  // Homes that are found in Tanach. The fifteen steps and the tailor from Tzippori belong to the time of the Mishnah.
  rishon: { names: NAMES, from: towns(['Chevron', 'Yericho', 'Beis Lechem', 'Teko’a', 'Ein Gedi']), not: [...ELSEWHERE, 'crowd-10', 'thanks-1', 'ladder'], mourner: MOURNERS_GATE, guest: 'A visitor to Yerushalayim', gate: 'the gate' },
  other: { names: NAMES, from: towns(TOWNS), not: [...ELSEWHERE, 'thanks-2'], mourner: MOURNER, guest: 'A visitor to Yerushalayim', gate: 'the Ezras Nashim' },
};
// The camp of Yisrael around the Mishkan. There everybody is from the shevet whose camp he stands in.
FOLK.machane = { ...camp([], 'One of the sons of Aharon'), gate: 'the Mishkan' };
export const folkOf = plan => plan?.machane ? FOLK.machane : FOLK[plan?.measures?.place] || (plan?.rishon ? FOLK.rishon : FOLK.other);
export const suits = (folk, l) => folk.only ? folk.only.includes(l.id) : !folk.not.includes(l.id);
