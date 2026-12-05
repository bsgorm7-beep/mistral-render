const http = require("http");

const server = http.createServer(async (req, res) => {
  // Проверка живости и версии кода при открытии ссылки в браузере (GET / HEAD)
  if (req.url === "/" && (req.method === "GET" || req.method === "HEAD")) {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("OK_DIAGNOSTIC_V3");
  }

  // Читаем тело запроса
  let bodyChunks = [];
  for await (const chunk of req) bodyChunks.push(chunk);
  const rawBody = Buffer.concat(bodyChunks).toString("utf-8");

  const authHeader = req.headers["authorization"] || "";
  const targetUrl = "https://groq.com";

  // Если кто-то зашёл в браузере по /v1/chat/completions (GET вместо POST)
  if (req.method !== "POST") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({
      diagnostic: "Сервер Render работает, но запрос пришёл не методом POST!",
      received_method: req.method,
      received_url: req.url
    }, null, 2));
  }

  try {
    const response = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Authorization": authHeader,
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) MiniAI/1.0"
      },
      body: rawBody,
      redirect: "follow"
    });

    const groqText = await response.text();
    res.writeHead(response.status, { "Content-Type": "application/json; charset=utf-8" });
    
    // Если Groq вернул пустоту или ошибку, добавляем подробный отчёт от нашего сервера
    if (!groqText || response.status >= 400) {
      return res.end(JSON.stringify({
        proxy_status: "Render дошёл до Groq, но Groq вернул ошибку/пустоту",
        groq_http_code: response.status,
        has_auth_header: authHeader.startsWith("Bearer gsk_"),
        body_length: rawBody.length,
        groq_raw_response: groqText
      }, null, 2));
    }

    res.end(groqText);
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({
      proxy_status: "Ошибка сети внутри самого сервера Render при обращении к Groq",
      error_message: err.message
    }, null, 2));
  }
});

server.listen(process.env.PORT || 3000);
