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

| # | Prompt | Kết quả |
|---|---|---|
| 1 | Gửi file đề bài, "tôi định làm 1 website bán mắt kính thương hiệu cao cấp". Khi được hỏi lại, chọn: cửa hàng đa thương hiệu, database Supabase | Tạo PRD.md, DESIGN.md, logo, cấu trúc database Supabase và khung báo cáo |
| 2 | "SQLite và Supabase nhé" | Thêm cấu trúc SQLite cho bản chạy trên máy, cập nhật PRD.md |
| 3 | "Đổi tên cửa hàng", chọn tên Glassico | Đổi tên từ "Kính Các" thành Glassico, vẽ lại logo, cập nhật các file |
| 4 | "dùng gemini tạo logo cho đẹp đúng với phong cách của tôi đi", chọn phong cách tối giản hiện đại | Gemini tạo bản logo nét mảnh đầu tiên |
| 5 | Gửi link một website và repo mẫu, "bạn tham khảo cách làm thôi" | Gemini tạo thêm 2 bản: chữ G đậm, rồi sửa thành gọng kính ghép từ G và O, tên hai màu |
| 6 | "Dùng logo này" | Lưu ảnh gốc, vẽ lại logo thành SVG, cập nhật DESIGN.md; đổi SQLite sang chạy trong trình duyệt trong PRD.md |
| 7 | "giờ cho tôi prompt tôi dùng claude in prompt lấy ảnh đi", sau đó yêu cầu thêm ảnh và lấy giá từ liensonoptic.vn | Viết prompt cho Claude in Chrome để lập danh sách và tải ảnh |
| 8 | Gửi thư mục 40 ảnh kèm file CSV | Đưa ảnh vào dự án, tạo data/products.csv và dữ liệu cho SQLite, Supabase |
| 9 | "Dựng trang luôn" | Dựng 4 trang, nối SQLite, viết sẵn phần Supabase, chạy thử trên cỡ máy tính và điện thoại |
| 10 | "Nối Supabase" | Tạo bảng, phân quyền, nạp 40 sản phẩm lên Supabase; thử giỏ hàng, đặt hàng và quyền truy cập |
| 11 | "xóa phần này đi", kèm ảnh chụp chân trang | Bỏ hai đoạn ghi chú ở chân cả 4 trang |
| 12 | "phần trang chủ nhìn hơi chán bạn tham khảo các website mắt kính để làm nó đa dạng thông tin hơn, không có cảm giác AI" | Tham khảo Moscot, Cutler and Gross, Liên Sơn; làm lại đầu trang chủ, thêm danh mục hãng, tìm kính theo cỡ tròng, hướng dẫn màu tròng và cách lau kính |
| 13 | "để map ở đây đi", kèm ảnh chụp chân trang | Chuyển Google Map và địa chỉ từ trang Về chúng tôi xuống chân cả 4 trang |
| 14 | Gửi ảnh form đặt hàng và link trang thanh toán của Liên Sơn, "tham chiếu để làm lại" | Tách trang đặt hàng riêng, thêm email, tỉnh thành, phường xã, cách thanh toán và tóm tắt đơn; thêm cột tương ứng vào cả hai database |
| 15 | Gửi ảnh chứng nhận đại lý và link trang giới thiệu của Mắt kính Shady, yêu cầu làm lại trang Về chúng tôi | Viết lại trang, thêm phần ba điều Glassico giữ và phiếu thông số riêng của Glassico. Không sửa tên trên chứng nhận thật vì đó là giấy tờ của công ty khác |
| 16 | Gửi ảnh chứng nhận đã đổi tên thành Glassico, "làm lại khối về chúng tôi cho hay", tham chiếu trang giới thiệu của Shady | Thêm tầm nhìn, sứ mệnh, danh sách tám hãng trên kệ theo bố cục của Shady. Không dùng ảnh chứng nhận vì còn con dấu, chữ ký và logo của các công ty thật |
| 17 | "bạn thêm 1 mục giấy chứng nhận trong khối về chúng tôi đi" | Thêm mục Giấy chứng nhận với giấy bảo hành mẫu do Glassico tự thiết kế, không dùng chứng nhận mang con dấu của công ty khác |
| 18 | "oke 4 ảnh đi" | Đổi mục Giấy chứng nhận thành 4 giấy do Glassico tự cấp: bảo hành, cam kết đổi mẫu, thẻ chỉnh gọng, phiếu thông số |
| 19 | Gửi 4 ảnh kính Tom Ford, Gucci, "thay bằng hình kính đi" | Đặt 4 ảnh kính lên đầu 4 ô trong mục Giấy chứng nhận, ảnh lưu ở assets/images/about |
| 20 | "xóa hết chữ luôn chỉ ảnh kính thôi" | Bỏ chữ trong 4 ô, chỉ giữ ảnh kính trong khung viền màu |
| 21 | Gửi ảnh dải bản quyền và link trang about của web mẫu, "làm 1 cái tương tự đi" | Thêm dải bản quyền dưới chân cả 5 trang, ghi đúng database đang dùng (SQLite hoặc Supabase) |
| 22 | Gửi ảnh chân trang của Shady, "thêm thông tin giống vậy ở cuối trang đi" | Thêm hotline (số mẫu), email, cách thanh toán và dải xanh "Giờ mở cửa" vào chân cả 5 trang. Không dùng huy hiệu "Đã thông báo Bộ Công Thương" vì Glassico là cửa hàng hư cấu |
| 23 | Gửi ảnh logo và link portfolio, "tôi muốn khi kéo có motion, còn logo thì làm hiệu ứng giống" | Thêm js/motion.js: các khối hiện dần khi cuộn. Logo có tia sáng lóe trên tròng chữ O và vệt sáng lướt qua chữ mỗi 8 giây, tắt khi máy bật giảm chuyển động |
| 24 | Gửi ảnh thẻ sản phẩm có nhãn -20%, "mỗi sản phẩm đều có -20%, khi đưa chuột vào thì nó hiện nút động thêm vào giỏ" | Thẻ sản phẩm có nhãn giảm giá đỏ, tính từ giá niêm yết và giá bán có sẵn trong dữ liệu. Rê chuột vào thẻ thì nút "Thêm vào giỏ" trượt lên, bấm là thêm ngay. Trên điện thoại nút luôn hiện dạng tròn |
| 25 | "bỏ hiệu ứng ngôi sao hiện lên trong logo" | Bỏ ngôi sao lóe trên chữ O, logo chỉ còn vệt sáng lướt qua chữ |
| 26 | Nhờ gợi ý hiệu ứng logo, chọn "kiểu 2 + kiểu 1" | Đưa logo vào trang dạng SVG. Cầu kính màu cam tự vẽ từ G sang O ở trang đầu tiên khách mở; rê chuột vào logo thì tròng O ngả màu khói và có vệt sáng lóe qua như mặt kính. Bỏ vệt sáng chạy lặp |
| 27 | "khỏi cần rê chuột cũng lóe đi với chưa thấy 2. Vẽ cầu kính khi mở trang" | Mỗi lần mở trang, chữ G và tròng O trượt vào rồi cầu kính cam nối lại. Tròng O tự ngả khói và lóe sáng mỗi 6 giây, không cần rê chuột |
| 28 | "tôi muốn có hiệu ứng động khi rê vào bất cứ dòng chữ nào có chứa link" | Mọi dòng chữ có link (menu, chân trang, đường dẫn, tên hãng, tên mẫu, màu tròng…) có gạch chân chạy từ trái sang khi rê chuột, rút về bên phải khi bỏ chuột |
| 29 | Gửi ảnh đầu trang Về chúng tôi và ảnh mẫu hàng số đo, "phần ảnh này bạn thêm ngang cầu càng dô đi" | Thêm dưới ảnh Burberry BE2458 một hàng 3 hình vẽ số đo: ngang 52 mm, cầu 17 mm, càng 140 mm, đúng số trong dữ liệu |
| 30 | Gửi link giỏ hàng Liên Sơn, "làm khối giỏ hàng cho giống đi, thêm hiệu ứng động khi rê chuột vào cho tất cả khối" | Làm lại giỏ hàng: tiêu đề giữa, khung xám chứa từng sản phẩm (giá gốc gạch ngang, thành tiền, nút thùng rác), ô ghi chú, chính sách đổi và bảo hành của Glassico, khung "Thông tin đơn hàng" bên phải, mục "Có thể bạn sẽ thích". Ghi chú được lưu vào cột `note` của bảng `orders` ở cả SQLite và Supabase (đã chạy lệnh cập nhật hàm `place_order` trên Supabase). Các khối nhích lên và đổ bóng khi rê chuột, ảnh phóng to chậm |
| 31 | Ảnh chụp dòng "Thanh toán" ở chân trang, "xóa này đi" | Bỏ dòng Thanh toán (Tiền mặt khi nhận hàng, Chuyển khoản) khỏi chân trang của cả 5 trang |
| 32 | Ảnh dải cam kết (giao hàng, đo mắt, bảo hành, miễn phí trọn đời), "thêm vào trang chủ bỏ mục đo mắt miễn phí" | Thêm dải 3 cam kết dưới phần đầu trang chủ: Giao hàng toàn quốc, Bảo hành 12 tháng, Miễn phí trọn đời, biểu tượng tự vẽ màu cam, nổi lên khi rê chuột. Không có mục đo mắt |
| 33 | Ảnh tiêu đề đầu trang chủ, "sửa thành: Mắt kính chính hãng TP. HCM" | Đổi tiêu đề lớn đầu trang chủ thành "Mắt kính chính hãng TP. HCM" |
| 34 | Ảnh dòng "Glassico là thương hiệu hư cấu...", "xóa" | Bỏ dòng ghi chú thương hiệu hư cấu ở phần giới thiệu trang Về chúng tôi |
| 35 | Ảnh chữ "(số mẫu)", "xóa" | Bỏ chữ "(số mẫu)" sau số hotline ở chân trang cả 5 trang |
| 36 | Gửi link trang liên hệ của Kính Hải Triều, "tham chiếu trang này tạo thêm 1 khối liên hệ" | Thêm khối liên hệ cuối trang Về chúng tôi (`about.html#lien-he`): 3 thẻ Hotline, Email, Cửa hàng có nút Gọi ngay, Gửi email, Chỉ đường; form "Gửi lời nhắn" (họ tên, số điện thoại, chủ đề, lời nhắn) lưu vào bảng `messages` mới ở cả SQLite và Supabase. Thêm link "Liên hệ" ở chân cả 5 trang. Không chép chữ hay ảnh của trang mẫu |
| 37 | Ảnh menu đầu trang, "khối liên hệ đâu" | Thêm mục "Liên hệ" vào menu đầu trang của cả 5 trang, dẫn tới khối liên hệ ở trang Về chúng tôi |
| 38 | "cho nó nằm riêng" | Tách khối liên hệ ra trang riêng `lien-he.html` (có đường dẫn Trang chủ / Liên hệ), menu đầu trang và chân trang của cả 6 trang trỏ tới trang này; trang Về chúng tôi bỏ khối liên hệ |
| 39 | "sửa chữ chủ đề thành dịch vụ" | Đổi nhãn ô "Chủ đề" trong form liên hệ thành "Dịch vụ" |
