/* Copyright (c) 2026 Jyotirmoy Ghosh (@trixxexe). All Rights Reserved. */
/* Cloudflare Worker Proxy for MDM Helper Tool — AI Register Scan (Zero Photo Storage) */

const ALLOWED_ORIGINS = [
  'https://trixxexe.github.io',
  'http://localhost',
  'http://127.0.0.1'
];

const MAX_IMAGES = 6;
const MAX_BODY_BYTES = 14 * 1024 * 1024; // 14 MB max request payload
const RATE_LIMIT_MAX = 20; // scans per IP per window
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

// Lightweight in-isolate rate limiter (resets cleanly on isolate recycle)
const ipBuckets = new Map();

function isAllowedOrigin(origin) {
  if (!origin) return false;
  return ALLOWED_ORIGINS.some((prefix) => origin === prefix || origin.startsWith(prefix + ':'));
}

function corsHeaders(origin) {
  const allow = isAllowedOrigin(origin) ? origin : 'https://trixxexe.github.io';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
}

function checkRateLimit(ip) {
  const now = Date.now();
  let bucket = ipBuckets.get(ip);
  if (!bucket || now - bucket.start > RATE_LIMIT_WINDOW_MS) {
    bucket = { count: 0, start: now };
  }
  bucket.count += 1;
  ipBuckets.set(ip, bucket);
  return bucket.count <= RATE_LIMIT_MAX;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
      return new Response(
        JSON.stringify({
          ok: true,
          service: 'mdm-helper-scan-proxy',
          configured: Boolean(env && env.GEMINI_API_KEY)
        }),
        { status: 200, headers: { ...headers, 'Content-Type': 'application/json' } }
      );
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    // Protect API quota from unauthorized clone sites
    if (origin && !isAllowedOrigin(origin)) {
      return new Response(JSON.stringify({ error: 'Origin not allowed' }), {
        status: 403,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    if (!env || !env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: 'Worker missing GEMINI_API_KEY secret' }), {
        status: 500,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!checkRateLimit(clientIp)) {
      return new Response(
        JSON.stringify({ error: 'Hourly scan limit reached for this connection. Try again later or use your own Gemini key.' }),
        { status: 429, headers: { ...headers, 'Content-Type': 'application/json' } }
      );
    }

    const contentLength = parseInt(request.headers.get('Content-Length') || '0', 10);
    if (contentLength > MAX_BODY_BYTES) {
      return new Response(JSON.stringify({ error: 'Photos too large (max 14 MB total)' }), {
        status: 413,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
        status: 400,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const images = Array.isArray(body.images) ? body.images : [];
    if (!prompt || images.length === 0 || images.length > MAX_IMAGES) {
      return new Response(JSON.stringify({ error: `Provide prompt and 1-${MAX_IMAGES} images` }), {
        status: 400,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    // Build Gemini request strictly in memory; photos are never persisted or logged
    const parts = [{ text: prompt }];
    for (const img of images) {
      if (!img || typeof img.data !== 'string') continue;
      parts.push({
        inline_data: {
          mime_type: img.mimeType || 'image/jpeg',
          data: img.data
        }
      });
    }

    try {
      const geminiResp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
          })
        }
      );

      const geminiData = await geminiResp.json();
      if (!geminiResp.ok) {
        const msg = (geminiData.error && geminiData.error.message) || `Gemini error (${geminiResp.status})`;
        return new Response(JSON.stringify({ error: msg }), {
          status: geminiResp.status,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }

      const text =
        geminiData &&
        geminiData.candidates &&
        geminiData.candidates[0] &&
        geminiData.candidates[0].content &&
        geminiData.candidates[0].content.parts &&
        geminiData.candidates[0].content.parts[0] &&
        geminiData.candidates[0].content.parts[0].text;

      if (!text) {
        return new Response(JSON.stringify({ error: 'Empty AI response' }), {
          status: 502,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }

      return new Response(JSON.stringify({ text }), {
        status: 200,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: 'Upstream AI request failed' }), {
        status: 502,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }
  }
};
