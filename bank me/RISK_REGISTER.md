# Rủi ro và tác vụ ảnh hưởng dữ liệu

## Trong bước hiện tại

- Tác vụ đã thực hiện: tạo file prototype mới trong thư mục dự án.
- Không xóa file.
- Không sửa thư mục `.vs`.
- Không cài package từ mạng.
- Không gọi API Zalo thật.
- Không lưu dữ liệu khách hàng thật khi chỉ chạy test local.
- Khi server nhận webhook, hội thoại được lưu vào `data/runtime/`.

## Rủi ro kỹ thuật khi kết nối Zalo thật

- Token Zalo OA bị lộ có thể cho phép bên khác gửi tin nhắn thay doanh nghiệp.
- Webhook không xác thực tốt có thể bị spam request giả.
- Bot trả lời sai nếu FAQ thiếu hoặc AI được phép tự suy diễn.
- Gửi quá nhiều tin nhắn có thể vi phạm chính sách nền tảng hoặc gây khó chịu cho khách.
- Nếu vừa dùng OA Manager thủ công vừa dùng API, trạng thái hội thoại có thể lệch với hệ thống backend.

## Rủi ro dữ liệu cá nhân

- Số điện thoại, tên, nhu cầu khách hàng là dữ liệu nhạy cảm cần hạn chế người truy cập.
- Cần có cơ chế phân quyền nhân viên nếu làm dashboard.
- Cần lưu log vừa đủ, không ghi token hoặc thông tin bí mật vào log.
- Khi cho bạn bè/doanh nghiệp khác dùng chung, bắt buộc tách dữ liệu theo từng doanh nghiệp.

## Tác vụ có thể ảnh hưởng dữ liệu máy tính hoặc dữ liệu thật

- Cài thêm package bằng `npm install`: tạo/sửa `node_modules` và `package-lock.json`.
- Kết nối database thật: tạo bảng, ghi dữ liệu lead/hội thoại.
- Bật `ZALO_SEND_MODE=live`: có thể gửi tin nhắn thật cho khách hàng.
- Nhập token thật vào `.env`: cần bảo mật file này và không chia sẻ công khai.
- Chạy script migration trong tương lai: có thể thay đổi cấu trúc database.
- Xóa thư mục `data/runtime/`: mất lịch sử hội thoại/lead đang lưu dạng file.
- Deploy public HTTPS: mở endpoint ra internet, cần secret mạnh và log giám sát.
- Dùng Render free plan: service có thể sleep, làm webhook phản hồi chậm hoặc bị Zalo đánh dấu lỗi trong lần gọi đầu sau khi ngủ.
- Nhập secret trên Render: nếu nhập sai hoặc để lộ quyền truy cập Render Dashboard, token Zalo/OpenAI có thể bị lộ.

## Nguyên tắc an toàn đề xuất

- Luôn test bằng chế độ `mock` trước.
- Chỉ bật gửi thật với một OA test hoặc một nhóm khách nội bộ.
- Không cho AI tự trả lời ngoài dữ liệu đã nhập.
- Có nút tắt bot theo từng hội thoại.
- Sao lưu database trước khi chạy migration hoặc cập nhật lớn.
