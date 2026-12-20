// Portfolio projects (T1.1), in PDF order (D4). Drafted by `pnpm portfolio:extract` from
// references/proyectos/portafolio-atlas.pdf and corrected by hand (D10): rerunning the
// script does not touch this file, it writes its draft to scripts/portfolio/.cache/.
import { projectsSchema, type Project, type ProjectInput } from "@/content/projectSchema";
import { site } from "@/content/site";
import puenteArcoAtirantadoSanJoseDeUreCover from "@/assets/projects/puente-arco-atirantado-san-jose-de-ure/cover.webp";
import puenteArcoAtirantadoSanJoseDeUreAnalysis1 from "@/assets/projects/puente-arco-atirantado-san-jose-de-ure/analysis-1.webp";
import puenteArcoAtirantadoSanJoseDeUreAnalysis2 from "@/assets/projects/puente-arco-atirantado-san-jose-de-ure/analysis-2.webp";
import coliseoAltoRendimientoApartadoCover from "@/assets/projects/coliseo-alto-rendimiento-apartado/cover.webp";
import coliseoAltoRendimientoApartadoAnalysis1 from "@/assets/projects/coliseo-alto-rendimiento-apartado/analysis-1.webp";
import coliseoAltoRendimientoApartadoAnalysis2 from "@/assets/projects/coliseo-alto-rendimiento-apartado/analysis-2.webp";
import bibliotecaUniversidadDeCordobaCover from "@/assets/projects/biblioteca-universidad-de-cordoba/cover.webp";
import bibliotecaUniversidadDeCordobaAnalysis1 from "@/assets/projects/biblioteca-universidad-de-cordoba/analysis-1.webp";
import bibliotecaUniversidadDeCordobaAnalysis2 from "@/assets/projects/biblioteca-universidad-de-cordoba/analysis-2.webp";
import tanqueIntzeSicarareCover from "@/assets/projects/tanque-intze-sicarare/cover.webp";
import tanqueIntzeSicarareAnalysis1 from "@/assets/projects/tanque-intze-sicarare/analysis-1.webp";
import tanqueIntzeSicarareAnalysis2 from "@/assets/projects/tanque-intze-sicarare/analysis-2.webp";
import tanqueIntzeSicarareExtra1 from "@/assets/projects/tanque-intze-sicarare/extra-1.webp";
import tanqueIntzeSicarareExtra2 from "@/assets/projects/tanque-intze-sicarare/extra-2.webp";
import tanqueIntzeSicarareExtra3 from "@/assets/projects/tanque-intze-sicarare/extra-3.webp";
import ministerioAvivamientoCanapCover from "@/assets/projects/ministerio-avivamiento-canap/cover.webp";
import ministerioAvivamientoCanapAnalysis1 from "@/assets/projects/ministerio-avivamiento-canap/analysis-1.webp";
import ministerioAvivamientoCanapAnalysis2 from "@/assets/projects/ministerio-avivamiento-canap/analysis-2.webp";
import palacioMunicipalLosCordobasCover from "@/assets/projects/palacio-municipal-los-cordobas/cover.webp";
import palacioMunicipalLosCordobasAnalysis1 from "@/assets/projects/palacio-municipal-los-cordobas/analysis-1.webp";
import palacioMunicipalLosCordobasAnalysis2 from "@/assets/projects/palacio-municipal-los-cordobas/analysis-2.webp";
import estadioSoftballPlanetaRicaCover from "@/assets/projects/estadio-softball-planeta-rica/cover.webp";
import estadioSoftballPlanetaRicaAnalysis1 from "@/assets/projects/estadio-softball-planeta-rica/analysis-1.webp";
import estadioSoftballPlanetaRicaAnalysis2 from "@/assets/projects/estadio-softball-planeta-rica/analysis-2.webp";
import edificioDeluxeTowerCover from "@/assets/projects/edificio-deluxe-tower/cover.webp";
import edificioDeluxeTowerAnalysis1 from "@/assets/projects/edificio-deluxe-tower/analysis-1.webp";
import edificioDeluxeTowerAnalysis2 from "@/assets/projects/edificio-deluxe-tower/analysis-2.webp";
import puenteConcretoReforzadoCarepaCover from "@/assets/projects/puente-concreto-reforzado-carepa/cover.webp";
import puenteConcretoReforzadoCarepaAnalysis1 from "@/assets/projects/puente-concreto-reforzado-carepa/analysis-1.webp";
import puenteConcretoReforzadoCarepaAnalysis2 from "@/assets/projects/puente-concreto-reforzado-carepa/analysis-2.webp";
import hotelTrinidadCover from "@/assets/projects/hotel-trinidad/cover.webp";
import hotelTrinidadAnalysis1 from "@/assets/projects/hotel-trinidad/analysis-1.webp";
import hotelTrinidadAnalysis2 from "@/assets/projects/hotel-trinidad/analysis-2.webp";
import polideportivoNecocliCover from "@/assets/projects/polideportivo-necocli/cover.webp";
import polideportivoNecocliAnalysis1 from "@/assets/projects/polideportivo-necocli/analysis-1.webp";
import polideportivoNecocliAnalysis2 from "@/assets/projects/polideportivo-necocli/analysis-2.webp";
import piscinaSemiolimpicaPlanetaRicaCover from "@/assets/projects/piscina-semiolimpica-planeta-rica/cover.webp";
import piscinaSemiolimpicaPlanetaRicaAnalysis1 from "@/assets/projects/piscina-semiolimpica-planeta-rica/analysis-1.webp";
import piscinaSemiolimpicaPlanetaRicaAnalysis2 from "@/assets/projects/piscina-semiolimpica-planeta-rica/analysis-2.webp";
import piscinaSemiolimpicaPlanetaRicaExtra1 from "@/assets/projects/piscina-semiolimpica-planeta-rica/extra-1.webp";
import piscinaSemiolimpicaPlanetaRicaExtra2 from "@/assets/projects/piscina-semiolimpica-planeta-rica/extra-2.webp";
import balconesDeGranadaCover from "@/assets/projects/balcones-de-granada/cover.webp";
import balconesDeGranadaAnalysis1 from "@/assets/projects/balcones-de-granada/analysis-1.webp";
import balconesDeGranadaAnalysis2 from "@/assets/projects/balcones-de-granada/analysis-2.webp";
import tiendasAraMonteriaCover from "@/assets/projects/tiendas-ara-monteria/cover.webp";
import tiendasAraMonteriaAnalysis1 from "@/assets/projects/tiendas-ara-monteria/analysis-1.webp";
import tiendasAraMonteriaAnalysis2 from "@/assets/projects/tiendas-ara-monteria/analysis-2.webp";
import ladrilleraLosCerrosCover from "@/assets/projects/ladrillera-los-cerros/cover.webp";
import ladrilleraLosCerrosAnalysis1 from "@/assets/projects/ladrillera-los-cerros/analysis-1.webp";
import ladrilleraLosCerrosAnalysis2 from "@/assets/projects/ladrillera-los-cerros/analysis-2.webp";
import estadioChigorodoCover from "@/assets/projects/estadio-chigorodo/cover.webp";
import estadioChigorodoAnalysis1 from "@/assets/projects/estadio-chigorodo/analysis-1.webp";
import estadioChigorodoAnalysis2 from "@/assets/projects/estadio-chigorodo/analysis-2.webp";
import parqueCarepaCover from "@/assets/projects/parque-carepa/cover.webp";
import parqueCarepaAnalysis1 from "@/assets/projects/parque-carepa/analysis-1.webp";
import parqueCarepaAnalysis2 from "@/assets/projects/parque-carepa/analysis-2.webp";
import tanqueElevadoSampuesCover from "@/assets/projects/tanque-elevado-sampues/cover.webp";
import tanqueElevadoSampuesAnalysis1 from "@/assets/projects/tanque-elevado-sampues/analysis-1.webp";
import tanqueElevadoSampuesAnalysis2 from "@/assets/projects/tanque-elevado-sampues/analysis-2.webp";
import hotelSantiagoDeToluCover from "@/assets/projects/hotel-santiago-de-tolu/cover.webp";
import hotelSantiagoDeToluAnalysis1 from "@/assets/projects/hotel-santiago-de-tolu/analysis-1.webp";
import hotelSantiagoDeToluAnalysis2 from "@/assets/projects/hotel-santiago-de-tolu/analysis-2.webp";
import boxCulvertTripleCarepaCover from "@/assets/projects/box-culvert-triple-carepa/cover.webp";
import boxCulvertTripleCarepaAnalysis1 from "@/assets/projects/box-culvert-triple-carepa/analysis-1.webp";
import boxCulvertTripleCarepaAnalysis2 from "@/assets/projects/box-culvert-triple-carepa/analysis-2.webp";
import torres5NivelesSantuarioCover from "@/assets/projects/torres-5-niveles-santuario/cover.webp";
import torres5NivelesSantuarioAnalysis1 from "@/assets/projects/torres-5-niveles-santuario/analysis-1.webp";
import torres5NivelesSantuarioAnalysis2 from "@/assets/projects/torres-5-niveles-santuario/analysis-2.webp";
import centroInteractivoUrraCover from "@/assets/projects/centro-interactivo-urra/cover.webp";
import centroInteractivoUrraAnalysis1 from "@/assets/projects/centro-interactivo-urra/analysis-1.webp";
import centroInteractivoUrraAnalysis2 from "@/assets/projects/centro-interactivo-urra/analysis-2.webp";

