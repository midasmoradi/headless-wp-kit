import type { Metadata } from 'next';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { getSiteLocale, getTextDirection } from '@/lib/site';
import { starterConfig } from '../../starter.config';
import './globals.css';

const locale = getSiteLocale();
const dir = getTextDirection(locale);

export const metadata: Metadata = {
  title: {
    default: starterConfig.name,
    template: `%s | ${starterConfig.name}`,
  },
  description: starterConfig.description,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
