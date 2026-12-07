// >>> TEMPEL API KEY OPENAI KAMU DI SINI (contoh: 'sk-proj-xxxx'). Kosongkan jika memakai Environment Variable.
const OPENAI_KEY = 'PASTE_API_KEY_DI_SINI';
// Suara jawaban Chat AI. Urutan:
// 1) Bila OPENAI_API_KEY ada -> suara OpenAI (opsional, TTS_VOICE).
// 2) Tanpa key -> suara neural Microsoft (perempuan Indonesia "Gadis"), gratis, tanpa API key.
const crypto = require('crypto');
const TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const VER = '1-130.0.2849.68';
const VOICE = process.env.EDGE_VOICE || 'id-ID-GadisNeural';

function gec() {
  let t = Math.floor(Date.now() / 1000) + 11644473600;
  t -= t % 300;
  return crypto.createHash('sha256').update(String(t * 1e7) + TOKEN, 'ascii').digest('hex').toUpperCase();
}
const esc = (s) => s.replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));

// Bahasa gaul dibersihkan dulu supaya enak didengar: emoji dibuang, tawa & singkatan dilafalkan wajar.
function slangForSpeech(t) {
  return String(t)
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, ' ')
    .replace(/\b(w[kx]){2,}w?k?\b/gi, 'hehehe')
    .replace(/\b(wk|xi){2,}\b/gi, 'hehehe')
    .replace(/\b(ha|he|hi){3,}h?\b/gi, 'hehehe')
    .replace(/\bbtw\b/gi, 'ngomong-ngomong')
    .replace(/\bgak\b|\bgk\b|\bnggak\b|\bngga\b/gi, 'nggak')
    .replace(/\byg\b/gi, 'yang').replace(/\bdgn\b/gi, 'dengan').replace(/\bdr\b/gi, 'dari')
    .replace(/\bsm\b/gi, 'sama').replace(/\bkalo\b/gi, 'kalau').replace(/\budh\b/gi, 'udah')
    .replace(/\bbgt\b/gi, 'banget').replace(/\bjg\b/gi, 'juga').replace(/\bdlm\b/gi, 'dalam')
    .replace(/\s{2,}/g, ' ').trim();
}

function edgeTTS(text) {
  const WebSocket = require('ws');
  return new Promise((resolve, reject) => {
    const id = crypto.randomUUID().replace(/-/g, '');
    const url = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TOKEN}&Sec-MS-GEC=${gec()}&Sec-MS-GEC-Version=${VER}&ConnectionId=${id}`;
    const ws = new WebSocket(url, {
      headers: {
        Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });
    const parts = [];
    const timer = setTimeout(() => { try { ws.close(); } catch (e) {} reject(new Error('timeout')); }, 20000);
    const done = (err) => { clearTimeout(timer); try { ws.close(); } catch (e) {} err ? reject(err) : resolve(Buffer.concat(parts)); };
    const ts = () => new Date().toString();
    ws.on('open', () => {
      ws.send(`X-Timestamp:${ts()}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}`);
      const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='id-ID'><voice name='${VOICE}'><prosody pitch='+0Hz' rate='+5%' volume='+0%'>${esc(text)}</prosody></voice></speak>`;
      ws.send(`X-RequestId:${id}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts()}Z\r\nPath:ssml\r\n\r\n${ssml}`);
    });
    ws.on('message', (data, isBinary) => {
      if (isBinary) {
        const b = Buffer.from(data);
        const hl = b.readUInt16BE(0);
        const head = b.slice(2, 2 + hl).toString();
        if (head.includes('Path:audio')) parts.push(b.slice(2 + hl));
      } else if (String(data).includes('Path:turn.end')) {
        parts.length ? done() : done(new Error('kosong'));
      }
    });
    ws.on('error', (e) => done(e));
    ws.on('close', () => { if (parts.length) done(); else done(new Error('ditutup')); });
  });
}

async function openaiTTS(key, text) {
  const call = (body) => fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  let up = await call({
    model: 'gpt-4o-mini-tts',
    voice: process.env.TTS_VOICE || 'coral',
    input: text,
    instructions: 'Bacakan dengan suara perempuan yang hangat, natural, dan ramah. Gunakan bahasa dan logat sesuai teks (bahasa Indonesia bila teksnya bahasa Indonesia). Tempo sedang.',
    response_format: 'mp3'
  });
  if (!up.ok) up = await call({ model: 'tts-1', voice: 'nova', input: text, response_format: 'mp3' });
  if (!up.ok) throw new Error('openai');
  return Buffer.from(await up.arrayBuffer());
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak diizinkan.' });
  const text = slangForSpeech(String(req.body?.text || '').trim().slice(0, 4000));
  if (!text) return res.status(400).json({ error: 'Teks masih kosong.' });
  let buf = null;
  const key = (process.env.OPENAI_API_KEY || (OPENAI_KEY.startsWith('PASTE') ? '' : OPENAI_KEY));
  if (key) { try { buf = await openaiTTS(key, text); } catch (e) {} }
  if (!buf) {
    try { buf = await edgeTTS(text); } catch (e) {
      return res.status(502).json({ error: 'Layanan suara sedang tidak bisa dihubungi.' });
    }
  }
  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).send(buf);
};
