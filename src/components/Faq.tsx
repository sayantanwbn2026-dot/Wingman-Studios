import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useContent } from "../cms/content";
import { CmsLink } from "./CmsLink";
import { Reveal, Stagger, StaggerItem } from "../motion/primitives";
import { RollingText } from "./RollingText";
import { paren } from "../cms/text";

/* FAQ: the questions people ask on the first call, answered before they ask. */
export const Faq: React.FC = () => {
  const { home, faqs } = useContent();
  const fh = home.faq;
  const FAQS = faqs.items;

  return (
    <section id="faq" aria-labelledby="faq-heading" className="section-pb editorial-gutter w-full bg-[#F5F3EF]">
      <div className="grid grid-cols-1 gap-10 min-[810px]:grid-cols-12 min-[810px]:gap-3">
        <Reveal className="min-[810px]:col-span-4 flex flex-col gap-6 min-[810px]:sticky min-[810px]:top-28 min-[810px]:self-start">
          <h2 id="faq-heading" className="type-micro text-[#52694F]">
            {paren(fh.label)}
          </h2>
          <p className="type-lead max-w-[14ch] text-[#2A2926]">{fh.title}</p>
          <CmsLink href={fh.link.href} className="type-small inline-flex min-h-[44px] items-center text-[#6E6B64] hover:text-[#2A2926]">
            <RollingText>{fh.link.label}</RollingText>
          </CmsLink>
        </Reveal>

        <div className="min-[810px]:col-span-8">
          <Accordion type="single" collapsible defaultValue="item-0" className="border-t border-[#DEDAD3]">
            <Stagger step={0.06}>
              {FAQS.map((faq, i) => (
                <StaggerItem key={i + faq.question} y={10}>
                  <AccordionItem value={`item-${i}`}>
                    <AccordionTrigger index={String(i + 1).padStart(2, "0")}>{faq.question}</AccordionTrigger>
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
