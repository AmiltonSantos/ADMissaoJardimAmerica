// Abrir/baixar arquivos gerados no navegador (PDFs do cadastro, credencial e ficha)

// Tempo para a nova aba/download ler o blob antes de liberar a memória
const LIBERAR_EM = 60_000;

export function abrirBlob(blob: Blob) {
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), LIBERAR_EM);
}

export function baixarBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), LIBERAR_EM);
}
