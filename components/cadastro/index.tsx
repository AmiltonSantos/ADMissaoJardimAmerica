"use client";

import { useRef, useState } from "react";
import { camposConsagracao, cargosPara, consagracoesDoCargo, steps } from "./data/questions";
import FormInput from "./FormInput";
import { generatePdf, getPdfBlob } from "./generatePdf";
import { CheckIcon, DownloadIcon, ExternalLinkIcon, FileTextIcon, LoaderIcon, RotateCwIcon } from "lucide-react";
import { abrirBlob } from "@/lib/arquivo";

function useMultiStep(totalSteps: number) {
  const [step, setStep] = useState(0);
  return {
    step,
    next: () => setStep((s) => Math.min(s + 1, totalSteps - 1)),
    previous: () => setStep((s) => Math.max(s - 1, 0)),
    reset: () => setStep(0),
    isFirstStep: step === 0,
    isLastStep: step === totalSteps - 1,
  };
}

export default function Cadastro() {
  const [data, setData] = useState<Record<string, string>>({});
  const [completed, setCompleted] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [salvamento, setSalvamento] = useState<"salvando" | "salvo" | "erro" | null>(null);
  // Dados do último envio com sucesso: evita linha duplicada ao voltar e finalizar de novo
  const ultimoSalvo = useRef<string | null>(null);
  const emAndamento = useRef<string | null>(null);
  // Incrementa em "Novo Cadastro": respostas atrasadas do cadastro anterior são ignoradas
  const geracaoCadastro = useRef(0);

  const { step, next, previous, reset, isFirstStep, isLastStep } = useMultiStep(steps.length);
  const currentStep = steps[step];
  const consagracaoVisivel = new Set(consagracoesDoCargo(data.cargo).flatMap((c) => [c.data, c.local]));
  const isStepValid = currentStep.fields.every((f) => {
    if (f.id === "batismoEspSanto") return data.batizadoEspSanto === "NÃO" || data[f.id]?.trim();
    return !f.required || data[f.id]?.trim();
  });

  /** Só os campos visíveis: descarta consagrações de outro cargo e batismo no ES quando "NÃO" */
  function dadosParaSalvar() {
    const visiveis = new Set(consagracoesDoCargo(data.cargo).flatMap((c) => [c.data, c.local]));
    const limpo: Record<string, string> = {};
    for (const [campo, valor] of Object.entries(data)) {
      if (camposConsagracao.has(campo) && !visiveis.has(campo)) continue;
      if (campo === "batismoEspSanto" && data.batizadoEspSanto !== "SIM") continue;
      limpo[campo] = valor;
    }
    return limpo;
  }

  async function salvarNaPlanilha() {
    const corpo = JSON.stringify(dadosParaSalvar());
    if (corpo === ultimoSalvo.current) {
      setSalvamento("salvo");
      return;
    }
    // Mesmo envio ainda em andamento (ex.: Voltar + Finalizar rápido): não duplica a linha
    if (corpo === emAndamento.current) {
      setSalvamento("salvando");
      return;
    }
    const geracao = geracaoCadastro.current;
    emAndamento.current = corpo;
    setSalvamento("salvando");
    try {
      const resp = await fetch("/api/cadastro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: corpo,
      });
      const resultado = await resp.json().catch(() => null);
      if (!resp.ok || !resultado?.success) throw new Error(resultado?.error || `HTTP ${resp.status}`);
      if (geracao !== geracaoCadastro.current) return; // usuário já iniciou um novo cadastro
      ultimoSalvo.current = corpo;
      setSalvamento("salvo");
    } catch (err) {
      console.error("Erro ao salvar cadastro:", err);
      if (geracao === geracaoCadastro.current) setSalvamento("erro");
    } finally {
      if (emAndamento.current === corpo) emAndamento.current = null;
    }
  }

  function novoCadastro() {
    geracaoCadastro.current += 1;
    ultimoSalvo.current = null;
    emAndamento.current = null;
    setCompleted(false);
    setData({});
    setError(null);
    setSalvamento(null);
    reset();
  }

  function handleNext() {
    if (isLastStep) {
      setCompleted(true);
      salvarNaPlanilha(); // em segundo plano: a tela de conclusão abre sem esperar
    } else next();
  }

  async function handleDownload() {
    setGenerating(true);
    setError(null);
    try {
      await generatePdf(data);
    } catch (err) {
      console.error("Erro ao gerar PDF:", err);
      setError("Erro ao gerar PDF. Verifique o console.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleOpenPdf() {
    setGenerating(true);
    setError(null);
    try {
      const { blob } = await getPdfBlob(data);
      abrirBlob(blob);
    } catch (err) {
      console.error("Erro ao abrir PDF:", err);
      setError("Erro ao abrir PDF. Verifique o console.");
    } finally {
      setGenerating(false);
    }
  }

  if (completed) {
    return (
      <section className="relative z-10 overflow-hidden pt-6 pb-10 md:pt-8 md:pb-16">
        <div className="container">
          <div className="max-w-md mx-auto bg-white dark:bg-dark rounded-2xl shadow-lg p-8 flex flex-col items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <FileTextIcon className="w-8 h-8 text-primary" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-dark dark:text-white">Cadastro concluído!</h2>
              <p className="text-body-color mt-1">Clique abaixo para baixar a ficha em PDF.</p>
            </div>
            {salvamento === "salvando" && (
              <p className="text-body-color text-sm flex items-center gap-2">
                <LoaderIcon className="w-4 h-4 animate-spin" /> Enviando cadastro...
              </p>
            )}
            {salvamento === "salvo" && (
              <p className="text-green-600 text-sm flex items-center gap-2">
                <CheckIcon className="w-4 h-4" /> Cadastro enviado com sucesso
              </p>
            )}
            {salvamento === "erro" && (
              <div className="text-red-500 text-sm flex flex-col items-center gap-2 text-center">
                <p>Não foi possível enviar o cadastro.</p>
                <button
                  onClick={salvarNaPlanilha}
                  className="flex items-center gap-1 font-medium underline hover:no-underline"
                >
                  <RotateCwIcon className="w-4 h-4" /> Tentar novamente
                </button>
              </div>
            )}
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <button
              onClick={handleDownload}
              disabled={generating}
              className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl py-4 font-medium disabled:bg-gray-300 flex items-center justify-center gap-2 transition"
            >
              <DownloadIcon className="w-5 h-5" />
              {generating ? "Gerando PDF..." : "Baixar no aparelho"}
            </button>
            <button
              onClick={handleOpenPdf}
              disabled={generating}
              className="w-full bg-green-600 hover:bg-green-700 text-white rounded-xl py-4 font-medium disabled:bg-gray-300 flex items-center justify-center gap-2 transition"
            >
              <ExternalLinkIcon className="w-5 h-5" />
              {generating ? "Gerando PDF..." : "Abrir PDF"}
            </button>
            <div className="flex w-full gap-3">
              {/* Volta ao último passo mantendo os dados preenchidos */}
              <button
                onClick={() => { setCompleted(false); setError(null); setSalvamento(null); }}
                disabled={generating}
                className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-white rounded-xl py-4 font-medium disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-white/5 transition"
              >
                Voltar
              </button>
              <button
                onClick={novoCadastro}
                disabled={generating}
                className="flex-1 border border-primary text-primary rounded-xl py-4 font-medium disabled:opacity-50 hover:bg-primary/5 transition"
              >
                Novo Cadastro
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative z-10 overflow-hidden pt-6 pb-10 md:pt-8 md:pb-16">
      <div className="container">
        <div className="max-w-md mx-auto bg-white dark:bg-dark rounded-2xl shadow-lg p-8">
          <h1 className="text-center text-3xl font-bold text-dark dark:text-white mb-2">Ficha de Cadastro</h1>
          <p className="text-center text-body-color text-sm mb-6">
            Passo {step + 1} de {steps.length} &mdash; {currentStep.title}
          </p>

          <div className="flex justify-center gap-1 sm:gap-2 mb-8">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-medium transition flex-shrink-0 ${
                  i < step
                    ? "bg-primary text-white"
                    : i === step
                    ? "bg-primary text-white ring-2 ring-primary ring-offset-2"
                    : "bg-gray-200 text-gray-500 dark:bg-gray-700"
                }`}
              >
                {i + 1}
              </div>
            ))}
          </div>

          <div className="space-y-6">
            {currentStep.fields.map((field) => {
              if (field.id === "batismoEspSanto" && data.batizadoEspSanto !== "SIM") {
                return null;
              }

              // Data/local de consagração só para o cargo escolhido e os anteriores a ele
              if (camposConsagracao.has(field.id) && !consagracaoVisivel.has(field.id)) {
                return null;
              }

              const resolvedField =
                field.id === "cargo" ? { ...field, options: cargosPara(data.obreiro) } : field;

              return (
                <FormInput
                  key={field.id}
                  field={resolvedField}
                  value={data[field.id] || ""}
                  onChange={(value) => {
                    if (field.id === "obreiro") {
                      setData((prev) => ({ ...prev, obreiro: value, cargo: "" }));
                    } else {
                      setData((prev) => ({ ...prev, [field.id]: value }));
                    }
                  }}
                />
              );
            })}
          </div>

          <div className="flex gap-4 mt-10">
            <button
              onClick={previous}
              disabled={isFirstStep}
              className="flex-1 border border-primary text-primary rounded-xl py-4 font-medium disabled:opacity-30 hover:bg-primary/5 transition"
            >
              Voltar
            </button>
            <button
              onClick={handleNext}
              disabled={!isStepValid}
              className="flex-1 bg-primary text-white rounded-xl py-4 font-medium disabled:bg-gray-300 hover:bg-primary/90 transition"
            >
              {isLastStep ? "Finalizar" : "Próximo"}
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}
