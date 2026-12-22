# Nhật ký ghi nhớ

Quy tắc và quyết định đã thống nhất với chủ dự án. Ai sửa dashboard hoặc Google Sheet (kể cả Claude) đọc file này trước.
Repo để public: không ghi link bài, số liệu hay thông tin nội bộ vào đây.

## Quy tắc cố định

1. **Không đụng vào các tab tháng ("Tháng N").** Team tự điền báo cáo của mình. Không sửa, không điền hộ, không sửa tiêu đề, kể cả khi thấy sai hay trống. Chỗ sai thì nhắn chủ dự án để nhắc người phụ trách.
2. **Thông tin chủ dự án gửi thêm chỉ ghi vào tab riêng** ("ĐẦU RA - …", "CẤU HÌNH - …", "HƯỚNG DẪN DASHBOARD").
3. **Cái nào không khớp thì hỏi lại chủ dự án**, không tự đoán rồi ghi vào. Gom câu hỏi theo từng người, đánh số để dễ trả lời.
4. Không đưa dữ liệu thật vào repo hay bản demo công khai: `data/snapshot.json` nằm trong .gitignore, demo dùng dữ liệu giả.
5. Không đưa khóa API hay thông tin đăng nhập vào code front-end hoặc repo.

## Cơ chế kiểm tra (đối chiếu)

Hai nguồn độc lập:

- **Tab tháng:** báo cáo team tự điền.
- **Tab "ĐẦU RA":** bản đối chiếu, ghi từ thông tin chủ dự án gửi.

Lúc đồng bộ, dashboard ghép hai nguồn với nhau (`MktOps.attachOutputs`):

- Mỗi dòng ĐẦU RA được gắn vào việc tương ứng trong tab tháng, nên không đếm một bài hai lần.
  - Việc có Số lượng: khớp theo người + loại việc + thương hiệu.
  - Việc không có Số lượng: còn phải trùng ít nhất một từ quan trọng trong tên việc.
- Nhãn vàng **"Chưa có trong báo cáo tháng"**: dòng ĐẦU RA không khớp việc nào. Nhắc người phụ trách bổ sung vào tab tháng.
- Nhãn vàng **"Tab tháng ghi X, đối chiếu Y"**: số lượng hai bên lệch nhau. Có dòng "Hủy" ở ĐẦU RA thì Y đã trừ bài ghi dư, nhưng nhãn vẫn hiện để biết tab tháng chưa sửa.
- Nhãn vàng **"Thiếu link"**: bài SEO/Facebook đã đăng nhưng ô Link ở ĐẦU RA còn trống. Ghi chú dòng đó "Thiếu link, cần cập nhật" cho tới khi có link đúng. Bài đã đăng thì luôn cần link.
- Trạng thái ở ĐẦU RA: "Đã đăng/Đã xong" = xong; "Chờ…/Đang chờ/pending" = đang chờ; "Chưa…" = chưa làm; "Đang làm" = đang làm; "Hủy" = trừ bớt số lượng.
- Tab tháng mà để trống thì việc chỉ có ở ĐẦU RA vẫn hiện, kèm nhãn "Chưa có trong báo cáo tháng". Đó là dấu hiệu để nhắc team điền, không phải để mình điền hộ.

## Đơn hàng & việc trực hằng ngày

- Việc tên bắt đầu bằng "Trực …" hoặc có "hằng ngày/daily" là **việc hằng ngày**: không cộng vào số bài/đầu ra, không rải lên lịch từng ngày. Nó hiện ở dải "Việc hằng ngày" trên lịch và trong thẻ "Trực hằng ngày & đơn hàng".
- Số đơn lấy từ 3 nguồn, chủ dự án chọn dùng cả 3:
  - (a) tab "Hoa hồng DS team MKT", cột **Người chốt đơn** và **Kênh** (chỉ thêm tiêu đề cột, dữ liệu do team điền);
  - (b) tab "ĐƠN HÀNG - Chi tiết": mỗi dòng 1 đơn;
  - (c) tab "ĐƠN HÀNG - Tổng tháng": số chính thức theo người + kênh.
- (a) + (b) = số chi tiết. Có (c) thì lấy (c), và hiện nhãn vàng "Chi tiết ghi X đơn" khi lệch. Đây là cùng cơ chế kiểm tra.

## Bảng giá & hình sản phẩm

- Tab "BẢNG GIÁ - Sản phẩm" là bảng giá bán lẻ team tự cập nhật. Lấy từ file "BẢNG GIÁ BÁN LẺ.xlsx" trong thư mục Drive "HÌNH ẢNH SẢN PHẨM + BẢNG GIÁ" (đã chép sang ngày 10/12/2026). Từ nay sửa giá ở tab này, không ở file Excel.
- Cột "Hình ảnh" là link file ảnh trên Drive. Dashboard lấy ảnh qua đường thumbnail, nên thư mục ảnh phải để chế độ "Bất kỳ ai có đường liên kết".
- Ảnh và bảng giá **chỉ hiện ở trang Thương hiệu**: ảnh bìa thẻ thương hiệu và mục "Bảng giá sản phẩm" bên dưới.
- Ảnh bìa thẻ thương hiệu = **1 sản phẩm đại diện**: sản phẩm có ghi "đại diện" ở cột Ghi chú; không có thì lấy sản phẩm có hình đầu tiên của thương hiệu đó. Thương hiệu chưa có hình thì dùng bìa màu thương hiệu kèm tên.
- Bản demo public chỉ dùng tên và giá giả, không có ảnh thật, không có giá thật.
- Ảnh ghép khác tên file, chủ dự án đã xác nhận đúng: PROPOLIS SOLUTION = file "pH BALANCING SERUM"; AYA CREAM PEEL SET = file "Peel Vi Tảo"; HYDRA-15 SOOTHING TONER 1000ml = file "HYDRA15 TONER".
- Bảng thứ 2 của RadieuX+ (file Excel ghi nhầm "HÀNG BÔI THOA") là nhóm **Filler & tiêm**. "Radibella Premium lim Liquid" = **Film Liquid**.
- INTENSIVE EYE (Dr+ Lab) **đã ngưng bán**: có ảnh trong Drive nhưng không đưa vào bảng giá.
- Danh sách còn thiếu ghi ở cột J–K của tab bảng giá (dashboard không đọc vùng này): 6 sản phẩm chưa có hình (HYDRA-15 SOOTHING AMPOULE, PLLA with HA, Purified PLLA with HA, ISOTONIC SODIUM CHLORIDE INJ, Hidr (PDRN), RADIBELLA); Tân Phú Sơn và Synergie chưa có bảng giá lẫn hình. Dashboard hiện nhãn vàng "N sản phẩm chưa có hình".

