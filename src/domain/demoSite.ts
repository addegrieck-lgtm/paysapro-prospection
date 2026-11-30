// Site démo Signe & Seine : à partir d'une fiche prospect, prépare les données d'un site vitrine prêt à montrer.
//
// Deux familles de modèles, conçues dans l'esprit des thèmes premium de chaque métier (pas des copies) :
//   • « jardin »   — paysagistes, élagueurs : tons naturels, titres à empattement, accent manuscrit, vagues organiques ;
//   • « chantier » — artisans du BTP : anthracite + jaune chantier, titres condensés, coupes en biais, bandeau de garanties.
//
// Règle d'or : on n'invente RIEN sur l'entreprise (ni avis, ni chiffres, ni labels). Les prestations proposées sont
// des textes génériques du métier, modifiables avant envoi ; les avis n'apparaissent que si la fiche Google est connue.

import { nafKeyword } from './offers';
import type { Prospect } from './types';

export type DemoFamily = 'jardin' | 'chantier';

export type IconKey =
  | 'leaf' | 'mower' | 'shears' | 'tree' | 'paving' | 'fence' | 'water' | 'shovel'
  | 'brick' | 'pipe' | 'flame' | 'bolt' | 'door' | 'key' | 'roof' | 'beam' | 'brush' | 'wall' | 'tile'
  | 'insulation' | 'hammer' | 'house' | 'truck' | 'shield' | 'clock' | 'ruler' | 'snow' | 'plug';

export interface DemoService {
  title: string;
  text: string;
  icon: IconKey;
}

export interface DemoSiteInput {
  family: DemoFamily;
  /** Raison sociale ou enseigne affichée */
  name: string;
  /** Métier au singulier (« couvreur ») */
  metier: string;
  city: string | null;
  postalCode: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  /** Grand titre de l'accueil */
  headline: string;
  /** Paragraphe d'accroche sous le titre */
  intro: string;
  services: DemoService[];
  /** Communes de la zone d'intervention */
  towns: string[];
  googleRating: number | null;
  googleReviews: number | null;
  googleUrl: string | null;
  /** Couleur d'accent (hex) */
  accent: string;
  /** Mode démo : bandeau « aperçu », noindex. Désactiver pour la version livrée. */
  demo: boolean;
  /** Signature de l'agence en pied de page */
  agency: string;
  /** Photos : banque libre de droits du métier par défaut, à remplacer par celles de l'entreprise. */
  photos: DemoPhotos;
}

export interface DemoPhotos {
  hero: string;
  about: string;
  gallery: string[];
  /** true tant que ce sont des photos d'illustration (mention discrète en pied de page) */
  stock: boolean;
}

interface MetierDef {
  family: DemoFamily;
  headline: (city: string) => string;
  intro: string;
  services: DemoService[];
}

const S = (title: string, text: string, icon: IconKey): DemoService => ({ title, text, icon });

const JARDIN: MetierDef = {
  family: 'jardin',
  headline: (c) => `Votre jardin, créé et entretenu avec soin${c ? ` à ${c}` : ''}`,
  intro: "Création, aménagement et entretien d'espaces verts pour les particuliers et les professionnels, de la première esquisse à la dernière tonte.",
  services: [
    S('Création de jardins', 'Conception sur plan et choix de végétaux adaptés à votre sol et à votre exposition.', 'leaf'),
    S('Entretien régulier', "Tonte, désherbage, ramassage des feuilles : un suivi à l'année, au rythme des saisons.", 'mower'),
    S('Taille de haies', 'Haies et arbustes taillés au bon moment pour une croissance dense et saine.', 'shears'),
    S('Terrasses et allées', 'Dallage, pavés, bois ou gravier : des circulations nettes et durables.', 'paving'),
    S('Clôtures et brise-vue', "Pose de clôtures, portillons et écrans végétaux pour profiter de l'extérieur en toute intimité.", 'fence'),
    S('Engazonnement', 'Préparation du sol, semis ou gazon en rouleau pour une pelouse dense.', 'shovel'),
  ],
};

