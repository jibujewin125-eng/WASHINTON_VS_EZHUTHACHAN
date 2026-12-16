// Cloudflare Pages Function: anonymous faction statistics
// POST /api/stats -> record one run   GET /api/stats -> aggregate faction stats
// No cookies, no accounts, no PII. IP is hashed (SHA-256 + salt) only for rate limiting.

const ALLOWED_FACTIONS = ['ezhuthachan', 'washington'];
const FINAL_STAGE = 10;
const RATE_LIMIT_WINDOW_MIN = 5;
const RATE_LIMIT_MAX = 1;

// Global stats are OFF by default.
//
// While disabled this endpoint returns 503 and never touches the database, so
// the game needs no D1 setup at all. To turn global stats back on:
//   1. Apply the schema:  npx wrangler d1 execute meme-game-stats --file=d1/schema.sql
//   2. Enable it:         add  STATS_ENABLED = "1"  to [vars] in wrangler.toml
//   3. Redeploy, then set STATS_ENDPOINT to "/api/stats" in index.html.
const isEnabled = (env) => String(env.STATS_ENABLED || '') === '1';
const disabled = () => json({ error: 'global_stats_disabled' }, 503);

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, GET, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'cache-control': 'no-store',
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'content-type': 'application/json' } });

async function hashIp(ip, salt) {
  const data = new TextEncoder().encode(`${salt}:${ip || 'unknown'}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function validate(body) {
  if (!body || typeof body !== 'object') return 'body must be an object';
  const { faction, stages_cleared: stages, victory, score } = body;
  if (!ALLOWED_FACTIONS.includes(faction)) return 'invalid faction';
  if (!Number.isInteger(stages) || stages < 0 || stages > FINAL_STAGE) return 'invalid stages_cleared';
  if (victory !== 0 && victory !== 1 && victory !== false && victory !== true) return 'invalid victory';
  if (!Number.isFinite(score) || score < 0 || score > 10000000) return 'invalid score';
  return null;
}

async function record(env, payload, ipHash) {
  const { faction, stages_cleared: stages, victory, score } = payload;
  const since = new Date(Date.now() - RATE_LIMIT_WINDOW_MIN * 60 * 1000).toISOString();
  const recent = await env.DB.prepare(
    'SELECT COUNT(*) AS c FROM game_runs WHERE ip_hash = ? AND created_at > ?'
  ).bind(ipHash, since).first();

  if (recent && recent.c >= RATE_LIMIT_MAX) {
    return { ok: false, reason: 'rate_limited' };
  }

  await env.DB.prepare(
    'INSERT INTO game_runs (faction, stages_cleared, victory, score, ip_hash) VALUES (?, ?, ?, ?, ?)'
  ).bind(faction, stages, victory ? 1 : 0, Math.round(score), ipHash).run();

  return { ok: true };
}

async function aggregate(env) {
  const row = await env.DB.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN faction = 'ezhuthachan' THEN 1 ELSE 0 END) AS ezhuthachan,
      SUM(CASE WHEN faction = 'washington'   THEN 1 ELSE 0 END) AS washington,
      SUM(CASE WHEN stages_cleared >= ${FINAL_STAGE} THEN 1 ELSE 0 END) AS completed,
      SUM(CASE WHEN faction = 'ezhuthachan' AND victory = 1 THEN 1 ELSE 0 END) AS ezhu_wins,
      SUM(CASE WHEN faction = 'washington'   AND victory = 1 THEN 1 ELSE 0 END) AS wash_wins
    FROM game_runs
  `).first();

  const total = row?.total ?? 0;
  const ezhu = row?.ezhuthachan ?? 0;
  const wash = row?.washington ?? 0;
  const pct = (n, d) => (d ? Math.round((n / d) * 1000) / 10 : 0);

  return {
    total,
    completed: row?.completed ?? 0,
    ezhuthachan: { starts: ezhu, wins: row?.ezhu_wins ?? 0, completion: pct(row?.ezhu_wins ?? 0, ezhu) },
    washington: { starts: wash, wins: row?.wash_wins ?? 0, completion: pct(row?.wash_wins ?? 0, wash) },
    participation: {
      ezhuthachan: pct(ezhu, total),
      washington: pct(wash, total),
    },
  };
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function onRequestGet({ env }) {
  if (!isEnabled(env)) return disabled();
  try {
    return json(await aggregate(env));
  } catch (err) {
    return json({ error: 'stats_unavailable' }, 503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!isEnabled(env)) return disabled();
  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  const invalid = validate(payload);
  if (invalid) return json({ error: invalid }, 400);

  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('x-forwarded-for') || 'unknown';
  const ipHash = await hashIp(ip, env.IP_SALT || 'notebook-showdown');

  try {
    const result = await record(env, payload, ipHash);
    if (!result.ok) return json({ error: result.reason }, 429);
    return json({ ok: true }, 201);
  } catch (err) {
    return json({ error: 'stats_unavailable' }, 503);
  }
}
