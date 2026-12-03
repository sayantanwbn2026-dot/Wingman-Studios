import React from "react";
import { useContent } from "../cms/content";
import { CmsLink } from "../components/CmsLink";
import { PageCover, TYPE } from "../components/page/kit";
import { WingMark } from "../components/WingMark";
import { Stagger, StaggerItem } from "../motion/primitives";

/* 404: say what happened, offer the likeliest next steps. */
export const NotFoundPage: React.FC = () => {
  const nf = useContent().notFound;
  return (
    <main id="main-content" className="w-full">
      <PageCover label={nf.label} context={nf.context} title={nf.title} muted={nf.muted} lead={nf.lead}>
        <div className="editorial-gutter grid grid-cols-1 gap-3 pb-24 min-[810px]:grid-cols-12">
          <div className="hidden min-[810px]:col-span-4 min-[810px]:block">
            <WingMark unfold className="w-[60%] max-w-[220px] text-[#2A2926]" />
          </div>
          <Stagger step={0.07} className="border-t border-[#DEDAD3] min-[810px]:col-span-8">
            {nf.links.map((w, i) => (
              <StaggerItem key={i + w.href}>
                <CmsLink
                  href={w.href}
                  className="group flex items-baseline justify-between gap-4 border-b border-[#DEDAD3] py-6 text-[#2A2926] transition-colors duration-500 hover:bg-[#ECE9E3]"
                >
                  <span className={`${TYPE.item} transition-transform duration-500 group-hover:translate-x-2`}>{w.label}</span>
                  <span className="type-small text-[#6E6B64]">{w.text} →</span>
                </CmsLink>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </PageCover>
    </main>
  );
};
