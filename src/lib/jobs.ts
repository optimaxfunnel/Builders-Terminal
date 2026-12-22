import "server-only";
import { prisma } from "./db";
import { appUrl, esc, sendMail } from "./mail";
import { lookupPostcode, milesBetween, normalisePostcode } from "./postcode";
import { jobReference } from "./format";
import { canReceiveLeads, cardRequired } from "./tradesman";
import { feeForSize, money } from "./market";
import { startSession } from "./auth";
import { sendMagicLinkEmail, sendSetPasswordEmail } from "./auth-emails";
import { syncContact } from "./ghl";

/** The outward part of a postcode ("SW19 2AB" becomes "SW19"). Tradesmen see only this until shortlisted. */
export const outward = (pc: string) => pc.split(" ")[0];

/** Maximum distance a tradesman will travel. "25+" is treated as 40 miles. */
const effectiveRadius = (miles: number) => (miles >= 25 ? 40 : miles);

type NewJob = {
  categoryId: number;
  subCategoryId: number;
  propertyType: string;
  timing: string;
  size: string;
  description: string;
  title: string;
  postcode: string;
  email: string;
  name: string;
  phone: string;
  source?: string;
};

export class JobError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
  }
}

/**
 * Posts a job (free). Like MyBuilder, a new homeowner gets an account straight away: they're signed in
 * and emailed a link to set a password. If the email already has an account and they aren't signed in,
 * the job is added to that account and a sign-in link is emailed instead (no one can sign in as someone
 * else just by knowing their email).
 */
