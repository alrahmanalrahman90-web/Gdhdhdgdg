/* MySchool - /api/ytm  (mesin musik ala Auvalys: YouTube Music / InnerTube, tanpa API key)
   GET /api/ytm?action=search&q=judul   -> { status:true, items:[{id,title,artist,album,dur,cover,video}] }
   GET /api/ytm?action=check&id=VIDEO   -> { status:true, mime, len }   (memastikan audio bisa di-stream)
   GET /api/ytm?action=audio&id=VIDEO   -> stream audio (mendukung Range / seek)
   Klien yang dipakai sama seperti di Auvalys: WEB_REMIX (cari) + IOS_PRODUCER / IOS / ANDROID_VR (URL audio). */
const { Readable } = require('stream');

const WR = { clientName: 'WEB_REMIX', clientVersion: '1.20260707.12.00', hl: 'en', gl: 'ID' };
const SONGS = 'EgWKAQIIAWoSEAQQAxAFEAkQChAVEA4QEBAR';
const VIDEOS = 'EgWKAQIQAWoSEAQQAxAFEAkQChAVEA4QEBAR';
const WEB_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const PLAYERS = [
  { n: 5, ua: 'com.google.ios.youtubeproducer/0.147.945 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)',
    c: { clientName: 'IOS_PRODUCER', clientVersion: '0.147.945', deviceMake: 'Apple', deviceModel: 'iPhone16,2', osName: 'iPhone', osVersion: '18.3.2.22D82', hl: 'en', gl: 'ID' } },
  { n: 28, ua: 'com.google.android.apps.youtube.vr.oculus/1.60.19 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip',
    c: { clientName: 'ANDROID_VR', clientVersion: '1.60.19', deviceMake: 'Oculus', deviceModel: 'Quest 3', osName: 'Android', osVersion: '12L', androidSdkVersion: 32, hl: 'en', gl: 'ID' } },
  { n: 5, ua: 'com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)',
    c: { clientName: 'IOS', clientVersion: '20.10.4', deviceMake: 'Apple', deviceModel: 'iPhone16,2', osName: 'iPhone', osVersion: '18.3.2.22D82', hl: 'en', gl: 'ID' } }
];

const str = v => (v == null ? '' : String(v).trim());
const okId = s => /^[A-Za-z0-9_-]{11}$/.test(str(s));

