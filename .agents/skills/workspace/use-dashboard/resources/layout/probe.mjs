import { chromium } from "playwright-core";

const [page_file, output_dir, widths_json, scripts_json] = process.argv.slice(2);
const widths = JSON.parse(widths_json);
const scripts = JSON.parse(scripts_json ?? "{}");
const LINE_SLACK = 1.35;
const SPREAD = 2.5;
const WIDE = 1024;
const SHOT_HEIGHT = 8000;

function probe({ lineSlack, spread, wide }) {
  const problems = [];
  const describe = (element) => {
    const card = element.closest("[data-section-title]") ?? element.closest(".rounded-xl");
    const heading = card?.querySelector("h3, button")?.textContent?.trim().slice(0, 60) ?? "page";
    const text = (element.innerText ?? element.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 60);

    return `${heading} › "${text}"`;
  };
  const lineHeight = (element) => {
    const style = getComputedStyle(element);
    const value = parseFloat(style.lineHeight);

    return Number.isFinite(value) ? value : parseFloat(style.fontSize) * 1.2;
  };
  const scrolls = (element) => {
    const overflow = getComputedStyle(element).overflowX;

    return element.hasAttribute("data-keep-scroll") || overflow === "auto" || overflow === "scroll";
  };
  const insideScroller = (element) => {
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      if (scrolls(parent)) return true;
    }

    return false;
  };

  for (const pill of document.querySelectorAll("[data-pill], .inline-flex.rounded-md.border")) {
    const box = pill.getBoundingClientRect();

    if (box.width && pill.getClientRects().length > 1) {
      problems.push({ kind: "pill wraps", where: describe(pill) });
    } else if (box.height > lineHeight(pill) * lineSlack + 8) {
      problems.push({ kind: "pill taller than one line", where: describe(pill), height: Math.round(box.height) });
    }

    if (pill.scrollWidth > pill.clientWidth + 1) {
      problems.push({ kind: "pill label cut off", where: describe(pill) });
    }
  }

  for (const element of document.body.querySelectorAll("*")) {
    if (!element.getClientRects().length || element.closest(".sr-only") || element.matches("[data-segment]")) continue;

    const style = getComputedStyle(element);
    const clamped = style.webkitLineClamp !== "none" && style.webkitLineClamp !== "" && element.scrollHeight > element.clientHeight + 1;
    const ellipsed = style.textOverflow === "ellipsis" && element.scrollWidth > element.clientWidth + 1 && !element.closest("nav, aside");

    if (clamped || ellipsed) problems.push({ kind: "text cut off with an ellipsis", where: describe(element) });
  }

  for (const element of document.body.querySelectorAll("*")) {
    if (!element.getClientRects().length || scrolls(element) || element.closest("[data-pill], .sr-only")) continue;
    if (element.matches("[data-segment]") && element.title) {
      if (element.closest(".whitespace-nowrap")) problems.push({ kind: "text shortened in a column sized to its content", where: describe(element) });
      continue;
    }

    if (element.matches("td.whitespace-nowrap")) {
      const range = document.createRange();
      range.selectNodeContents(element);
      const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
      const firstLine = Math.min(...rects.map((rect) => rect.bottom));
      if (rects.some((rect) => rect.top >= firstLine - 1)) problems.push({ kind: "text wraps in a column sized to its content", where: describe(element) });
    }

    const style = getComputedStyle(element);

    if (element.scrollWidth > element.clientWidth + 1 && style.overflowX !== "visible" && !insideScroller(element)) {
      problems.push({ kind: style.textOverflow === "ellipsis" ? "clipped text" : "horizontal overflow", where: describe(element) });
    }
  }

  if (document.documentElement.scrollWidth > window.innerWidth + 1) {
    problems.push({ kind: "horizontal overflow", where: `page is ${document.documentElement.scrollWidth}px wide` });
  }

  const navTabs = [...document.querySelectorAll("header nav > a, header nav > [aria-disabled]")];

  for (const tab of navTabs) {
    const box = tab.getBoundingClientRect();

    if (!box.width || box.left < -1 || box.right > window.innerWidth + 1) {
      problems.push({ kind: "nav tab outside the viewport", where: describe(tab) });
    }
  }

  const tabBox = (tab) => {
    const style = getComputedStyle(tab);
    const box = tab.getBoundingClientRect();

    return [Math.round(box.height), style.borderRadius, style.paddingLeft, style.paddingRight, style.backgroundColor].join(" ");
  };
  const [firstBox] = navTabs.map(tabBox);

  for (const tab of navTabs.filter((tab) => tabBox(tab) !== firstBox)) {
    problems.push({ kind: "nav tab box differs", where: describe(tab), box: tabBox(tab), expected: firstBox });
  }

  const clipper = (element) => {
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      if (scrolls(parent)) return null;
      if (getComputedStyle(parent).overflowX !== "visible") return parent;
    }

    return null;
  };

  for (const inline of document.querySelectorAll("code, a")) {
    if (inline.closest("pre, svg, [data-clamp], .sr-only")) continue;

    const fold = clipper(inline);

    if (!fold) continue;

    const edge = fold.getBoundingClientRect();
    const style = getComputedStyle(fold);
    const right = edge.right - parseFloat(style.borderRightWidth);
    const left = edge.left + parseFloat(style.borderLeftWidth);
    const over = Math.max(0, ...[...inline.getClientRects()].map((line) => Math.max(line.right - right, left - line.left)));

    if (over > 0.5) {
      problems.push({ kind: `${inline.matches("a") ? "link" : "inline code"} clipped by its fold`, where: describe(inline), by: Math.ceil(over) });
    }
  }

  for (const inline of document.querySelectorAll("code, a")) {
    const next = inline.nextSibling;

    if (next?.nodeType !== Node.TEXT_NODE || inline.closest("pre, svg, .sr-only")) continue;

    const offset = 0;

    if (!/^[,.;:!?)\]}]/.test(next.nodeValue.slice(offset))) continue;

    const range = document.createRange();

    range.setStart(next, offset);
    range.setEnd(next, offset + 1);

    const mark = range.getClientRects()[0];
    const last = [...inline.getClientRects()].at(-1);

    if (mark && last && mark.top >= last.bottom - 2) {
      problems.push({ kind: "punctuation wrapped away from its chip", where: describe(inline.parentElement ?? inline) });
    }
  }


  for (const scroller of wide ? document.querySelectorAll("[data-keep-scroll]") : []) {
    if (scroller.scrollWidth > scroller.clientWidth + 1) {
      problems.push({ kind: "table scrolls sideways", where: describe(scroller) });
    }
  }

  for (const table of document.querySelectorAll("table")) {
    const rows = [...table.querySelectorAll("tbody > tr")].filter((row) => row.getClientRects().length);

    if (rows.length < 2) continue;

    const line = lineHeight(rows[0]);
    const heights = rows.map((row) => row.getBoundingClientRect().height);
    const sorted = [...heights].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];

    if (median <= line * 1.5 + 24 && sorted[sorted.length - 1] > median * spread) {
      problems.push({ kind: "uneven row heights", where: describe(table), median: Math.round(median), max: Math.round(sorted.at(-1)) });
    }

    table.querySelectorAll("thead th").forEach((_, column) => {
      const cells = rows.map((row) => row.children[column]).filter((cell) => cell && cell.textContent.trim() && !/^[—–-]$/.test(cell.textContent.trim()));
      const linked = cells.filter((cell) => {
        const link = cell.querySelector("a");

        return link && link.textContent.trim() === cell.textContent.trim();
      });

      if (linked.length && linked.length !== cells.length && cells.every((cell) => !cell.textContent.trim().includes(" "))) {
        const plain = cells.find((cell) => !linked.includes(cell));

        problems.push({ kind: "mixed link and plain cells", where: describe(plain) });
      }
    });
  }

  const bodyColor = getComputedStyle(document.body).color;

  for (const link of document.querySelectorAll("main a[href^='http']")) {
    const label = link.querySelector("span") ?? link;

    if (link.offsetParent && label.textContent.trim() && getComputedStyle(label).color === bodyColor) {
      problems.push({ kind: "link styled as body text", where: describe(link) });
    }
  }

  return problems;
}

