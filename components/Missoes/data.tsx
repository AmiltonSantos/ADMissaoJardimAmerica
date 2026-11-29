// Dados das missões — usado no carrossel e na home

import type { ReactNode } from "react";

export type Missao = {
  id: number;
  titulo: string;
  descricao: string;
  gradient: string;
  href: string;
  icon: ReactNode;
  // Foto do carrossel da home (ideal 1600x900, 16:9), ex: "/images/missoes/jovens.jpg".
  // Sem foto, o card usa o gradiente + ícone.
  imagem?: string;
};

// Fotos avulsas do Unsplash (CDN) — trocar pelas fotos reais da igreja quando houver
const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&h=900&q=80`;

export const missoes: Missao[] = [
  {
    id: 1,
    titulo: "Evangelismo",
    descricao: "Levando o Evangelho a cada bairro e comunidade de Goiânia.",
    gradient: "from-blue-600 via-blue-700 to-blue-900",
    href: "/historia",
    imagem: unsplash("1507692049790-de58290a4334"),
    icon: (
      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    id: 2,
    titulo: "Jovens",
    descricao: "Uma geração apaixonada por Deus, transformando o presente e o futuro.",
    gradient: "from-purple-600 via-purple-700 to-purple-900",
    href: "/historia",
    imagem: unsplash("1438232992991-995b7058bbb3"),
    icon: (
      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    id: 3,
    titulo: "Mulheres",
    descricao: "Fortalecendo a fé e a identidade de cada mulher em Cristo.",
    gradient: "from-pink-500 via-pink-600 to-rose-800",
    href: "/historia",
    imagem: unsplash("1511632765486-a01980e01a18"),
    icon: (
      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
  {
    id: 4,
    titulo: "Homens",
    descricao: "Homens de Deus, pilares de família e de comunidade.",
    gradient: "from-slate-600 via-slate-700 to-slate-900",
    href: "/historia",
    imagem: unsplash("1609234656388-0ff363383899"),
    icon: (
      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ),
  },
  {
    id: 5,
    titulo: "Crianças",
    descricao: "Plantando a semente da fé desde a infância com amor e alegria.",
    gradient: "from-yellow-500 via-orange-500 to-orange-700",
    href: "/historia",
    imagem: unsplash("1488521787991-ed7bbaae773c"),
    icon: (
      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
      </svg>
    ),
  },
  {
    id: 6,
    titulo: "Família",
    descricao: "Restaurando e fortalecendo lares pelo poder da Palavra.",
    gradient: "from-green-600 via-green-700 to-emerald-900",
    href: "/historia",
    imagem: unsplash("1511895426328-dc8714191300"),
    icon: (
      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    id: 7,
    titulo: "Missões",
    descricao: "Alcançando nações com a mensagem de salvação de Cristo.",
    gradient: "from-red-600 via-red-700 to-red-900",
    href: "/historia",
    imagem: unsplash("1478147427282-58a87a120781"),
    icon: (
      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
      </svg>
    ),
  },
  {
    id: 8,
    titulo: "Adotes",
    descricao: "Grupos de vida onde o cuidado e a comunhão acontecem de perto.",
    gradient: "from-teal-600 via-teal-700 to-teal-900",
    href: "/historia",
    imagem: unsplash("1529070538774-1843cb3265df"),
    icon: (
      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
];
