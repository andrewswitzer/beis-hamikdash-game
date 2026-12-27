// The citations of src/data/sources.js are written for people: "Middos 2:1; Rambam, Beis HaBechirah 5:1, 5:6". read() makes a list of [name, address on Sefaria] out of one.
// What it doesn't know, such as "with Bartenura", is left out, and the line itself is always shown as it was written.
const MT = 'Mishneh_Torah%2C_', RAMBAM = { 'Beis HaBechirah': 'The_Chosen_Temple', 'Klei HaMikdash': 'Vessels_of_the_Sanctuary_and_Those_Who_Serve_Therein', 'Bias HaMikdash': 'Admission_into_the_Sanctuary', 'Temidin uMusafin': 'Daily_Offerings_and_Additional_Offerings', 'Maaseh HaKorbanos': 'Sacrificial_Procedure', Sanhedrin: 'The_Sanhedrin_and_the_Penalties_within_Their_Jurisdiction', 'Megillah Vachanukah': 'Scroll_of_Esther_and_Hanukkah', 'Kiddush Hachodesh': 'Sanctification_of_the_New_Month', Taaniyos: 'Fasts' };
const BOOKS = { Middos: 'Mishnah_Middot', Shekalim: 'Mishnah_Shekalim', Keilim: 'Mishnah_Kelim', Yoma: 'Mishnah_Yoma', Zevachim: 'Mishnah_Zevachim', Berachos: 'Mishnah_Berakhot', Taanis: 'Mishnah_Taanit', 'Rosh Hashanah': 'Mishnah_Rosh_Hashanah', Avos: 'Pirkei_Avot', Tamid: 'Mishnah_Tamid', Sukkah: 'Mishnah_Sukkah', Arachin: 'Mishnah_Arakhin', Shemos: 'Exodus', Vayikra: 'Leviticus', Bamidbar: 'Numbers', 'Melachim I': 'I_Kings', 'Melachim II': 'II_Kings', 'Divrei Hayamim I': 'I_Chronicles', 'Divrei Hayamim II': 'II_Chronicles', Yirmiyahu: 'Jeremiah', Yechezkel: 'Ezekiel', Eichah: 'Lamentations' };
const DAF = { Yoma: 'Yoma', Zevachim: 'Zevachim', Sukkah: 'Sukkah', 'Bava Basra': 'Bava_Batra', Taanis: 'Taanit', Shabbos: 'Shabbat', Menachos: 'Menachot', Pesachim: 'Pesachim', Eruvin: 'Eruvin', 'Bava Kamma': 'Bava_Kamma', 'Bava Metzia': 'Bava_Metzia' };
const find = (list, name) => { const k = Object.keys(list).find(q => q.toLowerCase() === name.toLowerCase()); return k && [k, list[k]]; };
export function read(text) {
  const out = [], add = (name, at) => { if (!out.some(q => q[1] === at)) out.push([name, at]); };
  for (let part of text.split(';')) {
    part = part.trim(); const his = /^Rambam\b,?\s*/.test(part); part = part.replace(/^(Rambam|Mishnah)\b,?\s*/, ''); const m = /^([A-Za-z][A-Za-z ]*?)?\s*(\d.*)$/.exec(part); if (!m) continue;
    const name = (m[1] || '').trim(), book = his || find(RAMBAM, name) && !find(BOOKS, name) ? find(RAMBAM, name || 'Beis HaBechirah') : null;
    for (const at of m[2].split(',')) {
      const v = /^\s*(\d+):(\d+)(?:-(\d+))?(?![\d:])/.exec(at), d = /^\s*(\d+)([ab])(?!-?[\w])/.exec(at); if (/^\s*\d+:\d+-\d+:/.test(at)) continue;
      if (v && (book || find(BOOKS, name))) { const [n, b] = book || find(BOOKS, name); add(`${book ? 'Rambam, ' : ''}${n} ${v[1]}:${v[2]}${v[3] ? `-${v[3]}` : ''}`, `${book ? MT : ''}${b}.${v[1]}.${v[2]}${v[3] ? `-${v[3]}` : ''}`); }
      else if (d && !his && find(DAF, name)) { const [n, b] = find(DAF, name); add(`${n} ${d[1]}${d[2]}`, `${b}.${d[1]}${d[2]}`); } else break;
    }
  }
  return out;
}
