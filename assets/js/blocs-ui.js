/* Hub STEM4ALL · éditeur de blocs : affiche le catalogue de blocs.js avec Blockly (chargé au premier usage) · by TunBraille · Project STEM4ALL */
(function (root) {
'use strict';
const K = root.HubBlocs, { B, CATS } = K, CDN = 'https://cdn.jsdelivr.net/npm/blockly@10.4.3/', MSG = {};
let ready = null, defined = null;
const js = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.append(s); });
const load = () => ready || (ready = js(CDN + 'blockly_compressed.js').then(() => js(CDN + 'msg/fr.js')).then(() => { MSG.fr = Object.assign({}, root.Blockly.Msg); return js(CDN + 'msg/ar.js'); }).then(() => { MSG.ar = Object.assign({}, root.Blockly.Msg); }).catch(e => { ready = null; throw e; }));

/* ------------------------------------------------------------ définition des blocs, dans la langue de la page */
function arg(a, ar) {
  if (a.k === 's') return { type: 'input_statement', name: a.n };
  if (a.k === 'v') return Object.assign({ type: 'input_value', name: a.n }, a.cond && { check: ['Boolean', 'Number'] });
  if (a.k === 'd') return { type: 'field_dropdown', name: a.n, options: a.o.map(o => [o[ar ? 1 : 0], o[2]]) };
  return { type: a.k === 'm' ? 'field_multilinetext' : 'field_input', name: a.n, text: a.v || '', spellcheck: false };
}
function define(ar) {
  if (defined === ar) return; defined = ar; const Bl = root.Blockly; Object.assign(Bl.Msg, MSG[ar ? 'ar' : 'fr']);
  for (const t in B) {
    const d = B[t], j = { type: t, colour: CATS[d[0]][2], inputsInline: true };
    d[ar ? 3 : 2].split('\n').forEach((line, n) => { const a = []; j['message' + n] = line.replace(/%(\d)/g, (_, k) => { a.push(arg(d[4][k - 1], ar)); return '%' + a.length; }); j['args' + n] = a; });
    if (d[1] === 's') { j.previousStatement = null; j.nextStatement = null; } if (d[1] === 'v') j.output = d[7] || null;
    Bl.Blocks[t] = { init() {
      this.jsonInit(j); if (/^p_/.test(t)) this.setDeletable(false);
      if (t === 'l_num') this.getField('V').setValidator(v => { const s = String(v).trim().replace(',', '.').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)); return /^-?(0x[0-9a-f]+|\d+\.?\d*|\.\d+)[uUlLfF]*$/i.test(s) ? s : null; });
      d[4].forEach(a => { if (a.k === 't' && a.n === 'N' && d[0] !== 'adv') this.getField('N').setValidator(v => { const s = String(v).normalize('NFD').replace(/[̀-ͯ]/g, '').trim().replace(/[^\w]+/g, '_').replace(/^(\d)/, '_$1'); return s && s !== '_' ? s : null; }); });
    } };
  }
}

