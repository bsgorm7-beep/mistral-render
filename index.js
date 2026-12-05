const http = require("http");

const server = http.createServer(async (req, res) => {
  if (req.url === "/" && (req.method === "GET" || req.method === "HEAD")) {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("OK_FINAL");
  }

  const targetUrl = "https://groq.com";

  let body = [];
  for await (const chunk of req) body.push(chunk);
  body = Buffer.concat(body);

  const authHeader = req.headers["authorization"] || req.headers["Authorization"] || "";

  try {
    const response = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Authorization": authHeader,
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "OpenAI/Python 1.50.0"
      },
      body: body,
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
