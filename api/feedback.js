import { bodyOf, records, reserveSlot, saveRecord, send, sameOrigin, randomUUID } from '../feedback-store.js';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const rows = await records();
      const counts = [1, 2, 3, 4, 5].map(n => rows.filter(r => r.stars === n).length);
      const comments = rows.filter(r => r.status === 'approved' && r.publicComment && r.comment)
        .sort((a, b) => b.created.localeCompare(a.created)).slice(0, 50)
        .map(({ name, stars, comment, created }) => ({ name: name || 'Visitor', stars, comment, created }));
      return send(res, 200, { total: rows.length, counts, average: rows.length ? rows.reduce((s, r) => s + r.stars, 0) / rows.length : null, comments });
    }
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return send(res, 405, { error: 'Method not allowed.' }); }
    if (!sameOrigin(req)) return send(res, 403, { error: 'Invalid origin.' });
    let input; try { input = bodyOf(req); } catch { return send(res, 400, { error: 'Invalid request.' }); }
    const stars = Number(input.stars), name = String(input.name || '').trim(), comment = String(input.comment || '').trim();
    const category = String(input.category || 'Review');
    if (!Number.isInteger(stars) || stars < 1 || stars > 5 || name.length > 60 || comment.length > 1500 || !['Review', 'Suggestion', 'Collaboration'].includes(category))
      return send(res, 400, { error: 'Check your rating and message.' });
    if (!(await reserveSlot(req))) return send(res, 429, { error: 'Submission limit reached. Please try again later.' });
    const publicComment = input.publicComment === true && Boolean(comment) && category !== 'Collaboration';
    const record = { id: randomUUID(), stars, name, comment, category, publicComment, status: publicComment ? 'pending' : 'private', created: new Date().toISOString() };
    await saveRecord(record);
    return send(res, 201, { saved: true });
  } catch { return send(res, 503, { error: 'Feedback is temporarily unavailable. Please try again or use WhatsApp.' }); }
}
