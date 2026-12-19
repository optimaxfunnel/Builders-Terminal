// Builds an HTML version of GHL_WEBHOOK_WORKFLOW.md with a workflow diagram, for printing to PDF.
//   node build-workflow-pdf.cjs <project-dir> <out.html>
const fs = require("fs");
const path = require("path");
const [projectDir, outHtml] = process.argv.slice(2);
const { marked } = require(path.join(projectDir, "node_modules", "marked"));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------------- Diagram (SVG) ---------------- */
const W = 760;
const C = { brand: "#3d87eb", navy: "#00408e", light: "#e8f1fd", green: "#e7f6ec", greenLine: "#3a9a5b", orange: "#fff3e0", orangeLine: "#e08a00", grey: "#f3f5f8", ink: "#1f2937", muted: "#6b7280" };
let svg = [];
const add = (s) => svg.push(s);

function lines(text, maxChars) {
  const words = String(text).split(" ");
  const out = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim();
  }
  if (cur) out.push(cur);
  return out;
}
function box(x, y, w, h, title, sub, o = {}) {
  const fill = o.fill || "#fff", stroke = o.stroke || C.brand, color = o.color || C.ink;
  add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 7}" fill="${fill}" stroke="${stroke}" stroke-width="${o.sw || 1.4}"${o.dash ? ' stroke-dasharray="5 4"' : ""}/>`);
  const tl = lines(title, o.chars || Math.floor(w / 6.4));
  const sl = sub ? lines(sub, o.subChars || Math.floor(w / 5.6)) : [];
  const lh = o.size ? o.size + 3 : 13, slh = 11.5;
  const total = tl.length * lh + sl.length * slh;
  let ty = y + h / 2 - total / 2 + lh - 3;
  for (const t of tl) { add(`<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-size="${o.size || 11}" font-weight="${o.weight || 700}" fill="${color}">${esc(t)}</text>`); ty += lh; }
  for (const t of sl) { add(`<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-size="9.5" fill="${o.subColor || C.muted}">${esc(t)}</text>`); ty += slh; }
}
const arrow = (d, o = {}) => add(`<path d="${d}" fill="none" stroke="${o.color || C.navy}" stroke-width="${o.sw || 1.4}"${o.dash ? ' stroke-dasharray="5 4"' : ""} marker-end="url(#${o.marker || "arr"})"/>`);
const label = (x, y, t, o = {}) => add(`<text x="${x}" y="${y}" text-anchor="${o.anchor || "middle"}" font-size="${o.size || 10}" font-weight="${o.weight || 400}" fill="${o.color || C.muted}">${esc(t)}</text>`);

const cols = [80, 230, 380, 530, 680];
const bw = 138;

// Lane 1: website
add(`<rect x="4" y="6" width="${W - 8}" height="86" rx="10" fill="${C.grey}"/>`);
label(16, 22, "1. ON THE WEBSITE (your GHL page)", { anchor: "start", weight: 700, color: C.navy, size: 10.5 });
const forms = ["Post a job", "Contact us", "Sign up", "Tradesman sign up", "Forgot password"];
forms.forEach((f, i) => box(cols[i] - bw / 2, 34, bw, 34, f, "form", { fill: C.brand, stroke: C.brand, color: "#fff", subColor: "#dbe9fb", rx: 17 }));

