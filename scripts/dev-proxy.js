// Tiny zero-dependency CORS dev proxy for the Expo web build.
//
// The production backend at cms.api.bethelnet.au does not send
// Access-Control-Allow-Origin headers, so the browser blocks calls from
// http://localhost:8082 (the Expo web bundler). Native (iOS/Android) is
// unaffected because it does not enforce CORS.
//
// This script forwards every request to the upstream API and tacks on the
// CORS headers the browser needs. Point EXPO_PUBLIC_API_BASE_URL at
// http://localhost:8090/api/v1 (see .env.local) when running the web target.
//
// Usage:
//   npm run dev:proxy
//
// Env overrides:
//   PROXY_TARGET (default https://cms.api.bethelnet.au)
//   PROXY_PORT   (default 8090)

const http = require('http');
const https = require('https');
const { URL } = require('url');

const TARGET = process.env.PROXY_TARGET || 'https://cms.api.bethelnet.au';
const PORT = Number(process.env.PROXY_PORT || 8090);
const targetUrl = new URL(TARGET);
const upstream = targetUrl.protocol === 'https:' ? https : http;
const upstreamPort = Number(targetUrl.port || (targetUrl.protocol === 'https:' ? 443 : 80));

const corsHeaders = (req) => ({
  'Access-Control-Allow-Origin': req.headers.origin || '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers':
    req.headers['access-control-request-headers'] ||
    'Authorization,Content-Type,X-Request-Id,Accept',
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Max-Age': '600',
  Vary: 'Origin',
});

http
  .createServer((req, res) => {
    const cors = corsHeaders(req);

    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors);
      return res.end();
    }

    // Strip hop-by-hop and host so the upstream sees a clean request.
    const fwdHeaders = { ...req.headers };
    delete fwdHeaders.host;
    delete fwdHeaders.connection;
    delete fwdHeaders['content-length'];

    const proxyReq = upstream.request(
      {
        protocol: targetUrl.protocol,
        hostname: targetUrl.hostname,
        port: upstreamPort,
        path: req.url,
        method: req.method,
        headers: { ...fwdHeaders, host: targetUrl.hostname },
      },
      (proxyRes) => {
        const upstreamHeaders = { ...proxyRes.headers };
        // Upstream sometimes sends its own (empty or wrong-origin) CORS
        // headers; ours must win.
        delete upstreamHeaders['access-control-allow-origin'];
        delete upstreamHeaders['access-control-allow-methods'];
        delete upstreamHeaders['access-control-allow-headers'];
        delete upstreamHeaders['access-control-allow-credentials'];
        res.writeHead(proxyRes.statusCode || 502, { ...upstreamHeaders, ...cors });
        proxyRes.pipe(res);
      },
    );

    proxyReq.on('error', (e) => {
      // eslint-disable-next-line no-console
      console.error('[dev-proxy] upstream error', e.message);
      res.writeHead(502, { ...cors, 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          error: { code: 'PROXY_ERROR', message: e.message },
          requestId: req.headers['x-request-id'] || null,
        }),
      );
    });

    req.pipe(proxyReq);
  })
  .listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`[dev-proxy] http://localhost:${PORT} -> ${TARGET}`);
  });
