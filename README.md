# HomieSkin · Dashboard tiến độ team Marketing

Bảng theo dõi **tiến độ công việc, workflow và KPI** cho team Marketing HomieSkin. Dữ liệu lấy thẳng từ Google Sheet **“BÁO CÁO TEAM MARKETING”**, trạng thái được lưu ngược vào chính Sheet đó (tab ẩn `_dashboard_state`) nên cả team mở là thấy cùng một kết quả.

Team 3 người làm cho **4 thương hiệu**: **Tân Phú Sơn** (thương hiệu cá, website), **Radieux**, **Dr Lab** và **Synergie** (mỹ phẩm). Mỗi vị trí có không gian làm việc riêng.

![Tổng quan](docs/tong-quan.png)

> Ảnh chụp dùng **dữ liệu demo giả lập**. Dữ liệu thật chỉ hiện khi mở qua Google Apps Script bằng tài khoản có quyền vào Sheet.

## Tính năng

| Khu vực | Có gì |
|---|---|
| **Tổng quan** | 4 thẻ KPI: % hoàn thành, tổng task, đang làm, trễ hạn (so với tháng trước) · biểu đồ **tiến độ theo ngày** xếp chồng theo màu trạng thái, có chế độ **tích lũy (burn-up)** · vòng tròn phân bổ trạng thái · task theo người · tiến độ KPI từng người · hoạt động gần đây · lịch sắp tới · gợi ý trong ngày |
| **Không gian theo vị trí** | Chọn *Cả team / Hoàng / Thư / Ngân* ở thanh bên (điện thoại: ô chọn trên cùng). Mỗi người có thẻ vai trò, đầu ra riêng, “việc cần làm hôm nay”, KPI năm, việc theo thương hiệu và **nhãn trạng thái theo nghề** (bảng dưới). Màu trạng thái giữ nguyên |
| **Thương hiệu** | Thanh lọc thương hiệu trên mọi trang · tab **Thương hiệu**: thẻ từng thương hiệu (tiến độ, ai làm, loại việc), bảng thương hiệu × thành viên, thương hiệu qua các tháng · **gắn thương hiệu hàng loạt** cho task Sheet không ghi tên thương hiệu |
| **Loại công việc** | Tự nhận diện từ hạng mục + tên task: Video, Livestream, Sự kiện, Sàn TMĐT, SEO & Website, Facebook & Social, Thiết kế, Chụp ảnh. Bấm để lọc |
| **Liên kết lọc** | Bấm người, cột ngày, trạng thái hoặc thẻ KPI thì **toàn trang** lọc theo. Mỗi bộ lọc hiện thành một chip, bấm để bỏ lọc |
| **Checklist** | Tick ✓ là xong · đổi trạng thái · sửa, nhân bản, xóa · nhóm theo người hoặc hạng mục · tìm kiếm · lọc “Chưa xong / Trễ hạn” · xuất CSV |
| **Kanban** | 6 cột trạng thái, kéo thả trên máy tính, ô chọn trạng thái trên điện thoại |
| **Lịch nội dung** | Lịch tháng, mỗi ô ngày liệt kê task. **Kéo task sang ngày khác để dời lịch.** Task chưa xếp ngày được gom riêng để kéo vào lịch |
| **Thành viên** | Thẻ từng người (số task, % xong, trễ hạn, hạng mục chính) · **gán lại hàng loạt** các task mà Sheet để trống tên người phụ trách |
| **Báo cáo** | Theo người × trạng thái, theo thương hiệu, **KPI năm 2026** (đọc tab `KPI Năm`), **hoa hồng doanh số** (đọc tab `Hoa hồng DS team MKT`), hạng mục × người, so sánh các tháng · xuất CSV mở được bằng Excel |
| **Workflow** | Mẫu quy trình tự sinh các bước: *Video sản phẩm*, *Video ngắn/Reels*, *Chụp ảnh*, *Livestream*, *Sự kiện/Workshop*, *Chiến dịch sàn TMĐT*, *Bài SEO*, *Bài Facebook*, *Ấn phẩm thiết kế*, *Booking KOC/KOL*. Mẫu hay dùng của từng vị trí được đánh ★ và có nút tạo nhanh trong không gian của người đó |
| **Task** | Trạng thái **Chờ duyệt** + người duyệt · ưu tiên · hạn chót riêng (khác ngày làm) · ghi chú/bình luận · lịch sử đổi trạng thái · đánh dấu việc lặp lại |
| **Tháng** | **Đọc hết mọi tab `Tháng N`**: tất cả đều là tháng làm việc, tab mới thêm vào Sheet tự xuất hiện khi bấm Đồng bộ. “Trễ hạn” chỉ tính cho tháng hiện tại và tháng trước để tháng cũ không báo đỏ. **Tạo tháng mới** bằng cách nhân bản từ tháng bất kỳ: lấy tất cả / chỉ chưa xong / chỉ việc lặp lại / tháng trống, có thể giữ nguyên ngày |
| **Khác** | Hoàn tác nhiều bước (Ctrl/⌘+Z) · chống ghi đè khi nhiều người sửa cùng lúc · tự cập nhật khi người khác sửa · giao diện tối · dùng tốt trên điện thoại 360 px |

