// How a line is cut into sentences and named. tools/record.py does the same thing, so the two must agree. A line that is said is one recording, named by its sentences joined with a space.
export const clean = t => t.normalize('NFC').replace(/[“”„"«»]/g, '').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
export const sentences = t => clean(t).split(/(?<=[.!?…])\s+/).filter(s => /[\p{L}\p{N}]/u.test(s));
// FNV-1a over the UTF-8 bytes, as eight hex digits.
export const key = s => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(s)) h = Math.imul(h ^ b, 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); };
// Words for a voice that reads what is written: the letter that stands for the Name is said as Hashem, and the names of Hashem are said as they are said in a story. A date or a chapter with the same letter stays as it is.
export const aloud = t => t.replace(/(?<![\u05b0-\u05ea])([ולבכשמד]{0,2})ה['׳’](?![\u05b0-\u05ea])/g, (all, pre, i) => /(^|[^א-ת])(יום|משנה|פרק|פרקים|דף|הלכה|פסוק|סימן|שנת)\s+$/.test(t.slice(0, i)) ? all : pre + 'השם').replace(/(א[\u05b0-\u05c7]*ל[\u05b0-\u05c7]*ו?[\u05b0-\u05c7]*)ה(?=[\u05b0-\u05c7]*י)/g, '$1ק');
