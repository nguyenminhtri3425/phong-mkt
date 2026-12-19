// Sinh dữ liệu DEMO (giả lập, không phải dữ liệu thật của công ty) cho bản GitHub Pages.
// Chạy: node scripts/make-demo.mjs
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEMO_PHOTO = 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2090%20160%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23f3c6d3%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%237b3fa0%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%2290%22%20height%3D%22160%22%20fill%3D%22url%28%23g%29%22%2F%3E%3Ccircle%20cx%3D%2270%22%20cy%3D%2228%22%20r%3D%2216%22%20fill%3D%22%23f6d38b%22%20opacity%3D%22.55%22%2F%3E%3Ccircle%20cx%3D%2245%22%20cy%3D%2264%22%20r%3D%2217%22%20fill%3D%22%233a1830%22%2F%3E%3Cpath%20d%3D%22M14%20160c0-34%2014-56%2031-56s31%2022%2031%2056z%22%20fill%3D%22%233a1830%22%2F%3E%3C%2Fsvg%3E';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let seed = 20261209;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];

const PEOPLE = {
  'Sỹ Hoàng': {
    'Quay Dựng Video': ['Video quy trình nuôi cá tra Tân Phú Sơn', 'Dựng video giới thiệu nhà máy Tân Phú Sơn', 'Video Radieux Melaless whitening cream', 'Dựng video quy trình Dr Lab Aya Peel', 'Reels Synergie serum phục hồi', 'Cắt video highlight workshop Radieux'],
    'Chụp Ảnh': ['Chụp ảnh sản phẩm Synergie', 'Chụp ảnh món ngon từ cá Tân Phú Sơn', 'Chỉnh ảnh lookbook Radieux'],
    'Thiết Kế': ['Thiết kế catalogue Dr Lab 2027', 'Thiết kế banner website Tân Phú Sơn']
  },
  'Minh Thư': {
    Livestream: ['Livestream khung giờ vàng Radieux', 'Host livestream Synergie cuối tuần', 'Kịch bản livestream Dr Lab'],
    Event: ['Chạy workshop chăm sóc da Radieux', 'Sự kiện tri ân đại lý Synergie', 'Push số TikTok Shop Dr Lab'],
    Video: ['Quay video review Synergie', 'Video unbox bộ quà Tết Radieux', 'Quay video TikTok món cá Tân Phú Sơn'],
    'Sàn TMĐT': ['Cập nhật listing Shopee Radieux', 'Voucher TikTok Shop Dr Lab', 'Làm CTKM 12.12 Synergie trên Shopee', 'Tìm KOC review Radieux']
  },
  'Ngọc Ngân': {
    'Website + sàn TMĐT': ['Viết bài SEO cá tra fillet Tân Phú Sơn', 'Viết bài SEO công thức món cá Tân Phú Sơn', 'Bài SEO serum Synergie', 'Bài SEO peel da Dr Lab', 'Quản trị website Tân Phú Sơn', 'Backlink website Radieux'],
    SOCIAL: ['Bài Facebook Radieux tuần này', 'Bài Facebook Dr Lab trước - sau', 'Lên lịch post fanpage Synergie', 'Seeding bài workshop Radieux', 'Trực page phản hồi khách hàng'],
    'Khác': ['Cập nhật Google Map cửa hàng Tân Phú Sơn']
  }
};