// Trigger + contact
forms.forEach((_, i) => arrow(`M ${cols[i]} 68 C ${cols[i]} 100, 380 96, 380 126`, { color: C.brand, sw: 1.2 }));
add(`<rect x="4" y="112" width="${W - 8}" height="238" rx="10" fill="#fbfcfe" stroke="#e3e8ef"/>`);
label(16, 128, "2. GHL WORKFLOW: \"Website forms\"", { anchor: "start", weight: 700, color: C.navy, size: 10.5 });
box(250, 134, 260, 46, "Trigger: Inbound Webhook", "every form's answers arrive here (form_type tells which form)", { fill: C.navy, stroke: C.navy, color: "#fff", subColor: "#c9d8f0", size: 12 });
arrow("M 380 180 L 380 202");
box(250, 204, 260, 44, "Create / Update Contact", "first name · last name · email · phone · postcode · source", { fill: C.green, stroke: C.greenLine, size: 11.5 });
arrow("M 380 248 L 380 262");
// diamond
add(`<polygon points="380,264 476,302 380,340 284,302" fill="${C.orange}" stroke="${C.orangeLine}" stroke-width="1.4"/>`);
label(380, 299, "If / Else", { weight: 700, color: C.ink, size: 11.5 });
label(380, 313, "on form_type", { color: C.ink, size: 10 });

// branches bus
add(`<path d="M 380 340 L 380 362 M ${cols[0]} 362 L ${cols[4]} 362" stroke="${C.orangeLine}" stroke-width="1.4" fill="none"/>`);
cols.forEach((c) => arrow(`M ${c} 362 L ${c} 402`, { color: C.orangeLine, marker: "arrO" }));

// Lane 3: branches
const branches = [
  ["post_job", [["Add tags", "Job posted · Job: <trade>"], ["Update job fields", "category, type, timing, headline, description"], ["Create Opportunity", "pipeline Jobs → New job"], ["Notify you", "email / SMS with all details"], ["Email the customer", "“We've received your job”"]]],
  ["contact", [["Add tag", "Website enquiry"], ["Save the message", "custom field Website Message"], ["Notify you", "email / SMS"], ["Add task (optional)", "“Reply to <name>”, due in 1 day"]]],
  ["customer_signup", [["Add tag", "Customer"], ["Set Account Type", "Customer"], ["Give login access", "Client Portal invite or membership offer"], ["Welcome email", "with the login link"]]],
  ["tradesman_signup", [["Add tags", "Tradesman · Trade: <each trade>"], ["Update business fields", "travel distance, business type, trades …"], ["Create Opportunity", "Tradesman Applications → Pending review"], ["Notify you", "new application"], ["Email the tradesman", "“Thanks for applying”"]]],
  ["password_reset", [["Email the reset link", "portal login → “Forgot password”"]]],
];
branches.forEach(([name, steps], i) => {
  const x = cols[i] - bw / 2;
  box(x, 404, bw, 24, name, null, { fill: C.orange, stroke: C.orangeLine, size: 10.5, rx: 12, chars: 30 });
  let y = 440;
  steps.forEach(([t, s], k) => {
    if (k > 0) arrow(`M ${cols[i]} ${y - 10} L ${cols[i]} ${y - 1}`, { color: C.greenLine, sw: 1.1, marker: "arrG" });
    box(x, y, bw, 46, t, s, { fill: C.green, stroke: C.greenLine, size: 10.5, chars: 24, subChars: 27 });
    y += 56;
  });
});
label(16, 384, "3. ONE BRANCH PER FORM", { anchor: "start", weight: 700, color: C.navy, size: 10.5 });