const ELAGAGE: MetierDef = {
  family: 'jardin',
  headline: (c) => `Élagage et abattage en toute sécurité${c ? ` autour de ${c}` : ''}`,
  intro: "Taille raisonnée, élagage, abattage délicat et dessouchage : vos arbres entretenus dans les règles de l'art.",
  services: [
    S('Élagage', "Taille douce ou de réduction pour garder des arbres sains et sûrs.", 'tree'),
    S('Abattage', 'Abattage direct ou par démontage, même en espace restreint.', 'shears'),
    S('Dessouchage', 'Rognage des souches pour libérer votre terrain.', 'shovel'),
    S('Taille de haies', 'Haies hautes et longues remises en forme proprement.', 'leaf'),
    S('Évacuation des déchets verts', 'Broyage sur place ou évacuation, chantier laissé propre.', 'truck'),
    S('Diagnostic', "Conseils sur l'état de vos arbres et les interventions à prévoir.", 'shield'),
  ],
};

const btp = (headline: (c: string) => string, intro: string, services: DemoService[]): MetierDef => ({ family: 'chantier', headline, intro, services });
const at = (c: string) => (c ? ` à ${c}` : '');

/** Catalogue par métier (mot-clé de `offers.ts`). Un métier absent prend le modèle BTP générique. */
const METIERS: Record<string, MetierDef> = {
  paysagiste: JARDIN,
  'pépinière': JARDIN,
  'élagage': ELAGAGE,
  'maçon': btp((c) => `Maçonnerie et gros œuvre${at(c)}`, 'Construction, extension, rénovation : des ouvrages solides, réalisés dans les règles et dans les délais annoncés.', [
    S('Construction neuve', 'Fondations, élévation des murs, dalles : le gros œuvre de votre maison.', 'brick'),
    S('Extension', "Agrandissement de l'existant, raccordé proprement à votre maison.", 'house'),
    S('Rénovation', 'Reprise de murs, ouvertures, enduits : on redonne vie au bâti ancien.', 'hammer'),
    S('Dalles et terrasses', 'Dalles béton, chapes et terrasses maçonnées.', 'paving'),
    S('Murs et clôtures', 'Murets, murs de clôture et piliers de portail.', 'wall'),
    S('Assainissement', "Réseaux d'évacuation et raccordements.", 'pipe'),
  ]),
  plombier: btp((c) => `Votre plombier${at(c)}`, 'Installation, rénovation de salle de bains et dépannage : un travail propre, un devis clair.', [
    S('Dépannage', 'Fuite, canalisation bouchée, panne de chauffe-eau : intervention rapide.', 'clock'),
    S('Salle de bains', 'Rénovation complète, douche à l’italienne, accessibilité.', 'water'),
    S('Installation sanitaire', 'Lavabos, WC, éviers, robinetterie.', 'pipe'),
    S('Chauffe-eau', 'Remplacement et entretien de ballons et chauffe-eau.', 'flame'),
    S('Recherche de fuite', 'Localisation et réparation durable.', 'shield'),
    S('Réseaux', "Création et remplacement de réseaux d'eau.", 'ruler'),
  ]),
  chauffagiste: btp((c) => `Chauffage et climatisation${at(c)}`, 'Installation, remplacement et entretien de vos équipements pour un confort toute l’année.', [
    S('Pompe à chaleur', 'Étude, pose et mise en service.', 'snow'),
    S('Chaudière', 'Remplacement et installation de chaudières.', 'flame'),
    S('Climatisation', 'Climatisation réversible pour l’été comme pour l’hiver.', 'snow'),
    S('Entretien annuel', 'Contrôle et entretien de vos appareils.', 'shield'),
    S('Plancher chauffant', 'Confort homogène, pièce par pièce.', 'tile'),
    S('Dépannage', 'Diagnostic et réparation de pannes.', 'clock'),
  ]),
  'électricien': btp((c) => `Votre électricien${at(c)}`, 'Installation, mise aux normes et dépannage électrique, pour les particuliers et les professionnels.', [
    S('Mise aux normes', 'Tableau, terre, protections : une installation sûre.', 'shield'),
    S('Rénovation électrique', 'Reprise complète ou partielle de votre installation.', 'bolt'),
    S('Dépannage', 'Panne, disjonctions, recherche de défaut.', 'clock'),
    S('Éclairage', 'Éclairage intérieur et extérieur, LED.', 'bolt'),
    S('Borne de recharge', 'Pose de bornes pour véhicules électriques.', 'plug'),
    S('Domotique', 'Volets, chauffage et éclairage pilotés.', 'house'),
  ]),
  menuisier: btp((c) => `Menuiserie bois et PVC${at(c)}`, 'Fenêtres, portes, escaliers et agencements sur mesure, fabriqués et posés avec précision.', [
    S('Fenêtres', 'Remplacement de fenêtres bois, PVC ou aluminium.', 'door'),
    S('Portes', "Portes d'entrée, intérieures et de garage.", 'door'),
    S('Volets', 'Volets battants et roulants.', 'house'),
    S('Escaliers', 'Escaliers sur mesure, droits ou tournants.', 'ruler'),
    S('Agencement', 'Placards, dressings, bibliothèques.', 'hammer'),
    S('Parquets', 'Pose et rénovation de parquets.', 'tile'),
  ]),
  serrurier: btp((c) => `Serrurerie et métallerie${at(c)}`, 'Ouverture de porte, sécurisation et ouvrages métalliques sur mesure.', [
    S('Ouverture de porte', 'Intervention rapide, sans casse quand c’est possible.', 'key'),
    S('Sécurisation', 'Serrures multipoints, blindage de porte.', 'shield'),
    S('Portails', 'Fabrication et pose de portails et portillons.', 'fence'),
    S('Garde-corps', 'Garde-corps et rampes en acier.', 'ruler'),
    S('Changement de serrure', 'Remplacement de cylindres et serrures.', 'key'),
    S('Dépannage', 'Rideaux métalliques et fermetures.', 'clock'),
  ]),
  couvreur: btp((c) => `Couverture et toiture${at(c)}`, 'Réfection, réparation et entretien de toitures : ardoise, tuile, zinc.', [
    S('Réfection de toiture', 'Remplacement complet de couverture.', 'roof'),
    S('Réparation', 'Tuiles cassées, infiltrations, faîtage.', 'hammer'),
    S('Zinguerie', 'Gouttières, chéneaux, descentes.', 'pipe'),
    S('Démoussage', 'Nettoyage et traitement hydrofuge.', 'water'),
    S('Fenêtres de toit', 'Pose de fenêtres de toit.', 'house'),
    S('Isolation de toiture', 'Isolation par l’intérieur ou sarking.', 'insulation'),
  ]),
  charpentier: btp((c) => `Charpente traditionnelle et moderne${at(c)}`, 'Charpentes, ossatures bois et extensions conçues pour durer.', [
    S('Charpente', 'Charpentes traditionnelles et fermettes.', 'beam'),
    S('Ossature bois', 'Maisons et extensions à ossature bois.', 'house'),
    S('Traitement', 'Traitement des bois contre insectes et champignons.', 'shield'),
    S('Rénovation', 'Renforcement et remplacement de pièces.', 'hammer'),
    S('Carports et abris', 'Abris, préaux et carports en bois.', 'roof'),
    S('Terrasses bois', 'Terrasses et platelages.', 'paving'),
  ]),
  'peintre en bâtiment': btp((c) => `Peinture et décoration${at(c)}`, 'Peinture intérieure, ravalement de façade et revêtements muraux, avec des finitions soignées.', [
    S('Peinture intérieure', 'Murs, plafonds et boiseries.', 'brush'),
    S('Ravalement de façade', 'Nettoyage, réparation et peinture de façades.', 'house'),
    S('Revêtements muraux', 'Papier peint, toile de verre, enduits décoratifs.', 'wall'),
    S('Boiseries extérieures', 'Volets, portails et menuiseries.', 'door'),
    S('Sols', 'Peinture de sols et résines.', 'tile'),
    S('Préparation', 'Rebouchage, ponçage, lessivage.', 'hammer'),
  ]),
  plaquiste: btp((c) => `Plâtrerie et aménagement intérieur${at(c)}`, 'Cloisons, doublages, faux plafonds et isolation pour des intérieurs nets.', [
    S('Cloisons', 'Création de pièces et redistribution.', 'wall'),
    S('Doublages', 'Doublage isolant des murs.', 'insulation'),
    S('Faux plafonds', 'Plafonds suspendus et éclairage intégré.', 'ruler'),
    S('Combles', 'Aménagement de combles.', 'roof'),
    S('Bandes et finitions', 'Joints et finitions prêtes à peindre.', 'brush'),
    S('Isolation phonique', 'Réduction des bruits entre pièces.', 'shield'),
  ]),
  carreleur: btp((c) => `Carrelage et revêtements${at(c)}`, 'Sols et murs, intérieurs comme extérieurs, posés avec précision.', [
    S('Carrelage de sol', 'Grands formats, imitation bois, pierre.', 'tile'),
    S('Faïence', 'Salles de bains et cuisines.', 'wall'),
    S('Douche à l’italienne', 'Étanchéité et pose soignée.', 'water'),
    S('Terrasses', 'Carrelage extérieur et sur plots.', 'paving'),
    S('Chapes', 'Ragréage et chapes.', 'ruler'),
    S('Rénovation', 'Dépose et remplacement.', 'hammer'),
  ]),
  isolation: btp((c) => `Isolation thermique${at(c)}`, 'Combles, murs, planchers : une maison plus confortable et plus économe.', [
    S('Combles perdus', 'Isolation par soufflage.', 'roof'),
    S('Combles aménagés', 'Isolation sous rampants.', 'insulation'),
    S('Murs par l’intérieur', 'Doublage isolant.', 'wall'),
    S('Murs par l’extérieur', 'Isolation et enduit de façade.', 'house'),
    S('Planchers bas', 'Isolation de sous-sols et vides sanitaires.', 'tile'),
    S('Conseil', 'Diagnostic et accompagnement sur les aides existantes.', 'shield'),
  ]),
  terrassement: btp((c) => `Terrassement et VRD${at(c)}`, 'Préparation de terrain, fouilles, réseaux et accès, avec notre propre matériel.', [
    S('Terrassement', 'Décaissement, nivellement, plateformes.', 'shovel'),
    S('Fouilles', 'Fondations, tranchées, réseaux.', 'ruler'),
    S('Assainissement', 'Fosses, micro-stations, raccordements.', 'pipe'),
    S('Allées et accès', 'Empierrement, enrobé, cours.', 'paving'),
    S('Démolition', 'Démolition et évacuation.', 'hammer'),
    S('Transport', 'Évacuation et apport de matériaux.', 'truck'),
  ]),
};

