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

  if ((await prisma.testimonial.count()) === 0) {
    await prisma.testimonial.createMany({
      data: [
        { name: "Martin Dodd", rating: 5, sortOrder: 0, quote: "I found Builders Terminal a very useful aid. It showed me all the traders in my area capable of doing the work required. I then received quotes and decided which one I wanted. Easy!" },
        { name: "Penelope Sawell", rating: 5, sortOrder: 1, quote: "Thanks to Builders Terminal as I rent a flat out and know no local, reliable tradesmen. I put my issue in and within a day I had 2 people to choose from to look at the damp in my flat. Probably this is my first port of call." },
      ],
    });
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
