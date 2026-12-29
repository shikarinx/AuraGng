import crypto from "crypto";
import fs from "fs";
import path from "path";
import express from "express";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname);

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const MAX_URL_LENGTH = 4096;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 240;

const PUBLIC_ASSETS = new Map([
  ["/", { file: "index.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/index.html", { file: "index.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/style.css", { file: "style.css", type: "text/css; charset=utf-8", cache: "no-cache" }],
  ["/main.js", { file: "main.js", type: "text/javascript; charset=utf-8", cache: "no-cache" }],
  ["/offer", { file: "offer.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/offer.html", { file: "offer.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/quiz", { file: "quiz.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/quiz.html", { file: "quiz.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/vi", { file: "vi.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/vi.html", { file: "vi.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/winfix", { file: "winfix.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/winfix.html", { file: "winfix.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/lazypay", { file: "lazypay.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/lazypay.html", { file: "lazypay.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/uonomaster", { file: "uonomaster.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/uonomaster.html", { file: "uonomaster.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/paytm", { file: "paytm.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/paytm.html", { file: "paytm.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/bhim", { file: "bhim.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/bhim.html", { file: "bhim.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/assets/aistudio/IMG_20261229_024105_464_2e94c613.jpg", { file: "public/assets/aistudio/IMG_20261229_024105_464_2e94c613.jpg", type: "image/jpeg", cache: "public, max-age=3600" }],
  ["/assets/aistudio/IMG_20261229_023946_980_94595481.jpg", { file: "public/assets/aistudio/IMG_20261229_023946_980_94595481.jpg", type: "image/jpeg", cache: "public, max-age=3600" }],
  ["/assets/aistudio/IMG_20261229_024540_082_69409387.jpg", { file: "public/assets/aistudio/IMG_20261229_024540_082_69409387.jpg", type: "image/jpeg", cache: "public, max-age=3600" }],
  ["/assets/aistudio/IMG_20261229_024540_318_024af5c0.jpg", { file: "public/assets/aistudio/IMG_20261229_024540_318_024af5c0.jpg", type: "image/jpeg", cache: "public, max-age=3600" }],
  ["/assets/aistudio/IMG_20261229_025049_391_c379d7d9.jpg", { file: "public/assets/aistudio/IMG_20261229_025049_391_c379d7d9.jpg", type: "image/jpeg", cache: "public, max-age=3600" }],
  ["/assets/aistudio/IMG_20261229_031114_433_e4c32995.jpg", { file: "public/assets/aistudio/IMG_20261229_031114_433_e4c32995.jpg", type: "image/jpeg", cache: "public, max-age=3600" }],
  ["/terms", { file: "terms.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/terms.html", { file: "terms.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/privacy", { file: "privacy.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/privacy.html", { file: "privacy.html", type: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/manifest.json", { file: "manifest.json", type: "application/manifest+json; charset=utf-8", cache: "no-cache" }],
  ["/sw.js", { file: "sw.js", type: "text/javascript; charset=utf-8", cache: "no-cache", swAllowed: true }],
  ["/logo.png", { file: "logo.png", type: "image/png", cache: "public, max-age=86400" }],
  ["/hero.png", { file: "hero.png", type: "image/png", cache: "public, max-age=86400" }],
  ["/favicon.png", { file: "favicon.png", type: "image/png", cache: "public, max-age=86400" }],
  ["/favicon-32.png", { file: "favicon-32.png", type: "image/png", cache: "public, max-age=86400" }],
  ["/fonts/chopsic.woff", { file: "fonts/chopsic.woff", type: "font/woff", cache: "public, max-age=86400" }],
  ["/fonts/bassy.woff", { file: "fonts/bassy.woff", type: "font/woff", cache: "public, max-age=86400" }],
]);

const VIDEO_ASSETS = new Map([
  [
    "/assets/aistudio/1798481953325_c421e09d.mp4",
    {
      file: "public/assets/aistudio/1798481953325_c421e09d.mp4",
      type: "video/mp4",
      cache: "public, max-age=3600",
    },
  ],
  [
    "/assets/aistudio/VID_20261229_025142_934_136ee545.mp4",
    {
      file: "public/assets/aistudio/VID_20261229_025142_934_136ee545.mp4",
      type: "video/mp4",
      cache: "public, max-age=3600",
    },
  ],
]);

function detectImageMime(buffer, fallbackType) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }
  if (buffer.length >= 12 && buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP") {
    return "image/webp";
  }
  return fallbackType;
}

function resolveConfinedPath(fileName) {
  const resolved = path.resolve(ROOT_DIR, fileName);
  if (!resolved.startsWith(ROOT_DIR + path.sep)) {
    throw new Error(`Refused path outside root directory: ${fileName}`);
  }
  return resolved;
}

// Compute startup SHA-256 digests and verified MIME types for allowlisted files
const assetRegistry = new Map();
for (const [route, meta] of PUBLIC_ASSETS.entries()) {
  const filePath = resolveConfinedPath(meta.file);
  if (!fs.existsSync(filePath)) {
    continue;
  }
  const content = fs.readFileSync(filePath);
  const hash = crypto.createHash("sha256").update(content).digest("hex");
  const contentType = meta.type.startsWith("image/")
    ? detectImageMime(content, meta.type)
    : meta.type;

  assetRegistry.set(route, {
    filePath,
    contentType,
    cacheControl: meta.cache,
    swAllowed: Boolean(meta.swAllowed),
    sha256: hash,
    etag: `"${hash.slice(0, 32)}"`,
    size: content.length,
  });
}

const videoRegistry = new Map();
for (const [route, meta] of VIDEO_ASSETS.entries()) {
  const filePath = resolveConfinedPath(meta.file);
  if (fs.existsSync(filePath)) {
    const stat = fs.statSync(filePath);
    videoRegistry.set(route, {
      filePath,
      contentType: meta.type,
      cacheControl: meta.cache,
      size: stat.size,
    });
  }
}

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

// Bounded sliding-window rate limiter per client IP
const rateBuckets = new Map();
const rateCleanup = setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateBuckets.entries()) {
    if (now - entry.windowStart >= RATE_WINDOW_MS) {
      rateBuckets.delete(ip);
    }
  }
}, RATE_WINDOW_MS);
rateCleanup.unref();

app.use((req, res, next) => {
  res.setHeader("Content-Security-Policy", CSP_HEADER);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
  );
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  res.setHeader("X-Permitted-Cross-Domain-Policies", "none");

  if (req.secure || req.headers["x-forwarded-proto"] === "https") {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }

  if (req.originalUrl.length > MAX_URL_LENGTH) {
    return res.status(414).type("text/plain; charset=utf-8").send("URI Too Long");
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res
      .status(405)
      .type("text/plain; charset=utf-8")
      .send("Method Not Allowed");
  }

  const clientIp = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  let bucket = rateBuckets.get(clientIp);
  if (!bucket || now - bucket.windowStart >= RATE_WINDOW_MS) {
    bucket = { windowStart: now, count: 0 };
    if (rateBuckets.size > 5000) {
      const oldestKey = rateBuckets.keys().next().value;
      if (oldestKey !== undefined) rateBuckets.delete(oldestKey);
    }
    rateBuckets.set(clientIp, bucket);
  }
  bucket.count += 1;
  if (bucket.count > RATE_LIMIT_MAX) {
    const retryAfter = Math.ceil(
      (RATE_WINDOW_MS - (now - bucket.windowStart)) / 1000
    );
    res.setHeader("Retry-After", String(Math.max(1, retryAfter)));
    return res
      .status(429)
      .type("text/plain; charset=utf-8")
      .send("Too Many Requests");
  }

  next();
});

app.use((req, res) => {
  const rawUrl = req.originalUrl.split("?")[0];

  // Block null bytes and suspicious encoded traversal sequences before matching
  if (
    rawUrl.includes("\0") ||
    /%00|%2e%2e|%2f|%5c/i.test(rawUrl)
  ) {
    return res.status(400).type("text/plain; charset=utf-8").send("Bad Request");
  }

  const video = videoRegistry.get(rawUrl);
  if (video) {
    const totalSize = video.size;
    res.setHeader("Content-Type", video.contentType);
    res.setHeader("Cache-Control", video.cacheControl);
    res.setHeader("Accept-Ranges", "bytes");

    const rangeHeader = req.headers.range;
    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
      if (!match) {
        res.setHeader("Content-Range", `bytes */${totalSize}`);
        return res.status(416).end();
      }
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Number(match[2]) : totalSize - 1;
      if (
        Number.isNaN(start) ||
        Number.isNaN(end) ||
        start < 0 ||
        start >= totalSize ||
        end < start
      ) {
        res.setHeader("Content-Range", `bytes */${totalSize}`);
        return res.status(416).end();
      }
      const clampedEnd = Math.min(end, totalSize - 1);
      res.setHeader("Content-Range", `bytes ${start}-${clampedEnd}/${totalSize}`);
      res.setHeader("Content-Length", String(clampedEnd - start + 1));
      if (req.method === "HEAD") {
        return res.status(206).end();
      }
      res.status(206);
      const stream = fs.createReadStream(video.filePath, { start, end: clampedEnd });
      stream.on("error", () => {
        if (!res.headersSent) {
          res.status(500).end();
        } else {
          res.destroy();
        }
      });
      return stream.pipe(res);
    }

    res.setHeader("Content-Length", String(totalSize));
    if (req.method === "HEAD") {
      return res.status(200).end();
    }
    res.status(200);
    const stream = fs.createReadStream(video.filePath);
    stream.on("error", () => {
      if (!res.headersSent) {
        res.status(500).end();
      } else {
        res.destroy();
      }
    });
    return stream.pipe(res);
  }

  const asset = assetRegistry.get(rawUrl);
  if (!asset) {
    return res.status(404).type("text/plain; charset=utf-8").send("Not Found");
  }

  let fileBuffer;
  try {
    fileBuffer = fs.readFileSync(asset.filePath);
  } catch {
    return res.status(404).type("text/plain; charset=utf-8").send("Not Found");
  }

  // Verify runtime bytes match the startup SHA-256 digest
  const currentHash = crypto.createHash("sha256").update(fileBuffer).digest("hex");
  if (currentHash !== asset.sha256) {
    return res
      .status(500)
      .type("text/plain; charset=utf-8")
      .send("File integrity check failed");
  }

  res.setHeader("Content-Type", asset.contentType);
  res.setHeader("Cache-Control", asset.cacheControl);
  res.setHeader("ETag", asset.etag);
  if (asset.swAllowed) {
    res.setHeader("Service-Worker-Allowed", "/");
  }

  if (req.headers["if-none-match"] === asset.etag) {
    return res.status(304).end();
  }

  res.setHeader("Content-Length", String(fileBuffer.length));
  if (req.method === "HEAD") {
    return res.status(200).end();
  }

  return res.status(200).send(fileBuffer);
});

if (!process.env.VERCEL) {
  const server = app.listen(PORT, HOST, () => {
    console.log(`Aura Gang server listening on http://${HOST}:${PORT}`);
  });

  function shutdown() {
    clearInterval(rateCleanup);
    server.close(() => process.exit(0));
  }

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

export default app;
