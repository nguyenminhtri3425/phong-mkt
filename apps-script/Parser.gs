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
    var col = { person: 0, cat: 1, task: 2, qty: 3, note: -1 };
    var hrow = grid.rows[hdr] || [];
    for (var c = 0; c < Math.min(hrow.length, 10); c++) {
      var h = lower(hrow[c][0]);
      if (h.indexOf('danh mục') === 0) col.cat = c;
      else if (h === 'chi tiết') col.task = c;
      else if (h === 'số lượng') col.qty = c;
      else if (h === 'lưu ý') col.note = c;
    }

    // 3) Cột ngày: dòng ngay dưới header. Ưu tiên các ô có tháng = tháng của tab
    //    (Tháng 10 có vài ô ghi nhầm tháng 9). Nếu không ô nào khớp, lấy số ngày và sửa tháng theo tab.
    var dayCols = [];
    var dayRow = hdr + 1;
    var drow = grid.rows[dayRow] || [];
    var parsed = [];
    for (c = col.task + 1; c < drow.length; c++) {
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

  var api = {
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
