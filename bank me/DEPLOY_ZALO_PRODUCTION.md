# Triển khai chatbot thật trên Zalo

## 1. Chuẩn bị tài khoản Zalo

- Tạo hoặc dùng Zalo Official Account doanh nghiệp.
- Đảm bảo bạn có quyền admin OA.
- Tạo app trên Zalo Developer và liên kết với OA.
- Lấy OA access token bằng công cụ chính thức của Zalo.
- Kiểm tra quyền gửi/nhận tin nhắn OA OpenAPI trước khi deploy.

Nguồn tham khảo chính thức: [Zalo OA OpenAPI](https://oa.zaloapp.com/home/function/extension?type=open-api).

## 2. Chuẩn bị server HTTPS

Có thể dùng Render, Railway, VPS, AWS, Azure hoặc Google Cloud. Nếu dùng Render, dự án đã có sẵn `render.yaml`.

Yêu cầu:

- Node.js 20 trở lên.
- URL public HTTPS.
- Biến môi trường được cấu hình trên server, không ghi token trực tiếp vào code.

Lệnh chạy:

```powershell
npm start
```

Health check:

```text
GET /health
```

Webhook:

```text
POST /webhooks/zalo
```

## 2.1. Deploy thử trên Render

Render Web Service cấp sẵn public HTTPS URL, nên bạn chưa cần có website riêng.

Các bước:

1. Đưa thư mục dự án này lên một Git repository.
2. Vào Render Dashboard.
3. Chọn New > Blueprint.
4. Kết nối repository chứa file `render.yaml`.
5. Khi Render hỏi secret env vars, nhập:

```text
WEBHOOK_SECRET=chuoi-bi-mat-dai-va-kho-doan
ZALO_OA_ACCESS_TOKEN=de-trong-neu-chua-gui-that
OPENAI_API_KEY=de-trong-neu-chua-dung-ai
```

6. Deploy service.
7. Mở URL Render cấp, kiểm tra:

```text
https://your-render-service.onrender.com/health
```

8. Xem webhook URL:

```text
https://your-render-service.onrender.com/webhook-info
```

9. Webhook URL để điền vào Zalo:

```text
https://your-render-service.onrender.com/webhooks/zalo
```

Lưu ý: `render.yaml` đang dùng `plan: free` để thử nghiệm. Với chatbot cần trực 24/7, nên đổi sang paid plan như `starter` vì free service có thể bị sleep hoặc phản hồi chậm sau thời gian không có traffic.

## 3. Cấu hình biến môi trường

```text
NODE_ENV=production
PORT=3000
PUBLIC_BASE_URL=https://your-domain.example
WEBHOOK_SECRET=replace-with-strong-secret
ZALO_SEND_MODE=mock
ZALO_OA_ACCESS_TOKEN=replace-with-real-oa-token
ZALO_SEND_MESSAGE_URL=https://openapi.zalo.me/v3.0/oa/message/cs
AI_MODE=off
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
```

Giữ `ZALO_SEND_MODE=mock` trong lần deploy đầu tiên để kiểm tra webhook mà không nhắn thật cho khách.

## 4. Kết nối webhook trong Zalo Developer

Webhook URL:

```text
https://your-domain.example/webhooks/zalo
```

Bật sự kiện khách gửi tin nhắn text vào OA. Payload text thường có dạng gồm `event_name`, `sender.id`, `recipient.id`, `message.text`, `message.msg_id` và `timestamp`.

## 5. Test an toàn

Thứ tự test nên là:

1. Deploy với `ZALO_SEND_MODE=mock`.
2. Gửi tin nhắn từ tài khoản test vào OA.
3. Kiểm tra log server xem webhook có vào không.
4. Kiểm tra `data/runtime/messages.jsonl` và `data/runtime/sessions.json`.
5. Xác nhận endpoint gửi tin bằng Zalo API Explorer.
6. Đổi `ZALO_SEND_MODE=live`.
7. Test lại với tài khoản nội bộ, chưa test với khách hàng thật.

## 6. Khi nào dùng AI

Bản mặc định trả lời bằng FAQ trước. Nếu bật:

```text
AI_MODE=openai
OPENAI_API_KEY=your-key
```

AI sẽ chỉ được yêu cầu trả lời dựa trên FAQ trong `data/faq.json`. Nếu thiếu dữ liệu, prompt yêu cầu chuyển nhân viên thay vì tự suy đoán.

## 7. Trước khi cho bạn bè/doanh nghiệp khác dùng chung

Không nên dùng lưu file `data/runtime/` cho multi-tenant thật.

Cần nâng cấp:

- PostgreSQL hoặc Supabase.
- Bảng `businesses`, `channels`, `customers`, `conversations`, `messages`, `leads`, `faq_items`.
- Phân quyền tài khoản theo doanh nghiệp.
- Mã hóa token hoặc lưu token trong secret manager.
- Dashboard quản trị riêng cho từng doanh nghiệp.
