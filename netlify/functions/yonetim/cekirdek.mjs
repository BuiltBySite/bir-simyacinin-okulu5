// Yönetim paneli API'si: giriş, kaydetme, geri alma, dosya yükleme, şifre değiştirme.
// Depo (store) dışarıdan verilir: Netlify'da Netlify Blobs, yerel testte dosya tabanlı depo.
import crypto from 'node:crypto';
import { listeTemizle, temizle, guvenliUrl } from '../../edge-functions/icerik/uygula.js';

const VARSAYILAN_SIFRE = 'admin123';
const OTURUM_SURESI = 12 * 3600 * 1000; // 12 saat
const AZAMI_DOSYA = 5.5 * 1024 * 1024;
const SAYFALAR = new Set(['index.html','hakkimda.html','kitaplarim.html','yorumlar.html','enstrumanlar.html','rezervasyon.html','zihin-kodlama.html','kvkk.html','gizlilik-politikasi.html']);
const IZINLI_TUR = /^(image\/(jpeg|png|webp|gif|avif)|audio\/(mpeg|mp3|mp4|aac|ogg|wav|x-m4a|webm)|video\/(mp4|webm|quicktime))$/;

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
const b64 = buf => Buffer.from(buf).toString('base64url');

async function gizli(store) {
  let g = await store.get('ayar/gizli', { type: 'json' });
  if (!g || !g.k) { g = { k: b64(crypto.randomBytes(32)) }; await store.setJSON('ayar/gizli', g); }
  return g.k;
}
const imza = (k, s) => b64(crypto.createHmac('sha256', k).update(s).digest());

async function tokenUret(store) {
  const exp = Date.now() + OTURUM_SURESI;
  return `${exp}.${imza(await gizli(store), 'bso.' + exp)}`;
}
async function tokenGecerli(store, req) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const [exp, sig] = t.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const bek = imza(await gizli(store), 'bso.' + exp);
  return bek.length === sig.length && crypto.timingSafeEqual(Buffer.from(bek), Buffer.from(sig));
}

async function sifreDogru(store, sifre) {
  const kayit = await store.get('ayar/sifre', { type: 'json' });
  if (!kayit) return typeof sifre === 'string' && sifre.length === VARSAYILAN_SIFRE.length && crypto.timingSafeEqual(Buffer.from(sifre), Buffer.from(VARSAYILAN_SIFRE));
  const h = crypto.scryptSync(String(sifre || ''), Buffer.from(kayit.tuz, 'base64url'), 32);
  return crypto.timingSafeEqual(h, Buffer.from(kayit.ozet, 'base64url'));
}

function sayfaVeri(govde) {
  const out = { e: {}, l: {} };
  for (const [id, d] of Object.entries(govde.e || {})) {
    if (!/^[tglm]\d{1,5}$/.test(id) || !d || typeof d !== 'object') continue;
    const x = {};
    if (typeof d.h === 'string') x.h = temizle(d.h).slice(0, 20000);
    for (const k of ['src', 'srcset', 'href', 'poster']) if (typeof d[k] === 'string' && guvenliUrl(d[k])) x[k] = guvenliUrl(d[k]).slice(0, 2000);
    if (typeof d.alt === 'string') x.alt = d.alt.slice(0, 500);
    if (Object.keys(x).length) out.e[id] = x;
  }
  for (const [ad, v] of Object.entries(govde.l || {})) {
    if (/^[A-Za-z0-9_]{1,20}$/.test(ad) && Array.isArray(v)) out.l[ad] = listeTemizle(v);
  }
  return out;
}

