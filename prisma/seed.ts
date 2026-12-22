import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CATEGORIES } from "../src/data/categories";

const prisma = new PrismaClient();

async function main() {
  for (const [i, c] of CATEGORIES.entries()) {
    await prisma.category.upsert({
      where: { id: c.id },
      update: { name: c.name, slug: c.slug, sortOrder: i },
      create: { id: c.id, name: c.name, slug: c.slug, sortOrder: i },
    });
    const existing = await prisma.subCategory.count({ where: { categoryId: c.id } });
    if (existing === 0) {
      await prisma.subCategory.createMany({
        data: c.subs.map((s, j) => ({ categoryId: c.id, name: s.name, description: s.description, sortOrder: j })),
      });
    }
  }

  // Same testimonials, order and ratings as the live site.
  const testimonials = [
    { name: "Martin Dodd", rating: 4, sortOrder: 0, quote: "I found Builders Terminal a very useful aid. It showed me all the traders in my area capable of doing the work required. I then received quotes and decided which one I wanted. Easy!" },
    { name: "Penelope Sawell", rating: 4, sortOrder: 1, quote: "Thanks to Builders Terminal as I rent a flat out and know no local, reliable tradesmen. I put my issue in and within a day I had 2 people to choose from to look at the damp in my flat. Probably this is my first port of call." },
    { name: "Kay Macdonald", rating: 4, sortOrder: 2, quote: "Builders Terminal put me in contact with a range of builders in south east London who were interested in my job, therefore they didn’t mess us around when it came to giving competitive price quotes. Highly recommend!" },
    { name: "Lynda Shaw", rating: 4, sortOrder: 3, quote: "Used Builders Terminal for quotes and to find tradesman, happy with work done and price I chose to accept. Any queries or problems will receive their prompt and helpful support within 24 hours." },
  ];
  for (const t of testimonials) {
    const existing = await prisma.testimonial.findFirst({ where: { name: t.name } });
    if (existing) await prisma.testimonial.update({ where: { id: existing.id }, data: t });
    else await prisma.testimonial.create({ data: t });
  }

  // Admin account: credentials come from .env (see .env.example).
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: { role: "ADMIN" },
      create: {
        role: "ADMIN", firstName: "Site", lastName: "Admin", email: adminEmail,
        passwordHash: await bcrypt.hash(adminPassword, 10),
      },
    });
  }
  console.log("Seed complete");
}

main().finally(() => prisma.$disconnect());