// Lane 4: follow-ups
const y4 = 736;
add(`<rect x="4" y="${y4}" width="${W - 8}" height="150" rx="10" fill="${C.grey}"/>`);
label(16, y4 + 16, "4. AFTER THE WORKFLOW (separate steps)", { anchor: "start", weight: 700, color: C.navy, size: 10.5 });
// jobs to trades
const ra = y4 + 30;
label(16, ra + 22, "New job →", { anchor: "start", weight: 700, color: C.ink, size: 10 });
box(84, ra + 4, 200, 38, "Smart List per trade", "filter: tag “Trade: Plumbing” …", { fill: "#fff", stroke: C.brand, size: 10.5 });
arrow(`M 284 ${ra + 23} L 308 ${ra + 23}`);
box(310, ra + 4, 200, 38, "Bulk email / SMS the job", "to the matching tradesmen", { fill: "#fff", stroke: C.brand, size: 10.5 });
arrow(`M 510 ${ra + 23} L 534 ${ra + 23}`);
box(536, ra + 4, 214, 38, "Move opportunity", "Jobs → Sent to trades → Quoted → Won", { fill: "#fff", stroke: C.brand, size: 10.5 });
// approval workflow
const rb = y4 + 84;
label(16, rb + 22, "Approve →", { anchor: "start", weight: 700, color: C.ink, size: 10 });
box(84, rb + 4, 200, 46, "2nd workflow trigger", "stage changed to Approved (Tradesman Applications)", { fill: "#fff", stroke: C.navy, size: 10.5, dash: true });
arrow(`M 284 ${rb + 27} L 308 ${rb + 27}`);
box(310, rb + 4, 200, 46, "Give login access", "Client Portal invite / membership offer", { fill: "#fff", stroke: C.navy, size: 10.5, dash: true });
arrow(`M 510 ${rb + 27} L 534 ${rb + 27}`);
box(536, rb + 4, 214, 46, "Start membership", "14-day trial, then £20/month (Payments → Products)", { fill: "#fff", stroke: C.navy, size: 10.5, dash: true });

// Sign in note
const y5 = y4 + 160;
add(`<rect x="4" y="${y5}" width="${W - 8}" height="56" rx="10" fill="#fff" stroke="#e3e8ef"/>`);
box(16, y5 + 11, 150, 34, "Sign in page", "on the website", { fill: C.brand, stroke: C.brand, color: "#fff", subColor: "#dbe9fb", rx: 17 });
arrow(`M 166 ${y5 + 28} L 196 ${y5 + 28}`);
box(198, y5 + 11, 250, 34, "GHL Client Portal / Membership login", "loginUrl / tradesmanLoginUrl", { fill: C.light, stroke: C.brand, size: 10.5 });
label(462, y5 + 25, "Not sent to the webhook.", { anchor: "start", color: C.ink, size: 10, weight: 700 });
label(462, y5 + 39, "Passwords are typed only on GHL's own page.", { anchor: "start", color: C.muted, size: 9.5 });

const H = y5 + 64;
const marker = (id, color) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${color}"/></marker>`;
const diagram = `<svg class="diagram" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif" role="img" aria-label="Workflow diagram">
<defs>${marker("arr", C.navy)}${marker("arrO", C.orangeLine)}${marker("arrG", C.greenLine)}${marker("arrM", C.muted)}</defs>
${svg.join("\n")}
</svg>`;

