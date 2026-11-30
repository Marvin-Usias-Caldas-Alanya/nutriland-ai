import { z } from "zod";

/** Identificador de fase de construcción. No representa un resultado de investigación. */
export const projectPhaseSchema = z.object({
  id: z.string().regex(/^\d{2}$/),
  name: z.string().min(1),
});

export type ProjectPhase = z.infer<typeof projectPhaseSchema>;
