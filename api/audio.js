/* MySchool - /api/audio?u=<url audio>: proxy audio lagu (same-origin) agar bisa dibaca browser untuk ekualiser & video kartu lagu.
   Mendukung Range (geser/seek) dan meneruskan Content-Length / Content-Range. */
const { Readable } = require('stream');
module.exports = async (req, res) => {
  try {
    const u = new URL(String((req.query || {}).u || ''));
    if (u.protocol !== 'https:' || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[)/i.test(u.hostname) || !u.hostname.includes('.')) return res.status(400).end('Host tidak diizinkan.');
    const h = { 'User-Agent': 'Mozilla/5.0' };
    if (req.headers.range) h.Range = req.headers.range;
    const r = await fetch(u.href, { headers: h, redirect: 'follow' });
    if ((!r.ok && r.status !== 206) || !r.body) return res.status(502).end();
    const ct = r.headers.get('content-type') || 'audio/mpeg';
    if (/text\/html|json/i.test(ct)) return res.status(415).end();
    res.setHeader('Content-Type', ct);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Accept-Ranges', 'bytes');
    const cl = r.headers.get('content-length'), cr = r.headers.get('content-range');
    if (cl) res.setHeader('Content-Length', cl);
    if (cr) res.setHeader('Content-Range', cr);
    res.setHeader('Cache-Control', 'public, s-maxage=3600');
    res.status(r.status === 206 ? 206 : 200);
    Readable.fromWeb(r.body).on('error', () => res.end()).pipe(res);
  } catch (e) { res.status(400).end(); }
};
