// Central site settings. Change the brand name, domain or language here only.
export const site = {
  /** Working brand name (temporary). */
  name: 'Calculadora',
  /** Final domain is TBD. Used for canonical URLs and the sitemap. */
  url: 'https://calculadora.es',
  /** BCP 47 locale used for number formatting and <html lang>. */
  locale: 'es-ES',
  /** Open Graph locale format. */
  ogLocale: 'es_ES',
  /** Pages that must not be indexed yet (legal text pending). */
  noindexPaths: ['/aviso-legal/', '/privacidad/', '/cookies/'],
  /** Prefix for browser storage keys. */
  storagePrefix: 'calculadora',
} as const;
