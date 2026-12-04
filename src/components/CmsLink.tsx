import React from "react";
import { isExternal, safeHref, splitHref } from "../cms/text";
import { linkProps } from "../router";

/* A link whose target comes from the CMS: in-site paths ("/about",
   "/work#index") route with the page curtain; web and mail links open
   normally (web links in a new tab). */
export const CmsLink: React.FC<
  { href: string; children: React.ReactNode } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">
> = ({ href: rawHref, children, ...rest }) => {
  const href = safeHref(rawHref);
  if (href === "#") return <a href="#" onClick={(e) => e.preventDefault()} {...rest}>{children}</a>;
  if (isExternal(href)) {
    const web = /^https?:/i.test(href);
    return (
      <a href={href} {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  const { page, targetId } = splitHref(href);
  return (
    <a {...linkProps(page, targetId)} {...rest}>
      {children}
    </a>
  );
};
