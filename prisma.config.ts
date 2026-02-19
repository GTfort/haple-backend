// prisma.config.ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";
export default defineConfig({
  // Tell Prisma where your schema is
  schema: "./prisma/schema.prisma",

  // Use "classic" for standard PostgreSQL/MySQL setups
  datasource: {
    // The env() helper here handles the "string | undefined" issue
    url: env("DATABASE_URL"),
  },
});
