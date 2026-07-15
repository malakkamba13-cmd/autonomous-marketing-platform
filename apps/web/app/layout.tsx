import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SessionProvider } from "next-auth/react";

export const metadata: Metadata = {
  title: "AMP Roofing",
  description:
    "Licensed, bonded, and insured roofing for homes and businesses. Free estimates and a 25-year workmanship warranty.",
};

// Explicit viewport so the page scales correctly on every device. Without this
// the layout can render at the wrong scale on narrow/embedded viewports.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b111c",
};

// Set the theme class before paint to avoid a flash of the wrong theme.
const themeScript = `(function(){try{var t=localStorage.getItem('amp-theme');var m=window.matchMedia('(prefers-color-scheme: dark)').matches;var d=t==='dark'||(!t&&m);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-canvas text-ink antialiased">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