function edgeCrossings() {
  const problems = [];

  for (const diagram of document.querySelectorAll("[data-diagram='drawn']")) {
    const svg = diagram.querySelector("svg");

    if (!svg || !diagram.getClientRects().length) continue;

    const natural = svg.viewBox.baseVal.width;
    const view = diagram.getBoundingClientRect();

    if (!natural || natural * 0.65 > diagram.clientWidth * 1.25) continue;

    const hidden = [...svg.querySelectorAll("g.node")].find((node) => {
      const box = node.getBoundingClientRect();

      return box.width && (box.left < view.left - 1 || box.right > view.left + diagram.clientWidth + 1);
    });

    if (hidden) {
      const heading = diagram.closest(".rounded-xl")?.querySelector("h3, button")?.textContent?.trim().slice(0, 60) ?? "diagram";

      problems.push({ kind: "diagram node out of view at load", where: `${heading}: ${hidden.textContent.trim().slice(0, 40)}` });
    }
  }

  for (const diagram of document.querySelectorAll("[data-diagram='drawn']")) {
    const svg = diagram.querySelector("svg");

    if (!svg || !diagram.getClientRects().length) continue;

    const heading = diagram.closest(".rounded-xl")?.querySelector("h3, button")?.textContent?.trim().slice(0, 60) ?? "diagram";
    const nodes = [...svg.querySelectorAll("g.node")].map((node) => ({
      id: /flowchart-(n\d+)-\d+$/.exec(node.id)?.[1],
      name: (node.querySelector(".nodeLabel b") ?? node).textContent.trim().slice(0, 40),
      box: node.getBoundingClientRect(),
    }));
    const crossed = new Map();
    const nameOf = (id) => nodes.find((node) => node.id === id)?.name ?? id;

    for (const link of svg.querySelectorAll("path.flowchart-link")) {
      const [, from, to] = /L_(n\d+)_(n\d+)_\d+$/.exec(link.id) ?? [];
      const matrix = link.getScreenCTM();
      const length = link.getTotalLength();

      if (!matrix || !length) continue;

      for (let at = 0; at <= length; at += 4) {
        const local = link.getPointAtLength(at);
        const point = new DOMPoint(local.x, local.y).matrixTransform(matrix);
        const hit = nodes.find(
          ({ id, box }) =>
            id !== from &&
            id !== to &&
            point.x > box.left + 2 &&
            point.x < box.right - 2 &&
            point.y > box.top + 2 &&
            point.y < box.bottom - 2,
        );

        if (hit) crossed.set(`${hit.name} (${nameOf(from)} → ${nameOf(to)})`, true);
      }
    }

    for (const name of crossed.keys()) problems.push({ kind: "diagram edge crosses a node", where: `${heading}: ${name}` });

    const links = [...svg.querySelectorAll("path.flowchart-link")];
    const labelGroups = [...svg.querySelectorAll("g.edgeLabel")];
    const labels = labelGroups
      .map((group, index) => ({
        index,
        text: group.textContent.trim().slice(0, 30),
        box: (group.querySelector(".labelBkg, foreignObject, rect") ?? group).getBoundingClientRect(),
        link: labelGroups.length === links.length ? links[index] : undefined,
      }))
      .filter(({ text, box }) => text && box.width > 1 && box.height > 1);
    const overlap = (a, b, inset = 1) =>
      a.left + inset < b.right && b.left + inset < a.right && a.top + inset < b.bottom && b.top + inset < a.bottom;
    const edgeName = (link) => {
      const [, from, to] = /L_(n\d+)_(n\d+)_\d+$/.exec(link?.id ?? "") ?? [];

      return from ? `${nameOf(from)} → ${nameOf(to)}` : "edge";
    };
    const found = new Set();

    labels.forEach((label, at) => {
      for (const other of labels.slice(at + 1)) {
        if (overlap(label.box, other.box)) found.add(`diagram edge labels overlap: ${heading}: ${label.text} (${edgeName(label.link)}) and ${other.text} (${edgeName(other.link)})`);
      }

      for (const node of nodes) {
        if (overlap(label.box, node.box)) found.add(`diagram edge label covers a node: ${heading}: ${label.text} (${edgeName(label.link)}) over ${node.name}`);
      }
    });

    for (const link of links) {
      const matrix = link.getScreenCTM();
      const length = link.getTotalLength();

      if (!matrix || !length) continue;

      for (let at = 0; at <= length; at += 4) {
        const local = link.getPointAtLength(at);
        const point = new DOMPoint(local.x, local.y).matrixTransform(matrix);
        const hit = labels.find(
          ({ link: own, box }) =>
            own !== link && point.x > box.left + 2 && point.x < box.right - 2 && point.y > box.top + 2 && point.y < box.bottom - 2,
        );

        if (hit) found.add(`diagram edge runs under a label: ${heading}: ${edgeName(link)} under ${hit.text} (${edgeName(hit.link)})`);
      }
    }

    for (const entry of found) {
      const [kind, ...rest] = entry.split(": ");

      problems.push({ kind, where: rest.join(": ") });
    }
  }

  return problems;
}

