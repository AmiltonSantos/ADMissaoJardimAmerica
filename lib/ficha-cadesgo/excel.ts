import type { CellValue } from "exceljs";
import { semAcento } from "@/lib/texto";

export type Membro = Record<string, string>;

// "Data Expedição " -> "data_expedicao" (aceita variações de acento, caixa e espaço)
export function normalizarChave(valor: string): string {
  return semAcento(valor)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function texto(value: CellValue): string {
  if (value == null) return "";
  // Datas do Excel vêm em UTC: formatar em UTC evita mostrar o dia anterior no Brasil
  if (value instanceof Date) return value.toLocaleDateString("pt-BR", { timeZone: "UTC" });
  if (typeof value === "object") {
    if ("richText" in value) return value.richText.map((t) => t.text).join("");
    if ("text" in value) return String(value.text);
    if ("result" in value) return texto(value.result as CellValue);
    if ("error" in value) return "";
  }
  return String(value).trim();
}

// CPF salvo como número perde os zeros à esquerda: 1234567890 -> 012.345.678-90
function formatarCpf(valor: string): string {
  const digitos = valor.replace(/\D/g, "");
  if (!digitos || digitos.length > 11 || digitos.length !== valor.replace(/[.\-\s]/g, "").length) {
    return valor;
  }
  return digitos.padStart(11, "0").replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

// Lê a primeira aba no navegador; a 1ª linha é o cabeçalho com os nomes das colunas.
export async function lerPlanilha(arquivo: File): Promise<Membro[]> {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await arquivo.arrayBuffer());

  const worksheet = workbook.worksheets[0];
  if (!worksheet) throw new Error("Planilha sem aba de dados");

  const cabecalho: string[] = [];
  worksheet.getRow(1).eachCell((cell, col) => {
    cabecalho[col] = normalizarChave(texto(cell.value));
  });

  if (!cabecalho.includes("nome")) {
    throw new Error('A planilha precisa ter a coluna "nome" na primeira linha');
  }

  const membros: Membro[] = [];
  worksheet.eachRow((row, index) => {
    if (index === 1) return;
    const membro: Membro = {};
    row.eachCell((cell, col) => {
      const chave = cabecalho[col];
      if (chave) membro[chave] = texto(cell.value);
    });
    if (membro.cpf) membro.cpf = formatarCpf(membro.cpf);
    if (membro.nome) membros.push(membro);
  });

  return membros;
}
