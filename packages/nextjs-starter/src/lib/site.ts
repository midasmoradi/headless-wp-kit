const rtlLocales = new Set(['fa', 'ar', 'he', 'ur']);

export function getSiteLocale(): string {
  return process.env.NEXT_PUBLIC_SITE_LOCALE ?? 'en';
}

export function getTextDirection(locale = getSiteLocale()): 'rtl' | 'ltr' {
  return rtlLocales.has(locale) ? 'rtl' : 'ltr';
}
