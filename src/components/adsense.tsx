"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

export function AdSense() {
  const pathname = usePathname();

  // Define paths where AdSense should be blocked
  // e.g. /admin, /login, /register, etc.
  const blockedPaths = ["/admin", "/login", "/register", "/auth", "/api"];

  // Check if the current path starts with any blocked path
  const isBlocked = blockedPaths.some((path) => pathname?.startsWith(path));

  if (isBlocked) {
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
