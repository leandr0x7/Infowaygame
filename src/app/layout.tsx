import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Geist, Geist_Mono, Lilita_One } from "next/font/google";
import { SoundsProvider } from "@/contexts/SoundsContext";
import { AuthRecoveryRedirect } from "@/components/auth/AuthRecoveryRedirect";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/** Fonte de título de jogo (Arena, modos). */
const fonteJogo = Lilita_One({
  variable: "--font-game",
  weight: "400",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "InfoPlay — Aprenda Informática",
  applicationName: "InfoPlay",
  description:
    "Plataforma gamificada de ensino de informática para alunos da escola",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "InfoPlay",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32", type: "image/x-icon" },
      { url: "/favicon.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#12122b" },
    { media: "(prefers-color-scheme: dark)", color: "#12122b" },
  ],
  viewportFit: "cover",
  /* Keep fixed chrome stable when the virtual keyboard opens on mobile */
  interactiveWidget: "overlays-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} ${fonteJogo.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="flex min-h-svh flex-col bg-background text-foreground"
        style={{ backgroundColor: "var(--background, #12122b)" }}
      >
        {/* Tema do curso antes da primeira pintura (sem piscar a cor da Informática). */}
        <Script id="tema-curso" strategy="beforeInteractive">
          {"try{var c=localStorage.getItem('infoplay-curso');if(c)document.documentElement.dataset.curso=c}catch(e){}"}
        </Script>
        <SoundsProvider>
          <AuthRecoveryRedirect />
          {children}
        </SoundsProvider>
      </body>
    </html>
  );
}
