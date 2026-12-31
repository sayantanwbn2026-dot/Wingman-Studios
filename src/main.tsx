import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { ContentProvider } from "./cms/content";
import { installImageFallback } from "./cms/images";
import { TOUCH } from "./motion/device";
import { loadWheelScroll } from "./motion/useSmoothScroll";
import { kindOf, loadPage } from "./pages";

installImageFallback();

const start = () =>
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ContentProvider>
        <App />
      </ContentProvider>
    </StrictMode>
  );

// The page itself first, so the first thing drawn is the whole page. If its
// file fails to arrive, start anyway: the app keeps trying for it.
Promise.all([loadPage(kindOf(window.location.pathname)), TOUCH ? null : loadWheelScroll().catch(() => undefined)]).then(start, start);
