// Runs after both builds. Saves the HTML of every React page, and the content
// files, where api/site.php can read them.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { render } from "../dist-ssr/entry-server.js";

const from = new URL("../src/data/site/", import.meta.url);
const to = new URL("../dist/api/site/", import.meta.url);
mkdirSync(to, { recursive: true });
for (const name of ["pages", "categories", "localities", "articles", "home-faqs"])
  copyFileSync(new URL(`${name}.json`, from), new URL(`${name}.json`, to));

const rendered = { shell: render("/server-page") };
const pages = JSON.parse(readFileSync(new URL("pages.json", from), "utf8"));
for (const path of Object.keys(pages)) rendered[path] = render(path);

for (const [path, html] of Object.entries(rendered))
  if ((path === "shell") !== html.includes("@@MAIN@@") || !html.includes("</main>"))
    throw new Error(`${path} did not render as expected`);

writeFileSync(new URL("rendered.json", to), JSON.stringify(rendered));
console.log(`Rendered ${Object.keys(pages).length} pages`);