function monthTasks(key, n, opts) {
  const [y, m] = key.split('-').map(Number);
  const dim = new Date(y, m, 0).getDate();
  const out = [];
  let i = 0;
  for (const [p, cats] of Object.entries(PEOPLE)) {
    for (const [c, list] of Object.entries(cats)) {
      for (const t of list) {
        if (rnd() > n) continue;
        const start = 1 + Math.floor(rnd() * (dim - 3));
        const len = rnd() < 0.6 ? 1 : 2 + Math.floor(rnd() * 3);
        const d = [];
        for (let k = 0; k < len; k++) if (start + k * (1 + Math.floor(rnd() * 2)) <= dim) d.push(start + k * (1 + Math.floor(rnd() * 2)));
        const s = opts.status(d[d.length - 1], dim);

        const task = { id: `${key}-d${i++}`, p, c, t, q: rnd() < 0.3 ? 1 + Math.floor(rnd() * 5) : null, d: [...new Set(d)], s, link: null, rec: /hằng|tuần|Quản trị|Trực/.test(t), src: 'Dữ liệu demo', inf: false };
        if (rnd() < 0.15) task.pr = 'high';
        if (s === 'done') task.dn = `${key}-${String(Math.min(dim, d[d.length - 1])).padStart(2, '0')}`;
        if (opts.working && s !== 'todo') task.hist = [{ at: `${key}-${String(Math.min(key === '2026-12' ? 8 : dim, d[0])).padStart(2, '0')}T0${1 + Math.floor(rnd() * 8)}:${10 + Math.floor(rnd() * 49)}:00.000Z`, f: 'todo', to: s, by: p }];
        out.push(task);
      }
    }
  }
  return out;
}

const past = (last, dim) => (rnd() < 0.78 ? 'done' : pick(['doing', 'wait', 'cancel', 'todo']));
const dec = (last) => (last < 9 ? (rnd() < 0.75 ? 'done' : pick(['doing', 'review', 'wait'])) : last < 14 ? pick(['doing', 'doing', 'review', 'todo', 'done']) : rnd() < 0.85 ? 'todo' : 'doing');

