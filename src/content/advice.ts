import type { AdviceArticle } from "./types";

// Advice centre articles. Slugs match the reference site; copy is original.
// General guidance only, not legal advice. Check GOV.UK and your local
// authority for current rules.
export const ADVICE: AdviceArticle[] = [
  {
    slug: "advice-planning-permission",
    title: "Planning permission",
    metaTitle: "Planning permission explained",
    description: "What planning permission is, which projects need it, and how to apply.",
    section: "guides",
    icon: "planning",
    body: `## Introduction

Planning permission is the formal approval from your local council to carry out certain types of building work or change how a building is used. Getting it wrong can mean being ordered to undo the work, so it's worth understanding before you start.

## What is planning permission?

It's the council's way of controlling development. They decide whether a proposal is acceptable based on its appearance, its effect on neighbours, its impact on the street, and local planning policy.

## What sort of projects need planning permission?

- Building a new house or flat
- Most extensions that go beyond permitted development limits
- Changing the use of a building, for example from a shop to a home
- Work to a listed building or in a conservation area (often)
- Significant changes to the front of a property

## What sort of projects don't need planning permission?

Many smaller projects fall under **permitted development** rights, including some rear extensions, loft conversions and outbuildings. See our [permitted development guide](/advice-permitted-development).

## How do I apply for planning permission?

1. Check your council's local plan and any conservation area rules.
2. Get drawings prepared, usually by an architect or architectural technician.
3. Submit online through the Planning Portal with the fee.
4. The council consults neighbours and makes a decision.

## How long does it usually take?

Householder applications are usually decided within **8 weeks**. Major applications can take 13 weeks or more. If you're refused, you can revise and resubmit or appeal.`,
  },
  {
    slug: "advice-building-regulations",
    title: "Building regulations",
    metaTitle: "Building regulations explained",
    description: "What Building Regulations cover, how they differ from planning, and how to get approval.",
    section: "guides",
    icon: "regs",
    body: `## Introduction

The Building Regulations are minimum standards for design, construction and alterations to buildings. They cover structure, fire safety, insulation, ventilation, drainage and more.

## What are Building Regulations?

They're national rules, set out in "Approved Documents", that make sure buildings are safe, healthy and energy efficient. They apply whether or not you need planning permission.

## What's the difference from planning permission?

Planning is about **whether** you can build something and how it looks. Building Regulations are about **how** it is built. Many projects need both. Some need only one.

## What is Building Control?

Building Control checks that work complies. You can use your council's Building Control team or an approved private inspector.

## How do I get approval?

- **Full plans application:** detailed drawings are checked before work starts. This is best for larger projects.
- **Building notice:** work starts after 48 hours' notice and is inspected as it goes. This suits small jobs.

## Sign-off by Building Control

When the work is finished and inspected, you get a completion certificate. Keep it, because you'll need it when you sell.

## Sign-off by a Competent Person

Registered tradespeople, such as electricians, gas engineers and window fitters, can self-certify certain work. They notify Building Control for you.`,
  },
  {
    slug: "advice-permitted-development",
    title: "Permitted development",
    metaTitle: "Permitted development: an alternative to planning",
    description: "Which home improvements you can carry out without a full planning application.",
    section: "guides",
    icon: "permitted",
    body: `## Permitted development: an alternative to planning

Permitted development (PD) rights let you make certain changes to a house without applying for planning permission, as long as you stay within set limits. Flats and maisonettes don't have PD rights.

## You can build an extension

Single-storey rear extensions can usually extend up to 3m (attached houses) or 4m (detached houses), with height limits. Larger extensions may be possible under the prior approval scheme.

## You can convert your loft

Loft conversions are often PD, within volume limits of 40m³ for terraced houses and 50m³ for others. Dormers can't face the road.

## You can build a porch

A porch is usually allowed if it's under 3m² in floor area, under 3m high, and at least 2m from the boundary with the road.

## You can build a shed or greenhouse

Outbuildings are allowed if they're single storey, within height limits, and cover no more than half the garden.

## You can add windows and doors

New openings are usually allowed if they use similar materials. Side-facing upper windows must be obscure-glazed and non-opening below 1.7m.

## Your permitted development rights

Rights can be removed by the council (an "Article 4 direction"), and they're restricted in conservation areas. For certainty, apply for a **Lawful Development Certificate**.`,
  },
  {
    slug: "hiring-advice",
    title: "Hiring advice",
    metaTitle: "Advice on hiring a tradesman",
    description: "How to choose, hire and work with tradespeople for a successful project.",
    section: "hub",
    icon: "hiring",
    body: `## Before you post your job

Be clear about what you want done, your rough budget and when you'd like it finished. Photos and measurements help tradespeople give accurate prices.

## Choosing a tradesman

- Get at least three quotes for larger jobs
- Look at recent work and speak to previous customers
- Check insurance and any trade registrations, such as Gas Safe or NICEIC
- Make sure you get on well. You'll be working closely together

## Agreeing the work

Put the scope, price, payment schedule and timescale in writing. See [understanding contracts](/advice-understanding-contracts).

## Paying

Never pay the full amount upfront. A small deposit for materials is normal on bigger jobs. Then pay in stages as work is completed.

## During the job

Keep communicating. Agree any changes and their costs in writing before the work is done.

## Safety

Read our [electrical safety](/advice-electrical-safety), [gas safety](/advice-gas-safety) and [carbon monoxide](/advice-carbon-monoxide) guides.`,
  },
  {
    slug: "pricing-advice",
    title: "Pricing guides",
    metaTitle: "Pricing guides",
    description: "Rough costs for common home improvement jobs in London to help you budget.",
    section: "hub",
    icon: "pricing",
    body: `## How to use these guides

Before you start any project, you'll want a good idea of what it will cost. The ranges below are rough London guides for labour and standard materials. Your quotes will vary with access, specification and the condition of the property.

## Typical costs

| Job | Typical range |
| --- | --- |
| Full house rewire (3-bed) | £5,000 – £9,000 |
| Consumer unit replacement | £500 – £1,000 |
| Combi boiler replacement | £2,500 – £4,500 |
| Bathroom refit (standard) | £7,000 – £14,000 |
| Kitchen fit (labour only) | £3,000 – £7,000 |
| Single-storey rear extension | £2,200 – £3,500 per m² |
| Loft conversion (dormer) | £50,000 – £80,000 |
| Re-roof (terraced house) | £8,000 – £15,000 |
| Interior painting, per room | £350 – £800 |

## What affects price

- **Access and parking:** London parking permits and skip licences add cost.
- **Specification:** finishes and fittings vary hugely in price.
- **Surprises:** older homes often hide problems. Keep a 10–15% contingency.

## Getting accurate quotes

Post your job with clear details and photos, so tradespeople can give you comparable prices.`,
  },
  {
    slug: "advice-electrical-safety",
    title: "Electrical safety",
    metaTitle: "Electrical safety in your home",
    description: "Which electrical work must be notified, and how to choose a registered electrician.",
    section: "safety",
    icon: "electric",
    body: `## Electrical safety in your home

Faulty electrics cause thousands of house fires every year. In England, electrical work in homes is covered by Part P of the Building Regulations.

## What electrical work must be notified to Building Control?

- Installing a new circuit
- Replacing a consumer unit (fuse box)
- Any work in a bathroom zone close to a bath or shower

Like-for-like replacements of sockets, switches and light fittings usually don't need notifying.

## How do I notify my electrical work?

The easiest way is to use an electrician registered with a **Competent Person Scheme**. They will self-certify the work and send you a certificate. Otherwise, apply to Building Control before work starts.

## Electrical Competent Person Schemes

Look for NICEIC, NAPIT, ELECSA or similar registration. You can check a contractor on the Electrical Competent Person register.`,
  },
  {
    slug: "advice-gas-safety",
    title: "Gas safety",
    metaTitle: "Gas safety in your home",
    description: "Gas work must be done by a Gas Safe registered engineer. Here's what to check.",
    section: "safety",
    icon: "gas",
    body: `## Gas safety in your home

By law, anyone working on gas appliances or pipework in your home must be on the **Gas Safe Register**.

## What gas work must be carried out by a Gas Safe registered engineer?

- Installing, servicing or repairing boilers
- Fitting gas hobs, cookers and fires
- Moving or altering gas pipework
- Landlord gas safety checks

## Before you allow work to start

- Ask to see the engineer's **Gas Safe ID card**. Check the photo and the categories of work they're qualified for on the back.
- Check the engineer online at the Gas Safe Register website.
- Make sure you'll get a certificate for new installations.

## Finding Gas Safe engineers

When you post a "Gas work" job on Builders Terminal, it's sent to tradesmen who registered for gas work. Always confirm their Gas Safe registration yourself.`,
  },
  {
    slug: "advice-carbon-monoxide",
    title: "Carbon monoxide safety",
    metaTitle: "Carbon monoxide: an invisible danger",
    description: "How to prevent and spot carbon monoxide poisoning at home.",
    section: "safety",
    icon: "co",
    body: `## Carbon monoxide: an invisible danger

Carbon monoxide (CO) is a poisonous gas with no colour, taste or smell. It's produced when fuels like gas, oil, coal and wood don't burn fully.

## What is carbon monoxide poisoning?

CO stops your blood carrying oxygen. Low levels cause flu-like symptoms. High levels can kill within minutes.

## Prevention is better than cure

- Have boilers and gas appliances serviced every year
- Fit an audible CO alarm in every room with a fuel-burning appliance
- Keep vents and flues clear
- Have chimneys swept regularly

## Spot the signs

Headaches, dizziness, nausea, breathlessness, collapse and loss of consciousness. Look out for symptoms that ease when you leave the house, or that several people in the house share. Warning signs on appliances include yellow or orange flames, soot and excess condensation.

## More information about carbon monoxide

If you suspect a leak, turn off appliances, open windows, leave the property and call the **Gas Emergency Service on 0800 111 999**. Seek medical help.`,
  },
  {
    slug: "advice-understanding-contracts",
    title: "Understanding contracts",
    metaTitle: "Understanding contracts",
    description: "Why a written agreement matters and what it should include.",
    section: "working",
    icon: "contract",
    body: `## Understanding contracts

A contract doesn't have to be complicated, but it should leave no doubt about what's been agreed.

## When should you have a written contract?

Ideally for every job. It's essential for anything over a few hundred pounds or lasting more than a day or two.

## What is "mutual assent"?

Both sides must agree to the same terms. Writing the terms down avoids "I thought you meant…" disputes later.

## Make sure to agree on terms

- A detailed description of the work and the materials
- The total price, and whether it's a fixed price or an estimate
- The payment schedule, linked to stages of work
- Start and finish dates
- Who gets permissions and who removes waste
- How changes ("variations") will be priced and agreed

## Working with your builder

Keep a simple log of decisions and changes, and confirm them by email or message.

## Contract templates

Trade bodies such as the FMB and JCT publish homeowner contract templates.`,
  },
  {
    slug: "advice-dealing-dispute",
    title: "Dealing with disputes",
    metaTitle: "Dealing with disputes",
    description: "What to do if things go wrong with your job.",
    section: "working",
    icon: "dispute",
    body: `## Dealing with disputes

Most problems can be sorted out by talking early and calmly. If they can't, here's what to do.

## Help and advice if things go wrong

1. Raise the issue with the tradesman straight away, in writing, with photos.
2. Refer back to your written agreement.
3. Give them a reasonable chance to put it right.

## Trade associations

If the tradesman belongs to a trade body, it may offer a complaints or conciliation service.

## Citizens Advice

Citizens Advice can explain your consumer rights under the Consumer Rights Act 2015. Work must be carried out with reasonable care and skill.

## Independent mediation

Mediation is cheaper and faster than court. If it fails, small claims court is an option for claims up to £10,000.`,
  },
  {
    slug: "advice-building-noise",
    title: "Building noise",
    metaTitle: "Building noise",
    description: "Noisy work hours, being a good neighbour, and what to do about noise.",
    section: "working",
    icon: "noise",
    body: `## Building noise

Building work is noisy, but there are sensible limits.

## Typical permitted hours

Most London councils expect noisy work only between **8am and 6pm on weekdays** and **8am and 1pm on Saturdays**, with none on Sundays or bank holidays. Check your council's guidance.

## Being a good neighbour

- Tell neighbours before work starts and give them a contact number
- Agree where skips and deliveries go
- Keep the site tidy and keep dust under control

## If noise becomes a problem

Talk to the person responsible first. If that doesn't work, contact your council's environmental health or noise team.`,
  },
  {
    slug: "advice-trust-marks",
    title: "Trust marks",
    metaTitle: "Trust marks and accreditations",
    description: "The accreditations and schemes that help you choose a reputable tradesman.",
    section: "hub",
    icon: "trust",
    body: `## Trust marks

Accreditations don't guarantee perfect work, but they show a tradesman has met certain standards and is accountable to someone.

## Schemes to look for

- **TrustMark:** the government-endorsed quality scheme for work in and around the home.
- **Gas Safe Register:** a legal requirement for gas work.
- **NICEIC / NAPIT:** electrical competent person schemes.
- **FENSA / CERTASS:** replacement windows and doors.
- **Federation of Master Builders (FMB):** a trade association for builders.

## How to check

Always check membership on the scheme's own website. Logos are easy to copy.`,
  },
];

export const ADVICE_BY_SLUG = Object.fromEntries(ADVICE.map((a) => [a.slug, a]));

// The reference site used the misspelt slug /advice-building-noice. We serve
// the corrected slug and redirect the old one (see next.config.ts).
