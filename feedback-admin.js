const form = document.querySelector('#adminLogin'), status = document.querySelector('#adminStatus'), root = document.querySelector('#adminRecords');
let key = '';
function el(tag, text) { const n = document.createElement(tag); n.textContent = text; return n; }
async function request(method, data) {
  const r = await fetch('/api/feedback-admin', { method, headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    ...(data ? { body: JSON.stringify(data) } : {}) });
  if (!r.ok) throw Error(r.status === 401 ? 'Invalid moderation key.' : 'Request failed.');
  return r.json();
}
async function load() {
  const { records } = await request('GET'); root.replaceChildren();
  if (!records.length) root.append(el('p', 'No feedback received yet.'));
  records.forEach(record => {
    const card = el('article', ''); card.className = 'feedbackPanel';
    card.append(el('h3', (record.name || 'Visitor') + ' · ' + record.stars + '/5'),
      el('p', record.category + ' · ' + record.status + ' · ' + record.created), el('p', record.comment || 'Rating only'));
    if (record.status === 'pending') for (const action of ['approved', 'rejected']) {
      const b = el('button', action === 'approved' ? 'Approve comment' : 'Reject comment'); b.className = 'secondary';
      b.onclick = async () => { try { await request('POST', { id: record.id, status: action }); await load(); status.textContent = 'Comment updated.'; } catch (e) { status.textContent = e.message; } };
      card.append(b);
    }
    root.append(card);
  });
}
form.onsubmit = async e => {
  e.preventDefault(); key = form.querySelector('input').value;
  try { await load(); status.textContent = 'Feedback loaded.'; form.reset(); } catch (err) { key = ''; root.replaceChildren(); status.textContent = err.message; }
};