const data = [
  {
    slug: "puente-arco-atirantado-san-jose-de-ure",
    order: 1,
    title: "Puente de arco atirantado de 80\u202Fm",
    shortTitle: "Puente de arco atirantado",
    location: "San José de Uré",
    client: "Alcaldía de San José de Uré",
    category: "bridge",
    metric: { label: "Longitud", value: 80, unit: "m" },
    summary: [
      "Análisis estructural de puente en acero de arco atirantado o de tablero inferior, donde el tablero recto actúa como tirante horizontal y se suspende del arco superior mediante péndolas o tirantes metálicos verticales.",
    ],
    highlight: {
      label: "Por destacar",
      text: "La ejecución de este puente de 80 metros de luz representa un importante desafío de ingeniería, no solo por su configuración estructural de arco atirantado, sino también por la complejidad de su proceso constructivo. El montaje de los elementos metálicos, la instalación del arco superior y el izaje del tablero requieren maquinaria de gran capacidad y personal altamente especializado.",
    },
    images: {
      cover: {
        src: puenteArcoAtirantadoSanJoseDeUreCover,
        alt: "Puente de arco atirantado en acero sobre un río, con el tablero suspendido del arco por péndolas verticales",
      },
      analysis: [
        {
          src: puenteArcoAtirantadoSanJoseDeUreAnalysis1,
          alt: "Modelo estructural en 3D del puente de arco atirantado, con sus estribos y pilotes",
        },
        {
          src: puenteArcoAtirantadoSanJoseDeUreAnalysis2,
          alt: "Resultados del análisis del puente de arco atirantado: mapa de colores de verde a rojo sobre el arco y el tablero",
        },
      ],
    },
  },
  {
    slug: "coliseo-alto-rendimiento-apartado",
    order: 2,
    title: "Coliseo de alto rendimiento",
    shortTitle: "Coliseo de alto rendimiento",
    location: "Apartadó",
    client: "Alcaldía de Apartadó, Antioquia",
    category: "sports",
    metric: { label: "Área diseñada", value: 5800, unit: "m²" },
    summary: [
      "Análisis estructural de un coliseo de alto rendimiento está diseñado para soportar grandes cargas y cubrir amplios espacios sin obstáculos interiores. Se compone de cimentación con pilotes y elementos de concreto reforzado, columnas, vigas y una cubierta de grandes luces, construida con cerchas metálicas. Integra una cancha polideportiva, graderías, vestuarios y áreas complementarias.",
    ],
    highlight: {
      label: "Por destacar",
      text: "Se acompañó todo el proceso de diseño de inicio a fin para garantizar una correcta optimización de la estructura, uno de los más grandes desafíos fue su luz libre de 40 metros donde se debía controlar las deflexiones verticales impuestas por cargas muertas y vivas, fuerzas por sismo y ráfagas de viento, el índice de sobreesfuerzo utilizado de estos perfiles, garantizó la estabilidad de la estructura y la parte monetaria de nuestro cliente.",
    },
    images: {
      cover: {
        src: coliseoAltoRendimientoApartadoCover,
        alt: "Render del coliseo de alto rendimiento: vista aérea del conjunto y graderías alrededor de la cancha bajo la cubierta de cerchas metálicas",
      },
      analysis: [
        {
          src: coliseoAltoRendimientoApartadoAnalysis1,
          alt: "Modelo estructural en 3D del coliseo, con las cerchas metálicas de la cubierta sobre columnas de concreto",
        },
        {
          src: coliseoAltoRendimientoApartadoAnalysis2,
          alt: "Resultados del análisis del coliseo: mapa de colores de azul a rojo sobre la cubierta de cerchas",
        },
      ],
    },
  },
  {
    slug: "biblioteca-universidad-de-cordoba",
    order: 3,
    title: "Bloque biblioteca Universidad de Córdoba",
    shortTitle: "Biblioteca U. de Córdoba",
    location: "Montería",
    client: "Universidad de Córdoba",
    category: "building",
    metric: { label: "Área diseñada", value: 4500, unit: "m²" },
    summary: [
      "Análisis estructural del bloque de biblioteca de la Universidad de Córdoba: está diseñado para facilitar las actividades académicas, la investigación. La estructura está conformada por cimentaciones profundas de 15 metros de longitud y una losa de cimentación, columnas, vigas y losas de concreto reforzado, que garantizan estabilidad y resistencia. Integra salas de lectura, espacios de estudio, áreas de consulta y zonas administrativas.",
    ],
    highlight: {
      label: "Por destacar",
      text: "Se consideró la rigidez global de la edificación, la distribución de solicitaciones, la estabilidad y el comportamiento ante acciones gravitacionales y sísmicas. Integración de la superestructura con un sistema de cimentación profunda de aproximadamente 15 metros, mediante criterios de interacción suelo-estructura, teniendo en cuenta las deformaciones, transferencia de esfuerzos y control de asentamientos diferenciales.",
    },
    images: {
      cover: {
        src: bibliotecaUniversidadDeCordobaCover,
        alt: "Vista aérea del bloque de biblioteca de la Universidad de Córdoba, un edificio de fachada de vidrio con paneles verdes",
      },
      analysis: [
        {
          src: bibliotecaUniversidadDeCordobaAnalysis1,
          alt: "Modelo estructural en 3D de la biblioteca, con pórticos de concreto sobre la losa y los pilotes de cimentación profunda",
        },
        {
          src: bibliotecaUniversidadDeCordobaAnalysis2,
          alt: "Resultados del análisis de la biblioteca: mapa de colores de azul en la cimentación a rojo en los niveles superiores",
        },
      ],
    },
  },
  {
    slug: "tanque-intze-sicarare",
    order: 4,
    title: "Tanque elevado tipo Intze",
    shortTitle: "Tanque elevado tipo Intze",
    location: "Sicarare",
    client: "Alcaldía de Sicarare, Cesar",
    category: "tank",
    metric: { label: "Volumen", value: 680, unit: "m³" },
    summary: [
      "Análisis estructural de un tanque elevado tipo Intze. Su geometría se caracteriza por una cúspide cónica invertida en el fondo y un domo cúpula superior, conectada a una cuba cilíndrica central para optimizar la distribución del volumen líquido almacenado.",
    ],
    highlight: {
      label: "Por destacar",
      text: "La forma del fondo tipo Intze combina una cúpula central cóncava con un anillo cónico inclinado de tal manera que las fuerzas de tracción y compresión se anulan en el anillo de viga principal. Considerando la distribución de masas, posición del centro de masa y efectos de las fuerzas hidrostática e hidrodinámica cargas del volumen almacenado (680\u202Fm³). Se evaluaron las solicitaciones sísmicas y de viento, los momentos de volcamiento, la respuesta modal, las derivas y los efectos de segundo orden (P-Delta), garantizando criterios de estabilidad global, rigidez lateral y eficiencia estructural.",
    },
    images: {
      cover: {
        src: tanqueIntzeSicarareCover,
        alt: "Tres vistas del tanque elevado tipo Intze: cuba cilíndrica de concreto sobre una torre de columnas y anillos de vigas",
      },
      analysis: [
        {
          src: tanqueIntzeSicarareAnalysis1,
          alt: "Modelo estructural en 3D del tanque Intze, con la cuba sobre la torre de columnas y vigas anulares",
        },
        {
          src: tanqueIntzeSicarareAnalysis2,
          alt: "Resultados del análisis del tanque Intze: mapa de colores de azul en la base a rojo en la cuba",
        },
      ],
      extra: [
        { src: tanqueIntzeSicarareExtra1, alt: "Modelo de elementos finitos del domo superior de la cuba" },
        { src: tanqueIntzeSicarareExtra2, alt: "Modelo de elementos finitos de la pared cilíndrica de la cuba" },
        { src: tanqueIntzeSicarareExtra3, alt: "Modelo de elementos finitos del fondo tipo Intze de la cuba" },
      ],
    },
  },
  {
    slug: "ministerio-avivamiento-canap",
    order: 5,
    title: "Ministerio Avivamiento CANAP",
    shortTitle: "Ministerio CANAP",
    location: "Montería",
    client: "Ministerio CANAP",
    category: "building",
    metric: { label: "Área diseñada", value: 3500, unit: "m²" },
    summary: [
      "La edificación presenta una configuración arquitectónica moderna, compuesta por volúmenes rectangulares de diferentes alturas, cubiertas planas y fachadas de líneas simples. Su sistema estructural está conformado por pórticos resistentes a momentos, y cerchas de cubierta para cubrir grandes luces, una cimentación de zapatas aisladas conectadas con vigas de cimentación.",
    ],
    highlight: {
      label: "Por destacar",
      text: "De los desafíos más grandes en la ingeniería estructural, son las luces grandes de cubierta, esta estructura tiene una luz de aproximadamente 40 metros de longitud en su punto más crítico, donde se empleó una cercha espacial de gran rigidez torsional para salvar los 40 metros de luz libre, optimizando el flujo de cargas gravitacionales y permitiendo la suspensión segura de equipos de iluminación y audio directamente desde los nodos de la cercha.",
    },
    images: {
      cover: {
        src: ministerioAvivamientoCanapCover,
        alt: "Render del Ministerio Avivamiento CANAP: fachada blanca del edificio y auditorio con sillas frente a la tarima",
      },
      analysis: [
        {
          src: ministerioAvivamientoCanapAnalysis1,
          alt: "Modelo estructural en 3D del Ministerio CANAP, con pórticos de concreto y cerchas de cubierta",
        },
        {
          src: ministerioAvivamientoCanapAnalysis2,
          alt: "Resultados del análisis del Ministerio CANAP: mapa de colores sobre los pórticos y las cerchas",
        },
      ],
    },
  },
  {
    slug: "palacio-municipal-los-cordobas",
    order: 6,
    title: "Palacio Municipal de Los Córdobas",
    shortTitle: "Palacio Municipal",
    location: "Los Córdobas",
    client: "Alcaldía de Los Córdobas",
    category: "building",
    metric: { label: "Área diseñada", value: 2400, unit: "m²" },
    summary: [
      "La edificación está destinada al desarrollo de actividades administrativas y de atención a la comunidad. Áreas de atención al público, espacios administrativos y zonas de circulación.",
    ],
    highlight: {
      label: "Por destacar",
      text: "Configuración estructural mixta pórticos de concreto y estructuras en acero en fachada que proporciona una alta rigidez torsional y control de desplazamientos horizontales de la edificación, igualmente se diseñaron vigas de gran peralte en los niveles superiores para soportar los volúmenes salientes revestidos en tonos madera y piedra, optimizando el flujo de cargas gravitacionales hacia los ejes perimetrales de columnas.",
    },
    images: {
      cover: {
        src: palacioMunicipalLosCordobasCover,
        alt: "Render del Palacio Municipal de Los Córdobas: fachada de piedra clara, un volumen en tono madera y celosías metálicas",
      },
      analysis: [
        {
          src: palacioMunicipalLosCordobasAnalysis1,
          alt: "Modelo estructural en 3D del palacio municipal, con pórticos de concreto de varios niveles",
        },
        {
          src: palacioMunicipalLosCordobasAnalysis2,
          alt: "Resultados del análisis del palacio municipal: mapa de colores de azul en la base a rojo en el nivel superior",
        },
      ],
    },
  },
  {
    slug: "estadio-softball-planeta-rica",
    order: 7,
    title: "Estadio de softball",
    shortTitle: "Estadio de softball",
    location: "Planeta Rica",
    client: "Alcaldía de Planeta Rica, Córdoba",
    category: "sports",
    metric: { label: "Área diseñada", value: 4000, unit: "m²" },
    summary: [
      "Presenta una estructura compuesta por graderías de concreto reforzado, columnas de soporte y una cubierta metálica conformada por cerchas tridimensionales. Su diseño integra espacios para espectadores, circulaciones, zonas de acceso y un campo deportivo, garantizando funcionalidad, resistencia y comodidad.",
    ],
    highlight: {
      label: "Criterio de diseño estructural",
      text: "Para el diseño de las graderías se tuvo especial consideración en el comportamiento dinámico de la estructura, evaluando sus frecuencias naturales de vibración y su respuesta ante las excitaciones inducidas por el público. Se tomó como criterio de diseño el requisito establecido en el numeral B.4.7 de la NSR-10, que exige frecuencias naturales verticales iguales o superiores a 5\u202FHz para edificaciones expuestas a excitaciones dinámicas producidas por el público, como estadios y coliseos.",
    },
    images: {
      cover: {
        src: estadioSoftballPlanetaRicaCover,
        alt: "Render del estadio de softball: graderías de concreto bajo una cubierta metálica curva de cerchas amarillas",
      },
      analysis: [
        {
          src: estadioSoftballPlanetaRicaAnalysis1,
          alt: "Modelo estructural en 3D de la gradería del estadio, con las cerchas de cubierta, columnas y pilotes",
        },
        {
          src: estadioSoftballPlanetaRicaAnalysis2,
          alt: "Resultados del análisis de la gradería: mapa de colores de azul en la base a rojo en la cubierta",
        },
      ],
    },
  },
  {
    slug: "edificio-deluxe-tower",
    order: 8,
    title: "Edificio Deluxe Tower",
    shortTitle: "Deluxe Tower",
    location: "Montería",
    client: "Privado",
    category: "building",
    metric: { label: "Área diseñada", value: 1240, unit: "m²" },
    summary: [
      "Diseño estructural de una edificación de 7 niveles de arquitectura moderna y líneas ortogonales. La fachada se divide en una sección ciega con iluminación cálida y una franja vertical de balcones con amplios ventanales de piso a techo.",
    ],
    images: {
      cover: {
        src: edificioDeluxeTowerCover,
        alt: "Render nocturno del edificio Deluxe Tower visto desde dos ángulos, con la franja de balcones iluminada",
      },
      analysis: [
        {
          src: edificioDeluxeTowerAnalysis1,
          alt: "Modelo estructural en 3D del edificio Deluxe Tower, con pórticos de concreto de siete niveles",
        },
        {
          src: edificioDeluxeTowerAnalysis2,
          alt: "Resultados del análisis del edificio Deluxe Tower: mapa de colores de azul en la base a rojo en la cubierta",
        },
      ],
    },
  },
  {
    slug: "puente-concreto-reforzado-carepa",
    order: 9,
    title: "Puente de concreto reforzado",
    shortTitle: "Puente de concreto reforzado",
    location: "Carepa",
    client: "Alcaldía de Carepa, Antioquia",
    category: "bridge",
    metric: { label: "Longitud", value: 22, unit: "m" },
    summary: [
      "Análisis estructural de un puente de concreto de 22 metros de longitud: la estructura está conformada por estribos y cimentaciones de concreto reforzado que soportan una losa y vigas longitudinales encargadas de transmitir las cargas hacia los apoyos. Su diseño permite salvar el cauce natural y garantizar el paso seguro de vehículos y peatones, ofreciendo resistencia, estabilidad y durabilidad.",
    ],
    highlight: {
      label: "Por destacar",
      text: "Debido a las malas condiciones del terreno, fue necesario realizar un mejoramiento del suelo para garantizar una capacidad portante adecuada y proporcionar estabilidad a la cimentación, mediante dos caissons de 3,5\u202Fm de profundidad.",
    },
    images: {
      cover: {
        src: puenteConcretoReforzadoCarepaCover,
        alt: "Puente de concreto reforzado sobre una quebrada, con baranda amarilla y estribos de concreto",
      },
      analysis: [
        {
          src: puenteConcretoReforzadoCarepaAnalysis1,
          alt: "Modelo estructural en 3D del puente, con la losa apoyada en estribos sobre pilotes",
        },
        {
          src: puenteConcretoReforzadoCarepaAnalysis2,
          alt: "Resultados del análisis del puente: deformada de la losa con mapa de colores, en rojo el centro de la luz",
        },
      ],
    },
  },
  {
    slug: "hotel-trinidad",
    order: 10,
    title: "Hotel Trinidad",
    shortTitle: "Hotel Trinidad",
    location: "Montería",
    client: "Privado",
    category: "building",
    metric: { label: "Área diseñada", value: 5000, unit: "m²" },
    summary: [
      "La edificación presenta una estructura de varios niveles, la estructura permite aprovechar el espacio vertical mediante varios niveles, optimizando el uso del terreno y facilitando la distribución de las habitaciones y los servicios del hotel. Su diseño contemporáneo combina funcionalidad, iluminación natural y una fachada moderna.",
    ],
    highlight: {
      label: "Por destacar",
      text: "Estructura de 5 pisos de concreto reforzado diseñada de forma simétrica y ordenada, lo que le da excelente estabilidad y seguridad ante sismos, el diseño geométrico y en masa se mantuvo totalmente simétrico y uniforme, logrando que los factores de irregularidad en planta y en altura fueran iguales a uno, lo que elimina torsiones excesivas y asegura un comportamiento sísmico predecible y uniforme según la normativa.",
    },
    images: {
      cover: {
        src: hotelTrinidadCover,
        alt: "Vista aérea del Hotel Trinidad, edificio blanco de cinco pisos en una esquina de Montería",
      },
      analysis: [
        {
          src: hotelTrinidadAnalysis1,
          alt: "Modelo estructural en 3D del Hotel Trinidad, con columnas y losas aligeradas de concreto",
        },
        {
          src: hotelTrinidadAnalysis2,
          alt: "Resultados del análisis del Hotel Trinidad: mapa de colores de azul en la base a rojo en la cubierta",
        },
      ],
    },
  },
  {
    slug: "polideportivo-necocli",
    order: 11,
    title: "Polideportivo municipal",
    shortTitle: "Polideportivo municipal",
    location: "Necoclí",
    client: "Alcaldía de Necoclí",
    category: "sports",
    metric: { label: "Área diseñada", value: 390, unit: "m²" },
    summary: [
      "Análisis y diseño estructural de polideportivo con cubierta metálica curva. La estructura se sostiene sobre columnas de sección variable en concreto armado, creando una vista completamente distinta como comúnmente se perciben este tipo de estructuras.",
    ],
    highlight: {
      label: "Criterio de diseño estructural",
      text: "Diseño de cubierta mediante cerchas metálicas de geometría semiparabólica, concebidas para salvar grandes luces con una distribución eficiente de esfuerzos axiales de tracción y compresión en cordones y diagonales. Se evaluó la estabilidad global y fuera del plano de los elementos, así como la respuesta de la estructura ante las acciones de viento, particularmente los efectos de succión y levantamiento sobre la cubierta. La configuración estructural busca optimizar el uso del acero, controlar las deformaciones y garantizar un adecuado desempeño resistente del sistema.",
    },
    images: {
      cover: {
        src: polideportivoNecocliCover,
        alt: "Polideportivo de Necoclí en construcción: cubierta metálica curva sobre columnas de concreto",
      },
      analysis: [
        {
          src: polideportivoNecocliAnalysis1,
          alt: "Modelo estructural en 3D del polideportivo, con las cerchas semiparabólicas de la cubierta sobre columnas",
        },
        {
          src: polideportivoNecocliAnalysis2,
          alt: "Resultados del análisis del polideportivo: mapa de colores sobre las cerchas y las columnas",
        },
      ],
    },
  },
  {
    slug: "piscina-semiolimpica-planeta-rica",
    order: 12,
    title: "Piscina semiolímpica",
    shortTitle: "Piscina semiolímpica",
    location: "Planeta Rica",
    client: "Alcaldía de Planeta Rica",
    category: "sports",
    metric: { label: "Área diseñada", value: 3000, unit: "m²" },
    summary: [
      "El complejo incluye una gradería para espectadores dispuesta a lo largo de la piscina, la cual está protegida por una cubierta metálica liviana tipo marquesina con cerchas inclinadas. En los costados y la zona posterior se integran edificaciones auxiliares para áreas de servicios, vestieres y baterías sanitarias, delimitando el recinto mediante un cerramiento perimetral.",
    ],
    images: {
      cover: {
        src: piscinaSemiolimpicaPlanetaRicaCover,
        alt: "Render de la piscina semiolímpica, con la gradería bajo una cubierta metálica tipo marquesina",
      },
      analysis: [
        {
          src: piscinaSemiolimpicaPlanetaRicaAnalysis1,
          alt: "Modelo estructural en 3D de la gradería de la piscina, con la cubierta de cerchas inclinadas",
        },
        {
          src: piscinaSemiolimpicaPlanetaRicaAnalysis2,
          alt: "Resultados del análisis de la gradería: mapa de colores sobre las cerchas de la cubierta",
        },
      ],
      extra: [
        {
          src: piscinaSemiolimpicaPlanetaRicaExtra1,
          alt: "Modelo estructural en 3D del vaso de la piscina, con los muros y la losa de fondo",
        },
        {
          src: piscinaSemiolimpicaPlanetaRicaExtra2,
          alt: "Resultados del análisis del vaso de la piscina: mapa de colores sobre la losa de fondo y los muros",
        },
      ],
    },
  },
  {
    slug: "balcones-de-granada",
    order: 13,
    title: "Balcones de Granada",
    shortTitle: "Balcones de Granada",
    location: "Montería",
    client: "Privado",
    category: "building",
    metric: { label: "Área diseñada", value: 7500, unit: "m²" },
    summary: [
      "Análisis y diseño estructural de edificio residencial multifamiliar de 8 pisos con arquitectura moderna y acabados en tono blanco. La fachada presenta una volumetría escalonada y dinámica, caracterizada por amplios balcones perimetrales con barandillas de cristal y grandes ventanales que favorecen la iluminación natural.",
    ],
    images: {
      cover: {
        src: balconesDeGranadaCover,
        alt: "Vista aérea del edificio Balcones de Granada, torre residencial blanca de ocho pisos con balcones",
      },
      analysis: [
        {
          src: balconesDeGranadaAnalysis1,
          alt: "Modelo estructural en 3D de Balcones de Granada, con pórticos de concreto de ocho pisos",
        },
        {
          src: balconesDeGranadaAnalysis2,
          alt: "Resultados del análisis de Balcones de Granada: mapa de colores de azul en la base a rojo en los niveles superiores",
        },
      ],
    },
  },
  {
    slug: "tiendas-ara-monteria",
    order: 14,
    title: "Tiendas Ara",
    shortTitle: "Tiendas Ara",
    location: "Montería",
    client: "Tiendas Ara",
    category: "commercial-industrial",
    metric: { label: "Área diseñada", value: 400, unit: "m²" },
    summary: [
      "Análisis y diseño estructural de edificación comercial de un solo nivel correspondiente a un supermercado, el diseño responde a un prototipo institucional de rápida ejecución, que integra una cubierta liviana metálica a dos aguas oculta tras el pórtico frontal decorativo, optimizando costos constructivos y tiempos de apertura en áreas urbanas.",
    ],
    images: {
      cover: {
        src: tiendasAraMonteriaCover,
        alt: "Fachada de un supermercado Tiendas Ara recién construido, con el pórtico frontal en naranja y gris",
      },
      analysis: [
        {
          src: tiendasAraMonteriaAnalysis1,
          alt: "Modelo estructural en 3D del supermercado, con pórticos de concreto y cubierta metálica a dos aguas",
        },
        {
          src: tiendasAraMonteriaAnalysis2,
          alt: "Resultados del análisis del supermercado: mapa de colores sobre los pórticos y las cerchas de cubierta",
        },
      ],
    },
  },
  {
    slug: "ladrillera-los-cerros",
    order: 15,
    title: "Ladrillera Los Cerros",
    shortTitle: "Ladrillera Los Cerros",
    location: "Montería",
    client: "Ladrillera Los Cerros",
    category: "commercial-industrial",
    metric: { label: "Área diseñada", value: 300, unit: "m²" },
    summary: [
      "Análisis y diseño estructural de una edificación de estilo industrial de dos niveles, caracterizada por una fachada principal revestida en mampostería de ladrillo oscuro con grandes pórticos de arcos de medio punto y ventanales acristalados. El conjunto combina volumen con un destacado elemento cilíndrico central de concreto a la vista.",
    ],
    highlight: {
      label: "Por destacar",
      text: "El contraste volumétrico entre la fachada de arcos monumentales acristalados de ladrillo y el volumen cilíndrico rígido en concreto a la vista crea un lenguaje arquitectónico tal cual lo solicitó el cliente del proyecto.",
    },
    images: {
      cover: {
        src: ladrilleraLosCerrosCover,
        alt: "Render de Ladrillera Los Cerros: fachada de ladrillo oscuro con arcos acristalados y un volumen cilíndrico de concreto",
      },
      analysis: [
        {
          src: ladrilleraLosCerrosAnalysis1,
          alt: "Modelo estructural en 3D de la edificación, con sus pórticos y el volumen cilíndrico",
        },
        {
          src: ladrilleraLosCerrosAnalysis2,
          alt: "Resultados del análisis de la edificación: mapa de colores sobre los pórticos y el volumen cilíndrico",
        },
      ],
    },
  },
  {
    slug: "estadio-chigorodo",
    order: 16,
    title: "Estadio de Chigorodó",
    shortTitle: "Estadio de Chigorodó",
    location: "Chigorodó",
    client: "Alcaldía de Chigorodó",
    category: "sports",
    metric: { label: "Área diseñada", value: 5500, unit: "m²" },
    summary: [
      "Análisis y diseño estructural de estadio de atletismo y fútbol, equipado con una pista sintética azul de carreras en su perímetro y una cancha de fútbol. La tribuna principal está construida en concreto reforzado y se encuentra protegida por una monumental cubierta metálica volada soportada por cerchas espaciales y un sistema atirantado.",
    ],
    images: {
      cover: {
        src: estadioChigorodoCover,
        alt: "Render del estadio de Chigorodó: tribuna bajo una cubierta metálica volada, pista de atletismo azul y cancha de fútbol",
      },
      analysis: [
        {
          src: estadioChigorodoAnalysis1,
          alt: "Modelo estructural en 3D de la tribuna, con la cubierta volada sobre pórticos de concreto",
        },
        {
          src: estadioChigorodoAnalysis2,
          alt: "Resultados del análisis de la tribuna: mapa de colores sobre la cubierta y las cerchas",
        },
      ],
    },
  },
  {
    slug: "parque-carepa",
    order: 17,
    title: "Parque Carepa",
    shortTitle: "Parque Carepa",
    location: "Carepa",
    client: "Alcaldía de Carepa",
    category: "public-space",
    metric: { label: "Área diseñada", value: 1500, unit: "m²" },
    summary: [
      "Análisis y diseño estructural de un parque en estructura metálica, no simplemente fue un parque, ya que la primera condición que expuso el cliente fue diseñar una estructura visiblemente bonita y segura para sus ocupantes, el cual se diseñó con perfiles metálicos HSS, y vigas IPE, con conexiones pernadas, satisfactoriamente se cumplió con lo propuesto del cliente.",
    ],
    highlight: {
      label: "Por destacar",
      text: "La cubierta de contorno sinuoso en S y forma de mariposa de malla sobre la estructura metálica, lo que permite el paso controlado de sombra y ventilación natural mientras genera una armonía visual geométrica e integrada al paisaje.",
    },
    images: {
      cover: {
        src: parqueCarepaCover,
        alt: "Render del parque de Carepa: cubiertas metálicas azules de contorno sinuoso sobre los juegos infantiles",
      },
      analysis: [
        {
          src: parqueCarepaAnalysis1,
          alt: "Modelo estructural en 3D de la cubierta del parque, con perfiles metálicos de contorno en S",
        },
        {
          src: parqueCarepaAnalysis2,
          alt: "Resultados del análisis de la cubierta del parque: mapa de colores sobre los perfiles metálicos",
        },
      ],
    },
  },
  {
    slug: "tanque-elevado-sampues",
    order: 18,
    title: "Tanque elevado con capacidad de 20\u202Fm³",
    shortTitle: "Tanque elevado",
    location: "Sampués",
    client: "Riger Ingeniería S.A.S.",
    category: "tank",
    metric: { label: "Capacidad", value: 20, unit: "m³" },
    summary: [
      "Diseño de estructura en concreto reforzado para almacenamiento de agua, con análisis integral de las solicitaciones gravitacionales, hidrostáticas e hidrodinámicas, incluyendo los efectos sísmicos de fuerzas impulsivas y convectivas del líquido.",
      "La estructura se apoya en cuatro columnas principales conectadas mediante múltiples niveles de vigas de arriostramiento horizontales distribuidas a lo largo de su altura.",
    ],
    images: {
      cover: {
        src: tanqueElevadoSampuesCover,
        alt: "Tres vistas del tanque elevado de Sampués: depósito de concreto sobre cuatro columnas arriostradas con vigas",
      },
      analysis: [
        {
          src: tanqueElevadoSampuesAnalysis1,
          alt: "Modelo estructural en 3D del tanque elevado, con el depósito sobre cuatro columnas y niveles de vigas",
        },
        {
          src: tanqueElevadoSampuesAnalysis2,
          alt: "Resultados del análisis del tanque elevado: mapa de colores de azul en la base a rojo en el depósito",
        },
      ],
    },
  },
  {
    slug: "hotel-santiago-de-tolu",
    order: 19,
    title: "Hotel Santiago de Tolú",
    shortTitle: "Hotel Santiago de Tolú",
    location: "Santiago de Tolú",
    client: "Privado",
    category: "building",
    metric: { label: "Área diseñada", value: 1450, unit: "m²" },
    summary: [
      "Diseño estructural de un hotel de 4 pisos. Uno de los desafíos: debido a la presencia de suelos licuefactivos y de baja capacidad portante propios de las zonas costeras, la construcción requirió un proceso previo de mejoramiento de suelo como sustitución de capas por material granular y densificación combinada con una cimentación adecuada.",
    ],
    images: {
      cover: {
        src: hotelSantiagoDeToluCover,
        alt: "Render de la fachada del Hotel Santiago de Tolú, de cuatro pisos, con restaurante bar y palmeras al frente",
      },
      analysis: [
        {
          src: hotelSantiagoDeToluAnalysis1,
          alt: "Modelo estructural en 3D del hotel, con pórticos de concreto",
        },
        {
          src: hotelSantiagoDeToluAnalysis2,
          alt: "Resultados del análisis del hotel: mapa de colores de azul a rojo sobre los pórticos",
        },
      ],
    },
  },
  {
    slug: "box-culvert-triple-carepa",
    order: 20,
    title: "Box culvert triple",
    shortTitle: "Box culvert triple",
    location: "Carepa",
    client: "Alcaldía de Carepa",
    category: "hydraulic",
    summary: ["Diseño estructural de box culvert triple con sección hidráulica de 3\u202Fm × 3\u202Fm."],
    highlight: {
      label: "Por destacar",
      text: "El desarrollo de este proyecto exigió un enfoque interdisciplinario entre la ingeniería estructural, hidráulica y geotécnica. El diseño contempló la interacción suelo-estructura, la evaluación de las solicitaciones gravitacionales, empujes laterales, cargas vehiculares, condiciones hidrostáticas y estabilidad de la cimentación.",
    },
    images: {
      cover: {
        src: boxCulvertTripleCarepaCover,
        alt: "Construcción del box culvert triple: obreros sobre la losa superior y una excavadora junto a la obra",
      },
      analysis: [
        {
          src: boxCulvertTripleCarepaAnalysis1,
          alt: "Modelo de elementos finitos del box culvert, con la losa superior, los muros y las aletas",
        },
        {
          src: boxCulvertTripleCarepaAnalysis2,
          alt: "Resultados del análisis del box culvert: mapa de colores con los esfuerzos máximos en rojo sobre la losa",
        },
      ],
    },
  },
  {
    slug: "torres-5-niveles-santuario",
    order: 21,
    title: "Torres de 5 niveles",
    shortTitle: "Torres de 5 niveles",
    location: "Santuario",
    client: "Privado",
    category: "building",
    metric: { label: "Área diseñada", value: 7500, unit: "m²" },
    summary: [
      "Diseño estructural de torres multifamiliares de 5 niveles configuradas mediante un sistema industrializado de muros de carga de concreto reforzado vaciados monolíticamente con las losas de entrepiso.",
    ],
    images: {
      cover: {
        src: torres5NivelesSantuarioCover,
        alt: "Render aéreo del conjunto de torres residenciales de cinco niveles, con cubiertas rosadas y balcones azules",
      },
      analysis: [
        {
          src: torres5NivelesSantuarioAnalysis1,
          alt: "Modelo estructural en 3D de una torre, con muros de carga y losas de concreto",
        },
        {
          src: torres5NivelesSantuarioAnalysis2,
          alt: "Resultados del análisis de la torre: mapa de colores de azul en la base a rojo en la cubierta",
        },
      ],
    },
  },
  {
    slug: "centro-interactivo-urra",
    order: 22,
    title: "Centro Interactivo de Urrá",
    shortTitle: "Centro Interactivo de Urrá",
    location: "Tierralta",
    client: "Urrá S.A.",
    category: "building",
    summary: [
      "Diseño estructural que utiliza la mimetización industrial para convertir la envolvente del edificio en un recurso pedagógico visual, ideal para centros de ciencia, tecnología o energía.",
    ],
    highlight: {
      label: "Por destacar",
      text: "Para garantizar la estabilidad de la losa de cimentación ante los ritmos acelerados de vaciado y evitar riesgos por licuación de suelos en zonas aluviales, se realizó un mejoramiento de suelo previo mediante reemplazo por capas granulares densificadas, asegurando la rigidez del terreno sin demorar el cronograma de obra.",
    },
    images: {
      cover: {
        src: centroInteractivoUrraCover,
        alt: "Render del Centro Interactivo de Urrá: edificio de fachada industrial con aisladores eléctricos sobre la cubierta",
      },
      analysis: [
        {
          src: centroInteractivoUrraAnalysis1,
          alt: "Modelo estructural en 3D del centro interactivo, con sus pórticos y la cubierta",
        },
        {
          src: centroInteractivoUrraAnalysis2,
          alt: "Resultados del análisis del centro interactivo: mapa de colores de azul en las columnas a rojo en la cubierta",
        },
      ],
    },
  },
] satisfies ProjectInput[];

