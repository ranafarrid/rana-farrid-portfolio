import { get, list, put } from '@vercel/blob';
import { createHmac, randomUUID, timingSafeEqual, createHash } from 'node:crypto';

export const privateOptions = { access: 'private', addRandomSuffix: false };
export function authorized(header) {
  const key = process.env.FEEDBACK_ADMIN_KEY;
  if (!key || typeof header !== 'string' || !header.startsWith('Bearer ')) return false;
  const hash = s => createHash('sha256').update(s).digest();
  return timingSafeEqual(hash(header.slice(7)), hash(key));
}
export function sameOrigin(req) {
  try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; }
}
export function send(res, status, body) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.status(status).json(body);
}
export function bodyOf(req) {
  return typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
}
export async function records() {
  const all = []; let cursor;
  do {
    const page = await list({ prefix: 'feedback/records/', limit: 100, cursor });
    for (const blob of page.blobs) {
      const file = await get(blob.pathname, { access: 'private', useCache: false });
      if (!file?.stream) throw Error('Record unavailable');
      all.push(JSON.parse(await new Response(file.stream).text()));
    }
    cursor = page.cursor;
    if (!page.hasMore) break;
  } while (cursor);
  return all;
}
export async function saveRecord(record, overwrite = false) {
  return put(`feedback/records/${record.id}.json`, JSON.stringify(record), {
    ...privateOptions, contentType: 'application/json', allowOverwrite: overwrite
  });
}
export async function reserveSlot(req) {
  const key = process.env.FEEDBACK_ADMIN_KEY;
  if (!key) throw Error('Configuration unavailable');
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const hour = Math.floor(Date.now() / 3600000);
  const digest = createHmac('sha256', key).update(`${ip}:${hour}`).digest('hex');
  for (let i = 0; i < 5; i++) {
    try {
      await put(`feedback/limits/${digest}-${i}.json`, '{}', { ...privateOptions, contentType: 'application/json' });
      return true;
    } catch (e) {
      if (!/already exists|already_exist|overwrite|conflict/i.test(String(e?.message) + ' ' + String(e?.name))) throw e;
    }
  }
  return false;
}
export { randomUUID };
