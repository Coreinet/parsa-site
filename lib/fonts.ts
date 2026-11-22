import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import localFont from 'next/font/local';

/**
 * Every font file ships with the project (the `geist` package and app/font), so a build never
 * has to reach a font service: the production server cannot connect to Google Fonts.
 * The Latin files include Latin Extended, which covers Turkish (ğ, ş, ı, İ).
 */
export const serif = localFont({
  src: [
    { path: '../app/font/InstrumentSerif-Regular.ttf', weight: '400', style: 'normal' },
    { path: '../app/font/InstrumentSerif-Italic.ttf', weight: '400', style: 'italic' }
  ],
  variable: '--font-instrument',
  display: 'swap'
});

/**
 * Persian: IRANYekanX (licensed, files in app/font). The FaNum cut draws 0–9 as Persian digits.
 * Persian pages put it first (see globals.css); it is not preloaded, and English and Turkish
 * pages never download it.
 */
export const persian = localFont({
  src: [
    { path: '../app/font/IRANYekanXFaNum-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../app/font/IRANYekanXFaNum-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../app/font/IRANYekanXFaNum-Bold.woff2', weight: '600 900', style: 'normal' }
  ],
  variable: '--font-yekan',
  display: 'swap',
  preload: false
});

export const fontVariables = `${serif.variable} ${GeistSans.variable} ${GeistMono.variable} ${persian.variable}`;
