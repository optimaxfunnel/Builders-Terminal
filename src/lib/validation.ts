// Shared validation used by both the browser forms and the API routes.
import { z } from "zod";
import { UK_POSTCODE } from "./postcode";

export const CHAT_MESSAGE_MAX = 1000;
export const CHAT_NOTES_MAX = 4000;

const name = (label: string) => z.string().trim().min(1, `${label} is required`).max(60, `${label} is too long`);
const email = z.string().trim().toLowerCase().min(1, "Email is required").email("Enter a valid email address").max(120);
const ukPhone = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .refine((v) => /^(\+44\s?|0)\d[\d\s]{8,12}$/.test(v), "Enter a valid UK phone number");
const password = z.string().min(8, "Password must be at least 8 characters").max(100);
const postcode = z
  .string()
  .trim()
  .min(1, "Postcode is required")
  .refine((v) => UK_POSTCODE.test(v), "Enter a valid UK postcode, e.g. SW1A 1AA");

export const jobStepSchemas = {
  1: z.object({ categoryId: z.coerce.number().int().positive("Choose what you need done") }),
  2: z.object({ subCategoryId: z.coerce.number().int().positive("Choose a type of service") }),
  3: z.object({
    propertyType: z.enum(["DOMESTIC", "COMMERCIAL"], { errorMap: () => ({ message: "Choose the type of property" }) }),
    timing: z.enum(["ASAP", "WEEKS_2", "MONTH", "FLEXIBLE"], { errorMap: () => ({ message: "Choose when you need it done" }) }),
    size: z.enum(["SMALL", "MEDIUM", "LARGE", "MAJOR"], { errorMap: () => ({ message: "Choose the size of the job" }) }),
  }),
  4: z.object({
    description: z.string().trim().min(20, "Please describe the job in at least 20 characters").max(3000),
  }),
  5: z.object({ title: z.string().trim().min(5, "Headline must be at least 5 characters").max(100) }),
  6: z.object({ postcode, email, name: name("Name"), phone: ukPhone }),
};

export const jobSchema = jobStepSchemas[1]
  .merge(jobStepSchemas[2])
  .merge(jobStepSchemas[3])
  .merge(jobStepSchemas[4])
  .merge(jobStepSchemas[5])
  .merge(jobStepSchemas[6])
  .extend({ source: z.string().max(200).optional() });

export const jobUpdateSchema = z.object({
  title: z.string().trim().min(5).max(100).optional(),
  description: z.string().trim().min(20).max(3000).optional(),
  status: z.enum(["OPEN", "CLOSED"]).optional(),
  closedReason: z.string().trim().max(200).optional(),
});

export const contactSchema = z.object({
  name: name("Your name"),
  email,
  phone: ukPhone,
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
});

/** Details the chat assistant passes to the team: a name, a message, and a phone number or an email address. */
export const chatHandoverSchema = z
  .object({
    name: name("Name"),
    email: email.optional().or(z.literal("")),
    phone: ukPhone.optional().or(z.literal("")),
    message: z.string().trim().min(5, "Message is too short").max(2000, "Message is too long"),
  })
  .refine((d) => d.email || d.phone, { message: "Ask for a phone number or an email address", path: ["phone"] });

export const chatMessageSchema = z.object({
  message: z.string().trim().min(1, "Type a message").max(CHAT_MESSAGE_MAX, `Please keep it under ${CHAT_MESSAGE_MAX} characters`),
  page: z.string().max(200).optional(),
});

export const chatNotesSchema = z.object({ notes: z.string().trim().max(CHAT_NOTES_MAX, `Please keep it under ${CHAT_NOTES_MAX} characters`) });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
  userType: z.enum(["CUSTOMER", "TRADESMAN"]).optional(),
});

export const magicLinkSchema = z.object({ email });

export const registerSchema = z
  .object({
    firstName: name("First name"),
    lastName: name("Last name"),
    email,
    password,
    passwordConfirmation: z.string(),
    acceptTerms: z.literal(true, { errorMap: () => ({ message: "Please accept the terms and conditions" }) }),
  })
  .refine((d) => d.password === d.passwordConfirmation, {
    message: "Passwords do not match",
    path: ["passwordConfirmation"],
  });

export const tradesmanStepSchemas = {
  1: z.object({ firstName: name("First name"), lastName: name("Last name"), phone: ukPhone, email, password }),
  2: z
    .object({
      description: z.string().trim().max(2000).optional().or(z.literal("")),
      businessAddress: z.string().trim().max(200).optional().or(z.literal("")),
      town: z.string().trim().max(80).optional().or(z.literal("")),
      postcode,
      maxDistanceMiles: z.coerce
        .number({ invalid_type_error: "Select a distance" })
        .refine((v) => [5, 10, 15, 20, 25].includes(v), "Select a distance"),
      businessType: z.enum(["SOLE_TRADER", "LIMITED_COMPANY", "ORDINARY_PARTNERSHIP", "LIMITED_PARTNERSHIP"], {
        errorMap: () => ({ message: "Select a business type" }),
      }),
      tradingName: z.string().trim().max(120).optional().or(z.literal("")),
      registeredCompanyName: z.string().trim().max(120).optional().or(z.literal("")),
      companyNumber: z.string().trim().max(20).optional().or(z.literal("")),
    })
    .refine((d) => d.businessType !== "LIMITED_COMPANY" || (d.registeredCompanyName && d.companyNumber), {
      message: "Limited companies must give the registered name and number",
      path: ["companyNumber"],
    }),
  3: z.object({ categoryIds: z.array(z.coerce.number().int()).min(1, "Choose at least one trade") }),
};

export const tradesmanSchema = z.object({
  ...tradesmanStepSchemas[1].shape,
  ...tradesmanStepSchemas[2].innerType().shape,
  ...tradesmanStepSchemas[3].shape,
});

export const tradesmanProfileSchema = tradesmanStepSchemas[2].innerType().extend({
  phone: ukPhone,
  categoryIds: z.array(z.coerce.number().int()).min(1, "Choose at least one trade"),
});

export const forgotSchema = z.object({ email });
export const resetSchema = z
  .object({ token: z.string().min(10), password, passwordConfirmation: z.string() })
  .refine((d) => d.password === d.passwordConfirmation, { message: "Passwords do not match", path: ["passwordConfirmation"] });

export type FieldErrors = Record<string, string>;

/** Turn a zod result into a flat { field: message } map. */
export function errorsOf(result: z.SafeParseReturnType<unknown, unknown>): FieldErrors {
  if (result.success) return {};
  const out: FieldErrors = {};
  for (const i of result.error.issues) {
    const k = i.path.join(".");
    if (!out[k]) out[k] = i.message;
  }
  return out;
}
