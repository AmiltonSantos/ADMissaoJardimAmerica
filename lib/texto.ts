// Utilitários de texto compartilhados

/** Remove acentos: "Presbítero" -> "Presbitero" */
export const semAcento = (valor: string) => valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** "2026-06-25" (input/ISO) -> "25/06/2026"; vazio continua vazio */
export function dataIsoParaBr(iso: string): string {
  if (!iso) return "";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

/** "25/06/2026" -> "2026-06-25"; null se o formato ou a data forem inválidos (ex.: 31/02) */
export function dataBrParaIso(br: string): string | null {
  const match = br.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const [, dia, mes, ano] = match;
  const data = new Date(Date.UTC(Number(ano), Number(mes) - 1, Number(dia)));
  // Date.UTC "rola" datas inexistentes (31/02 -> 03/03): confere se nada mudou
  if (data.getUTCDate() !== Number(dia) || data.getUTCMonth() !== Number(mes) - 1) return null;
  return `${ano}-${mes}-${dia}`;
}
