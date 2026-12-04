import React from "react";
import { useContent } from "../cms/content";
import { useInViewReveal } from "../hooks/useStudioUtils";
import { Reveal, Stagger, StaggerItem } from "../motion/primitives";
import { paren } from "../cms/text";

export const Clients: React.FC = () => {
  const { ref } = useInViewReveal<HTMLElement>(0.12);
  const { home, clients } = useContent();

  return (
    <section
      id="selected-clients"
      ref={ref}
      aria-labelledby="clients-heading"
      className="section-py editorial-gutter w-full bg-[#F5F3EF]"
    >
      <div className="flex flex-col gap-8 w-full">
        <Reveal as="h2" y={8} duration={0.6}>
          <span id="clients-heading" className="type-micro text-[#6E6B64]">
            {paren(home.clients.label)}
          </span>
        </Reveal>

        <Stagger
          step={0.045}
          className="grid grid-cols-2 min-[810px]:grid-cols-4 border-t border-[#DEDAD3] gap-x-3"
        >
          {clients.items.map((c, i) => (
            <StaggerItem
              key={i + c.name}
              y={10}
              className="border-b border-[#DEDAD3] py-6 min-[810px]:py-7 flex items-center"
            >
              <p className="type-micro text-[#2A2926] tracking-[0.04em]">
                {c.name}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
};
