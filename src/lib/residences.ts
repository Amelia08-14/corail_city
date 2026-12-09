export type RoomArea = {
  label: string;
  area: number;
};

export type PlanView = {
  key: string;
  label: string;
  src: string;
};

export type ApartmentPlans = {
  /** Vues 3D du plan (une seule, ou deux pour un duplex : niveau bas / niveau haut). */
  views3d: PlanView[];
  /** Plan 2D coté (les deux niveaux d'un duplex sont sur la même image). */
  plan2d: string;
  /** Emplacement de l'appartement dans l'étage (plan d'étage avec le logement surligné). */
  locator: string;
};

export type ApartmentSeed = {
  ref: string;
  area: number;
  typology: string;
  bedrooms: number;
  isDuplex?: boolean;
  hasPool?: boolean;
  exteriorArea?: number;
  provisional?: boolean;
  ficheNumber: number;
  ficheImage: string;
  rooms: RoomArea[];
};

export type Apartment = ApartmentSeed & {
  /** Clé du niveau (voir floorGroups) où se trouve l'appartement. */
  level: string;
  plans: ApartmentPlans;
};

export type GalleryImage = {
  src: string;
  title: string;
  alt: string;
  /** Déjà mise en avant ailleurs sur la page : on ne la répète pas dans la grille de la galerie. */
  shownElsewhere?: boolean;
  /** Visible uniquement dans le diaporama plein écran, pas dans la mosaïque. */
  slideshowOnly?: boolean;
};

export type HeroScene = {
  key: string;
  src: string;
  /** Point focal du cadrage (object-position CSS). */
  focus?: string;
  alt: string;
  label: string;
  note: string;
};

export type CataloguePage = {
  page: number;
  src: string;
};

export type Residence = {
  slug: string;
  name: string;
  shortName: string;
  neighborhood: string;
  city: string;
  metaDescription: string;
  heroEyebrow: string;
  heroTitle: string;
  heroTitleEmphasis: string;
  heroDescription: string;
  heroScenes: HeroScene[];
  /** Visuel de la carte résidence sur l'accueil (distinct des scènes du hero). */
  cardImage: { src: string; alt: string };
  facts: { label: string; value: string; suffix?: string; italic?: string }[];
  manifesto: {
    eyebrow: string;
    lines: string[];
    emphasis: string;
    paragraph: string;
  };
  livingFeature: {
    eyebrow: string;
    title: string;
    titleEmphasis: string;
    image: string;
    imageAlt: string;
  };
  apartments: Apartment[];
  apartmentSeries: { key: string; label: string }[];
  gallery: GalleryImage[];
  details: {
    eyebrow: string;
    title: string;
    titleEmphasis: string;
    intro: string;
    mainPhoto: { src: string; alt: string; label: string; caption: string; galleryIndex: number };
    sidePhoto: { src: string; alt: string; label: string; caption: string; galleryIndex: number };
    accordion: { title: string; body: string }[];
    footnote: string;
  };
  smartHome: {
    eyebrow: string;
    title: string;
    titleEmphasis: string;
    intro: string[];
    image: string;
    imageAlt: string;
    benefits: { title: string; body: string }[];
  };
  serenity: {
    eyebrow: string;
    title: string;
    titleEmphasis: string;
    intro: string;
    items: { title: string; body: string }[];
  };
  address: {
    eyebrow: string;
    title: string;
    titleEmphasis: string;
    coordinate: string;
    lines: string[];
    lat: number;
    lng: number;
    placeUrl: string;
    note: string;
  };
  vision: {
    quote: string;
    quoteEmphasis: string;
    author: string;
    role: string;
  };
  catalogPdf: string;
  catalogPages: string;
  cataloguePages: CataloguePage[];
  floorGroups: FloorGroup[];
  buildingProfile: string;
  answers: Record<"surfaces" | "prestations" | "tarifs" | "visite", string>;
};

/** Un logement cliquable sur un plan d'étage (coordonnées en % de l'image). */
export type FloorSpot = {
  id: string;
  label: string;
  /** Référence dont on affiche la fiche (plan type) quand on clique sur ce logement. */
  typeRef: string;
  /** Mention affichée quand le logement n'a pas de fiche propre dans le catalogue. */
  note?: string;
  polygon: [number, number][];
  /** Position de l'étiquette sur le plan 2D (% de l'image), dans une pièce de vie du logement. */
  labelAt: [number, number];
  /** Pastille sur la vue 3D, quand le niveau en a une. */
  pin3d?: [number, number];
};

export type FloorPlan = {
  image2d: string;
  /** Vue 3D de l'étage, seulement pour l'étage courant. */
  image3d?: string;
  /** Dimensions de l'image 2D, pour garder les zones cliquables alignées. */
  width: number;
  height: number;
  spots: FloorSpot[];
};

export type FloorGroup = {
  key: string;
  label: string;
  floorLabel: string;
  caption: string;
  bandHeight: number;
  accent: "stone" | "navy" | "gold";
  /** Références du catalogue situées à ce niveau. */
  units: string[];
  /** Plan d'étage interactif, quand le catalogue en fournit un en haute définition. */
  plan?: FloorPlan;
};

const catalogueImage = (page: number) => `/catalogue/page-${String(page).padStart(2, "0")}.jpg`;

const cataloguePages: CataloguePage[] = Array.from({ length: 28 }, (_, index) => ({
  page: index + 1,
  src: catalogueImage(index + 1),
}));

