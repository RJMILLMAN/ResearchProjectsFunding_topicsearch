// Forme d'une charte d'établissement : identité, logos, couleurs, police. Le thème Mantine (charte/theme.ts), les
// graphiques et les exports PowerPoint et Excel lisent ces valeurs, jamais des couleurs écrites en dur.
export type Logo = { src: string; ratio: number };

export type Charte = {
  code: string;
  nom: string;
  nomCourt: string;
  service: string;
  logos: { clair: Logo; fonce: Logo };
  couleurs: {
    primaire: string;
    primaireTeintes: [string, string, string, string, string, string, string, string, string, string];
    secondaire: string;
    texte: string;
    texteSecondaire: string;
    trait: string;
    fondDoux: string;
    grille: string;
  };
  police: string;
  series: { financeurs: Record<string, string>; autre: string };
};
