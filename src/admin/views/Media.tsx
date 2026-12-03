import React from "react";
import { MediaGrid } from "../fields/MediaPicker";

/* Everything uploaded to the site, in one place. */
export const Media: React.FC = () => (
  <div className="mx-auto w-full max-w-[1100px] px-5 pb-24 pt-8 min-[1024px]:px-8">
    <div className="flex flex-col gap-1 border-b border-[#DEDAD3] pb-6">
      <span className="type-micro text-[#6E6B64]">Library</span>
      <h1 className="text-[28px] leading-tight tracking-[-0.02em] text-[#2A2926]">Media</h1>
      <p className="type-body max-w-[60ch] text-[#6E6B64]">
        Images and video for the site. Upload here, or straight from any image field. Copy a file's link to use it anywhere.
      </p>
    </div>
    <div className="pt-6">
      <MediaGrid accept="any" />
    </div>
  </div>
);