const planImage = (name: string) => `/images/el-bahdja/plans/${name}.webp`;

/**
 * Niveau de chaque référence, relevé sur les « repères » du catalogue (page de chaque fiche) :
 * B1–B2 sur le plan de l'entre-sol, B3–B4 au rez-de-chaussée, B5–B7 au 1er étage (plan avec
 * bureaux côté bloc A), A1–A3 aux étages courants, et les 4 duplex en partie haute.
 */
const levelByRef: Record<string, string> = {
  B1: "entresol",
  B2: "entresol",
  B3: "rdc",
  B4: "rdc",
  B5: "premier",
  B6: "premier",
  B7: "premier",
  A1: "courants",
  A2: "courants",
  A3: "courants",
  A26: "duplex",
  A27: "duplex",
  B32: "duplex",
  B33: "duplex",
};

function withPlans(seeds: ApartmentSeed[]): Apartment[] {
  return seeds.map((seed) => ({
    ...seed,
    level: levelByRef[seed.ref],
    plans: {
      views3d: seed.isDuplex
        ? [
            { key: "bas", label: "Niveau bas", src: planImage(`${seed.ref}-3d-bas`) },
            { key: "haut", label: "Niveau haut", src: planImage(`${seed.ref}-3d-haut`) },
          ]
        : [{ key: "3d", label: "Vue 3D", src: planImage(`${seed.ref}-3d`) }],
      plan2d: planImage(`${seed.ref}-2d`),
      locator: planImage(`${seed.ref}-repere`),
    },
  }));
}

/**
 * Plan d'étage courant (catalogue, pages 11–12). Les polygones sont relevés sur les surlignages
 * des « repères » du catalogue, en % de l'image ; les pastilles 3D sont les points orange du plan 3D.
 * Sur ce plan, le bloc B est repéré B8, B9 et B10 alors que le catalogue ne détaille que B1–B7 :
 * B8, B9 et B10 reprennent l'agencement de B5, B6 et B7 (même nombre de chambres, surfaces à ±3 m²).
 */
const courantFloorPlan: FloorPlan = {
  image2d: planImage("etage-courant-2d"),
  width: 2348,
  height: 1302,
  image3d: planImage("etage-courant-3d"),
  spots: [
    {
      id: "A1",
      label: "A1",
      typeRef: "A1",
      polygon: [[3.3, 1.5], [35.2, 1.5], [35.2, 21.0], [43.5, 21.5], [43.5, 40.0], [41.6, 41.8], [24.4, 41.8], [24.4, 31.5], [3.3, 31.5]],
      labelAt: [14, 21],
      pin3d: [14.9, 11.0],
    },
    {
      id: "A2",
      label: "A2",
      typeRef: "A2",
      polygon: [[2.1, 31.5], [24.4, 31.5], [24.4, 41.8], [30.6, 41.8], [30.6, 64.8], [23.6, 64.8], [23.6, 70.0], [2.1, 70.0]],
      labelAt: [15, 40],
      pin3d: [13.4, 45.5],
    },
    {
      id: "A3",
      label: "A3",
      typeRef: "A3",
      polygon: [[0.9, 70.0], [23.6, 70.0], [23.6, 64.8], [35.0, 64.8], [35.0, 100.0], [0.9, 100.0]],
      labelAt: [16, 84],
      pin3d: [12.8, 78.1],
    },
    {
      id: "B10",
      label: "B10",
      typeRef: "B7",
      note: "Plan type B7 (même agencement, surfaces à ±3 m²).",
      polygon: [[67.1, 1.5], [99.2, 1.5], [99.2, 31.2], [72.4, 31.2], [72.4, 54.0], [60.3, 54.0], [60.3, 55.0], [57.5, 55.0], [57.5, 20.1], [67.1, 20.1]],
      labelAt: [65, 36],
      pin3d: [84.5, 11.4],
    },
    {
      id: "B9",
      label: "B9",
      typeRef: "B6",
      note: "Plan type B6 (même agencement, surfaces à ±3 m²).",
      polygon: [[72.4, 31.2], [99.2, 31.2], [99.2, 70.1], [68.3, 70.1], [68.3, 67.2], [63.9, 67.2], [63.9, 54.0], [72.4, 54.0]],
      labelAt: [80, 62],
      pin3d: [84.6, 46.0],
    },
    {
      id: "B8",
      label: "B8",
      typeRef: "B5",
      note: "Plan type B5 (même agencement, surfaces à ±3 m²).",
      polygon: [[51.5, 70.3], [63.9, 70.3], [63.9, 67.2], [68.3, 67.2], [68.3, 70.3], [86.2, 70.3], [86.2, 100.0], [51.5, 100.0]],
      labelAt: [70, 82],
      pin3d: [81.8, 79.0],
    },
  ],
};

/**
 * Plans des autres niveaux : reconstitués à partir des « repères » du catalogue (une page par logement,
 * logement surligné en bleu). Les repères d'un même niveau sont recalés entre eux, le surlignage est
 * retiré pour obtenir un plan propre, et le contour bleu de chaque repère donne la zone cliquable.
 */
