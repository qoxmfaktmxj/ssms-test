import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  NEXTAUTH_SECRET: z.string().min(1),
  NEXTAUTH_URL: z.string().url().optional(),
  PGBOSS_SCHEMA: z.string().default("pgboss"),
  UPLOAD_DIR: z.string().default("./uploads"),
  MAX_FILE_SIZE: z.coerce.number().default(10_485_760),
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  PGBOSS_SCHEMA: process.env.PGBOSS_SCHEMA,
  UPLOAD_DIR: process.env.UPLOAD_DIR,
  MAX_FILE_SIZE: process.env.MAX_FILE_SIZE,
});