const demo = {
  meta: { source: 'Demo', note: 'Dữ liệu giả lập để xem thử giao diện. Không phải dữ liệu thật.' },
  // Đọc hết: mọi tháng đều là tháng làm việc
  state: { v: 3, ver: 1, kpi: { '2026-12': { 'Minh Thư': 12, 'Ngọc Ngân': 12 } }, months: {
    '2026-09': monthTasks('2026-09', 0.6, { status: past }), '2026-10': monthTasks('2026-10', 0.65, { status: past }),
    '2026-11': monthTasks('2026-11', 0.75, { status: past, working: true }), '2026-12': monthTasks('2026-12', 0.8, { status: dec, working: true }) } },
  ref: { months: {} },
  extra: {
    kpiYear: [{ sheet: 'KPI Năm', blocks: [
      { person: 'Sỹ Hoàng', rows: [['Video Tân Phú Sơn', 4, 9, 15], ['Video Radieux', 3, 11, 15], ['Video Dr Lab', 0, 8, 15], ['Video Synergie', 2, 6, 12], ['Video sự kiện', 3, 5, 8], ['Chụp ảnh sản phẩm', 5, 14, 30]].map(kr), total: null },
      { person: 'Minh Thư', rows: [['Livestream', 21, 18, 55], ['Sự kiện / workshop', 6, 4, 8], ['Video TikTok', 37, 26, 60], ['Đơn sàn TMĐT (nghìn)', 50, 64, 120], ['KOC/UGC', 10, 7, 24]].map(kr), total: null },
      { person: 'Ngọc Ngân', rows: [['Viết bài chuẩn SEO', 39, 58, 120, 'Website'], ['Backlink', 0, 35, 120, 'Website'], ['Bài báo chí', 0, 3, 12, 'Website'], ['Bài Facebook', 113, 96, 150], ['Seeding', 30, 41, 80], ['Google Map', 1, 3, 5]].map(kr), total: null }
    ].map((b) => ({ ...b, total: b.rows.reduce((a, x) => ({ label: 'Total', prev: a.prev + x.prev, cur: a.cur + x.cur, kpi: a.kpi + x.kpi, cost: 0 }), { prev: 0, cur: 0, kpi: 0 }) })) }],
    commission: [
      { month: 'THÁNG 11', date: '08/11/2026', product: 'Serum phục hồi Synergie (demo)', qty: 2, price: 890000, customer: 'Spa A (demo)' },
      { month: 'THÁNG 11', date: '21/11/2026', product: 'Kem dưỡng Radieux (demo)', qty: 1, price: 1250000, customer: 'Khách lẻ (demo)' },
      { month: 'THÁNG 12', date: '05/12/2026', product: 'Bộ peel Dr Lab (demo)', qty: 3, price: 1450000, customer: 'Clinic B (demo)', person: 'Ngân', channel: 'Fanpage' }
    ].map((r) => ({ ...r, amount: r.qty * r.price, sheet: 'Hoa hồng DS (demo)' })),
    // Giống tab "ĐƠN HÀNG - Chi tiết" và "ĐƠN HÀNG - Tổng tháng" (dữ liệu giả)
    orders: [
      { m: '2026-12', d: 3, p: 'Minh Thư', ch: 'Shopee', product: 'Kem dưỡng Radieux (demo)', qty: 1, amount: 1250000 },
      { m: '2026-12', d: 6, p: 'Minh Thư', ch: 'Shopee', product: 'Serum Synergie (demo)', qty: 2, amount: 1780000 },
      { m: '2026-12', d: 8, p: 'Minh Thư', ch: 'TikTok Shop', product: 'Sữa rửa mặt Radieux (demo)', qty: 1, amount: 450000 },
      { m: '2026-12', d: 9, p: 'Ngọc Ngân', ch: 'Fanpage', product: 'Combo Radieux (demo)', qty: 1, amount: 980000 }
    ],
    orderTotals: [
      { m: '2026-12', p: 'Minh Thư', ch: 'Shopee', n: 3, amount: 4100000 },
      { m: '2026-12', p: 'Ngọc Ngân', ch: 'Fanpage', n: 2, amount: 5330000 }
    ],
    // Giống tab "TIÊU ĐIỂM - Năm" (nội dung minh họa; nội dung thật nằm trên Sheet). Hoàng để trống để thấy ô nhắc.
    highlights: [
      ['Ngọc Ngân', 'Bài SEO lên top', '12', 'bài', 'Bài viết website lọt top 10 Google cho từ khóa sản phẩm chính (demo).'],
      ['Ngọc Ngân', 'Fanpage tăng tương tác', '+38%', '', 'Tương tác trung bình mỗi bài so với năm trước (demo).'],
      ['Ngọc Ngân', 'Chiến dịch quà Tết', 'Dẫn dắt', '', 'Lên ý tưởng và nội dung cho bộ quà tri ân khách hàng (demo).'],
      ['Minh Thư', 'Phiên livestream', '48', 'phiên', 'Host livestream đều đặn mỗi tuần trên sàn (demo).'],
      ['Minh Thư', 'Chương trình bác sĩ', '15', 'bác sĩ', 'Kết nối bác sĩ trải nghiệm và review sản phẩm (demo).']
    ].map(([p, title, value, unit, text], i) => ({ p, y: 2026, title, text, value, unit, img: null, r: i + 4 })),
    // Giống tab "BẢNG GIÁ - Sản phẩm" (tên và giá giả, không có ảnh thật)
    prices: [
      ['Radieux', 'Hàng bôi thoa', 'Serum cấp ẩm (demo)', '30ml', 990000], ['Radieux', 'Hàng bôi thoa', 'Kem dưỡng trắng (demo)', '50ml', 690000],
      ['Radieux', 'Hàng bôi thoa', 'Sữa rửa mặt tạo bọt (demo)', '100ml', 330000], ['Radieux', 'Hàng bôi thoa', 'Kem chống nắng (demo)', '50ml', 630000],
      ['Radieux', 'Filler & tiêm', 'Filler HA (demo)', '', 1150000], ['Radieux', 'Filler & tiêm', 'Skin booster (demo)', '', null],
      ['Dr Lab', '', 'Kem chống nắng Dr Lab (demo)', '50ml', 1100000], ['Dr Lab', '', 'Toner cân bằng (demo)', '150ml', 800000],
      ['Dr Lab', '', 'Kem chấm mụn (demo)', '10gr', 290000], ['Dr Lab', 'Mặt nạ', 'Mặt nạ dẻo (demo)', '1kg', 2100000],
      ['Synergie', '', 'Serum phục hồi (demo)', '30ml', 890000]
    ].map(([b, line, name, size, price], i) => ({ b, line, name, size, price, img: null, note: '', upd: '', r: i + 4 })),
    // Giống các tab "CẤU HÌNH - …" trên Sheet (ô trống → dùng mặc định)
    config: {
      // Ảnh thật của team chỉ nằm trên Sheet/Drive; demo dùng hình minh họa tự vẽ.
      people: ['Ngọc Ngân', 'Minh Thư', 'Sỹ Hoàng'].map((name, i) => ({ name, active: true, labels: {}, outputs: [], wf: [], photo: i === 0 ? { url: DEMO_PHOTO } : null })),
      brands: [], workflows: [],
      kpi: [
        { m: '2026-12', p: 'Sỹ Hoàng', type: '', brand: '', target: 20 },
        { m: '2026-12', p: 'Sỹ Hoàng', type: 'Video', brand: '', target: 12 },
        { m: '2026-12', p: 'Minh Thư', type: 'Livestream', brand: '', target: 8 },
        { m: '2026-12', p: 'Ngọc Ngân', type: 'SEO', brand: '', target: 10 }
      ]
    }
  }
};
function kr(a) { return { label: a[0], prev: a[1], cur: a[2], kpi: a[3], grp: a[4] || '', cost: null, eff: '' }; }
// Dự án mẫu nhiều tháng: tờ rơi Tân Phú Sơn 3 ngôn ngữ. Bản tiếng Việt xong ở tháng 11;
// bản tiếng Anh, tiếng Trung đang chờ nội dung dịch.
const PRJ = 'Tờ rơi Tân Phú Sơn';
const prj = (key, i, p, t, s, d, extra = {}) => ({ id: `${key}-prj${i}`, p, c: 'Thiết kế', t, q: null, d, s, link: null, rec: false, src: 'Dữ liệu demo', inf: false, b: 'tps', prj: PRJ, pr: 'med', cm: [], hist: [], rev: 0,
  ...(s === 'done' ? { dn: `${key}-${String(d[d.length - 1]).padStart(2, '0')}` } : {}), ...extra });
