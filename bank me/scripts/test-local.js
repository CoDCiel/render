const endpoint = "http://localhost:3000/webhooks/zalo";
const headers = {
  "content-type": "application/json",
  "x-webhook-secret": process.env.WEBHOOK_SECRET || "dev-secret"
};

const messages = [
  "Cho tôi xin bảng giá",
  "Tôi tên Minh",
  "Số điện thoại 0909123456",
  "Tôi cần tư vấn gói dịch vụ cơ bản",
  "Tôi ở TP.HCM"
];

const demoUserId = `demo-zalo-user-${Date.now()}`;

for (const text of messages) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      user_id: demoUserId,
      text
    })
  });

  const result = await response.json();
  console.log(`USER: ${text}`);
  console.log(`BOT : ${result.reply?.answer || result.error}`);
  console.log(`MODE: ${result.sendResult?.mode || "n/a"}`);
  console.log("");
}