## Giao diện

- **Banner “Tiêu điểm năm”** (ngay dưới khung tên trong không gian từng người): đọc tab “TIÊU ĐIỂM - Năm” (Người, Năm, Tiêu đề, Nội dung, Con số, Đơn vị, Ảnh). Mỗi dòng 1 điểm nhấn, tối đa 6. Năm của tháng đang xem; không có thì lấy năm gần nhất có dữ liệu. Chưa có dòng nào → ô nhắc điền. Nội dung thật do chủ dự án gửi sau (19/12/2026).
- **Ảnh thành viên** (khung đầu trong không gian của từng người): cột L “Ảnh đại diện (link Drive)” ở tab CẤU HÌNH - Thành viên. Ảnh hiện trong khung dọc 9:16 kiểu reel/story (viền gradient hồng–vàng, REC, góc ngắm). File ảnh phải chia sẻ “Bất kỳ ai có đường liên kết: Người xem”, nếu không thì hiện lại icon. Ảnh thật chỉ nằm trên Sheet/Drive, **không đưa vào repo hay bản demo** (demo dùng hình minh họa). Ngân đã có ảnh; Hoàng và Thư gửi sau.
- Lịch nội dung: **màu ô việc = màu trạng thái** (chưa viết, đang viết, chờ duyệt, chờ sửa, đã đăng, hủy; chữ theo nhãn riêng của từng người). **Màu người chỉ dùng cho icon của người đó** (Hoàng clapper, Thư micro, Ngân bút). Trên mobile mỗi chấm là 1 việc, màu theo trạng thái.

- Phong cách mỹ phẩm: nền kem, chủ đạo hồng đất, điểm nhấn vàng champagne; chế độ tối nền tím mận. Màu trạng thái giữ nguyên.
- Font: tiêu đề **Playfair Display** (serif), chữ nội dung và số **Be Vietnam Pro**. Cả hai có đủ dấu tiếng Việt.

## Quyết định đã chốt

- Bài người A viết, người B sửa rồi đăng: **tính cho người viết khi bài đã đăng**. Trước đó để "Chờ đăng". Phần sửa bài của B ghi thành việc riêng, loại "Biên tập", không cộng vào chỉ tiêu bài viết của B.
- Việc kéo dài sang tháng sau: dòng tháng trước để "Đang làm", ghi chú "Chuyển tiếp sang tháng …". Dòng tháng sau ghi chú "Tiếp tục từ tháng …".
- Bài kế hoạch chưa có ngày: đề xuất ngày dự kiến để làm lịch, ghi chú "Ngày dự kiến, … xác nhận".
- Video/bài **up lại** nội dung cũ: không tính là bài mới. Ở ĐẦU RA ghi loại "Đăng lại" kèm ghi chú "không tính vào …".
- KPI tháng: loại việc không có trong kế hoạch thì **để trống**, không đặt chỉ tiêu.
- Tên thương hiệu viết đúng: **RadieuX+** và **Dr+ Lab**. Từ khóa cũ ("Radieux", "Dr Lab") vẫn được nhận.
- Biểu tượng người: Hoàng = bảng clapper (video editor), Thư = micro, Ngân = cây bút.
- Viết tắt hay gặp: HS = HomieSkin (công ty); TPS = Tân Phú Sơn; GCB = giấy công bố (làm với agency pháp lý); BS = bác sĩ (chương trình bác sĩ review sản phẩm); SRM = sữa rửa mặt.

## Ghép ĐẦU RA với tab tháng

- Tên thương hiệu trong nội dung (Tân Phú Sơn, Dr+ Lab…) chỉ tính điểm yếu khi ghép, vì thương hiệu đã được so riêng. Trước đây “Ảnh sản phẩm cá Tân Phú Sơn” bị ghép nhầm vào “Ghé Tân Phú Sơn chụp ảnh phát quà” chỉ vì trùng chữ Tân Phú Sơn.
- “Catalogue” được hiểu là “CAT”.
- Hoàng tháng 11–12 (10/12/2026): việc tháng 11 có ngày đều Đã xong; việc tháng 12 là Kế hoạch theo ngày Hoàng báo.

## Google Drive (folder HomieSkin có lối tắt tới Sheet)

- `Ảnh team (dashboard)`: ảnh đại diện thành viên (Ngân đã có). Chia sẻ cả folder “Bất kỳ ai có đường liên kết: Người xem” thì mọi ảnh bỏ vào đều hiện được; dán link từng ảnh vào cột L tab CẤU HÌNH - Thành viên.
- `Dashboard - Code Apps Script (backup)`: bản sao 4 file apps-script + appsscript.json + file ĐỌC TRƯỚC (22/12/2026). Bản gốc luôn là GitHub; sao lưu lại sau mỗi lần đổi code.
