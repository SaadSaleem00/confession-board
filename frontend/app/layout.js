import { Barlow_Semi_Condensed, Caveat_Brush, Permanent_Marker, Reenie_Beanie, Shadows_Into_Light_Two } from 'next/font/google';
import './globals.css';
import SessionProvider from '../components/SessionProvider';
import SiteFooter from '../components/SiteFooter';
import SiteHeader from '../components/SiteHeader';

// Signs are set in Barlow, which is based on California road signs. Every
// other face is somebody's handwriting.
const sign = Barlow_Semi_Condensed({ variable: '--font-sign', subsets: ['latin'], weight: ['500', '600', '700'] });
const biro = Reenie_Beanie({ variable: '--font-biro', subsets: ['latin'], weight: '400' });
const marker = Permanent_Marker({ variable: '--font-marker', subsets: ['latin'], weight: '400' });
const lipstick = Caveat_Brush({ variable: '--font-lipstick', subsets: ['latin'], weight: '400' });
const pencil = Shadows_Into_Light_Two({ variable: '--font-pencil', subsets: ['latin'], weight: '400' });
const fonts = [sign, biro, marker, lipstick, pencil].map((font) => font.variable).join(' ');

export const metadata = {
  title: { default: 'Confession Board', template: '%s | Confession Board' },
  description: 'A wall where anyone can write a confession without signing it.',
};

// Applies the visitor's saved wall before the first paint, so the colour never
// flashes. This is a fixed string with no user input in it.
const applySavedWall = `try{for(var k of['wall','lettering']){var v=localStorage.getItem(k);if(/^[a-z]+$/.test(v))document.documentElement.dataset[k]=v}}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={fonts} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applySavedWall }} />
      </head>
      <body>
        <SessionProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </SessionProvider>
      </body>
    </html>
  );
}
