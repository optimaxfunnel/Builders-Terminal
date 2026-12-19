# GHL forms and surveys for the Builders Terminal website

Everything to build in GoHighLevel (GHL) so it matches the forms on the deployed website (`builders-terminal-website.html`). Field labels, options and help text below are copied from the website, so customers see the same questions in both places.

## Summary: what to create

| # | Name in GHL | GHL type | Website page it matches | Required? |
|---|---|---|---|---|
| 1 | Post a Job | **Survey** (5 slides) | Post a job | Yes |
| 2 | Tradesman Sign Up | **Survey** (3 slides) | Sign up as a tradesman | Yes |
| 3 | Contact Us | **Form** | Contact us | Yes |
| 4 | Member Sign Up | **Form** | Sign up | Yes |
| 5 | Tradesman Documents | **Form** | Trade account → documents | Recommended (the site promises document checks) |
| 6 | Sign-in Link Request | **Form** | Sign in → "Email me a sign-in link" | Optional |

**Not a form:** **Sign in** (email + password) is handled by the GHL **Client Portal / Memberships** login page. Never build a GHL form that asks for a password: GHL forms can't create logins, and storing passwords in fields isn't safe.

**Before you start:** create the custom fields in [section A](#a-custom-fields-create-these-first) first. Every form below saves into them.

---

## A. Custom fields (create these first)

**Settings → Custom Fields → Add Field.** Put them in a folder called **Builders Terminal**. Object: **Contact** (see the note below about jobs).

| Custom field name | GHL field type | Options | Used by |
|---|---|---|---|
| Job Type | Radio | One job for one trade · A big project with several trades | Post a Job |
| Job Category | Dropdown (single) | the 15 trades (list in [section B](#b-option-lists)) | Post a Job |
| Job Service | Single line | (the chosen service, e.g. "Extension") | Post a Job |
| Job Timing | Radio | As soon as possible · Within 2 weeks · Within a month · I am flexible | Post a Job |
| Job Description | Multi line | | Post a Job |
| Job Headline | Single line | | Post a Job |
| Job Photos | File upload | up to 6 files | Post a Job |
| Job Source Page | Single line | (filled by a hidden field) | Post a Job |
| Account Type | Dropdown (single) | Customer · Tradesman | Member Sign Up, Tradesman Sign Up |
| Business Description | Multi line | | Tradesman Sign Up |
| Max Travel Distance | Dropdown (single) | 5 miles · 10 miles · 15 miles · 20 miles · 25+ miles | Tradesman Sign Up |
| Business Type | Dropdown (single) | Sole Trader · Limited Company · Ordinary Partnership · Limited Partnership | Tradesman Sign Up |
| Trading Name | Single line | | Tradesman Sign Up |
| Company Registration Number | Single line | | Tradesman Sign Up |
| Trades | Checkbox (multiple) | the 15 trades | Tradesman Sign Up |
| Website Message | Multi line | | Contact Us |
| Document Type | Dropdown (single) | 6 options (section B) | Tradesman Documents |
| Document Reference | Single line | | Tradesman Documents |
| Document Expiry Date | Date picker | | Tradesman Documents |
| Document File | File upload | 1 file | Tradesman Documents |

Standard GHL fields (no need to create): **First Name, Last Name, Full Name, Email, Phone, Address, City, Postal Code, Company Name.**

> **Note on jobs:** a contact's custom field holds only the *latest* value. If one customer posts several jobs, the older job's details are overwritten on the contact. To keep every job separately, also create the Job fields as **Opportunity custom fields** (Settings → Custom Fields → Opportunity), and copy them onto the job's opportunity in the workflow.

---

## B. Option lists

**The 15 trades** (for *Job Category*, *Trades* and the trade question), exactly as on the website:
1. New build and general building
2. Plumbing
3. Central heating
4. Demolition and clearance
5. Electrical
6. Extensions
7. Gas work
8. Handyman
9. Kitchen fitting
10. Roofing
11. Security systems
12. Tiling
13. Windows and door fitting
14. Bathroom fitting
15. Painting and decorating

**Service types for "New build and general building"** (the only trade the website gives service options for):
Extension · Loft conversion · Renovation or refurbishment · Brickwork or garden walls · Removing or altering a wall · Something else or several jobs

**Document types** (Tradesman Documents):
Public liability insurance · Gas Safe registration · Electrical competent person scheme (for example NICEIC or NAPIT) · Qualification · Other document · Developer or main contractor accreditation (for big projects)

---

## 1. Post a Job (Survey)

| Setting | Value |
|---|---|
| GHL type | **Sites → Surveys → Add Survey** |
| Name | Post a Job |
| Slides | 5 (one per website step) |
| Thank-you message | Thank you! Your job has been posted. We'll be in touch shortly. |
| Website page | Post a job |

### Slide 1: What would you like to have done?

| Label (as on website) | GHL field type | Saves to | Required | Options / help text |
|---|---|---|---|---|
| Is this one job, or a big project? | Radio | Job Type | Yes | **One job for one trade**: *For example fixing a leak, rewiring a room or fitting a kitchen.* **A big project with several trades**: *For example a whole-house refurbishment, or an extension with new electrics, heating and plastering.* |
| What would you like to have done? | Dropdown | Job Category | Yes | the 15 trades; placeholder "Choose a trade". Query key `category` |

### Slide 2: What type of service do you need?

| Label | GHL field type | Saves to | Required | Options / help text |
|---|---|---|---|---|
| What type of service do you need? | Radio | Job Service | Yes | Extension · Loft conversion · Renovation or refurbishment · Brickwork or garden walls · Removing or altering a wall · Something else or several jobs |

**Slide logic:** show this slide only when *Job Category* = **New build and general building**. For every other trade, use **Jump to slide 3**. The website shows "There are no options to choose for this trade" there.

### Slide 3: Describe your job in detail

| Label | GHL field type | Saves to | Required | Options / help text |
|---|---|---|---|---|
| Describe your job in detail | Multi line | Job Description | Yes | *Good descriptions get better responses. Say what needs doing, where in the home, any materials you already have, and anything a trade should know. Do not include your phone number or email: trades get those only after you shortlist them.* |
| When do you need it done? | Radio | Job Timing | Yes | As soon as possible · Within 2 weeks · Within a month · I am flexible |
| Photos (optional) | File upload | Job Photos | No | *Up to 6 photos, JPEG, PNG or WebP, 10 MB each.* Allow multiple files. |

### Slide 4: Give your job a headline

| Label | GHL field type | Saves to | Required | Options / help text |
|---|---|---|---|---|
| Give your job a headline | Single line | Job Headline | Yes | *More tradespeople show interest in jobs with a clear headline.* Placeholder: *Replace a leaking kitchen tap* |

### Slide 5: Postcode and contact details

| Label | GHL field type | Saves to | Required | Options / help text |
|---|---|---|---|---|
| Postcode for the job | Postal Code (standard) | Postal Code | Yes | *Trades only see the first half, for example SW17.* |
| Your name | Full Name (standard) | Full Name | Yes | Section text: *Private details. Only you and Builders Terminal staff can see these. A trade sees them only after you shortlist them.* |
| Phone number | Phone (standard) | Phone | Yes | |
| Email address | Email (standard) | Email | Yes | |
| *(hidden)* Source page | Hidden field | Job Source Page | No | Query key `source` |

**Submit button text:** Post my job

---

## 2. Tradesman Sign Up (Survey)

| Setting | Value |
|---|---|
| GHL type | **Sites → Surveys → Add Survey** |
| Name | Tradesman Sign Up |
| Slides | 3 (same steps as the website) |
| Thank-you message | Thank you for applying! We'll review your details and email you shortly. |
| Website page | Sign up as a tradesman |

### Slide 1: Sign up to be a tradesperson

| Label | GHL field type | Saves to | Required | Notes |
|---|---|---|---|---|
| First name | First Name (standard) | First Name | Yes | |
| Last name | Last Name (standard) | Last Name | Yes | |
| Phone number | Phone (standard) | Phone | Yes | |
| Email | Email (standard) | Email | Yes | |
| *(hidden)* Account type | Hidden field, value **Tradesman** | Account Type | No | |

The website's **Password** box is **not** recreated. Tradesmen set their password through the GHL portal or membership invite after you approve them.

### Slide 2: About your business

| Label | GHL field type | Saves to | Required | Options / help text |
|---|---|---|---|---|
| Please tell us about your business, your experience and the type of work you normally undertake. | Multi line | Business Description | No | *Customers see this on your profile, so do not include phone numbers or email addresses.* |
| Business address | Address (standard) | Address | No | |
| Town | City (standard) | City | No | |
| Postcode | Postal Code (standard) | Postal Code | No | |
| What is the maximum distance you are willing to travel for work? | Dropdown | Max Travel Distance | Yes | 5 miles · 10 miles · 15 miles · 20 miles · 25+ miles. *This helps us decide which jobs to send you. After signing up you also choose the London boroughs you cover.* |
| Business type | Dropdown | Business Type | Yes | Sole Trader · Limited Company · Ordinary Partnership · Limited Partnership |
| Trading name | Single line | Trading Name | No | |
| Registered company name | Company Name (standard) | Company Name | No | Show only if Business type = Limited Company or Limited Partnership |
| Company registration number | Single line | Company Registration Number | No | Show only if Business type = Limited Company or Limited Partnership |

### Slide 3: Choose your trades

| Label | GHL field type | Saves to | Required | Options / help text |
|---|---|---|---|---|
| Choose your trades | Checkbox (multiple) | Trades | Yes (at least one) | the 15 trades. *Tick every trade you do. Your main trade first is fine; you can change these later.* |
| By finishing you agree to our terms for tradespeople | Terms & Conditions | | Yes | link to your terms for tradespeople |

---

## 3. Contact Us (Form)

| Setting | Value |
|---|---|
| GHL type | **Sites → Forms → Builder → Add Form** |
| Name | Contact Us |
| Thank-you message | Thank you! Your message has been sent. We'll get back to you soon. |
| Website page | Contact us |

| Label | GHL field type | Saves to | Required |
|---|---|---|---|
| Your Name | Full Name (standard) | Full Name | Yes |
| Your Email | Email (standard) | Email | Yes |
| Your Phone Number | Phone (standard) | Phone | Yes |
| Your Message | Multi line | Website Message | Yes |
| *(spam protection)* | **Captcha** | | Yes |

**Submit button text:** Send message. The website uses a hidden "Website" spam-trap box; in GHL, use the built-in **Captcha** field instead.

---

## 4. Member Sign Up (Form)

| Setting | Value |
|---|---|
| GHL type | **Sites → Forms → Builder → Add Form** |
| Name | Member Sign Up |
| Thank-you message | Thank you for signing up! Check your email for your account invitation. |
| Website page | Sign up |

| Label | GHL field type | Saves to | Required | Notes |
|---|---|---|---|---|
| First Name | First Name (standard) | First Name | Yes | |
| Last Name | Last Name (standard) | Last Name | Yes | |
| Email | Email (standard) | Email | Yes | |
| I accept the Terms and conditions and Privacy Policy | Terms & Conditions | | Yes | link both pages |
| *(hidden)* Account type | Hidden field, value **Customer** | Account Type | No | |

**Submit button text:** Sign Up. Leave out the website's **Password / Repeat Password** boxes: the workflow sends a Client Portal or membership invite, and the customer sets their password there.

---

## 5. Tradesman Documents (Form)

For approved tradesmen to upload their insurance and registrations. The website says every document is checked before jobs are sent.

| Setting | Value |
|---|---|
| GHL type | **Sites → Forms → Builder → Add Form** |
| Name | Tradesman Documents |
| Thank-you message | Thank you! We've received your document and will check it shortly. |
| Where to use it | Send the link to tradesmen after approval, or place it in their Client Portal |

| Label | GHL field type | Saves to | Required | Options / help text |
|---|---|---|---|---|
| Email | Email (standard) | Email | Yes | the email they signed up with, so it matches their contact |
| Type of document | Dropdown | Document Type | Yes | the 6 document types (section B) |
| Policy number, registration number or qualification | Single line | Document Reference | Yes | *For example: insurer and policy number, or Gas Safe number.* |
| Expiry date (if it has one) | Date picker | Document Expiry Date | No | |
| Document | File upload | Document File | Yes | *PDF, JPEG, PNG or WebP, up to 5 MB.* |

**Submit button text:** Upload document. One document per submission; tradesmen submit again for each document. In the workflow, add a tag such as `Doc: Gas Safe – pending` and a task for your team to check it.

---

## 6. Sign-in Link Request (Form, optional)

On the website's Sign in page, this is the "Email me a sign-in link" box.

| Label | GHL field type | Saves to | Required |
|---|---|---|---|
| Email address | Email (standard) | Email | Yes |

**Submit button text:** Email me a sign-in link. The workflow emails them your Client Portal login link; the portal itself has "Forgot password". If you'd rather not build this form, link the website's box straight to the portal login page.

---

## C. Sign in (not a form)

Use **Client Portal** (or **Memberships**). The website's **Login** button should open the portal login page. Customers and tradesmen get access through the invite your workflow sends after **Member Sign Up** (customers) or after you approve a **Tradesman Sign Up**.

## D. Optional: a calendar

The deployed website doesn't have a booking page. If you want customers or tradesmen to book a call: **Calendars → New calendar**, 15–30 minutes, with the default booking fields (name, email, phone) plus an optional "What would you like to talk about?" (multi line).

## E. Connecting these to the website

The deployed website currently sends its **own** forms to your GHL **Inbound Webhook** (see `GHL_WEBHOOK_WORKFLOW.md`). You can use these GHL forms in either of two ways:

1. **Keep the website's forms and the webhook.** Use the custom fields above as the places the workflow saves each answer to. The website's field names match: e.g. `job_title` → Job Headline, `trades` → Trades.
2. **Show these GHL forms and surveys on the website instead.** Replace each website form with the matching GHL embed. This needs a change to the website file, which I can make once the forms exist.

Either way, set up the workflow on each form or survey (trigger **Form Submitted** or **Survey Submitted**): tag the contact, create the opportunity and send the emails, as described in the workflow guide.
