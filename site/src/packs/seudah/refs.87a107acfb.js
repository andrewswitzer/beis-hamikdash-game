// The sources of the meals. Every one of them was read in Hebrew.
import { from, gem } from '../days/more.js';
import { R, M } from '../days/kit.js';
export const mo = from("Rambam, Ma'aseh Hakorbanos", 'Mishneh Torah, Sacrificial Procedure'), ter = from('Rambam, Terumos', 'Mishneh Torah, Heave Offerings'), chag = from('Rambam, Chagigah', 'Mishneh Torah, Festival Offering'), ber = from('Rambam, Berachos', 'Mishneh Torah, Blessings');
export const pas = (book, sef) => (c, h) => [`${book} ${c}:${h}`, `https://www.sefaria.org/${sef}.${c}.${h}`];
export const bam = pas('Bamidbar', 'Numbers'), shem = pas('Shemos', 'Exodus'), vay = pas('Vayikra', 'Leviticus'), dev = pas('Devarim', 'Deuteronomy'), teh = pas('Tehillim', 'Psalms');
export const mch = from('Mishnah Chagigah', 'Mishnah Chagigah'), NETZIV = ['Haamek Davar, Vayikra 7:13', 'https://www.sefaria.org/Haamek_Davar_on_Leviticus.7.13'], tosb = ['Tosefta Berachos 5:23', 'https://www.sefaria.org/Tosefta_Berakhot.5.23'];
export const beis = R.beis, psul = R.psul, bias = R.bias, zev = M.zev, eruv = gem('Eruvin', 'Eruvin', '83b'), yoma = gem('Yoma', 'Yoma', '12a'), yoma69 = gem('Yoma', 'Yoma', '69a'), yoma25 = ['Tosafos, Yoma 25a', 'https://www.sefaria.org/Tosafot_on_Yoma.25a'], basra = gem('Bava Basra', 'Bava_Batra', '93b'), kid = gem('Kiddushin', 'Kiddushin', '52b'), yomtov = from('Rambam, Yom Tov', 'Mishneh Torah, Rest on a Holiday'), RASHI = ['Rashi, Vayikra 7:12', 'https://www.sefaria.org/Rashi_on_Leviticus.7.12'], pes = gem('Pesachim', 'Pesachim', '59b');