Phím tắt: `/` tìm kiếm · `N` thêm task · `Ctrl/⌘ + Z` hoàn tác.

### Vị trí và nhãn trạng thái

| Người | Vị trí | Đầu ra theo dõi | Nhãn trạng thái (Chưa cập nhật · Đang làm · Chờ duyệt · Delay · Xong) |
|---|---|---|---|
| Sỹ Hoàng | Video Editor | Video · Ảnh & thiết kế | Chờ footage · Đang dựng · Chờ duyệt bản dựng · Chờ sửa / feedback · Đã xuất file |
| Minh Thư | Host · Video · Sự kiện · Sàn TMĐT | Live & sự kiện · Video · Sàn TMĐT | Chưa bắt đầu · Đang triển khai · Chờ duyệt · Hoãn / chờ · Hoàn tất |
| Ngọc Ngân | Content SEO & Facebook | Bài SEO & website · Facebook & social | Chưa viết · Đang viết · Chờ duyệt bài · Chờ sửa · Đã đăng |

Cấu hình nằm ở `ROLES` trong [`src/app.js`](src/app.js); thương hiệu và từ khóa nhận diện ở `BRANDS` / `BRAND_RULES` trong [`src/ops.js`](src/ops.js).

**Nhận diện thương hiệu:** tên task/hạng mục có *Tân Phú Sơn, Phú Sơn, TPS, cá tra* → Tân Phú Sơn; *Radieux, RadiXO, Melaless* → Radieux; *Dr Lab, DR+LAB, Aya Peel* → Dr Lab; *Synergie* → Synergie; còn lại → “Chung / nội bộ”. Sheet hiện tại hiếm khi ghi tên thương hiệu nên phần lớn task cũ rơi vào “Chung”; gắn lại hàng loạt ở tab Thương hiệu, hoặc chọn thương hiệu khi tạo task mới.

### Màu trạng thái

| Trạng thái | Màu | Trong Google Sheet (chú thích NOTE) |
|---|---|---|
| Xong | `#1f9d55` | Xanh lá `B6D7A8` / `93C47D` / `6AA84F` |
| Đang làm | `#f2c200` | Vàng `FFFF00` / `FFD966` / `FFF2CC` |
| Chờ duyệt | `#3b82f6` | (mới, chỉ có trên dashboard) |
| Delay/chờ | `#f08c00` | Đỏ nhạt `F4CCCC` / `EA9999` / `E06666` |
| Hủy | `#e4002b` | (chỉ có trên dashboard) |
| Chưa cập nhật | `#c9c9c9` | Không tô màu, hoặc màu cam `FF9900` (chỉ đánh dấu ngày lên lịch) |

## Kết nối Google Sheet (khuyên dùng)

