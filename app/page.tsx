import Link from "next/link";
import { RsvpSection } from "@/components/rsvp-section";
export default function Home() {
  return <main>
    <section className="relative bg-[#fbf7f0] px-6 py-24 text-center text-[#30391f]">
      <img src="/images/botanical.svg" alt="" className="mx-auto mb-5 h-12 w-12"/>
      <p className="text-xs uppercase tracking-[0.28em]">Wedding App Portfolio Demo</p>
      <h1 className="mx-auto mt-4 max-w-3xl text-5xl sm:text-7xl">Alex &amp; Jamie</h1>
      <p className="mx-auto mt-5 max-w-lg text-lg">Try a fictional invitation, reply for a household, then find the highlighted seats on the reception map.</p>
      <p className="mx-auto mt-3 w-fit rounded-full border border-[#c8c5a8] px-4 py-2">Demo invitation code: <strong>DEMO01</strong></p>
      <p className="mx-auto mt-3 max-w-md text-sm">This demo does not save RSVPs. Please do not enter any real personal information.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <a href="#rsvp" className="rounded-full bg-[#4f5a2f] px-5 py-2 text-white">Try RSVP</a>
        <Link href="/seating" className="rounded-full border border-[#4f5a2f] px-5 py-2">Find a seat</Link>
      </div>
    </section>
    <RsvpSection />
  </main>;
}
