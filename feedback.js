const form = document.querySelector('#feedbackForm');
const status = document.querySelector('#feedbackStatus');
const sendLink = document.querySelector('#feedbackWhatsApp');
const stars = [...form.querySelectorAll('input[name=stars]')];
const paint = () => {
  const value = Number(form.querySelector('input[name=stars]:checked')?.value || 0);
  stars.forEach(input => input.closest('label').classList.toggle('lit', Number(input.value) <= value));
};
stars.forEach(input => input.addEventListener('change', paint));
function node(tag, cls, text) {
  const el = document.createElement(tag); if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text; return el;
}
async function refresh() {
  const summary = document.querySelector('#ratingSummary'), comments = document.querySelector('#feedbackComments');
  try {
    const r = await fetch('/api/feedback', { cache: 'no-store' });
    if (!r.ok) throw Error();
    const data = await r.json(); summary.replaceChildren(); comments.replaceChildren();
    const score = node('div', 'ratingScore');
    score.append(node('strong', '', data.average === null ? '—' : data.average.toFixed(1)),
      node('span', '', data.total ? `/ 5 · ${data.total} rating${data.total === 1 ? '' : 's'}` : 'No ratings yet'));
    summary.append(score);
    for (let n = 5; n >= 1; n--) {
      const count = data.counts[n - 1], row = node('div', 'ratingRow'), track = node('div', 'ratingTrack'), bar = node('i');
      bar.style.width = (data.total ? count / data.total * 100 : 0) + '%'; track.append(bar);
      row.append(node('span', '', n + ' ★'), track, node('span', '', String(count))); summary.append(row);
    }
    if (!data.comments.length) comments.append(node('p', 'feedbackEmpty', 'No published comments yet.'));
    for (const c of data.comments) {
      const item = node('article', 'feedbackComment');
      item.append(node('strong', '', c.name), node('small', '', ' · ' + '★'.repeat(c.stars)), node('p', '', c.comment));
      comments.append(item);
    }
  } catch {
    summary.replaceChildren(node('p', 'feedbackEmpty', 'Ratings are temporarily unavailable.'));
    comments.replaceChildren(node('p', 'feedbackEmpty', 'Comments are temporarily unavailable.'));
  }
}
form.addEventListener('submit', async e => {
  e.preventDefault();
  const f = new FormData(form), button = form.querySelector('button[type=submit]');
  const payload = { stars: Number(f.get('stars')), name: String(f.get('name') || '').trim(),
    category: f.get('category'), comment: String(f.get('comment') || '').trim(), publicComment: f.get('publicComment') === 'on' };
  if (!payload.stars) { status.textContent = 'Please select a star rating.'; return; }
  const message = ['Portfolio feedback', 'Rating: ' + payload.stars + '/5', 'Type: ' + payload.category,
    payload.name ? 'Name: ' + payload.name : '', payload.comment].filter(Boolean).join('\n');
  const url = 'https://wa.me/923495292723?text=' + encodeURIComponent(message);
  sendLink.href = url; button.disabled = true; status.textContent = 'Saving feedback…';
  try {
    const r = await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const result = await r.json(); if (!r.ok) throw Error(result.error || 'Could not save feedback.');
    status.textContent = 'Feedback saved. Open WhatsApp to send your message directly to Rana.';
    sendLink.hidden = false; form.reset(); paint(); await refresh();
    location.href = url;
  } catch (err) {
    status.textContent = err.message + ' You can also send your message on WhatsApp.';
    sendLink.hidden = false;
  } finally { button.disabled = false; }
});
refresh();