async function everyTab(page, check) {
  const found = [...(await page.evaluate(check))];
  const tabs = page.locator("[role='tab']");

  for (let index = 0; index < (await tabs.count()); index++) {
    const tab = tabs.nth(index);

    if ((await tab.getAttribute("aria-selected")) === "true" || !(await tab.isVisible())) continue;

    await tab.click();
    await page.waitForTimeout(250);
    await settleDiagrams(page);
    found.push(...(await page.evaluate(check)));
  }

  return found.filter((problem, at, all) => all.findIndex((other) => other.where === problem.where) === at);
}

async function pages(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("a[href^='#']")]
      .map((link) => link.getAttribute("href"))
      .filter((href, index, all) => href.length > 1 && all.indexOf(href) === index),
  );
}

async function badgeColors(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("[data-pill], [data-label]")]
      .filter((badge) => badge.getClientRects().length)
      .map((badge) => ({ label: badge.textContent.trim(), color: getComputedStyle(badge).color })),
  );
}

async function diagramStates(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("figure, [data-diagram]")].flatMap((diagram, index) => {
      const parts = [...diagram.querySelectorAll("svg [data-state]")].map((part) => {
        const shape = part.matches("g") ? part.querySelector("rect, polygon, circle, ellipse, path") : part;

        return { state: part.dataset.state, color: shape ? getComputedStyle(shape).stroke : "" };
      });

      if (!parts.length) return [];

      const section = diagram.closest("section") ?? diagram.parentElement;
      const legend = [...(section?.querySelectorAll("span[data-state]") ?? [])].map((swatch) => ({
        state: swatch.dataset.state,
        color: getComputedStyle(swatch).borderTopColor,
      }));

      return [{ diagram: `diagram ${index + 1}`, parts, legend }];
    }),
  );
}

