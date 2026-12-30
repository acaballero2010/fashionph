import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JOURNAL_ENTRIES } from "@/data/catalog";
import { Button } from "@/components/ui/button";

export default function JournalPage() {
  return (
    <div className="pt-16 min-h-screen bg-white">
      <section className="border-b border-[#E5E5E0] bg-[#F7F6F3]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-14 sm:py-20">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6B66]">
            ATELIER NŌR — EDITORIAL ARCHIVE
          </p>
          <h1 className="mt-3 text-display-hero text-[#111110]">The Journal</h1>
          <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#6B6B66]">
            Field notes on provenance, textile engineering, and architectural
            restraint from our partner mills and studios.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-4 sm:px-8 py-16 space-y-24">
        {JOURNAL_ENTRIES.map((story) => (
          <article
            key={story.id}
            id={story.id}
            className="scroll-mt-24 border-b border-[#E5E5E0] pb-16 last:border-b-0"
          >
            <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-[#6B6B66]">
              <span>{story.issue}</span>
              <span aria-hidden="true">/</span>
              <span>{story.category}</span>
              <span aria-hidden="true">/</span>
              <span>{story.date}</span>
              <span aria-hidden="true">/</span>
              <span>{story.readTime}</span>
            </div>

            <h2 className="mt-3 text-display-section text-[#111110]">
              {story.title}
            </h2>

            <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden bg-[#F1F0EC]">
              <Image
                src={story.image}
                alt={story.title}
                fill
                sizes="(max-width: 1100px) 100vw, 1100px"
                className="object-cover"
              />
            </div>

            <div className="mt-8 max-w-2xl space-y-5 text-base leading-relaxed text-[#6B6B66]">
              <p className="text-[#111110] font-normal">{story.excerpt}</p>
              {story.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </article>
        ))}

        <div className="flex justify-center pt-4">
          <Button variant="outline" size="lg" asChild>
            <Link href="/shop">
              <span>Explore Collection 04</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
