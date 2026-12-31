import { ArrowUpRight } from "lucide-react";
import React, { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/ui/magnetic";
import { VelocityMarquee } from "@/components/ui/velocity-marquee";
import { useContent } from "../cms/content";
import { isExternal, paren } from "../cms/text";
import { Reveal, ScrubLayer } from "../motion/primitives";
import { navigate } from "../router";

const ARRIVING = ["start end", "end end"] as const;

/* Closing chapter before the footer: a marquee of what we do that runs with the
   reader's scroll (faster as they scroll, reversing when they scroll back), then
   the one question the whole page has been building to. */
export const ContactCta: React.FC = () => {
  const { cta, settings, ui } = useContent();
  const DISCIPLINES = cta.marquee;
  const STUDIO_EMAIL = settings.email;
  const ref = useRef<HTMLElement | null>(null);

  return (
    <section
      ref={ref}
      id="contact-cta"
      aria-labelledby="cta-heading"
      className="relative w-full overflow-hidden bg-[#1C1B19] pb-20 pt-16 text-[#F5F3EF] min-[810px]:pb-28 min-[810px]:pt-24"
    >
      <VelocityMarquee className="border-y border-[#F5F3EF]/10 py-5 min-[810px]:py-7">
        {DISCIPLINES.map((d, i) => (
          <span key={d + i} className="flex items-center">
            <span className="px-6 text-[clamp(40px,7vw,112px)] font-light leading-none tracking-[-0.05em] min-[810px]:px-10">
              {d}
            </span>
            <span aria-hidden="true" className="text-[clamp(20px,3vw,44px)] text-[#8E9A8B]">
              ✳
            </span>
          </span>
        ))}
      </VelocityMarquee>

      <div className="editorial-gutter grid grid-cols-1 gap-10 pt-16 min-[810px]:grid-cols-12 min-[810px]:gap-3 min-[810px]:pt-24">
        <Reveal className="min-[810px]:col-span-4">
          <p className="type-micro text-[#8E9A8B]">{paren(cta.label)}</p>
        </Reveal>

        <div className="min-[810px]:col-span-8 flex flex-col items-start gap-10">
          {/* The headline and its buttons travel together, so the buttons
              never sit over the second line while the section arrives. */}
          <ScrubLayer target={ref} offset={ARRIVING} spring={{ stiffness: 200, damping: 36 }} y={[60, 0]} className="flex flex-col items-start gap-10">
          <h2
            id="cta-heading"
            className="max-w-[18ch] text-balance text-[clamp(40px,6vw,96px)] leading-[0.95] tracking-[-0.045em]"
          >
            {/* The answer on its own line, never split after its first word. */}
            {cta.title} <span className="block text-[#8E9A8B]">{cta.muted}</span>
          </h2>

          <Reveal delay={0.1} className="flex flex-wrap items-center gap-4">
            <Magnetic>
              <Button
                variant="inverse"
                size="lg"
                data-cursor-label={ui.cursor.talk}
                onClick={() => (isExternal(cta.button.href) ? window.open(cta.button.href, "_blank") : navigate(cta.button.href))}
              >
                {cta.button.label}
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-500 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </Button>
            </Magnetic>
            {cta.showEmail ? <Magnetic strength={0.2}>
              <a
                href={`mailto:${STUDIO_EMAIL}`}
                className="group/btn relative inline-flex h-14 items-center overflow-hidden border border-[#F5F3EF]/30 px-8 type-micro uppercase tracking-[0.08em] text-[#F5F3EF] transition-colors duration-500 hover:text-[#1C1B19] min-[810px]:h-16 min-[810px]:px-10 before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-[#F5F3EF] before:transition-transform before:duration-500 before:ease-[cubic-bezier(0.22,1,0.36,1)] hover:before:scale-y-100 isolate"
              >
                {STUDIO_EMAIL}
              </a>
            </Magnetic> : null}
          </Reveal>
          </ScrubLayer>

          {cta.note ? (
            <Reveal delay={0.16}>
              <p className="type-small max-w-[44ch] text-[#F5F3EF]/60">{cta.note}</p>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
};
