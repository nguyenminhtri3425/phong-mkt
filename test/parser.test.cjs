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

test('nhận diện thương hiệu (Tân Phú Sơn, Radieux, Dr Lab, Synergie)', () => {
  assert.equal(O.detectBrand('Video quy trình nuôi cá tra TPS'), 'tps');
  assert.equal(O.detectBrand('Thiết kế Logo Phú Sơn'), 'tps');
  assert.equal(O.detectBrand('Quỹ cá nhân'), 'chung', '“cá nhân” không phải cá');
  assert.equal(O.detectBrand('Video Quy Trình RadiXO'), 'radieux');
  assert.equal(O.detectBrand('Quay video Melaless'), 'radieux');
  assert.equal(O.detectBrand('SRM DR+LAB'), 'drlab');
  assert.equal(O.detectBrand('In cuốn A4 AYA PEEL'), 'drlab');
  assert.equal(O.detectBrand('Catalogue Synergie'), 'synergie');
  assert.equal(O.detectBrand('Tìm mẫu quà Tết'), 'chung');
});

test('loại công việc và chuẩn hóa hạng mục (ổn định khi chạy lại)', () => {
  const cases = [
    [{ c: 'LIVETREAM', t: 'Live khung giờ vàng' }, 'live', 'Livestream'],
    [{ c: 'SHOPPE', t: 'Cập nhật giá' }, 'san', 'Shopee'],
    [{ c: 'Website + sàn TMĐT', t: 'Viết bài SEO' }, 'seo', 'Website + sàn TMĐT'],
    [{ c: 'SOCIAL', t: 'Thiết kế bài đăng facebook' }, 'social', 'Social'],
    [{ c: 'VIDEO', t: 'SRM DR+LAB' }, 'video', 'Video'],
    [{ c: 'KOL/KOC', t: 'Liên hệ KOL' }, 'san', 'KOL/KOC'],
    [{ c: 'Event', t: 'Workshop Online 15/04' }, 'event', 'Sự kiện']
  ];
  for (const [raw, type, cat] of cases) {
    const a = O.normTask(Object.assign({ p: 'X' }, raw));
    assert.equal(O.workType(a), type, raw.t);
    assert.equal(a.c, cat, raw.c);
    const b = O.normTask(JSON.parse(JSON.stringify(a)));
    assert.equal(b.c, a.c, 'idempotent ' + raw.c);
  }
  const t = O.normTask({ p: 'X', c: 'TÂN PHÚ SƠN', t: 'Chụp sản phẩm' });
  assert.equal(t.b, 'tps'); assert.equal(t.c, 'Chụp ảnh');
});

test('tab KPI Năm: bảng phụ theo từng người, cột lệch, dòng Total', () => {
  const g = [
    ['Nhân viên', 'Danh mục', 'Chi tiết', 'SL', 'Phân loại', 'Số lượng 2025', 'Hiện tại', '% đã đạt được', 'KPI 2026', 'Chi phí sử dụng'],
    ['Sỹ Hoàng', 'Video', 'A', '1', 'Homieskin', '3', '0', '0%', '15'],
    ['', '', '', '', 'Thiết bị', '1', '1', '100%', '1', '12.000.000'],
    ['', '', '', '', 'Total', '4', '1', '', '16'],
    [],
    ['Nhân viên', 'Danh mục', 'KPI 2026', 'Hạng mục', 'Phân loại', 'Số lượng 2025', 'Hiện tại', '%', 'KPI 2026'],
    ['', '', 'Ngọc Ngân', 'Website', 'Viết bài chuẩn seo', '20', '10', '8%', '120'],
    ['Ngọc Ngân', 'SOCIAL', '', '', '', '', '', '', ''],
    ['', '', '', '', 'Seeding', '30', '', '0%', '80']
  ];
  const k = P.parseKpiYear(g);
  assert.equal(k.length, 2);
  assert.equal(k[0].person, 'Sỹ Hoàng'); assert.equal(k[0].rows.length, 2); assert.equal(k[0].total.kpi, 16); assert.equal(k[0].total.cost, 12000000);
  assert.equal(k[1].person, 'Ngọc Ngân'); assert.equal(k[1].rows[0].grp, 'Website'); assert.equal(k[1].rows[1].label, 'Seeding'); assert.equal(k[1].total.kpi, 200);
});

