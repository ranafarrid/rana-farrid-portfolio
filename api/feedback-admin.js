import { authorized, bodyOf, records, saveRecord, send } from '../feedback-store.js';

export default async function handler(req, res) {
  if (!authorized(req.headers.authorization)) return send(res, 401, { error: 'Unauthorized.' });
  try {
    if (req.method === 'GET') return send(res, 200, { records: (await records()).sort((a, b) => b.created.localeCompare(a.created)) });
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return send(res, 405, { error: 'Method not allowed.' }); }
    let input; try { input = bodyOf(req); } catch { return send(res, 400, { error: 'Invalid request.' }); }
    if (!['approved', 'rejected'].includes(input.status)) return send(res, 400, { error: 'Invalid status.' });
    const record = (await records()).find(r => r.id === input.id);
    if (!record || !record.publicComment || record.status !== 'pending') return send(res, 404, { error: 'Pending comment not found.' });
    await saveRecord({ ...record, status: input.status }, true);
    return send(res, 200, { updated: true });
  } catch { return send(res, 503, { error: 'Moderation unavailable.' }); }
}
