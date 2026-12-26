// The four figures of the home (T3.2), from the client's note (references/contador): "+850.000 m2
// area construida, +100 proyectos construidos, +2000 proyectos diseñados, +10 años de
// experiencia". The client corrected three of them on 2026-12-25: +100.000 m² designed, +40
// built and +500 designed projects; the years stay. They are lower bounds, hence the plus.
// Labels are words only:
// the unit goes in `unit`. The one exception (atlas-design says a label never carries units):
// the client asked for the area's unit in its label too, "Área diseñada (m²)" (2026-12-20), so
// it sets `unitInLabel` instead of writing the unit into the label, which is set in uppercase.
import { z } from "zod";

const statSchema = z.object({
  /** "+": the figure is a lower bound, as the client wrote it */
  prefix: z.literal("+").optional(),
  /** Final value, an integer: the count-up rounds every step */
  value: z.number().int().positive(),
  /** Area units only, set at half size after a narrow no-break space */
  unit: z.enum(["m²"]).optional(),
  label: z.string().trim().min(3),
  /** Repeat the unit after the label, in parentheses and lowercase */
  unitInLabel: z.literal(true).optional(),
});

export type Stat = z.infer<typeof statSchema>;

export const stats = z
  .array(statSchema)
  .length(4)
  .parse([
    // "Área diseñada", not "construida": the client's correction (2026-12-20)
    { prefix: "+", value: 100000, unit: "m²", label: "Área diseñada", unitInLabel: true },
    { prefix: "+", value: 40, label: "Proyectos construidos" },
    { prefix: "+", value: 500, label: "Proyectos diseñados" },
    { prefix: "+", value: 10, label: "Años de experiencia" },
  ]);
