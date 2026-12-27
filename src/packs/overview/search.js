// Finding an activity by what somebody types, in English or in Hebrew. Every word has to be there, in any order, and the beginning of a word is enough.

// What people type for something that the game calls by another name: the words of the game, and then the others.
const ALSO = [['korban', 'sacrifice offering'], ['olah', 'burnt offering'], ['ketores', 'incense'], ['menorah', 'candelabra candles'], ['lechem hapanim', 'showbread shewbread'], ['mizbeach', 'altar'], ['kohen', 'priest'], ['kohen gadol', 'high priest'], ['levi', 'levite'], ['shechitah', 'slaughter shecht'], ['erev pesach', 'passover'], ['sukkos', 'tabernacles'], ['yom kippur', 'day of atonement'], ['shabbos', 'sabbath'], ['mishkan', 'tabernacle'], ['goral', 'lottery lots'], ['shir', 'song music'], ['sing', 'song music shirah'], ['deshen', 'ash ashes'], ['minchah', 'meal flour'], ['bird', 'dove pigeon'], ['sanhedrin', 'court judges'], ['kodesh hakodashim', 'holy of holies'], ['walk around', 'explore look']];

const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05c7\u200e\u200f]/g, '').toLowerCase().replace(/['’‘"“”׳״`]/g, '');
const words = t => plain(t).split(/[^a-z0-9\u05d0-\u05ea]+/).filter(Boolean);
// What people write around it, as in "how do I light the menorah".
const LITTLE = new Set('a an the to i we you me my want do does can how where is it at in on of for and with bring play see show find something activity activities רוצה איך איפה אני את של עם'.split(' '));
// The same Hebrew word is spelled in many ways in English (Shabbos and Shabbat, ketores and qetoret), so its sound is compared: without vowels, and with letters that sound alike as one. Hebrew letters give the same sounds, so "tehom" finds תהום.
const HEB = { א: '', ב: 'b', ג: 'g', ד: 'd', ה: 'h', ו: '', ז: 'z', ח: 'h', ט: 't', י: '', כ: 'k', ך: 'k', ל: 'l', מ: 'm', ם: 'm', נ: 'n', ן: 'n', ס: 't', ע: '', פ: 'f', ף: 'f', צ: 'z', ץ: 'z', ק: 'k', ר: 'r', ש: 'S', ת: 't' };
const sound = q => (/[a-z]/.test(q) ? q.replace(/tch|tz|ts/g, 'z').replace(/ch|kh/g, 'h').replace(/sh/g, 'S').replace(/th/g, 't').replace(/ph|p/g, 'f').replace(/[cq]/g, 'k').replace(/[wv]/g, 'b').replace(/[aeiouy]/g, '').replace(/s/g, 't') : [...q].map(c => HEB[c] ?? c).join('')).replace(/(.)h$/, '$1').replace(/(.)\1+/g, '$1');
const bare = b => [b, ...[1, 2, 3].filter(n => /^[והבלכמש]+$/.test(b.slice(0, n)) && b.length - n > 2).map(n => b.slice(n))]; // a Hebrew word also without "the", "and", "in" and the like before it
const vowels = q => (q.match(/[aeiou]+/g) || []).map((v, i) => i ? '' : v).join(); // the first vowel, and how many there are
// One letter that is wrong, missing or too many, in the beginning of `b` that is as long as `a`.
function near(a, b) { for (const n of [a.length - 1, a.length, a.length + 1]) { const c = b.slice(0, n); if (c.length !== n || a[0] !== c[0]) continue; let i = 0; while (i < a.length && a[i] === c[i]) i++; let j = 0; while (j < a.length - i && j < n - i && a[a.length - 1 - j] === c[n - 1 - j]) j++; if (Math.max(a.length, n) - i - j <= 1) return true; } return false; }

// What can be found of an activity: `texts` are its lines in both languages.
export function index(texts) { const all = ` ${texts.map(t => words(t).join(' ')).join(' | ')} `, more = ALSO.filter(([a]) => all.includes(` ${a}`)).map(([, b]) => b), list = [...new Set([all, ...more].flatMap(words).flatMap(bare))]; return { words: list, sounds: list.map(sound) }; }
// Gives { list, close }: the ones of `list` that fit, each with its index in `.find`. A word is first looked for as it was typed, and only when nothing has it, by its sound, and then with one wrong letter.
// When nothing has all the words, `close` is true, and the list holds what has the most of them.
export function search(list, text) {
  const typed = words(text), some = typed.filter(q => !LITTLE.has(q)), want = some.length ? some : typed; if (!want.length) return { list, close: false };
  const having = fit => list.filter(o => o.find.words.some((b, i) => fit(b, o.find.sounds[i])));
  const look = q => { const s = sound(q), ways = [b => b.startsWith(q), (b, t) => t === s && (s.length > 2 || (s.length > 1 && vowels(b) === vowels(q))), (b, t) => s.length > 2 && t.startsWith(s), b => q.length > 4 && near(q, b)]; for (const w of ways) { const l = having(w); if (l.length) return l; } return []; };
  const hits = want.map(q => new Set(look(q))), n = o => hits.filter(h => h.has(o)).length, most = Math.max(0, ...list.map(n));
  return { list: most ? list.filter(o => n(o) === most) : [], close: most > 0 && most < want.length };
}
