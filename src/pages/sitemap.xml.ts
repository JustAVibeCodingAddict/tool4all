// Mapa do site para buscadores: início, privacidade, categorias e ferramentas (páginas técnicas de teste ficam de fora).
import type { APIRoute } from 'astro';
import { tools, categories } from '../data/tools';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/privacidade/', '/licencas/', ...categories.map((c) => `/categoria/${c.id}/`), ...tools.map((t) => `/${t.id}/`)];
  const urls = paths.map((p) => `<url><loc>${new URL(p, site).href}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } });
};
