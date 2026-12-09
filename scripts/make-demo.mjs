// Sinh dữ liệu DEMO (giả lập, không phải dữ liệu thật của công ty) cho bản GitHub Pages.
// Chạy: node scripts/make-demo.mjs
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let seed = 20261209;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];

const PEOPLE = {
  'Ngọc Ngân': { 'Website + sàn TMĐT': ['Viết bài SEO serum vitamin C', 'Tối ưu trang sản phẩm kem chống nắng', 'Cập nhật banner website', 'Quản lý đơn sàn TMĐT'], SOCIAL: ['Thiết kế bài đăng Facebook', 'Lên lịch post fanpage tuần', 'Quản lý Instagram', 'Trả lời inbox khách hàng'], 'Quà tặng': ['Chuẩn bị quà tri ân khách hàng', 'Đặt hộp quà Tết'] },
  'Minh Thư': { Video: ['Quay video review sữa rửa mặt', 'Dựng video hướng dẫn skincare', 'Video unbox bộ quà Tết'], Tiktok: ['Đăng video TikTok hằng ngày', 'Tìm và liên hệ KOC', 'Cập nhật link bio TikTok'], Shopee: ['Cập nhật giá & hình ảnh Shopee', 'Mua voucher extra', 'Làm bảng giá sản phẩm'], Livestream: ['Livestream khung giờ vàng', 'Kịch bản livestream cuối tuần'] },
  'Sỹ Hoàng': { 'Quay Dựng Video': ['Video dài giới thiệu nhà máy', 'Video ngắn quy trình sản xuất', 'Cắt video highlight sự kiện'], 'Thiết Kế': ['Thiết kế bảng tên công ty', 'Thiết kế tờ rơi sản phẩm', 'Thiết kế catalogue 2027'], 'Chụp Ảnh': ['Chụp ảnh sản phẩm mới', 'Chỉnh ảnh lookbook'] },
  'Viễn Khương': { 'Quảng cáo': ['Chạy ads chiến dịch 12.12', 'Báo cáo hiệu quả ads tuần', 'Test mẫu quảng cáo mới'], Event: ['Chuẩn bị workshop chăm sóc da', 'Tổng kết sự kiện tháng'] }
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
        const task = { id: `${key}-d${i++}`, p, c, t, q: rnd() < 0.3 ? 1 + Math.floor(rnd() * 5) : null, d: [...new Set(d)], s, link: null, rec: /hằng|tuần|Quản lý/.test(t), src: 'Dữ liệu demo', inf: false };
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
  state: { v: 3, ver: 1, kpi: { '2026-12': { 'Minh Thư': 12, 'Ngọc Ngân': 12 } }, months: { '2026-11': monthTasks('2026-11', 0.8, { status: past, working: true }), '2026-12': monthTasks('2026-12', 0.85, { status: dec, working: true }) } },
  ref: { months: { '2026-09': monthTasks('2026-09', 0.7, { status: past }), '2026-10': monthTasks('2026-10', 0.75, { status: past }) } }
};
writeFileSync(join(root, 'data', 'demo.json'), JSON.stringify(demo));
console.log('demo.json:', Object.entries(demo.state.months).map(([k, v]) => `${k}=${v.length}`).join(', '));
