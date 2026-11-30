// Local preview of the GoHighLevel export with clean URLs (/advice -> advice.html).
//   npm run preview:ghl   then open http://localhost:4000
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "ghl-export", "preview");
const port = Number(process.env.PORT || 4000);

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  let p = decodeURIComponent(url.pathname).replace(/\/+$/, "") || "/index";
  const file = normalize(join(root, `${p}.html`));
  if (!file.startsWith(root)) {
    res.writeHead(400).end();
    return;
  }
  try {
    const html = await readFile(file);
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(html);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found (GHL shows its own 404 page)");
  }
}).listen(port, () => console.log(`GHL preview on http://localhost:${port}`));
