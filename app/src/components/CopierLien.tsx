"use client";

import { useState } from "react";

export default function CopierLien() {
  const [fait, setFait] = useState(false);
  return (
    <button
      type="button"
      className="secondaire"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setFait(true);
          setTimeout(() => setFait(false), 2000);
        } catch {
          setFait(false);
        }
      }}
    >
      {fait ? "Lien copié" : "Copier le lien"}
    </button>
  );
}