const entresolFloorPlan: FloorPlan = {
  image2d: planImage("entresol-2d"),
  width: 1152,
  height: 524,
  spots: [
    {
      id: "B1",
      label: "B1",
      typeRef: "B1",
      polygon: [[58.2, 49.0], [57.9, 84.5], [56.0, 84.7], [56.0, 96.8], [72.0, 96.8], [72.0, 82.6], [77.3, 82.3], [77.3, 49.0]],
      labelAt: [66.8, 71.9],
    },
    {
      id: "B2",
      label: "B2",
      typeRef: "B2",
      polygon: [[57.2, 5.5], [57.2, 22.9], [58.2, 23.3], [58.2, 35.3], [68.1, 35.3], [68.2, 44.7], [82.2, 44.3], [82.1, 5.5]],
      labelAt: [70.7, 23.2],
    },
  ],
};

const rdcFloorPlan: FloorPlan = {
  image2d: planImage("rdc-2d"),
  width: 1245,
  height: 777,
  spots: [
    {
      id: "B3",
      label: "B3",
      typeRef: "B3",
      polygon: [[42.5, 60.1], [42.7, 86.5], [81.7, 86.4], [81.4, 59.6], [64.5, 59.6], [64.1, 56.8], [58.7, 56.6], [58.3, 59.6]],
      labelAt: [62.1, 72.8],
    },
    {
      id: "B4",
      label: "B4",
      typeRef: "B4",
      polygon: [[48.2, 3.2], [48.3, 36.2], [56.9, 36.2], [57.1, 47.1], [70.3, 47.1], [70.4, 29.0], [93.7, 28.7], [93.6, 2.8]],
      labelAt: [69.0, 20.2],
    },
  ],
};

const premierFloorPlan: FloorPlan = {
  image2d: planImage("premier-etage-2d"),
  width: 1242,
  height: 686,
  spots: [
    {
      id: "B5",
      label: "B5",
      typeRef: "B5",
      polygon: [[45.0, 65.2], [45.1, 80.9], [47.7, 81.2], [47.7, 94.0], [76.8, 93.9], [76.6, 65.0], [61.2, 65.0], [60.9, 61.5], [53.9, 61.5], [53.6, 65.0]],
      labelAt: [61.3, 78.8],
    },
    {
      id: "B6",
      label: "B6",
      typeRef: "B6",
      polygon: [[53.5, 50.4], [53.9, 66.5], [88.5, 66.3], [88.6, 53.5], [86.4, 53.1], [86.4, 43.4], [88.6, 43.0], [88.6, 29.7], [63.8, 29.7], [63.8, 49.9]],
      labelAt: [73.2, 49.6],
    },
    {
      id: "B7",
      label: "B7",
      typeRef: "B7",
      polygon: [[88.5, 2.3], [59.1, 2.3], [59.0, 19.1], [50.3, 19.4], [50.3, 50.9], [64.3, 51.0], [64.6, 31.3], [88.4, 31.3]],
      labelAt: [68.5, 23.0],
    },
  ],
};

const duplexFloorPlan: FloorPlan = {
  image2d: planImage("duplex-2d"),
  width: 1152,
  height: 652,
  spots: [
    {
      id: "A26",
      label: "A26",
      typeRef: "A26",
      polygon: [[5.8, 28.5], [5.7, 41.1], [8.3, 41.7], [8.3, 53.1], [5.7, 53.8], [5.7, 66.3], [6.9, 66.6], [7.1, 71.5], [19.4, 71.5], [20.0, 66.7], [26.9, 66.7], [27.1, 60.7], [28.6, 60.4], [28.9, 58.0], [34.2, 57.7], [34.2, 48.3], [33.4, 46.6], [33.6, 37.7], [27.7, 37.0], [27.4, 28.4]],
      labelAt: [18.6, 48.8],
    },
    {
      id: "A27",
      label: "A27",
      typeRef: "A27",
      polygon: [[37.7, 59.8], [33.7, 59.5], [33.3, 57.1], [28.0, 57.1], [26.4, 59.8], [26.3, 65.2], [19.2, 65.2], [18.8, 69.8], [7.6, 69.8], [7.5, 65.5], [4.5, 65.3], [4.3, 94.9], [37.6, 95.2]],
      labelAt: [22.3, 79.5],
    },
    {
      id: "B32",
      label: "B32",
      typeRef: "B32",
      polygon: [[53.2, 65.8], [53.1, 81.1], [56.1, 82.2], [56.2, 95.2], [69.1, 95.4], [69.7, 97.4], [89.7, 96.9], [89.4, 95.2], [87.0, 94.9], [86.6, 65.3], [70.7, 65.6], [69.9, 61.5], [62.7, 61.5], [62.3, 65.5]],
      labelAt: [70.9, 80.3],
    },
    {
      id: "B33",
      label: "B33",
      typeRef: "B33",
      polygon: [[99.9, 28.7], [73.3, 28.5], [73.2, 49.1], [64.1, 49.5], [64.1, 62.1], [64.9, 66.7], [99.9, 66.6], [99.9, 54.1], [97.4, 53.2], [97.2, 42.3], [99.9, 41.9]],
      labelAt: [83.8, 49.1],
    },
  ],
};

