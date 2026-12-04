import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
export const metadata: Metadata = {
  title: "Wedding App Demo", description: "A portfolio demo with fictional invitations, RSVPs, seating, and a local photo booth."
};
export default function RootLayout({children}: {children:React.ReactNode}) {
  return <html lang="en"><body>
    <nav aria-label="Demo navigation" className="flex flex-wrap items-center justify-center gap-5 border-b border-[#c8c5a8] bg-[#fbf7f0] px-4 py-4 text-sm text-[#30391f]">
      <Link href="/" className="font-semibold">Wedding App Demo</Link><Link href="/#rsvp">RSVP</Link>
      <Link href="/seating">Seating</Link><Link href="/photos">Photo booth</Link>
    </nav>{children}
  </body></html>;
}
