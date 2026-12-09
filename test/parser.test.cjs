// Test parser Google Sheet và logic thao tác dữ liệu. Chạy: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../src/parser.js');
const O = require('../src/ops.js');

const W = 'FFFFFFFF';
/** Tạo grid giả: rows là mảng các mảng giá trị; colors: {"r,c": "FFxxxxxx"} (0-based). */
function grid(title, rows, merges = [], colors = {}, links = {}) {
  return {
    title,
    rows: rows.map((r, i) => r.map((v, j) => [v == null ? '' : String(v), colors[i + ',' + j] || W, links[i + ',' + j] || null])),
    merges
  };
}
const HDR = ['Nhân viên', 'Danh mục công việc', 'Chi tiết', 'Số lượng', 'Hiệu quả', 'Ngân sách', 'T2', 'T3', 'T4'];

test('tháng cơ bản: người gộp ô, danh mục kế thừa, ngày theo chữ và màu', () => {
  const g = grid('Tháng 11', [
    ['BÁO CÁO THÁNG 11.2026'],
    HDR,
    ['', '', '', '', '', '', '01/11', '02/11', '03/11'],
    ['Minh Thư', 'Video', 'Quay video A', '1', '', '', 'x', '', ''],
    ['', '', 'Dựng video B', '', '', '', '', '', ''],
    ['', 'Tiktok', 'Đăng bài', '2', '', '', '', '', ''],
    ['Ngọc Ngân', 'SEO', 'Viết bài', '', '', '', '', '', '']
  ], [[3, 6, 0, 1]], { '4,7': 'FFFF9900', '5,8': 'FFB6D7A8', '6,2': 'FFFFFF00' }, { '3,2': 'https://drive.google.com/x' });
  const r = P.parseMonthSheet(g);
  assert.equal(r.month, '2026-11');
  assert.equal(r.tasks.length, 4);
  const [a, b, c, d] = r.tasks;
  assert.deepEqual([a.p, a.c, a.d, a.q, a.link, a.s], ['Minh Thư', 'Video', [1], 1, 'https://drive.google.com/x', 'todo']);
  assert.deepEqual([b.p, b.c, b.d, b.s], ['Minh Thư', 'Video', [2], 'todo'], 'màu cam = chỉ lên lịch');
  assert.deepEqual([c.c, c.d, c.s, c.q], ['Tiktok', [3], 'done', 2], 'màu xanh lá ở ô ngày = xong');
  assert.deepEqual([d.p, d.s], ['Ngọc Ngân', 'doing'], 'màu vàng ở ô Chi tiết = đang làm');
  assert.equal(a.id, '2026-11-r4');
});

test('cột LƯU Ý (Tháng 9, 10) làm lệch cột; ngày ghi nhầm tháng bị bỏ', () => {
  const g = grid('Tháng 10', [
    ['BÁO CÁO'],
    ['Nhân viên', 'Danh mục công việc', 'Chi tiết', 'LƯU Ý', 'Số lượng', 'Hiệu quả', 'Ngân sách', 'T3', 'T4', 'T5', 'T6'],
    ['', '', '', '', '', '', '', '01/09', '02/09', '01/10', '02/10'],
    ['Ngọc Ngân', 'Web', 'Task 1', 'Gấp', '3', '', '', 'x', '', '', 'y']
  ]);
  const r = P.parseMonthSheet(g);
  assert.equal(r.tasks[0].q, 3);
  assert.equal(r.tasks[0].note, 'Gấp');
  assert.deepEqual(r.tasks[0].d, [2], 'chỉ cột tháng 10 được tính');
  assert.ok(r.warnings.length);
});

test('dòng ngày toàn bộ ghi sai tháng → sửa theo tên tab', () => {
  const g = grid('Tháng 10', [
    HDR,
    ['', '', '', '', '', '', '01/09', '02/09', '03/09'],
    ['A', 'X', 'T', '', '', '', '', 'x', '']
  ]);
  const r = P.parseMonthSheet(g);
  assert.equal(r.month, '2026-10');
  assert.deepEqual(r.tasks[0].d, [2]);
});

test('khối không ghi tên gán theo thứ tự và đánh dấu inf', () => {
  const g = grid('Tháng 12', [
    HDR,
    ['', '', '', '', '', '', '01/12', '02/12', '03/12'],
    ['', 'Quay', 'Video 1', '', '', '', '', '', ''],
    ['', '', 'Video 2', '', '', '', '', '', ''],
    ['Minh Thư', 'Video', 'Video 3', '', '', '', '', '', ''],
    ['', 'Live', 'Live 1', '', '', '', '', '', ''],
    ['', 'Khác', 'Việc lạ', '', '', '', '', '', '']
  ], [[2, 4, 0, 1], [4, 5, 0, 1], [5, 6, 0, 1], [6, 7, 0, 1]]);
  const r = P.parseMonthSheet(g);
  assert.deepEqual(r.tasks.map((t) => [t.p, t.inf]), [['Sỹ Hoàng', true], ['Sỹ Hoàng', true], ['Minh Thư', false], ['Minh Thư', true], ['Chưa ghi tên', true]]);
});

test('khối không tên bắt đầu bằng dòng lẻ rồi tới ô gộp trống vẫn là một khối (Tháng 11)', () => {
  const g = grid('Tháng 11', [
    HDR,
    ['', '', '', '', '', '', '01/11', '02/11', '03/11'],
    ['', 'Quay', 'Video dài', '', '', '', '', '', ''],
    ['', '', 'Video ngắn', '', '', '', '', '', ''],
    ['', 'Thiết kế', 'Bảng tên', '', '', '', '', '', ''],
    ['Minh Thư', 'Video', 'Video X', '', '', '', '', '', '']
  ], [[3, 5, 0, 1], [5, 6, 0, 1]]);
  const r = P.parseMonthSheet(g);
  assert.deepEqual(r.tasks.map((t) => t.p), ['Sỹ Hoàng', 'Sỹ Hoàng', 'Sỹ Hoàng', 'Minh Thư']);
  assert.equal(r.tasks[2].c, 'Thiết kế');
});