/* ------------------------------------------------------------ boîte à outils */
const fly = (t, f, inp) => { const b = { kind: 'block', type: t, fields: {}, inputs: {} }; B[t][4].forEach(a => { if (a.k === 't' || a.k === 'm') b.fields[a.n] = a.v; if (a.k === 'v' && a.sh) b.inputs[a.n] = { shadow: { type: a.sh, fields: { V: a.v } } }; }); Object.assign(b.fields, f); for (const n in inp) b.inputs[n] = inp[n]; return b; };
const LIST = {
  ctl: 't_wait c_rep c_if c_ife c_until c_while c_for c_break t_ms t_us', io: 'io_dw io_aw io_dr io_ar io_mode l_pin l_lvl', cap: 'io_dr io_ar x_dist x_temp x_hum x_pulse', act: 's_tone s_tone2 s_off s_note sv_to', msg: 'm_println m_print m_print2 m_av m_rd e_show m_beg',
  ops: 'l_math l_cmp l_log l_not l_num l_str l_bool l_rnd l_map l_con l_mm l_fn l_neg l_if l_chr l_cast l_bit', adv: 'r_note r_line r_val d_obj d_inc sv_att sv_wr ol_clr ol_size ol_cur ol_prt ol_prl ol_dsp o_call0 o_call1 o_call2 o_val0 o_val1'
};
function toolbox(ar, useful) {
  const c = (k, contents) => Object.assign({ kind: 'category', name: CATS[k][ar ? 1 : 0], colour: CATS[k][2] }, contents), st = k => ({ contents: LIST[k].split(' ').map(t => fly(t)) });
  const u = useful && useful.length ? [{ kind: 'category', name: useful.title || (ar ? 'لهذا النشاط' : 'Pour cette activité'), colour: '#A65A22', contents: useful.map(t => typeof t === 'string' ? fly(t) : t) }] : [];
  return { kind: 'categoryToolbox', contents: [...u, c('ctl', st('ctl')), c('io', st('io')), c('cap', st('cap')), c('act', st('act')), c('msg', st('msg')), c('ops', st('ops')), c('var', { custom: 'HUB_VAR' }), c('fun', { custom: 'HUB_FUN' }), c('adv', st('adv'))] };
}
/* variables et fonctions déjà créées : prêtes à glisser */
function vars(ws) {
  const out = [], seen = new Set(); ws.getAllBlocks(false).forEach(b => {
    const n = /^v_(decl|decl0|arr)$/.test(b.type) && !b.isInFlyout ? b.getFieldValue('N') : b.type === 'c_for' ? b.getFieldValue('N') : ''; if (!n || seen.has(n)) return; seen.add(n);
    if (b.type === 'v_arr') out.push(fly('v_item', { N: n }), fly('v_seti', { N: n })); else { out.push(fly('v_get', { N: n })); if (b.type !== 'c_for' && !/const/.test(b.getFieldValue('T'))) out.push(fly('v_set', { N: n }), fly('v_add', { N: n })); }
  });
  ws.getBlocksByType('f_def', false).forEach(b => b.getFieldValue('P').split(',').map(s => (/(\w+)\s*(\[\])?$/.exec(s.trim()) || [])[1]).filter(Boolean).forEach(n => { if (!seen.has(n)) { seen.add(n); out.push(fly('v_get', { N: n })); } })); const free = n => { let k = 1, m = n; while (seen.has(m)) m = n + ++k; return m; }; return [fly('v_decl', { N: free('compteur') }), fly('v_arr', { N: free('notes') }), ...out];
}
function funs(ws) { const ds = ws.getBlocksByType('f_def', false).map(b => b.getFieldValue('N')); let k = 1, m = 'clignoter'; while (ds.includes(m)) m = 'clignoter' + ++k; const out = [fly('f_def', { N: m }), fly('f_ret'), fly('f_ret0')]; ws.getBlocksByType('f_def', false).forEach(b => { const p = b.getFieldValue('P').trim(), n = p ? Math.min(6, p.split(',').length) : 0, v = b.getFieldValue('T') !== 'void'; out.push(fly('f_call' + n, { N: b.getFieldValue('N') })); if (v) out.push(fly('f_val' + n, { N: b.getFieldValue('N') })); }); return out; }

/* ------------------------------------------------------------ un espace de travail
   o : { ar, css, useful, ro (lecture seule), change(state) } */
