import { Metadata } from "next";

// Ferramenta interna: fora dos buscadores
export const metadata: Metadata = {
  title: "Ficha Cadastral CADESGO",
  robots: { index: false, follow: false },
};

export default function FichaCadesgoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
