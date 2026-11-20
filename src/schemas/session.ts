import { z } from "zod";

export const sessionResponse = z.object({
    success: z.literal(true),
    data: z.object({
        id: z.string().uuid(),
        email: z.string().email(),
        full_name: z.string(),
        role: z.enum(["student", "employer", "admin"]),
    }),
});
