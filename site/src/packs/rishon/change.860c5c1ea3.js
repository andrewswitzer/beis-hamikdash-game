// A mission of Bayis Sheini in Bayis Rishon: the same steps with the same ids, and only the lines that differ. `out` are the steps that aren't here.
export const change = (steps, by, out = []) => { for (const id of [...Object.keys(by), ...out]) if (!steps.some(q => q.id === id)) throw Error(`No step ${id}`); return steps.filter(q => !out.includes(q.id)).map(q => by[q.id] ? { ...q, ...by[q.id] } : q); };
export const SAME = 'How it was done we know only from the Mishnah, which tells about Bayis Sheini.';
