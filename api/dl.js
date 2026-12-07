/* MySchool - /api/dl?u=<url gambar>: proxy unduh gambar hasil AI (agar tombol Unduh jalan tanpa masalah CORS). Hanya host yang dikenal. */
const OK = /^([a-z0-9-]+\.pages\.dev|image\.pollinations\.ai|[a-z0-9.-]*catbox\.moe|[a-z0-9.-]*nexadev\.my\.id|clooud\.my\.id)$/i;
module.exports = async (req, res) => {
  try {
    const u = new URL(String((req.query || {}).u || ''));
    if (u.protocol !== 'https:' || !OK.test(u.hostname)) return res.status(400).end('Host tidak diizinkan.');
    const r = await fetch(u.href, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!r.ok) return res.status(502).end('Gagal mengambil gambar.');
    const ct = r.headers.get('content-type') || '';
    if (!/^image\//i.test(ct)) return res.status(415).end('Bukan gambar.');
    const b = Buffer.from(await r.arrayBuffer());
    if (b.length > 4400000) return res.status(413).end('Terlalu besar.');
    res.setHeader('Content-Type', ct);
    res.setHeader('Content-Disposition', 'attachment; filename="myschool-gambar"');
    res.setHeader('Cache-Control', 'private, max-age=300');
    return res.status(200).end(b);
  } catch (e) { return res.status(500).end('Error'); }
};