export const projects = projectsSchema.parse(data).toSorted((a, b) => a.order - b.order);

// The six of the home (T3.4): the first ones by `order` (D4, the PDF order until the client
// chooses others)
export const featuredProjects = projects.slice(0, 6);

// Detail page of a project (T4.2)
export const projectPath = (slug: string) => `/proyectos/${slug}`;

export const getProject = (slug: string) => projects.find((project) => project.slug === slug);

/** The projects before and after one in `order`, in a cycle: the last one leads to the first, so
 *  the detail page always shows both */
export function getAdjacentProjects(project: Project) {
  const index = projects.indexOf(project);
  const at = (offset: number) => projects[(index + offset + projects.length) % projects.length];
  return { previous: at(-1), next: at(1) };
}

// Meta description of a detail page: the first paragraph, cut at a sentence or a word boundary
// near 160 characters (search engines truncate around there)
const DESCRIPTION_MAX = 160;

export function projectDescription(project: Project) {
  const text = project.summary[0];
  if (text.length <= DESCRIPTION_MAX) return text;
  const sentenceEnd = text.lastIndexOf(". ", DESCRIPTION_MAX - 1);
  if (sentenceEnd >= 80) return text.slice(0, sentenceEnd + 1);
  const wordEnd = text.lastIndexOf(" ", DESCRIPTION_MAX - 1);
  return `${text.slice(0, wordEnd).replace(/[,;:]$/, "")}…`;
}

// Lead and description of /proyectos (T4.1). No count: the client asked not to give the number
// of projects (2026-12-20), since the page shows a selection. The kinds are examples, not the
// full list of categories
const projectKinds = "edificaciones, puentes, escenarios deportivos y tanques";
export const projectsIndexLead = `Una selección de nuestros proyectos de análisis y diseño estructural: ${projectKinds}.`;
export const projectsIndexDescription = `Proyectos de análisis y diseño estructural de ${site.name}: ${projectKinds}.`;
