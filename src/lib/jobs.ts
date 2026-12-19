import "server-only";
import { prisma } from "./db";
import { appUrl, esc, sendMail } from "./mail";
import { lookupPostcode, milesBetween, normalisePostcode } from "./postcode";
import { jobReference } from "./format";
import { canReceiveLeads, cardRequired } from "./tradesman";

/** The outward part of a postcode ("SW19 2AB" becomes "SW19"). Tradesmen see only this until shortlisted. */
export const outward = (pc: string) => pc.split(" ")[0];

/** Maximum distance a tradesman will travel. "25+" is treated as 40 miles. */
const effectiveRadius = (miles: number) => (miles >= 25 ? 40 : miles);

type NewJob = {
  categoryId: number;
  subCategoryId: number;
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

export async function createJob(input: NewJob, sessionUserId?: string | null) {
  const postcode = normalisePostcode(input.postcode);
  if (!postcode) throw new JobError("Enter a valid UK postcode", "postcode");

  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) throw new JobError("Choose what you need done", "categoryId");
  const sub = await prisma.subCategory.findFirst({ where: { id: input.subCategoryId, categoryId: input.categoryId } });
  if (!sub) throw new JobError("Choose a type of service", "subCategoryId");

  // Attach the job to the signed-in customer, an existing customer with that email, or a new guest customer.
  let customer = sessionUserId ? await prisma.user.findUnique({ where: { id: sessionUserId } }) : null;
  if (customer && customer.role !== "CUSTOMER") {
    throw new JobError("You're signed in as a tradesman or admin. Log out to post a job as a customer.");
  }
  let accountExists = Boolean(customer?.passwordHash);
  if (!customer) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing && existing.role !== "CUSTOMER") {
      throw new JobError("This email is registered to a tradesman account. Please use a different email.", "email");
    }
    const [firstName, ...rest] = input.name.trim().split(/\s+/);
    customer =
      existing ??
      (await prisma.user.create({
        data: { role: "CUSTOMER", email: input.email, firstName, lastName: rest.join(" "), phone: input.phone },
      }));
    accountExists = Boolean(customer.passwordHash);
  }

  const geo = await lookupPostcode(postcode);
  const job = await prisma.job.create({
    data: {
      reference: jobReference(),
      customerId: customer.id,
      categoryId: category.id,
      subCategoryId: sub.id,
      title: input.title.trim(),
      description: input.description.trim(),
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

  await sendMail(
    input.email,
    `Your job has been posted (${job.reference})`,
    `<p>Hi ${esc(input.name)},</p>
     <p>Thanks for posting <strong>${esc(job.title)}</strong> (${esc(category.name)} &ndash; ${esc(sub.name)}) in ${esc(postcode)}.</p>
     <p>${matched > 0 ? `We've sent it to ${matched} local tradesm${matched === 1 ? "an" : "en"}.` : "We're finding local tradesmen for you now."} Interested trades will appear in your account. Pick the ones you like and we'll swap contact details.</p>
     <p><a href="${appUrl(accountExists ? "/dashboard" : `/register?email=${encodeURIComponent(input.email)}`)}">${accountExists ? "View your job" : "Create an account to track your job"}</a></p>`,
  );
  if (process.env.ADMIN_NOTIFY_EMAIL) {
    await sendMail(
      process.env.ADMIN_NOTIFY_EMAIL,
      `New job ${job.reference}: ${job.title}`,
      `<p>${esc(category.name)} / ${esc(sub.name)} in ${esc(postcode)}. Matched ${matched} tradesmen. Source: ${esc(input.source ?? "post-job")}.</p><p><a href="${appUrl("/admin/jobs")}">Open admin</a></p>`,
    );
  }

  return { job, matched, accountExists, loggedIn: Boolean(sessionUserId) };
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
    await prisma.jobLead.create({ data: { jobId, tradesmanId: t.id, distance } });
    created++;
    await sendMail(
      t.user,
      `New lead: ${job.title}`,
      `<p>Hi ${esc(t.user.firstName)},</p>
       <p>A new ${esc(job.category.name)} job${job.subCategory ? ` (${esc(job.subCategory.name)})` : ""} has been posted in <strong>${esc(outward(job.postcode))}</strong>${distance != null ? `, about ${distance.toFixed(1)} miles from you` : ""}.</p>
       <blockquote style="border-left:3px solid #3d87eb;padding-left:10px;color:#555">${esc(job.description.slice(0, 400))}</blockquote>
       <p><a href="${appUrl("/tradesman")}">View the lead and register your interest</a></p>`,
    );
  }
  return created;
}
