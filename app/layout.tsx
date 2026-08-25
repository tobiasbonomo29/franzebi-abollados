import type { Metadata, Viewport } from 'next';
import './globals.css';

const URL_SITIO = process.env.NEXT_PUBLIC_URL_SITIO ?? 'https://franzebi.com.ar';

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  title: 'Abollados | Franzebi Imports',
  description:
    'Perfumes importados originales con fallas de packaging, hasta 30% de descuento. ' +
    'Lattafa, Armaf, Maison Alhambra, Rasasi y mas. Precios minorista y mayorista actualizados.',
  keywords: [
    'perfumes abollados',
    'perfumes importados',
    'perfumes con falla',
    'Lattafa',
    'Armaf',
    'Maison Alhambra',
    'perfumes mayorista Argentina',
  ],
  openGraph: {
    title: 'Abollados | Franzebi Imports',
    description:
      'Perfumes importados originales con fallas de packaging, hasta 30% de descuento. ' +
      'Lista actualizada con precios minorista y mayorista.',
    type: 'website',
    locale: 'es_AR',
    siteName: 'Franzebi Imports',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Abollados | Franzebi Imports',
    description: 'Perfumes importados con falla de packaging, hasta 30% off.',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0d0d0f',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
