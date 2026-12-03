import { z } from "zod";

export const respostaSaudeSchema = z.object({
  banco: z.enum(["ok", "indisponivel"]),
});

export type RespostaSaude = z.infer<typeof respostaSaudeSchema>;
