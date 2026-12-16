// Noms français des domaines et des champs de la taxonomie OpenAlex (S63), pour l'affichage (D-32). Traduction de
// l'équipe projet ; les 4 516 thèmes restent en anglais, tels que publiés par OpenAlex.
export const DOMAINE: Record<string, string> = {
  "Life Sciences": "Sciences de la vie",
  "Physical Sciences": "Sciences physiques et ingénierie",
  "Health Sciences": "Sciences de la santé",
  "Social Sciences": "Sciences humaines et sociales",
};

export const CHAMP: Record<string, string> = {
  "Social Sciences": "Sciences sociales",
  Medicine: "Médecine",
  "Arts and Humanities": "Arts et humanités",
  "Agricultural and Biological Sciences": "Sciences agricoles et biologiques",
  Engineering: "Ingénierie",
  "Computer Science": "Informatique",
  "Environmental Science": "Sciences de l'environnement",
  "Business, Management and Accounting": "Gestion, management et comptabilité",
  "Biochemistry, Genetics and Molecular Biology": "Biochimie, génétique et biologie moléculaire",
  "Physics and Astronomy": "Physique et astronomie",
  "Earth and Planetary Sciences": "Sciences de la Terre et des planètes",
  "Economics, Econometrics and Finance": "Économie, économétrie et finance",
  Chemistry: "Chimie",
  "Materials Science": "Science des matériaux",
  Psychology: "Psychologie",
  Mathematics: "Mathématiques",
  Neuroscience: "Neurosciences",
  "Immunology and Microbiology": "Immunologie et microbiologie",
  "Health Professions": "Professions de santé",
  Energy: "Énergie",
  "Decision Sciences": "Sciences de la décision",
  Nursing: "Soins infirmiers",
  Dentistry: "Odontologie",
  "Pharmacology, Toxicology and Pharmaceutics": "Pharmacologie, toxicologie et pharmacie",
  "Chemical Engineering": "Génie chimique",
  Veterinary: "Médecine vétérinaire",
};

export const domaineFr = (d: string | null | undefined) => (d ? (DOMAINE[d] ?? d) : "");
export const champFr = (c: string | null | undefined) => (c ? (CHAMP[c] ?? c) : "");
