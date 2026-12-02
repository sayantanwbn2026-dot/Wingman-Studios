import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQS } from "../data/studioData";
import { scrollToSection, useReducedMotion } from "../hooks/useStudioUtils";
import { Reveal, Stagger, StaggerItem } from "../motion/primitives";
import { RollingText } from "./RollingText";

/* FAQ: the questions people ask on the first call, answered before they ask. */
export const Faq: React.FC = () => {
  const reducedMotion = useReducedMotion();

  return (
    <section id="faq" aria-labelledby="faq-heading" className="section-py editorial-gutter w-full bg-[#F5F3EF]">
      <div className="grid grid-cols-1 gap-10 min-[810px]:grid-cols-12 min-[810px]:gap-3">
        <Reveal className="min-[810px]:col-span-4 flex flex-col gap-6 min-[810px]:sticky min-[810px]:top-28 min-[810px]:self-start">
          <h2 id="faq-heading" className="type-micro text-[#6E6B64]">
            (Questions)
          </h2>
          <p className="type-lead max-w-[14ch] text-[#2A2926]">Before you ask.</p>
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("contact-footer", reducedMotion);
            }}
            className="type-small inline-flex min-h-[36px] items-center text-[#6E6B64] hover:text-[#2A2926]"
          >
            <RollingText>Something else? Ask us →</RollingText>
          </a>
        </Reveal>

        <div className="min-[810px]:col-span-8">
          <Accordion type="single" collapsible defaultValue="item-0" className="border-t border-[#DEDAD3]">
            <Stagger step={0.06}>
              {FAQS.map((faq, i) => (
                <StaggerItem key={faq.question} y={10}>
                  <AccordionItem value={`item-${i}`}>
                    <AccordionTrigger index={`0${i + 1}`}>{faq.question}</AccordionTrigger>
                    <AccordionContent>{faq.answer}</AccordionContent>
                  </AccordionItem>
                </StaggerItem>
              ))}
            </Stagger>
          </Accordion>
        </div>
      </div>
    </section>
  );
};
