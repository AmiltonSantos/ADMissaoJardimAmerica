import { PDFDocument, PDFFont, PDFImage, PDFPage, StandardFonts, rgb } from "pdf-lib";
import { CAMPOS, LOCAL_DATA, MARCAS } from "./campos";
import { normalizarChave, type Membro } from "./excel";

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

// Escreve o texto na posição (px CSS), reduzindo a fonte para caber na largura
function escrever(
  pagina: PDFPage,
  fonte: PDFFont,
  bruto: string,
  { top, left, largura }: { top: number; left: number; largura: number },
  centralizar = false,
) {
  const texto = limpar(bruto, fonte);
  if (!texto) return;

  const larguraMax = largura * PX;
  const larguraBase = fonte.widthOfTextAtSize(texto, FONTE);
  const tamanho = Math.max(FONTE_MIN, Math.min(FONTE, (FONTE * larguraMax) / larguraBase));
  const sobra = centralizar ? Math.max(0, larguraMax - fonte.widthOfTextAtSize(texto, tamanho)) / 2 : 0;

  pagina.drawText(texto, {
    x: left * PX + sobra,
    y: ALTURA_PT - top * PX - BASE,
    size: tamanho,
    font: fonte,
    color: rgb(0, 0, 0),
    maxWidth: larguraMax,
  });
}

function desenharPagina(
  pdf: PDFDocument,
  fundo: PDFImage,
  fonte: PDFFont,
  membro: Membro,
  hoje: Date,
) {
  const pagina = pdf.addPage([LARGURA_PT, ALTURA_PT]);
  pagina.drawImage(fundo, { x: 0, y: 0, width: LARGURA_PT, height: ALTURA_PT });

  for (const campo of CAMPOS) {
    const valor = membro[campo.chave] ?? "";
    escrever(pagina, fonte, campo.formatar ? campo.formatar(valor) : valor, campo);
  }

  // Local e data: cidade do endereço + data em que a ficha foi gerada
  const { top, ...riscos } = LOCAL_DATA;
  const textos = {
    cidade: membro.cidade ?? "",
    dia: String(hoje.getDate()).padStart(2, "0"),
    mes: hoje.toLocaleDateString("pt-BR", { month: "long" }).toUpperCase(),
    ano: String(hoje.getFullYear()),
  };
  for (const [chave, risco] of Object.entries(riscos)) {
    escrever(pagina, fonte, textos[chave as keyof typeof textos], { top, ...risco }, true);
  }

  // "X" centralizado no parêntese da opção marcada
  const larguraX = fonte.widthOfTextAtSize("X", FONTE);
  const alturaX = fonte.heightAtSize(FONTE, { descender: false });
  for (const [chave, marcas] of Object.entries(MARCAS)) {
    const valor = normalizarChave(membro[chave] ?? "");
    const pos = valor && marcas.find((m) => normalizarChave(m.opcao) === valor);
    if (!pos) continue;
    pagina.drawText("X", {
      x: pos.x * PX - larguraX / 2,
      y: ALTURA_PT - pos.y * PX - alturaX / 2,
      size: FONTE,
      font: fonte,
      color: rgb(0, 0, 0),
    });
  }
}

// Gera um único PDF com uma página por membro
export async function gerarFichas(membros: Membro[]): Promise<Blob> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(membros.length === 1 ? `Ficha - ${membros[0].nome}` : "Fichas CADESGO");

  const fundo = await pdf.embedPng(await carregarFundo());
  const fonte = await pdf.embedFont(StandardFonts.HelveticaBold);

  const hoje = new Date();
  for (const membro of membros) desenharPagina(pdf, fundo, fonte, membro, hoje);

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
