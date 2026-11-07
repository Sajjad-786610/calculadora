// /llms.txt — a plain-text summary of the site for AI assistants and answer
// engines (proposed standard: https://llmstxt.org). Generated from the
// calculator registry, so it never lists a page that does not exist.
import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { calcUrl, liveCalculators } from '../data/calculators';

export const GET: APIRoute = () => {
  const lines = [
    `# ${site.name}`,
    '',
    '> Calculadoras online gratuitas en español de España. Cada página explica su fórmula con un ejemplo. Los cálculos se hacen en el navegador; no se recogen datos personales.',
    '',
    '## Calculadoras',
    '',
    ...liveCalculators().map((c) => `- [${c.name}](${site.url}${calcUrl(c)}): ${c.summary}`),
    '',
    '## Información',
    '',
    `- [Sobre ${site.name}](${site.url}/acerca-de/): cómo se hacen y se comprueban los cálculos, y qué fuentes se usan.`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