const GENERIC_BTP = btp((c) => `Votre artisan de confiance${at(c)}`, 'Travaux de construction et de rénovation pour les particuliers et les professionnels, avec un devis clair et un chantier propre.', [
  S('Rénovation', 'Remise en état de vos pièces et de votre bâti.', 'hammer'),
  S('Construction', 'Extensions et ouvrages neufs.', 'brick'),
  S('Aménagement', 'Optimisation de vos espaces intérieurs.', 'ruler'),
  S('Dépannage', 'Interventions ponctuelles et réparations.', 'clock'),
  S('Conseil', 'Visite et conseils avant travaux.', 'shield'),
  S('Finitions', 'Des finitions soignées, du sol au plafond.', 'brush'),
]);

export function metierDef(metier: string | null | undefined): MetierDef {
  return (metier && METIERS[metier.toLowerCase()]) || GENERIC_BTP;
}

/** Le métier affiché : mot-clé du code NAF, sinon activité déclarée, sinon « artisan ». */
export function prospectMetier(p: Pick<Prospect, 'nafCode' | 'activity'>): string {
  return nafKeyword(p.nafCode) ?? p.activity?.toLowerCase() ?? 'artisan';
}

export const FAMILY_LABEL: Record<DemoFamily, string> = {
  jardin: 'Jardin (paysage, élagage)',
  chantier: 'Chantier (artisans du BTP)',
};

