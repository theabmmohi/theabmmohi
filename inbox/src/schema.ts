import { z } from "zod"

export const MessageSchema = z
  .object({
    name: z.string().trim().max(80),
    email: z
      .string()
      .trim()
      .max(120)
      .pipe(z.union([z.literal(""), z.email()])),
    message: z.string().trim().min(25).max(2500),
    token: z.string().min(1).max(2500),
    website: z.string().max(200)
  })
  .strict()
