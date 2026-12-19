# GHL workflow for the website forms (Inbound Webhook)

This connects the forms in `builders-terminal-website.html` (the site deployed on GHL) to GoHighLevel. Every form submission goes to **one GHL workflow**. The workflow saves the person as a **Contact**, fills **Custom Fields**, adds **Tags**, creates **Opportunities** and sends notifications.

Forms connected: **Post a job**, **Contact us**, **Sign up**, **Sign up as a tradesman**, **Forgot password**. **Sign in** doesn't use the webhook: it sends people to your GHL Client Portal login page. **Passwords are never sent to GHL.**

---

## Step 1: Create the custom fields

**Settings → Custom Fields → Add Field** (object: Contact). Create these, all *Single line* unless noted:

| Field name | Type |
|---|---|
| Account Type | Single line |
| Job Category | Single line |
| Job Type | Single line |
| Job Service | Single line |
| Job Timing | Single line |
| Job Headline | Single line |
| Job Description | Multi line |
| Website Message | Multi line |
| Business Description | Multi line |
| Business Address | Single line |
| Max Travel Distance | Single line |
| Business Type | Single line |
| Trading Name | Single line |
| Registered Company Name | Single line |
| Company Number | Single line |
| Trades | Single line |
| Form Page | Single line |

## Step 2: Create two pipelines

**Opportunities → Pipelines → Create**:
- **Jobs**, with stages: *New job → Sent to trades → Quoted → Won → Lost*
- **Tradesman Applications**, with stages: *Pending review → Approved → Rejected*

## Step 3: Create the workflow and trigger

1. **Automation → Workflows → Create Workflow → Start from scratch.** Name it **"Website forms"**.
2. **Add New Trigger → Inbound Webhook.** Copy the **Webhook URL** it shows.
3. Open the website file, find the settings block near the top, and paste the URL:
   ```js
   window.BT_SETTINGS = {
     webhookUrl:        "https://services.leadconnectorhq.com/hooks/…",  // ← paste here
     loginUrl:          "https://…",   // your Client Portal / Membership login page
     tradesmanLoginUrl: ""             // optional: a separate login for tradesmen
   };
   ```
   Re-paste the updated file into the GHL Code element and **publish** the site.
4. On the live site, submit **each form once** with test details: Post a job, Contact us, Sign up, Sign up as a tradesman, Forgot password.
5. Back in the trigger, click **Fetch Sample Requests**, pick the **Post a job** sample, and save. The fields below become available as `{{inboundWebhookRequest.FIELD}}`.

### What the website sends

| Field | Sent by | Example |
|---|---|---|
| `form_type` | all | `post_job`, `contact`, `customer_signup`, `tradesman_signup`, `password_reset` |
| `first_name`, `last_name`, `full_name` | all except password_reset | Jane / Customer / Jane Customer |
| `email` | all | jane@example.com |
| `phone` | post_job, contact, tradesman_signup | 07700 900456 |
| `postcode` | post_job, tradesman_signup | SW17 0AA |
| `job_type` | post_job | One job for one trade |
| `category_label` (and `category`) | post_job | Plumbing (`plumbing`) |
| `service_type` | post_job (when the trade has options) | Extension |
| `timing` | post_job | Within 2 weeks |
| `job_title` | post_job | Fix dripping kitchen tap |
| `job_description` | post_job | Kitchen tap has been dripping… |
| `message` | contact | Do you cover Croydon…? |
| `account_type` | customer_signup, tradesman_signup | Customer / Tradesman |
| `accept_terms` | customer_signup | Yes |
| `business_description`, `business_address`, `town` | tradesman_signup | |
| `max_travel_miles`, `business_type` | tradesman_signup | 10 miles / Limited Company |
| `trading_name`, `registered_company_name`, `company_number` | tradesman_signup | |
| `trades` | tradesman_signup | Plumbing, Gas work |
| `page_title`, `page_url`, `submitted_at`, `source` | all | |

## Step 4: Workflow actions

```
Inbound Webhook
   │
   ├─ 1. Create/Update Contact
   │
   └─ 2. If/Else on form_type
          ├─ post_job ........ Tag "Job posted" → Update fields → Opportunity in Jobs → emails
          ├─ contact ......... Tag "Website enquiry" → notify you → reply to sender
          ├─ customer_signup . Tag "Customer" → portal access → welcome email
          ├─ tradesman_signup  Tag "Tradesman" + trade tags → Opportunity in Applications → emails
          └─ password_reset .. send the portal login / reset link
```

### Action 1: Create/Update Contact (for every form)
Add **Create Contact**, or **Find Contact** then **Update Contact Field**. Map:

| Contact field | Value |
|---|---|
| First Name | `{{inboundWebhookRequest.first_name}}` |
| Last Name | `{{inboundWebhookRequest.last_name}}` |
| Email | `{{inboundWebhookRequest.email}}` |
| Phone | `{{inboundWebhookRequest.phone}}` |
| Postal Code | `{{inboundWebhookRequest.postcode}}` |
| City | `{{inboundWebhookRequest.town}}` |
| Source | `Website` |
| Form Page *(custom)* | `{{inboundWebhookRequest.page_title}}` |

GHL matches existing contacts by email or phone, so the same person filling in two forms stays one contact.

### Action 2: If/Else on `form_type`
Add **If/Else** with 5 branches, each condition *Inbound Webhook → form_type → is → …*:

**Branch "post_job"**
1. **Add Tag:** `Job posted`, plus `Job: {{inboundWebhookRequest.category_label}}`.
2. **Update Contact Field:** Job Category ← `category_label`, Job Type ← `job_type`, Job Service ← `service_type`, Job Timing ← `timing`, Job Headline ← `job_title`, Job Description ← `job_description`.
3. **Create/Update Opportunity:** pipeline **Jobs**, stage **New job**, name `{{inboundWebhookRequest.job_title}} – {{inboundWebhookRequest.postcode}}`, source `Website`.
4. **Internal Notification (email/SMS to you):** "New job: {{job_title}} ({{category_label}}) in {{postcode}}", with name, phone, email, timing and description.
5. **Send Email to contact:** "Thanks, we've received your job '{{job_title}}' and will find local trades for you."

**Branch "contact"**
1. **Add Tag:** `Website enquiry`.
2. **Update Contact Field:** Website Message ← `message`.
3. **Internal Notification:** "New website message from {{full_name}}: {{message}}".
4. *(Optional)* **Add Task:** "Reply to {{full_name}}", due in 1 day.

**Branch "customer_signup"**
1. **Add Tag:** `Customer`. **Update Contact Field:** Account Type ← `account_type`.
2. Give them a login: **Grant Offer Access** (Memberships) or **Send Client Portal invite**, depending on what you use.
3. **Send Email:** welcome email with the login link.

**Branch "tradesman_signup"**
1. **Add Tag:** `Tradesman`, plus one tag per trade. The `trades` field is a list (e.g. "Plumbing, Gas work"), so add If/Else steps like *trades contains "Plumbing" → Add Tag `Trade: Plumbing`*, one for each trade you care about.
2. **Update Contact Field:** Account Type, Business Description, Business Address, Max Travel Distance, Business Type, Trading Name, Registered Company Name, Company Number, Trades.
3. **Create/Update Opportunity:** pipeline **Tradesman Applications**, stage **Pending review**.
4. **Internal Notification:** "New tradesman application: {{full_name}} ({{trades}})".
5. **Send Email:** "Thanks for applying. We'll review your details and email you."
6. When you move the opportunity to **Approved**, a second workflow (trigger: *Pipeline Stage Changed → Approved*) grants their portal or membership access and starts their 14-day trial or £20/month payment (Payments → Products).

**Branch "password_reset"**
1. **Send Email:** "To reset your password, open {{your portal login link}} and choose *Forgot password*." The Client Portal handles the actual reset.

## Step 5: Sending jobs to tradesmen

GHL workflows act on the contact who triggered them, so they can't automatically find other contacts (the tradesmen) and email each one. Two practical ways:
- **Smart Lists:** create one per trade (filter: tag `Trade: Plumbing`, etc.). When a job arrives, open that list and send the job by **bulk email/SMS**, then move the opportunity to *Sent to trades*.
- **Notify yourself and forward:** the internal notification above gives you everything needed to pass the lead on.

## Step 6: Test

1. Publish the workflow.
2. Submit each form on the live site.
3. Check **Contacts** (new contact with tags and custom fields), **Opportunities** (Jobs / Tradesman Applications) and your inbox (notifications).
4. Under the workflow's **Execution Logs**, see each run step by step.

## Notes
- **Inbound Webhook is a premium trigger.** GHL charges a small amount per run.
- **Photos:** the photo upload on Post a job is hidden, because files can't be sent through a webhook. If you need photos, ask customers to reply to the confirmation email with them.
- **Spam:** the Contact form has a hidden spam trap; filled-in spam is silently dropped.
- **If GHL blocks the browser's JSON request,** the website automatically re-sends the same data as a normal form post, which GHL also accepts. Fetch Sample Requests shows the fields either way.
