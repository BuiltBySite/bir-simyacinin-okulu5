import { getStore } from '@netlify/blobs';
import { medya } from './yonetim/cekirdek.mjs';

export default async (req, context) => medya(req, getStore({ name: 'bso-medya' }), context.params.anahtar);

export const config = { path: '/medya/:anahtar' };
