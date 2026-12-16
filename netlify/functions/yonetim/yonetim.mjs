import { getStore } from '@netlify/blobs';
import { api } from './cekirdek.mjs';

export default async (req, context) => {
  const store = getStore({ name: 'bso-icerik', consistency: 'strong' });
  const medyaStore = getStore({ name: 'bso-medya', consistency: 'strong' });
  return api(req, store, medyaStore, context.params.islem);
};

export const config = { path: '/api/yonetim/:islem' };