test('tab Hoa hồng: tháng/ngày/khách gộp ô được mang xuống, tiền dạng 2.100.000 đ', () => {
  const g = [[], ['Bảng hoa hồng'], ['HẠNG MỤC', 'Ngày', 'STT', 'Tên sản phẩm', 'Số lượng', 'Giá', 'Tên Khách hàng'],
    ['THÁNG 7', '13/07/2026', '1', 'Mặt nạ A', '1', '2.100.000 đ', 'Spa X'], ['', '', '2', 'Mặt nạ B', '2', '1.000.000 đ'], ['', '27/07/2026', '3', 'Kem C', '', '1.265.000 đ', 'Khách Y']];
  const r = P.parseCommission(g);
  assert.equal(r.length, 3);
  assert.deepEqual([r[1].month, r[1].date, r[1].customer, r[1].amount], ['THÁNG 7', '13/07/2026', 'Spa X', 2000000]);
  assert.equal(r[2].qty, 1); assert.equal(r[2].customer, 'Khách Y');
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

test('tab CẤU HÌNH: đọc theo tiêu đề, bỏ dòng hướng dẫn và dòng VD', () => {
  const people = P.parseConfig('people', [
    ['Mỗi dòng là một người.'], [],
    ['Tên nhân viên', 'Vị trí', 'Còn làm việc', 'Nhãn: Đang làm', 'Nhãn: Xong', 'Đầu ra theo dõi', 'Mẫu quy trình hay dùng'],
    ['Người A', 'Editor', 'Có', 'Đang dựng', 'Đã xuất', 'Video, Chụp ảnh + Thiết kế', 'Video sản phẩm, Bài SEO'],
    ['Người B', 'Host', 'Không', '', '', '', '']
  ]);
  assert.equal(people.length, 2);
  assert.deepEqual([people[0].active, people[1].active], [true, false]);
  assert.deepEqual([people[0].labels.doing, people[0].labels.done, people[0].labels.todo || ''], ['Đang dựng', 'Đã xuất', '']);
  assert.deepEqual(people[0].outputs, ['Video', 'Chụp ảnh + Thiết kế']);
  assert.deepEqual(people[0].wf, ['Video sản phẩm', 'Bài SEO']);

  const wf = P.parseConfig('workflows', [['Mã', 'Tên quy trình', 'Hạng mục', 'Các bước'], ['x', 'Quy trình X', 'Video', 'A → B -> C']]);
  assert.deepEqual(wf[0].steps, ['A', 'B', 'C']);

  const kpi = P.parseConfig('kpi', [
    ['Tháng (MM/YYYY)', 'Nhân viên', 'Loại việc', 'Thương hiệu', 'Mục tiêu'],
    ['VD: 12/2026', 'Người A', 'Video', '', '9'],
    ['12/2026', 'Người A', 'Video', 'Radieux', '10'],
    ['Tháng 1/2027', 'Người A', '', '', '20'],
    ['12/2026', 'Người B', '', '', '']
  ], { year: 2026 });
  assert.deepEqual(kpi.map(k => [k.m, k.p, k.target]), [['2026-12', 'Người A', 10], ['2027-01', 'Người A', 20]]);
  assert.equal(P.monthKey('2026-3'), '2026-03');
});

test('cột "Thương hiệu" trong tab tháng và từ khóa từ CẤU HÌNH - Thương hiệu', () => {
  const g = grid('Tháng 11', [
    ['Nhân viên', 'Danh mục công việc', 'Chi tiết', 'Số lượng', 'Thương hiệu', 'T2'],
    ['', '', '', '', '', '01/11'],
    ['Minh Thư', 'Video', 'Quay video A', '1', 'Synergie', 'x'],
    ['', '', 'Dựng video B', '', '', '']
  ], [[2, 4, 0, 1]]);
  const r = P.parseMonthSheet(g);
  assert.deepEqual(r.tasks.map(t => [t.bs || '', t.d]), [['Synergie', [1]], ['', []]]);
  const t0 = O.normTask(Object.assign({}, r.tasks[0]));
  assert.equal(t0.b, 'synergie', 'cột Thương hiệu thắng từ khóa');

  const fromCat = O.normTask({ p: 'A', c: 'Tân Phú Sơn', t: 'Research đối tác' });
  assert.equal(fromCat.b, 'tps'); assert.equal(O.redetect(fromCat), false, 'hạng mục là tên thương hiệu → giữ khi đồng bộ lại');
  const orig = O.BRANDS.map(b => Object.assign({}, b));
  try {
    const cfg = P.parseConfig('brands', [
      ['Mã', 'Tên hiển thị', 'Màu (mã hex)', 'Từ khóa nhận diện'],
      ['radieux', 'Radieux', '#e14b80', 'Radieux, SP Mới'],
      ['moi', 'Brand Mới', 'xanh', 'Brand Mới, BM1']
    ]);
    O.setBrands(cfg);
    assert.deepEqual(O.BRANDS.map(b => b.id), ['radieux', 'moi', 'chung'], 'luôn có "chung"');
    assert.equal(O.BRANDS[1].color, '#8a93a6', 'màu sai → màu mặc định');
    assert.equal(O.detectBrand('Video SP Mới'), 'radieux');
    assert.equal(O.detectBrand('Post BM1 tháng 12'), 'moi');
    assert.equal(O.brandFromName('Brand Mới'), 'moi');
    const t = { t: 'Video SP Mới', c: 'Video', b: 'chung' };
    assert.equal(O.redetect(t), true); assert.equal(t.b, 'radieux');
    const m = { t: 'Video SP Mới', c: 'Video', b: 'moi', bm: true };
    assert.equal(O.redetect(m), false, 'chọn tay thì giữ nguyên');
  } finally {
    O.setBrands(orig);
  }
  assert.equal(O.detectBrand('SRM DR+LAB'), 'drlab', 'khôi phục quy tắc mặc định');
});

test('tab ĐẦU RA: mỗi dòng thành task đúng tháng, không cần sửa tab tháng', () => {
  const rows = P.parseConfig('outputs', [
    ['Bài đã đăng và việc thêm.'], [],
    ['Tháng (MM/YYYY)', 'Ngày', 'Người', 'Thương hiệu', 'Loại', 'Nội dung', 'Link', 'Trạng thái', 'Ghi chú'],
    ['11/2026', '', 'Người A', 'Tân Phú Sơn', 'SEO', 'Bài A', 'https://example.com/a', 'Đã đăng'],
    ['11/2026', '20/11', 'Người A', 'HomieSkin', 'Facebook', '', 'https://example.com/b'],
    ['', '8/12', 'Người A', 'Synergie', 'Facebook', 'Video B', '', 'Đã đăng', 'Chưa có link'],
    ['12/2026', '', 'Người A', '', 'Quà tặng', 'Việc C', '', 'Chưa cập nhật', 'Việc quan trọng tháng 12'],
    ['12/2026', '', '', '', 'SEO', 'không có người', '', '']
  ], { year: 2026 });
  assert.equal(rows.length, 4);
  assert.deepEqual(rows.map(r => [r.m, r.task.s, r.task.d]), [['2026-11', 'done', []], ['2026-11', 'done', [20]], ['2026-12', 'done', [8]], ['2026-12', 'todo', []]]);
  assert.equal(rows[0].task.id, '2026-11-o4');
  assert.equal(rows[1].task.t, 'Facebook HomieSkin 20/11', 'thiếu nội dung → tự đặt tên');
  assert.equal(rows[3].task.pr, 'high');
  const ts = rows.map(r => O.normTask(r.task));
  assert.deepEqual(ts.map(t => t.b), ['tps', 'chung', 'synergie', 'chung']);
  assert.deepEqual(ts.map(t => O.workType(t)).slice(0, 3), ['seo', 'social', 'social']);
});

test('ĐẦU RA rows attach to month tasks without double counting', () => {
  const O = require('../src/ops.js');
  const S = (id, c, t, q) => ({ id, p: 'Minh Thư', c, t, q: q || null, d: [], s: 'todo', src: 'Sheet Tháng 11 · dòng ' + id });
  const list = [S('a', 'Khác', 'Phát quà'), S('b', 'Khác', 'Check bao bì KCM'), S('c', 'Video', 'Dựng video Super voulum'), S('d', 'SEO & Website', 'Viết bài SEO', 2)];
  const o = (t, c, bs) => ({ id: 'o' + t, p: 'Minh Thư', c, t, bs, d: [], s: 'done', src: 'ĐẦU RA' });
  const r = O.attachOutputs(list, [o('Check bao bì sản phẩm KCM', 'Khác'), o('Video Supervolum Serum', 'Video'), o('Video UV Shield Tone Up', 'Video'), o('SEO 1', 'SEO'), o('SEO 2', 'SEO'), o('SEO 3', 'SEO')]);
  const by = id => r.find(t => t.id === id);
  assert.equal(by('a').outs, undefined);
  assert.equal(by('b').outs.length, 1); assert.equal(by('b').s, 'done');
  assert.equal(by('c').outs.length, 1);
  assert.equal(by('d').outs.length, 2); assert.equal(by('d').s, 'done');
  assert.deepEqual(r.slice(4).map(t => t.t), ['Video UV Shield Tone Up', 'SEO 3']);
  assert.equal(r[4].chk, 'missing'); assert.equal(by('d').chk, undefined);
});

test('ĐẦU RA cancel row lowers an over-counted quantity', () => {
  const O = require('../src/ops.js');
  const t = { id: 'f', p: 'Ngọc Ngân', c: 'Facebook & Social', t: 'Viết bài đăng facebook', bs: 'Tân Phú Sơn', q: 3, d: [], s: 'todo', src: 'Sheet Tháng 11 · dòng 133' };
  const o = (x, s) => ({ id: 'o' + x, p: 'Ngọc Ngân', c: 'Facebook', t: 'Bài fanpage Tân Phú Sơn ' + x, bs: 'Tân Phú Sơn', d: [], s, src: 'ĐẦU RA' });
  const r = O.attachOutputs([t], [o('20/11', 'done'), o('27/11', 'done'), o('thứ 3', 'cancel')]);
  assert.equal(r.length, 1); assert.equal(r[0].q, 2); assert.equal(r[0].qSheet, 3); assert.equal(r[0].outs.length, 2); assert.equal(r[0].s, 'done'); assert.equal(r[0].chk, 'diff'); assert.equal(r[0].noLink, 2);
});

test('ĐẦU RA status: "Chờ đăng" is waiting, not done', () => {
  const g = [['Tháng (MM/YYYY)', 'Ngày', 'Người', 'Thương hiệu', 'Loại', 'Nội dung', 'Link', 'Trạng thái', 'Ghi chú'],
    ['11/2026', '', 'Minh Thư', 'Tân Phú Sơn', 'SEO', 'Viết bài', '', 'Chờ đăng', 'chờ Ngân sửa'], ['11/2026', '', 'Minh Thư', '', 'Video', 'Quay', '', 'Đang chờ (pending)', ''], ['11/2026', '', 'Minh Thư', '', 'Video', 'Dựng', '', 'Đã đăng', ''], ['11/2026', '', 'Minh Thư', '', 'SEO', 'Map', '', 'Chưa xong', '']];
  assert.deepEqual(P.parseConfig('outputs', g, { year: 2026 }).map(o => o.task.s), ['wait', 'wait', 'done', 'todo']);
});

test('"nội dung" is not video editing', () => {
  const O = require('../src/ops.js');
  assert.equal(O.workType({ c: 'Đăng lại', t: 'Up lại nội dung Synergie đã có' }), 'other');
  assert.equal(O.workType({ c: '', t: 'Dựng video Super voulum' }), 'video');
});

test('ĐƠN HÀNG tabs and commission person/channel', () => {
  const H = ['Ngày', 'Người chốt đơn', 'Kênh', 'Thương hiệu', 'Sản phẩm', 'Số lượng', 'Doanh số (đ)', 'Khách hàng', 'Ghi chú'];
  const od = P.parseConfig('orders', [['ghi chú'], [], H, ['VD: 01/12/2026', 'Ngọc Ngân', 'Fanpage', '', 'x', '1', '100.000', '', ''], ['03/12/2026', 'Minh Thư', 'Shopee', 'RadieuX+', 'Kem', '1', '1.250.000 đ', 'A', '']], { year: 2026 });
  assert.equal(od.length, 1); assert.equal(od[0].m, '2026-12'); assert.equal(od[0].amount, 1250000); assert.equal(od[0].ch, 'Shopee');
  const ot = P.parseConfig('orderTotals', [['Tháng (MM/YYYY)', 'Người', 'Kênh', 'Số đơn', 'Doanh số (đ)', 'Ghi chú'], ['12/2026', 'Ngọc Ngân', 'Fanpage', '', '', ''], ['12/2026', 'Minh Thư', 'Shopee', '12', '15.000.000', '']], { year: 2026 });
  assert.deepEqual(ot.map(o => [o.p, o.n, o.amount]), [['Minh Thư', 12, 15000000]]);
  const com = P.parseCommission([['HẠNG MỤC', 'Ngày ', 'STT', 'Tên sản phẩm', 'Số lượng', 'Giá', 'Tên Khách hàng', 'Người chốt đơn', 'Kênh'], ['THÁNG 12', '05/12/2026', '1', 'Peel', '2', '1.000.000 đ', 'Spa', 'Ngân', 'Fanpage']]);
  assert.equal(com[0].person, 'Ngân'); assert.equal(com[0].channel, 'Fanpage'); assert.equal(com[0].amount, 2000000);
  const O = require('../src/ops.js');
  assert.equal(O.isDaily({ t: 'Trực page phản hồi khách hàng' }), true); assert.equal(O.isDaily({ t: 'Quản lý fanpage' }), false);
});

test('BẢNG GIÁ tab: price, Drive image id, brand mapping', () => {
  const H = ['Thương hiệu', 'Dòng sản phẩm', 'Tên sản phẩm', 'Dung tích', 'Giá bán lẻ (đ)', 'Hình ảnh (link Drive)', 'Ghi chú', 'Ngày cập nhật'];
  const g = [['BẢNG GIÁ SẢN PHẨM · giá bán lẻ'], ['Team cập nhật giá…'], H,
    ['RadieuX+', 'Hàng bôi thoa', 'AQUA BOOST SERUM', '30ml', '990.000', 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz012345/view?usp=drivesdk', '', '09/12/2026'],
    ['Dr+ Lab', '', 'pH BALANCING TONER', '150ml', '805.000đ', 'https://drive.google.com/open?id=1ZyXwVuTsRqPoNmLkJiHgFeDcBa987654', '', ''],
    ['Dr+ Lab', '', 'HYDRA-15 SOOTHING AMPOULE', '150ml', '', '', 'Chưa có hình', ''], ['', '', '', '', '', '', '', '']];
  const r = P.parseConfig('prices', g);
  assert.equal(r.length, 3);
  assert.deepEqual(r.map(p => p.price), [990000, 805000, null]);
  assert.deepEqual(r.map(p => p.img && p.img.id), ['1AbCdEfGhIjKlMnOpQrStUvWxYz012345', '1ZyXwVuTsRqPoNmLkJiHgFeDcBa987654', null]);
  assert.equal(r[0].line, 'Hàng bôi thoa'); assert.equal(r[0].r, 4);
  assert.equal(O.brandFromName(r[0].b), 'radieux'); assert.equal(O.brandFromName(r[1].b), 'drlab');
});

test('CẤU HÌNH - Thành viên: cột Ảnh đại diện (link Drive)', () => {
  const g = [['ghi chú'], [], ['Tên nhân viên', 'Vị trí', 'Còn làm việc', 'Ảnh đại diện (link Drive)'],
    ['Ngọc Ngân', 'Content', 'Có', 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz012345/view'],
    ['Minh Thư', 'Host', 'Có', '']];
  const r = P.parseConfig('people', g);
  assert.equal(r[0].photo.id, '1AbCdEfGhIjKlMnOpQrStUvWxYz012345');
  assert.equal(r[1].photo, null);
});

test('ĐẦU RA: tên thương hiệu (Tân Phú Sơn) không lấn át nội dung khi ghép việc', () => {
  const S = (id, c, t) => ({ id, p: 'Sỹ Hoàng', c, t, q: null, d: [], s: 'todo', src: 'Sheet Tháng 11 · dòng ' + id });
  const list = [S('a', 'Chụp Ảnh', 'Chụp ảnh sản phẩm cá tra Tân Phú Sơn'), S('b', 'Khác', 'Ghé Tân Phú Sơn chụp ảnh phát quà'), S('c', 'Khác', 'In tờ rơi, CAT sản phẩm'), S('d', 'Khác', 'Ghé Tân Phú Sơn lấy thông tin')];
  const o = (t, c, bs) => ({ id: 'o' + t, p: 'Sỹ Hoàng', c, t, bs, d: [], s: 'done', src: 'ĐẦU RA' });
  const r = O.attachOutputs(list, [o('Ảnh sản phẩm cá Tân Phú Sơn', 'Chụp ảnh', 'Tân Phú Sơn'), o('Quay chụp phát quà Tân Phú Sơn 22/11', 'Chụp ảnh', 'Tân Phú Sơn'), o('Cập nhật thông tin và in Catalogue', 'Thiết kế')]);
  const outs = id => (r.find(t => t.id === id).outs || []).map(x => x.t);
  assert.deepEqual(outs('a'), ['Ảnh sản phẩm cá Tân Phú Sơn']);
  assert.deepEqual(outs('b'), ['Quay chụp phát quà Tân Phú Sơn 22/11']);
  assert.deepEqual(outs('c'), ['Cập nhật thông tin và in Catalogue']);
  assert.deepEqual(outs('d'), []);
});

test('TIÊU ĐIỂM - Năm: mỗi dòng một điểm nhấn của từng người', () => {
  const g = [['TIÊU ĐIỂM NĂM'], ['hướng dẫn'], ['Người', 'Năm', 'Tiêu đề', 'Nội dung', 'Con số', 'Đơn vị', 'Ảnh (link Drive)'],
    ['Ngọc Ngân', '2026', 'Bài SEO lên top', 'Top 10 Google', '12', 'bài', ''],
    ['Minh Thư', '', 'Livestream', '', '48', 'phiên', 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz012345/view'],
    ['Sỹ Hoàng', '2026', '', '', '', '', '']];
  const r = P.parseConfig('highlights', g, { year: 2026 });
  assert.equal(r.length, 2);
  assert.deepEqual(r.map(h => [h.p, h.y, h.value, h.unit]), [['Ngọc Ngân', 2026, '12', 'bài'], ['Minh Thư', 2026, '48', 'phiên']]);
  assert.equal(r[1].img.id, '1AbCdEfGhIjKlMnOpQrStUvWxYz012345');
});
