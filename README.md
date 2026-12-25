# Glassico: báo cáo đồ án cuối khóa

![Logo Glassico](assets/logo.svg)

- Website: https://pnlilboy173.github.io/glassico/
- GitHub: https://github.com/pnlilboy173/glassico

## 1. Mô tả dự án

Website bán kính mát và gọng kính từ nhiều thương hiệu cao cấp. Cửa hàng Glassico là hư cấu, logo được tạo riêng cho đồ án. Website không bán hàng thật.

Dữ liệu gồm 40 mẫu kính của 8 thương hiệu. Ảnh, giá và số đo lấy từ [Liên Sơn Optical](https://www.liensonoptic.vn/), ảnh dùng với sự đồng ý của cửa hàng. Giá tham khảo tại ngày 24/12/2026.

## 2. Các trang

| Trang | File | Nội dung |
|---|---|---|
| Trang chủ | `index.html` | Danh mục 8 hãng, tìm kính theo cỡ tròng, danh sách 40 mẫu kính có tìm kiếm và bộ lọc, hướng dẫn chọn màu tròng và lau kính |
| Về chúng tôi | `about.html` | Giới thiệu cửa hàng, cách chọn cỡ kính |
| Chi tiết sản phẩm | `product.html?id=...` | Ảnh, giá, hình vẽ số đo theo tỉ lệ, thêm vào giỏ, mẫu cùng hãng |
| Giỏ hàng | `cart.html` | Sửa số lượng, xóa sản phẩm, ghi chú đơn hàng, xem tạm tính, tiền tiết kiệm và tổng tiền, gợi ý 4 mẫu nên xem |
| Đặt hàng | `checkout.html` | Thông tin giao hàng, cách thanh toán, tóm tắt đơn |
| Liên hệ | `lien-he.html` | Hotline, email, cửa hàng, form gửi lời nhắn lưu vào database |

Sáu trang dùng chung menu và chân trang, liên kết được tới nhau. Chân trang có địa chỉ và Google Map.

## 3. Chức năng

| Chức năng | Thao tác database |
|---|---|
| Xem danh sách, xem chi tiết sản phẩm | SELECT |
| Tìm kiếm (gõ không dấu vẫn được), lọc theo loại, hãng, cỡ tròng, sắp xếp theo giá | Lọc trên trang web |
| Thêm vào giỏ hàng | INSERT |
| Đổi số lượng trong giỏ | UPDATE |
| Xóa khỏi giỏ | DELETE |
| Đặt hàng | INSERT đơn hàng, DELETE giỏ hàng |
| Gửi lời nhắn (trang Liên hệ) | INSERT vào bảng `messages` |
| Xem bản đồ | Nhúng Google Map |

### Database

- **SQLite:** chạy trong trình duyệt bằng `sql.js`, file database lưu ở IndexedDB nên tải lại trang vẫn còn giỏ hàng.
- **Supabase:** dùng cho bản online, cấu hình trong `js/config.js`. Mỗi khách có phiên ẩn danh, chỉ đọc và sửa được giỏ của mình. Muốn thử trên máy, thêm `?db=supabase` vào địa chỉ, quay lại SQLite bằng `?db=sqlite`.

File `js/db.js` chọn database, các trang không cần biết đang dùng loại nào.

### Chạy trên máy

Cần Node.js. Chạy lệnh sau rồi mở http://localhost:5173

```
node tools/server.mjs
```

## 4. Các file .md

| File | Tác dụng |
|---|---|
| `PRD.md` | Mô tả sản phẩm cần làm: trang, chức năng, dữ liệu, tiêu chí hoàn thành |
| `DESIGN.md` | Quy định giao diện: logo, màu, chữ, bố cục, để các trang thống nhất |
| `README.md` | Báo cáo đồ án |

## 5. Thứ tự prompt và kết quả

### Prompt 1:

Tôi muốn dùng Claude code để tạo website mắt kính thương hiệu cao cấp

Trang: Về Chúng Tôi, Liên hệ, Giỏ hàng

Hãy tạo cho tôi các file .MD để tôi dùng cho Claude Code

Tên website: Glassico

Ngôn ngữ lập trình: HTML, CSS, JavaScript thuần, không có backend.

Cho tôi prompt để dùng Claude in Chrome lấy ảnh sản phẩm, tầm 40 mẫu, lấy giá tương ứng luôn.

Tôi tải ảnh xong rồi, để trong thư mục 40 mẫu.

Database: SQLite và Supabase

Background: tông màu **xanh rêu và hổ phách** trên nền sáng, màu website dựa vào logo trong folder Images

Có google map địa chỉ công ty cuối trang

**Kết quả:** Có PRD.md, DESIGN.md, bảng màu theo logo và 40 mẫu kính của 8 hãng kèm giá. Ảnh lấy từ Liên Sơn Optical, có ghi nguồn.

---

### Prompt 2:

Hãy đọc các file .md trong folder. tạo project dựa trên các file .md

**Kết quả:** Có 4 trang đầu tiên, đọc sản phẩm từ SQLite.

---

### Prompt 3:

<img src="assets/images/cac-buoc/dat-hang.jpg" alt="Trang đặt hàng" width="560">

Trang chủ nhìn hơi chán, làm cho đa dạng thông tin hơn, không có cảm giác AI.

Để map ở chân trang đi.

Làm lại form đặt hàng cho đủ thông tin giao hàng.

**Kết quả:** Trang chủ có thêm nội dung, map ở chân trang, có trang đặt hàng riêng.

---

### Prompt 4:

Tôi muốn khi kéo trang có motion, logo cũng có hiệu ứng.

Bỏ hiệu ứng ngôi sao trong logo. Khi mở trang thì vẽ cầu kính, tròng kính tự lóe, khỏi cần rê chuột.

Rê vào dòng chữ nào có link cũng có hiệu ứng.

**Kết quả:** Các khối hiện dần khi cuộn, logo và link có hiệu ứng.

---

### Prompt 5:

<img src="assets/images/cac-buoc/san-pham.jpg" alt="Danh sách sản phẩm" width="560">

Mỗi sản phẩm đều có nhãn -20%, khi đưa chuột vào thì hiện nút động thêm vào giỏ.

**Kết quả:** Có nhãn giảm giá và nút thêm nhanh vào giỏ.

---

### Prompt 6:

<img src="assets/images/cac-buoc/ve-chung-toi.jpg" alt="Trang Về chúng tôi" width="560">

Phần ảnh này thêm số đo ngang, cầu, càng vô đi.

**Kết quả:** Ảnh Burberry BE2458 có 3 số đo: ngang 52, cầu 17, càng 140 mm.

---

### Prompt 7:

<img src="assets/images/cac-buoc/gio-hang.jpg" alt="Giỏ hàng" width="560">

Làm lại khối giỏ hàng, bố cục tham khảo trang Liên Sơn. Thêm hiệu ứng động khi rê chuột vào cho tất cả khối.

**Kết quả:** Giỏ hàng mới có tiền tiết kiệm, ghi chú và gợi ý mẫu khác.

---

### Prompt 8:

Xóa dòng Thanh toán ở chân trang.

Thêm dải cam kết vào trang chủ, bỏ mục đo mắt miễn phí.

**Kết quả:** Có 3 cam kết: giao hàng toàn quốc, bảo hành 12 tháng, miễn phí trọn đời.

---

### Prompt 9:

<img src="assets/images/cac-buoc/trang-chu.jpg" alt="Đầu trang chủ" width="560">

Sửa thành: Mắt kính chính hãng TP. HCM.

**Kết quả:** Trang chủ có tiêu đề mới.

---

### Prompt 10:

<img src="assets/images/cac-buoc/lien-he.jpg" alt="Trang Liên hệ" width="560">

Tạo thêm khối liên hệ, bố cục tham khảo trang Kính Hải Triều.

Cho nó nằm riêng một trang, có trên menu.

Sửa chữ “Chủ đề” thành “Dịch vụ”.

**Kết quả:** Có trang Liên hệ riêng, lời nhắn lưu vào bảng messages.