class Blocs {
  constructor(el, state, o) {
    const Bl = root.Blockly, c = o.css; define(!!o.ar); this.el = el; this.o = o; el.textContent = ''; el.dir = 'ltr'; const narrow = el.clientWidth < 560;
    const theme = Bl.Theme.defineTheme('hub' + Date.now(), { name: 'hub' + Date.now(), base: Bl.Themes.Zelos || Bl.Themes.Classic, componentStyles: { workspaceBackgroundColour: c('--stage'), toolboxBackgroundColour: c('--surface'), toolboxForegroundColour: c('--ink'), flyoutBackgroundColour: c('--bg'), flyoutForegroundColour: c('--ink'), flyoutOpacity: 1, scrollbarColour: c('--line-2'), scrollbarOpacity: 0.6, insertionMarkerColour: c('--ink'), insertionMarkerOpacity: 0.35 }, fontStyle: { family: '"IBM Plex Sans", "IBM Plex Sans Arabic", system-ui, sans-serif', weight: '600', size: 11 }, startHats: false });
    this.ws = Bl.inject(el, { toolbox: o.ro ? undefined : toolbox(o.ar, o.useful), readOnly: !!o.ro, renderer: 'zelos', rtl: !!o.ar, theme, sounds: false, media: CDN + 'media/', trashcan: !o.ro, horizontalLayout: narrow && !o.ro, zoom: { controls: true, wheel: false, pinch: true, startScale: narrow ? 0.72 : 0.8, maxScale: 1.6, minScale: 0.35, scaleSpeed: 1.15 }, move: { scrollbars: true, drag: true, wheel: true }, grid: { spacing: 26, length: 2, colour: c('--line'), snap: false } });
    const ws = this.ws; if (!o.ro) { ws.registerToolboxCategoryCallback('HUB_VAR', vars); ws.registerToolboxCategoryCallback('HUB_FUN', funs); }
    this.set(state); ws.addChangeListener(e => this.tap(e)); ws.addChangeListener(Bl.Events.disableOrphans);
    ws.addChangeListener(e => { if (this.mute || e.isUiEvent || e.type === 'finished_loading') return; clearTimeout(this.t); this.t = setTimeout(() => { if (!this.ws || this.ws.isDragging()) return; this.stack(); if (o.change) o.change(this.state()); }, 140); });
    this.ro = new ResizeObserver(() => { if (this.ws) Bl.svgResize(this.ws); }); this.ro.observe(el);
  }
  state() { return root.Blockly.serialization.workspaces.save(this.ws); }
  /* charge un programme ; s'il vient du code, les conteneurs sont rangés l'un sous l'autre */
  set(state) {
    const ws = this.ws, s = JSON.parse(JSON.stringify(state)), tops = s.blocks && s.blocks.blocks || (s.blocks = { languageVersion: 0, blocks: [] }).blocks; this.mute = true;
    ['p_vars', 'p_setup', 'p_loop'].forEach((t, i) => { if (!tops.some(b => b.type === t) && !(this.o.ro && t === 'p_vars')) tops.splice(i, 0, { type: t, x: 24, y: 24 + i * 120 }); }); const fresh = !tops.some(b => b.id);
    root.Blockly.Events.disable(); try { ws.clear(); root.Blockly.serialization.workspaces.load(s, ws); } finally { root.Blockly.Events.enable(); }
    if (fresh) { let y = 20; ws.getTopBlocks(true).forEach(b => { const p = b.getRelativeToSurfaceXY(); b.moveBy((this.o.ar ? -20 : 20) - p.x, y - p.y); y += b.getHeightWidth().height + 28; }); }
    ws.clearUndo(); this.home(); setTimeout(() => { this.mute = false; }, 30);
  }
  /* un conteneur qui grandit pousse ceux qui sont en dessous */
  stack() { const Bl = root.Blockly, a = this.ws.getTopBlocks(true).filter(b => !b.previousConnection && !b.outputConnection); Bl.Events.disable(); try { for (let i = 1; i < a.length; i++) { const r = a[i].getBoundingRectangle(); let y = r.top; for (let j = 0; j < i; j++) { const q = a[j].getBoundingRectangle(); if (q.left < r.right && r.left < q.right && y < q.bottom + 20 && r.bottom > q.top) y = Math.max(y, q.bottom + 28); } if (y > r.top) a[i].moveBy(0, y - r.top); } } finally { Bl.Events.enable(); } }
  home() { const ws = this.ws, b = ws.getTopBlocks(true)[0]; if (!b) return; const m = ws.getMetrics(), p = b.getRelativeToSurfaceXY(), s = ws.scale, pad = 14; ws.scroll(this.o.ar ? m.viewWidth - pad - p.x * s : pad - p.x * s, pad - p.y * s); }
  /* toucher un bloc de la boîte sans le glisser : il se range après le bloc choisi, sinon à la fin de la boucle */
  tap(e) {
    const ws = this.ws, Bl = root.Blockly; if (this.mute) return; if (e.type === 'selected') { if (e.newElementId) this.sel = e.newElementId; return; } if (e.type !== 'create' || !e.recordUndo || ws.isDragging()) return; const b = ws.getBlockById(e.blockId); if (!b || b.getParent() || b.isDeadOrDying()) return;
    const end = q => { while (q.getNextBlock()) q = q.getNextBlock(); return q; }, into = t => { const c = ws.getTopBlocks(false).find(q => q.type === t); if (!c) return null; const f = c.getInputTargetBlock('DO'); return f ? end(f).nextConnection : c.getInput('DO').connection; }; let s = this.sel && this.sel !== b.id ? ws.getBlockById(this.sel) : null, to = null;
    if (b.outputConnection) { for (; s && !to; s = s.getParent()) { const i = s.inputList.find(q => q.type === Bl.inputs.inputTypes.VALUE && (!q.connection.targetBlock() || q.connection.targetBlock().isShadow()) && ws.connectionChecker.canConnect(b.outputConnection, q.connection, false)); if (i) to = i.connection; if (!s.outputConnection) break; } if (to) to.connect(b.outputConnection); }
    else if (b.previousConnection) { if (/^(v_decl|v_decl0|v_arr|d_)/.test(b.type)) to = into('p_vars'); else { while (s && !s.previousConnection && s.getParent()) s = s.getParent(); if (s && s.getRootBlock().previousConnection === null && !/^p_vars$/.test(s.getRootBlock().type)) { const d = s.getInput('DO'); to = d && !d.connection.targetBlock() ? d.connection : s.previousConnection ? s.nextConnection : null; } to = to || into('p_loop'); } if (to) to.connect(b.previousConnection); }
    if (to) { if (Bl.common && Bl.common.setSelected) Bl.common.setSelected(b); this.sel = b.id; ws.getToolbox() && ws.getToolbox().clearSelection(); if (this.o.added) this.o.added(b.type); }
  }
  hi(id) { if (id === this.lit) return; this.lit = id; this.ws.highlightBlock(id || null); }
  warn(id, t) { if (this.bad) { const b = this.ws.getBlockById(this.bad); if (b) b.setWarningText(null); this.bad = null; } if (id) { const b = this.ws.getBlockById(id); if (b) { b.setWarningText(t); this.bad = id; this.ws.centerOnBlock(id); } } }
  undo(redo) { this.ws.undo(!!redo); }
  resize() { root.Blockly.svgResize(this.ws); }
  close() { clearTimeout(this.t); this.ro.disconnect(); root.Blockly.hideChaff(); this.ws.dispose(); this.ws = null; this.el.textContent = ''; }
}
root.HubBlocsUI = { load, Blocs, fly };
})(window);
