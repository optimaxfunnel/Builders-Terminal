// Job categories and subcategories, captured from the reference site's
// /get-subcategories endpoint. IDs match the original so links/analytics line up.
export type SeedCategory = {
  id: number;
  name: string;
  slug: string;
  subs: { name: string; description: string }[];
};

export const CATEGORIES: SeedCategory[] = [
  { id: 3, name: "New Build", slug: "new-build", subs: [
    { name: "Building Contractor", description: "Main contractor for a new build or major project" },
    { name: "Local Builder", description: "General building work by a local builder" },
  ]},
  { id: 2, name: "Plumbing", slug: "plumbing", subs: [
    { name: "Boilers", description: "Boiler repairs, servicing and replacement" },
    { name: "Radiators", description: "Install, move, bleed or replace radiators" },
    { name: "Appliances", description: "Washing machines, dishwashers and other appliances" },
    { name: "Fixtures", description: "Bath, shower, toilet, sink, etc." },
    { name: "Blockages & leaks", description: "Blocked drains, flushing toilets, dripping taps, leaks, etc." },
    { name: "Pipework & drainage", description: "Pipes, septic tank" },
  ]},
  { id: 4, name: "Central Heating", slug: "central-heating", subs: [
    { name: "Boiler", description: "Boiler installation, repair or service" },
    { name: "Pipework/ supply", description: "Heating pipework and supply" },
    { name: "Radiator", description: "Radiator installation or repair" },
    { name: "Other or several of the above", description: "A mix of heating jobs" },
  ]},
  { id: 5, name: "Demolition & clearance", slug: "demolition-clearance", subs: [
    { name: "Waste removal only", description: "Remove waste from property, including hazardous materials." },
    { name: "Demolition work", description: "Knock down and remove a whole structure." },
    { name: "Knock down a wall", description: "Knock down and remove walls" },
  ]},
  { id: 6, name: "Electrical", slug: "electrical", subs: [
    { name: "Rewiring", description: "Replacing or updating old wiring" },
    { name: "Install or upgrade fusebox", description: "Fusebox for a main house, outbuilding or a garage." },
    { name: "Install electrical fittings and appliances", description: "Lighting, sockets, switches, extractor fans, appliances, smoke alarms." },
    { name: "Fault or repair", description: "Electrical problems that you need investigated & repaired." },
    { name: "Safety check or certificate", description: "EICR, landlord certificates and inspections" },
    { name: "Others", description: "Any other electrical work" },
  ]},
  { id: 7, name: "Extensions", slug: "extensions", subs: [
    { name: "Rear/ Kitchen extension", description: "Single or double storey rear extension" },
    { name: "Side extension", description: "Side return or wrap-around extension" },
    { name: "Loft conversion", description: "Dormer, hip-to-gable or Velux conversion" },
    { name: "Outbuilding", description: "Garden room, studio or office" },
    { name: "Porch", description: "New or replacement porch" },
  ]},
  { id: 8, name: "Gas work", slug: "gas-work", subs: [
    { name: "Gas safety check", description: "Annual or landlord gas safety certificate" },
    { name: "Service boiler or appliance", description: "Routine service of a boiler, fire or hob" },
    { name: "Install or replace boiler or appliance", description: "New boiler, hob, fire or cooker" },
    { name: "Move or remove boiler or appliance", description: "Relocate or disconnect gas appliances" },
    { name: "Pipework only", description: "New or altered gas pipework" },
    { name: "Problem or repair", description: "Gas fault investigation and repair" },
  ]},
  { id: 9, name: "Handyman", slug: "handyman", subs: [
    { name: "Small", description: "E.g. Small repairs, furniture assembly." },
    { name: "Medium", description: "E.g. Pressure wash, strip and repaint patio." },
    { name: "Large", description: "E.g. Build an outdoor shed." },
    { name: "Other", description: "E.g. Contracts or ongoing projects" },
  ]},
  { id: 10, name: "Kitchen Fitting", slug: "kitchen-fitting", subs: [
    { name: "New kitchen installation", description: "Full kitchen supply and/or fit" },
    { name: "Worktop installation", description: "Laminate, wood, quartz or stone worktops" },
    { name: "Cabinet door refurbishment/ replacement", description: "New fronts, painting or refacing" },
    { name: "Fit appliance (sink, oven, dishwasher, etc.)", description: "Connect and fit kitchen appliances" },
    { name: "Minor Repair", description: "Hinges, drawers, small fixes" },
    { name: "Several of the above or other", description: "A mix of kitchen jobs" },
  ]},
  { id: 11, name: "Roofing", slug: "roofing", subs: [
    { name: "Install or replace a roof", description: "New roof or full re-roof" },
    { name: "Repair or assess an existing roof", description: "Leaks, slipped tiles, flat roof repairs" },
    { name: "Chimney work or repair", description: "Repointing, capping or removal" },
    { name: "Something else", description: "Fascias, soffits, guttering and more" },
  ]},
  { id: 12, name: "Security Systems", slug: "security-systems", subs: [
    { name: "Security alarm system", description: "Burglar alarm installation or repair" },
    { name: "CCTV/ Smart camera", description: "Wired or wireless camera systems" },
    { name: "Entry System", description: "Intercoms, video doorbells, access control" },
    { name: "Smoke alarms", description: "Mains or battery smoke and heat alarms" },
    { name: "Security lights", description: "PIR and floodlights" },
    { name: "Locks", description: "Lock changes and upgrades" },
  ]},
  { id: 13, name: "Tiling", slug: "tiling", subs: [
    { name: "Lay/ replace tiles", description: "Floor or wall tiling" },
    { name: "Repair tiles", description: "Replace cracked or loose tiles" },
    { name: "Re-grout", description: "Remove and replace grout" },
  ]},
  { id: 14, name: "Windows & Door Fitting", slug: "windows-doors", subs: [
    { name: "New windows", description: "uPVC, timber or aluminium windows" },
    { name: "New doors", description: "Internal or external doors" },
    { name: "New windows & external doors", description: "Whole-house glazing projects" },
    { name: "Replace glass", description: "Blown or broken double glazing units" },
  ]},
  { id: 15, name: "Bathroom Fitting", slug: "bathroom-fitting", subs: [
    { name: "Bathroom refurbishment / installation", description: "Completely change a bathroom, or replace a whole suite and redecorate." },
    { name: "Install or replace a fixture", description: "E.g. replace a shower, bath, toilet, sink, etc." },
    { name: "Repair", description: "E.g. pipework, leaks, drainage, tiling, etc." },
    { name: "Tiling", description: "Tiling the floors or walls only" },
    { name: "Other", description: "Other bathroom work" },
  ]},
];

