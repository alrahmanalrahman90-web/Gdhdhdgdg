/* MySchool - /api/img?u=<url sampul>: proxy gambar sampul (agar bisa digambar ke kartu/video tanpa masalah CORS). Hanya host sampul yang dikenal. */
const OK = /^(i\.scdn\.co|[a-z0-9-]+\.mzstatic\.com|image-cdn-[a-z0-9-]+\.spotifycdn\.com|[a-z0-9.-]*scdn\.co|[a-z0-9.-]*catbox\.moe)$/i;
module.exports = async (req, res) => {
  try {
    const u = new URL(String((req.query || {}).u || ''));
    if (u.protocol !== 'https:' || !OK.test(u.hostname)) return res.status(400).end('Host tidak diizinkan.');
    const r = await fetch(u.href, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!r.ok) return res.status(502).end();
    const ct = r.headers.get('content-type') || '';
    if (!/^image\//i.test(ct)) return res.status(415).end();
    res.setHeader('Content-Type', ct);
    res.setHeader('Cache-Control', 'public, s-maxage=86400, max-age=86400');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(200).send(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.status(400).end(); }
};
