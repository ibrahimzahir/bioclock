import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { AdSense } from "@/components/adsense";

import { ThemeProvider } from "@/components/theme-provider";
import { Footer } from "@/components/footer";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "MyStack. - Curated Dev Setups",
    template: "%s | MyStack."
  },
  description: "Curated collection of the best hardware, software, and tools for developers and creators. Validated by shipping.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "MyStack.",
    title: "MyStack. - Curated Dev Setups",
    description: "Curated collection of the best hardware, software, and tools for developers and creators.",
    images: [
      {
        url: "/og-image.png", // We should create this route or asset later
        width: 1200,
        height: 630,
        alt: "MyStack. Preview"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "MyStack. - Curated Dev Setups",
    description: "Curated collection of the best hardware, software, and tools for developers.",
    creator: "@ibrahimzahir" // Replace with actual handle
  },
  alternates: {
    canonical: "./",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    }
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >

          <main className="flex-1">
            {children}
          </main>
          <Footer />
          <Toaster />
        </ThemeProvider>
        
        {/* Google AdSense Script */}
        <AdSense />
      </body>
    </html>
  );
}
