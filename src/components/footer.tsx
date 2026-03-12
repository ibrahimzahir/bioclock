import Link from "next/link";

export function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="border-t py-6 text-center text-sm text-muted-foreground">
      <div className="container flex flex-col items-center justify-between gap-4 md:h-10 md:flex-row">
        <p>© {currentYear} MyStack. All rights reserved.</p>
        <div className="flex gap-4 sm:gap-6">
          <Link href="/about" className="hover:underline underline-offset-4">
            About
          </Link>
          <Link href="/privacy" className="hover:underline underline-offset-4">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:underline underline-offset-4">
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
