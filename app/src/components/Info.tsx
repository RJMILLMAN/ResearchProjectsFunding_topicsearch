// Bulle d'information (i) : le texte s'ouvre au survol, au focus clavier ou au toucher, sans allonger la page.
export default function Info({ children, libelle = "En savoir plus" }: { children: React.ReactNode; libelle?: string }) {
  return (
    <span className="info" tabIndex={0} role="button" aria-label={libelle}>
      <span aria-hidden="true">i</span>
      <span className="info-bulle" role="tooltip">
        {children}
      </span>
    </span>
  );
}