export const residences: Residence[] = [
  {
    slug: "el-bahdja",
    name: "Résidence El Bahdja",
    shortName: "El Bahdja",
    neighborhood: "Saïd Hamdine",
    city: "Alger",
    metaDescription:
      "Résidence El Bahdja à Saïd Hamdine, Alger : 14 plans d'appartements, du F3 de 108 m² au duplex avec piscine privée. Plans 2D et 3D, catalogue et visite sur rendez-vous.",
    heroEyebrow: "RÉSIDENCE EL BAHDJA",
    heroTitle: "Du F3 au duplex,",
    heroTitleEmphasis: "à Saïd Hamdine.",
    heroDescription:
      "Deux blocs, onze niveaux et quatorze plans d'appartements. Au dernier étage, des duplex avec terrasse et piscine privée.",
    heroScenes: [
      {
        key: "architecture",
        src: "/images/el-bahdja/render-materiaux.png",
        focus: "50% 8%",
        alt: "Résidence El Bahdja, vue d'angle : façade en pierre claire, bois et bronze, balcons filants et toit-terrasse",
        label: "Architecture",
        note: "Perspective architecturale · non contractuelle",
      },
      {
        key: "terrasses",
        src: "/images/el-bahdja/duplex-pool-terrace.jpg",
        focus: "42% 50%",
        alt: "Terrasse d'un duplex avec piscine privée, au coucher du soleil, vue dégagée sur le parc",
        label: "Terrasses",
        note: "Ambiance extérieure · illustration non contractuelle",
      },
    ],
    cardImage: {
      src: "/images/el-bahdja/render-facade.png",
      alt: "Façade de la Résidence El Bahdja : tour R+10 en pierre claire et bois, hall d'entrée vitré au rez-de-chaussée",
    },
    facts: [
      { label: "SURFACES", value: "108", suffix: "m²", italic: "— 339" },
      { label: "14 RÉFÉRENCES", value: "F3 / F4 / F5", suffix: "& duplex" },
      { label: "QUARTIER", value: "Saïd Hamdine" },
    ],
    manifesto: {
      eyebrow: "LA RÉSIDENCE",
      lines: ["Nous avons dessiné El Bahdja", "pour les familles", "qui veulent de la place"],
      emphasis: "sans quitter Alger.",
      paragraph:
        "La résidence compte deux blocs, chacun avec son hall et ses ascenseurs. Les appartements vont du F3 de 108 m² aux duplex de près de 340 m², terrasse et piscine comprises. Les cuisines sont livrées équipées et les voitures restent au sous-sol.",
    },
    livingFeature: {
      eyebrow: "LES SÉJOURS",
      title: "De 22 à 45 m² de séjour,",
      titleEmphasis: "avec balcon ou terrasse.",
      image: "/images/el-bahdja/interior-living-view.jpg",
      imageAlt: "Ambiance intérieure : séjour lumineux avec vue dégagée sur le parc",
    },
    apartmentSeries: [
      { key: "A", label: "Série A" },
      { key: "B", label: "Série B" },
      { key: "duplex", label: "Duplex & piscine" },
    ],
    apartments: withPlans([
      {
        ref: "A1",
        area: 136.14,
        typology: "F4",
        bedrooms: 3,
        ficheNumber: 14,
        ficheImage: catalogueImage(14),
        rooms: [
          { label: "Séjour / salle à manger", area: 27.65 },
          { label: "Cuisine", area: 14.16 },
          { label: "Chambre 1", area: 17.81 },
          { label: "Chambre 2", area: 15.45 },
          { label: "Chambre 3", area: 15.35 },
          { label: "Hall + dégagement", area: 22.67 },
          { label: "Salle d'eau", area: 6.8 },
          { label: "Balcon 1", area: 6.37 },
          { label: "Balcon 2", area: 9.88 },
        ],
      },
      {
        ref: "A2",
        area: 108.88,
        typology: "F3 Open",
        bedrooms: 2,
        ficheNumber: 15,
        ficheImage: catalogueImage(15),
        rooms: [
          { label: "Séjour / salle à manger", area: 21.75 },
          { label: "Cuisine", area: 11.66 },
          { label: "Chambre", area: 13.85 },
          { label: "Suite parentale", area: 27.86 },
          { label: "Hall + dégagement", area: 17.36 },
          { label: "Salle d'eau", area: 7.04 },
          { label: "Balcon 1", area: 5.2 },
          { label: "Balcon 2", area: 4.16 },
        ],
      },
      {
        ref: "A3",
        area: 121.71,
        typology: "F4 Open",
        bedrooms: 3,
        ficheNumber: 16,
        ficheImage: catalogueImage(16),
        rooms: [
          { label: "Séjour / salle à manger", area: 24.7 },
          { label: "Cuisine", area: 16.65 },
          { label: "Chambre 1", area: 15.21 },
          { label: "Chambre 2", area: 15.45 },
          { label: "Suite parentale", area: 22.16 },
          { label: "Dégagement", area: 10.79 },
          { label: "Salle d'eau", area: 6.8 },
          { label: "Balcon", area: 9.95 },
        ],
      },
      {
        ref: "B1",
        area: 126.68,
        typology: "F3 Open",
        bedrooms: 2,
        ficheNumber: 17,
        ficheImage: catalogueImage(17),
        rooms: [
          { label: "Séjour / salle à manger", area: 29.42 },
          { label: "Cuisine", area: 10.37 },
          { label: "Chambre 1", area: 19.95 },
          { label: "Chambre 2", area: 15.58 },
          { label: "Dégagement", area: 14.56 },
          { label: "Salle d'eau", area: 7.68 },
          { label: "Terrasse", area: 29.12 },
        ],
      },
      {
        ref: "B2",
        area: 121.49,
        typology: "F3 Open",
        bedrooms: 2,
        ficheNumber: 18,
        ficheImage: catalogueImage(18),
        rooms: [
          { label: "Séjour / salle à manger", area: 27.62 },
          { label: "Cuisine", area: 13.27 },
          { label: "Chambre 1", area: 15.44 },
          { label: "Chambre 2", area: 13.24 },
          { label: "Dégagement", area: 16.65 },
          { label: "Salle d'eau", area: 6.2 },
          { label: "Terrasse", area: 29.07 },
        ],
      },
      {
        ref: "B3",
        area: 139.63,
        typology: "F3",
        bedrooms: 2,
        ficheNumber: 19,
        ficheImage: catalogueImage(19),
        rooms: [
          { label: "Séjour / salle à manger", area: 28.22 },
          { label: "Cuisine", area: 16.23 },
          { label: "Chambre 1", area: 16.71 },
          { label: "Chambre 2", area: 15.66 },
          { label: "Dégagement", area: 12.13 },
          { label: "Salle d'eau", area: 6.46 },
          { label: "Balcon", area: 10.01 },
          { label: "Terrasse", area: 34.21 },
        ],
      },
      {
        ref: "B4",
        area: 207.67,
        typology: "F5 Open",
        bedrooms: 4,
        ficheNumber: 20,
        ficheImage: catalogueImage(20),
        rooms: [
          { label: "Séjour / salle à manger", area: 23.65 },
          { label: "Cuisine", area: 13.26 },
          { label: "Suite parentale", area: 24.89 },
          { label: "Chambre 1", area: 15.44 },
          { label: "Chambre 2", area: 16.03 },
          { label: "Chambre 3", area: 17.11 },
          { label: "Dégagement", area: 17.69 },
          { label: "Salle d'eau", area: 6.83 },
          { label: "Balcon", area: 10.66 },
          { label: "Terrasse", area: 57.26 },
          { label: "Buanderie", area: 4.85 },
        ],
      },
      {
        ref: "B5",
        area: 113.9,
        typology: "F3",
        bedrooms: 2,
        ficheNumber: 21,
        ficheImage: catalogueImage(21),
        rooms: [
          { label: "Séjour / salle à manger", area: 27.54 },
          { label: "Cuisine", area: 16.88 },
          { label: "Chambre 1", area: 17.2 },
          { label: "Chambre 2", area: 16.13 },
          { label: "Dégagement", area: 14.13 },
          { label: "Salle d'eau", area: 6.8 },
          { label: "Balcon 1", area: 5.2 },
          { label: "Balcon 2", area: 10.02 },
        ],
      },
      {
        ref: "B6",
        area: 124.9,
        typology: "F3 Open",
        bedrooms: 2,
        ficheNumber: 22,
        ficheImage: catalogueImage(22),
        rooms: [
          { label: "Séjour / salle à manger", area: 35.94 },
          { label: "Cuisine", area: 11.84 },
          { label: "Suite parentale", area: 31.47 },
          { label: "Chambre", area: 17.44 },
          { label: "Dégagement", area: 8.88 },
          { label: "Salle d'eau", area: 8.74 },
          { label: "Balcon 1", area: 4.29 },
          { label: "Balcon 2", area: 6.3 },
        ],
      },
      {
        ref: "B7",
        area: 154.12,
        typology: "F5 Open",
        bedrooms: 4,
        ficheNumber: 23,
        ficheImage: catalogueImage(23),
        rooms: [
          { label: "Séjour / salle à manger", area: 26.29 },
          { label: "Cuisine", area: 13.26 },
          { label: "Suite parentale", area: 24.89 },
          { label: "Chambre 1", area: 15.44 },
          { label: "Chambre 2", area: 16.03 },
          { label: "Chambre 3", area: 17.11 },
          { label: "Dégagement", area: 17.5 },
          { label: "Salle d'eau", area: 6.83 },
          { label: "Balcon 1", area: 6.89 },
          { label: "Balcon 2", area: 9.88 },
        ],
      },
      {
        ref: "A26",
        area: 304.86,
        typology: "F5 duplex",
        bedrooms: 4,
        isDuplex: true,
        hasPool: true,
        exteriorArea: 94.25,
        ficheNumber: 24,
        ficheImage: catalogueImage(24),
        rooms: [
          { label: "Dégagement 1", area: 16.74 },
          { label: "Hall", area: 16.24 },
          { label: "Salle de bains 1", area: 4.97 },
          { label: "Salle de bains 2", area: 5.26 },
          { label: "WC 1", area: 2.07 },
          { label: "Dressing", area: 5.29 },
          { label: "Suite parentale", area: 24.66 },
          { label: "Chambre 1", area: 15.75 },
          { label: "Chambre 2", area: 15.7 },
          { label: "Balcon 1", area: 4.16 },
          { label: "Balcon 2", area: 5.2 },
          { label: "Terrasse + piscine", area: 78.52 },
          { label: "Chambre 3", area: 16.13 },
          { label: "WC 2", area: 2.13 },
          { label: "Salle de bains 3", area: 10.02 },
          { label: "Séjour / salle à manger", area: 45.13 },
          { label: "Dégagement 2", area: 16.01 },
          { label: "Cuisine", area: 14.51 },
          { label: "Balcon 3", area: 6.37 },
        ],
      },
      {
        ref: "A27",
        area: 288.64,
        typology: "F4 duplex",
        bedrooms: 3,
        isDuplex: true,
        hasPool: true,
        ficheNumber: 25,
        ficheImage: catalogueImage(25),
        rooms: [
          { label: "Dégagement 1", area: 9.97 },
          { label: "Hall", area: 19.76 },
          { label: "Suite parentale", area: 25.12 },
          { label: "Dressing", area: 4.95 },
          { label: "Salle de bains 1", area: 6.87 },
          { label: "Salle de bains 2", area: 6.59 },
          { label: "WC 1", area: 2.07 },
          { label: "Chambre 1", area: 15.39 },
          { label: "Chambre 2", area: 15.85 },
          { label: "Balcon", area: 9.95 },
          { label: "Terrasse", area: 80.58 },
          { label: "Cuisine", area: 24.03 },
          { label: "Séjour / salle à manger", area: 39.1 },
          { label: "Buanderie", area: 5.53 },
          { label: "Salle de bains 3", area: 12.37 },
          { label: "WC 2", area: 2.09 },
          { label: "Dégagement 2", area: 8.42 },
        ],
      },
      {
        ref: "B32",
        area: 288.29,
        typology: "F4 duplex",
        bedrooms: 3,
        isDuplex: true,
        hasPool: true,
        ficheNumber: 26,
        ficheImage: catalogueImage(26),
        rooms: [
          { label: "Séjour / salle à manger", area: 32.78 },
          { label: "Cuisine", area: 13.86 },
          { label: "Chambre 1", area: 16.87 },
          { label: "Chambre 2", area: 15.2 },
          { label: "Chambre 3", area: 15.37 },
          { label: "Salle d'eau", area: 4.22 },
          { label: "Salle de bains 1", area: 4.81 },
          { label: "Salle de bains 2", area: 5.2 },
          { label: "WC 1", area: 2.05 },
          { label: "WC 2", area: 2.16 },
          { label: "Dressing", area: 4.98 },
          { label: "Dégagement 1", area: 6.42 },
          { label: "Dégagement 2", area: 11.87 },
          { label: "Hall", area: 11.43 },
          { label: "Balcon 1", area: 8.7 },
          { label: "Balcon 2", area: 10.5 },
          { label: "Terrasse", area: 50.74 },
          { label: "Piscine", area: 12.0 },
        ],
      },
      {
        ref: "B33",
        area: 338.88,
        typology: "F5 duplex",
        bedrooms: 4,
        isDuplex: true,
        hasPool: true,
        ficheNumber: 27,
        ficheImage: catalogueImage(27),
        rooms: [
          { label: "Hall 1", area: 2.65 },
          { label: "Hall aménagé", area: 34.32 },
          { label: "Dressing", area: 5.46 },
          { label: "WC 1", area: 1.98 },
          { label: "Salle de bains 1", area: 6.92 },
          { label: "Salle de bains 2", area: 5.02 },
          { label: "Suite parentale", area: 21.7 },
          { label: "Chambre 1", area: 17.6 },
          { label: "Chambre 2", area: 17.12 },
          { label: "Dégagement 1", area: 3.5 },
          { label: "Balcon 1", area: 6.3 },
          { label: "Balcon 2", area: 4.29 },
          { label: "Cuisine", area: 16.58 },
          { label: "Séjour / salle à manger", area: 31.74 },
          { label: "Chambre 3", area: 16.78 },
          { label: "Salle de bains 3", area: 8.24 },
          { label: "WC 2", area: 2.04 },
          { label: "Dégagement 2", area: 9.55 },
          { label: "Hall 2", area: 15.62 },
          { label: "Terrasse + piscine", area: 104.58 },
          { label: "Balcon 3", area: 6.89 },
        ],
      },
    ]),
    gallery: [
      {
        src: "/images/el-bahdja/interior-living-view.jpg",
        title: "Les espaces de vie",
        alt: "Séjour lumineux avec vue dégagée sur le parc",
        shownElsewhere: true,
      },
      {
        src: "/images/el-bahdja/interieur-cuisine-repas.jpg",
        title: "Cuisine et coin repas",
        alt: "Cuisine équipée en L avec four, micro-ondes et table de repas en marbre",
      },
      {
        src: "/images/el-bahdja/interieur-chambre-parentale.jpg",
        title: "La chambre parentale",
        alt: "Chambre parentale avec téléviseur intégré, tête de lit en bois et miroir ovale",
        shownElsewhere: true,
      },
      {
        src: "/images/el-bahdja/interieur-chambre-deux-lits.jpg",
        title: "Une chambre pour deux",
        alt: "Chambre à deux lits avec rangements sur mesure, bureau et grande fenêtre",
      },
      {
        src: "/images/el-bahdja/interieur-chambre-led.jpg",
        title: "Lumière et matières",
        alt: "Chambre à deux lits avec éclairage LED, lames de bois et bureau suspendu",
      },
      {
        src: "/images/el-bahdja/interior-office.jpg",
        title: "Un espace pour travailler",
        alt: "Bureau suspendu avec rangements bois et poste de travail",
      },
      {
        src: "/images/el-bahdja/interior-bathroom-main.jpg",
        title: "Douche à l'italienne",
        alt: "Salle de bains en pierre avec douche à l'italienne et niches bois",
      },
      {
        src: "/images/el-bahdja/interior-bathroom-ensuite.jpg",
        title: "Une salle de bains signée",
        alt: "Douche à l'italienne, marbre blanc et vasque bois foncé",
      },
      {
        src: "/images/el-bahdja/interior-wc.jpg",
        title: "Sanitaires haut de gamme",
        alt: "WC suspendu japonais et rangements sur mesure",
        slideshowOnly: true,
      },
      {
        src: "/images/el-bahdja/render-facade.png",
        title: "Façade contemporaine",
        alt: "Résidence El Bahdja, façade contemporaine en pierre claire et bois",
      },
      {
        src: "/images/el-bahdja/render-materiaux.png",
        title: "Pierre et bronze",
        alt: "Résidence El Bahdja, détail de matières en pierre et bronze",
        shownElsewhere: true,
      },
      {
        src: "/images/el-bahdja/duplex-pool-terrace.jpg",
        title: "Les terrasses avec piscine",
        alt: "Terrasse d'un duplex avec piscine privée, au coucher du soleil",
        shownElsewhere: true,
      },
    ],
    details: {
      eyebrow: "PRESTATIONS",
      title: "Ce qui est livré",
      titleEmphasis: "avec l'appartement.",
      intro: "L'essentiel est ici. Le détail complet, lot par lot, est dans le catalogue.",
      mainPhoto: {
        src: "/images/el-bahdja/interieur-cuisine-repas.jpg",
        alt: "Cuisine équipée en L avec four, micro-ondes et table de repas",
        label: "LA CUISINE",
        caption: "Cuisine livrée équipée : four, plaque, hotte et micro-ondes.",
        galleryIndex: 1,
      },
      sidePhoto: {
        src: "/images/el-bahdja/render-materiaux.png",
        alt: "Résidence El Bahdja, détail de façade en pierre claire, bois et bronze",
        label: "LA FAÇADE",
        caption: "Pierre claire, bois et bronze.",
        galleryIndex: 10,
      },
      accordion: [
        {
          title: "Sols et hall d'entrée",
          body: "Grès cérame porcelainé pâte blanche dans les appartements : solide et facile à nettoyer. Marbre dans le hall d'entrée.",
        },
        {
          title: "Cuisine meublée et équipée",
          body: "La cuisine est livrée meublée, avec four, plaque de cuisson, hotte et micro-ondes.",
        },
        {
          title: "Salles d'eau et portes",
          body: "Douches à l'italienne et robinetterie d'importation de grande marque européenne, type Grohe ou équivalent. Porte d'entrée blindée et portes intérieures italiennes.",
        },
        {
          title: "Isolation et fenêtres",
          body: "Isolation thermique et phonique, menuiseries aluminium à double vitrage et volets roulants électriques en aluminium extrudé.",
        },
        {
          title: "Parties communes",
          body: "Hall avec comptoir de réception, parking en sous-sol, 4 ascenseurs (2 par bloc, 6 personnes), contrôle d'accès par interphone, digicode et badges, vidéosurveillance et service de dépannage H24.",
        },
      ],
      footnote:
        "Prestations selon le catalogue, sous réserve des choix définitifs et des documents contractuels.",
    },
    smartHome: {
      eyebrow: "DOMOTIQUE",
      title: "Lumière, volets et clim",
      titleEmphasis: "se règlent depuis le téléphone.",
      intro: [
        "Éclairage, volets roulants et scénarios",
        "se commandent depuis l'appartement ou le smartphone.",
        "Compatible Alexa.",
      ],
      image: "/images/el-bahdja/interieur-chambre-parentale.jpg",
      imageAlt: "Chambre parentale connectée : téléviseur intégré, éclairage d'ambiance et rangements sur mesure",
      benefits: [
        {
          title: "Commande à distance",
          body: "Scénarios Smart Home, éclairage et volets roulants pilotables depuis le smartphone, compatibilité Alexa.",
        },
        {
          title: "Chauffage et climatisation",
          body: "Climatisation LG multi-cassettes au plafond et chauffage central individuel avec chaudière murale au gaz type Beretta ou équivalent.",
        },
        {
          title: "Coupure gaz et eau",
          body: "Coupure automatique du gaz en cas de détection de fuite et coupure automatique de l'eau en cas de détection d'inondation.",
        },
      ],
    },
    serenity: {
      eyebrow: "AU QUOTIDIEN",
      title: "Gardiens, ménage",
      titleEmphasis: "et un espace pour l'Aïd.",
      intro: "Des agents sur place jour et nuit, les parties communes nettoyées chaque jour, et un coin aménagé pour le sacrifice de l'Aïd, pour ne plus avoir à improviser au pied de l'immeuble.",
      items: [
        { title: "Sécurité H24", body: "Des agents de sécurité présents 24 h/24 pour intervenir rapidement en cas d'incident." },
        { title: "Accès strictement contrôlé", body: "Un accès à la résidence réservé aux résidents et aux personnes autorisées." },
        { title: "Entretien quotidien", body: "Un entretien quotidien des parties communes pour préserver la propreté et la qualité du cadre de vie." },
        { title: "Espace dédié à l'Aïd", body: "Un coin abattoir spécialement aménagé pour les résidents à l'occasion du sacrifice de l'Aïd." },
      ],
    },
    address: {
      eyebrow: "OÙ NOUS TROUVER",
      title: "À Saïd Hamdine,",
      titleEmphasis: "sur les hauteurs d'Alger.",
      coordinate: "36.7256° N / 3.0278° E",
      lines: ["L'autoroute à 3 minutes", "Cinq écoles à 10 minutes à pied", "Commerces et services du quartier"],
      lat: 36.7255961,
      lng: 3.0277796,
      placeUrl:
        "https://www.google.com/maps/place/R%C3%A9sidence+El+Bahdja+Corail+City/@36.7256004,3.0252047,904m/data=!3m2!1e3!4b1!4m6!3m5!1s0x128fad00008605bb:0xe2755cccc86d45c0!8m2!3d36.7255961!4d3.0277796!16s%2Fg%2F11nj88l7q6",
      note: "Localisation exacte de la Résidence El Bahdja sur Google Maps. L'adresse postale complète est communiquée par le bureau de vente.",
    },
    vision: {
      quote: "Construire l'Algérie de demain,",
      quoteEmphasis: "avec exigence.",
      author: "Nabil Mouici",
      role: "Président de Corail City",
    },
    catalogPdf: "/documents/catalogue-el-bahdja.pdf",
    catalogPages: "28 pages",
    cataloguePages,
    buildingProfile: "R+10+Attique",
    floorGroups: [
      {
        key: "entresol",
        label: "1er entre-sol",
        floorLabel: "S-SOL",
        caption: "Niveau du parking, avec deux logements côté bloc B",
        bandHeight: 1,
        accent: "navy",
        units: ["B1", "B2"],
        plan: entresolFloorPlan,
      },
      {
        key: "rdc",
        label: "Rez-de-chaussée",
        floorLabel: "RDC",
        caption: "Hall, réception et deux logements du bloc B",
        bandHeight: 1,
        accent: "navy",
        units: ["B3", "B4"],
        plan: rdcFloorPlan,
      },
      {
        key: "premier",
        label: "1er étage",
        floorLabel: "1",
        caption: "Trois logements du bloc B, avec vue dégagée sur le quartier",
        bandHeight: 1,
        accent: "stone",
        units: ["B5", "B6", "B7"],
        plan: premierFloorPlan,
      },
      {
        key: "courants",
        label: "Étages courants",
        floorLabel: "2 — 9",
        caption: "Six logements par niveau, trois par bloc, répétés du 2e au 9e étage",
        bandHeight: 8,
        accent: "stone",
        units: ["A1", "A2", "A3"],
        plan: courantFloorPlan,
      },
      {
        key: "duplex",
        label: "Duplex & attique",
        floorLabel: "10 — 11",
        caption: "10e étage et attique, terrasses et piscines privées",
        bandHeight: 2,
        accent: "gold",
        units: ["A26", "A27", "B32", "B33"],
        plan: duplexFloorPlan,
      },
    ],
    answers: {
      surfaces:
        "Le catalogue présente 14 références, du F3 aux duplex F4 et F5. Les surfaces totales vont de 108,88 à 338,88 m², balcons, terrasses et piscines privées incluses selon les lots. Notre équipe vous précise la typologie de chaque référence.",
      prestations:
        "Les prestations prévues comprennent notamment une cuisine équipée, la domotique, le chauffage, la climatisation LG, le contrôle d'accès, le parking en sous-sol et 4 ascenseurs. Consultez le catalogue complet pour le détail des surfaces, plans 3D et réserves.",
      tarifs:
        "Les tarifs et disponibilités sont communiqués par le bureau de vente. Appelez le 0541 31 31 31 ou préparez votre demande dans le formulaire de contact.",
      visite:
        "Notre équipe vous accompagne pour organiser une visite et vous communiquer l'adresse précise du projet. Contactez-nous par téléphone ou indiquez vos préférences dans votre demande.",
    },
  },
];

