/* Bir Simyacının Okulu: sayfa üstü düzenleyici.
   Yalnızca yönetim panelinin içinde (admin.html → iframe, ?duzenle=1) çalışır; ziyaretçilere hiç yüklenmez. */
(() => {
  let P;
  try { P = window.parent !== window && window.parent.BSO_ADMIN; } catch (_) { P = null; }
  if (!P) return;

  const kaynak = {};       // id → sayfanın kaydedilmiş (kaynak) hali
  let listeler = {};       // liste adı → dizi
  const deg = {};          // id → {h, src, srcset, href, alt, poster}
  let sec = null;          // seçili öğe
  const LISTE_KAP = {};    // kapsayıcı seçici → liste adı (panel doldurur)

  const css = document.createElement('style');
  css.textContent = `
    [data-e]{cursor:pointer}
    .bso-uz{outline:2px dashed rgba(210,176,106,.85)!important;outline-offset:3px}
    .bso-sec{outline:2px solid #f3dfae!important;outline-offset:3px;box-shadow:0 0 0 6px rgba(210,176,106,.18)!important}
    [contenteditable="true"]{cursor:text!important;caret-color:#f3dfae}
    .bso-lst{outline:2px dashed rgba(127,199,154,.8)!important;outline-offset:4px;cursor:pointer}
    .bso-et{position:fixed;z-index:2147483646;pointer-events:none;background:#170e07;color:#f3dfae;border:1px solid rgba(210,176,106,.5);font:500 11.5px Manrope,system-ui,sans-serif;padding:4px 9px;border-radius:99px;white-space:nowrap;transform:translateY(-100%);margin-top:-8px}
    #waf,.bgm,#loader,.loader{pointer-events:none!important}
  `;
  document.head.appendChild(css);
  const et = document.createElement('div'); et.className = 'bso-et'; et.hidden = true; document.body.appendChild(et);

  // Ziyaretçi ögelerini düzenleme sırasında sessize al
  try { document.querySelectorAll('audio,video').forEach(m => { m.muted = true; }); } catch (_) {}

  const LISTE_SECICI = {
    'index.html': { '#trk,#prog': 'S', '#jr': 'J', '#rooms': 'RO', '#cls': 'CL', '#ac': 'E', '#cs': 'SE', '#ob': 'ND', '#mq1,#mq2,#mqd': 'MA', '#au': 'AU', '#tr3': 'T' },
    'kitaplarim.html': { '#bkr': 'BK', '#gal': 'G' },
    'yorumlar.html': { '#wall': 'Y' },
    'rezervasyon.html': { '#o1': 'SS' },
    'zihin-kodlama.html': { '#o1': 'A', '#o2': 'B', '#o3': 'C' }
  };
  const sayfaAdi = (() => { let p = location.pathname.replace(/^\/+/, ''); if (!p || p.endsWith('/')) p += 'index.html'; if (!/\.html$/.test(p)) p += '.html'; return p.split('/').pop(); })();
  Object.assign(LISTE_KAP, LISTE_SECICI[sayfaAdi] || {});

  const tur = el => { const t = el.dataset.e[0]; return t === 'g' ? 'gorsel' : t === 'm' ? 'medya' : t === 'l' ? 'baglanti' : 'metin'; };
  const temizHtml = el => {
    const c = el.cloneNode(true);
    c.querySelectorAll('[contenteditable]').forEach(x => x.removeAttribute('contenteditable'));
    c.querySelectorAll('.bso-uz,.bso-sec').forEach(x => x.classList.remove('bso-uz', 'bso-sec'));
    c.querySelectorAll('[class=""]').forEach(x => x.removeAttribute('class'));
    return c.innerHTML.replace(/<br\s*\/?>\s*$/i, '');
  };
  const say = () => Object.keys(deg).length;
  const bildir = () => { try { P.degisti(); } catch (_) {} };

  // Tıklanan noktadaki düzenlenebilir öge: önce doğrudan hedef, yoksa üstü örtülmüş arka plan görseli/videosu
  function ogeBul(t, x, y) {
    const el = t.closest('[data-e]');
    if (el) return el;
    if (x == null) return null;
    for (const a of document.elementsFromPoint(x, y)) {
      if (a.closest && a.closest('.bso-et')) continue;
      const k = a.closest('[data-e]');
      if (k) return k;
    }
    // Tıklamaya kapalı (pointer-events:none) arka plan görselleri: konumdan bul, en küçüğü seç
    let best = null, alan = Infinity;
    document.querySelectorAll('img[data-e],video[data-e]').forEach(m => {
      const r = m.getBoundingClientRect();
      if (!r.width || !r.height || x < r.left || x > r.right || y < r.top || y > r.bottom) return;
      const cs = getComputedStyle(m); if (cs.display === 'none' || cs.visibility === 'hidden') return;
      if (r.width * r.height < alan) { alan = r.width * r.height; best = m; }
    });
    return best;
  }

  function listeBul(t) {
    for (const [s, ad] of Object.entries(LISTE_KAP)) { const k = t.closest(s); if (k) return { ad, k }; }
    return null;
  }

  // ---------- seçme ----------
  function birak() {
    if (sec) {
      sec.el.classList.remove('bso-sec');
      if (sec.el.isContentEditable) { sec.el.contentEditable = 'false'; sec.el.removeAttribute('contenteditable'); }
    }
    sec = null; try { P.birak(); } catch (_) {}
  }

  function bilgi(el) {
    const id = el.dataset.e, k = kaynak[id] || {}, t = tur(el);
    const b = { id, tur: t, etiket: el.tagName, degisti: !!deg[id] };
    if (t === 'metin') {
      b.satirici = el.dataset.bsoSatir === '1';
      b.h = deg[id] && typeof deg[id].h === 'string' ? deg[id].h : (k.h ?? el.innerHTML);
    }
    const a = el.tagName === 'A' ? el : (t === 'baglanti' ? el : null);
    if (a) b.href = a.getAttribute('href') || '';
    else { const ust = el.closest('a[data-e^="l"]'); if (ust) { b.href = ust.getAttribute('href') || ''; b.lid = ust.dataset.e; } }
    if (t === 'gorsel') {
      const img = el.tagName === 'IMG' ? el : el.parentElement.querySelector('img');
      b.alt = img ? (deg[img.dataset.e]?.alt ?? img.getAttribute('alt') ?? '') : '';
      b.id = img ? img.dataset.e : id;
      const pic = el.closest('picture');
      if (pic && pic.querySelector('source[data-e]')) {
        b.surumler = [...pic.querySelectorAll('source[data-e]')].map(s => ({ id: s.dataset.e, etiket: etiketMedya(s.getAttribute('media')), src: s.getAttribute('srcset') }));
        if (img) b.surumler.push({ id: img.dataset.e, etiket: 'Diğer ekranlar (masaüstü)', src: img.getAttribute('src') });
      } else b.src = img ? (img.currentSrc || img.getAttribute('src')) : '';
    }
    if (t === 'medya') b.src = el.currentSrc || el.getAttribute('src') || (el.querySelector('source') || {}).src || '';
    return b;
  }
  const etiketMedya = m => !m ? 'Görsel' : /max-width/.test(m) ? 'Telefon (dar ekran) görseli' : /min-width/.test(m) ? 'Geniş ekran görseli' : 'Görsel (' + m + ')';

  function sec2(el) {
    if (sec && sec.el === el) return;
    birak();
    sec = { el };
    el.classList.add('bso-sec');
    const t = tur(el);
    if (t === 'metin') {
      const id = el.dataset.e, k = kaynak[id];
      // Sayfa betiği yazıyı dönüştürmediyse doğrudan sayfada düzenlenir
      const ayni = deg[id] ? el.dataset.bsoSatir === '1' : (k && el.innerHTML === k.h);
      if (ayni) {
        el.dataset.bsoSatir = '1';
        el.contentEditable = 'true';
        el.focus({ preventScroll: true });
      } else el.dataset.bsoSatir = '0';
    }
    try { P.sec(bilgi(el)); } catch (_) {}
  }

  document.addEventListener('mouseover', e => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    document.querySelectorAll('.bso-uz,.bso-lst').forEach(x => x.classList.remove('bso-uz', 'bso-lst'));
    const l = listeBul(t);
    let hedef = null, yazi = '';
    if (l) { hedef = l.k; hedef.classList.add('bso-lst'); yazi = 'Listeler sekmesinde düzenle'; }
    else {
      const el = ogeBul(t, e.clientX, e.clientY);
      if (el && el !== (sec && sec.el)) { hedef = el; el.classList.add('bso-uz'); yazi = { metin: 'Yazıyı düzenle', gorsel: 'Görseli değiştir', medya: 'Dosyayı değiştir', baglanti: 'Bağlantıyı düzenle' }[tur(el)]; }
    }
    if (hedef && !matchMedia('(hover:none)').matches) { const r = hedef.getBoundingClientRect(); et.textContent = yazi; et.style.left = Math.max(6, r.left) + 'px'; et.style.top = Math.max(26, r.top) + 'px'; et.hidden = false; }
    else et.hidden = true;
  }, true);

  document.addEventListener('click', e => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    if (sec && sec.el.isContentEditable && sec.el.contains(t)) { e.preventDefault(); return; }
    const a = t.closest('a');
    const l = listeBul(t);
    if (l) { e.preventDefault(); e.stopPropagation(); birak(); try { P.listeAc(l.ad); } catch (_) {} return; }
    const el = ogeBul(t, e.clientX, e.clientY);
    if (el) {
      e.preventDefault(); e.stopPropagation();
      // Resim içeren bağlantıda resme öncelik
      const img = t.closest('img[data-e],picture');
      sec2(img ? (img.tagName === 'PICTURE' ? img.querySelector('img[data-e]') || el : img) : el);
      return;
    }
    if (a) { e.preventDefault(); }   // düzenleme sırasında başka sayfaya geçilmez
    if (sec) birak();
  }, true);
  document.addEventListener('submit', e => e.preventDefault(), true);

  document.addEventListener('input', e => {
    const el = e.target.closest && e.target.closest('[data-e]');
    if (!el || !el.isContentEditable) return;
    const id = el.dataset.e;
    deg[id] = { ...(deg[id] || {}), h: temizHtml(el) };
    bildir();
  }, true);
  document.addEventListener('keydown', e => {
    if (!sec || !sec.el.isContentEditable) { if (e.key === 'Escape') birak(); return; }
    if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); }
    if (e.key === 'Escape') { e.preventDefault(); birak(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); try { window.parent.document.getElementById('kb').click(); } catch (_) {} }
  }, true);
  document.addEventListener('paste', e => {
    if (!sec || !sec.el.isContentEditable) return;
    e.preventDefault();
    const t = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, t);
  }, true);

  // ---------- panelden gelen çağrılar ----------
  function ayarla(id, alan, deger) {
    const el = document.querySelector(`[data-e="${id}"]`); if (!el) return;
    deg[id] = { ...(deg[id] || {}), [alan]: deger };
    if (alan === 'src') {
      if (el.tagName === 'SOURCE') { el.setAttribute('srcset', deger); deg[id] = { ...deg[id], srcset: deger }; delete deg[id].src; }
      else { el.removeAttribute('srcset'); el.setAttribute('src', deger); if (el.tagName === 'VIDEO' || el.tagName === 'AUDIO') { el.load(); el.play && el.muted && el.play().catch(() => {}); } }
      const pic = el.closest('picture'); if (pic) { const img = pic.querySelector('img'); if (img) { const s = img.getAttribute('src'); img.setAttribute('src', ''); img.setAttribute('src', s); } }
    } else el.setAttribute(alan, deger);
    bildir();
  }
  function metinAyarla(id, html) {
    const el = document.querySelector(`[data-e="${id}"]`); if (!el) return;
    el.innerHTML = html; deg[id] = { ...(deg[id] || {}), h: html.replace(/<br\s*\/?>\s*$/i, '') }; bildir();
  }
  function geriAl(id) {
    const el = document.querySelector(`[data-e="${id}"]`), k = kaynak[id];
    if (el && k) {
      if (typeof k.h === 'string' && deg[id] && 'h' in deg[id]) el.innerHTML = k.h;
      for (const a of ['src', 'srcset', 'href', 'alt', 'poster']) if (deg[id] && a in deg[id]) { if (k[a] == null) el.removeAttribute(a); else el.setAttribute(a, k[a]); }
    }
    delete deg[id]; bildir(); const s = sec && sec.el; birak(); if (s) sec2(s);
  }
  function komut(k) { document.execCommand(k); if (sec) { const id = sec.el.dataset.e; deg[id] = { ...(deg[id] || {}), h: temizHtml(sec.el) }; bildir(); } }
  function yenidenSec() { if (sec) { const el = sec.el; try { P.sec(bilgi(el)); } catch (_) {} } }

  window.__BSO_DUZENLE = {
    hazir: false,
    sayi: say,
    degisiklikler: () => JSON.parse(JSON.stringify(deg)),
    listeler: () => JSON.parse(JSON.stringify(listeler)),
    sifirla: () => { for (const k in deg) delete deg[k]; },
    ayarla, metinAyarla, geriAl, komut, birak, yenidenSec
  };

  // ---------- kaynak HTML'i oku (betiklerin değiştirmediği hal) ----------
  fetch(location.pathname, { cache: 'no-store' }).then(r => r.text()).then(t => {
    const d = new DOMParser().parseFromString(t, 'text/html');
    d.querySelectorAll('[data-e]').forEach(el => {
      kaynak[el.dataset.e] = { h: el.innerHTML, src: el.getAttribute('src'), srcset: el.getAttribute('srcset'), href: el.getAttribute('href'), alt: el.getAttribute('alt'), poster: el.getAttribute('poster') };
    });
    const re = /\/\*v:([A-Za-z0-9_]+)\*\/([\s\S]*?)\/\*\/v\*\//g; let m;
    while ((m = re.exec(t))) { try { listeler[m[1]] = JSON.parse(m[2]); } catch (_) {} }
  }).catch(() => {}).finally(() => { window.__BSO_DUZENLE.hazir = true; });
})();
