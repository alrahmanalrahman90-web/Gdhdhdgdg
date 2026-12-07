/* MySchool - /api/spotify
   Proxy server-side ke IROHA API (Spotify): menghindari CORS, memvalidasi input, dan menormalkan respons.
   GET /api/spotify?action=search&q=judul        -> { status:true, items:[{title,artist,album,duration,dur,cover,spotify}] }
   GET /api/spotify?action=download&url=<track>  -> { status:true, data:{title,artist,album,duration,dur,cover,spotify,download} }
   GET /api/spotify?action=playlist&url=<playlist|album> -> { status:true, name, cover, items:[...] }  (NexaDev spotifypl)
   Unduh/putar: NexaDev (spotify v2) dulu, cadangan IROHA. Cari: IROHA. Kompatibel Vercel (Node 18+, fetch bawaan). Tanpa API key. */

const BASE = 'https://api.iroha-api.web.id/v1/spotify';
const NEXA = 'https://api.nexadev.my.id/api/';
const LIST = /^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(playlist|album)\/([A-Za-z0-9]{10,32})(?:[?#].*)?$/;
const TRACK = /^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]{10,32})(?:[?#].*)?$/;
const str = v => (v == null ? '' : String(v).trim());
const secs = v => {
  if (typeof v === 'number') return Math.round(v > 3600 * 10 ? v / 1000 : v) || 0;
  const p = str(v).split(':').map(Number);
  return p.length && !p.some(isNaN) ? p.reduce((a, b) => a * 60 + b, 0) : 0;
};
const https = u => { u = str(u); return /^http:\/\//i.test(u) ? 'https://' + u.slice(7) : u; };

async function upstream(qs, ms, base) {
  try { return await upstream1(qs, ms, base); }
  catch (e) { if (e.code === 504 || e.code === 502) return await upstream1(qs, Math.min(ms, 12000), base); throw e; }
}
async function upstream1(qs, ms, base) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch((base || BASE) + '?' + qs, { signal: c.signal, headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36' } });
    let j = null;
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j || j.status === false) {
      const m = j && (j.message || j.error);
      throw Object.assign(new Error(typeof m === 'string' && m ? m : 'Layanan Spotify mengembalikan galat (HTTP ' + r.status + ').'), { code: 502 });
    }
    return j;
  } catch (e) {
    if (e.code) throw e;
    throw Object.assign(new Error(e && e.name === 'AbortError' ? 'Layanan Spotify terlalu lama merespons.' : 'Layanan Spotify tidak bisa dihubungi.'), { code: 504 });
  } finally { clearTimeout(t); }
}

/* cari URL audio di berbagai kemungkinan nama field */
function pickAudio(d) {
  const keys = ['download', 'mp3_url', 'downloadUrl', 'download_url', 'audio', 'audioUrl', 'url', 'link', 'mp3', 'stream'];
  const val = v => {
    if (typeof v === 'string') return /^https?:\/\//i.test(v) ? v : '';
    if (Array.isArray(v)) { for (const x of v) { const r = val(x); if (r) return r; } return ''; }
    if (v && typeof v === 'object') return val(v.url || v.link || v.download);
    return '';
  };
  for (const k of keys) { const r = val(d && d[k]); if (r) return https(r); }
  for (const k of ['downloads', 'medias', 'formats']) { const r = val(d && d[k]); if (r) return https(r); }
  return '';
}

function norm(x) {
  x = x || {};
  const du = x.duration != null ? x.duration : x.dur;
  return {
    title: str(x.title || x.name),
    artist: Array.isArray(x.artists) ? x.artists.map(a => str(a && a.name || a)).join(', ') : str(x.artist || x.artists),
    album: str(x.album),
    duration: str(typeof du === 'number' ? '' : du),
    dur: secs(du),
    cover: https(x.cover || x.image || x.thumbnail),
    spotify: str(x.spotifyUrl || x.spotify_url || x.spotify || (TRACK.test(str(x.url)) ? x.url : ''))
  };
}

const nk = v => str(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/* iTunes Search: daftar lagu lengkap per artis/judul (tanpa API key). Tanpa tautan Spotify; audio dicocokkan saat diputar. */
async function itunes(term, byArtist) {
  try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
    const u = 'https://itunes.apple.com/search?media=music&entity=song&limit=60&country=ID' + (byArtist ? '&attribute=artistTerm' : '') + '&term=' + encodeURIComponent(term);
    const r = await fetch(u, { signal: c.signal, headers: { Accept: 'application/json' } });
    clearTimeout(t);
    const j = await r.json();
    return (j.results || []).filter(x => x.trackName && x.artistName).map(x => ({
      title: str(x.trackName), artist: str(x.artistName), album: str(x.collectionName),
      duration: '', dur: Math.round((x.trackTimeMillis || 0) / 1000),
      cover: https(str(x.artworkUrl100).replace(/\/\d+x\d+bb\./, '/600x600bb.')), spotify: ''
    }));
  } catch (e) { return []; }
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ status: false, message: 'Metode tidak didukung.' });
  const { action, q, url } = req.query || {};
  try {
    if (action === 'search') {
      const query = str(q).slice(0, 200);
      if (!query) return res.status(400).json({ status: false, message: 'Kata kunci pencarian kosong.' });
      const meta = str(req.query.meta) === '1';
      /* IROHA (Spotify), iTunes (daftar lengkap lagu artis/album) dijalankan paralel */
      const tasks = [upstream('action=search&q=' + encodeURIComponent(query), 12000).then(j => {
        const d = j.data || {}, list = d.results || d.items || d.tracks || (Array.isArray(d) ? d : []);
        return (Array.isArray(list) ? list : []).map(norm).filter(x => x.title && TRACK.test(x.spotify));
      }).catch(() => [])];
      const nx = upstream('q=' + encodeURIComponent(query), 12000, NEXA + 'spotifyplay').then(j => ({ j }), e => ({ e }));
      const out = await Promise.all(tasks);
      let items = out[0];
      /* NexaDev spotifyplay: hasil terbaik Spotify untuk kata kunci (selalu dipakai, ditaruh paling atas) */
      try {
        const r = await nx; if (r.e) throw r.e;
        const o = norm(r.j.data || {});
        if (o.title && TRACK.test(o.spotify)) { o.top = true; items = items.filter(x => x.spotify !== o.spotify); items.unshift(o); }
      } catch (e) { if (!items.length && e.code) throw e; }
      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
      return res.status(200).json({ status: true, items });
    }
    if (action === 'download') {
      const m = str(url).match(TRACK);
      if (!m) return res.status(400).json({ status: false, message: 'Tautan harus berupa lagu Spotify (open.spotify.com/track/…).' });
      const canon = 'https://open.spotify.com/track/' + m[1];
      let d = null, audio = '', lastErr = null;
      const tryOne = async base => {
        const j = await upstream1((base === BASE ? 'action=download&' : '') + 'url=' + encodeURIComponent(canon), 12000, base);
        const dd = j.data || {}, a = pickAudio(dd);
        if (!a) throw new Error('API tidak mengembalikan tautan audio untuk lagu ini.');
        return { dd, a };
      };
      /* balapan: sumber yang pertama memberi audio langsung dipakai (jauh lebih cepat daripada berurutan) */
      try {
        const w = await new Promise((ok, no) => {
          let n = 0;
          [NEXA + 'spotify', BASE].forEach(b => tryOne(b).then(ok, e => { lastErr = e; if (++n === 2) no(e); }));
        });
        d = w.dd; audio = w.a;
      } catch (e) { lastErr = e; }
      if (!audio) return res.status(502).json({ status: false, message: (lastErr && lastErr.message) || 'API tidak mengembalikan tautan audio untuk lagu ini.' });
      const out = norm(d);
      out.spotify = out.spotify && TRACK.test(out.spotify) ? out.spotify : canon;
      out.download = audio;
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ status: true, data: out });
    }
    if (action === 'playlist') {
      const m = str(url).match(LIST);
      if (!m) return res.status(400).json({ status: false, message: 'Tautan harus berupa playlist/album Spotify (open.spotify.com/playlist/…).' });
      const canon = 'https://open.spotify.com/' + m[1] + '/' + m[2];
      const j = await upstream('url=' + encodeURIComponent(canon), 25000, NEXA + 'spotifypl');
      const d = j.data || {}, list = Array.isArray(j.tracks) ? j.tracks : (Array.isArray(d.tracks) ? d.tracks : []);
      const items = list.map(x => {
        const o = norm(x), a0 = str(Array.isArray(x.artists) ? x.artists[0] : x.artists).split(',')[0].trim();
        if (a0 && o.title.toLowerCase().startsWith(a0.toLowerCase() + ' - ')) o.title = o.title.slice(a0.length + 3).trim();
        return o;
      }).filter(x => x.title && TRACK.test(x.spotify));
      if (!items.length) return res.status(502).json({ status: false, message: 'Tidak ada lagu yang bisa dibaca dari tautan ini. Pastikan playlist-nya publik.' });
      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
      return res.status(200).json({ status: true, name: str(d.title || d.name), cover: https(d.cover || d.thumbnail), items });
    }
    return res.status(400).json({ status: false, message: 'Parameter action harus "search", "download", atau "playlist".' });
  } catch (e) {
    return res.status(e.code || 500).json({ status: false, message: e.message || 'Terjadi kesalahan.' });
  }
};
