// TỰ SINH từ src/ bởi scripts/build.mjs — đừng sửa trực tiếp file này.
/**
 * Parser cho Google Sheet "BÁO CÁO TEAM MARKETING".
 *
 * Dùng chung cho: Node (test, script tạo snapshot) và Google Apps Script (đồng bộ trực tiếp).
 * Không phụ thuộc thư viện nào. Viết theo cú pháp ES2017 để chạy được trên runtime V8 của Apps Script.
 *
 * Đầu vào là một "grid" đã chuẩn hóa:
 *   {
 *     title:  "Tháng 11",
 *     rows:   [[ [giá trị hiển thị, màu nền "FFRRGGBB", hyperlink|null], ... ], ...],
 *     merges: [[startRow, endRow, startCol, endCol], ...]   // 0-based, end không tính (như Sheets API)
 *   }
 *
 * Đầu ra: mảng task theo mô hình dữ liệu v2 (xem README).
 */
(function (root) {
  'use strict';

  var BASE_BG = ['FFFFFFFF', 'FFEFEFEF', 'FFF3F3F3', 'FFC6BBE3', 'FFD9EAD3'];
  var STATUS_COLORS = {
    done: ['FFB6D7A8', 'FF93C47D', 'FF6AA84F'],
    doing: ['FFFFFF00', 'FFFFD966', 'FFFFF2CC'],
    wait: ['FFF4CCCC', 'FFEA9999', 'FFE06666']
  };
  /** Màu dùng khi GHI trạng thái ngược lại vào sheet (màu chính của NOTE). */
  var WRITE_COLORS = { done: 'FFB6D7A8', doing: 'FFFFFF00', wait: 'FFF4CCCC', todo: 'FFFFFFFF', review: 'FFFFF2CC', cancel: 'FFEA9999' };
  /** Thứ tự gán cho các khối cột "Nhân viên" không ghi tên. */
  var UNNAMED_BLOCKS = ['Sỹ Hoàng', 'Minh Thư', 'Chưa ghi tên'];

  function norm(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  }
  function lower(s) {
    return norm(s).toLowerCase();
  }
  function cell(grid, r, c) {
    var row = grid.rows[r];
    return (row && row[c]) || ['', 'FFFFFFFF', null];
  }
  function statusOfColor(bg) {
    bg = String(bg || '').toUpperCase();
    for (var k in STATUS_COLORS) if (STATUS_COLORS[k].indexOf(bg) >= 0) return k;
    return null;
  }
  function isBase(bg) {
    return BASE_BG.indexOf(String(bg || '').toUpperCase()) >= 0;
  }

  /** "Tháng 11" -> 11 */
  function monthOfTitle(title) {
    var m = /th[áa]ng\s*(\d{1,2})/i.exec(norm(title));
    return m ? +m[1] : null;
  }

  /** Đọc ngày từ ô dòng ngày: "01/11", "1/11/2026", "2026-11-01" hoặc số serial. Trả về {d, m} hoặc null. */
  function parseDayCell(v) {
    v = norm(v);
    if (!v) return null;
    var m = /^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?$/.exec(v);
    if (m) return { d: +m[1], m: +m[2] };
    m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v);
    if (m) return { d: +m[3], m: +m[2] };
    if (/^\d{5}(\.\d+)?$/.test(v)) {
      var dt = new Date(Date.UTC(1899, 11, 30) + Math.floor(+v) * 86400000);
      return { d: dt.getUTCDate(), m: dt.getUTCMonth() + 1 };
    }
    return null;
  }

  function daysInMonth(year, month) {
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
  }

  /**
   * @param {object} grid
   * @param {object} [opts] { year: 2026 }
   * @returns {{month:string, tasks:Array, warnings:Array}}
   */
  function parseMonthSheet(grid, opts) {
    opts = opts || {};
    var year = opts.year || 2026;
    var month = monthOfTitle(grid.title);
    var warnings = [];
    if (!month) throw new Error('Không nhận ra tháng từ tên tab: ' + grid.title);
    var key = year + '-' + (month < 10 ? '0' : '') + month;
    var dim = daysInMonth(year, month);

    // 1) Dòng header: dòng đầu tiên có "Nhân viên" ở cột A.
    var hdr = -1;
    for (var r = 0; r < Math.min(grid.rows.length, 10); r++) {
      if (lower(cell(grid, r, 0)[0]) === 'nhân viên') { hdr = r; break; }
    }
    if (hdr < 0) throw new Error('Không thấy dòng header "Nhân viên" trong ' + grid.title);

    // 2) Cột theo tên header (Tháng 9, 10 có thêm cột LƯU Ý nên lệch 1 cột).
    var col = { person: 0, cat: 1, task: 2, qty: 3, note: -1, brand: -1 };
    var hrow = grid.rows[hdr] || [];
    for (var c = 0; c < Math.min(hrow.length, 10); c++) {
      var h = lower(hrow[c][0]);
      if (h.indexOf('danh mục') === 0) col.cat = c;
      else if (h === 'chi tiết') col.task = c;
      else if (h === 'số lượng') col.qty = c;
      else if (h === 'lưu ý') col.note = c;
      else if (/^(thương hiệu|brand)/.test(h)) col.brand = c;
    }

    // 3) Cột ngày: dòng ngay dưới header. Ưu tiên các ô có tháng = tháng của tab
    //    (Tháng 10 có vài ô ghi nhầm tháng 9). Nếu không ô nào khớp, lấy số ngày và sửa tháng theo tab.
    var dayCols = [];
    var dayRow = hdr + 1;
    var drow = grid.rows[dayRow] || [];
    var parsed = [];
    for (c = Math.max(col.task, col.brand, col.qty, col.note) + 1; c < drow.length; c++) {
      var pd = parseDayCell(drow[c][0]);
      if (pd && pd.d >= 1 && pd.d <= 31) parsed.push({ c: c, d: pd.d, m: pd.m });
    }
    var matching = parsed.filter(function (p) { return p.m === month; });
    if (matching.length) {
      if (matching.length < parsed.length) warnings.push('Bỏ qua ' + (parsed.length - matching.length) + ' cột ngày ghi nhầm tháng');
      dayCols = matching;
    } else if (parsed.length) {
      warnings.push('Dòng ngày ghi sai tháng, đã sửa theo tên tab');
      dayCols = parsed;
    }
    dayCols = dayCols.filter(function (p) { return p.d <= dim; });
    var firstDataRow = dayCols.length ? dayRow + 1 : hdr + 1;

    // 4) Ô gộp ở cột A: map dòng -> [startRow, value].
    var mergeA = {};
    (grid.merges || []).forEach(function (m) {
      if (m[2] <= col.person && m[3] > col.person) {
        for (var rr = m[0]; rr < m[1]; rr++) mergeA[rr] = m[0];
      }
    });

    var tasks = [];
    var curPerson = null;
    var curInferred = false;
    var curBlockStart = null;
    var unnamedIdx = 0;
    var curCat = '';

    for (r = firstDataRow; r < grid.rows.length; r++) {
      var a = norm(cell(grid, r, col.person)[0]);
      var b = norm(cell(grid, r, col.cat)[0]);
      var t = norm(cell(grid, r, col.task)[0]);
      var rowText = lower(a + ' ' + b + ' ' + t);

      if (/^note\s*:?/.test(lower(a)) || /^note\s*:/.test(lower(b)) || /^note\s*:/.test(lower(t))) break;
      if (lower(a) === 'nhân viên' || lower(t) === 'chi tiết') { curCat = ''; continue; } // header lặp

      // Xác định khối người.
      var blockStart = mergeA.hasOwnProperty(r) ? mergeA[r] : (a ? r : null);
      if (a) {
        curPerson = a; curInferred = false; curBlockStart = blockStart; curCat = '';
      } else if (blockStart !== null && blockStart !== curBlockStart) {
        var topVal = norm(cell(grid, blockStart, col.person)[0]);
        if (topVal) { curPerson = topVal; curInferred = false; curCat = ''; }
        else if (curInferred && curBlockStart === -1 && blockStart === r) {
          // Khối không tên bắt đầu bằng vài dòng lẻ (không gộp) rồi mới tới ô gộp trống: vẫn là cùng một khối.
        } else { curPerson = UNNAMED_BLOCKS[Math.min(unnamedIdx++, UNNAMED_BLOCKS.length - 1)]; curInferred = true; curCat = ''; }
        curBlockStart = blockStart;
      } else if (curPerson === null) {
        curPerson = UNNAMED_BLOCKS[Math.min(unnamedIdx++, UNNAMED_BLOCKS.length - 1)];
        curInferred = true; curBlockStart = -1;
      }

      if (b) curCat = b;
      if (!t) continue;

      var taskCell = cell(grid, r, col.task);
      var days = [];
      var dayStatus = null;
      dayCols.forEach(function (p) {
        var cc = cell(grid, r, p.c);
        var has = norm(cc[0]) !== '' || !isBase(cc[1]);
        if (has && days.indexOf(p.d) < 0) days.push(p.d);
        var st = statusOfColor(cc[1]);
        if (st) dayStatus = st; // giữ màu trạng thái của ngày muộn nhất
      });
      days.sort(function (x, y) { return x - y; });
      var sheetStatus = statusOfColor(taskCell[1]) || dayStatus || 'todo';

      var qtyRaw = norm(cell(grid, r, col.qty)[0]).replace(',', '.');
      var qty = qtyRaw !== '' && !isNaN(+qtyRaw) ? +qtyRaw : null;
      var link = taskCell[2] || null;
      if (!link) {
        var lm = /(https?:\/\/\S+)/.exec(t);
        if (lm) link = lm[1];
      }
      var note = col.note >= 0 ? norm(cell(grid, r, col.note)[0]) : '';
      var bs = col.brand >= 0 ? norm(cell(grid, r, col.brand)[0]) : '';

      var task = {
        id: key + '-r' + (r + 1),
        p: curPerson,
        c: curCat || 'Khác',
        t: t,
        q: qty,
        d: days,
        s: sheetStatus,
        link: link,
        rec: false,
        src: 'Sheet ' + norm(grid.title) + ' · dòng ' + (r + 1),
        row: r + 1,
        inf: curInferred
      };
      if (note) task.note = note;
      if (bs) task.bs = bs;
      tasks.push(task);
      void rowText;
    }
    return { month: key, tasks: tasks, warnings: warnings, dayCols: dayCols.length };
  }

  /** Chuyển response của spreadsheets.get (includeGridData) thành grid chuẩn hóa. */
  function gridFromApiSheet(sheet) {
    function hx(c) {
      if (!c) return 'FFFFFFFF';
      function f(k) { var v = Math.round((c[k] || 0) * 255).toString(16).toUpperCase(); return v.length < 2 ? '0' + v : v; }
      return 'FF' + f('red') + f('green') + f('blue');
    }
    var data = (sheet.data && sheet.data[0]) || {};
    var rows = (data.rowData || []).map(function (r) {
      return (r.values || []).map(function (v) {
        var bg = v.effectiveFormat && (v.effectiveFormat.backgroundColor || (v.effectiveFormat.backgroundColorStyle || {}).rgbColor);
        return [v.formattedValue || '', hx(bg), v.hyperlink || null];
      });
    });
    var merges = (sheet.merges || []).map(function (m) {
      return [m.startRowIndex || 0, m.endRowIndex || 0, m.startColumnIndex || 0, m.endColumnIndex || 0];
    });
    return { title: sheet.properties && sheet.properties.title, rows: rows, merges: merges };
  }

  /* ---- Tab phụ: KPI Năm & Hoa hồng doanh số ---- */
  function sv(grid, r, c) {
    var row = grid[r]; if (!row) return '';
    var x = row[c]; if (x == null) return '';
    if (Array.isArray(x)) x = x[0];
    return String(x == null ? '' : x).replace(/\s+/g, ' ').trim();
  }
  function rowLen(grid, r) { return grid[r] ? grid[r].length : 0; }
  /** "22.240.000 đ" → 22240000; "12" → 12; "" → null */
  function num(v) {
    v = String(v == null ? '' : v).replace(/[^0-9,.\-]/g, '');
    if (!v) return null;
    if (/^\d{1,3}([.,]\d{3})+$/.test(v)) v = v.replace(/[.,]/g, '');
    else v = v.replace(',', '.');
    var n = parseFloat(v); return isNaN(n) ? null : n;
  }
  /** Tab "KPI Năm": các bảng phụ bắt đầu bằng ô "Phân loại", mỗi bảng thuộc một nhân viên. */
  function parseKpiYear(grid) {
    var names = {}, out = [], r, c;
    for (r = 0; r < grid.length; r++) { var n0 = sv(grid, r, 0); if (n0 && n0.split(' ').length <= 3 && !/nhân viên|báo cáo/i.test(n0)) names[n0] = 1; }
    var heads = [];
    for (r = 0; r < grid.length; r++) for (c = 0; c < rowLen(grid, r); c++) if (/^phân loại$/i.test(sv(grid, r, c))) { heads.push({ r: r, c: c }); break; }
    heads.forEach(function (h, hi) {
      var end = hi + 1 < heads.length ? heads[hi + 1].r : grid.length;
      var col = { label: h.c }, cc;
      for (cc = h.c + 1; cc < rowLen(grid, h.r); cc++) {
        var t = sv(grid, h.r, cc).toLowerCase();
        if (col.prev == null && /2025/.test(t)) col.prev = cc;
        else if (col.cur == null && /hiện tại/.test(t)) col.cur = cc;
        else if (col.kpi == null && /^kpi/.test(t)) col.kpi = cc;
        else if (col.cost == null && /chi phí/.test(t)) col.cost = cc;
        else if (col.eff == null && /hiệu quả/.test(t)) col.eff = cc;
      }
      for (cc = 0; cc < h.c; cc++) if (/^hạng mục$/i.test(sv(grid, h.r, cc))) col.grp = cc;
      var person = '';
      for (var rr = h.r; rr <= Math.min(h.r + 2, end - 1) && !person; rr++)
        for (cc = 0; cc < rowLen(grid, rr); cc++) if (names[sv(grid, rr, cc)]) { person = sv(grid, rr, cc); break; }
      var block = { person: person || 'Chưa ghi tên', rows: [], total: null }, idx = 0, grp = '';
      for (rr = h.r + 1; rr < end; rr++) {
        var prev = num(sv(grid, rr, col.prev)), cur = num(sv(grid, rr, col.cur)), kpi = num(sv(grid, rr, col.kpi));
        if (col.grp != null && sv(grid, rr, col.grp)) grp = sv(grid, rr, col.grp);
        if (prev == null && cur == null && kpi == null) continue;
        var label = sv(grid, rr, col.label);
        var item = { label: label, grp: grp, prev: prev, cur: cur, kpi: kpi, cost: col.cost != null ? num(sv(grid, rr, col.cost)) : null, eff: col.eff != null ? sv(grid, rr, col.eff) : '' };
        if (/^total$|^tổng/i.test(label)) { block.total = item; break; }
        idx++; if (!label) { item.label = 'Mục ' + idx; item.unnamed = true; block.unnamed = (block.unnamed || 0) + 1; }
        block.rows.push(item);
      }
      if (!block.total) block.total = block.rows.reduce(function (a, x) { a.prev += x.prev || 0; a.cur += x.cur || 0; a.kpi += x.kpi || 0; return a; }, { label: 'Tổng', prev: 0, cur: 0, kpi: 0 });
      block.total.cost = block.rows.reduce(function (a, x) { return a + (x.cost || 0); }, 0);
      if (block.rows.length) out.push(block);
    });
    return out;
  }
  /** Tab "Hoa hồng DS": tháng/ngày/khách là ô gộp → mang giá trị xuống. */
  function parseCommission(grid) {
    var h = -1, col = {}, r, c;
    for (r = 0; r < grid.length && h < 0; r++) for (c = 0; c < rowLen(grid, r); c++) if (/tên sản phẩm/i.test(sv(grid, r, c))) { h = r; break; }
    if (h < 0) return [];
    for (c = 0; c < rowLen(grid, h); c++) {
      var t = sv(grid, h, c).toLowerCase();
      if (/hạng mục|tháng/.test(t)) col.month = c; else if (/^ngày/.test(t)) col.date = c; else if (/tên sản phẩm/.test(t)) col.product = c;
      else if (/số lượng/.test(t)) col.qty = c; else if (/giá|thành tiền/.test(t)) col.price = c; else if (/khách/.test(t)) col.customer = c;
      else if (/^(người|nhân viên)/.test(t)) col.person = c; else if (/^kênh/.test(t)) col.channel = c;
    }
    var out = [], month = '', date = '', cust = '';
    for (r = h + 1; r < grid.length; r++) {
      if (col.month != null && sv(grid, r, col.month)) month = sv(grid, r, col.month);
      if (col.date != null && sv(grid, r, col.date)) { date = sv(grid, r, col.date); cust = ''; }
      if (col.customer != null && sv(grid, r, col.customer)) cust = sv(grid, r, col.customer);
      var prod = sv(grid, r, col.product);
      if (!prod) continue;
      var qty = num(sv(grid, r, col.qty)); if (qty == null) qty = 1;
      var price = num(sv(grid, r, col.price)) || 0;
      var row = { month: month, date: date, product: prod, qty: qty, price: price, amount: qty * price, customer: cust };
      if (col.person != null && sv(grid, r, col.person)) row.person = sv(grid, r, col.person);
      if (col.channel != null && sv(grid, r, col.channel)) row.channel = sv(grid, r, col.channel);
      out.push(row);
    }
    return out;
  }

  /* ---- Tab cấu hình "CẤU HÌNH - …" (người dùng tự điền) ---- */
  function lowerNoSpace(v) { return String(v || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  /** Đọc bảng theo tiêu đề. spec: { key: /regex tiêu đề/ }. Header = dòng đầu tiên khớp từ 2 cột trở lên. */
  function readTable(grid, spec) {
    var keys = Object.keys(spec), h = -1, col = {}, r, c;
    for (r = 0; r < Math.min(grid.length, 15) && h < 0; r++) {
      var found = {};
      for (c = 0; c < rowLen(grid, r); c++) { var t = lowerNoSpace(sv(grid, r, c)); keys.forEach(function (k) { if (found[k] == null && t && spec[k].test(t)) found[k] = c; }); }
      if (Object.keys(found).length >= 2) { h = r; col = found; }
    }
    if (h < 0) return [];
    var out = [];
    for (r = h + 1; r < grid.length; r++) {
      var o = {}, any = false;
      keys.forEach(function (k) { o[k] = col[k] == null ? '' : sv(grid, r, col[k]); if (o[k]) any = true; });
      if (any && !/^(vd|ví dụ)\b/i.test(o[keys[0]])) { o._r = r + 1; out.push(o); }
    }
    return out;
  }
  /** Link ảnh Drive (…/file/d/ID/…, ?id=ID) → { id }; link ảnh khác → { url }; trống → null. */
  function imageRef(v) {
    v = String(v || '').trim(); if (!v) return null;
    var m = /\/d\/([\w-]{20,})/.exec(v) || /[?&]id=([\w-]{20,})/.exec(v) || /^([\w-]{25,})$/.exec(v);
    if (m) return { id: m[1] };
    return /^https:\/\//i.test(v) ? { url: v } : null;
  }
  function splitList(v, re) { return String(v || '').split(re || /[,;\n]+/).map(function (x) { return x.trim(); }).filter(String); }
  /** "12/2026", "Tháng 12/2026", "T12/2026", "2026-12" → "2026-12" */
  function monthKey(v, year) {
    v = String(v || '').trim(); var m;
    if ((m = /^(\d{4})-(\d{1,2})$/.exec(v))) return m[1] + '-' + ('0' + m[2]).slice(-2);
    if ((m = /(\d{1,2})\s*[\/.\-]\s*(\d{4})/.exec(v))) return m[2] + '-' + ('0' + m[1]).slice(-2);
    if ((m = /^(?:th[áa]ng|t)?\s*(\d{1,2})$/i.exec(v))) return (year || 2026) + '-' + ('0' + m[1]).slice(-2);
    return null;
  }
  function yes(v) { return !/^(không|khong|no|0|nghỉ|nghi|false)$/i.test(String(v || '').trim()); }
  function parseConfig(kind, grid, opts) {
    opts = opts || {};
    if (kind === 'people') return readTable(grid, {
      name: /^(tên|họ tên|nhân viên)/, title: /^vị trí|^chức danh/, desc: /^mô tả/, active: /^(còn làm|hoạt động)/,
      todo: /^nhãn.*chưa/, doing: /^nhãn.*đang/, review: /^nhãn.*duyệt/, wait: /^nhãn.*delay/, done: /^nhãn.*xong/,
      outputs: /^đầu ra/, wf: /^mẫu quy trình|^quy trình/, photo: /^(ảnh|hình)/
    }).filter(function (o) { return o.name; }).map(function (o) {
      return { name: o.name, title: o.title, desc: o.desc, active: yes(o.active), labels: { todo: o.todo, doing: o.doing, review: o.review, wait: o.wait, done: o.done },
        outputs: splitList(o.outputs), wf: splitList(o.wf), photo: imageRef(o.photo) };
    });
    if (kind === 'brands') return readTable(grid, { id: /^mã/, name: /^tên/, short: /^viết tắt|^ký hiệu/, desc: /^mô tả|^ngành/, color: /^màu/, keywords: /^từ khóa/ })
      .filter(function (o) { return o.id || o.name; }).map(function (o) {
        return { id: (o.id || o.name).toLowerCase().replace(/[^a-z0-9]+/g, '') || o.name, name: o.name || o.id, short: o.short, desc: o.desc, color: o.color, keywords: splitList(o.keywords) };
      });
    if (kind === 'workflows') return readTable(grid, { id: /^mã/, name: /^tên/, cat: /^hạng mục|^danh mục/, steps: /^các bước|^bước/ })
      .filter(function (o) { return o.name && o.steps; }).map(function (o) {
        return { id: (o.id || o.name).toLowerCase().replace(/\s+/g, '-'), name: o.name, cat: o.cat || 'Khác', steps: splitList(o.steps, /\s*(?:→|->|>|;|\n)\s*/) };
      });
    if (kind === 'kpi') return readTable(grid, { month: /^tháng/, person: /^(nhân viên|tên|người)/, type: /^loại/, brand: /^thương hiệu/, target: /^mục tiêu|^kpi|^chỉ tiêu/ })
      .map(function (o) { return { m: monthKey(o.month, opts.year), p: o.person, type: o.type, brand: o.brand, target: num(o.target) }; })
      .filter(function (o) { return o.m && o.p && o.target != null; });
    if (kind === 'orders') return readTable(grid, {
      date: /^ngày/, person: /^(người|nhân viên)/, channel: /^kênh/, brand: /^thương hiệu/, product: /^(sản phẩm|tên sản phẩm)/,
      qty: /^số lượng/, amount: /^(doanh số|thành tiền|giá trị)/, customer: /^khách/, note: /^ghi chú/
    }).map(function (o) {
      var day = parseDayCell(o.date);
      if (!day || !o.person) return null;
      var y = (String(o.date).match(/(\d{4})/) || [])[1] || opts.year || 2026;
      return { m: y + '-' + ('0' + day.m).slice(-2), d: day.d, p: o.person, ch: o.channel || 'Khác', b: o.brand || '', product: o.product || '', qty: num(o.qty), amount: num(o.amount) || 0, customer: o.customer || '', note: o.note || '', r: o._r };
    }).filter(Boolean);
    if (kind === 'orderTotals') return readTable(grid, {
      month: /^tháng/, person: /^(người|nhân viên)/, channel: /^kênh/, n: /^số đơn/, amount: /^(doanh số|thành tiền)/, note: /^ghi chú/
    }).map(function (o) {
      var m = monthKey(o.month, opts.year), n = num(o.n), a = num(o.amount);
      if (!m || !o.person || (n == null && a == null)) return null;
      return { m: m, p: o.person, ch: o.channel || 'Khác', n: n, amount: a, note: o.note || '', r: o._r };
    }).filter(Boolean);
    if (kind === 'highlights') return readTable(grid, {
      person: /^(người|nhân viên|thành viên|tên)/, year: /^năm/, title: /^tiêu đề|^tiêu điểm|^thành tích/, text: /^nội dung|^mô tả|^chi tiết/,
      value: /^(con số|số liệu|kết quả|số)/, unit: /^(nhãn số|đơn vị)/, img: /^(ảnh|hình)/
    }).filter(function (o) { return o.person && (o.title || o.text || o.value); }).map(function (o) {
      var y = parseInt(String(o.year || '').replace(/\D/g, ''), 10);
      return { p: o.person, y: y > 2000 ? y : (opts.year || null), title: o.title || '', text: o.text || '', value: o.value || '', unit: o.unit || '', img: imageRef(o.img), r: o._r };
    });
    if (kind === 'prices') return readTable(grid, {
      brand: /^thương hiệu/, line: /^dòng|^nhóm/, name: /^(tên sản phẩm|sản phẩm|tên)/, size: /^dung tích|^quy cách|^size/,
      price: /^giá/, img: /^(hình|ảnh|link hình|link ảnh)/, note: /^ghi chú/, upd: /^(ngày )?cập nhật/
    }).filter(function (o) { return o.name; }).map(function (o) {
      return { b: o.brand || '', line: o.line || '', name: o.name, size: o.size || '', price: num(o.price), img: imageRef(o.img), note: o.note || '', upd: o.upd || '', r: o._r };
    });
    if (kind === 'outputs') return readTable(grid, {
      month: /^tháng/, date: /^ngày/, person: /^(người|nhân viên)/, brand: /^thương hiệu/, type: /^loại/,
      title: /^(nội dung|tên|tiêu đề)/, link: /^link/, status: /^trạng thái/, note: /^ghi chú/
    }).map(function (o) {
      var day = parseDayCell(o.date), m = monthKey(o.month, opts.year) || (day ? (opts.year || 2026) + '-' + ('0' + day.m).slice(-2) : null);
      if (!m || !o.person) return null;
      var st = String(o.status || '').toLowerCase();
      var s = /hủy|huỷ/.test(st) ? 'cancel' : /^(đang )?chờ|pending|tạm dừng|hoãn/.test(st) ? 'wait' : /^chưa/.test(st) ? 'todo' : /đã|xong|done|đăng|^up/.test(st) ? 'done' : /chờ|delay|hoãn|pending|tạm dừng/.test(st) ? 'wait' : /duyệt/.test(st) ? 'review' : /đang/.test(st) ? 'doing' : st ? 'todo' : (o.link ? 'done' : 'todo');
      var t = { id: m + '-o' + o._r, p: o.person, c: o.type || 'Khác', t: o.title || ((o.type || 'Việc') + (o.brand ? ' ' + o.brand : '') + (o.date ? ' ' + o.date : '')),
        q: null, d: day && +m.slice(5) === day.m ? [day.d] : [], s: s, link: /^https?:\/\//i.test(o.link || '') ? o.link : null, rec: false,
        src: 'Tab ĐẦU RA · dòng ' + o._r, inf: false, row: null };
      if (o.brand) t.bs = o.brand;
      if (o.note) t.note = o.note;
      if (/quan trọng|gấp|ưu tiên/i.test((o.note || '') + ' ' + (o.status || ''))) t.pr = 'high';
      return { m: m, task: t };
    }).filter(Boolean);
    return [];
  }

  var api = {
    parseConfig: parseConfig,
    monthKey: monthKey,
    parseKpiYear: parseKpiYear,
    parseCommission: parseCommission,
    parseMonthSheet: parseMonthSheet,
    gridFromApiSheet: gridFromApiSheet,
    monthOfTitle: monthOfTitle,
    parseDayCell: parseDayCell,
    statusOfColor: statusOfColor,
    daysInMonth: daysInMonth,
    WRITE_COLORS: WRITE_COLORS,
    UNNAMED_BLOCKS: UNNAMED_BLOCKS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SheetParser = api;
})(this);
