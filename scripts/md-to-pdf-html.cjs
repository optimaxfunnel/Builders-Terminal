// Turns a project Markdown guide into a print-ready HTML page (then print it to PDF with Edge).
//   node scripts/md-to-pdf-html.cjs <input.md> <output.html> "<cover kicker>" "<cover subtitle>"
const fs = require("fs");
const path = require("path");
const { marked } = require(path.join(__dirname, "..", "node_modules", "marked"));

const [input, output, kicker = "Builders Terminal · GoHighLevel", subtitle = ""] = process.argv.slice(2);
let md = fs.readFileSync(input, "utf8");
const title = (md.match(/^# (.+)$/m) || [, "Document"])[1];
md = md.replace(/^# .*\n/, "");
md = md.replace(/\[([^\]]+)\]\(#[^)]+\)/g, "$1"); // in-page links don't work in print
const body = marked.parse(md);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
@page { size: A4; margin: 15mm 14mm 16mm; }
* { box-sizing: border-box; }
body { font-family: "Segoe UI", Arial, sans-serif; color: #1f2937; font-size: 10pt; line-height: 1.5; margin: 0; }
.cover { height: 255mm; display: flex; flex-direction: column; justify-content: center; }
.cover .brand { color: #3d87eb; font-weight: 700; letter-spacing: .08em; font-size: 11pt; text-transform: uppercase; }
.cover h1 { font-size: 28pt; line-height: 1.15; margin: 10px 0 14px; color: #00408e; }
.cover p { font-size: 12pt; color: #4b5563; max-width: 150mm; }
.content { break-before: page; }
h2 { font-size: 14pt; color: #00408e; border-bottom: 2px solid #3d87eb; padding-bottom: 3px; margin: 18px 0 8px; break-after: avoid; }
h3 { font-size: 11pt; color: #1f2937; margin: 12px 0 5px; break-after: avoid; }
p { margin: 0 0 7px; }
ul, ol { margin: 0 0 8px; padding-left: 20px; }
li { margin-bottom: 2px; }
table { border-collapse: collapse; width: 100%; margin: 5px 0 11px; font-size: 8.8pt; }
th { background: #3d87eb; color: #fff; text-align: left; font-weight: 600; }
th, td { border: 1px solid #d5dde8; padding: 4px 6px; vertical-align: top; }
tr { break-inside: avoid; }
tbody tr:nth-child(even) td { background: #f5f8fc; }
code { font-family: Consolas, "Courier New", monospace; font-size: 8.6pt; background: #eef3fb; color: #00408e; padding: 1px 4px; border-radius: 3px; }
blockquote { margin: 8px 0 10px; padding: 7px 11px; background: #fff7e6; border-left: 4px solid #e08a00; border-radius: 4px; }
blockquote p { margin: 0; }
hr { border: 0; border-top: 1px solid #e3e8ef; margin: 12px 0; }
h2 + table, h3 + table, p + table { break-before: avoid; }
</style></head><body>
<section class="cover"><div class="brand">${esc(kicker)}</div><h1>${esc(title)}</h1>${subtitle ? `<p>${esc(subtitle)}</p>` : ""}</section>
<section class="content">${body}</section>
</body></html>`;
fs.writeFileSync(output, html);
console.log("wrote", output);
