# DESIGN: Giao diện Glassico

File này mô tả **trông như thế nào**: logo, màu, chữ, bố cục. Phần chức năng nằm ở `PRD.md`.

## 1. Ý tưởng

Màu sắc lấy từ tròng kính: xanh rêu của tròng kính mát cổ điển và hổ phách của tròng lái xe. Sản phẩm đặt trên nền sáng, thoáng như tủ kính trưng bày.

## 2. Logo

Logo tạo bằng Gemini, sau đó vẽ lại thành SVG để nét ở mọi kích thước.

- `assets/logo.svg`: logo đầy đủ, dùng ở menu và chân trang. GLASS màu xanh, ICO màu hổ phách, dòng phụ LUXURY EYEWEAR màu `#6B8577`. Rộng tối thiểu 180px.
- `assets/logo-mark.svg`: biểu tượng riêng, dùng ở chỗ nhỏ hơn 180px. Hai vòng tròn là chữ G và chữ O (chữ đầu và chữ cuối của tên), nối bằng cầu kính màu hổ phách.
- `assets/images/logo/logo-gemini-goc.png`: ảnh gốc từ Gemini, chỉ để lưu, không dùng trên web.
- Chừa khoảng trống quanh logo ít nhất bằng nửa chiều cao biểu tượng. Không đổi màu, kéo méo, thêm bóng.
- Trên nền tối, đặt logo trong khung nền sáng.

## 3. Màu

| Tên | Mã | Dùng cho |
|---|---|---|
| Nền | `#F2F5F3` | Nền trang |
| Trắng | `#FFFFFF` | Nền ảnh sản phẩm, ô nhập, đầu trang, chân trang |
| Mực | `#14211C` | Chữ chính |
| Xám rêu | `#52625A` | Chữ phụ |
| Xanh tròng kính | `#234A3B` | Logo, liên kết, nút phụ |
| Hổ phách | `#E39A3B` | Logo và nút hành động chính, chữ trên nút màu Mực |
| Viền | `#CDD7D1` | Đường kẻ, viền ô |

## 4. Chữ

- Tiêu đề: **Bricolage Grotesque**, đậm 600.
- Nội dung: **Be Vietnam Pro**, tối thiểu 16px, giãn dòng 1.6.
- Cả hai font hỗ trợ đủ dấu tiếng Việt. Giá tiền dùng chữ số đều nhau (`tabular-nums`).

## 5. Bố cục

- Đầu trang chủ: một chiếc kính thật phóng lớn, có vạch đo bề ngang tròng và cầu kính đúng tỉ lệ ảnh.
- Thứ tự trang chủ: ảnh lớn, danh mục 8 hãng, tìm kính theo cỡ tròng, tất cả sản phẩm, chọn màu tròng, cách lau kính. Mỗi phần có bố cục riêng, chỉ phần tìm theo cỡ dùng nền xanh.
- Khung nội dung nở theo màn hình, tối đa 1560px (1880px trên màn 2K trở lên), khoảng cách theo bội số của 8px.
- Lưới sản phẩm: 4 cột từ 1280px, 3 cột trên máy tính nhỏ hơn, 2 cột trên máy tính bảng và điện thoại.
- Trang chi tiết: ảnh bên trái, thông tin và nút mua bên phải; xếp dọc trên điện thoại.
- Số đo gọng (tròng – cầu – càng, ví dụ 50-22-150) luôn hiển thị vì khách cần để chọn đúng cỡ.

## 6. Thành phần

- **Nút chính:** nền hổ phách, bo góc 6px, mỗi màn hình chỉ một nút chính.
- **Nút phụ:** viền xanh, nền trong suốt.
- **Thẻ sản phẩm:** ảnh, thương hiệu, tên mẫu, giá, cùng một khuôn ở mọi nơi.
- **Trạng thái:** có đủ đang tải, giỏ trống, lỗi kết nối và hết hàng, kèm hướng dẫn bước tiếp theo.

## 7. Năm nguyên tắc kiểm tra

1. Phân cấp: mỗi phần chỉ có một điểm nhấn.
2. Dễ đọc: tương phản chữ và nền tối thiểu 4.5:1.
3. Khoảng trắng: các nhóm thông tin tách rõ.
4. Nhất quán: cùng loại thông tin dùng cùng kiểu.
5. Hành động rõ ràng: luôn biết bấm vào đâu tiếp theo.
