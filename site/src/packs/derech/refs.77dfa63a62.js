const S = 'https://www.sefaria.org/', on = (who, book) => (c, v) => [`${who}, Yechezkel ${c}:${v}`, `${S}${book}_on_Ezekiel.${c}.${v}`];
export const Y = (c, v) => [`Yechezkel ${c}:${v}`, `${S}Ezekiel.${c}.${v}`], RASHI = on('Rashi', 'Rashi'), RADAK = on('Radak', 'Radak'), MD = on('Metzudas David', 'Metzudat_David'), MALBIM = on('Malbim', 'Malbim');