export const DEFAULT_ACCENT: Record<DemoFamily, string> = { jardin: '#e0a43a', chantier: '#f5b800' };

// Banque de photos libres de droits (licence Unsplash : usage commercial gratuit, sans attribution obligatoire).
// Chaque entrée : identifiant de photo images.unsplash.com. Ajouter un métier = ajouter une ligne.
const U = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
interface PhotoSet { hero: string; about: string; gallery: string[] }
const JARDIN_PHOTOS: PhotoSet = {
  hero: '1668120089662-42642838cfef',
  about: '1689728318937-17d24bc0a65c',
  gallery: ['1700689807667-82630348b301', '1633330948542-0b3bdeefcdb3', '1692339699736-acb2a3a06b58', '1621272156568-7306716648df', '1599685315640-9ceab2f58148', '1632161293871-cf2083474e34'],
};
const BTP_PHOTOS: PhotoSet = {
  hero: '1504307651254-35680f356dfd',
  about: '1589939705384-5185137a7f0f',
  gallery: ['1580587771525-78b9dba3b914', '1773430272653-375174373c4f', '1768839725085-829e6ac7ac26', '1771371854543-bb274762389e', '1674649207083-281c2517ab49', '1505798577917-a65157d3320a'],
};
const PHOTOS: Record<string, PhotoSet> = {
  paysagiste: JARDIN_PHOTOS,
  'pépinière': JARDIN_PHOTOS,
  'élagage': { ...JARDIN_PHOTOS, about: '1637531347055-4fa8aa80c111' },
  couvreur: {
    hero: '1635424709961-f3a150459ad4',
    about: '1635424824849-1b09bdcc55b1',
    gallery: ['1763665814538-8ba04597286c', '1643225523483-e2c434191bba', '1780445392484-5fb7d5610708', '1632759145351-1d592919f522', '1580587771525-78b9dba3b914', '1635424709845-3a85ad5e1f5e'],
  },
  plombier: {
    hero: '1749532125405-70950966b0e5',
    about: '1676210134188-4c05dd172f89',
    gallery: ['1542013936693-884638332954', '1676210133055-eab6ef033ce3', '1761758674188-2b8e4c89c5e2', '1771371854543-bb274762389e', '1768321913920-d3ac011e0683', '1558618666-fcd25c85cd64'],
  },
  'électricien': {
    hero: '1621905251189-08b45d6a269e',
    about: '1758101755915-462eddc23f57',
    gallery: ['1660330589693-99889d60181e', '1682345262055-8f95f3c513ea', '1778731525401-982ab0eaa746', '1635335874521-7987db781153', '1554995207-c18c203602cb', '1771371854543-bb274762389e'],
  },
  menuisier: { ...BTP_PHOTOS, hero: '1505798577917-a65157d3320a', about: '1773430272653-375174373c4f' },
  charpentier: { ...BTP_PHOTOS, hero: '1587582423116-ec07293f0395', about: '1773430272653-375174373c4f' },
  'peintre en bâtiment': { ...BTP_PHOTOS, hero: '1517581177682-a085bb7ffb15', about: '1768839725085-829e6ac7ac26' },
  plaquiste: { ...BTP_PHOTOS, hero: '1768839725085-829e6ac7ac26', about: '1517581177682-a085bb7ffb15' },
};

