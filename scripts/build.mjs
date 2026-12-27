import fs from "fs/promises";
import { join } from "path";
import dates from "../src/photo.json" with { type: "json" };
import { parseDate, photoFilename, thumbPrefix } from "./lib/photo-name.mjs";

const layoutFile = "src/base.html";
const outputDir = "dist";

const site = "今朝はTKGを食べました。";
const origin = "https://tkg.dskd.jp";

// インデックスに載せる月の数
const recentMonths = 3;

// 読めなければ例外のまま止まり、レンダリングまで進まない
const layout = await fs.readFile(layoutFile, "utf8");

// base.html の ${値} を差し替える。式は書けない
const render = (values) =>
  layout.replace(/\$\{(\w+)\}/g, (matched, key) => {
    if (!(key in values)) throw new Error(`${layoutFile} に未知の値があります: ${matched}`);

    return values[key];
  });

// base.html の ${main} 行の字下げに合わせて、2行目以降を下げる
const mainIndent = layout.match(/^[ \t]*(?=\$\{main\})/m)?.[0] ?? "";

const indent = (html) => html.split("\n").join(`\n${mainIndent}`);

// 写真1枚分のサムネール
const thumb = (date) => {
  const { year, month, day } = parseDate(date);
  const alt = `${year}年${Number(month)}月${Number(day)}日に食べたTKG写真のサムネール`;

  return `<a class="thumb" href="./image/photo/${photoFilename(date)}" id="photo-${date}"><img src="./image/photo/${photoFilename(date, thumbPrefix)}" alt="${alt}" loading="lazy" width="168" height="168"></a>`;
};

const thumbs = (dates) => dates.map(thumb).join("");

const extra = (inner) => `<p class="extra">${inner}</p>`;

const empty = "<p>食べたTKGはありません。</p>";

// 新しい順の日付を月ごとにまとめる。[{ year, month, dates }, ...]
const groupByMonth = (dates) =>
  [...Map.groupBy(dates, (date) => date.slice(0, 7)).values()].map((dates) => ({
    ...parseDate(dates[0]),
    dates,
  }));

// 月ごとに見出しを付けて並べる。sectionId は id の付け方がページで違うので受け取る
const months = (groups, sectionId) =>
  groups.length === 0
    ? empty
    : groups
        .map(({ year, month, dates }) => {
          const id = sectionId(year, month);

          return [
            `<section id="${id}">`,
            `  <h2><a href="#${id}">${year}年${Number(month)}月</a></h2>`,
            `  <div class="grid">${thumbs(dates)}</div>`,
            `</section>`,
          ].join("\n");
        })
        .join("\n");

// 見出しなしで全部並べる
const grid = (dates) =>
  dates.length === 0
    ? empty
    : ["<section>", `  <div class="grid">${thumbs(dates)}</div>`, "</section>"].join("\n");

const all = groupByMonth(dates);
const backToIndex = `<a href="/">インデックスへ戻る</a>`;

// 出力するページ
const pages = [
  {
    filename: "index.html",
    path: "/",
    main: [
      months(all.slice(0, recentMonths), (year, month) => `_${year}${month}`),
      extra(`<a href="all.html">全TKG</a>｜<a href="grid.html">グリッド表示</a>`),
    ].join("\n"),
  },
  {
    filename: "all.html",
    main: [months(all, (year, month) => `list-${year}-${month}`), extra(backToIndex)].join("\n"),
  },
  {
    filename: "grid.html",
    bodyClass: "grid-page",
    main: [grid(dates), extra(backToIndex)].join("\n"),
  },
];

// コピーするもの [コピー元, コピー先]
const assets = [
  ["src/favicon.ico", join(outputDir, "favicon.ico")],
  ["src/style", join(outputDir, "style")],
  ["src/image", join(outputDir, "image")],
];

// 出力先を作り直す
await fs.rm(outputDir, { recursive: true, force: true });
await fs.mkdir(outputDir, { recursive: true });

// アセットをコピーする
await Promise.all(assets.map(([from, to]) => fs.cp(from, to, { recursive: true })));

await Promise.all(
  pages.map(async ({ filename, path = `/${filename}`, bodyClass = "", main }) => {
    const bodyAttribute = bodyClass ? ` class="${bodyClass}"` : "";
    const html = render({ site, canonical: `${origin}${path}`, bodyAttribute, main: indent(main) });

    await fs.writeFile(join(outputDir, filename), `${html}\n`);

    console.log(`${filename} done!`);
  }),
);
