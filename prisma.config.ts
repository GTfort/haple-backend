// prisma.config.ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";
export default defineConfig({
  // Tell Prisma where your schema is
  schema: "./prisma/schema.prisma",
  // Use "classic" for standard PostgreSQL/MySQL setups

  // Seed the database
  migrations: {
    seed: "ts-node ./prisma/seed.ts",
  },
  datasource: {
    // The env() helper here handles the "string | undefined" issue
    url: env("DATABASE_URL"),
  },
});
