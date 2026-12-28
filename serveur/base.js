/* Hub STEM4ALL · base du serveur : SQLite, dans un seul fichier · by TunBraille · Project STEM4ALL
   Mêmes fonctions que la base en mémoire de assets/js/noyau.js. Aucune installation : SQLite est déjà dans Node. */
'use strict';
const { DatabaseSync } = require('node:sqlite');

module.exports = function ouvre(fichier, TABLES) {
  const db = new DatabaseSync(fichier), q = n => `"${n}"`, cols = {}, pretes = new Map();
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 4000; PRAGMA secure_delete = ON');
  for (const t in TABLES) {
    const C = cols[t] = ['id', ...TABLES[t].champs.split(' ')];
    db.exec(`CREATE TABLE IF NOT EXISTS ${q(t)} (id TEXT PRIMARY KEY NOT NULL, ${C.slice(1).map(q).join(', ')}) WITHOUT ROWID`);
    /* une version plus récente du Hub peut avoir un champ de plus */
    const a = db.prepare(`PRAGMA table_info(${q(t)})`).all().map(l => l.name); C.filter(c => !a.includes(c)).forEach(c => db.exec(`ALTER TABLE ${q(t)} ADD COLUMN ${q(c)}`));
    TABLES[t].index.split(' ').filter(Boolean).forEach(i => { const c = i.replace('!', ''); db.exec(`CREATE ${i.endsWith('!') ? 'UNIQUE ' : ''}INDEX IF NOT EXISTS ${q(`i_${t}_${c}`)} ON ${q(t)} (${q(c)})`); });
  }
  const p = sql => { let s = pretes.get(sql); if (!s) pretes.set(sql, s = db.prepare(sql)); return s; };
  const champ = (t, c) => { if (!cols[t] || !cols[t].includes(c)) throw new Error(`champ inconnu : ${t}.${c}`); return q(c); }, table = t => { if (!cols[t]) throw new Error('table inconnue : ' + t); return q(t); };
  let ouverte = false;
  return {
    un: (t, id) => { const l = p(`SELECT * FROM ${table(t)} WHERE id = ?`).get(String(id)); return l ? { ...l } : null; },
    par: (t, c, v) => p(`SELECT * FROM ${table(t)} WHERE ${champ(t, c)} = ?`).all(v).map(l => ({ ...l })),
    tout: t => p(`SELECT * FROM ${table(t)}`).all().map(l => ({ ...l })),
    nombre: (t, c, v) => c ? p(`SELECT COUNT(*) n FROM ${table(t)} WHERE ${champ(t, c)} = ?`).get(v).n : p(`SELECT COUNT(*) n FROM ${table(t)}`).get().n,
    groupe: (t, c, f, v) => Object.fromEntries(p(`SELECT ${champ(t, c)} c, COUNT(*) n FROM ${table(t)} WHERE ${champ(t, f)} = ? GROUP BY 1`).all(v).map(l => [l.c, l.n])),
    mets: (t, l) => { p(`INSERT INTO ${table(t)} (${cols[t].map(q).join(', ')}) VALUES (${cols[t].map(() => '?').join(', ')}) ON CONFLICT(id) DO UPDATE SET ${cols[t].slice(1).map(c => `${q(c)} = excluded.${q(c)}`).join(', ')}`).run(...cols[t].map(c => l[c] === undefined ? null : l[c])); },
    ote: (t, c, v) => { p(`DELETE FROM ${table(t)} WHERE ${champ(t, c)} = ?`).run(v); },
    perime: (t, c, v) => { p(`DELETE FROM ${table(t)} WHERE ${champ(t, c)} < ?`).run(v); },
    /* tout passe, ou rien */
    tx: f => { if (ouverte) return f(); db.exec('BEGIN IMMEDIATE'); ouverte = true; try { const r = f(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } finally { ouverte = false; } },
    sauve: vers => { db.prepare('VACUUM INTO ?').run(vers); },
    ferme: () => { pretes.clear(); db.close(); }
  };
};
