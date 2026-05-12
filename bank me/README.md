# Zalo AI Chatbot MVP

Prototype triển khai chatbot Zalo theo hướng backend riêng + Zalo OA OpenAPI.

Mặc định hệ thống chạy chế độ `mock`, nghĩa là backend chưa gửi tin nhắn thật về Zalo. Chỉ khi đặt `ZALO_SEND_MODE=live` và cấu hình token thật thì hệ thống mới phản hồi khách hàng thật.

## Chạy thử

```powershell
npm start
```

Mở terminal khác:

```powershell
npm run test:local
```

Kiểm tra service:

```powershell
Invoke-RestMethod http://localhost:3000/health
```

Xem webhook URL đang được service tính toán:

```powershell
Invoke-RestMethod http://localhost:3000/webhook-info
```

## Endpoint chính

```text
POST /webhooks/zalo
Header: x-webhook-secret: dev-secret
Body:
{
  "user_id": "demo-zalo-user-1",
  "text": "Cho tôi xin bảng giá"
}
```

## MVP đang có

- Nhận webhook giả lập từ Zalo.
- Tìm câu trả lời theo FAQ trong `data/faq.json`.
- Thu thông tin lead theo form: tên, số điện thoại, nhu cầu, khu vực.
- Nhận diện yêu cầu gặp nhân viên.
- Lưu hội thoại/lead bền vững vào `data/runtime/`.
- Gửi tin Zalo thật khi bật `ZALO_SEND_MODE=live`.
- Gọi AI khi bật `AI_MODE=openai` và có `OPENAI_API_KEY`.

## Cấu hình production

Tạo `.env` trên server từ `.env.example`:

```powershell
Copy-Item .env.example .env
```

Các biến quan trọng:

```text
NODE_ENV=production
PUBLIC_BASE_URL=https://your-domain.example
WEBHOOK_SECRET=chuoi-bi-mat-dai-va-kho-doan
ZALO_SEND_MODE=mock
ZALO_OA_ACCESS_TOKEN=token-that-tu-zalo
ZALO_SEND_MESSAGE_URL=https://openapi.zalo.me/v3.0/oa/message/cs
AI_MODE=off
OPENAI_API_KEY=
```

Không bật `ZALO_SEND_MODE=live` cho đến khi đã test webhook bằng OA test hoặc người dùng nội bộ.

## Deploy nhanh bằng Render

Dự án có sẵn `render.yaml`. Khi kết nối repository với Render Blueprint, Render sẽ tạo web service Node.js và cấp URL HTTPS dạng:

```text
https://zalo-ai-chatbot.onrender.com
```

Webhook Zalo sẽ là:

```text
https://zalo-ai-chatbot.onrender.com/webhooks/zalo
```

Mặc định `render.yaml` đặt `ZALO_SEND_MODE=mock`, nên service chỉ nhận và xử lý webhook, chưa gửi tin thật cho khách.

## Webhook thật trên Zalo

Webhook public cần dùng HTTPS:

```text
https://your-domain.example/webhooks/zalo
```

Trong Zalo Developer/OA settings, bật các sự kiện tin nhắn người dùng gửi vào OA, tối thiểu là sự kiện text message. Nếu cổng webhook cho phép cấu hình secret header, đặt cùng giá trị với `WEBHOOK_SECRET`.

Backend hiện chấp nhận các header bảo mật sau:

```text
x-webhook-secret
x-zalo-webhook-secret
x-bot-api-secret-token
```

## Gửi tin thật

Khi đã xác nhận token và endpoint bằng Zalo API Explorer, đổi:

```text
ZALO_SEND_MODE=live
```

Lúc này mọi tin nhắn hợp lệ gửi vào webhook có thể được bot trả lời thật trên Zalo.

## Việc cần làm ở bước tiếp theo

- Deploy lên server HTTPS.
- Kết nối webhook thật từ Zalo OA.
- Xác nhận endpoint gửi tin bằng Zalo API Explorer theo app/OA của bạn.
- Thay lưu file bằng PostgreSQL/Supabase trước khi dùng cho nhiều doanh nghiệp.
- Thêm dashboard để quản lý FAQ, lead và trạng thái bot.
