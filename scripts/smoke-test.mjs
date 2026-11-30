// End-to-end smoke test against a running server (dev or production).
//   npm run dev   (or npm run build && npm start)
//   npm run test:smoke
// Exercises every public route plus the full customer -> tradesman -> shortlist
// workflow through the real API, then deletes the test data it created.
import { PrismaClient } from "@prisma/client";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const PASSWORD = process.env.E2E_PASSWORD || "Smoke-test-pass-1";
const run = Date.now().toString(36);
const prisma = new PrismaClient();
let failures = 0;
let passes = 0;

function check(name, cond, extra = "") {
  if (cond) passes++;
  else failures++;
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${!cond && extra ? `  -> ${extra}` : ""}`);
}

class Client {
  cookie = "";
  async req(path, { method = "GET", body, redirect = "manual" } = {}) {
    const res = await fetch(BASE + path, {
      method,
      redirect,
      headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(this.cookie ? { Cookie: this.cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const set = res.headers.get("set-cookie");
    if (set) {
      const m = set.match(/bt_session=([^;]*)/);
      if (m) this.cookie = m[1] ? `bt_session=${m[1]}` : "";
    }
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* html */ }
    return { status: res.status, json, text, location: res.headers.get("location") };
  }
}

const PUBLIC = [
  "/", "/advice", "/post-job", "/post-job?category=2", "/start-builder", "/register-builder", "/contact-us", "/how-it-works",
  "/privacy-policy", "/terms", "/login", "/register", "/password/reset", "/sitemap.xml", "/robots.txt",
  "/hiring-advice", "/pricing-advice", "/advice-planning-permission", "/advice-building-regulations",
  "/advice-permitted-development", "/advice-electrical-safety", "/advice-gas-safety", "/advice-carbon-monoxide",
  "/advice-understanding-contracts", "/advice-dealing-dispute", "/advice-building-noise", "/advice-trust-marks",
  "/builders-in-london", "/building-contractors-south-london", "/house-builders-london", "/carpenters-in-south-east-london",
  "/electricians-in-south-east-london", "/electricians-in-wimbledon", "/handyman-in-south-east-london",
  "/plumbers-in-south-east-london", "/plumbers-in-wimbledon", "/plumbers-in-battersea", "/plumbers-in-balham",
  "/plumbers-in-tooting", "/plumbers-in-surbiton", "/roofers-in-london", "/damp-proofing-london",
];

async function main() {
  const anon = new Client();
  console.log(`Smoke test against ${BASE}\n`);

  for (const p of PUBLIC) {
    const r = await anon.req(p);
    check(`GET ${p} -> 200`, r.status === 200, String(r.status));
  }
  check("Unknown page -> 404", (await anon.req("/no-such-page")).status === 404);
  const old = await anon.req("/advice-building-noice");
  check("Old misspelt slug redirects", [301, 308].includes(old.status) && old.location?.includes("/advice-building-noise"));
  for (const p of ["/dashboard", "/tradesman", "/admin"]) {
    const r = await anon.req(p);
    check(`${p} redirects anonymous users to login`, r.status === 307 && r.location?.includes("/login"), `${r.status} ${r.location}`);
  }
  const subs = await anon.req("/api/categories/2/subcategories");
  check("Subcategories API returns Plumbing services", Array.isArray(subs.json) && subs.json.length === 6);
  const home = await anon.req("/");
  check("Home lists testimonials", home.text.includes("Martin Dodd"));

  // Tradesman signs up
  const trade = new Client();
  const tEmail = `smoke-trade-${run}@example.test`;
  const bad = await trade.req("/api/auth/register-tradesman", { method: "POST", body: { email: "x" } });
  check("Tradesman signup rejects invalid input", bad.status === 422);
  const tradeBody = {
    firstName: "Smoke", lastName: "Trade", phone: "07700 900111", email: tEmail, password: PASSWORD,
    description: "", businessAddress: "", town: "", postcode: "SW11 1AA", maxDistanceMiles: 10,
    businessType: "SOLE_TRADER", tradingName: "Smoke Plumbing", registeredCompanyName: "", companyNumber: "", categoryIds: [2],
  };
  const t = await trade.req("/api/auth/register-tradesman", { method: "POST", body: tradeBody });
  check("Tradesman signup succeeds", t.status === 201, JSON.stringify(t.json));
  const dup = await anon.req("/api/auth/register-tradesman", { method: "POST", body: tradeBody });
  check("Duplicate email signup blocked (409)", dup.status === 409, String(dup.status));
  const exists = await anon.req(`/api/auth/email-exists?email=${encodeURIComponent(tEmail)}`);
  check("Live email-exists check", exists.json?.exists === true);
  check("Tradesman can open /tradesman", (await trade.req("/tradesman")).status === 200);
  check("Tradesman is kept out of /admin", (await trade.req("/admin")).status === 307);

  // Guest customer posts a job nearby
  const cust = new Client();
  const cEmail = `smoke-cust-${run}@example.test`;
  const invalid = await cust.req("/api/jobs", { method: "POST", body: { categoryId: 2 } });
  check("Job post rejects incomplete data", invalid.status === 422);
  const job = await cust.req("/api/jobs", {
    method: "POST",
    body: {
      categoryId: 2, subCategoryId: subs.json[4].id, title: "Smoke test leaking tap",
      description: "Kitchen tap has been dripping for a week and needs a new cartridge.", postcode: "SW11 1AB",
      email: cEmail, name: "Smoke Customer", phone: "07700 900222", source: "smoke",
    },
  });
  check("Job posted", job.status === 201, JSON.stringify(job.json));
  check("Job matched to the tradesman", job.json?.matched >= 1, JSON.stringify(job.json));

  // Customer claims the account
  const reg = await cust.req("/api/auth/register", {
    method: "POST",
    body: { firstName: "Smoke", lastName: "Customer", email: cEmail, password: PASSWORD, passwordConfirmation: PASSWORD, acceptTerms: true },
  });
  check("Guest customer claims account", reg.status === 201, JSON.stringify(reg.json));
  const dash = await cust.req("/dashboard");
  check("Customer dashboard lists the job", dash.status === 200 && dash.text.includes("Smoke test leaking tap"));

  // Tradesman responds
  const lead = await prisma.jobLead.findFirst({ where: { job: { id: job.json.id }, tradesman: { user: { email: tEmail } } } });
  check("Lead row created", !!lead);
  const leadPage = await trade.req(`/tradesman/leads/${lead.id}`);
  check("Lead hides customer phone before shortlist", leadPage.status === 200 && !leadPage.text.includes("07700 900222"));
  const shortEarly = await cust.req(`/api/leads/${lead.id}/shortlist`, { method: "POST" });
  check("Cannot shortlist before tradesman shows interest", shortEarly.status === 409);
  const interest = await trade.req(`/api/leads/${lead.id}/respond`, { method: "POST", body: { action: "INTERESTED", message: "Can come tomorrow." } });
  check("Tradesman registers interest", interest.status === 200);
  const otherCustomerShortlist = await trade.req(`/api/leads/${lead.id}/shortlist`, { method: "POST" });
  check("Tradesman cannot shortlist themself", otherCustomerShortlist.status === 401);
  const sl = await cust.req(`/api/leads/${lead.id}/shortlist`, { method: "POST" });
  check("Customer shortlists tradesman", sl.status === 200);
  const leadAfter = await trade.req(`/tradesman/leads/${lead.id}`);
  check("Tradesman now sees customer phone", leadAfter.text.includes("07700 900222"));

  // Job management
  const close = await cust.req(`/api/jobs/${job.json.id}`, { method: "PATCH", body: { status: "CLOSED" } });
  check("Customer closes job", close.status === 200 && close.json.job.status === "CLOSED");
  const respondClosed = await trade.req(`/api/leads/${lead.id}/respond`, { method: "POST", body: { action: "DECLINED" } });
  check("Responding to a closed job is refused", respondClosed.status === 409);

  // Login / logout / password
  await cust.req("/api/auth/logout", { method: "POST" });
  check("Logout clears session", (await cust.req("/dashboard")).status === 307);
  const wrong = await cust.req("/api/auth/login", { method: "POST", body: { email: cEmail, password: "nope-nope", userType: "CUSTOMER" } });
  check("Wrong password rejected", wrong.status === 401);
  const login = await cust.req("/api/auth/login", { method: "POST", body: { email: cEmail, password: PASSWORD, userType: "CUSTOMER" } });
  check("Customer logs in", login.status === 200 && login.json.redirect === "/dashboard");
  const pw = await cust.req("/api/account/password", { method: "POST", body: { currentPassword: "bad", password: "Newpass-123", passwordConfirmation: "Newpass-123" } });
  check("Password change needs current password", pw.status === 422);

  // Contact + forgot password
  const contact = await anon.req("/api/contact", { method: "POST", body: { name: "Smoke", email: "smoke@example.test", phone: "020 7946 0000", message: "Smoke test message please ignore" } });
  check("Contact form saved", contact.status === 201);
  const forgot = await anon.req("/api/auth/forgot", { method: "POST", body: { email: cEmail } });
  check("Forgot password accepted", forgot.status === 200);
  const mail = await prisma.emailLog.findFirst({ where: { to: cEmail, subject: { contains: "Reset" } }, orderBy: { createdAt: "desc" } });
  check("Reset email logged", !!mail);

  console.log(`\n${passes} passed, ${failures} failed`);
}

async function cleanup() {
  await prisma.user.deleteMany({ where: { email: { in: [`smoke-trade-${run}@example.test`, `smoke-cust-${run}@example.test`] } } });
  await prisma.contactMessage.deleteMany({ where: { email: "smoke@example.test" } });
  await prisma.emailLog.deleteMany({ where: { to: { contains: `-${run}@example.test` } } });
}

main()
  .catch((e) => {
    failures++;
    console.error(e);
  })
  .finally(async () => {
    await cleanup().catch(() => {});
    await prisma.$disconnect();
    process.exit(failures ? 1 : 0);
  });