demo.state.months['2026-11'].push(
  prj('2026-11', 1, 'Ngọc Ngân', 'Viết nội dung tờ rơi tiếng Việt', 'done', [3, 4]),
  prj('2026-11', 2, 'Minh Thư', 'Duyệt thông tin và hình ảnh tờ rơi tiếng Việt', 'done', [5]),
  prj('2026-11', 3, 'Sỹ Hoàng', 'Thiết kế tờ rơi bản tiếng Việt', 'done', [6, 7, 10])
);
demo.state.months['2026-12'].push({ id: '2026-12-daily1', p: 'Minh Thư', c: 'Shopee', t: 'Trực Shopee, lên đơn hàng', q: null, d: [], s: 'doing', link: null, rec: true, src: 'Dữ liệu demo', inf: false, b: 'chung', pr: 'med', cm: [], hist: [], rev: 0 });
demo.state.months['2026-12'].push(
  prj('2026-12', 1, 'Sỹ Hoàng', 'Thiết kế tờ rơi bản tiếng Anh', 'wait', [], { wo: 'Ngọc Ngân', wn: 'Gửi nội dung tờ rơi tiếng Anh' }),
  prj('2026-12', 2, 'Sỹ Hoàng', 'Thiết kế tờ rơi bản tiếng Trung', 'wait', [], { wo: 'Minh Thư', wn: 'Gửi nội dung tờ rơi tiếng Trung' }),
  prj('2026-12', 3, 'Ngọc Ngân', 'Dịch và gửi nội dung tờ rơi tiếng Anh cho Hoàng', 'todo', [10]),
  prj('2026-12', 4, 'Minh Thư', 'Dịch và gửi nội dung tờ rơi tiếng Trung cho Hoàng', 'todo', [10])
);
writeFileSync(join(root, 'data', 'demo.json'), JSON.stringify(demo));
console.log('demo.json:', Object.entries(demo.state.months).map(([k, v]) => `${k}=${v.length}`).join(', '));
