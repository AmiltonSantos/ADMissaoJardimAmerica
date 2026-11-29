"use client";

import { useMemo, useRef, useState } from "react";
import FormularioFicha from "@/components/FichaCadesgo/Formulario";
import { COLUNAS } from "@/lib/ficha-cadesgo/campos";
import type { Membro } from "@/lib/ficha-cadesgo/excel";

const inputClass =
  "block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-dark px-3 py-2 text-sm text-gray-700 dark:text-gray-300 focus:border-primary focus:outline-none";

const semAcento = (valor: string) =>
  valor.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function abrirPdf(blob: Blob) {
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function baixarPdf(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export default function FichaCadesgoPage() {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [membros, setMembros] = useState<Membro[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [gerando, setGerando] = useState<number | "todas" | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const arquivoRef = useRef<HTMLInputElement>(null);
  // Formulário aberto: índice do membro em edição, ou "novo"
  const [formulario, setFormulario] = useState<number | "novo" | null>(null);

  const filtrados = useMemo(() => {
    const termo = semAcento(busca.trim());
    const lista = membros.map((membro, indice) => ({ membro, indice }));
    if (!termo) return lista;
    return lista.filter(({ membro }) => semAcento(membro.nome).includes(termo));
  }, [membros, busca]);

  async function onCarregar() {
    setErro(null);
    if (!arquivo) {
      setErro("Selecione a planilha (.xlsx)");
      return;
    }
    setCarregando(true);
    try {
      const { lerPlanilha } = await import("@/lib/ficha-cadesgo/excel");
      const lidos = await lerPlanilha(arquivo);
      if (lidos.length === 0) throw new Error("Planilha sem registros");
      // Soma à lista atual para não perder fichas preenchidas no formulário
      setMembros((atuais) => [...atuais, ...lidos]);
      setBusca("");
      setArquivo(null);
      if (arquivoRef.current) arquivoRef.current.value = "";
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao processar a planilha");
    } finally {
      setCarregando(false);
    }
  }

  function onLimpar() {
    if (membros.length && !confirm("Deseja realmente limpar os dados?")) return;
    setArquivo(null);
    setMembros([]);
    setBusca("");
    setErro(null);
    if (arquivoRef.current) arquivoRef.current.value = "";
  }

  async function gerar(alvo: number | "todas") {
    setErro(null);
    setGerando(alvo);
    try {
      const { gerarFichas } = await import("@/lib/ficha-cadesgo/pdf");
      if (alvo === "todas") {
        const lista = filtrados.map(({ membro }) => membro);
        baixarPdf(await gerarFichas(lista), "fichas_cadesgo.pdf");
      } else {
        abrirPdf(await gerarFichas([membros[alvo]]));
      }
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao gerar PDF");
    } finally {
      setGerando(null);
    }
  }

  // Salva o formulário na lista (novo no fim, edição no lugar) e já abre o PDF
  async function onSalvarFormulario(membro: Membro) {
    const indice = formulario === "novo" || formulario === null ? membros.length : formulario;
    setMembros((lista) => {
      const nova = [...lista];
      nova[indice] = membro;
      return nova;
    });
    setFormulario(null);
    setErro(null);
    setGerando(indice);
    try {
      const { gerarFichas } = await import("@/lib/ficha-cadesgo/pdf");
      abrirPdf(await gerarFichas([membro]));
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao gerar PDF");
    } finally {
      setGerando(null);
    }
  }

  async function baixar(indice: number) {
    setErro(null);
    setGerando(indice);
    try {
      const { gerarFichas, nomeArquivo } = await import("@/lib/ficha-cadesgo/pdf");
      const membro = membros[indice];
      baixarPdf(await gerarFichas([membro]), `${nomeArquivo(membro.nome)}.pdf`);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao gerar PDF");
    } finally {
      setGerando(null);
    }
  }

  return (
    <section className="relative z-10 overflow-hidden pt-36 pb-16 md:pb-20 lg:pt-[180px] lg:pb-28">
      <div className="container">
        <div className="mx-auto max-w-2xl space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onCarregar();
            }}
            className="w-full space-y-6 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark p-8 shadow-lg"
          >
            <h1 className="text-2xl font-bold text-dark dark:text-white">Ficha Cadastral CADESGO</h1>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-white">
                Planilha (.xlsx)
              </label>
              <input
                ref={arquivoRef}
                type="file"
                accept=".xlsx"
                onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-gray-700 dark:text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-white file:cursor-pointer"
              />
            </div>

            <p className="text-xs text-gray-400 dark:text-gray-500">
              A primeira linha deve conter os nomes das colunas: {COLUNAS.join(", ")}.
              Ou use o formulário para preencher uma ficha manualmente.
            </p>

            {erro && <p className="text-sm text-red-500">{erro}</p>}
            {membros.length > 0 && (
              <p className="text-sm text-green-600 dark:text-green-400">
                {membros.length} registro{membros.length > 1 ? "s" : ""} carregado
                {membros.length > 1 ? "s" : ""}.
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={carregando || !arquivo}
                className="flex-1 rounded-xl bg-primary px-4 py-3 font-medium text-white disabled:opacity-50 hover:bg-primary/90 transition"
              >
                {carregando ? "Carregando..." : "Carregar"}
              </button>
              <button
                type="button"
                onClick={() => setFormulario("novo")}
                disabled={carregando}
                className="flex-1 rounded-xl border border-primary px-4 py-3 font-medium text-primary disabled:opacity-50 hover:bg-primary/10 transition"
              >
                Formulário
              </button>
              <button
                type="button"
                onClick={onLimpar}
                disabled={carregando}
                className="flex-1 rounded-xl border border-red-500 px-4 py-3 font-medium text-red-500 disabled:opacity-50 hover:bg-red-500/10 transition"
              >
                Limpar
              </button>
            </div>
          </form>

          {membros.length > 0 && (
            <div className="space-y-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark p-8 shadow-lg">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-xl font-bold text-dark dark:text-white">Lista de Membros</h2>
                <button
                  type="button"
                  onClick={() => gerar("todas")}
                  disabled={gerando !== null || filtrados.length === 0}
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white disabled:opacity-50 hover:bg-primary/90 transition"
                >
                  {gerando === "todas"
                    ? "Gerando..."
                    : `Baixar ${filtrados.length === membros.length ? "todas" : filtrados.length} em um PDF`}
                </button>
              </div>

              <input
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por nome..."
                className={inputClass}
              />

              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {filtrados.map(({ membro, indice }) => (
                  <li key={indice} className="flex items-center justify-between gap-3 py-3">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {membro.nome}
                    </span>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => gerar(indice)}
                        disabled={gerando !== null}
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 hover:bg-primary/90 transition"
                      >
                        {gerando === indice ? "Gerando..." : "Ver PDF"}
                      </button>
                      <button
                        type="button"
                        onClick={() => baixar(indice)}
                        disabled={gerando !== null}
                        className="rounded-lg border border-primary px-3 py-1.5 text-xs font-medium text-primary disabled:opacity-50 hover:bg-primary/10 transition"
                      >
                        Baixar
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormulario(indice)}
                        disabled={gerando !== null}
                        className="rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-white disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                      >
                        Editar
                      </button>
                    </div>
                  </li>
                ))}
                {filtrados.length === 0 && (
                  <li className="py-3 text-sm text-gray-400">Nenhum membro encontrado.</li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      {formulario !== null && (
        <FormularioFicha
          inicial={formulario === "novo" ? undefined : membros[formulario]}
          onSalvar={onSalvarFormulario}
          onCancelar={() => setFormulario(null)}
        />
      )}
    </section>
  );
}
