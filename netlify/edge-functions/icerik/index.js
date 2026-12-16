import { getStore } from '@netlify/blobs';
import { uygula, sayfaAdi } from './uygula.js';

// Her HTML isteğinde, yönetim panelinde kaydedilen değişiklikleri sayfaya işler.
export default async (req, context) => {
  const res = await context.next();
  const tur = res.headers.get('content-type') || '';
  if (!tur.includes('text/html') || res.status !== 200) return res;
  let veri = null;
  try {
    veri = await getStore({ name: 'bso-icerik', consistency: 'strong' }).get('sayfa/' + sayfaAdi(new URL(req.url).pathname), { type: 'json' });
  } catch (_) { /* depo okunamazsa sayfa orijinal haliyle gösterilir */ }
  const headers = new Headers(res.headers);
  headers.set('cache-control', 'public, max-age=0, must-revalidate');
  headers.delete('etag'); headers.delete('content-length');
  if (!veri) return new Response(res.body, { status: 200, headers });
  return new Response(uygula(await res.text(), veri), { status: 200, headers });
};

export const config = {
  path: '/*',
  excludedPath: ['/api/*', '/medya/*', '/fonts/*', '/vendor/*', '/media/*', '/yorumlar/*', '/kitaplar/*', '/imza/*', '/enstruman/*', '/*.js', '/*.css', '/*.jpg', '/*.png', '/*.webp', '/*.ico', '/*.txt', '/*.webmanifest', '/admin.html']
};