async function openAll(page) {
  for (let round = 0; round < 8; round++) {
    const opened = await page.evaluate(() => {
      const closed = [...document.querySelectorAll("button[aria-expanded='false'], details:not([open]) > summary")].filter(
        (control) => control.getClientRects().length && !control.closest("[role='tablist'], [aria-haspopup]"),
      );

      closed.forEach((control) => control.click());

      return closed.length;
    });

    if (!opened) break;

    await page.waitForTimeout(250);
  }

  await settleDiagrams(page);
}

async function settleDiagrams(page) {
  await page
    .waitForFunction(() => !document.querySelector("[data-diagram='loading']"), null, { timeout: 60000 })
    .catch(() => {});
}

async function undrawnDiagrams(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("[data-diagram]")]
      .filter((diagram) => diagram.dataset.diagram !== "drawn")
      .map((diagram) => diagram.closest("section")?.querySelector("h2, h3")?.textContent?.trim() ?? "diagram"),
  );
}

async function shoot(page, name) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const width = page.viewportSize().width;

  if (height <= SHOT_HEIGHT) {
    await page.screenshot({ path: `${name}.png`, fullPage: true });
    return;
  }

  for (let top = 0, part = 1; top < height; top += SHOT_HEIGHT, part++) {
    await page.screenshot({
      path: `${name}-part${part}.png`,
      fullPage: true,
      clip: { x: 0, y: top, width, height: Math.min(SHOT_HEIGHT, height - top) },
    });
  }
}

async function shootDark(browser, width, target, name) {
  const page = await browser.newPage({ viewport: { width, height: 1000 }, colorScheme: "dark" });

  for (const [url, path] of Object.entries(scripts)) {
    await page.route(url, (route) => route.fulfill({ path, contentType: "text/javascript" }));
  }

  await page.goto(`file://${page_file}${target}`);
  await page.waitForSelector("#root *", { timeout: 120000 });
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await settleDiagrams(page);
  await shoot(page, `${name}-dark`);
  await openAll(page);
  await shoot(page, `${name}-expanded-dark`);
  await page.close();
}

const browser = await chromium.launch();
const results = [];

try {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });

    for (const [url, path] of Object.entries(scripts)) {
      await page.route(url, (route) => route.fulfill({ path, contentType: "text/javascript" }));
    }

    await page.goto(`file://${page_file}`);
    await page.waitForSelector("#root *", { timeout: 120000 });
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });

    const targets = ["", ...(await pages(page)).filter((href) => !href.includes("/") || href.split("/").length === 2)];

    for (const [index, target] of targets.entries()) {
      if (target) {
        await page.evaluate((hash) => (window.location.hash = hash), target);
        await page.waitForTimeout(250);
      }

      await settleDiagrams(page);

      const name = `${output_dir}/${width}-${String(index).padStart(2, "0")}${target ? `-${target.slice(1).replace(/[^\w-]+/g, "_")}` : ""}`;

      await shoot(page, name);
      await openAll(page);
      await shoot(page, `${name}-expanded`);
      results.push({
        width,
        page: target || "#",
        screenshot: name,
        colors: await badgeColors(page),
        diagrams: await diagramStates(page),
        undrawn: await undrawnDiagrams(page),
        problems: [
          ...(await page.evaluate(probe, { lineSlack: LINE_SLACK, spread: SPREAD, wide: width >= WIDE })),
          ...(await everyTab(page, edgeCrossings)),
        ],
      });
    }

    await page.close();

    for (const [index, target] of targets.entries()) {
      const name = `${output_dir}/${width}-${String(index).padStart(2, "0")}${target ? `-${target.slice(1).replace(/[^\w-]+/g, "_")}` : ""}`;

      await shootDark(browser, width, target, name);
    }
  }
} finally {
  await browser.close();
}

process.stdout.write(JSON.stringify(results));
