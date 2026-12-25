# PRD: Website cửa hàng mắt kính Glassico

File này mô tả **làm cái gì**: mục tiêu, trang, chức năng, dữ liệu. Phần giao diện nằm ở `DESIGN.md`.

## 1. Tổng quan

- **Tên:** Glassico. Cửa hàng hư cấu, làm cho đồ án cuối khóa.
- **Lĩnh vực:** bán lẻ kính mát và gọng kính từ nhiều thương hiệu cao cấp.
- **Khách hàng:** người 25–45 tuổi, muốn chọn kính theo dáng, thương hiệu và kích thước.
- **Hạn nộp:** 27/12/2026.

Các thương hiệu trên kệ là thương hiệu thật. Website phải ghi rõ đây là đồ án học tập, không bán hàng thật và không phải đại lý của các hãng.

## 2. Các trang

| Trang | File | Nội dung |
|---|---|---|
| Trang chủ | `index.html` | Giới thiệu, danh sách sản phẩm từ database, lọc theo thương hiệu và loại kính |
| Về chúng tôi | `about.html` | Giới thiệu cửa hàng, cách chọn kính |
| Chi tiết sản phẩm | `product.html?id=...` | Ảnh, giá, số đo gọng, chất liệu, nút thêm vào giỏ |
| Giỏ hàng | `cart.html` | Sửa số lượng, xóa sản phẩm, ghi chú đơn hàng, xem tạm tính, tiền tiết kiệm và tổng tiền, gợi ý 4 mẫu nên xem |
| Đặt hàng | `checkout.html` | Thông tin giao hàng, cách thanh toán (COD hoặc chuyển khoản), tóm tắt đơn |
| Liên hệ | `lien-he.html` | Hotline, email, cửa hàng, form gửi lời nhắn lưu vào database |

Mọi trang dùng chung menu và chân trang, liên kết được tới nhau.

## 3. Chức năng và database

Dự án dùng hai database có cùng tên bảng và cột:

| Database | Dùng khi | Cấu trúc |
|---|---|---|
| Supabase (PostgreSQL) | Website online trên GitHub Pages | `supabase/schema.sql` |
| SQLite | Chạy trên máy, ngay trong trình duyệt bằng thư viện `sql.js` | `sqlite/schema.sql` |

Dữ liệu SQLite lưu riêng trong trình duyệt của từng người, nên bản online dùng Supabase để dữ liệu nằm chung một nơi. Hai database độc lập, không tự đồng bộ giỏ hàng hay đơn hàng. Các trang gọi chung một file truy cập dữ liệu, file này chọn database theo nơi website đang chạy. Khi chưa điền khóa Supabase trong `js/config.js`, bản online cũng dùng SQLite.

| Chức năng | Thao tác | Bảng |
|---|---|---|
| Xem, lọc sản phẩm | SELECT | `products` |
| Thêm vào giỏ | INSERT | `cart_items` |
| Đổi số lượng | UPDATE | `cart_items` |
| Xóa khỏi giỏ | DELETE | `cart_items` |
| Đặt hàng | INSERT đơn, DELETE giỏ | `orders`, `order_items`, `cart_items` |
| Gửi lời nhắn liên hệ | INSERT | `messages` |

Khách không cần đăng ký: Supabase tạo phiên ẩn danh, mỗi người chỉ đọc và sửa được giỏ của mình. Với SQLite, mỗi trình duyệt có database riêng. Tiền đơn hàng được tính từ giá trong database, không lấy giá do trình duyệt gửi lên.

## 4. Ngoài phạm vi

Thanh toán online, trang quản trị, thử kính bằng camera, đo mắt.

## 5. Công nghệ

HTML, CSS, JavaScript thuần, thư viện `supabase-js` và `sql.js`. Deploy lên GitHub Pages.

## 6. Tiêu chí hoàn thành

- [x] Ít nhất 3 trang, liên kết hai chiều qua menu (3 điểm)
- [ ] Sản phẩm được đọc từ Supabase khi online (đã thử trên máy, chờ thử bản online), từ SQLite khi chạy trên máy (3 điểm)
- [x] Thêm, sửa, xóa giỏ hàng lưu vào database, tải lại trang vẫn còn (2 điểm)
- [x] Google Map hiển thị ở chân mọi trang (0,5 điểm)
- [x] Có PRD.md, DESIGN.md, README.md (0,5 điểm)
- [ ] GitHub ở chế độ Public (0,5 điểm)
- [ ] Website chạy trên GitHub Pages (0,5 điểm)
- [x] Logo Glassico dùng thống nhất ở mọi trang
- [x] Ảnh sản phẩm là ảnh thật, đúng mẫu, có ghi nguồn
- [ ] README có đủ 5 phần nội dung báo cáo