export async function api(req, store, medyaStore, islem) {
  try {
    if (islem === 'giris' && req.method === 'POST') {
      const den = (await store.get('ayar/deneme', { type: 'json' })) || { n: 0, t: 0 };
      if (den.n >= 8 && Date.now() - den.t < 15 * 60 * 1000) return json({ hata: 'Çok fazla hatalı deneme yapıldı. 15 dakika sonra tekrar deneyin.' }, 429);
      const { sifre } = await req.json().catch(() => ({}));
      if (!(await sifreDogru(store, sifre))) {
        await store.setJSON('ayar/deneme', { n: (Date.now() - den.t < 15 * 60 * 1000 ? den.n : 0) + 1, t: Date.now() });
        await new Promise(r => setTimeout(r, 700));
        return json({ hata: 'Şifre hatalı.' }, 401);
      }
      await store.setJSON('ayar/deneme', { n: 0, t: 0 });
      return json({ token: await tokenUret(store), varsayilan: !(await store.get('ayar/sifre', { type: 'json' })) });
    }

    if (!(await tokenGecerli(store, req))) return json({ hata: 'Oturum süresi doldu. Lütfen yeniden giriş yapın.' }, 401);

    if (islem === 'durum') return json({ ok: true, varsayilan: !(await store.get('ayar/sifre', { type: 'json' })) });

    if (islem === 'sayfa' && req.method === 'GET') {
      const ad = new URL(req.url).searchParams.get('ad');
      if (!SAYFALAR.has(ad)) return json({ hata: 'Bilinmeyen sayfa' }, 400);
      return json({
        veri: (await store.get('sayfa/' + ad, { type: 'json' })) || { e: {}, l: {} },
        yedekVar: !!(await store.get('yedek/' + ad, { type: 'json' }))
      });
    }

    if (islem === 'kaydet' && req.method === 'POST') {
      const g = await req.json();
      if (!SAYFALAR.has(g.sayfa)) return json({ hata: 'Bilinmeyen sayfa' }, 400);
      const eski = (await store.get('sayfa/' + g.sayfa, { type: 'json' })) || { e: {}, l: {} };
      const yeni = sayfaVeri(g);
      const birlesik = { e: { ...(eski.e || {}) }, l: { ...(eski.l || {}), ...yeni.l } };
      for (const [id, d] of Object.entries(yeni.e)) birlesik.e[id] = { ...(birlesik.e[id] || {}), ...d };
      for (const k of ['title', 'desc']) {
        const v = typeof g[k] === 'string' ? g[k].trim().slice(0, k === 'title' ? 120 : 320) : undefined;
        if (v === undefined) { if (eski[k]) birlesik[k] = eski[k]; }
        else if (v) birlesik[k] = v;
      }
      birlesik.zaman = Date.now();
      await store.setJSON('yedek/' + g.sayfa, eski.zaman ? eski : { e: {}, l: {}, zaman: 0 });
      await store.setJSON('sayfa/' + g.sayfa, birlesik);
      return json({ ok: true, zaman: birlesik.zaman });
    }

    if (islem === 'geri-al' && req.method === 'POST') {
      const { sayfa } = await req.json();
      if (!SAYFALAR.has(sayfa)) return json({ hata: 'Bilinmeyen sayfa' }, 400);
      const yedek = await store.get('yedek/' + sayfa, { type: 'json' });
      if (!yedek) return json({ hata: 'Geri alınacak bir kayıt yok.' }, 404);
      const simdi = await store.get('sayfa/' + sayfa, { type: 'json' });
      await store.setJSON('sayfa/' + sayfa, yedek);
      if (simdi) await store.setJSON('yedek/' + sayfa, simdi); else await store.delete('yedek/' + sayfa);
      return json({ ok: true });
    }

    if (islem === 'sifirla' && req.method === 'POST') {
      const { sayfa } = await req.json();
      if (!SAYFALAR.has(sayfa)) return json({ hata: 'Bilinmeyen sayfa' }, 400);
      const simdi = await store.get('sayfa/' + sayfa, { type: 'json' });
      if (simdi) await store.setJSON('yedek/' + sayfa, simdi);
      await store.delete('sayfa/' + sayfa);
      return json({ ok: true });
    }

    if (islem === 'yukle' && req.method === 'POST') {
      const tur = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      if (!IZINLI_TUR.test(tur)) return json({ hata: 'Bu dosya türü yüklenemiyor. Görsel (JPG, PNG, WEBP), ses (MP3) veya video (MP4) yükleyin.' }, 415);
      const buf = await req.arrayBuffer();
      if (!buf.byteLength) return json({ hata: 'Dosya boş.' }, 400);
      if (buf.byteLength > AZAMI_DOSYA) return json({ hata: 'Dosya 5,5 MB sınırını aşıyor.' }, 413);
      const uz = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3' }[tur] || 'bin';
      const anahtar = `${Date.now().toString(36)}-${crypto.randomBytes(5).toString('hex')}.${uz}`;
      await medyaStore.set(anahtar, buf, { metadata: { tur } });
      return json({ url: '/medya/' + anahtar });
    }

    if (islem === 'sifre' && req.method === 'POST') {
      const { eski, yeni } = await req.json();
      if (!(await sifreDogru(store, eski))) return json({ hata: 'Mevcut şifre hatalı.' }, 403);
      if (typeof yeni !== 'string' || yeni.length < 8) return json({ hata: 'Yeni şifre en az 8 karakter olmalı.' }, 400);
      const tuz = crypto.randomBytes(16);
      await store.setJSON('ayar/sifre', { tuz: b64(tuz), ozet: b64(crypto.scryptSync(yeni, tuz, 32)) });
      await store.setJSON('ayar/gizli', { k: b64(crypto.randomBytes(32)) }); // eski oturumlar kapanır
      return json({ ok: true, token: await tokenUret(store) });
    }

    return json({ hata: 'Bilinmeyen işlem' }, 404);
  } catch (err) {
    return json({ hata: 'Sunucu hatası: ' + (err && err.message || err) }, 500);
  }
}

export async function medya(req, medyaStore, anahtar) {
  if (!/^[a-z0-9\-]+\.[a-z0-9]+$/i.test(anahtar || '')) return new Response('Bulunamadı', { status: 404 });
  const r = await medyaStore.getWithMetadata(anahtar, { type: 'arrayBuffer' });
  if (!r || !r.data) return new Response('Bulunamadı', { status: 404 });
  const buf = new Uint8Array(r.data), tur = (r.metadata && r.metadata.tur) || 'application/octet-stream';
  const h = { 'content-type': tur, 'cache-control': 'public, max-age=31536000, immutable', 'accept-ranges': 'bytes' };
  const rg = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (rg) {
    let bas = rg[1] ? +rg[1] : buf.length - +rg[2], son = rg[1] && rg[2] ? +rg[2] : buf.length - 1;
    if (!rg[1]) son = buf.length - 1;
    if (bas >= buf.length || bas < 0 || son < bas) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${buf.length}` } });
    son = Math.min(son, buf.length - 1);
    return new Response(buf.slice(bas, son + 1), { status: 206, headers: { ...h, 'content-range': `bytes ${bas}-${son}/${buf.length}`, 'content-length': String(son - bas + 1) } });
  }
  return new Response(buf, { headers: { ...h, 'content-length': String(buf.length) } });
}
