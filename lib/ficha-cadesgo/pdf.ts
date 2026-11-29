import { PDFDocument, PDFFont, PDFImage, StandardFonts, rgb } from "pdf-lib";
import { CAMPOS } from "./campos";
import type { Membro } from "./excel";

const FUNDO_URL = "/ficha-cadesgo/ficha.png";

// A4 em pontos
const LARGURA_PT = 595.28;
const ALTURA_PT = 841.89;
// px CSS -> pt
const PX = 0.75;

const FONTE = 11 * PX; // 11px em negrito, como no template original
const FONTE_MIN = 6;
// Distância do topo da caixa CSS até a linha de base do texto (Arial 11px)
const BASE = 10 * PX;

let fundoCache: ArrayBuffer | null = null;

async function carregarFundo(): Promise<ArrayBuffer> {
  if (!fundoCache) {
    const res = await fetch(FUNDO_URL);
    if (!res.ok) throw new Error("Não foi possível carregar a imagem da ficha");
    fundoCache = await res.arrayBuffer();
  }
  return fundoCache;
}

// Fontes padrão do PDF só aceitam WinAnsi: troca caracteres fora dele (emoji etc.)
function limpar(texto: string, fonte: PDFFont): string {
  return Array.from(texto.normalize("NFC").replace(/\s+/g, " "))
    .map((c) => {
      try {
        fonte.encodeText(c);
        return c;
      } catch {
        return "";
      }
    })
    .join("");
}

function desenharPagina(pdf: PDFDocument, fundo: PDFImage, fonte: PDFFont, membro: Membro) {
  const pagina = pdf.addPage([LARGURA_PT, ALTURA_PT]);
  pagina.drawImage(fundo, { x: 0, y: 0, width: LARGURA_PT, height: ALTURA_PT });

  for (const campo of CAMPOS) {
    const texto = limpar(membro[campo.chave] ?? "", fonte);
    if (!texto) continue;

    // Reduz a fonte para caber no espaço do campo
    const larguraMax = campo.largura * PX;
    const larguraBase = fonte.widthOfTextAtSize(texto, FONTE);
    const tamanho = Math.max(FONTE_MIN, Math.min(FONTE, (FONTE * larguraMax) / larguraBase));

    pagina.drawText(texto, {
      x: campo.left * PX,
      y: ALTURA_PT - campo.top * PX - BASE,
      size: tamanho,
      font: fonte,
      color: rgb(0, 0, 0),
      maxWidth: larguraMax,
    });
  }
}

// Gera um único PDF com uma página por membro
export async function gerarFichas(membros: Membro[]): Promise<Blob> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(membros.length === 1 ? `Ficha - ${membros[0].nome}` : "Fichas CADESGO");

  const fundo = await pdf.embedPng(await carregarFundo());
  const fonte = await pdf.embedFont(StandardFonts.HelveticaBold);

  for (const membro of membros) desenharPagina(pdf, fundo, fonte, membro);

  const bytes = await pdf.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

export function nomeArquivo(nome: string): string {
  return (
    nome
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_|_$/g, "") || "ficha"
  );
}
