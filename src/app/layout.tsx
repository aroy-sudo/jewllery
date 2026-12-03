import type { Metadata, Viewport } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { shadcn } from '@clerk/ui/themes';
import { Playfair, Poppins, Spline_Sans_Mono } from 'next/font/google';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { StorefrontShell } from '@/components/store/StorefrontShell';
import './globals.css';

const playfair = Playfair({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-poppins',
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-spline-mono',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FBF9F6',
};

export const metadata: Metadata = {
  title: {
    default: 'Aurelia — Fine Handcrafted Jewellery',
    template: '%s | Aurelia',
  },
  description:
    'Handcrafted rings, sculptural necklaces, earrings, and bracelets in 18k gold plated, sterling silver, and vermeil finishes.',
  openGraph: {
    title: 'Aurelia — Fine Handcrafted Jewellery',
    description:
      'Handcrafted rings, sculptural necklaces, earrings, and bracelets in 18k gold plated, sterling silver, and vermeil finishes.',
    siteName: 'Aurelia',
    type: 'website',
    locale: 'en_IN',
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      id="top"
      className={`${playfair.variable} ${poppins.variable} ${splineSansMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-dvh flex flex-col bg-light-surface text-light-on-surface font-body selection:bg-light-primary selection:text-light-on-primary">
        <ClerkProvider appearance={{ theme: shadcn }}>
          <MotionProvider>
            <StorefrontShell>{children}</StorefrontShell>
          </MotionProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