// "Jobs For Tradesmen" list on the home page (deduplicated, each mapped to a
// job category so the link pre-selects it in the Post a Job wizard).
export const TRADE_LINKS: { label: string; categoryId: number }[] = [
  ["Building Work", 3], ["Bathroom Fitters", 15], ["Bricklayers", 3], ["Carpenters", 9],
  ["Carpet Fitters", 9], ["Chimney", 11], ["Conservatory Installers", 7], ["Conversion", 7],
  ["Damp Proofing", 3], ["Demolition Contractors", 5], ["Driveway Pavers", 3], ["Electricians", 6],
  ["Extension Builders", 7], ["Fascias", 11], ["Soffits", 11], ["Guttering", 11],
  ["Fencers", 9], ["Flooring Fitters", 9], ["Gas Engineers", 8], ["Groundworkers", 3],
  ["Handymen", 9], ["Heating Engineers", 4], ["Insulation Installers", 3], ["Kitchen Fitters", 10],
  ["Landscape Gardeners", 9], ["Locksmiths", 12], ["Loft Conversion", 7], ["New Home Builders", 3],
  ["Painters & Decorators", 9], ["Plasterers", 3], ["Plumbers", 2], ["Restoration & Refurbish", 3],
  ["Roofers", 11], ["Security System Installers", 12], ["Stonemasons", 3], ["Tilers", 13],
  ["Tree Surgeons", 9], ["Window Fitters", 14],
].map(([label, categoryId]) => ({ label: label as string, categoryId: categoryId as number }));

export const BUSINESS_TYPES = [
  { value: "SOLE_TRADER", label: "Sole Trader" },
  { value: "LIMITED_COMPANY", label: "Limited Company" },
  { value: "ORDINARY_PARTNERSHIP", label: "Ordinary Partnership" },
  { value: "LIMITED_PARTNERSHIP", label: "Limited Partnership" },
] as const;

export const TRAVEL_DISTANCES = [5, 10, 15, 20, 25] as const;
