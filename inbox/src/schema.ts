import { z } from "zod"

export const MessageSchema = z
  .object({
    name: z.string().trim().max(80),
    email: z.email().trim().max(120),
    message: z.string().trim().min(25).max(2500),
    token: z.string().min(1).max(2500),
    website: z.string().max(200).optional()
  })
  .strict()
