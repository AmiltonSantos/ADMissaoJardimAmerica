// Cargos da igreja em ordem hierárquica (usados no /cadastro e na /credencial)
export const CARGOS = ["MEMBRO", "COOPERADOR", "DIÁCONO", "PRESBÍTERO", "EVANGELISTA", "EVANGELISTA AUTORIZADO", "PASTOR"];

/** Cargos de quem é obreiro (todos menos MEMBRO) */
export const CARGOS_OBREIRO = CARGOS.filter((c) => c !== "MEMBRO");
