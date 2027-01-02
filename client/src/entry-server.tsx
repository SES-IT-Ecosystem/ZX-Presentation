import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";

/** HTML of one page. Used only while building, by scripts/prerender.mjs. */
export const render = (path: string): string =>
  renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>
  );