/* ---------------- Guide text ---------------- */
let md = fs.readFileSync(path.join(projectDir, "GHL_WEBHOOK_WORKFLOW.md"), "utf8");
md = md.replace(/^# .*\n/, ""); // title is on the cover
let bodyHtml = marked.parse(md);
// The ASCII sketch in Step 4 is replaced by a pointer to the diagram page.
bodyHtml = bodyHtml.replace(/<pre><code>Inbound Webhook[\s\S]*?<\/code><\/pre>/, '<p class="see-diagram">See the <strong>workflow diagram</strong> on page 2 for this structure at a glance.</p>');

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>GHL workflow for the Builders Terminal website forms</title>
<style>
@page { size: A4; margin: 16mm 15mm 18mm; }
* { box-sizing: border-box; }
body { font-family: "Segoe UI", Arial, sans-serif; color: #1f2937; font-size: 10.5pt; line-height: 1.5; margin: 0; }
.cover { height: 250mm; display: flex; flex-direction: column; justify-content: center; }
.cover .brand { color: #3d87eb; font-weight: 700; letter-spacing: .08em; font-size: 11pt; text-transform: uppercase; }
.cover h1 { font-size: 30pt; line-height: 1.15; margin: 10px 0 14px; color: #00408e; }
.cover p { font-size: 12.5pt; color: #4b5563; max-width: 150mm; }
.cover .chips { margin-top: 22px; display: flex; gap: 8px; flex-wrap: wrap; }
.cover .chip { border: 1px solid #3d87eb; color: #00408e; border-radius: 999px; padding: 4px 12px; font-size: 10pt; }
.cover .foot { margin-top: 40px; font-size: 9.5pt; color: #6b7280; }
.page { break-before: page; }
h1.section { font-size: 17pt; color: #00408e; margin: 0 0 4px; }
.lead { color: #6b7280; margin: 0 0 10px; font-size: 10pt; }
.diagram { display: block; width: 100%; max-height: 218mm; margin: 0 auto; }
.legend { display: flex; gap: 12px; flex-wrap: wrap; font-size: 8.5pt; color: #4b5563; margin-top: 6px; }
.legend span::before { content: ""; display: inline-block; width: 11px; height: 11px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; border: 1px solid var(--b); background: var(--f); }
h2 { font-size: 14pt; color: #00408e; border-bottom: 2px solid #3d87eb; padding-bottom: 3px; margin: 20px 0 8px; break-after: avoid; }
h3 { font-size: 11.5pt; color: #1f2937; margin: 14px 0 6px; break-after: avoid; }
p { margin: 0 0 8px; }
ul, ol { margin: 0 0 8px; padding-left: 20px; }
li { margin-bottom: 3px; }
table { border-collapse: collapse; width: 100%; margin: 6px 0 12px; font-size: 9.5pt; break-inside: auto; }
th { background: #3d87eb; color: #fff; text-align: left; font-weight: 600; }
th, td { border: 1px solid #d5dde8; padding: 5px 7px; vertical-align: top; }
tr { break-inside: avoid; }
tbody tr:nth-child(even) td { background: #f5f8fc; }
code { font-family: Consolas, "Courier New", monospace; font-size: 9pt; background: #eef3fb; color: #00408e; padding: 1px 4px; border-radius: 3px; }
pre { background: #0f2747; color: #e6eefb; padding: 10px 12px; border-radius: 6px; font-size: 8.8pt; line-height: 1.45; white-space: pre-wrap; break-inside: avoid; }
pre code { background: none; color: inherit; padding: 0; }
hr { border: 0; border-top: 1px solid #e3e8ef; margin: 14px 0; }
strong { color: #111827; }
.see-diagram { background: #e8f1fd; border-left: 4px solid #3d87eb; padding: 8px 12px; border-radius: 4px; }
</style></head><body>
<section class="cover">
  <div class="brand">Builders Terminal · GoHighLevel</div>
  <h1>Website forms → GHL<br>Inbound Webhook workflow</h1>
  <p>How every form on the Builders Terminal website reaches GoHighLevel: which settings to fill in, the fields the website sends, and the workflow that saves each person as a contact, tags them, creates opportunities and sends notifications.</p>
  <div class="chips"><span class="chip">Post a job</span><span class="chip">Contact us</span><span class="chip">Sign up</span><span class="chip">Tradesman sign up</span><span class="chip">Forgot password</span><span class="chip">Sign in → Client Portal</span></div>
  <div class="foot">Page 2 shows the whole workflow as a diagram. Pages 3 onwards give the step-by-step setup.</div>
</section>
<section class="page">
  <h1 class="section">Workflow at a glance</h1>
  <p class="lead">Every form sends its answers to one Inbound Webhook. The workflow saves the contact, then an If/Else on <code>form_type</code> runs the right branch.</p>
  ${diagram}
  <div class="legend">
    <span style="--f:#3d87eb;--b:#3d87eb">Website form or page</span>
    <span style="--f:#00408e;--b:#00408e">Workflow trigger</span>
    <span style="--f:#e7f6ec;--b:#3a9a5b">Workflow action</span>
    <span style="--f:#fff3e0;--b:#e08a00">Decision / branch</span>
    <span style="--f:#fff;--b:#00408e">Separate step or workflow (dashed)</span>
  </div>
</section>
<section class="page">
${bodyHtml}
</section>
</body></html>`;
fs.writeFileSync(outHtml, html);
console.log("wrote", outHtml, "diagram height", H);
