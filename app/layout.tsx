import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font",
});

export const metadata: Metadata = {
  title: "Kegiatanku — Catatan kegiatan harian",
  description: "Aplikasi to-do list untuk mencatat dan mengatur kegiatan sehari-hari.",
  appleWebApp: { capable: true, title: "Kegiatanku", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F2F1F9" },
    { media: "(prefers-color-scheme: dark)", color: "#100E1F" },
  ],
};

// Pasang tema sebelum halaman tampil agar tidak "berkedip"
const themeScript = `try{var s=JSON.parse(localStorage.getItem('kegiatanku.settings.v1')||'null');var t=s&&s.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={font.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div className="bg-blobs" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        {children}
      </body>
    </html>
  );
}
