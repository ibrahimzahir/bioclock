"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

export function AdSense() {
  const pathname = usePathname();

  // Define paths where AdSense SHOULD be allowed to load (content-rich pages)
  // We only want ads on specific content-heavy article pages (/projects/[slug])
  // But explicitly exclude index pages like /projects or /
  const isArticlePage = pathname?.startsWith("/projects/") && pathname !== "/projects";
  const isAllowed = isArticlePage;

  if (!isAllowed) {
    return null;
  }

  return (
    <>
      {process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID && (
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}
    </>
  );
}
