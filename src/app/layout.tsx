import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Plus_Jakarta_Sans, Amiri } from "next/font/google";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B0A09",
};

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://levania-parfums.com"),
  title: "LÉVANIA — Haute Parfumerie & Extraits de Parfum",
  description:
    "Extraits de parfum façonnés à Nabeul, Tunisie. Flacons en verre cristallin, écrins cylindriques vert olive, diagnostic olfactif sur mesure et certificat d'authenticité QR.",
  keywords: [
    "LÉVANIA",
    "Lévania Parfums",
    "Haute Parfumerie",
    "Extrait de Parfum",
    "Tunisie",
    "Nabeul",
    "Parfum de Luxe",
  ],
  openGraph: {
    title: "LÉVANIA — Haute Parfumerie",
    description: "L'architecture du sillage. Extraits sculptés en Tunisie.",
    images: ["/brand/campaign-hero-bottle.jpg"],
    type: "website",
  },
};

import { AppProviders } from "@/context/Providers";
import { AiConciergeModal } from "@/components/chat/AiConciergeModal";
import { GlobalEventOverlay } from "@/components/effects/GlobalEventOverlay";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${bodoni.variable} ${sans.variable} ${amiri.variable} dark h-full antialiased`}
      data-theme="dark"
    >
      <head>
        <meta name="color-scheme" content="dark light" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('levania_theme');if(s==='light'){document.documentElement.classList.remove('dark');document.documentElement.setAttribute('data-theme','light');document.documentElement.style.colorScheme='light';}else{document.documentElement.classList.add('dark');document.documentElement.setAttribute('data-theme','dark');document.documentElement.style.colorScheme='dark';}var l=localStorage.getItem('levania_lang');if(l==='ar'){document.documentElement.lang='ar';document.documentElement.dir='rtl';document.documentElement.classList.add('rtl');}else if(l==='en'){document.documentElement.lang='en';document.documentElement.dir='ltr';document.documentElement.classList.remove('rtl');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] font-sans selection:bg-[#6A1D2E] selection:text-[#F4F0E8] transition-colors duration-300 atelier-grain">
        <AppProviders>
          <SmoothScrollProvider>
            <div id="levania-scroll-progress" className="scroll-progress-bar" aria-hidden="true" />
            <GlobalEventOverlay />
            {children}
            <AiConciergeModal />
          </SmoothScrollProvider>
        </AppProviders>
      </body>
    </html>
  );
}