export function stockPhotos(metier: string, family: DemoFamily): DemoPhotos {
  const set = PHOTOS[metier.toLowerCase()] ?? (family === 'jardin' ? JARDIN_PHOTOS : BTP_PHOTOS);
  return { hero: U(set.hero, 2000), about: U(set.about, 1200), gallery: set.gallery.map((g) => U(g, 1000)), stock: true };
}

const cleanCity = (c: string | null) => (c ? c.replace(/\s+cedex.*$/i, '').trim() : '');
const SMALL = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'et', 'sur', 'en', 'au', 'aux', 'sous', 'lès']);
/** « JARDINS DU CAUX » → « Jardins du Caux », « GRUCHET-LE-VALASSE » → « Gruchet-le-Valasse » */
const titleCase = (s: string) =>
  s
    .toLowerCase()
    .split(/([\s'-]+)/)
    .map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join('');

/** Prépare les données du site démo à partir d'une fiche prospect. */
export function demoSiteFromProspect(p: Prospect, agency = 'Signe & Seine'): DemoSiteInput {
  const metier = prospectMetier(p);
  const def = metierDef(metier);
  const city = cleanCity(p.city) ? titleCase(cleanCity(p.city)) : null;
  const towns = (p.interventionArea ?? '')
    .split(/[,;\n/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !/^\d+\s*km$/i.test(t));
  if (city && !towns.some((t) => t.toLowerCase() === city.toLowerCase())) towns.unshift(city);
  const rawName = (p.tradeName || p.name || '').trim();
  return {
    family: def.family,
    name: /^[A-Z0-9\s'&.-]+$/.test(rawName) && rawName.length > 3 ? titleCase(rawName) : rawName,
    metier,
    city,
    postalCode: p.postalCode,
    address: p.address,
    phone: p.phone,
    email: p.email,
    headline: def.headline(city ?? ''),
    intro: def.intro,
    services: def.services.map((s) => ({ ...s })),
    towns: towns.slice(0, 12),
    googleRating: p.googleRating,
    googleReviews: p.googleReviews,
    googleUrl: p.googleUrl,
    accent: DEFAULT_ACCENT[def.family],
    demo: true,
    agency,
    photos: stockPhotos(metier, def.family),
  };
}

/** Nom de fichier proposé au téléchargement : « site-demo-dupont-couverture.html » */
export function demoSiteFileName(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  return `site-demo-${slug || 'entreprise'}.html`;
}
