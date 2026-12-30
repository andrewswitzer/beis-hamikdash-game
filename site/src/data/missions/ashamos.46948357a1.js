// What an asham is brought for in the game: money of another person that somebody denied with a false oath (asham gezelos, Vayikra 5:20-26), and hekdesh that he used by mistake (asham me'ilos, Vayikra 5:14-16).
// The other ashamos aren't here (Rambam, Shegagos 9:1). An asham taluy is a mission of its own.
// `id` is how the game speaks of it everywhere, `name` and `what` stand in the list from which a Yisrael picks, `story` is what happened to him, `did` is what he says to the kohen, and `to` is who gets his money back.
// The words of the viduy are in src/packs/viduy, and the talks with the owner in src/data/conversations.js.
const S = 'https://www.sefaria.org/', R = (name, book) => (c, h) => [`Rambam, ${name} ${c}:${h}`, `${S}Mishneh_Torah%2C_${book}.${c}.${h}`];
export const GEZ = R('Gezeilah', 'Robbery_and_Lost_Property'), MEI = R('Meilah', 'Trespass'), SHEG = R('Shegagos', 'Offerings_for_Unintentional_Transgressions');
export const WAGES = 'a false oath about a worker’s wages', FIGS = 'eating figs of hekdesh';
const told = 'You couldn’t live with that. So you went to him by yourself, and told him the truth.', found = 'Then you found out that it belonged to hekdesh. You didn’t know.';
const money = o => ({ kind: 'money', src: GEZ(7, 2), ...o }), hekdesh = o => ({ kind: 'hekdesh', to: 'The treasurer of hekdesh', ...o });
export const ASHAMOS = [
  money({ id: 'a false oath about a deposit', name: 'You denied that you had somebody’s money', what: 'Your neighbor had left it with you', story: `Your neighbor left money with you. When he asked for it, you said that he had never given you anything, and you even swore to it. ${told}`, did: 'I swore falsely about my neighbor’s money', to: 'Your neighbor' }),
  money({ id: WAGES, name: 'You didn’t pay a worker', what: 'You said that you had already paid him', story: `A man built a wall for you. When he came for his pay, you said that you had already paid him, and you even swore to it. ${told}`, did: 'I swore falsely about a worker’s wages', to: 'The man who built your wall' }),
  money({ id: 'a false oath about a lost pouch', name: 'You kept what somebody had lost', what: 'You had found his pouch', story: `You found a pouch of money, and you knew whose it was. When he asked you about it, you said that you had never seen it, and you even swore to it. ${told}`, did: 'I swore falsely about a pouch that I had found', to: 'The man who lost his pouch' }),
  hekdesh({ id: 'using an axe of hekdesh', name: 'You used an axe of hekdesh', what: 'You thought that it was your brother’s', story: `You found an axe, and you chopped wood with it all morning, until its edge was worn down. You thought that it was your brother’s. ${found}`, did: 'I used an axe of hekdesh by mistake', src: MEI(6, 1) }),
  hekdesh({ id: 'riding a donkey of hekdesh', name: 'You rode a donkey of hekdesh', what: 'You thought that it was your neighbor’s', story: `Your neighbor told you to take his donkey for the day, and you took the wrong one. You rode on it until evening. ${found}`, did: 'I rode a donkey of hekdesh by mistake', src: MEI(6, 4) }),
  hekdesh({ id: FIGS, name: 'You ate figs of hekdesh', what: 'You thought that they were for the workers', story: `You came to work in the Beis Hamikdash, and you ate from a basket of figs. You thought that they were for the workers. ${found}`, did: 'I ate figs of hekdesh by mistake', src: MEI(8, 1) }),
];
export const asham = id => ASHAMOS.find(a => a.id === id);
// What a Yisrael is asked before he brings his own asham. `not` leaves some of them out.
export const chooseAsham = (not = []) => ({ title: 'What happened?', note: 'Before an asham is offered, you give back what you took.', any: {}, options: ASHAMOS.filter(a => !not.includes(a.id)).map(a => ({ text: a.name, what: a.what, opts: { sin: a.id } })) });
