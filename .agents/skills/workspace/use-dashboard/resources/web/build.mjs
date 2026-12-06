import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { build, transform } from "esbuild";
import postcss from "postcss";
import tailwindcss from "tailwindcss";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { icons } from "lucide-react";

const [output, iconName] = process.argv.slice(2);

if (!output || !iconName) {
  throw new Error("usage: node build.mjs <output.html> <lucide icon name>");
}

const exportName = iconName.replace(/(^|-)([a-z0-9])/g, (_, __, letter) => letter.toUpperCase());
const icon = Object.prototype.hasOwnProperty.call(icons, exportName) ? icons[exportName] : undefined;

if (!icon) {
  throw new Error(`lucide-react has no icon named ${iconName}`);
}

const bundle = await build({
  entryPoints: ["src/main.tsx"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "chrome100",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  write: false,
});
const source = await readFile("src/index.css", "utf8");
const tailwind = await postcss([tailwindcss({ config: "./tailwind.config.js" })]).process(source, {
  from: "src/index.css",
});
const css = await transform(tailwind.css, { loader: "css", minify: true });
const inlineScript = bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const logo = renderToStaticMarkup(createElement(icon, { x: 4, y: 4, color: "#fafafa" }));
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#18181b"/>${logo}</svg>`;
const page = `<meta name="dashboard-version" content="__DASHBOARD_VERSION__">
<title>__DASHBOARD_TITLE__</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(favicon)}">
<style>${css.code}</style>
<div id="root"></div>
<script type="application/json" id="dashboard-data">__DASHBOARD_DATA__</script>
<script>${inlineScript}</script>
`;

await mkdir(path.dirname(path.resolve(output)), { recursive: true });
await writeFile(output, page);
