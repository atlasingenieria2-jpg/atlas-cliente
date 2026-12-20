// Services section of the home (T3.3), from the client's note (references/servicios). Accents
// and capitals corrected (D10), content unchanged.
import { z } from "zod";

const serviceSchema = z.object({
  title: z.string().trim().min(3),
  description: z.string().trim().min(10),
});

export type Service = z.infer<typeof serviceSchema>;

// The no-break space keeps the slash at the end of a line instead of starting the next one
export const servicesTitle = "Análisis y diseño de estructuras en concreto reforzado\u00A0/ estructuras metálicas";

export const services = z
  .array(serviceSchema)
  .length(6)
  .parse([
    {
      title: "Diseño estructural",
      description: "Modelación y diseño de estructuras en concreto reforzado, acero y sistemas mixtos bajo NSR-10.",
    },
    {
      title: "Análisis sísmico",
      description: "Evaluación dinámica, espectros de sitio y diseño por desempeño para zonas de amenaza alta.",
    },
    {
      title: "Patología y reforzamiento",
      description: "Diagnóstico de daños, ensayos no destructivos y proyectos de rehabilitación estructural.",
    },
    {
      title: "Supervisión técnica",
      description: "Interventoría y supervisión de obra con control de calidad y verificación en sitio.",
    },
    {
      // Renamed by the client on 2026-12-20 (the note said "Geotecnia y cimentaciones")
      title: "Mecánica de suelos y cimentaciones",
      description: "Estudios de suelos, pilotaje, muros de contención y cimentaciones profundas.",
    },
    {
      title: "Modelación BIM",
      description: "Coordinación multidisciplinar en Revit y Tekla con detección de interferencias.",
    },
  ]);
