// The aveiros for which a chatas is brought in the game, all of them done by mistake. Out of the forty-three for which one Yisrael brings a female lamb or goat (Rambam, Shegagos 1:4).
// `id` is how the game speaks of it everywhere, `name` and `what` stand in the list from which a Yisrael picks, `story` is what happened to him, and `did` is what he says to the kohen.
// The words of the viduy are in src/packs/viduy, and the talks with the owner in src/data/conversations.js.
const S = 'https://www.sefaria.org/', R = (name, book, c, h) => [`Rambam, ${name} ${c}:${h}`, `${S}Mishneh_Torah%2C_${book}.${c}.${h}`];
export const SHEGAGOS = R('Shegagos', 'Offerings_for_Unintentional_Transgressions', 1, 1);
export const PESACH = 'eating chametz on Pesach'; // in the midbar they kept Pesach only once, so there nobody brings a chatas for it
export const AVEIROS = [
  { id: 'eating chelev', name: 'You ate chelev', what: 'You thought that it was permitted fat', story: 'You ate a piece of fat, and later you found out that it was chelev. You didn’t know.', did: 'I ate chelev by mistake', src: R("Ma'achalos Asuros", 'Forbidden_Foods', 7, 1) },
  { id: 'eating blood', name: 'You drank blood', what: 'You thought that it was wine', story: 'It was dark, and you drank from a cup of blood that stood beside a shechitah. You thought that it was wine.', did: 'I ate blood by mistake', src: R("Ma'achalos Asuros", 'Forbidden_Foods', 6, 1) },
  { id: 'melachah on Shabbos', name: 'You did melachah on Shabbos', what: 'You forgot what day it was', story: 'You lit a lamp, and then you found out that it was Shabbos. You had forgotten what day it was.', did: 'I did melachah on Shabbos by mistake', src: R('Shabbos', 'Sabbath', 1, 1) },
  { id: PESACH, name: 'You ate chametz on Pesach', what: 'You thought that it was matzah', story: 'On Pesach you ate what looked like matzah, and later you found out that it was chametz. You didn’t know.', did: 'I ate chametz on Pesach by mistake', src: R("Chametz U'Matzah", 'Leavened_and_Unleavened_Bread', 1, 1) },
  { id: 'eating on Yom Kippur', name: 'You ate on Yom Kippur', what: 'You had lost count of the days', story: 'You had lost count of the days, and you sat down to eat. Then you found out that it was Yom Kippur.', did: 'I ate on Yom Kippur by mistake', src: R('Shevisas Asor', 'Rest_on_the_Tenth_of_Tishrei', 1, 4) },
  { id: 'eating nosar', name: 'You ate nosar', what: 'Meat of a korban, after its time was over', story: 'You ate meat of a korban, and later you found out that its time was already over. You didn’t know.', did: 'I ate nosar by mistake', src: R('Pesulei Hamukdashin', 'Sacrifices_Rendered_Unfit', 18, 10) },
];
export const aveirah = id => AVEIROS.find(a => a.id === id);
// What a Yisrael is asked before he brings his own chatas. `not` leaves some of them out.
export const chooseAveirah = (not = []) => ({ title: 'What happened?', note: 'A chatas is brought only for something that was done by mistake.', any: {}, options: AVEIROS.filter(a => !not.includes(a.id)).map(a => ({ text: a.name, what: a.what, opts: { sin: a.id } })) });
