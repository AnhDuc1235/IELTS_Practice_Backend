import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient, Role } from "../generated/prisma/client";
import {
  createDemoTests,
  DEMO_AUTHOR_ID,
  DEMO_TEST_TITLES,
} from "./factories/test.factory";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL must be set to seed the database.");
}

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(databaseUrl),
});

async function seed(): Promise<void> {
  await prisma.user.upsert({
    where: { id: DEMO_AUTHOR_ID },
    update: {},
    create: {
      id: DEMO_AUTHOR_ID,
      email: "demo-test-author@example.test",
      name: "Demo Test Author",
      role: Role.ADMIN,
    },
  });

  const demoTestWhere = {
    createdBy: DEMO_AUTHOR_ID,
    title: { in: [...DEMO_TEST_TITLES] },
  };
  const existingTests = await prisma.test.findMany({
    where: demoTestWhere,
    select: {
      title: true,
      _count: { select: { attempts: true } },
    },
  });
  const preservedTitles = new Set(
    existingTests
      .filter((test) => test._count.attempts > 0)
      .map((test) => test.title),
  );

  await prisma.test.deleteMany({
    where: {
      ...demoTestWhere,
      attempts: { none: {} },
    },
  });

  const testsToSeed = createDemoTests().filter(
    (test) => !preservedTitles.has(test.title),
  );
  for (const test of testsToSeed) {
    await prisma.test.create({ data: test });
  }

  console.info(
    `Seeded ${testsToSeed.length} demo IELTS tests; preserved ${preservedTitles.size} with existing attempts.`,
  );
}

seed()
  .catch((error: unknown) => {
    console.error("Failed to seed demo IELTS tests:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
