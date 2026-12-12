const http = require("http");
const net = require("net");
const { WebSocketServer, createWebSocketStream } = require("ws");

const PORT = process.env.PORT || 10000;
const TARGET_HOST = process.env.TARGET_HOST || "Playthatmehost.enderman.cloud";
const TARGET_PORT = Number(process.env.TARGET_PORT || 29510);

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Eagler WebSocket Proxy OK");
});

const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  const duplex = createWebSocketStream(ws, { encoding: null });
  const tcp = net.connect(TARGET_PORT, TARGET_HOST);

  duplex.on("error", () => tcp.destroy());
  tcp.on("error", () => duplex.destroy());
  ws.on("close", () => tcp.destroy());
  tcp.on("close", () => ws.close());

  duplex.pipe(tcp);
  tcp.pipe(duplex);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Proxy listening on ${PORT} -> ${TARGET_HOST}:${TARGET_PORT}`);
});
