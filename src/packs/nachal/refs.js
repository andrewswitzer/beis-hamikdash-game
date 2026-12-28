const S = 'https://www.sefaria.org/', on = (who, book) => (c, v) => [`${who}, Yechezkel ${c}:${v}`, `${S}${book}_on_Ezekiel.${c}.${v}`];
export const Y = v => [`Yechezkel 47:${v}`, `${S}Ezekiel.47.${v}`], RASHI = on('Rashi', 'Rashi'), RADAK = on('Radak', 'Radak'), MD = on('Metzudas David', 'Metzudat_David');
export const YOMA = d => [`Yoma ${d}`, `${S}Yoma.${d}`], BER = ['Mishnah Berachos 6:1', `${S}Mishnah_Berakhot.6.1`];
