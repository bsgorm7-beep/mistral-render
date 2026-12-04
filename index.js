const http = require("http");

const server = http.createServer(async (req, res) => {
  // Мгновенный ответ для cron-job.org (поддерживает и GET, и HEAD запросы)
  if (req.url === "/" && (req.method === "GET" || req.method === "HEAD")) {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("OK");
  }

  const cleanUrl = req.url.startsWith("/") ? req.url : `/${req.url}`;
  const targetUrl = `https://mistral.ai${cleanUrl}`;

  let body = [];
  for await (const chunk of req) body.push(chunk);
  body = Buffer.concat(body);

  try {
    const response = await fetch(targetUrl, {
      method: req.method,
      headers: {
        "Authorization": req.headers["authorization"] || "",
        "Content-Type": "application/json",
      },
      body: req.method !== "GET" && req.method !== "HEAD" ? body : undefined,
      redirect: "follow"
    });

    const text = await response.text();
    res.writeHead(response.status, { "Content-Type": "application/json" });
    res.end(text);
  } catch (e) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: e.message }));
  }
});

server.listen(process.env.PORT || 3000);