Dashboard chạy dưới dạng **Google Apps Script Web App gắn vào chính Sheet**. Không cần máy chủ, không cần API key: ai có quyền sửa Sheet thì dùng được dashboard.

1. Mở Sheet [BÁO CÁO TEAM MARKETING](https://docs.google.com/spreadsheets/d/1PoKT22c3Wr5B3P9Lj0EbGLCba_S-OazhnAe16rqUQlM/edit) → **Tiện ích mở rộng → Apps Script**.
2. Tạo các file và dán nội dung tương ứng trong thư mục [`apps-script/`](apps-script):
   - `Code.gs`, `Parser.gs`, `Ops.gs` (loại *Tập lệnh*)
   - `Index.html` (loại *HTML*, đặt tên đúng `Index`)
   - Bật **Cài đặt dự án → Hiển thị tệp kê khai "appsscript.json"** rồi dán `appsscript.json`.
3. Chọn hàm `debugParseAll` → **Chạy** → cấp quyền. Nhật ký phải in ra số task từng tháng (ví dụ `2026-11: 51 task`, `2026-12: 6 task`).
4. **Triển khai → Tùy chọn triển khai mới → Ứng dụng web**:
   - *Thực thi với tư cách*: **Người dùng truy cập ứng dụng web**
   - *Ai có quyền truy cập*: **Bất kỳ ai có Tài khoản Google**
5. Mở URL `…/exec` và gửi cho team. Mỗi người đăng nhập Google; chỉ ai có quyền sửa Sheet mới đọc/ghi được.

Cách làm bằng dòng lệnh (tùy chọn): cài [clasp](https://github.com/google/clasp), tạo `apps-script/.clasp.json` với `scriptId` của dự án rồi chạy `npm run push:gas`.

### Thuộc tính tập lệnh (tùy chọn)

Đặt trong **Cài đặt dự án → Thuộc tính tập lệnh**:

| Khóa | Ý nghĩa | Mặc định |
|---|---|---|
| `YEAR` | Năm của các tab `Tháng N` | `2026` |
| `WORKING_MONTHS` | Chỉ đặt khi muốn **giới hạn** tháng làm việc (ví dụ `2026-11,2026-12`); các tab khác thành tham khảo, chỉ xem | trống = đọc hết mọi tab |
| `WRITE_BACK` | `true` để tô màu ô **Chi tiết** trong tab tháng khi đổi trạng thái (theo bảng màu NOTE) | tắt |
| `API_TOKEN` | Bật API HTTP cho bản web tĩnh (xem dưới) | tắt |
| `SPREADSHEET_ID` | Chỉ cần nếu script không gắn vào Sheet | — |

### Dữ liệu được lưu thế nào

- **Tháng làm việc** (mặc định mọi tab `Tháng N`, cùng các tháng tạo thêm): lưu trong tab ẩn `_dashboard_state` (JSON). Mọi lần ghi đi qua `LockService` và gửi **từng thao tác** chứ không gửi cả trang, nên hai người sửa hai task khác nhau không ghi đè nhau. Nếu cùng sửa một task, người sau được báo và tải lại bản mới.
- **Tab phụ** `KPI Năm` và `Hoa hồng DS…`: đọc trực tiếp (chỉ xem), bộ nhớ đệm 10 phút, hiện ở Báo cáo và không gian từng người.
- Nút **Đồng bộ** thêm tab tháng mới và đọc lại tab tháng: thêm task mới trên Sheet vào dashboard, cập nhật hạng mục, số lượng, ngày, link mà **không mất** trạng thái và ghi chú đã cập nhật trên dashboard.
- `resetDashboardState()` (chạy tay trong trình soạn thảo) xóa trạng thái và đọc lại từ đầu. Cẩn thận: mất các tick đã làm.

### Các tab cấu hình trên Sheet

**Team chỉ cần cập nhật các tab tháng như bình thường.** Dashboard tự suy ra phần còn lại: người phụ trách, thương hiệu (theo từ khóa), dự án (gom việc cùng thương hiệu và cùng loại ấn phẩm như tờ rơi/brochure, profile, POSM, website, bao bì, workshop qua mọi tháng), việc đang chờ (tên việc hoặc cột LƯU Ý có “chờ Ngân …”) và mục tiêu tháng (trung bình 3 tháng gần nhất khi tab KPI tháng không có dòng). Các tab cấu hình bên dưới chỉ để ghi đè khi muốn.

Tab `HƯỚNG DẪN DASHBOARD` trong Sheet tóm tắt cách điền. Các tab có tên bắt đầu bằng `CẤU HÌNH -` được đọc theo **tiêu đề cột** (đổi thứ tự cột vẫn đọc được). Dòng 1 là hướng dẫn, tiêu đề ở dòng 3. Dòng bắt đầu bằng `VD:` là ví dụ và bị bỏ qua. Ô để trống thì dashboard dùng giá trị mặc định trong code.

| Tab | Ai điền | Nội dung |
|---|---|---|
| `CẤU HÌNH - Thành viên` | Trưởng nhóm | Tên (giống cột A các tab tháng), vị trí, mô tả, còn làm việc (Có/Không), 5 nhãn trạng thái riêng, đầu ra theo dõi (nhóm cách nhau bằng dấu phẩy, gộp loại việc bằng `+`), mẫu quy trình hay dùng |
| `CẤU HÌNH - Thương hiệu` | Trưởng nhóm | Mã, tên, viết tắt, mô tả, màu hex, từ khóa nhận diện. Từ khóa **bổ sung** cho quy tắc có sẵn. Luôn có `chung` |
| `CẤU HÌNH - Quy trình` | Cả team | Mẫu checklist khi tạo việc mới: mã, tên, hạng mục, các bước cách nhau bằng `→` |
| `ĐẦU RA - …` | Từng người | Bài đã đăng (SEO, Facebook, video) kèm link, hoặc việc phát sinh: tháng, ngày, người, thương hiệu, loại, nội dung, link, trạng thái, ghi chú. Mỗi dòng thành một task trong đúng tháng (không phải sửa tab tháng); có link mà trống trạng thái = đã đăng; ghi chú có “quan trọng” = ưu tiên cao |
| `CẤU HÌNH - KPI tháng` | Trưởng nhóm, đầu tháng | Tháng (`12/2026`), nhân viên, loại việc (trống = tổng), thương hiệu, mục tiêu. Hiện thành “Mục tiêu tháng · %” trên thẻ đầu ra |

Trong tab tháng có thể thêm cột tiêu đề `Thương hiệu` ngay sau `Số lượng` (trước các cột ngày). Ô có giá trị thì dùng giá trị đó, ô trống thì tự nhận diện theo từ khóa. Thương hiệu chọn tay trên dashboard không bị đồng bộ ghi đè.

### Quy tắc đọc Sheet

Parser ([`src/parser.js`](src/parser.js)) xử lý các trường hợp đặc biệt của Sheet, có test riêng:

- Header ở dòng có `Nhân viên`; dòng ngày ngay dưới (Tháng 11, 12 bắt đầu từ cột K).
- Tháng 9, 10 có thêm cột `LƯU Ý` làm lệch cột; nội dung cột này được giữ lại thành “Lưu ý từ sheet”.
- Tháng 10 có vài cột ngày ghi nhầm tháng 9: bỏ qua, ưu tiên cột đúng tháng theo tên tab.
- Cột `Nhân viên` và `Danh mục` là ô gộp; ô trống lấy giá trị phía trên. Khối **không ghi tên** được gán theo thứ tự: Sỹ Hoàng → Minh Thư → “Chưa ghi tên”, có dấu `*` và sửa được ở tab Thành viên.
- Bỏ qua dòng header lặp; dừng đọc ở dòng `NOTE:`.
- Tab `KPI Năm`: mỗi bảng phụ bắt đầu ở ô `Phân loại`, cột nhận theo tiêu đề (`Số lượng 2025`, `Hiện tại`, `KPI 2026`, `Chi phí`, `Hiệu quả`) nên chịu được bảng lệch cột; tên người lấy từ các dòng quanh tiêu đề; dừng ở dòng `Total`. Dòng không có tên phân loại hiện là “Mục N”.
- Tab `Hoa hồng`: tháng, ngày, khách là ô gộp nên mang giá trị xuống; tiền dạng `2.100.000 đ`.
- Một task có lịch vào một ngày nếu ô ngày **có chữ** hoặc **được tô màu khác nền** (nền: `FFFFFF`, `EFEFEF`, `F3F3F3`, `C6BBE3`, `D9EAD3`).

Đối chiếu ngày 09/12/2026: 649 task (Tháng 1: 98, 3: 39, 4: 69, 5: 53, 6: 51, 7: 73, 8: 80, 9: 74, 10: 55, **11: 51, 12: 6**).

## Bản web tĩnh (GitHub Pages)

Workflow [`ci.yml`](.github/workflows/ci.yml) chạy test, build rồi đăng thư mục `dist/` lên GitHub Pages (bật ở **Settings → Pages → Source: GitHub Actions**). Bản này chạy **chế độ demo** với dữ liệu giả lập, thay đổi chỉ lưu trong trình duyệt.

Muốn bản Pages đọc/ghi Sheet thật: tạo một bản triển khai Web App riêng với *Thực thi với tư cách: Tôi* và *Ai có quyền truy cập: Bất kỳ ai*, đặt `API_TOKEN`, rồi trên trang Pages vào **Cài đặt** điền URL `/exec` và mã truy cập (mã chỉ lưu trong trình duyệt của từng người, không nằm trong code). Cách này kém an toàn hơn cách mở trực tiếp qua Apps Script, chỉ dùng khi thật cần.

## Phát triển

Yêu cầu Node.js 18 trở lên. Không có thư viện phụ thuộc.

```bash
npm test
```

```bash
npm run build
```

```bash
npm run serve
```

- `src/`: mã nguồn giao diện (JavaScript thuần, không framework), parser và logic dữ liệu dùng chung.
- `apps-script/`: máy chủ Apps Script. `Index.html`, `Parser.gs`, `Ops.gs` **được sinh tự động** bởi `npm run build`, đừng sửa tay.
- `data/demo.json`: dữ liệu demo giả lập (`npm run demo` để sinh lại). Dữ liệu thật **không** được đưa lên repo (`data/snapshot.json` nằm trong `.gitignore`).

Mô hình dữ liệu task (v3, có hàm migrate từ v2 của bản artifact cũ):

```json
{
  "id": "2026-11-r25", "p": "Minh Thư", "c": "Video", "t": "Quay video Melaless",
  "q": 1, "d": [3, 5, 10], "s": "todo | doing | review | wait | done | cancel",
  "link": null, "rec": false, "src": "Sheet Tháng 11 · dòng 25", "inf": false,
  "pr": "high | med | low", "due": 20, "rv": "Người duyệt",
  "cm": [{ "at": "9/12 10:30", "by": "Minh Thư", "text": "…" }],
  "hist": [{ "at": "2026-12-09T03:30:00Z", "f": "todo", "to": "done", "by": "Minh Thư" }],
  "upd": "9/12 10:30", "dn": "2026-12-09", "rev": 3,
  "b": "tps | radieux | drlab | synergie | chung"
}
```

![Không gian của Video Editor](docs/khong-gian.png)

<p align="center"><img src="docs/dien-thoai.png" alt="Giao diện điện thoại" width="300"></p>

## Bản quyền

**© 2026 HomieSkin Marketing Team. Bảo lưu mọi quyền.**

Mã nguồn, giao diện và tài liệu trong repo này thuộc sở hữu của HomieSkin, chỉ dùng cho công việc nội bộ. Không được sao chép, phân phối lại hoặc dùng cho mục đích thương mại khi chưa có sự đồng ý bằng văn bản của HomieSkin. Xem chi tiết trong [LICENSE](LICENSE).

Font [Archivo](https://fonts.google.com/specimen/Archivo) dùng theo giấy phép SIL Open Font License 1.1.
