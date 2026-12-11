import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['en', 'pt', 'es', 'fr', 'it', 'de', 'hu', 'el', 'tr', 'pl', 'ro', 'nl', 'hi', 'ur', 'et'],
  defaultLocale: 'en',
  localePrefix: 'as-needed'
});

/** Locales written right to left: the page gets dir="rtl". */
export const RTL_LOCALES: ReadonlySet<string> = new Set(['ur']);

export const { Link, redirect, usePathname, useRouter } = createNavigation(routing);
