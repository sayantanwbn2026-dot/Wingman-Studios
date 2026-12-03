import { useSyncExternalStore } from "react";

/* The CMS lives at /admin and moves between screens with the hash
   (/admin#/projects/…), so it needs no server routing of its own. */
const read = () => window.location.hash.replace(/^#/, "") || "/";

export const useRoute = () =>
  useSyncExternalStore(
    (l) => {
      window.addEventListener("hashchange", l);
      return () => window.removeEventListener("hashchange", l);
    },
    read,
    () => "/"
  );

export const go = (to: string) => {
  window.location.hash = to;
};
