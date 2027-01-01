/* Hub STEM4ALL · la base : tables et recherches, les mêmes sur un PC (base.js) et en ligne (nuage.mjs) · by TunBraille · Project STEM4ALL
   Mêmes fonctions que la base en mémoire de assets/js/noyau.js.
   p, le pilote, sait faire trois choses : tous(sql, valeurs) rend des lignes, fait(sql, valeurs) écrit, tx(fonction) : tout passe, ou rien. */
'use strict';
module.exports = function commune(p, TABLES) {
  const q = n => `"${n}"`, cols = Object.fromEntries(Object.entries(TABLES).map(([t, d]) => [t, ['id', ...d.champs.split(' ')]]));
  const champ = (t, c) => { if (!cols[t] || !cols[t].includes(c)) throw new Error(`champ inconnu : ${t}.${c}`); return q(c); }, table = t => { if (!cols[t]) throw new Error('table inconnue : ' + t); return q(t); };
  const AJOUTE = Object.fromEntries(Object.entries(cols).map(([t, C]) => [t, `INSERT INTO ${q(t)} (${C.map(q).join(', ')}) VALUES (${C.map(() => '?').join(', ')})`]));
  let ouverte = false;
  return {
    /* crée ce qui manque ; une version plus récente du Hub peut avoir un champ de plus */
    prepare() {
      for (const t in cols) {
        const C = cols[t]; p.fait(`CREATE TABLE IF NOT EXISTS ${q(t)} (id TEXT PRIMARY KEY NOT NULL, ${C.slice(1).map(q).join(', ')}) WITHOUT ROWID`);
        const a = p.tous(`PRAGMA table_info(${q(t)})`).map(l => l.name); C.filter(c => !a.includes(c)).forEach(c => p.fait(`ALTER TABLE ${q(t)} ADD COLUMN ${q(c)}`));
        TABLES[t].index.split(' ').filter(Boolean).forEach(i => { const c = i.replace('!', ''); p.fait(`CREATE ${i.endsWith('!') ? 'UNIQUE ' : ''}INDEX IF NOT EXISTS ${q(`i_${t}_${c}`)} ON ${q(t)} (${q(c)})`); });
      }
    },
    un: (t, id) => p.tous(`SELECT * FROM ${table(t)} WHERE id = ?`, [String(id)])[0] || null,
    par: (t, c, v) => p.tous(`SELECT * FROM ${table(t)} WHERE ${champ(t, c)} = ?`, [v]),
    tout: t => p.tous(`SELECT * FROM ${table(t)}`),
    nombre: (t, c, v) => p.tous(`SELECT COUNT(*) n FROM ${table(t)}${c ? ` WHERE ${champ(t, c)} = ?` : ''}`, c ? [v] : [])[0].n,
    groupe: (t, c, f, v) => Object.fromEntries(p.tous(`SELECT ${champ(t, c)} c, COUNT(*) n FROM ${table(t)} WHERE ${champ(t, f)} = ? GROUP BY 1`, [v]).map(l => [l.c, l.n])),
    /* n'écrit que les champs qui changent : les index des autres ne bougent pas, et en ligne chaque ligne écrite compte */
    mets: (t, l) => {
      const o = p.tous(`SELECT * FROM ${table(t)} WHERE id = ?`, [String(l.id)])[0], v = c => l[c] === undefined ? null : l[c]; if (!o) { p.fait(AJOUTE[t], cols[t].map(v)); return; }
      const C = cols[t].filter(c => c !== 'id' && o[c] !== v(c)); if (C.length) p.fait(`UPDATE ${q(t)} SET ${C.map(c => `${q(c)} = ?`).join(', ')} WHERE id = ?`, [...C.map(v), String(l.id)]);
    },
    ote: (t, c, v) => { p.fait(`DELETE FROM ${table(t)} WHERE ${champ(t, c)} = ?`, [v]); },
    perime: (t, c, v) => { p.fait(`DELETE FROM ${table(t)} WHERE ${champ(t, c)} < ?`, [v]); },
    tx: f => { if (ouverte) return f(); ouverte = true; try { return p.tx(f); } finally { ouverte = false; } }
  };
};
