const http = require("http");
const os = require("os");

const PORT = process.env.PORT || 3000;
const APP_VERSION = process.env.APP_VERSION || "local";
const GIT_SHA = (process.env.GIT_SHA || "dev").slice(0, 7);
const BUILD_DATE = process.env.BUILD_DATE || new Date().toISOString();

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        status: "ok",
        version: APP_VERSION,
        commit: GIT_SHA,
        buildDate: BUILD_DATE,
      })
    );
    return;
  }

  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Teste CI/CD Coolify</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #0f172a;
      color: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
    }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 2rem;
      max-width: 460px;
      width: 90%;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
    }
    h1 { margin-top: 0; font-size: 1.5rem; color: #38bdf8; }
    .item { margin: 0.75rem 0; display: flex; justify-content: space-between; gap: 1rem; }
    .label { color: #94a3b8; }
    .value { font-family: monospace; color: #e2e8f0; }
    .badge {
      display: inline-block;
      background: #065f46;
      color: #6ee7b7;
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">Deploy automático funcionando!</span>
    <h1>Teste CI/CD GitHub Actions — v2</h1>
    <div class="item"><span class="label">Versão:</span><span class="value">${APP_VERSION}</span></div>
    <div class="item"><span class="label">Commit:</span><span class="value">${GIT_SHA}</span></div>
    <div class="item"><span class="label">Build (UTC):</span><span class="value">${BUILD_DATE}</span></div>
    <div class="item"><span class="label">Container:</span><span class="value">${os.hostname()}</span></div>
  </div>
</body>
</html>`);
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT} (${APP_VERSION} / ${GIT_SHA})`);
});