test('header lặp giữa bảng bị bỏ qua, dừng ở NOTE:, tháng không có cột ngày', () => {
  const g = grid('Tháng 4', [
    ['BÁO CÁO THÁNG'],
    ['Nhân viên', 'Danh mục công việc', 'Chi tiết', 'Số lượng', 'Hiệu quả', 'Ngân sách', 'KPI 2026', 'Hạng mục'],
    ['Sỹ Hoàng', 'Quay', 'Video quy trình', '1', '', '', 'Sỹ Hoàng', 'Quay dựng'],
    ['Nhân viên', 'Danh mục công việc', 'Chi tiết', 'Số lượng'],
    ['Minh Thư', 'Video', 'Video X', '1'],
    ['NOTE:', '', '', ''],
    ['', '', 'Không được đọc', '']
  ]);
  const r = P.parseMonthSheet(g);
  assert.deepEqual(r.tasks.map((t) => t.t), ['Video quy trình', 'Video X']);
  assert.equal(r.dayCols, 0);
  assert.equal(r.tasks[1].p, 'Minh Thư');
});

test('parseDayCell và statusOfColor', () => {
  assert.deepEqual(P.parseDayCell('01/11'), { d: 1, m: 11 });
  assert.deepEqual(P.parseDayCell('5/12/2026'), { d: 5, m: 12 });
  assert.deepEqual(P.parseDayCell('46327'), { d: 1, m: 11 });
  assert.equal(P.parseDayCell('T2'), null);
  assert.equal(P.statusOfColor('FF93C47D'), 'done');
  assert.equal(P.statusOfColor('ffea9999'), 'wait');
  assert.equal(P.statusOfColor('FFFF9900'), null);
});

test('gridFromApiSheet chuyển màu RGB sang mã FF', () => {
  const g = P.gridFromApiSheet({ properties: { title: 'Tháng 11' }, data: [{ rowData: [{ values: [{ formattedValue: 'a', effectiveFormat: { backgroundColor: { red: 1, green: 1, blue: 0 } } }] }] }], merges: [{ startRowIndex: 1, endRowIndex: 3, startColumnIndex: 0, endColumnIndex: 1 }] });
  assert.deepEqual(g.rows[0][0], ['a', 'FFFFFF00', null]);
  assert.deepEqual(g.merges[0], [1, 3, 0, 1]);
});

// ---------------- ops ----------------
function st() { return O.migrateState({ v: 2, months: { '2026-12': [{ id: 'a', p: 'X', c: 'C', t: 'Task A', d: [3], s: 'todo' }] } }); }

test('migrate v2 → v3 thêm trường mặc định', () => {
  const s = st();
  assert.equal(s.v, 3);
  const t = s.months['2026-12'][0];
  assert.deepEqual([t.pr, t.cm, t.hist, t.rev], ['med', [], [], 0]);
});

test('upsert tăng rev; base sai → xung đột, không ghi đè', () => {
  const s = st();
  const t = Object.assign({}, s.months['2026-12'][0], { s: 'done' });
  assert.equal(O.applyOps(s, [{ op: 'upsert', m: '2026-12', task: t, base: 0 }]).length, 0);
  assert.equal(s.months['2026-12'][0].rev, 1);
  const other = Object.assign({}, t, { s: 'wait' });
  const c = O.applyOps(s, [{ op: 'upsert', m: '2026-12', task: other, base: 0 }]);
  assert.equal(c.length, 1);
  assert.equal(s.months['2026-12'][0].s, 'done');
});

test('tạo tháng, xóa task, KPI', () => {
  const s = st();
  assert.equal(O.applyOps(s, [{ op: 'month', m: '2027-01', tasks: [{ id: 'b', t: 'B', p: 'Y' }] }]).length, 0);
  assert.equal(O.applyOps(s, [{ op: 'month', m: '2027-01', tasks: [] }]).length, 1, 'tháng đã có → xung đột');
  O.applyOps(s, [{ op: 'delete', m: '2026-12', id: 'a' }, { op: 'kpi', m: '2026-12', person: 'X', target: 10 }]);
  assert.equal(s.months['2026-12'].length, 0);
  assert.equal(s.kpi['2026-12'].X, 10);
});

// ---------------- dữ liệu thật (tùy chọn) ----------------
const fs = require('node:fs');
const path = require('node:path');
const fixtures = process.env.SHEET_FIXTURES;
test('dữ liệu thật khớp số liệu bàn giao 09/12/2026', { skip: !fixtures && 'đặt SHEET_FIXTURES=<thư mục grid JSON> để chạy' }, () => {
  const expect = { 1: 98, 3: 39, 4: 69, 5: 53, 6: 51, 7: 73, 8: 80, 9: 74, 10: 55, 11: 51, 12: 6 };
  let total = 0;
  for (const [m, n] of Object.entries(expect)) {
    const g = JSON.parse(fs.readFileSync(path.join(fixtures, `Tháng ${m}.json`), 'utf8'));
    const r = P.parseMonthSheet(g);
    assert.equal(r.tasks.length, n, `Tháng ${m}`);
    total += n;
  }
  assert.equal(total, 649);
});
