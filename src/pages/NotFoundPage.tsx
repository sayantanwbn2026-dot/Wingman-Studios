import React from "react";
import { PageCover, TYPE } from "../components/page/kit";
import { WingMark } from "../components/WingMark";
import { Stagger, StaggerItem } from "../motion/primitives";
import { linkProps } from "../router";

const WAYS = [
  { to: "/", label: "Home", text: "Start from the top" },
  { to: "/work", label: "Work", text: "Four case studies" },
  { to: "/contact", label: "Contact", text: "Tell us what you were looking for" },
];

/* 404: say what happened, offer the three likeliest next steps. */
export const NotFoundPage: React.FC = () => (
  <main id="main-content" className="w-full">
    <PageCover label="404" context={["Page not found"]} title="This page" muted="flew off." lead="The link may be old or mistyped. These will get you back on course.">
      <div className="editorial-gutter grid grid-cols-1 gap-3 pb-24 min-[810px]:grid-cols-12">
        <div className="hidden min-[810px]:col-span-4 min-[810px]:block">
          <WingMark unfold className="w-[60%] max-w-[220px] text-[#2A2926]" />
        </div>
        <Stagger step={0.07} className="border-t border-[#DEDAD3] min-[810px]:col-span-8">
          {WAYS.map((w) => (
            <StaggerItem key={w.to}>
              <a
                {...linkProps(w.to)}
                className="group flex items-baseline justify-between gap-4 border-b border-[#DEDAD3] py-6 text-[#2A2926] transition-colors duration-500 hover:bg-[#ECE9E3]"
              >
                <span className={`${TYPE.item} transition-transform duration-500 group-hover:translate-x-2`}>{w.label}</span>
                <span className="type-small text-[#6E6B64]">{w.text} →</span>
              </a>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </PageCover>
  </main>
);
