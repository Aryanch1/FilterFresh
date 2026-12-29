/**
 * FilterFresh coach endpoint (Vercel serverless, Java day: the app
 * calls this Gemini endpoint directly; backend/ holds the Spring
 * Boot service mirroring the same engine).
 * The Gemini key is read server-side only from GEMINI_API_KEY and
 * never ships in app code. Without a key, returns a labelled DEMO
 * response built from the item data so the app still works.
 */
const MODEL = 'gemini-3.5-flash-lite';
const BASE = 'https://generativelanguage.googleapis.com/v1beta/openai/';

function demoMessage(kind, item, items) {
  const name = (item && item.name) || 'your item';
  if (kind === 'shopping' || kind === 'message') {
    const list = Array.isArray(items) ? items : [item];
    return 'Home restock list: ' + list.filter(Boolean).map((i) =>
      i.name + (i.sizeNote ? ' (' + i.sizeNote + ')' : '') + ' for ' + (i.location || 'home'),
    ).join('; ') + '. Please pick the exact sizes noted so everything fits first time.';
  }
  return name + ': buy the replacement first' + (item && item.sizeNote ? ' (' + item.sizeNote + ')' : '')
    + ', follow the manufacturer instructions for the swap, test that everything works, then mark it replaced in FilterFresh so the clock resets.';
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST only' }); return; }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const kind = body.kind || 'steps';
  const item = body.item || {};
  const items = body.items || [item];
  const note = String(body.note || '').slice(0, 500);
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    res.status(200).json({ message: demoMessage(kind, item, items), tips: [], source: 'demo' });
    return;
  }
  try {
    const prompt = 'You are a plain-words home maintenance coach. Write short, simple, friendly guidance. '
      + 'This is general information only, not professional advice; tell the user to follow manufacturer instructions, '
      + 'and for smoke or CO alarms to follow local safety guidance and test alarms regularly. '
      + 'Kind: ' + kind + '. Item: ' + JSON.stringify(item).slice(0, 1200)
      + '. All items: ' + JSON.stringify(items).slice(0, 2400)
      + (note ? '. User note: ' + note : '')
      + '. Reply with the guidance only, no headings.';
    const r = await fetch(BASE + 'chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({ model: MODEL, messages: [{ role: 'user', content: prompt }], max_tokens: 600 }),
    });
    if (!r.ok) throw new Error('upstream ' + r.status);
    const data = await r.json();
    const message = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!message) throw new Error('empty completion');
    res.status(200).json({ message: String(message).trim(), tips: [], source: 'live' });
  } catch (e) {
    res.status(200).json({ message: demoMessage(kind, item, items), tips: [], source: 'demo' });
  }
};