export async function createJob(input: NewJob, sessionUserId?: string | null) {
  const postcode = normalisePostcode(input.postcode);
  if (!postcode) throw new JobError("Enter a valid UK postcode", "postcode");

  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) throw new JobError("Choose what you need done", "categoryId");
  const sub = await prisma.subCategory.findFirst({ where: { id: input.subCategoryId, categoryId: input.categoryId } });
  if (!sub) throw new JobError("Choose a type of service", "subCategoryId");

  let customer = sessionUserId ? await prisma.user.findUnique({ where: { id: sessionUserId } }) : null;
  if (customer && customer.role !== "CUSTOMER") {
    throw new JobError("You're signed in as a tradesman or admin. Log out to post a job as a customer.");
  }
  const loggedIn = Boolean(customer);
  let newAccount = false;
  if (!customer) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing && existing.role !== "CUSTOMER") {
      throw new JobError("This email is registered to a tradesman account. Please use a different email.", "email");
    }
    if (existing) {
      customer = existing;
    } else {
      const [firstName, ...rest] = input.name.trim().split(/\s+/);
      customer = await prisma.user.create({
        data: { role: "CUSTOMER", email: input.email, firstName, lastName: rest.join(" "), phone: input.phone },
      });
      newAccount = true;
    }
  }
  if (!customer.phone) await prisma.user.update({ where: { id: customer.id }, data: { phone: input.phone } });

  const geo = await lookupPostcode(postcode);
  const job = await prisma.job.create({
    data: {
      reference: jobReference(),
      customerId: customer.id,
      categoryId: category.id,
      subCategoryId: sub.id,
      title: input.title.trim(),
      description: input.description.trim(),
      propertyType: input.propertyType,
      timing: input.timing,
      size: input.size,
      leadFeePence: await feeForSize(input.size),
      postcode,
      lat: geo?.lat,
      lng: geo?.lng,
      area: geo?.area,
      contactName: input.name.trim(),
      contactPhone: input.phone.trim(),
      source: input.source,
    },
  });

  const matched = await matchJob(job.id);
  await syncContact(customer, { addTags: ["customer", "job posted", `job - ${category.name.toLowerCase()}`] });

  let note: string;
  if (newAccount) {
    await startSession(customer);
    await sendSetPasswordEmail(customer);
    note = "We've created your free account and emailed you a link to set a password.";
  } else if (loggedIn) {
    note = "You can follow your job from My Jobs.";
  } else {
    await sendMagicLinkEmail(customer);
    note = `You already have an account with ${customer.email}. We've emailed you a sign-in link so you can follow this job.`;
  }

  await sendMail(
    customer,
    `Your job has been posted (${job.reference})`,
    `<p>Hi ${esc(customer.firstName)},</p>
     <p>Thanks for posting <strong>${esc(job.title)}</strong> (${esc(category.name)}, ${esc(sub.name)}) in ${esc(postcode)}.</p>
     <p>${matched > 0 ? `We've sent it to ${matched} local tradesm${matched === 1 ? "an" : "en"}.` : "We're finding local tradesmen for you now."} We'll email you each time a tradesman is interested. Then you can read their profiles and reviews, chat with them, and shortlist the ones you'd like to talk to. Your contact details are only shared with tradesmen you shortlist.</p>
     <p><a href="${appUrl(`/dashboard/jobs/${job.id}`)}">View your job</a></p>`,
  );
  if (process.env.ADMIN_NOTIFY_EMAIL) {
    await sendMail(
      process.env.ADMIN_NOTIFY_EMAIL,
      `New job ${job.reference}: ${job.title}`,
      `<p>${esc(category.name)} / ${esc(sub.name)} in ${esc(postcode)}. Matched ${matched} tradesmen. Source: ${esc(input.source ?? "post-job")}.</p><p><a href="${appUrl("/admin/jobs")}">Open admin</a></p>`,
    );
  }

  return { job, matched, accountExists: !newAccount, loggedIn: loggedIn || newAccount, note };
}

/** Create leads for every eligible tradesman in range. Returns the number of new leads. */
export async function matchJob(jobId: string) {
  const job = await prisma.job.findUnique({ where: { id: jobId }, include: { category: true, subCategory: true } });
  if (!job || job.status !== "OPEN") return 0;

  const candidates = await prisma.tradesmanProfile.findMany({
    where: { status: "APPROVED", categories: { some: { categoryId: job.categoryId } }, leads: { none: { jobId } } },
    include: { user: true, documents: true, categories: { include: { category: true } } },
  });

  let created = 0;
  for (const t of candidates) {
    if (!canReceiveLeads(t, { cardRequired: cardRequired() })) continue;
    let distance: number | null = null;
    if (job.lat != null && job.lng != null && t.lat != null && t.lng != null) {
      distance = milesBetween({ lat: job.lat, lng: job.lng }, { lat: t.lat, lng: t.lng });
      if (distance > effectiveRadius(t.maxDistanceMiles)) continue;
    } else if (t.postcode && outward(t.postcode).replace(/\d.*$/, "") !== outward(job.postcode).replace(/\d.*$/, "")) {
      // No coordinates (postcode service unavailable): fall back to matching the postcode area letters.
      continue;
    }
    const lead = await prisma.jobLead.create({ data: { jobId, tradesmanId: t.id, distance } });
    created++;
    await sendMail(
      t.user,
      `New lead: ${job.title}`,
      `<p>Hi ${esc(t.user.firstName)},</p>
       <p>A new ${esc(job.category.name)} job${job.subCategory ? ` (${esc(job.subCategory.name)})` : ""} has been posted in <strong>${esc(outward(job.postcode))}</strong>${distance != null ? `, about ${distance.toFixed(1)} miles from you` : ""}.</p>
       <blockquote style="border-left:3px solid #3d87eb;padding-left:10px;color:#555">${esc(job.description.slice(0, 400))}</blockquote>
       <p>Expressing interest is free. If the customer shortlists you, the lead fee is <strong>${money(job.leadFeePence)}</strong> and we share their contact details.</p>
       <p><a href="${appUrl(`/tradesman/leads/${lead.id}`)}">View the lead</a></p>`,
    );
  }
  return created;
}

/** When a tradesman is approved (or reactivated), send them open jobs from the last 30 days that match. */
export async function matchOpenJobsFor(tradesmanId: string) {
  const t = await prisma.tradesmanProfile.findUnique({ where: { id: tradesmanId }, include: { categories: true } });
  if (!t) return 0;
  const jobs = await prisma.job.findMany({
    where: {
      status: "OPEN",
      createdAt: { gte: new Date(Date.now() - 30 * 86_400_000) },
      categoryId: { in: t.categories.map((c) => c.categoryId) },
      leads: { none: { tradesmanId } },
    },
    select: { id: true },
  });
  let n = 0;
  for (const j of jobs) n += await matchJob(j.id);
  return n;
}
