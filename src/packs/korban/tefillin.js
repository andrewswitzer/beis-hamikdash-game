// The tefillin shel rosh of the kohanim. The shel yad would come between the kesones and the arm, so nobody has one on during the avodah. The shel rosh is no chatzitzah, and whoever wants to may wear it (Rambam, Klei Hamikdash 10:6). Whoever does the avodah is exempt from tefillin (Tefillin 4:13): about half of the kohanim have them on (person() in src/engine/actors.js), and the player and the Kohen Gadol do. That is our choice.
import { tefillin } from '../../people/figure.js';
const NONE = ['shabbos', 'shavuos', 'rosh', 'yk', 'sukkos', 'hakhel']; // Shabbos and Yom Tov (Rambam, Tefillin 4:10). On chol hamoed it is a machlokes, and the Rambam doesn't rule on it in these halachos. Leaving them out there is our choice.
const WEEKDAY = ['shavuos-bake', 'shavuos-bikkurim', 'yk-week', 'yk-night']; // activities of those days that happen on the days before or after
const film = id => document.body.dataset.mode === 'film' && id?.startsWith('mishnah-'); // these pictures don't know which day they show: Yoma, Sukkah and Tamid all use them
// By day only, from sunrise until sunset (Tefillin 4:10-11).
// RAV: in the midbar they are left out. No source was found that they were worn in the Mishkan there, and two of the four parshiyos are in Devarim, which was said in the fortieth year.
export const worn = (day, hour, id, place) => { const h = ((hour ?? 3) % 24 + 24) % 24; return place !== 'midbar' && h < 12 && (!NONE.includes(day) || WEEKDAY.includes(id)) && !film(id); };
export default { id: 'tefillin', tick(dt, w) { if (w.choice?.day) tefillin(worn(w.choice.day.id, w.hour, w.def?.from?.id, w.plan?.measures?.place)); } };