export function getResidence(slug: string): Residence | undefined {
  return residences.find((residence) => residence.slug === slug);
}

/**
 * El Bahdja est composée de deux blocs distincts (Bloc A et Bloc B), chacun avec
 * son propre palier et ses propres ascenseurs, confirmé par les plans d'exécution.
 */
export function getApartmentBlock(ref: string): "A" | "B" {
  return ref.startsWith("A") ? "A" : "B";
}

export function formatArea(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export const company = {
  name: "SARL Corail City",
  tagline: "Promoteur immobilier, de Tébessa à Alger.",
  phone: "0541 31 31 31",
  phoneHref: "tel:+213541313131",
  secondaryPhone: "+213 37 50 59 80",
  secondaryPhoneHref: "tel:+21337505980",
  email: "contact@corailcity.com",
  siteUrl: "https://www.corailcity.com",
  siteLabel: "www.corailcity.com",
  address: "Cité de l'Aéroport 85/147, 12000 Tébessa, Algérie",
  president: "Nabil Mouici",
  presidentMessage: [
    "Chez Corail City, nous ne voulons pas seulement livrer des logements. Nous voulons que les familles qui s'y installent s'y sentent bien, et pour longtemps.",
    "C'est avec cette idée que nous avons conçu la Résidence El Bahdja. L'architecture, les équipements, la construction, les matériaux : chaque choix a été discuté, comparé, puis validé.",
    "El Bahdja est notre première résidence. Nous voulons qu'elle donne envie de nous faire confiance pour les suivantes.",
  ],
  socials: {
    instagram: { label: "@sarl.corail.city", href: "https://www.instagram.com/sarl.corail.city" },
    facebook: { label: "Corail City", href: "https://www.facebook.com/profile.php?id=100086443219217" },
    tiktok: { label: "@corail.city", href: "https://www.tiktok.com/@corail.city" },
    linkedin: { label: "Corail City", href: "https://www.linkedin.com/company/corail-city" },
  },
};
