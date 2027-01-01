/* Hub STEM4ALL · base du serveur sur un PC : SQLite, dans un seul fichier · by TunBraille · Project STEM4ALL
   Aucune installation : SQLite est déjà dans Node. Les tables et les recherches sont dans base-commune.js. */
'use strict';
const { DatabaseSync } = require('node:sqlite'), commune = require('./base-commune.js');

module.exports = function ouvre(fichier, TABLES) {
  const db = new DatabaseSync(fichier), pretes = new Map();
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 4000; PRAGMA secure_delete = ON');
  const p = sql => { let s = pretes.get(sql); if (!s) pretes.set(sql, s = db.prepare(sql)); return s; };
  const base = commune({
    tous: (sql, v = []) => p(sql).all(...v).map(l => ({ ...l })), fait: (sql, v) => { if (v) p(sql).run(...v); else db.exec(sql); },
    tx: f => { db.exec('BEGIN IMMEDIATE'); try { const r = f(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } }
  }, TABLES);
  base.prepare(); pretes.clear();      // les tables viennent peut-être de changer
  return Object.assign(base, { sauve: vers => { db.prepare('VACUUM INTO ?').run(vers); }, ferme: () => { pretes.clear(); db.close(); } });
};