async function jf(url, body, headers, ms) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 12000);
  try {
    const r = await fetch(url, { method: 'POST', signal: c.signal, headers: Object.assign({ 'Content-Type': 'application/json' }, headers), body: JSON.stringify(body) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}

/* visitorData (seperti /youtubei/v1/visitor_id di Auvalys), di-cache */
let VD = { v: '', t: 0 };
async function visitor() {
  if (VD.v && Date.now() - VD.t < 6 * 3600e3) return VD.v;
  try {
    const j = await jf('https://music.youtube.com/youtubei/v1/visitor_id?prettyPrint=false', { context: { client: WR } },
      { 'User-Agent': WEB_UA, Origin: 'https://music.youtube.com', Referer: 'https://music.youtube.com/' }, 3000);
    const v = str(j && j.responseContext && j.responseContext.visitorData);
    if (v) VD = { v, t: Date.now() };
  } catch (e) {}
  return VD.v;
}

/* ---------- pencarian ---------- */
function walk(o, key, out) {
  if (!o || typeof o !== 'object') return out;
  if (Array.isArray(o)) { for (const x of o) walk(x, key, out); return out; }
  if (o[key]) out.push(o[key]);
  for (const k in o) if (k !== key) walk(o[k], key, out);
  return out;
}
const runsOf = col => ((col && col.musicResponsiveListItemFlexColumnRenderer && col.musicResponsiveListItemFlexColumnRenderer.text && col.musicResponsiveListItemFlexColumnRenderer.text.runs) || []);
const bid = r => str(r && r.navigationEndpoint && r.navigationEndpoint.browseEndpoint && r.navigationEndpoint.browseEndpoint.browseId);
const toSec = s => { const p = str(s).split(':').map(Number); return p.length > 1 && p.length < 4 && !p.some(isNaN) ? p.reduce((a, b) => a * 60 + b, 0) : 0; };
function bigCover(u) {
  u = str(u).replace(/^http:/, 'https:');
  if (/googleusercontent\.com|ggpht\.com/.test(u)) return u.replace(/=w\d+-h\d+.*$/, '=w544-h544-l90-rj').replace(/=s\d+.*$/, '=s544');
  return u;
}
function parseItems(j, lenient) {
  const out = [];
  for (const it of walk(j, 'musicResponsiveListItemRenderer', [])) {
    try {
      let id = str(it.playlistItemData && it.playlistItemData.videoId);
      if (!id) { const w = walk(it.overlay, 'watchEndpoint', [])[0]; id = str(w && w.videoId); }
      if (!okId(id)) continue;
      const cols = it.flexColumns || [];
      const title = runsOf(cols[0]).map(r => r.text).join('').trim();
      const runs = runsOf(cols[1]);
      if (!title || (!runs.length && !lenient)) continue;
      const groups = [[]];
      runs.forEach(r => { if (str(r.text) === '•') groups.push([]); else groups[groups.length - 1].push(r); });
      const gt = groups.map(g => g.map(r => r.text).join('').trim()).filter((x, i) => x || groups[i].length);
      let dur = 0;
      const fx = (it.fixedColumns || []).map(c => (((c.musicResponsiveListItemFixedColumnRenderer || {}).text || {}).runs || []).map(r => r.text).join('')).join(' ');
      if (/\d:\d\d/.test(fx)) gt.push(fx.trim());
      for (let i = gt.length - 1; i >= 0; i--) { if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(gt[i])) { dur = toSec(gt[i]); break; } }
      const artists = runs.filter(r => /^UC/.test(bid(r))).map(r => str(r.text));
      const album = (runs.find(r => /^MPRE/.test(bid(r))) || {}).text || '';
      let artist = artists.join(', ');
      if (!artist) { const g = gt.filter(x => x && !/^\d{1,2}:\d{2}/.test(x) && !/^(song|video|single|ep|album|lagu)$/i.test(x) && !/views?$|x ditonton$/i.test(x)); artist = g[0] || ''; }
      if ((!dur && !lenient) || dur > 1500) continue; /* buang tanpa durasi / lebih dari 25 menit (mix & podcast) */
      const th = ((((it.thumbnail || {}).musicThumbnailRenderer || {}).thumbnail || {}).thumbnails) || [];
      out.push({ id, title, artist: str(artist), album: str(album), dur, cover: bigCover((th[th.length - 1] || {}).url), video: /^(video)$/i.test(gt[0] || '') });
    } catch (e) {}
  }
  return out;
}
const nextTok = j => { const a = walk(j, 'nextContinuationData')[0]; if (a && a.continuation) return a.continuation; const c = walk(j, 'continuationCommand')[0]; return (c && c.token) || ''; };
async function ytHead() {
  const vd = await visitor();
  const h = { 'User-Agent': WEB_UA, Origin: 'https://music.youtube.com', Referer: 'https://music.youtube.com/', 'X-YouTube-Client-Name': '67', 'X-YouTube-Client-Version': WR.clientVersion };
  if (vd) h['X-Goog-Visitor-Id'] = vd;
  return { h, ctx: { client: Object.assign({}, WR, vd ? { visitorData: vd } : {}) } };
}
async function search(q) {
  const { h, ctx } = await ytHead();
  const U = 'https://music.youtube.com/youtubei/v1/search?prettyPrint=false';
  const stream = async (p, pages) => {
    let j = await jf(U, { context: ctx, query: q, params: p }, h, 12000), out = parseItems(j);
    for (let i = 1; i < pages; i++) {
      const t = nextTok(j); if (!t) break;
      try { j = await jf('https://music.youtube.com/youtubei/v1/search?ctoken=' + encodeURIComponent(t) + '&continuation=' + encodeURIComponent(t) + '&type=next&prettyPrint=false', { context: ctx }, h, 10000); out = out.concat(parseItems(j)); } catch (e) { break; }
    }
    return out;
  };
  const [a, b] = await Promise.allSettled([stream(SONGS, 3), stream(VIDEOS, 2)]);
  if (a.status === 'rejected' && b.status === 'rejected') throw new Error('Pencarian YouTube Music gagal: ' + ((a.reason && a.reason.message) || ''));
  const seen = new Set(), items = [];
  for (const x of [].concat(a.value || [], b.value || [])) { if (!seen.has(x.id)) { seen.add(x.id); items.push(x); } }
  return items;
}
function parsePanel(j) {
  return walk(j, 'playlistPanelVideoRenderer', []).map(p => {
    const id = str(p.videoId); if (!okId(id)) return null;
    const title = ((p.title || {}).runs || []).map(r => r.text).join('').trim();
    const runs = (p.longBylineText || {}).runs || [];
    const artists = runs.filter(r => /^UC/.test(bid(r))).map(r => str(r.text));
    const album = (runs.find(r => /^MPRE/.test(bid(r))) || {}).text || '';
    const th = (p.thumbnail || {}).thumbnails || [];
    return title ? { id, title, artist: artists.join(', ') || str((runs[0] || {}).text), album: str(album), dur: toSec(((p.lengthText || {}).runs || [{}])[0].text || (p.lengthText || {}).simpleText), cover: bigCover((th[th.length - 1] || {}).url), video: false } : null;
  }).filter(Boolean);
}
async function nextPanel(id, radio) {
  const { h, ctx } = await ytHead();
  const body = { context: ctx, videoId: id, isAudioOnly: true };
  if (radio) { body.playlistId = 'RDAMVM' + id; body.params = 'wAEB'; }
  return parsePanel(await jf('https://music.youtube.com/youtubei/v1/next?prettyPrint=false', body, h, 12000));
}
async function playlist(id) {
  const { h, ctx } = await ytHead();
  const U = 'https://music.youtube.com/youtubei/v1/browse?prettyPrint=false';
  let j = await jf(U, { context: ctx, browseId: 'VL' + id.replace(/^VL/, '') }, h, 14000), items = parseItems(j, true);
  const hd = walk(j, 'musicResponsiveHeaderRenderer')[0] || walk(j, 'musicDetailHeaderRenderer')[0] || {};
  const name = ((hd.title || {}).runs || []).map(r => r.text).join('').trim();
  for (let i = 0; i < 4; i++) {
    const t = nextTok(j); if (!t) break;
    try { j = await jf('https://music.youtube.com/youtubei/v1/browse?ctoken=' + encodeURIComponent(t) + '&continuation=' + encodeURIComponent(t) + '&type=next&prettyPrint=false', { context: ctx }, h, 12000); items = items.concat(parseItems(j, true)); } catch (e) { break; }
  }
  return { name, items };
}

/* ---------- URL audio ---------- */
const CACHE = new Map();
function pickAudio(sd) {
  const L = [].concat((sd && sd.adaptiveFormats) || []).filter(f => f && f.url && /^audio\//.test(f.mimeType || ''));
  if (!L.length) return null;
  const br = f => +f.averageBitrate || +f.bitrate || 0;
  const mp4 = L.filter(f => /audio\/mp4/.test(f.mimeType)).sort((x, y) => br(y) - br(x));
  const pool = mp4.length ? mp4 : L.sort((x, y) => br(y) - br(x));
  return pool.find(f => br(f) <= 200000) || pool[0];
}
async function viaPlayer(id, P, vd) {
  const ctx = { client: Object.assign({}, P.c, vd ? { visitorData: vd } : {}) };
  const h = { 'User-Agent': P.ua, 'X-YouTube-Client-Name': String(P.n), 'X-YouTube-Client-Version': P.c.clientVersion };
  if (vd) h['X-Goog-Visitor-Id'] = vd;
  const j = await jf('https://youtubei.googleapis.com/youtubei/v1/player?prettyPrint=false',
    { context: ctx, videoId: id, contentCheckOk: true, racyCheckOk: true, playbackContext: { contentPlaybackContext: { html5Preference: 'HTML5_PREF_WANTS' } } }, h, 10000);
  const f = pickAudio(j && j.streamingData);
  if (!f) throw new Error((j && j.playabilityStatus && j.playabilityStatus.reason) || 'Audio tidak tersedia');
  return { url: f.url, ua: P.ua, mime: str(f.mimeType).split(';')[0] || 'audio/mp4', len: +f.contentLength || 0, t: Date.now() };
}
async function probe(r) { /* pastikan URL benar-benar bisa dibaca dari server ini */
  const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
  try {
    const x = await fetch(r.url, { signal: c.signal, headers: { 'User-Agent': r.ua, Range: 'bytes=0-1023' } });
    if (x.status !== 200 && x.status !== 206) return false;
    const cr = x.headers.get('content-range'), m = cr && cr.match(/\/(\d+)$/);
    if (m) r.len = +m[1]; else if (!r.len) r.len = +x.headers.get('content-length') || 0;
    try { x.body && x.body.cancel(); } catch (e) {}
    return true;
  } catch (e) { return false; } finally { clearTimeout(t); }
}
async function resolve(id) {
  const c = CACHE.get(id);
  if (c && Date.now() - c.t < 20 * 60e3) return c;
  const vd = await visitor();
  return new Promise((ok, no) => {
    let n = PLAYERS.length, err = '';
    PLAYERS.forEach(P => viaPlayer(id, P, vd).then(async r => {
      if (!(await probe(r))) throw new Error('Server ditolak (403)');
      CACHE.set(id, r); if (CACHE.size > 80) CACHE.delete(CACHE.keys().next().value); ok(r);
    }).catch(e => { err = err || (e && e.message) || ''; if (--n === 0) no(new Error(err || 'Audio tidak bisa diambil.')); }));
  });
}

/* ---------- artis & album (halaman artis ala Auvalys) ---------- */
const BROWSE = 'https://music.youtube.com/youtubei/v1/browse?prettyPrint=false';
const ARTISTS_P = 'EgWKAQIgAWoMEA4QChADEAQQCRAF';
const rtx = o => ((o && o.runs) || []).map(r => r.text).join('').trim();
const thumbs = o => { const t = o && (o.musicThumbnailRenderer || o.croppedSquareThumbnailRenderer); const a = ((t || {}).thumbnail || {}).thumbnails || []; return bigCover((a[a.length - 1] || {}).url); };
const beId = o => str(o && o.navigationEndpoint && o.navigationEndpoint.browseEndpoint && o.navigationEndpoint.browseEndpoint.browseId);
async function sArtist(q) {
  const { h, ctx } = await ytHead();
  const j = await jf('https://music.youtube.com/youtubei/v1/search?prettyPrint=false', { context: ctx, query: q, params: ARTISTS_P }, h, 12000);
  const out = [];
  for (const it of walk(j, 'musicResponsiveListItemRenderer', [])) {
    const id = beId(it); if (!/^UC/.test(id)) continue;
    const cols = it.flexColumns || [];
    const name = runsOf(cols[0]).map(r => r.text).join('').trim(); if (!name) continue;
    out.push({ id, name, sub: runsOf(cols[1]).map(r => r.text).join('').trim(), cover: thumbs(it.thumbnail) });
  }
  return out.slice(0, 8);
}
function shelves(j) {
  const out = [];
  for (const c of walk(j, 'musicCarouselShelfRenderer', [])) {
    const title = rtx((((c.header || {}).musicCarouselShelfBasicHeaderRenderer) || {}).title), items = [];
    for (const e of c.contents || []) {
      const r = e.musicTwoRowItemRenderer; if (!r) continue;
      const id = beId(r); if (!/^MPRE/.test(id)) continue;
      items.push({ id, title: rtx(r.title), sub: rtx(r.subtitle), cover: thumbs(r.thumbnailRenderer) });
    }
    if (items.length) out.push({ title, items });
  }
  return out;
}
async function artistPage(id) {
  const { h, ctx } = await ytHead();
  const j = await jf(BROWSE, { context: ctx, browseId: id }, h, 14000);
  const hd = walk(j, 'musicImmersiveHeaderRenderer', [])[0] || walk(j, 'musicVisualHeaderRenderer', [])[0] || {};
  const name = rtx(hd.title), sh = walk(j, 'musicShelfRenderer', [])[0];
  const songs = sh ? parseItems(sh, true).map(x => Object.assign(x, { artist: x.artist || name })).slice(0, 15) : [];
  const albums = [], singles = [];
  shelves(j).forEach(c => { (/single|\bep\b/i.test(c.title) ? singles : albums).push(...c.items); });
  const sb = (hd.subscriptionButton || {}).subscribeButtonRenderer || {};
  return { name, desc: rtx(hd.description), monthly: rtx(hd.monthlyListenerCount), subs: rtx(sb.subscriberCountText),
    cover: thumbs(hd.thumbnail).replace(/w544-h544/, 'w1000-h1000'), songs, albums, singles };
}
async function albumPage(id) {
  const { h, ctx } = await ytHead();
  const j = await jf(BROWSE, { context: ctx, browseId: id }, h, 14000);
  const hd = walk(j, 'musicResponsiveHeaderRenderer', [])[0] || walk(j, 'musicDetailHeaderRenderer', [])[0] || {};
  const artist = rtx(hd.straplineTextOne) || rtx(hd.subtitle).split('•').map(x => x.trim())[1] || '';
  const name = rtx(hd.title), cover = thumbs(hd.thumbnail), sub = rtx(hd.subtitle);
  const songs = parseItems(j, true).map(x => Object.assign(x, { artist: x.artist || artist, album: x.album || name, cover: x.cover || cover }));
  return { name, artist, sub, cover, songs };
}

module.exports = async (req, res) => {
  const q = req.query || {}, act = str(q.action);
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    if (act === 'search') {
      const s = str(q.q).slice(0, 120);
      if (!s) return res.status(400).json({ status: false, message: 'Kata kunci kosong.' });
      const items = await search(s);
      res.setHeader('Cache-Control', 'public, s-maxage=600');
      return res.status(200).json({ status: true, items });
    }
    if (act === 'radio' || act === 'info') {
      const id = str(q.id); if (!okId(id)) return res.status(400).json({ status: false, message: 'ID video tidak valid.' });
      const L = await nextPanel(id, act === 'radio');
      res.setHeader('Cache-Control', 'public, s-maxage=600');
      return res.status(200).json({ status: true, items: act === 'info' ? L.slice(0, 1) : L });
    }
    if (act === 'playlist') {
      const id = str(q.id); if (!/^[A-Za-z0-9_-]{10,60}$/.test(id)) return res.status(400).json({ status: false, message: 'ID playlist tidak valid.' });
      const r = await playlist(id);
      return res.status(200).json({ status: true, name: r.name, items: r.items });
    }
    if (act === 'sartist') {
      const s = str(q.q).slice(0, 120);
      if (!s) return res.status(400).json({ status: false, message: 'Kata kunci kosong.' });
      res.setHeader('Cache-Control', 'public, s-maxage=600');
      return res.status(200).json({ status: true, items: await sArtist(s) });
    }
    if (act === 'artist') {
      if (!/^UC[\w-]{10,40}$/.test(str(q.id))) return res.status(400).json({ status: false, message: 'ID artis tidak valid.' });
      const d = await artistPage(str(q.id)); res.setHeader('Cache-Control', 'public, s-maxage=900');
      return res.status(200).json(Object.assign({ status: true }, d));
    }
    if (act === 'album') {
      if (!/^MPRE[\w-]{5,60}$/.test(str(q.id))) return res.status(400).json({ status: false, message: 'ID album tidak valid.' });
      const d = await albumPage(str(q.id)); res.setHeader('Cache-Control', 'public, s-maxage=900');
      return res.status(200).json(Object.assign({ status: true }, d));
    }
    if (act === 'check' || act === 'audio') {
      const id = str(q.id);
      if (!okId(id)) return res.status(400).json({ status: false, message: 'ID video tidak valid.' });
      let r = await resolve(id);
      if (act === 'check') return res.status(200).json({ status: true, mime: r.mime, len: r.len });
      const total = r.len || 0;
      let a = 0, b = total ? total - 1 : 0;
      const m = str(req.headers.range).match(/bytes=(\d*)-(\d*)/);
      if (m) { if (m[1] !== '') a = +m[1]; if (m[2] !== '') b = +m[2]; else if (total) b = Math.min(total - 1, a + (a === 0 ? 1536 : 3072) * 1024 - 1); }
      if (total && (a >= total || b >= total)) b = total - 1;
      const rng = 'bytes=' + a + '-' + (b || '');
      let up = await fetch(r.url, { headers: { 'User-Agent': r.ua, Range: rng } });
      if (up.status === 403 || up.status === 410) { CACHE.delete(id); r = await resolve(id); up = await fetch(r.url, { headers: { 'User-Agent': r.ua, Range: rng } }); }
      if ((up.status !== 200 && up.status !== 206) || !up.body) return res.status(502).end();
      const cr = up.headers.get('content-range'), cl = up.headers.get('content-length');
      res.setHeader('Content-Type', r.mime);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, s-maxage=600');
      if (cl) res.setHeader('Content-Length', cl);
      if (cr) res.setHeader('Content-Range', cr);
      else if (total && up.status === 206) res.setHeader('Content-Range', 'bytes ' + a + '-' + b + '/' + total);
      res.status(up.status === 206 || m ? 206 : 200);
      return Readable.fromWeb(up.body).on('error', () => res.end()).pipe(res);
    }
    return res.status(400).json({ status: false, message: 'Aksi tidak dikenal.' });
  } catch (e) {
    return res.status(502).json({ status: false, message: (e && e.message) || 'Layanan musik gagal.' });
  }
};
