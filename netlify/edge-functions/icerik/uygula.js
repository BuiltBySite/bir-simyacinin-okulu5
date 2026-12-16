// Bir Simyacının Okulu: yönetim panelinde kaydedilen değişiklikleri sayfa HTML'ine uygular.
// Saf JavaScript: Netlify Edge (Deno), Netlify Functions (Node) ve yerel testlerde aynı kod çalışır.

const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr','param']);

export const escAttr = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escText = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// İstek yolundan sayfa dosyası adı: "/" → index.html, "/kvkk" → kvkk.html
export function sayfaAdi(pathname) {
  let p = decodeURIComponent(pathname || '/').replace(/^\/+/, '');
  if (p === '' || p.endsWith('/')) p += 'index.html';
  if (!/\.[a-z0-9]+$/i.test(p)) p += '.html';
  return p;
}

// Güvenli adres: göreli, #, http(s), mailto, tel, /medya/
export function guvenliUrl(u) {
  const s = String(u || '').trim();
  if (!s) return '';
  if (/^(https?:|mailto:|tel:|#|\/|\.\/|[a-z0-9_\-]+[\/.#?]|[a-z0-9_\-]+$)/i.test(s) && !/^\s*(javascript|data|vbscript):/i.test(s)) return s;
  return '';
}

// Panelden gelen HTML parçasını temizler (betik, olay öznitelikleri, tehlikeli bağlantılar)
export function temizle(html) {
  let s = String(html == null ? '' : html);
  s = s.replace(/<\s*(script|style|iframe|object|embed|link|meta|base|form|input|textarea|select|svg)\b[\s\S]*?(<\s*\/\s*\1\s*>|$)/gi, m => /^<\s*svg/i.test(m) && !/on\w+\s*=|script|href\s*=\s*["']?\s*javascript/i.test(m) ? m : '');
  s = s.replace(/<\s*\/?\s*(script|style|iframe|object|embed|link|meta|base|form|input|textarea|select)\b[^>]*>/gi, '');
  s = s.replace(/\s(on[a-z]+|srcdoc|formaction)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  s = s.replace(/\s(href|src|xlink:href|action)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/gi, (m, a, _v, d, q, b) => {
    const val = d ?? q ?? b ?? '';
    return /^\s*(javascript|vbscript|data):/i.test(val) ? '' : m;
  });
  return s;
}

function acilisBul(html, id) {
  const i = html.indexOf(`data-e="${id}"`);
  if (i < 0) return null;
  const start = html.lastIndexOf('<', i);
  const m = /^<([a-zA-Z0-9]+)/.exec(html.slice(start, start + 20));
  if (!m) return null;
  let j = i, q = null;
  for (; j < html.length; j++) {
    const c = html[j];
    if (q) { if (c === q) q = null; }
    else if (c === '"' || c === "'") q = c;
    else if (c === '>') break;
  }
  return { start, openEnd: j + 1, tag: m[1].toLowerCase() };
}

function kapanisBul(html, tag, from) {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
  re.lastIndex = from;
  let depth = 1, m;
  while ((m = re.exec(html))) {
    if (m[1]) { if (--depth === 0) return m.index; }
    else if (!m[0].endsWith('/>')) depth++;
  }
  return -1;
}

function ozellikAyarla(openTag, name, value) {
  const re = new RegExp(`\\s${name}\\s*=\\s*("[^"]*"|'[^']*'|[^\\s>]+)`, 'i');
  if (value === null) return openTag.replace(re, '');
  const attr = ` ${name}="${escAttr(value)}"`;
  if (re.test(openTag)) return openTag.replace(re, attr);
  return openTag.replace(/\s*(\/?)>$/, `${attr}$1>`);
}

// veri: { e: {id: {h, src, srcset, href, alt, poster}}, l: {LISTE: [...]}, title, desc }
export function uygula(html, veri) {
  if (!veri) return html;
  const e = veri.e || {};
  const ids = Object.keys(e);
  // 1) İçerik (h) değişiklikleri
  for (const id of ids) {
    const d = e[id];
    if (d == null || typeof d.h !== 'string') continue;
    const a = acilisBul(html, id);
    if (!a || VOID.has(a.tag)) continue;
    const c = kapanisBul(html, a.tag, a.openEnd);
    if (c < 0) continue;
    html = html.slice(0, a.openEnd) + temizle(d.h) + html.slice(c);
  }
  // 2) Öznitelik değişiklikleri
  for (const id of ids) {
    const d = e[id];
    if (!d) continue;
    const a = acilisBul(html, id);
    if (!a) continue;
    let tag = html.slice(a.start, a.openEnd);
    for (const k of ['src', 'srcset', 'href', 'poster']) {
      if (typeof d[k] === 'string') { const u = guvenliUrl(d[k]); if (u) tag = ozellikAyarla(tag, k, u); }
    }
    if (typeof d.alt === 'string') tag = ozellikAyarla(tag, 'alt', d.alt);
    // Değiştirilen görselde eski srcset varsa yenisini gölgelemesin
    if (typeof d.src === 'string' && a.tag === 'img' && typeof d.srcset !== 'string') tag = ozellikAyarla(tag, 'srcset', null);
    html = html.slice(0, a.start) + tag + html.slice(a.openEnd);
  }
  // 3) Listeler: const X=/*v:X*/[...]/*/v*/
  for (const [ad, deger] of Object.entries(veri.l || {})) {
    if (!/^[A-Za-z0-9_]+$/.test(ad) || !Array.isArray(deger)) continue;
    const bas = `/*v:${ad}*/`, son = '/*/v*/';
    const i = html.indexOf(bas);
    if (i < 0) continue;
    const j = html.indexOf(son, i + bas.length);
    if (j < 0) continue;
    const json = JSON.stringify(listeTemizle(deger)).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16));
    html = html.slice(0, i + bas.length) + json + html.slice(j);
  }
  // 4) Sayfa başlığı ve açıklaması (Google'da görünen)
  if (typeof veri.title === 'string' && veri.title.trim()) {
    const t = veri.title.trim();
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escText(t)}</title>`);
    html = metaAyarla(html, 'property', 'og:title', t);
    html = metaAyarla(html, 'name', 'twitter:title', t);
  }
  if (typeof veri.desc === 'string' && veri.desc.trim()) {
    const t = veri.desc.trim();
    html = metaAyarla(html, 'name', 'description', t);
    html = metaAyarla(html, 'property', 'og:description', t);
    html = metaAyarla(html, 'name', 'twitter:description', t);
  }
  return html;
}

function metaAyarla(html, attr, key, val) {
  const re = new RegExp(`<meta\\s+[^>]*${attr}="${key.replace(':', '\\:')}"[^>]*>`, 'i');
  return html.replace(re, m => ozellikAyarla(m.replace(/\s*\/?>$/, '>'), 'content', val));
}

export function listeTemizle(v) {
  if (Array.isArray(v)) return v.map(listeTemizle);
  if (typeof v === 'string') return temizle(v);
  if (typeof v === 'number' || typeof v === 'boolean' || v === null) return v;
  return null;
}
