// Máscaras de digitação compartilhadas pelos formulários

const digitos = (valor: string, max: number) => valor.replace(/\D/g, "").slice(0, max);

// 00000000000 -> 000.000.000-00
export const mascaraCpf = (valor: string) =>
  digitos(valor, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");

// 00000000 -> 00/00/0000
export const mascaraData = (valor: string) =>
  digitos(valor, 8)
    .replace(/(\d{2})(\d)/, "$1/$2")
    .replace(/(\d{2})(\d)/, "$1/$2");

// 00000000 -> 00000-000
export const mascaraCep = (valor: string) => digitos(valor, 8).replace(/(\d{5})(\d)/, "$1-$2");

// (00) 0000-0000 ou (00) 00000-0000
export const mascaraTelefone = (valor: string) => {
  const d = digitos(valor, 11);
  if (d.length <= 2) return d.replace(/(\d{1,2})/, "($1");
  if (d.length <= 10) return d.replace(/(\d{2})(\d{0,4})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "");
  return d.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
};
