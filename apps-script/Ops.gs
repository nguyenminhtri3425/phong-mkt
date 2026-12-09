// TỰ SINH từ src/ bởi scripts/build.mjs — đừng sửa trực tiếp file này.
/* Logic dữ liệu dùng chung giữa trình duyệt (app.js) và máy chủ Apps Script (Ops.gs).
 * © 2026 HomieSkin Marketing Team.
 */
(function (root) {
  'use strict';
  var STATUSES = ['todo', 'doing', 'review', 'wait', 'done', 'cancel'];
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function normTask(t) {
    t = Object.assign({ p: 'Chưa ghi tên', c: 'Khác', t: '', q: null, d: [], s: 'todo', link: null, rec: false, src: '', inf: false }, t);
    if (STATUSES.indexOf(t.s) < 0) t.s = 'todo';
    t.d = (t.d || []).map(Number).filter(function (x) { return x > 0; }).sort(function (a, b) { return a - b; });
    if (!t.pr) t.pr = 'med';
    if (!t.cm) t.cm = [];
    if (!t.hist) t.hist = [];
    if (typeof t.rev !== 'number') t.rev = 0;
    return t;
  }
  /** Migrate từ v2 (bản artifact cũ) lên v3. v3 thêm: pr, due, rv, cm, hist, grp, step, rev; kpi theo tháng. */
  function migrateState(s) {
    s = s || {};
    var out = { v: 3, months: {}, kpi: s.kpi || {}, ver: s.ver || 0 };
    Object.keys(s.months || {}).forEach(function (k) { out.months[k] = (s.months[k] || []).map(normTask); });
    return out;
  }
  /** Mảng gọn của bản cũ: [id, month, person, category, task, qty, days[], sheetStatus, link, row, inferred] */
  function migrateRef(ref) {
    if (!ref) return { months: {} };
    if (ref.months) { var o = { months: {} }; Object.keys(ref.months).forEach(function (k) { o.months[k] = ref.months[k].map(normTask); }); return o; }
    var out = { months: {} };
    (Array.isArray(ref) ? ref : []).forEach(function (a) {
      var m = a[1];
      (out.months[m] = out.months[m] || []).push(normTask({ id: a[0], p: a[2], c: a[3], t: a[4], q: a[5], d: a[6], s: a[7], link: a[8], src: 'Sheet · dòng ' + a[9], inf: a[10] }));
    });
    return out;
  }

  /** Áp dụng thao tác lên state (dùng chung logic với server Apps Script). */
  function applyOpsLocal(state, ops) {
    var conflicts = [];
    ops.forEach(function (op) {
      var list = state.months[op.m];
      if (op.op === 'month') {
        if (list) { conflicts.push({ op: op, reason: 'Tháng đã tồn tại' }); return; }
        state.months[op.m] = (op.tasks || []).map(function (t) { t = normTask(t); t.rev = 1; return t; });
        return;
      }
      if (op.op === 'dropMonth') { delete state.months[op.m]; return; }
      if (op.op === 'kpi') { state.kpi[op.m] = state.kpi[op.m] || {}; if (op.target == null || op.target === '') delete state.kpi[op.m][op.person]; else state.kpi[op.m][op.person] = +op.target; return; }
      if (!list) { conflicts.push({ op: op, reason: 'Không có tháng ' + op.m }); return; }
      var idx = -1;
      for (var i = 0; i < list.length; i++) if (list[i].id === (op.task ? op.task.id : op.id)) { idx = i; break; }
      if (op.op === 'upsert') {
        var t = normTask(clone(op.task));
        if (idx >= 0) {
          if (op.base != null && list[idx].rev !== op.base) { conflicts.push({ op: op, reason: 'Người khác đã sửa task này', id: t.id }); return; }
          t.rev = (list[idx].rev || 0) + 1; list[idx] = t;
        } else {
          if (op.base != null && op.base > 0) { conflicts.push({ op: op, reason: 'Task đã bị xóa', id: t.id }); return; }
          t.rev = 1;
          if (op.at != null && op.at >= 0 && op.at <= list.length) list.splice(op.at, 0, t); else list.push(t);
        }
      } else if (op.op === 'delete') {
        if (idx < 0) return;
        if (op.base != null && list[idx].rev !== op.base) { conflicts.push({ op: op, reason: 'Người khác đã sửa task này', id: op.id }); return; }
        list.splice(idx, 1);
      }
    });
    state.ver = (state.ver || 0) + 1;
    return conflicts;
  }


  var api = { normTask: normTask, migrateState: migrateState, migrateRef: migrateRef, applyOps: applyOpsLocal, STATUSES: STATUSES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MktOps = api;
})(this);
